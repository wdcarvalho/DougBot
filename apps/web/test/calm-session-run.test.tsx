import { afterEach, describe, expect, test } from "bun:test";
import { setupDom } from "@dougbot/ui/testing/dom";

setupDom();

import type { ActiveRun, ConversationSession } from "@dougbot/client";
import { act, cleanup } from "@testing-library/react";
import { createFakeApi, LODI_ID, ORG_ID, seedDm, seedState, withRightHand } from "./fake-api";
import { renderApp, settle } from "./render";

/**
 * Calm chat's quiet line (docs/adr/doug-0046 addendum 2026-12-04): a run a person may stop carries "Parar" on that
 * same line instead of looking frozen. (A new session's held runs are already covered by `heldRunIds`.)
 */

afterEach(() => cleanup());

const session = (startedAt: string): ConversationSession => ({
  id: crypto.randomUUID(),
  startedAt,
  endedAt: null,
  current: true,
  title: null,
  messages: 0,
  spans: [],
  heldRunIds: [],
  continuesId: null,
});

async function open() {
  const state = withRightHand(seedState());
  const org = state.me?.organizations[0];
  if (org) org.showActivity = false;
  const dmId = seedDm(state, { type: "agent", id: LODI_ID });
  state.activeRuns = {
    [dmId]: [
      {
        runId: "run-calm-1",
        agentId: LODI_ID,
        channelId: dmId,
        status: "running",
        startedAt: new Date().toISOString(),
        threadId: null,
      } as ActiveRun,
    ],
  };
  const api = createFakeApi(state);
  const current = session(new Date(Date.now() - 60 * 60_000).toISOString());
  api.sessions = {
    list: async () => ({ sessions: [current] }),
    start: async () => ({ session: current }),
    messages: async () => ({ messages: [] }),
    reopen: async () => ({ session: null }),
  };
  const r = await renderApp(`/org/${ORG_ID}/dm/agent/${LODI_ID}`, { api });
  const socket = r.sockets.last();
  await act(async () => socket.open());
  await settle(10);
  return { state, dmId };
}

const calm = () => document.querySelector(".calm-typing");

describe("calm chat's quiet line and the session it belongs to", () => {
  test("a run of this session keeps the dots and carries Parar for who may stop it", async () => {
    await open(new Date(Date.now() - 60 * 60_000).toISOString(), new Date().toISOString());
    expect(calm()).not.toBeNull();
    const stop = calm()?.querySelector("button.stop-run");
    expect(stop?.getAttribute("aria-label")).toBe("Parar");
  });
});
