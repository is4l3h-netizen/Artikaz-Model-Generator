import { useState, useRef, useEffect } from "react";
import { useGetSettings, useUpdateSettings } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Building2, ImageIcon, Bot, User, Save, Upload, X, Eye, EyeOff,
  Phone, Mail, MapPin, Hash, Key, Thermometer, Cpu, Sliders, Info, CheckCircle2
} from "lucide-react";
import { getGetSettingsQueryKey } from "@workspace/api-client-react";

const AI_MODELS = [
  {
    id: "gemini-2.5-flash",
    label: "Gemini 2.5 Flash",
    desc: "الأحدث — أعلى دقة وأفضل فهماً للسياق",
    badge: "مُوصى به",
    badgeColor: "bg-green-100 text-green-700",
  },
  {
    id: "gemini-2.0-flash",
    label: "Gemini 2.0 Flash",
    desc: "سريع ودقيق — توازن ممتاز بين الجودة والسرعة",
    badge: "",
    badgeColor: "",
  },
  {
    id: "gemini-2.0-flash-lite",
    label: "Gemini 2.0 Flash Lite",
    desc: "الأخف وزناً والأسرع — مناسب للمهام البسيطة",
    badge: "اقتصادي",
    badgeColor: "bg-blue-100 text-blue-700",
  },
];

function InfoBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-2 p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-600">
      <Info className="w-4 h-4 shrink-0 mt-0.5 text-slate-400" />
      <span>{children}</span>
    </div>
  );
}

export default function Settings() {
  const { data, isLoading } = useGetSettings();
  const updateMutation = useUpdateSettings();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  const [letterhead, setLetterhead] = useState({
    orgName: "",
    registrationNumber: "",
    address: "",
    contactNumber: "",
    email: "",
  });
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const [aiModel, setAiModel] = useState("gemini-2.5-flash");
  const [aiTemperature, setAiTemperature] = useState(0.7);
  const [aiMaxTokens, setAiMaxTokens] = useState(8192);
  const [aiTopP, setAiTopP] = useState(0.95);
  const [aiApiKey, setAiApiKey] = useState("");
  const [hasCustomKey, setHasCustomKey] = useState(false);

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
      setAiTemperature(data.aiTemperature ?? 0.7);
      setAiMaxTokens(data.aiMaxTokens ?? 8192);
      setAiTopP(data.aiTopP ?? 0.95);
      setHasCustomKey(data.aiApiKey === "***");
      setAiApiKey("");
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

  const save = async (payload: Parameters<typeof updateMutation.mutateAsync>[0]["data"]) => {
    await updateMutation.mutateAsync({ data: payload });
    queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
  };

  const saveLetterhead = async () => {
    await save({ ...letterhead, logoBase64: logoPreview });
    toast({ title: "تم الحفظ", description: "تم حفظ بيانات الكليشة بنجاح" });
  };

  const saveLogo = async () => {
    await save({ logoBase64: logoPreview });
    toast({ title: "تم الحفظ", description: "تم حفظ الشعار بنجاح" });
  };

  const saveAI = async () => {
    const payload: Parameters<typeof updateMutation.mutateAsync>[0]["data"] = {
      aiModel,
      aiTemperature,
      aiMaxTokens,
      aiTopP,
    };
    if (aiApiKey.trim()) {
      payload.aiApiKey = aiApiKey.trim();
    }
    await save(payload);
    setAiApiKey("");
    setHasCustomKey(!!aiApiKey.trim() || hasCustomKey);
    toast({ title: "تم الحفظ", description: "تم حفظ إعدادات الذكاء الاصطناعي بنجاح" });
  };

  const clearApiKey = async () => {
    await save({ aiApiKey: null });
    setHasCustomKey(false);
    setAiApiKey("");
    toast({ title: "تم الحذف", description: "تم حذف مفتاح API المخصص" });
  };

  const saveUser = async () => {
    if (password && password !== confirmPassword) {
      toast({ title: "خطأ", description: "كلمة المرور وتأكيدها غير متطابقين", variant: "destructive" });
      return;
    }
    await save({ username, password: password || undefined });
    setPassword("");
    setConfirmPassword("");
    toast({ title: "تم الحفظ", description: "تم حفظ بيانات الحساب بنجاح" });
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
          <TabsTrigger value="letterhead" className="gap-1.5 text-xs sm:text-sm">
            <Building2 className="w-4 h-4" /> الكليشة
          </TabsTrigger>
          <TabsTrigger value="logo" className="gap-1.5 text-xs sm:text-sm">
            <ImageIcon className="w-4 h-4" /> الشعار
          </TabsTrigger>
          <TabsTrigger value="ai" className="gap-1.5 text-xs sm:text-sm">
            <Bot className="w-4 h-4" /> الذكاء الاصطناعي
          </TabsTrigger>
          <TabsTrigger value="user" className="gap-1.5 text-xs sm:text-sm">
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
              {[
                { icon: Building2, label: "اسم الجمعية", key: "orgName", placeholder: "جمعية ارتكاز", dir: "rtl" },
                { icon: Hash, label: "رقم تسجيل الجمعية", key: "registrationNumber", placeholder: "12345678", dir: "ltr" },
                { icon: MapPin, label: "العنوان", key: "address", placeholder: "الرياض، المملكة العربية السعودية", dir: "rtl" },
                { icon: Phone, label: "رقم التواصل", key: "contactNumber", placeholder: "0112345678", dir: "ltr" },
                { icon: Mail, label: "البريد الإلكتروني", key: "email", placeholder: "info@ertikaz.org.sa", dir: "ltr" },
              ].map(({ icon: Icon, label, key, placeholder, dir }) => (
                <div key={key} className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-slate-500" /> {label}
                  </Label>
                  <Input
                    value={letterhead[key as keyof typeof letterhead]}
                    onChange={e => setLetterhead(p => ({ ...p, [key]: e.target.value }))}
                    placeholder={placeholder}
                    dir={dir}
                  />
                </div>
              ))}
              <Button onClick={saveLetterhead} disabled={updateMutation.isPending} className="w-full gap-2 bg-primary text-white">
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
                <ImageIcon className="w-5 h-5 text-primary" /> شعار الجمعية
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
                <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
              </div>
              {logoPreview && (
                <Button variant="outline" className="w-full gap-2 text-destructive border-destructive/30 hover:bg-destructive/10" onClick={() => setLogoPreview(null)}>
                  <X className="w-4 h-4" /> حذف الشعار
                </Button>
              )}
              <Button onClick={saveLogo} disabled={updateMutation.isPending} className="w-full gap-2 bg-primary text-white">
                <Save className="w-4 h-4" />
                {updateMutation.isPending ? "جاري الحفظ..." : "حفظ الشعار"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ===== تبويب الذكاء الاصطناعي ===== */}
        <TabsContent value="ai">
          <div className="space-y-5">

            {/* موديل Gemini */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Cpu className="w-5 h-5 text-primary" /> موديل Gemini
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {AI_MODELS.map(model => (
                  <div
                    key={model.id}
                    onClick={() => setAiModel(model.id)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      aiModel === model.id ? "border-primary bg-primary/5" : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-slate-800">{model.label}</p>
                          {model.badge && (
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${model.badgeColor}`}>
                              {model.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-500">{model.desc}</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        aiModel === model.id ? "bg-primary border-primary" : "border-slate-300"
                      }`}>
                        {aiModel === model.id && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* معاملات التوليد */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Sliders className="w-5 h-5 text-primary" /> معاملات التوليد
                </CardTitle>
                <CardDescription>تحكم في طريقة استجابة الذكاء الاصطناعي عند توليد النماذج.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">

                {/* Temperature */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2 font-semibold">
                      <Thermometer className="w-4 h-4 text-orange-500" /> درجة الإبداع (Temperature)
                    </Label>
                    <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                      aiTemperature <= 0.4 ? "bg-blue-100 text-blue-700" :
                      aiTemperature <= 0.8 ? "bg-green-100 text-green-700" :
                      aiTemperature <= 1.2 ? "bg-yellow-100 text-yellow-700" :
                      "bg-red-100 text-red-700"
                    }`}>
                      {aiTemperature.toFixed(2)}
                    </span>
                  </div>
                  <Slider
                    value={[aiTemperature]}
                    onValueChange={([v]) => setAiTemperature(Math.round(v * 100) / 100)}
                    min={0}
                    max={2}
                    step={0.05}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>0 — محدد جداً</span>
                    <span className="text-green-600 font-medium">0.7 موصى به</span>
                    <span>2 — إبداعي جداً</span>
                  </div>
                  <InfoBox>
                    القيم المنخفضة تُعطي ردوداً أكثر دقة واتساقاً. القيم العالية تُعطي ردوداً أكثر تنوعاً وإبداعاً.
                    للنماذج المؤسسية يُنصح بـ 0.5–0.9.
                  </InfoBox>
                </div>

                {/* Max Tokens */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2 font-semibold">
                      <Cpu className="w-4 h-4 text-purple-500" /> الحد الأقصى للرد (Max Tokens)
                    </Label>
                    <span className="text-sm font-bold px-3 py-1 rounded-full bg-purple-100 text-purple-700">
                      {aiMaxTokens.toLocaleString("ar")}
                    </span>
                  </div>
                  <Slider
                    value={[aiMaxTokens]}
                    onValueChange={([v]) => setAiMaxTokens(Math.round(v / 1024) * 1024)}
                    min={2048}
                    max={65536}
                    step={1024}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>2,048</span>
                    <span className="text-green-600 font-medium">8,192 موصى به</span>
                    <span>65,536</span>
                  </div>
                  <InfoBox>
                    يحدد الطول الأقصى لاستجابة الذكاء الاصطناعي. النماذج المعقدة تحتاج قيماً أعلى.
                    8,192 كافية لمعظم النماذج. ارفع القيمة للنماذج الكبيرة جداً.
                  </InfoBox>
                </div>

                {/* Top-P */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2 font-semibold">
                      <Sliders className="w-4 h-4 text-blue-500" /> التنويع الاحتمالي (Top-P)
                    </Label>
                    <span className="text-sm font-bold px-3 py-1 rounded-full bg-blue-100 text-blue-700">
                      {aiTopP.toFixed(2)}
                    </span>
                  </div>
                  <Slider
                    value={[aiTopP]}
                    onValueChange={([v]) => setAiTopP(Math.round(v * 100) / 100)}
                    min={0.1}
                    max={1}
                    step={0.05}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>0.1 — محافظ</span>
                    <span className="text-green-600 font-medium">0.95 موصى به</span>
                    <span>1.0 — مفتوح</span>
                  </div>
                  <InfoBox>
                    يتحكم في تنوع الكلمات التي يختار منها الموديل. 0.95 يوفر توازناً ممتازاً بين الجودة والتنوع.
                  </InfoBox>
                </div>
              </CardContent>
            </Card>

            {/* مفتاح API المخصص */}
            <Card>
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Key className="w-5 h-5 text-primary" /> مفتاح Gemini API المخصص
                </CardTitle>
                <CardDescription>
                  اختياري — إذا تركته فارغاً سيستخدم النظام المفتاح الافتراضي.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {hasCustomKey && (
                  <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0" />
                    <span className="text-sm text-green-700 font-medium">مفتاح API مخصص مُفعَّل</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={clearApiKey}
                      className="mr-auto text-red-500 hover:text-red-700 hover:bg-red-50 h-7 px-2"
                    >
                      <X className="w-3.5 h-3.5 mr-1" /> حذف
                    </Button>
                  </div>
                )}
                <div className="space-y-2">
                  <Label>{hasCustomKey ? "تحديث المفتاح" : "إضافة مفتاح"}</Label>
                  <div className="relative">
                    <Input
                      type={showApiKey ? "text" : "password"}
                      value={aiApiKey}
                      onChange={e => setAiApiKey(e.target.value)}
                      placeholder="AIza..."
                      dir="ltr"
                      className="pl-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowApiKey(p => !p)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <InfoBox>
                    يمكنك الحصول على مفتاح API من{" "}
                    <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="text-primary underline">
                      Google AI Studio
                    </a>
                    . المفتاح يُخزَّن بأمان ولن يظهر مرة أخرى.
                  </InfoBox>
                </div>
              </CardContent>
            </Card>

            <Button
              onClick={saveAI}
              disabled={updateMutation.isPending}
              size="lg"
              className="w-full gap-2 bg-primary text-white"
            >
              <Save className="w-5 h-5" />
              {updateMutation.isPending ? "جاري الحفظ..." : "حفظ إعدادات الذكاء الاصطناعي"}
            </Button>
          </div>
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
                <Input value={username} onChange={e => setUsername(e.target.value)} placeholder="admin" dir="ltr" />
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
              <Button onClick={saveUser} disabled={updateMutation.isPending} className="w-full gap-2 bg-primary text-white">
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
