import { lazy, Suspense, useEffect } from 'react';
import { Toaster as Sonner } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { ThemeProvider } from '@/lib/theme';
import ErrorBoundary from '@/components/ErrorBoundary';
import { AuthProvider } from '@/contexts/AuthContext';
import { AccessibilityProvider } from '@/contexts/AccessibilityContext';
import { NotificationBadgeManager } from '@/components/NotificationBadgeManager';
import { AccessibilityManager } from '@/components/AccessibilityManager';
import { PrivateRoute } from '@/components/PrivateRoute';
import { AdminRoute } from '@/components/AdminRoute';
import { DashboardSkeleton as PageLoader } from '@/components/ui/skeletons';
import { initSentry } from '@/lib/sentry';
import { initTracing } from '@/lib/otel';
import { RouteTransitions } from '@/components/navigation/RouteTransitions';
import { initWebVitals } from '@/lib/web-vitals';
import Index from './pages/Index';
import Auth from './pages/Auth';

// Keep non-critical pages lazy-loaded
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Settings = lazy(() => import('./pages/Settings'));
const Security = lazy(() => import('./pages/Security'));
const NotFound = lazy(() => import('./pages/NotFound'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'));
const MFAVerify = lazy(() => import('./pages/MFAVerify'));
const SignDocument = lazy(() => import('./pages/SignDocument'));
const VotePoll = lazy(() => import('./pages/VotePoll'));
const Permissions = lazy(() => import('./pages/Permissions'));
const Roles = lazy(() => import('./pages/Roles'));
const TwoFactorAuth = lazy(() => import('./pages/TwoFactorAuth'));
const Pricing = lazy(() => import('./pages/Pricing'));
const Privacy = lazy(() => import('./pages/Privacy'));
const TrackingAnalytics = lazy(() => import('./pages/TrackingAnalytics'));
const AuditLogs = lazy(() => import('./pages/AuditLogs'));
const AdminObservability = lazy(() => import('./pages/AdminObservability'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 min - avoid refetching fresh data
      gcTime: 10 * 60 * 1000, // 10 min garbage collection
      refetchOnWindowFocus: false, // prevent refetch on tab switch
      refetchOnReconnect: 'always',
      retry: 1, // single retry on failure
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 10000),
    },
    mutations: {
      retry: 0,
    },
  },
});

// PageLoader is now DashboardSkeleton imported from skeletons.tsx

const App = () => {
  useEffect(() => {
    initSentry();
    initTracing();
    initWebVitals();
  }, []);

  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <ErrorBoundary>
          <ThemeProvider>
            <AccessibilityProvider>
              <AuthProvider>
                <TooltipProvider>
                  <Sonner />
                  <NotificationBadgeManager />
                  <AccessibilityManager />
                  <BrowserRouter>
                    <main id="main-content">
                      <Suspense fallback={<PageLoader />}>
                        <RouteTransitions>
                          <Routes>
                            {/* Public routes */}
                            <Route path="/" element={<Index />} />
                            <Route path="/auth" element={<Auth />} />
                            <Route path="/pricing" element={<Pricing />} />
                            <Route path="/privacy" element={<Privacy />} />
                            <Route path="/forgot-password" element={<ForgotPassword />} />
                            <Route path="/reset-password" element={<ResetPassword />} />
                            <Route path="/verify-email" element={<VerifyEmail />} />
                            <Route path="/mfa-verify" element={<MFAVerify />} />
                            <Route path="/sign/:token" element={<SignDocument />} />
                            <Route path="/poll/:id" element={<VotePoll />} />
                            {/* Protected routes - require authentication */}
                            <Route
                              path="/dashboard"
                              element={
                                <PrivateRoute>
                                  <Dashboard />
                                </PrivateRoute>
                              }
                            />
                            <Route
                              path="/settings"
                              element={
                                <PrivateRoute>
                                  <Settings />
                                </PrivateRoute>
                              }
                            />
                            <Route
                              path="/security"
                              element={
                                <PrivateRoute>
                                  <Security />
                                </PrivateRoute>
                              }
                            />
                            <Route
                              path="/permissions"
                              element={
                                <PrivateRoute>
                                  <AdminRoute>
                                    <Permissions />
                                  </AdminRoute>
                                </PrivateRoute>
                              }
                            />
                            <Route
                              path="/roles"
                              element={
                                <PrivateRoute>
                                  <AdminRoute>
                                    <Roles />
                                  </AdminRoute>
                                </PrivateRoute>
                              }
                            />
                            <Route
                              path="/two-factor-auth"
                              element={
                                <PrivateRoute>
                                  <TwoFactorAuth />
                                </PrivateRoute>
                              }
                            />
                            <Route
                              path="/tracking"
                              element={
                                <PrivateRoute>
                                  <TrackingAnalytics />
                                </PrivateRoute>
                              }
                            />
                            <Route
                              path="/audit"
                              element={
                                <PrivateRoute>
                                  <AdminRoute>
                                    <div className="mx-auto max-w-[1400px] space-y-6 p-4 md:p-6">
                                      <div className="flex flex-col gap-2">
                                        <Link
                                          to="/dashboard"
                                          className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                                        >
                                          Voltar ao painel
                                        </Link>
                                        <h1 className="text-xl font-semibold md:text-2xl">
                                          Auditoria de segurança
                                        </h1>
                                      </div>
                                      <AuditLogs />
                                    </div>
                                  </AdminRoute>
                                </PrivateRoute>
                              }
                            />
                            <Route
                              path="/admin/observability"
                              element={
                                <PrivateRoute>
                                  <AdminRoute>
                                    <AdminObservability />
                                  </AdminRoute>
                                </PrivateRoute>
                              }
                            />
                            <Route path="*" element={<NotFound />} />
                          </Routes>
                        </RouteTransitions>
                      </Suspense>
                    </main>
                  </BrowserRouter>
                </TooltipProvider>
              </AuthProvider>
            </AccessibilityProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </QueryClientProvider>
    </HelmetProvider>
  );
};

export default App;
