import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ErrorStateProps {
  title: string;
  description?: string;
  isRetrying?: boolean;
  onRetry: () => void;
  className?: string;
}

export function ErrorState({
  title,
  description = 'Verifique sua conexão e tente de novo.',
  isRetrying = false,
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-10 text-center',
        className
      )}
    >
      <AlertTriangle className="h-12 w-12 text-destructive" aria-hidden="true" />
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <p className="max-w-md text-sm text-muted-foreground">{description}</p>
      <Button variant="outline" onClick={onRetry} disabled={isRetrying}>
        {isRetrying ? 'Tentando…' : 'Tentar de novo'}
      </Button>
    </div>
  );
}
