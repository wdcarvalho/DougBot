import {
  botsUsage,
  conversationUsage,
  deleteModelPrice,
  sectionsUsage,
  setModelPrice,
  sidebarUsage,
  usageModels,
} from "@dougbot/engine";
import { createRoute, z } from "@hono/zod-openapi";
import { type AppDeps, body, createAppRouter, errors, json, OrgParams, security } from "./context";

const tags = ["Usage"];

export const UsageModel = z
  .object({
    model: z.string(),
    provider: z.string(),
    plan: z.boolean().openapi({ description: "Its tokens came from a plan; money, when shown, is list price." }),
    tokens: z.number().int(),
    inputTokens: z.number().int(),
    outputTokens: z.number().int(),
    cacheReadTokens: z.number().int(),
    cacheWriteTokens: z.number().int(),
    costUsd: z
      .number()
      .nullable()
      .openapi({ description: "Null: not shown to this viewer, or the model has no known price." }),
    price: z
      .object({ input: z.number(), output: z.number() })
      .nullable()
      .openapi({ description: "US$ per million tokens, when known and money is shown." }),
  })
  .openapi("UsageModel");

export const UsageSummary = z
  .object({
    tokens: z.number().int(),
    inputTokens: z.number().int(),
    outputTokens: z.number().int(),
    cacheReadTokens: z.number().int(),
    cacheWriteTokens: z.number().int(),
    costUsd: z.number().nullable().openapi({
      description:
        "Null: no money for this viewer, no price is known, or one model had none (the apps show a dash or tokens only).",
    }),
    costSource: z
      .enum(["recorded", "user", "none", "hidden"])
      .openapi({
        description:
          "recorded: the provider's cost; user: the workspace's prices; none: no price (the apps show \"—\"); hidden: no money for this viewer.",
      }),
    estimated: z.boolean().openapi({ description: "The amount is the workspace's price, not a provider charge." }),
    calls: z.number().int(),
    models: z.array(UsageModel),
  })
  .openapi("UsageSummary");

const ConversationQuery = z.object({
  channelId: z.uuid(),
  threadId: z
    .uuid()
    .optional()
    .openapi({ description: "A thread's usage; absent: the channel's top-level conversation." }),
});

export function usageSummaryRoutes(deps: AppDeps) {
  const app = createAppRouter(deps);

  app.openapi(
    createRoute({
      method: "get",
      path: "/organizations/{orgId}/usage/conversation",
      tags,
      security,
      summary: "What a conversation's model calls used: tokens, and the cost for who may see money",
      description:
        "A thread's runs (`threadId`), or a channel's top-level ones. Tokens of every model call, and their cost: an API call's real cost, or a plan's tokens at list prices (`estimated`). Nothing for a conversation with no call.",
      request: { params: OrgParams, query: ConversationQuery },
      responses: { 200: json(UsageSummary), ...errors },
    }),
    async (c) => {
      const { orgId } = c.req.valid("param");
      const { channelId, threadId } = c.req.valid("query");
      return c.json(
        await conversationUsage(deps.db, c.get("user").id, orgId, {
          channelId,
          ...(threadId ? { threadId } : {}),
        }),
        200,
      );
    },
  );

  app.openapi(
    createRoute({
      method: "get",
      path: "/organizations/{orgId}/usage/bots",
      tags,
      security,
      summary: "Each bot in a conversation and what it used in the last 7 days",
      description:
        "One entry per agent in the conversation, with the model calls of all its conversations over the last seven days: an API call's real cost, or a plan's tokens at list prices (`estimated`). Money only for who may see it.",
      request: {
        params: OrgParams,
        query: z.object({ channelId: z.uuid().openapi({ description: "The conversation whose agents are listed." }) }),
      },
      responses: {
        200: json(
          z.object({
            from: z.string().openapi({ description: "The start of the seven days, UTC instant." }),
            bots: z.array(
              z.object({
                agentId: z.uuid(),
                name: z.string(),
                usage: UsageSummary,
              }),
            ),
          }),
        ),
        ...errors,
      },
    }),
    async (c) => {
      const { orgId } = c.req.valid("param");
      return c.json(await botsUsage(deps.db, c.get("user").id, orgId, c.req.valid("query").channelId), 200);
    },
  );

  const ModelPriceView = z.object({
    provider: z.string(),
    model: z.string(),
    tokens: z.number().int(),
    inputPerMillion: z
      .number()
      .nullable()
      .openapi({ description: "US$ per million input tokens; null: no price (the apps show \"—\")." }),
    outputPerMillion: z.number().nullable().openapi({ description: "US$ per million output tokens; null: no price." }),
  });

  app.openapi(
    createRoute({
      method: "get",
      path: "/organizations/{orgId}/usage/models",
      tags,
      security,
      summary: "The models the workspace's agents used, with the workspace's own prices",
      description:
        "One row per provider/model the agent calls used, with its tokens and the workspace's price when one is set. A price kept for a model with no use is listed too. No price: null, and the apps show \"—\".",
      request: { params: OrgParams },
      responses: { 200: json(z.object({ models: z.array(ModelPriceView) })), ...errors },
    }),
    async (c) => {
      const { orgId } = c.req.valid("param");
      return c.json({ models: await usageModels(deps.db, c.get("user").id, orgId) }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: "put",
      path: "/organizations/{orgId}/usage/models",
      tags,
      security,
      summary: "Set the workspace's price for a model, US$ per million tokens",
      description:
        "The workspace's own price (provider + model): input and output per million tokens. It fills the amount only where the provider recorded no cost; a provider's recorded cost still wins.",
      request: {
        params: OrgParams,
        body: body(
          z.object({
            provider: z.string().min(1).max(120),
            model: z.string().min(1).max(200),
            inputPerMillion: z.number().min(0).max(1_000_000),
            outputPerMillion: z.number().min(0).max(1_000_000),
          }),
        ),
      },
      responses: { 204: { description: "Saved" }, ...errors },
    }),
    async (c) => {
      const { orgId } = c.req.valid("param");
      await setModelPrice(deps.db, c.get("user").id, orgId, c.req.valid("json"));
      return c.body(null, 204);
    },
  );

  app.openapi(
    createRoute({
      method: "delete",
      path: "/organizations/{orgId}/usage/models",
      tags,
      security,
      summary: "Remove the workspace's price for a model",
      description: "Its calls show tokens and \"—\" again.",
      request: {
        params: OrgParams,
        query: z.object({ provider: z.string().min(1).max(120), model: z.string().min(1).max(200) }),
      },
      responses: { 204: { description: "Removed" }, ...errors },
    }),
    async (c) => {
      const { orgId } = c.req.valid("param");
      const { provider, model } = c.req.valid("query");
      await deleteModelPrice(deps.db, c.get("user").id, orgId, provider, model);
      return c.body(null, 204);
    },
  );

  app.openapi(
    createRoute({
      method: "get",
      path: "/organizations/{orgId}/usage/sections",
      tags,
      security,
      summary: "Each sidebar section's use today: tokens, and the cost for who may see money",
      description:
        "The channels this viewer may read, grouped by their sidebar category (`null`: the ones with none). Only today, in the workspace's own time zone. A DM is never in a section, and a private channel's use never counts for a section its reader can't read.",
      request: { params: OrgParams },
      responses: {
        200: json(
          z.object({
            from: z.string().openapi({ description: "The start of today, UTC instant." }),
            sections: z.array(
              z.object({
                categoryId: z.uuid().nullable(),
                usage: UsageSummary,
              }),
            ),
          }),
        ),
        ...errors,
      },
    }),
    async (c) => {
      const { orgId } = c.req.valid("param");
      return c.json(await sectionsUsage(deps.db, c.get("user").id, orgId), 200);
    },
  );

  app.openapi(
    createRoute({
      method: "post",
      path: "/organizations/{orgId}/usage/sidebar",
      tags,
      security,
      summary: "Each sidebar section's use today, for the conversations the client puts in it",
      description:
        "The lab sidebar's sections (a folder, a sector): each key with its conversations' channels. The server keeps only the channels the reader may read, so a private channel never counts. Only today, in the workspace's own time zone.",
      request: {
        params: OrgParams,
        body: body(
          z.object({
            sections: z
              .array(
                z.object({
                  key: z.string().min(1).max(80).openapi({ description: "The client's own section key." }),
                  channelIds: z.array(z.uuid()).max(200),
                }),
              )
              .max(30),
          }),
        ),
      },
      responses: {
        200: json(
          z.object({
            from: z.string().openapi({ description: "The start of today, UTC instant." }),
            sections: z.array(
              z.object({
                key: z.string(),
                usage: UsageSummary,
              }),
            ),
          }),
        ),
        ...errors,
      },
    }),
    async (c) => {
      const { orgId } = c.req.valid("param");
      return c.json(await sidebarUsage(deps.db, c.get("user").id, orgId, c.req.valid("json").sections), 200);
    },
  );

  return app;
}
