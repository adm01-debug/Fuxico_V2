/** Estrutura de menu usada pela sidebar e pelos breadcrumbs. */
import {
  Activity,
  BarChart3,
  Brain,
  Clock,
  FileText,
  Globe,
  Home,
  LayoutDashboard,
  Link as LinkIcon,
  Mail,
  PieChart,
  TrendingUp,
} from 'lucide-react';
import { TAB_LABELS } from './tab-labels';

export const MENU_CATEGORIES = [
  {
    id: 'overview',
    label: 'Visão Geral',
    icon: LayoutDashboard,
    items: [{ id: 'home', label: TAB_LABELS.home, icon: Home }],
  },
  {
    id: 'tracking',
    label: 'Rastreamento',
    icon: Mail,
    items: [
      { id: 'emails', label: TAB_LABELS.emails, icon: Mail },
      { id: 'links', label: TAB_LABELS.links, icon: LinkIcon },
      { id: 'documents', label: TAB_LABELS.documents, icon: FileText },
      { id: 'scheduling', label: TAB_LABELS.scheduling, icon: Clock },
      { id: 'tracking_history', label: TAB_LABELS.tracking_history, icon: Activity },
    ],
  },
  {
    id: 'analytics',
    label: 'Relatórios e análises',
    icon: PieChart,
    items: [
      { id: 'reports', label: TAB_LABELS.reports, icon: BarChart3 },
      { id: 'analytics', label: TAB_LABELS.analytics, icon: TrendingUp },
      { id: 'geo', label: TAB_LABELS.geo, icon: Globe },
      { id: 'insights', label: TAB_LABELS.insights, icon: Brain },
    ],
  },
];
