import { Router } from "express";
import { db, savedFormsTable } from "@workspace/db";
import { eq, desc, count, sql } from "drizzle-orm";
import { FORM_CATEGORIES, ALL_TEMPLATES, getTemplateById } from "../lib/formTemplates";
import { generateFormWithGemini, generateFreeFormWithGemini, GeminiConfig } from "../lib/gemini";
import { getOrCreateSettings } from "./settings";
import {
  GenerateFormBody,
  GenerateFreeFormBody,
  SaveFormBody,
  GetSavedFormParams,
  DeleteSavedFormParams,
} from "@workspace/api-zod";

const router = Router();

async function getGeminiConfig(): Promise<GeminiConfig> {
  const s = await getOrCreateSettings();
  return {
    model: s.aiModel,
    temperature: s.aiTemperature,
    maxOutputTokens: s.aiMaxTokens,
    topP: s.aiTopP,
    apiKey: s.aiApiKey ?? undefined,
  };
}

// GET /api/forms/templates
router.get("/forms/templates", (req, res) => {
  res.json(FORM_CATEGORIES);
});

// POST /api/forms/generate
router.post("/forms/generate", async (req, res) => {
  const parsed = GenerateFormBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { templateId, organizationName, additionalContext } = parsed.data;

  const template = getTemplateById(templateId);
  if (!template) {
    res.status(400).json({ error: `Template '${templateId}' not found` });
    return;
  }

  const orgName = organizationName ?? "جمعية ارتكاز";

  try {
    const config = await getGeminiConfig();
    const generated = await generateFormWithGemini(
      template.name,
      template.category,
      orgName,
      additionalContext ?? null,
      config
    );

    res.json({
      templateId,
      templateName: template.name,
      category: template.category,
      sections: generated.sections,
      introduction: generated.introduction,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to generate form");
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: `Failed to generate form: ${message}` });
  }
});

// POST /api/forms/generate-free
router.post("/forms/generate-free", async (req, res) => {
  const parsed = GenerateFreeFormBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { formTitle, formPurpose, organizationName, suggestedSections, additionalContext } = parsed.data;
  const orgName = organizationName ?? "جمعية ارتكاز";

  try {
    const config = await getGeminiConfig();
    const generated = await generateFreeFormWithGemini(
      formTitle,
      formPurpose,
      orgName,
      suggestedSections ?? undefined,
      additionalContext ?? null,
      config
    );

    res.json({
      templateId: "free-form",
      templateName: formTitle,
      category: "نموذج حر",
      sections: generated.sections,
      introduction: generated.introduction,
      generatedAt: new Date().toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "Failed to generate free form");
    const message = err instanceof Error ? err.message : "Unknown error";
    res.status(500).json({ error: `Failed to generate form: ${message}` });
  }
});

// GET /api/forms/saved
router.get("/forms/saved", async (req, res) => {
  const forms = await db
    .select()
    .from(savedFormsTable)
    .orderBy(desc(savedFormsTable.savedAt));
  res.json(forms.map(f => ({
    ...f,
    sections: f.sections as Array<{ title: string; content: string; fields?: string[] }>,
  })));
});

// POST /api/forms/saved
router.post("/forms/saved", async (req, res) => {
  const parsed = SaveFormBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { templateId, templateName, category, organizationName, introduction, sections } = parsed.data;

  const [saved] = await db
    .insert(savedFormsTable)
    .values({
      templateId,
      templateName,
      category,
      organizationName: organizationName ?? "جمعية ارتكاز",
      introduction: introduction ?? null,
      sections,
    })
    .returning();

  res.status(201).json({
    ...saved,
    sections: saved.sections as Array<{ title: string; content: string; fields?: string[] }>,
  });
});

// GET /api/forms/saved/:id
router.get("/forms/saved/:id", async (req, res) => {
  const parsed = GetSavedFormParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [form] = await db
    .select()
    .from(savedFormsTable)
    .where(eq(savedFormsTable.id, parsed.data.id))
    .limit(1);

  if (!form) {
    res.status(404).json({ error: "Form not found" });
    return;
  }

  res.json({
    ...form,
    sections: form.sections as Array<{ title: string; content: string; fields?: string[] }>,
  });
});

// DELETE /api/forms/saved/:id
router.delete("/forms/saved/:id", async (req, res) => {
  const parsed = DeleteSavedFormParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const deleted = await db
    .delete(savedFormsTable)
    .where(eq(savedFormsTable.id, parsed.data.id))
    .returning();

  if (deleted.length === 0) {
    res.status(404).json({ error: "Form not found" });
    return;
  }

  res.status(204).send();
});

// GET /api/forms/stats
router.get("/forms/stats", async (req, res) => {
  const totalSaved = await db
    .select({ count: count() })
    .from(savedFormsTable);

  const categoryMap = new Map<string, number>();
  for (const template of ALL_TEMPLATES) {
    categoryMap.set(template.category, (categoryMap.get(template.category) ?? 0) + 1);
  }
  const byCategory = Array.from(categoryMap.entries()).map(([category, count]) => ({
    category,
    count,
  }));

  res.json({
    totalSaved: Number(totalSaved[0]?.count ?? 0),
    totalTemplates: ALL_TEMPLATES.length,
    byCategory,
  });
});

export default router;
