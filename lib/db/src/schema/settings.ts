import { pgTable, serial, text } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const settingsTable = pgTable("settings", {
  id: serial("id").primaryKey(),
  orgName: text("org_name").notNull().default("جمعية ارتكاز"),
  registrationNumber: text("registration_number").default(""),
  address: text("address").default(""),
  contactNumber: text("contact_number").default(""),
  email: text("email").default(""),
  logoBase64: text("logo_base64"),
  aiModel: text("ai_model").notNull().default("gemini-2.5-flash"),
  username: text("username").notNull().default("admin"),
  password: text("password").notNull().default("admin123"),
});

export const insertSettingsSchema = createInsertSchema(settingsTable).omit({ id: true });
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type SettingsRecord = typeof settingsTable.$inferSelect;
