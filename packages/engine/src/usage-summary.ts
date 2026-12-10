import { and, type Database, eq, gte, inArray, ne, schema, sql } from "@dougbot/db";
import { catalogModelOf, MODEL_CATALOG, nanoUsdToUsd, planModelPricesOf } from "@dougbot/providers";
import { listChannels, requireChannelAccess } from "./channels";
import { sessionWindowAt } from "./conversation-sessions";
import { apiNano } from "./plan-usage";
import { getThread } from "./threads";
import { canViewCost } from "./usage";
import { WEB_USAGE_PROVIDER } from "./web-tools";

const { usageRecords, agentRuns, organizationSettings, agents, channelMembers } = schema;

/**
 * What one conversation, one task or one sidebar section spent: the tokens every model call of its agent runs read and
 * wrote, and what those tokens would cost.
 *
 * Money follows the same rule as the rest of the app (ADR 0063): an API call's real cost (what `usage_records` stored
 * when it ran) only for who may see money (`view_usage`); a plan call has no charge, so its tokens are priced at the
 * provider's list price and the amount is marked as an estimate. A model with no known price leaves the total without
 * money rather than showing a number that doesn't add up; its tokens still count, and the detail says which model it
 * was. No usage: null, and the apps draw nothing.
 */
export interface UsageModelView {
  model: string;
  provider: string;
  /** Its tokens came from a plan (no charge); the amount, when shown, is the list price. */
  plan: boolean;
  tokens: number;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
  /** Null: not shown to this viewer, or the model has no known price. */
  costUsd: number | null;
  /** US$ per million tokens, when known and money is shown. */
  price: { input: number; output: number } | null;
}

export interface UsageSummary {
  tokens: number;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
  /** Null: no money for this viewer, no model had a price, or some model had none (the apps show tokens only). */
  costUsd: number | null;
  /** The amount is list price, not a charge (a plan paid for the tokens). */
  estimated: boolean;
  calls: number;
  models: UsageModelView[];
}

/** No calls: what the apps read as "nothing to show". */
export const EMPTY_USAGE: UsageSummary = {
  tokens: 0,
  inputTokens: 0,
  outputTokens: 0,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  costUsd: null,
  estimated: false,
  calls: 0,
  models: [],
};

interface UsageRow {
  runId: string | null;
  model: string;
  provider: string;
  plan: boolean;
  calls: number;
  input: number;
  output: number;
  cacheRead: number;
  cacheWrite: number;
  costNano: number;
}

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : Number(v) || 0);

/** The list price of a model, US$ per million tokens, from the API catalog else the plan's table. */
function priceOf(model: string, plan: boolean): { input: number; output: number } | null {
  const id = catalogModelOf(model);
  const listed = id ? MODEL_CATALOG[id]?.prices : undefined;
  if (listed) return { input: listed.input / 1000, output: listed.output / 1000 };
  if (!plan) return null;
  const planPrices = planModelPricesOf(model);
  return planPrices ? { input: planPrices.input / 1000, output: planPrices.output / 1000 } : null;
}

/** Adds one model's rows into a summary; `money` false leaves every amount out. */
function addRows(summary: UsageSummary, rows: UsageRow[], money: boolean): UsageSummary {
  let unpriced = 0;
  let priced = 0;
  let costNano = 0;
  for (const row of rows) {
    const input = num(row.input);
    const output = num(row.output);
    const cacheRead = num(row.cacheRead);
    const cacheWrite = num(row.cacheWrite);
    const tokens = input + output + cacheRead + cacheWrite;
    const cost = row.plan
      ? apiNano(row.model, {
          input,
          output,
          cacheRead,
          cacheWrite,
        })
      : num(row.costNano);
    if (tokens > 0) {
      if (cost === null) unpriced += tokens;
      else {
        priced += tokens;
        costNano += cost;
      }
    }
    summary.tokens += tokens;
    summary.inputTokens += input;
    summary.outputTokens += output;
    summary.cacheReadTokens += cacheRead;
    summary.cacheWriteTokens += cacheWrite;
    summary.calls += num(row.calls);
    if (row.plan && cost !== null && tokens > 0) summary.estimated = true;
    summary.models.push({
      model: row.model,
      provider: row.provider,
      plan: row.plan,
      tokens,
      inputTokens: input,
      outputTokens: output,
      cacheReadTokens: cacheRead,
      cacheWriteTokens: cacheWrite,
      costUsd: money && cost !== null && tokens > 0 ? nanoUsdToUsd(cost) : null,
      price: money ? priceOf(row.model, row.plan) : null,
    });
  }
  if (money && unpriced === 0 && priced > 0) summary.costUsd = nanoUsdToUsd(costNano);
  return summary;
}

function finishModels(summary: UsageSummary): UsageSummary {
  summary.models.sort((a, b) => b.tokens - a.tokens || a.model.localeCompare(b.model));
  return summary;
}

/** The aggregate for these runs, as one map entry each; no money unless `money`. */
export async function usageForRuns(
  db: Database,
  orgId: string,
  runIds: readonly string[],
  money: boolean,
): Promise<Map<string, UsageSummary>> {
  const out = new Map<string, UsageSummary>();
  if (runIds.length === 0) return out;
  const rows = await db
    .select({
      runId: usageRecords.runId,
      model: usageRecords.model,
      provider: usageRecords.provider,
      billedTo: usageRecords.billedTo,
      calls: sql<number>`count(*)::int`,
      input: sql<string>`coalesce(sum(${usageRecords.inputTokens}), 0)`,
      output: sql<string>`coalesce(sum(${usageRecords.outputTokens}), 0)`,
      cacheRead: sql<string>`coalesce(sum(${usageRecords.cacheReadTokens}), 0)`,
      cacheWrite: sql<string>`coalesce(sum(${usageRecords.cacheWriteTokens}), 0)`,
      cost: sql<string>`coalesce(sum(${usageRecords.costNanoUsd}), 0)`,
    })
    .from(usageRecords)
    .innerJoin(agentRuns, eq(agentRuns.id, usageRecords.runId))
    .where(
      and(
        eq(usageRecords.orgId, orgId),
        eq(usageRecords.kind, "agent"),
        ne(usageRecords.provider, WEB_USAGE_PROVIDER),
        inArray(agentRuns.id, [...runIds]),
      ),
    )
    .groupBy(usageRecords.runId, usageRecords.model, usageRecords.provider, usageRecords.billedTo);
  const byRun = new Map<string, UsageRow[]>();
  for (const row of rows) {
    if (!row.runId) continue;
    const list = byRun.get(row.runId) ?? [];
    list.push({
      runId: row.runId,
      model: row.model,
      provider: row.provider,
      plan: row.billedTo === "plan",
      calls: num(row.calls),
      input: num(row.input),
      output: num(row.output),
      cacheRead: num(row.cacheRead),
      cacheWrite: num(row.cacheWrite),
      costNano: num(row.cost),
    });
    byRun.set(row.runId, list);
  }
  for (const [runId, list] of byRun) {
    const summary = addRows({ ...EMPTY_USAGE, models: [] }, list, money);
    out.set(runId, finishModels(summary));
  }
  return out;
}

/**
 * What the current session's model calls used: a thread's runs, or the channel's top-level ones, made since the last
 * "Nova sessão" boundary (all of them when the conversation never had one). A run belongs to the session it was
 * created in, as its context does, so a run held from the session before stays out of this one's total. The cost is
 * the recorded one, not a delta.
 */
export async function conversationUsage(
  db: Database,
  actorId: string,
  orgId: string,
  input: { channelId: string; threadId?: string | null },
): Promise<UsageSummary> {
  let channelId = input.channelId;
  let threadId = input.threadId ?? null;
  if (threadId) {
    const thread = await getThread(db, actorId, orgId, threadId);
    channelId = thread.channelId;
    threadId = thread.id;
  } else {
    await requireChannelAccess(db, actorId, orgId, channelId);
  }
  const money = await canViewCost(db, actorId, orgId);
  // The session open now: its runs are the ones created at or after its boundary (none before the first boundary).
  const window = await sessionWindowAt(db, orgId, channelId, new Date()).catch(() => null);
  const rows = await db
    .select({
      model: usageRecords.model,
      provider: usageRecords.provider,
      billedTo: usageRecords.billedTo,
      calls: sql<number>`count(*)::int`,
      input: sql<string>`coalesce(sum(${usageRecords.inputTokens}), 0)`,
      output: sql<string>`coalesce(sum(${usageRecords.outputTokens}), 0)`,
      cacheRead: sql<string>`coalesce(sum(${usageRecords.cacheReadTokens}), 0)`,
      cacheWrite: sql<string>`coalesce(sum(${usageRecords.cacheWriteTokens}), 0)`,
      cost: sql<string>`coalesce(sum(${usageRecords.costNanoUsd}), 0)`,
    })
    .from(usageRecords)
    .innerJoin(agentRuns, eq(agentRuns.id, usageRecords.runId))
    .where(
      and(
        eq(usageRecords.orgId, orgId),
        eq(usageRecords.kind, "agent"),
        ne(usageRecords.provider, WEB_USAGE_PROVIDER),
        eq(agentRuns.channelId, channelId),
        threadId ? eq(agentRuns.threadRootId, threadId) : eq(agentRuns.threadRootId, agentRuns.triggerMessageId),
        window ? gte(agentRuns.createdAt, window.from) : undefined,
      ),
    )
    .groupBy(usageRecords.model, usageRecords.provider, usageRecords.billedTo);
  const summary = addRows(
    { ...EMPTY_USAGE, models: [] },
    rows.map((row) => ({
      runId: null,
      model: row.model,
      provider: row.provider,
      plan: row.billedTo === "plan",
      calls: num(row.calls),
      input: num(row.input),
      output: num(row.output),
      cacheRead: num(row.cacheRead),
      cacheWrite: num(row.cacheWrite),
      costNano: num(row.cost),
    })),
    money,
  );
  return summary.tokens === 0 ? EMPTY_USAGE : finishModels(summary);
}

/** The start of today in a time zone, as a UTC instant (the offset at `now`; a DST midnight is the rare miss). */
export function startOfToday(timeZone: string, now = new Date()): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  const offset = asUtc - now.getTime();
  return new Date(Date.UTC(get("year"), get("month") - 1, get("day")) - offset);
}

/** The workspace's day: its own time zone, else UTC. */
async function orgDayStart(db: Database, orgId: string, now: Date): Promise<Date> {
  const [row] = await db
    .select({ timezone: organizationSettings.timezone })
    .from(organizationSettings)
    .where(eq(organizationSettings.orgId, orgId));
  return startOfToday(row?.timezone || "UTC", now);
}

/**
 * Each sidebar section's use today: the channels the reader sees, grouped by category (`null` for the channels with
 * none). A DM never sits in a section. The totals only include channels the reader may read, so a private channel's
 * use never leaks into a section's number.
 */
export async function sectionsUsage(
  db: Database,
  actorId: string,
  orgId: string,
  now = new Date(),
): Promise<{ from: string; sections: { categoryId: string | null; usage: UsageSummary }[] }> {
  const channels = await listChannels(db, actorId, orgId);
  const from = await orgDayStart(db, orgId, now);
  const byId = new Map(channels.map((c) => [c.id, c.categoryId ?? null]));
  if (byId.size === 0) return { from: from.toISOString(), sections: [] };
  const money = await canViewCost(db, actorId, orgId);
  const rows = await db
    .select({
      channelId: agentRuns.channelId,
      model: usageRecords.model,
      provider: usageRecords.provider,
      billedTo: usageRecords.billedTo,
      calls: sql<number>`count(*)::int`,
      input: sql<string>`coalesce(sum(${usageRecords.inputTokens}), 0)`,
      output: sql<string>`coalesce(sum(${usageRecords.outputTokens}), 0)`,
      cacheRead: sql<string>`coalesce(sum(${usageRecords.cacheReadTokens}), 0)`,
      cacheWrite: sql<string>`coalesce(sum(${usageRecords.cacheWriteTokens}), 0)`,
      cost: sql<string>`coalesce(sum(${usageRecords.costNanoUsd}), 0)`,
    })
    .from(usageRecords)
    .innerJoin(agentRuns, eq(agentRuns.id, usageRecords.runId))
    .where(
      and(
        eq(usageRecords.orgId, orgId),
        eq(usageRecords.kind, "agent"),
        ne(usageRecords.provider, WEB_USAGE_PROVIDER),
        gte(usageRecords.createdAt, from),
        inArray(agentRuns.channelId, [...byId.keys()]),
      ),
    )
    .groupBy(agentRuns.channelId, usageRecords.model, usageRecords.provider, usageRecords.billedTo);
  const grouped = new Map<string | null, UsageRow[]>();
  for (const row of rows) {
    const categoryId = byId.get(row.channelId);
    if (categoryId === undefined) continue;
    const list = grouped.get(categoryId) ?? [];
    list.push({
      runId: null,
      model: row.model,
      provider: row.provider,
      plan: row.billedTo === "plan",
      calls: num(row.calls),
      input: num(row.input),
      output: num(row.output),
      cacheRead: num(row.cacheRead),
      cacheWrite: num(row.cacheWrite),
      costNano: num(row.cost),
    });
    grouped.set(categoryId, list);
  }
  const sections = [...grouped].map(([categoryId, list]) => {
    const summary = addRows({ ...EMPTY_USAGE, models: [] }, list, money);
    return { categoryId, usage: summary.tokens === 0 ? EMPTY_USAGE : finishModels(summary) };
  });
  return { from: from.toISOString(), sections };
}

/**
 * The lab sidebar's sections, each a list of its conversations' channels: the use of today across the channels the
 * reader may read. The client says which conversations are in each section (a folder, a sector); the server filters
 * those to what the reader reads, so a private channel never counts for a section its reader can't see.
 */
export async function sidebarUsage(
  db: Database,
  actorId: string,
  orgId: string,
  sections: { key: string; channelIds: string[] }[],
  now = new Date(),
): Promise<{ from: string; sections: { key: string; usage: UsageSummary }[] }> {
  const visible = new Set((await listChannels(db, actorId, orgId)).map((c) => c.id));
  const requested = new Map<string, string[]>();
  const all = new Set<string>();
  for (const section of sections) {
    const ids = [...new Set(section.channelIds)].filter((id) => visible.has(id));
    requested.set(section.key, ids);
    for (const id of ids) all.add(id);
  }
  const from = await orgDayStart(db, orgId, now);
  if (all.size === 0) {
    return {
      from: from.toISOString(),
      sections: [...requested].map(([key]) => ({ key, usage: EMPTY_USAGE })),
    };
  }
  const money = await canViewCost(db, actorId, orgId);
  const rows = await db
    .select({
      channelId: agentRuns.channelId,
      model: usageRecords.model,
      provider: usageRecords.provider,
      billedTo: usageRecords.billedTo,
      calls: sql<number>`count(*)::int`,
      input: sql<string>`coalesce(sum(${usageRecords.inputTokens}), 0)`,
      output: sql<string>`coalesce(sum(${usageRecords.outputTokens}), 0)`,
      cacheRead: sql<string>`coalesce(sum(${usageRecords.cacheReadTokens}), 0)`,
      cacheWrite: sql<string>`coalesce(sum(${usageRecords.cacheWriteTokens}), 0)`,
      cost: sql<string>`coalesce(sum(${usageRecords.costNanoUsd}), 0)`,
    })
    .from(usageRecords)
    .innerJoin(agentRuns, eq(agentRuns.id, usageRecords.runId))
    .where(
      and(
        eq(usageRecords.orgId, orgId),
        eq(usageRecords.kind, "agent"),
        ne(usageRecords.provider, WEB_USAGE_PROVIDER),
        gte(usageRecords.createdAt, from),
        inArray(agentRuns.channelId, [...all]),
      ),
    )
    .groupBy(agentRuns.channelId, usageRecords.model, usageRecords.provider, usageRecords.billedTo);
  const byChannel = new Map<string, UsageRow[]>();
  for (const row of rows) {
    const list = byChannel.get(row.channelId) ?? [];
    list.push({
      runId: null,
      model: row.model,
      provider: row.provider,
      plan: row.billedTo === "plan",
      calls: num(row.calls),
      input: num(row.input),
      output: num(row.output),
      cacheRead: num(row.cacheRead),
      cacheWrite: num(row.cacheWrite),
      costNano: num(row.cost),
    });
    byChannel.set(row.channelId, list);
  }
  return {
    from: from.toISOString(),
    sections: [...requested].map(([key, ids]) => {
      const list = ids.flatMap((id) => byChannel.get(id) ?? []);
      const summary = addRows({ ...EMPTY_USAGE, models: [] }, list, money);
      return { key, usage: summary.tokens === 0 ? EMPTY_USAGE : finishModels(summary) };
    }),
  };
}

/** One bot in a conversation, with what it used over the last seven days (all its conversations). */
export interface BotUsageView {
  agentId: string;
  name: string;
  usage: UsageSummary;
}

/**
 * Each agent in this conversation and what it used over the last seven days, across all its conversations: the
 * accumulated amount that belongs to the bot, not to one channel. Money follows the same rule as everything else
 * (`view_usage`), and a plan's amount is a list-price estimate. No call: the app draws nothing for that bot.
 */
export async function botsUsage(
  db: Database,
  actorId: string,
  orgId: string,
  channelId: string,
  now = new Date(),
): Promise<{ from: string; bots: BotUsageView[] }> {
  await requireChannelAccess(db, actorId, orgId, channelId);
  const from = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const money = await canViewCost(db, actorId, orgId);
  const members = await db
    .select({ id: agents.id, name: agents.name })
    .from(channelMembers)
    .innerJoin(agents, eq(agents.id, channelMembers.agentId))
    .where(and(eq(channelMembers.orgId, orgId), eq(channelMembers.channelId, channelId)));
  if (members.length === 0) return { from: from.toISOString(), bots: [] };
  const names = new Map(members.map((member) => [member.id, member.name]));
  const rows = await db
    .select({
      agentId: usageRecords.agentId,
      model: usageRecords.model,
      provider: usageRecords.provider,
      billedTo: usageRecords.billedTo,
      calls: sql<number>`count(*)::int`,
      input: sql<string>`coalesce(sum(${usageRecords.inputTokens}), 0)`,
      output: sql<string>`coalesce(sum(${usageRecords.outputTokens}), 0)`,
      cacheRead: sql<string>`coalesce(sum(${usageRecords.cacheReadTokens}), 0)`,
      cacheWrite: sql<string>`coalesce(sum(${usageRecords.cacheWriteTokens}), 0)`,
      cost: sql<string>`coalesce(sum(${usageRecords.costNanoUsd}), 0)`,
    })
    .from(usageRecords)
    .where(
      and(
        eq(usageRecords.orgId, orgId),
        eq(usageRecords.kind, "agent"),
        ne(usageRecords.provider, WEB_USAGE_PROVIDER),
        inArray(usageRecords.agentId, [...names.keys()]),
        gte(usageRecords.createdAt, from),
      ),
    )
    .groupBy(usageRecords.agentId, usageRecords.model, usageRecords.provider, usageRecords.billedTo);
  const grouped = new Map<string, UsageRow[]>();
  for (const row of rows) {
    if (!row.agentId) continue;
    const list = grouped.get(row.agentId) ?? [];
    list.push({
      runId: null,
      model: row.model,
      provider: row.provider,
      plan: row.billedTo === "plan",
      calls: num(row.calls),
      input: num(row.input),
      output: num(row.output),
      cacheRead: num(row.cacheRead),
      cacheWrite: num(row.cacheWrite),
      costNano: num(row.cost),
    });
    grouped.set(row.agentId, list);
  }
  const bots = [...grouped].map(([agentId, list]) => {
    const summary = addRows({ ...EMPTY_USAGE, models: [] }, list, money);
    return {
      agentId,
      name: names.get(agentId) ?? "",
      usage: summary.tokens === 0 ? EMPTY_USAGE : finishModels(summary),
    };
  });
  bots.sort((a, b) => b.usage.tokens - a.usage.tokens || a.name.localeCompare(b.name));
  return { from: from.toISOString(), bots };
}
