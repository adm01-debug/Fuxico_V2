// =============================================================================
// FUXICO - Dashboard Sidebar with Notification Badges
// =============================================================================

import React from 'react';
import {
  Mail,
  Link as LinkIcon,
  FileText,
  BarChart3,
  Settings,
  Users,
  Shield,
  Activity,
  TrendingUp,
  Home,
  Webhook,
  Plug,
  Flame,
  Bell,
  BellRing,
  Brain,
  FlaskConical,
  UserX,
  Target,
  AlertTriangle,
  Globe,
  Clock,
  HeartPulse,
  ChevronDown,
  LayoutDashboard,
  Zap,
  PieChart,
  Sparkles,
  GitBranch,
  Radio,
  Wand2,
  MessageCircle,
  Award,
  UsersRound,
  BellDot,
  KeyRound,
  Vote,
  type LucideIcon,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useBounceAlerts } from '@/hooks/use-bounce-alerts';
import { usePrefetchRoute } from '@/hooks/use-prefetch-route';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import logoImg from '@/assets/logo.webp';
import { matchFirst } from '@/lib/variant';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/use-auth';
import { useIsAdmin } from '@/hooks';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { LogOut, User as UserIcon, ShieldCheck, ScrollText } from 'lucide-react';
import { toast } from 'sonner';
import { TAB_LABELS } from './tab-labels';

// =============================================================================
// TIPOS
// =============================================================================

export type TabId =
  | 'home'
  | 'emails'
  | 'links'
  | 'documents'
  | 'reports'
  | 'analytics'
  | 'geo'
  | 'scheduling'
  | 'deliverability'
  | 'bouncealerts'
  | 'notifications'
  | 'leads'
  | 'followup'
  | 'insights'
  | 'campaigns'
  | 'abtesting'
  | 'unsubscribe'
  | 'sequences'
  | 'templates'
  | 'audit'
  | 'users'
  | 'config'
  | 'webhooks'
  | 'integrations'
  | 'api-keys'
  | 'custom-domains'
  | 'trends'
  | 'featureflags'
  | 'realtime'
  | 'ai-optimizer'
  | 'push-notifications'
  | 'whatsapp'
  | 'benchmark'
  | 'segmentation'
  | 'polls'
  | 'tracking_history';

interface MenuItem {
  id: TabId;
  label: string;
  icon: LucideIcon;
  badge?: number | 'new' | 'beta';
  href?: string;
}

interface MenuCategory {
  id: string;
  label: string;
  icon: LucideIcon;
  items: MenuItem[];
  defaultOpen?: boolean;
}

// =============================================================================
// NOTIFICATION BADGE COMPONENT
// =============================================================================

function NotificationBadge({
  count,
  variant = 'default',
}: {
  count: number | 'new' | 'beta';
  variant?: 'default' | 'warning' | 'destructive';
}) {
  if (count === 0) return null;

  const isNew = count === 'new';
  const isBeta = count === 'beta';

  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      exit={{ scale: 0 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
    >
      <Badge
        variant={matchFirst(
          [
            [isNew, () => 'default'],
            [isBeta, () => 'secondary'],
            [variant === 'destructive', () => 'destructive'],
          ],
          () => 'outline'
        )}
        className={cn(
          'flex h-5 min-w-5 items-center justify-center px-2 text-xs font-bold',
          isNew && 'bg-primary text-primary-foreground',
          isBeta && 'border-accent/30 bg-accent/20 text-accent-strong',
          variant === 'warning' && 'border-warning/30 bg-warning/20 text-warning',
          variant === 'destructive' && 'animate-pulse'
        )}
      >
        {matchFirst<React.ReactNode>(
          [
            [isNew, () => 'NEW'],
            [isBeta, () => 'BETA'],
          ],
          () => count
        )}
      </Badge>
    </motion.div>
  );
}

// =============================================================================
// MENU CONFIGURATION WITH DYNAMIC BADGES
// =============================================================================

function useMenuCategories(isAdmin: boolean): MenuCategory[] {
  const { unreadCount: bounceAlertCount } = useBounceAlerts();

  return [
    {
      id: 'overview',
      label: 'Visão Geral',
      icon: LayoutDashboard,
      defaultOpen: true,
      items: [{ id: 'home', label: TAB_LABELS.home, icon: Home }],
    },
    {
      id: 'tracking',
      label: 'Rastreamento',
      icon: Mail,
      defaultOpen: true,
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
        { id: 'realtime', label: TAB_LABELS.realtime, icon: Radio, badge: 'new' as const },
        { id: 'geo', label: TAB_LABELS.geo, icon: Globe },
        { id: 'trends', label: TAB_LABELS.trends, icon: TrendingUp, badge: 'new' as const },
        { id: 'benchmark', label: TAB_LABELS.benchmark, icon: Award, badge: 'new' as const },
        { id: 'ai-optimizer', label: TAB_LABELS['ai-optimizer'], icon: Wand2, badge: 'new' as const },
        { id: 'insights', label: TAB_LABELS.insights, icon: Brain, badge: 'beta' as const },
      ],
    },
    {
      id: 'engagement',
      label: 'Engajamento',
      icon: Zap,
      items: [
        { id: 'leads', label: TAB_LABELS.leads, icon: Flame },
        { id: 'segmentation', label: TAB_LABELS.segmentation, icon: UsersRound, badge: 'new' as const },
        { id: 'followup', label: TAB_LABELS.followup, icon: Bell },
        { id: 'sequences', label: TAB_LABELS.sequences, icon: GitBranch, badge: 'new' as const },
        { id: 'campaigns', label: TAB_LABELS.campaigns, icon: Target },
        { id: 'polls', label: TAB_LABELS.polls, icon: Vote },
        { id: 'abtesting', label: TAB_LABELS.abtesting, icon: FlaskConical },
        { id: 'unsubscribe', label: TAB_LABELS.unsubscribe, icon: UserX },
      ],
    },
    {
      id: 'deliverability',
      label: 'Entrega e avisos',
      icon: HeartPulse,
      items: [
        { id: 'deliverability', label: TAB_LABELS.deliverability, icon: HeartPulse },
        {
          id: 'bouncealerts',
          label: TAB_LABELS.bouncealerts,
          icon: AlertTriangle,
          badge: bounceAlertCount,
        },
        { id: 'push-notifications', label: TAB_LABELS['push-notifications'], icon: BellDot, badge: 'new' as const },
        { id: 'notifications', label: TAB_LABELS.notifications, icon: BellRing },
      ],
    },
    {
      id: 'admin',
      label: 'Administração',
      icon: Shield,
      items: [
        { id: 'templates', label: TAB_LABELS.templates, icon: Settings },
        { id: 'featureflags', label: TAB_LABELS.featureflags, icon: Activity, badge: 'new' as const },
        { id: 'audit', label: TAB_LABELS.audit, icon: Shield },
        { id: 'users', label: TAB_LABELS.users, icon: Users },
        { id: 'config', label: TAB_LABELS.config, icon: Activity, href: '/settings' },
        ...(isAdmin
          ? [
              {
                id: 'audit-logs' as TabId,
                label: 'Logs de auditoria',
                icon: ScrollText,
                href: '/audit',
              },
              {
                id: 'permissions' as TabId,
                label: 'Permissões',
                icon: ShieldCheck,
                href: '/permissions',
              },
              { id: 'roles' as TabId, label: 'Perfis de acesso', icon: Users, href: '/roles' },
              {
                id: 'observability' as TabId,
                label: 'Observabilidade',
                icon: Activity,
                href: '/admin/observability',
              },
            ]
          : []),
      ],
    },
    {
      id: 'integrations',
      label: 'Integrações',
      icon: Plug,
      items: [
        { id: 'integrations', label: TAB_LABELS.integrations, icon: Plug },
        { id: 'whatsapp', label: TAB_LABELS.whatsapp, icon: MessageCircle, badge: 'new' as const },
        { id: 'webhooks', label: TAB_LABELS.webhooks, icon: Webhook },
        { id: 'api-keys', label: TAB_LABELS['api-keys'], icon: KeyRound, badge: 'new' as const },
        { id: 'custom-domains', label: TAB_LABELS['custom-domains'], icon: Globe, badge: 'new' as const },
      ],
    },
  ];
}

// =============================================================================
// COMPONENTES
// =============================================================================

interface DashboardSidebarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

function SidebarMenuItemButton({
  item,
  isActive,
  onClick,
  onPrefetch,
}: {
  item: MenuItem;
  isActive: boolean;
  onClick: () => void;
  onPrefetch?: () => void;
}) {
  const { state } = useSidebar();
  const isCollapsed = state === 'collapsed';

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        onClick={onClick}
        onMouseEnter={onPrefetch}
        onFocus={onPrefetch}
        isActive={isActive}
        tooltip={isCollapsed ? item.label : undefined}
        className={cn(
          'group/item relative transition-all duration-200',
          isActive && 'bg-primary/10 font-medium text-primary'
        )}
      >
        <div
          className={cn(
            'absolute left-0 top-1/2 h-0 w-0.5 -translate-y-1/2 rounded-full bg-primary transition-all duration-200',
            isActive && 'h-4'
          )}
        />
        <item.icon
          className={cn(
            'h-4 w-4 shrink-0 transition-transform duration-200',
            isActive && 'scale-110'
          )}
        />
        <span className="flex-1 truncate">{item.label}</span>
        <AnimatePresence>
          {item.badge && !isCollapsed && (
            <NotificationBadge
              count={item.badge}
              variant={typeof item.badge === 'number' && item.badge > 0 ? 'warning' : 'default'}
            />
          )}
        </AnimatePresence>
        {item.badge && isCollapsed && typeof item.badge === 'number' && item.badge > 0 && (
          <span className="absolute -right-1 -top-1 h-2 w-2 animate-pulse rounded-full bg-destructive" />
        )}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function CategoryGroup({
  category,
  activeTab,
  onTabChange,
  onPrefetch,
  onNavigate,
}: {
  category: MenuCategory;
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  onPrefetch?: (tab: TabId) => void;
  onNavigate?: (href: string) => void;
}) {
  const { state } = useSidebar();
  const isCollapsed = state === 'collapsed';
  const hasActiveItem = category.items.some((item) => !item.href && item.id === activeTab);
  const [isOpen, setIsOpen] = React.useState(category.defaultOpen || hasActiveItem);

  // Calculate total badges in category
  const totalBadges = category.items.reduce((acc, item) => {
    if (typeof item.badge === 'number') return acc + item.badge;
    return acc;
  }, 0);

  // Keep open if has active item
  React.useEffect(() => {
    if (hasActiveItem) {
      setIsOpen(true);
    }
  }, [hasActiveItem]);

  if (isCollapsed) {
    // In collapsed mode, show only icons
    return (
      <SidebarGroup>
        <SidebarMenu>
          {category.items.map((item) => (
            <SidebarMenuItemButton
              key={item.id}
              item={item}
              isActive={!item.href && activeTab === item.id}
              onClick={() => (item.href ? onNavigate?.(item.href) : onTabChange(item.id))}
              onPrefetch={() => onPrefetch?.(item.id)}
            />
          ))}
        </SidebarMenu>
      </SidebarGroup>
    );
  }

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className="group/collapsible">
      <SidebarGroup>
        <CollapsibleTrigger asChild>
          <SidebarGroupLabel
            className={cn(
              'flex cursor-pointer items-center justify-between rounded-md pr-2 transition-all duration-200 hover:bg-sidebar-accent',
              hasActiveItem && 'font-medium text-primary'
            )}
          >
            <div className="flex items-center gap-2">
              <category.icon
                className={cn(
                  'h-4 w-4 transition-colors duration-200',
                  hasActiveItem && 'text-primary'
                )}
              />
              <span>{category.label}</span>
            </div>
            <div className="flex items-center gap-2">
              <AnimatePresence>
                {!isOpen && totalBadges > 0 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                  >
                    <Badge
                      variant="outline"
                      className="h-4 min-w-4 border-warning/30 bg-warning/20 px-1 text-xs text-warning"
                    >
                      {totalBadges}
                    </Badge>
                  </motion.div>
                )}
              </AnimatePresence>
              <ChevronDown
                className={cn('h-4 w-4 transition-transform duration-200', isOpen && 'rotate-180')}
              />
            </div>
          </SidebarGroupLabel>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarGroupContent>
            <SidebarMenu className="pl-2">
              {category.items.map((item) => (
                <SidebarMenuItemButton
                  key={item.id}
                  item={item}
                  isActive={!item.href && activeTab === item.id}
                  onClick={() => (item.href ? onNavigate?.(item.href) : onTabChange(item.id))}
                  onPrefetch={() => onPrefetch?.(item.id)}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  );
}

export function DashboardSidebar({ activeTab, onTabChange }: DashboardSidebarProps) {
  const { state } = useSidebar();
  const isCollapsed = state === 'collapsed';
  const { data: isAdmin } = useIsAdmin();
  const menuCategories = useMenuCategories(isAdmin === true);
  const { prefetch } = usePrefetchRoute();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, signOut } = useAuth();
  const [signingOut, setSigningOut] = React.useState(false);
  const userEmail = user?.email ?? '';
  const userInitials = userEmail.slice(0, 2).toUpperCase() || 'FX';
  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await signOut();
      queryClient.clear();
      navigate('/auth', { replace: true });
    } catch {
      toast.error('Não foi possível sair da conta. Tente novamente.');
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-sidebar-border/50 bg-sidebar/95 backdrop-blur-xl dark:border-primary/10 dark:bg-sidebar/90"
    >
      <SidebarHeader className="border-b border-sidebar-border/50 dark:border-primary/10">
        <div className="flex items-center gap-3 px-2 py-3">
          <motion.div
            className="relative"
            whileHover={{ scale: 1.05 }}
            transition={{ type: 'spring', stiffness: 400 }}
          >
            <div className="absolute -inset-1 rounded-lg bg-gradient-to-r from-primary/30 to-accent/20 opacity-60 blur-md dark:opacity-80" />
            <img src={logoImg} alt="FUXICO" className="relative h-9 w-9 rounded-lg shadow-lg" />
          </motion.div>
          {!isCollapsed && (
            <motion.div
              role="navigation"
              aria-label="Menu Principal"
              className="flex flex-col"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center gap-2">
                <span className="dark:text-neon font-display text-sm font-bold">FUXICO</span>
                <Sparkles className="h-4 w-4 text-primary" />
              </div>
              <span className="text-xs text-muted-foreground">Email Tracking Pro</span>
            </motion.div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <ScrollArea className="h-full py-2">
          {menuCategories.map((category) => (
            <CategoryGroup
              key={category.id}
              category={category}
              activeTab={activeTab}
              onTabChange={onTabChange}
              onPrefetch={prefetch}
              onNavigate={(href) => navigate(href)}
            />
          ))}
        </ScrollArea>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/50 dark:border-primary/10">
        <div className="border-b border-sidebar-border/50 px-2 py-2 dark:border-primary/10">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex w-full items-center gap-2 rounded-md p-1.5 text-left hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
                aria-label="Abrir menu da conta"
              >
                <Avatar className="h-8 w-8 shrink-0">
                  <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
                    {userInitials}
                  </AvatarFallback>
                </Avatar>
                {!isCollapsed && (
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">
                      {userEmail || 'Minha conta'}
                    </span>
                    <span className="block text-xs text-muted-foreground">Conta</span>
                  </span>
                )}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="top" className="w-56">
              <DropdownMenuLabel className="truncate font-normal text-muted-foreground">
                {userEmail || 'Minha conta'}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate('/settings')}>
                <UserIcon className="mr-2 h-4 w-4" />
                Minha conta
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => navigate('/security')}>
                <ShieldCheck className="mr-2 h-4 w-4" />
                Segurança
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleSignOut}
                disabled={signingOut}
                className="text-destructive focus:text-destructive"
              >
                <LogOut className="mr-2 h-4 w-4" />
                {signingOut ? 'Saindo…' : 'Sair'}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="flex items-center justify-between px-2 py-2">
          {!isCollapsed && (
            <motion.span
              className="text-xs text-muted-foreground"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <kbd className="rounded bg-muted/50 px-1 py-0.5 font-mono text-xs text-muted-foreground">
                ⌘B
              </kbd>{' '}
              colapsar
            </motion.span>
          )}
          <SidebarTrigger className="ml-auto hover:bg-sidebar-accent" />
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
