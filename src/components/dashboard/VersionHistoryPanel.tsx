// FUXICO - Component: painel de histórico de versões de uma entidade

import { memo, useMemo, useState } from 'react';
import { History, RotateCcw, User } from 'lucide-react';

import { ConfirmDialog } from '@/components/dashboard/ConfirmDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
  useVersionHistory,
  useRestoreVersion,
  type EntityVersion,
} from '@/hooks/use-version-history';

interface VersionHistoryPanelProps {
  entityType: string;
  entityId: string | null | undefined;
  /** Restrito a admin: a RPC restore_entity_version valida no servidor. */
  canRestore?: boolean;
}

function formatDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const COMPACT_KEYS = ['name', 'title', 'subject', 'key', 'email', 'status', 'enabled'];

function describeVersion(version: EntityVersion): string {
  const data = version.data ?? {};
  for (const key of COMPACT_KEYS) {
    const value = data[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
    if (typeof value === 'boolean') return value ? 'ativo' : 'inativo';
  }
  return `${Object.keys(data).length} campos`;
}

interface VersionRowProps {
  version: EntityVersion;
  canRestore: boolean;
  onRestore: (version: EntityVersion) => void;
}

const VersionRow = memo(function VersionRow({ version, canRestore, onRestore }: VersionRowProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <li className="rounded-md border p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Badge variant="outline">v{version.version_number}</Badge>
            <span className="truncate text-sm font-medium">{describeVersion(version)}</span>
          </div>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <User className="h-3 w-3" aria-hidden="true" />
            {version.changed_by ? version.changed_by.slice(0, 8) : 'sistema'}
            <span aria-hidden="true">·</span>
            {formatDate(version.changed_at)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
          >
            {expanded ? 'Ocultar' : 'Detalhes'}
          </Button>
          {canRestore && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onRestore(version)}
              aria-label={`Restaurar versão ${version.version_number}`}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
      {expanded && (
        <pre className="mt-2 max-h-64 overflow-auto rounded bg-muted p-2 text-xs">
          {JSON.stringify(version.data, null, 2)}
        </pre>
      )}
    </li>
  );
});

export function VersionHistoryPanelBase({
  entityType,
  entityId,
  canRestore = false,
}: VersionHistoryPanelProps) {
  const {
    data: versions = [],
    isLoading,
    isError,
    error,
  } = useVersionHistory({
    entityType,
    entityId,
  });
  const restore = useRestoreVersion();
  const [pending, setPending] = useState<EntityVersion | null>(null);

  const subtitle = useMemo(() => {
    if (versions.length === 0) return 'Nenhuma versão registrada';
    return `${versions.length} ${versions.length === 1 ? 'versão' : 'versões'}`;
  }, [versions.length]);

  const handleConfirm = () => {
    if (!pending) return;
    restore.mutate(
      { versionId: pending.id, entityType: pending.entity_type },
      { onSettled: () => setPending(null) }
    );
  };

  if (!entityId) {
    return (
      <div className="flex items-center gap-2 p-4 text-sm text-muted-foreground">
        <History className="h-4 w-4" aria-hidden="true" />
        Selecione um registro para ver o histórico
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-2 p-4">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  if (isError) {
    return (
      <p className="p-4 text-sm text-destructive" role="alert">
        Erro ao carregar histórico: {error instanceof Error ? error.message : 'desconhecido'}
      </p>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 p-4 pb-2">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4" aria-hidden="true" />
          <h3 className="text-sm font-semibold">Histórico de versões</h3>
        </div>
        <span className="text-xs text-muted-foreground">{subtitle}</span>
      </div>
      <Separator />
      {versions.length === 0 ? (
        <p className="p-4 text-sm text-muted-foreground">
          As alterações salvas neste registro aparecerão aqui.
        </p>
      ) : (
        <ScrollArea className="flex-1">
          <ul className="space-y-2 p-4">
            {versions.map((version) => (
              <VersionRow
                key={version.id}
                version={version}
                canRestore={canRestore}
                onRestore={setPending}
              />
            ))}
          </ul>
        </ScrollArea>
      )}

      <ConfirmDialog
        open={!!pending}
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
        title="Restaurar versão"
        description={`O registro voltará para o estado da versão v${pending?.version_number ?? ''}. A versão atual também é preservada no histórico.`}
        confirmLabel="Restaurar"
        variant="warning"
        isLoading={restore.isPending}
        onConfirm={handleConfirm}
      />
    </div>
  );
}

export const VersionHistoryPanel = memo(VersionHistoryPanelBase);
export default VersionHistoryPanel;
