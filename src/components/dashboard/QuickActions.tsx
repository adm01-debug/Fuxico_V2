import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { TooltipWrapper } from '@/components/ui/tooltip-wrapper';
import {
  Mail,
  Plus,
  FileText,
  Link as LinkIcon,
  Download,
  BarChart3,
  Keyboard,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { TabId } from './DashboardSidebar';

interface QuickAction {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  tabId?: TabId;
  shortcut?: string;
  onClick?: () => void;
  isPrimary?: boolean;
}

interface QuickActionsProps {
  onNavigate: (tabId: TabId) => void;
  onCreateTracking?: () => void;
  onOpenShortcuts?: () => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.2 } },
};

function ActionCard({ action, onAction }: { action: QuickAction; onAction: () => void }) {
  return (
    <motion.div variants={itemVariants}>
      <TooltipWrapper content={action.description} shortcut={action.shortcut} side="bottom">
        <Button
          variant="outline"
          onClick={onAction}
          className={cn(
            'h-10 w-full justify-start gap-2 px-3',
            action.isPrimary && 'border-primary/40 bg-primary/5'
          )}
        >
          <span className="flex h-4 w-4 shrink-0 items-center justify-center [&>svg]:h-4 [&>svg]:w-4">
            {action.icon}
          </span>
          <span className="truncate text-sm">{action.label}</span>
        </Button>
      </TooltipWrapper>
    </motion.div>
  );
}

export function QuickActions({ onNavigate, onCreateTracking, onOpenShortcuts }: QuickActionsProps) {
  const handleAction = useCallback(
    (action: QuickAction) => {
      if (action.onClick) {
        action.onClick();
      } else if (action.tabId) {
        onNavigate(action.tabId);
      }
    },
    [onNavigate]
  );

  const actions: QuickAction[] = [
    {
      id: 'create-tracking',
      label: 'Novo Rastreamento',
      description: 'Criar pixel de rastreamento (Alt+N)',
      icon: <Plus />,
      shortcut: 'Alt+N',
      onClick: onCreateTracking,
      isPrimary: true,
    },
    {
      id: 'view-emails',
      label: 'Ver e-mails',
      description: 'Lista de e-mails rastreados (Alt+E)',
      icon: <Mail />,
      tabId: 'emails',
      shortcut: 'Alt+E',
    },
    {
      id: 'analytics',
      label: 'Relatórios e análises',
      description: 'Métricas avançadas (Alt+A)',
      icon: <BarChart3 />,
      tabId: 'analytics',
      shortcut: 'Alt+A',
    },
    {
      id: 'documents',
      label: 'Documentos',
      description: 'PDFs e arquivos rastreados',
      icon: <FileText />,
      tabId: 'documents',
    },
    {
      id: 'links',
      label: 'Links',
      description: 'Links rastreáveis',
      icon: <LinkIcon />,
      tabId: 'links',
    },
    {
      id: 'reports',
      label: 'Relatórios',
      description: 'Agendar envio por e-mail',
      icon: <Download />,
      tabId: 'reports',
    },
    {
      id: 'shortcuts',
      label: 'Atalhos',
      description: 'Ver todos os atalhos de teclado (?)',
      icon: <Keyboard />,
      shortcut: '?',
      onClick: onOpenShortcuts,
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1"
    >
      {actions.map((action) => (
        <ActionCard key={action.id} action={action} onAction={() => handleAction(action)} />
      ))}
    </motion.div>
  );
}
