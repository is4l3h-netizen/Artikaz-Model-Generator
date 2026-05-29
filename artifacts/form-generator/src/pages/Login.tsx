import { useState, FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";

interface LoginProps {
  onLogin: (username: string, password: string) => Promise<void>;
  error?: string;
  isLoading?: boolean;
}

export default function Login({ onLogin, error, isLoading }: LoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onLogin(username, password);
  };

  return (
    <div
      className="min-h-screen bg-slate-900 flex items-center justify-center p-4"
      dir="rtl"
    >
      <div className="w-full max-w-md space-y-6">
        {/* Logo & Title */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto shadow-lg">
            <span className="text-white text-3xl font-bold">ع</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">جمعية ارتكاز</h1>
            <p className="text-slate-400 text-sm mt-1">نظام إنتاج النماذج المؤسسية</p>
          </div>
        </div>

        {/* Login Card */}
        <Card className="border-0 shadow-2xl bg-white">
          <CardHeader className="pb-2 pt-6 px-6">
            <h2 className="text-xl font-bold text-slate-800 text-center">تسجيل الدخول</h2>
            <p className="text-slate-500 text-sm text-center">أدخل بيانات حسابك للمتابعة</p>
          </CardHeader>
          <CardContent className="px-6 pb-6">
            <form onSubmit={handleSubmit} className="space-y-5 mt-4">
              <div className="space-y-2">
                <Label className="font-semibold text-slate-700">اسم المستخدم</Label>
                <Input
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="admin"
                  dir="ltr"
                  autoComplete="username"
                  autoFocus
                  className="h-11 text-base"
                  data-testid="input-username"
                />
              </div>

              <div className="space-y-2">
                <Label className="font-semibold text-slate-700">كلمة المرور</Label>
                <div className="relative">
                  <Input
                    type={showPw ? "text" : "password"}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    dir="ltr"
                    autoComplete="current-password"
                    className="h-11 text-base pl-10"
                    data-testid="input-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(p => !p)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    tabIndex={-1}
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm font-medium">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoading || !username || !password}
                className="w-full h-11 bg-primary hover:bg-primary/90 text-white gap-2 text-base font-semibold"
                data-testid="btn-login"
              >
                {isLoading ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> جاري التحقق...</>
                ) : (
                  <><LogIn className="w-5 h-5" /> دخول</>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-slate-500 text-xs">
          نظام داخلي مخصص لجمعية ارتكاز — غير الربحية
        </p>
      </div>
    </div>
  );
}
