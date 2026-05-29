import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useListFormTemplates, useGenerateForm, useGenerateFreeForm } from "@workspace/api-client-react";
import { useFormContext } from "@/lib/FormContext";
import { useSettings } from "@/lib/SettingsContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Loader2, ArrowRight, Plus, X, FileText, Wand2 } from "lucide-react";

export default function GenerateForm() {
  const [, setLocation] = useLocation();
  const { setGeneratedForm } = useFormContext();
  const { toast } = useToast();
  const settings = useSettings();
  const { data: categories, isLoading: categoriesLoading } = useListFormTemplates();
  const generateMutation = useGenerateForm();
  const generateFreeMutation = useGenerateFreeForm();

  // Template tab state
  const [templateId, setTemplateId] = useState<string>("");
  const [orgNameTemplate, setOrgNameTemplate] = useState("");
  const [additionalContext, setAdditionalContext] = useState("");

  // Free form tab state
  const [formTitle, setFormTitle] = useState("");
  const [formPurpose, setFormPurpose] = useState("");
  const [orgNameFree, setOrgNameFree] = useState("");
  const [sectionInput, setSectionInput] = useState("");
  const [suggestedSections, setSuggestedSections] = useState<string[]>([]);
  const [freeContext, setFreeContext] = useState("");

  const [activeTab, setActiveTab] = useState("template");

  useEffect(() => {
    const orgName = settings.orgName || "جمعية ارتكاز";
    setOrgNameTemplate(orgName);
    setOrgNameFree(orgName);
  }, [settings.orgName]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tpl = params.get("template");
    if (tpl) setTemplateId(tpl);
    const free = params.get("mode");
    if (free === "free") setActiveTab("free");
  }, []);

  const addSection = () => {
    const val = sectionInput.trim();
    if (!val) return;
    if (suggestedSections.includes(val)) return;
    setSuggestedSections(p => [...p, val]);
    setSectionInput("");
  };

  const removeSection = (s: string) => {
    setSuggestedSections(p => p.filter(x => x !== s));
  };

  const handleTemplateGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateId) {
      toast({ title: "خطأ", description: "يرجى اختيار القالب أولاً", variant: "destructive" });
      return;
    }
    try {
      const result = await generateMutation.mutateAsync({
        data: { templateId, organizationName: orgNameTemplate, additionalContext: additionalContext || null }
      });
      setGeneratedForm(result);
      toast({ title: "تم بنجاح", description: "تم توليد النموذج بنجاح" });
      setLocation("/preview");
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "فشل توليد النموذج";
      toast({ title: "حدث خطأ", description: msg, variant: "destructive" });
    }
  };

  const handleFreeGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      toast({ title: "خطأ", description: "يرجى إدخال عنوان النموذج", variant: "destructive" });
      return;
    }
    if (!formPurpose.trim()) {
      toast({ title: "خطأ", description: "يرجى وصف الغرض من النموذج", variant: "destructive" });
      return;
    }
    try {
      const result = await generateFreeMutation.mutateAsync({
        data: {
          formTitle: formTitle.trim(),
          formPurpose: formPurpose.trim(),
          organizationName: orgNameFree,
          suggestedSections: suggestedSections.length > 0 ? suggestedSections : undefined,
          additionalContext: freeContext || null,
        }
      });
      setGeneratedForm(result);
      toast({ title: "تم بنجاح", description: "تم توليد النموذج الحر بنجاح" });
      setLocation("/preview");
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "فشل توليد النموذج";
      toast({ title: "حدث خطأ", description: msg, variant: "destructive" });
    }
  };

  const isPending = generateMutation.isPending || generateFreeMutation.isPending;

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <Button variant="ghost" onClick={() => setLocation("/templates")} className="mb-4 gap-2 text-slate-500">
          <ArrowRight className="w-4 h-4" /> عودة
        </Button>
        <h1 className="text-3xl font-bold text-slate-900">توليد نموذج بالذكاء الاصطناعي</h1>
        <p className="text-slate-500 mt-2">اختر طريقة التوليد: من قالب جاهز أو نموذج حر بمعطياتك الخاصة.</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} dir="rtl">
        <TabsList className="grid grid-cols-2 w-full h-14">
          <TabsTrigger value="template" className="gap-2 text-sm font-semibold h-full">
            <FileText className="w-5 h-5" />
            من قالب معتمد
          </TabsTrigger>
          <TabsTrigger value="free" className="gap-2 text-sm font-semibold h-full">
            <Wand2 className="w-5 h-5" />
            نموذج حر
          </TabsTrigger>
        </TabsList>

        {/* ====== تبويب القوالب ====== */}
        <TabsContent value="template">
          <Card className="shadow-lg border-0 ring-1 ring-slate-200">
            <form onSubmit={handleTemplateGenerate}>
              <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-6">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" /> من قالب معتمد
                </CardTitle>
                <CardDescription>اختر أحد 74 قالباً مؤسسياً جاهزاً وخصّصه باحتياجاتك.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                <div className="space-y-3">
                  <Label className="text-base font-semibold">القالب المطلوب *</Label>
                  <Select value={templateId} onValueChange={setTemplateId} disabled={categoriesLoading}>
                    <SelectTrigger className="h-12 text-base" data-testid="select-template">
                      <SelectValue placeholder="اختر القالب من القائمة..." />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((cat) => (
                        <div key={cat.id}>
                          <div className="px-2 py-1.5 text-sm font-bold text-slate-500 bg-slate-50">{cat.name}</div>
                          {cat.templates.map(tpl => (
                            <SelectItem key={tpl.id} value={tpl.id} className="mr-4">
                              {tpl.name}
                            </SelectItem>
                          ))}
                        </div>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3">
                  <Label className="text-base font-semibold">اسم المنظمة</Label>
                  <Input
                    value={orgNameTemplate}
                    onChange={(e) => setOrgNameTemplate(e.target.value)}
                    className="h-12 text-base"
                    placeholder="أدخل اسم الجهة..."
                    data-testid="input-org-name"
                  />
                  <p className="text-sm text-slate-500">سيتم استخدامه في كليشة النموذج.</p>
                </div>

                <div className="space-y-3">
                  <Label className="text-base font-semibold">سياق إضافي (اختياري)</Label>
                  <Textarea
                    value={additionalContext}
                    onChange={(e) => setAdditionalContext(e.target.value)}
                    className="min-h-[100px] text-base resize-y"
                    placeholder="أضف أي تفاصيل خاصة تريد تضمينها في النموذج..."
                    data-testid="input-context"
                  />
                </div>
              </CardContent>
              <div className="p-6 bg-slate-50 rounded-b-xl border-t border-slate-100 flex justify-end">
                <Button
                  type="submit"
                  size="lg"
                  className="gap-2 px-8 bg-primary hover:bg-primary/90 text-white shadow-md"
                  disabled={isPending || !templateId}
                  data-testid="btn-generate-submit"
                >
                  {generateMutation.isPending ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> جاري التوليد بذكاء...</>
                  ) : (
                    <><Sparkles className="w-5 h-5" /> توليد النموذج الآن</>
                  )}
                </Button>
              </div>
            </form>
          </Card>
        </TabsContent>

        {/* ====== تبويب النموذج الحر ====== */}
        <TabsContent value="free">
          <Card className="shadow-lg border-0 ring-1 ring-slate-200">
            <form onSubmit={handleFreeGenerate}>
              <CardHeader className="bg-primary/5 border-b border-primary/10 pb-6">
                <CardTitle className="flex items-center gap-2">
                  <Wand2 className="w-5 h-5 text-primary" /> نموذج حر
                </CardTitle>
                <CardDescription>
                  صِف ما تحتاجه وسيبني الذكاء الاصطناعي نموذجاً مخصصاً بالكامل بناءً على معطياتك.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">

                <div className="space-y-3">
                  <Label className="text-base font-semibold">عنوان النموذج *</Label>
                  <Input
                    value={formTitle}
                    onChange={e => setFormTitle(e.target.value)}
                    className="h-12 text-base"
                    placeholder="مثال: نموذج طلب إجازة اضطرارية، نموذج توثيق حادثة أمنية..."
                    data-testid="input-free-title"
                  />
                </div>

                <div className="space-y-3">
                  <Label className="text-base font-semibold">الغرض من النموذج *</Label>
                  <Textarea
                    value={formPurpose}
                    onChange={e => setFormPurpose(e.target.value)}
                    className="min-h-[120px] text-base resize-y"
                    placeholder="اشرح بتفصيل: ما الهدف من هذا النموذج؟ من يستخدمه؟ ما البيانات التي يجمعها؟ ما الإجراء الذي يوثقه؟&#10;&#10;مثال: نموذج يستخدمه موظفو الجمعية لطلب تمويل مشروع طارئ، يجمع بيانات المشروع والميزانية المطلوبة وسبب الطوارئ ويُرفع للمدير المالي للموافقة..."
                    data-testid="input-free-purpose"
                  />
                </div>

                <div className="space-y-3">
                  <Label className="text-base font-semibold">اسم المنظمة</Label>
                  <Input
                    value={orgNameFree}
                    onChange={e => setOrgNameFree(e.target.value)}
                    className="h-12 text-base"
                    placeholder="جمعية ارتكاز"
                  />
                </div>

                <div className="space-y-3">
                  <Label className="text-base font-semibold">أقسام مقترحة (اختياري)</Label>
                  <p className="text-sm text-slate-500">أضف أسماء الأقسام التي تريد تضمينها وسيبني الذكاء الاصطناعي محتواها.</p>
                  <div className="flex gap-2">
                    <Input
                      value={sectionInput}
                      onChange={e => setSectionInput(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addSection(); } }}
                      placeholder="اسم القسم ثم Enter أو اضغط إضافة..."
                      className="flex-1"
                      data-testid="input-section"
                    />
                    <Button type="button" variant="outline" onClick={addSection} className="gap-1 shrink-0">
                      <Plus className="w-4 h-4" /> إضافة
                    </Button>
                  </div>
                  {suggestedSections.length > 0 && (
                    <div className="flex flex-wrap gap-2 p-3 bg-slate-50 rounded-lg">
                      {suggestedSections.map(s => (
                        <Badge key={s} variant="secondary" className="gap-1 py-1 px-3 text-sm">
                          {s}
                          <button type="button" onClick={() => removeSection(s)} className="hover:text-destructive">
                            <X className="w-3 h-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <Label className="text-base font-semibold">تفاصيل إضافية (اختياري)</Label>
                  <Textarea
                    value={freeContext}
                    onChange={e => setFreeContext(e.target.value)}
                    className="min-h-[80px] text-base resize-y"
                    placeholder="أي متطلبات خاصة، لغة مميزة، متطلبات نظامية، إلخ..."
                    data-testid="input-free-context"
                  />
                </div>
              </CardContent>
              <div className="p-6 bg-primary/5 rounded-b-xl border-t border-primary/10 flex justify-end">
                <Button
                  type="submit"
                  size="lg"
                  className="gap-2 px-8 bg-primary hover:bg-primary/90 text-white shadow-md"
                  disabled={isPending || !formTitle.trim() || !formPurpose.trim()}
                  data-testid="btn-free-generate-submit"
                >
                  {generateFreeMutation.isPending ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> الذكاء الاصطناعي يبتكر نموذجك...</>
                  ) : (
                    <><Wand2 className="w-5 h-5" /> ابتكر النموذج الحر</>
                  )}
                </Button>
              </div>
            </form>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
