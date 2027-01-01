import type { ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { matchFirst } from '@/lib/variant';

export function ErrorBox({
  label,
  error,
  onRetry,
}: {
  label: string;
  error: unknown;
  onRetry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-2 rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
    >
      <AlertTriangle className="h-4 w-4" />
      <span className="min-w-0 flex-1">
        {label}: {error instanceof Error ? error.message : 'erro desconhecido'}
      </span>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="mr-2 h-3.5 w-3.5" />
          Tentar de novo
        </Button>
      )}
    </div>
  );
}

export function QueryBody({
  query,
  label,
  onRetry,
  children,
}: {
  query: { isError: boolean; error: unknown; isLoading: boolean };
  label: string;
  onRetry?: () => void;
  children: () => ReactNode;
}) {
  return matchFirst<ReactNode>(
    [
      [query.isError, () => <ErrorBox label={label} error={query.error} onRetry={onRetry} />],
      [query.isLoading, () => <Skeleton className="h-24 w-full" />],
    ],
    children
  );
}