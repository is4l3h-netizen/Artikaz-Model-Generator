import { Router } from "express";
import { db, settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { UpdateSettingsBody } from "@workspace/api-zod";

const router = Router();

async function getOrCreateSettings() {
  const rows = await db.select().from(settingsTable).limit(1);
  if (rows.length > 0) return rows[0];
  const [created] = await db.insert(settingsTable).values({}).returning();
  return created;
}

// GET /api/settings
router.get("/settings", async (req, res) => {
  const settings = await getOrCreateSettings();
  res.json({
    orgName: settings.orgName,
    registrationNumber: settings.registrationNumber,
    address: settings.address,
    contactNumber: settings.contactNumber,
    email: settings.email,
    logoBase64: settings.logoBase64,
    aiModel: settings.aiModel,
    username: settings.username,
  });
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
  if (d.username !== undefined) updateData.username = d.username;
  if (d.password !== undefined && d.password !== null && d.password !== "") {
    updateData.password = d.password;
  }

  const [updated] = await db
    .update(settingsTable)
    .set(updateData)
    .where(eq(settingsTable.id, current.id))
    .returning();

  res.json({
    orgName: updated.orgName,
    registrationNumber: updated.registrationNumber,
    address: updated.address,
    contactNumber: updated.contactNumber,
    email: updated.email,
    logoBase64: updated.logoBase64,
    aiModel: updated.aiModel,
    username: updated.username,
  });
});

export default router;
