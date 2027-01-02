import { useState } from 'react';
import { cn } from '@/lib/utils';
import {
  Home,
  Mail,
  BarChart3,
  Zap,
  MoreHorizontal,
  Link2,
  FileText,
  Bell,
  Users,
  Shield,
  Settings,
  Calendar,
  Target,
  Globe,
  Webhook,
  TestTube,
  TrendingUp,
  Clock,
  GitBranch,
  X,
  type LucideIcon,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { TabId } from './DashboardSidebar';
import { TAB_LABELS } from './tab-labels';

interface MobileNavItem {
  id: TabId;
  label: string;
  icon: LucideIcon;
}

// Main nav items (always visible)
const MAIN_NAV_ITEMS: MobileNavItem[] = [
  { id: 'home', label: TAB_LABELS.home, icon: Home },
  { id: 'emails', label: TAB_LABELS.emails, icon: Mail },
  { id: 'analytics', label: TAB_LABELS.analytics, icon: BarChart3 },
  { id: 'leads', label: TAB_LABELS.leads, icon: Zap },
];

// Additional items in "More" menu
const MORE_NAV_ITEMS: MobileNavItem[] = [
  { id: 'links', label: TAB_LABELS.links, icon: Link2 },
  { id: 'documents', label: TAB_LABELS.documents, icon: FileText },
  { id: 'sequences', label: TAB_LABELS.sequences, icon: GitBranch },
  { id: 'campaigns', label: TAB_LABELS.campaigns, icon: Target },
  { id: 'templates', label: TAB_LABELS.templates, icon: FileText },
  { id: 'scheduling', label: TAB_LABELS.scheduling, icon: Calendar },
  { id: 'followup', label: TAB_LABELS.followup, icon: Clock },
  { id: 'deliverability', label: TAB_LABELS.deliverability, icon: TrendingUp },
  { id: 'geo', label: TAB_LABELS.geo, icon: Globe },
  { id: 'abtesting', label: TAB_LABELS.abtesting, icon: TestTube },
  { id: 'notifications', label: TAB_LABELS.notifications, icon: Bell },
  { id: 'webhooks', label: TAB_LABELS.webhooks, icon: Webhook },
  { id: 'users', label: TAB_LABELS.users, icon: Users },
  { id: 'audit', label: TAB_LABELS.audit, icon: Shield },
  { id: 'config', label: TAB_LABELS.config, icon: Settings },
];

interface MobileBottomNavProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

export function MobileBottomNav({ activeTab, onTabChange }: MobileBottomNavProps) {
  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const handleTabChange = (tab: TabId) => {
    onTabChange(tab);
    setIsMoreOpen(false);
  };

  const isActiveInMore = MORE_NAV_ITEMS.some((item) => item.id === activeTab);

  return (
    <>
      {/* More Menu Overlay */}
      <AnimatePresence>
        {isMoreOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-nav bg-background/80 backdrop-blur-sm md:hidden"
              onClick={() => setIsMoreOpen(false)}
            />

            {/* Menu Panel */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-16 left-0 right-0 z-overlay max-h-[60vh] overflow-hidden rounded-t-2xl border-t bg-background shadow-lg md:hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b p-4">
                <h3 className="font-semibold text-foreground">Menu</h3>
                <button
                  onClick={() => setIsMoreOpen(false)}
                  className="rounded-full p-2 transition-colors hover:bg-muted"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Grid of items */}
              <div className="max-h-[calc(60vh-60px)] overflow-y-auto p-4">
                <div className="grid grid-cols-4 gap-3">
                  {MORE_NAV_ITEMS.map((item, index) => {
                    const isActive = activeTab === item.id;
                    return (
                      <motion.button
                        key={item.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.03 }}
                        onClick={() => handleTabChange(item.id)}
                        className={cn(
                          'flex min-h-[80px] flex-col items-center justify-center gap-2 rounded-lg p-3 transition-all',
                          isActive
                            ? 'bg-primary/10 text-primary'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                        )}
                      >
                        <div
                          className={cn(
                            'flex h-10 w-10 items-center justify-center rounded-full transition-all',
                            isActive && 'bg-primary/20'
                          )}
                        >
                          <item.icon className="h-5 w-5" />
                        </div>
                        <span className="text-center text-xs font-medium leading-tight">
                          {item.label}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Bottom Navigation Bar */}
      <nav className="safe-area-pb fixed bottom-0 left-0 right-0 z-overlay border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:hidden">
        <div className="flex h-16 items-center justify-around px-2">
          {MAIN_NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleTabChange(item.id)}
                className={cn(
                  'relative mx-0.5 flex h-full flex-1 flex-col items-center justify-center gap-1 rounded-lg transition-all duration-200',
                  isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <div
                  className={cn(
                    'flex h-6 w-10 items-center justify-center rounded-full transition-all duration-200',
                    isActive && 'scale-110 bg-primary/10'
                  )}
                >
                  <item.icon
                    className={cn('h-5 w-5 transition-transform', isActive && 'scale-105')}
                  />
                </div>
                <span
                  className={cn('text-xs font-medium transition-all', isActive && 'font-semibold')}
                >
                  {item.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute bottom-1 h-1 w-1 rounded-full bg-primary"
                  />
                )}
              </button>
            );
          })}

          {/* More Button */}
          <button
            onClick={() => setIsMoreOpen(!isMoreOpen)}
            className={cn(
              'relative mx-0.5 flex h-full flex-1 flex-col items-center justify-center gap-1 rounded-lg transition-all duration-200',
              isMoreOpen || isActiveInMore
                ? 'text-primary'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <div
              className={cn(
                'flex h-6 w-10 items-center justify-center rounded-full transition-all duration-200',
                (isMoreOpen || isActiveInMore) && 'scale-110 bg-primary/10'
              )}
            >
              <MoreHorizontal
                className={cn(
                  'h-5 w-5 transition-transform',
                  (isMoreOpen || isActiveInMore) && 'scale-105'
                )}
              />
            </div>
            <span
              className={cn(
                'text-xs font-medium transition-all',
                (isMoreOpen || isActiveInMore) && 'font-semibold'
              )}
            >
              Mais
            </span>
            {isActiveInMore && !isMoreOpen && (
              <motion.div
                layoutId="activeIndicator"
                className="absolute bottom-1 h-1 w-1 rounded-full bg-primary"
              />
            )}
          </button>
        </div>
      </nav>
    </>
  );
}

export default MobileBottomNav;
