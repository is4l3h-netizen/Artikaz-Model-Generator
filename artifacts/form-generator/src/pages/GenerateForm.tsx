import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useListFormTemplates, useGenerateForm } from "@workspace/api-client-react";
import { useFormContext } from "@/lib/FormContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Loader2, ArrowRight } from "lucide-react";

export default function GenerateForm() {
  const [, setLocation] = useLocation();
  const { setGeneratedForm } = useFormContext();
  const { toast } = useToast();
  const { data: categories, isLoading: categoriesLoading } = useListFormTemplates();
  const generateMutation = useGenerateForm();

  const [templateId, setTemplateId] = useState<string>("");
  const [organizationName, setOrganizationName] = useState("جمعية ارتكاز");
  const [additionalContext, setAdditionalContext] = useState("");

  // Parse URL params for pre-selected template
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tpl = params.get("template");
    if (tpl) {
      setTemplateId(tpl);
    }
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!templateId) {
      toast({ title: "خطأ", description: "يرجى اختيار القالب أولاً", variant: "destructive" });
      return;
    }

    try {
      const result = await generateMutation.mutateAsync({
        data: {
          templateId,
          organizationName,
          additionalContext: additionalContext || null,
        }
      });
      
      setGeneratedForm(result);
      toast({ title: "تم بنجاح", description: "تم توليد النموذج بنجاح" });
      setLocation("/preview");
    } catch (error: any) {
      toast({ title: "حدث خطأ", description: error?.message || "فشل توليد النموذج", variant: "destructive" });
    }
  };

  const templates = categories?.flatMap(c => c.templates) || [];

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <Button variant="ghost" onClick={() => setLocation("/templates")} className="mb-4 gap-2 text-slate-500">
          <ArrowRight className="w-4 h-4" /> عودة
        </Button>
        <h1 className="text-3xl font-bold text-slate-900">توليد نموذج بالذكاء الاصطناعي</h1>
        <p className="text-slate-500 mt-2">اختر القالب وقم بتزويد السياق وسيقوم الذكاء الاصطناعي ببناء النموذج كاملاً.</p>
      </div>

      <Card className="shadow-lg border-0 ring-1 ring-slate-200">
        <form onSubmit={handleGenerate}>
          <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-8">
            <CardTitle>بيانات النموذج</CardTitle>
            <CardDescription>املأ الحقول التالية لتخصيص مخرجات النموذج.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 pt-8">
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
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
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
                className="min-h-[120px] text-base resize-y"
                placeholder="أضف أي تفاصيل خاصة تريد تضمينها في النموذج (مثال: نرجو التركيز على قسم الموارد البشرية، أو أضف حقل لموافقة المدير العام...)"
                data-testid="input-context"
              />
            </div>
          </CardContent>
          <div className="p-6 bg-slate-50 rounded-b-xl border-t border-slate-100 flex justify-end">
            <Button 
              type="submit" 
              size="lg" 
              className="gap-2 px-8 bg-primary hover:bg-primary/90 text-white shadow-md shadow-primary/20"
              disabled={generateMutation.isPending || !templateId}
              data-testid="btn-generate-submit"
            >
              {generateMutation.isPending ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  جاري التوليد بذكاء...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  توليد النموذج الآن
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}