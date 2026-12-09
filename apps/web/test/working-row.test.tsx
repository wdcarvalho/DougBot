import { afterEach, describe, expect, test } from "bun:test";
import { setupDom } from "@dougbot/ui/testing/dom";

setupDom();

import { act, cleanup, within } from "@testing-library/react";
import { ADA_ID, createFakeApi, ENG_ID, ORG_ID, seedDm, seedState } from "./fake-api";
import { renderApp, screen, settle } from "./render";

afterEach(() => cleanup());

const ids = { threadId: null, runId: "r-live", agentId: ADA_ID };

const open = async () => {
  const state = seedState();
  const r = await renderApp(`/org/${ORG_ID}/c/${ENG_ID}`, { api: createFakeApi(state) });
  await settle(5);
  const socket = r.sockets.last();
  await act(async () => socket.open());
  await settle(2);
  const ev = (event: Record<string, unknown>) =>
    act(async () => socket.push({ type: "event", channelId: ENG_ID, event: { channelId: ENG_ID, ...event } }));
  return { state, ev };
};
const started = (ev: (event: Record<string, unknown>) => Promise<void>) =>
  ev({ type: "agent.run", ...ids, status: "running", startedAt: new Date(Date.now() - 13_000).toISOString() });
/** At work for a while already, on a step. */
const thinking = async (ev: (event: Record<string, unknown>) => Promise<void>) => {
  await started(ev);
  await ev({ type: "agent.tool", ...ids, tool: "read_file", toolUseId: "t1", detail: "apps/api/auth/refresh.ts" });
  await settle(3);
};
/** At work for a while already, writing its reply (an older server's delta carries some of it). */
const writing = async (ev: (event: Record<string, unknown>) => Promise<void>) => {
  await started(ev);
  await ev({ type: "agent.typing", ...ids });
  await ev({ type: "agent.delta", ...ids, seq: 0, text: "O refresh expira cedo." });
  await settle(3);
};
const bar = () => document.querySelector(".ac-typing") as HTMLElement;
const row = () => document.querySelector('[data-run-id="r-live"]') as HTMLElement | null;
const typing = (ev: (event: Record<string, unknown>) => Promise<void>) =>
  ev({ type: "user.typing", userId: "u-joao", threadId: null, ttlMs: 6000 });
const cancels = (state: ReturnType<typeof seedState>) => state.calls.filter((c) => c.method === "agents.cancelRun");

/** Its quiet line under the last message (docs/adr/doug-0055-redesign-vidro.md): "Ada · …", no clock, no stop. */
const line = () => document.querySelector(".vd-inl") as HTMLElement | null;
const said = () => line()?.querySelector(".vd-inl__text")?.textContent ?? null;

describe("while it works its quiet line alone says it: no row in the conversation, writing or not", () => {
  test("on a step: its line says what it does, no clock and no stop there; nothing else in the conversation", async () => {
    const { state, ev } = await open();
    await thinking(ev);
    await act(() => new Promise((r) => setTimeout(r, 2100)));
    await settle(2);
    expect(row()).toBeNull();
    expect(document.querySelector(".ac-msg--waiting")).toBeNull();
    expect(bar().dataset.active).toBe("false");
    expect(said()).toStartWith("Ada · Mexendo nos arquivos do PC");
    expect(line()?.textContent).not.toMatch(/\d+ s/);
    expect(line()?.querySelector(".stop-run")).toBeNull();
    // "ver" opens her pane, where her steps and her stop are.
    expect(within(line() as HTMLElement).getByRole("button", { name: "Ver" })).toBeTruthy();
    expect(cancels(state)).toHaveLength(0);
  });

  test("writing: still no row and none of its words; its line says it writes", async () => {
    const { ev } = await open();
    await writing(ev);
    expect(row()).toBeNull();
    expect(document.body.textContent).not.toContain("O refresh expira cedo.");
    expect(said()).toBe("Ada · Escrevendo");
    expect(line()?.textContent).not.toMatch(/\d+ s/);
  });

  test("someone typing beside it: one line under the messages says both, 'João está digitando…' after hers", async () => {
    const { ev } = await open();
    await thinking(ev);
    await typing(ev);
    await settle(2);
    // Who types joins the agent's line (27 November 2026), no bar of its own.
    expect(said()).toStartWith("Ada · Mexendo nos arquivos do PC");
    expect(said()).toContain("João está digitando…");
    // One line for both (the owner, 27 November 2026): no clock and no stop there.
    expect(line()?.querySelector(".stop-run")).toBeNull();
  });
});

const openDm = async () => {
  const state = seedState();
  const org = state.me?.organizations[0];
  if (org) org.mode = "personal";
  const dmId = seedDm(state, { type: "agent", id: ADA_ID });
  const r = await renderApp(`/org/${ORG_ID}/dm/agent/${ADA_ID}`, { api: createFakeApi(state) });
  await settle(5);
  const socket = r.sockets.last();
  await act(async () => socket.open());
  await settle(2);
  const ev = (event: Record<string, unknown>) =>
    act(async () => socket.push({ type: "event", channelId: dmId, event: { channelId: dmId, ...event } }));
  return { state, ev };
};

test("in an agent DM with the side pane closed, the composer carries the stop", async () => {
  const { ev } = await openDm();
  await writing(ev);
  // The pane is closed: without its "Parar", the box used to show no way to stop a running answer.
  expect(screen().getByRole("button", { name: "Parar a Ada" })).toBeTruthy();
});

test("the composer's own stop is there while she works", async () => {
  const { ev } = await open();
  await writing(ev);
  expect(said()).toBe("Ada · Escrevendo");
  expect(screen().getByRole("button", { name: "Parar a Ada" })).toBeTruthy();
});
