import { doublePrecision, pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { organizations } from "./tenancy";

/**
 * The workspace's own prices for a model (`provider` + `model`), US$ per million tokens. No row means no price: the
 * apps show the tokens and "—", never a made-up amount. A provider's recorded cost still wins when it exists.
 * Created by `EXTRA_COLUMNS` (`packages/db/src/client.ts`).
 */
export const modelPrices = pgTable(
  "model_prices",
  {
    id: uuid()
      .primaryKey()
      .$defaultFn(() => Bun.randomUUIDv7()),
    orgId: uuid()
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    provider: text().notNull(),
    model: text().notNull(),
    inputPerMillion: doublePrecision().notNull(),
    outputPerMillion: doublePrecision().notNull(),
    updatedBy: text().references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [unique().on(t.orgId, t.provider, t.model)],
);
