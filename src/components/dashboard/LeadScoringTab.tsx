// =============================================================================
// FUXICO - Lead Scoring Tab Component
// =============================================================================

import { useState } from 'react';
import { useContactScores, useRecalculateScores, ContactScore } from '@/hooks/use-lead-scoring';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Pagination } from '@/components/ui/pagination';
import { toast } from 'sonner';
import { ContactHistoryDialog } from './ContactHistoryDialog';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import {
  Loader2,
  RefreshCw,
  Flame,
  ThermometerSun,
  Snowflake,
  ThermometerSnowflake,
  Search,
  History,
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { log } from '@/lib/logger';

const SCORE_CONFIG = {
  hot: {
    icon: Flame,
    color: 'text-destructive-strong',
    bg: 'bg-destructive/10',
    border: 'border-destructive/20',
    label: 'Quente',
  },
  warm: {
    icon: ThermometerSun,
    color: 'text-warning-strong',
    bg: 'bg-warning/10',
    border: 'border-warning/20',
    label: 'Morno',
  },
  cool: {
    icon: Snowflake,
    color: 'text-info-strong',
    bg: 'bg-info/10',
    border: 'border-info/30',
    label: 'Frio',
  },
  cold: {
    icon: ThermometerSnowflake,
    color: 'text-info-strong',
    bg: 'bg-info/10',
    border: 'border-info/30',
    label: 'Gelado',
  },
};

function ScoreBadge({ level }: { level: ContactScore['score_level'] }) {
  const config = SCORE_CONFIG[level];
  const Icon = config.icon;

  return (
    <Badge variant="outline" className={`${config.bg} ${config.color} ${config.border}`}>
      <Icon className="mr-1 h-4 w-4" />
      {config.label}
    </Badge>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-card p-4">
      <div className={`rounded-lg p-2 ${color}`}>
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="text-2xl font-bold tabular-nums">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

const PAGE_SIZE = 20;

export default function LeadScoringTab() {
  const { data: contacts, isLoading, isError, refetch } = useContactScores();
  const recalculate = useRecalculateScores();
  const [search, setSearch] = useState('');
  const [selectedContact, setSelectedContact] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const handleRecalculate = async () => {
    try {
      const count = await recalculate.mutateAsync();
      toast.success('Pontuações recalculadas', {
        description: `${count} contatos atualizados com sucesso`,
      });
    } catch (error) {
      log.error('LeadScoringTab: falha ao recalcular scores', error);
      toast.error('Erro ao recalcular', { description: 'Não foi possível recalcular as pontuações' });
    }
  };

  const filteredContacts =
    contacts?.filter((c) => c.email.toLowerCase().includes(search.toLowerCase())) || [];

  // Stats summary
  const stats = {
    hot: filteredContacts.filter((c) => c.score_level === 'hot').length,
    warm: filteredContacts.filter((c) => c.score_level === 'warm').length,
    cool: filteredContacts.filter((c) => c.score_level === 'cool').length,
    cold: filteredContacts.filter((c) => c.score_level === 'cold').length,
  };

  const pageStart = (page - 1) * PAGE_SIZE;
  const pageItems = filteredContacts.slice(pageStart, pageStart + PAGE_SIZE);

  if (isError) {
    return (
      <ErrorState
        title="Não foi possível carregar o lead scoring"
        description="Verifique a conexão e tente de novo."
        onRetry={() => refetch()}
      />
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div role="region" aria-label="LeadScoringTab" className="space-y-6">
      {/* Stats Cards */}
      <div
        role="region"
        aria-label="LeadScoringTab"
        className="grid grid-cols-2 gap-4 md:grid-cols-4"
      >
        <StatCard
          icon={Flame}
          label="Quentes"
          value={stats.hot}
          color="bg-destructive/10 text-destructive-strong"
        />
        <StatCard
          icon={ThermometerSun}
          label="Mornos"
          value={stats.warm}
          color="bg-warning/10 text-warning-strong"
        />
        <StatCard
          icon={Snowflake}
          label="Frios"
          value={stats.cool}
          color="bg-info/10 text-info-strong"
        />
        <StatCard
          icon={ThermometerSnowflake}
          label="Gelados"
          value={stats.cold}
          color="bg-info/10 text-info-strong"
        />
      </div>

      {/* Search + ações */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar contato por email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-8"
          />
        </div>
        <Button variant="ghost" onClick={() => refetch()}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Atualizar
        </Button>
        <Button onClick={handleRecalculate} disabled={recalculate.isPending}>
          {recalculate.isPending ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="mr-2 h-4 w-4" />
          )}
          Recalcular Todos
        </Button>
      </div>

      {/* Contacts Table */}
      <Card role="article">
        <CardContent className="py-2">
          {filteredContacts.length === 0 ? (
            <EmptyState
              type="leads"
              title="Nenhum contato encontrado"
              description='Clique em "Recalcular Todos" para gerar pontuações baseadas no engajamento.'
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Contato</TableHead>
                  <TableHead className="whitespace-nowrap">Pontuação</TableHead>
                  <TableHead className="whitespace-nowrap">Nível</TableHead>
                  <TableHead numeric className="hidden whitespace-nowrap lg:table-cell">
                    Enviados
                  </TableHead>
                  <TableHead numeric className="hidden whitespace-nowrap lg:table-cell">
                    Aberturas
                  </TableHead>
                  <TableHead numeric className="hidden whitespace-nowrap lg:table-cell">
                    Cliques
                  </TableHead>
                  <TableHead className="hidden whitespace-nowrap xl:table-cell">
                    Última Interação
                  </TableHead>
                  <TableHead className="whitespace-nowrap text-center">Histórico</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageItems.map((contact) => (
                  <TableRow
                    key={contact.id}
                    className="cursor-pointer hover:bg-muted/50"
                    onClick={() => setSelectedContact(contact.email)}
                  >
                    <TableCell className="w-full max-w-0 px-3 py-2 font-medium">
                      <button
                        type="button"
                        className="block max-w-full truncate text-left font-medium hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        title={contact.email}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedContact(contact.email);
                        }}
                      >
                        {contact.email}
                      </button>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Progress value={contact.engagement_score} className="h-2 w-16" aria-label={`Pontuação de engajamento de ${contact.email}: ${contact.engagement_score}`} />
                        <span className="text-sm font-medium">{contact.engagement_score}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <ScoreBadge level={contact.score_level} />
                    </TableCell>
                    <TableCell numeric className="hidden whitespace-nowrap lg:table-cell">
                      {contact.total_emails_sent}
                    </TableCell>
                    <TableCell numeric className="hidden whitespace-nowrap lg:table-cell">
                      {contact.unique_opens}
                    </TableCell>
                    <TableCell numeric className="hidden whitespace-nowrap lg:table-cell">
                      {contact.total_clicks}
                    </TableCell>
                    <TableCell className="hidden whitespace-nowrap text-sm text-muted-foreground xl:table-cell">
                      {contact.last_interaction_at
                        ? format(new Date(contact.last_interaction_at), 'dd/MM/yyyy', {
                            locale: ptBR,
                          })
                        : '—'}
                    </TableCell>
                    <TableCell className="text-center">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        aria-label={`Ver histórico de ${contact.email}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedContact(contact.email);
                        }}
                      >
                        <History className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          {filteredContacts.length > PAGE_SIZE && (
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={filteredContacts.length}
              onPageChange={setPage}
            />
          )}
          {filteredContacts.length > 0 && (
            <p className="text-xs text-muted-foreground">
              Pontuação calculada por: aberturas (40 pontos) + cliques (40 pontos) + recência (20 pontos) - devoluções
            </p>
          )}
        </CardContent>
      </Card>

      {/* Contact History Dialog */}
      <ContactHistoryDialog
        email={selectedContact}
        open={!!selectedContact}
        onOpenChange={(open) => !open && setSelectedContact(null)}
      />
    </div>
  );
}
