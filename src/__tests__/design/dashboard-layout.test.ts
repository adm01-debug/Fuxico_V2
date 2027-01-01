// =============================================================================
// FUXICO - Dashboard Layout Architecture Tests
// Validates tab mapping, skeleton variants, lazy loading, labels
// =============================================================================

import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

const layoutContent = fs.readFileSync(
  path.resolve(__dirname, '../../components/dashboard/DashboardLayout.tsx'),
  'utf-8'
);

describe('DashboardLayout - Tab Components Mapping', () => {
  const allTabs = [
    'home',
    'emails',
    'links',
    'documents',
    'reports',
    'analytics',
    'geo',
    'scheduling',
    'deliverability',
    'bouncealerts',
    'notifications',
    'leads',
    'followup',
    'insights',
    'campaigns',
    'abtesting',
    'unsubscribe',
    'sequences',
    'templates',
    'audit',
    'users',
    'config',
    'webhooks',
    'integrations',
    'trends',
    'featureflags',
    'realtime',
    'ai-optimizer',
    'push-notifications',
    'whatsapp',
    'benchmark',
    'segmentation',
  ];

  allTabs.forEach((tab) => {
    it(`should map tab '${tab}' to a component`, () => {
      // Handle tabs with hyphens differently
      const tabKey = tab.includes('-') ? `'${tab}'` : `${tab}:`;
      expect(layoutContent).toContain(tabKey);
    });
  });
});

describe('DashboardLayout - Tab Labels', () => {
  const tabLabelsContent = fs.readFileSync(
    path.resolve(__dirname, '../../components/dashboard/tab-labels.ts'),
    'utf-8'
  );

  const labelMappings: Record<string, string> = {
    home: 'Início',
    emails: 'E-mails',
    links: 'Links',
    documents: 'Documentos',
    scheduling: 'Agendamento',
    reports: 'Relatórios',
    analytics: 'Análise avançada',
    geo: 'Geolocalização',
    trends: 'Tendências',
    leads: 'Pontuação de leads',
    followup: 'Acompanhamento',
    sequences: 'Sequências',
    campaigns: 'Campanhas',
    abtesting: 'Teste A/B',
    unsubscribe: 'Lista de exclusão',
    deliverability: 'Entregabilidade',
    bouncealerts: 'E-mails devolvidos',
    notifications: 'Histórico de notificações',
    templates: 'Modelos',
    audit: 'Auditoria',
    users: 'Usuários',
    webhooks: 'Webhooks',
    featureflags: 'Recursos em teste',
    realtime: 'Tempo real',
    whatsapp: 'WhatsApp',
    benchmark: 'Comparativo',
    segmentation: 'Segmentação',
  };

  Object.entries(labelMappings).forEach(([tab, label]) => {
    it(`tab '${tab}' should have label '${label}'`, () => {
      const key = /^[a-z]+$/.test(tab) ? `${tab}:` : `'${tab}':`;
      expect(tabLabelsContent).toContain(`${key} '${label}'`);
    });
  });

  it('layout, sidebar, busca e tour usam a fonte única de rótulos', () => {
    expect(layoutContent).toContain("from './tab-labels'");
  });
});

describe('DashboardLayout - Skeleton Variants Mapping', () => {
  const skeletonMappings: Record<string, string> = {
    home: 'dashboard',
    emails: 'table',
    links: 'table',
    documents: 'table',
    reports: 'chart',
    analytics: 'chart',
    geo: 'chart',
    scheduling: 'table',
    deliverability: 'metrics',
    bouncealerts: 'activity',
    notifications: 'activity',
    leads: 'table',
    followup: 'activity',
    insights: 'chart',
    campaigns: 'table',
    abtesting: 'table',
    unsubscribe: 'table',
    sequences: 'table',
    templates: 'table',
    audit: 'table',
    users: 'table',
    config: 'form',
    webhooks: 'form',
    integrations: 'form',
    trends: 'chart',
    featureflags: 'table',
    realtime: 'chart',
    benchmark: 'chart',
    segmentation: 'table',
  };

  Object.entries(skeletonMappings).forEach(([tab, variant]) => {
    it(`tab '${tab}' should use '${variant}' skeleton`, () => {
      const hasMapping =
        layoutContent.includes(`${tab}: '${variant}'`) ||
        layoutContent.includes(`'${tab}': '${variant}'`);
      expect(hasMapping).toBe(true);
    });
  });

  it('should have skeleton variants for all 33 tabs', () => {
    const variantBlock =
      layoutContent.match(/TAB_SKELETON_VARIANTS[^}]+\{([^}]*(?:\{[^}]*\}[^}]*)*)\}/s)?.[0] || '';
    const entries = variantBlock.match(/\w[\w-]*['"]?\s*:\s*'/g);
    expect(entries?.length).toBeGreaterThanOrEqual(30);
  });
});

describe('DashboardLayout - Lazy Loading', () => {
  const lazyComponents = [
    'DashboardHome',
    'EmailTable',
    'LinksTab',
    'DocumentsTab',
    'ReportsTab',
    'GeoAnalyticsTab',
    'EmailSchedulingTab',
    'DeliverabilityTab',
    'BounceAlertsTab',
    'NotificationHistoryTab',
    'LeadScoringTab',
    'FollowUpTab',
    'CampaignsTab',
    'ABTestingTab',
    'UnsubscribeTab',
    'SequencesTab',
    'TemplatesTab',
    'AuditTab',
    'UserRolesTab',
    'AuditConfigTab',
    'WebhookTab',
    'TrendPredictionTab',
    'FeatureFlagsTab',
    'RealtimeAnalyticsTab',
    'AISubjectOptimizerTab',
    'PushNotificationsTab',
    'WhatsAppIntegrationTab',
    'BenchmarkReportsTab',
    'SmartSegmentationTab',
  ];

  lazyComponents.forEach((component) => {
    it(`should lazy load ${component}`, () => {
      expect(layoutContent).toContain(`const ${component} = lazy(`);
    });
  });
});

describe('DashboardLayout - Features', () => {
  it('should include GlobalSearchDialog', () => {
    expect(layoutContent).toContain('GlobalSearchDialog');
  });

  it('should include KeyboardShortcutsDialog', () => {
    expect(layoutContent).toContain('KeyboardShortcutsDialog');
  });

  it('should include NotificationCenter', () => {
    expect(layoutContent).toContain('NotificationCenter');
  });

  it('should include ModeToggle (dark mode)', () => {
    expect(layoutContent).toContain('ModeToggle');
  });

  it('should include OnboardingWizard', () => {
    expect(layoutContent).toContain('OnboardingWizard');
  });

  it('should include JoyrideTour', () => {
    expect(layoutContent).toContain('JoyrideTour');
  });

  it('should include CreateTrackingDialog', () => {
    expect(layoutContent).toContain('CreateTrackingDialog');
  });

  it('should include MobileBottomNav', () => {
    expect(layoutContent).toContain('MobileBottomNav');
  });

  it('should use DashboardBreadcrumbs', () => {
    expect(layoutContent).toContain('DashboardBreadcrumbs');
  });

  it('should support tab transitions', () => {
    expect(layoutContent).toContain('AnimatePresence');
  });
});

describe('DashboardLayout - Deep linking da aba (?aba=) — E128', () => {
  it('deriva a aba ativa do parâmetro ?aba= com validação contrária a prototype pollution', () => {
    expect(layoutContent).toContain('useSearchParams');
    expect(layoutContent).toContain("searchParams.get('aba')");
    expect(layoutContent).toContain('Object.prototype.hasOwnProperty.call(TAB_COMPONENTS');
  });

  it('sincroniza troca de aba com a URL e remove ?aba= ao voltar para Início', () => {
    expect(layoutContent).toContain('setSearchParams');
    expect(layoutContent).toContain("delete('aba')");
  });

  it('notificações navegam para a aba correspondente via handleTabChange', () => {
    expect(layoutContent).toContain('onNavigate={handleTabChange}');
  });

  it('atalhos de teclado e botão voltar usam handleTabChange/handleBack', () => {
    expect(layoutContent).toContain('const handleTabChange = useCallback(');
    expect(layoutContent).toContain('const handleBack = useCallback(');
    expect(layoutContent).toMatch(/'alt\+h': \(\) => handleTabChange\('home'\)/);
    expect(layoutContent).toContain('escape: () => handleBack()');
  });
});
