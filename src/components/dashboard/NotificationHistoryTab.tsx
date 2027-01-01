import { useState, useMemo, type ReactNode } from 'react';
import { useNotificationHistory, NotificationHistoryItem } from '@/hooks/use-notification-history';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button, buttonVariants } from '@/components/ui/button';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  AlertTriangle,
  AlertCircle,
  Info,
  CheckCircle,
  Mail,
  Link as LinkIcon,
  FileText,
  Clock,
  Filter,
  CalendarIcon,
  X,
} from 'lucide-react';
import { EmptyState } from '@/components/ui/empty-state';
import { format, formatDistanceToNow, isAfter, isBefore, startOfDay, endOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { DateRange } from 'react-day-picker';
import { matchFirst } from '@/lib/variant';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { ConfirmDialog } from './ConfirmDialog';

const severityConfig = {
  info: { icon: Info, color: 'text-info-strong', bg: 'bg-info/10/10', badge: 'default' as const },
  warning: {
    icon: AlertTriangle,
    color: 'text-warning-strong',
    bg: 'bg-warning/10',
    badge: 'secondary' as const,
  },
  critical: {
    icon: AlertCircle,
    color: 'text-destructive',
    bg: 'bg-destructive/10',
    badge: 'destructive' as const,
  },
  success: {
    icon: CheckCircle,
    color: 'text-success-strong',
    bg: 'bg-success/10',
    badge: 'default' as const,
  },
};

const typeConfig: Record<string, { icon: typeof Bell; label: string }> = {
  bounce_alert: { icon: AlertTriangle, label: 'Alerta de devolução' },
  email_open: { icon: Mail, label: 'Email Aberto' },
  link_click: { icon: LinkIcon, label: 'Link Clicado' },
  document_view: { icon: FileText, label: 'Documento Visualizado' },
  reminder: { icon: Clock, label: 'Lembrete' },
};

function NotificationCard({
  notification,
  onMarkAsRead,
  onDelete,
}: {
  notification: NotificationHistoryItem;
  onMarkAsRead: () => void;
  onDelete: () => void;
}) {
  const severity = severityConfig[notification.severity] || severityConfig.info;
  const type = typeConfig[notification.type] || { icon: Bell, label: notification.type };
  const SeverityIcon = severity.icon;
  const TypeIcon = type.icon;

  return (
    <div
      className={`rounded-lg border p-4 transition-colors ${
        notification.is_read ? 'bg-muted/30' : 'border-primary/20 bg-card'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className={`rounded-full p-2 ${severity.bg}`}>
          <SeverityIcon className={`h-4 w-4 ${severity.color}`} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-2">
            <h4
              className={`truncate font-medium ${notification.is_read ? 'text-muted-foreground' : ''}`}
              title={notification.title}
            >
              {notification.title}
            </h4>
            {!notification.is_read && (
              <Badge variant="default" className="h-5 text-xs">
                Novo
              </Badge>
            )}
          </div>

          <p className="mb-2 line-clamp-2 text-sm text-muted-foreground">{notification.message}</p>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <TypeIcon className="h-4 w-4" />
              <span>{type.label}</span>
              <span>•</span>
              <span>
                {formatDistanceToNow(new Date(notification.created_at), {
                  addSuffix: true,
                  locale: ptBR,
                })}
              </span>
            </div>

            <div className="flex items-center gap-1">
              {!notification.is_read && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onMarkAsRead}
                  title="Marcar como lida"
                  aria-label="Marcar como lida"
                >
                  <Check className="h-4 w-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={onDelete}
                className="text-destructive hover:text-destructive"
                title="Excluir"
                aria-label={`Excluir ${notification.title}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function NotificationHistoryTab() {
  const {
    notifications,
    isLoading,
    error,
    refetch,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAll,
    isClearing,
    isDeletingNotification,
  } = useNotificationHistory();
  const [isClearOpen, setIsClearOpen] = useState(false);
  const [notificationToDelete, setNotificationToDelete] = useState<NotificationHistoryItem | null>(
    null
  );

  // Filter states
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<DateRange | undefined>();

  // Filter notifications
  const filteredNotifications = useMemo(() => {
    return notifications.filter((notification) => {
      // Type filter
      if (typeFilter !== 'all' && notification.type !== typeFilter) {
        return false;
      }

      // Severity filter
      if (severityFilter !== 'all' && notification.severity !== severityFilter) {
        return false;
      }

      // Date range filter
      if (dateRange?.from) {
        const notificationDate = new Date(notification.created_at);
        if (isBefore(notificationDate, startOfDay(dateRange.from))) {
          return false;
        }
        if (dateRange.to && isAfter(notificationDate, endOfDay(dateRange.to))) {
          return false;
        }
      }

      return true;
    });
  }, [notifications, typeFilter, severityFilter, dateRange]);

  const hasActiveFilters = typeFilter !== 'all' || severityFilter !== 'all' || dateRange?.from;

  const clearFilters = () => {
    setTypeFilter('all');
    setSeverityFilter('all');
    setDateRange(undefined);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Histórico de Notificações
                {unreadCount > 0 && <Badge variant="destructive">{unreadCount}</Badge>}
              </CardTitle>
              <CardDescription>Visualize e gerencie suas notificações anteriores</CardDescription>
            </div>

            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <Button variant="outline" size="sm" onClick={() => markAllAsRead()}>
                  <CheckCheck className="mr-2 h-4 w-4" />
                  Marcar todas como lidas
                </Button>
              )}

              {notifications.length > 0 && (
                <AlertDialog open={isClearOpen} onOpenChange={setIsClearOpen}>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Trash2 className="mr-2 h-4 w-4" />
                      Limpar
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Limpar histórico</AlertDialogTitle>
                      <AlertDialogDescription>
                        Tem certeza que deseja excluir todas as {notifications.length} notificações?
                        Esta ação não pode ser desfeita.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel disabled={isClearing}>Cancelar</AlertDialogCancel>
                      <AlertDialogAction
                        className={buttonVariants({ variant: 'destructive' })}
                        disabled={isClearing}
                        onClick={(event) => {
                          event.preventDefault();
                          clearAll(undefined, { onSettled: () => setIsClearOpen(false) });
                        }}
                      >
                        {isClearing ? 'Excluindo…' : `Excluir ${notifications.length} notificações`}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          </div>

          {/* Filters */}
          {!error && notifications.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t pt-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Filtros:</span>
              </div>

              {/* Type Filter */}
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="h-9 w-[180px]">
                  <SelectValue placeholder="Tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os tipos</SelectItem>
                  <SelectItem value="bounce_alert">Alerta de devolução</SelectItem>
                  <SelectItem value="email_open">E-mail aberto</SelectItem>
                  <SelectItem value="link_click">Link clicado</SelectItem>
                  <SelectItem value="document_view">Documento visualizado</SelectItem>
                  <SelectItem value="reminder">Lembrete</SelectItem>
                </SelectContent>
              </Select>

              {/* Severity Filter */}
              <Select value={severityFilter} onValueChange={setSeverityFilter}>
                <SelectTrigger className="h-9 w-[160px]">
                  <SelectValue placeholder="Severidade" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas severidades</SelectItem>
                  <SelectItem value="info">Info</SelectItem>
                  <SelectItem value="warning">Aviso</SelectItem>
                  <SelectItem value="critical">Crítico</SelectItem>
                  <SelectItem value="success">Sucesso</SelectItem>
                </SelectContent>
              </Select>

              {/* Date Range Filter */}
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {matchFirst<ReactNode>(
                      [
                        [
                          dateRange?.from && dateRange.to,
                          () => (
                            <>
                              {format(dateRange?.from ?? new Date(), 'dd/MM/yyyy', {
                                locale: ptBR,
                              })}{' '}
                              -{' '}
                              {format(dateRange?.to ?? new Date(), 'dd/MM/yyyy', { locale: ptBR })}
                            </>
                          ),
                        ],
                        [
                          dateRange?.from,
                          () =>
                            format(dateRange?.from ?? new Date(), 'dd/MM/yyyy', { locale: ptBR }),
                        ],
                      ],
                      () => (
                        <span>Período</span>
                      )
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    autoFocus
                    mode="range"
                    defaultMonth={dateRange?.from}
                    selected={dateRange}
                    onSelect={setDateRange}
                    numberOfMonths={2}
                    locale={ptBR}
                  />
                </PopoverContent>
              </Popover>

              {/* Clear Filters */}
              {hasActiveFilters && (
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X className="mr-1 h-4 w-4" />
                  Limpar filtros
                </Button>
              )}

              {/* Results count */}
              {hasActiveFilters && (
                <span className="ml-auto text-sm text-muted-foreground">
                  {filteredNotifications.length} de {notifications.length} notificações
                </span>
              )}
            </div>
          )}
        </CardHeader>

        <CardContent>
          {matchFirst(
            [
              [
                !!error,
                () => (
                  <EmptyState
                    type="notifications"
                    title="Não foi possível carregar o histórico"
                    description="Seus avisos continuam guardados."
                    action={
                      <Button variant="outline" onClick={() => refetch()}>
                        Tentar de novo
                      </Button>
                    }
                  />
                ),
              ],
              [
                notifications.length === 0,
                () => (
                  <EmptyState
                    type="notifications"
                    title="Nenhuma notificação"
                    description="Suas notificações aparecerão aqui quando você receber alertas."
                  />
                ),
              ],
              [
                filteredNotifications.length === 0,
                () => (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Filter className="mb-4 h-12 w-12 text-muted-foreground" />
                    <h3 className="text-lg font-medium">Nenhuma notificação encontrada</h3>
                    <p className="mb-4 text-sm text-muted-foreground">
                      Nenhuma notificação corresponde aos filtros selecionados
                    </p>
                    <Button variant="outline" size="sm" onClick={clearFilters}>
                      Limpar filtros
                    </Button>
                  </div>
                ),
              ],
            ],
            () => (
              <div
                className="max-h-[500px] overflow-y-auto pr-4"
                tabIndex={0}
                role="region"
                aria-label="Histórico de notificações"
              >
                <div className="space-y-3">
                  {filteredNotifications.map((notification) => (
                    <NotificationCard
                      key={notification.id}
                      notification={notification}
                      onMarkAsRead={() => {
                        markAsRead(notification.id);
                        toast.success('Notificação marcada como lida');
                      }}
                      onDelete={() => setNotificationToDelete(notification)}
                    />
                  ))}
                </div>
              </div>
            )
          )}
        </CardContent>
      </Card>
      <ConfirmDialog
        open={!!notificationToDelete}
        onOpenChange={(open) => {
          if (!open && !isDeletingNotification) setNotificationToDelete(null);
        }}
        title={`Excluir a notificação “${notificationToDelete?.title ?? ''}”?`}
        description="Ela sai do seu histórico. Não dá para desfazer."
        confirmLabel="Excluir notificação"
        onConfirm={() => {
          if (!notificationToDelete) return;
          const id = notificationToDelete.id;
          setNotificationToDelete(null);
          deleteNotification(id);
        }}
        isLoading={isDeletingNotification}
      />
    </div>
  );
}
