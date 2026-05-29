import { useLocation } from "wouter";
import { useFormContext } from "@/lib/FormContext";
import { useSettings } from "@/lib/SettingsContext";
import { Button } from "@/components/ui/button";
import { useSaveForm } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Printer, Save, ArrowRight, CheckCircle2 } from "lucide-react";
import { useEffect } from "react";

export default function PreviewForm() {
  const [, setLocation] = useLocation();
  const { generatedForm } = useFormContext();
  const { toast } = useToast();
  const saveMutation = useSaveForm();
  const settings = useSettings();

  useEffect(() => {
    if (!generatedForm) {
      toast({ title: "تنبيه", description: "لا يوجد نموذج لمعاينته. قم بتوليد نموذج أولاً." });
      setLocation("/generate");
    }
  }, [generatedForm, setLocation, toast]);

  if (!generatedForm) return null;

  const handlePrint = () => window.print();

  const handleSave = async () => {
    try {
      await saveMutation.mutateAsync({
        data: {
          templateId: generatedForm.templateId,
          templateName: generatedForm.templateName,
          category: generatedForm.category,
          introduction: generatedForm.introduction,
          sections: generatedForm.sections,
          organizationName: settings.orgName,
        }
      });
      toast({
        title: "تم الحفظ بنجاح",
        description: "تم حفظ النموذج في قاعدة البيانات.",
        action: <CheckCircle2 className="w-5 h-5 text-green-500" />
      });
      setLocation("/saved");
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : "فشل حفظ النموذج";
      toast({ title: "خطأ", description: msg, variant: "destructive" });
    }
  };

  const Letterhead = () => (
    <div className="flex justify-between items-start mb-8 text-sm">
      <div className="flex items-center gap-3">
        {settings.logoBase64 && (
          <img src={settings.logoBase64} alt="شعار" className="h-16 w-16 object-contain" />
        )}
        <div className="text-right font-bold space-y-1">
          <p className="text-xl">{settings.orgName}</p>
          {settings.registrationNumber && (
            <p className="text-slate-500 font-normal text-xs">رقم التسجيل: {settings.registrationNumber}</p>
          )}
          {settings.address && (
            <p className="text-slate-500 font-normal text-xs">{settings.address}</p>
          )}
        </div>
      </div>
      <div className="text-left font-semibold space-y-1 text-slate-600 text-xs">
        <p>التاريخ: {new Date().toLocaleDateString('ar-SA')}</p>
        <p>رقم النموذج: ____</p>
        {settings.contactNumber && <p>هاتف: {settings.contactNumber}</p>}
        {settings.email && <p>{settings.email}</p>}
      </div>
    </div>
  );

  const Footer = () => (
    <div className="mt-16 pt-6 border-t-[3px] border-double border-slate-800 text-center text-xs text-slate-500 print:absolute print:bottom-8 print:left-0 print:right-0">
      {settings.orgName}
      {settings.registrationNumber ? ` | س.ت: ${settings.registrationNumber}` : ""}
      {settings.contactNumber ? ` | ${settings.contactNumber}` : ""}
      {settings.email ? ` | ${settings.email}` : ""}
    </div>
  );

  const renderFormContent = () => (
    <div className="bg-white print:shadow-none shadow-xl border border-slate-200 print:border-none mx-auto p-8 md:p-12 min-h-[1056px] w-full max-w-[794px] text-slate-900 relative" id="printable-form">
      <Letterhead />
      <div className="border-t-[3px] border-double border-slate-800 mb-10 w-full" />

      <h1 className="text-2xl md:text-3xl font-black text-center mb-8 text-primary">
        {generatedForm.templateName}
      </h1>

      {generatedForm.introduction && (
        <div className="mb-10 text-justify leading-relaxed text-lg bg-slate-50 print:bg-transparent p-4 rounded-lg">
          {generatedForm.introduction}
        </div>
      )}

      <div className="space-y-10">
        {generatedForm.sections.map((section, idx) => (
          <div key={idx} className="space-y-4">
            <h2 className="text-xl font-bold text-slate-800 border-r-4 border-primary pr-3 py-1 bg-slate-50 print:bg-transparent">
              {section.title}
            </h2>
            <div className="text-justify leading-relaxed text-slate-700 whitespace-pre-wrap">
              {section.content}
            </div>
            {section.fields && section.fields.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 mt-6">
                {section.fields.map((field, fIdx) => (
                  <div key={fIdx} className="flex items-end gap-2">
                    <span className="font-semibold whitespace-nowrap min-w-[120px]">{field}:</span>
                    <div className="flex-1 border-b-2 border-dotted border-slate-300 min-h-[1.5rem]" />
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-20 pt-10 border-t border-slate-200 grid grid-cols-2 gap-8">
        <div className="text-center space-y-8">
          <p className="font-bold">اسم الموظف / المُعد</p>
          <div className="border-b border-slate-400 w-48 mx-auto" />
        </div>
        <div className="text-center space-y-8">
          <p className="font-bold">اعتماد المدير / المسؤول</p>
          <div className="border-b border-slate-400 w-48 mx-auto" />
        </div>
      </div>

      <Footer />
    </div>
  );

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between no-print bg-white p-4 rounded-xl shadow-sm border border-slate-200 sticky top-20 z-30">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => setLocation("/generate")} className="gap-2">
            <ArrowRight className="w-4 h-4" /> تعديل
          </Button>
          <h2 className="font-bold text-lg hidden md:block">معاينة: {generatedForm.templateName}</h2>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handlePrint} className="gap-2" data-testid="btn-print">
            <Printer className="w-4 h-4" />
            <span className="hidden md:inline">طباعة / PDF</span>
          </Button>
          <Button onClick={handleSave} className="gap-2 bg-primary text-white hover:bg-primary/90" disabled={saveMutation.isPending} data-testid="btn-save">
            <Save className="w-4 h-4" />
            <span className="hidden md:inline">{saveMutation.isPending ? "جاري الحفظ..." : "حفظ النموذج"}</span>
          </Button>
        </div>
      </div>

      <div className="py-4">
        {renderFormContent()}
      </div>
    </div>
  );
}
