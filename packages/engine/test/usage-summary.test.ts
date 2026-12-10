import { afterEach, expect, test } from "bun:test";
import { eq, schema } from "@dougbot/db";
import { botsUsage, conversationUsage, sectionsUsage, usageForRuns } from "../src";
import { addMember, type Fixture, setup } from "./fixtures";

/**
 * Per-conversation, per-task and per-section usage (ADR 0063 addendum, 2026-12-10): the calls of a thread's runs or
 * of a channel's top-level ones; an API call's real cost, a plan's tokens at the provider's list price.
 */

let f: Fixture;
afterEach(async () => {
  const current = f;
  f = undefined as unknown as Fixture;
  await current?.close();
});

async function run(input: {
  agentId: string;
  channelId: string;
  threadRootId?: string;
  triggerMessageId?: string;
  createdAt?: Date;
}) {
  const triggerMessageId = input.triggerMessageId ?? crypto.randomUUID();
  const [row] = await f.db
    .insert(schema.agentRuns)
    .values({
      orgId: f.org.id,
      agentId: input.agentId,
      channelId: input.channelId,
      threadRootId: input.threadRootId ?? triggerMessageId,
      triggerMessageId,
      trigger: "mention",
      hop: 1,
      ...(input.createdAt ? { createdAt: input.createdAt } : {}),
    })
    .returning({ id: schema.agentRuns.id, threadRootId: schema.agentRuns.threadRootId });
  return row as { id: string; threadRootId: string };
}

/** One agent run's usage: tokens in and out, and its cost in nano-USD. */
async function used(runId: string, agentId: string, input: number, output: number, costNanoUsd: number) {
  await f.db.insert(schema.usageRecords).values({
    orgId: f.org.id,
    agentId,
    kind: "agent",
    runId,
    provider: "anthropic",
    model: "claude-sonnet-5-5",
    requestedModel: "claude-sonnet-5-5",
    inputTokens: input,
    outputTokens: output,
    costNanoUsd,
    billedTo: "org",
  });
}

test("a conversation's API cost is exact and a thread's plan tokens are a list-price estimate", async () => {
  f = await setup();
  const top = await run({ agentId: f.agent.id, channelId: f.general.id });
  const rootId = crypto.randomUUID();
  await f.db.insert(schema.messages).values({
    id: rootId,
    orgId: f.org.id,
    channelId: f.general.id,
    authorType: "person",
    authorUserId: f.owner.id,
    body: "thread root",
  });
  const thread = await run({ agentId: f.agent.id, channelId: f.general.id, threadRootId: rootId });
  await f.db.insert(schema.usageRecords).values([
    {
      orgId: f.org.id,
      agentId: f.agent.id,
      kind: "agent",
      runId: top.id,
      provider: "anthropic",
      model: "claude-sonnet-5-5",
      requestedModel: "claude-sonnet-5-5",
      inputTokens: 1000,
      outputTokens: 200,
      costNanoUsd: 1_000_000_000,
      billedTo: "org",
    },
    {
      orgId: f.org.id,
      agentId: f.agent.id,
      kind: "agent",
      runId: thread.id,
      provider: "opencode",
      model: "opencode-go/hy4-flash",
      requestedModel: "opencode-go/hy4-flash",
      inputTokens: 7605,
      outputTokens: 14,
      costNanoUsd: 0,
      billedTo: "plan",
    },
  ]);

  const channel = await conversationUsage(f.db, f.owner.id, f.org.id, { channelId: f.general.id });
  expect(channel.tokens).toBe(1200);
  expect(channel.costUsd).toBe(1);
  expect(channel.estimated).toBe(false);
  expect(channel.models).toHaveLength(1);

  const inThread = await conversationUsage(f.db, f.owner.id, f.org.id, {
    channelId: f.general.id,
    threadId: rootId,
  });
  expect(inThread.tokens).toBe(7619);
  expect(inThread.costUsd).toBeCloseTo(0.000536284, 9);
  expect(inThread.estimated).toBe(true);
  expect(inThread.models[0]?.price).toEqual({ input: 0.07, output: 0.281 });

  const perRun = await usageForRuns(f.db, f.org.id, [top.id, thread.id], true);
  expect(perRun.get(top.id)?.costUsd).toBe(1);
  expect(perRun.get(thread.id)?.costUsd).toBeCloseTo(0.000536284, 9);
});

test("a section totals today's use of the channels the reader sees, and of no other", async () => {
  f = await setup();
  const [category] = await f.db
    .insert(schema.channelCategories)
    .values({ orgId: f.org.id, name: "Produto", position: 0 })
    .returning({ id: schema.channelCategories.id });
  await f.db.update(schema.channels).set({ categoryId: category?.id }).where(eq(schema.channels.id, f.general.id));
  const [privateChannel] = await f.db
    .insert(schema.channels)
    .values({
      orgId: f.org.id,
      name: "secreto",
      kind: "channel",
      visibility: "private",
      createdByUserId: f.owner.id,
      topic: "",
    })
    .returning({ id: schema.channels.id });
  const top = await run({ agentId: f.agent.id, channelId: f.general.id });
  const [privateRun] = await f.db
    .insert(schema.agentRuns)
    .values({
      orgId: f.org.id,
      agentId: f.agent.id,
      channelId: privateChannel?.id ?? "",
      threadRootId: crypto.randomUUID(),
      triggerMessageId: crypto.randomUUID(),
      trigger: "mention",
      hop: 1,
    })
    .returning({ id: schema.agentRuns.id });
  await f.db.insert(schema.usageRecords).values([
    {
      orgId: f.org.id,
      agentId: f.agent.id,
      kind: "agent",
      runId: top.id,
      provider: "anthropic",
      model: "claude-sonnet-5-5",
      requestedModel: "claude-sonnet-5-5",
      inputTokens: 100,
      outputTokens: 10,
      costNanoUsd: 500_000_000,
      billedTo: "org",
    },
    {
      orgId: f.org.id,
      agentId: f.agent.id,
      kind: "agent",
      runId: privateRun?.id ?? "",
      provider: "anthropic",
      model: "claude-sonnet-5-5",
      requestedModel: "claude-sonnet-5-5",
      inputTokens: 1000,
      outputTokens: 100,
      costNanoUsd: 9_000_000_000,
      billedTo: "org",
    },
  ]);

  const member = await addMember(f.db, f.org.id, "member", "bia");
  const sections = await sectionsUsage(f.db, member.id, f.org.id);
  const section = sections.sections.find((s) => s.categoryId === category?.id);
  expect(section?.usage.tokens).toBe(110);
  // A member sees tokens, never money (ADR 0063).
  expect(section?.usage.costUsd).toBeNull();
});

test("a conversation's use starts at its last session boundary", async () => {
  f = await setup();
  const earlier = await run({
    agentId: f.agent.id,
    channelId: f.general.id,
    createdAt: new Date(Date.now() - 60_000),
  });
  await used(earlier.id, f.agent.id, 1000, 100, 1_000_000_000);
  await f.db.insert(schema.conversationSessions).values({
    id: crypto.randomUUID(),
    orgId: f.org.id,
    channelId: f.general.id,
    startedBy: f.owner.id,
    startedAt: new Date(Date.now() - 30_000),
  });
  const current = await run({ agentId: f.agent.id, channelId: f.general.id });
  await used(current.id, f.agent.id, 200, 20, 300_000_000);

  const usage = await conversationUsage(f.db, f.owner.id, f.org.id, { channelId: f.general.id });
  // The run made before "Nova sessão" belongs to the session before: its 1100 tokens stay out of this one.
  expect(usage.tokens).toBe(220);
  expect(usage.costUsd).toBeCloseTo(0.3, 9);
  expect(usage.estimated).toBe(false);
});

test("each bot in the conversation carries what it used over the last seven days", async () => {
  f = await setup();
  const top = await run({ agentId: f.agent.id, channelId: f.general.id });
  await used(top.id, f.agent.id, 1000, 200, 1_000_000_000);

  const bots = await botsUsage(f.db, f.owner.id, f.org.id, f.general.id);
  expect(bots.bots.map((bot) => bot.name)).toEqual([f.agent.name]);
  expect(bots.bots[0]?.usage.tokens).toBe(1200);
  expect(bots.bots[0]?.usage.costUsd).toBe(1);
  expect(bots.bots[0]?.usage.estimated).toBe(false);
});
