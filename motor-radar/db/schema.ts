import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const feeds = sqliteTable("feed", {
  id: integer("id").primaryKey(),
  revision: integer("revision").notNull(),
  data: text("data").notNull(),
});
