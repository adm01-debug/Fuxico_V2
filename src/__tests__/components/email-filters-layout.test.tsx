import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EmailFiltersComponent } from '@/components/dashboard/EmailFilters';
import { defaultFilters, type EmailFilters } from '@/hooks/use-email-filters';

vi.mock('@/hooks/use-saved-filters', () => ({
  useSavedFilters: () => ({
    filters: [],
    defaultFilter: null,
    isLoading: false,
    saveFilter: vi.fn(),
    deleteFilter: vi.fn(),
    setDefault: vi.fn(),
    isSaving: false,
    isDeleting: false,
  }),
}));

function renderFilters(
  overrides: Partial<EmailFilters> = {},
  counts = { total: 24, filtered: 24 }
) {
  return render(
    <EmailFiltersComponent
      filters={{ ...defaultFilters, ...overrides }}
      onFiltersChange={vi.fn()}
      totalCount={counts.total}
      filteredCount={counts.filtered}
    />
  );
}

describe('EmailFilters (E062) — barra em uma linha', () => {
  it('mostra a contagem de e-mails sem filtro ativo e não exibe a linha de limpar', () => {
    renderFilters();
    expect(screen.getByText(/24/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Limpar$/ })).not.toBeInTheDocument();
  });

  it('mostra a contagem filtrada e o botão Limpar quando há filtro ativo', () => {
    renderFilters({ status: 'opened' }, { total: 24, filtered: 7 });
    expect(screen.getByText(/7/)).toBeInTheDocument();
    expect(screen.getByText(/24/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Limpar$/ })).toBeInTheDocument();
  });

  it('exibe a ordem atual no botão Ordenar', () => {
    renderFilters({ sortBy: 'date', sortOrder: 'desc' });
    expect(screen.getByRole('button', { name: /Ordenar resultados/i })).toHaveTextContent(
      'Ordenar: Mais recentes'
    );
  });

  it('altera o rótulo do botão Ordenar para a ordem ascendente de data', () => {
    renderFilters({ sortBy: 'date', sortOrder: 'asc' });
    expect(screen.getByRole('button', { name: /Ordenar resultados/i })).toHaveTextContent(
      'Ordenar: Mais antigas'
    );
  });
});
