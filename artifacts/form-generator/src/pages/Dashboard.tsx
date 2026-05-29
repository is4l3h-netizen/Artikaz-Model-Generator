import { useGetFormStats, useListSavedForms } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, Layers, History, ArrowLeft, Bookmark } from "lucide-react";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetFormStats();
  const { data: recentForms, isLoading: formsLoading } = useListSavedForms();

  const recent = recentForms?.slice(0, 5) || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">لوحة التحكم</h1>
        <p className="text-slate-500 mt-2">نظرة عامة على نشاطاتك ونماذجك في نظام ارتكاز.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-l-4 border-l-primary shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">إجمالي النماذج المحفوظة</CardTitle>
            <Bookmark className="w-5 h-5 text-primary" />
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-16" /> : <div className="text-3xl font-bold">{stats?.totalSaved || 0}</div>}
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">القوالب المتاحة</CardTitle>
            <FileText className="w-5 h-5 text-blue-500" />
          </CardHeader>
          <CardContent>
             {statsLoading ? <Skeleton className="h-8 w-16" /> : <div className="text-3xl font-bold">{stats?.totalTemplates || 0}</div>}
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-amber-500 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">التصنيفات</CardTitle>
            <Layers className="w-5 h-5 text-amber-500" />
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-16" /> : <div className="text-3xl font-bold">{stats?.byCategory.length || 0}</div>}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <History className="w-5 h-5 text-slate-500" /> آخر النماذج المحفوظة
            </h2>
            <Link href="/saved" className="text-sm text-primary hover:underline flex items-center gap-1" data-testid="link-view-all-saved">
              عرض الكل <ArrowLeft className="w-4 h-4" />
            </Link>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            {formsLoading ? (
              <div className="p-6 space-y-4">
                {[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
              </div>
            ) : recent.length > 0 ? (
              <div className="divide-y divide-slate-100">
                {recent.map((form) => (
                  <div key={form.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-900">{form.templateName}</h3>
                      <p className="text-sm text-slate-500 mt-1">{form.category} • {new Date(form.savedAt).toLocaleDateString('ar-SA')}</p>
                    </div>
                    <Link href={`/saved/${form.id}`} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-200 transition-colors" data-testid={`btn-view-form-${form.id}`}>
                      عرض
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-slate-500">
                لا توجد نماذج محفوظة حتى الآن.
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
           <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <Layers className="w-5 h-5 text-slate-500" /> إحصائيات التصنيفات
            </h2>
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 space-y-4">
               {statsLoading ? (
                 <Skeleton className="h-48 w-full" />
               ) : (
                 stats?.byCategory.map((cat, idx) => (
                   <div key={idx}>
                     <div className="flex justify-between text-sm mb-1">
                       <span className="font-medium text-slate-700">{cat.category}</span>
                       <span className="text-slate-500">{cat.count} قالب</span>
                     </div>
                     <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                       <div 
                         className="h-full bg-primary rounded-full" 
                         style={{ width: `${Math.min((cat.count / stats.totalTemplates) * 100, 100)}%` }}
                       />
                     </div>
                   </div>
                 ))
               )}
            </div>
        </div>
      </div>
    </div>
  );
}