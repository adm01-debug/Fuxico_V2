import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface PaginationProps {
  page: number;
  pageSize?: number;
  total: number;
  onPageChange: (page: number) => void;
  className?: string;
}

function Pagination({ page, pageSize = 20, total, onPageChange, className }: PaginationProps) {
  if (total <= pageSize || pageSize <= 0) return null;

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), totalPages);
  const start = (current - 1) * pageSize;
  const end = Math.min(start + pageSize, total);

  const goTo = (next: number) => {
    if (next !== page && next >= 1 && next <= totalPages) onPageChange(next);
  };

  return (
    <nav
      aria-label="Paginação"
      className={cn(
        'flex items-center justify-between border-t px-3 py-2 text-sm text-muted-foreground',
        className
      )}
    >
      <span className="tabular-nums">
        {start + 1}–{end} de {total}
      </span>
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={current <= 1}
          onClick={() => goTo(current - 1)}
        >
          Anterior
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={current >= totalPages}
          onClick={() => goTo(current + 1)}
        >
          Próxima
        </Button>
      </div>
    </nav>
  );
}

export { Pagination };
