import { Router } from "express";
import { db, settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { UpdateSettingsBody } from "@workspace/api-zod";

const router = Router();

export async function getOrCreateSettings() {
  const rows = await db.select().from(settingsTable).limit(1);
  if (rows.length > 0) return rows[0];
  const [created] = await db.insert(settingsTable).values({}).returning();
  return created;
}

function settingsToResponse(s: typeof settingsTable.$inferSelect) {
  return {
    orgName: s.orgName,
    registrationNumber: s.registrationNumber,
    address: s.address,
    contactNumber: s.contactNumber,
    email: s.email,
    logoBase64: s.logoBase64,
    aiModel: s.aiModel,
    aiTemperature: s.aiTemperature,
    aiMaxTokens: s.aiMaxTokens,
    aiTopP: s.aiTopP,
    aiApiKey: s.aiApiKey ? "***" : null,
    username: s.username,
  };
}

// GET /api/settings
router.get("/settings", async (req, res) => {
  const settings = await getOrCreateSettings();
  res.json(settingsToResponse(settings));
});

// PUT /api/settings
router.put("/settings", async (req, res) => {
  const parsed = UpdateSettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const current = await getOrCreateSettings();
  const updateData: Partial<typeof settingsTable.$inferInsert> = {};
  const d = parsed.data;

  if (d.orgName !== undefined) updateData.orgName = d.orgName;
  if (d.registrationNumber !== undefined) updateData.registrationNumber = d.registrationNumber;
  if (d.address !== undefined) updateData.address = d.address;
  if (d.contactNumber !== undefined) updateData.contactNumber = d.contactNumber;
  if (d.email !== undefined) updateData.email = d.email;
  if (d.logoBase64 !== undefined) updateData.logoBase64 = d.logoBase64;
  if (d.aiModel !== undefined) updateData.aiModel = d.aiModel;
  if (d.aiTemperature !== undefined && d.aiTemperature !== null) updateData.aiTemperature = d.aiTemperature;
  if (d.aiMaxTokens !== undefined && d.aiMaxTokens !== null) updateData.aiMaxTokens = d.aiMaxTokens;
  if (d.aiTopP !== undefined && d.aiTopP !== null) updateData.aiTopP = d.aiTopP;
  if (d.aiApiKey !== undefined) {
    if (d.aiApiKey === null || d.aiApiKey === "") {
      updateData.aiApiKey = null;
    } else if (d.aiApiKey !== "***") {
      updateData.aiApiKey = d.aiApiKey;
    }
  }
  if (d.username !== undefined) updateData.username = d.username;
  if (d.password !== undefined && d.password !== null && d.password !== "") {
    updateData.password = await bcrypt.hash(d.password, 10);
  }

  const [updated] = await db
    .update(settingsTable)
    .set(updateData)
    .where(eq(settingsTable.id, current.id))
    .returning();

  res.json(settingsToResponse(updated));
});

export default router;
