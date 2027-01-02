import { useState, useMemo, useRef, useEffect } from 'react';
import type { TrackedEmail } from '@/features/tracking/lib/tracking-api';
import {
  useTrackedEmails,
  type TrackedEmailWithStats,
  type TrackingFilters,
} from '@/features/tracking/hooks/use-tracking';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Mail, Eye, MousePointerClick, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { EmptyState as EmptyStateView } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { EmailFiltersComponent } from './EmailFilters';
import { useEmailFilters, filterEmails, type EmailFilters } from '@/hooks/use-email-filters';
import { EmailStatusBadge } from '@/components/ui/email-status-badge';
import { isSendProven, NOT_SENT_LABEL, NOT_SENT_REASON } from '@/features/tracking/lib/send-proof';
import { useVirtualizer } from '@tanstack/react-virtual';
import { TrackingDetailSheet } from './TrackingDetailSheet';
import { FollowUpRemindersCard } from './FollowUpRemindersCard';

interface EmailTableProps {
  emails?: TrackedEmail[];
  selectedId?: string | null;
  onSelect?: (trackingId: string) => void;
  showFilters?: boolean;
}

// Helper to determine email status from tracking data
function getEmailStatus(
  email: TrackedEmail
): 'sent' | 'delivered' | 'opened' | 'clicked' | 'bounced' | 'pending' {
  if (email.delivery_status === 'bounced') return 'bounced';
  if ((email.clicks ?? 0) > 0) return 'clicked';
  if ((email.opens ?? 0) > 0) return 'opened';
  if (email.delivery_status === 'delivered') return 'delivered';
  return isSendProven(email.delivery_status) ? 'sent' : 'pending';
}

function EmailRow({
  email,
  isSelected,
  onSelect,
}: {
  email: TrackedEmail;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const status = getEmailStatus(email);

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      className={cn(
        'group flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left transition-colors hover:bg-muted/50',
        isSelected && 'border-l-2 border-l-primary bg-primary/5',
        status === 'bounced' && 'bg-email-bounced/5'
      )}
    >
      {/* Avatar - Hidden on very small screens */}
      <div className="hidden flex-shrink-0 xs:flex">
        <div
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-full transition-colors',
            status === 'bounced' && 'bg-email-bounced/10 text-email-bounced',
            status === 'clicked' && 'bg-email-clicked/10 text-email-clicked',
            status === 'opened' && 'bg-email-opened/10 text-email-opened',
            status === 'delivered' && 'bg-email-delivered/10 text-email-delivered',
            status === 'sent' && 'bg-email-sent/10 text-email-sent'
          )}
        >
          <Mail className="h-4 w-4" />
        </div>
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-2">
          <p className="truncate text-sm font-medium" title={email.recipient_email}>
            {email.recipient_email}
          </p>
          <EmailStatusBadge
            status={status}
            customLabel={status === 'pending' ? NOT_SENT_LABEL : undefined}
            title={status === 'pending' ? NOT_SENT_REASON : undefined}
            bounceType={email.bounce_type}
            bounceReason={email.bounce_reason}
            showIcon
          />
        </div>
        <p className="truncate text-xs text-muted-foreground">
          {email.subject || 'Sem assunto'} ·{' '}
          {formatDistanceToNow(new Date(email.created_at), {
            addSuffix: true,
            locale: ptBR,
          })}
        </p>
      </div>

      {/* Stats - colunas fixas alinhadas */}
      <div className="flex flex-shrink-0 items-center gap-2">
        <Tooltip delayDuration={300}>
          <TooltipTrigger asChild>
            <div className="flex w-16 items-center justify-end gap-1 text-sm tabular-nums">
              <Eye className="h-4 w-4 text-muted-foreground" />
              <span
                className={cn(
                  'font-medium tabular-nums',
                  (email.opens ?? 0) > 0 ? 'text-email-opened' : 'text-muted-foreground'
                )}
              >
                {email.opens ?? 0}
              </span>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>{email.opens ?? 0} aberturas reais</p>
            {(email.selfOpens ?? 0) > 0 && (
              <p className="text-muted-foreground">{email.selfOpens} self-opens (filtrados)</p>
            )}
          </TooltipContent>
        </Tooltip>

        <Tooltip delayDuration={300}>
          <TooltipTrigger asChild>
            <div className="flex w-16 items-center justify-end gap-1 text-sm tabular-nums">
              <MousePointerClick className="h-4 w-4 text-muted-foreground" />
              <span
                className={cn(
                  'font-medium tabular-nums',
                  (email.clicks ?? 0) > 0 ? 'text-email-clicked' : 'text-muted-foreground'
                )}
              >
                {email.clicks ?? 0}
              </span>
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>{email.clicks ?? 0} cliques</p>
          </TooltipContent>
        </Tooltip>

        <ChevronRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
      </div>
    </button>
  );
}

function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
      <Mail className="mb-4 h-12 w-12 opacity-50" />
      {hasFilters ? (
        <>
          <p className="text-lg font-medium">Nenhum resultado encontrado</p>
          <p className="text-sm">Tente ajustar os filtros de busca</p>
        </>
      ) : (
        <>
          <p className="text-lg font-medium">Nenhum email rastreado</p>
          <p className="text-sm">Crie um novo rastreamento para começar</p>
        </>
      )}
    </div>
  );
}

export function EmailTable({
  emails: externalEmails,
  selectedId: externalSelectedId,
  onSelect: externalOnSelect,
  showFilters = true,
}: EmailTableProps) {
  const [internalSelectedId, setInternalSelectedId] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const parentRef = useRef<HTMLDivElement>(null);

  const { filters, setFilters, hasActiveFilters } = useEmailFilters();

  // A busca textual vai para o servidor (RPC get_emails_with_stats) para alcançar
  // todos os e-mails do usuário, não apenas os 100 já carregados na lista.
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(filters.search.trim()), 350);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const serverFilters = useMemo<TrackingFilters>(
    () => ({ search: debouncedSearch || undefined }),
    [debouncedSearch]
  );

  const { data: fetchedEmails, isLoading, isError, refetch } = useTrackedEmails(serverFilters);
  const showInitialLoading = isLoading && !externalEmails;
  const showQueryError = isError && !externalEmails && !showInitialLoading;

  // Identidade estável do array evita invalidar o memo de filtragem a cada render.
  const emails = useMemo(
    () => externalEmails ?? (fetchedEmails as TrackedEmail[] | undefined) ?? [],
    [externalEmails, fetchedEmails]
  );
  const selectedId = externalSelectedId ?? internalSelectedId;
  const onSelect = externalOnSelect ?? setInternalSelectedId;

  // Contagem total real (todos os e-mails do usuário, respeitando a busca) vem da RPC.
  const totalCount = externalEmails
    ? emails.length
    : ((fetchedEmails as TrackedEmailWithStats[] | undefined)?.[0]?.total_count ?? emails.length);

  const filteredEmails = useMemo(() => {
    return filterEmails(emails, filters);
  }, [emails, filters]);

  const rowVirtualizer = useVirtualizer({
    count: filteredEmails.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 56, // Average height of an EmailRow
    overscan: 5,
  });

  // Para listas pequenas (até 30 itens), renderização simples sem virtualização
  // evita bugs de layout onde o virtualizer empilha itens quando o container
  // pai não tem altura explícita.
  const useSimpleLayout = filteredEmails.length <= 30;

  return (
    <TooltipProvider>
      <div className="flex h-full flex-col">
        {showFilters && (
          <div className="border-b bg-muted/30 px-4 py-3">
            <EmailFiltersComponent
              filters={filters}
              onFiltersChange={setFilters}
              totalCount={totalCount}
              filteredCount={filteredEmails.length}
              showCount={!showQueryError}
            />
          </div>
        )}

        <FollowUpRemindersCard />

        {showInitialLoading ? (
          <div
            className="flex-1 space-y-2 p-4"
            role="status"
            aria-label="Carregando e-mails"
            aria-busy="true"
          >
            {Array.from({ length: 8 }).map((_, index) => (
              <Skeleton key={index} className="h-14 w-full" />
            ))}
          </div>
        ) : showQueryError ? (
          <EmptyStateView
            type="emails"
            title="Não foi possível carregar os e-mails"
            description="Verifique sua conexão."
            action={
              <Button variant="outline" onClick={() => void refetch()}>
                Tentar de novo
              </Button>
            }
          />
        ) : filteredEmails.length === 0 ? (
          <EmptyState hasFilters={hasActiveFilters} />
        ) : useSimpleLayout ? (
          // Renderização simples sem virtualização (listas com até 30 itens)
          <div
            ref={parentRef}
            className="scrollbar-thin scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/40 min-h-[400px] flex-1 overflow-auto"
            role="region"
            aria-label="Lista de emails rastreados"
          >
            <div className="divide-y divide-border">
              {filteredEmails.map((email) => (
                <EmailRow
                  key={email.tracking_id || email.id}
                  email={email}
                  isSelected={selectedId === email.tracking_id}
                  onSelect={() => {
                    onSelect(email.tracking_id);
                    setDetailId(email.tracking_id);
                  }}
                />
              ))}
            </div>
          </div>
        ) : (
          // Virtualização para listas grandes
          <div
            ref={parentRef}
            className="scrollbar-thin scrollbar-thumb-muted-foreground/20 hover:scrollbar-thumb-muted-foreground/40 min-h-[500px] flex-1 overflow-auto"
            role="region"
            aria-label="Lista de emails rastreados"
          >
            <div
              style={{
                height: `${rowVirtualizer.getTotalSize()}px`,
                width: '100%',
                position: 'relative',
              }}
            >
              {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                const email = filteredEmails[virtualRow.index];
                return (
                  <div
                    key={virtualRow.key}
                    data-index={virtualRow.index}
                    ref={rowVirtualizer.measureElement}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      transform: `translateY(${virtualRow.start}px)`,
                    }}
                  >
                    <EmailRow
                      email={email}
                      isSelected={selectedId === email.tracking_id}
                      onSelect={() => {
                        onSelect(email.tracking_id);
                        setDetailId(email.tracking_id);
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
      <TrackingDetailSheet
        trackingId={detailId ?? ''}
        open={!!detailId}
        onOpenChange={(open) => !open && setDetailId(null)}
      />
    </TooltipProvider>
  );
}

export type { EmailFilters };
export default EmailTable;
