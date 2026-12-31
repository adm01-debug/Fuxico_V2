// FUXICO - Component: ConfirmDialog

import { AlertTriangle, Trash2, Info } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

import type { DialogVariant } from '@/hooks/use-confirm-dialog';

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void | Promise<unknown>;
  variant?: DialogVariant | 'default';
  isLoading?: boolean;
}

const variantConfig: Record<
  DialogVariant | 'default',
  { icon: typeof AlertTriangle; color: string }
> = {
  default: { icon: Info, color: 'text-muted-foreground' },
  danger: { icon: Trash2, color: 'text-destructive' },
  warning: { icon: AlertTriangle, color: 'text-warning-strong' },
  info: { icon: Info, color: 'text-info-strong' },
};

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  onConfirm,
  variant = 'danger',
  isLoading = false,
}: ConfirmDialogProps) {
  const config = variantConfig[variant];
  const Icon = config.icon;

  const handleConfirm = async () => {
    try {
      await onConfirm();
    } catch {
      // Quem chamou já notificou o erro; mantém a janela aberta para tentar de novo.
      return;
    }
    if (!isLoading) {
      onOpenChange(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-3">
            <div className={`rounded-full bg-muted p-2 ${config.color}`}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <AlertDialogTitle>{title}</AlertDialogTitle>
          </div>
          <AlertDialogDescription className="pt-2">{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>{cancelLabel}</AlertDialogCancel>
          <AlertDialogAction
            onClick={(event) => {
              // Action do Radix fecha o dialogo ao clicar; quem fecha e handleConfirm so no sucesso.
              event.preventDefault();
              void handleConfirm();
            }}
            disabled={isLoading}
            className={variant === 'danger' ? 'bg-destructive hover:bg-destructive/90' : ''}
          >
            {isLoading ? 'Processando...' : confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default ConfirmDialog;
