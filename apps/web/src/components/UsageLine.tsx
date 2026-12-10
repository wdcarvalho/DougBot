import type { UsageSummary } from "@dougbot/client";
import { useConversationUsage } from "@dougbot/client";
import { formatInt, formatTokensShort } from "@dougbot/client/lib/format";
import { formatUsageUsd, usageDetail, usageHasData, usageLine } from "@dougbot/client/lib/usage";
import { cx, Icon, type IconName, Popover, Tip } from "@dougbot/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useOrg } from "@/components/org-context";
import "@/components/usage-line.css";

/** The whole detail behind a use line: input, output, the cache, every model and the price applied. */
function UsageTipBody({ usage, line, period }: { usage: UsageSummary; line: string; period?: "today" }) {
  const { t, i18n } = useTranslation();
  const parts = usageDetail(t, i18n.language, usage);
  return (
    <span className="usage-tip__body">
      {period && <span className="usage-tip__period">{t("usageSummary.today")}</span>}
      <span className="usage-tip__total">{line}</span>
      <span className="usage-tip__parts">
        {parts.map((part) => (
          <span key={`${part.label}:${part.value}`} className="usage-tip__part">
            <span className="usage-tip__label">{part.label}</span>
            <span className="usage-tip__value">{part.value}</span>
          </span>
        ))}
      </span>
      {usage.estimated && <span className="usage-tip__note">{t("usageViews.agent.estimateShort")}</span>}
    </span>
  );
}

/** One line of the composer's card: an icon, the field, and its value, the value aligned right. */
function UsageRow({ icon, label, value, title }: { icon: IconName; label: string; value: string; title?: string }) {
  return (
    <div className="usage-card__row">
      <Icon name={icon} size={16} className="usage-card__icon" />
      <span className="usage-card__label">{label}</span>
      <span className="usage-card__value" title={title}>
        {value}
      </span>
    </div>
  );
}

/**
 * The composer's card: the session's total as the headline, then consumption, model and rate in rows, each with its
 * icon and its value at the right. The headline is the sum of the rows; every token row carries its unit. The cost is
 * the exact one when the API recorded it, the list price marked "≈" on a plan, and no amount at all when the model has
 * no price. Nothing to show: the caller draws nothing (no line, no card).
 */
function UsageCard({ usage }: { usage: UsageSummary }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const tokens = (value: number) => t("usageViews.tokens", { tokens: formatInt(locale, value) });
  const total = t("usageViews.tokens", { tokens: formatTokensShort(t, locale, usage.tokens) });
  const money =
    usage.costUsd === null
      ? null
      : usage.estimated
        ? t("peopleUsage.meter.approx", { amount: formatUsageUsd(locale, usage.costUsd) })
        : formatUsageUsd(locale, usage.costUsd);
  const cache = usage.cacheReadTokens + usage.cacheWriteTokens;
  const price = usage.models.length === 1 ? usage.models[0]?.price : null;
  const cacheTitle = t("usageViews.cache.counts", {
    read: formatTokensShort(t, locale, usage.cacheReadTokens),
    written: formatTokensShort(t, locale, usage.cacheWriteTokens),
    fresh: formatTokensShort(t, locale, usage.inputTokens),
  });
  return (
    <div className="usage-card">
      <div className="usage-card__head">
        <span className="usage-card__eyebrow">{t("usageSummary.session")}</span>
        <span className="usage-card__hero">
          <b>{total}</b>
          {money && <span>{money}</span>}
        </span>
      </div>
      <div className="usage-card__section">
        <span className="usage-card__title">{t("usageSummary.consumption")}</span>
        <UsageRow icon="arrowDown" label={t("usageSummary.input")} value={tokens(usage.inputTokens)} />
        <UsageRow icon="arrowUp" label={t("usageSummary.output")} value={tokens(usage.outputTokens)} />
        {cache > 0 && (
          <UsageRow icon="database" label={t("usageViews.cache.title")} value={tokens(cache)} title={cacheTitle} />
        )}
      </div>
      {usage.models.length > 0 && (
        <div className="usage-card__section">
          <span className="usage-card__title">{t("usageViews.cache.byModel")}</span>
          {usage.models.map((model) => {
            // One model: the field row says "Model" and the model's own name; several: each name with its tokens.
            const short = model.model.split("/").pop() ?? model.model;
            const single = usage.models.length === 1;
            return (
              <UsageRow
                key={model.model}
                icon="layers"
                label={single ? t("usageViews.cache.byModel") : short}
                value={single ? short : tokens(model.tokens)}
                title={model.model}
              />
            );
          })}
        </div>
      )}
      {price && (
        <div className="usage-card__section">
          <span className="usage-card__title">{t("usageSummary.rate")}</span>
          <UsageRow icon="arrowDown" label={t("usageSummary.input")} value={formatUsageUsd(locale, price.input)} />
          <UsageRow icon="arrowUp" label={t("usageSummary.output")} value={formatUsageUsd(locale, price.output)} />
        </div>
      )}
      {price && (
        <div className="usage-card__foot">
          {usage.estimated
            ? [t("usageSummary.estimate"), t("usageSummary.perMillion")].join(" · ")
            : t("usageSummary.perMillion")}
        </div>
      )}
    </div>
  );
}

/**
 * A conversation's use, one quiet line: "12,4 mil tokens · ≈ US$ 0,04". Opening it (a resting pointer, the keys'
 * focus, a tap or a long press) shows input, output, the cache, every model and the price that amount came from.
 * Nothing to show (no call, an older server): no line, no empty space.
 */
export function UsageLine({
  usage,
  className,
  compact = false,
  period,
}: {
  usage?: UsageSummary | null;
  className?: string;
  /** Only the tokens in the line (a narrow header); the tip keeps the amount and the detail. */
  compact?: boolean;
  /** The window the amount covers, when it isn't the conversation since it began ("today" for a sidebar section). */
  period?: "today";
}) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);
  const line = usageLine(t, i18n.language, usage);
  if (!line || !usageHasData(usage)) return null;
  const shown = compact ? t("usageViews.tokens", { tokens: formatTokensShort(t, i18n.language, usage.tokens) }) : line;
  return (
    <Tip
      button
      open={open}
      look="ac-msg__tip usage-tip"
      align="end"
      tip={<UsageTipBody usage={usage} line={line} period={period} />}
    >
      <button
        type="button"
        className={cx("usage-line", className)}
        aria-label={period ? `${t("usageSummary.today")}: ${line}` : line}
        onClick={() => setOpen((was) => !was)}
      >
        {shown}
      </button>
    </Tip>
  );
}

/** The tokens of a section, quiet, inside its own control (a sidebar tab): the tip has the amount and the detail. */
export function UsageBadge({
  usage,
  period,
  className,
}: {
  usage?: UsageSummary | null;
  period?: "today";
  className?: string;
}) {
  const { t, i18n } = useTranslation();
  const line = usageLine(t, i18n.language, usage);
  if (!line || !usageHasData(usage)) return null;
  return (
    <Tip look="ac-msg__tip usage-tip" align="end" tip={<UsageTipBody usage={usage} line={line} period={period} />}>
      <span className={cx("usage-badge", className)}>{formatTokensShort(t, i18n.language, usage.tokens)}</span>
    </Tip>
  );
}

/**
 * The conversation's use as system chrome, at the composer's foot: a small line the person opens for the detail. It is
 * not part of the conversation's content: the same size and tone as the composer's hint, no plate, no icon of its own
 * beyond a quiet caret. A click, Enter or Space opens the popover above it; Esc or a click outside closes it.
 */
export function ComposerUsage({
  channelId,
  threadId,
  className,
  enabled = true,
}: {
  channelId: string;
  threadId?: string | null;
  className?: string;
  enabled?: boolean;
}) {
  const { org } = useOrg();
  const { t, i18n } = useTranslation();
  const { data } = useConversationUsage(org.id, channelId, threadId, { enabled });
  const line = usageLine(t, i18n.language, data);
  if (!line || !usageHasData(data)) return null;
  return (
    <div className={cx("composer-usage", className)}>
      <Popover
        side="top"
        align="end"
        label={t("usageSummary.session")}
        className="composer-usage__pop"
        trigger={
          <button
            type="button"
            className="composer-usage__trigger"
            title={line}
            aria-label={`${t("usageSummary.session")}: ${line}`}
          >
            <span className="composer-usage__line">{line}</span>
            <Icon name="chevronUp" size={14} className="composer-usage__chev" />
          </button>
        }
      >
        <UsageCard usage={data} />
      </Popover>
    </div>
  );
}

/** A task's or an ended task's use, as the task manager already carries it. */
export function TaskUsage({ usage, className }: { usage?: UsageSummary | null; className?: string }) {
  return usageHasData(usage) ? <UsageLine usage={usage} className={className} /> : null;
}
