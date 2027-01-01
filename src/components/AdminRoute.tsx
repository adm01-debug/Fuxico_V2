import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/use-auth';
import { useIsAdmin } from '@/hooks';
import { Skeleton } from '@/components/ui/skeleton';

interface AdminRouteProps {
  children: React.ReactNode;
}

/**
 * Route guard for administrator-only screens.
 * Requires an authenticated session and the "admin" role.
 */
export function AdminRoute({ children }: AdminRouteProps) {
  const { user, loading } = useAuth();
  const { data: isAdmin, isLoading: isLoadingRole } = useIsAdmin();

  if (loading || (user && isLoadingRole)) {
    return (
      <div
        className="flex min-h-screen items-center justify-center p-4"
        role="status"
        aria-label="Verificando permissões"
      >
        <div className="w-full max-w-4xl space-y-4">
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-8 w-1/2" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (isAdmin !== true) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

export default AdminRoute;
