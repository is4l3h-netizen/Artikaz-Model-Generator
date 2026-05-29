import { pgTable, serial, text, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const savedFormsTable = pgTable("saved_forms", {
  id: serial("id").primaryKey(),
  templateId: text("template_id").notNull(),
  templateName: text("template_name").notNull(),
  category: text("category").notNull(),
  organizationName: text("organization_name").default("جمعية ارتكاز"),
  introduction: text("introduction"),
  sections: jsonb("sections").notNull().$type<Array<{ title: string; content: string; fields?: string[] }>>(),
  savedAt: timestamp("saved_at").defaultNow().notNull(),
});

export const insertSavedFormSchema = createInsertSchema(savedFormsTable).omit({ id: true, savedAt: true });
export type InsertSavedForm = z.infer<typeof insertSavedFormSchema>;
export type SavedFormRecord = typeof savedFormsTable.$inferSelect;
