import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/layout/AppLayout";
import { FormProvider } from "@/lib/FormContext";
import { SettingsProvider } from "@/lib/SettingsContext";
import { AuthProvider, useAuth } from "@/lib/AuthContext";
import Login from "@/pages/Login";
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

function AuthGate() {
  const { user, isLoading, login, loginError } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={login} error={loginError} isLoading={isLoading} />;
  }

  return (
    <SettingsProvider>
      <FormProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
      </FormProvider>
    </SettingsProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <AuthGate />
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
