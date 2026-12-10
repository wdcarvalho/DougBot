import type { TFunction } from "i18next";
import type { UsageModelShare, UsageSummary } from "../api/types";
import { formatTokensShort, shortModel } from "./format";

/**
 * One conversation's, task's or sidebar section's use in words: "12,4 mil tokens · ≈ US$ 0,04". The apps keep it
 * quiet (a line in the header, a row in a card) and open the whole detail on a tip. A plan's amount is a list price,
 * so it always carries "≈"; an API call's is the real cost. No token, no line.
 */

/** An amount with enough decimals to be true: a 0.0026 run shows 0,0026, not 0,003. */
export function formatUsageUsd(locale: string, value: number): string {
  const digits = value >= 0.01 ? 2 : 4;
  // A cost under half the smallest shown unit would print as a zero: show the unit instead, never "$0.0000".
  const shown = value > 0 && value < 0.00005 ? 0.0001 : value;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(shown);
}

export const usageHasData = (usage: UsageSummary | null | undefined): usage is UsageSummary =>
  Boolean(usage && usage.tokens > 0);

/** "12,4 mil tokens · US$ 0,04", or only the tokens when no model has a price (or money isn't the viewer's to see). */
export function usageLine(t: TFunction, locale: string, usage: UsageSummary | null | undefined): string | null {
  if (!usageHasData(usage)) return null;
  const tokens = t("usageViews.tokens", { tokens: formatTokensShort(t, locale, usage.tokens) });
  const money = usageMoney(t, locale, usage);
  return money ? `${tokens} · ${money}` : tokens;
}

/** The money part alone: "≈ US$ 0,04" on a plan, "US$ 0,04" on the API, null when no model has a price. */
export function usageMoney(t: TFunction, locale: string, usage: UsageSummary | null | undefined): string | null {
  if (!usage || usage.costUsd === null) return null;
  const amount = formatUsageUsd(locale, usage.costUsd);
  return usage.estimated ? t("peopleUsage.meter.approx", { amount }) : amount;
}

/** One model's tokens and amount: "7.619 tokens · ≈ US$ 0,0005". */
export function usageModelAmount(t: TFunction, locale: string, model: UsageModelShare): string {
  const tokens = t("usageViews.tokens", { tokens: formatTokensShort(t, locale, model.tokens) });
  const money =
    model.costUsd === null
      ? null
      : model.plan
        ? t("peopleUsage.meter.approx", { amount: formatUsageUsd(locale, model.costUsd) })
        : formatUsageUsd(locale, model.costUsd);
  return [tokens, money].filter(Boolean).join(" · ");
}

/** "Entrada US$ 0,07 · Saída US$ 0,28 por milhão de tokens", the applied list price, or null. */
export function usagePriceLine(t: TFunction, model: Pick<UsageModelShare, "price">, locale = "en-US"): string | null {
  if (!model.price) return null;
  return t("usageSummary.price", {
    input: formatUsageUsd(locale, model.price.input),
    output: formatUsageUsd(locale, model.price.output),
  });
}

export interface UsageDetailPart {
  label: string;
  value: string;
}

/**
 * The detail behind a usage line: input and output, the cache when it was used, then every model with its tokens and
 * amount and, under it, the list price that amount came from. A plan's amounts are marked as an estimate.
 */
export function usageDetail(
  t: TFunction,
  locale: string,
  usage: UsageSummary | null | undefined,
  options: { shortModel?: (model: string) => string } = {},
): UsageDetailPart[] {
  if (!usageHasData(usage)) return [];
  const parts: UsageDetailPart[] = [
    { label: t("usageSummary.input"), value: formatTokensShort(t, locale, usage.inputTokens) },
    { label: t("usageSummary.output"), value: formatTokensShort(t, locale, usage.outputTokens) },
  ];
  if (usage.cacheReadTokens > 0 || usage.cacheWriteTokens > 0)
    parts.push({
      label: t("usageViews.cache.title"),
      value: t("usageViews.cache.counts", {
        read: formatTokensShort(t, locale, usage.cacheReadTokens),
        written: formatTokensShort(t, locale, usage.cacheWriteTokens),
        fresh: formatTokensShort(t, locale, usage.inputTokens),
      }),
    });
  const models = usage.models.map((model) => {
    const price = usagePriceLine(t, model, locale);
    return {
      label: (options.shortModel ?? shortModel)(model.model),
      value: [usageModelAmount(t, locale, model), price].filter(Boolean).join(" — "),
    };
  });
  return [...parts, ...models];
}
