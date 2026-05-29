import { useListSavedForms, useDeleteSavedForm } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Eye, Trash2, Bookmark, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function SavedForms() {
  const { data: forms, isLoading, refetch } = useListSavedForms();
  const deleteMutation = useDeleteSavedForm();
  const { toast } = useToast();
  const [search, setSearch] = useState("");

  const filteredForms = forms?.filter(f => 
    f.templateName.includes(search) || f.category.includes(search)
  ) || [];

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync({ id });
      toast({ title: "تم الحذف", description: "تم حذف النموذج بنجاح" });
      refetch();
    } catch (error) {
      toast({ title: "خطأ", description: "فشل حذف النموذج", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">النماذج المحفوظة</h1>
          <p className="text-slate-500 mt-2">إدارة النماذج التي تم توليدها وحفظها سابقاً.</p>
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
          <Input 
            className="pl-4 pr-10 bg-white" 
            placeholder="ابحث باسم النموذج أو التصنيف..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-4">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-20 w-full" />)}
          </div>
        ) : filteredForms.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {filteredForms.map((form) => (
              <div key={form.id} className="p-6 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center shrink-0">
                    <Bookmark className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">{form.templateName}</h3>
                    <div className="flex items-center gap-3 mt-1 text-sm text-slate-500 font-medium">
                      <span className="bg-slate-100 px-2 py-0.5 rounded">{form.category}</span>
                      <span>•</span>
                      <span>تم الحفظ في: {new Date(form.savedAt).toLocaleDateString('ar-SA')}</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button asChild variant="outline" className="gap-2" data-testid={`btn-view-${form.id}`}>
                    <Link href={`/saved/${form.id}`}>
                      <Eye className="w-4 h-4" /> عرض
                    </Link>
                  </Button>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" className="text-destructive hover:text-destructive hover:bg-destructive/10" data-testid={`btn-del-${form.id}`}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>هل أنت متأكد من الحذف؟</AlertDialogTitle>
                        <AlertDialogDescription>
                          هذا الإجراء لا يمكن التراجع عنه. سيتم حذف نموذج "{form.templateName}" نهائياً من قاعدة البيانات.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter className="gap-2">
                        <AlertDialogCancel>إلغاء</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(form.id)} className="bg-destructive text-white hover:bg-destructive/90">
                          نعم، احذف
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>

                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-16 text-center text-slate-500 flex flex-col items-center">
            <Bookmark className="w-16 h-16 text-slate-200 mb-4" />
            <h3 className="text-lg font-semibold text-slate-700">لا توجد نماذج محفوظة</h3>
            <p className="mt-2">لم تقم بحفظ أي نماذج بعد أو لا توجد نتائج مطابقة لبحثك.</p>
          </div>
        )}
      </div>
    </div>
  );
}