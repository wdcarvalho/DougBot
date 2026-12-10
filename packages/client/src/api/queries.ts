import {
  hashKey,
  type InfiniteData,
  mutationOptions,
  type Query,
  type QueryClient,
  queryOptions,
  useInfiniteQuery,
  useIsMutating,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { cardSendsMail } from "../lib/action-card-mail";
import { moveInGroups } from "../lib/agent-groups";
import { type LevelsBefore, levelsBefore, undoNeedsReason } from "../lib/approvals-level";
import { artifactRefs } from "../lib/artifacts";
import { newerBlockState, stateChanges, stateForPage } from "../lib/blocks";
import type { ChatPrefs } from "../lib/chat-look";
import type { ChoiceAnswer } from "../lib/choices";
import { CONSULT_CONVERSATION_POLL_MS, CONSULT_GROUP_POLL_MS, exchangeIds } from "../lib/consult-group";
import { forPeople } from "../lib/consultations";
import { answerWithin, isGone, sendFailureOf, sendWaits, sessionEnded } from "../lib/error-checks";
import { houseAskAgainMs, houseAwayOf } from "../lib/house-texts";
import { ISSUES_VIEW_DEFAULT, type IssuesViewChange, withIssuesView } from "../lib/issues-view";
import { isMediaAfterReply, messageMediaOf, postedMedia } from "../lib/media";
import {
  allItems,
  matchesFilter,
  type NotificationPages,
  type ReplyTarget,
  removeFromPages,
  snoozeTimes,
  upsertInPages,
  withServerCounts,
} from "../lib/notifications";
import { pageRefOf } from "../lib/page-ref";
import { workspaceUsesApi } from "../lib/plan-usage";
import { learnPlanModels } from "../lib/plans";
import { setMyReaction } from "../lib/reactions";
import { recentConversations } from "../lib/recent";
import { replyOf } from "../lib/reply";
import { firstVisitOf, teamAnswered } from "../lib/right-hand";
import { type LodiPrefs, type LodiPrefsPatch, legacyPatch } from "../lib/right-hand-prefs";
import { withRead } from "../lib/seen";
import {
  knownToolOrder,
  sidebarDefaults,
  sidebarItemOrder,
  sidebarSections,
  withSidebarPlace,
} from "../lib/sidebar-items";
import { repinAgent, SIDEBAR_VIEW_DEFAULT, unpinAgents } from "../lib/sidebar-view";
import { playSound } from "../lib/sounds";
import type { TeamWeekAct } from "../lib/team-week";
import { threadStartOf } from "../lib/threads";
import { upsertMessage, withLocalCopies } from "../lib/timeline";
import { listedText } from "../lib/voice";
import { type FileComment, liveRefOf } from "../live/types";
import type { RealtimeConnection } from "../realtime/connection";
import { readUnknownMembers, setOrgDeletion } from "../realtime/machines";
import {
  BACK_TO_TAB,
  BOOT_PART_NAMES,
  BOOT_SEEDS,
  channelsQuery,
  instanceQuery,
  legalFactsQuery,
  meQuery,
  onQueryEvent,
  part,
  readBoot,
  rememberWorkspace,
  routinesQuery,
  unlessBooting,
  useMe,
  workspaces,
} from "./boot-queries";
import type { ApiClient } from "./client";
import { type AgentReactionEffect, useAgentReaction, useApi, useCardVia } from "./context";
import { ApiError } from "./http";
import { keys, ME_HASH } from "./keys";
import { keepSending, outbox } from "./outbox";
import { CHAT_KEPT_MS } from "./snapshot";
import type {
  AdminAsk,
  Agent,
  AgentAction,
  AgentAudience,
  AgentGroup,
  AgentGroupPatch,
  AgentInput,
  AgentLineChange,
  AgentPauseInput,
  AgentProposalDecision,
  AgentStyle,
  AiStatus,
  AppNotification,
  ApprovalsLevel,
  Artifact,
  ArtifactContent,
  ArtifactDetail,
  ArtifactFilters,
  AuditPage,
  AuditQuery,
  AuditRow,
  BlockPipelineApproveInput,
  BlockPipelineExecuteInput,
  BlockPipelinePlan,
  BlockState,
  Channel,
  ChannelEvent,
  ChannelInput,
  ChannelOverride,
  CompanyRequest,
  CompanyRequestInvite,
  CompanyRequestStatus,
  DataCatalogPatch,
  DataSourceKind,
  DeletionProofInput,
  DirectMessage,
  DlpTestInput,
  DmRead,
  DmTarget,
  DougTeamAnswer,
  EndpointModel,
  FileConversation,
  FileConversationRef,
  FixedIp,
  ForeignMailbox,
  GifKey,
  GovernanceOverview,
  GuardrailPoliciesPatch,
  HouseAi,
  InviteBatch,
  InviteLinkChoices,
  IssuesView,
  JevCourtesyAsk,
  JevKey,
  JevKeyInput,
  LiveVoice,
  LiveVoiceEngine,
  Me,
  Message,
  MessageCards,
  NoticeCategory,
  NoticePrefs,
  NotificationCount,
  NotificationEvent,
  NotificationFilter,
  OrgApprovalRuleView,
  OrgRoles,
  OrgSettings,
  PendingReturn,
  Person,
  PersonLimits,
  PhoneEngine,
  PhoneLine,
  ProactivityLevel,
  Proposal,
  ProposalEdits,
  ReactionCount,
  ReminderInput,
  ReportReason,
  RequestHeader,
  Role,
  RoleInput,
  RondaSchedule,
  RondaSources,
  RowHolders,
  S3Input,
  SetUsageCapsInput,
  SetupStep,
  SidebarItem,
  SidebarItems,
  SidebarPlace,
  SidebarSection,
  SidebarView,
  SpeechKey,
  SpeechKeyInput,
  StartChoice,
  StatusInput,
  StorageMigration,
  StorageSave,
  TaskManagerView,
  TeamProposalCard,
  ThreadAction,
  ThreadFilters,
  ThreadInfo,
  ThreadPage,
  ThreadPatch,
  ToolDecision,
  UnreadEvent,
  UsageCapLimits,
  WorkspaceActionCard,
  WorkspaceActionCardView,
  WorkspacePauseInput,
  WorkView,
} from "./types";
import { WORKSPACE_ACTION_IDS } from "./types";

export * from "./boot-queries";

import {
  allAgentsQuery,
  dmsQuery,
  fastMessagesQuery,
  formerAgentsQuery,
  membersQuery,
  rolesQuery,
  useAgents,
  useAllAgents,
  useChannels,
  useDms,
  useFormerAgents,
  useMembers,
  useRoles,
  useSearch,
  useSidebarView,
} from "./core-queries";

export {
  allAgentsQuery,
  dmsQuery,
  fastMessagesQuery,
  formerAgentsQuery,
  membersQuery,
  rolesQuery,
  useAgents,
  useAllAgents,
  useChannels,
  useDms,
  useFormerAgents,
  useMembers,
  useRoles,
  useSearch,
  useSidebarView,
};

/**
 * React Query hooks over the `ApiClient`. Reads are cached per organization;
 * writes invalidate what they change. Mutation errors become toasts in
 * `createQueryClient` (src/app/query-client.ts).
 */

export const useLegalFacts = () => useQuery(legalFactsQuery(useApi()));

/**
 * Whether the server is updating now (`/api/health`'s `restart`, ADR doug-0005): read every 20 s, so the apps can say
 * why agents' new work waits for a minute or two (the owner, 25 November 2026).
 */
export const useServerUpdating = () => {
  const api = useApi();
  const health = useQuery({
    queryKey: [...keys.health, "restart"],
    queryFn: () => api.system.health(),
    refetchInterval: 20_000,
    refetchIntervalInBackground: false,
    retry: false,
  });
  return health.data?.restart !== undefined;
};

/** The usage report's switch: `null` for everyone but the installation's owner. */
export const useServerTelemetry = () => {
  const api = useApi();
  return useQuery({ queryKey: keys.telemetry, queryFn: () => api.system.telemetry() });
};

/**
 * Whether a newer DougBot is published (ADR doug-0063): `null` for everyone but the installation's owner. Read again
 * every 10 seconds while an update runs, every half hour otherwise.
 */
export const useServerUpdate = () => {
  const api = useApi();
  return useQuery({
    queryKey: keys.serverUpdate,
    queryFn: () => api.system.serverUpdate(),
    refetchInterval: (q) =>
      q.state.data?.state === "requested" || q.state.data?.state === "updating" ? 10_000 : 30 * 60_000,
    retry: false,
  });
};

export function useRequestServerUpdate() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.system.requestServerUpdate(),
    onSuccess: (update) => qc.setQueryData(keys.serverUpdate, update),
  });
}

export function useSetServerTelemetry() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (enabled: boolean) => api.system.setTelemetry(enabled),
    onSuccess: (telemetry) => qc.setQueryData(keys.telemetry, telemetry),
  });
}

/** The installation's Jev key: `null` for everyone but its owner on a self-hosted server. */
export const useJevKey = () => {
  const api = useApi();
  return useQuery({ queryKey: keys.jev, queryFn: () => api.system.jev() });
};

function useJevChange<T>(change: (api: ApiClient, input: T) => Promise<JevKey>, silent = false) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => change(api, input),
    onSuccess: (jev) => {
      qc.setQueryData(keys.jev, jev);
      // The key is the server's: who picks the agents may change in every workspace.
      void qc.invalidateQueries({ predicate: (q) => q.queryKey[3] === "ai-status" });
    },
    // A refused key is said under its field.
    ...(silent ? { meta: { silent: true } } : {}),
  });
}
export const useSaveJevKey = () => useJevChange((api, input: JevKeyInput) => api.system.saveJev(input), true);
export const useCheckJevKey = () => useJevChange<void>((api) => api.system.checkJev());
export const useRemoveJevKey = () => useJevChange<void>((api) => api.system.removeJev());
/** Stops using DougBot's courtesy week here (docs/adr/doug-0105-jev-courtesy-relay.md). */
export const useStopJevTrial = () => useJevChange<void>((api) => api.system.stopJevTrial());
/** Starts the courtesy week: the browser then goes to DougBot's consent page. */
export const useStartJevTrial = () => {
  const api = useApi();
  return useMutation({ mutationFn: (redirect: string) => api.system.startJevTrial(redirect) });
};
/** On DougBot's own site: this account's courtesy week. */
export const useJevCourtesy = () => {
  const api = useApi();
  return useQuery({ queryKey: [...keys.jev, "courtesy"], queryFn: () => api.system.jevCourtesy() });
};
export const useGrantJevCourtesy = () => {
  const api = useApi();
  return useMutation({
    mutationFn: (input: JevCourtesyAsk) => api.system.grantJevCourtesy(input),
    meta: { silent: true },
  });
};

/** The installation's GIPHY key (ADR 0091): `null` for everyone but its owner on a self-hosted server. */
export const useGifKey = () => {
  const api = useApi();
  return useQuery({ queryKey: keys.gifKey, queryFn: () => api.system.gifKey() });
};

function useGifKeyChange<T>(change: (api: ApiClient, input: T) => Promise<GifKey>, silent = false) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => change(api, input),
    onSuccess: (gifKey) => {
      qc.setQueryData(keys.gifKey, gifKey);
      // The key is the server's: every workspace's GIFs come and go with it (`gifsAvailable`, the picker's tab).
      void qc.invalidateQueries({
        predicate: (q) => q.queryKey[0] === "org" && (q.queryKey[2] === "settings" || q.queryKey[2] === "gifs"),
      });
    },
    // A refused key is said under its field.
    ...(silent ? { meta: { silent: true } } : {}),
  });
}
export const useSaveGifKey = () => useGifKeyChange((api, apiKey: string) => api.system.saveGifKey(apiKey), true);
export const useRemoveGifKey = () => useGifKeyChange<void>((api) => api.system.removeGifKey());

/** The installation's speech engine (ADR 0100): `null` for everyone but its owner on a self-hosted server. */
export const useSpeechKey = () => {
  const api = useApi();
  return useQuery({ queryKey: keys.speechKey, queryFn: () => api.system.speechKey() });
};

function useSpeechKeyChange<T>(change: (api: ApiClient, input: T) => Promise<SpeechKey>, silent = false) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => change(api, input),
    onSuccess: (speechKey) => {
      qc.setQueryData(keys.speechKey, speechKey);
      // The engine is the server's: every workspace's microphone comes and goes with it (`voiceAvailable`).
      void qc.invalidateQueries({ predicate: (q) => q.queryKey[0] === "org" && q.queryKey[2] === "settings" });
    },
    // A refused key is said under its field.
    ...(silent ? { meta: { silent: true } } : {}),
  });
}
export const useSaveSpeechKey = () =>
  useSpeechKeyChange((api, input: SpeechKeyInput) => api.system.saveSpeechKey(input), true);
export const useRemoveSpeechKey = () => useSpeechKeyChange<void>((api) => api.system.removeSpeechKey());

/**
 * The company requests, for the installation's owner (`null` to everyone else, and on DougBot itself), one page
 * at a time, filtered by step and by a search over the company, the person and the address.
 */
export const useCompanyRequests = (query: { status?: string; q?: string } = {}) => {
  const api = useApi();
  const key = JSON.stringify(query);
  return useInfiniteQuery({
    queryKey: keys.companyRequests(key),
    queryFn: ({ pageParam }) => api.system.companyRequests({ ...query, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last?.next ?? undefined,
  });
};

/** Every write to a request: the list and the request are read again, so the counts and the card follow. */
function useCompanyChange<T>(change: (api: ApiClient, input: T) => Promise<CompanyRequest>, silent = false) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => change(api, input),
    onSuccess: (request) => {
      qc.setQueryData(keys.companyRequest(request.id), request);
      void qc.invalidateQueries({ predicate: (q) => q.queryKey[0] === "companies" && q.queryKey.length === 2 });
    },
    ...(silent ? { meta: { silent: true } } : {}),
  });
}
export const useSetCompanyStatus = () =>
  useCompanyChange((api, input: { id: string; status: CompanyRequestStatus }) =>
    api.system.setCompanyStatus(input.id, input.status),
  );
export const useSaveCompanyNotes = () =>
  useCompanyChange((api, input: { id: string; notes: string }) => api.system.saveCompanyNotes(input.id, input.notes));
export const useSaveCompanyClientCode = () =>
  useCompanyChange((api, input: { id: string; clientCode: string | null }) =>
    api.system.saveCompanyClientCode(input.id, input.clientCode),
  );

/** Erases a request and everything it holds (LGPD): the list and the counts are read again. */
export const useDeleteCompanyRequest = () => {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.system.deleteCompanyRequest(id),
    onSuccess: (_done, id) => {
      qc.removeQueries({ queryKey: keys.companyRequest(id) });
      void qc.invalidateQueries({ predicate: (q) => q.queryKey[0] === "companies" && q.queryKey.length === 2 });
    },
    meta: { silent: true },
  });
};

/** The Invite: its answer's outcome is the caller's to read (an email sent, one too recent, an account allowed). */
export const useInviteCompany = () => {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string): Promise<CompanyRequestInvite> => api.system.inviteCompany(id),
    onSuccess: ({ request }) => {
      qc.setQueryData(keys.companyRequest(request.id), request);
      void qc.invalidateQueries({ predicate: (q) => q.queryKey[0] === "companies" && q.queryKey.length === 2 });
    },
    meta: { silent: true },
  });
};

/** Whether the house AI stands in here, its switch and its monthly limit (docs/adr/doug-0047-house-ai.md). */
export const useHouseAi = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.houseAi(orgId),
    queryFn: () => api.houseAi.get(orgId),
    staleTime: 60_000,
    enabled,
  });
};
/** Turns the house AI on or off here, or sets its monthly limit (`configure`). */
export const useSetHouseAi = (orgId: string) => {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (change: { on?: boolean; monthlyCredits?: number | null }): Promise<HouseAi> =>
      api.houseAi.set(orgId, change),
    onSuccess: (view) => {
      qc.setQueryData(keys.houseAi(orgId), view);
      // The Doug may think again with it: its no-AI cards read the AI status.
      void qc.invalidateQueries({ queryKey: keys.aiStatus(orgId) });
    },
  });
};

/** The workspace's fixed Brazilian IP: its switch and what the wallet said (docs/adr/doug-0075-ip-fixo.md). */
export const useFixedIp = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.fixedIp(orgId),
    queryFn: () => api.fixedIp.get(orgId),
    staleTime: 60_000,
    enabled,
  });
};
/** Turns the fixed IP on (the wallet charges the first month) or off (`configure`). */
export const useSetFixedIp = (orgId: string) => {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (on: boolean): Promise<FixedIp> => api.fixedIp.set(orgId, on),
    onSuccess: (view) => {
      qc.setQueryData(keys.fixedIp(orgId), view);
      // The first month came out of the credits.
      void qc.invalidateQueries({ queryKey: ["org", orgId, "media"] });
    },
  });
};

/** Whether calls with agents and "Ouvir" work in this workspace (ADR doug-0006). */
export const useLiveVoice = (orgId: string) => {
  const api = useApi();
  return useQuery({ queryKey: keys.liveVoice(orgId), queryFn: () => api.liveVoice.get(orgId), staleTime: 60_000 });
};

function useLiveVoiceChange<T>(orgId: string, change: (api: ApiClient, input: T) => Promise<LiveVoice>) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => change(api, input),
    onSuccess: (view) => qc.setQueryData(keys.liveVoice(orgId), view),
    // A refused key is said under its field.
    meta: { silent: true },
  });
}
export const useSaveLiveVoiceKey = (orgId: string) =>
  useLiveVoiceChange(orgId, (api, apiKey: string) => api.liveVoice.saveKey(orgId, apiKey));
export const useRemoveLiveVoiceKey = (orgId: string) =>
  useLiveVoiceChange<void>(orgId, (api) => api.liveVoice.removeKey(orgId));
/** The voice of calls here (docs/adr/doug-0036-house-voice.md): the house voice, GPT-Live, or null for the default. */
export const useSetLiveVoiceEngine = (orgId: string) =>
  useLiveVoiceChange(orgId, (api, engine: LiveVoiceEngine | null) => api.liveVoice.setEngine(orgId, engine));
/** The most credits the house voice may spend here in a month; null: no limit. */
export const useSetLiveVoiceLimit = (orgId: string) =>
  useLiveVoiceChange(orgId, (api, credits: number | null) => api.liveVoice.setMonthlyLimit(orgId, credits));
/** The workspace's notes on how its agents behave on calls (docs/adr/doug-0006-live-voice.md §11). */
export const useSaveCallNotes = (orgId: string) =>
  useLiveVoiceChange(orgId, (api, notes: string) => api.liveVoice.saveCallNotes(orgId, notes));

/** The person's own phone line for their Doug, and whether the Doug here may call (docs/adr/doug-0035-phone-calls.md). */
export const usePhoneLine = (orgId: string) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.phoneLine(orgId),
    queryFn: () => api.liveVoice.phoneLine(orgId),
    staleTime: 60_000,
  });
};
function usePhoneLineChange<T>(orgId: string, change: (api: ApiClient, input: T) => Promise<PhoneLine>) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: T) => change(api, input),
    onSuccess: (view) => qc.setQueryData(keys.phoneLine(orgId), view),
    // A refused address or token is said under its field.
    meta: { silent: true },
  });
}
export const useSavePhoneLine = (orgId: string) =>
  usePhoneLineChange(orgId, (api, input: { url: string; token: string }) => api.liveVoice.savePhoneLine(orgId, input));
export const useRemovePhoneLine = (orgId: string) =>
  usePhoneLineChange<void>(orgId, (api) => api.liveVoice.removePhoneLine(orgId));
export const useSetPhoneEngine = (orgId: string) =>
  usePhoneLineChange(orgId, (api, engine: PhoneEngine) => api.liveVoice.setPhoneEngine(orgId, engine));

/** A conversation's live voice room, for its Join banner: kept fresh by `live.room` events and a slow poll. */
export const useChannelLiveRoom = (orgId: string, channelId: string, enabled = true) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.liveRoom(orgId, channelId),
    queryFn: async () => (await api.liveVoice.channelRoom(orgId, channelId)).room,
    enabled,
    refetchInterval: 30_000,
  });
};

/**
 * The server's Web Push key (ADR 0071): `null` when this server has Web Push off. Asked only where this
 * browser could take pushes (`enabled`); the key changes only when the server's does.
 */
export const useWebPushKey = (enabled = true) => {
  const api = useApi();
  return useQuery({ queryKey: keys.webPushKey, queryFn: () => api.push.webKey(), enabled, staleTime: 60 * 60_000 });
};

/** How often `useClosingMe` asks `GET /me` again: no event says that a deletion was undone. */
export const CLOSING_POLL_MS = 30_000;

/**
 * `GET /me` while a workspace's line on top, or an account's screen, says it is being deleted: every 30 s and whenever
 * the app comes back to the front, so a restore shows at once and a deletion done drops it from the list.
 */
export const useClosingMe = () =>
  useQuery({ ...meQuery(useApi()), refetchInterval: CLOSING_POLL_MS, refetchOnWindowFocus: "always" });

/**
 * Brings my account back; `GET /me` then opens its workspaces again. Refused for no session (deleting the account
 * ended them all): nobody is signed in, as `GET /me` says with the same answer, so the screen that offered it yields.
 */
export function useRestoreAccount() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.account.restore(),
    onSuccess: () => qc.refetchQueries({ queryKey: keys.me }),
    onError: (error) => {
      if (sessionEnded(error)) qc.setQueryData(keys.me, null);
    },
  });
}

/** What deleting my account would do (`GET /account/deletion`): asked anew each time. */
export const useAccountDeletionPlan = (enabled = true) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.accountDeletion,
    queryFn: () => api.account.deletionPlan(),
    enabled,
    staleTime: 0,
    gcTime: 0,
  });
};

/**
 * Deletes the workspace (owners), with the proof that it's them (the emailed code, or the password). Its line on top
 * shows here at once, and through `org.deleting` everywhere else. The dialog says its refusals.
 */
export function useDeleteWorkspace(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (proof: DeletionProofInput) => api.orgs.deleteWorkspace(orgId, proof),
    meta: { silent: true },
    onSuccess: ({ dueAt }) => {
      const me = qc.getQueryData<Me | null>(keys.me);
      setOrgDeletion(qc, orgId, {
        dueAt,
        requestedAt: new Date().toISOString(),
        requestedBy: me ? { id: me.user.id, name: me.user.name } : null,
      });
      void qc.invalidateQueries({ queryKey: keys.me });
    },
  });
}

/** Resets a workspace (owners): its apps read everything again when it is done (`org.reset`). */
export function useResetWorkspace(orgId: string) {
  const api = useApi();
  return useMutation({
    mutationFn: (proof: DeletionProofInput) => api.orgs.reset(orgId, proof),
    meta: { silent: true },
  });
}

/** Restores a workspace being deleted (owners): it opens again for everyone. */
export function useRestoreWorkspace(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.orgs.restore(orgId),
    onSuccess: () => {
      setOrgDeletion(qc, orgId, null);
      // An unfinished one resumes its onboarding: `GET /me` says so again.
      void qc.invalidateQueries({ queryKey: keys.me });
    },
  });
}

// ── Organization ────────────────────────────────────────────────────────────

export function useChangeRole(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const via = useCardVia();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: Role }) => api.orgs.changeRole(orgId, userId, role, via),
    onSettled: () => refreshRoles(qc, orgId),
  });
}

/** Roles changed: the roles, the people (their roles) and `me` (what you may do now) are read again. */
export const refreshRoles = (qc: QueryClient, orgId: string) =>
  Promise.all([
    qc.invalidateQueries({ queryKey: keys.roles(orgId) }),
    qc.invalidateQueries({ queryKey: keys.people(orgId) }),
    qc.invalidateQueries({ queryKey: keys.members(orgId) }),
    qc.invalidateQueries({ queryKey: keys.me }),
  ]);

/** `silent`: the caller shows a failure itself (in its dialog). */
export function useCreateRole(orgId: string, silent = false) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    meta: { silent },
    mutationFn: (input: RoleInput) => api.roles.create(orgId, input),
    onSettled: () => refreshRoles(qc, orgId),
  });
}

/**
 * Changes a role at once on screen (the toggles save by themselves), then reads the truth back. `silent`: the caller
 * shows a failure itself.
 */
export function useUpdateRole(orgId: string, silent = false) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    meta: { silent },
    mutationFn: ({ roleId, patch }: { roleId: string; patch: Partial<RoleInput> }) =>
      api.roles.update(orgId, roleId, patch),
    onMutate: async ({ roleId, patch }) => {
      await qc.cancelQueries({ queryKey: keys.roles(orgId) });
      const before = qc.getQueryData<OrgRoles>(keys.roles(orgId));
      if (before)
        qc.setQueryData<OrgRoles>(keys.roles(orgId), {
          ...before,
          roles: before.roles.map((r) => (r.id === roleId ? { ...r, ...patch } : r)),
        });
      return { before };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.before) qc.setQueryData(keys.roles(orgId), ctx.before);
    },
    onSettled: () => refreshRoles(qc, orgId),
  });
}

/** `silent`: the caller shows a failure itself (in its dialog). */
export function useDeleteRole(orgId: string, silent = false) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    meta: { silent },
    mutationFn: (roleId: string) => api.roles.remove(orgId, roleId),
    onSettled: () => refreshRoles(qc, orgId),
  });
}

export function useReorderRoles(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ids: string[]) => api.roles.reorder(orgId, ids),
    onMutate: async (ids) => {
      await qc.cancelQueries({ queryKey: keys.roles(orgId) });
      const before = qc.getQueryData<OrgRoles>(keys.roles(orgId));
      if (before) {
        const at = new Map(ids.map((id, i) => [id, i]));
        qc.setQueryData<OrgRoles>(keys.roles(orgId), {
          ...before,
          roles: [...before.roles]
            .map((r) => (at.has(r.id) ? { ...r, position: at.get(r.id) ?? r.position } : r))
            .sort(
              (a, b) => (a.kind === "everyone" ? 1 : 0) - (b.kind === "everyone" ? 1 : 0) || a.position - b.position,
            ),
        });
      }
      return { before };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.before) qc.setQueryData(keys.roles(orgId), ctx.before);
    },
    onSettled: () => refreshRoles(qc, orgId),
  });
}

/**
 * "Quem pode…": who holds one row, `everyone` and the roles in one call (`PUT …/permissions/{row}`); the roles it
 * answers with replace the cached ones. `silent`: the caller shows a failure itself.
 */
export function useSetRowHolders(orgId: string, silent = false) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    meta: { silent },
    mutationFn: ({ row, holders }: { row: string; holders: RowHolders }) => api.roles.setRow(orgId, row, holders),
    onSuccess: (roles) => qc.setQueryData(keys.roles(orgId), roles),
    onSettled: () => refreshRoles(qc, orgId),
  });
}

/**
 * Sets a person's roles (exactly these). `mailLossSeen`: the mailboxes they were told agents lose
 * (`api.roles.mailLoss`); one given since refuses it with `agent.mail_loss_changed`, to ask again.
 */
export function useSetMemberRoles(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const via = useCardVia();
  return useMutation({
    mutationFn: ({ userId, roleIds, mailLossSeen }: { userId: string; roleIds: string[]; mailLossSeen?: string[] }) =>
      api.roles.setFor(orgId, userId, roleIds, via, mailLossSeen),
    onMutate: async ({ userId, roleIds }) => {
      await qc.cancelQueries({ queryKey: keys.people(orgId) });
      const before = qc.getQueryData<Person[]>(keys.people(orgId));
      if (before)
        qc.setQueryData<Person[]>(
          keys.people(orgId),
          before.map((p) => (p.userId === userId ? { ...p, roleIds } : p)),
        );
      return { before };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.before) qc.setQueryData(keys.people(orgId), ctx.before);
    },
    onSettled: () => refreshRoles(qc, orgId),
  });
}

/** What removing this person (or leaving) does, while the confirmation is open. */
export const useRemovalPreview = (orgId: string, userId: string | null) => {
  const api = useApi();
  return useQuery({
    queryKey: ["org", orgId, "removal", userId],
    queryFn: () => api.orgs.removal(orgId, userId ?? ""),
    enabled: userId !== null,
    staleTime: 0,
  });
};

/** Removes a member, or leaves: the row goes at once; their agents' new owner and the counts follow. */
export function useRemoveMember(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const via = useCardVia();
  return useMutation({
    mutationFn: (userId: string) => api.orgs.removeMember(orgId, userId, via),
    onMutate: async (userId) => {
      await qc.cancelQueries({ queryKey: keys.people(orgId) });
      const before = qc.getQueryData<Person[]>(keys.people(orgId));
      if (before)
        qc.setQueryData<Person[]>(
          keys.people(orgId),
          before.filter((p) => p.userId !== userId),
        );
      return { before };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.before) qc.setQueryData(keys.people(orgId), ctx.before);
    },
    onSettled: () => {
      for (const key of [keys.people(orgId), keys.members(orgId), keys.overview(orgId), keys.agents(orgId), keys.me])
        void qc.invalidateQueries({ queryKey: key });
    },
  });
}

export const useInvitations = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({ queryKey: keys.invitations(orgId), queryFn: () => api.orgs.invitations(orgId), enabled });
};

export function useRevokeInvitation(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.orgs.revokeInvitation(orgId, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.invitations(orgId) }),
  });
}

// ── Agents ──────────────────────────────────────────────────────────────────

/** Restaurar on an archived agent (Equipe, the phone's Agentes): back in the team and its lists. */
export function useUnarchiveAgent(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (agentId: string) => api.agents.unarchive(orgId, agentId),
    onSuccess: () => {
      for (const key of [keys.agents(orgId), keys.team(orgId)]) void qc.invalidateQueries({ queryKey: key });
    },
  });
}

/** The team screen: refetched every 30 s and on focus, so new consultations show up. */
export const useTeam = (orgId: string) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.team(orgId),
    queryFn: () => api.agents.team(orgId),
    staleTime: 15_000,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });
};

export const useModels = (enabled = true) => {
  const api = useApi();
  const models = useQuery({
    queryKey: keys.models,
    queryFn: () => api.agents.models(),
    enabled,
    staleTime: 10 * 60_000,
  });
  if (models.data?.planModels) learnPlanModels(models.data.planModels);
  return models;
};

/**
 * "Atualizar modelos" (docs/adr/doug-0150-youtube-cards.md §5): the server reads the model lists again now; the
 * pickers then show its answer, and what an agent's AI and the workspace's AI status say is read again with them.
 */
export const useRefreshModels = (orgId?: string) => {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!api.agents.refreshModels) return null;
      return api.agents.refreshModels();
    },
    onSuccess: (data) => {
      if (data) {
        if (data.planModels) learnPlanModels(data.planModels);
        qc.setQueryData(keys.models, data);
      }
      void qc.invalidateQueries({ queryKey: keys.models });
      if (orgId) {
        void qc.invalidateQueries({ queryKey: keys.aiStatus(orgId) });
        void qc.invalidateQueries({ queryKey: keys.agents(orgId) });
        // Every agent's AI (`keys.agentBrain`): the models its picker offers.
        void qc.invalidateQueries({ queryKey: ["org", orgId, "agent"] });
      }
    },
  });
};

/** A YouTube link's video for its card: null when YouTube doesn't show it, or on a server without the route. */
export const useYouTubeVideo = (orgId: string, videoId: string) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.youtube(orgId, videoId),
    queryFn: async () => {
      if (!api.youtube) return null;
      try {
        return await api.youtube.video(orgId, videoId);
      } catch (err) {
        if ((err as { status?: number }).status === 404) return null;
        throw err;
      }
    },
    staleTime: 60 * 60_000,
    gcTime: 60 * 60_000,
    retry: 1,
  });
};

/** A catalog model's name ("Claude Haiku 5.5") once the list is in: its id for one the list doesn't have, null before. */
export function useModelLabel() {
  const models = useModels();
  return (id: string) => (models.data ? (models.data.models.find((m) => m.id === id)?.label ?? id) : null);
}

export const useCredentials = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({ queryKey: keys.credentials(orgId), queryFn: () => api.agents.credentials(orgId), enabled });
};

/** `data` is null when the person can't see usage (members). */
export const useUsage = (orgId: string) => {
  const api = useApi();
  return useQuery({ queryKey: keys.usage(orgId), queryFn: () => api.agents.usage(orgId), staleTime: 30_000 });
};

export function useCreateAgent(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: AgentInput) => api.agents.create(orgId, input),
    onSuccess: (_agent, input) => {
      void qc.invalidateQueries({ queryKey: keys.agents(orgId) });
      // The workspace's "N people · N agents" counts it at once (it kept "0 agents" until the next visit).
      void qc.invalidateQueries({ queryKey: keys.overview(orgId) });
      // Made from a card: the card says so (its conversation gets the change live too).
      if (input.proposal) void qc.invalidateQueries({ queryKey: keys.agentProposal(orgId, input.proposal) });
    },
  });
}

/** An agent's proposal of a new agent (ADR 0081), by its card's message; `null` id: none. */
export function useAgentProposal(orgId: string, messageId: string | null) {
  const api = useApi();
  return useQuery({
    queryKey: keys.agentProposal(orgId, messageId ?? ""),
    queryFn: () => api.agents.proposal(orgId, messageId ?? ""),
    enabled: Boolean(messageId),
  });
}

/** The right hand's card of a workspace change, whole (its event or a click): in the conversation and its own query. */
export function cacheActionCard(
  qc: ReturnType<typeof useQueryClient>,
  orgId: string,
  where: { channelId: string; messageId: string },
  card: WorkspaceActionCard,
) {
  // Invitations a card sent are read again as it turns, so its rows speak of them as they are.
  if (cardSendsMail(card)) void qc.invalidateQueries({ queryKey: keys.allInvitations(orgId) });
  cacheMessageMeta(qc, orgId, where.channelId, where.messageId, () => ({ actionCard: card }));
  qc.setQueryData<WorkspaceActionCardView>(keys.actionCard(orgId, where.messageId), (old) =>
    old ? { ...old, card } : old,
  );
}

/** The card where it was sent (the inbox of whoever may): read on its own, since its conversation isn't theirs. */
export function useActionCard(orgId: string, messageId: string | null) {
  const api = useApi();
  return useQuery({
    queryKey: keys.actionCard(orgId, messageId ?? ""),
    queryFn: () => part(api, "actionCards").get(orgId, messageId ?? ""),
    enabled: Boolean(messageId),
  });
}

/**
 * Aplicar, Descartar or Pedir a quem pode on the right hand's card of a workspace change: the card comes back as it is
 * now, and what the change touches (roles, people, channels) is read again.
 */
export function useDecideActionCard(
  orgId: string,
  /** `action`: the card's catalog action. Sent back as `knows` when this build words it, so the server can refuse to
   * apply a change this build would show without saying what it is. */
  where: { channelId: string; messageId: string; action?: string },
) {
  const api = useApi();
  const qc = useQueryClient();
  const knows = (WORKSPACE_ACTION_IDS as readonly string[]).includes(where.action ?? "") ? where.action : undefined;
  return useMutation({
    mutationFn: (decision: "apply" | "dismiss" | "ask") =>
      part(api, "actionCards").decide(orgId, where.messageId, decision, knows),
    onSuccess: ({ card }) => {
      cacheActionCard(qc, orgId, where, card);
      for (const key of [
        keys.roles(orgId),
        keys.members(orgId),
        keys.channels(orgId),
        keys.invitations(orgId),
        keys.credentials(orgId),
      ])
        void qc.invalidateQueries({ queryKey: key });
    },
    // A refusal may have rewritten the card (what it names moved): read it again before anyone taps a second time.
    // Who reads it from their inbox is not in its conversation, so no event brings them the new card.
    onError: () => void qc.invalidateQueries({ queryKey: keys.actionCard(orgId, where.messageId) }),
  });
}

/**
 * "Criar" on an agent's proposal: the agent as proposed, in one click. The card shows it at once, with what it got;
 * the agents, channels and routines lists take it in.
 */
export function useCreateProposedAgent(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ messageId, test, edits }: { messageId: string; test?: boolean; edits?: ProposalEdits }) =>
      api.agents.createProposed(
        orgId,
        messageId,
        test || edits ? { ...(test ? { test } : {}), ...(edits ? { edits } : {}) } : undefined,
      ),
    onSuccess: ({ proposal }) => {
      cacheAgentProposal(qc, orgId, proposal, proposal);
      for (const key of [keys.agents(orgId), keys.channels(orgId), keys.routines(orgId)])
        void qc.invalidateQueries({ queryKey: key });
    },
  });
}

/** The right hand's team card as it is now (its mutations and `team.proposal.updated`), in every list of its channel. */
export function cacheTeamCard(
  qc: ReturnType<typeof useQueryClient>,
  orgId: string,
  where: { channelId: string; messageId: string },
  card: TeamProposalCard,
) {
  cacheMessageMeta(qc, orgId, where.channelId, where.messageId, () => ({ actionCard: card }));
}

/** "Criar o time", "Descartar", "Desfazer" and "Ajustar" on the team card: the card comes back as it is now. */
export function useTeamCard(orgId: string, where: { channelId: string; messageId: string }) {
  const api = useApi();
  const qc = useQueryClient();
  const settle = ({ card }: { card: TeamProposalCard }) => {
    cacheTeamCard(qc, orgId, where, card);
    for (const key of [
      keys.agents(orgId),
      keys.channels(orgId),
      keys.routines(orgId),
      ["org", orgId, "team-templates"],
    ])
      void qc.invalidateQueries({ queryKey: key });
  };
  const { messageId } = where;
  return {
    create: useMutation({ mutationFn: () => api.agents.createTeam(orgId, messageId), onSuccess: settle }),
    deny: useMutation({ mutationFn: () => api.agents.denyTeam(orgId, messageId), onSuccess: settle }),
    undo: useMutation({ mutationFn: () => api.agents.undoTeam(orgId, messageId), onSuccess: settle }),
    adjust: useMutation({
      mutationFn: ({
        handle,
        patch,
      }: {
        handle: string;
        patch: Parameters<ApiClient["agents"]["adjustTeamAgent"]>[3];
      }) => api.agents.adjustTeamAgent(orgId, messageId, handle, patch),
      onSuccess: settle,
    }),
  };
}

/** "Ver modelos de time": the six templates in this language. */
export function useTeamTemplates(orgId: string, locale: string, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: keys.teamTemplates(orgId, locale),
    queryFn: () => api.agents.teamTemplates(orgId, locale),
    enabled,
    staleTime: 60_000,
  });
}

/** "Sua marca" (docs/adr/doug-0030-time-doug.md): the brand, the tones to tap in this language, and whether it waits. */
export function useBrand(orgId: string, locale: string, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: keys.brand(orgId, locale),
    queryFn: () => api.orgs.brand(orgId, locale),
    enabled,
  });
}

/**
 * The Doug team's card (docs/adr/doug-0030-time-doug.md): not a gallery template, so it is asked for apart. `enabled`
 * false (an app that doesn't draw it) asks for nothing.
 */
export function useDougTemplate(orgId: string, locale: string, enabled = true) {
  const api = useApi();
  return useQuery({
    ...dougAnswerQuery(api, orgId, locale, enabled),
    // A server from before the Doug team sends none: `null`, never `undefined` (which a screen reads as loading).
    select: (answer: DougTeamAnswer) => answer.doug ?? null,
  });
}

/**
 * Why the Doug team is away on a server that should offer it, for the screens that list it: `unavailable` null when it
 * isn't. While the server keeps asking, the screen asks again by itself; `retry` asks now. A gallery still marked basic
 * once the team is here (read while it was away, or answered just before its texts opened) is read again.
 */
export function useDougUnavailable(orgId: string, locale: string, enabled = true) {
  const api = useApi();
  const qc = useQueryClient();
  const query = useQuery({
    ...dougAnswerQuery(api, orgId, locale, enabled),
    select: (answer: DougTeamAnswer) => answer.unavailable ?? null,
    refetchInterval: (q) => (q.state.data?.unavailable?.retrying ? DOUG_ASK_AGAIN_MS : false),
  });
  // The gallery as last read, watched here and never asked for by this one.
  const standingIn = useQuery({
    queryKey: keys.teamTemplates(orgId, locale),
    queryFn: () => api.agents.teamTemplates(orgId, locale),
    enabled: false,
    select: (templates) => templates.some((x) => x.basic === true),
  });
  const stale = enabled && query.isSuccess && !query.data && standingIn.data === true;
  useEffect(() => {
    if (stale) void qc.invalidateQueries({ queryKey: keys.teamTemplates(orgId, locale), exact: true });
  }, [stale, qc, orgId, locale]);
  return { unavailable: query.data ?? null, retry: () => void query.refetch(), asking: query.isFetching };
}

/**
 * Why this server is without the house's texts (an agent made from them runs without its instructions and skills), or
 * null while it has them. Asked again by itself, soon while the server is still trying. `retry` asks the server to try
 * now (who may create agents), then reads where it stands.
 */
export function useHouseAway(orgId: string, locale: string, enabled = true) {
  const api = useApi();
  const qc = useQueryClient();
  const query = useQuery({
    ...instanceQuery(api),
    enabled,
    refetchOnMount: "always",
    refetchInterval: (q) => houseAskAgainMs(q.state.data?.houseTexts),
    select: (instance) => houseAwayOf(instance.houseTexts),
  });
  const retry = useMutation({
    mutationFn: () => api.agents.dougTemplate(orgId, locale),
    onSettled: async () => {
      await qc.invalidateQueries({ queryKey: keys.dougTemplate(orgId, locale), exact: true });
      await qc.invalidateQueries({ queryKey: keys.instance, exact: true });
    },
  });
  return { away: query.data ?? null, retry: () => retry.mutate(), asking: retry.isPending };
}

/** How often a screen asks whether the Doug team is back while the server is still trying. */
const DOUG_ASK_AGAIN_MS = 30_000;

const dougAnswerQuery = (api: ApiClient, orgId: string, locale: string, enabled: boolean) => ({
  queryKey: keys.dougTemplate(orgId, locale),
  queryFn: () => api.agents.dougTemplate(orgId, locale),
  enabled,
  staleTime: 60_000,
});

/**
 * "Usar este modelo": its card and the right hand's first question land in the person's DM with it. Made, it stays
 * pending until the team is in the agents' list, its routines and channels read before it: a screen that shows the
 * team (the onboarding's last step, the sidebar) finds them there, and nothing on it changes while it arrives.
 * `handles`: the Doug team's agents chosen (docs/adr/doug-0030-time-doug.md), every one when absent.
 */
export function useApplyTeamTemplate(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      templateId,
      locale,
      handles,
      basic,
      add,
    }: {
      templateId: string;
      locale?: string;
      handles?: readonly string[];
      basic?: boolean | undefined;
      /** The Doug team only: add the chosen agents its team here lacks. */
      add?: boolean | undefined;
    }) => api.agents.applyTeamTemplate(orgId, templateId, locale, handles, basic, add),
    onSuccess: async ({ channelId, state }) => {
      void qc.invalidateQueries({ queryKey: keys.messages(orgId, channelId) });
      if (state === "created")
        await Promise.all([
          qc.prefetchQuery({ ...routinesQuery(api, orgId), staleTime: 0 }),
          qc.prefetchQuery({ ...channelsQuery(api, orgId), staleTime: 0 }),
        ]);
      // The gallery reads this workspace: the @names now taken, and whether it has the Doug team.
      void qc.invalidateQueries({ queryKey: ["org", orgId, "team-templates"] });
      await qc.invalidateQueries({ queryKey: keys.agents(orgId) });
    },
  });
}

/** The routine a proposal came with, once its agent is where it reports (the card's "Criar a rotina"). */
export function useCreateProposedRoutine(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (messageId: string) => api.agents.proposalRoutine(orgId, messageId),
    onSuccess: (proposal) => {
      cacheAgentProposal(qc, orgId, proposal, proposal);
      void qc.invalidateQueries({ queryKey: keys.routines(orgId) });
    },
  });
}

/** "Pedir a um admin" on an agent's proposal the viewer can't create (ADR 0137): the card says it was sent. */
export function useAskAgentProposal(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (messageId: string) => api.agents.askProposal(orgId, messageId),
    onSuccess: (proposal) => cacheAgentProposal(qc, orgId, proposal, proposal),
  });
}

/** "Recusar" on an agent's proposal: the card shows it at once. */
export function useDenyAgentProposal(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (messageId: string) => api.agents.denyProposal(orgId, messageId),
    onSuccess: (proposal) => cacheAgentProposal(qc, orgId, proposal, proposal),
  });
}

function agentChanged(qc: QueryClient, orgId: string, agentId: string) {
  void qc.invalidateQueries({ queryKey: keys.agents(orgId) });
  void qc.invalidateQueries({ queryKey: keys.agentDetail(orgId, agentId) });
  void qc.invalidateQueries({ queryKey: keys.overview(orgId) });
  void qc.invalidateQueries({ queryKey: keys.usageReport(orgId) });
}

/** An agent's photo shows wherever it does: the lists (former agents too), its page and the team. */
function agentPhotoChanged(qc: QueryClient, orgId: string, agentId: string) {
  agentChanged(qc, orgId, agentId);
  void qc.invalidateQueries({ queryKey: keys.team(orgId) });
}

export function useUpdateAgent(orgId: string, agentId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<AgentInput>) => api.agents.update(orgId, agentId, input),
    onSuccess: () => agentChanged(qc, orgId, agentId),
  });
}

/**
 * Sets an agent's real photo (its owner or who manages agents): a form with the image, already cropped square, in
 * `file`. The answer is only `{ photo }`, so the agent lists, its page and the team reload.
 */
export function useSetAgentPhoto(orgId: string, agentId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: FormData) => api.agents.setAgentPhoto(orgId, agentId, body),
    onSuccess: () => agentPhotoChanged(qc, orgId, agentId),
  });
}

/** Removes an agent's photo: back to its drawn look. The same lists reload. */
export function useRemoveAgentPhoto(orgId: string, agentId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.agents.removeAgentPhoto(orgId, agentId),
    onSuccess: () => agentPhotoChanged(qc, orgId, agentId),
  });
}

/** Confirms a step of a new agent's setup checklist (ADR 0155 §2); the agent lists show it at once. */
export function useConfirmSetup(orgId: string, agentId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (step: SetupStep) => api.agents.confirmSetup(orgId, agentId, step),
    onSuccess: (saved) => {
      qc.setQueryData<Agent[]>(keys.agents(orgId), (list) =>
        list?.map((a) => (a.id === agentId ? { ...a, setup: saved.setup } : a)),
      );
      agentChanged(qc, orgId, agentId);
    },
  });
}

/** Closes a new agent's checklist for good: every screen drops its card at once (ADR 0155 §2, addendum 2026-12-08). */
export function useCloseSetup(orgId: string, agentId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.agents.closeSetup(orgId, agentId),
    onMutate: () => {
      qc.setQueryData<Agent[]>(keys.agents(orgId), (list) =>
        list?.map((a) => (a.id === agentId && a.setup ? { ...a, setup: { ...a.setup, closed: true } } : a)),
      );
    },
    onSuccess: (saved) => {
      qc.setQueryData<Agent[]>(keys.agents(orgId), (list) =>
        list?.map((a) => (a.id === agentId ? { ...a, setup: saved.setup } : a)),
      );
      agentChanged(qc, orgId, agentId);
    },
    onError: () => agentChanged(qc, orgId, agentId),
  });
}

/**
 * Lets more people talk to the agent. `ask` gets the mailboxes saving `audience` would take from it (only a mailbox's
 * owner gives an agent access to it), maybe none, and nothing is saved without its yes: it asks when they are some or
 * the agent is on someone else's plan (`widenQuestion`). The save sends what was agreed: a mailbox given meanwhile
 * makes the server refuse it, and `ask` gets the new list.
 */
export function useWidenAudience(orgId: string, agentId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const save = useMutation({
    mutationFn: async ({
      audience,
      ask,
    }: {
      audience: AgentAudience;
      ask: (m: ForeignMailbox[]) => Promise<boolean>;
    }) => {
      for (let tries = 1; ; tries++) {
        const mailboxes = await api.agents.mailLoss(orgId, agentId, audience).catch((e: unknown) => {
          // An older server without the check: nothing to ask, as before it.
          if (e instanceof ApiError && e.status === 404) return null;
          throw e;
        });
        if (!(await ask(mailboxes ?? []))) return null;
        const mailLossSeen = mailboxes?.map((m) => m.accountId);
        try {
          return await api.agents.update(orgId, agentId, { audience, ...(mailLossSeen ? { mailLossSeen } : {}) });
        } catch (e) {
          if (!(e instanceof ApiError && e.code === "agent.mail_loss_changed") || tries >= 3) throw e;
        }
      }
    },
    onSuccess: (saved) => {
      if (saved) agentChanged(qc, orgId, agentId);
    },
  });
  const widen = (
    audience: AgentAudience,
    ask: (mailboxes: ForeignMailbox[]) => Promise<boolean>,
    onSaved?: () => void,
  ) => save.mutate({ audience, ask }, { onSuccess: (saved) => saved && onSaved?.() });
  /** The same save, awaited: the agent saved, or null when `ask` said no. */
  const saveAsync = (audience: AgentAudience, ask: (mailboxes: ForeignMailbox[]) => Promise<boolean>) =>
    save.mutateAsync({ audience, ask });
  return { widen, saveAsync, busy: save.isPending, done: save.isSuccess && save.data !== null };
}

/** `silent`: the caller shows a failure itself (a refused key, in its dialog with the way to fix it). */
export function useAddCredential(orgId: string, silent = false) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    meta: { silent },
    mutationFn: (input: Parameters<ApiClient["agents"]["addCredential"]>[1]) => api.agents.addCredential(orgId, input),
    onSuccess: () => {
      // An OpenRouter key brings its models into the pickers.
      void qc.invalidateQueries({ queryKey: keys.models });
      return qc.invalidateQueries({ queryKey: keys.credentials(orgId) });
    },
  });
}

/** What an endpoint lists before it is saved (ADR 0146). */
export function useEndpointModels(orgId: string) {
  const api = useApi();
  return useMutation({
    mutationFn: (input: Parameters<ApiClient["agents"]["endpointModels"]>[1]) =>
      api.agents.endpointModels(orgId, input),
  });
}

/** Changes an endpoint's models and prices; its models in the pickers follow. */
export function useSetEndpointModels(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { credentialId: string; models: EndpointModel[] }) =>
      api.agents.setEndpointModels(orgId, input.credentialId, input.models),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: keys.models });
      return qc.invalidateQueries({ queryKey: keys.credentials(orgId) });
    },
  });
}

/** The team map's drag (ADR 0148): the right hand posts a settings card in my DM with it; nothing changes yet. */
export function useProposeChannelMove(orgId: string) {
  const api = useApi();
  return useMutation({
    mutationFn: (input: { agentId: string; fromChannelId: string | null; toChannelId: string; reason: string }) =>
      api.agents.proposeChannelMove(orgId, input),
  });
}

/**
 * Responde a (ADR 0148 addendum): sets who agents report to at once; the team and the agents read again. Resolves with
 * what they were (for Desfazer, the same mutation with it).
 */
export function useSetAgentLines(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (changes: AgentLineChange[]) => api.agents.setLines(orgId, changes),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: keys.team(orgId) });
      void qc.invalidateQueries({ queryKey: keys.agents(orgId) });
      void qc.invalidateQueries({ queryKey: ["org", orgId, "agent"] });
    },
  });
}

// ── Agent groups (ADR 0083) ─────────────────────────────────────────────────

export const useAgentGroups = (orgId: string) => {
  const api = useApi();
  return useQuery({ queryKey: keys.agentGroups(orgId), queryFn: () => api.agentGroups.list(orgId), staleTime: 30_000 });
};

export type AgentGroupAction =
  | { type: "create"; name: string; agentIds?: string[]; color?: string; icon?: string; instructions?: string }
  | ({ type: "update"; groupId: string } & AgentGroupPatch)
  | { type: "remove"; groupId: string }
  | {
      type: "move";
      agentId: string;
      groupId: string | null;
      index?: number;
      /** Desfazer of a move that took the agent's pin off: pinned again at this place. */
      pinAt?: number;
    };

/**
 * Every change answers with all the groups. A move shows at once, and goes back if the server refuses it. Agents I put
 * in a group leave my pins (`unpinAgents`), so they land where I put them; `pinnedAt` in a move's result says where one
 * was.
 */
export function useAgentGroupAction(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const key = keys.agentGroups(orgId);
  const setView = useSetSidebarView(orgId);
  const pinnedAt = (agentId: string) =>
    qc.getQueryData<SidebarView>(keys.sidebarView(orgId))?.pins?.agents.indexOf(agentId) ?? -1;
  const unpin = (ids: readonly string[]) => {
    if (ids.some((id) => pinnedAt(id) >= 0)) setView((now) => unpinAgents(now, ids) ?? now);
  };
  return useMutation({
    mutationFn: (action: AgentGroupAction): Promise<AgentGroup[]> => {
      switch (action.type) {
        case "create":
          return api.agentGroups.create(orgId, {
            name: action.name,
            agentIds: action.agentIds,
            color: action.color,
            icon: action.icon,
            instructions: action.instructions,
          });
        case "update": {
          const { type: _, groupId, ...patch } = action;
          return api.agentGroups.update(orgId, groupId, patch);
        }
        case "remove":
          return api.agentGroups.remove(orgId, action.groupId);
        case "move":
          return api.agentGroups.move(orgId, action.agentId, { groupId: action.groupId, index: action.index });
      }
    },
    onMutate: async (action) => {
      if (action.type !== "move") return undefined;
      await qc.cancelQueries({ queryKey: key });
      const before = qc.getQueryData<AgentGroup[]>(key);
      if (before) qc.setQueryData(key, moveInGroups(before, action.agentId, action.groupId, action.index));
      const { agentId, pinAt } = action;
      const at = action.groupId ? pinnedAt(agentId) : -1;
      if (pinAt !== undefined) setView((now) => repinAgent(now, agentId, pinAt));
      else if (at >= 0) unpin([agentId]);
      return { before, pinnedAt: at };
    },
    onError: (_error, action, context) => {
      if (context?.before) qc.setQueryData(key, context.before);
      if (action.type === "move" && context && context.pinnedAt >= 0)
        setView((now) => repinAgent(now, action.agentId, context.pinnedAt));
    },
    onSuccess: (groups, action) => {
      qc.setQueryData(key, groups);
      if (action.type === "create") unpin(action.agentIds ?? []);
    },
  });
}

// ── Chat ────────────────────────────────────────────────────────────────────

/** The sidebar's channel categories, in order (ADR 0080). */
export const channelCategoriesQuery = (api: ApiClient, orgId: string) =>
  queryOptions({
    queryKey: keys.channelCategories(orgId),
    queryFn: () => api.chat.categories(orgId),
    staleTime: 30_000,
  });
export const useChannelCategories = (orgId: string) => useQuery(channelCategoriesQuery(useApi(), orgId));

/** After any layout change: the channels (their category and order) and the categories refetch. */
function refreshLayout(qc: QueryClient, orgId: string) {
  return Promise.all([
    qc.invalidateQueries({ queryKey: keys.channels(orgId) }),
    qc.invalidateQueries({ queryKey: keys.channelCategories(orgId) }),
  ]);
}

/** Admins: a new category at the end, optionally taking channels along. */
export function useCreateChannelCategory(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { name: string; channelIds?: string[] }) => api.chat.createCategory(orgId, input),
    onSuccess: () => refreshLayout(qc, orgId),
  });
}

export function useRenameChannelCategory(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { categoryId: string; name: string }) =>
      api.chat.renameCategory(orgId, input.categoryId, input.name),
    onSuccess: () => refreshLayout(qc, orgId),
  });
}

export function useDeleteChannelCategory(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (categoryId: string) => api.chat.deleteCategory(orgId, categoryId),
    onSuccess: () => refreshLayout(qc, orgId),
  });
}

export function usePlaceChannelCategory(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { categoryId: string; beforeCategoryId: string | null }) =>
      api.chat.placeCategory(orgId, input.categoryId, input.beforeCategoryId),
    onSuccess: () => refreshLayout(qc, orgId),
  });
}

/**
 * Puts a channel in a category (null: none), before another channel or at its end. The list moves at once
 * (the channel takes its new category) and refetches for the exact order.
 */
export function usePlaceChannel(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { channelId: string; categoryId: string | null; beforeChannelId?: string | null }) =>
      api.chat.place(orgId, input.channelId, { categoryId: input.categoryId, beforeChannelId: input.beforeChannelId }),
    onMutate: (input) => {
      qc.setQueryData<Channel[]>(keys.channels(orgId), (list) =>
        list?.map((c) => (c.id === input.channelId ? { ...c, categoryId: input.categoryId } : c)),
      );
    },
    onSettled: () => refreshLayout(qc, orgId),
  });
}

export const channelMembersQuery = (api: ApiClient, orgId: string, channelId: string) =>
  queryOptions({
    queryKey: keys.channelMembers(orgId, channelId),
    queryFn: async ({ client }) => {
      const members = await api.chat.members(orgId, channelId);
      readUnknownMembers(client, orgId, members);
      return members;
    },
    staleTime: 30_000,
    ...BACK_TO_TAB,
  });

export const useChannelMembers = (orgId: string, channelId: string, enabled = true) => {
  const api = useApi();
  return useQuery({ ...channelMembersQuery(api, orgId, channelId), enabled });
};

/** Messages per page: the latest page, then older pages on scroll-up. */
export const MESSAGES_PAGE = 100;
/** A thread's root and replies, in one read. */
export const THREAD_PAGE = 200;

/** Overlap kept before the newest cached message on incremental `after` reads so simultaneous inserts stay ordered cleanly. */
export const NEWER_READ_MARGIN_MS = 60_000;

function newestKept(list: readonly Message[] | undefined): Message | null {
  let newest: Message | null = null;
  for (const m of list ?? []) if (!m.local && (!newest || m.createdAt > newest.createdAt)) newest = m;
  return newest;
}

const OPEN_RECEIPT_STATUSES = new Set(["queued", "running", "waiting_approval", "waiting_input"]);

/**
 * Earliest cached message whose agent receipt is still in flight, so incremental catch-up reads back to refresh its
 * server receipt (e.g. a run that asked a question right before the channel subscription confirmed).
 */
function oldestOpenReceiptAt(list: readonly Message[] | undefined): number | null {
  let earliest: number | null = null;
  for (const m of list ?? []) {
    if (m.local || !m.receipts) continue;
    const handledAgents = new Set(m.receipts.handled.map((h) => h.agentId));
    const open =
      m.receipts.handled.some((h) => OPEN_RECEIPT_STATUSES.has(h.status)) ||
      m.receipts.pickedBy.some((id) => !handledAgents.has(id));
    if (!open) continue;
    const at = Date.parse(m.createdAt);
    if (Number.isFinite(at) && (earliest === null || at < earliest)) earliest = at;
  }
  return earliest;
}

/** Merges an incremental `after` page into the kept server messages without touching local pending copies. */
export function withNewer(kept: readonly Message[], newer: readonly Message[]): Message[] {
  if (newer.length === 0) return kept.filter((m) => !m.local);
  const read = new Set(newer.map((m) => m.id));
  return [...kept.filter((m) => !m.local && !read.has(m.id)), ...newer].sort((a, b) =>
    a.createdAt === b.createdAt ? (a.id < b.id ? -1 : a.id > b.id ? 1 : 0) : a.createdAt < b.createdAt ? -1 : 1,
  );
}

/** Seeds inline card details, poll/choice/block states, and approval cards from `include=cards` responses. */
export function seedCards(qc: QueryClient, orgId: string, cards: MessageCards) {
  for (const a of cards.artifacts) {
    qc.setQueryData(keys.artifact(orgId, a.id, a.shownVersion), a);
    if (a.shownVersion === a.version) qc.setQueryData(keys.artifact(orgId, a.id), a);
  }
  for (const p of cards.polls) qc.setQueryData(keys.poll(orgId, p.id), p);
  for (const c of cards.choices) qc.setQueryData(keys.choices(orgId, c.id), c);
  for (const b of cards.blocks)
    qc.setQueryData<BlockState>(keys.blockState(orgId, b.id, b.version), (old) => newerBlockState(old, b));
  for (const a of cards.approvals ?? []) qc.setQueryData(keys.approval(orgId, a.id), a);
}

/** Callback adapter writing `include=cards` payloads into `qc` for `orgId`. */
export const cardsInto = (qc: QueryClient, orgId: string) => (cards: MessageCards) => seedCards(qc, orgId, cards);

/**
 * The latest page of a conversation. Cached per channel and fresh for 30 s
 * (real-time events keep it current, and what they missed before the
 * channel's subscription was confirmed is added then), so switching back is
 * instant; then it revalidates in the background. Kept for days after leaving
 * it (`CHATS_KEPT` of them), so going back later still shows it at once. A read (a reconnect's
 * included) keeps my messages still sending or waiting for the connection.
 *
 * When a screen has kept this conversation continuously live since its last full-page read (`keptLive`), subsequent
 * reads ask only for `after` (`NEWER_READ_MARGIN_MS` before the newest kept message) and fall back to a whole page if
 * `newer.length === MESSAGES_PAGE`.
 */
export const messagesQuery = (api: ApiClient, orgId: string, channelId: string) =>
  queryOptions({
    queryKey: keys.messages(orgId, channelId),
    queryFn: async ({ client, queryKey }) => {
      const start = client.getQueryData<Message[]>(queryKey);
      const onCards = cardsInto(client, orgId);
      const session = liveSession(client, orgId, channelId);
      const newest = keptLive(client, orgId, channelId) ? newestKept(start) : null;
      if (newest && start) {
        const after = new Date(Date.parse(newest.createdAt) - NEWER_READ_MARGIN_MS).toISOString();
        const newer = await api.chat.messages(orgId, channelId, { after, limit: MESSAGES_PAGE, onCards });
        if (newer.length < MESSAGES_PAGE) {
          letOldChatsGo(client);
          servedLists(client).add(`${orgId}:${channelId}`);
          reopened(client).delete(`${orgId}:${channelId}`);
          const now = client.getQueryData<Message[]>(queryKey);
          return withLocalCopies(withNewer(now ?? start, newer), now, outbox.has, start);
        }
      }
      const read = await api.chat.messages(orgId, channelId, { limit: MESSAGES_PAGE, onCards });
      letOldChatsGo(client);
      servedLists(client).add(`${orgId}:${channelId}`);
      reopened(client).delete(`${orgId}:${channelId}`);
      if (session !== null && liveSession(client, orgId, channelId) === session)
        wholeReads(client).set(`${orgId}:${channelId}`, session);
      return withLocalCopies(read, client.getQueryData<Message[]>(queryKey), outbox.has, start);
    },
    staleTime: 30_000,
    gcTime: CHAT_KEPT_MS,
    retryDelay: 300,
  });

/**
 * Conversations kept in memory. `CHAT_KEPT_MS` alone would keep every one a person passed by; half an hour, the limit
 * before this one, emptied them all while the phone had the app asleep, so each opened with nothing to show.
 */
export const CHATS_KEPT = 30;

/** Lets go of the lists least recently read past `CHATS_KEPT`, never one on screen or with a message still sending. */
function letOldChatsGo(qc: QueryClient) {
  const lists = qc
    .getQueryCache()
    .findAll({
      predicate: (q) => q.queryKey[2] === "channel" && q.queryKey[4] === "messages" && q.queryKey.length === 5,
    })
    .sort((a, b) => b.state.dataUpdatedAt - a.state.dataUpdatedAt);
  for (const q of lists.slice(CHATS_KEPT)) {
    const idle = q.getObserversCount() === 0 && q.state.fetchStatus === "idle";
    if (idle && !(q.state.data as Message[] | undefined)?.some((m) => m.local)) qc.getQueryCache().remove(q);
  }
}

export const useMessages = (orgId: string, channelId: string, enabled = true) => {
  const api = useApi();
  return useQuery({ ...messagesQuery(api, orgId, channelId), enabled });
};

const NO_MESSAGES: readonly Message[] = [];

/**
 * These messages as their conversation's cached lists hold them (its channel's latest page and, in a thread, the
 * thread's), for a row that shows a piece of another message. The reader draws again when one of them arrives or
 * changes, never for the rest of the list; with no ids it listens to nothing.
 */
export function useCachedMessages(
  orgId: string,
  channelId: string,
  threadId: string | null | undefined,
  ids: readonly string[],
): readonly Message[] {
  const cache = useQueryClient().getQueryCache();
  const wanted = ids.join(" ");
  const hashes = useMemo(
    () => [
      hashKey(keys.messages(orgId, channelId)),
      ...(threadId ? [hashKey(keys.thread(orgId, channelId, threadId))] : []),
    ],
    [orgId, channelId, threadId],
  );
  const subscribe = useCallback(
    (changed: () => void) => {
      if (!wanted) return () => {};
      const stops = hashes.map((h) => onQueryEvent(cache, h, ["added", "updated", "removed"], changed));
      return () => {
        for (const stop of stops) stop();
      };
    },
    [cache, hashes, wanted],
  );
  const last = useRef(NO_MESSAGES);
  const read = () => {
    if (!wanted) return NO_MESSAGES;
    const set = new Set(wanted.split(" "));
    const found = hashes.flatMap((h) => (cache.get<Message[]>(h)?.state.data ?? []).filter((m) => set.has(m.id)));
    const before = last.current;
    if (found.length === before.length && found.every((m, i) => m === before[i])) return before;
    last.current = found;
    return found;
  };
  return useSyncExternalStore(subscribe, read, read);
}

/** Sidebar hover/focus: load a conversation before the click. */
export function usePrefetchMessages(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useCallback(
    (channelId: string) => {
      void qc.prefetchQuery(messagesQuery(api, orgId, channelId));
    },
    [api, qc, orgId],
  );
}

/** Conversations loaded when the workspace opens (no hover on a phone, nor before the first click). */
export const RECENT_PREFETCH = 5;

/** Prefetches a conversation's latest page (or thread) along with its thread summaries and consultations. */
export function prefetchConversation(
  qc: QueryClient,
  api: ApiClient,
  orgId: string,
  channelId: string,
  threadId?: string | null,
) {
  if (threadId) void qc.prefetchQuery(threadMessagesQuery(api, orgId, channelId, threadId));
  else {
    void qc.prefetchQuery(messagesQuery(api, orgId, channelId));
    void qc.prefetchQuery(channelThreadsQuery(api, orgId, channelId, "all"));
  }
  void qc.prefetchQuery(consultationsQuery(api, orgId, channelId));
}

/** Returns whether a conversation's cached list already contains `lastId` (and thread/consultation caches when `whole`). */
export function conversationKept(
  qc: QueryClient,
  orgId: string,
  channelId: string,
  lastId: string | null,
  whole = false,
): boolean {
  const list = qc.getQueryData<Message[]>(keys.messages(orgId, channelId));
  if (!list || (lastId !== null && !list.some((m) => m.id === lastId))) return false;
  if (!whole) return true;
  return (
    qc.getQueryData(keys.channelThreads(orgId, channelId, "all")) !== undefined &&
    qc.getQueryData(keys.consultations(orgId, channelId)) !== undefined
  );
}

/**
 * Once the lists arrive, loads the unread and most recent conversations while
 * the app is idle, once per organization: opening them is then instant. `whole`: also warms thread lists and
 * consultations (`prefetchConversation`). `enabled`: false until the screen that asks is ready for it (the web's first
 * screen, `useAfterBoot`).
 */
export function usePrefetchRecent(
  orgId: string,
  count = RECENT_PREFETCH,
  { whole = false, enabled = true }: { whole?: boolean; enabled?: boolean } = {},
) {
  const api = useApi();
  const qc = useQueryClient();
  const channels = useChannels(orgId);
  const dms = useDms(orgId);
  const ready = Boolean(channels.data && dms.data);
  useEffect(() => rememberWorkspace(qc, api, orgId), [qc, api, orgId]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: once the lists are in; later updates don't run it again
  useEffect(() => {
    if (!ready || !enabled) return;
    const ids = recentConversations(channels.data ?? [], dms.data ?? [], count);
    const lastIds = new Map<string, string | null>();
    for (const c of channels.data ?? []) lastIds.set(c.id, c.lastMessage?.id ?? null);
    for (const d of dms.data ?? []) lastIds.set(d.channelId, d.lastMessage?.id ?? null);
    // One conversation at a time (docs/adr/doug-0154-mobile-chat-fast-scroll.md): five pages with their cards asked
    // together took the connection from the first screen's own reads and the conversation the person opened.
    let stopped = false;
    const run = async () => {
      for (const id of ids) {
        if (stopped) return;
        if (conversationKept(qc, orgId, id, lastIds.get(id) ?? null, whole)) continue;
        if (whole) prefetchConversation(qc, api, orgId, id);
        await qc.prefetchQuery(messagesQuery(api, orgId, id));
      }
    };
    const idle = globalThis as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (handle: number) => void;
    };
    const start = () => void run();
    if (!idle.requestIdleCallback) {
      const timer = setTimeout(start, 300);
      return () => {
        stopped = true;
        clearTimeout(timer);
      };
    }
    const handle = idle.requestIdleCallback(start, { timeout: 2_000 });
    return () => {
      stopped = true;
      idle.cancelIdleCallback?.(handle);
    };
  }, [ready, enabled, orgId, count, whole, api, qc]);
}

/** A `#channel` link's card, when it opens (or when the link names a channel the list doesn't have). */
export const useChannelCard = (orgId: string, channelId: string, enabled = true) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.channelCard(orgId, channelId),
    queryFn: () => api.chat.card(orgId, channelId),
    enabled,
    staleTime: 30_000,
    retry: false,
  });
};

/**
 * The server's "not for you" (403) or "no such thing" (404) as an answer, `null`, instead of an error. A query that
 * fails keeps no data, so every refetch (a row coming back on screen, the app coming forward, an invalidation
 * while an agent writes) puts it back in `pending`: a pill fed by it would switch between its loading mark and its
 * words each time, and the message around it would change height.
 */
const orNothing = <T>(ask: Promise<T>): Promise<T | null> =>
  ask.catch((e: unknown) => {
    if (e instanceof ApiError && (e.status === 403 || e.status === 404)) return null;
    throw e;
  });

/** A pasted message link's pill: where the message is and who wrote it (`null`: one I can't see). */
export const useMessageCard = (orgId: string, messageId: string) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.messageCard(orgId, messageId),
    queryFn: () => orNothing(api.chat.messageCard(orgId, messageId)),
    staleTime: 60_000,
    retry: false,
  });
};

/** What an internal id in a text names (`IdRef`), for its pill; `null` (404) leaves the text as written. */
export const useIdRef = (orgId: string, id: string) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.idRef(orgId, id),
    queryFn: () => orNothing(api.chat.idRef(orgId, id)),
    staleTime: 5 * 60_000,
    retry: false,
  });
};

export function useJoinChannel(orgId: string, channelId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.chat.join(orgId, channelId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: keys.channels(orgId) });
      void qc.invalidateQueries({ queryKey: ["org", orgId, "channel", channelId] });
    },
  });
}

export function useAddChannelMember(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ channelId, member }: { channelId: string; member: { userId: string } | { agentId: string } }) =>
      api.chat.addMember(orgId, channelId, member),
    onSuccess: (_v, { channelId }) => qc.invalidateQueries({ queryKey: keys.channelMembers(orgId, channelId) }),
  });
}

/**
 * Puts a message in the right cache: the channel list, or its thread. Replaces the optimistic copy (same
 * `clientId`), which always waits in the channel list (a thread may not be loaded yet): a reply's copy is removed
 * from there too, or it would stay "sending…" next to the real one.
 */
export function cacheMessage(qc: ReturnType<typeof useQueryClient>, orgId: string, message: Message) {
  const channelKey = keys.messages(orgId, message.channelId);
  const key = message.threadId ? keys.thread(orgId, message.channelId, message.threadId) : channelKey;
  const withoutLocal = (list: Message[] | undefined) =>
    message.clientId ? list?.filter((m) => !(m.local && m.clientId === message.clientId)) : list;
  if (message.threadId && message.clientId) qc.setQueryData<Message[]>(channelKey, withoutLocal);
  // A thread no one read yet stays unread: a list started by one reply would pass for the whole thread, and open
  // without the replies before it. A read on its way may have missed this one, which it keeps (`withLocalCopies`).
  const query = qc.getQueryCache().find({ queryKey: key, exact: true });
  if (message.threadId && query?.state.data === undefined && query?.state.fetchStatus !== "fetching") {
    // Open on a read that failed: this one mustn't be lost with the rest of the thread.
    void qc.refetchQueries({ queryKey: key, exact: true, type: "active" });
    return;
  }
  // While that read is on its way, the root stands in as `useThreadMessages` shows it.
  const root = message.threadId ? cachedTopLevel(qc, orgId, message.threadId, message.channelId) : undefined;
  qc.setQueryData<Message[]>(key, (list) => upsertMessage(withoutLocal(list) ?? (root && [root]), message));
}

/**
 * The thread whose count a `message.created` moves. One too big for its event still says it; an agent's sticker or
 * GIF after its reply (ADR 0091) moves none.
 */
export function repliedThread(event: Extract<ChannelEvent, { type: "message.created" }>) {
  const threadId = event.message ? event.message.threadId : event.threadId;
  return threadId && !isMediaAfterReply(event.message?.meta) ? threadId : null;
}

/** A reply landed: the lists behind the thread lines, and that thread's header (count, last reply, who is in it). */
export function refreshRepliedThread(qc: ReturnType<typeof useQueryClient>, orgId: string, threadId: string) {
  void qc.invalidateQueries({
    queryKey: keys.threads(orgId),
    predicate: (q) => q.queryKey[3] !== "one" || q.queryKey[4] === threadId,
  });
  // A task's conversation: its count and last line on the task's dialog.
  if (qc.getQueryData<ThreadInfo>(keys.threadInfo(orgId, threadId))?.channelKind === "task")
    void qc.invalidateQueries({ queryKey: keys.issues(orgId) });
}

/**
 * A new top-level message may get agent replies in its thread: its thread's list starts now, with the message as
 * its root (what the server lists first), so a thread opened on it before any reply still shows it.
 */
export function startThreadCache(qc: ReturnType<typeof useQueryClient>, orgId: string, message: Message) {
  if (message.threadId) return;
  qc.setQueryData<Message[]>(keys.thread(orgId, message.channelId, message.id), (list) => list ?? [message]);
}

/**
 * A message straight into a DM (Início's "Peça a um agente", ADR 0108, and the profile card's box): the DM (made if
 * new), the message sent there and kept in its cache, so the conversation opens with it (and the agent at work).
 */
export function useSendDm(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ body, ...target }: DmTarget & { body: string }) => {
      const { channelId } = await api.dms.open(orgId, target);
      return api.chat.post(orgId, channelId, { body, clientId: newClientId() });
    },
    onSuccess: (message) => {
      cacheMessage(qc, orgId, message);
      void qc.invalidateQueries({ queryKey: keys.dms(orgId) });
    },
  });
}

const isMessageList = (key: readonly unknown[]) => key[4] === "messages" || key[4] === "thread";

/**
 * Reads a channel's open lists again once its events reach us (`subscribed`: what happened there before was
 * never sent to us) and adds what they lack, taking nothing away: a message heard live while this read was on
 * its way stays. A list's first read lands before; a list already shown waits for nothing (a read lost on a dead
 * connection held the new messages back until its deadline), and a read of it that lands later keeps what this one
 * added (`withLocalCopies`). Returns what it read.
 */
export async function catchUpChannel(
  api: ApiClient,
  qc: ReturnType<typeof useQueryClient>,
  orgId: string,
  channelId: string,
): Promise<Message[]> {
  const prefix = ["org", orgId, "channel", channelId];
  const first = (q: Query) => isMessageList(q.queryKey) && q.state.data === undefined;
  await qc.refetchQueries({ queryKey: prefix, fetchStatus: "fetching", predicate: first }, { cancelRefetch: false });
  const reads = qc
    .getQueryCache()
    .findAll({ queryKey: prefix, type: "active" })
    .flatMap(({ queryKey: [, , , , list, rootId] }) =>
      list === "messages"
        ? [newerThanKept(api, qc, orgId, channelId)]
        : list === "thread" && typeof rootId === "string"
          ? [
              api.chat.messages(orgId, channelId, {
                threadId: rootId,
                limit: THREAD_PAGE,
                onCards: cardsInto(qc, orgId),
              }),
            ]
          : [],
    );
  const settled = await Promise.allSettled(reads);
  // A read that failed (a deploy, a dropped connection) would leave its list without what it came for until a
  // reload: the lists read again through the query client, which tries again.
  if (settled.some((r) => r.status === "rejected"))
    void qc.invalidateQueries({ queryKey: prefix, predicate: (q) => isMessageList(q.queryKey) });
  const read = settled.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  const known = new Set(
    qc
      .getQueriesData<Message[]>({ queryKey: prefix, predicate: (q) => isMessageList(q.queryKey) })
      .flatMap(([, data]) => (Array.isArray(data) ? data.map((m) => m.id) : [])),
  );
  const added = read.filter((m) => !known.has(m.id));
  for (const m of added) cacheMessage(qc, orgId, m);
  // Only what it added: this runs on every channel opened, and a reconnect reads the thread lists on its own.
  for (const threadId of new Set(added.flatMap((m) => m.threadId ?? []))) refreshRepliedThread(qc, orgId, threadId);
  return read;
}

/**
 * What a channel's latest page lacks since it was read (docs/adr/doug-0154-mobile-chat-fast-scroll.md): what came
 * after its newest message, less `NEWER_READ_MARGIN_MS`, never the whole page again. Opening a conversation read its
 * page and then, once its events reached us, the same page with its cards a second time. A list with nothing kept, or
 * whose gap is a page or more, is read whole. A message changed while the list wasn't listening is the list's own read
 * to bring (`messagesQuery`, which a screen opening or the app coming back starts).
 */
async function newerThanKept(api: ApiClient, qc: QueryClient, orgId: string, channelId: string): Promise<Message[]> {
  const onCards = cardsInto(qc, orgId);
  const list = qc.getQueryData<Message[]>(keys.messages(orgId, channelId));
  const newest = newestKept(list);
  if (!newest) return api.chat.messages(orgId, channelId, { limit: MESSAGES_PAGE, onCards });
  const newestMs = Date.parse(newest.createdAt);
  const oldestOpen = oldestOpenReceiptAt(list);
  const anchorMs = oldestOpen !== null && Number.isFinite(newestMs) ? Math.min(newestMs, oldestOpen) : newestMs;
  const after = new Date(anchorMs - NEWER_READ_MARGIN_MS).toISOString();
  const newer = await api.chat.messages(orgId, channelId, { after, limit: MESSAGES_PAGE, onCards });
  if (newer.length < MESSAGES_PAGE) return newer;
  return api.chat.messages(orgId, channelId, { limit: MESSAGES_PAGE, onCards });
}

/**
 * Lists of a channel read from the server by this query client (a whole page, or what came after one), as opposed to a
 * copy brought back from the disk, which keeps only the newest `SNAPSHOT_MESSAGES`: a short copy is no conversation's
 * start, a short page read is.
 */
const servedListSets = new WeakMap<QueryClient, Set<string>>();
const servedLists = (qc: QueryClient) => {
  const set = servedListSets.get(qc) ?? new Set<string>();
  servedListSets.set(qc, set);
  return set;
};

/** Whether a channel's latest page in the cache was read from the server (see `servedLists`). */
export function messagesServed(qc: QueryClient, orgId: string, channelId: string): boolean {
  return servedListSets.get(qc)?.has(`${orgId}:${channelId}`) ?? false;
}

/**
 * A conversation shown again this soon after its last screen closed reads only what came after its newest message
 * (`keptLive`), not the whole page again: going back and forth between the list and a chat read 100 messages with
 * their cards each time. Past it, or after a reconnect (`catchUpWorkspace`), the page is read whole.
 */
export const REOPEN_NEWER_MS = 5 * 60_000;

/** Conversations whose last screen closed, with when, while the list was current: `REOPEN_NEWER_MS`. */
const leftSessions = new WeakMap<QueryClient, Map<string, number>>();
const leftAt = (qc: QueryClient) => {
  const map = leftSessions.get(qc) ?? new Map<string, number>();
  leftSessions.set(qc, map);
  return map;
};
/** Opened again within `REOPEN_NEWER_MS`: the close's own mark doesn't send its next read back to a whole page. */
const reopenedSessions = new WeakMap<QueryClient, Set<string>>();
const reopened = (qc: QueryClient) => {
  const set = reopenedSessions.get(qc) ?? new Set<string>();
  reopenedSessions.set(qc, set);
  return set;
};

/** The screens open on each conversation (a thread beside its channel is a second one), per query client. */
const openScreens = new WeakMap<QueryClient, Map<string, number>>();
const openSessions = new WeakMap<QueryClient, Map<string, number>>();
let nextSession = 1;
const wholeReadSessions = new WeakMap<QueryClient, Map<string, number>>();
const wholeReads = (qc: QueryClient) => {
  const map = wholeReadSessions.get(qc) ?? new Map<string, number>();
  wholeReadSessions.set(qc, map);
  return map;
};
const liveSession = (qc: QueryClient, orgId: string, channelId: string) =>
  openSessions.get(qc)?.get(`${orgId}:${channelId}`) ?? null;

/** Conversations of a workspace currently kept open by at least one screen. */
export function openConversationIds(qc: QueryClient, orgId: string): string[] {
  const prefix = `${orgId}:`;
  return [...(openScreens.get(qc)?.keys() ?? [])].flatMap((k) =>
    k.startsWith(prefix) ? [k.slice(prefix.length)] : [],
  );
}

/**
 * Catches a workspace up on a socket reconnect (`ADR 0268`): nothing sent while the socket was down reached this app, so
 * everything cached is marked stale and everything on screen reads again. Open conversations and `me` ask first, the
 * first-screen lists come in one `GET …/boot` (their own reads when it fails), and every other query on screen reads on
 * its own. What isn't shown waits until it is, and so does the message page of a conversation no screen has open. Falls
 * back to invalidating/refetching active queries when no workspace was registered via `rememberWorkspace`.
 */
export function catchUpWorkspace(qc: QueryClient, full: boolean): Promise<unknown> {
  const options = { cancelRefetch: false };
  const shown = workspaces.get(qc);
  // Nothing was heard while the socket was down: a list kept from before reads whole when it shows again.
  if (full) forgetKeptLists(qc, shown?.orgId ?? "");
  if (!shown) return full ? qc.invalidateQueries(undefined, options) : qc.refetchQueries({ type: "active" }, options);
  const { api, orgId } = shown;
  const open = new Set(openConversationIds(qc, orgId));
  const inOrg = (k: readonly unknown[]) => k[0] === "org" && k[1] === orgId;
  const conversation = (k: readonly unknown[]) =>
    inOrg(k) &&
    ((k[2] === "channel" && open.has(k[3] as string)) ||
      (k[2] === "threads" && k[3] === "channel" && open.has(k[4] as string)) ||
      (k[2] === "dmReads" && open.has(k[3] as string)));
  const messagePage = (k: readonly unknown[]) => k[0] === "org" && k[2] === "channel" && k[4] === "messages";
  const page = (k: readonly unknown[]) => conversation(k) && messagePage(k);
  const first = (q: Query) => q.queryHash === ME_HASH || conversation(q.queryKey);
  const covered = new Set(BOOT_PART_NAMES.map((n) => hashKey(BOOT_SEEDS[n].key(orgId))));
  void qc.invalidateQueries({ refetchType: "none", predicate: (q) => full || !page(q.queryKey) });
  const openFirst = qc.refetchQueries({ type: "active", predicate: first }, options);
  const lists = readBoot(qc, api, orgId, { force: true }).then((read) =>
    read ? undefined : qc.refetchQueries({ type: "active", predicate: (q) => covered.has(q.queryHash) }, options),
  );
  // Whatever else is on screen (a thread's header, who is online, a plan's limits, a board): an answer asked before the
  // reconnect may be older than what was missed, so it is asked anew.
  const rest = qc.refetchQueries({
    type: "active",
    predicate: (q) => !first(q) && !covered.has(q.queryHash) && !messagePage(q.queryKey),
  });
  return Promise.all([openFirst, lists, rest]);
}

/**
 * Returns true while a conversation has remained open in the same live session since its last full-page read and has
 * not been marked invalidated since, allowing `messagesQuery` to read incrementally with `after`.
 */
export function keptLive(qc: QueryClient, orgId: string, channelId: string): boolean {
  const key = `${orgId}:${channelId}`;
  const session = liveSession(qc, orgId, channelId);
  if (session === null || wholeReads(qc).get(key) !== session) return false;
  const state = qc.getQueryState(keys.messages(orgId, channelId));
  if (!state) return false;
  // Marked by its own close and opened again soon after: nothing else marked it since (`forgetKeptLists`).
  return state.isInvalidated === false || reopened(qc).has(key);
}

/** A workspace's lists (every workspace's with no id) kept from before a gap (a reconnect): each reads whole next time. */
function forgetKeptLists(qc: QueryClient, orgId: string) {
  const ours = (k: string) => orgId === "" || k.startsWith(`${orgId}:`);
  for (const map of [wholeReads(qc), leftAt(qc)]) for (const k of [...map.keys()]) if (ours(k)) map.delete(k);
  for (const k of [...reopened(qc)]) if (ours(k)) reopened(qc).delete(k);
}

/**
 * A screen opened that applies a conversation's live events to its caches; call what this returns when it closes.
 * Once its last one closes, nothing keeps those caches current: they are marked stale, not read, so the next showing
 * reads them whatever their `staleTime`, within which it would show the conversation (and its thread lines) as it
 * was when it closed.
 */
export function openConversation(qc: QueryClient, orgId: string, channelId: string): () => void {
  const counts = openScreens.get(qc) ?? new Map<string, number>();
  openScreens.set(qc, counts);
  const key = `${orgId}:${channelId}`;
  counts.set(key, (counts.get(key) ?? 0) + 1);
  const sessions = openSessions.get(qc) ?? new Map<string, number>();
  openSessions.set(qc, sessions);
  if (!sessions.has(key)) {
    const session = nextSession++;
    sessions.set(key, session);
    // Back within `REOPEN_NEWER_MS` of its last close, the list it left still current then: its next read asks only
    // for what came after (`keptLive`).
    const left = leftAt(qc).get(key);
    leftAt(qc).delete(key);
    if (left !== undefined && Date.now() - left < REOPEN_NEWER_MS) {
      wholeReads(qc).set(key, session);
      reopened(qc).add(key);
    }
  }
  let closed = false;
  return () => {
    if (closed) return;
    closed = true;
    const left = (counts.get(key) ?? 1) - 1;
    if (left > 0) return void counts.set(key, left);
    counts.delete(key);
    // Current as it closes (read whole in this stay, nothing marked it since): kept for a quick return.
    const current = keptLive(qc, orgId, channelId);
    sessions.delete(key);
    wholeReads(qc).delete(key);
    reopened(qc).delete(key);
    if (current) leftAt(qc).set(key, Date.now());
    const conversation = ["org", orgId, "channel", channelId];
    // A read still on its way would be joined by the next showing, which would take an answer older than itself.
    void qc.cancelQueries({ queryKey: conversation, predicate: (q) => q.getObserversCount() === 0 });
    void qc.invalidateQueries({ queryKey: conversation, refetchType: "none" });
    void qc.invalidateQueries({ queryKey: keys.threads(orgId), refetchType: "none" });
  };
}

/** A read's receipts on the copies of its messages the channel's lists hold (nothing else of them changes). */
export function cacheReceipts(
  qc: ReturnType<typeof useQueryClient>,
  orgId: string,
  channelId: string,
  read: Message[],
) {
  const receipts = new Map(read.flatMap((m) => (m.receipts ? [[m.id, m.receipts] as const] : [])));
  qc.setQueriesData<Message[]>(
    { queryKey: ["org", orgId, "channel", channelId], predicate: (q) => isMessageList(q.queryKey) },
    (list) =>
      list?.some((m) => receipts.has(m.id) && m.receipts !== receipts.get(m.id))
        ? list.map((m) => {
            const r = receipts.get(m.id);
            return r && m.receipts !== r ? { ...m, receipts: r } : m;
          })
        : list,
  );
}

/**
 * A card's meta changed (`patch` gives the keys that change, from the meta it has): that message in every loaded
 * list of its channel.
 */
export function cacheMessageMeta(
  qc: ReturnType<typeof useQueryClient>,
  orgId: string,
  channelId: string,
  messageId: string,
  patch: (meta: Record<string, unknown>) => Record<string, unknown>,
) {
  qc.setQueriesData({ queryKey: ["org", orgId, "channel", channelId] }, (data: unknown) => {
    if (!Array.isArray(data)) return data;
    const list = data as Message[];
    if (!list.some((m) => m && m.id === messageId)) return data;
    return list.map((m) => (m.id === messageId ? { ...m, meta: { ...(m.meta ?? {}), ...patch(m.meta ?? {}) } } : m));
  });
}

/**
 * An agent's proposal of a new agent was decided (ADR 0081): the decision on its card in the chat, which already
 * holds the draft, and its own query again.
 */
export function cacheAgentProposal(
  qc: ReturnType<typeof useQueryClient>,
  orgId: string,
  where: { channelId: string; messageId: string },
  { state, agentId, decidedByUserId, decidedAt, applied, routineId, askedAt }: AgentProposalDecision,
) {
  cacheMessageMeta(qc, orgId, where.channelId, where.messageId, (meta) => ({
    actionCard: {
      ...(meta.actionCard as Record<string, unknown> | undefined),
      state,
      agentId,
      decidedByUserId,
      decidedAt,
      ...(applied ? { applied } : {}),
      ...(routineId ? { routineId } : {}),
      ...(askedAt ? { askedAt } : {}),
    },
  }));
  void qc.invalidateQueries({ queryKey: keys.agentProposal(orgId, where.messageId) });
}

/**
 * A new message's `clientId`: sent again with the same one (its answer was lost), it's written only once. A v4 UUID
 * also on a plain-http page, where `crypto.randomUUID` is missing but `getRandomValues` isn't, since some routes take
 * only a UUID.
 */
export const newClientId = (): string => {
  // Read off `globalThis`: a runtime with no `crypto` at all (the phone's Hermes before its shim) throws on the bare name.
  const c = (globalThis as { crypto?: Partial<Crypto> }).crypto;
  if (typeof c?.randomUUID === "function") return c.randomUUID();
  const b = new Uint8Array(16);
  // Only a duplicate guard, never a secret: with no random source at all, `Math.random` is enough.
  if (typeof c?.getRandomValues === "function") c.getRandomValues(b);
  else for (let i = 0; i < b.length; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = ((b[6] ?? 0) & 0x0f) | 0x40;
  b[8] = ((b[8] ?? 0) & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};

/**
 * What `chat.post` gets for a message of mine: the quoted message, the files by id and a GIF or a sticker by what
 * names it (ADR 0091), from which the server builds the real meta (it checks them).
 */
function postBody({ body, clientId, threadId, meta, steer }: PostInput) {
  const replyTo = replyOf(meta)?.messageId;
  const attachments = artifactRefs(meta).map((r) => r.id);
  const media = messageMediaOf(meta);
  // The quote bar of a live file's conversation (ADR 0199): the server adds the file's kind and title.
  const about = liveRefOf(meta);
  // The page beside the conversation, from the browser extension (docs/adr/doug-0078-browser-extension.md).
  const page = pageRefOf(meta);
  return {
    body,
    clientId,
    ...(threadId ? { threadId } : {}),
    ...(replyTo ? { replyTo } : {}),
    ...(attachments.length > 0 ? { attachments } : {}),
    ...(threadId && meta?.[OPEN_THREAD] === true ? { openThread: true } : {}),
    ...(steer ? { steer } : {}),
    ...(media ? { media: postedMedia(media) } : {}),
    ...(about
      ? { liveRef: { artifactId: about.artifactId, ...(about.selection ? { selection: about.selection } : {}) } }
      : {}),
    ...(page ? { page } : {}),
  };
}

/** The server's copy of a message I sent, in place of its local one. */
function cacheSent(qc: QueryClient, orgId: string, message: Message, { clientId, threadId, meta }: PostInput) {
  // Written in the thread panel: it stays out of the channel while the thread list catches up
  // (the realtime event may come later, or not at all).
  const opened = Boolean(threadId) && meta?.[OPEN_THREAD] === true;
  const echoed = {
    ...message,
    clientId: message.clientId ?? clientId,
    ...(opened ? { meta: { ...message.meta, [OPEN_THREAD]: true } } : {}),
  };
  cacheMessage(qc, orgId, echoed);
  if (opened) {
    void qc.invalidateQueries({ queryKey: keys.threads(orgId), predicate: (q) => q.queryKey[3] !== "one" });
  }
  return echoed;
}

/**
 * Sends a message optimistically: it appears at once (`local: "pending"`),
 * is replaced by the server's copy (matched by `clientId`, from the response
 * or the WebSocket, whichever comes first), or turns `failed` with a retry.
 * One with no answer from the server waits in the `outbox` instead.
 */
export function usePostMessage(orgId: string, channelId: string, options: PostMessageOptions) {
  return useMutation(postMessageMutation(useApi(), useQueryClient(), orgId, channelId, options));
}

export interface PostMessageOptions {
  me: { id: string };
  /** Agents the text mentions (client-side guess, for the instant "pensando…" row). */
  mentioned?: (body: string) => string[];
  onSent?: (message: Message, local: Message) => void;
  onOptimistic?: (local: Message) => void;
  /**
   * The server refused it, or no answer came (the message turns "failed" either way: with a retry, or waiting in
   * the `outbox` when `waits`). `clientId` is the failed message's (its optimistic copy's).
   */
  onFailed?: (error: unknown, failed: { clientId: string; waits: boolean }) => void;
}

/** `usePostMessage`'s mutation, for a `MutationObserver` outside React (tests). */
export function postMessageMutation(
  api: ApiClient,
  qc: QueryClient,
  orgId: string,
  channelId: string,
  options: PostMessageOptions,
) {
  const key = keys.messages(orgId, channelId);
  return mutationOptions({
    meta: { silent: true },
    // Always tried: paused while the browser says offline, it would stay "enviando…" (and out of the outbox) until an
    // `online` event a sleep or a webview may never fire. Offline it fails at once and waits in the outbox instead.
    networkMode: "always",
    // A POST a dead connection holds would keep it "enviando…" for good: past `SEND_ANSWER_MS` it waits in the outbox
    // and goes again with the same `clientId` (written once), unless its copy comes over the socket first.
    mutationFn: (input: PostInput) => answerWithin(api.chat.post(orgId, channelId, postBody(input)), SEND_ANSWER_MS),
    onMutate: ({ body, clientId, threadId, meta }) => {
      const local: Message = {
        id: `local-${clientId}`,
        channelId,
        threadId: threadId ?? null,
        author: { type: "person", id: options.me.id },
        body,
        mentionedAgentIds: options.mentioned?.(body) ?? [],
        agentRunId: null,
        meta: meta ?? {},
        clientId,
        local: "pending",
        createdAt: new Date().toISOString(),
      };
      qc.setQueryData<Message[]>(key, (list) =>
        upsertMessage(
          list?.filter((m) => m.id !== local.id),
          local,
        ),
      );
      options.onOptimistic?.(local);
      playSound("send");
      return { local };
    },
    onSuccess: (message, input, ctx) => {
      outbox.remove(input.clientId);
      const echoed = cacheSent(qc, orgId, message, input);
      if (ctx?.local) options.onSent?.(echoed, ctx.local);
    },
    onError: (error, { clientId }, ctx) => {
      // No answer from the server (no internet, or it is restarting): it waits, and goes out again from whatever
      // screen is open once the connection is back (`useSendWaiting`).
      const waits = sendWaits(error);
      if (waits && ctx?.local) outbox.add(orgId, ctx.local);
      options.onFailed?.(error, { clientId, waits });
      qc.setQueryData<Message[]>(key, (list) =>
        list?.map((m) =>
          m.local && m.clientId === clientId
            ? { ...m, local: "failed" as const, sendFailure: waits ? undefined : sendFailureOf(error) }
            : m,
        ),
      );
    },
  });
}

/** How long a send waits for the server's answer before it counts as unanswered (`answerWithin`). */
export const SEND_ANSWER_MS = 20_000;

/** Local copies of recordings on their way, to play before the server has them: `clientId` → object URL. */
const voiceLocal = new Map<string, string>();
export const voiceLocalUrl = (clientId: string | null | undefined) => (clientId ? voiceLocal.get(clientId) : undefined);

/** Client-only key on a recording's optimistic meta: it waits for a connection. */
export const VOICE_WAITING = "voiceWaiting";

const VOICE_RETRY_MS = [3_000, 10_000, 30_000];

/** Until the connection seems back, or a little while. */
function voiceRetryWait(attempt: number) {
  const ms = VOICE_RETRY_MS[Math.min(attempt, VOICE_RETRY_MS.length - 1)] ?? 30_000;
  return new Promise<void>((done) => {
    const finish = () => {
      clearTimeout(timer);
      globalThis.removeEventListener?.("online", finish);
      done();
    };
    const timer = setTimeout(finish, ms);
    globalThis.addEventListener?.("online", finish);
  });
}

/** A recording that won't become a message: its bubble goes, and its local copy with it. */
export function dropLocalVoice(qc: QueryClient, orgId: string, channelId: string, clientId: string) {
  const url = voiceLocal.get(clientId);
  if (url) URL.revokeObjectURL(url);
  voiceLocal.delete(clientId);
  const without = (list: Message[] | undefined) => list?.filter((m) => !(m.local && m.clientId === clientId));
  qc.setQueryData<Message[]>(keys.messages(orgId, channelId), without);
}

/**
 * Sends a recording (ADR 0100): its bubble appears at once and stays until the server's message replaces it (same
 * `clientId`). Without a connection the recording waits in memory and goes when it comes back, with the same
 * `clientId`, so a send whose answer was lost is stored once. `onRefused`: the server said no, and the bubble went.
 * `text` and the files in `meta.artifacts` (as `localMeta` writes them) go in the same message. Resolves false when
 * the server refused it, so the caller can give the text and the files back.
 */
export function useSendVoice(
  orgId: string,
  channelId: string,
  options: { me: { id: string }; onRefused?: (error: unknown) => void },
) {
  const api = useApi();
  const qc = useQueryClient();
  const key = keys.messages(orgId, channelId);
  const latest = useRef(options);
  latest.current = options;
  return useCallback(
    async (input: {
      blob: Blob;
      durationMs: number;
      peaks: number[];
      threadId: string | null;
      replyTo: string | null;
      language: string | null;
      meta?: Record<string, unknown>;
      text?: string;
    }): Promise<boolean> => {
      const { blob, durationMs, peaks, threadId, replyTo, language, meta } = input;
      const text = input.text?.trim() ?? "";
      const attachments = artifactRefs(meta).map((r) => r.id);
      const clientId = newClientId();
      voiceLocal.set(clientId, URL.createObjectURL(blob));
      const local: Message = {
        id: `local-${clientId}`,
        channelId,
        threadId,
        author: { type: "person", id: latest.current.me.id },
        body: text,
        mentionedAgentIds: [],
        agentRunId: null,
        meta: { ...meta, voice: { clipId: "", durationMs, peaks, ...(text ? { text } : {}) } },
        clientId,
        local: "pending",
        createdAt: new Date().toISOString(),
      };
      qc.setQueryData<Message[]>(key, (list) => upsertMessage(list, local));
      playSound("send");
      const waiting = (on: boolean) =>
        qc.setQueryData<Message[]>(key, (list) =>
          list?.map((m) =>
            m.local && m.clientId === clientId ? { ...m, meta: { ...m.meta, [VOICE_WAITING]: on } } : m,
          ),
        );
      for (let attempt = 0; ; attempt++) {
        try {
          await api.voice.send(orgId, channelId, {
            blob,
            durationMs,
            peaks,
            clientId,
            threadId,
            replyTo,
            language,
            ...(text ? { text } : {}),
            ...(attachments.length > 0 ? { attachments } : {}),
          });
          waiting(false);
          return true;
        } catch (error) {
          if (!sendWaits(error)) {
            dropLocalVoice(qc, orgId, channelId, clientId);
            latest.current.onRefused?.(error);
            return false;
          }
          waiting(true);
          await voiceRetryWait(attempt);
        }
      }
    },
    [api, qc, key, orgId, channelId],
  );
}

/**
 * Client-only key on a reply's optimistic meta: written in the thread panel ("Responder"), so the
 * server marks the thread `openedByReplyAt` (a retry sends it again).
 */
export const OPEN_THREAD = "openThread";

/**
 * A message to post. `meta` is the optimistic copy's (`replyTo`, `artifacts`, `media`): only the quoted
 * message id, the file ids and what names a GIF or a sticker go to the server, which writes the real meta.
 */
interface PostInput {
  body: string;
  clientId: string;
  threadId?: string | null;
  meta?: Record<string, unknown>;
  /** "Parar e mandar": an agent working here stops its current step and reads it now. */
  steer?: "now";
}

/** How a message goes out while an agent works: joins its task (default) or stops it to read now. */
export interface SendOptions {
  steer?: "now";
}

/**
 * `send(body)` for a new message; `retry(local)` for one that failed (same quote and files).
 * `send(body, threadId, { steer: "now" })` ("Parar e mandar"): `steer` may come in the third
 * argument (it never reaches the optimistic copy's meta) or in `options`. A retry joins the task.
 */
export function sendHelpers(mutation: ReturnType<typeof usePostMessage>) {
  return {
    send: (body: string, threadId?: string | null, meta?: Record<string, unknown>, options: SendOptions = {}) => {
      const given: Record<string, unknown> = meta ?? {};
      const { steer: inMeta, ...rest } = given;
      const steer = options.steer ?? (inMeta === "now" ? "now" : undefined);
      mutation.mutate({
        body,
        clientId: newClientId(),
        threadId,
        meta: meta ? rest : undefined,
        ...(steer ? { steer } : {}),
      });
    },
    retry: (local: Message) =>
      mutation.mutate({
        body: local.body,
        clientId: local.clientId ?? newClientId(),
        threadId: local.threadId,
        meta: local.meta,
      }),
  };
}

const flushing = new Map<string, Promise<boolean>>();

/**
 * Sends my messages that wait in the organization (`outbox`), whatever screen is open: in the order they were
 * written, and one run at a time, so none goes out twice at once. The server's copy takes the waiting one's place.
 * While the server still doesn't answer, the rest keeps waiting. One it refuses leaves the outbox and turns
 * "Não enviada" (`onRefused`). True while something still waits.
 */
export function flushOutbox(
  api: ApiClient,
  qc: QueryClient,
  orgId: string,
  onRefused?: (error: unknown) => void,
): Promise<boolean> {
  const running = flushing.get(orgId);
  if (running) return running;
  const run = (async () => {
    const me = qc.getQueryData<Me | null>(keys.me)?.user.id;
    for (const local of outbox.of(orgId)) {
      if (!me) return true;
      const clientId = local.clientId ?? "";
      // Someone else's, from before a sign-in on this device: never sent as me.
      if (local.author.id !== me) {
        outbox.remove(clientId);
        continue;
      }
      const input: PostInput = { body: local.body, clientId, threadId: local.threadId, meta: local.meta };
      try {
        const message = await answerWithin(api.chat.post(orgId, local.channelId, postBody(input)), SEND_ANSWER_MS);
        outbox.remove(clientId);
        // A conversation the cache let go meanwhile reads it from the server when it opens.
        if (qc.getQueryData(keys.messages(orgId, local.channelId))) cacheSent(qc, orgId, message, input);
      } catch (error) {
        if (sendWaits(error)) return true;
        outbox.remove(clientId);
        qc.setQueryData<Message[]>(keys.messages(orgId, local.channelId), (list) =>
          list?.map((m) => (m.local && m.clientId === clientId ? { ...m, sendFailure: sendFailureOf(error) } : m)),
        );
        onRefused?.(error);
      }
    }
    return false;
  })().finally(() => flushing.delete(orgId));
  flushing.set(orgId, run);
  return run;
}

/**
 * What I sent while the connection was down goes out when it's back, whatever screen is open (`flushOutbox`), and
 * again every `OUTBOX_RETRY_MS` while the socket stays open and it still waits. `onRefused`: the server refused one.
 */
export function useSendWaiting(
  orgId: string,
  connection: RealtimeConnection | null,
  onRefused: (error: unknown) => void,
) {
  const api = useApi();
  const qc = useQueryClient();
  const refused = useRef(onRefused);
  refused.current = onRefused;
  useEffect(() => {
    if (!connection) return;
    return keepSending(connection, () => flushOutbox(api, qc, orgId, (error) => refused.current(error)));
  }, [api, qc, orgId, connection]);
}

// ── Management (phase 4) ────────────────────────────────────────────────────

export const useOverview = (orgId: string) => {
  const api = useApi();
  return useQuery({ queryKey: keys.overview(orgId), queryFn: () => api.orgs.overview(orgId), staleTime: 30_000 });
};

/**
 * Whether the workspace bills per use (`workspaceUsesApi`): only then a screen shows a budget, the API per agent or
 * what the API cost. False while loading, so a workspace on plans alone never shows a budget that then leaves.
 */
export function useWorkspaceUsesApi(orgId: string) {
  const overview = useOverview(orgId).data;
  const agents = useAgents(orgId).data ?? [];
  const ai = useAiStatus(orgId).data;
  return workspaceUsesApi(agents, ai, overview?.budgetUsedPercent ?? 0);
}

export const useSettings = (orgId: string) => {
  const api = useApi();
  return useQuery({ queryKey: keys.settings(orgId), queryFn: () => api.orgs.settings(orgId) });
};

export function useUpdateSettings(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Parameters<ApiClient["orgs"]["updateSettings"]>[1]) => api.orgs.updateSettings(orgId, input),
    onSuccess: (settings) => {
      qc.setQueryData(keys.settings(orgId), settings);
      void qc.invalidateQueries({ queryKey: keys.me });
      void qc.invalidateQueries({ queryKey: keys.overview(orgId) });
      // The default agent budget moves every percentage that follows it.
      void qc.invalidateQueries({ queryKey: keys.usageReport(orgId) });
      void qc.invalidateQueries({ queryKey: keys.agents(orgId) });
      // A new GIF rating (or GIFs back on) changes what every search finds (ADR 0091).
      void qc.invalidateQueries({ queryKey: keys.gifs(orgId) });
      void qc.invalidateQueries({
        predicate: (q) => q.queryKey[0] === "org" && q.queryKey[1] === orgId && q.queryKey[4] === "detail",
      });
    },
  });
}

/** Sets the workspace's approvals level: the settings and every agent's level show it at once. */
export function useSetWorkspaceApprovalsLevel(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { level: ApprovalsLevel; everyAgent?: boolean; neverAskReason?: string }) =>
      api.orgs.setApprovalsLevel(orgId, input),
    onSuccess: ({ level }) => {
      qc.setQueryData<OrgSettings>(keys.settings(orgId), (s) => (s ? { ...s, approvalsLevel: level } : s));
      levelsChanged(qc, orgId);
    },
  });
}

/** A change of when an agent asks: its own level, or with `everyAgent` the workspace's for every agent. */
export interface WhenAsksChange {
  agentId: string;
  level: ApprovalsLevel;
  everyAgent?: boolean;
  /** Why it never asks, with "never" when none is written yet (docs/adr/doug-0152-auditable-ai-governance.md). */
  neverAskReason?: string;
}

/**
 * When an agent asks ("Change when it asks" on the web, the request's screen on the phone): one agent's own level, or
 * with `everyAgent` the workspace's for every agent (their own choices cleared). Resolves to the levels before, for
 * "Undo" (`undoWhenAsksMutation`). Saved, the new levels are in the agents' list before it is read again
 * (`showLevels`): between the save and that read, a row showing the level went back to the old one. For a
 * `MutationObserver` outside React (tests); `useChangeWhenAsks` in the apps.
 */
export function changeWhenAsksMutation(api: ApiClient, qc: QueryClient, orgId: string) {
  return mutationOptions({
    mutationFn: async ({ agentId, level, everyAgent, neverAskReason }: WhenAsksChange) => {
      const [agents, settings] = await Promise.all([
        qc.ensureQueryData({ queryKey: keys.agents(orgId), queryFn: () => api.agents.list(orgId) }),
        everyAgent
          ? qc.ensureQueryData({ queryKey: keys.settings(orgId), queryFn: () => api.orgs.settings(orgId) })
          : null,
      ]);
      const before = levelsBefore(settings?.approvalsLevel ?? "risky", agents, everyAgent ? undefined : agentId);
      const why = neverAskReason ? { neverAskReason } : {};
      if (everyAgent) await api.orgs.setApprovalsLevel(orgId, { level, everyAgent: true, ...why });
      else await api.agents.update(orgId, agentId, { approvalsLevel: level, ...why });
      return before;
    },
    onSuccess: (_before: LevelsBefore, { agentId, level, everyAgent }: WhenAsksChange) => {
      // As the server saved it: the agent's own choice, or every agent following the workspace's new level.
      showLevels(
        qc,
        orgId,
        (a) =>
          everyAgent
            ? { approvalsLevel: level, approvalsLevelOwn: false }
            : a.id === agentId
              ? { approvalsLevel: level, approvalsLevelOwn: true }
              : undefined,
        everyAgent ? level : undefined,
      );
      levelsChanged(qc, orgId);
    },
  });
}

export function useChangeWhenAsks(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation(changeWhenAsksMutation(api, qc, orgId));
}

/**
 * "Undo" after a change of when an agent asks: the workspace's level (for every agent) and each agent's choice come
 * back, in the agents' list at once as the server answered each one (`showLevels`), before it is read again.
 */
export function undoWhenAsksMutation(api: ApiClient, qc: QueryClient, orgId: string) {
  return mutationOptions({
    mutationFn: async ({ before, everyAgent }: { before: LevelsBefore; everyAgent?: boolean }) => {
      // Checked before any change, so Undo never stops halfway: "Nunca perguntar" put back needs the reason each agent
      // kept (the server keeps it when the level changes; docs/adr/doug-0152-auditable-ai-governance.md).
      const agents = await qc.ensureQueryData({ queryKey: keys.agents(orgId), queryFn: () => api.agents.list(orgId) });
      if (undoNeedsReason(before, agents, everyAgent)) {
        throw new ApiError(
          400,
          "aiGov.neverAskReasonRequired",
          'Say why this agent may act without asking before choosing "Never ask"',
        );
      }
      if (everyAgent) await api.orgs.setApprovalsLevel(orgId, { level: before.workspace });
      const saved: Agent[] = [];
      // ponytail: one request per agent that had its own choice, a batch call if workspaces with many appear.
      for (const a of before.agents) saved.push(await api.agents.update(orgId, a.id, { approvalsLevel: a.level }));
      return saved;
    },
    onSuccess: (saved: Agent[], { before, everyAgent }: { before: LevelsBefore; everyAgent?: boolean }) => {
      const back = new Map(saved.map((a) => [a.id, a]));
      showLevels(
        qc,
        orgId,
        (a) => {
          const own = back.get(a.id);
          if (own) return { approvalsLevel: own.approvalsLevel, approvalsLevelOwn: own.approvalsLevelOwn };
          // For every agent, the ones given no choice of their own back follow the workspace's level, put back too.
          return everyAgent && a.approvalsLevelOwn === false ? { approvalsLevel: before.workspace } : undefined;
        },
        everyAgent ? before.workspace : undefined,
      );
      levelsChanged(qc, orgId);
    },
  });
}

export function useUndoWhenAsks(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation(undoWhenAsksMutation(api, qc, orgId));
}

/**
 * Saved levels in the agents' list (`level`: an agent's level and whether it is its own, undefined to leave it as
 * listed) and the workspace's in its settings, before `levelsChanged` reads them again.
 */
function showLevels(
  qc: QueryClient,
  orgId: string,
  level: (a: Agent) => Pick<Agent, "approvalsLevel" | "approvalsLevelOwn"> | undefined,
  workspace?: ApprovalsLevel,
) {
  qc.setQueryData<Agent[]>(keys.agents(orgId), (list) =>
    list?.map((a) => {
      const now = level(a);
      return now ? { ...a, ...now } : a;
    }),
  );
  if (workspace)
    qc.setQueryData<OrgSettings>(keys.settings(orgId), (s) => (s ? { ...s, approvalsLevel: workspace } : s));
}

function levelsChanged(qc: QueryClient, orgId: string) {
  void qc.invalidateQueries({ queryKey: keys.settings(orgId) });
  void qc.invalidateQueries({ queryKey: keys.agents(orgId) });
  void qc.invalidateQueries({
    predicate: (q) => q.queryKey[0] === "org" && q.queryKey[1] === orgId && q.queryKey[4] === "detail",
  });
}

export const usePeople = (orgId: string) => {
  const api = useApi();
  return useQuery({ queryKey: keys.people(orgId), queryFn: () => api.orgs.people(orgId), staleTime: 30_000 });
};

/**
 * Your availability and line (ADR 0084), shown at once in the people (yours is the only row that changes);
 * the server's answer replaces it, and everyone else's list follows on `member.status`.
 */
export function useSetMyStatus(orgId: string, userId: string | undefined) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: StatusInput) => api.orgs.setStatus(orgId, input),
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: keys.people(orgId) });
      const before = qc.getQueryData<Person[]>(keys.people(orgId));
      qc.setQueryData<Person[]>(keys.people(orgId), (people) =>
        people?.map((p) => (p.userId === userId ? withStatus(p, input) : p)),
      );
      return { before };
    },
    onError: (_e, _input, ctx) => {
      if (ctx?.before) qc.setQueryData(keys.people(orgId), ctx.before);
    },
    onSuccess: (me) => {
      qc.setQueryData<Person[]>(keys.people(orgId), (people) => people?.map((p) => (p.userId === me.userId ? me : p)));
    },
  });
}

/** What opens when the app starts here (ADR 0108): in `me` at once, back as it was if the server refuses. */
export function useSetStart(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const put = (start: StartChoice) =>
    qc.setQueryData<Me | null>(keys.me, (me) =>
      me ? { ...me, organizations: me.organizations.map((o) => (o.id === orgId ? { ...o, start } : o)) } : me,
    );
  return useMutation({
    mutationFn: (input: StartChoice) => api.orgs.setStart(orgId, input),
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: keys.me });
      const before = qc.getQueryData<Me | null>(keys.me);
      put(input);
      return { before };
    },
    onError: (_e, _input, ctx) => {
      if (ctx?.before !== undefined) qc.setQueryData(keys.me, ctx.before);
    },
    onSuccess: put,
  });
}

/** Shows or hides what agents did under each reply, for me in this workspace: the switch moves at once. */
export function useSetShowActivity(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const put = (showActivity: boolean) =>
    qc.setQueryData<Me | null>(keys.me, (me) =>
      me ? { ...me, organizations: me.organizations.map((o) => (o.id === orgId ? { ...o, showActivity } : o)) } : me,
    );
  return useMutation({
    mutationFn: (show: boolean) => api.orgs.setShowActivity(orgId, show),
    onMutate: async (show) => {
      await qc.cancelQueries({ queryKey: keys.me });
      const before = qc.getQueryData<Me | null>(keys.me);
      put(show);
      return { before };
    },
    onError: (_e, _show, ctx) => {
      if (ctx?.before !== undefined) qc.setQueryData(keys.me, ctx.before);
    },
    onSuccess: put,
  });
}

/** How agents talk to me in this workspace (ADR 0147): the choice shows at once. */
export function useSetAgentStyle(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const put = (agentStyle: AgentStyle) =>
    qc.setQueryData<Me | null>(keys.me, (me) =>
      me ? { ...me, organizations: me.organizations.map((o) => (o.id === orgId ? { ...o, agentStyle } : o)) } : me,
    );
  return useMutation({
    mutationFn: (style: AgentStyle) => api.orgs.setAgentStyle(orgId, style),
    onMutate: async (style) => {
      await qc.cancelQueries({ queryKey: keys.me });
      const before = qc.getQueryData<Me | null>(keys.me);
      put(style);
      return { before };
    },
    onError: (_e, _style, ctx) => {
      if (ctx?.before !== undefined) qc.setQueryData(keys.me, ctx.before);
    },
    onSuccess: put,
  });
}

/** How conversations look to me in this workspace, on every device: the choice shows at once. */
export function useSetChatPrefs(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const put = (patch: ChatPrefs) =>
    qc.setQueryData<Me | null>(keys.me, (me) =>
      me
        ? {
            ...me,
            organizations: me.organizations.map((o) =>
              o.id === orgId ? { ...o, chatPrefs: { ...o.chatPrefs, ...patch } } : o,
            ),
          }
        : me,
    );
  return useMutation({
    mutationFn: (patch: ChatPrefs) => api.orgs.setChatPrefs(orgId, patch),
    onMutate: async (patch) => {
      await qc.cancelQueries({ queryKey: keys.me });
      const before = qc.getQueryData<Me | null>(keys.me);
      put(patch);
      return { before };
    },
    onError: (_e, _patch, ctx) => {
      if (ctx?.before !== undefined) qc.setQueryData(keys.me, ctx.before);
    },
    onSuccess: put,
  });
}

/** Your own row with a status change applied, as the server will answer it. */
function withStatus(p: Person, input: StatusInput): Person {
  const presence = input.availability === undefined ? p.presence : AVAILABILITY_PRESENCE[input.availability];
  const status =
    input.status === undefined
      ? p.status
      : input.status?.text.trim()
        ? { text: input.status.text.trim(), emoji: input.status.emoji ?? null, until: input.status.until ?? null }
        : null;
  const availability = input.availability ?? p.availability;
  return {
    ...p,
    presence,
    online: presence !== "offline" && presence !== "hidden",
    status,
    ...(availability ? { availability } : {}),
  };
}

/** How you appear for what you picked (to yourself: hidden stays hidden). */
const AVAILABILITY_PRESENCE = { auto: "online", away: "away", busy: "busy", out: "out", hidden: "hidden" } as const;

/**
 * What an agent picks up when its plan or budget is back (ADR 0118). `agent.status` events refetch it (a row joined,
 * started or ended); while anything waits it also refetches every 30 s, so "Respondendo agora" moves down the line.
 */
export const useUsageQueue = (orgId: string, agentId: string, enabled = true) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.usageQueue(orgId, agentId),
    queryFn: () => api.agents.usageQueue(orgId, agentId),
    enabled: enabled && orgId.length > 0 && agentId.length > 0,
    retry: false,
    refetchInterval: (q) => ((q.state.data?.rows.length ?? 0) + (q.state.data?.hidden ?? 0) > 0 ? 30_000 : false),
    meta: { quiet: true },
  });
};

/** "Don't run any" on an agent's usage queue: the queue and the statuses follow. */
export function useCancelUsageQueue(orgId: string, agentId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.agents.cancelUsageQueue(orgId, agentId),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.agentStatus(orgId) }),
  });
}

/** An agent's ronda (ADR 9004). Under the routines' key: a slot that ends or passes refetches it with Rotinas. */
export const useRonda = (orgId: string, agentId: string) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.ronda(orgId, agentId),
    queryFn: () => api.agents.ronda(orgId, agentId),
    enabled: orgId.length > 0 && agentId.length > 0,
  });
};

/** Turns an agent's ronda on or off, in the browser's time zone; the ronda and Rotinas follow. */
export function useSetRonda(orgId: string, agentId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    /** `model`: the API model its runs think with, null for the agent's own brain, absent to keep it (ADR 9004 §5). */
    mutationFn: ({
      schedule,
      model,
      level,
      sources,
    }: {
      schedule: RondaSchedule;
      model?: string | null;
      level?: ProactivityLevel;
      sources?: RondaSources;
    }) =>
      api.agents.setRonda(orgId, agentId, schedule, Intl.DateTimeFormat().resolvedOptions().timeZone, model, {
        ...(level !== undefined ? { level } : {}),
        ...(sources !== undefined ? { sources } : {}),
      }),
    onSuccess: (ronda) => qc.setQueryData(keys.ronda(orgId, agentId), ronda),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.routines(orgId) }),
  });
}

/**
 * Each agent's presence and line (ADR 0084). Refetched on `agent.status`, and every 30 s: presence also follows
 * time (busy after 2 minutes on one run, away after 30 idle) and runs elsewhere in the workspace.
 */
export const useAgentStatuses = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.agentStatus(orgId),
    queryFn: () => api.agents.statuses(orgId),
    staleTime: 15_000,
    refetchInterval: 30_000,
    refetchOnMount: unlessBooting,
    enabled: enabled && orgId.length > 0,
  });
};

/**
 * Whether the team answered the person once (`teamAnswered`), from the agents' statuses the sidebar keeps fresh: no
 * poll of its own.
 */
export const useTeamAnswered = (orgId: string, team: readonly Pick<Agent, "id">[]) => {
  const api = useApi();
  const statuses = useQuery({
    queryKey: keys.agentStatus(orgId),
    queryFn: () => api.agents.statuses(orgId),
    staleTime: 15_000,
    refetchOnMount: unlessBooting,
    enabled: orgId.length > 0,
  }).data;
  return teamAnswered(team, statuses);
};

export const useAllInvitations = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({ queryKey: keys.allInvitations(orgId), queryFn: () => api.orgs.allInvitations(orgId), enabled });
};

export function useInviteMany(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: InviteBatch) => api.orgs.inviteMany(orgId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.invitations(orgId) }),
  });
}

/** What a pending invitation gives (ADR 0090, 0184): its cargos, channels and agents. The same link, nothing is sent. */
export function useUpdateInvitation(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...change }: { id: string; roleIds?: string[]; channelIds?: string[]; agentIds?: string[] }) =>
      api.orgs.updateInvitation(orgId, id, change),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.invitations(orgId) }),
  });
}

/** A member's suggestions that still wait (ADR 0090). */
export const useMySuggestions = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({ queryKey: keys.mySuggestions(orgId), queryFn: () => api.joinRequests.mine(orgId), enabled });
};

/**
 * A member suggests someone to the people who may invite (ADR 0090). Its refusals are about the person suggested
 * (`join.member`: they're in already), so the screen says them in its own words, never the generic toast's.
 */
export function useSuggestPerson(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { email: string; note?: string }) => api.joinRequests.suggest(orgId, input),
    meta: { silent: true },
    onSettled: () => qc.invalidateQueries({ queryKey: keys.invitations(orgId) }),
  });
}

export function useCancelSuggestion(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.joinRequests.cancel(orgId, id),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.invitations(orgId) }),
  });
}

export function useResendInvitation(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) => api.orgs.resendInvitation(orgId, invitationId),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.invitations(orgId) }),
  });
}

/** The workspace's invitation links (admins, ADR 0068). */
export const useInviteLinks = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({ queryKey: keys.inviteLinks(orgId), queryFn: () => api.invites.links(orgId), enabled });
};

/** "Make a link": the active one, or a new one; with choices, a link of its own (ADR 0184). */
export function useMakeInviteLink(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (choices?: InviteLinkChoices) => api.invites.createLink(orgId, choices),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.inviteLinks(orgId) }),
  });
}

/** "Editar link" (ADR 0184): what it gives, at the same address. */
export function useEditInviteLink(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...choices }: InviteLinkChoices & { id: string }) => api.invites.editLink(orgId, id, choices),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.inviteLinks(orgId) }),
  });
}

/** Turning a link off closes its requests too: the links, the requests and the pending list refresh. */
export function useTurnOffInviteLink(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (linkId: string) => api.invites.turnOff(orgId, linkId),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.invitations(orgId) }),
  });
}

/**
 * Requests to join waiting for an answer (admins, ADR 0068). Refreshed on focus, after each answer and when a
 * `join_request` notice arrives (`applyNotificationEvent`).
 */
export const useJoinRequests = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.joinRequests(orgId),
    queryFn: () => api.joinRequests.list(orgId),
    enabled,
    refetchOnWindowFocus: true,
  });
};

/**
 * Whoever got in shows in the people and in the workspace's counts (the sidebar's "2 members"); an invitation, in
 * the pending list. Refetched after a refusal too.
 */
function refreshAnswered(qc: QC, orgId: string) {
  return Promise.all([
    qc.invalidateQueries({ queryKey: keys.invitations(orgId) }),
    qc.invalidateQueries({ queryKey: keys.people(orgId) }),
    qc.invalidateQueries({ queryKey: keys.members(orgId) }),
    qc.invalidateQueries({ queryKey: keys.overview(orgId) }),
  ]);
}

export function useApproveJoinRequest(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; roleIds?: string[]; channelIds?: string[]; agentIds?: string[] }) =>
      input.channelIds || input.agentIds
        ? api.joinRequests.approve(orgId, input.id, input.roleIds, {
            channelIds: input.channelIds,
            agentIds: input.agentIds,
          })
        : api.joinRequests.approve(orgId, input.id, input.roleIds),
    onSettled: () => refreshAnswered(qc, orgId),
  });
}

export function useDenyJoinRequest(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; reason?: string }) => api.joinRequests.deny(orgId, input.id, input.reason),
    onSettled: () => refreshAnswered(qc, orgId),
  });
}

export const useUsageReport = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({ queryKey: keys.usageReport(orgId), queryFn: () => api.orgs.usageReport(orgId), enabled });
};

/** The workspace's Composio calls this month (Uso, and Conectores past 80%). */
export const useComposioUsage = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.composioUsage(orgId),
    queryFn: () => api.connectors.composioUsage(orgId),
    enabled,
    staleTime: 60_000,
  });
};

/** Configurações › Auditoria: pages of 50, newest first (admins). */
export function useAudit(orgId: string, query: AuditQuery, enabled = true) {
  const api = useApi();
  return useInfiniteQuery({
    enabled,
    queryKey: keys.audit(orgId, query),
    queryFn: ({ pageParam }) => api.orgs.audit(orgId, { ...query, ...(pageParam ? { before: pageParam } : {}) }),
    initialPageParam: "",
    getNextPageParam: (page) => page.next ?? undefined,
    placeholderData: (prev) => prev,
    staleTime: 15_000,
  });
}

/**
 * One row of the audit log already on screen (the phone's detail screen, pushed over the list): read from the
 * pages loaded for any filter; null when none holds it.
 */
export function useAuditRow(orgId: string, id: string): AuditRow | null {
  const qc = useQueryClient();
  const pages = qc.getQueriesData<InfiniteData<AuditPage>>({ queryKey: ["org", orgId, "audit"] });
  for (const [, data] of pages) {
    const row = data?.pages.flatMap((p) => p.rows).find((r) => r.id === id);
    if (row) return row;
  }
  return null;
}

/**
 * "Verificar integridade": asked only when pressed, never kept stale. The latest rows by default; `{ full: true }`
 * walks the whole chain (docs/adr/doug-0152-auditable-ai-governance.md).
 */
export function useAuditIntegrity(orgId: string) {
  const api = useApi();
  return useMutation({ mutationFn: (options?: { full?: boolean }) => api.orgs.auditIntegrity(orgId, options) });
}

/** Configurações › Uso: every plan account by computer and the API per agent (ADR 0063). */
export const usePlanUsage = (orgId: string) => {
  const api = useApi();
  return useQuery({ queryKey: keys.planUsage(orgId), queryFn: () => api.orgs.planUsage(orgId) });
};

/** Daily/monthly usage caps in USD or tokens for this workspace and its agents. */
export const useUsageCaps = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({ queryKey: keys.usageCaps(orgId), queryFn: () => api.orgs.usageCaps(orgId), enabled });
};

export const useSetUsageCaps = (orgId: string) => {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SetUsageCapsInput) => api.orgs.setUsageCaps(orgId, input),
    onSuccess: (data) => {
      qc.setQueryData(keys.usageCaps(orgId), data);
      void qc.invalidateQueries({ queryKey: ["org", orgId, "usage-caps"] });
    },
  });
};

// ── Guardrails and governance (docs/adr/doug-0136-guardrails-and-governance.md) ──

/** The audit's lists, every filter: a guardrail change or a pause adds a row to them. */
const auditPrefix = (orgId: string) => ["org", orgId, "audit"] as const;

/** Settings › Governance: guardrails, who may change what, agents' levels and pauses, the last events. */
export const useGovernanceOverview = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({ queryKey: keys.governance(orgId), queryFn: () => api.orgs.governance(orgId), enabled });
};

/** The 15 Data Foundation protocols against the workspace (docs/adr/doug-0152-data-foundation.md). */
export const useDataFoundation = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({ queryKey: keys.dataFoundation(orgId), queryFn: () => api.orgs.dataFoundation(orgId), enabled });
};

/** The sources agents read, each with its catalog entry. */
export const useDataCatalog = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({ queryKey: keys.dataCatalog(orgId), queryFn: () => api.orgs.dataCatalog(orgId), enabled });
};

/** Catalogs one source; the catalog, the protocols and the audit read again. */
export function useSetDataCatalogEntry(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ kind, sourceId, patch }: { kind: DataSourceKind; sourceId: string; patch: DataCatalogPatch }) =>
      api.orgs.setDataCatalogEntry(orgId, kind, sourceId, patch),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: keys.dataCatalog(orgId) });
      void qc.invalidateQueries({ queryKey: keys.dataFoundation(orgId) });
      void qc.invalidateQueries({ queryKey: auditPrefix(orgId) });
    },
  });
}

/** Saves a change to the policies; the overview takes the config the server answered with. */
export function useUpdateGuardrailPolicies(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (patch: GuardrailPoliciesPatch) => api.orgs.updateGuardrailPolicies(orgId, patch),
    onSuccess: (config) => {
      qc.setQueryData<GovernanceOverview>(keys.governance(orgId), (prev) => (prev ? { ...prev, config } : prev));
      void qc.invalidateQueries({ queryKey: keys.governance(orgId) });
      void qc.invalidateQueries({ queryKey: auditPrefix(orgId) });
    },
  });
}

/** The workspace's kill switch: autonomous work or every agent. */
export function useSetWorkspacePause(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: WorkspacePauseInput) => api.orgs.setWorkspacePause(orgId, input),
    onSuccess: ({ config }) => {
      qc.setQueryData<GovernanceOverview>(keys.governance(orgId), (prev) => (prev ? { ...prev, config } : prev));
      void qc.invalidateQueries({ queryKey: keys.governance(orgId) });
      void qc.invalidateQueries({ queryKey: keys.agents(orgId) });
      void qc.invalidateQueries({ queryKey: auditPrefix(orgId) });
    },
  });
}

/** Pauses or resumes one agent. */
export function useSetAgentPause(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ agentId, ...input }: AgentPauseInput & { agentId: string }) =>
      api.orgs.setAgentPause(orgId, agentId, input),
    onSuccess: ({ config }, { agentId }) => {
      qc.setQueryData<GovernanceOverview>(keys.governance(orgId), (prev) => (prev ? { ...prev, config } : prev));
      void qc.invalidateQueries({ queryKey: keys.governance(orgId) });
      void qc.invalidateQueries({ queryKey: keys.agents(orgId) });
      void qc.invalidateQueries({ queryKey: keys.agentDetail(orgId, agentId) });
      void qc.invalidateQueries({ queryKey: auditPrefix(orgId) });
    },
  });
}

/** Every "Aprovar sempre" rule the reader may see, by agent. */
export const useOrgApprovalRules = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.orgApprovalRules(orgId),
    queryFn: async () => (await api.orgs.orgApprovalRules(orgId)).rules,
    enabled,
  });
};

/** Revokes one rule from the governance screen; its agent's own list follows. */
export function useRemoveOrgApprovalRule(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ruleId: string) => api.orgs.removeOrgApprovalRule(orgId, ruleId),
    onSuccess: ({ agentId, ruleId }) => {
      qc.setQueryData<OrgApprovalRuleView[]>(keys.orgApprovalRules(orgId), (prev) =>
        prev?.filter((r) => r.id !== ruleId),
      );
      void qc.invalidateQueries({ queryKey: keys.orgApprovalRules(orgId) });
      void qc.invalidateQueries({ queryKey: keys.governance(orgId) });
      void qc.invalidateQueries({ queryKey: keys.approvalRules(orgId, agentId) });
      void qc.invalidateQueries({ queryKey: auditPrefix(orgId) });
    },
  });
}

/** Reads a text with DLP, nothing recorded. */
export function useTestDlp(orgId: string) {
  const api = useApi();
  return useMutation({ mutationFn: (input: DlpTestInput) => api.orgs.testDlp(orgId, input) });
}

/** Uso › Pessoas (ADR 0141): each person's use; "Agora" stays live while the page is open. */
export const usePeopleUsage = (orgId: string, period: { since?: string; until?: string } = {}, enabled = true) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.peopleUsage(orgId, period),
    queryFn: () => api.orgs.peopleUsage(orgId, period),
    enabled,
    // ponytail: "Agora" polls; the runs' realtime events could refresh it instead.
    refetchInterval: 15_000,
  });
};

/** A person's month (the drawer), or one's own ("Seu uso", in percentages). */
export const usePersonUsage = (orgId: string, userId: string | null) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.personUsage(orgId, userId ?? ""),
    queryFn: () => api.orgs.personUsage(orgId, userId as string),
    enabled: !!userId,
  });
};

export const usePersonLimits = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({ queryKey: keys.personLimits(orgId), queryFn: () => api.orgs.personLimits(orgId), enabled });
};

/** Saving limits, raising or refusing moves every meter of Uso › Pessoas. */
const usePeopleUsageMutation = <A extends unknown[], R>(orgId: string, run: (...args: A) => Promise<R>) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: A) => run(...args),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ["org", orgId, "people-usage"] }),
  });
};

export const useSetPersonLimits = (orgId: string) => {
  const api = useApi();
  return usePeopleUsageMutation(orgId, (limits: PersonLimits) => api.orgs.setPersonLimits(orgId, limits));
};

export const useRaisePersonLimit = (orgId: string) => {
  const api = useApi();
  return usePeopleUsageMutation(orgId, (userId: string, limitUsd: number) =>
    api.orgs.raisePersonLimit(orgId, userId, limitUsd),
  );
};

export const useRefuseMoreUsage = (orgId: string) => {
  const api = useApi();
  return usePeopleUsageMutation(orgId, (userId: string) => api.orgs.refuseMoreUsage(orgId, userId));
};

/** What Lodi does for me by itself: when its daily and weekly cards come, and its other switches (ADR 0137 §9). */
export const useTeamWeekPrefs = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({ queryKey: keys.teamWeek(orgId), queryFn: () => api.orgs.teamWeek(orgId), enabled });
};

export const useSetTeamWeekPrefs = (orgId: string) => {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    // A server from before the two cards is saved in the words it knows: it would drop these and answer 200.
    mutationFn: (patch: LodiPrefsPatch) =>
      api.orgs.setTeamWeek(
        orgId,
        qc.getQueryData<LodiPrefs>(keys.teamWeek(orgId))?.legacy ? legacyPatch(patch) : patch,
      ),
    onSuccess: (prefs) => qc.setQueryData(keys.teamWeek(orgId), prefs),
  });
};

/** A row of my weekly card, or "Agora não": the card comes back changed through its message's event. */
export const useActOnTeamWeek = (orgId: string) => {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ messageId, act }: { messageId: string; act: TeamWeekAct }) =>
      api.orgs.actOnTeamWeek(orgId, messageId, act),
    onSuccess: () => void qc.invalidateQueries({ queryKey: keys.routines(orgId) }),
  });
};

/** The agent's "Uso" tab: its month by account and day, and the account it thinks with now. */
export const useAgentPlanUsage = (orgId: string, agentId: string) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.agentPlanUsage(orgId, agentId),
    queryFn: () => api.agents.planUsage(orgId, agentId),
  });
};

export const useAgentUsageCaps = (orgId: string, agentId: string, enabled = true) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.agentUsageCaps(orgId, agentId),
    queryFn: () => api.agents.usageCaps(orgId, agentId),
    enabled,
  });
};

export const useSetAgentUsageCaps = (orgId: string, agentId: string) => {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (limits: UsageCapLimits) => api.agents.setUsageCaps(orgId, agentId, limits),
    onSuccess: (data) => {
      qc.setQueryData(keys.agentUsageCaps(orgId, agentId), data);
      void qc.invalidateQueries({ queryKey: keys.usageCaps(orgId) });
    },
  });
};

export const usePlatformKey = (orgId: string) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.platformKey(orgId),
    queryFn: () => api.agents.platformKeyAvailable(orgId),
    staleTime: 10 * 60_000,
  });
};

/**
 * Whether each agent has an AI to think with (the no-AI banner, card and chip). `pollMs` where no socket is open
 * (the onboarding), a time or one picked from the last answer.
 */
export const useAiStatus = (
  orgId: string,
  enabled = true,
  pollMs: number | false | ((status: AiStatus | undefined) => number | false) = false,
) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.aiStatus(orgId),
    queryFn: () => api.agents.aiStatus(orgId),
    staleTime: 30_000,
    enabled: enabled && orgId.length > 0,
    refetchInterval: typeof pollMs === "function" ? (query) => pollMs(query.state.data) : pollMs,
  });
};

/**
 * The AI status as read after `waiting` turned true (it is read again then), undefined until it is: one kept from
 * before something started waiting for an AI may still call its agent ready, and a build asked on it is only refused.
 */
export function useAiStatusSince(orgId: string, waiting: boolean): AiStatus | undefined {
  const status = useAiStatus(orgId, waiting);
  const [since, setSince] = useState<number | null>(null);
  const { refetch } = status;
  useEffect(() => {
    if (!waiting) {
      setSince(null);
      return;
    }
    setSince(Date.now());
    void refetch({ cancelRefetch: false });
  }, [waiting, refetch]);
  return since !== null && status.dataUpdatedAt >= since ? status.data : undefined;
}

export function useRotateCredential(orgId: string, silent = false) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    meta: { silent },
    mutationFn: ({ id, apiKey }: { id: string; apiKey: string }) => api.agents.rotateCredential(orgId, id, { apiKey }),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.credentials(orgId) }),
  });
}

export function useRemoveCredential(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, purge, release }: { id: string; purge?: boolean; release?: boolean }) =>
      api.agents.removeCredential(orgId, id, purge, release),
    // `aiStatus` lives under `credentials`; the agents that used it have no key of their own now.
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: keys.agents(orgId) });
      void qc.invalidateQueries({ queryKey: keys.agentPages(orgId) });
      return qc.invalidateQueries({ queryKey: keys.credentials(orgId) });
    },
  });
}

/** "Remover cópias": the copies' agents now think with the kept key. */
export function useRemoveCredentialCopies(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.agents.removeCredentialCopies(orgId, id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: keys.agents(orgId) });
      void qc.invalidateQueries({ queryKey: keys.agentPages(orgId) });
      void qc.invalidateQueries({ queryKey: keys.models });
      return qc.invalidateQueries({ queryKey: keys.credentials(orgId) });
    },
  });
}

export const useAgentDetail = (orgId: string, agentId: string) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.agentDetail(orgId, agentId),
    queryFn: () => api.agents.detail(orgId, agentId),
    staleTime: 15_000,
  });
};

/** An agent's runs this month (newest first). */
export const useRuns = (orgId: string, agentId: string, enabled = true) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.runs(orgId, agentId),
    queryFn: () => api.agents.runs(orgId, { agentId, limit: 200 }),
    enabled,
  });
};

export const useRun = (orgId: string, runId: string | null) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.run(orgId, runId ?? ""),
    queryFn: () => api.agents.run(orgId, runId ?? ""),
    enabled: runId !== null,
  });
};

/**
 * The questions agents asked other agents from a conversation (`GET …/consultations`), for the block inside the
 * reply that asked. The page reloads it on `agent.consulting`, `agent.consulted` and `agent.consultation`; while a
 * question is out it also reloads every `CONSULT_GROUP_POLL_MS`.
 */
export const consultationsQuery = (api: ApiClient, orgId: string, channelId: string) =>
  queryOptions({
    queryKey: keys.consultations(orgId, channelId),
    queryFn: () => api.agents.consultations(orgId, channelId),
    staleTime: 10_000,
  });

export const useConsultations = (orgId: string, channelId: string, enabled = true) => {
  const api = useApi();
  return useQuery({
    ...consultationsQuery(api, orgId, channelId),
    enabled,
    refetchInterval: (q) => (q.state.data?.some((c) => c.status === "open") ? CONSULT_GROUP_POLL_MS : false),
  });
};

/**
 * One of those questions opened beside the conversation (`GET …/consultations/{id}`). The agents' DM sends this
 * page no events: while the question is out it reloads every `CONSULT_CONVERSATION_POLL_MS`, and with the list
 * (its key sits under the list's) on every consult event.
 */
const consultationQuery = (
  api: ReturnType<typeof useApi>,
  orgId: string,
  channelId: string,
  consultationId: string | null,
) => ({
  queryKey: keys.consultation(orgId, channelId, consultationId ?? ""),
  // The relay line the server opens a mention to an agent outside the conversation with is the agent's, not people's.
  queryFn: async () => {
    const talk = await api.agents.consultation(orgId, channelId, consultationId ?? "");
    return talk && { ...talk, ...forPeople(talk) };
  },
  enabled: consultationId !== null,
  refetchInterval: (q: { state: { data?: { consultation: { status: string } } | null } }) =>
    q.state.data?.consultation.status === "open" ? CONSULT_CONVERSATION_POLL_MS : false,
});

export const useConsultationConversation = (orgId: string, channelId: string, consultationId: string | null) => {
  const api = useApi();
  return useQuery(consultationQuery(api, orgId, channelId, consultationId));
};

/** Stable, so `useQueries` keeps the same list while no conversation changed. */
const messagesOfTalks = (results: { data?: { messages: Message[] } | null }[]) =>
  results.flatMap((r) => r.data?.messages ?? []);

/**
 * What a pair row opens: the question's own conversation (`useConsultationConversation`) with the rest of its
 * exchange (`exchangeIds`: the other questions and hand-offs between the same two agents its row stands for), one
 * conversation, oldest first.
 */
export const useExchangeConversation = (orgId: string, channelId: string, consultationId: string | null) => {
  const api = useApi();
  const own = useConsultationConversation(orgId, channelId, consultationId);
  const list = useConsultations(orgId, channelId, consultationId !== null);
  const others = useMemo(
    () => (consultationId ? exchangeIds(list.data ?? [], consultationId).filter((id) => id !== consultationId) : []),
    [list.data, consultationId],
  );
  const rest = useQueries({
    queries: others.map((id) => consultationQuery(api, orgId, channelId, id)),
    combine: messagesOfTalks,
  });
  const data = useMemo(() => {
    if (!own.data || rest.length === 0) return own.data;
    const byId = new Map([...own.data.messages, ...rest].map((m) => [m.id, m]));
    return {
      ...own.data,
      messages: [...byId.values()].sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)),
    };
  }, [own.data, rest]);
  return { ...own, data };
};

export const useRoster = (orgId: string, channelId: string, enabled = true) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.roster(orgId, channelId),
    queryFn: async ({ client }) => {
      const roster = await api.chat.roster(orgId, channelId);
      readUnknownMembers(client, orgId, roster);
      return roster;
    },
    enabled,
    staleTime: 30_000,
    ...BACK_TO_TAB,
  });
};

/** A channel's exceptions (ADR 0134), for who manages it. */
export const useChannelPermissions = (orgId: string, channelId: string, enabled = true) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.channelPermissions(orgId, channelId),
    queryFn: () => api.chat.permissions(orgId, channelId),
    enabled,
  });
};

/**
 * Sets one exception of a channel, at once on screen (the three-state control keeps its focus under the arrow keys),
 * one save at a time in order; then its list and everyone's channel list (`can`) refetch.
 */
export function useSetChannelPermission(orgId: string, channelId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const key = keys.channelPermissions(orgId, channelId);
  return useMutation({
    scope: { id: `channel-permissions:${channelId}` },
    mutationFn: (override: ChannelOverride) => api.chat.setPermission(orgId, channelId, override),
    onMutate: async (override) => {
      await qc.cancelQueries({ queryKey: key });
      const before = qc.getQueryData<ChannelOverride[]>(key);
      const rest = (before ?? []).filter(
        (o) => o.target.type !== override.target.type || o.target.id !== override.target.id,
      );
      const empty = override.allow.length === 0 && override.deny.length === 0;
      qc.setQueryData<ChannelOverride[]>(key, empty ? rest : [...rest, override]);
      return { before };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.before) qc.setQueryData(key, ctx.before);
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: key });
      void qc.invalidateQueries({ queryKey: keys.channels(orgId) });
    },
  });
}

export function useUpdateChannel(orgId: string, channelId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ChannelInput & { name?: string }) => api.chat.update(orgId, channelId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.channels(orgId) }),
  });
}

/** The channel's photo (whoever may rename it): set from a cropped square, or removed (`null`). */
export function useSetChannelIcon(orgId: string, channelId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (image: { imageBase64: string; contentType: string } | null) => {
      if (image) await api.chat.setIcon(orgId, channelId, image);
      else await api.chat.removeIcon(orgId, channelId);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: keys.channels(orgId) });
      void qc.invalidateQueries({ queryKey: keys.channelCard(orgId, channelId) });
    },
  });
}

/** Archives a channel (creator or admin): it leaves the list. */
export function useArchiveChannel(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (channelId: string) => api.chat.archive(orgId, channelId),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.channels(orgId) }),
  });
}

/** The archived channels the viewer may bring back (`enabled`: only where they're offered). */
export const useArchivedChannels = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.archivedChannels(orgId),
    queryFn: () => api.chat.archived(orgId),
    enabled,
    staleTime: 60_000,
  });
};

/** "Restaurar" an archived channel: back in everyone's list as it was. */
export function useUnarchiveChannel(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (channelId: string) => api.chat.unarchive(orgId, channelId),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.channels(orgId) }),
  });
}

/** "Sair do canal": it leaves my list, or stays in it to join again when it is public. */
export function useLeaveChannel(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (channelId: string) => api.chat.leave(orgId, channelId),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.channels(orgId) }),
  });
}

/** "Apagar canal" (owners and admins): `name` as the person typed it. */
export function useDeleteChannel(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ channelId, name }: { channelId: string; name: string }) =>
      api.chat.deleteChannel(orgId, channelId, name),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.channels(orgId) }),
  });
}

// ── Direct messages ─────────────────────────────────────────────────────────

/**
 * Warms a DM route synchronously when its channel ID is already in the DM list cache, or fetches the DM list in the
 * background without blocking navigation.
 */
export function prefetchDmRoute(
  qc: QueryClient,
  api: ApiClient,
  orgId: string,
  kind: "agent" | "person",
  id: string,
): void {
  const seedAndPrefetch = (dm: DirectMessage | undefined) => {
    if (!dm) return;
    const dmKey = ["org", orgId, "dm", kind, id] as const;
    if (!qc.getQueryData(dmKey)) {
      qc.setQueryData(dmKey, { channelId: dm.channelId, dm });
    }
    void qc.prefetchQuery(messagesQuery(api, orgId, dm.channelId));
    void qc.prefetchQuery(channelMembersQuery(api, orgId, dm.channelId));
  };

  const cached = qc.getQueryData<DirectMessage[]>(keys.dms(orgId));
  if (cached) {
    seedAndPrefetch(cached.find((d) => d.with.type === kind && d.with.id === id));
    return;
  }
  void qc
    .ensureQueryData(dmsQuery(api, orgId))
    .then((list) => seedAndPrefetch(list.find((d) => d.with.type === kind && d.with.id === id)))
    .catch(() => {});
}

/** "Visto" in a DM between people: where the others stopped reading (live: `channel.read`). */
export function useDmReads(orgId: string, channelId: string, enabled: boolean) {
  const api = useApi();
  return useQuery({
    queryKey: keys.dmReads(orgId, channelId),
    queryFn: () => api.dms.reads(orgId, channelId),
    enabled,
    staleTime: 60_000,
  });
}

/** `channel.read`: someone in a DM read up to a moment ("Visto" moves). */
export function cacheDmRead(
  qc: ReturnType<typeof useQueryClient>,
  orgId: string,
  event: { channelId: string; userId: string; lastReadAt: string },
) {
  qc.setQueryData<DmRead[]>(keys.dmReads(orgId, event.channelId), (reads) =>
    withRead(reads, { userId: event.userId, lastReadAt: event.lastReadAt }),
  );
}

// ── Knowledge (phase 5) ─────────────────────────────────────────────────────

/** Reactions on one message, loaded when its actions are shown or used. */
export const useReactions = (orgId: string, messageId: string, enabled: boolean) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.reactions(orgId, messageId),
    queryFn: () => api.chat.reactions(orgId, messageId),
    enabled,
    staleTime: 30_000,
  });
};

export function useToggleReaction(orgId: string, messageId: string) {
  const api = useApi();
  const onAgentReaction = useAgentReaction();
  const qc = useQueryClient();
  const meId = useMe().data?.user.id;
  const mutationKey = ["reaction", orgId, messageId];
  const queryKey = keys.reactions(orgId, messageId);
  return useMutation({
    mutationKey,
    mutationFn: ({ reaction, on }: { reaction: string; on: boolean }) =>
      on ? api.chat.react(orgId, messageId, reaction) : api.chat.unreact(orgId, messageId, reaction),
    // The pill shows at once; a refused reaction goes back to what was there.
    onMutate: ({ reaction, on }) => {
      if (!meId) return undefined;
      void qc.cancelQueries({ queryKey });
      const before = knownReactions(qc, orgId, messageId);
      applyReactions(qc, orgId, messageId, setMyReaction(before, reaction, meId, on), onAgentReaction);
      return { before };
    },
    onError: (_error, _input, context) => {
      if (context) qc.setQueryData(queryKey, context.before);
    },
    // An earlier answer mustn't undo a later tap (👍 then 👎 is two calls): only the last one in flight is the truth.
    onSuccess: (reactions) => {
      if (qc.isMutating({ mutationKey }) <= 1) applyReactions(qc, orgId, messageId, reactions, onAgentReaction);
    },
  });
}

/** A message's reactions as this client knows them: the reactions cache, else the message in a cached list. */
function knownReactions(qc: ReturnType<typeof useQueryClient>, orgId: string, messageId: string) {
  const cached = qc.getQueryData<ReactionCount[]>(keys.reactions(orgId, messageId));
  if (cached) return cached;
  for (const [, data] of qc.getQueriesData({ queryKey: ["org", orgId, "channel"] })) {
    if (!Array.isArray(data)) continue;
    const m = (data as Message[]).find((x) => x && x.id === messageId);
    if (m) return m.reactions ?? [];
  }
  return [];
}

/**
 * New reactions for a message (the reactor's response or `message.reactions`,
 * whichever comes first): the pills, and when a person just gave 👍/👎 the
 * agent who wrote it makes a face for everyone watching (`onAgentReaction`, the
 * web's `playAgentReaction`: only agent messages' avatars carry the message id
 * as their reaction key).
 */
export function applyReactions(
  qc: ReturnType<typeof useQueryClient>,
  orgId: string,
  messageId: string,
  next: ReactionCount[],
  onAgentReaction?: AgentReactionEffect,
) {
  const before = knownReactions(qc, orgId, messageId);
  for (const [reaction, kind] of [
    ["+1", "up"],
    ["-1", "down"],
  ] as const) {
    const had = new Set(before.find((r) => r.reaction === reaction)?.userIds ?? []);
    if (onAgentReaction && next.find((r) => r.reaction === reaction)?.userIds.some((u) => !had.has(u)))
      onAgentReaction(messageId, kind);
  }
  qc.setQueryData(keys.reactions(orgId, messageId), next);
}

/**
 * `message.pinned` / `message.unpinned` (and "Fixar" / "Desafixar" optimistically): the message's pin mark in every
 * cached list of that channel (timeline and threads).
 */
export function cachePinned(
  qc: ReturnType<typeof useQueryClient>,
  orgId: string,
  channelId: string,
  messageId: string,
  pinned: boolean,
) {
  qc.setQueriesData({ queryKey: ["org", orgId, "channel", channelId] }, (data: unknown) => {
    if (!Array.isArray(data)) return data;
    const list = data as Message[];
    if (!list.some((m) => m && m.id === messageId)) return data;
    return list.map((m) => (m.id === messageId ? { ...m, pinned } : m));
  });
}

/**
 * `message.actions` (and undo/redo results): an agent message's receipts, in
 * every cached list of that channel (timeline and threads). Replaces the list.
 */
export function cacheMessageActions(
  qc: ReturnType<typeof useQueryClient>,
  orgId: string,
  channelId: string,
  messageId: string,
  actions: AgentAction[],
) {
  qc.setQueriesData({ queryKey: ["org", orgId, "channel", channelId] }, (data: unknown) => {
    if (!Array.isArray(data)) return data;
    const list = data as Message[];
    if (!list.some((m) => m && m.id === messageId)) return data;
    return list.map((m) => (m.id === messageId ? { ...m, actions } : m));
  });
}

/**
 * `message.comment` (and "Resolver" / "Reabrir" optimistically, doug-0152): a comment's `meta.comment` in every cached
 * list of that channel (timeline and threads). Replaces it.
 */
export function cacheMessageComment(
  qc: ReturnType<typeof useQueryClient>,
  orgId: string,
  channelId: string,
  messageId: string,
  comment: FileComment,
) {
  qc.setQueriesData({ queryKey: ["org", orgId, "channel", channelId] }, (data: unknown) => {
    if (!Array.isArray(data)) return data;
    const list = data as Message[];
    if (!list.some((m) => m && m.id === messageId)) return data;
    return list.map((m) => (m.id === messageId ? { ...m, meta: { ...(m.meta ?? {}), comment } } : m));
  });
}

/** "Resolver" / "Reabrir" a comment on a live file (doug-0152): the mark changes at once, the server's word wins. */
export function useSetFileComment(orgId: string, channelId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ messageId, state }: { messageId: string; state: FileComment["state"] }) =>
      api.chat.setComment(orgId, messageId, state),
    onMutate: ({ messageId, state }) => cacheMessageComment(qc, orgId, channelId, messageId, { state }),
    onSuccess: (comment, { messageId }) => cacheMessageComment(qc, orgId, channelId, messageId, comment),
  });
}

/** A long work changed (`agent.work`, ADR 0121): its anchor's cached message carries the new view. */
export function cacheMessageWork(
  qc: ReturnType<typeof useQueryClient>,
  orgId: string,
  channelId: string,
  work: WorkView,
) {
  qc.setQueriesData({ queryKey: ["org", orgId, "channel", channelId] }, (data: unknown) => {
    if (!Array.isArray(data)) return data;
    const list = data as Message[];
    if (!list.some((m) => m && m.id === work.anchorMessageId)) return data;
    return list.map((m) => (m.id === work.anchorMessageId ? { ...m, longWork: work } : m));
  });
}

/** One receipt changed: put it in its message's cached list (keeps the others). */
function cacheOneAction(qc: ReturnType<typeof useQueryClient>, orgId: string, channelId: string, action: AgentAction) {
  qc.setQueriesData({ queryKey: ["org", orgId, "channel", channelId] }, (data: unknown) => {
    if (!Array.isArray(data)) return data;
    const list = data as Message[];
    if (!list.some((m) => m && m.id === action.messageId)) return data;
    return list.map((m) =>
      m.id === action.messageId
        ? { ...m, actions: (m.actions ?? []).map((a) => (a.id === action.id ? action : a)) }
        : m,
    );
  });
}

/**
 * Desfazer / Refazer / Desfazer tudo on an agent's receipts. The cached
 * message updates from the answer (the `message.actions` event follows for
 * everyone). Errors are `ApiError` with `code` (`action.changed_since`…):
 * silent for the global handler, the screen says them (`actionErrorKey`).
 */
export function useAgentActions(orgId: string, channelId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const one = (result: AgentAction) => cacheOneAction(qc, orgId, channelId, result);
  return {
    undo: useMutation({
      mutationFn: (actionId: string) => part(api, "actions").undo(orgId, actionId),
      onSuccess: one,
      meta: { silent: true },
    }),
    redo: useMutation({
      mutationFn: (actionId: string) => part(api, "actions").redo(orgId, actionId),
      onSuccess: one,
      meta: { silent: true },
    }),
    undoAll: useMutation({
      mutationFn: (messageId: string) => part(api, "actions").undoMessage(orgId, messageId),
      onSuccess: (result, messageId) => cacheMessageActions(qc, orgId, channelId, messageId, result.actions),
      meta: { silent: true },
    }),
  };
}

export function useCorrectMessage(orgId: string) {
  const api = useApi();
  return useMutation({
    mutationFn: ({ messageId, body }: { messageId: string; body: string }) => api.chat.correct(orgId, messageId, body),
  });
}

// ── Invites, custom MCP ─────────────────────────────────────────────────────

/** `others`: also everyone else's personal ones (who manages connectors gets them, as read-only rows). */
export const useCustomServers = (orgId: string, enabled = true, { others = false } = {}) => {
  const api = useApi();
  return useQuery({
    queryKey: others ? [...keys.customServers(orgId), "others"] : keys.customServers(orgId),
    queryFn: () => api.customConnectors.list(orgId, { others }),
    enabled,
  });
};

export function useCustomServerAction(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const done = () => qc.invalidateQueries({ queryKey: keys.customServers(orgId) });
  return {
    connect: useMutation({
      mutationFn: (input: {
        serverUrl: string;
        apiKey?: string;
        label?: string;
        returnTo: string;
        connectionId?: string;
        headers?: RequestHeader[];
        /** The person's own connection, which any member adds (ADR 0099 addendum). */
        personal?: boolean;
      }) => api.customConnectors.connect(orgId, input),
      // A new server is every agent's: their access trees change too.
      onSuccess: () => Promise.all([done(), qc.invalidateQueries({ queryKey: keys.access(orgId) })]),
      // The form says its own failures: a refused header shows on its row.
      meta: { silent: true },
    }),
    refresh: useMutation({ mutationFn: (id: string) => api.customConnectors.refresh(orgId, id), onSuccess: done }),
    save: useMutation({
      mutationFn: ({
        id,
        ...input
      }: {
        id: string;
        label: string;
        tools: { name: string; access: ToolDecision; label: string }[];
      }) => api.customConnectors.saveTools(orgId, id, input),
      onSuccess: done,
    }),
    disconnect: useMutation({
      mutationFn: (id: string) => api.customConnectors.disconnect(orgId, id),
      onSuccess: done,
    }),
  };
}

// ── Memory and proposals (phase 5) ──────────────────────────────────────────

export const useMemory = (orgId: string, agentId: string) => {
  const api = useApi();
  return useQuery({ queryKey: keys.memory(orgId, agentId), queryFn: () => api.memory.list(orgId, agentId) });
};

/** What all the agents know (the viewer's share of it), for the map of the workspace's memory. */
export const useOrgMemories = (orgId: string) => {
  const api = useApi();
  return useQuery({ queryKey: keys.orgMemories(orgId), queryFn: () => api.memory.listAll(orgId) });
};

/** "O que sabe sobre você": the agent's memories that came from the viewer, each with the message. */
export const useMemoryAboutMe = (orgId: string, agentId: string, enabled = true) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.memoryAboutMe(orgId, agentId),
    queryFn: () => api.memory.list(orgId, agentId, { about: "me" }),
    enabled,
  });
};

/** "O que fez por você": the agent's receipts, files and approvals that involve the viewer. */
export function useAgentForYou(orgId: string, agentId: string, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: keys.agentForYou(orgId, agentId),
    queryFn: () => part(api, "agentForYou").get(orgId, agentId),
    enabled: enabled && Boolean(api.agentForYou),
    staleTime: 15_000,
  });
}

export function useMemoryAction(orgId: string, agentId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (
      action:
        | { type: "edit"; id: string; text: string }
        | { type: "pin"; id: string; pinned: boolean }
        | { type: "archive"; id: string; archived: boolean }
        | { type: "confirm"; id: string }
        | { type: "team"; id: string }
        | { type: "addTeam"; text: string }
        | { type: "reach"; id: string; reach: "all" | "here" },
    ): Promise<unknown> => {
      if (action.type === "edit") return api.memory.edit(orgId, action.id, action.text);
      if (action.type === "pin") return api.memory.setPinned(orgId, action.id, action.pinned);
      if (action.type === "confirm") return api.memory.confirm(orgId, action.id);
      if (action.type === "team") return api.memory.makeTeam(orgId, action.id);
      if (action.type === "addTeam") return api.memory.addTeam(orgId, action.text);
      if (action.type === "reach") return api.memory.setReach(orgId, action.id, action.reach);
      return api.memory.setArchived(orgId, action.id, action.archived);
    },
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: keys.memory(orgId, agentId) }),
        qc.invalidateQueries({ queryKey: keys.orgMemories(orgId) }),
        qc.invalidateQueries({ queryKey: keys.teamMemories(orgId) }),
      ]),
  });
}

/** Memória do time (ADR 0167). */
export const useTeamMemories = (orgId: string) => {
  const api = useApi();
  return useQuery({ queryKey: keys.teamMemories(orgId), queryFn: () => api.memory.listTeam(orgId) });
};

export const useProposals = (orgId: string) => {
  const api = useApi();
  return useQuery({ queryKey: keys.proposals(orgId), queryFn: () => api.proposals.list(orgId) });
};

/**
 * A proposal card's rows, in the card's order, read by id: the list only holds the newest, and a card stays whole
 * however many came after it. (A server without `ids` sends the list: the card's rows are picked from it.)
 */
export function useCardProposals(orgId: string, ids: string[]) {
  const api = useApi();
  const query = useQuery({
    queryKey: keys.cardProposals(orgId, ids),
    queryFn: () => api.proposals.list(orgId, { ids }),
  });
  return (query.data ?? []).filter((p) => ids.includes(p.id)).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}

/**
 * What accepted proposals changed on their agents' pages, wherever they were accepted: the instructions and role
 * (profile card, hero, team), and the apps (the Access tab and the matrix).
 */
function refreshAccepted(qc: QueryClient, orgId: string, decided: Proposal[]) {
  const accepted = decided.filter((p) => p.status === "accepted" && p.target.type !== "org_context");
  if (accepted.length === 0) return;
  void qc.invalidateQueries({ queryKey: keys.agents(orgId) });
  void qc.invalidateQueries({ queryKey: keys.team(orgId) });
  for (const p of accepted) {
    void qc.invalidateQueries({ queryKey: keys.agentDetail(orgId, p.agentId) });
    if (p.target.type === "agent_access") void qc.invalidateQueries({ queryKey: keys.scopes(orgId, p.agentId) });
  }
  if (accepted.some((p) => p.target.type === "agent_access"))
    void qc.invalidateQueries({ queryKey: keys.access(orgId) });
  // A settings card may seat an agent in a channel or take it out.
  if (accepted.some((p) => p.target.type === "agent_settings"))
    void qc.invalidateQueries({ queryKey: keys.channels(orgId) });
}

/** The proposals and the sidebar's count of them: after a decision here, or a `proposal.*` event from elsewhere. */
export function refreshProposals(qc: QueryClient, orgId: string) {
  void qc.invalidateQueries({ queryKey: keys.overview(orgId) });
  return qc.invalidateQueries({ queryKey: keys.proposals(orgId) });
}

export function useDecideProposal(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; decision: "accept" | "refuse"; text?: string }) =>
      input.decision === "accept"
        ? api.proposals.accept(orgId, input.id, input.text)
        : api.proposals.refuse(orgId, input.id),
    // The page explains a stale proposal (409) itself.
    meta: { silent: true },
    onSuccess: (row) => refreshAccepted(qc, orgId, [row]),
    onSettled: () => refreshProposals(qc, orgId),
  });
}

/** "Pedir a um admin" on a settings row the viewer can't decide (ADR 0137): the card says whom it went to. */
export function useAskProposal(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.proposals.ask(orgId, id),
    onSettled: () => qc.invalidateQueries({ queryKey: keys.proposals(orgId) }),
  });
}

/**
 * A card's rows accepted or refused at once: one request per row, so each applies on its own and a stale one
 * never stops the rest, then one refresh. Resolves with the rows decided and the ones that failed and why.
 */
export function useDecideProposals(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { ids: string[]; decision: "accept" | "refuse" }) => {
      const decided: Proposal[] = [];
      const failed: { id: string; error: unknown }[] = [];
      for (const id of input.ids) {
        try {
          decided.push(
            await (input.decision === "accept" ? api.proposals.accept(orgId, id) : api.proposals.refuse(orgId, id)),
          );
        } catch (error) {
          failed.push({ id, error });
        }
      }
      return { decided, failed };
    },
    meta: { silent: true },
    onSuccess: ({ decided }) => refreshAccepted(qc, orgId, decided),
    onSettled: () => refreshProposals(qc, orgId),
  });
}

/** People, files and today's uploads against the workspace's limits (ADR 0079): any member. */
export const useWorkspaceLimits = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({ queryKey: keys.limits(orgId), queryFn: () => api.orgs.limits(orgId), enabled });
};

export const useStorage = (orgId: string, enabled = true) => {
  const api = useApi();
  return useQuery({ queryKey: keys.storage(orgId), queryFn: () => api.storage.get(orgId), enabled });
};

export function useTestStorage(orgId: string) {
  const api = useApi();
  return useMutation({ mutationFn: (input: S3Input) => api.storage.test(orgId, input) });
}

export function useSaveStorage(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: StorageSave) => api.storage.save(orgId, input),
    onSuccess: (config) => {
      qc.setQueryData(keys.storage(orgId), config);
      qc.removeQueries({ queryKey: keys.storageMigration(orgId) });
      void qc.invalidateQueries({ queryKey: keys.limits(orgId) });
    },
  });
}

/** Copy status; polls while the copy runs. */
export const useStorageMigration = (orgId: string, enabled: boolean) => {
  const api = useApi();
  const qc = useQueryClient();
  return useQuery({
    queryKey: keys.storageMigration(orgId),
    queryFn: async () => {
      const was = qc.getQueryData<StorageMigration | null>(keys.storageMigration(orgId))?.status;
      const m = await api.storage.migration(orgId);
      // A copy that stops has moved files from one storage to the other: what each holds (`usage`, and what the
      // storage limit counts) is stale.
      if (was === "running" && m?.status !== "running") {
        void qc.invalidateQueries({ queryKey: keys.storage(orgId), exact: true });
        void qc.invalidateQueries({ queryKey: keys.limits(orgId) });
      }
      return m;
    },
    enabled,
    refetchInterval: (q) => (q.state.data?.status === "running" ? 1500 : false),
    refetchIntervalInBackground: true,
  });
};

export function useStartMigration(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.storage.migrate(orgId),
    onSuccess: (m) => qc.setQueryData(keys.storageMigration(orgId), m),
  });
}

/**
 * "Entregas da semana": the files the agents (or people) made on each of the last seven days, in this device's time
 * zone, oldest first and today last. One count on the server: a busy week is counted whole.
 */
export function useArtifactsWeek(orgId: string, who: "agents" | "people", enabled = true) {
  const api = useApi();
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  return useQuery({
    queryKey: keys.artifactWeek(orgId, who, tz),
    queryFn: () => api.artifacts.week(orgId, who, tz),
    enabled,
    staleTime: 60_000,
  });
}

/**
 * The Drive's files for `filters`, a page of 100 at a time (`fetchNextPage` while `hasNextPage`): `artifacts` is what
 * loaded so far, `counts` how many each kind has for these filters (kinds left out), from the first page.
 */
export function useArtifacts(orgId: string, filters: ArtifactFilters, enabled = true) {
  const api = useApi();
  const query = useInfiniteQuery({
    enabled,
    queryKey: keys.artifactList(orgId, filters),
    queryFn: ({ pageParam }) => api.artifacts.page(orgId, filters, pageParam || undefined),
    initialPageParam: "",
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    placeholderData: (prev) => prev,
  });
  const pages = query.data?.pages;
  // A file that moved to another page while the next one loaded comes once, where it came first.
  const artifacts = useMemo(
    () => [...new Map((pages ?? []).flatMap((p) => p.artifacts).map((a) => [a.id, a])).values()],
    [pages],
  );
  return { ...query, artifacts: query.data ? artifacts : undefined, counts: pages?.[0]?.counts ?? null };
}

/** One artifact at a version (latest when omitted). */
/** `GET …/artifacts-trash`: deleted files (30 days). */
export const useArtifactTrash = (orgId: string) => {
  const api = useApi();
  return useQuery({
    queryKey: [...keys.artifacts(orgId), "trash"] as const,
    queryFn: () => api.artifacts.trash(orgId),
  });
};

/**
 * Where a live file's conversation lives (ADR 0199): the one the file already carries, or, once `open`, the one the
 * server makes on first use. Null until then. `useTaskConversation` for a file.
 */
export function useFileConversation(
  orgId: string,
  artifact: Pick<Artifact, "id" | "conversation">,
  open: boolean,
): FileConversationRef | null {
  const api = useApi();
  const made = useQuery({
    queryKey: [...keys.artifact(orgId, artifact.id), "conversation"],
    queryFn: () => api.artifacts.conversation(orgId, artifact.id),
    enabled: open && !artifact.conversation,
    staleTime: Number.POSITIVE_INFINITY,
  });
  const known: FileConversation | null | undefined = artifact.conversation;
  return known ?? made.data ?? null;
}

export const useArtifact = (orgId: string, id: string | null, version?: number) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.artifact(orgId, id ?? "", version),
    queryFn: () => api.artifacts.get(orgId, id ?? "", version),
    enabled: Boolean(id),
    // Old versions never change.
    staleTime: version ? Number.POSITIVE_INFINITY : 0,
  });
};

/** A vote: the answers come in over the socket (`poll.updated`). */
export const usePoll = (orgId: string, id: string | null) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.poll(orgId, id ?? ""),
    queryFn: () => api.artifacts.poll(orgId, id ?? ""),
    enabled: Boolean(id),
  });
};

export const useVote = (orgId: string, id: string) => {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (options: number[]) => api.artifacts.vote(orgId, id, options),
    onSuccess: (poll) => qc.setQueryData(keys.poll(orgId, id), poll),
  });
};

/** A choice card's answer (ADR 0124): it comes in over the socket too (`choices.updated`). */
export const useChoices = (orgId: string, id: string | null) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.choices(orgId, id ?? ""),
    queryFn: () => api.artifacts.choices(orgId, id ?? ""),
    enabled: Boolean(id),
  });
};

export const useAnswerChoices = (orgId: string, id: string) => {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ picks, others }: ChoiceAnswer) =>
      api.artifacts.answerChoices(orgId, id, picks, newClientId(), others),
    onSuccess: (out) => qc.setQueryData(keys.choices(orgId, id), out.choices),
    // The card says it itself, and says nothing when someone answered first.
    meta: { silent: true },
  });
};

export const useKeepBlock = (orgId: string, id: string) => {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.artifacts.keep(orgId, id),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.artifacts(orgId) }),
  });
};

export const useBlockReply = (orgId: string, id: string) => {
  const api = useApi();
  return useMutation({
    mutationFn: ({ text, clientId }: { text: string; clientId: string }) =>
      api.artifacts.reply(orgId, id, text, clientId),
  });
};

/**
 * A card's button that runs on the server (`act`, docs/adr/doug-0020-doug-sector-cards.md): pressed once; the button
 * shows it done when `block.state` comes back with `_acted`.
 */
export const useBlockAct = (orgId: string, id: string) => {
  const api = useApi();
  return useMutation({ mutationFn: (act: string) => api.artifacts.blockAct(orgId, id, act) });
};

/**
 * Where a content block's next step is kept: its own key, so a block's state read again (each change, each socket
 * event) never asks the server to decide the next step again. The block's `rev` is part of it: an approval or a step
 * done by someone else moves the rev, and the plan is read again for it.
 */
const blockPipelineKey = (orgId: string, id: string, version: number, rev = 0) =>
  ["org", orgId, "block-pipeline", id, version, rev] as const;

/**
 * Keeps the plan an approval or a step answered with under the block's new rev, so the block moving to that rev finds
 * it without asking again, and marks the plans kept for its other revs stale.
 */
function keepBlockPipelinePlan(
  qc: ReturnType<typeof useQueryClient>,
  orgId: string,
  id: string,
  block: BlockState,
  plan: BlockPipelinePlan,
) {
  qc.setQueryData<BlockPipelinePlan>(blockPipelineKey(orgId, id, block.version, block.rev), plan);
  void qc.invalidateQueries({
    queryKey: ["org", orgId, "block-pipeline", id, block.version],
    predicate: (q) => q.queryKey[5] !== block.rev,
  });
}

/** A content block's next step as the server decides it: the stage, the suggestion and the choices. */
export function useBlockPipelinePlan(orgId: string, id: string, version: number, enabled = true, rev = 0) {
  const api = useApi();
  return useQuery({
    queryKey: blockPipelineKey(orgId, id, version, rev),
    queryFn: () => api.artifacts.blockPipelinePlan(orgId, id, { version }),
    enabled: enabled && !!orgId && !!id,
    staleTime: 30_000,
  });
}

/** A person approves a content block's work: everyone sees it approved, and the next step comes with it. */
export function useBlockPipelineApprove(orgId: string, id: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: BlockPipelineApproveInput) => api.artifacts.blockPipelineApprove(orgId, id, input),
    onSuccess: (res) => {
      qc.setQueryData<BlockState>(keys.blockState(orgId, id, res.block.version), (old) =>
        newerBlockState(old, res.block),
      );
      keepBlockPipelinePlan(qc, orgId, id, res.block, res.plan);
    },
    onError: (_err, vars) => {
      void qc.invalidateQueries({ queryKey: keys.blockState(orgId, id, vars.version) });
    },
  });
}

/** Does the next step a person confirmed; the board and the tasks it touched are read again. */
export function useBlockPipelineExecute(orgId: string, id: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: BlockPipelineExecuteInput) => api.artifacts.blockPipelineExecute(orgId, id, input),
    onSuccess: (res) => {
      qc.setQueryData<BlockState>(keys.blockState(orgId, id, res.block.version), (old) =>
        newerBlockState(old, res.block),
      );
      keepBlockPipelinePlan(qc, orgId, id, res.block, res.plan);
      void qc.invalidateQueries({ queryKey: keys.portal(orgId) });
      void qc.invalidateQueries({ queryKey: keys.issues(orgId) });
    },
  });
}

/** How long a block's changes gather before they go: a dragged slider sends a few values, not one per step. */
const BLOCK_SEND_MS = 250;

/**
 * A live block's state, one for everyone in the conversation (ADR 0113): what the person changes in the page goes
 * to the server, what others change arrives over the socket (`block.state`), and a random pick is the server's
 * (`draw`). `forPage` is what the running page should show, leaving out the values the person is still changing.
 */
export function useSharedBlock(orgId: string, id: string, version: number) {
  const api = useApi();
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: keys.blockState(orgId, id, version),
    queryFn: () => api.artifacts.blockState(orgId, id, version),
  });
  /** Changed in the page and not sent yet, and sent with no answer yet. */
  const queued = useRef<Record<string, unknown>>({});
  const sending = useRef<Record<string, unknown>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const keep = useCallback(
    (next: BlockState) =>
      qc.setQueryData<BlockState>(keys.blockState(orgId, id, version), (old) => newerBlockState(old, next)),
    [qc, orgId, id, version],
  );

  const flush = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const values = queued.current;
    if (Object.keys(values).length === 0) return;
    queued.current = {};
    Object.assign(sending.current, values);
    const done = () => {
      for (const key of Object.keys(values)) if (sending.current[key] === values[key]) delete sending.current[key];
    };
    api.artifacts.setBlockState(orgId, id, version, values).then(
      (next) => {
        done();
        keep(next);
      },
      () => {
        done();
        // Not kept: the page goes back to what everyone sees.
        void qc.invalidateQueries({ queryKey: keys.blockState(orgId, id, version) });
      },
    );
  }, [api, qc, keep, orgId, id, version]);

  useEffect(() => () => flush(), [flush]);

  /** What the page holds now; only what the person changed (`used`) is shared. */
  const fromPage = useCallback(
    (local: Record<string, unknown>, used: boolean) => {
      const shared = qc.getQueryData<BlockState>(keys.blockState(orgId, id, version));
      if (!used || !shared) return;
      const changes = stateChanges(local, { ...shared.state, ...sending.current, ...queued.current });
      if (!changes) return;
      Object.assign(queued.current, changes);
      timer.current ??= setTimeout(flush, BLOCK_SEND_MS);
    },
    [qc, flush, orgId, id, version],
  );

  const draw = useCallback(
    (name: string, options: string[]) =>
      api.artifacts.drawBlock(orgId, id, version, name, options).then(keep, () => {}),
    [api, keep, orgId, id, version],
  );

  const block = query.data;
  const changing = new Set([...Object.keys(queued.current), ...Object.keys(sending.current)]);
  return {
    block,
    /** The state came, or can't: a page waits for it, so it never starts from its own defaults over everyone's. */
    loaded: query.isSuccess || query.isError,
    forPage: block ? stateForPage(block, changing) : null,
    /** Values this person changed that the server hasn't taken yet. */
    changing,
    fromPage,
    draw,
  };
}

/**
 * A block drawn by the app itself (ADR 0113): everyone's state, with what this person just changed shown at once
 * while it goes to the server. `set` is a person's own act (a drag, a tap), so it is always shared.
 */
export function useBlockValues(orgId: string, id: string, version: number) {
  const shared = useSharedBlock(orgId, id, version);
  const [mine, setMine] = useState<Record<string, unknown>>({});
  const { fromPage, block, changing } = shared;
  const set = useCallback(
    (values: Record<string, unknown>) => {
      setMine((old) => ({ ...old, ...values }));
      fromPage(values, true);
    },
    [fromPage],
  );
  const base = block?.state;
  const state: Record<string, unknown> = { ...(base ?? {}) };
  for (const [key, value] of Object.entries(mine)) if (changing.has(key)) state[key] = value;
  return {
    state,
    changes: block?.changes ?? {},
    rev: block?.rev ?? 0,
    loaded: shared.loaded,
    set,
    draw: shared.draw,
  };
}

export const useArtifactVersions = (orgId: string, id: string | null) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.artifactVersions(orgId, id ?? ""),
    queryFn: () => api.artifacts.versions(orgId, id ?? ""),
    enabled: Boolean(id),
  });
};

export function useSaveArtifact(orgId: string, id: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { content: ArtifactContent; note?: string | null; baseVersion: number }) =>
      api.artifacts.update(orgId, id, input),
    // The viewer explains a stale version (409) itself.
    meta: { silent: true },
    onSettled: () => qc.invalidateQueries({ queryKey: keys.artifacts(orgId) }),
  });
}

/** The Drive's folders and how many files the viewer sees in each (docs/adr/doug-0036-drive-folders.md). */
export function useDriveFolders(orgId: string) {
  const api = useApi();
  return useQuery({ queryKey: keys.driveFolders(orgId), queryFn: () => api.artifacts.folders(orgId) });
}

/**
 * Makes, renames, moves and removes folders, files files and keeps drafts; every one reads the Drive again. Errors
 * are the caller's to say.
 */
export function useDriveOrganize(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const settled = () => qc.invalidateQueries({ queryKey: keys.artifacts(orgId) });
  const opts = { meta: { silent: true }, onSettled: settled };
  return {
    createFolder: useMutation({
      mutationFn: (input: { name: string; parentId?: string | null }) => api.artifacts.createFolder(orgId, input),
      ...opts,
    }),
    updateFolder: useMutation({
      mutationFn: (input: { id: string; name?: string; parentId?: string | null }) =>
        api.artifacts.updateFolder(orgId, input.id, { name: input.name, parentId: input.parentId }),
      ...opts,
    }),
    removeFolder: useMutation({ mutationFn: (id: string) => api.artifacts.removeFolder(orgId, id), ...opts }),
    file: useMutation({
      mutationFn: (input: { ids: string[]; folderId: string | null }) =>
        api.artifacts.file(orgId, input.ids, input.folderId),
      ...opts,
    }),
    keepDraft: useMutation({ mutationFn: (id: string) => api.artifacts.keepDraft(orgId, id), ...opts }),
  };
}

/** "Compartilhar" (ADR 0157): who sees a file on top of its conversation. The dialog says a failure itself. */
export function useSetArtifactSharing(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; sharing: Parameters<typeof api.artifacts.setSharing>[2] }) =>
      api.artifacts.setSharing(orgId, input.id, input.sharing),
    meta: { silent: true },
    onSettled: () => qc.invalidateQueries({ queryKey: keys.artifacts(orgId) }),
  });
}

/** Uploads a file to the Drive, or a new version of `artifactId`. Errors are shown by the caller. */
export function useUploadFile(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: {
      file: File;
      title?: string;
      channelId?: string | null;
      artifactId?: string;
      note?: string;
    }): Promise<ArtifactDetail> =>
      input.artifactId
        ? api.artifacts.uploadVersion(orgId, input.artifactId, input.file, { note: input.note })
        : api.artifacts.upload(orgId, input.file, { title: input.title, channelId: input.channelId }),
    meta: { silent: true },
    onSettled: () => qc.invalidateQueries({ queryKey: keys.artifacts(orgId) }),
  });
}

/** The bytes of a file version as an object URL (previews); never refetched (versions don't change). */
export const useArtifactBlob = (orgId: string, id: string, version: number, enabled: boolean) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.artifactBlob(orgId, id, version),
    queryFn: () => api.artifacts.fileBlob(orgId, id, version),
    enabled,
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 60_000,
    retry: false,
    meta: { quiet: true },
  });
};

// ── Threads (ADR 0029) ──────────────────────────────────────────────────────

/** The Threads page: one page per cursor, most recent activity first. */
export function useThreadList(orgId: string, filters: ThreadFilters, enabled = true) {
  const api = useApi();
  return useInfiniteQuery({
    enabled,
    queryKey: keys.threadList(orgId, filters),
    queryFn: ({ pageParam }) => api.threads.list(orgId, { ...filters, ...(pageParam ? { cursor: pageParam } : {}) }),
    initialPageParam: "",
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    placeholderData: (prev) => prev,
    staleTime: 15_000,
  });
}

/** A channel's threads (its "Threads (N)", closed lines and context marks). One page of 100. */
export const channelThreadsQuery = (api: ApiClient, orgId: string, channelId: string, tab: "all" | "archived") =>
  queryOptions({
    queryKey: keys.channelThreads(orgId, channelId, tab),
    queryFn: () => api.threads.inChannel(orgId, channelId, { tab, limit: 100 }),
    staleTime: 30_000,
  });

export function useChannelThreads(orgId: string, channelId: string, tab: "all" | "archived", enabled = true) {
  const api = useApi();
  return useQuery({ ...channelThreadsQuery(api, orgId, channelId, tab), enabled });
}

/** A top-level message some channel's cache already holds (its first page or the older ones). */
function cachedTopLevel(qc: QueryClient, orgId: string, id: string, channelId?: string): Message | undefined {
  const lists = qc.getQueriesData<Message[] | { pages: Message[] }>({
    queryKey: ["org", orgId],
    predicate: (q) =>
      (q.queryKey[2] === "channel" && q.queryKey[4] === "messages" && (!channelId || q.queryKey[3] === channelId)) ||
      (q.queryKey[2] === "older-pages" && (!channelId || q.queryKey[3] === channelId)),
  });
  for (const [, data] of lists) {
    const found = (Array.isArray(data) ? data : data?.pages)?.find((m) => m.id === id && !m.threadId && !m.local);
    if (found) return found;
  }
  return undefined;
}

/**
 * A thread as the caches already know it, shown while its own read is on its way: its row in a channel's thread
 * list or, not a thread yet, its root message as the server makes one from it. None for a range's root (its context
 * comes from the server) or a conversation not in the lists.
 */
export function cachedThreadInfo(qc: QueryClient, orgId: string, threadId: string): ThreadInfo | undefined {
  for (const [, page] of qc.getQueriesData<ThreadPage>({ queryKey: ["org", orgId, "threads", "channel"] })) {
    const found = page?.threads.find((x) => x.id === threadId);
    if (found) return found;
  }
  const root = cachedTopLevel(qc, orgId, threadId);
  if (!root || threadStartOf(root.meta)) return undefined;
  const channel = qc.getQueryData<Channel[]>(keys.channels(orgId))?.find((c) => c.id === root.channelId);
  const dm = channel
    ? undefined
    : qc.getQueryData<DirectMessage[]>(keys.dms(orgId))?.find((d) => d.channelId === root.channelId);
  if (!channel && !dm) return undefined;
  const author = { type: root.author.type, id: root.author.id ?? null } as ThreadInfo["rootAuthor"];
  return {
    id: root.id,
    channelId: root.channelId,
    channelName: channel?.name ?? "",
    channelKind: channel ? "channel" : "dm",
    title: null,
    rootText: listedText(root.body, root.meta).replace(/\s+/g, " ").trim(),
    rootAuthor: author,
    state: "open",
    createdBy: null,
    closedBy: null,
    closedAt: null,
    archivedBy: null,
    archivedAt: null,
    context: null,
    replyCount: 0,
    lastActivityAt: root.createdAt,
    lastMessage: null,
    participants: [author],
    working: false,
    needsYou: false,
    openedByReplyAt: null,
    suggestedResolved: false,
    canManage: false,
    unread: 0,
    mission: null,
    createdAt: root.createdAt,
  };
}

export function useThreadInfo(orgId: string, threadId: string | null | undefined) {
  const api = useApi();
  const qc = useQueryClient();
  return useQuery({
    queryKey: keys.threadInfo(orgId, threadId ?? ""),
    queryFn: () => api.threads.get(orgId, threadId ?? ""),
    enabled: Boolean(threadId),
    staleTime: 15_000,
    // Every opening reads it, as its replies: the open thread clears its unread in this cache before this query
    // mounts, which would pass for a fresh read, and its count and people kept what they were when it last read.
    refetchOnMount: "always",
    placeholderData: () => (threadId ? cachedThreadInfo(qc, orgId, threadId) : undefined),
  });
}

/**
 * A thread's root and replies (the same cache the channel uses for agent replies). Until they are read, the root
 * the channel already holds stands in (`isPlaceholderData`): only the replies are still unknown.
 */
export const threadMessagesQuery = (api: ApiClient, orgId: string, channelId: string, rootId: string) =>
  queryOptions({
    queryKey: keys.thread(orgId, channelId, rootId),
    queryFn: async ({ client, queryKey }) => {
      const start = client.getQueryData<Message[]>(queryKey);
      const read = await api.chat.messages(orgId, channelId, {
        threadId: rootId,
        limit: THREAD_PAGE,
        onCards: cardsInto(client, orgId),
      });
      return withLocalCopies(read, client.getQueryData<Message[]>(queryKey), outbox.has, start);
    },
    staleTime: 30_000,
    refetchOnMount: "always",
  });

export function useThreadMessages(orgId: string, channelId: string | undefined, rootId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useQuery({
    ...threadMessagesQuery(api, orgId, channelId ?? "", rootId),
    placeholderData: () => {
      const root = channelId ? cachedTopLevel(qc, orgId, rootId, channelId) : undefined;
      return root ? [root] : undefined;
    },
    enabled: Boolean(channelId),
  });
}

/** How far back the context block looks for the start of a range (pages of 200). */
const RANGE_PAGES = 5;

/**
 * The messages of a thread's context range, oldest first. Not moved: the
 * context channel's top-level messages from the first to the last, minus the
 * excluded ones. Moved: they are replies of the root now, written before it
 * (real replies always come after the root, which is made after the range).
 */
export async function loadThreadRange(api: ApiClient, orgId: string, thread: ThreadInfo): Promise<Message[]> {
  const ctx = thread.context;
  if (!ctx) return [];
  if (ctx.moved) {
    // Only those before the root: a thread's read holds its latest replies, and these are its oldest.
    const all = await api.chat.messages(orgId, thread.channelId, {
      threadId: thread.id,
      before: thread.createdAt,
      limit: 200,
    });
    return all.filter((m) => m.id !== thread.id && m.createdAt < thread.createdAt);
  }
  let list = await api.chat.messages(orgId, ctx.channelId, { limit: 200 });
  for (let page = 1; page < RANGE_PAGES && !list.some((m) => m.id === ctx.firstMessageId); page++) {
    const oldest = list[0];
    if (!oldest) break;
    const older = await api.chat.messages(orgId, ctx.channelId, { before: oldest.createdAt, limit: 200 });
    if (older.length === 0) break;
    list = [...older, ...list];
  }
  const from = list.findIndex((m) => m.id === ctx.firstMessageId);
  const to = list.findIndex((m) => m.id === ctx.lastMessageId);
  if (from < 0 || to < from) return [];
  const excluded = new Set(ctx.excludedMessageIds);
  return list.slice(from, to + 1).filter((m) => !excluded.has(m.id) && m.id !== thread.id && !m.meta?.threadStart);
}

export function useThreadRange(orgId: string, thread: ThreadInfo | undefined, enabled = true) {
  const api = useApi();
  const ctx = thread?.context;
  return useQuery({
    queryKey: [
      ...keys.threadRange(orgId, thread?.id ?? ""),
      ctx?.firstMessageId,
      ctx?.lastMessageId,
      ctx?.excludedMessageIds.length,
      ctx?.moved,
    ],
    queryFn: () => (thread ? loadThreadRange(api, orgId, thread) : Promise.resolve([])),
    enabled: Boolean(enabled && thread?.context),
    staleTime: 30_000,
  });
}

/** After a change: lists, the thread, and both conversations (markers, moved messages). */
function refreshThread(qc: ReturnType<typeof useQueryClient>, orgId: string, thread: ThreadInfo, gone = false) {
  if (gone) qc.removeQueries({ queryKey: keys.threadInfo(orgId, thread.id) });
  else qc.setQueryData(keys.threadInfo(orgId, thread.id), thread);
  void qc.invalidateQueries({ queryKey: keys.threads(orgId), predicate: (q) => q.queryKey[3] !== "one" });
  for (const channelId of new Set([thread.channelId, thread.context?.channelId].filter(Boolean) as string[])) {
    void qc.invalidateQueries({ queryKey: ["org", orgId, "channel", channelId] });
  }
}

/**
 * Every change to one thread: rename or adjust (`update`), the actions
 * (move, return, close, reopen, archive, unarchive) and undoing a new one
 * (`delete`). Errors are the caller's to say (translated by code).
 */
export function useThreadMutation(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    meta: { silent: true },
    mutationFn: async (
      change:
        | { type: "update"; thread: ThreadInfo; patch: ThreadPatch }
        | { type: "action"; thread: ThreadInfo; action: ThreadAction }
        | { type: "delete"; thread: ThreadInfo },
    ): Promise<ThreadInfo | null> => {
      if (change.type === "update") return api.threads.update(orgId, change.thread.id, change.patch);
      if (change.type === "action") return api.threads.act(orgId, change.thread.id, change.action);
      await api.threads.remove(orgId, change.thread.id);
      return null;
    },
    // The view a change came back with (its `canManage` is ours); a deleted thread leaves the cache.
    onSuccess: (thread, change) => refreshThread(qc, orgId, thread ?? change.thread, change.type === "delete"),
  });
}

// ── Notifications ────────────────────────────────────────────────────────────

type QC = ReturnType<typeof useQueryClient>;

/** One filter's list (pages of 50), with the counts of every filter on the first page. */
export function useNotifications(orgId: string, filter: NotificationFilter) {
  const api = useApi();
  return useInfiniteQuery({
    queryKey: keys.notificationList(orgId, filter),
    queryFn: ({ pageParam }) =>
      api.notifications.list(orgId, { filter, limit: 50, ...(pageParam ? { cursor: pageParam } : {}) }),
    initialPageParam: "",
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    placeholderData: (prev) => prev,
    staleTime: 30_000,
  });
}

/** The badge on the bell: unread (and how many wait on me). Live via `notification.counts`. */
export const useNotificationCount = (orgId: string) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.notificationCount(orgId),
    queryFn: () => api.notifications.count(orgId),
    staleTime: 60_000,
    refetchOnMount: unlessBooting,
    meta: { quiet: true },
  });
};

/**
 * "Esperando você" (ADR 0172): what waits on me in this workspace, oldest first. Live through the inbox's own events
 * (`applyNotificationEvent`).
 */
export const useWaitingOnMe = (orgId: string) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.waiting(orgId),
    queryFn: () => api.notifications.waiting(orgId),
    staleTime: 60_000,
    meta: { quiet: true },
  });
};

/**
 * A routine's alert settled from "Esperando você" (doug-0165): `done` resolves it for everyone it reached, `tomorrow`
 * brings it back at 9 the next morning. The list follows through the inbox's events, and is read again besides.
 */
export function useSettleAlert(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, how }: { id: string; how: "done" | "tomorrow" | "undo" }) =>
      how === "tomorrow"
        ? api.notifications.snooze(orgId, id, snoozeTimes().tomorrow.toISOString())
        : api.notifications.done(orgId, id, how === "done"),
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: keys.waiting(orgId) });
      void qc.invalidateQueries({ queryKey: keys.notificationCount(orgId) });
    },
  });
}

/** What reaches my devices as a notification in this workspace (ADR 0071 §8). */
export const useNoticePrefs = (orgId: string) => {
  const api = useApi();
  return useQuery({ queryKey: keys.noticePrefs(orgId), queryFn: () => api.notifications.prefs(orgId) });
};

/** One category on or off: the switch moves at once, and goes back if the server refuses. */
export function useSetNoticePref(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ category, on }: { category: NoticeCategory; on: boolean }) =>
      api.notifications.setPref(orgId, category, on),
    onMutate: async ({ category, on }) => {
      await qc.cancelQueries({ queryKey: keys.noticePrefs(orgId) });
      const before = qc.getQueryData<NoticePrefs>(keys.noticePrefs(orgId));
      qc.setQueryData<NoticePrefs>(keys.noticePrefs(orgId), (prefs) =>
        prefs ? { ...prefs, categories: prefs.categories.map((c) => (c.id === category ? { ...c, on } : c)) } : prefs,
      );
      return { before };
    },
    onError: (_error, _input, context) => qc.setQueryData(keys.noticePrefs(orgId), context?.before),
    onSuccess: (prefs) => qc.setQueryData(keys.noticePrefs(orgId), prefs),
  });
}

/** "Pedir a um admin" (`admin_ask`): sent to whoever may do it. */
export function useAskAdmins(orgId: string) {
  const api = useApi();
  return useMutation({ mutationFn: (ask: AdminAsk) => api.notifications.askAdmins(orgId, ask) });
}

/** Where I put the tools at the top of my sidebar in this workspace (only the ones I moved). */
export const useSidebarItems = (orgId: string) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.sidebarItems(orgId),
    queryFn: () => api.orgs.sidebarItems(orgId),
    staleTime: 60_000,
  });
};

/**
 * Moves one tool, or with `null` puts every tool back on its default: the sidebar changes at once and goes back if the
 * server refuses. The server keeps my other choices as it has them, so one made on another device stays, and answers
 * with every choice it keeps. The requests go one at a time, so the last answer is what stays (`onMutate` still runs
 * at once for one that waits its turn). A tool put where the workspace's mode has it by default (`personal`, ADR
 * 0158) is no choice: it is dropped, and follows the mode from then on.
 */
export function useSetSidebarItem(orgId: string, personal = false) {
  const api = useApi();
  const qc = useQueryClient();
  const mutationKey = ["sidebar-items", orgId];
  return useMutation({
    mutationKey,
    scope: { id: `sidebar-items:${orgId}` },
    mutationFn: (move: { item: SidebarItem; place: SidebarPlace } | null) =>
      move
        ? api.orgs.setSidebarItem(
            orgId,
            move.item,
            move.place === sidebarDefaults(personal)[move.item] ? null : move.place,
          )
        : api.orgs.setSidebarItems(orgId, {}),
    onMutate: async (move) => {
      await qc.cancelQueries({ queryKey: keys.sidebarItems(orgId) });
      const before = qc.getQueryData<SidebarItems>(keys.sidebarItems(orgId));
      qc.setQueryData<SidebarItems>(keys.sidebarItems(orgId), (items) =>
        move ? withSidebarPlace(items, move.item, move.place, personal) : {},
      );
      return { before };
    },
    onError: (_error, _move, context) => {
      // A later choice still on its way answers with every choice the server keeps: its answer decides.
      if (qc.isMutating({ mutationKey }) > 1) return;
      qc.setQueryData(keys.sidebarItems(orgId), context?.before);
      // `before` can hold an earlier choice the server refused as well: it says what stays.
      void qc.invalidateQueries({ queryKey: keys.sidebarItems(orgId) });
    },
    // A later choice still on its way keeps the screen until its own answer.
    onSuccess: (items) => {
      if (qc.isMutating({ mutationKey }) <= 1) qc.setQueryData(keys.sidebarItems(orgId), items);
    },
  });
}

/**
 * A sidebar order's cache, per mode: the server answers an order never saved with the default of the workspace's mode
 * (ADR 0159), so a workspace that changes mode reads it again at once.
 */
const sidebarOrderKey = (orgId: string, personal: boolean) =>
  [...keys.sidebarOrder(orgId), personal ? "personal" : "team"] as const;
const sidebarToolOrderKey = (orgId: string, personal: boolean) =>
  [...keys.sidebarToolOrder(orgId), personal ? "personal" : "team"] as const;

/**
 * My section order and whether I saved it (`saved`: true, false for the default, null while unknown: an older server, or
 * before the answer). An app places the default for the workspace's state (a team with no clients' rooms shows its
 * Time first); an order I saved stays mine.
 */
export function useSidebarOrderState(
  orgId: string,
  personal = false,
): { order: SidebarSection[]; saved: boolean | null } {
  const api = useApi();
  const data = useQuery({
    queryKey: sidebarOrderKey(orgId, personal),
    queryFn: async (): Promise<SidebarOrderState> =>
      api.orgs.sidebarOrderState
        ? api.orgs.sidebarOrderState(orgId)
        : { order: await api.orgs.sidebarOrder(orgId), saved: null },
    staleTime: 60_000,
  }).data;
  return data ?? { order: [...sidebarSections(personal)], saved: null };
}
type SidebarOrderState = { order: SidebarSection[]; saved: boolean | null };

/** Saves my section order (`null`: the default): the sidebar changes at once and goes back if the server refuses. */
export function useSetSidebarOrder(orgId: string, personal = false) {
  const api = useApi();
  const qc = useQueryClient();
  const key = sidebarOrderKey(orgId, personal);
  return useMutation({
    scope: { id: `sidebar-order:${orgId}` },
    mutationFn: (order: SidebarSection[] | null) => api.orgs.setSidebarOrder(orgId, order),
    onMutate: async (order) => {
      await qc.cancelQueries({ queryKey: key });
      const before = qc.getQueryData<SidebarOrderState>(key);
      qc.setQueryData<SidebarOrderState>(key, {
        order: order ?? [...sidebarSections(personal)],
        saved: order !== null,
      });
      return { before };
    },
    onError: (_error, _order, context) => qc.setQueryData(key, context?.before),
    onSuccess: (saved, order) => qc.setQueryData<SidebarOrderState>(key, { order: saved, saved: order !== null }),
  });
}

/**
 * Changes my sidebar view: the sidebar changes at once and the whole view goes to the server, one request at a time,
 * so the last change is what stays. Each change starts from the latest view on screen, so two quick ones never undo
 * each other; a refusal brings back what the server keeps.
 */
export function useSetSidebarView(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const key = keys.sidebarView(orgId);
  const mutationKey = ["sidebar-view", orgId];
  const save = useMutation({
    mutationKey,
    scope: { id: `sidebar-view:${orgId}` },
    mutationFn: (view: SidebarView) => api.orgs.setSidebarView(orgId, view),
    onError: () => {
      if (qc.isMutating({ mutationKey }) > 1) return;
      void qc.invalidateQueries({ queryKey: key });
    },
    onSuccess: (view) => {
      if (qc.isMutating({ mutationKey }) <= 1) qc.setQueryData(key, view);
    },
  });
  return (change: (now: SidebarView) => SidebarView) => {
    void qc.cancelQueries({ queryKey: key });
    const next = change(qc.getQueryData<SidebarView>(key) ?? SIDEBAR_VIEW_DEFAULT);
    qc.setQueryData(key, next);
    save.mutate(next);
  };
}

/** How I look at Tarefas in this workspace (the default until it loads, or when it can't). */
export const useIssuesView = (orgId: string) => {
  const api = useApi();
  return useQuery({
    queryKey: keys.issuesView(orgId),
    // Whole even from a server of before a part of it.
    queryFn: async () => withIssuesView(await api.orgs.issuesView(orgId), {}),
    staleTime: 60_000,
  });
};

/**
 * Changes how I look at Tarefas (`null`: back to the default): the screen changes at once and the whole view goes to
 * the server, one request at a time, so the last change is what stays. Each change starts from the screen's latest
 * view, so two quick ones never undo each other; a refusal brings back what the server keeps.
 */
export function useSetIssuesView(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const key = keys.issuesView(orgId);
  const mutationKey = ["issues-view", orgId];
  const save = useMutation({
    mutationKey,
    scope: { id: `issues-view:${orgId}` },
    mutationFn: (view: IssuesView) => api.orgs.setIssuesView(orgId, view),
    onError: () => {
      if (qc.isMutating({ mutationKey }) > 1) return;
      void qc.invalidateQueries({ queryKey: key });
    },
    // A later change still on its way keeps the screen until its own answer.
    onSuccess: (view) => {
      if (qc.isMutating({ mutationKey }) <= 1) qc.setQueryData(key, view);
    },
  });
  return (change: IssuesViewChange | null) => {
    void qc.cancelQueries({ queryKey: key });
    const now = qc.getQueryData<IssuesView>(key) ?? ISSUES_VIEW_DEFAULT;
    const next = withIssuesView(change ? now : ISSUES_VIEW_DEFAULT, change ?? {});
    qc.setQueryData(key, next);
    save.mutate(next);
  };
}

/**
 * The sidebar's tools in my order in this workspace (the default of its mode until it loads); a tool the app gained
 * since the order was saved goes at its end, as the server's `sidebarToolOrderOf` does.
 */
export const useSidebarToolOrder = (orgId: string, personal = false): SidebarItem[] => {
  const api = useApi();
  const saved = useQuery({
    queryKey: sidebarToolOrderKey(orgId, personal),
    queryFn: () => api.orgs.sidebarToolOrder(orgId),
    staleTime: 60_000,
  }).data;
  return knownToolOrder(saved ?? [], personal);
};

/** Saves my order of the tools (`null`: the default): the sidebar changes at once and goes back if the server refuses. */
export function useSetSidebarToolOrder(orgId: string, personal = false) {
  const api = useApi();
  const qc = useQueryClient();
  const key = sidebarToolOrderKey(orgId, personal);
  return useMutation({
    scope: { id: `sidebar-tool-order:${orgId}` },
    mutationFn: (order: SidebarItem[] | null) => api.orgs.setSidebarToolOrder(orgId, order),
    onMutate: async (order) => {
      await qc.cancelQueries({ queryKey: key });
      const before = qc.getQueryData<SidebarItem[]>(key);
      qc.setQueryData<SidebarItem[]>(key, order ?? [...sidebarItemOrder(personal)]);
      return { before };
    },
    onError: (_error, _order, context) => qc.setQueryData(key, context?.before),
    onSuccess: (order) => qc.setQueryData(key, order),
  });
}

const listCaches = (qc: QC, orgId: string) =>
  qc.getQueriesData<NotificationPages>({ queryKey: [...keys.notifications(orgId), "list"] });

const knownNotification = (qc: QC, orgId: string, id: string) => {
  for (const [, data] of listCaches(qc, orgId)) {
    const hit = allItems(data).find((n) => n.id === id);
    if (hit) return hit;
  }
  return undefined;
};

/** The badge follows one item's change (read, done, snoozed, new) until the server's numbers arrive. */
function moveCount(qc: QC, orgId: string, before: AppNotification | undefined, after: AppNotification | undefined) {
  const delta = (f: "unread" | "waiting") =>
    (after && matchesFilter(after, f) ? 1 : 0) - (before && matchesFilter(before, f) ? 1 : 0);
  qc.setQueryData<NotificationCount>(keys.notificationCount(orgId), (c) =>
    c ? { unread: Math.max(0, c.unread + delta("unread")), waiting: Math.max(0, c.waiting + delta("waiting")) } : c,
  );
}

/** A fresh notification (event, server answer or my optimistic change) in every loaded list and the badge. */
export function cacheNotification(qc: QC, orgId: string, item: AppNotification) {
  const before = knownNotification(qc, orgId, item.id);
  for (const [key, data] of listCaches(qc, orgId)) {
    if (!data) continue;
    const filter = key[4] as NotificationFilter;
    qc.setQueryData<NotificationPages>(key, upsertInPages(data, filter, item, before));
  }
  moveCount(qc, orgId, before, item);
}

/** Resolved on its own (question answered, approval decided, turn passed): out of every list. */
/**
 * Takes a notification out of every list. `keepDone`: the `notification.removed` event says only that it left the
 * inbox, so "Concluídas" keeps it; a drop the page asks for (answered, passed) takes it from there too.
 */
export function dropNotification(qc: QC, orgId: string, id: string, keepDone = false) {
  const before = knownNotification(qc, orgId, id);
  for (const [key, data] of listCaches(qc, orgId)) {
    if (data && !(keepDone && key[4] === "done"))
      qc.setQueryData<NotificationPages>(key, removeFromPages(data, id, before));
  }
  moveCount(qc, orgId, before, undefined);
}

/** `notification.upserted` / `removed` / `counts` (user scope). */
export function applyNotificationEvent(qc: QC, orgId: string, event: NotificationEvent) {
  if (event.type === "notification.upserted" && event.notification.kind === "join_request")
    void qc.invalidateQueries({ queryKey: keys.joinRequests(orgId) });
  // What waits on me changes with a waiting row coming or any row leaving (a count alone says nothing new).
  // `cancelRefetch: false`: "Concluir todas" sends one event per row, all after its single update, so the fetch already
  // under way serves the whole burst.
  if (event.type === "notification.removed" || (event.type === "notification.upserted" && event.notification.waiting))
    void qc.invalidateQueries({ queryKey: keys.waiting(orgId) }, { cancelRefetch: false });
  if (event.type === "notification.upserted") cacheNotification(qc, orgId, event.notification);
  else if (event.type === "notification.removed") {
    dropNotification(qc, orgId, event.id, true);
    // Marked done on another device: "Concluídas" gains it (one auto-resolved changes nothing there).
    void qc.invalidateQueries({ queryKey: keys.notificationList(orgId, "done") }, { cancelRefetch: false });
  } else {
    const count = { unread: event.unread, waiting: event.waiting };
    qc.setQueryData<NotificationCount>(keys.notificationCount(orgId), count);
    for (const [key, data] of listCaches(qc, orgId))
      if (data) qc.setQueryData<NotificationPages>(key, withServerCounts(data, count.unread, count.waiting));
  }
}

export const isNotificationEvent = (e: { type: string }): e is NotificationEvent =>
  e.type === "notification.upserted" || e.type === "notification.removed" || e.type === "notification.counts";

export type NotificationAction =
  | { type: "read"; item: AppNotification; read: boolean }
  | { type: "done"; item: AppNotification; done: boolean }
  /** `until: null` undoes a snooze ("Desfazer"). */
  | { type: "snooze"; item: AppNotification; until: string | null }
  | { type: "readAll"; filter: NotificationFilter }
  /** Undo of "Marcar tudo como lido": the ids it changed. */
  | { type: "unreadMany"; ids: string[] }
  /** "Concluir todas" in a filter: what waits on me stays. */
  | { type: "doneAll"; filter: NotificationFilter }
  /** Undo of "Concluir todas": the ids it changed, back in the inbox. */
  | { type: "undoneMany"; ids: string[] };

/** The changed items as the server sent them, and the ids "Marcar tudo como lido" touched. */
export interface NotificationActionResult {
  items: AppNotification[];
  ids: string[];
}

/** What an action does to the items we have, for the optimistic copy. */
function optimistic(qc: QC, orgId: string, action: NotificationAction, now: string): AppNotification[] {
  switch (action.type) {
    case "read":
      return [{ ...action.item, readAt: action.read ? (action.item.readAt ?? now) : null }];
    case "done":
      return [{ ...action.item, doneAt: action.done ? now : null }];
    case "snooze":
      return [{ ...action.item, snoozedUntil: action.until }];
    case "readAll": {
      const seen = new Map<string, AppNotification>();
      const caches =
        action.filter === "all"
          ? listCaches(qc, orgId)
          : ([
              [
                keys.notificationList(orgId, action.filter),
                qc.getQueryData<NotificationPages>(keys.notificationList(orgId, action.filter)),
              ],
            ] as const);
      for (const [, data] of caches) {
        for (const n of allItems(data)) {
          if (n.readAt === null && matchesFilter(n, action.filter) && !seen.has(n.id))
            seen.set(n.id, { ...n, readAt: now });
        }
      }
      return [...seen.values()];
    }
    case "unreadMany":
      return action.ids.flatMap((id) => {
        const known = knownNotification(qc, orgId, id);
        return known ? [{ ...known, readAt: null }] : [];
      });
    case "doneAll": {
      const loaded = allItems(qc.getQueryData<NotificationPages>(keys.notificationList(orgId, action.filter)));
      return loaded.filter((n) => !n.waiting && n.doneAt === null).map((n) => ({ ...n, doneAt: now }));
    }
    case "undoneMany":
      return action.ids.flatMap((id) => {
        const known = knownNotification(qc, orgId, id);
        return known ? [{ ...known, doneAt: null }] : [];
      });
  }
}

const notificationActionKey = (orgId: string) => ["notificationAction", orgId] as const;

const isBulk = (action: NotificationAction | undefined) =>
  action?.type === "readAll" ||
  action?.type === "unreadMany" ||
  action?.type === "doneAll" ||
  action?.type === "undoneMany";

/**
 * "Concluir todas" or its undo under way, from any screen or row: the inbox's own actions wait for it (each row runs
 * its own mutation on the phone).
 */
export function useNotificationBulkPending(orgId: string) {
  const pending = useIsMutating({
    mutationKey: notificationActionKey(orgId),
    predicate: (mutation) => isBulk(mutation.state.variables as NotificationAction | undefined),
  });
  return pending > 0;
}

/**
 * Read, Feito, Lembrar depois, Marcar tudo como lido (and their undo): the
 * lists and the badge change at once; a refusal puts them back.
 */
export function useNotificationAction(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationKey: notificationActionKey(orgId),
    mutationFn: async (action: NotificationAction): Promise<NotificationActionResult> => {
      switch (action.type) {
        case "read":
          return { items: [await api.notifications.read(orgId, action.item.id, action.read)], ids: [action.item.id] };
        case "done":
          return { items: [await api.notifications.done(orgId, action.item.id, action.done)], ids: [action.item.id] };
        case "snooze":
          return {
            items: [await api.notifications.snooze(orgId, action.item.id, action.until)],
            ids: [action.item.id],
          };
        case "readAll":
          return { items: [], ids: (await api.notifications.readAll(orgId, action.filter)).ids };
        case "unreadMany":
          return {
            items: await Promise.all(action.ids.map((id) => api.notifications.read(orgId, id, false))),
            ids: action.ids,
          };
        case "doneAll":
          return { items: [], ids: (await api.notifications.doneAll(orgId, action.filter)).ids };
        case "undoneMany": {
          // One failure doesn't undo the rest: a row deleted meanwhile (its task or channel gone) is just gone, and
          // only when nothing came back does the undo fail.
          const settled = await Promise.allSettled(action.ids.map((id) => api.notifications.done(orgId, id, false)));
          const items = settled.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
          const failed = settled.find((r) => r.status === "rejected" && !isGone(r.reason));
          if (!items.length && failed?.status === "rejected") throw failed.reason;
          return { items, ids: items.map((n) => n.id) };
        }
      }
    },
    onMutate: async (action) => {
      await qc.cancelQueries({ queryKey: keys.notifications(orgId) });
      const lists = listCaches(qc, orgId);
      const count = qc.getQueryData<NotificationCount>(keys.notificationCount(orgId));
      for (const item of optimistic(qc, orgId, action, new Date().toISOString())) cacheNotification(qc, orgId, item);
      if (action.type === "readAll" && (action.filter === "all" || action.filter === "unread")) {
        // Items beyond the loaded pages (or in unloaded lists) are marked read too: zero the unread badge at once.
        qc.setQueryData<NotificationCount>(keys.notificationCount(orgId), (c) => (c ? { ...c, unread: 0 } : c));
        for (const [key, data] of listCaches(qc, orgId))
          if (data)
            qc.setQueryData<NotificationPages>(key, withServerCounts(data, 0, data.pages[0]?.counts.waiting ?? 0));
      }
      return { lists, count };
    },
    onError: (_error, _action, ctx) => {
      if (!ctx) return;
      for (const [key, data] of ctx.lists) qc.setQueryData(key, data);
      qc.setQueryData(keys.notificationCount(orgId), ctx.count);
    },
    onSuccess: (result) => {
      for (const item of result.items) cacheNotification(qc, orgId, item);
    },
    onSettled: (_r, _e, action) => {
      void qc.invalidateQueries({ queryKey: keys.notificationCount(orgId) });
      // A bulk action touches items beyond the loaded pages (and "Concluídas").
      if (isBulk(action)) void qc.invalidateQueries({ queryKey: [...keys.notifications(orgId), "list"] });
    },
  });
}

/**
 * "Responder" in the inbox, through the endpoints that already exist: a
 * message (channel, thread or DM), an issue comment, or an answer to an agent's
 * question.
 */
export function useNotificationReply(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ target, text, choice }: { target: ReplyTarget; text: string; choice?: boolean }) => {
      switch (target.kind) {
        case "message": {
          const message = await api.chat.post(orgId, target.channelId, {
            body: text,
            clientId: newClientId(),
            ...(target.threadId ? { threadId: target.threadId } : {}),
          });
          cacheMessage(qc, orgId, message);
          return { kind: "message" as const, message };
        }
        case "issue":
          await api.issues.comment(orgId, target.issueId, text);
          void qc.invalidateQueries({ queryKey: keys.issueActivity(orgId, target.issueId) });
          void qc.invalidateQueries({ queryKey: keys.issues(orgId) });
          return { kind: "issue" as const };
        case "question":
          return {
            kind: "question" as const,
            question: await api.questions.answer(orgId, target.questionId, choice ? { choice: text } : { text }),
          };
      }
    },
  });
}

// ── Phone app: read state, pins, following, working now, reminders ─────────────

/**
 * A read that didn't reach the server (the network dropped, the server restarting) goes again: nothing else would
 * send it until the conversation's next message, and its mark would stay meanwhile. A refusal is final.
 */
const retryRead = (count: number, error: unknown) => !(error instanceof ApiError && error.status < 500) && count < 3;

/** Replies heard in each conversation's threads since this app started, per query client (`useThreadActivity`). */
const threadActivity = new WeakMap<QueryClient, { counts: Map<string, number>; heard: Set<() => void> }>();

function threadActivityOf(qc: QueryClient) {
  const found = threadActivity.get(qc);
  if (found) return found;
  const made = { counts: new Map<string, number>(), heard: new Set<() => void>() };
  threadActivity.set(qc, made);
  return made;
}

/**
 * Changes each time a thread of this conversation gets a reply that counts as unread for me (the server tells only
 * a thread's followers and the people it mentions). Such a reply counts in the conversation's own mark too, and is
 * no new message of its timeline: the screen showing the conversation reads it again on this.
 */
export function useThreadActivity(orgId: string, channelId: string): number {
  const store = threadActivityOf(useQueryClient());
  const subscribe = useCallback(
    (heard: () => void) => {
      store.heard.add(heard);
      return () => void store.heard.delete(heard);
    },
    [store],
  );
  const read = () => store.counts.get(`${orgId}:${channelId}`) ?? 0;
  return useSyncExternalStore(subscribe, read, read);
}

const recentlyMarkedRead = new Map<string, number>();

/** Marks a channel or DM read now; the channel and DM lists show it with no unread at once. */
export function useMarkChannelRead(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    meta: { silent: true },
    retry: retryRead,
    mutationFn: (channelId: string) => api.dms.markRead(orgId, channelId),
    onMutate: (channelId) => {
      const channels = qc.getQueryData<Channel[]>(keys.channels(orgId));
      const dms = qc.getQueryData<DirectMessage[]>(keys.dms(orgId));
      const ch = channels?.find((c) => c.id === channelId);
      const dm = dms?.find((d) => d.channelId === channelId);
      const hadUnread = Boolean(
        (ch && ((ch.unreadCount ?? 0) > 0 || (ch.mentionCount ?? 0) > 0)) || (dm && (dm.unread ?? 0) > 0),
      );
      recentlyMarkedRead.set(`${orgId}:${channelId}`, Date.now());
      clearUnread(qc, orgId, channelId);
      return { hadUnread };
    },
    onSettled: (_data, error, _channelId, context) => {
      if (!error && !context?.hadUnread) return;
      void qc.invalidateQueries({ queryKey: keys.channels(orgId) });
      void qc.invalidateQueries({ queryKey: keys.dms(orgId) });
      void qc.invalidateQueries({ queryKey: keys.unreadThreads(orgId) });
    },
  });
}

/**
 * The right hand waves under its greeting on the person's first visit to its DM (ADR 0137 §6): decided once, as the
 * DM opens, and kept for the visit. That visit marks the DM read, even with nothing in it yet, so the next one, on
 * any device, has no wave.
 */
export function useRightHandWave(orgId: string, agentId: string): boolean {
  const dms = useDms(orgId);
  const markRead = useMarkChannelRead(orgId).mutate;
  const first = firstVisitOf(dms.data, agentId);
  const [wave, setWave] = useState(first);
  const channelId = dms.data?.find((d) => d.with.type === "agent" && d.with.id === agentId)?.channelId;
  useEffect(() => {
    if (first === undefined) return;
    setWave((w) => w ?? first);
    if (first && channelId) markRead(channelId);
  }, [first, channelId, markRead]);
  return wave === true;
}

/**
 * A DM just opened, from `dms.open`'s answer, in the cached DM list: its header and the search find it without the
 * list being read again. A list not loaded yet loads whole by itself.
 */
export function addDm(qc: QueryClient, orgId: string, dm: DirectMessage) {
  const key = keys.dms(orgId);
  const add = () =>
    qc.setQueryData<DirectMessage[]>(key, (list) =>
      list && !list.some((d) => d.channelId === dm.channelId) ? [...list, dm] : list,
    );
  add();
  // A read of the list already on its way (the sidebar's, started with the page) may have left before this DM
  // existed, and its answer would replace the list: once it lands, the DM goes in again, with no read of its own.
  void qc.refetchQueries({ queryKey: key, exact: true, fetchStatus: "fetching" }, { cancelRefetch: false }).then(add);
}

/** A conversation shows nothing unread in the cached lists (read here or on another device). */
function clearUnread(qc: QueryClient, orgId: string, channelId: string) {
  const channels = qc.getQueryData<Channel[]>(keys.channels(orgId));
  if (channels?.some((c) => c.id === channelId && ((c.unreadCount ?? 0) > 0 || (c.mentionCount ?? 0) > 0))) {
    qc.setQueryData<Channel[]>(keys.channels(orgId), (list) =>
      list?.map((c) => (c.id === channelId ? { ...c, unreadCount: 0, mentionCount: 0 } : c)),
    );
  }
  const dms = qc.getQueryData<DirectMessage[]>(keys.dms(orgId));
  if (dms?.some((d) => d.channelId === channelId && (d.unread ?? 0) > 0)) {
    qc.setQueryData<DirectMessage[]>(keys.dms(orgId), (list) =>
      list?.map((d) => (d.channelId === channelId ? { ...d, unread: 0 } : d)),
    );
  }
}

/** Mutes or unmutes a channel for me: it never looks unread while muted (a mention of me still counts). */
export function useMuteChannel(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ channelId, muted }: { channelId: string; muted: boolean }) =>
      part(api, "reads").mute(orgId, channelId, muted),
    onMutate: ({ channelId, muted }) => setMuted(qc, orgId, channelId, muted),
    onSettled: () => void qc.invalidateQueries({ queryKey: keys.channels(orgId) }),
  });
}

function setMuted(qc: QueryClient, orgId: string, channelId: string, muted: boolean) {
  qc.setQueryData<Channel[]>(keys.channels(orgId), (list) =>
    list?.map((c) => (c.id === channelId ? { ...c, muted } : c)),
  );
}

/** Marks a thread's replies read now (the thread open at its end); its unread and the Threads mark follow. */
export function useMarkThreadRead(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    meta: { silent: true },
    retry: retryRead,
    // A client without reads (a test's fake) has nothing to mark.
    mutationFn: async (threadId: string) => api.reads?.markThreadRead(orgId, threadId),
    onMutate: (threadId) => clearThreadUnread(qc, orgId, threadId),
    onSettled: () => refreshThreadUnread(qc, orgId),
  });
}

function clearThreadUnread(qc: QueryClient, orgId: string, threadId: string) {
  qc.setQueryData<ThreadInfo>(keys.threadInfo(orgId, threadId), (t) => (t ? { ...t, unread: 0 } : t));
}

/**
 * The thread lists, the Threads mark, the channels and DMs (a thread's replies count there too) and the tasks read
 * again.
 */
function refreshThreadUnread(qc: QueryClient, orgId: string) {
  void qc.invalidateQueries({ queryKey: keys.threads(orgId), predicate: (q) => q.queryKey[3] !== "one" });
  void qc.invalidateQueries({ queryKey: keys.channels(orgId) });
  void qc.invalidateQueries({ queryKey: keys.dms(orgId) });
  void qc.invalidateQueries({ queryKey: keys.unreadTasks(orgId) });
  void qc.invalidateQueries({ queryKey: keys.unreadFiles(orgId) });
}

/**
 * The Threads entry's marks: how many threads I follow have a reply I haven't read, and how many wait on me; read again
 * with the thread lists (`keys.threads`).
 */
export function useUnreadThreads(orgId: string, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: keys.unreadThreads(orgId),
    queryFn: () => part(api, "reads").unreadThreads(orgId),
    enabled: enabled && Boolean(api.reads),
    staleTime: 30_000,
    refetchOnMount: unlessBooting,
  });
}

/**
 * The tasks whose conversation has a reply I haven't read (ADR 0145), with the ones that mention me. Under the tasks'
 * key, so whatever reads the boards again reads it too; a notice about a task and my reads refresh it as well.
 */
export function useUnreadTasks(orgId: string) {
  const api = useApi();
  return useQuery({
    queryKey: keys.unreadTasks(orgId),
    queryFn: () => api.reads?.unreadTasks?.(orgId) ?? Promise.resolve([]),
    enabled: Boolean(api.reads?.unreadTasks),
    staleTime: 30_000,
  });
}

/** One task's unread replies and mentions of me in its conversation; none: zeros. */
export function useTaskUnread(orgId: string, issueId: string) {
  const found = useUnreadTasks(orgId).data?.find((u) => u.issueId === issueId);
  return { unread: found?.unread ?? 0, mentions: found?.mentions ?? 0 };
}

/**
 * The live files whose conversation has a reply I haven't read (ADR 0199), with the ones that mention me. Under the
 * Drive's key, so whatever reads the Drive again reads it too; a notice about a file and my reads refresh it as well.
 */
export function useUnreadFiles(orgId: string) {
  const api = useApi();
  return useQuery({
    queryKey: keys.unreadFiles(orgId),
    queryFn: () => api.reads?.unreadFiles?.(orgId) ?? Promise.resolve([]),
    enabled: Boolean(api.reads?.unreadFiles),
    staleTime: 30_000,
  });
}

/** One live file's unread replies and mentions of me in its conversation (its "Conversation" toggle); none: zeros. */
export function useFileUnread(orgId: string, artifactId: string) {
  const found = useUnreadFiles(orgId).data?.find((u) => u.artifactId === artifactId);
  return { unread: found?.unread ?? 0, mentions: found?.mentions ?? 0 };
}

/**
 * The Tarefas entry's marks, as a channel's: how many tasks have a reply I haven't read in their conversation (it goes
 * bold) and every mention of me there not read yet (its red number).
 */
export function useTasksUnread(orgId: string) {
  const list = useUnreadTasks(orgId).data ?? [];
  return {
    unread: list.filter((u) => u.unread > 0).length,
    mentions: list.reduce((n, u) => n + u.mentions, 0),
  };
}

/**
 * How long `channel.activity` waits for more before a list reads again: a burst of messages (an agent's steps) is one
 * read per client, however many members hear it.
 */
export const UNREAD_REFRESH_MS = 2000;
/** And up to this much more, at random: every member hears the same message, and their reads must not land at once. */
export const UNREAD_SPREAD_MS = 3000;
const activityTimers = new Map<string, ReturnType<typeof setTimeout>>();
const recentChannelActivity = new WeakMap<QueryClient, Set<string>>();

/** Marks an inactive channel cache stale at most once per short burst so WS bursts skip redundant cache scans. */
function markStaleOncePerBurst(qc: QueryClient, orgId: string, channelId: string) {
  let seen = recentChannelActivity.get(qc);
  if (!seen) {
    seen = new Set<string>();
    recentChannelActivity.set(qc, seen);
  }
  const key = `${orgId}:${channelId}`;
  if (seen.has(key)) return;
  seen.add(key);
  setTimeout(() => {
    seen?.delete(key);
  }, 500);
  void qc.invalidateQueries({ queryKey: ["org", orgId, "channel", channelId], refetchType: "none" });
}

/** Runs `read` once, `UNREAD_REFRESH_MS` plus some of `UNREAD_SPREAD_MS` after the first call for `key`; calls meanwhile join it. */
function readOncePerBurst(key: string, read: () => void) {
  if (activityTimers.has(key)) return;
  activityTimers.set(
    key,
    setTimeout(
      () => {
        activityTimers.delete(key);
        read();
      },
      UNREAD_REFRESH_MS + Math.random() * UNREAD_SPREAD_MS,
    ),
  );
}

/**
 * A task changed, a reply in its conversation too (ADR 0145): the boards on screen read again, once per burst. A
 * notice about a live file's conversation (ADR 0199) refreshes the file's unread marks and its page's conversation.
 */
export function applyIssueEvent(qc: QueryClient, orgId: string, event: { type: string }) {
  if (
    event.type === "issue.created" ||
    event.type === "issue.updated" ||
    event.type === "issue.deleted" ||
    event.type === "issue.audience" ||
    // Someone moved a task in a queue (ADR doug-0022): the agenda reads again.
    event.type === "issue.queue"
  )
    readOncePerBurst(`${orgId}:issues`, () => void qc.invalidateQueries({ queryKey: keys.issues(orgId) }));
  // A task's conversation has no members to hear `channel.activity`: a notice about the task is my news of it.
  else if (event.type === "notification.upserted" && taskNoticeOf(event))
    readOncePerBurst(`${orgId}:unread-tasks`, () => void qc.invalidateQueries({ queryKey: keys.unreadTasks(orgId) }));
  // So has a live file's (ADR 0199): a notice about the file refreshes its unread marks and its conversation's line.
  else if (event.type === "notification.upserted") {
    const fileId = fileNoticeOf(event);
    if (!fileId) return;
    readOncePerBurst(`${orgId}:unread-files`, () => void qc.invalidateQueries({ queryKey: keys.unreadFiles(orgId) }));
    readOncePerBurst(
      `${orgId}:file:${fileId}`,
      () => void qc.invalidateQueries({ queryKey: keys.artifact(orgId, fileId), exact: true }),
    );
  }
}

const taskNoticeOf = (event: { type: string }) =>
  Boolean((event as { notification?: { source?: { issueId?: unknown } } }).notification?.source?.issueId);

const fileNoticeOf = (event: { type: string }) => {
  const id = (event as { notification?: { source?: { artifactId?: unknown } } }).notification?.source?.artifactId;
  return typeof id === "string" ? id : null;
};

/**
 * My own topic's unread marks, on the web and the phone: a message in a conversation I'm in has its list read again
 * (the DMs or the channels; a thread's reply, which the server sends only to its followers, the threads too), once
 * per burst; a read or a mute from any of my devices shows at once.
 */
export function applyUnreadEvent(qc: QueryClient, orgId: string, event: { type: string }) {
  const e = event as UnreadEvent;
  if (e.type === "channel.activity") {
    // Said where no screen of this app listens (a list loaded ahead, on hover or at start, counts as fresh): that
    // conversation reads again when it is shown.
    if (!openScreens.get(qc)?.has(`${orgId}:${e.channelId}`)) markStaleOncePerBurst(qc, orgId, e.channelId);
    if (e.dm) readOncePerBurst(`${orgId}:dms`, () => void qc.invalidateQueries({ queryKey: keys.dms(orgId) }));
    else readOncePerBurst(`${orgId}:channels`, () => void qc.invalidateQueries({ queryKey: keys.channels(orgId) }));
    if (e.threadId) {
      const store = threadActivityOf(qc);
      const key = `${orgId}:${e.channelId}`;
      store.counts.set(key, (store.counts.get(key) ?? 0) + 1);
      for (const heard of store.heard) heard();
      readOncePerBurst(
        `${orgId}:threads`,
        () => void qc.invalidateQueries({ queryKey: keys.threads(orgId), predicate: (q) => q.queryKey[3] !== "one" }),
      );
    }
  } else if (e.type === "channel.read") {
    clearUnread(qc, orgId, e.channelId);
    const markedAt = recentlyMarkedRead.get(`${orgId}:${e.channelId}`) ?? 0;
    if (Date.now() - markedAt >= 5_000) {
      void qc.invalidateQueries({ queryKey: keys.channels(orgId) });
      void qc.invalidateQueries({ queryKey: keys.dms(orgId) });
      void qc.invalidateQueries({ queryKey: keys.unreadThreads(orgId) });
    }
  } else if (e.type === "channel.muted") setMuted(qc, orgId, e.channelId, e.muted);
  else if (e.type === "thread.read") {
    clearThreadUnread(qc, orgId, e.threadId);
    refreshThreadUnread(qc, orgId);
  }
}

/**
 * The returns agents set in a conversation, still to come, the soonest first (ADR 0037): the bar above the composer
 * holds them. Live: a `follow_up` line's `message.created` refreshes it (`isReturnLine`).
 */
export function useFollowUps(orgId: string, channelId: string, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: keys.followUps(orgId, channelId),
    queryFn: () => api.chat.followUps(orgId, channelId),
    enabled,
    staleTime: 30_000,
  });
}

/**
 * Cancels a return: it leaves the conversation's list at once (also when it had already come or gone: there is nothing
 * left to cancel), then the lists read again.
 */
export function useCancelFollowUp(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  const drop = (channelId: string, messageId: string) =>
    qc.setQueryData<PendingReturn[]>(keys.followUps(orgId, channelId), (old) =>
      old?.filter((r) => r.messageId !== messageId),
    );
  return useMutation({
    mutationFn: async ({ messageId }: { channelId: string; messageId: string }) => {
      try {
        await api.chat.cancelFollowUp(orgId, messageId);
      } catch (error) {
        if (!(error instanceof ApiError && (error.status === 404 || error.status === 409))) throw error;
      }
    },
    onSuccess: (_done, { channelId, messageId }) => drop(channelId, messageId),
    onSettled: (_done, _error, { channelId }) => {
      void qc.invalidateQueries({ queryKey: keys.followUps(orgId, channelId) });
      void qc.invalidateQueries({ queryKey: keys.taskManager(orgId) });
      void qc.invalidateQueries({ queryKey: keys.agentStatus(orgId) });
    },
  });
}

/** A channel's pinned messages, newest pin first (live: `message.pinned` / `message.unpinned`). */
export function usePins(orgId: string, channelId: string, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: keys.pins(orgId, channelId),
    queryFn: () => part(api, "pins").list(orgId, channelId),
    enabled: enabled && Boolean(api.pins),
    staleTime: 30_000,
  });
}

/** Pin or unpin a message; refreshes the pins and the conversation (its `pinned` marks). */
export function usePinMessage(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ channelId, messageId, pinned }: { channelId: string; messageId: string; pinned: boolean }) => {
      const pins = part(api, "pins");
      if (pinned) await pins.pin(orgId, channelId, messageId);
      else await pins.unpin(orgId, channelId, messageId);
    },
    onSuccess: (_v, { channelId }) => {
      void qc.invalidateQueries({ queryKey: keys.pins(orgId, channelId) });
      void qc.invalidateQueries({ queryKey: keys.messages(orgId, channelId) });
      void qc.invalidateQueries({ queryKey: ["org", orgId, "channel", channelId, "thread"] });
    },
  });
}

/** The people I blocked in this workspace (docs/adr/doug-0120-report-and-block.md); empty where the server has no blocks. */
export function useBlockedPeople(orgId: string, enabled = true) {
  const api = useApi();
  return useQuery({
    queryKey: keys.blocks(orgId),
    queryFn: () => part(api, "safety").blocks(orgId),
    enabled: enabled && Boolean(api.safety),
    staleTime: 60_000,
  });
}

/** Block or unblock a person; the blocked list follows. */
export function useBlockPerson(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, blocked }: { userId: string; blocked: boolean }) => {
      const safety = part(api, "safety");
      return blocked ? safety.block(orgId, userId) : safety.unblock(orgId, userId);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: keys.blocks(orgId) }),
  });
}

/** Report a message: `reported` is false when this person had already reported it. */
export function useReportMessage(orgId: string) {
  const api = useApi();
  return useMutation({
    mutationFn: (input: { channelId: string; messageId: string; reason: ReportReason; note?: string }) =>
      part(api, "safety").report(orgId, input),
  });
}

/** Follow or unfollow a thread; the thread views and the channel list (unread) follow. */
export function useFollowThread(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ threadId, following }: { threadId: string; following: boolean }) => {
      const follows = part(api, "threadFollows");
      return following ? follows.follow(orgId, threadId) : follows.unfollow(orgId, threadId);
    },
    onSuccess: (result) => {
      qc.setQueryData<ThreadInfo>(keys.threadInfo(orgId, result.threadId), (t) =>
        t ? { ...t, following: result.following } : t,
      );
      void qc.invalidateQueries({ queryKey: keys.threads(orgId), predicate: (q) => q.queryKey[3] !== "one" });
      void qc.invalidateQueries({ queryKey: keys.channels(orgId) });
    },
  });
}

/**
 * "Trabalhando agora": agent runs in progress where you are (refetch on `agent.run` / `run.finished`). `pollMs`: asked
 * again this often where no channel's events reach (Início).
 */
export function useWorkingRuns(orgId: string, enabled = true, pollMs: number | false = false) {
  const api = useApi();
  return useQuery({
    queryKey: keys.working(orgId),
    queryFn: () => part(api, "working").list(orgId),
    enabled: enabled && Boolean(api.working),
    staleTime: 10_000,
    refetchInterval: pollMs,
    refetchOnMount: unlessBooting,
  });
}

/** How often the task manager asks again while it's open (ADR 0128): it follows every conversation at once. */
export const TASK_MANAGER_POLL_MS = 3_000;

/**
 * The task manager (ADR 0128): what the agents are doing now, what each one uses, each agent's last hour and what
 * ended since `since` (default: the last 24 h). Asked again every `pollMs` while shown. `doneToday` also asks the
 * count of tasks done since `since`, for the screen that shows it.
 */
export function useTaskManager(
  orgId: string,
  options: { since?: string; enabled?: boolean; pollMs?: number | false; doneToday?: boolean } = {},
) {
  const api = useApi();
  const qc = useQueryClient();
  const since = options.since ?? null;
  const counted = options.doneToday ?? false;
  return useQuery({
    queryKey: [...keys.taskManager(orgId), since, counted],
    queryFn: () => {
      const working = part(api, "working");
      if (!working.taskManager) throw new Error("This server has no task manager yet");
      return working.taskManager(orgId, options.since, counted);
    },
    // The counted answer holds everything the other one does, so a screen opened from the task manager shows it at once.
    placeholderData: counted
      ? undefined
      : () => qc.getQueryData<TaskManagerView>([...keys.taskManager(orgId), since, true]),
    enabled: (options.enabled ?? true) && Boolean(api.working?.taskManager),
    staleTime: 1_000,
    refetchInterval: options.pollMs ?? TASK_MANAGER_POLL_MS,
  });
}

/**
 * What a conversation's model calls used (tokens, and money for who may see it): a thread's or a channel's top-level
 * ones. Asked again every `pollMs` while shown; no data (or 0 tokens) is what the apps draw nothing for.
 */
export function useConversationUsage(
  orgId: string,
  channelId: string,
  threadId?: string | null,
  options: { enabled?: boolean; pollMs?: number | false } = {},
) {
  const api = useApi();
  return useQuery({
    queryKey: keys.conversationUsage(orgId, channelId, threadId),
    queryFn: () => {
      const usage = api.orgs.usageConversation;
      if (!usage) throw new Error("This server has no conversation usage yet");
      return usage(orgId, channelId, threadId ?? undefined);
    },
    enabled: (options.enabled ?? true) && Boolean(channelId) && Boolean(api.orgs.usageConversation),
    staleTime: 15_000,
    refetchInterval: options.pollMs ?? 30_000,
    refetchOnWindowFocus: false,
  });
}

/**
 * Each bot in a conversation and what it used over the last seven days, all its conversations: the accumulated
 * amount that belongs to the bot. One read when "Sessões anteriores" opens.
 */
export function useBotsUsage(orgId: string, channelId: string, options: { enabled?: boolean } = {}) {
  const api = useApi();
  return useQuery({
    queryKey: keys.botsUsage(orgId, channelId),
    queryFn: () => {
      const usage = api.orgs.usageBots;
      if (!usage) throw new Error("This server has no bot usage yet");
      return usage(orgId, channelId);
    },
    enabled: (options.enabled ?? true) && Boolean(channelId) && Boolean(api.orgs.usageBots),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });
}

/** The models the workspace used, with its own prices: the editor on Settings › AI and usage. */
export function useUsageModels(orgId: string, options: { enabled?: boolean } = {}) {
  const api = useApi();
  return useQuery({
    queryKey: keys.usageModels(orgId),
    queryFn: () => {
      const usage = api.orgs.usageModels;
      if (!usage) throw new Error("This server has no model prices yet");
      return usage(orgId);
    },
    enabled: (options.enabled ?? true) && Boolean(api.orgs.usageModels),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });
}

/** A price change refreshes every usage view: the card, the strip, the task manager, the sections and the bot line. */
function invalidateUsage(qc: QueryClient, orgId: string) {
  for (const key of ["usage-conversation", "usage-sections", "usage-sidebar", "usage-bots", "usage-models"])
    void qc.invalidateQueries({ queryKey: ["org", orgId, key] });
  void qc.invalidateQueries({ queryKey: keys.taskManager(orgId) });
}

/** Save the workspace's price for a model, US$ per million tokens. */
export function useSetUsageModelPrice(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { provider: string; model: string; inputPerMillion: number; outputPerMillion: number }) => {
      const set = api.orgs.setUsageModelPrice;
      if (!set) throw new Error("This server has no model prices yet");
      return set(orgId, input);
    },
    onSuccess: () => invalidateUsage(qc, orgId),
  });
}

/** Remove the workspace's price for a model: its calls show tokens and "—" again. */
export function useDeleteUsageModelPrice(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { provider: string; model: string }) => {
      const remove = api.orgs.deleteUsageModelPrice;
      if (!remove) throw new Error("This server has no model prices yet");
      return remove(orgId, input.provider, input.model);
    },
    onSuccess: () => invalidateUsage(qc, orgId),
  });
}

/** Each sidebar section's use today (ADR 0063 addendum): one read for the whole sidebar, refreshed every minute. */
export function useSectionUsage(orgId: string, options: { enabled?: boolean; pollMs?: number | false } = {}) {
  const api = useApi();
  return useQuery({
    queryKey: keys.sectionUsage(orgId),
    queryFn: () => {
      const usage = api.orgs.usageSections;
      if (!usage) throw new Error("This server has no section usage yet");
      return usage(orgId);
    },
    enabled: (options.enabled ?? true) && Boolean(api.orgs.usageSections),
    staleTime: 45_000,
    refetchInterval: options.pollMs ?? 60_000,
    refetchOnWindowFocus: false,
  });
}

/** The lab sidebar's sections (folders and sectors), each as its conversations' channels: one read for the list. */
export function useSidebarUsage(
  orgId: string,
  sections: { key: string; channelIds: string[] }[],
  options: { enabled?: boolean; pollMs?: number | false } = {},
) {
  const api = useApi();
  const signature = sections.map((s) => `${s.key}:${[...s.channelIds].sort().join(",")}`).join("|");
  return useQuery({
    queryKey: keys.sidebarUsage(orgId, signature),
    queryFn: () => {
      const usage = api.orgs.usageSidebar;
      if (!usage) throw new Error("This server has no sidebar usage yet");
      return usage(orgId, sections);
    },
    enabled: (options.enabled ?? true) && sections.length > 0 && Boolean(api.orgs.usageSidebar),
    staleTime: 45_000,
    refetchInterval: options.pollMs ?? 60_000,
    refetchOnWindowFocus: false,
  });
}

/**
 * A task's steps for "Ver passos" (ADR 0128), to whoever sees it in the task manager: `workFromSteps(data.steps,
 * data.run)` draws them like the chat's work block. `pollMs` while it still works.
 */
export function useTaskSteps(orgId: string, runId: string | null, pollMs: number | false = false) {
  const api = useApi();
  return useQuery({
    queryKey: keys.taskSteps(orgId, runId ?? ""),
    queryFn: () => {
      const working = part(api, "working");
      if (!working.taskSteps) throw new Error("This server can't show a task's steps yet");
      return working.taskSteps(orgId, runId ?? "");
    },
    enabled: runId !== null && Boolean(api.working?.taskSteps),
    refetchInterval: pollMs,
  });
}

/**
 * "Parar" from the task manager or the chat's strip (ADR 0128): stops each task (with the reason the agent reads)
 * and refreshes the lists. Stopping several (an agent's "Parar todas") stops them one by one; one refused doesn't
 * keep the others running. `chain`: what each asked of other agents stops with it.
 */
export function useStopTasks(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: { runIds: string[]; reason?: string; chain?: boolean }) => {
      const results = await Promise.allSettled(
        input.runIds.map((id) => api.agents.cancelRun(orgId, id, input.reason, input.chain)),
      );
      const failed = results.filter((r) => r.status === "rejected").length;
      if (failed === results.length && failed > 0) throw (results[0] as PromiseRejectedResult).reason;
      return { stopped: results.length - failed, failed };
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: keys.taskManager(orgId) });
      void qc.invalidateQueries({ queryKey: keys.working(orgId) });
    },
  });
}

/** Continuar agora on runs paused near a limit (the task manager's line over them). */
export function useContinueTasks(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (runIds: string[]) => {
      if (!api.working?.continueTasks) throw new Error("This server can't continue tasks yet");
      return api.working.continueTasks(orgId, runIds);
    },
    onSettled: () => {
      void qc.invalidateQueries({ queryKey: keys.taskManager(orgId) });
      void qc.invalidateQueries({ queryKey: keys.working(orgId) });
    },
  });
}

/** "Dizer por quê" after stopping a task: the agent reads it (only who stopped it, once). */
export function useStopReason(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { runId: string; reason: string }) => {
      if (!api.agents.stopReason) throw new Error("This server can't take a reason yet");
      return api.agents.stopReason(orgId, input.runId, input.reason);
    },
    onSettled: () => void qc.invalidateQueries({ queryKey: keys.taskManager(orgId) }),
  });
}

/** "Lembrar" (create) and cancel. Errors are the caller's to say (translated by code). */
export function useReminderAction(orgId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    meta: { silent: true },
    mutationFn: (action: { type: "create"; input: ReminderInput } | { type: "cancel"; id: string }) => {
      const reminders = part(api, "reminders");
      return action.type === "create" ? reminders.create(orgId, action.input) : reminders.cancel(orgId, action.id);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: keys.reminders(orgId) });
      void qc.invalidateQueries({ queryKey: keys.routines(orgId) });
      void qc.invalidateQueries({ queryKey: keys.calendar(orgId) });
    },
  });
}
