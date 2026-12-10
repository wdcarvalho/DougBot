/*
 * The lab's session tabs in a conversation's header (docs/adr/doug-0045-simple-mode.md, addendum 2026-11-26), on
 * production's conversation sessions (docs/adr/doug-0056-conversation-sessions.md): the current session as a tab
 * with its title, "+" that starts a new one in one click (the agent starts fresh, a computer brain on a new CLI
 * session), and "⌄" listing the earlier ones, each reopened on a click. The tab's "×" closes the current session and
 * goes back to the one before it (a reopen of the latest earlier one: nothing is deleted, the closed one stays listed
 * while it has anything; an empty one is left out of the list). A server without sessions shows none of it.
 */
import { useBotsUsage, useMessages, useReopenSession, useSessions, useStartSession } from "@dougbot/client";
import { formatShortDate } from "@dougbot/client/lib/format";
import { sessionFresh } from "@dougbot/client/lib/session-fresh";
import { usageLine } from "@dougbot/client/lib/usage";
import { Icon, Menu, MenuItem } from "@dougbot/ui";
import { useTranslation } from "react-i18next";
import { useApi } from "@/api/context";
import { useOrg } from "../org-context";

export function SessionTabs({ channelId, name }: { channelId: string; name: string }) {
  const { t, i18n } = useTranslation();
  const { org } = useOrg();
  const api = useApi();
  const sessions = useSessions(org.id, channelId);
  const bots = useBotsUsage(org.id, channelId);
  const loaded = useMessages(org.id, channelId, true).data;
  const start = useStartSession(org.id, channelId);
  const reopen = useReopenSession(org.id, channelId);
  if (!api.sessions) return null;
  const list = sessions.data ?? [];
  const current = list.find((s) => s.current) ?? null;
  // An empty session someone closed is no place to go back to.
  const others = list.filter((s) => !s.current && (s.messages > 0 || s.spans.length > 0));
  const previous = others[0] ?? null;
  const fresh = sessionFresh(current, loaded);
  const title = (s: { title: string | null; id: string | null }) =>
    s.title?.trim() || (s.id === null ? t("lab.sessionFirst") : t("lab.sessionUntitled"));
  const currentTitle = current ? (fresh ? t("lab.sessionNew") : title(current)) : t("lab.sessionFirst");
  const newLabel = t("lab.sessionNewWith", { name });
  return (
    <div className="lab-sessions">
      <span className="lab-sessions__tab" title={currentTitle} aria-current="true">
        <Icon name="thread" size={16} />
        <span className="lab-sessions__title">{currentTitle}</span>
        {previous && (
          <button
            type="button"
            className="lab-sessions__close"
            aria-label={t("lab.sessionClose")}
            title={t("lab.sessionClose")}
            disabled={reopen.isPending}
            onClick={() => reopen.mutate(previous.id)}
          >
            <Icon name="close" size={14} />
          </button>
        )}
      </span>
      <button
        type="button"
        className="lab-sessions__btn"
        aria-label={newLabel}
        title={fresh ? t("lab.sessionAlreadyNew") : newLabel}
        disabled={fresh || start.isPending}
        onClick={() => start.mutate()}
      >
        <Icon name="plus" size={18} />
      </button>
      {others.length > 0 && (
        <Menu
          align="start"
          label={t("lab.sessions")}
          trigger={
            <button
              type="button"
              className="lab-sessions__btn"
              aria-label={t("lab.sessions")}
              title={t("lab.sessions")}
            >
              <Icon name="chevronDown" size={18} />
            </button>
          }
        >
          {bots.data?.bots.map((bot) => {
            const amount = usageLine(t, i18n.language, bot.usage);
            return amount ? (
              <div key={bot.agentId} className="lab-sessions__bot">
                <b>{bot.name}</b> · {amount} · {t("usageSummary.last7Days")}
              </div>
            ) : null;
          })}
          {others.map((s) => (
            <MenuItem
              key={s.id ?? "first"}
              icon="thread"
              description={formatShortDate(i18n.language, s.startedAt)}
              onSelect={() => reopen.mutate(s.id)}
            >
              {title(s)}
            </MenuItem>
          ))}
        </Menu>
      )}
    </div>
  );
}
