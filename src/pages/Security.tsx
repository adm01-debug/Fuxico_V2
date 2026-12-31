import { SecurityDashboard } from '@/features/security/components';
import { NavigationHeader } from '@/components/navigation/NavigationHeader';
import { Badge } from '@/components/ui/badge';
import { Shield } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Navigate } from 'react-router-dom';

export default function Security() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto w-full max-w-[1400px] space-y-6 p-4 md:p-6">
        <NavigationHeader
          title="Central de Segurança"
          description="Gerencie todas as configurações de segurança"
          fallbackPath="/dashboard"
          actions={
            <Badge variant="outline" className="flex w-fit shrink-0 items-center gap-1">
              <Shield className="h-4 w-4" />
              <span className="text-xs sm:text-sm">Proteção Ativa</span>
            </Badge>
          }
        />
        <SecurityDashboard />
      </div>
    </div>
  );
}
