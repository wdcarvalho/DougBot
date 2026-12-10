import type { UsageModelPrice } from "@dougbot/client";
import { useDeleteUsageModelPrice, useSetUsageModelPrice, useUsageModels } from "@dougbot/client";
import { formatDecimal, formatTokensShort } from "@dougbot/client/lib/format";
import { can } from "@dougbot/client/lib/permissions";
import { parseAmount } from "@dougbot/client/lib/text";
import { Button, Card, CardHeader, Field, Input } from "@dougbot/ui";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useOrg } from "@/components/org-context";
import { useToast } from "@/lib/toast";

/** A price in the editor: empty means no price, and the apps show "—"; a value is US$ per million tokens. */
const priceText = (locale: string, value: number | null) => (value === null ? "" : formatDecimal(locale, value));

/**
 * Settings › AI and usage: the workspace's own price per provider/model, US$ per million input and output tokens.
 * No price is no amount: the card, the strip, the task manager and the bot show tokens and "—", never a table value.
 * A provider's recorded cost still wins over a price set here (ADR 0063).
 */
export function ModelPricesCard() {
  const { t } = useTranslation();
  const { org } = useOrg();
  const models = useUsageModels(org.id);
  const editable = can(org, "configure");
  return (
    <Card aria-labelledby="sec-model-prices">
      <CardHeader id="sec-model-prices" icon="coin" title={t("usageSummary.yourPrices")} />
      <p className="small muted">{t("settings.modelPricesAbout")}</p>
      {models.data && models.data.models.length > 0 && (
        <div className="modelprices" role="table" aria-label={t("usageSummary.yourPrices")}>
          <div className="modelprices__head" role="row">
            <span role="columnheader">{t("usageViews.cache.byModel")}</span>
            <span role="columnheader">{t("settings.modelPricesInput")}</span>
            <span role="columnheader">{t("settings.modelPricesOutput")}</span>
            <span />
            <span />
          </div>
          {models.data.models.map((model) => (
            <PriceRow key={`${model.provider}:${model.model}`} model={model} editable={editable} />
          ))}
        </div>
      )}
      {editable && <AddPrice />}
    </Card>
  );
}

/** One model's line: its tokens, the two price fields and save/remove. */
function PriceRow({ model, editable }: { model: UsageModelPrice; editable: boolean }) {
  const { t, i18n } = useTranslation();
  const { org } = useOrg();
  const toast = useToast();
  const set = useSetUsageModelPrice(org.id);
  const remove = useDeleteUsageModelPrice(org.id);
  const [input, setInput] = useState(priceText(i18n.language, model.inputPerMillion));
  const [output, setOutput] = useState(priceText(i18n.language, model.outputPerMillion));
  useEffect(() => {
    setInput(priceText(i18n.language, model.inputPerMillion));
    setOutput(priceText(i18n.language, model.outputPerMillion));
  }, [model.inputPerMillion, model.outputPerMillion, i18n.language]);
  const inputValue = input.trim() === "" ? null : parseAmount(input);
  const outputValue = output.trim() === "" ? null : parseAmount(output);
  const valid = inputValue !== null && outputValue !== null && inputValue >= 0 && outputValue >= 0;
  const dirty = inputValue !== model.inputPerMillion || outputValue !== model.outputPerMillion;
  if (!editable) {
    return (
      <div className="modelprices__row" role="row">
        <span className="modelprices__name" role="cell">
          {model.provider} · {model.model}
          <small>{t("usageViews.tokens", { tokens: formatTokensShort(t, i18n.language, model.tokens) })}</small>
        </span>
        <span className="tabular" role="cell">
          {model.inputPerMillion === null ? "—" : `US$ ${formatDecimal(i18n.language, model.inputPerMillion)}`}
        </span>
        <span className="tabular" role="cell">
          {model.outputPerMillion === null ? "—" : `US$ ${formatDecimal(i18n.language, model.outputPerMillion)}`}
        </span>
      </div>
    );
  }
  return (
    <div className="modelprices__row" role="row">
      <span className="modelprices__name" role="cell" title={`${model.provider} · ${model.model}`}>
        {model.provider} · {model.model}
        <small>{t("usageViews.tokens", { tokens: formatTokensShort(t, i18n.language, model.tokens) })}</small>
      </span>
      <Input
        aria-label={t("settings.modelPricesInput")}
        inputMode="decimal"
        value={input}
        onChange={(e) => setInput(e.currentTarget.value)}
      />
      <Input
        aria-label={t("settings.modelPricesOutput")}
        inputMode="decimal"
        value={output}
        onChange={(e) => setOutput(e.currentTarget.value)}
      />
      <Button
        size="sm"
        variant="ghost"
        disabled={!dirty || !valid || set.isPending}
        onClick={() => {
          if (inputValue === null || outputValue === null) return;
          set.mutate(
            { provider: model.provider, model: model.model, inputPerMillion: inputValue, outputPerMillion: outputValue },
            {
              onSuccess: () => toast.show(t("settings.modelPricesSaved"), "success"),
              onError: () => toast.show(t("settings.modelPricesInvalid"), "error"),
            },
          );
        }}
      >
        {t("common.save")}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        disabled={remove.isPending || (model.inputPerMillion === null && model.outputPerMillion === null)}
        onClick={() =>
          remove.mutate(
            { provider: model.provider, model: model.model },
            {
              onSuccess: () => {
                setInput("");
                setOutput("");
                toast.show(t("settings.modelPricesRemoved"), "info");
              },
              onError: () => toast.show(t("settings.modelPricesInvalid"), "error"),
            },
          )
        }
      >
        {t("common.remove")}
      </Button>
    </div>
  );
}

/** A model the workspace hasn't used (or used under another key): provider, model and the two prices. */
function AddPrice() {
  const { t } = useTranslation();
  const { org } = useOrg();
  const toast = useToast();
  const set = useSetUsageModelPrice(org.id);
  const [provider, setProvider] = useState("");
  const [model, setModel] = useState("");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const inputValue = input.trim() === "" ? null : parseAmount(input);
  const outputValue = output.trim() === "" ? null : parseAmount(output);
  const valid =
    provider.trim() !== "" &&
    model.trim() !== "" &&
    inputValue !== null &&
    outputValue !== null &&
    inputValue >= 0 &&
    outputValue >= 0;
  return (
    <div className="row modelprices__add" style={{ gap: 8, alignItems: "end", flexWrap: "wrap" }}>
      <Field label={t("settings.provider")}>
        <Input value={provider} onChange={(e) => setProvider(e.currentTarget.value)} />
      </Field>
      <Field label={t("usageViews.cache.byModel")}>
        <Input value={model} onChange={(e) => setModel(e.currentTarget.value)} />
      </Field>
      <Field label={t("settings.modelPricesInput")}>
        <Input inputMode="decimal" value={input} onChange={(e) => setInput(e.currentTarget.value)} />
      </Field>
      <Field label={t("settings.modelPricesOutput")}>
        <Input inputMode="decimal" value={output} onChange={(e) => setOutput(e.currentTarget.value)} />
      </Field>
      <Button
        size="sm"
        disabled={!valid || set.isPending}
        onClick={() => {
          if (inputValue === null || outputValue === null) return;
          set.mutate(
            {
              provider: provider.trim(),
              model: model.trim(),
              inputPerMillion: inputValue,
              outputPerMillion: outputValue,
            },
            {
              onSuccess: () => {
                setProvider("");
                setModel("");
                setInput("");
                setOutput("");
                toast.show(t("settings.modelPricesSaved"), "success");
              },
              onError: () => toast.show(t("settings.modelPricesInvalid"), "error"),
            },
          );
        }}
      >
        {t("settings.modelPricesAdd")}
      </Button>
    </div>
  );
}
