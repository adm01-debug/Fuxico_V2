import { memo, useState, type ReactNode } from 'react';
import { useTrackedLinks, useLinkClickEvents } from '@/hooks/use-tracked-links';
import { LinkCreateDialog } from './LinkCreateDialog';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { TooltipWrapper } from '@/components/ui/tooltip-wrapper';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  MousePointerClick,
  Copy,
  Check,
  History,
  Clock,
  Globe,
  Monitor,
  Smartphone,
  Tablet,
  ExternalLink,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { toast } from 'sonner';
import { matchFirst } from '@/lib/variant';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

function LinksTabBase() {
  const { data: links, isLoading, isError, refetch } = useTrackedLinks();
  const [selectedLinkId, setSelectedLinkId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const getTrackingUrl = (linkId: string) => {
    return `${SUPABASE_URL}/functions/v1/track-standalone-link/${linkId}`;
  };

  const copyLink = async (linkId: string) => {
    const url = getTrackingUrl(linkId);
    await navigator.clipboard.writeText(url);
    setCopiedId(linkId);
    toast.success('Link copiado!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (isLoading) {
    return (
      <div className="space-y-4" role="region" aria-label="Links rastreados">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  let listContent: ReactNode;
  if (isError) {
    listContent = (
      <ErrorState
        title="Não foi possível carregar os links"
        description="Verifique sua conexão e tente de novo."
        onRetry={() => refetch()}
        isRetrying={isLoading}
      />
    );
  } else if (!links?.length) {
    listContent = (
      <EmptyState
        type="links"
        title="Crie seu primeiro link rastreável"
        description="Links rastreados permitem monitorar cliques e engajamento em tempo real"
        action={<LinkCreateDialog />}
      />
    );
  } else {
    listContent = (
      <Card role="article" data-tour="links-table">
        <Table className="[&_td]:align-top" aria-label="Lista de links rastreados">
          <TableHeader>
            <TableRow>
              <TableHead>Link</TableHead>
              <TableHead className="hidden md:table-cell">URL Original</TableHead>
              <TableHead numeric>Cliques</TableHead>
              <TableHead className="hidden md:table-cell">Último Clique</TableHead>
              <TableHead className="text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {links.map((link) => (
              <TableRow key={link.id} className="hover:bg-muted/50">
                <TableCell>
                  <div>
                    <p className="max-w-[150px] truncate font-medium md:max-w-xs">{link.title || link.link_id}</p>
                    {link.description && (
                      <p className="max-w-[200px] truncate text-sm text-muted-foreground">
                        {link.description}
                      </p>
                    )}
                  </div>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  <a
                    href={link.original_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex max-w-[150px] items-center gap-1 truncate text-sm text-muted-foreground hover:text-primary md:max-w-xs"
                  >
                    {link.original_url}
                    <ExternalLink className="h-4 w-4 flex-shrink-0" />
                  </a>
                </TableCell>
                <TableCell numeric>
                  <Badge variant={link.click_count > 0 ? 'default' : 'secondary'}>
                    <MousePointerClick className="mr-1 h-4 w-4" />
                    {link.click_count}
                  </Badge>
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {link.last_clicked ? (
                    <span className="text-sm text-muted-foreground">
                      {formatDistanceToNow(new Date(link.last_clicked), {
                        addSuffix: true,
                        locale: ptBR,
                      })}
                    </span>
                  ) : (
                    <span className="text-muted-foreground">Nunca</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-1 sm:gap-2">
                    <TooltipWrapper content="Copiar link">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyLink(link.link_id)}
                        data-tour="links-copy-btn"
                        aria-label={`Copiar link de ${link.title || link.link_id}`}
                      >
                        {copiedId === link.link_id ? (
                          <Check className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Copy className="h-4 w-4" aria-hidden="true" />
                        )}
                      </Button>
                    </TooltipWrapper>
                    <TooltipWrapper content="Ver cliques">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedLinkId(link.link_id)}
                        data-tour="links-events-btn"
                        aria-label={`Ver cliques de ${link.title || link.link_id}`}
                      >
                        <History className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </TooltipWrapper>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Links rastreados</h2>
          <p className="text-sm text-muted-foreground">Crie links curtos e rastreie cliques</p>
        </div>
        <div data-tour="links-create-btn">
          <LinkCreateDialog />
        </div>
      </div>

      {listContent}

      <LinkEventsDialog linkId={selectedLinkId} onClose={() => setSelectedLinkId(null)} />
    </div>
  );
}

function LinkEventsDialog({ linkId, onClose }: { linkId: string | null; onClose: () => void }) {
  const { data: events, isLoading } = useLinkClickEvents(linkId);

  const getDeviceIcon = (deviceType: string | null) => {
    switch (deviceType) {
      case 'mobile':
        return <Smartphone className="h-4 w-4" />;
      case 'tablet':
        return <Tablet className="h-4 w-4" />;
      default:
        return <Monitor className="h-4 w-4" />;
    }
  };

  return (
    <Dialog open={!!linkId} onOpenChange={() => onClose()}>
      <DialogContent className="max-h-[80vh] max-w-2xl">
        <DialogHeader>
          <DialogTitle>Histórico de cliques</DialogTitle>
        </DialogHeader>
        <ScrollArea className="h-[500px] pr-4">
          {matchFirst(
            [
              [
                isLoading,
                () => (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <Skeleton key={i} className="h-16 w-full" />
                    ))}
                  </div>
                ),
              ],
              [
                !events?.length,
                () => (
                  <div className="py-8 text-center text-muted-foreground">
                    <MousePointerClick className="mx-auto mb-4 h-12 w-12 opacity-50" />
                    <p>Nenhum clique registrado</p>
                  </div>
                ),
              ],
            ],
            () => (
              <div className="space-y-3">
                {(events ?? []).map((event) => (
                  <Card key={event.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="rounded-full bg-muted p-2">
                            <MousePointerClick className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-medium">Clique</p>
                            <div className="mt-2 flex flex-wrap gap-2 text-sm text-muted-foreground">
                              {event.country && (
                                <span className="flex items-center gap-1">
                                  <Globe className="h-4 w-4" />
                                  {event.city ? `${event.city}, ` : ''}
                                  {event.country}
                                </span>
                              )}
                              {event.device_type && (
                                <span className="flex items-center gap-1">
                                  {getDeviceIcon(event.device_type)}
                                  {event.device_type}
                                </span>
                              )}
                              {event.browser && <span>{event.browser}</span>}
                              {event.os && <span>{event.os}</span>}
                            </div>
                            {event.ip_address && (
                              <p className="mt-1 text-xs text-muted-foreground">
                                IP: {event.ip_address}
                              </p>
                            )}
                          </div>
                        </div>
                        <span className="flex items-center gap-1 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          {formatDistanceToNow(new Date(event.created_at), {
                            addSuffix: true,
                            locale: ptBR,
                          })}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

export const LinksTab = memo(LinksTabBase);
export default LinksTab;
