import { ChevronRight, Home } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TabId } from '@/components/dashboard/DashboardSidebar';

interface BreadcrumbItem {
  label: string;
  tabId?: TabId;
}

interface DashboardBreadcrumbsProps {
  activeTab: TabId;
  onNavigate?: (tab: TabId) => void;
  className?: string;
}

// Mapeamento de categorias para tabs
const TAB_CATEGORIES: Record<TabId, { category: string; categoryTab?: TabId }> = {
  home: { category: 'Início' },
  emails: { category: 'Rastreamento' },
  links: { category: 'Rastreamento', categoryTab: 'emails' },
  documents: { category: 'Rastreamento', categoryTab: 'emails' },
  scheduling: { category: 'Rastreamento', categoryTab: 'emails' },
  reports: { category: 'Analytics' },
  analytics: { category: 'Analytics', categoryTab: 'reports' },
  geo: { category: 'Analytics', categoryTab: 'reports' },
  insights: { category: 'Analytics', categoryTab: 'reports' },
  realtime: { category: 'Analytics', categoryTab: 'reports' },
  benchmark: { category: 'Analytics', categoryTab: 'reports' },
  'ai-optimizer': { category: 'Analytics', categoryTab: 'reports' },
  leads: { category: 'Engajamento' },
  followup: { category: 'Engajamento', categoryTab: 'leads' },
  sequences: { category: 'Engajamento', categoryTab: 'leads' },
  campaigns: { category: 'Engajamento', categoryTab: 'leads' },
  abtesting: { category: 'Engajamento', categoryTab: 'leads' },
  unsubscribe: { category: 'Engajamento', categoryTab: 'leads' },
  segmentation: { category: 'Engajamento', categoryTab: 'leads' },
  deliverability: { category: 'Entregabilidade' },
  bouncealerts: { category: 'Entregabilidade', categoryTab: 'deliverability' },
  notifications: { category: 'Entregabilidade', categoryTab: 'deliverability' },
  'push-notifications': { category: 'Entregabilidade', categoryTab: 'deliverability' },
  templates: { category: 'Administração' },
  featureflags: { category: 'Administração', categoryTab: 'templates' },
  audit: { category: 'Administração', categoryTab: 'templates' },
  users: { category: 'Administração', categoryTab: 'templates' },
  config: { category: 'Administração', categoryTab: 'templates' },
  integrations: { category: 'Integrações' },
  bitrix: { category: 'Integrações', categoryTab: 'integrations' },
  webhooks: { category: 'Integrações', categoryTab: 'integrations' },
  whatsapp: { category: 'Integrações', categoryTab: 'integrations' },
  trends: { category: 'Analytics', categoryTab: 'reports' },
  tracking_history: { category: 'Rastreamento', categoryTab: 'emails' },
  polls: { category: 'Engajamento', categoryTab: 'leads' },
  'api-keys': { category: 'Integrações', categoryTab: 'integrations' },
  'custom-domains': { category: 'Integrações', categoryTab: 'integrations' },
};

const TAB_LABELS: Record<TabId, string> = {
  home: 'Início',
  emails: 'Emails',
  links: 'Links',
  documents: 'Documentos',
  reports: 'Relatórios',
  analytics: 'Analytics Avançado',
  geo: 'Geo Analytics',
  scheduling: 'Agendamento',
  deliverability: 'Reputação',
  bouncealerts: 'Alertas Bounce',
  notifications: 'Histórico',
  leads: 'Lead Scoring',
  followup: 'Follow-up',
  insights: 'Insights IA',
  campaigns: 'Campanhas',
  abtesting: 'Teste A/B',
  unsubscribe: 'Exclusão',
  sequences: 'Sequências',
  templates: 'Templates',
  audit: 'Auditoria',
  users: 'Usuários',
  config: 'Configuração',
  bitrix: 'Bitrix24',
  webhooks: 'Webhooks',
  integrations: 'Slack/Teams',
  trends: 'Tendências',
  featureflags: 'Feature Flags',
  realtime: 'Tempo Real',
  'ai-optimizer': 'Otimizador IA',
  'push-notifications': 'Push Notifications',
  whatsapp: 'WhatsApp',
  benchmark: 'Benchmark',
  segmentation: 'Segmentação',
  tracking_history: 'Histórico de Tracking',
  polls: 'Enquetes',
  'api-keys': 'API & Zapier',
  'custom-domains': 'Domínio próprio',
};

export function DashboardBreadcrumbs({
  activeTab,
  onNavigate,
  className,
}: DashboardBreadcrumbsProps) {
  const config = TAB_CATEGORIES[activeTab];

  // Build breadcrumb items
  const items: BreadcrumbItem[] = [{ label: 'Dashboard', tabId: 'home' }];

  // Add category if not home
  if (activeTab !== 'home') {
    items.push({
      label: config.category,
      tabId: config.categoryTab,
    });

    // Add current page
    items.push({
      label: TAB_LABELS[activeTab],
    });
  }

  // For mobile, show simplified breadcrumb (just category > current)
  const mobileItems = items.length > 2 ? [items[0], items[items.length - 1]] : items;

  return (
    <nav aria-label="Breadcrumb" className={cn('flex items-center', className)}>
      {/* Desktop: Full breadcrumb */}
      <ol className="hidden items-center gap-1.5 sm:flex">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          const isClickable = item.tabId && !isLast && onNavigate;

          return (
            <li key={index} className="flex items-center gap-1.5">
              {index === 0 && <Home className="mr-0.5 h-3.5 w-3.5 text-muted-foreground" />}

              {isClickable ? (
                <button
                  onClick={() => item.tabId && onNavigate?.(item.tabId)}
                  className="touch-target-inline text-muted-foreground transition-colors hover:text-foreground"
                >
                  {item.label}
                </button>
              ) : (
                <span
                  className={cn(isLast ? 'font-medium text-foreground' : 'text-muted-foreground')}
                >
                  {item.label}
                </span>
              )}

              {!isLast && (
                <ChevronRight className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" />
              )}
            </li>
          );
        })}
      </ol>

      {/* Mobile: Simplified breadcrumb */}
      <ol className="flex items-center gap-1 sm:hidden">
        {mobileItems.map((item, index) => {
          const isLast = index === mobileItems.length - 1;
          const isClickable = item.tabId && !isLast && onNavigate;

          return (
            <li key={index} className="flex items-center gap-1">
              {index === 0 && <Home className="h-3 w-3 text-muted-foreground" />}

              {isClickable ? (
                <button
                  onClick={() => item.tabId && onNavigate?.(item.tabId)}
                  className="-my-2 flex min-h-[44px] min-w-[44px] items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span className="sr-only">{item.label}</span>
                </button>
              ) : (
                <span className="max-w-[200px] truncate font-medium text-foreground">
                  {item.label}
                </span>
              )}

              {!isLast && <ChevronRight className="h-3 w-3 flex-shrink-0 text-muted-foreground" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default DashboardBreadcrumbs;
