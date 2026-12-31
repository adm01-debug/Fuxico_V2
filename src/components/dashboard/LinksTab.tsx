import { memo, useState } from 'react';
import { useTrackedLinks, useLinkClickEvents } from '@/hooks/use-tracked-links';
import { LinkCreateDialog } from './LinkCreateDialog';
import { Card, CardContent } from '@/components/ui/card';
import { Pagination } from '@/components/ui/pagination';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EmptyState } from '@/components/ui/empty-state';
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

const PAGE_SIZE = 20;

function LinksTabBase() {
  const { data: links, isLoading } = useTrackedLinks();
  const [selectedLinkId, setSelectedLinkId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const pageStart = (page - 1) * PAGE_SIZE;
  const pageItems = (links ?? []).slice(pageStart, pageStart + PAGE_SIZE);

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
      <div className="space-y-4" role="region" aria-label="Links Rastreados">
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Links Rastreados</h2>
          <p className="text-sm text-muted-foreground">Crie links curtos e rastreie cliques</p>
        </div>
        <div data-tour="links-create-btn">
          <LinkCreateDialog />
        </div>
      </div>

      {!links?.length ? (
        <EmptyState
          type="links"
          title="Crie seu primeiro link rastreável"
          description="Links rastreados permitem monitorar cliques e engajamento em tempo real"
          action={<LinkCreateDialog />}
        />
      ) : (
        <Card role="article" data-tour="links-table">
          <Table aria-label="Lista de links rastreados">
            <TableHeader>
              <TableRow>
                <TableHead>Link</TableHead>
                <TableHead>URL Original</TableHead>
                <TableHead numeric className="text-right">
                  Cliques
                </TableHead>
                <TableHead className="whitespace-nowrap">Último Clique</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {links.map((link) => (
                <TableRow key={link.id} className="hover:bg-muted/50">
                  <TableCell>
                    <div>
                      <p
                        className="max-w-xs truncate font-medium"
                        title={link.title || link.link_id}
                      >
                        {link.title || link.link_id}
                      </p>
                      {link.description && (
                        <p
                          className="max-w-xs truncate text-xs text-muted-foreground"
                          title={link.description}
                        >
                          {link.description}
                        </p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <a
                      href={link.original_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex max-w-xs items-center gap-1 text-sm text-muted-foreground hover:text-primary xl:max-w-md"
                      title={link.original_url}
                    >
                      <span className="truncate">{link.original_url}</span>
                      <ExternalLink className="h-4 w-4 shrink-0" />
                    </a>
                  </TableCell>
                  <TableCell numeric className="text-right tabular-nums">
                    <span
                      className={link.click_count > 0 ? 'font-medium' : 'text-muted-foreground'}
                    >
                      {link.click_count.toLocaleString('pt-BR')}
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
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
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyLink(link.link_id)}
                        data-tour="links-copy-btn"
                      >
                        {copiedId === link.link_id ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedLinkId(link.link_id)}
                        data-tour="links-events-btn"
                      >
                        <MousePointerClick className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageItems.map((link) => (
                  <TableRow key={link.id} className="hover:bg-muted/50">
                    <TableCell>
                      <div>
                        <p className="font-medium">{link.title || link.link_id}</p>
                        {link.description && (
                          <p className="max-w-[200px] truncate text-sm text-muted-foreground">
                            {link.description}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <a
                        href={link.original_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex max-w-[250px] items-center gap-1 truncate text-sm text-muted-foreground hover:text-primary"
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
                    <TableCell>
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
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => copyLink(link.link_id)}
                          data-tour="links-copy-btn"
                        >
                          {copiedId === link.link_id ? (
                            <Check className="h-4 w-4" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedLinkId(link.link_id)}
                          data-tour="links-events-btn"
                        >
                          <MousePointerClick className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
          <Pagination
            page={page}
            pageSize={PAGE_SIZE}
            total={links?.length ?? 0}
            onPageChange={setPage}
          />
      )}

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
          <DialogTitle>Histórico de Cliques</DialogTitle>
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
