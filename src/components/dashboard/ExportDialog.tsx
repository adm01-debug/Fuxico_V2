import { memo, useState } from 'react';
import { log } from '@/lib/logger';
import { format } from 'date-fns';
import { FileText, Loader2, Calendar } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

interface ExportDialogProps {
  onExport?: (options: ExportOptions) => Promise<void>;
  children?: React.ReactNode;
}

interface ExportOptions {
  dateFrom: string;
  dateTo: string;
  includeStats: boolean;
  includeEvents: boolean;
}

function ExportDialogBase({ onExport, children }: ExportDialogProps) {
  const [open, setOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [options, setOptions] = useState<ExportOptions>({
    dateFrom: format(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'),
    dateTo: format(new Date(), 'yyyy-MM-dd'),
    includeStats: true,
    includeEvents: false,
  });

  const handleExport = async () => {
    setIsExporting(true);

    try {
      if (onExport) {
        await onExport(options);
      }

      toast.success('Relatório solicitado com sucesso!');
      setOpen(false);
    } catch (error) {
      log.error('Export error:', error);
      toast.error('Erro ao gerar o relatório');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button variant="outline" className="gap-2">
            <FileText className="h-4 w-4" />
            Gerar relatório
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100vh-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl">Gerar relatório</DialogTitle>
          <DialogDescription className="text-sm">
            Escolha o período e o que incluir no relatório.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Date Range */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-sm font-medium">
              <Calendar className="h-4 w-4" />
              Período
            </Label>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="dateFrom" className="text-xs text-muted-foreground">
                  De
                </Label>
                <Input
                  id="dateFrom"
                  type="date"
                  value={options.dateFrom}
                  onChange={(e) => setOptions((prev) => ({ ...prev, dateFrom: e.target.value }))}
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dateTo" className="text-xs text-muted-foreground">
                  Até
                </Label>
                <Input
                  id="dateTo"
                  type="date"
                  value={options.dateTo}
                  onChange={(e) => setOptions((prev) => ({ ...prev, dateTo: e.target.value }))}
                  className="h-11"
                />
              </div>
            </div>
          </div>

          {/* Options */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Opções</Label>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <Checkbox
                  id="includeStats"
                  checked={options.includeStats}
                  onCheckedChange={(checked) =>
                    setOptions((prev) => ({ ...prev, includeStats: checked === true }))
                  }
                  className="mt-0.5 h-5 w-5"
                />
                <Label htmlFor="includeStats" className="cursor-pointer text-sm leading-relaxed">
                  Incluir estatísticas (aberturas, cliques)
                </Label>
              </div>
              <div className="flex items-start space-x-3">
                <Checkbox
                  id="includeEvents"
                  checked={options.includeEvents}
                  onCheckedChange={(checked) =>
                    setOptions((prev) => ({ ...prev, includeEvents: checked === true }))
                  }
                  className="mt-0.5 h-5 w-5"
                />
                <Label htmlFor="includeEvents" className="cursor-pointer text-sm leading-relaxed">
                  Incluir histórico de eventos
                </Label>
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-row">
          <Button
            variant="outline"
            size="touch"
            onClick={() => setOpen(false)}
            className="w-full sm:w-auto"
          >
            Cancelar
          </Button>
          <Button
            onClick={handleExport}
            size="touch"
            disabled={isExporting}
            className="w-full gap-2 sm:w-auto"
          >
            {isExporting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Gerando...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4" />
                Gerar
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export const ExportDialog = memo(ExportDialogBase);
export default ExportDialog;
