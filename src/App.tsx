import { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "next-themes";
import { ADMIN_LOGIN_PATH, ADMIN_RESET_PASSWORD_PATH } from "@/lib/admin-routes";
import Index from "./pages/Index";
import LaunchingSoon from "./pages/LaunchingSoon";
import Properties from "./pages/Properties";

// 🚀 LAUNCH TOGGLE — set to false tomorrow to make the full site live.
const LAUNCHING_SOON = false;

// Bypass: append ?preview=1 to any URL to see the real site while editing.
// Once unlocked, it's remembered for this browser session.
const isPreviewBypass = (() => {
  if (typeof window === "undefined") return false;
  try {
    if (new URLSearchParams(window.location.search).get("preview") === "1") {
      sessionStorage.setItem("vp_preview", "1");
      return true;
    }
    return sessionStorage.getItem("vp_preview") === "1";
  } catch {
    return false;
  }
})();

const SHOW_LAUNCHING = LAUNCHING_SOON && !isPreviewBypass;
import PropertyDetail from "./pages/PropertyDetail";
import Services from "./pages/Services";
import About from "./pages/About";
import Contact from "./pages/Contact";
import ApartmentsForSaleColombo from "./pages/ApartmentsForSaleColombo";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import NotFound from "./pages/NotFound";
import ScrollToTop from "./components/ScrollToTop";
import WhatsAppButton from "./components/WhatsAppButton";

// Admin Pages - lazy loaded for code splitting
const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminLayout = lazy(() => import("./components/admin/AdminLayout").then(m => ({ default: m.AdminLayout })));
const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
const PropertiesList = lazy(() => import("./pages/admin/PropertiesList"));
const PropertyForm = lazy(() => import("./pages/admin/PropertyForm"));
const Enquiries = lazy(() => import("./pages/admin/Enquiries"));
const Settings = lazy(() => import("./pages/admin/Settings"));
const ResetPassword = lazy(() => import("./pages/admin/ResetPassword"));
const AuditLogs = lazy(() => import("./pages/admin/AuditLogs"));
const Admins = lazy(() => import("./pages/admin/Admins"));
const BlogListAdmin = lazy(() => import("./pages/admin/BlogList"));
const BlogFormAdmin = lazy(() => import("./pages/admin/BlogForm"));
const Blog = lazy(() => import("./pages/Blog"));
const BlogPost = lazy(() => import("./pages/BlogPost"));

const queryClient = new QueryClient();

const AdminFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-background">
    <div className="animate-pulse text-muted-foreground">Loading...</div>
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <ScrollToTop />
            <Routes>
              {/* Admin routes always accessible (so you can manage the site) */}
              <Route path={ADMIN_LOGIN_PATH} element={<Suspense fallback={<AdminFallback />}><AdminLogin /></Suspense>} />
              <Route path={ADMIN_RESET_PASSWORD_PATH} element={<Suspense fallback={<AdminFallback />}><ResetPassword /></Suspense>} />
              <Route path="/admin" element={<Suspense fallback={<AdminFallback />}><AdminLayout /></Suspense>}>
                <Route index element={<Suspense fallback={<AdminFallback />}><Dashboard /></Suspense>} />
                <Route path="properties" element={<Suspense fallback={<AdminFallback />}><PropertiesList /></Suspense>} />
                <Route path="properties/new" element={<Suspense fallback={<AdminFallback />}><PropertyForm /></Suspense>} />
                <Route path="properties/:id/edit" element={<Suspense fallback={<AdminFallback />}><PropertyForm /></Suspense>} />
                <Route path="enquiries" element={<Suspense fallback={<AdminFallback />}><Enquiries /></Suspense>} />
                <Route path="settings" element={<Suspense fallback={<AdminFallback />}><Settings /></Suspense>} />
                <Route path="admins" element={<Suspense fallback={<AdminFallback />}><Admins /></Suspense>} />
                <Route path="blog" element={<Suspense fallback={<AdminFallback />}><BlogListAdmin /></Suspense>} />
                <Route path="blog/new" element={<Suspense fallback={<AdminFallback />}><BlogFormAdmin /></Suspense>} />
                <Route path="blog/:id/edit" element={<Suspense fallback={<AdminFallback />}><BlogFormAdmin /></Suspense>} />
                <Route path="audit-logs" element={<Suspense fallback={<AdminFallback />}><AuditLogs /></Suspense>} />
              </Route>

              {SHOW_LAUNCHING ? (
                /* Public visitors see countdown on every page */
                <Route path="*" element={<LaunchingSoon />} />
              ) : (
                <>
                  <Route path="/" element={<Index />} />
                  <Route path="/properties" element={<Properties />} />
                  <Route path="/properties/:id" element={<PropertyDetail />} />
                  <Route path="/services" element={<Services />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/apartments-for-sale-colombo" element={<ApartmentsForSaleColombo />} />
                  <Route path="/privacy" element={<Privacy />} />
                  <Route path="/terms" element={<Terms />} />
                  <Route path="/blog" element={<Suspense fallback={<AdminFallback />}><Blog /></Suspense>} />
                  <Route path="/blog/:slug" element={<Suspense fallback={<AdminFallback />}><BlogPost /></Suspense>} />
                  <Route path="*" element={<NotFound />} />
                </>
              )}
            </Routes>
            {!SHOW_LAUNCHING && <WhatsAppButton />}
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
