// FUXICO — Component: PanelState
// Estado padrão de bloco de dados (erro honesto + carregamento) para os painéis administrativos.
import type { ReactNode } from 'react';
import { ErrorState } from '@/components/ui/error-state';
import { Skeleton } from '@/components/ui/skeleton';

export interface PanelQueryLike {
  isError: boolean;
  error?: unknown;
  isLoading: boolean;
  isFetching?: boolean;
  refetch?: () => unknown;
}

interface PanelStateProps {
  query: PanelQueryLike;
  title?: string;
  label?: string;
  minHeight?: string;
  children: () => ReactNode;
}

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return 'Verifique sua conexão e tente de novo.';
}

/**
 * Loading → Skeleton; erro → aviso com botão "Tentar de novo"; senão, o conteúdo.
 * Nunca renderiza o conteúdo quando a consulta falhou, para não exibir zeros ou selos falsos.
 */
export function PanelState({ query, title, label, minHeight = 'h-24', children }: PanelStateProps) {
  if (query.isError) {
    return (
      <ErrorState
        title={title ?? 'Não foi possível carregar'}
        description={label ?? errorMessage(query.error)}
        onRetry={
          query.refetch
            ? () => {
                void query.refetch?.();
              }
            : undefined
        }
        isRetrying={query.isFetching ?? false}
        className="py-6"
      />
    );
  }
  if (query.isLoading) {
    return <Skeleton className={`${minHeight} w-full`} />;
  }
  return <>{children()}</>;
}

export default PanelState;
