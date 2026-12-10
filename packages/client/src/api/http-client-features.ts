import { createCalibrationApi } from "../calibration/api";
import { createCliMcpsApi } from "../cli-mcps/api";
import type {
  ConversationSession,
  PhoneCall,
  PhoneCallerIdProfile,
  PhoneCallReadiness,
  PhoneTakeOverResult,
  PhoneVerifyStart,
  SessionMessages,
} from "../conversation/types";
import { createCrmApi } from "../crm/api";
import { createDashboardsApi } from "../dashboards/api";
import { createKanbanApi } from "../kanban/api";
import type {
  AccessReviewDetail,
  AccessReviewItem,
  AccessReviewSummary,
  AiHumanOversight,
  AiImpactAssessment,
  AiImpactQuestionnaire,
  AiIncident,
  AiProviderDataFlows,
  AiSystemCard,
  AiSystemSummary,
} from "../lib/ai-governance-types";
import { humanCheckHeaders } from "../lib/human-check";
import type { OnboardingStepId } from "../lib/onboarding";
import { lodiPrefsOf } from "../lib/right-hand-prefs";
import { CLOUD_SERVER } from "../lib/server";
import { type UnreadThreads, unreadThreadsOf } from "../lib/unread-threads";
import { createLiveApi } from "../live/api";
import type { FileComment } from "../live/types";
import { createLocalAppsApi } from "../local-apps/api";
import { createMarketplaceApi } from "../marketplace/api";
import type { MediaGenerationView, MediaOverview, MediaRef, MediaTopup } from "../media/types";
import type {
  VaultConnection,
  VaultImportResult,
  VaultItem,
  VaultItemDetail,
  VaultKeysImportResult,
  VaultOverview,
} from "../vault/types";
import type {
  ReviewPost,
  ReviewWhatsAppTarget,
  VideoReview,
  VideoReviewNote,
  VideoReviewSummary,
  VideoTemplateView,
  VideoTimelineProject,
} from "../video-reviews/types";
import type { WalletHistory, WalletView } from "../wallet/types";
import type {
  WhatsAppAccount,
  WhatsAppBrain,
  WhatsAppChat,
  WhatsAppChatDetails,
  WhatsAppChatDossier,
  WhatsAppChatPage,
  WhatsAppChatSuggestion,
  WhatsAppFileSent,
  WhatsAppGroupConfig,
  WhatsAppGroupInfo,
  WhatsAppInstructionsDraft,
  WhatsAppMessage,
  WhatsAppMessagePage,
  WhatsAppMessagePix,
  WhatsAppMessageStatus,
  WhatsAppOverview,
  WhatsAppQuickReply,
  WhatsAppSimulationResult,
  WhatsAppVoices,
} from "../whatsapp/types";
import type { HttpApi, OpenedWorkspace } from "./client";
import { createRequester, enc } from "./http";
import type {
  AccountDeletionPlan,
  AccountLoginStart,
  AccountLoginStatus,
  AccountMachine,
  Agent,
  AgentAccess,
  AgentAction,
  AgentBrain,
  AgentBrowserSettings,
  AgentChannel,
  AgentComputer,
  AgentDatabase,
  AgentForYou,
  AgentGroup,
  AgentHolds,
  AgentInbox,
  AgentInboxItem,
  AgentInboxMessage,
  AgentLineChange,
  AgentMailbox,
  AgentPlanUsage,
  AgentProposal,
  AgentQuestion,
  AgentSecret,
  AgentSetupResult,
  AgentSkill,
  AgentTwins,
  AgentUsageCapsView,
  AiAccounts,
  AiLimit,
  AppConsent,
  Approval,
  ApprovalCovers,
  ApprovalRule,
  ApprovalsLevel,
  AppsList,
  ArchivedChannel,
  Artifact,
  ArtifactDetail,
  ArtifactFilters,
  ArtifactPage,
  ArtifactVersion,
  AskToJoinResult,
  AuditEvidence,
  AuditIntegrity,
  AuditPage,
  BatchInviteResult,
  BlockedPerson,
  BlockPipelineApproveResult,
  BlockPipelineExecuteResult,
  BlockPipelinePlan,
  BlockState,
  BotUsage,
  BrainMachine,
  BrandInput,
  BrandToneWord,
  BrandView,
  BrowserHandoff,
  BrowserProfile,
  BugDeskPeer,
  BugReportDesk,
  BusyMessageMode,
  CalendarEvent,
  CalendarRange,
  CarryResult,
  CarrySource,
  Channel,
  ChannelCard,
  ChannelCategory,
  ChannelLeadSettings,
  ChannelOverride,
  Choices,
  CliInstall,
  CodeSent,
  CommandApproval,
  CommonInstructions,
  CompanyRequest,
  CompanyRequestInvite,
  CompanyRequestPage,
  ComposioUsage,
  ComputerDevice,
  ComputerQueue,
  ComputerSetup,
  ComputerTarget,
  Connection,
  ConnectLink,
  ConnectLinkState,
  ConnectOutcome,
  ConnectorCatalog,
  ConsultationConversation,
  CostlyDecision,
  CreatedPersonalToken,
  Credential,
  CustomConnectStart,
  CustomServer,
  DatabaseConnection,
  DatabaseTable,
  DataCatalogEntry,
  DataFoundationReport,
  DataSource,
  DesktopPictureView,
  DesktopRelease,
  DesktopStatus,
  DeviceRequest,
  DevicesList,
  DlpTestResult,
  DougTeamTemplate,
  DougTeamUnavailable,
  DriveFolder,
  DriveFolders,
  EmailChange,
  EndpointCheck,
  EndpointModel,
  FeedbackFile,
  FeedbackOffer,
  FileConversationRef,
  FixedIp,
  ForeignMailbox,
  GifKey,
  GifPage,
  GitHubAppInfo,
  GitHubAppInstallation,
  GitHubAppSetup,
  GitHubOrgAccess,
  GitHubRepositories,
  GovernanceOverview,
  HostComputer,
  HouseAi,
  IdRef,
  ImportedFile,
  ImportedSource,
  ImportPlan,
  InstinctMode,
  IntegrationApp,
  IntegrationAppSecrets,
  Invitation,
  InvitationWithStatus,
  InviteLink,
  InviteLinkChanged,
  InviteLinkMade,
  Issue,
  IssueActivity,
  IssueColumn,
  IssueConversationRef,
  IssueProject,
  IssueProjectRef,
  IssueProjects,
  IssuesView,
  JevCourtesy,
  JevKey,
  JoinApproval,
  JoinClaim,
  JoinRequest,
  LearnedSkill,
  LiveActivityNow,
  LiveActivityStart,
  LiveSession,
  LiveSessionStart,
  LiveSpeakerPick,
  LiveVoice,
  LiveVoiceRoom,
  Machine,
  MachineAccess,
  MachineAccount,
  MachineLink,
  MachineOutages,
  MachinePause,
  MachineTask,
  MailAccount,
  MailFolder,
  MailProviders,
  McpEventSubscription,
  Memory,
  MemoryReviewSettings,
  MessageCard,
  MessagePin,
  Mission,
  MissionBrain,
  MissionCommand,
  MissionCommandRule,
  MissionDecision,
  MissionDelivery,
  MissionEligibleAgent,
  MissionFiles,
  MissionJoinRequest,
  MissionList,
  MissionParticipants,
  MissionPlan,
  MissionReview,
  MissionSettings,
  MissionSummary,
  MoveAgentsResult,
  MySuggestion,
  NewAgentSetup,
  NoticePrefs,
  OpenedBugReport,
  OrgApprovalRuleView,
  Organization,
  OrgOverview,
  OrgPlanUsage,
  OrgRoles,
  OrgSettings,
  PageTarget,
  PauseResult,
  PendingReturn,
  PeopleUsage,
  PersonLimits,
  PersonUsage,
  PhoneDevice,
  PhoneLine,
  PhoneSignIn,
  PlanServes,
  Poll,
  PortalArchivedItem,
  PortalBoard,
  PortalBoardMode,
  PortalCard,
  PortalClientAccount,
  PortalClientsList,
  PortalItem,
  PortalJob,
  PortalLabel,
  PortalList,
  PortalMine,
  PortalNoticeNumber,
  PortalOverview,
  PortalPipeline,
  PortalPlan,
  PortalPostHistory,
  PortalTaskRef,
  Proposal,
  ReactionCount,
  Reminder,
  RemovalPreview,
  ReportPulls,
  RightHandApprovals,
  RoleMailLoss,
  Ronda,
  Routine,
  RoutineBrain,
  RoutineHook,
  RoutineRun,
  RuleInfo,
  Run,
  RunConsultation,
  RunSkillDraft,
  RunStep,
  SandboxSettings,
  ScheduleOrOnceParse,
  ScopeGrant,
  SearchFilterInput,
  SearchHit,
  SecretRequest,
  SectorPill,
  SeparateOperation,
  ServerTelemetry,
  ServerUpdate,
  SidebarItem,
  SidebarItems,
  SidebarSection,
  Skill,
  SkillComputer,
  SkillDetail,
  SkillPick,
  SkillSettings,
  SkillSourceUpdate,
  SkillSuggestionSaveResult,
  SpeechKey,
  StorageConfig,
  StorageMigration,
  StorageTestResult,
  SuggestedAi,
  TaskManagerView,
  TaskOutput,
  TaskSteps,
  Team,
  TeamAgenda,
  TeamProposalCard,
  TeamTemplate,
  ThreadFollow,
  ThreadInfo,
  TrashedArtifact,
  UndoAllResult,
  UnreadFile,
  UnreadTask,
  UsageCapsView,
  UsageModelPrice,
  UsageQueue,
  UsageReport,
  UsageSummary,
  WebhookSetup,
  WifiIphones,
  WifiPairing,
  WikiGraph,
  WikiImportResult,
  WikiPage,
  WikiPageSummary,
  WikiTopRead,
  WikiVersion,
  WorkingRun,
  WorkspaceActionCard,
  WorkspaceActionCardView,
  WorkspaceGuardrailsConfig,
  XcodeFixView,
  XReplies,
} from "./types";

/** Search filters as query parameters (lists comma-separated). */

import type { FeatureApiDeps } from "./http-client";

const filterQuery = (f: SearchFilterInput | undefined) =>
  f
    ? Object.fromEntries(
        Object.entries(f).map(([k, v]) => [k, Array.isArray(v) ? v.join(",") || undefined : v === true ? "true" : v]),
      )
    : {};

const pageBody = (to: PageTarget) => (typeof to === "string" ? { url: to } : to);
const org = (orgId: string) => `/api/app/organizations/${enc(orgId)}`;
const SETUP_AGENTS_PER_CALL = 200;
const othersQuery = (options?: { others?: boolean }) => (options?.others ? "?others=1" : "");
const csv = (list: readonly string[] | undefined) => (list?.length ? list.join(",") : undefined);

const artifactQuery = (f: ArtifactFilters) => ({
  q: f.q,
  kind: f.kind,
  kinds: csv(f.kinds),
  channelId: f.channelId,
  channelIds: csv(f.channelIds),
  authorType: f.author?.type,
  authorId: f.author?.id,
  changed: f.changed && f.author ? "1" : undefined,
  authors: csv(f.authors?.map((a) => `${a.type}:${a.id}`)),
  who: f.who,
  folderId: f.folder === undefined ? undefined : (f.folder.id ?? "root"),
  deep: f.folder?.deep ? "1" : undefined,
  drafts: f.drafts ? "1" : undefined,
  sort: f.sort && f.sort !== "recent" ? f.sort : undefined,
});

/** Lazily loaded non-boot feature namespaces for `createHttpApi` (`http-client.ts`). */
export function createFeatureApis({ request, files, base, nullOn, fetch: fetchImpl }: FeatureApiDeps) {
  const cloud = createRequester({ baseUrl: CLOUD_SERVER, ...(fetchImpl ? { fetch: fetchImpl } : {}) });
  return {
    system: {
      setTelemetry: (enabled) => request<ServerTelemetry>("/api/app/telemetry", { method: "PUT", json: { enabled } }),
      requestServerUpdate: () => request<ServerUpdate>("/api/app/server-update", { method: "POST", json: {} }),
      sendFeedback: (input) => request<void>("/api/app/feedback", { json: input }),
      bugReportDesk: () => nullOn(404, () => request<BugReportDesk>("/api/app/bug-reports")),
      openBugReport: () => request<OpenedBugReport>("/api/app/bug-reports", { json: {} }),
      bugReportPulls: () => request<ReportPulls>("/api/app/bug-reports/pulls"),
      enterBugDesk: () =>
        request<{ outcome: "joined" | "member" }>("/api/app/bug-reports/enter", { method: "POST", json: {} }),
      bugDeskNow: async () => (await request<{ peers: BugDeskPeer[] }>("/api/app/bug-reports/now")).peers,
      claimBugInvite: (token) =>
        request<{ outcome: "joined" | "member" }>("/api/app/bug-reports/invites/claim", { json: { token } }),
      uploadFeedbackFile: (file) => {
        const form = new FormData();
        form.append("file", file, file.name);
        return files.upload<FeedbackFile>("/api/app/feedback/files", form);
      },
      dropFeedbackFile: (id) => request<void>(`/api/app/feedback/files/${enc(id)}`, { method: "DELETE" }),
      decideFeedbackOffer: async (orgId, messageId, decision) =>
        (
          await request<{ offer: FeedbackOffer }>(`/api/app/feedback/offers/${enc(messageId)}`, {
            json: { orgId, decision },
          })
        ).offer,
      jev: () => nullOn(404, () => request<JevKey>("/api/app/jev")),
      saveJev: (input) =>
        request<JevKey>("/api/app/jev", { method: "PUT", json: typeof input === "string" ? { apiKey: input } : input }),
      checkJev: () => request<JevKey>("/api/app/jev/check", { method: "POST" }),
      removeJev: () => request<JevKey>("/api/app/jev", { method: "DELETE" }),
      startJevTrial: (redirect) => request<{ url: string }>("/api/app/jev/trial/start", { json: { redirect } }),
      stopJevTrial: () => request<JevKey>("/api/app/jev/trial", { method: "DELETE" }),
      jevCourtesy: () => nullOn(404, () => request<JevCourtesy>("/api/app/jev-relay/trial")),
      grantJevCourtesy: (input) => request<{ redirect: string }>("/api/app/jev-relay/grant", { json: input }),
      gifKey: () => nullOn(404, () => request<GifKey>("/api/app/gif-key")),
      saveGifKey: (apiKey) => request<GifKey>("/api/app/gif-key", { method: "PUT", json: { apiKey } }),
      removeGifKey: () => request<GifKey>("/api/app/gif-key", { method: "DELETE" }),
      speechKey: () => nullOn(404, () => request<SpeechKey>("/api/app/speech-key")),
      saveSpeechKey: (input) => request<SpeechKey>("/api/app/speech-key", { method: "PUT", json: input }),
      removeSpeechKey: () => request<SpeechKey>("/api/app/speech-key", { method: "DELETE" }),
      companyRequests: (query = {}) => {
        const params = new URLSearchParams();
        for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== "") params.set(k, String(v));
        const qs = params.toString();
        return nullOn(404, () => request<CompanyRequestPage>(`/api/app/companies${qs ? `?${qs}` : ""}`));
      },
      companyRequest: (id) => request<CompanyRequest>(`/api/app/companies/${id}`),
      setCompanyStatus: (id, status) =>
        request<CompanyRequest>(`/api/app/companies/${id}/status`, { method: "PUT", json: { status } }),
      saveCompanyNotes: (id, notes) =>
        request<CompanyRequest>(`/api/app/companies/${id}/notes`, { method: "PUT", json: { notes } }),
      saveCompanyClientCode: (id, clientCode) =>
        request<CompanyRequest>(`/api/app/companies/${id}/client-code`, { method: "PUT", json: { clientCode } }),
      deleteCompanyRequest: (id) => request<void>(`/api/app/companies/${id}`, { method: "DELETE" }),
      inviteCompany: (id) =>
        request<CompanyRequestInvite>(`/api/app/companies/${id}/invite`, { method: "POST", json: {} }),
    } satisfies Partial<HttpApi["system"]>,
    account: {
      phoneSignIn: () => request<PhoneSignIn>("/api/app/phone-sign-in", { json: {} }),
      addPassword: (password) => request<void>("/api/app/me/password", { json: { password } }),
      deletionPlan: () => request<AccountDeletionPlan>("/api/app/account/deletion"),
      deletionCode: () => request<CodeSent>("/api/app/account/deletion/code", { json: {} }),
      delete: (input = {}) => request<void>("/api/app/account", { method: "DELETE", json: input }),
      restore: () => request<void>("/api/app/account/deletion", { method: "DELETE" }),
      changeEmail: (input) => request<EmailChange>("/api/app/account/email", { json: input }),
      undoEmailChange: (token) => request<{ email: string }>("/api/app/email-undo", { json: { token } }),
    } satisfies Partial<HttpApi["account"]>,
    push: {
      liveActivityStart: (orgId, messageId, locale) =>
        request<LiveActivityStart>(`${org(orgId)}/live-activities/start`, { query: { messageId, locale } }),
      liveActivityState: (orgId, since, locale) =>
        request<LiveActivityNow>(`${org(orgId)}/live-activities/state`, { query: { since: String(since), locale } }),
      registerLiveActivity: (orgId, input) =>
        request<void>(`${org(orgId)}/live-activities`, { method: "PUT", json: input }),
      liveActivityPresence: (token, present) =>
        request<void>("/api/app/push/live-activities/presence", { json: { token, present } }),
      endLiveActivity: (token) => request<void>("/api/app/push/live-activities/end", { json: { token } }),
    } satisfies Partial<HttpApi["push"]>,
    orgs: {
      create: (input) =>
        request<{ organization: Organization; generalChannelId: string } & OpenedWorkspace>("/api/app/organizations", {
          json: input,
        }),
      saveOnboarding: (orgId, input) =>
        nullOn(404, () =>
          request<{ step: OnboardingStepId; finished: boolean } & OpenedWorkspace>(`${org(orgId)}/onboarding`, {
            method: "PATCH",
            json: input,
          }),
        ),
      brand: (orgId, locale) =>
        request<{ pending: boolean; brand: BrandView | null; skillId: string | null; tones: BrandToneWord[] }>(
          `${org(orgId)}/brand`,
          { ...(locale ? { query: { locale } } : {}) },
        ),
      saveBrand: (orgId, input: BrandInput) =>
        request<{ skillId: string; brand: BrandView; pending: boolean }>(`${org(orgId)}/brand`, {
          method: "PUT",
          json: input,
        }),
      deletionCode: (orgId) => request<CodeSent>(`${org(orgId)}/deletion/code`, { json: {} }),
      deleteWorkspace: async (orgId, input = {}) =>
        (await request<{ deletion: { dueAt: string } }>(`${org(orgId)}/deletion`, { json: input })).deletion,
      restore: (orgId) => request<void>(`${org(orgId)}/deletion`, { method: "DELETE" }),
      resetCode: (orgId) => request<CodeSent>(`${org(orgId)}/reset/code`, { json: {} }),
      reset: async (orgId, input = {}) =>
        (await request<{ reset: { startedAt: string } }>(`${org(orgId)}/reset`, { json: input })).reset,
      setAvatar: (orgId, input) =>
        request<{ avatarUrl: string }>(`${org(orgId)}/me/avatar`, { method: "PUT", json: input }),
      removeAvatar: (orgId) => request<void>(`${org(orgId)}/me/avatar`, { method: "DELETE" }),
      setLogo: (orgId, input) => request<{ logo: string }>(`${org(orgId)}/logo`, { method: "PUT", json: input }),
      removeLogo: (orgId) => request<void>(`${org(orgId)}/logo`, { method: "DELETE" }),
      sidebarItems: async (orgId) => (await request<{ items: SidebarItems }>(`${org(orgId)}/me/sidebar`)).items,
      setSidebarItem: async (orgId, item, place) =>
        (await request<{ items: SidebarItems }>(`${org(orgId)}/me/sidebar`, { method: "PATCH", json: { item, place } }))
          .items,
      setSidebarItems: async (orgId, items) =>
        (await request<{ items: SidebarItems }>(`${org(orgId)}/me/sidebar`, { method: "PUT", json: { items } })).items,
      sidebarOrder: async (orgId) =>
        (await request<{ order: SidebarSection[] }>(`${org(orgId)}/me/sidebar/order`)).order,
      sidebarOrderState: async (orgId) => {
        const got = await request<{ order: SidebarSection[]; saved?: boolean }>(`${org(orgId)}/me/sidebar/order`);
        return { order: got.order, saved: got.saved ?? null };
      },
      setSidebarOrder: async (orgId, order) =>
        (
          await request<{ order: SidebarSection[] }>(`${org(orgId)}/me/sidebar/order`, {
            method: "PUT",
            json: { order },
          })
        ).order,
      issuesView: async (orgId) => (await request<{ view: IssuesView }>(`${org(orgId)}/me/issues-view`)).view,
      setIssuesView: async (orgId, view) =>
        (await request<{ view: IssuesView }>(`${org(orgId)}/me/issues-view`, { method: "PUT", json: { view } })).view,
      sidebarToolOrder: async (orgId) =>
        (await request<{ order: SidebarItem[] }>(`${org(orgId)}/me/sidebar/tools`)).order,
      setSidebarToolOrder: async (orgId, order) =>
        (await request<{ order: SidebarItem[] }>(`${org(orgId)}/me/sidebar/tools`, { method: "PUT", json: { order } }))
          .order,
      update: (orgId, input) => request<void>(org(orgId), { method: "PATCH", json: input }),
      changeRole: (orgId, userId, role, via) =>
        request<void>(`${org(orgId)}/members/${enc(userId)}`, {
          method: "PATCH",
          json: { role },
          query: via ? { via } : {},
        }),
      removal: (orgId, userId) => request<RemovalPreview>(`${org(orgId)}/members/${enc(userId)}/removal`),
      removeMember: (orgId, userId, via) =>
        request<void>(`${org(orgId)}/members/${enc(userId)}`, { method: "DELETE", query: via ? { via } : {} }),
      passwordLink: (orgId, userId) =>
        request<{ url: string; expiresAt: string }>(`${org(orgId)}/members/${enc(userId)}/password-link`, {
          method: "POST",
          json: {},
        }),
      invitations: async (orgId) =>
        (await request<{ invitations: Invitation[] }>(`${org(orgId)}/invitations`)).invitations,
      invite: (orgId, input) =>
        request<{ invitation: Invitation; url: string }>(`${org(orgId)}/invitations`, { json: input }),
      revokeInvitation: (orgId, id) => request<void>(`${org(orgId)}/invitations/${enc(id)}`, { method: "DELETE" }),
      settings: (orgId) => request<OrgSettings>(`${org(orgId)}/settings`),
      updateSettings: (orgId, input) =>
        request<OrgSettings>(`${org(orgId)}/settings`, { method: "PATCH", json: input }),
      setApprovalsLevel: (orgId, input) =>
        request<{ level: ApprovalsLevel; ownAgents: number }>(`${org(orgId)}/approvals-level`, {
          method: "PUT",
          json: input,
        }),
      setBusyMessageMode: (orgId, input) =>
        request<{ mode: BusyMessageMode }>(`${org(orgId)}/busy-message-mode`, {
          method: "PUT",
          json: input,
        }),
      instinct: (orgId) => request<InstinctMode>(`${org(orgId)}/instinct`),
      setInstinct: (orgId, input) => request<InstinctMode>(`${org(orgId)}/instinct`, { method: "PUT", json: input }),
      xReplies: (orgId) => request<XReplies>(`${org(orgId)}/x-replies`),
      setUpXReplies: (orgId) => request<XReplies>(`${org(orgId)}/x-replies`, { method: "POST" }),
      turnOffXReplies: (orgId) => request<XReplies>(`${org(orgId)}/x-replies`, { method: "DELETE" }),
      commonInstructions: (orgId) => request<CommonInstructions>(`${org(orgId)}/common-instructions`),
      setCommonInstructions: (orgId, instructions) =>
        request<CommonInstructions>(`${org(orgId)}/common-instructions`, { method: "PUT", json: { instructions } }),
      memoryReview: (orgId) => request<MemoryReviewSettings>(`${org(orgId)}/memory-review`),
      setMemoryReview: (orgId, input) =>
        request<MemoryReviewSettings>(`${org(orgId)}/memory-review`, { method: "PUT", json: input }),
      channelLead: (orgId) => request<ChannelLeadSettings>(`${org(orgId)}/channel-lead`),
      setChannelLead: (orgId, mode) =>
        request<ChannelLeadSettings>(`${org(orgId)}/channel-lead`, { method: "PUT", json: { mode } }),
      overview: (orgId) => request<OrgOverview>(`${org(orgId)}/overview`),
      allInvitations: async (orgId) =>
        (await request<{ invitations: InvitationWithStatus[] }>(`${org(orgId)}/invitations/all`)).invitations,
      inviteMany: async (orgId, input) =>
        (await request<{ results: BatchInviteResult[] }>(`${org(orgId)}/invitations/batch`, { json: input })).results,
      resendInvitation: (orgId, id) =>
        request<{ url: string; expiresAt: string }>(`${org(orgId)}/invitations/${enc(id)}/resend`, { json: {} }),
      updateInvitation: (orgId, id, change) =>
        request<{ roleIds: string[]; channelIds: string[]; agentIds: string[] }>(
          `${org(orgId)}/invitations/${enc(id)}`,
          {
            method: "PATCH",
            json: change,
          },
        ),
      usageReport: (orgId, since) => request<UsageReport>(`${org(orgId)}/usage/report`, { query: { since } }),
      planUsage: (orgId) => request<OrgPlanUsage>(`${org(orgId)}/usage/plans`),
      usageCaps: (orgId) => request<UsageCapsView>(`${org(orgId)}/usage/caps`),
      usageConversation: (orgId, channelId, threadId) =>
        request<UsageSummary>(`${org(orgId)}/usage/conversation`, {
          query: { channelId, threadId: threadId || undefined },
        }),
      usageBots: (orgId, channelId) =>
        request<{ from: string; bots: BotUsage[] }>(`${org(orgId)}/usage/bots`, { query: { channelId } }),
      usageModels: (orgId) => request<{ models: UsageModelPrice[] }>(`${org(orgId)}/usage/models`),
      setUsageModelPrice: (
        orgId,
        input: { provider: string; model: string; inputPerMillion: number; outputPerMillion: number },
      ) => request<void>(`${org(orgId)}/usage/models`, { method: "PUT", json: input }),
      deleteUsageModelPrice: (orgId, provider, model) =>
        request<void>(`${org(orgId)}/usage/models`, { method: "DELETE", query: { provider, model } }),
      usageSections: (orgId) =>
        request<{ from: string; sections: { categoryId: string | null; usage: UsageSummary }[] }>(
          `${org(orgId)}/usage/sections`,
        ),
      usageSidebar: (orgId, sections) =>
        request<{ from: string; sections: { key: string; usage: UsageSummary }[] }>(`${org(orgId)}/usage/sidebar`, {
          method: "POST",
          json: { sections },
        }),
      setUsageCaps: (orgId, input) =>
        request<UsageCapsView>(`${org(orgId)}/usage/caps`, { method: "PUT", json: input }),
      peopleUsage: (orgId, period = {}) => request<PeopleUsage>(`${org(orgId)}/usage/people`, { query: period }),
      personUsage: (orgId, userId, period = {}) =>
        request<PersonUsage>(`${org(orgId)}/usage/people/${enc(userId)}`, { query: period }),
      personLimits: (orgId) => request<PersonLimits>(`${org(orgId)}/usage/limits`),
      setPersonLimits: (orgId, limits) =>
        request<PersonLimits>(`${org(orgId)}/usage/limits`, { method: "PUT", json: limits }),
      requestMoreUsage: (orgId) => request<{ requestedAt: string }>(`${org(orgId)}/usage/limits/request`, { json: {} }),
      raisePersonLimit: (orgId, userId, limitUsd) =>
        request<void>(`${org(orgId)}/usage/people/${enc(userId)}/raise`, { json: { limitUsd } }),
      refuseMoreUsage: (orgId, userId) =>
        request<void>(`${org(orgId)}/usage/people/${enc(userId)}/refuse`, { json: {} }),
      teamWeek: (orgId) => request(`${org(orgId)}/team-week`).then(lodiPrefsOf),
      setTeamWeek: (orgId, patch) =>
        request(`${org(orgId)}/team-week`, { method: "PUT", json: patch }).then(lodiPrefsOf),
      actOnTeamWeek: (orgId, messageId, act) =>
        request<void>(`${org(orgId)}/team-week/${enc(messageId)}`, { json: act }),
      audit: (orgId, query = {}) =>
        request<AuditPage>(`${org(orgId)}/audit`, {
          query: {
            actorType: query.actorType,
            actorId: query.actorId,
            via: query.via,
            outcome: query.outcome?.length ? query.outcome.join(",") : undefined,
            waiting: query.waiting ? "true" : undefined,
            kind: query.kind,
            q: query.q?.trim() || undefined,
            from: query.from,
            to: query.to,
            guardrailsOnly: query.guardrailsOnly ? "true" : undefined,
            operation: query.operation,
            before: query.before,
            limit: query.limit,
          },
        }),
      auditIntegrity: (orgId, options) =>
        request<AuditIntegrity>(`${org(orgId)}/audit/integrity`, {
          query: { full: options?.full ? "true" : undefined },
        }),
      auditEvidence: (orgId, locale) => request<AuditEvidence>(`${org(orgId)}/audit/evidence`, { query: { locale } }),
      governance: (orgId) => request<GovernanceOverview>(`${org(orgId)}/governance`),
      updateGuardrailPolicies: (orgId, patch) =>
        request<WorkspaceGuardrailsConfig>(`${org(orgId)}/governance/policies`, { method: "PUT", json: patch }),
      setWorkspacePause: (orgId, input) =>
        request<PauseResult>(`${org(orgId)}/governance/pause`, { method: "PUT", json: input }),
      setAgentPause: (orgId, agentId, input) =>
        request<PauseResult>(`${org(orgId)}/governance/agents/${enc(agentId)}/pause`, { method: "PUT", json: input }),
      orgApprovalRules: (orgId) => request<{ rules: OrgApprovalRuleView[] }>(`${org(orgId)}/governance/approval-rules`),
      removeOrgApprovalRule: (orgId, ruleId) =>
        request<{ agentId: string; ruleId: string }>(`${org(orgId)}/governance/approval-rules/${enc(ruleId)}`, {
          method: "DELETE",
        }),
      testDlp: (orgId, input) => request<DlpTestResult>(`${org(orgId)}/governance/dlp/test`, { json: input }),
      dataFoundation: (orgId) => request<DataFoundationReport>(`${org(orgId)}/governance/data-foundation`),
      dataCatalog: (orgId) => request<{ sources: DataSource[] }>(`${org(orgId)}/governance/data-catalog`),
      setDataCatalogEntry: (orgId, kind, sourceId, patch) =>
        request<DataCatalogEntry>(`${org(orgId)}/governance/data-catalog/${enc(kind)}/${enc(sourceId)}`, {
          method: "PUT",
          json: patch,
        }),
    } satisfies Partial<HttpApi["orgs"]>,
    agents: {
      planUsage: (orgId, agentId) => request<AgentPlanUsage>(`${org(orgId)}/agents/${enc(agentId)}/usage`),
      usageCaps: (orgId, agentId) => request<AgentUsageCapsView>(`${org(orgId)}/agents/${enc(agentId)}/usage/caps`),
      setUsageCaps: (orgId, agentId, limits) =>
        request<AgentUsageCapsView>(`${org(orgId)}/agents/${enc(agentId)}/usage/caps`, {
          method: "PUT",
          json: limits,
        }),
      team: (orgId) => request<Team>(`${org(orgId)}/team`),
      setLines: (orgId, changes) =>
        request<{ previous: AgentLineChange[] }>(`${org(orgId)}/agent-lines`, { method: "PUT", json: { changes } }),
      proposeChannelMove: (orgId, input) => request(`${org(orgId)}/team/channel-move`, { json: input }),
      create: (orgId, input) => request<Agent>(`${org(orgId)}/agents`, { json: input }),
      setAgentPhoto: (orgId, agentId, body) =>
        files.upload<{ photo: string }>(
          `/api/app/organizations/${enc(orgId)}/agents/${enc(agentId)}/photo`,
          body,
          "PUT",
        ),
      removeAgentPhoto: (orgId, agentId) =>
        request<void>(`/api/app/organizations/${enc(orgId)}/agents/${enc(agentId)}/photo`, { method: "DELETE" }),
      proposal: (orgId, messageId) => request<AgentProposal>(`${org(orgId)}/agent-proposals/${enc(messageId)}`),
      denyProposal: (orgId, messageId) =>
        request<AgentProposal>(`${org(orgId)}/agent-proposals/${enc(messageId)}/deny`, { json: {} }),
      createProposed: (orgId, messageId, options) =>
        request<{ agent: Agent; proposal: AgentProposal; ai: SuggestedAi["kind"]; testChannelId?: string | null }>(
          `${org(orgId)}/agent-proposals/${enc(messageId)}/create`,
          { json: { ...(options?.test ? { test: true } : {}), ...(options?.edits ? { edits: options.edits } : {}) } },
        ),
      askProposal: (orgId, messageId) =>
        request<AgentProposal>(`${org(orgId)}/agent-proposals/${enc(messageId)}/ask`, { json: {} }),
      createTeam: (orgId, messageId) =>
        request<{ card: TeamProposalCard; noAi?: string[] }>(`${org(orgId)}/team-proposals/${enc(messageId)}/create`, {
          json: {},
        }),
      denyTeam: (orgId, messageId) =>
        request<{ card: TeamProposalCard }>(`${org(orgId)}/team-proposals/${enc(messageId)}/deny`, { json: {} }),
      undoTeam: (orgId, messageId) =>
        request<{ card: TeamProposalCard }>(`${org(orgId)}/team-proposals/${enc(messageId)}/undo`, { json: {} }),
      adjustTeamAgent: (orgId, messageId, handle, patch) =>
        request<{ card: TeamProposalCard }>(`${org(orgId)}/team-proposals/${enc(messageId)}/agents/${enc(handle)}`, {
          method: "PATCH",
          json: patch,
        }),
      teamTemplates: async (orgId, locale, withDoug) =>
        (
          await request<{ templates: TeamTemplate[]; doug?: DougTeamTemplate }>(`${org(orgId)}/team-templates`, {
            ...(locale || withDoug
              ? { query: { ...(locale ? { locale } : {}), ...(withDoug ? { with: "doug" } : {}) } }
              : {}),
          })
        ).templates,
      dougTemplate: async (orgId, locale) => {
        const { doug, dougUnavailable } = await request<{
          templates: TeamTemplate[];
          doug?: DougTeamTemplate;
          dougUnavailable?: DougTeamUnavailable;
        }>(`${org(orgId)}/team-templates`, { query: { with: "doug", ...(locale ? { locale } : {}) } });
        return { ...(doug ? { doug } : {}), ...(dougUnavailable ? { unavailable: dougUnavailable } : {}) };
      },
      applyTeamTemplate: (orgId, templateId, locale, handles, basic, add) =>
        request<{
          channelId: string;
          messageId: string;
          state: TeamProposalCard["state"];
          error: TeamProposalCard["error"] | null;
          needsComputer?: { agentId: string; handle: string; name: string }[];
          brandPending?: boolean;
        }>(`${org(orgId)}/team-templates/${enc(templateId)}/use`, {
          json: {
            ...(locale ? { locale } : {}),
            ...(handles ? { handles } : {}),
            ...(basic ? { basic } : {}),
            ...(add ? { add } : {}),
          },
        }),
      decideCostly: (orgId, signalId, decision) =>
        request<{ state: CostlyDecision }>(`${org(orgId)}/autonomy-proposals/${enc(signalId)}`, {
          json: { decision },
        }),
      proposalRoutine: (orgId, messageId) =>
        request<AgentProposal>(`${org(orgId)}/agent-proposals/${enc(messageId)}/routine`, { json: {} }),
      update: (orgId, agentId, input) =>
        request<Agent>(`${org(orgId)}/agents/${enc(agentId)}`, { method: "PATCH", json: input }),
      confirmSetup: (orgId, agentId, step) =>
        request<Agent>(`${org(orgId)}/agents/${enc(agentId)}/setup/${enc(step)}`, { json: {} }),
      closeSetup: (orgId, agentId) =>
        request<Agent>(`${org(orgId)}/agents/${enc(agentId)}/setup`, { method: "DELETE" }),
      mailLoss: async (orgId, agentId, audience) =>
        (
          await request<{ mailboxes: ForeignMailbox[] }>(`${org(orgId)}/agents/${enc(agentId)}/audience/mail-loss`, {
            json: { audience },
          })
        ).mailboxes,
      archive: (orgId, agentId) => request<void>(`${org(orgId)}/agents/${enc(agentId)}`, { method: "DELETE" }),
      unarchive: (orgId, agentId) => request<void>(`${org(orgId)}/agents/${enc(agentId)}/unarchive`, { json: {} }),
      purge: (orgId, agentId) =>
        request<void>(`${org(orgId)}/agents/${enc(agentId)}`, { method: "DELETE", query: { purge: "true" } }),
      addCredential: (orgId, input) =>
        request<Credential & { checks?: EndpointCheck[] }>(`${org(orgId)}/credentials`, { json: input }),
      endpointModels: (orgId, input) =>
        request<{ baseURL: string; models: { id: string; label?: string }[]; error?: string }>(
          `${org(orgId)}/credentials/endpoint-models`,
          { json: input },
        ),
      setEndpointModels: (orgId, id, models) =>
        request<{ models: EndpointModel[]; checks: EndpointCheck[] }>(`${org(orgId)}/credentials/${enc(id)}/models`, {
          method: "PUT",
          json: { models },
        }),
      rotateCredential: (orgId, id, input) =>
        request<Credential>(`${org(orgId)}/credentials/${enc(id)}/rotate`, { json: input }),
      removeCredential: (orgId, id, purge, release) =>
        request<void>(`${org(orgId)}/credentials/${enc(id)}`, {
          method: "DELETE",
          query: { purge: purge ? "true" : undefined, release: release ? "true" : undefined },
        }),
      makeDefaultCredential: (orgId, id) =>
        request<Credential>(`${org(orgId)}/credentials/${enc(id)}/make-default`, { json: {} }),
      removeCredentialCopies: (orgId, id) =>
        request<{ removed: number }>(`${org(orgId)}/credentials/${enc(id)}/remove-copies`, { json: {} }),
      checkCredential: (orgId, id) =>
        request<{ check: "ok" | "unchecked" }>(`${org(orgId)}/credentials/${enc(id)}/check`, { json: {} }),
      platformKeyAvailable: async (orgId) =>
        (await request<{ available: boolean }>(`${org(orgId)}/credentials/platform`)).available,
      usageQueue: (orgId, agentId) => request<UsageQueue>(`${org(orgId)}/agents/${enc(agentId)}/usage-queue`),
      cancelUsageQueue: (orgId, agentId) =>
        request<{ canceled: number; skipped: number }>(`${org(orgId)}/agents/${enc(agentId)}/usage-queue/cancel`, {
          method: "POST",
        }),
      ronda: (orgId, agentId) => request<Ronda>(`${org(orgId)}/agents/${enc(agentId)}/ronda`),
      sectorPills: async (orgId, agentId) =>
        (await request<{ pills: SectorPill[] }>(`${org(orgId)}/agents/${enc(agentId)}/sector-pills`)).pills,
      showSectorCard: (orgId, agentId, sector) =>
        request<{ id: string }>(`${org(orgId)}/agents/${enc(agentId)}/sector-cards/${enc(sector)}`, { method: "POST" }),
      setRonda: (orgId, agentId, schedule, timezone, model, options) =>
        request<Ronda>(`${org(orgId)}/agents/${enc(agentId)}/ronda`, {
          method: "PUT",
          json: {
            schedule,
            ...(timezone ? { timezone } : {}),
            ...(model !== undefined ? { model } : {}),
            ...(options?.level !== undefined ? { level: options.level } : {}),
            ...(options?.sources !== undefined ? { sources: options.sources } : {}),
          },
        }),
      importFromGithub: (orgId, url) =>
        request<{ files: { path: string; text: string }[]; skipped?: string[] }>(`${org(orgId)}/agent-imports/github`, {
          json: { url },
        }),
      setChannels: async (orgId, agentId, channels) =>
        (
          await request<{ channels: AgentChannel[] }>(`${org(orgId)}/agents/${enc(agentId)}/channels`, {
            method: "PUT",
            json: { channels },
          })
        ).channels,
      setBrain: (orgId, agentId, input) =>
        request<AgentBrain>(`${org(orgId)}/agents/${enc(agentId)}/brain`, { method: "PUT", json: input }),
      brainMachines: async (orgId) =>
        (await request<{ machines: BrainMachine[] }>(`${org(orgId)}/brain-machines`)).machines,
      applySetup: async (orgId, input) => {
        const results: AgentSetupResult[] = [];
        for (let i = 0; i < input.agentIds.length; i += SETUP_AGENTS_PER_CALL) {
          const agentIds = input.agentIds.slice(i, i + SETUP_AGENTS_PER_CALL);
          const page = await request<{ results: AgentSetupResult[] }>(`${org(orgId)}/agent-setup`, {
            json: { ...input, agentIds },
          });
          results.push(...page.results);
        }
        return results;
      },
      newAgentSetup: async (orgId) =>
        (await request<{ setup: NewAgentSetup | null }>(`${org(orgId)}/agent-setup`)).setup,
      runs: async (orgId, filter = {}) =>
        (await request<{ runs: Run[] }>(`${org(orgId)}/runs`, { query: filter })).runs,
      run: (orgId, runId) => request<{ run: Run; steps: RunStep[] }>(`${org(orgId)}/runs/${enc(runId)}`),
      cancelRun: (orgId, runId, reason, chain) =>
        request<void>(`${org(orgId)}/runs/${enc(runId)}/cancel`, {
          json: { ...(reason ? { reason } : {}), ...(chain ? { chain } : {}) },
        }),
      stopReason: (orgId, runId, reason) =>
        request<void>(`${org(orgId)}/runs/${enc(runId)}/stop-reason`, { json: { reason } }),
      continueRun: (orgId, runId) =>
        request<{ runId: string }>(`${org(orgId)}/runs/${enc(runId)}/continue`, { json: {} }),
      retryRun: (orgId, runId, choice) =>
        request<{ runId: string }>(`${org(orgId)}/runs/${enc(runId)}/retry`, { json: choice ?? {} }),
      consultations: async (orgId, channelId) =>
        (
          (await nullOn(404, () =>
            request<{ consultations: RunConsultation[] }>(`${org(orgId)}/channels/${enc(channelId)}/consultations`),
          )) ?? { consultations: [] }
        ).consultations,
      consultation: (orgId, channelId, consultationId) =>
        nullOn(404, () =>
          request<ConsultationConversation>(
            `${org(orgId)}/channels/${enc(channelId)}/consultations/${enc(consultationId)}`,
          ),
        ),
    } satisfies Partial<HttpApi["agents"]>,
    chat: {
      createChannel: (orgId, input) => request<Channel>(`${org(orgId)}/channels`, { json: input }),
      createCategory: (orgId, input) => request<ChannelCategory>(`${org(orgId)}/channel-categories`, { json: input }),
      renameCategory: (orgId, categoryId, name) =>
        request<ChannelCategory>(`${org(orgId)}/channel-categories/${enc(categoryId)}`, {
          method: "PATCH",
          json: { name },
        }),
      deleteCategory: (orgId, categoryId) =>
        request<void>(`${org(orgId)}/channel-categories/${enc(categoryId)}`, { method: "DELETE" }),
      placeCategory: (orgId, categoryId, beforeCategoryId) =>
        request<void>(`${org(orgId)}/channel-categories/${enc(categoryId)}/place`, {
          method: "PUT",
          json: { beforeCategoryId },
        }),
      place: (orgId, channelId, input) =>
        request<void>(`${org(orgId)}/channels/${enc(channelId)}/place`, { method: "PUT", json: input }),
      join: (orgId, channelId) => request<void>(`${org(orgId)}/channels/${enc(channelId)}/join`, { json: {} }),
      leave: (orgId, channelId) => request<void>(`${org(orgId)}/channels/${enc(channelId)}/leave`, { json: {} }),
      card: (orgId, channelId) => request<ChannelCard>(`${org(orgId)}/channels/${enc(channelId)}/card`),
      messageCard: (orgId, messageId) => request<MessageCard>(`${org(orgId)}/messages/${enc(messageId)}/card`),
      idRef: (orgId, id) => request<IdRef>(`${org(orgId)}/refs/${enc(id)}`),
      update: (orgId, channelId, input) =>
        request<Channel>(`${org(orgId)}/channels/${enc(channelId)}`, { method: "PATCH", json: input }),
      setIcon: (orgId, channelId, input) =>
        request<{ icon: string }>(`${org(orgId)}/channels/${enc(channelId)}/icon`, { method: "PUT", json: input }),
      removeIcon: (orgId, channelId) =>
        request<void>(`${org(orgId)}/channels/${enc(channelId)}/icon`, { method: "DELETE" }),
      reactions: async (orgId, messageId) =>
        (await request<{ reactions: ReactionCount[] }>(`${org(orgId)}/messages/${enc(messageId)}/reactions`)).reactions,
      react: async (orgId, messageId, reaction) =>
        (
          await request<{ reactions: ReactionCount[] }>(`${org(orgId)}/messages/${enc(messageId)}/reactions`, {
            json: { reaction },
          })
        ).reactions,
      unreact: async (orgId, messageId, reaction) =>
        (
          await request<{ reactions: ReactionCount[] }>(`${org(orgId)}/messages/${enc(messageId)}/reactions`, {
            method: "DELETE",
            query: { reaction },
          })
        ).reactions,
      correct: async (orgId, messageId, body) => {
        await request<unknown>(`${org(orgId)}/messages/${enc(messageId)}/correction`, { json: { body } });
      },
      answerNow: (orgId, messageId) =>
        request<{ runs: { agentId: string; runId: string }[] }>(`${org(orgId)}/messages/${enc(messageId)}/answer-now`, {
          json: {},
        }),
      setComment: (orgId, messageId, state) =>
        request<FileComment>(`${org(orgId)}/messages/${enc(messageId)}/comment`, { method: "PUT", json: { state } }),
      followUps: async (orgId, channelId) =>
        (
          (await nullOn(404, () =>
            request<{ followUps: PendingReturn[] }>(`${org(orgId)}/channels/${enc(channelId)}/follow-ups`),
          )) ?? { followUps: [] }
        ).followUps,
      cancelFollowUp: (orgId, messageId) =>
        request<void>(`${org(orgId)}/messages/${enc(messageId)}/cancel-follow-up`, { json: {} }),
      answerGitHub: (orgId, messageId) =>
        request<void>(`${org(orgId)}/messages/${enc(messageId)}/github-answer`, { json: {} }),
      archive: (orgId, channelId) => request<void>(`${org(orgId)}/channels/${enc(channelId)}`, { method: "DELETE" }),
      unarchive: (orgId, channelId) =>
        request<void>(`${org(orgId)}/channels/${enc(channelId)}/unarchive`, { json: {} }),
      archived: async (orgId) =>
        (await request<{ channels: ArchivedChannel[] }>(`${org(orgId)}/archived-channels`)).channels,
      deleteChannel: (orgId, channelId, name) =>
        request<void>(`${org(orgId)}/channels/${enc(channelId)}/delete`, { json: { name } }),
      addMember: (orgId, channelId, member) =>
        request<void>(`${org(orgId)}/channels/${enc(channelId)}/members`, { json: member }),
      removeMember: (orgId, channelId, member) =>
        request<void>(
          "agentId" in member
            ? `${org(orgId)}/channels/${enc(channelId)}/members/agents/${enc(member.agentId)}`
            : `${org(orgId)}/channels/${enc(channelId)}/members/people/${enc(member.userId)}`,
          { method: "DELETE" },
        ),
      setAutoReply: (orgId, channelId, agentId, autoReply) =>
        request<void>(`${org(orgId)}/channels/${enc(channelId)}/members/agents/${enc(agentId)}`, {
          method: "PATCH",
          json: { autoReply },
        }),
      permissions: async (orgId, channelId) =>
        (await request<{ overrides: ChannelOverride[] }>(`${org(orgId)}/channels/${enc(channelId)}/permissions`))
          .overrides,
      setPermission: async (orgId, channelId, override) =>
        (await request<ChannelOverride | undefined>(`${org(orgId)}/channels/${enc(channelId)}/permissions`, {
          method: "PUT",
          json: override,
        })) ?? null,
    } satisfies Partial<HttpApi["chat"]>,
    threads: {
      create: (orgId, input) => request<ThreadInfo>(`${org(orgId)}/threads`, { json: input }),
      update: (orgId, threadId, patch) =>
        request<ThreadInfo>(`${org(orgId)}/threads/${enc(threadId)}`, { method: "PATCH", json: patch }),
      remove: (orgId, threadId) => request<void>(`${org(orgId)}/threads/${enc(threadId)}`, { method: "DELETE" }),
      act: (orgId, threadId, action) =>
        request<ThreadInfo>(`${org(orgId)}/threads/${enc(threadId)}/${action}`, { json: {} }),
    } satisfies Partial<HttpApi["threads"]>,
    notifications: {
      readAll: (orgId, filter) =>
        request<{ ids: string[] }>(`${org(orgId)}/notifications/read-all`, { json: filter ? { filter } : {} }),
      doneAll: (orgId, filter) =>
        request<{ ids: string[] }>(`${org(orgId)}/notifications/done-all`, { json: filter ? { filter } : {} }),
      prefs: (orgId) => request<NoticePrefs>(`${org(orgId)}/notification-prefs`),
      setPref: (orgId, category, on) =>
        request<NoticePrefs>(`${org(orgId)}/notification-prefs`, { method: "PUT", json: { category, on } }),
      askAdmins: (orgId, ask) => request<{ sent: number }>(`${org(orgId)}/admin-asks`, { json: ask }),
    } satisfies Partial<HttpApi["notifications"]>,
    actions: {
      undo: (orgId, actionId) => request<AgentAction>(`${org(orgId)}/actions/${enc(actionId)}/undo`, { json: {} }),
      redo: (orgId, actionId) => request<AgentAction>(`${org(orgId)}/actions/${enc(actionId)}/redo`, { json: {} }),
      undoMessage: (orgId, messageId) =>
        request<UndoAllResult>(`${org(orgId)}/messages/${enc(messageId)}/actions/undo`, { json: {} }),
    },
    actionCards: {
      get: (orgId, messageId) => request<WorkspaceActionCardView>(`${org(orgId)}/action-cards/${enc(messageId)}`),
      decide: (orgId, messageId, decision, knows) =>
        request<{ card: WorkspaceActionCard }>(`${org(orgId)}/action-cards/${enc(messageId)}/${decision}`, {
          json: knows ? { knows } : {},
        }),
    },
    agentForYou: {
      get: (orgId, agentId, limit) =>
        request<AgentForYou>(`${org(orgId)}/agents/${enc(agentId)}/for-you`, { query: { limit } }),
    },
    pins: {
      list: async (orgId, channelId) =>
        (await request<{ pins: MessagePin[] }>(`${org(orgId)}/channels/${enc(channelId)}/pins`)).pins,
      pin: (orgId, channelId, messageId) =>
        request<MessagePin>(`${org(orgId)}/channels/${enc(channelId)}/pins/${enc(messageId)}`, { json: {} }),
      unpin: (orgId, channelId, messageId) =>
        request<void>(`${org(orgId)}/channels/${enc(channelId)}/pins/${enc(messageId)}`, { method: "DELETE" }),
    },
    safety: {
      report: (orgId, { channelId, messageId, reason, note }) =>
        request<{ reported: boolean }>(`${org(orgId)}/channels/${enc(channelId)}/messages/${enc(messageId)}/report`, {
          json: { reason, ...(note ? { note } : {}) },
        }),
      blocks: async (orgId) => (await request<{ blocks: BlockedPerson[] }>(`${org(orgId)}/blocks`)).blocks,
      block: (orgId, userId) => request<void>(`${org(orgId)}/blocks/${enc(userId)}`, { method: "PUT", json: {} }),
      unblock: (orgId, userId) => request<void>(`${org(orgId)}/blocks/${enc(userId)}`, { method: "DELETE" }),
    },
    threadFollows: {
      follow: (orgId, threadId) =>
        request<ThreadFollow>(`${org(orgId)}/threads/${enc(threadId)}/follow`, { method: "PUT", json: {} }),
      unfollow: (orgId, threadId) =>
        request<ThreadFollow>(`${org(orgId)}/threads/${enc(threadId)}/follow`, { method: "DELETE" }),
    },
    reads: {
      mute: (orgId, channelId, muted) =>
        request<void>(
          `${org(orgId)}/channels/${enc(channelId)}/mute`,
          muted ? { method: "PUT", json: {} } : { method: "DELETE" },
        ),
      markThreadRead: (orgId, threadId) => request<void>(`${org(orgId)}/threads/${enc(threadId)}/read`, { json: {} }),
      unreadThreads: async (orgId) => unreadThreadsOf(await request<UnreadThreads>(`${org(orgId)}/unread-threads`)),
      unreadTasks: async (orgId) => (await request<{ tasks: UnreadTask[] }>(`${org(orgId)}/unread-tasks`)).tasks,
      unreadFiles: async (orgId) => (await request<{ files: UnreadFile[] }>(`${org(orgId)}/unread-files`)).files,
    },
    working: {
      list: async (orgId) => (await request<{ runs: WorkingRun[] }>(`${org(orgId)}/active-runs`)).runs,
      taskManager: (orgId, since, doneToday) =>
        request<TaskManagerView>(`${org(orgId)}/task-manager`, {
          query: { since: since || undefined, doneToday: doneToday ? "true" : undefined },
        }),
      taskSteps: (orgId, runId) => request<TaskSteps>(`${org(orgId)}/task-manager/${enc(runId)}/steps`),
      continueTasks: (orgId, runIds) =>
        request<{ continued: number }>(`${org(orgId)}/task-manager/continue`, { json: { runIds } }),
    },
    mail: {
      providers: (orgId) => request<MailProviders>(`${org(orgId)}/mail/providers`),
      accounts: async (orgId, options) =>
        (await request<{ accounts: MailAccount[] }>(`${org(orgId)}/mail/accounts${othersQuery(options)}`)).accounts,
      connectImap: async (orgId, input) =>
        (await request<{ account: MailAccount }>(`${org(orgId)}/mail/accounts/imap`, { json: input })).account,
      connectComposio: (orgId, input) =>
        request<{ accountId: string; redirectUrl: string }>(`${org(orgId)}/mail/accounts/composio`, { json: input }),
      startGoogle: (orgId, input = {}) =>
        request<{ authorizeUrl: string }>(`${org(orgId)}/mail/accounts/google`, { json: input }),
      migrateGoogle: async (orgId, accountId, connectionId) =>
        (
          await request<{ account: MailAccount }>(`${org(orgId)}/mail/accounts/${enc(accountId)}/migrate-google`, {
            json: { connectionId },
          })
        ).account,
      update: async (orgId, accountId, input) =>
        (
          await request<{ account: MailAccount }>(`${org(orgId)}/mail/accounts/${enc(accountId)}`, {
            method: "PATCH",
            json: input,
          })
        ).account,
      disconnect: (orgId, accountId) =>
        request<void>(`${org(orgId)}/mail/accounts/${enc(accountId)}`, { method: "DELETE" }),
      suggestedAddresses: async (orgId, accountId) =>
        (await request<{ addresses: string[] }>(`${org(orgId)}/mail/accounts/${enc(accountId)}/suggested-addresses`))
          .addresses,
      folders: async (orgId, accountId) =>
        (await request<{ folders: MailFolder[] }>(`${org(orgId)}/mail/accounts/${enc(accountId)}/folders`)).folders,
      agent: async (orgId, agentId) =>
        (await request<{ mailboxes: AgentMailbox[] }>(`${org(orgId)}/agents/${enc(agentId)}/mail`)).mailboxes,
      setAgent: (orgId, agentId, accountId, input) =>
        request<AgentMailbox>(`${org(orgId)}/agents/${enc(agentId)}/mail/${enc(accountId)}`, {
          method: "PUT",
          json: input,
        }),
      inbox: (orgId, agentId) => request<AgentInbox>(`${org(orgId)}/agents/${enc(agentId)}/mailbox`),
      createInbox: (orgId, agentId, input) =>
        request<AgentInbox>(`${org(orgId)}/agents/${enc(agentId)}/mailbox`, { method: "POST", json: input }),
      restoreInboxRoutine: (orgId, agentId, routine) =>
        request<AgentInbox>(`${org(orgId)}/agents/${enc(agentId)}/mailbox/routine`, {
          method: "POST",
          json: routine ? { routine } : {},
        }),
      removeInbox: (orgId, agentId) =>
        request<void>(`${org(orgId)}/agents/${enc(agentId)}/mailbox`, { method: "DELETE" }),
      inboxMessages: async (orgId, agentId, query) => {
        const params = new URLSearchParams();
        if (query?.folder) params.set("folder", query.folder);
        if (query?.q) params.set("q", query.q);
        const qs = params.size ? `?${params.toString()}` : "";
        return (
          await request<{ messages: AgentInboxItem[] }>(`${org(orgId)}/agents/${enc(agentId)}/mailbox/messages${qs}`)
        ).messages;
      },
      inboxMessage: (orgId, agentId, messageId) =>
        request<AgentInboxMessage>(`${org(orgId)}/agents/${enc(agentId)}/mailbox/messages/${enc(messageId)}`),
      inboxAttachmentUrl: (orgId, agentId, messageId, index) =>
        `${base}${org(orgId)}/agents/${enc(agentId)}/mailbox/messages/${enc(messageId)}/attachments/${index}`,
    },
    databases: {
      list: async (orgId) =>
        (await request<{ connections: DatabaseConnection[] }>(`${org(orgId)}/databases`)).connections,
      connect: async (orgId, input) =>
        (await request<{ connection: DatabaseConnection }>(`${org(orgId)}/databases`, { json: input })).connection,
      update: async (orgId, connectionId, input) =>
        (
          await request<{ connection: DatabaseConnection }>(`${org(orgId)}/databases/${enc(connectionId)}`, {
            method: "PATCH",
            json: input,
          })
        ).connection,
      disconnect: (orgId, connectionId) =>
        request<void>(`${org(orgId)}/databases/${enc(connectionId)}`, { method: "DELETE" }),
      tables: async (orgId, connectionId, database) =>
        (
          await request<{ tables: DatabaseTable[] }>(
            `${org(orgId)}/databases/${enc(connectionId)}/tables${database ? `?database=${enc(database)}` : ""}`,
          )
        ).tables,
      serverDatabases: async (orgId, connectionId, refresh) =>
        (
          await request<{ databases: string[] }>(
            `${org(orgId)}/databases/${enc(connectionId)}/databases${refresh ? "?refresh=1" : ""}`,
          )
        ).databases,
      agent: async (orgId, agentId) =>
        (await request<{ databases: AgentDatabase[] }>(`${org(orgId)}/agents/${enc(agentId)}/databases`)).databases,
      setAgent: (orgId, agentId, connectionId, input) =>
        request<AgentDatabase>(`${org(orgId)}/agents/${enc(agentId)}/databases/${enc(connectionId)}`, {
          method: "PUT",
          json: input,
        }),
    },
    browser: {
      settings: (orgId, agentId) => request<AgentBrowserSettings>(`${org(orgId)}/agents/${enc(agentId)}/browser`),
      setDomains: (orgId, agentId, allowedDomains) =>
        request<AgentBrowserSettings>(`${org(orgId)}/agents/${enc(agentId)}/browser`, {
          method: "PUT",
          json: { allowedDomains },
        }),
      agentHandoff: async (orgId, agentId, screen = "browser", seat) =>
        (
          await request<{ handoff: BrowserHandoff | null }>(`${org(orgId)}/agents/${enc(agentId)}/${screen}/handoff`, {
            query: seat ? { seat } : {},
          })
        ).handoff,
      agentControl: async (orgId, agentId, screen = "browser", seat) =>
        (
          await request<{ canControl: boolean }>(`${org(orgId)}/agents/${enc(agentId)}/${screen}/control`, {
            query: seat ? { seat } : {},
          })
        ).canControl,
      handoff: (orgId, handoffId) => request<BrowserHandoff>(`${org(orgId)}/browser/handoffs/${enc(handoffId)}`),
      takeControl: (orgId, handoffId) =>
        request<BrowserHandoff>(`${org(orgId)}/browser/handoffs/${enc(handoffId)}/control`, { json: {} }),
      done: (orgId, handoffId, note) =>
        request<BrowserHandoff>(`${org(orgId)}/browser/handoffs/${enc(handoffId)}/done`, {
          json: note ? { note } : {},
        }),
      failed: (orgId, handoffId, note) =>
        request<BrowserHandoff>(`${org(orgId)}/browser/handoffs/${enc(handoffId)}/failed`, {
          json: note ? { note } : {},
        }),
      cancel: (orgId, handoffId) =>
        request<BrowserHandoff>(`${org(orgId)}/browser/handoffs/${enc(handoffId)}/cancel`, { json: {} }),
      takeover: (orgId, agentId, runId, screen = "browser", seat) =>
        request<BrowserHandoff>(`${org(orgId)}/agents/${enc(agentId)}/${screen}/takeover`, {
          json: { ...(runId ? { runId } : {}), ...(seat ? { seat } : {}) },
        }),
      open: (orgId, agentId, to) =>
        request<void>(`${org(orgId)}/agents/${enc(agentId)}/browser/open`, { json: pageBody(to) }),
      stop: (orgId, agentId, seat) =>
        request<void>(`${org(orgId)}/agents/${enc(agentId)}/browser/stop`, { json: {}, query: seat ? { seat } : {} }),
      restart: (orgId, agentId) => request<void>(`${org(orgId)}/agents/${enc(agentId)}/browser/restart`, { json: {} }),
      inspect: (orgId, agentId, point, seat) =>
        request(`${org(orgId)}/agents/${enc(agentId)}/browser/inspect`, {
          json: point,
          query: seat ? { seat } : {},
        }),
    },
    browserProfiles: {
      list: async (orgId, machineId) =>
        (
          await request<{ profiles: BrowserProfile[] }>(`${org(orgId)}/browser-profiles`, {
            query: machineId ? { machineId } : {},
          })
        ).profiles,
      create: (orgId, input) => request<BrowserProfile>(`${org(orgId)}/browser-profiles`, { json: input }),
      update: (orgId, profileId, input) =>
        request<BrowserProfile>(`${org(orgId)}/browser-profiles/${enc(profileId)}`, { method: "PATCH", json: input }),
      remove: (orgId, profileId) =>
        request<void>(`${org(orgId)}/browser-profiles/${enc(profileId)}`, { method: "DELETE" }),
      takeover: (orgId, profileId) =>
        request<BrowserProfile>(`${org(orgId)}/browser-profiles/${enc(profileId)}/takeover`, { json: {} }),
      handback: (orgId, profileId) =>
        request<BrowserProfile>(`${org(orgId)}/browser-profiles/${enc(profileId)}/handback`, { json: {} }),
      open: (orgId, profileId, to) =>
        request<void>(`${org(orgId)}/browser-profiles/${enc(profileId)}/open`, { json: pageBody(to) }),
      setDefault: (orgId, agentId, profileId) =>
        request<void>(`${org(orgId)}/agents/${enc(agentId)}/browser-profile`, { method: "PUT", json: { profileId } }),
      request: (orgId, agentId) =>
        request<void>(`${org(orgId)}/agents/${enc(agentId)}/browser-profile/request`, { json: {} }),
    },
    desktop: {
      status: (orgId, agentId, seat) =>
        request<DesktopStatus>(`${org(orgId)}/agents/${enc(agentId)}/desktop`, { query: seat ? { seat } : {} }),
      picture: (orgId, agentId, seat) =>
        request<DesktopPictureView>(`${org(orgId)}/agents/${enc(agentId)}/desktop/picture`, {
          query: seat ? { seat } : {},
        }),
      holds: (orgId, agentId) => request<AgentHolds>(`${org(orgId)}/agents/${enc(agentId)}/holds`),
      stopHold: (orgId, agentId, holdId) =>
        request<void>(`${org(orgId)}/agents/${enc(agentId)}/holds/${enc(holdId)}`, { method: "DELETE" }),
    },
    vault: {
      overview: (orgId) => request<VaultOverview>(`${org(orgId)}/vault`),
      item: (orgId, itemId) => request<VaultItemDetail>(`${org(orgId)}/vault/items/${enc(itemId)}`),
      create: (orgId, input) => request<VaultItem>(`${org(orgId)}/vault/items`, { json: input }),
      update: (orgId, itemId, patch) =>
        request<VaultItem>(`${org(orgId)}/vault/items/${enc(itemId)}`, { method: "PATCH", json: patch }),
      remove: (orgId, itemId) => request<void>(`${org(orgId)}/vault/items/${enc(itemId)}`, { method: "DELETE" }),
      importCsv: (orgId, input) => request<VaultImportResult>(`${org(orgId)}/vault/import`, { json: input }),
      importKeys: (orgId, input) => request<VaultKeysImportResult>(`${org(orgId)}/vault/keys`, { json: input }),
      move: (orgId, itemId, scope) =>
        request<VaultItem>(`${org(orgId)}/vault/items/${enc(itemId)}/move`, { json: { scope } }),
      connect: (orgId, input) => request<VaultConnection>(`${org(orgId)}/vault/connections`, { json: input }),
      updateConnection: (orgId, connectionId, patch) =>
        request<VaultConnection>(`${org(orgId)}/vault/connections/${enc(connectionId)}`, {
          method: "PATCH",
          json: patch,
        }),
      syncConnection: (orgId, connectionId) =>
        request<VaultConnection>(`${org(orgId)}/vault/connections/${enc(connectionId)}/sync`, { json: {} }),
      removeConnection: (orgId, connectionId) =>
        request<void>(`${org(orgId)}/vault/connections/${enc(connectionId)}`, { method: "DELETE" }),
    },
    sessions: {
      list: (orgId, channelId) =>
        request<{ sessions: ConversationSession[] }>(`${org(orgId)}/channels/${enc(channelId)}/sessions`),
      start: (orgId, channelId) =>
        request<{ session: ConversationSession | null }>(`${org(orgId)}/channels/${enc(channelId)}/sessions`, {
          json: {},
        }),
      messages: (orgId, channelId, sessionId) =>
        request<SessionMessages>(`${org(orgId)}/channels/${enc(channelId)}/sessions/${enc(sessionId)}/messages`),
      reopen: (orgId, channelId, sessionId) =>
        request<{ session: ConversationSession | null }>(
          `${org(orgId)}/channels/${enc(channelId)}/sessions/${enc(sessionId)}/reopen`,
          { json: {} },
        ),
    },
    phoneCalls: {
      ready: (orgId) => request<PhoneCallReadiness>(`${org(orgId)}/phone-calls/ready`),
      request: (orgId, input) =>
        request<{ call: PhoneCall; channelId: string; messageId: string }>(`${org(orgId)}/phone-calls`, {
          json: input,
        }),
      get: (orgId, callId) => request<PhoneCall>(`${org(orgId)}/phone-calls/${enc(callId)}`),
      end: (orgId, callId) => request<PhoneCall>(`${org(orgId)}/phone-calls/${enc(callId)}/end`, { json: {} }),
      takeOver: (orgId, callId, input) =>
        request<PhoneTakeOverResult>(`${org(orgId)}/phone-calls/${enc(callId)}/takeover`, {
          json: input ?? {},
        }),
      recordingUrl: (orgId, callId) => `${base}${org(orgId)}/phone-calls/${enc(callId)}/recording`,
      callerId: (orgId) => request<PhoneCallerIdProfile>(`${org(orgId)}/phone-caller-id`),
      verifyCallerId: (orgId, number) =>
        request<PhoneVerifyStart>(`${org(orgId)}/phone-caller-id/verify`, { json: { number } }),
      setUseCallerId: (enabled) =>
        request<{ useAsCallerId: boolean }>("/api/app/account/phone/caller-id", { method: "PUT", json: { enabled } }),
      myNumber: () => request<{ number: string | null }>("/api/app/account/phone"),
      saveMyNumber: (number) =>
        request<{ number: string | null }>("/api/app/account/phone", { method: "PUT", json: { number } }),
    },
    meetings: {
      status: (orgId) => request(`${org(orgId)}/meetings/status`),
      updateSettings: (orgId, patch) => request(`${org(orgId)}/meetings/settings`, { method: "PUT", json: patch }),
      list: (orgId, options) => {
        const qs = new URLSearchParams();
        if (options?.channelId) qs.set("channelId", options.channelId);
        if (options?.limit) qs.set("limit", String(options.limit));
        const suffix = qs.toString() ? `?${qs}` : "";
        return request(`${org(orgId)}/meetings${suffix}`);
      },
      join: (orgId, input) => request(`${org(orgId)}/meetings/join`, { json: input }),
      get: (orgId, sessionId, limit) =>
        request(`${org(orgId)}/meetings/${enc(sessionId)}${limit ? `?limit=${limit}` : ""}`),
      leave: (orgId, sessionId) => request(`${org(orgId)}/meetings/${enc(sessionId)}/leave`, { json: {} }),
      upcoming: (orgId, options) =>
        request(`${org(orgId)}/meetings/upcoming${options?.days ? `?days=${options.days}` : ""}`),
      syncUpcoming: (orgId, options) =>
        request(`${org(orgId)}/meetings/upcoming/sync`, { json: options?.days ? { days: options.days } : {} }),
      schedule: (orgId, input) => request(`${org(orgId)}/meetings/schedule`, { json: input }),
      updateUpcoming: (orgId, eventId, patch) =>
        request(`${org(orgId)}/meetings/upcoming/${enc(eventId)}`, { method: "PATCH", json: patch }),
      cancelUpcoming: (orgId, eventId) =>
        request(`${org(orgId)}/meetings/upcoming/${enc(eventId)}`, { method: "DELETE" }),
      setAutoJoin: (orgId, eventId, override) =>
        request(`${org(orgId)}/meetings/upcoming/${enc(eventId)}/auto-join`, { method: "PUT", json: { override } }),
      joinUpcoming: (orgId, eventId) => request(`${org(orgId)}/meetings/upcoming/${enc(eventId)}/join`, { json: {} }),
      hubRules: (orgId) => request(`${org(orgId)}/meetings/hub-rules`),
      updateHubRules: (orgId, patch) => request(`${org(orgId)}/meetings/hub-rules`, { method: "PUT", json: patch }),
      library: (orgId, options) => {
        const qs = new URLSearchParams();
        if (options?.q) qs.set("q", options.q);
        if (options?.platform) qs.set("platform", options.platform);
        if (options?.limit) qs.set("limit", String(options.limit));
        const suffix = qs.toString() ? `?${qs}` : "";
        return request(`${org(orgId)}/meetings/library${suffix}`);
      },
      summarize: (orgId, sessionId, templateId) =>
        request(`${org(orgId)}/meetings/${enc(sessionId)}/summary`, { json: templateId ? { templateId } : {} }),
      sendToProject: (orgId, sessionId, itemId, options) =>
        request(`${org(orgId)}/meetings/${enc(sessionId)}/action-items/${enc(itemId)}/send-to-project`, {
          json: options?.projectId !== undefined ? { projectId: options.projectId } : {},
        }),
      followUp: (orgId, sessionId, input) =>
        request(`${org(orgId)}/meetings/${enc(sessionId)}/follow-up`, { json: input }),
      briefing: (orgId, eventId, options) =>
        request(`${org(orgId)}/meetings/upcoming/${enc(eventId)}/briefing${options?.refresh ? "?refresh=true" : ""}`),
      search: (orgId, options) => {
        const qs = new URLSearchParams({ q: options.q });
        if (options.platform) qs.set("platform", options.platform);
        if (options.speaker) qs.set("speaker", options.speaker);
        if (options.days) qs.set("days", String(options.days));
        if (options.limit) qs.set("limit", String(options.limit));
        return request(`${org(orgId)}/meetings/search?${qs}`);
      },
      ask: (orgId, input) => request(`${org(orgId)}/meetings/ask`, { json: input }),
      insights: (orgId, options) =>
        request(`${org(orgId)}/meetings/insights${options?.range ? `?range=${options.range}` : ""}`),
    },
    videoReviews: {
      list: (orgId) => request<{ reviews: VideoReviewSummary[] }>(`${org(orgId)}/video-reviews`),
      get: (orgId, reviewId) => request<VideoReview>(`${org(orgId)}/video-reviews/${enc(reviewId)}`),
      videoUrl: (orgId, reviewId, version, options = {}) =>
        `${base}${org(orgId)}/video-reviews/${enc(reviewId)}/versions/${version}/video${options.original ? "?quality=original" : ""}`,
      addNote: (orgId, reviewId, input) =>
        request<VideoReviewNote>(`${org(orgId)}/video-reviews/${enc(reviewId)}/notes`, { json: input }),
      addVoiceNote: (orgId, reviewId, input) => {
        // `append`, never `set`: React Native's FormData has only `append`, and the phone records notes too.
        const form = new FormData();
        form.append("file", input.file, input.fileName);
        form.append("version", String(input.version));
        form.append("atMs", input.atMs === null ? "" : String(Math.round(input.atMs)));
        if (input.endMs != null) form.append("endMs", String(Math.round(input.endMs)));
        if (input.page != null) form.append("page", String(input.page));
        if (input.kind) form.append("kind", input.kind);
        if (input.x != null && input.y != null) {
          form.append("x", String(input.x));
          form.append("y", String(input.y));
        }
        if (input.attachments?.length) form.append("attachments", JSON.stringify(input.attachments));
        if (input.language) form.append("language", input.language);
        return files.upload<VideoReviewNote>(`${org(orgId)}/video-reviews/${enc(reviewId)}/notes/voice`, form);
      },
      deleteNote: (orgId, reviewId, noteId) =>
        request<void>(`${org(orgId)}/video-reviews/${enc(reviewId)}/notes/${enc(noteId)}`, { method: "DELETE" }),
      decide: (orgId, reviewId, input) =>
        request<VideoReviewSummary>(`${org(orgId)}/video-reviews/${enc(reviewId)}/decision`, { json: input }),
      pageUrl: (orgId, reviewId, version, page, options) => {
        const w = options?.w && options.w > 0 ? `?w=${Math.round(options.w)}` : "";
        return `${base}${org(orgId)}/video-reviews/${enc(reviewId)}/versions/${version}/pages/${page}${w}`;
      },
      pagesZipUrl: (orgId, reviewId, version, options) => {
        const name = options?.name ? `?name=${encodeURIComponent(options.name)}` : "";
        return `${base}${org(orgId)}/video-reviews/${enc(reviewId)}/versions/${version}/pages.zip${name}`;
      },
      source: async (orgId, reviewId, version) =>
        (await files.blob(`${org(orgId)}/video-reviews/${enc(reviewId)}/versions/${version}/source`)).text(),
      saveDesign: (orgId, reviewId, input) =>
        request<VideoReviewSummary>(`${org(orgId)}/video-reviews/${enc(reviewId)}/design`, { json: input }),
      taskVideo: (orgId, issueId) =>
        request<{ reviewId: string | null; reviewIds?: string[] }>(
          `${org(orgId)}/issues/${enc(issueId)}/video-delivery`,
        ),
      sendTaskVideo: (orgId, issueId, input) =>
        request<{ review: VideoReviewSummary; toClient: boolean }>(
          `${org(orgId)}/issues/${enc(issueId)}/video-delivery`,
          { json: input },
        ),
      sendWork: (orgId, input) =>
        request<{ review: VideoReviewSummary; toClient: boolean }>(`${org(orgId)}/video-reviews`, { json: input }),
      setPost: (orgId, reviewId, patch) =>
        request<ReviewPost>(`${org(orgId)}/video-reviews/${enc(reviewId)}/post`, { method: "PATCH", json: patch }),
      sendToClient: (orgId, reviewId) =>
        request<{ delivery: Record<string, unknown>; afterApprove: "portal" | "direct" }>(
          `${org(orgId)}/video-reviews/${enc(reviewId)}/send`,
          { json: {} },
        ),
      whatsappTargets: (orgId) => request<{ targets: ReviewWhatsAppTarget[] }>(`${org(orgId)}/review-whatsapp`),
      setWhatsappTarget: (orgId, userId, target) =>
        request<{ target: ReviewWhatsAppTarget | null }>(`${org(orgId)}/review-whatsapp/${enc(userId)}`, {
          method: "PUT",
          json: target,
        }),
      retryFinal: (orgId, reviewId) =>
        request<void>(`${org(orgId)}/video-reviews/${enc(reviewId)}/final/retry`, { json: {} }),
      timeline: (orgId, reviewId, version) =>
        request<{ timeline: VideoTimelineProject | null }>(
          `${org(orgId)}/video-reviews/${enc(reviewId)}/versions/${version}/timeline`,
        ),
      updateTimeline: (orgId, reviewId, version, timeline) =>
        request<{ timeline: VideoTimelineProject }>(
          `${org(orgId)}/video-reviews/${enc(reviewId)}/versions/${version}/timeline`,
          { method: "PUT", json: { timeline } },
        ),
      templates: (orgId) => request<{ templates: VideoTemplateView[] }>(`${org(orgId)}/video-templates`),
    },
    whatsapp: {
      overview: (orgId) => request<WhatsAppOverview>(`${org(orgId)}/whatsapp`),
      connect: (orgId, label) => request<WhatsAppAccount>(`${org(orgId)}/whatsapp/accounts`, { json: { label } }),
      reconnect: (orgId, accountId) =>
        request<WhatsAppAccount>(`${org(orgId)}/whatsapp/accounts/${enc(accountId)}/reconnect`, { json: {} }),
      update: (orgId, accountId, patch) =>
        request<WhatsAppAccount>(`${org(orgId)}/whatsapp/accounts/${enc(accountId)}`, { method: "PATCH", json: patch }),
      remove: (orgId, accountId) =>
        request<{ removed: boolean; leftover: string | null }>(`${org(orgId)}/whatsapp/accounts/${enc(accountId)}`, {
          method: "DELETE",
        }),
      chats: (orgId, accountId, before, options) =>
        request<WhatsAppChatPage>(`${org(orgId)}/whatsapp/accounts/${enc(accountId)}/chats`, {
          query: {
            before: before || undefined,
            q: options?.q?.trim() || undefined,
            filter: options?.filter && options.filter !== "all" ? options.filter : undefined,
          },
        }),
      messages: (orgId, accountId, chatId, before) =>
        request<WhatsAppMessagePage>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/chats/${enc(chatId)}/messages${before ? `?before=${enc(before)}` : ""}`,
        ),
      send: (orgId, accountId, input) =>
        request<{ chatId: string; failed?: boolean; messageId?: string; error?: string }>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/messages`,
          { json: input },
        ),
      read: (orgId, accountId, chatId) =>
        request<{ read: number }>(`${org(orgId)}/whatsapp/accounts/${enc(accountId)}/chats/${enc(chatId)}/read`, {
          json: {},
        }),
      typing: (orgId, accountId, chatId, typing, recording) =>
        request<{ told: boolean }>(`${org(orgId)}/whatsapp/accounts/${enc(accountId)}/chats/${enc(chatId)}/typing`, {
          json: recording ? { typing, recording } : { typing },
        }),
      sendFile: (orgId, accountId, input, upload) => {
        // The fields first: the server reads them before the file, which goes to its disk as it arrives.
        const form = new FormData();
        form.append("chatId", input.chatId);
        if (input.caption) form.append("caption", input.caption);
        if (input.voice) form.append("voice", "true");
        if (input.asDocument) form.append("as", "document");
        if (input.replyToId) form.append("replyToId", input.replyToId);
        form.append("file", input.file, input.fileName);
        return files.upload<WhatsAppFileSent>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/files`,
          form,
          "POST",
          upload ?? {},
        );
      },
      react: (orgId, accountId, messageId, emoji) =>
        request<{ emoji: string }>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/messages/${enc(messageId)}/reaction`,
          { json: { emoji } },
        ),
      deleteMessage: (orgId, accountId, messageId) =>
        request<{ deleted: boolean }>(`${org(orgId)}/whatsapp/accounts/${enc(accountId)}/messages/${enc(messageId)}`, {
          method: "DELETE",
        }),
      forward: (orgId, accountId, messageId, chatIds) =>
        request<{ chatIds: string[] }>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/messages/${enc(messageId)}/forward`,
          { json: { chatIds } },
        ),
      stickers: (orgId, accountId) =>
        request<{ stickers: { messageId: string; at: string }[] }>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/stickers`,
        ),
      sendSticker: (orgId, accountId, input) =>
        request<{ chatId: string }>(`${org(orgId)}/whatsapp/accounts/${enc(accountId)}/stickers`, { json: input }),
      olderHistory: (orgId, accountId, chatId) =>
        request<{ asked: number }>(`${org(orgId)}/whatsapp/accounts/${enc(accountId)}/chats/${enc(chatId)}/history`, {
          json: {},
        }),
      chatAgent: (orgId, accountId, chatId, on, pauseMinutes) =>
        request<{ on: boolean; pausedUntil?: string | null }>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/chats/${enc(chatId)}/agent`,
          { json: pauseMinutes === undefined ? { on } : { on, pauseMinutes } },
        ),
      chatContact: (orgId, accountId, chatId, input) =>
        request<{ member: string | null; client: string | null }>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/chats/${enc(chatId)}/contact`,
          { method: "PUT", json: input },
        ),
      groupConfig: (orgId, chatId) =>
        request<WhatsAppGroupConfig>(`${org(orgId)}/whatsapp/chats/${enc(chatId)}/group-config`),
      setGroupConfig: (orgId, chatId, input) =>
        request<WhatsAppGroupConfig>(`${org(orgId)}/whatsapp/chats/${enc(chatId)}/group-config`, {
          method: "PUT",
          json: input,
        }),
      groupInfo: (orgId, chatId) =>
        request<WhatsAppGroupInfo>(`${org(orgId)}/whatsapp/chats/${enc(chatId)}/group-info`),
      clients: (orgId) => request<{ clients: string[] }>(`${org(orgId)}/whatsapp/clients`),
      voices: (orgId) => request<WhatsAppVoices>(`${org(orgId)}/whatsapp/voices`),
      brain: (orgId, accountId) => request<WhatsAppBrain>(`${org(orgId)}/whatsapp/accounts/${enc(accountId)}/brain`),
      setBrain: (orgId, accountId, input) =>
        request<WhatsAppBrain>(`${org(orgId)}/whatsapp/accounts/${enc(accountId)}/brain`, {
          method: "PUT",
          json: input,
        }),
      clearBrain: (orgId, accountId) =>
        request<WhatsAppBrain>(`${org(orgId)}/whatsapp/accounts/${enc(accountId)}/brain`, { method: "DELETE" }),
      draftInstructions: (orgId, accountId, input) => {
        const form = new FormData();
        if (input.text) form.set("text", input.text);
        if (input.current !== undefined) form.set("current", input.current);
        if (input.audio) {
          form.set("audio", input.audio.file, input.audio.fileName);
          if (input.audio.seconds) form.set("seconds", String(input.audio.seconds));
        }
        return files.upload<WhatsAppInstructionsDraft>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/instructions/draft`,
          form,
        );
      },
      connectMeta: (orgId, input) =>
        request<{ account: WhatsAppAccount; webhookPath: string; verifyToken: string }>(
          `${org(orgId)}/whatsapp/accounts/meta`,
          { json: input },
        ),
      chatDetails: (orgId, accountId, chatId) =>
        request<WhatsAppChatDetails>(`${org(orgId)}/whatsapp/accounts/${enc(accountId)}/chats/${enc(chatId)}/details`),
      updateChatMeta: (orgId, accountId, chatId, patch) =>
        request<WhatsAppChat>(`${org(orgId)}/whatsapp/accounts/${enc(accountId)}/chats/${enc(chatId)}/meta`, {
          method: "PATCH",
          json: patch,
        }),
      chatMedia: (orgId, accountId, chatId, tab) =>
        request<{ items: WhatsAppMessage[] }>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/chats/${enc(chatId)}/media`,
          { query: { tab } },
        ),
      createKanbanCard: (orgId, accountId, chatId, input) =>
        request<{
          id: string;
          boardId: string;
          listId: string;
          title: string;
          due: string | null;
          done: boolean;
        }>(`${org(orgId)}/whatsapp/accounts/${enc(accountId)}/chats/${enc(chatId)}/kanban-card`, { json: input }),
      suggestReply: (orgId, accountId, chatId, input) =>
        request<{ text: string; suggestion?: WhatsAppChatSuggestion }>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/chats/${enc(chatId)}/suggest`,
          { json: input },
        ),
      sendSuggestion: (orgId, accountId, chatId, input) =>
        request<{ chatId: string; sentCount: number; messageIds: string[]; failed?: boolean; error?: string }>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/chats/${enc(chatId)}/suggestion/send`,
          { json: input },
        ),
      dismissSuggestion: (orgId, accountId, chatId) =>
        request<{ dismissed: boolean }>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/chats/${enc(chatId)}/suggestion`,
          { method: "DELETE" },
        ),
      generateDossier: (orgId, accountId, chatId) =>
        request<{ dossier: WhatsAppChatDossier }>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/chats/${enc(chatId)}/dossier`,
          { json: {} },
        ),
      sendPix: (orgId, accountId, chatId, input) =>
        request<{ chatId: string; messageId: string | null; pix: WhatsAppMessagePix }>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/chats/${enc(chatId)}/pix`,
          { json: input },
        ),
      sendDriveFile: (orgId, accountId, chatId, input) =>
        request<{ chatId: string; kind: "image" | "video" | "audio" | "document"; messageId: string | null }>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/chats/${enc(chatId)}/drive-file`,
          { json: input },
        ),
      sendVoiceText: (orgId, accountId, chatId, input) =>
        request<{ chatId: string; messageId: string | null }>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/chats/${enc(chatId)}/voice-text`,
          { json: input },
        ),
      retryMessage: (orgId, accountId, messageId) =>
        request<{ id: string; chatId: string; status: WhatsAppMessageStatus }>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/messages/${enc(messageId)}/retry`,
          { json: {} },
        ),
      transcribeMessage: (orgId, accountId, messageId) =>
        request<{ text: string }>(
          `${org(orgId)}/whatsapp/accounts/${enc(accountId)}/messages/${enc(messageId)}/transcribe`,
          { json: {} },
        ),
      simulate: (orgId, accountId, input) =>
        request<WhatsAppSimulationResult>(`${org(orgId)}/whatsapp/accounts/${enc(accountId)}/simulate`, {
          json: input,
        }),
      quickReplies: (orgId, accountId) =>
        request<{ replies: WhatsAppQuickReply[] }>(`${org(orgId)}/whatsapp/quick-replies`, {
          query: accountId ? { accountId } : {},
        }),
      createQuickReply: (orgId, input) =>
        request<WhatsAppQuickReply>(`${org(orgId)}/whatsapp/quick-replies`, { json: input }),
      updateQuickReply: (orgId, replyId, patch) =>
        request<WhatsAppQuickReply>(`${org(orgId)}/whatsapp/quick-replies/${enc(replyId)}`, {
          method: "PATCH",
          json: patch,
        }),
      deleteQuickReply: (orgId, replyId) =>
        request<{ deleted: boolean }>(`${org(orgId)}/whatsapp/quick-replies/${enc(replyId)}`, { method: "DELETE" }),
    },
    gifs: {
      search: (orgId, query) =>
        request<GifPage>(`${org(orgId)}/gifs`, {
          query: {
            q: query.q?.trim() || undefined,
            category: query.category ?? undefined,
            offset: query.offset || undefined,
            limit: query.limit,
            lang: query.lang,
          },
        }),
    },
    reminders: {
      create: (orgId, input) => request<Reminder>(`${org(orgId)}/reminders`, { json: input }),
      list: async (orgId) => (await request<{ reminders: Reminder[] }>(`${org(orgId)}/reminders`)).reminders,
      cancel: (orgId, reminderId) =>
        request<Reminder>(`${org(orgId)}/reminders/${enc(reminderId)}`, { method: "DELETE" }),
    },
    roles: {
      list: (orgId) => request<OrgRoles>(`${org(orgId)}/roles`),
      create: (orgId, input) => request<{ id: string }>(`${org(orgId)}/roles`, { json: input }),
      update: (orgId, roleId, patch) =>
        request<void>(`${org(orgId)}/roles/${enc(roleId)}`, { method: "PATCH", json: patch }),
      remove: (orgId, roleId) => request<void>(`${org(orgId)}/roles/${enc(roleId)}`, { method: "DELETE" }),
      reorder: (orgId, ids) => request<void>(`${org(orgId)}/roles/order`, { method: "PUT", json: { ids } }),
      setFor: (orgId, userId, roleIds, via, mailLossSeen) =>
        request<{ roleIds: string[] }>(`${org(orgId)}/members/${enc(userId)}/roles`, {
          method: "PUT",
          json: { roleIds, ...(mailLossSeen ? { mailLossSeen } : {}) },
          query: via ? { via } : {},
        }),
      setRow: (orgId, row, holders) =>
        request<OrgRoles>(`${org(orgId)}/permissions/${enc(row)}`, { method: "PUT", json: holders }),
      mailLoss: async (orgId, roleId, userIds) =>
        (
          await request<{ mailboxes: RoleMailLoss[] }>(`${org(orgId)}/roles/${enc(roleId)}/members/preview`, {
            json: { userIds },
          })
        ).mailboxes,
    },
    agentGroups: {
      list: async (orgId) => (await request<{ groups: AgentGroup[] }>(`${org(orgId)}/agent-groups`)).groups,
      create: async (orgId, input) =>
        (await request<{ groups: AgentGroup[] }>(`${org(orgId)}/agent-groups`, { json: input })).groups,
      update: async (orgId, groupId, patch) =>
        (
          await request<{ groups: AgentGroup[] }>(`${org(orgId)}/agent-groups/${enc(groupId)}`, {
            method: "PATCH",
            json: patch,
          })
        ).groups,
      remove: async (orgId, groupId) =>
        (await request<{ groups: AgentGroup[] }>(`${org(orgId)}/agent-groups/${enc(groupId)}`, { method: "DELETE" }))
          .groups,
      move: async (orgId, agentId, input) =>
        (
          await request<{ groups: AgentGroup[] }>(`${org(orgId)}/agents/${enc(agentId)}/group`, {
            method: "PUT",
            json: input,
          })
        ).groups,
    },
    imports: {
      apply: (orgId, input) => request<ImportPlan>(`${org(orgId)}/imports`, { json: input }),
      sources: async (orgId) => (await request<{ sources: ImportedSource[] }>(`${org(orgId)}/imports`)).sources,
      copyFile: (orgId, input) => {
        const form = new FormData();
        form.append("file", input.file, input.name);
        form.append("agentId", input.agentId);
        form.append("path", input.path);
        if (input.note) form.append("note", input.note);
        return files.upload<ImportedFile>(`${org(orgId)}/imports/files`, form);
      },
      exportUrl: (orgId) => `${base}${org(orgId)}/export`,
    },
    fixedIp: {
      get: (orgId) => request<FixedIp>(`${org(orgId)}/fixed-ip`),
      set: (orgId, on) =>
        request<FixedIp>(`${org(orgId)}/fixed-ip`, on ? { method: "PUT", json: {} } : { method: "DELETE" }),
    },
    houseAi: {
      get: (orgId) => request<HouseAi>(`${org(orgId)}/house-ai`),
      set: (orgId, change) => request<HouseAi>(`${org(orgId)}/house-ai`, { method: "PUT", json: change }),
    },
    liveVoice: {
      get: (orgId) => request<LiveVoice>(`${org(orgId)}/live-voice`),
      saveKey: (orgId, apiKey) => request<LiveVoice>(`${org(orgId)}/live-voice`, { method: "PUT", json: { apiKey } }),
      removeKey: (orgId) => request<LiveVoice>(`${org(orgId)}/live-voice`, { method: "DELETE" }),
      startSession: (orgId, input) => request<LiveSession>(`${org(orgId)}/live-voice/sessions`, { json: input }),
      startVoice: (orgId, input) => request<LiveSessionStart>(`${org(orgId)}/live-voice/sessions`, { json: input }),
      setEngine: (orgId, engine) =>
        request<LiveVoice>(`${org(orgId)}/live-voice/engine`, { method: "PUT", json: { engine } }),
      setMonthlyLimit: (orgId, credits) =>
        request<LiveVoice>(`${org(orgId)}/live-voice/monthly-limit`, { method: "PUT", json: { credits } }),
      endSession: (orgId, sessionId) =>
        request<void>(`${org(orgId)}/live-voice/sessions/${enc(sessionId)}/end`, { json: {} }),
      channelRoom: (orgId, channelId) =>
        request<{ room: LiveVoiceRoom | null }>(`${org(orgId)}/channels/${enc(channelId)}/live-room`),
      joinRoom: (orgId, channelId, agentIds, options) =>
        request<LiveVoiceRoom>(`${org(orgId)}/channels/${enc(channelId)}/live-room`, {
          json: { agentIds, ...options },
        }),
      saveCallNotes: (orgId, notes) =>
        request<LiveVoice>(`${org(orgId)}/live-voice/notes`, { method: "PUT", json: { notes } }),
      phoneLine: (orgId) => request<PhoneLine>(`${org(orgId)}/phone-line`),
      savePhoneLine: (orgId, input) => request<PhoneLine>(`${org(orgId)}/phone-line`, { method: "PUT", json: input }),
      removePhoneLine: (orgId) => request<PhoneLine>(`${org(orgId)}/phone-line`, { method: "DELETE" }),
      setPhoneEngine: (orgId, engine) =>
        request<PhoneLine>(`${org(orgId)}/phone-line/engine`, { method: "PUT", json: { engine } }),
      invite: (orgId, roomId, userIds, language) =>
        request<{ invited: string[]; refused: string[] }>(`${org(orgId)}/live-rooms/${enc(roomId)}/invite`, {
          json: { userIds, language },
        }),
      addAgents: (orgId, roomId, agentIds) =>
        request<LiveVoiceRoom>(`${org(orgId)}/live-rooms/${enc(roomId)}/agents`, { json: { agentIds } }),
      removeAgent: (orgId, roomId, agentId) =>
        request<LiveVoiceRoom>(`${org(orgId)}/live-rooms/${enc(roomId)}/agents/${enc(agentId)}`, {
          method: "DELETE",
        }),
      ping: (orgId, roomId) => request<LiveVoiceRoom>(`${org(orgId)}/live-rooms/${enc(roomId)}/ping`, { json: {} }),
      leave: (orgId, roomId) => request<void>(`${org(orgId)}/live-rooms/${enc(roomId)}/leave`, { json: {} }),
      end: (orgId, roomId) =>
        request<{ room: LiveVoiceRoom | null }>(`${org(orgId)}/live-rooms/${enc(roomId)}/end`, { json: {} }),
      signal: (orgId, roomId, to, data) =>
        request<void>(`${org(orgId)}/live-rooms/${enc(roomId)}/signal`, { json: { to, data } }),
      lines: (orgId, roomId, lines) =>
        request<void>(`${org(orgId)}/live-rooms/${enc(roomId)}/lines`, { json: { lines } }),
      floor: (orgId, roomId, holder, reason) =>
        request<void>(`${org(orgId)}/live-rooms/${enc(roomId)}/floor`, { json: { holder, reason } }),
      ask: (orgId, roomId, input) =>
        request<{ askId: string }>(`${org(orgId)}/live-rooms/${enc(roomId)}/ask`, { json: input }),
      next: (orgId, roomId, ask) =>
        request<LiveSpeakerPick>(`${org(orgId)}/live-rooms/${enc(roomId)}/next`, { json: ask ?? {} }),
    },
    voice: {
      allowed: (orgId) => request<{ allowed: boolean }>(`${org(orgId)}/voice/allowed`),
      send: (orgId, channelId, input) => {
        const form = new FormData();
        const name = input.blob.type.startsWith("audio/webm") ? "voice.webm" : "voice.m4a";
        form.set("file", input.blob, name);
        form.set("durationMs", String(Math.round(input.durationMs)));
        form.set("peaks", JSON.stringify(input.peaks));
        form.set("clientId", input.clientId);
        if (input.threadId) form.set("threadId", input.threadId);
        if (input.replyTo) form.set("replyTo", input.replyTo);
        if (input.language) form.set("language", input.language);
        if (input.text?.trim()) form.set("text", input.text);
        if (input.attachments?.length) form.set("attachments", JSON.stringify(input.attachments));
        return files.upload<{ clipId: string }>(`${org(orgId)}/channels/${enc(channelId)}/voice`, form);
      },
      dictate: (orgId, channelId, input) => {
        const form = new FormData();
        form.set("file", input.blob, input.blob.type.startsWith("audio/webm") ? "voice.webm" : "voice.m4a");
        form.set("durationMs", String(Math.max(1, Math.round(input.durationMs))));
        if (input.language) form.set("language", input.language);
        return files.upload<{ text: string }>(`${org(orgId)}/channels/${enc(channelId)}/voice/dictate`, form);
      },
    },
    approvals: {
      list: async (orgId, filter = {}) =>
        (await request<{ approvals: Approval[] }>(`${org(orgId)}/approvals`, { query: filter })).approvals,
      get: (orgId, id) => request<Approval>(`${org(orgId)}/approvals/${enc(id)}`),
      approve: (orgId, id, reason, always, via, edits) =>
        request<Approval>(`${org(orgId)}/approvals/${enc(id)}/approve`, {
          json: {
            ...(reason ? { reason } : {}),
            ...(always ? { always: true } : {}),
            ...(via ? { via } : {}),
            ...(edits ? { edits } : {}),
          },
        }),
      refuse: (orgId, id, reason, via) =>
        request<Approval>(`${org(orgId)}/approvals/${enc(id)}/refuse`, {
          json: { ...(reason ? { reason } : {}), ...(via ? { via } : {}) },
        }),
      cancel: (orgId, id) => request<Approval>(`${org(orgId)}/approvals/${enc(id)}/cancel`, { json: {} }),
      decideMany: (orgId, input) =>
        request<{ approvals: Approval[]; skipped: string[] }>(`${org(orgId)}/approvals/decide`, { json: input }),
      rules: async (orgId, agentId) =>
        (await request<{ rules: ApprovalRule[] }>(`${org(orgId)}/agents/${enc(agentId)}/approval-rules`)).rules,
      removeRule: (orgId, agentId, ruleId) =>
        request<void>(`${org(orgId)}/agents/${enc(agentId)}/approval-rules/${enc(ruleId)}`, { method: "DELETE" }),
      covers: (orgId) => request<ApprovalCovers>(`${org(orgId)}/me/approval-cover`),
      setCover: (orgId, input) =>
        request<ApprovalCovers>(`${org(orgId)}/me/approval-cover`, { method: "PUT", json: input }),
      endCover: (orgId, userId) => request<void>(`${org(orgId)}/approval-covers/${enc(userId)}`, { method: "DELETE" }),
      rightHand: (orgId) => request<RightHandApprovals>(`${org(orgId)}/me/right-hand-approvals`),
      setRightHand: (orgId, input) =>
        request<RightHandApprovals>(`${org(orgId)}/me/right-hand-approvals`, { method: "PUT", json: input }),
      undoRightHand: (orgId, decisionId) =>
        request<void>(`${org(orgId)}/right-hand-decisions/${enc(decisionId)}/undo`, { method: "POST", json: {} }),
    },
    connectors: {
      catalog: () => request<ConnectorCatalog>("/api/app/connectors/catalog"),
      list: async (orgId, options) =>
        (await request<{ connections: Connection[] }>(`${org(orgId)}/connectors${othersQuery(options)}`)).connections,
      connectWithKey: (orgId, input) => request<Connection>(`${org(orgId)}/connectors`, { json: input }),
      startOAuth: async (orgId, connector, input) =>
        (
          await request<{ authorizeUrl: string }>(`${org(orgId)}/connectors/${enc(connector)}/oauth/start`, {
            json: input,
          })
        ).authorizeUrl,
      composioUsage: (orgId) => request<ComposioUsage>(`${org(orgId)}/usage/composio`),
      completeOAuth: (orgId, input) =>
        request<{ connectionId: string; connector: string; outcome?: ConnectOutcome; returnTo?: string }>(
          `${org(orgId)}/connectors/oauth/complete`,
          {
            json: input,
          },
        ),
      rename: (orgId, connectionId, label) =>
        request<Connection>(`${org(orgId)}/connectors/${enc(connectionId)}`, { method: "PATCH", json: { label } }),
      takeOffAgent: (orgId, connectionId, agentId) =>
        request<void>(`${org(orgId)}/connectors/${enc(connectionId)}/agents/${enc(agentId)}`, { method: "DELETE" }),
      moveToTeam: (orgId, connectionId) =>
        request<Connection>(`${org(orgId)}/connectors/${enc(connectionId)}`, {
          method: "PATCH",
          json: { personal: false },
        }),
      disconnect: (orgId, connectionId) =>
        request<void>(`${org(orgId)}/connectors/${enc(connectionId)}`, { method: "DELETE" }),
    },
    carry: {
      sources: async (orgId) => (await request<{ sources: CarrySource[] }>(`${org(orgId)}/carry`)).sources,
      bring: (orgId, input) => request<CarryResult>(`${org(orgId)}/carry`, { json: input }),
      twins: (orgId, agentId) => request<AgentTwins>(`${org(orgId)}/agents/${enc(agentId)}/twins`),
      joinTwin: (orgId, agentId, otherAgentId) =>
        request<AgentTwins>(`${org(orgId)}/agents/${enc(agentId)}/twins`, { json: { agentId: otherAgentId } }),
      leaveTwin: (orgId, agentId) =>
        request<AgentTwins>(`${org(orgId)}/agents/${enc(agentId)}/twins`, { method: "DELETE" }),
      separateOperation: (orgId) => request<SeparateOperation>(`${org(orgId)}/separate-operation`),
      setSeparateOperation: (orgId, input) =>
        request<SeparateOperation>(`${org(orgId)}/separate-operation`, { method: "PUT", json: input }),
    },
    githubApp: {
      info: (orgId) => request<GitHubAppInfo>(`${org(orgId)}/github-app`),
      install: async (orgId, returnTo) =>
        (await request<{ installUrl: string }>(`${org(orgId)}/github-app/install`, { json: { returnTo } })).installUrl,
      complete: (orgId, input) =>
        request<{ installation: GitHubAppInstallation }>(`${org(orgId)}/github-app/complete`, { json: input }),
      remove: (orgId, id) =>
        request<{ uninstalled: boolean }>(`${org(orgId)}/github-app/installations/${enc(id)}`, { method: "DELETE" }),
      startManifest: async (returnTo) =>
        (await request<{ startUrl: string }>("/api/app/github-app/manifest", { json: { returnTo } })).startUrl,
      removeSettings: () => request<GitHubAppSetup>("/api/app/github-app/settings", { method: "DELETE" }),
      repositories: (orgId) => request<GitHubRepositories>(`${org(orgId)}/github/repositories`),
      access: (orgId) => request<GitHubOrgAccess>(`${org(orgId)}/github/access`),
    },
    search: {
      query: async (orgId, input) =>
        (
          await request<{ hits: SearchHit[] }>(`${org(orgId)}/search`, {
            query: { q: input.q, kinds: input.kinds?.join(","), limit: input.limit, ...filterQuery(input.filters) },
          })
        ).hits,
    },
    memory: {
      listAll: async (orgId) => (await request<{ memories: Memory[] }>(`${org(orgId)}/memories`)).memories,
      listTeam: async (orgId) => (await request<{ memories: Memory[] }>(`${org(orgId)}/team-memories`)).memories,
      makeTeam: (orgId, id) => request<Memory>(`${org(orgId)}/memories/${enc(id)}/team`, { json: {} }),
      addTeam: async (orgId, content) => {
        await request<unknown>(`${org(orgId)}/context-items`, {
          json: { kind: "preference", content },
        });
      },
      list: async (orgId, agentId, filter) =>
        (
          await request<{ memories: Memory[] }>(`${org(orgId)}/agents/${enc(agentId)}/memories`, {
            query: { about: filter?.about },
          })
        ).memories,
      edit: (orgId, id, text) =>
        request<Memory>(`${org(orgId)}/memories/${enc(id)}`, { method: "PATCH", json: { text } }),
      setPinned: (orgId, id, pinned) =>
        request<Memory>(`${org(orgId)}/memories/${enc(id)}`, { method: "PATCH", json: { pinned } }),
      setArchived: (orgId, id, archived) =>
        request<Memory>(`${org(orgId)}/memories/${enc(id)}`, { method: "PATCH", json: { archived } }),
      setReach: (orgId, id, reach) =>
        request<Memory>(`${org(orgId)}/memories/${enc(id)}`, { method: "PATCH", json: { reach } }),
      setInclusion: (orgId, id, inclusion) =>
        request<Memory>(`${org(orgId)}/memories/${enc(id)}`, { method: "PATCH", json: { inclusion } }),
      saveSkillSuggestion: (orgId, agentId, messageId) =>
        request<SkillSuggestionSaveResult>(
          `${org(orgId)}/agents/${enc(agentId)}/skill-suggestions/${enc(messageId)}/save`,
          { json: {} },
        ),
      dismissSkillSuggestion: (orgId, agentId, messageId) =>
        request<{ dismissed: true }>(
          `${org(orgId)}/agents/${enc(agentId)}/skill-suggestions/${enc(messageId)}/dismiss`,
          { json: {} },
        ),
      confirm: (orgId, id) =>
        request<Memory>(`${org(orgId)}/memories/${enc(id)}`, { method: "PATCH", json: { confirmed: true } }),
      revert: async (orgId, id) => {
        await request<unknown>(`${org(orgId)}/memories/${enc(id)}/revert`, { json: {} });
      },
    },
    sandbox: {
      settings: (orgId) => request<SandboxSettings>(`${org(orgId)}/sandbox-settings`),
      saveSettings: (orgId, input) =>
        request<SandboxSettings>(`${org(orgId)}/sandbox-settings`, { method: "PUT", json: input }),
      computer: (orgId, agentId) => request<AgentComputer>(`${org(orgId)}/agents/${enc(agentId)}/computer`),
      setTarget: (orgId, agentId, machineId) =>
        request<ComputerTarget>(`${org(orgId)}/agents/${enc(agentId)}/computer/target`, {
          method: "PUT",
          json: { machineId },
        }),
    },
    devices: {
      list: (orgId) => request<DevicesList>(`${org(orgId)}/devices`),
      updateComputer: (orgId, machineId, input) =>
        request<ComputerDevice>(`${org(orgId)}/devices/computers/${enc(machineId)}`, { method: "PATCH", json: input }),
      removeComputer: (orgId, machineId) =>
        request<void>(`${org(orgId)}/devices/computers/${enc(machineId)}`, { method: "DELETE" }),
      updatePhone: (orgId, phoneId, input) =>
        request<PhoneDevice>(`${org(orgId)}/devices/phones/${enc(phoneId)}`, { method: "PATCH", json: input }),
      forgetPhone: (orgId, phoneId) =>
        request<void>(`${org(orgId)}/devices/phones/${enc(phoneId)}`, { method: "DELETE" }),
      stopPhone: (orgId, phoneId) => request<void>(`${org(orgId)}/devices/phones/${enc(phoneId)}/stop`, { json: {} }),
      createLink: (orgId, kind) => request<ConnectLink>(`${org(orgId)}/devices/connect-links`, { json: { kind } }),
      link: (orgId, linkId) => request<ConnectLinkState>(`${org(orgId)}/devices/connect-links/${enc(linkId)}`),
      approveRequest: (orgId, requestId, input) =>
        request<{ machineId: string }>(`${org(orgId)}/devices/requests/${enc(requestId)}/approve`, { json: input }),
      denyRequest: (orgId, requestId) =>
        request<void>(`${org(orgId)}/devices/requests/${enc(requestId)}/deny`, { json: {} }),
      decideAccess: (orgId, requestId, decision) =>
        request<void>(`${org(orgId)}/devices/access-requests/${enc(requestId)}/decide`, { json: { decision } }),
      deviceWait: (orgId, runId, action) =>
        request<void>(`${org(orgId)}/runs/${enc(runId)}/device-wait`, { json: { action } }),
      startWifiPairing: (orgId, machineId, input) =>
        request<WifiPairing>(`${org(orgId)}/devices/computers/${enc(machineId)}/wifi-pairings`, { json: input }),
      wifiPairing: (orgId, machineId, pairingId) =>
        request<WifiPairing>(`${org(orgId)}/devices/computers/${enc(machineId)}/wifi-pairings/${enc(pairingId)}`),
      cancelWifiPairing: (orgId, machineId, pairingId) =>
        request<void>(`${org(orgId)}/devices/computers/${enc(machineId)}/wifi-pairings/${enc(pairingId)}`, {
          method: "DELETE",
        }),
      lookForPhones: (orgId, machineId) =>
        request<void>(`${org(orgId)}/devices/computers/${enc(machineId)}/phone-looks`, { json: {} }),
      wifiIphones: (orgId, machineId) =>
        request<WifiIphones>(`${org(orgId)}/devices/computers/${enc(machineId)}/wifi-iphones`),
      pickIphoneOverWifi: (orgId, machineId, serial) =>
        request<WifiIphones>(`${org(orgId)}/devices/computers/${enc(machineId)}/wifi-iphones/${enc(serial)}`, {
          method: "PUT",
          json: {},
        }),
      startXcodeFix: (orgId, machineId, kind) =>
        request<XcodeFixView>(`${org(orgId)}/devices/computers/${enc(machineId)}/xcode-fix`, { json: { kind } }),
      xcodeFix: (orgId, machineId) =>
        request<XcodeFixView>(`${org(orgId)}/devices/computers/${enc(machineId)}/xcode-fix`),
      cancelXcodeFix: (orgId, machineId) =>
        request<XcodeFixView>(`${org(orgId)}/devices/computers/${enc(machineId)}/xcode-fix`, { method: "DELETE" }),
      openXcode: (orgId, machineId) =>
        request<{ opened: boolean }>(`${org(orgId)}/devices/computers/${enc(machineId)}/xcode-open`, { json: {} }),
    },
    machines: {
      list: async (orgId) => (await request<{ machines: Machine[] }>(`${org(orgId)}/machines`)).machines,
      rename: (orgId, machineId, name) =>
        request<{ id: string; name: string }>(`${org(orgId)}/machines/${enc(machineId)}`, {
          method: "PATCH",
          json: { name },
        }),
      remove: (orgId, machineId) => request<void>(`${org(orgId)}/machines/${enc(machineId)}`, { method: "DELETE" }),
      host: (orgId) => nullOn(404, () => request<HostComputer>(`${org(orgId)}/machines/host`)),
      hostOn: (orgId) => request<HostComputer>(`${org(orgId)}/machines/host`, { json: {} }),
      computerSetup: (orgId) => request<ComputerSetup>(`${org(orgId)}/computer-setup`),
      device: (userCode) => request<DeviceRequest>(`/api/app/machines/device/${enc(userCode)}`),
      confirmDevice: (orgId, userCode, input) =>
        request<Machine>(`${org(orgId)}/machines/device/${enc(userCode)}/confirm`, { json: input }),
      denyDevice: (userCode) => request<void>(`/api/app/machines/device/${enc(userCode)}/deny`, { json: {} }),
      reduceAccess: async (orgId, machineId, input) => {
        const out = await request<MachineAccess | { access: MachineAccess }>(
          `${org(orgId)}/machines/${enc(machineId)}/access/reduce`,
          { json: input },
        );
        // The new access, bare or wrapped.
        return "access" in out ? out.access : out;
      },
      allowTool: async (orgId, machineId, tool) =>
        (
          await request<{ access: MachineAccess }>(`${org(orgId)}/machines/${enc(machineId)}/access/allow`, {
            json: { tool },
          })
        ).access,
      askTool: async (orgId, machineId, tool) => {
        await request<unknown>(`${org(orgId)}/machines/${enc(machineId)}/access/ask`, { json: { tool } });
      },
      checkClis: async (orgId, machineId) => {
        await request<unknown>(`${org(orgId)}/machines/${enc(machineId)}/clis/check`, { json: {} });
      },
      cliInstall: (orgId, machineId, tool, action) => {
        const path = `${org(orgId)}/machines/${enc(machineId)}/cli-install`;
        if (action === "start") return request<{ install: CliInstall | null }>(path, { json: { tool } });
        return request<{ install: CliInstall | null }>(`${path}?tool=${enc(tool)}`, {
          ...(action === "cancel" ? { method: "DELETE" } : {}),
        });
      },
      askCliInstall: async (orgId, machineId, tool) => {
        await request<unknown>(`${org(orgId)}/machines/${enc(machineId)}/cli-install/ask`, { json: { tool } });
      },
      setPause: async (orgId, machineId, input) =>
        (
          await request<{ paused: MachinePause | null }>(
            `${org(orgId)}/machines/${enc(machineId)}/${input === "resume" ? "resume" : "pause"}`,
            { json: input === "resume" ? {} : input },
          )
        ).paused,
      // A self-hosted server has no builds of its own (no `DESKTOP_RELEASES_TOKEN`): the cloud server's, then (DougBot's own site; none yet is `null`).
      desktopLatest: async (target, arch) =>
        (await nullOn(404, () => request<DesktopRelease>("/api/desktop/latest", { query: { target, arch } }))) ??
        (await nullOn(404, () => cloud<DesktopRelease>("/api/desktop/latest", { query: { target, arch } }))),
      outages: (orgId) => request<MachineOutages>(`${org(orgId)}/machines/outages`),
      accountMachines: async (orgId) =>
        (await request<{ machines: AccountMachine[] }>("/api/app/account/machines", { query: { orgId } })).machines,
      links: async (orgId) => (await request<{ links: MachineLink[] }>(`${org(orgId)}/machine-links`)).links,
      link: async (orgId, machineId) =>
        (await request<{ link: MachineLink }>(`${org(orgId)}/machine-links`, { json: { machineId } })).link,
      unlink: (orgId, machineId) =>
        request<void>(`${org(orgId)}/machine-links/${enc(machineId)}`, { method: "DELETE" }),
      queue: (orgId, machineId) => request<ComputerQueue>(`${org(orgId)}/machines/${enc(machineId)}/queue`),
      moveAgents: (orgId, machineId, input) =>
        request<MoveAgentsResult>(`${org(orgId)}/machines/${enc(machineId)}/move-agents`, { json: input }),
      beginAccountLogin: (orgId, machineId, kind, options = {}) =>
        request<AccountLoginStart>(`${org(orgId)}/machines/${enc(machineId)}/account-logins`, {
          json: {
            kind,
            ...(options.accountId ? { accountId: options.accountId } : {}),
            ...(options.email ? { email: options.email } : {}),
            ...(options.provider ? { provider: options.provider } : {}),
          },
        }),
      sendAccountCode: (orgId, machineId, loginId, box) =>
        request<void>(`${org(orgId)}/machines/${enc(machineId)}/account-logins/${enc(loginId)}/code`, {
          json: { box },
        }),
      accountLogin: (orgId, machineId, loginId) =>
        request<AccountLoginStatus>(`${org(orgId)}/machines/${enc(machineId)}/account-logins/${enc(loginId)}`),
      cancelAccountLogin: (orgId, machineId, loginId) =>
        request<void>(`${org(orgId)}/machines/${enc(machineId)}/account-logins/${enc(loginId)}`, {
          method: "DELETE",
        }),
      refreshAccountUsage: (orgId) => request<void>(`${org(orgId)}/ai-accounts/refresh`, { json: {} }),
      aiAccounts: (orgId) => request<AiAccounts>(`${org(orgId)}/ai-accounts`),
      takeBackPlan: (orgId, accountId, agentId) =>
        request<{ agentIds: string[] }>(`${org(orgId)}/ai-accounts/${enc(accountId)}/take-back`, {
          json: agentId ? { agentId } : {},
        }),
      setAccountServes: (orgId, accountId, serves) =>
        request<{ serves: PlanServes; agentIds: string[] }>(`${org(orgId)}/ai-accounts/${enc(accountId)}/serves`, {
          method: "PUT",
          json: { serves },
        }),
      setStandInOrder: (orgId, accountIds, efforts) =>
        request<{ accountIds: string[] }>(`${org(orgId)}/ai-accounts/stand-in-order`, {
          method: "PUT",
          json: { accountIds, ...(efforts ? { efforts } : {}) },
        }),
      aiLimits: (orgId) => request<{ alerts: AiLimit[] }>(`${org(orgId)}/ai-limits`),
      chooseBackup: (orgId, accountId, backupId) =>
        request<{ accountIds: string[] }>(`${org(orgId)}/ai-limits/${enc(accountId)}/backup`, {
          json: { backupId },
        }),
      renameAccount: (orgId, machineId, accountId, label) =>
        request<MachineAccount>(`${org(orgId)}/machines/${enc(machineId)}/accounts/${enc(accountId)}`, {
          method: "PATCH",
          json: { label },
        }),
      removeAccount: (orgId, machineId, accountId) =>
        request<void>(`${org(orgId)}/machines/${enc(machineId)}/accounts/${enc(accountId)}`, { method: "DELETE" }),
    },
    apps: {
      consent: (requestId) => request<AppConsent>(`/api/app/authorize/${enc(requestId)}`),
      decide: (requestId, input) =>
        request<{ redirectTo: string }>(`/api/app/authorize/${enc(requestId)}`, { json: input }),
      list: (orgId, all = false) => request<AppsList>(`${org(orgId)}/apps`, { query: all ? { all: "1" } : {} }),
      disconnect: (orgId, grantId) => request<void>(`${org(orgId)}/apps/${enc(grantId)}`, { method: "DELETE" }),
      createToken: (orgId, input) => request<CreatedPersonalToken>(`${org(orgId)}/tokens`, { json: input }),
      revokeToken: (orgId, grantId) => request<void>(`${org(orgId)}/tokens/${enc(grantId)}`, { method: "DELETE" }),
    },
    integrationApps: {
      list: async (orgId) => (await request<{ apps: IntegrationApp[] }>(`${org(orgId)}/integration-apps`)).apps,
      create: (orgId, input) => request<IntegrationAppSecrets>(`${org(orgId)}/integration-apps`, { json: input }),
      update: (orgId, appId, input) =>
        request<IntegrationAppSecrets>(`${org(orgId)}/integration-apps/${enc(appId)}`, {
          method: "PATCH",
          json: input,
        }),
      newToken: (orgId, appId) =>
        request<IntegrationAppSecrets>(`${org(orgId)}/integration-apps/${enc(appId)}/token`, { json: {} }),
      revokeToken: async (orgId, appId) =>
        (
          await request<{ app: IntegrationApp }>(`${org(orgId)}/integration-apps/${enc(appId)}/token`, {
            method: "DELETE",
          })
        ).app,
      newWebhookSecret: (orgId, appId) =>
        request<IntegrationAppSecrets>(`${org(orgId)}/integration-apps/${enc(appId)}/webhook-secret`, { json: {} }),
      remove: (orgId, appId) => request<void>(`${org(orgId)}/integration-apps/${enc(appId)}`, { method: "DELETE" }),
    },
    skills: {
      list: async (orgId) => (await request<{ skills: Skill[] }>(`${org(orgId)}/skills`)).skills,
      get: (orgId, id) => request<SkillDetail>(`${org(orgId)}/skills/${enc(id)}`),
      create: (orgId, input) => request<SkillDetail>(`${org(orgId)}/skills`, { json: input }),
      import: (orgId, input, upload) =>
        request<SkillDetail | SkillPick>(`${org(orgId)}/skills/import`, {
          json: input,
          signal: upload?.signal,
          onUploadProgress: upload?.onProgress,
        }),
      importPicked: async (orgId, url, paths, forAgentId, personal) =>
        (
          await request<{ skills: SkillDetail[] }>(`${org(orgId)}/skills/import`, {
            json: { url, paths, ...(forAgentId ? { forAgentId } : {}), ...(personal ? { personal } : {}) },
          })
        ).skills,
      computer: (orgId, personal) =>
        request<{ computers: SkillComputer[] }>(`${org(orgId)}/computer-skills${personal ? "?personal=true" : ""}`),
      importComputer: async (orgId, machineId, folders, personal) =>
        (
          await request<{ skills: SkillDetail[] }>(`${org(orgId)}/computer-skills`, {
            json: { machineId, folders, ...(personal ? { personal } : {}) },
          })
        ).skills,
      update: (orgId, id, patch) =>
        request<SkillDetail>(`${org(orgId)}/skills/${enc(id)}`, { method: "PATCH", json: patch }),
      reimport: (orgId, id) => request<SkillDetail>(`${org(orgId)}/skills/${enc(id)}/reimport`, { json: {} }),
      remove: (orgId, id) => request<void>(`${org(orgId)}/skills/${enc(id)}`, { method: "DELETE" }),
      forAgent: async (orgId, agentId) =>
        (await request<{ skills: AgentSkill[] }>(`${org(orgId)}/agents/${enc(agentId)}/skills`)).skills,
      setForAgent: async (orgId, agentId, skills) =>
        (
          await request<{ skills: AgentSkill[] }>(`${org(orgId)}/agents/${enc(agentId)}/skills`, {
            method: "PUT",
            json: { skills },
          })
        ).skills,
      learned: async (orgId, agentId) =>
        (await request<{ skills: LearnedSkill[] }>(`${org(orgId)}/agents/${enc(agentId)}/learned-skills`)).skills,
      revert: (orgId, id) => request<SkillDetail>(`${org(orgId)}/skills/${enc(id)}/revert`, { json: {} }),
      restore: (orgId, id) => request<SkillDetail>(`${org(orgId)}/skills/${enc(id)}/restore`, { json: {} }),
      updateFromSource: (orgId, id) =>
        request<SkillSourceUpdate>(`${org(orgId)}/skills/${enc(id)}/update`, { json: {} }),
      approveUpdate: (orgId, id) =>
        request<SkillSourceUpdate>(`${org(orgId)}/skills/${enc(id)}/update/approve`, { json: {} }),
      dismissUpdate: (orgId, id) =>
        request<SkillDetail>(`${org(orgId)}/skills/${enc(id)}/update/dismiss`, { json: {} }),
      reopenUpdate: (orgId, id) => request<SkillDetail>(`${org(orgId)}/skills/${enc(id)}/update/reopen`, { json: {} }),
      undoUpdate: (orgId, id) => request<SkillDetail>(`${org(orgId)}/skills/${enc(id)}/update/undo`, { json: {} }),
      settings: (orgId) => request<SkillSettings>(`${org(orgId)}/skill-settings`),
      saveSettings: (orgId, input) =>
        request<SkillSettings>(`${org(orgId)}/skill-settings`, { method: "PUT", json: input }),
      draftFromRun: (orgId, runId) => request<RunSkillDraft>(`${org(orgId)}/runs/${enc(runId)}/skill-draft`),
      saveFromRun: (orgId, runId, input) =>
        request<SkillDetail>(`${org(orgId)}/runs/${enc(runId)}/skill`, { json: input ?? {} }),
    },
    access: {
      get: (orgId, agentId, options) =>
        request<AgentAccess>(`${org(orgId)}/agents/${enc(agentId)}/access${othersQuery(options)}`),
      set: (orgId, agentId, input, options) =>
        request<AgentAccess>(`${org(orgId)}/agents/${enc(agentId)}/access${othersQuery(options)}`, {
          method: "PUT",
          json: input,
        }),
    },
    invites: {
      createLink: (orgId, choices) => request<InviteLinkMade>(`${org(orgId)}/invite-links`, { json: choices ?? {} }),
      editLink: (orgId, linkId, choices) =>
        request<InviteLinkChanged>(`${org(orgId)}/invite-links/${enc(linkId)}`, { method: "PATCH", json: choices }),
      links: async (orgId) => (await request<{ links: InviteLink[] }>(`${org(orgId)}/invite-links`)).links,
      turnOff: (orgId, linkId) => request<void>(`${org(orgId)}/invite-links/${enc(linkId)}`, { method: "DELETE" }),
      renewLink: (orgId, linkId) =>
        request<{ expiresAt: string }>(`${org(orgId)}/invite-links/${enc(linkId)}/renew`, { json: {} }),
      sendCode: (token, input, humanCheck) =>
        request<CodeSent>(`/api/app/invitations/${enc(token)}/code`, {
          json: input,
          headers: humanCheckHeaders(humanCheck),
        }),
      checkCode: (token, input) =>
        request<{ verified: true }>(`/api/app/invitations/${enc(token)}/code/check`, { json: input }),
      ask: (token, input) => request<AskToJoinResult>(`/api/app/invitations/${enc(token)}/requests`, { json: input }),
      requestNew: (token) => request<void>(`/api/app/invitations/${enc(token)}/request-new`, { json: {} }),
      claim: (token, key) =>
        nullOn(404, () => request<JoinClaim>(`/api/app/invitations/${enc(token)}/requests/claim`, { json: { key } })),
    },
    joinRequests: {
      list: async (orgId) => (await request<{ requests: JoinRequest[] }>(`${org(orgId)}/join-requests`)).requests,
      approve: (orgId, id, roleIds, start) =>
        request<JoinApproval>(`${org(orgId)}/join-requests/${enc(id)}/approve`, {
          json: { roleIds: roleIds ?? [], ...start },
        }),
      deny: (orgId, id, reason) =>
        request<void>(`${org(orgId)}/join-requests/${enc(id)}/deny`, { json: reason ? { reason } : {} }),
      suggest: (orgId, input) => request<{ id: string }>(`${org(orgId)}/join-requests/suggest`, { json: input }),
      mine: async (orgId) =>
        (await request<{ suggestions: MySuggestion[] }>(`${org(orgId)}/join-requests/mine`)).suggestions,
      cancel: (orgId, id) => request<void>(`${org(orgId)}/join-requests/${enc(id)}`, { method: "DELETE" }),
    },
    storage: {
      get: (orgId) => request<StorageConfig>(`${org(orgId)}/storage`),
      test: (orgId, input) => request<StorageTestResult>(`${org(orgId)}/storage/test`, { json: input }),
      save: (orgId, input) => request<StorageConfig>(`${org(orgId)}/storage`, { method: "PUT", json: input }),
      migrate: (orgId) => request<StorageMigration>(`${org(orgId)}/storage/migrate`, { json: {} }),
      migration: (orgId) => request<StorageMigration | null>(`${org(orgId)}/storage/migration`),
    },
    artifacts: {
      list: async (orgId, filters = {}) =>
        (await request<ArtifactPage>(`${org(orgId)}/artifacts`, { query: artifactQuery(filters) })).artifacts,
      page: (orgId, filters = {}, cursor) =>
        request<ArtifactPage>(`${org(orgId)}/artifacts`, { query: { ...artifactQuery(filters), cursor } }),
      week: async (orgId, who, tz) =>
        (await request<{ days: number[] }>(`${org(orgId)}/artifacts/week`, { query: { who, tz } })).days,
      get: (orgId, id, version) =>
        request<ArtifactDetail>(`${org(orgId)}/artifacts/${enc(id)}`, { query: { version } }),
      conversation: (orgId, id) =>
        request<FileConversationRef>(`${org(orgId)}/artifacts/${enc(id)}/conversation`, { method: "POST" }),
      keep: (orgId, id) => request<Artifact>(`${org(orgId)}/artifacts/${enc(id)}/keep`, { method: "POST" }),
      reply: (orgId, id, text, clientId) =>
        request<{ id: string }>(`${org(orgId)}/artifacts/${enc(id)}/reply`, {
          json: { text, clientId },
        }),
      blockState: (orgId, id, version) =>
        request<BlockState>(`${org(orgId)}/blocks/${enc(id)}/state`, { query: { version } }),
      blockPipelinePlan: (orgId, id, input) =>
        request<BlockPipelinePlan>(`${org(orgId)}/blocks/${enc(id)}/pipeline/plan`, { json: input ?? {} }),
      blockPipelineApprove: (orgId, id, input) =>
        request<BlockPipelineApproveResult>(`${org(orgId)}/blocks/${enc(id)}/pipeline/approve`, { json: input }),
      blockPipelineExecute: (orgId, id, input) =>
        request<BlockPipelineExecuteResult>(`${org(orgId)}/blocks/${enc(id)}/pipeline/execute`, { json: input }),
      blockAct: (orgId, id, act) =>
        request<{ act: string; done: true; messageId: string | null }>(
          `${org(orgId)}/blocks/${enc(id)}/acts/${enc(act)}`,
          { method: "POST" },
        ),
      setBlockState: (orgId, id, version, values) =>
        request<BlockState>(`${org(orgId)}/blocks/${enc(id)}/state`, { method: "PUT", json: { version, values } }),
      drawBlock: (orgId, id, version, name, options) =>
        request<BlockState>(`${org(orgId)}/blocks/${enc(id)}/draw`, { json: { version, name, options } }),
      pressBlock: (orgId, id, input) =>
        request<{ messageId: string | null; changed: boolean }>(`${org(orgId)}/blocks/${enc(id)}/press`, {
          json: input,
        }),
      poll: (orgId, id) => request<Poll>(`${org(orgId)}/polls/${enc(id)}`),
      vote: (orgId, id, options) =>
        request<Poll>(`${org(orgId)}/polls/${enc(id)}/vote`, { method: "PUT", json: { options } }),
      choices: (orgId, id) => request<Choices>(`${org(orgId)}/choices/${enc(id)}`),
      answerChoices: (orgId, id, picks, clientId, others) =>
        request<{ choices: Choices; messageId: string }>(`${org(orgId)}/choices/${enc(id)}/answer`, {
          json: { picks, clientId, ...(others ? { others } : {}) },
        }),
      versions: async (orgId, id) =>
        (await request<{ versions: ArtifactVersion[] }>(`${org(orgId)}/artifacts/${enc(id)}/versions`)).versions,
      download: (orgId, id, version) =>
        request<{ url: string; expiresAt: string }>(`${org(orgId)}/artifacts/${enc(id)}/download`, {
          query: { version },
        }),
      fileUrl: (orgId, id, options = {}) => {
        const params = new URLSearchParams();
        if (options.version) params.set("version", String(options.version));
        if (options.format) params.set("format", options.format);
        const qs = params.toString();
        return `${base}${org(orgId)}/artifacts/${enc(id)}/file${qs ? `?${qs}` : ""}`;
      },
      pictureUrl: (orgId, id, options) => {
        const params = new URLSearchParams({ size: options.size });
        if (options.version) params.set("version", String(options.version));
        return `${base}${org(orgId)}/artifacts/${enc(id)}/picture?${params.toString()}`;
      },
      upload: (orgId, file, options = {}) => {
        const form = new FormData();
        form.append("file", file, file.name);
        if (options.title) form.append("title", options.title);
        if (options.channelId) form.append("channelId", options.channelId);
        if (options.threadId) form.append("threadId", options.threadId);
        if (options.reviewId) form.append("reviewId", options.reviewId);
        return files.upload<ArtifactDetail>(`${org(orgId)}/artifacts/files`, form, "POST", options);
      },
      uploadVersion: (orgId, id, file, options = {}) => {
        const form = new FormData();
        form.append("file", file, file.name);
        if (options.note) form.append("note", options.note);
        return files.upload<ArtifactDetail>(`${org(orgId)}/artifacts/${enc(id)}/files`, form);
      },
      fileBlob: (orgId, id, version) =>
        files.blob(`${org(orgId)}/artifacts/${enc(id)}/file${version ? `?version=${version}` : ""}`),
      create: (orgId, input) => request<ArtifactDetail>(`${org(orgId)}/artifacts`, { json: input }),
      update: (orgId, id, input) =>
        request<ArtifactDetail>(`${org(orgId)}/artifacts/${enc(id)}/versions`, { json: input }),
      setSharing: (orgId, id, sharing) =>
        request<Artifact>(`${org(orgId)}/artifacts/${enc(id)}/sharing`, { method: "PUT", json: sharing }),
      remove: (orgId, id) => request<void>(`${org(orgId)}/artifacts/${enc(id)}`, { method: "DELETE" }),
      trash: async (orgId) => {
        // The server answers `{ files }`.
        const res = await request<{ files?: TrashedArtifact[]; artifacts?: TrashedArtifact[] } | TrashedArtifact[]>(
          `${org(orgId)}/artifacts-trash`,
        );
        return Array.isArray(res) ? res : (res.files ?? res.artifacts ?? []);
      },
      restore: (orgId, id) =>
        request<ArtifactDetail | undefined>(`${org(orgId)}/artifacts/${enc(id)}/restore`, { json: {} }),
      purge: (orgId, id) => request<void>(`${org(orgId)}/artifacts-trash/${enc(id)}`, { method: "DELETE" }),
      folders: (orgId) => request<DriveFolders>(`${org(orgId)}/drive-folders`),
      createFolder: (orgId, input) => request<DriveFolder>(`${org(orgId)}/drive-folders`, { json: input }),
      updateFolder: (orgId, id, patch) =>
        request<DriveFolder>(`${org(orgId)}/drive-folders/${enc(id)}`, { method: "PATCH", json: patch }),
      removeFolder: (orgId, id) =>
        request<{ files: number; folders: number }>(`${org(orgId)}/drive-folders/${enc(id)}`, { method: "DELETE" }),
      file: async (orgId, ids, folderId) =>
        (await request<{ artifacts: Artifact[] }>(`${org(orgId)}/drive/file`, { json: { ids, folderId } })).artifacts,
      keepDraft: (orgId, id) => request<Artifact>(`${org(orgId)}/artifacts/${enc(id)}/draft`, { method: "DELETE" }),
    },
    issues: {
      agenda: (orgId, query) =>
        request<TeamAgenda>(`${org(orgId)}/team-agenda`, { query: { from: query.from, days: query.days } }),
      moveInQueue: (orgId, move) =>
        request<{ order: string[] }>(`${org(orgId)}/queues/${enc(move.assignee.type)}/${enc(move.assignee.id)}`, {
          method: "PUT",
          json: { taskId: move.taskId, afterId: move.afterId },
        }),
      list: async (orgId, filters = {}) =>
        (
          await request<{ issues: Issue[] }>(`${org(orgId)}/issues`, {
            query: { q: filters.q, projectId: filters.projectId },
          })
        ).issues,
      get: (orgId, number) => request<Issue>(`${org(orgId)}/issues/by-number/${number}`),
      create: (orgId, input) => request<Issue>(`${org(orgId)}/issues`, { json: input }),
      update: (orgId, id, patch) => request<Issue>(`${org(orgId)}/issues/${enc(id)}`, { method: "PATCH", json: patch }),
      delete: (orgId, id) => request<void>(`${org(orgId)}/issues/${enc(id)}`, { method: "DELETE" }),
      share: (orgId, id) => request<Issue>(`${org(orgId)}/issues/${enc(id)}/share`, { method: "POST" }),
      setAudience: (orgId, id, audience) =>
        request<Issue>(`${org(orgId)}/issues/${enc(id)}/audience`, { method: "PUT", json: audience }),
      setCriterion: (orgId, id, criterionId, done) =>
        request<Issue>(`${org(orgId)}/issues/${enc(id)}/criteria/${enc(criterionId)}`, {
          method: "PUT",
          json: { done },
        }),
      activity: async (orgId, id) =>
        (await request<{ activity: IssueActivity[] }>(`${org(orgId)}/issues/${enc(id)}/activity`)).activity,
      comment: (orgId, id, text, attachmentIds) =>
        request<IssueActivity>(`${org(orgId)}/issues/${enc(id)}/comments`, {
          json: { text, ...(attachmentIds?.length ? { attachmentIds } : {}) },
        }),
      askAgent: (orgId, id, agentId) =>
        request<Issue>(`${org(orgId)}/issues/${enc(id)}/ask-agent`, { json: { agentId } }),
      conversation: (orgId, id) =>
        request<IssueConversationRef>(`${org(orgId)}/issues/${enc(id)}/conversation`, { method: "POST" }),
      fromMessage: (orgId, messageId) =>
        request<Issue & { created: boolean }>(`${org(orgId)}/messages/${enc(messageId)}/issue`, { json: {} }),
      columns: async (orgId) => (await request<{ columns: IssueColumn[] }>(`${org(orgId)}/issue-columns`)).columns,
      addColumn: async (orgId, input) =>
        (await request<{ columns: IssueColumn[] }>(`${org(orgId)}/issue-columns`, { json: input })).columns,
      updateColumn: async (orgId, columnId, patch) =>
        (
          await request<{ columns: IssueColumn[] }>(`${org(orgId)}/issue-columns/${enc(columnId)}`, {
            method: "PATCH",
            json: patch,
          })
        ).columns,
      deleteColumn: async (orgId, columnId, moveTo) =>
        (
          await request<{ columns: IssueColumn[] }>(`${org(orgId)}/issue-columns/${enc(columnId)}`, {
            method: "DELETE",
            query: { moveTo },
          })
        ).columns,
      projects: (orgId) => request<IssueProjects>(`${org(orgId)}/issue-projects`),
      createProject: (orgId, input) => request<IssueProject>(`${org(orgId)}/issue-projects`, { json: input }),
      updateProject: (orgId, projectId, patch) =>
        request<IssueProjectRef>(`${org(orgId)}/issue-projects/${enc(projectId)}`, { method: "PATCH", json: patch }),
      deleteProject: (orgId, projectId) =>
        request<void>(`${org(orgId)}/issue-projects/${enc(projectId)}`, { method: "DELETE" }),
    },
    dashboards: createDashboardsApi(request),
    kanban: createKanbanApi(request, files),
    marketplace: createMarketplaceApi(request),
    localApps: createLocalAppsApi(request),
    crm: createCrmApi(request, files),
    calibration: createCalibrationApi(request),
    cliMcps: createCliMcpsApi(request),
    media: {
      overview: (orgId) => request<MediaOverview>(`${org(orgId)}/media`),
      generations: async (orgId, mine) =>
        (
          await request<{ generations: MediaGenerationView[] }>(`${org(orgId)}/media/generations`, {
            query: mine ? { mine: "1" } : {},
          })
        ).generations,
      generation: async (orgId, id) =>
        (await request<{ generation: MediaGenerationView }>(`${org(orgId)}/media/generations/${enc(id)}`)).generation,
      uploadRef: async (orgId, file) => {
        const form = new FormData();
        form.append("file", file, file instanceof File ? file.name : "ref");
        return files.upload<MediaRef>(`${org(orgId)}/media/refs`, form);
      },
      driveRef: (orgId, artifactId) =>
        request<MediaRef & { name: string }>(`${org(orgId)}/media/refs/drive`, { json: { artifactId } }),
      quote: async (orgId, input) =>
        (await request<{ credits: number | null }>(`${org(orgId)}/media/quote`, { json: input })).credits,
      generate: (orgId, input) =>
        request<{ generation: MediaGenerationView; balance: number }>(`${org(orgId)}/media/generations`, {
          json: input,
        }),
      topup: (orgId, pack, returnTo) =>
        request<{ topup: MediaTopup; checkoutUrl: string }>(`${org(orgId)}/media/topups`, {
          json: { pack, ...(returnTo ? { returnTo } : {}) },
        }),
      topupStatus: (orgId, id) =>
        request<{ topup: MediaTopup; balance: number }>(`${org(orgId)}/media/topups/${enc(id)}`),
    },
    wallet: {
      view: (orgId) => request<WalletView>(`${org(orgId)}/wallet`),
      setService: (orgId, serviceId, on) =>
        request<WalletView>(`${org(orgId)}/wallet/services/${enc(serviceId)}`, { method: "PUT", json: { on } }),
      history: (orgId) => request<WalletHistory>(`${org(orgId)}/wallet/history`),
    },
    aiGovernance: {
      inventory: (orgId) => request<{ systems: AiSystemSummary[] }>(`${org(orgId)}/ai-governance/inventory`),
      system: (orgId, agentId) => request<AiSystemCard>(`${org(orgId)}/ai-governance/agents/${enc(agentId)}`),
      questionnaire: (orgId) => request<AiImpactQuestionnaire>(`${org(orgId)}/ai-governance/questionnaire`),
      assessments: (orgId, agentId) =>
        request<{ assessments: AiImpactAssessment[] }>(
          `${org(orgId)}/ai-governance/agents/${enc(agentId)}/assessments`,
        ),
      assess: (orgId, agentId, input) =>
        request<AiImpactAssessment>(`${org(orgId)}/ai-governance/agents/${enc(agentId)}/assessments`, {
          json: input,
        }),
      oversight: (orgId, months) =>
        request<AiHumanOversight>(`${org(orgId)}/ai-governance/oversight${months ? `?months=${months}` : ""}`),
      dataFlows: (orgId, months) =>
        request<AiProviderDataFlows>(`${org(orgId)}/ai-governance/data-flows${months ? `?months=${months}` : ""}`),
      reviews: (orgId) =>
        request<{ reviews: AccessReviewSummary[]; everyMonths: number }>(`${org(orgId)}/ai-governance/access-reviews`),
      openReview: (orgId) => request<AccessReviewSummary>(`${org(orgId)}/ai-governance/access-reviews`, { json: {} }),
      review: (orgId, reviewId) =>
        request<AccessReviewDetail>(`${org(orgId)}/ai-governance/access-reviews/${enc(reviewId)}`),
      closeReview: (orgId, reviewId) =>
        request<AccessReviewSummary>(`${org(orgId)}/ai-governance/access-reviews/${enc(reviewId)}/close`, {
          json: {},
        }),
      decide: (orgId, itemId, decision) =>
        request<AccessReviewItem>(`${org(orgId)}/ai-governance/access-review-items/${enc(itemId)}`, {
          method: "PUT",
          json: { decision },
        }),
      setCadence: (orgId, everyMonths) =>
        request<{ everyMonths: number }>(`${org(orgId)}/ai-governance/access-review-cadence`, {
          method: "PUT",
          json: { everyMonths },
        }),
      incidents: (orgId) => request<{ incidents: AiIncident[] }>(`${org(orgId)}/ai-governance/incidents`),
      fileIncident: (orgId, input) => request<AiIncident>(`${org(orgId)}/ai-governance/incidents`, { json: input }),
      updateIncident: (orgId, incidentId, input) =>
        request<AiIncident>(`${org(orgId)}/ai-governance/incidents/${enc(incidentId)}`, {
          method: "PATCH",
          json: input,
        }),
    },
    portal: {
      overview: (orgId) => request<PortalOverview>(`${org(orgId)}/portal`),
      board: (orgId, client) => request<PortalBoard>(`${org(orgId)}/portal/clients/${enc(client)}`),
      createCard: async (orgId, input) =>
        (await request<{ card: PortalCard }>(`${org(orgId)}/portal/cards`, { json: input })).card,
      updateCard: async (orgId, cardId, input) =>
        (
          await request<{ card: PortalCard }>(`${org(orgId)}/portal/cards/${enc(cardId)}`, {
            method: "PATCH",
            json: input,
          })
        ).card,
      deleteCard: (orgId, cardId) => request<void>(`${org(orgId)}/portal/cards/${enc(cardId)}`, { method: "DELETE" }),
      send: async (orgId, input) =>
        (await request<{ job: PortalJob }>(`${org(orgId)}/portal/send`, { json: input })).job,
      job: async (orgId, jobId) => (await request<{ job: PortalJob }>(`${org(orgId)}/portal/jobs/${enc(jobId)}`)).job,
      deleteItem: (orgId, client, itemId) =>
        request<void>(`${org(orgId)}/portal/clients/${enc(client)}/items/${enc(itemId)}`, { method: "DELETE" }),
      archiveItem: (orgId, client, itemId, reason) =>
        request<void>(`${org(orgId)}/portal/clients/${enc(client)}/items/${enc(itemId)}/archive`, {
          json: reason ? { reason } : {},
        }),
      restoreItem: (orgId, client, itemId) =>
        request<void>(`${org(orgId)}/portal/clients/${enc(client)}/items/${enc(itemId)}/restore`, { json: {} }),
      archived: (orgId, client) =>
        request<{ items: PortalArchivedItem[] }>(`${org(orgId)}/portal/clients/${enc(client)}/archived`),
      editItem: (orgId, client, itemId, edit) =>
        request<void>(`${org(orgId)}/portal/clients/${enc(client)}/items/${enc(itemId)}`, {
          method: "PATCH",
          json: edit,
        }),
      schedule: (orgId, client, itemId, scheduledFor) =>
        request<void>(`${org(orgId)}/portal/clients/${enc(client)}/items/${enc(itemId)}/schedule`, {
          json: { scheduledFor },
        }),
      approveForClient: (orgId, client, itemId, note) =>
        request<void>(`${org(orgId)}/portal/clients/${enc(client)}/items/${enc(itemId)}/approve`, {
          json: note ? { note } : {},
        }),
      plan: (orgId, client) => request<PortalPlan>(`${org(orgId)}/portal/clients/${enc(client)}/plan`),
      mine: (orgId) => request<PortalMine>(`${org(orgId)}/portal/mine`),
      pipeline: (orgId) => request<PortalPipeline>(`${org(orgId)}/portal/pipeline`),
      pictureUrl: (orgId, fileId) => `${base}${org(orgId)}/portal/pictures/${enc(fileId)}`,
      history: (orgId, client, itemId) =>
        request<PortalPostHistory>(`${org(orgId)}/portal/clients/${enc(client)}/items/${enc(itemId)}/history`),
      noteFileUrl: (orgId, noteId, fileId) => `${base}${org(orgId)}/portal/notes/${enc(noteId)}/files/${enc(fileId)}`,
      toSchedule: (orgId) => request<{ items: PortalItem[] }>(`${org(orgId)}/portal/to-schedule`),
      tasks: async (orgId) => (await request<{ tasks: PortalTaskRef[] }>(`${org(orgId)}/portal/tasks`)).tasks,
      createList: async (orgId, client, name, kind, week) =>
        (
          await request<{ list: PortalList }>(`${org(orgId)}/portal/clients/${enc(client)}/lists`, {
            json: { name, ...(kind ? { kind } : {}), ...(week ? { week } : {}) },
          })
        ).list,
      orderLists: async (orgId, client, ids) =>
        (
          await request<{ lists: PortalList[] }>(`${org(orgId)}/portal/clients/${enc(client)}/lists/order`, {
            method: "PUT",
            json: { ids },
          })
        ).lists,
      renameList: async (orgId, listId, name) =>
        (
          await request<{ list: PortalList }>(`${org(orgId)}/portal/lists/${enc(listId)}`, {
            method: "PATCH",
            json: { name },
          })
        ).list,
      setListWeek: async (orgId, listId, week) =>
        (
          await request<{ list: PortalList }>(`${org(orgId)}/portal/lists/${enc(listId)}`, {
            method: "PATCH",
            json: { week },
          })
        ).list,
      setListKind: async (orgId, listId, kind) =>
        (
          await request<{ list: PortalList }>(`${org(orgId)}/portal/lists/${enc(listId)}`, {
            method: "PATCH",
            json: { kind },
          })
        ).list,
      deleteList: (orgId, listId) => request<void>(`${org(orgId)}/portal/lists/${enc(listId)}`, { method: "DELETE" }),
      labels: async (orgId) => (await request<{ labels: PortalLabel[] }>(`${org(orgId)}/portal/labels`)).labels,
      createLabel: async (orgId, input) =>
        (await request<{ label: PortalLabel }>(`${org(orgId)}/portal/labels`, { json: input })).label,
      updateLabel: async (orgId, labelId, change) =>
        (
          await request<{ label: PortalLabel }>(`${org(orgId)}/portal/labels/${enc(labelId)}`, {
            method: "PATCH",
            json: change,
          })
        ).label,
      deleteLabel: (orgId, labelId) =>
        request<void>(`${org(orgId)}/portal/labels/${enc(labelId)}`, { method: "DELETE" }),
      setClientColor: (orgId, client, color) =>
        request<void>(`${org(orgId)}/portal/clients/${enc(client)}/color`, { method: "PUT", json: { color } }),
      clientSettings: (orgId) =>
        request<{ settings: { client: string; afterApprove: "portal" | "direct" }[] }>(
          `${org(orgId)}/portal/client-settings`,
        ),
      setAfterApprove: (orgId, client, afterApprove) =>
        request<void>(`${org(orgId)}/portal/clients/${enc(client)}/after-approve`, {
          method: "PUT",
          json: { afterApprove },
        }),
      setClientName: (orgId, client, name) =>
        request<{ name: string | null }>(`${org(orgId)}/portal/clients/${enc(client)}/name`, {
          method: "PUT",
          json: { name },
        }),
      setClientMode: (orgId, client, mode) =>
        request<{ mode: PortalBoardMode }>(`${org(orgId)}/portal/clients/${enc(client)}/mode`, {
          method: "PUT",
          json: { mode },
        }),
      makeClient: (orgId, input) =>
        request<{ client: string; name: string }>(`${org(orgId)}/portal/clients`, { method: "POST", json: input }),
      setClientHidden: (orgId, client, hidden) =>
        request<void>(`${org(orgId)}/portal/clients/${enc(client)}/hidden`, { method: "PUT", json: { hidden } }),
      setClientLogo: async (orgId, client, image) => {
        const path = `${org(orgId)}/portal/clients/${enc(client)}/logo`;
        if (image) await request<{ logo: string }>(path, { method: "PUT", json: image });
        else await request<void>(path, { method: "DELETE" });
      },
      addComment: async (orgId, cardId, text) =>
        (
          await request<{ card: PortalCard }>(`${org(orgId)}/portal/cards/${enc(cardId)}/comments`, {
            json: { text },
          })
        ).card,
      deleteComment: async (orgId, cardId, commentId) =>
        (
          await request<{ card: PortalCard }>(`${org(orgId)}/portal/cards/${enc(cardId)}/comments/${enc(commentId)}`, {
            method: "DELETE",
          })
        ).card,
      clients: async (orgId) => request<PortalClientsList>(`${org(orgId)}/portal-clients`),
      saveClient: async (orgId, client, input) =>
        (
          await request<{ client: PortalClientAccount }>(`${org(orgId)}/portal-clients/${enc(client)}`, {
            method: "PUT",
            json: input,
          })
        ).client,
      removeClient: async (orgId, client) => {
        await request(`${org(orgId)}/portal-clients/${enc(client)}`, { method: "DELETE" });
      },
      newClientLink: async (orgId, client) =>
        (
          await request<{ link: string }>(`${org(orgId)}/portal-clients/${enc(client)}/link`, {
            method: "POST",
            json: {},
          })
        ).link,
      revokeClientLink: async (orgId, client) => {
        await request(`${org(orgId)}/portal-clients/${enc(client)}/link`, { method: "DELETE" });
      },
      noticeSettings: async (orgId) =>
        request<{ number: string | null; numbers: PortalNoticeNumber[] }>(`${org(orgId)}/portal-notices`),
      setNoticeNumber: async (orgId, number) => {
        await request(`${org(orgId)}/portal-notices`, { method: "PUT", json: { number } });
      },
      markPublished: async (orgId, client, item, input = {}) => {
        await request(`${org(orgId)}/portal/clients/${enc(client)}/items/${enc(item)}/published`, {
          method: "POST",
          json: input,
        });
      },
    },
    live: createLiveApi(request, { upload: files.upload, base }),
    missions: ((): HttpApi["missions"] => {
      const one = (orgId: string, missionId: string) => `${org(orgId)}/missions/${enc(missionId)}`;
      return {
        list: (orgId, query = {}) =>
          request<MissionList>(`${org(orgId)}/missions`, {
            query: {
              status: query.status,
              channelId: query.channelId,
              agentId: query.agentId,
              q: query.q || undefined,
              limit: query.limit === undefined ? undefined : String(query.limit),
            },
          }),
        eligibleAgents: async (orgId) =>
          (await request<{ agents: MissionEligibleAgent[] }>(`${org(orgId)}/missions/eligible-agents`)).agents,
        taskOutput: (orgId, taskId, tail) =>
          request<TaskOutput>(`${org(orgId)}/tasks/${enc(taskId)}/output`, {
            query: { tail: tail === undefined ? undefined : String(tail) },
          }),
        joinRequests: async (orgId, missionId) =>
          (await request<{ requests: MissionJoinRequest[] }>(`${one(orgId, missionId)}/join-requests`)).requests,
        requestJoin: (orgId, missionId) =>
          request<MissionJoinRequest>(`${one(orgId, missionId)}/join-requests`, { json: {} }),
        decideJoin: (orgId, missionId, userId, outcome, role) =>
          request<MissionJoinRequest>(`${one(orgId, missionId)}/join-requests/${enc(userId)}/${outcome}`, {
            json: outcome === "accept" ? { role: role ?? "comment" } : {},
          }),
        create: (orgId, input) => request<Mission>(`${org(orgId)}/missions`, { json: input }),
        get: (orgId, missionId) => request<Mission>(one(orgId, missionId)),
        ofThread: (orgId, threadId) => request<Mission>(`${org(orgId)}/threads/${enc(threadId)}/mission`),
        threadTasks: async (orgId, threadId) =>
          (await request<{ tasks: MachineTask[] }>(`${org(orgId)}/threads/${enc(threadId)}/tasks`)).tasks,
        control: (orgId, missionId, action) =>
          request<Mission & { canceledTasks?: number }>(`${one(orgId, missionId)}/${action}`, { json: {} }),
        close: (orgId, missionId, input) => request<Mission>(`${one(orgId, missionId)}/close`, { json: input }),
        retryWorktree: (orgId, missionId) => request<Mission>(`${one(orgId, missionId)}/worktree/retry`, { json: {} }),
        message: (orgId, missionId, text) =>
          request<{ delivered: boolean; taskId?: string }>(`${one(orgId, missionId)}/messages`, { json: { text } }),
        participants: (orgId, missionId) => request<MissionParticipants>(`${one(orgId, missionId)}/participants`),
        setParticipant: (orgId, missionId, userId, role, existing) =>
          existing
            ? request<MissionParticipants>(`${one(orgId, missionId)}/participants/${enc(userId)}`, {
                method: "PATCH",
                json: { role },
              })
            : request<MissionParticipants>(`${one(orgId, missionId)}/participants`, { json: { userId, role } }),
        removeParticipant: (orgId, missionId, userId) =>
          request<void>(`${one(orgId, missionId)}/participants/${enc(userId)}`, { method: "DELETE" }),
        transfer: (orgId, missionId, input) =>
          request<Mission & { code?: string }>(`${one(orgId, missionId)}/transfer`, { json: input }),
        setMachine: (orgId, missionId, machineId, repoDir) =>
          request<Mission>(`${one(orgId, missionId)}/machine`, {
            method: "PUT",
            json: { machineId, ...(repoDir ? { repoDir } : {}) },
          }),
        setExecutor: (orgId, missionId, executor) =>
          request<Mission>(`${one(orgId, missionId)}/executor`, { method: "PUT", json: { executor } }),
        setCommandApproval: (orgId, missionId, commandApproval) =>
          request<{ commandApproval: CommandApproval }>(`${one(orgId, missionId)}/command-approval`, {
            method: "PUT",
            json: { commandApproval },
          }),
        settings: (orgId, missionId) => request<MissionSettings>(`${one(orgId, missionId)}/settings`),
        brain: (orgId, missionId) => request<MissionBrain>(`${one(orgId, missionId)}/brain`),
        setBrain: (orgId, missionId, input) =>
          request<MissionBrain>(`${one(orgId, missionId)}/brain`, { method: "PUT", json: input }),
        removeCommandRule: (orgId, missionId, ruleId) =>
          request<{ rules: MissionCommandRule[] }>(`${one(orgId, missionId)}/command-rules/${enc(ruleId)}`, {
            method: "DELETE",
          }),
        setResumeTasks: (orgId, missionId, resumeTasks) =>
          request<Mission>(one(orgId, missionId), { method: "PATCH", json: { resumeTasks } }),
        setAgentDefault: (orgId, agentId, commandApproval) =>
          request<{ commandApproval: CommandApproval }>(
            `${org(orgId)}/agents/${enc(agentId)}/mission-command-approval`,
            { method: "PUT", json: { commandApproval } },
          ),
        decisions: async (orgId, missionId) =>
          (await request<{ decisions: MissionDecision[] }>(`${one(orgId, missionId)}/decisions`)).decisions,
        commands: (orgId, missionId) =>
          request<{ commands: MissionCommand[]; rules: string[] }>(`${one(orgId, missionId)}/commands`),
        decideCommand: (orgId, missionId, commandId, decision) =>
          request<MissionCommand>(`${one(orgId, missionId)}/commands/${enc(commandId)}/decide`, {
            json: { decision },
          }),
        retryCommand: (orgId, missionId, input) =>
          request<{ rules: string[]; delivered: boolean }>(`${one(orgId, missionId)}/commands/retry`, {
            json: input,
          }),
        deliveries: (orgId, missionId) => request<MissionDelivery[]>(`${one(orgId, missionId)}/deliveries`),
        checkDelivery: (orgId, missionId, deliveryId, itemId, checked) =>
          request<MissionDelivery>(`${one(orgId, missionId)}/deliveries/${enc(deliveryId)}/checks/${enc(itemId)}`, {
            method: "PUT",
            json: { checked },
          }),
        acceptDelivery: (orgId, missionId, deliveryId, input) =>
          request<Mission>(`${one(orgId, missionId)}/deliveries/${enc(deliveryId)}/accept`, { json: input }),
        requestDeliveryChanges: (orgId, missionId, deliveryId, note) =>
          request<Mission>(`${one(orgId, missionId)}/deliveries/${enc(deliveryId)}/changes`, { json: { note } }),
        choose: (orgId, missionId, decisionId, option) =>
          request<MissionDecision>(`${one(orgId, missionId)}/decisions/${enc(decisionId)}/choose`, {
            json: { option },
          }),
        opinion: (orgId, missionId, decisionId, option) =>
          request<MissionDecision>(`${one(orgId, missionId)}/decisions/${enc(decisionId)}/opinion`, {
            json: { option },
          }),
        approveProvisional: async (orgId, missionId) =>
          (
            await request<{ decisions: MissionDecision[] }>(`${one(orgId, missionId)}/decisions/approve-provisional`, {
              json: {},
            })
          ).decisions,
        reviews: async (orgId, missionId) =>
          (await request<{ reviews: MissionReview[] }>(`${one(orgId, missionId)}/reviews`)).reviews,
        review: (orgId, missionId, reviewId, outcome, note) =>
          request<MissionReview>(`${one(orgId, missionId)}/reviews/${enc(reviewId)}/${outcome}`, {
            json: note ? { note } : {},
          }),
        suggestion: (orgId, missionId, messageId, outcome) =>
          request<{ messageId: string; status: "accepted" | "declined" }>(
            `${one(orgId, missionId)}/suggestions/${enc(messageId)}/${outcome}`,
            { json: {} },
          ),
        files: (orgId, missionId) => request<MissionFiles>(`${one(orgId, missionId)}/files`),
        summary: (orgId, missionId) => request<MissionSummary>(`${one(orgId, missionId)}/summary`),
        plan: (orgId, missionId) => request<MissionPlan>(`${one(orgId, missionId)}/plan`),
      };
    })(),
    routines: {
      list: async (orgId) => (await request<{ routines: Routine[] }>(`${org(orgId)}/routines`)).routines,
      parseSchedule: (orgId, phrase, timezone, options) =>
        request<ScheduleOrOnceParse>(`${org(orgId)}/routines/parse-schedule`, {
          json: { phrase, timezone, ...(options?.allowOnce ? { allowOnce: true } : {}) },
        }),
      create: (orgId, input) => request<Routine>(`${org(orgId)}/routines`, { json: input }),
      setActive: (orgId, id, active) =>
        request<Routine>(`${org(orgId)}/routines/${enc(id)}`, { method: "PATCH", json: { active } }),
      runNow: (orgId, id) => request<Routine>(`${org(orgId)}/routines/${enc(id)}/run`, { json: {} }),
      stop: (orgId, id) => request<Routine>(`${org(orgId)}/routines/${enc(id)}/stop`, { json: {} }),
      takeOver: (orgId, id) => request<Routine>(`${org(orgId)}/routines/${enc(id)}/take-over`, { json: {} }),
      continueUsage: (orgId, id) => request<Routine>(`${org(orgId)}/routines/${enc(id)}/continue`, { json: {} }),
      runs: async (orgId, id) => (await request<{ runs: RoutineRun[] }>(`${org(orgId)}/routines/${enc(id)}/runs`)).runs,
      parseRule: (orgId, phrase, timezone) =>
        request<RuleInfo>(`${org(orgId)}/routines/parse-rule`, { json: { phrase, ...(timezone ? { timezone } : {}) } }),
      describeRule: (orgId, rule) => request<RuleInfo>(`${org(orgId)}/routines/describe-rule`, { json: { rule } }),
      update: (orgId, id, patch) =>
        request<Routine>(`${org(orgId)}/routines/${enc(id)}`, { method: "PATCH", json: patch }),
      remove: (orgId, id) => request<void>(`${org(orgId)}/routines/${enc(id)}`, { method: "DELETE" }),
      duplicate: (orgId, id, name) =>
        request<Routine>(`${org(orgId)}/routines/${enc(id)}/duplicate`, { json: name ? { name } : {} }),
      hook: (orgId, id) => request<RoutineHook>(`${org(orgId)}/routines/${enc(id)}/hook`),
      newHookAddress: (orgId, id) =>
        request<RoutineHook>(`${org(orgId)}/routines/${enc(id)}/hook/address`, { json: {} }),
      newHookSecret: (orgId, id) =>
        request<{ secret: string; hook: RoutineHook }>(`${org(orgId)}/routines/${enc(id)}/hook/secret`, { json: {} }),
      removeHookSecret: (orgId, id) =>
        request<RoutineHook>(`${org(orgId)}/routines/${enc(id)}/hook/secret`, { method: "DELETE" }),
      mcpEvents: async (orgId, id) =>
        (await request<{ subscriptions: McpEventSubscription[] }>(`${org(orgId)}/routines/${enc(id)}/mcp-events`))
          .subscriptions,
      addMcpEvent: (orgId, id, input) =>
        request<McpEventSubscription>(`${org(orgId)}/routines/${enc(id)}/mcp-events`, { json: input }),
      updateMcpEvent: (orgId, id, subscriptionId, patch) =>
        request<McpEventSubscription>(`${org(orgId)}/routines/${enc(id)}/mcp-events/${enc(subscriptionId)}`, {
          method: "PATCH",
          json: patch,
        }),
      removeMcpEvent: (orgId, id, subscriptionId) =>
        request<void>(`${org(orgId)}/routines/${enc(id)}/mcp-events/${enc(subscriptionId)}`, { method: "DELETE" }),
      reconnectMcpEvent: (orgId, id, subscriptionId) =>
        request<McpEventSubscription>(`${org(orgId)}/routines/${enc(id)}/mcp-events/${enc(subscriptionId)}/reconnect`, {
          json: {},
        }),
      testHook: (orgId, id) =>
        request<{ runId: string | null; hook: RoutineHook }>(`${org(orgId)}/routines/${enc(id)}/hook/test`, {
          json: {},
        }),
      webhookSetup: (orgId, provider) => request<WebhookSetup>(`${org(orgId)}/webhooks/${enc(provider)}`),
      ensureWebhook: (orgId, provider) =>
        request<WebhookSetup>(`${org(orgId)}/webhooks/${enc(provider)}`, { method: "PUT", json: {} }),
      setWebhookSecret: (orgId, provider, secret) =>
        request<WebhookSetup>(`${org(orgId)}/webhooks/${enc(provider)}/secret`, { method: "PUT", json: { secret } }),
      addWebhookToRepo: (orgId, repo) =>
        request<WebhookSetup>(`${org(orgId)}/webhooks/github/repository`, { json: { repo } }),
      brain: (orgId, id) => request<RoutineBrain>(`${org(orgId)}/routines/${enc(id)}/brain`),
      setBrain: (orgId, id, input) =>
        request<RoutineBrain>(`${org(orgId)}/routines/${enc(id)}/brain`, { method: "PUT", json: input }),
      clearBrain: (orgId, id) => request<RoutineBrain>(`${org(orgId)}/routines/${enc(id)}/brain`, { method: "DELETE" }),
    },
    wiki: {
      tree: async (orgId) => (await request<{ pages: WikiPageSummary[] }>(`${org(orgId)}/wiki/pages`)).pages,
      get: (orgId, slug) => request<WikiPage>(`${org(orgId)}/wiki/pages/${enc(slug)}`),
      search: async (orgId, q) =>
        (await request<{ pages: WikiPageSummary[] }>(`${org(orgId)}/wiki/search`, { query: { q } })).pages,
      create: (orgId, input) => request<WikiPage>(`${org(orgId)}/wiki/pages`, { json: input }),
      update: (orgId, slug, input) =>
        request<WikiPage>(`${org(orgId)}/wiki/pages/${enc(slug)}`, { method: "PUT", json: input }),
      rename: (orgId, slug, title) =>
        request<WikiPage>(`${org(orgId)}/wiki/pages/${enc(slug)}/rename`, { json: { title } }),
      history: async (orgId, slug) =>
        (await request<{ versions: WikiVersion[] }>(`${org(orgId)}/wiki/pages/${enc(slug)}/history`)).versions,
      version: (orgId, slug, version) =>
        request<{ version: number; body: string }>(`${org(orgId)}/wiki/pages/${enc(slug)}/versions/${version}`),
      graph: (orgId) => request<WikiGraph>(`${org(orgId)}/wiki/graph`),
      move: (orgId, slug, folder) =>
        request<WikiPage>(`${org(orgId)}/wiki/pages/${enc(slug)}/move`, { json: { folder } }),
      lock: (orgId, slug, locked) =>
        request<WikiPage>(`${org(orgId)}/wiki/pages/${enc(slug)}/lock`, { json: { locked } }),
      pin: (orgId, slug, pinned) =>
        request<WikiPage>(`${org(orgId)}/wiki/pages/${enc(slug)}/pin`, { json: { pinned } }),
      audience: (orgId, slug, access) =>
        request<WikiPage>(`${org(orgId)}/wiki/pages/${enc(slug)}/audience`, { method: "PUT", json: access }),
      folderAudience: (orgId, folder) => request(`${org(orgId)}/wiki/folder-audience?folder=${enc(folder)}`),
      setFolderAudience: (orgId, folder, access) =>
        request(`${org(orgId)}/wiki/folder-audience`, { method: "PUT", json: { folder, ...access } }),
      remove: async (orgId, slug) => {
        await request<void>(`${org(orgId)}/wiki/pages/${enc(slug)}`, { method: "DELETE" });
      },
      removeMany: (orgId, target) => request(`${org(orgId)}/wiki/bulk/delete`, { json: target }),
      trash: async (orgId) =>
        (await request<{ pages: WikiPageSummary[] }>(`${org(orgId)}/wiki/pages`, { query: { deleted: "true" } })).pages,
      restoreMany: (orgId, ids) => request(`${org(orgId)}/wiki/trash/restore`, { json: { ids } }),
      purge: (orgId, ids) => request(`${org(orgId)}/wiki/trash/purge`, { json: ids ? { ids } : {} }),
      setAgents: (orgId, ids, agentIds) =>
        request(`${org(orgId)}/wiki/bulk/agents`, { method: "PUT", json: { ids, agentIds } }),
      context: (orgId, slug, on) =>
        request<WikiPage>(`${org(orgId)}/wiki/pages/${enc(slug)}/context`, { json: { on } }),
      reads: (orgId) => request<WikiTopRead[]>(`${org(orgId)}/wiki/reads`),
      import: (orgId, input) => request<WikiImportResult>(`${org(orgId)}/wiki/import`, { json: input }),
      githubNotes: (orgId, url) => files.blob(`${org(orgId)}/wiki/import/github?url=${enc(url)}`),
      append: (orgId, slug, input) =>
        request<WikiPage>(`${org(orgId)}/wiki/pages/${enc(slug)}/append`, { json: input }),
    },
    calendar: {
      range: (orgId, from, to) => request<CalendarRange>(`${org(orgId)}/calendar`, { query: { from, to } }),
      create: (orgId, input) => request<CalendarEvent>(`${org(orgId)}/calendar/events`, { json: input }),
      confirmProposal: (orgId, id) =>
        request<CalendarEvent>(`${org(orgId)}/calendar/proposals/${enc(id)}/confirm`, { json: {} }),
      dismissProposal: (orgId, id) =>
        request<void>(`${org(orgId)}/calendar/proposals/${enc(id)}/dismiss`, { json: {} }),
      respond: (orgId, id, status) =>
        request<CalendarEvent>(`${org(orgId)}/calendar/events/${enc(id)}/rsvp`, { json: { status } }),
      update: (orgId, id, patch, series) =>
        request<CalendarEvent>(`${org(orgId)}/calendar/events/${enc(id)}`, {
          method: "PATCH",
          json: { ...patch, ...(series ?? {}) },
        }),
      remove: (orgId, id, series) =>
        request<void>(`${org(orgId)}/calendar/events/${enc(id)}`, {
          method: "DELETE",
          ...(series ? { query: series } : {}),
        }),
    },
    customConnectors: {
      list: async (orgId, options) =>
        (await request<{ servers: CustomServer[] }>(`${org(orgId)}/connectors/custom${othersQuery(options)}`)).servers,
      connect: (orgId, input) => request<CustomConnectStart>(`${org(orgId)}/connectors/custom`, { json: input }),
      refresh: (orgId, serverId) =>
        request<CustomServer>(`${org(orgId)}/connectors/custom/${enc(serverId)}/refresh`, { json: {} }),
      saveTools: (orgId, serverId, input) =>
        request<CustomServer>(`${org(orgId)}/connectors/custom/${enc(serverId)}/tools`, {
          method: "PUT",
          json: input,
        }),
      disconnect: (orgId, serverId) =>
        request<void>(`${org(orgId)}/connectors/custom/${enc(serverId)}`, { method: "DELETE" }),
    },
    questions: {
      answer: (orgId, questionId, input) =>
        request<AgentQuestion>(`${org(orgId)}/questions/${enc(questionId)}/answer`, { json: input }),
      dismiss: (orgId, questionId) =>
        request<AgentQuestion>(`${org(orgId)}/questions/${enc(questionId)}/dismiss`, { json: {} }),
    },
    secrets: {
      get: (orgId, requestId) => request<SecretRequest>(`${org(orgId)}/secret-requests/${enc(requestId)}`),
      deliver: (orgId, requestId, box, vault) =>
        request<SecretRequest>(`${org(orgId)}/secret-requests/${enc(requestId)}/deliver`, {
          json: { box, ...(vault ? { vault } : {}) },
        }),
      decline: (orgId, requestId) =>
        request<SecretRequest>(`${org(orgId)}/secret-requests/${enc(requestId)}/decline`, { json: {} }),
      list: async (orgId, agentId) =>
        (await request<{ secrets: AgentSecret[] }>(`${org(orgId)}/agents/${enc(agentId)}/secrets`)).secrets,
      remove: (orgId, agentId, name, machineId) =>
        request<void>(
          `${org(orgId)}/agents/${enc(agentId)}/secrets/${enc(name)}${machineId ? `?machineId=${enc(machineId)}` : ""}`,
          { method: "DELETE" },
        ),
      saveToVault: (orgId, requestId, input) =>
        request<VaultItem>(`${org(orgId)}/secret-requests/${enc(requestId)}/vault`, { json: input }),
    },
    proposals: {
      list: async (orgId, filter) =>
        (
          await request<{ proposals: Proposal[] }>(
            `${org(orgId)}/proposals${filter?.ids ? `?ids=${enc(filter.ids.join(","))}` : ""}`,
          )
        ).proposals,
      accept: (orgId, id, text) =>
        request<Proposal>(`${org(orgId)}/proposals/${enc(id)}/accept`, { json: text === undefined ? {} : { text } }),
      refuse: (orgId, id) => request<Proposal>(`${org(orgId)}/proposals/${enc(id)}/refuse`, { json: {} }),
      ask: (orgId, id) => request<Proposal>(`${org(orgId)}/proposals/${enc(id)}/ask`, { json: {} }),
    },
    repositories: {
      get: async (orgId, agentId) =>
        (await request<{ repositories: string[] }>(`${org(orgId)}/agents/${enc(agentId)}/repositories`)).repositories,
      set: async (orgId, agentId, repositories) =>
        (
          await request<{ repositories: string[] }>(`${org(orgId)}/agents/${enc(agentId)}/repositories`, {
            method: "PUT",
            json: { repositories },
          })
        ).repositories,
      merge: async (orgId, agentId) =>
        (await request<{ repositories: string[] }>(`${org(orgId)}/agents/${enc(agentId)}/merge-repositories`))
          .repositories,
      setMerge: async (orgId, agentId, repositories) =>
        (
          await request<{ repositories: string[] }>(`${org(orgId)}/agents/${enc(agentId)}/merge-repositories`, {
            method: "PUT",
            json: { repositories },
          })
        ).repositories,
    },
    scopes: {
      get: async (orgId, agentId) =>
        (await request<{ scopes: ScopeGrant[] }>(`${org(orgId)}/agents/${enc(agentId)}/scopes`)).scopes,
      set: async (orgId, agentId, grants) =>
        (
          await request<{ scopes: ScopeGrant[] }>(`${org(orgId)}/agents/${enc(agentId)}/scopes`, {
            method: "PUT",
            json: { scopes: grants },
          })
        ).scopes,
    },
  } satisfies FeatureApiContract;
}

type SplitApiKeys = "system" | "account" | "push" | "orgs" | "agents" | "chat" | "dms" | "threads" | "notifications";
type FeatureApiContract = { [K in Exclude<SplitApiKeys, "dms">]: Partial<HttpApi[K]> } & Omit<HttpApi, SplitApiKeys>;
