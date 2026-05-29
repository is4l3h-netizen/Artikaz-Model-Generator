import { Link, useLocation } from "wouter";
import { LayoutDashboard, FileText, PlusCircle, Bookmark, Menu, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useSettings } from "@/lib/SettingsContext";
import { useAuth } from "@/lib/AuthContext";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const { orgName, logoBase64 } = useSettings();
  const { user, logout } = useAuth();

  const navigation = [
    { name: "لوحة التحكم", href: "/", icon: LayoutDashboard },
    { name: "مكتبة القوالب", href: "/templates", icon: FileText },
    { name: "توليد نموذج جديد", href: "/generate", icon: PlusCircle },
    { name: "النماذج المحفوظة", href: "/saved", icon: Bookmark },
    { name: "الإعدادات", href: "/settings", icon: Settings },
  ];

  const Sidebar = () => (
    <div className="flex flex-col h-full bg-slate-900 text-white">
      <div className="p-6 flex items-center gap-3">
        {logoBase64 ? (
          <img src={logoBase64} alt="شعار" className="w-10 h-10 object-contain rounded-lg bg-white p-1" />
        ) : (
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center font-bold text-xl shrink-0">
            ع
          </div>
        )}
        <div className="overflow-hidden">
          <h1 className="font-bold text-lg leading-tight truncate">{orgName}</h1>
          <p className="text-xs text-slate-400">نظام إنتاج النماذج</p>
        </div>
      </div>
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {navigation.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors cursor-pointer",
                isActive ? "bg-primary text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white"
              )}
              data-testid={`nav-${item.href.replace("/", "") || "home"}`}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span className="font-medium">{item.name}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-slate-800 space-y-3">
        {user && (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="w-7 h-7 rounded-full bg-primary/30 flex items-center justify-center text-primary font-bold text-sm shrink-0">
                {user.username[0]?.toUpperCase()}
              </div>
              <span className="text-slate-300 text-sm truncate">{user.username}</span>
            </div>
            <button
              onClick={() => { void logout(); }}
              className="text-slate-400 hover:text-red-400 transition-colors p-1 rounded"
              title="تسجيل الخروج"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
        <div className="text-xs text-slate-500 text-center">الإصدار 1.0.0</div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-72 flex-col fixed inset-y-0 right-0 z-50">
        <Sidebar />
      </aside>

      {/* Mobile Header & Main Content */}
      <div className="flex-1 md:pr-72 flex flex-col min-h-screen">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 sticky top-0 z-40 no-print">
          <div className="flex items-center gap-4">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="w-6 h-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="p-0 w-72">
                <Sidebar />
              </SheetContent>
            </Sheet>
            <h2 className="text-xl font-bold text-slate-800 md:hidden">{orgName}</h2>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/settings" className="p-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-500 hover:text-slate-700">
              <Settings className="w-5 h-5" />
            </Link>
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
              م
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
