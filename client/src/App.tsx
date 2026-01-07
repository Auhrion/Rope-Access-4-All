import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

// Pages
import Home from "@/pages/Home";
import LandingPage from "@/pages/LandingPage";
import Login from "@/pages/admin/Login";
import Dashboard from "@/pages/admin/Dashboard";
import Contractors from "@/pages/admin/Contractors";
import Leads from "@/pages/admin/Leads";
import Assignments from "@/pages/admin/Assignments";

// Protected Route Wrapper (Simple client-side check)
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { ReactNode } from "react";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="h-screen w-full flex items-center justify-center bg-background"><Loader2 className="animate-spin text-primary" /></div>;
  }

  if (!user) {
    // Redirect happens in useAuth or we show login
    // For simplicity, just render Login component if no user
    return <Login />;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Home} />
      <Route path="/:citySlug/:serviceSlug" component={LandingPage} />

      {/* Admin Routes */}
      <Route path="/admin/login" component={Login} />
      
      {/* Protected Routes */}
      <Route path="/admin">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/admin/contractors">
        <ProtectedRoute component={Contractors} />
      </Route>
      <Route path="/admin/leads">
        <ProtectedRoute component={Leads} />
      </Route>
      <Route path="/admin/assignments">
        <ProtectedRoute component={Assignments} />
      </Route>

      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
