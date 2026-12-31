import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  className?: string;
}

export const ErrorState = ({
  title = 'Não foi possível carregar as informações',
  description = 'Verifique sua conexão e tente de novo.',
  onRetry,
  isRetrying = false,
  className,
}: ErrorStateProps) => (
  <div
    role="alert"
    className={cn('flex flex-col items-center justify-center px-6 py-12 text-center', className)}
  >
    <AlertTriangle className="mb-4 h-12 w-12 text-destructive" aria-hidden="true" />
    <h3 className="mb-2 font-display text-xl font-semibold">{title}</h3>
    <p className="mb-6 max-w-sm text-muted-foreground">{description}</p>
    {onRetry && (
      <Button variant="outline" onClick={onRetry} disabled={isRetrying}>
        {isRetrying ? 'Tentando…' : 'Tentar de novo'}
      </Button>
    )}
  </div>
);
