import type { ConversationSession, LateReply, Message } from "@dougbot/client";
import {
  sessionOfRun,
  sessionTitle,
  useApi,
  useBotsUsage,
  useCurrentSession,
  useMessages,
  usePhoneCallReadiness,
  useReopenSession,
  useRequestPhoneCall,
  useSessionMessages,
  useSessions,
  useStartSession,
} from "@dougbot/client";
import { errorText } from "@dougbot/client/lib/errors";
import { serverBody } from "@dougbot/client/lib/message-body";
import { sessionFresh } from "@dougbot/client/lib/session-fresh";
import { usageLine } from "@dougbot/client/lib/usage";
import {
  Alert,
  Button,
  Dialog,
  DialogBody,
  DialogFooter,
  Field,
  Icon,
  Input,
  Menu,
  MenuItem,
  MenuSeparator,
  Textarea,
} from "@dougbot/ui";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { useDirectory } from "@/hooks/useDirectory";
import { useToast } from "@/lib/toast";
import { MeetingJoinDialog } from "@/meetings/MeetingJoinDialog";
import { useOrg } from "./org-context";

/**
 * The conversation's glass pill at the header's right end (docs/adr/doug-0055-redesign-vidro.md), as in a chat app: the
 * pencil starts a new session (docs/adr/doug-0056-conversation-sessions.md) and "···" holds the earlier sessions and the
 * Doug's phone calls ("Me ligue", "Ligar para alguém"), then whatever the header adds (`more`).
 */
export function ConversationPill({
  channelId,
  more,
  sessions = true,
  phoneCalls = true,
}: {
  channelId: string;
  more?: ReactNode;
  /**
   * The pencil and "Sessões anteriores": a person's conversation with a reachable agent only. Person-to-person chats
   * have no sessions, and a group is everyone's (the owner, 25 November 2026).
   */
  sessions?: boolean;
  /**
   * "Me ligue" and "Ligar para alguém": Doug's phone calls, offered only in conversations with a reachable agent
   * (docs/adr/doug-0035-phone-calls.md).
   */
  phoneCalls?: boolean;
}) {
  const { t } = useTranslation();
  const api = useApi();
  const { org } = useOrg();
  const toast = useToast();
  const start = useStartSession(org.id, channelId);
  const current = useCurrentSession(org.id, sessions ? channelId : null);
  const [open, setOpen] = useState<"sessions" | "me" | "other" | "meeting" | null>(null);
  const meetingAvailable = useQuery({
    queryKey: ["meetings", org.id, "status"],
    enabled: phoneCalls && Boolean(api.meetings),
    queryFn: () => api.meetings!.status(org.id),
    staleTime: 60_000,
  }).data?.available;
  // Empty while nothing was said since it started: the conversation's own messages say so the moment one arrives (the
  // sessions list is read once and kept a while), so the pencil comes back without a reload.
  const loaded = useMessages(org.id, channelId).data;
  const fresh = sessionFresh(current, loaded);
  return (
    <div className="vd-convpill">
      {sessions && (
        <button
          type="button"
          className="vd-convpill__btn vd-convpill__btn--new"
          aria-label={t("places.session.new")}
          title={t("places.session.new")}
          disabled={start.isPending || fresh}
          onClick={() =>
            start.mutate(undefined, {
              onSuccess: () => {
                toast.show(t("places.session.started"), "info");
                document.querySelector<HTMLTextAreaElement>(".ac-composer textarea")?.focus();
              },
              onError: (e) => toast.show(errorText(t, e), "error"),
            })
          }
        >
          <Icon name="edit" size={18} />
        </button>
      )}
      <Menu
        align="end"
        label={t("places.session.more")}
        trigger={
          <button
            type="button"
            className="vd-convpill__btn"
            aria-label={t("places.session.more")}
            title={t("places.session.more")}
          >
            <Icon name="more" size={18} />
          </button>
        }
      >
        {sessions && (
          <MenuItem icon="clock" onSelect={() => setOpen("sessions")}>
            {t("places.session.earlier")}
          </MenuItem>
        )}
        {sessions && phoneCalls && <MenuSeparator />}
        {phoneCalls && (
          <>
            <MenuItem icon="phone" onSelect={() => setOpen("me")}>
              {t("places.call.me")}
            </MenuItem>
            <MenuItem icon="phone" onSelect={() => setOpen("other")}>
              {t("places.call.other")}
            </MenuItem>
            {meetingAvailable && (
              <MenuItem icon="sound" onSelect={() => setOpen("meeting")}>
                Entrar em reunião (Meet / Teams)
              </MenuItem>
            )}
          </>
        )}
        {(sessions || phoneCalls) && more && <MenuSeparator />}
        {more}
      </Menu>
      {sessions && open === "sessions" && <SessionsDialog channelId={channelId} onClose={() => setOpen(null)} />}
      {phoneCalls && (open === "me" || open === "other") && (
        <PhoneCallDialog target={open} channelId={channelId} onClose={() => setOpen(null)} />
      )}
      {phoneCalls && meetingAvailable && open === "meeting" && (
        <MeetingJoinDialog channelId={channelId} onClose={() => setOpen(null)} />
      )}
    </div>
  );
}

const when = (iso: string, locale: string) =>
  new Date(iso).toLocaleString(locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/**
 * "Sessões anteriores": each with its title and date; one opens read-only, with "Continuar esta sessão". `open`: a
 * late reply's line opens the session its run started in, at that reply (`sessionOfRun`).
 */
export function SessionsDialog({
  channelId,
  onClose,
  open,
}: {
  channelId: string;
  onClose: () => void;
  open?: { runId: string; messageId: string };
}) {
  const { t, i18n } = useTranslation();
  const { org } = useOrg();
  const sessions = useSessions(org.id, channelId);
  const bots = useBotsUsage(org.id, channelId);
  const earlier = (sessions.data ?? []).filter((s) => !s.current);
  const [chosen, setPicked] = useState<ConversationSession | null>(null);
  const home = open ? sessionOfRun(sessions.data ?? [], open.runId) : null;
  const opened = home ? (earlier.find((s) => s.id === home.id) ?? null) : null;
  const picked = chosen ?? opened;
  return (
    <Dialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={picked ? (sessionTitle(picked) ?? t("places.session.untitled")) : t("places.session.earlier")}
      closeLabel={t("common.close")}
      width={520}
    >
      {picked ? (
        <SessionView
          channelId={channelId}
          session={picked}
          focusId={picked === opened ? open?.messageId : undefined}
          onBack={() => (picked === opened && !chosen ? onClose() : setPicked(null))}
          onDone={onClose}
        />
      ) : (
        <DialogBody>
          {bots.data && bots.data.bots.length > 0 && (
            <div className="vd-bots">
              {bots.data.bots.map((bot) => {
                const amount = usageLine(t, i18n.language, bot.usage);
                return amount ? (
                  <p key={bot.agentId} className="vd-bots__line">
                    <b>{bot.name}</b> · {amount} · {t("usageSummary.last7Days")}
                  </p>
                ) : null;
              })}
            </div>
          )}
          {sessions.isLoading ? null : earlier.length === 0 ? (
            <p className="vd-muted">{t("places.session.none")}</p>
          ) : (
            <ul className="vd-sessions">
              {earlier.map((s) => (
                <li key={s.id ?? "first"}>
                  <button type="button" className="vd-sessions__row" onClick={() => setPicked(s)}>
                    <span className="vd-sessions__title">{sessionTitle(s) ?? t("places.session.untitled")}</span>
                    <span className="vd-sessions__meta">
                      {when(s.startedAt, i18n.language)} · {t("places.session.messages", { count: s.messages })}
                    </span>
                    {s.summary?.status === "done" && s.summary.text && (
                      <span className="vd-sessions__summary">{s.summary.text}</span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </DialogBody>
      )}
    </Dialog>
  );
}

function SessionView({
  channelId,
  session,
  focusId,
  onBack,
  onDone,
}: {
  channelId: string;
  session: ConversationSession;
  /** A message to open at (a late reply's "Ver"), marked while it is in view. */
  focusId?: string;
  onBack: () => void;
  onDone: () => void;
}) {
  const { t, i18n } = useTranslation();
  const { org } = useOrg();
  const dir = useDirectory(org.id);
  const toast = useToast();
  const messages = useSessionMessages(org.id, channelId, session.id ?? "first");
  const reopen = useReopenSession(org.id, channelId);
  const who = (m: Message) => dir.authorName(m.author);
  return (
    <>
      <DialogBody>
        <SessionSummaryCard session={session} />
        {session.summary?.status === "done" && session.summary.text && (
          <h3 className="vd-sessionview__heading">{t("places.session.messagesTitle")}</h3>
        )}
        <ol className="vd-sessionview">
          {(messages.data ?? []).map((m) => (
            <li
              key={m.id}
              className="vd-sessionview__msg"
              data-focus={m.id === focusId || undefined}
              ref={m.id === focusId ? (el) => el?.scrollIntoView({ block: "center" }) : undefined}
            >
              <b>{who(m)}</b>
              <span>{serverBody(t, m.body, m.meta, i18n.language)}</span>
            </li>
          ))}
        </ol>
      </DialogBody>
      <DialogFooter>
        <Button variant="ghost" onClick={onBack}>
          {t("common.back")}
        </Button>
        <Button
          variant="primary"
          loading={reopen.isPending}
          onClick={() =>
            reopen.mutate(session.id, {
              onSuccess: () => {
                toast.show(t("places.session.reopened"), "info");
                onDone();
              },
              onError: (e) => toast.show(errorText(t, e), "error"),
            })
          }
        >
          {t("places.session.continue")}
        </Button>
      </DialogFooter>
    </>
  );
}

/**
 * What a closed session left (docs/adr/doug-0056-conversation-sessions.md, addendum 2026-11-21): its summary, what
 * was decided, what is still open and its files; "Escrevendo o resumo…" while the job writes it, and one quiet line
 * when it couldn't (the job keeps trying, and the summary replaces the line once written).
 */
export function SessionSummaryCard({ session }: { session: ConversationSession }) {
  const { t } = useTranslation();
  const summary = session.summary;
  if (!summary || summary.status === "empty") return null;
  if (summary.status === "pending") return <p className="vd-muted vd-sessionsum">{t("places.session.summarizing")}</p>;
  if (summary.status === "failed" || !summary.text)
    return <p className="vd-muted vd-sessionsum">{t("places.session.summaryFailed")}</p>;
  const lists: [string, string[]][] = [
    [t("places.session.decided"), summary.decisions],
    [t("places.session.stillOpen"), summary.openItems],
    [t("places.session.files"), summary.files],
  ];
  return (
    <div className="vd-sessionsum vd-card">
      <p>{summary.text}</p>
      {lists.map(([label, items]) =>
        items.length > 0 ? (
          <div key={label} className="vd-sessionsum__list">
            <b>{label}</b>
            <ul>
              {items.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        ) : null,
      )}
    </div>
  );
}

/**
 * A run that stayed in the session before answered after the pencil (docs/adr/doug-0056-conversation-sessions.md,
 * addendum 2026-11-22): its reply is that session's, so here one quiet line says so, once per run, and "Ver" opens that
 * session at the reply.
 */
export function LateReplyLine({ channelId, late }: { channelId: string; late: LateReply }) {
  const { t } = useTranslation();
  const { org } = useOrg();
  const dir = useDirectory(org.id);
  const [open, setOpen] = useState(false);
  const name = dir.authorName({ type: "agent", id: late.agentId });
  return (
    <div className="vd-sessionline vd-sessionline--late" role="note">
      <span className="vd-sessionline__who">
        {t("places.session.lateReply", { name })}
        {" · "}
        <button type="button" className="vd-sessionline__open" onClick={() => setOpen(true)}>
          {t("places.session.lateReplyOpen")}
        </button>
      </span>
      {open && (
        <SessionsDialog
          channelId={channelId}
          open={{ runId: late.runId, messageId: late.messageId }}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}

/**
 * The quiet line at the top of a session someone started with the pencil: who started it (in a channel it is
 * everyone's) and that the agents start fresh with their memory.
 */
export function SessionStartLine({ session, meId }: { session: ConversationSession; meId: string }) {
  const { t, i18n } = useTranslation();
  const by = session.startedBy;
  return (
    <div className="vd-sessionline" role="note">
      <span className="vd-sessionline__who">
        {by?.id === meId
          ? t("places.session.startedByYou")
          : by?.name
            ? t("places.session.startedBy", { name: by.name })
            : t("places.session.new")}
        {" · "}
        {when(session.startedAt, i18n.language)}
      </span>
      <span className="vd-sessionline__note">{t("places.session.startedNote")}</span>
    </div>
  );
}

/**
 * "Me ligue" / "Ligar para alguém": the Doug calls, through the workspace's phone rules. My number is asked once and
 * kept; with no line, the setup card (one tap to Settings › Voz for an owner, who to ask for anyone else).
 */
export function PhoneCallDialog({
  target,
  channelId,
  onClose,
}: {
  target: "me" | "other";
  channelId?: string;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { org } = useOrg();
  const navigate = useNavigate();
  const ready = usePhoneCallReadiness(org.id);
  const request = useRequestPhoneCall(org.id);
  const [to, setTo] = useState("");
  const [name, setName] = useState("");
  const [about, setAbout] = useState("");
  const state = ready.data?.state;
  const myNumber = ready.data?.myNumber ?? null;
  const needsNumber = target === "other" || !myNumber;
  const canCall = state === "ready" && (!needsNumber || to.trim()) && (target === "me" || about.trim());
  const call = () =>
    request.mutate(
      {
        target,
        to: needsNumber ? to : null,
        name: target === "other" ? name || null : null,
        about: about || null,
        channelId: channelId ?? null,
      },
      {
        onSuccess: (r) => {
          onClose();
          if (r.channelId !== channelId)
            void navigate({ to: "/org/$orgId/c/$channelId", params: { orgId: org.id, channelId: r.channelId } });
        },
      },
    );
  return (
    <Dialog
      open
      onOpenChange={(o) => !o && onClose()}
      title={target === "me" ? t("places.call.me") : t("places.call.other")}
      closeLabel={t("common.close")}
      width={460}
    >
      <DialogBody>
        {state === "no_line" ? (
          <div className="vd-setup vd-card">
            <Icon name="phone" size={20} />
            <div>
              <b>{t("places.call.noLineTitle")}</b>
              <p>{ready.data?.canSetUp ? t("places.call.noLineOwner") : t("places.call.noLineMember")}</p>
            </div>
          </div>
        ) : state === "not_allowed" ? (
          <Alert tone="neutral">{t("places.call.notAllowed")}</Alert>
        ) : (
          <div className="ac-form">
            {target === "me" && myNumber && <p className="vd-muted">{t("places.call.toMine", { number: myNumber })}</p>}
            {needsNumber && (
              <Field
                label={target === "me" ? t("places.call.myNumber") : t("places.call.number")}
                example={target === "me" ? t("places.call.myNumberHint") : "+55 11 99999-8888"}
              >
                <Input
                  type="tel"
                  value={to}
                  autoComplete="tel"
                  placeholder="+55 11 99999-8888"
                  onChange={(e) => setTo(e.target.value)}
                />
              </Field>
            )}
            {target === "other" && (
              <Field label={t("places.call.name")}>
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </Field>
            )}
            <Field label={target === "me" ? t("places.call.aboutMine") : t("places.call.about")}>
              <Textarea value={about} rows={3} onChange={(e) => setAbout(e.target.value)} />
            </Field>
            {target === "other" && ready.data?.myNumber && ready.data.myNumberVerified && ready.data.useMyNumber && (
              <p className="vd-muted" style={{ fontSize: "12.5px", margin: 0 }}>
                {to
                  .trim()
                  .replace(/[\s().-]/g, "")
                  .startsWith("+55")
                  ? t("places.call.callerIdBrazil", { line: ready.data.fromNumber || "Doug" })
                  : t("places.call.callerIdMine", { number: ready.data.myNumber })}
              </p>
            )}
            {request.error && <Alert tone="danger">{errorText(t, request.error)}</Alert>}
          </div>
        )}
      </DialogBody>
      <DialogFooter>
        <Button onClick={onClose}>{t("common.cancel")}</Button>
        {state === "no_line" && ready.data?.canSetUp ? (
          <Button
            variant="primary"
            onClick={() => {
              onClose();
              void navigate({ to: "/org/$orgId/settings/$section", params: { orgId: org.id, section: "voice" } });
            }}
          >
            {t("places.call.setUp")}
          </Button>
        ) : (
          state === "ready" && (
            <Button variant="primary" disabled={!canCall} loading={request.isPending} onClick={call}>
              <Icon name="phone" size={16} />
              {t("places.call.go")}
            </Button>
          )
        )}
      </DialogFooter>
    </Dialog>
  );
}
