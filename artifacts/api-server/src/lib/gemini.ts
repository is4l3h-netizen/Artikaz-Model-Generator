import { logger } from "./logger";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

export interface FormSection {
  title: string;
  content: string;
  fields?: string[];
}

export interface GeneratedFormContent {
  introduction: string;
  sections: FormSection[];
}

export async function generateFreeFormWithGemini(
  formTitle: string,
  formPurpose: string,
  organizationName: string,
  suggestedSections?: string[],
  additionalContext?: string | null
): Promise<GeneratedFormContent> {
  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY environment variable is not set");
  }

  const sectionsHint = suggestedSections && suggestedSections.length > 0
    ? `\nالأقسام المقترحة التي يجب تضمينها: ${suggestedSections.join("، ")}`
    : "";

  const prompt = `أنت خبير في إعداد الوثائق والنماذج المؤسسية للجمعيات غير الربحية في المملكة العربية السعودية.

مهمتك: إنشاء نموذج مؤسسي مخصص بعنوان "${formTitle}" لـ ${organizationName}.

الغرض من النموذج: ${formPurpose}${sectionsHint}
${additionalContext ? `\nتفاصيل إضافية: ${additionalContext}` : ""}

قم بإنشاء نموذج مؤسسي متكامل وشامل باللغة العربية يتضمن:
1. مقدمة رسمية موجزة تعكس غرض النموذج
2. أقسام النموذج مع محتواها التفصيلي (3-8 أقسام حسب طبيعة الطلب)
3. حقول البيانات المطلوبة في كل قسم

الرد يجب أن يكون بصيغة JSON فقط بالهيكل التالي:
{
  "introduction": "نص المقدمة",
  "sections": [
    {
      "title": "عنوان القسم",
      "content": "محتوى القسم التفصيلي والإرشادات",
      "fields": ["اسم الحقل الأول", "اسم الحقل الثاني"]
    }
  ]
}

ملاحظات مهمة:
- استخدم لغة رسمية مناسبة للمنظمات غير الربحية السعودية
- التزم بأفضل الممارسات الدولية والمتطلبات النظامية السعودية
- اجعل النموذج عملياً وقابلاً للتطبيق الفوري
- صمم الأقسام لتتناسب تحديداً مع الغرض المذكور
- لا تضف أي نص خارج الـ JSON`;

  const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 8192,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    logger.error({ status: response.status, body: errorBody }, "Gemini API error (free form)");
    throw new Error(`Gemini API request failed: ${response.status} - ${errorBody}`);
  }

  const data = await response.json() as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("No content in Gemini response");

  try {
    return JSON.parse(text) as GeneratedFormContent;
  } catch {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) return JSON.parse(jsonMatch[0]) as GeneratedFormContent;
    throw new Error("Failed to parse Gemini response");
  }
}

export async function generateFormWithGemini(
  templateName: string,
  category: string,
  organizationName: string,
  additionalContext?: string | null
): Promise<GeneratedFormContent> {
  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY environment variable is not set");
  }

  const prompt = `أنت خبير في إعداد الوثائق المؤسسية للجمعيات غير الربحية في المملكة العربية السعودية.
  
مهمتك: إنشاء ${templateName} لـ ${organizationName}.

التصنيف: ${category}
${additionalContext ? `سياق إضافي: ${additionalContext}` : ""}

قم بإنشاء نموذج مؤسسي متكامل وشامل باللغة العربية يتضمن:
1. مقدمة رسمية موجزة
2. أقسام النموذج مع محتواها التفصيلي (3-7 أقسام حسب طبيعة النموذج)
3. حقول البيانات المطلوبة في كل قسم

الرد يجب أن يكون بصيغة JSON فقط بالهيكل التالي:
{
  "introduction": "نص المقدمة",
  "sections": [
    {
      "title": "عنوان القسم",
      "content": "محتوى القسم التفصيلي والإرشادات",
      "fields": ["اسم الحقل الأول", "اسم الحقل الثاني"]
    }
  ]
}

ملاحظات مهمة:
- استخدم لغة رسمية مناسبة للمنظمات غير الربحية السعودية
- التزم بأفضل الممارسات الدولية والمتطلبات النظامية السعودية
- اجعل النموذج عملياً وقابلاً للتطبيق
- لا تضف أي نص خارج الـ JSON`;

  const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 8192,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    logger.error({ status: response.status, body: errorBody }, "Gemini API error");
    throw new Error(`Gemini API request failed: ${response.status} - ${errorBody}`);
  }

  const data = await response.json() as {
    candidates?: Array<{
      content?: {
        parts?: Array<{ text?: string }>;
      };
    }>;
  };

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error("No content in Gemini response");
  }

  try {
    const parsed = JSON.parse(text) as GeneratedFormContent;
    return parsed;
  } catch {
    logger.error({ text }, "Failed to parse Gemini response as JSON");
    // Fallback: try to extract JSON from the text
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]) as GeneratedFormContent;
    }
    throw new Error("Failed to parse Gemini response");
  }
}
