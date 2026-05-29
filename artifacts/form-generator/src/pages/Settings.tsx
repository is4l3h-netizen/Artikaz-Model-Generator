import { useState, useRef, useEffect } from "react";
import { useGetSettings, useUpdateSettings } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Building2, Image, Bot, User, Save, Upload, X, Eye, EyeOff,
  Phone, Mail, MapPin, Hash
} from "lucide-react";
import { getGetSettingsQueryKey } from "@workspace/api-client-react";

export default function Settings() {
  const { data, isLoading } = useGetSettings();
  const updateMutation = useUpdateSettings();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showPassword, setShowPassword] = useState(false);

  const [letterhead, setLetterhead] = useState({
    orgName: "",
    registrationNumber: "",
    address: "",
    contactNumber: "",
    email: "",
  });
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [aiModel, setAiModel] = useState("gemini-2.5-flash");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    if (data) {
      setLetterhead({
        orgName: data.orgName ?? "",
        registrationNumber: data.registrationNumber ?? "",
        address: data.address ?? "",
        contactNumber: data.contactNumber ?? "",
        email: data.email ?? "",
      });
      setLogoPreview(data.logoBase64 ?? null);
      setAiModel(data.aiModel ?? "gemini-2.5-flash");
      setUsername(data.username ?? "");
    }
  }, [data]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024 * 2) {
      toast({ title: "خطأ", description: "حجم الشعار يجب أن لا يتجاوز 2MB", variant: "destructive" });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setLogoPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const saveLetterhead = async () => {
    await updateMutation.mutateAsync({ data: { ...letterhead, logoBase64: logoPreview } });
    queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
    toast({ title: "تم الحفظ", description: "تم حفظ بيانات الكليشة بنجاح" });
  };

  const saveLogo = async () => {
    await updateMutation.mutateAsync({ data: { logoBase64: logoPreview } });
    queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
    toast({ title: "تم الحفظ", description: "تم حفظ الشعار بنجاح" });
  };

  const saveAI = async () => {
    await updateMutation.mutateAsync({ data: { aiModel } });
    queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
    toast({ title: "تم الحفظ", description: "تم حفظ إعدادات الذكاء الاصطناعي بنجاح" });
  };

  const saveUser = async () => {
    if (password && password !== confirmPassword) {
      toast({ title: "خطأ", description: "كلمة المرور وتأكيدها غير متطابقين", variant: "destructive" });
      return;
    }
    await updateMutation.mutateAsync({ data: { username, password: password || undefined } });
    queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
    setPassword("");
    setConfirmPassword("");
    toast({ title: "تم الحفظ", description: "تم حفظ بيانات المستخدم بنجاح" });
  };

  if (isLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">الإعدادات</h1>
        <p className="text-slate-500 mt-2">إدارة إعدادات النظام والكليشة والذكاء الاصطناعي.</p>
      </div>

      <Tabs defaultValue="letterhead" dir="rtl">
        <TabsList className="grid grid-cols-4 w-full">
          <TabsTrigger value="letterhead" className="gap-2 text-xs sm:text-sm">
            <Building2 className="w-4 h-4" /> الكليشة
          </TabsTrigger>
          <TabsTrigger value="logo" className="gap-2 text-xs sm:text-sm">
            <Image className="w-4 h-4" /> الشعار
          </TabsTrigger>
          <TabsTrigger value="ai" className="gap-2 text-xs sm:text-sm">
            <Bot className="w-4 h-4" /> الذكاء الاصطناعي
          </TabsTrigger>
          <TabsTrigger value="user" className="gap-2 text-xs sm:text-sm">
            <User className="w-4 h-4" /> الحساب
          </TabsTrigger>
        </TabsList>

        {/* ===== تبويب الكليشة ===== */}
        <TabsContent value="letterhead">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-primary" /> بيانات الكليشة
              </CardTitle>
              <CardDescription>هذه البيانات تظهر في رأس وتذييل كل نموذج يتم توليده.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-slate-500" /> اسم الجمعية
                </Label>
                <Input
                  value={letterhead.orgName}
                  onChange={e => setLetterhead(p => ({ ...p, orgName: e.target.value }))}
                  placeholder="جمعية ارتكاز"
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Hash className="w-4 h-4 text-slate-500" /> رقم تسجيل الجمعية
                </Label>
                <Input
                  value={letterhead.registrationNumber}
                  onChange={e => setLetterhead(p => ({ ...p, registrationNumber: e.target.value }))}
                  placeholder="12345678"
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-500" /> العنوان
                </Label>
                <Input
                  value={letterhead.address}
                  onChange={e => setLetterhead(p => ({ ...p, address: e.target.value }))}
                  placeholder="الرياض، المملكة العربية السعودية"
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-500" /> رقم التواصل
                </Label>
                <Input
                  value={letterhead.contactNumber}
                  onChange={e => setLetterhead(p => ({ ...p, contactNumber: e.target.value }))}
                  placeholder="0112345678"
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-500" /> البريد الإلكتروني
                </Label>
                <Input
                  value={letterhead.email}
                  onChange={e => setLetterhead(p => ({ ...p, email: e.target.value }))}
                  placeholder="info@ertikaz.org.sa"
                  dir="ltr"
                  type="email"
                />
              </div>
              <Button
                onClick={saveLetterhead}
                disabled={updateMutation.isPending}
                className="w-full gap-2 bg-primary text-white"
              >
                <Save className="w-4 h-4" />
                {updateMutation.isPending ? "جاري الحفظ..." : "حفظ بيانات الكليشة"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===== تبويب الشعار ===== */}
        <TabsContent value="logo">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Image className="w-5 h-5 text-primary" /> شعار الجمعية
              </CardTitle>
              <CardDescription>يظهر الشعار في أعلى يمين كل نموذج مطبوع. الحجم الأقصى 2MB.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div
                className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors"
                onClick={() => fileInputRef.current?.click()}
              >
                {logoPreview ? (
                  <img src={logoPreview} alt="الشعار" className="max-h-32 mx-auto object-contain" />
                ) : (
                  <div className="space-y-3 text-slate-400">
                    <Upload className="w-12 h-12 mx-auto" />
                    <p className="font-medium">اضغط لرفع الشعار</p>
                    <p className="text-sm">PNG, JPG, SVG — حتى 2MB</p>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleLogoUpload}
                />
              </div>

              {logoPreview && (
                <Button
                  variant="outline"
                  className="w-full gap-2 text-destructive border-destructive/30 hover:bg-destructive/10"
                  onClick={() => setLogoPreview(null)}
                >
                  <X className="w-4 h-4" /> حذف الشعار
                </Button>
              )}

              <Button
                onClick={saveLogo}
                disabled={updateMutation.isPending}
                className="w-full gap-2 bg-primary text-white"
              >
                <Save className="w-4 h-4" />
                {updateMutation.isPending ? "جاري الحفظ..." : "حفظ الشعار"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===== تبويب الذكاء الاصطناعي ===== */}
        <TabsContent value="ai">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bot className="w-5 h-5 text-primary" /> إعدادات الذكاء الاصطناعي
              </CardTitle>
              <CardDescription>اختر موديل Gemini المستخدم لتوليد النماذج.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label>موديل Gemini</Label>
                <div className="grid grid-cols-1 gap-3">
                  {[
                    { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash", desc: "الأحدث والأكثر دقة — مُوصى به" },
                    { id: "gemini-2.0-flash", label: "Gemini 2.0 Flash", desc: "سريع ودقيق" },
                    { id: "gemini-2.0-flash-lite", label: "Gemini 2.0 Flash Lite", desc: "الأخف وزناً والأسرع" },
                  ].map(model => (
                    <div
                      key={model.id}
                      onClick={() => setAiModel(model.id)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        aiModel === model.id
                          ? "border-primary bg-primary/5"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-bold text-slate-800">{model.label}</p>
                          <p className="text-sm text-slate-500 mt-1">{model.desc}</p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-2 transition-colors ${
                          aiModel === model.id ? "bg-primary border-primary" : "border-slate-300"
                        }`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Button
                onClick={saveAI}
                disabled={updateMutation.isPending}
                className="w-full gap-2 bg-primary text-white"
              >
                <Save className="w-4 h-4" />
                {updateMutation.isPending ? "جاري الحفظ..." : "حفظ الإعدادات"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===== تبويب الحساب ===== */}
        <TabsContent value="user">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-primary" /> إعدادات الحساب
              </CardTitle>
              <CardDescription>تعديل اسم المستخدم وكلمة المرور.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-500" /> اسم المستخدم
                </Label>
                <Input
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="admin"
                  dir="ltr"
                />
              </div>
              <div className="space-y-2">
                <Label>كلمة المرور الجديدة</Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="اتركه فارغاً للإبقاء على كلمة المرور الحالية"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(p => !p)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                <Label>تأكيد كلمة المرور</Label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  placeholder="أعد إدخال كلمة المرور"
                  dir="ltr"
                />
              </div>
              <Button
                onClick={saveUser}
                disabled={updateMutation.isPending}
                className="w-full gap-2 bg-primary text-white"
              >
                <Save className="w-4 h-4" />
                {updateMutation.isPending ? "جاري الحفظ..." : "حفظ بيانات الحساب"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
