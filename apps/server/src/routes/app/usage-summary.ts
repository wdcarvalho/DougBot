import { botsUsage, conversationUsage, sectionsUsage, sidebarUsage } from "@dougbot/engine";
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
        "Null: no money for this viewer, no model had a price, or one model had none (the apps show tokens only).",
    }),
    estimated: z.boolean().openapi({ description: "The amount is list price, not a charge: a plan paid the tokens." }),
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
