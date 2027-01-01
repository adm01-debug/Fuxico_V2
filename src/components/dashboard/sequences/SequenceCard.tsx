import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Play,
  Pause,
  MoreVertical,
  Users,
  CheckCircle,
  MessageSquare,
  Trash2,
  Edit,
  Copy,
  Archive,
} from 'lucide-react';
import { EmailSequence } from '@/features/sequences/hooks/useEmailSequences';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { matchFirst } from '@/lib/variant';

interface SequenceCardProps {
  sequence: EmailSequence;
  onSelect: (id: string) => void;
  onStatusChange: (id: string, status: EmailSequence['status']) => void;
  onDelete: (id: string) => void;
  onDuplicate: (sequence: EmailSequence) => void;
}

const statusConfig: Record<
  EmailSequence['status'],
  { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }
> = {
  draft: { label: 'Rascunho', variant: 'secondary' },
  active: { label: 'Ativa', variant: 'default' },
  paused: { label: 'Pausada', variant: 'outline' },
  archived: { label: 'Arquivada', variant: 'destructive' },
};

const triggerConfig: Record<EmailSequence['trigger_type'], string> = {
  manual: 'Manual',
  on_open: 'Ao abrir',
  on_click: 'Ao clicar',
  on_no_response: 'Sem resposta',
};

export const SequenceCard = React.memo(function SequenceCard({
  sequence,
  onSelect,
  onStatusChange,
  onDelete,
  onDuplicate,
}: SequenceCardProps) {
  const status = statusConfig[sequence.status];
  const completionRate =
    sequence.total_enrolled > 0
      ? Math.round((sequence.total_completed / sequence.total_enrolled) * 100)
      : 0;
  const replyRate =
    sequence.total_enrolled > 0
      ? Math.round((sequence.total_replied / sequence.total_enrolled) * 100)
      : 0;

  return (
    <Card
      className="cursor-pointer transition-shadow hover:shadow-md"
      onClick={() => onSelect(sequence.id)}
    >
      <CardHeader className="pb-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1 space-y-1">
            <CardTitle className="line-clamp-2" title={sequence.name}>
              <button
                type="button"
                className="rounded text-left hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(sequence.id);
                }}
              >
                {sequence.name}
              </button>
            </CardTitle>
            {sequence.description && (
              <p className="line-clamp-1 text-sm text-muted-foreground">{sequence.description}</p>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2" onClick={(e) => e.stopPropagation()}>
            <Badge variant={status.variant} className="shrink-0 whitespace-nowrap">
              {status.label}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  aria-label={`Ações da sequência ${sequence.name}`}
                >
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-popover">
                <DropdownMenuItem onClick={() => onSelect(sequence.id)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Editar
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onDuplicate(sequence)}>
                  <Copy className="mr-2 h-4 w-4" />
                  Duplicar
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {matchFirst(
                  [
                    [
                      sequence.status === 'active',
                      () => (
                        <DropdownMenuItem onClick={() => onStatusChange(sequence.id, 'paused')}>
                          <Pause className="mr-2 h-4 w-4" />
                          Pausar
                        </DropdownMenuItem>
                      ),
                    ],
                    [
                      sequence.status !== 'archived',
                      () => (
                        <DropdownMenuItem onClick={() => onStatusChange(sequence.id, 'active')}>
                          <Play className="mr-2 h-4 w-4" />
                          Ativar
                        </DropdownMenuItem>
                      ),
                    ],
                  ],
                  () => null
                )}
                {sequence.status !== 'archived' && (
                  <DropdownMenuItem onClick={() => onStatusChange(sequence.id, 'archived')}>
                    <Archive className="mr-2 h-4 w-4" />
                    Arquivar
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onDelete(sequence.id)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Excluir
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-3 flex items-center gap-1 text-xs text-muted-foreground">
          <span>Gatilho: {triggerConfig[sequence.trigger_type]}</span>
          <span>•</span>
          <span>
            Criada{' '}
            {formatDistanceToNow(new Date(sequence.created_at), { addSuffix: true, locale: ptBR })}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-lg font-semibold">{sequence.total_enrolled}</p>
              <p className="text-xs text-muted-foreground">Inscritos</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-lg font-semibold">{completionRate}%</p>
              <p className="text-xs text-muted-foreground">Conclusão</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-lg font-semibold">{replyRate}%</p>
              <p className="text-xs text-muted-foreground">Respostas</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});
