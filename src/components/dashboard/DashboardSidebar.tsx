// =============================================================================
// FUXICO - Dashboard Sidebar with Notification Badges
// =============================================================================

import React, { useState } from 'react';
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
  ShieldCheck,
  LogOut,
  UserCircle,
  ChevronUp,
  Loader2,
  type LucideIcon,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/use-auth';
import { supabase } from '@/integrations/supabase/client';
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
  /** Aba do painel (TabId) ou identificador próprio de item com rota. */
  id: TabId | (string & {});
  label: string;
  icon: LucideIcon;
  badge?: number | 'new' | 'beta';
  /** Rota própria. Quando presente, o item navega pelo router em vez de trocar de aba. */
  href?: string;
  /** Item visível apenas para administrador. */
  adminOnly?: boolean;
}

/** Itens com rota própria não trocam de aba do painel; apenas navegam. */
const isRouteItem = (item: MenuItem): boolean => Boolean(item.href);
const tabOf = (item: MenuItem): TabId => item.id as TabId;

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
            [isNew, () => 'Novo'],
            [isBeta, () => 'Teste'],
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

  const categories: MenuCategory[] = [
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
        { id: 'config', label: TAB_LABELS.config, icon: Activity },
        { id: 'settings', label: 'Configurações da conta', icon: Settings, href: '/settings' },
        {
          id: 'security-center',
          label: 'Central de segurança',
          icon: ShieldCheck,
          href: '/security',
        },
        {
          id: 'permissions',
          label: 'Permissões',
          icon: KeyRound,
          href: '/permissions',
          adminOnly: true,
        },
        {
          id: 'observability',
          label: 'Observabilidade',
          icon: Activity,
          href: '/admin/observability',
          adminOnly: true,
        },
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

  return categories.map((category) => ({
    ...category,
    items: category.items.filter((item) => !item.adminOnly || isAdmin),
  }));
}

function initialsOf(email?: string | null): string {
  const base = (email ?? 'conta').split('@')[0] ?? 'conta';
  const parts = base.split(/[._-]+/).filter(Boolean);
  const initials = parts.length > 1 ? `${parts[0][0]}${parts[1][0]}` : base.slice(0, 2);
  return initials.toUpperCase();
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
  onClick?: () => void;
  onPrefetch?: () => void;
}) {
  const { state, isMobile } = useSidebar();
  const isCollapsed = state === 'collapsed' && !isMobile;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild={!!item.href}
        onClick={item.href ? undefined : onClick}
        onMouseEnter={onPrefetch}
        onFocus={onPrefetch}
        isActive={isActive}
        tooltip={isCollapsed ? item.label : undefined}
        className={cn(
          'group/item relative transition-all duration-200',
          isActive && 'bg-primary/10 font-medium text-primary'
        )}
      >
        {item.href ? (
          <Link to={item.href} onMouseEnter={onPrefetch} onFocus={onPrefetch}>
            <MenuButtonContent item={item} isActive={isActive} isCollapsed={isCollapsed} />
          </Link>
        ) : (
          <MenuButtonContent item={item} isActive={isActive} isCollapsed={isCollapsed} />
        )}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function MenuButtonContent({
  item,
  isActive,
  isCollapsed,
}: {
  item: MenuItem;
  isActive: boolean;
  isCollapsed: boolean;
}) {
  return (
    <>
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
    </>
  );
}

function CategoryGroup({
  category,
  activeTab,
  onTabChange,
  onPrefetch,
}: {
  category: MenuCategory;
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  onPrefetch?: (tab: TabId) => void;
}) {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const isCollapsed = state === 'collapsed' && !isMobile;
  const hasActiveItem = category.items.some((item) => item.id === activeTab);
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
              isActive={!isRouteItem(item) && activeTab === item.id}
              onClick={isRouteItem(item) ? (isMobile ? () => setOpenMobile(false) : undefined) : () => onTabChange(tabOf(item))}
              onPrefetch={() => onPrefetch?.(tabOf(item))}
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
            asChild
            className={cn(
              'flex cursor-pointer items-center justify-between rounded-md pr-2 transition-all duration-200 hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring',
              hasActiveItem && 'font-medium text-primary'
            )}
          >
            <button type="button" aria-expanded={isOpen}>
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
                  className={cn(
                    'h-4 w-4 transition-transform duration-200',
                    isOpen && 'rotate-180'
                  )}
                />
              </div>
            </button>
          </SidebarGroupLabel>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarGroupContent>
            <SidebarMenu className="pl-2">
              {category.items.map((item) => (
                <SidebarMenuItemButton
                  key={item.id}
                  item={item}
                  isActive={!isRouteItem(item) && activeTab === item.id}
                  onClick={isRouteItem(item) ? (isMobile ? () => setOpenMobile(false) : undefined) : () => onTabChange(tabOf(item))}
                  onPrefetch={() => onPrefetch?.(tabOf(item))}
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
  const { state, isMobile, setOpenMobile } = useSidebar();
  const isCollapsed = state === 'collapsed' && !isMobile;
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [saindo, setSaindo] = useState(false);
  const { prefetch } = usePrefetchRoute();

  const { data: isAdmin = false } = useQuery({
    queryKey: ['has_role', user?.id, 'admin'],
    queryFn: async () => {
      if (!user?.id) return false;
      const { data, error } = await supabase.rpc('has_role', { _user_id: user.id, _role: 'admin' });
      if (error) throw error;
      return !!data;
    },
    enabled: !!user?.id,
  });

  const menuCategories = useMenuCategories(!!isAdmin);

  const go = (tab: TabId) => {
    onTabChange(tab);
    if (isMobile) setOpenMobile(false);
  };

  const handleSignOut = async () => {
    setSaindo(true);
    try {
      await signOut();
      if (isMobile) setOpenMobile(false);
      navigate('/auth', { replace: true });
    } catch {
      toast.error('Não foi possível sair. Tente novamente.');
      setSaindo(false);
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
        <nav aria-label="Menu Principal" className="h-full">
          <ScrollArea className="h-full py-2">
            {menuCategories.map((category) => (
              <CategoryGroup
                key={category.id}
                category={category}
                activeTab={activeTab}
                onTabChange={go}
                onPrefetch={prefetch}
              />
            ))}
          </ScrollArea>
        </nav>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border/50 dark:border-primary/10">
        <div className="px-2 pt-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                tooltip={isCollapsed ? 'Minha conta' : undefined}
                className="h-10 w-full"
                data-testid="sidebar-account"
              >
                <Avatar className="h-8 w-8 shrink-0">
                  <AvatarFallback className="text-xs">{initialsOf(user?.email)}</AvatarFallback>
                </Avatar>
                {!isCollapsed && (
                  <>
                    <span className="flex-1 truncate text-sm">{user?.email}</span>
                    <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" />
                  </>
                )}
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" className="w-56">
              <DropdownMenuLabel className="truncate">{user?.email}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  if (isMobile) setOpenMobile(false);
                  navigate('/settings');
                }}
              >
                <UserCircle className="mr-2 h-4 w-4" />
                Minha conta
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  if (isMobile) setOpenMobile(false);
                  navigate('/security');
                }}
              >
                <ShieldCheck className="mr-2 h-4 w-4" />
                Segurança
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled={saindo} onClick={handleSignOut}>
                {saindo ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saindo…
                  </>
                ) : (
                  <>
                    <LogOut className="mr-2 h-4 w-4" />
                    Sair
                  </>
                )}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="flex items-center justify-between px-2 py-2">
          {!isCollapsed && !isMobile && (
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
