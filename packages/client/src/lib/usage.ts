import type { TFunction } from "i18next";
import type { UsageModelShare, UsageSummary } from "../api/types";
import { formatTokensShort, shortModel } from "./format";

/**
 * One conversation's, task's or sidebar section's use in words: "12,4 mil tokens · ≈ US$ 0,04". The apps keep it
 * quiet (a line in the header, a row in a card) and open the whole detail on a tip. A workspace price carries "≈"; a
 * provider's recorded cost is real; no price shows "—". No token, no line.
 */

/** What a money place shows when no price is known: never a zero invented for it. */
export const NO_PRICE = "—";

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

/** "12,4 mil tokens · US$ 0,04"; "· —" when no price is known; only tokens when money is not the viewer's to see. */
export function usageLine(t: TFunction, locale: string, usage: UsageSummary | null | undefined): string | null {
  if (!usageHasData(usage)) return null;
  const tokens = t("usageViews.tokens", { tokens: formatTokensShort(t, locale, usage.tokens) });
  const money = usageMoney(t, locale, usage);
  return money ? `${tokens} · ${money}` : tokens;
}

/** The money part alone: "≈ US$ 0,04" from the workspace's prices, "US$ 0,04" recorded, "—" with no price, null if hidden. */
export function usageMoney(t: TFunction, locale: string, usage: UsageSummary | null | undefined): string | null {
  if (!usage) return null;
  // An older server has no `costSource`: a null amount stays hidden, a number is the old plan estimate.
  const source = usage.costSource ?? (usage.costUsd === null ? "hidden" : usage.estimated ? "user" : "recorded");
  if (source === "hidden") return null;
  if (source === "none" || usage.costUsd === null) return NO_PRICE;
  const amount = formatUsageUsd(locale, usage.costUsd);
  return usage.estimated ? t("peopleUsage.meter.approx", { amount }) : amount;
}

/** One model's tokens and amount: "7.619 tokens · ≈ US$ 0,0005". `dash`: show "—" when it has no price. */
export function usageModelAmount(
  t: TFunction,
  locale: string,
  model: UsageModelShare,
  options: { dash?: boolean } = {},
): string {
  const tokens = t("usageViews.tokens", { tokens: formatTokensShort(t, locale, model.tokens) });
  const money =
    model.costUsd === null
      ? options.dash
        ? NO_PRICE
        : null
      : model.plan
        ? t("peopleUsage.meter.approx", { amount: formatUsageUsd(locale, model.costUsd) })
        : formatUsageUsd(locale, model.costUsd);
  return [tokens, money].filter(Boolean).join(" · ");
}

/** "Entrada US$ 0,07 · Saída US$ 0,28 por milhão de tokens", the workspace's price, or null. */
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
 * amount and, under it, the workspace price that amount came from. An unpriced model shows "—"; a workspace price is
 * marked as an estimate.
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
      value: [usageModelAmount(t, locale, model, { dash: usage.costSource === "none" }), price]
        .filter(Boolean)
        .join(" — "),
    };
  });
  return [...parts, ...models];
}
