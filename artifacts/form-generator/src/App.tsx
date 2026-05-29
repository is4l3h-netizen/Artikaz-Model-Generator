import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/AppLayout";
import { FormProvider } from "@/lib/FormContext";
import { SettingsProvider } from "@/lib/SettingsContext";
import NotFound from "@/pages/not-found";

import Dashboard from "@/pages/Dashboard";
import Templates from "@/pages/Templates";
import GenerateForm from "@/pages/GenerateForm";
import PreviewForm from "@/pages/PreviewForm";
import SavedForms from "@/pages/SavedForms";
import SavedFormView from "@/pages/SavedFormView";
import Settings from "@/pages/Settings";

const queryClient = new QueryClient();

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/templates" component={Templates} />
        <Route path="/generate" component={GenerateForm} />
        <Route path="/preview" component={PreviewForm} />
        <Route path="/saved" component={SavedForms} />
        <Route path="/saved/:id" component={SavedFormView} />
        <Route path="/settings" component={Settings} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SettingsProvider>
        <FormProvider>
          <TooltipProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster />
          </TooltipProvider>
        </FormProvider>
      </SettingsProvider>
    </QueryClientProvider>
  );
}

export default App;
