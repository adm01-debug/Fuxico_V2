import { cn } from '@/lib/utils';
import {
  Home,
  Mail,
  BarChart3,
  Zap,
  MoreHorizontal,
  type LucideIcon,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useSidebar } from '@/components/ui/sidebar';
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

interface MobileBottomNavProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

export function MobileBottomNav({ activeTab, onTabChange }: MobileBottomNavProps) {
  const { openMobile, setOpenMobile } = useSidebar();

  const isActiveInMore = !MAIN_NAV_ITEMS.some((item) => item.id === activeTab);

  return (
    <>
      {/* Bottom Navigation Bar */}
      <nav
        aria-label="Navegação principal"
        className="safe-area-pb fixed bottom-0 left-0 right-0 z-overlay border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 md:hidden"
      >
        <div className="flex h-16 items-center justify-around px-2">
          {MAIN_NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onTabChange(item.id)}
                className={cn(
                  'relative mx-0.5 flex h-full flex-1 flex-col items-center justify-center gap-1 rounded-lg transition-all duration-200',
                  isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
                )}
              >
                <div
                  className={cn(
                    'flex h-6 w-10 items-center justify-center rounded-full transition-colors duration-200',
                    isActive && 'bg-primary/10'
                  )}
                >
                  <item.icon className="h-5 w-5" />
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

          {/* More Button — opens the full sidebar drawer */}
          <button
            type="button"
            aria-haspopup="dialog"
            aria-expanded={openMobile}
            aria-current={isActiveInMore ? 'page' : undefined}
            onClick={() => setOpenMobile(true)}
            className={cn(
              'relative mx-0.5 flex h-full flex-1 flex-col items-center justify-center gap-1 rounded-lg transition-all duration-200',
              isActiveInMore
                ? 'text-primary'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            <div
              className={cn(
                'flex h-6 w-10 items-center justify-center rounded-full transition-colors duration-200',
                isActiveInMore && 'bg-primary/10'
              )}
            >
              <MoreHorizontal className="h-5 w-5" />
            </div>
            <span
              className={cn(
                'text-xs font-medium transition-all',
                isActiveInMore && 'font-semibold'
              )}
            >
              Mais
            </span>
            {isActiveInMore && (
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
