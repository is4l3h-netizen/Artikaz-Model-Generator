export interface FormTemplate {
  id: string;
  name: string;
  category: string;
  description?: string;
}

export interface FormCategory {
  id: string;
  name: string;
  templates: FormTemplate[];
}

export const FORM_CATEGORIES: FormCategory[] = [
  {
    id: "governance",
    name: "الحوكمة والامتثال",
    templates: [
      { id: "governance-charter", name: "نموذج ميثاق الحوكمة المؤسسية", category: "الحوكمة والامتثال" },
      { id: "governance-authorities", name: "نموذج لائحة الصلاحيات والمسؤوليات", category: "الحوكمة والامتثال" },
      { id: "governance-conflict", name: "نموذج سياسة تعارض المصالح", category: "الحوكمة والامتثال" },
      { id: "governance-conduct", name: "نموذج مدونة السلوك المهني", category: "الحوكمة والامتثال" },
      { id: "governance-whistleblower", name: "نموذج سياسة الإبلاغ عن المخالفات (حماية المبلغين)", category: "الحوكمة والامتثال" },
      { id: "governance-risk", name: "نموذج سجل المخاطر المؤسسية", category: "الحوكمة والامتثال" },
      { id: "governance-compliance", name: "نموذج خطة الامتثال والتدقيق الداخلي", category: "الحوكمة والامتثال" },
      { id: "governance-annual-report", name: "نموذج تقرير الحوكمة السنوي", category: "الحوكمة والامتثال" },
    ],
  },
  {
    id: "strategic",
    name: "التخطيط الاستراتيجي والأداء",
    templates: [
      { id: "strategic-plan", name: "نموذج الخطة الاستراتيجية للجمعية", category: "التخطيط الاستراتيجي والأداء" },
      { id: "strategic-annual", name: "نموذج خطة العمل السنوية", category: "التخطيط الاستراتيجي والأداء" },
      { id: "strategic-kpi", name: "نموذج مؤشرات الأداء الرئيسية (KPIs)", category: "التخطيط الاستراتيجي والأداء" },
      { id: "strategic-performance-report", name: "نموذج تقرير متابعة الأداء الدوري", category: "التخطيط الاستراتيجي والأداء" },
      { id: "strategic-assessment", name: "نموذج تقييم الأداء المؤسسي", category: "التخطيط الاستراتيجي والأداء" },
    ],
  },
  {
    id: "hr",
    name: "الموارد البشرية",
    templates: [
      { id: "hr-org-chart", name: "نموذج الهيكل التنظيمي المعتمد", category: "الموارد البشرية" },
      { id: "hr-job-description", name: "نموذج الوصف الوظيفي للمناصب التنفيذية", category: "الموارد البشرية" },
      { id: "hr-recruitment", name: "نموذج سياسة التوظيف والاختيار", category: "الموارد البشرية" },
      { id: "hr-training", name: "نموذج سياسة التدريب والتطوير", category: "الموارد البشرية" },
      { id: "hr-performance", name: "نموذج تقييم الأداء الوظيفي للموظفين", category: "الموارد البشرية" },
      { id: "hr-rewards", name: "نموذج سياسة المكافآت والحوافز", category: "الموارد البشرية" },
      { id: "hr-termination", name: "نموذج سياسة إنهاء الخدمة", category: "الموارد البشرية" },
      { id: "hr-registry", name: "نموذج سجل الموظفين", category: "الموارد البشرية" },
    ],
  },
  {
    id: "finance",
    name: "الشؤون المالية والإدارية",
    templates: [
      { id: "finance-budget", name: "نموذج الموازنة التقديرية السنوية", category: "الشؤون المالية والإدارية" },
      { id: "finance-expenses", name: "نموذج تقرير المصروفات والإيرادات", category: "الشؤون المالية والإدارية" },
      { id: "finance-procurement", name: "نموذج الدورة المستندية للمشتريات", category: "الشؤون المالية والإدارية" },
      { id: "finance-payment", name: "نموذج طلب صرف مالي", category: "الشؤون المالية والإدارية" },
      { id: "finance-assets", name: "نموذج سجل الأصول الثابتة", category: "الشؤون المالية والإدارية" },
      { id: "finance-cash", name: "نموذج سياسة إدارة النقد", category: "الشؤون المالية والإدارية" },
      { id: "finance-reserve", name: "نموذج سياسة الاحتياطي المالي", category: "الشؤون المالية والإدارية" },
      { id: "finance-audit", name: "نموذج تقرير التدقيق المالي السنوي", category: "الشؤون المالية والإدارية" },
    ],
  },
  {
    id: "projects",
    name: "إدارة المشاريع والبرامج",
    templates: [
      { id: "project-proposal", name: "نموذج مقترح المشروع/البرنامج", category: "إدارة المشاريع والبرامج" },
      { id: "project-plan", name: "نموذج خطة تنفيذ المشروع/البرنامج", category: "إدارة المشاريع والبرامج" },
      { id: "project-report", name: "نموذج تقرير متابعة المشروع/البرنامج", category: "إدارة المشاريع والبرامج" },
      { id: "project-impact", name: "نموذج تقييم أثر المشروع/البرنامج", category: "إدارة المشاريع والبرامج" },
      { id: "project-closure", name: "نموذج إغلاق المشروع/البرنامج", category: "إدارة المشاريع والبرامج" },
    ],
  },
  {
    id: "meetings",
    name: "التوثيق والاجتماعات",
    templates: [
      { id: "meeting-gm-invite", name: "نموذج دعوة اجتماع الجمعية العمومية", category: "التوثيق والاجتماعات" },
      { id: "meeting-gm-agenda", name: "نموذج جدول أعمال اجتماع الجمعية العمومية", category: "التوثيق والاجتماعات" },
      { id: "meeting-gm-minutes", name: "نموذج محضر اجتماع الجمعية العمومية", category: "التوثيق والاجتماعات" },
      { id: "meeting-gm-decisions", name: "نموذج سجل قرارات الجمعية العمومية", category: "التوثيق والاجتماعات" },
      { id: "meeting-board-invite", name: "نموذج دعوة اجتماع مجلس الإدارة", category: "التوثيق والاجتماعات" },
      { id: "meeting-board-agenda", name: "نموذج جدول أعمال اجتماع مجلس الإدارة", category: "التوثيق والاجتماعات" },
      { id: "meeting-board-minutes", name: "نموذج محضر اجتماع مجلس الإدارة", category: "التوثيق والاجتماعات" },
      { id: "meeting-board-decisions", name: "نموذج سجل قرارات مجلس الإدارة", category: "التوثيق والاجتماعات" },
      { id: "meeting-exec-invite", name: "نموذج دعوة اجتماع الإدارة التنفيذية", category: "التوثيق والاجتماعات" },
      { id: "meeting-exec-agenda", name: "نموذج جدول أعمال اجتماع الإدارة التنفيذية", category: "التوثيق والاجتماعات" },
      { id: "meeting-exec-minutes", name: "نموذج محضر اجتماع الإدارة التنفيذية", category: "التوثيق والاجتماعات" },
      { id: "meeting-exec-decisions", name: "نموذج سجل قرارات الإدارة التنفيذية", category: "التوثيق والاجتماعات" },
      { id: "meeting-committee-invite", name: "نموذج دعوة اجتماع اللجان (المتخصصة/الفرعية)", category: "التوثيق والاجتماعات" },
      { id: "meeting-committee-agenda", name: "نموذج جدول أعمال اجتماع اللجان", category: "التوثيق والاجتماعات" },
      { id: "meeting-committee-minutes", name: "نموذج محضر اجتماع اللجان", category: "التوثيق والاجتماعات" },
      { id: "meeting-committee-decisions", name: "نموذج سجل قرارات اللجان", category: "التوثيق والاجتماعات" },
      { id: "meeting-attendance", name: "نموذج سجل الحضور والغياب للاجتماعات", category: "التوثيق والاجتماعات" },
      { id: "meeting-decisions-followup", name: "نموذج تقرير متابعة تنفيذ القرارات", category: "التوثيق والاجتماعات" },
    ],
  },
  {
    id: "data",
    name: "إدارة البيانات والتقنية",
    templates: [
      { id: "data-security", name: "نموذج سياسة أمن المعلومات والبيانات", category: "إدارة البيانات والتقنية" },
      { id: "data-privacy", name: "نموذج سياسة الخصوصية وحماية البيانات", category: "إدارة البيانات والتقنية" },
      { id: "data-recovery", name: "نموذج خطة التعافي من الكوارث واستمرارية الأعمال", category: "إدارة البيانات والتقنية" },
      { id: "data-systems", name: "نموذج سجل الأنظمة والبرمجيات", category: "إدارة البيانات والتقنية" },
    ],
  },
  {
    id: "communications",
    name: "الاتصال والعلاقات العامة",
    templates: [
      { id: "comm-plan", name: "نموذج خطة الاتصال المؤسسي", category: "الاتصال والعلاقات العامة" },
      { id: "comm-press", name: "نموذج بيان صحفي", category: "الاتصال والعلاقات العامة" },
      { id: "comm-media-report", name: "نموذج تقرير إعلامي", category: "الاتصال والعلاقات العامة" },
      { id: "comm-crisis", name: "نموذج سياسة إدارة الأزمات الإعلامية", category: "الاتصال والعلاقات العامة" },
      { id: "comm-identity", name: "نموذج دليل الهوية البصرية للجمعية", category: "الاتصال والعلاقات العامة" },
    ],
  },
  {
    id: "partnerships",
    name: "الشراكات وتنمية الموارد",
    templates: [
      { id: "partner-agreement", name: "نموذج اتفاقية شراكة/تعاون", category: "الشراكات وتنمية الموارد" },
      { id: "partner-mou", name: "نموذج مذكرة تفاهم (MoU)", category: "الشراكات وتنمية الموارد" },
      { id: "partner-funding", name: "نموذج مقترح تمويل/دعم", category: "الشراكات وتنمية الموارد" },
      { id: "partner-donors", name: "نموذج تقرير المانحين والشركاء", category: "الشراكات وتنمية الموارد" },
      { id: "partner-registry", name: "نموذج سجل الشركاء والجهات الداعمة", category: "الشراكات وتنمية الموارد" },
      { id: "partner-donations", name: "نموذج سياسة قبول التبرعات", category: "الشراكات وتنمية الموارد" },
    ],
  },
  {
    id: "beneficiaries",
    name: "خدمة المستفيدين وأصحاب المصلحة",
    templates: [
      { id: "beneficiary-policy", name: "نموذج سياسة خدمة المستفيدين", category: "خدمة المستفيدين وأصحاب المصلحة" },
      { id: "beneficiary-survey", name: "نموذج استبيان رضا المستفيدين", category: "خدمة المستفيدين وأصحاب المصلحة" },
      { id: "beneficiary-complaints", name: "نموذج سجل الشكاوى والمقترحات", category: "خدمة المستفيدين وأصحاب المصلحة" },
      { id: "beneficiary-stakeholders", name: "نموذج تقرير أصحاب المصلحة", category: "خدمة المستفيدين وأصحاب المصلحة" },
    ],
  },
  {
    id: "reports",
    name: "التقارير الخارجية",
    templates: [
      { id: "report-annual", name: "نموذج التقرير السنوي للجمعية", category: "التقارير الخارجية" },
      { id: "report-impact", name: "نموذج تقرير الأثر الاجتماعي", category: "التقارير الخارجية" },
      { id: "report-transparency", name: "نموذج تقرير الشفافية والإفصاح", category: "التقارير الخارجية" },
    ],
  },
];

export const ALL_TEMPLATES: FormTemplate[] = FORM_CATEGORIES.flatMap(c => c.templates);

export function getTemplateById(id: string): FormTemplate | undefined {
  return ALL_TEMPLATES.find(t => t.id === id);
}

export function getCategoryById(id: string): FormCategory | undefined {
  return FORM_CATEGORIES.find(c => c.id === id);
}
