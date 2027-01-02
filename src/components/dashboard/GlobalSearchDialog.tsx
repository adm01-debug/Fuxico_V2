// =============================================================================
// FUXICO - Component: GlobalSearchDialog
// Command palette style global search with Alt+F shortcut
// =============================================================================

import { memo, useState, useEffect, useCallback, useMemo } from 'react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import { Badge } from '@/components/ui/badge';
import {
  Mail,
  FileText,
  Link2,
  BarChart3,
  Users,
  Settings,
  Search,
  Clock,
  ArrowRight,
  Keyboard,
  Plus,
  Home,
  MapPin,
  Calendar,
  Shield,
  Bell,
  Zap,
  Target,
  MessageSquare,
  UserMinus,
  Layout,
  Globe,
  Webhook,
} from 'lucide-react';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useGlobalDataSearch, highlightSegments } from '@/hooks/use-fulltext-search';
import type { GlobalSearchHit, GlobalSearchTable } from '@/hooks/use-fulltext-search';
import { log } from '@/lib/logger';
import type { TabId } from './DashboardSidebar';
import { TAB_LABELS } from './tab-labels';

interface GlobalSearchDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNavigate: (tab: TabId) => void;
  onCreateTracking: () => void;
  onOpenShortcuts: () => void;
}

interface RecentSearch {
  term: string;
  timestamp: number;
}

// Navigation items for quick access
const NAVIGATION_ITEMS: Array<{
  id: TabId;
  label: string;
  icon: React.ElementType;
  keywords: string[];
  category: string;
}> = [
  // Visão Geral
  {
    id: 'home',
    label: TAB_LABELS.home,
    icon: Home,
    keywords: ['home', 'dashboard', 'inicio', 'painel'],
    category: 'Visão Geral',
  },
  // Rastreamento
  {
    id: 'emails',
    label: TAB_LABELS.emails,
    icon: Mail,
    keywords: ['email', 'rastreamento', 'tracking', 'abertura'],
    category: 'Rastreamento',
  },
  {
    id: 'links',
    label: TAB_LABELS.links,
    icon: Link2,
    keywords: ['link', 'url', 'clique', 'click'],
    category: 'Rastreamento',
  },
  {
    id: 'documents',
    label: TAB_LABELS.documents,
    icon: FileText,
    keywords: ['documento', 'pdf', 'arquivo', 'upload'],
    category: 'Rastreamento',
  },
  {
    id: 'scheduling',
    label: TAB_LABELS.scheduling,
    icon: Calendar,
    keywords: ['agendar', 'schedule', 'programar', 'envio'],
    category: 'Rastreamento',
  },
  // Analytics
  {
    id: 'reports',
    label: TAB_LABELS.reports,
    icon: BarChart3,
    keywords: ['relatorio', 'report', 'agendamento'],
    category: 'Relatórios e análises',
  },
  {
    id: 'analytics',
    label: TAB_LABELS.analytics,
    icon: BarChart3,
    keywords: ['analytics', 'estatisticas', 'metricas', 'dados'],
    category: 'Relatórios e análises',
  },
  {
    id: 'realtime',
    label: TAB_LABELS.realtime,
    icon: Zap,
    keywords: ['realtime', 'tempo real', 'live', 'ao vivo'],
    category: 'Relatórios e análises',
  },
  {
    id: 'geo',
    label: TAB_LABELS.geo,
    icon: MapPin,
    keywords: ['geo', 'localizacao', 'mapa', 'pais', 'cidade'],
    category: 'Relatórios e análises',
  },
  {
    id: 'trends',
    label: TAB_LABELS.trends,
    icon: BarChart3,
    keywords: ['tendencia', 'trend', 'previsao', 'forecast'],
    category: 'Relatórios e análises',
  },
  {
    id: 'benchmark',
    label: TAB_LABELS.benchmark,
    icon: BarChart3,
    keywords: ['benchmark', 'comparacao', 'mercado'],
    category: 'Relatórios e análises',
  },
  {
    id: 'ai-optimizer',
    label: TAB_LABELS['ai-optimizer'],
    icon: Zap,
    keywords: ['ia', 'otimizar', 'assunto', 'subject', 'ai'],
    category: 'Relatórios e análises',
  },
  {
    id: 'insights',
    label: TAB_LABELS.insights,
    icon: Zap,
    keywords: ['ia', 'insights', 'inteligencia', 'sugestao'],
    category: 'Relatórios e análises',
  },
  // Engajamento
  {
    id: 'leads',
    label: TAB_LABELS.leads,
    icon: Target,
    keywords: ['lead', 'score', 'pontuacao', 'contato'],
    category: 'Engajamento',
  },
  {
    id: 'segmentation',
    label: TAB_LABELS.segmentation,
    icon: Users,
    keywords: ['segmento', 'grupo', 'segmentacao', 'audiencia'],
    category: 'Engajamento',
  },
  {
    id: 'followup',
    label: TAB_LABELS.followup,
    icon: MessageSquare,
    keywords: ['followup', 'lembrete', 'acompanhar'],
    category: 'Engajamento',
  },
  {
    id: 'sequences',
    label: TAB_LABELS.sequences,
    icon: Layout,
    keywords: ['sequencia', 'automacao', 'cadencia', 'drip'],
    category: 'Engajamento',
  },
  {
    id: 'campaigns',
    label: TAB_LABELS.campaigns,
    icon: Layout,
    keywords: ['campanha', 'campaign', 'envio em massa'],
    category: 'Engajamento',
  },
  {
    id: 'abtesting',
    label: TAB_LABELS.abtesting,
    icon: Target,
    keywords: ['teste', 'ab', 'experimento', 'variante'],
    category: 'Engajamento',
  },
  {
    id: 'unsubscribe',
    label: TAB_LABELS.unsubscribe,
    icon: UserMinus,
    keywords: ['exclusao', 'unsubscribe', 'opt-out', 'descadastro'],
    category: 'Engajamento',
  },
  // Entregabilidade
  {
    id: 'deliverability',
    label: TAB_LABELS.deliverability,
    icon: Shield,
    keywords: ['reputacao', 'entrega', 'deliverability', 'spf', 'dkim'],
    category: 'Entrega e avisos',
  },
  {
    id: 'bouncealerts',
    label: TAB_LABELS.bouncealerts,
    icon: Bell,
    keywords: ['bounce', 'alerta', 'erro', 'rejeicao'],
    category: 'Entrega e avisos',
  },
  {
    id: 'push-notifications',
    label: TAB_LABELS['push-notifications'],
    icon: Bell,
    keywords: ['push', 'notificacao', 'navegador'],
    category: 'Entrega e avisos',
  },
  {
    id: 'notifications',
    label: TAB_LABELS.notifications,
    icon: Bell,
    keywords: ['historico', 'notificacao', 'log'],
    category: 'Entrega e avisos',
  },
  // Administração
  {
    id: 'templates',
    label: TAB_LABELS.templates,
    icon: FileText,
    keywords: ['template', 'modelo', 'rascunho'],
    category: 'Administração',
  },
  {
    id: 'featureflags',
    label: TAB_LABELS.featureflags,
    icon: Settings,
    keywords: ['feature', 'flag', 'toggle', 'funcionalidade'],
    category: 'Administração',
  },
  {
    id: 'audit',
    label: TAB_LABELS.audit,
    icon: Shield,
    keywords: ['auditoria', 'audit', 'log', 'historico'],
    category: 'Administração',
  },
  {
    id: 'users',
    label: TAB_LABELS.users,
    icon: Users,
    keywords: ['usuario', 'papel', 'permissao', 'role'],
    category: 'Administração',
  },
  {
    id: 'config',
    label: TAB_LABELS.config,
    icon: Settings,
    keywords: ['config', 'ajuste', 'opcao', 'preferencia'],
    category: 'Administração',
  },
  // Integrações
  {
    id: 'integrations',
    label: TAB_LABELS.integrations,
    icon: Globe,
    keywords: ['integracao', 'conectar', 'slack', 'teams'],
    category: 'Integrações',
  },
  {
    id: 'whatsapp',
    label: TAB_LABELS.whatsapp,
    icon: MessageSquare,
    keywords: ['whatsapp', 'mensagem', 'zap'],
    category: 'Integrações',
  },
  {
    id: 'webhooks',
    label: TAB_LABELS.webhooks,
    icon: Webhook,
    keywords: ['webhook', 'integracao', 'api', 'endpoint'],
    category: 'Integrações',
  },
];

// Quick actions
const QUICK_ACTIONS = [
  { id: 'new-tracking', label: 'Criar novo rastreamento', icon: Plus, shortcut: 'Alt+N' },
  { id: 'shortcuts', label: 'Ver atalhos de teclado', icon: Keyboard, shortcut: '?' },
];

// Grupos de resultados de dados reais (uma tabela por grupo)
const DATA_GROUPS: Record<
  GlobalSearchTable,
  { heading: string; tab: TabId; icon: React.ElementType }
> = {
  tracked_emails: { heading: TAB_LABELS.emails, tab: 'emails', icon: Mail },
  tracked_documents: { heading: TAB_LABELS.documents, tab: 'documents', icon: FileText },
  tracked_links: { heading: TAB_LABELS.links, tab: 'links', icon: Link2 },
  email_templates: { heading: TAB_LABELS.templates, tab: 'templates', icon: Layout },
  campaigns: { heading: TAB_LABELS.campaigns, tab: 'campaigns', icon: Target },
};

function GlobalSearchDialogBase({
  open,
  onOpenChange,
  onNavigate,
  onCreateTracking,
  onOpenShortcuts,
}: GlobalSearchDialogProps) {
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 200);
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);
  const {
    hits,
    isSearching: isSearchingData,
    error: searchError,
  } = useGlobalDataSearch(debouncedSearch);

  useEffect(() => {
    if (searchError) log.error('Erro na busca de dados:', searchError);
  }, [searchError]);

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('fuxico-recent-searches');
      if (stored) {
        setRecentSearches(JSON.parse(stored));
      }
    } catch (e) {
      log.error('Error loading recent searches:', e);
    }
  }, []);

  // Save search to recent
  const saveRecentSearch = useCallback((term: string) => {
    if (!term.trim() || term.length < 2) return;

    setRecentSearches((prev) => {
      const filtered = prev.filter((s) => s.term.toLowerCase() !== term.toLowerCase());
      const updated = [{ term, timestamp: Date.now() }, ...filtered].slice(0, 5);
      localStorage.setItem('fuxico-recent-searches', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Clear recent searches
  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
    localStorage.removeItem('fuxico-recent-searches');
  }, []);

  // Filter navigation items based on search
  const filteredNavItems = useMemo(() => {
    if (!debouncedSearch) return NAVIGATION_ITEMS.slice(0, 8);

    const searchLower = debouncedSearch.toLowerCase();
    return NAVIGATION_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(searchLower) ||
        item.keywords.some((k) => k.includes(searchLower))
    );
  }, [debouncedSearch]);

  // Group items by category
  const groupedNavItems = useMemo(() => {
    const groups: Record<string, typeof filteredNavItems> = {};
    filteredNavItems.forEach((item) => {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    });
    return groups;
  }, [filteredNavItems]);

  // Handle navigation
  const handleNavigate = useCallback(
    (tabId: TabId) => {
      saveRecentSearch(search);
      onNavigate(tabId);
      onOpenChange(false);
      setSearch('');
    },
    [search, saveRecentSearch, onNavigate, onOpenChange]
  );

  // Handle quick actions
  const handleQuickAction = useCallback(
    (actionId: string) => {
      switch (actionId) {
        case 'new-tracking':
          onCreateTracking();
          break;
        case 'shortcuts':
          onOpenShortcuts();
          break;
      }
      onOpenChange(false);
      setSearch('');
    },
    [onCreateTracking, onOpenShortcuts, onOpenChange]
  );

  // Handle recent search click
  const handleRecentSearch = useCallback((term: string) => {
    setSearch(term);
  }, []);

  // Group data hits by table, preserving source order
  const groupedHits = useMemo(() => {
    const groups: Array<{ heading: string; entries: GlobalSearchHit[] }> = [];
    Object.keys(DATA_GROUPS).forEach((table) => {
      const heading = DATA_GROUPS[table as GlobalSearchTable].heading;
      const entries = hits.filter((hit) => hit.table === table);
      if (entries.length) groups.push({ heading, entries });
    });
    return groups;
  }, [hits]);

  // Handle click on a data result: abre a aba correspondente
  const handleDataHit = useCallback(
    (hit: GlobalSearchHit) => {
      saveRecentSearch(search);
      onNavigate(DATA_GROUPS[hit.table].tab);
      onOpenChange(false);
      setSearch('');
    },
    [search, saveRecentSearch, onNavigate, onOpenChange]
  );

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        placeholder="Buscar páginas, ações, emails..."
        value={search}
        onValueChange={setSearch}
      />
      <CommandList>
        <CommandEmpty>
          <div
            role="region"
            aria-label="GlobalSearchDialog"
            className="flex flex-col items-center gap-2 py-6"
          >
            <Search className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground">Nenhum resultado encontrado</p>
            <p className="text-xs text-muted-foreground">Tente buscar por outro termo</p>
          </div>
        </CommandEmpty>

        {/* Recent Searches */}
        {!debouncedSearch && recentSearches.length > 0 && (
          <>
            <CommandGroup
              heading={
                <div className="flex items-center justify-between">
                  <span>Buscas recentes</span>
                  <button
                    className="text-xs text-muted-foreground hover:text-foreground"
                    onClick={clearRecentSearches}
                  >
                    Limpar
                  </button>
                </div>
              }
            >
              {recentSearches.map((recent) => (
                <CommandItem
                  key={recent.timestamp}
                  onSelect={() => handleRecentSearch(recent.term)}
                  className="gap-2"
                >
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{recent.term}</span>
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
          </>
        )}

        {/* Quick Actions */}
        {!debouncedSearch && (
          <>
            <CommandGroup heading="Ações rápidas">
              {QUICK_ACTIONS.map((action) => (
                <CommandItem
                  key={action.id}
                  onSelect={() => handleQuickAction(action.id)}
                  className="gap-2"
                >
                  <action.icon className="h-4 w-4 text-primary" />
                  <span>{action.label}</span>
                  {action.shortcut && (
                    <Badge variant="outline" className="ml-auto text-xs">
                      {action.shortcut}
                    </Badge>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandSeparator />
          </>
        )}

        {/* Navigation - grouped by category */}
        {Object.entries(groupedNavItems).map(([category, items]) => (
          <CommandGroup key={category} heading={debouncedSearch ? `${category}` : category}>
            {items.map((item) => (
              <CommandItem
                key={item.id}
                value={`${item.label} ${item.keywords.join(' ')}`}
                onSelect={() => handleNavigate(item.id)}
                className="gap-2"
              >
                <item.icon className="h-4 w-4 text-muted-foreground" />
                <span>{item.label}</span>
                <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-data-[selected=true]:opacity-100" />
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
        {/* Dados reais: emails, documentos, links, modelos e campanhas */}
        {isSearchingData && (
          <div
            role="status"
            className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground"
          >
            <Search className="h-4 w-4 animate-pulse" />
            Buscando nos seus dados...
          </div>
        )}
        {groupedHits.map(({ heading, entries }) => (
          <CommandGroup key={heading} heading={heading}>
            {entries.map((hit) => {
              const group = DATA_GROUPS[hit.table];
              return (
                <CommandItem
                  key={`${hit.table}-${hit.id}`}
                  value={`${hit.label} ${hit.match}`}
                  onSelect={() => handleDataHit(hit)}
                  className="gap-2"
                >
                  <group.icon className="h-4 w-4 text-primary" />
                  <span className="truncate">
                    {highlightSegments(hit.label, debouncedSearch).map((seg, index) =>
                      seg.highlighted ? (
                        <mark key={index} className="rounded bg-primary/20 text-foreground">
                          {seg.text}
                        </mark>
                      ) : (
                        <span key={index}>{seg.text}</span>
                      )
                    )}
                  </span>
                  {hit.sublabel && (
                    <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                      {hit.sublabel}
                    </span>
                  )}
                </CommandItem>
              );
            })}
          </CommandGroup>
        ))}
      </CommandList>

      {/* Footer with hint */}
      <div className="flex items-center justify-between border-t px-3 py-2 text-xs text-muted-foreground">
        <span>
          <kbd className="rounded bg-muted px-2 py-0.5 text-xs">↵</kbd> selecionar
          <span className="mx-2">•</span>
          <kbd className="rounded bg-muted px-2 py-0.5 text-xs">↑↓</kbd> navegar
          <span className="mx-2">•</span>
          <kbd className="rounded bg-muted px-2 py-0.5 text-xs">esc</kbd> fechar
        </span>
      </div>
    </CommandDialog>
  );
}

export const GlobalSearchDialog = memo(GlobalSearchDialogBase);
export default GlobalSearchDialog;
