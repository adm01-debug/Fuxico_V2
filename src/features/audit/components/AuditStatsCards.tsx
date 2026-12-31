import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowUpRight, ArrowDownLeft, ExternalLink, AlertTriangle, Users } from 'lucide-react';

interface AuditStats {
  totalSent?: number;
  totalReceived?: number;
  externalEmails?: number;
  unresolvedAlerts?: number;
  userCount?: number;
}

interface AuditStatsCardsProps {
  stats?: AuditStats | null;
  isError?: boolean;
  onRetry?: () => void;
}

export function AuditStatsCards({ stats, isError = false, onRetry }: AuditStatsCardsProps) {
  const alertCount = stats?.unresolvedAlerts || 0;
  const cards = [
    {
      title: 'Emails Enviados',
      value: stats?.totalSent || 0,
      icon: ArrowUpRight,
      subtitle: 'Hoje',
    },
    {
      title: 'Emails Recebidos',
      value: stats?.totalReceived || 0,
      icon: ArrowDownLeft,
      subtitle: 'Hoje',
    },
    {
      title: 'Emails Externos',
      value: stats?.externalEmails || 0,
      icon: ExternalLink,
      subtitle: 'Hoje',
    },
    {
      title: 'Alertas Pendentes',
      value: alertCount,
      icon: AlertTriangle,
      subtitle: 'Não resolvidos',
      valueClass: alertCount > 0 ? 'text-warning-strong' : '',
      iconClass: alertCount > 0 ? 'text-warning-strong' : '',
    },
    { title: 'Usuários Ativos', value: stats?.userCount || 0, icon: Users, subtitle: 'Hoje' },
  ];

  const renderValue = (card: (typeof cards)[number]) => {
    if (isError) {
      return (
        <div className="space-y-1">
          <div className="text-2xl font-bold text-muted-foreground" aria-label="Valor indisponível">
            —
          </div>
          <p className="text-xs text-destructive-strong">Não foi possível carregar</p>
        </div>
      );
    }
    return (
      <>
        <div className={`text-2xl font-bold ${card.valueClass || ''}`}>{card.value}</div>
        <p className="text-xs text-muted-foreground">{card.subtitle}</p>
      </>
    );
  };

  return (
    <div className="grid gap-4 md:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <Card key={card.title} role="article">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="font-medium">{card.title}</CardTitle>
              <Icon className={`h-4 w-4 ${card.iconClass || 'text-muted-foreground'}`} />
            </CardHeader>
            <CardContent>{renderValue(card)}</CardContent>
          </Card>
        );
      })}
      {isError && onRetry && (
        <div className="flex items-end md:col-span-5">
          <Button variant="outline" size="sm" onClick={onRetry}>
            Tentar de novo
          </Button>
        </div>
      )}
    </div>
  );
}
