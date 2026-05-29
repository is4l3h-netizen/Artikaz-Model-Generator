import { useListFormTemplates } from "@workspace/api-client-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { FileText, PlusCircle } from "lucide-react";

export default function Templates() {
  const { data: categories, isLoading } = useListFormTemplates();

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">مكتبة القوالب</h1>
          <p className="text-slate-500 mt-2">تصفح جميع النماذج المؤسسية المتاحة مصنفة حسب الإدارات.</p>
        </div>
        <Link href="/generate" data-testid="btn-create-new">
          <Button className="gap-2" asChild>
            <span>
              <PlusCircle className="w-5 h-5" />
              توليد نموذج جديد
            </span>
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-8">
          {[1,2,3].map(i => (
            <div key={i} className="space-y-4">
              <Skeleton className="h-8 w-48" />
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1,2,3].map(j => <Skeleton key={j} className="h-40 w-full" />)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        categories?.map((category) => (
          <div key={category.id} className="space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-200 pb-3">
              <div className="w-2 h-6 bg-primary rounded-full" />
              <h2 className="text-2xl font-bold text-slate-800">{category.name}</h2>
              <span className="text-sm bg-slate-100 text-slate-600 px-3 py-1 rounded-full font-medium">
                {category.templates.length} قوالب
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {category.templates.map((template) => (
                <Card key={template.id} className="hover:shadow-md transition-shadow group flex flex-col h-full">
                  <CardHeader>
                    <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-4 text-primary group-hover:scale-110 transition-transform">
                      <FileText className="w-5 h-5" />
                    </div>
                    <CardTitle className="text-lg leading-tight">{template.name}</CardTitle>
                    <CardDescription className="line-clamp-2 mt-2">
                      {template.description || "نموذج مؤسسي جاهز للتوليد والاستخدام المباشر."}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="mt-auto pt-4">
                    <Button asChild variant="outline" className="w-full gap-2 group-hover:bg-primary group-hover:text-white transition-colors" data-testid={`btn-use-template-${template.id}`}>
                      <Link href={`/generate?template=${template.id}`}>
                        <PlusCircle className="w-4 h-4" />
                        استخدام القالب
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}