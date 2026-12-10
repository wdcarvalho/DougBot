import { expect, test } from "bun:test";
import type { TFunction } from "i18next";
import type { UsageSummary } from "../src/api/types";
import { formatUsageUsd, usageDetail, usageHasData, usageLine, usageMoney } from "../src/lib/usage";

/** The words this file reads, as English and pt-BR write them. */
const words: Record<string, string> = {
  "usageViews.tokens": "{{tokens}} tokens",
  "format.tokensThousands": "{{value}} mil",
  "format.tokensMillions": "{{value}} mi",
  "peopleUsage.meter.approx": "≈ {{amount}}",
  "usageSummary.input": "Input",
  "usageSummary.output": "Output",
  "usageViews.cache.title": "Prompt cache",
  "usageViews.cache.counts": "{{read}} read from cache · {{written}} written · {{fresh}} new",
  "usageSummary.price": "Entrada {{input}} · Saída {{output}} por milhão de tokens",
  "usageViews.agent.estimateShort": "An estimate.",
};
const clean = (s: string) => s.replace(/[\u00a0\u202f]/g, " ");
const t = ((key: string, values?: Record<string, string>) => {
  const line = words[key] ?? key;
  return Object.entries(values ?? {}).reduce((s, [k, v]) => s.replace(`{{${k}}}`, v), line);
}) as unknown as TFunction;

const usage: UsageSummary = {
  tokens: 7619,
  inputTokens: 7605,
  outputTokens: 14,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  costUsd: 0.000536284,
  estimated: true,
  calls: 1,
  models: [
    {
      model: "opencode-go/hy4-flash",
      provider: "plan",
      plan: true,
      tokens: 7619,
      inputTokens: 7605,
      outputTokens: 14,
      cacheReadTokens: 0,
      cacheWriteTokens: 0,
      costUsd: 0.000536284,
      price: { input: 0.07, output: 0.281 },
    },
  ],
};

test("the line reads the tokens and, on a plan, the estimate of the API price", () => {
  expect(clean(usageLine(t, "pt-BR", usage) ?? "")).toBe("7.619 tokens · ≈ US$ 0,0005");
  expect(clean(usageMoney(t, "pt-BR", { ...usage, estimated: false }) ?? "")).toBe("US$ 0,0005");
});

test("an API cost is exact, a plan amount is marked as an estimate", () => {
  expect(clean(usageMoney(t, "pt-BR", { ...usage, estimated: false, costUsd: 0.04 }) ?? "")).toBe("US$ 0,04");
  expect(clean(usageMoney(t, "pt-BR", { ...usage, estimated: true, costUsd: 0.04 }) ?? "")).toBe("≈ US$ 0,04");
  expect(clean(formatUsageUsd("pt-BR", 0.002599522))).toBe("US$ 0,0026");
});

test("a cost under the smallest shown unit is never a zero", () => {
  expect(clean(formatUsageUsd("pt-BR", 0.00001))).toBe("US$ 0,0001");
  expect(clean(usageLine(t, "pt-BR", { ...usage, costUsd: 0.00001 }) ?? "")).toBe("7.619 tokens · ≈ US$ 0,0001");
});

test("no price means tokens only, and no token means no line", () => {
  expect(clean(usageLine(t, "pt-BR", { ...usage, costUsd: null, models: [] }) ?? "")).toBe("7.619 tokens");
  expect(usageLine(t, "pt-BR", { ...usage, tokens: 0 })).toBeNull();
  expect(usageHasData({ ...usage, tokens: 0 })).toBe(false);
});

test("the detail shows input, output, the cache when used, and each model with its applied price", () => {
  const parts = usageDetail(t, "pt-BR", usage);
  expect(parts.map((p) => p.label)).toEqual(["Input", "Output", "opencode-go/hy4-flash"]);
  expect(parts[0]?.value).toBe("7.605");
  expect(parts[1]?.value).toBe("14");
  expect(clean(parts[2]?.value ?? "")).toContain("7.619 tokens · ≈ US$ 0,0005");
  expect(clean(parts[2]?.value ?? "")).toContain("Entrada US$ 0,07 · Saída US$ 0,28 por milhão de tokens");
});
