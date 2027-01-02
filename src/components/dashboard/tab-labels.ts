import type { TabId } from './DashboardSidebar';

/**
 * Rotulo unico de cada aba do dashboard (fonte unica de verdade).
 * Consumido pela sidebar, pela busca global, pelo menu mobile, pelo
 * cabecalho do layout, pelos breadcrumbs e pelo tour.
 */
export const TAB_LABELS: Record<TabId, string> = {
  home: 'Início',
  emails: 'E-mails',
  links: 'Links',
  documents: 'Documentos',
  scheduling: 'Agendamento',
  tracking_history: 'Histórico de rastreamento',
  reports: 'Relatórios',
  analytics: 'Análise avançada',
  realtime: 'Tempo real',
  geo: 'Geolocalização',
  trends: 'Tendências',
  benchmark: 'Comparativo',
  'ai-optimizer': 'Otimizador com IA',
  insights: 'Recomendações com IA',
  leads: 'Pontuação de leads',
  segmentation: 'Segmentação',
  followup: 'Acompanhamento',
  sequences: 'Sequências',
  campaigns: 'Campanhas',
  polls: 'Enquetes',
  abtesting: 'Teste A/B',
  unsubscribe: 'Lista de exclusão',
  deliverability: 'Entregabilidade',
  bouncealerts: 'E-mails devolvidos',
  'push-notifications': 'Notificações no navegador',
  notifications: 'Histórico de notificações',
  templates: 'Modelos',
  featureflags: 'Recursos em teste',
  audit: 'Auditoria',
  users: 'Usuários',
  config: 'Configurações',
  integrations: 'Slack e Teams',
  whatsapp: 'WhatsApp',
  webhooks: 'Webhooks',
  'api-keys': 'API e Zapier',
  'custom-domains': 'Domínio próprio',
};
