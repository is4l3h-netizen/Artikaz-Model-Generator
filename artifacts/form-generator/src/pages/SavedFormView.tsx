import { useRoute, useLocation } from "wouter";
import { useGetSavedForm } from "@workspace/api-client-react";
import { useSettings } from "@/lib/SettingsContext";
import { Button } from "@/components/ui/button";
import { Printer, ArrowRight, Loader2 } from "lucide-react";

export default function SavedFormView() {
  const [, params] = useRoute("/saved/:id");
  const [, setLocation] = useLocation();
  const id = params?.id ? parseInt(params.id) : 0;
  const settings = useSettings();

  const { data: form, isLoading, error } = useGetSavedForm(id, {
    query: { enabled: !!id && id > 0, queryKey: ["getSavedForm", id] }
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !form) {
    return (
      <div className="text-center py-20 text-slate-500">
        <h2 className="text-xl font-bold mb-2 text-destructive">خطأ في جلب النموذج</h2>
        <p>النموذج غير موجود أو تم حذفه.</p>
        <Button variant="outline" className="mt-6" onClick={() => setLocation("/saved")}>عودة للقائمة</Button>
      </div>
    );
  }

  const orgName = settings.orgName || form.organizationName || "جمعية ارتكاز";

  const Letterhead = () => (
    <div className="flex justify-between items-start mb-8 text-sm">
      <div className="flex items-center gap-3">
        {settings.logoBase64 && (
          <img src={settings.logoBase64} alt="شعار" className="h-16 w-16 object-contain" />
        )}
        <div className="text-right font-bold space-y-1">
          <p className="text-xl">{orgName}</p>
          {settings.registrationNumber && (
            <p className="text-slate-500 font-normal text-xs">رقم التسجيل: {settings.registrationNumber}</p>
          )}
          {settings.address && (
            <p className="text-slate-500 font-normal text-xs">{settings.address}</p>
          )}
        </div>
      </div>
      <div className="text-left font-semibold space-y-1 text-slate-600 text-xs">
        <p>تاريخ الإصدار: {new Date(form.savedAt).toLocaleDateString('ar-SA')}</p>
        <p>الرقم المرجعي: #{form.id}</p>
        {settings.contactNumber && <p>هاتف: {settings.contactNumber}</p>}
        {settings.email && <p>{settings.email}</p>}
      </div>
    </div>
  );

  const Footer = () => (
    <div className="mt-16 pt-6 border-t-[3px] border-double border-slate-800 text-center text-xs text-slate-500 print:absolute print:bottom-8 print:left-0 print:right-0">
      {orgName}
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
        {form.templateName}
      </h1>

      {form.introduction && (
        <div className="mb-10 text-justify leading-relaxed text-lg bg-slate-50 print:bg-transparent p-4 rounded-lg">
          {form.introduction}
        </div>
      )}

      <div className="space-y-10">
        {form.sections.map((section, idx) => (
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
          <p className="font-bold">المُعد</p>
          <div className="border-b border-slate-400 w-48 mx-auto" />
        </div>
        <div className="text-center space-y-8">
          <p className="font-bold">الاعتماد</p>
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
          <Button variant="ghost" onClick={() => setLocation("/saved")} className="gap-2">
            <ArrowRight className="w-4 h-4" /> عودة للقائمة
          </Button>
          <h2 className="font-bold text-lg hidden md:block">{form.templateName}</h2>
        </div>
        <Button onClick={() => window.print()} className="gap-2 bg-primary text-white" data-testid="btn-print-saved">
          <Printer className="w-4 h-4" />
          طباعة / تصدير PDF
        </Button>
      </div>

      <div className="py-4">
        {renderFormContent()}
      </div>
    </div>
  );
}
