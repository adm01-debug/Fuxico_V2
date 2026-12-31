import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// -----------------------------------------------------------------------------
// E113: quando as consultas das sequências respondem 500, os quatro blocos
// (lista, detalhe, gráfico e execuções) precisam mostrar "Tentar de novo" —
// nunca "0,0%", "ajustar os filtros" ou "não encontrada".
// -----------------------------------------------------------------------------

type Result = { data: unknown; error: unknown };

function makeBuilder(result: Result) {
  const b: Record<string, unknown> = {};
  for (const m of ['select', 'eq', 'not', 'gte', 'order', 'limit']) b[m] = vi.fn(() => b);
  b.single = vi.fn(() => Promise.resolve(result));
  b.maybeSingle = vi.fn(() => Promise.resolve(result));
  b.then = (onF: (v: unknown) => unknown) => Promise.resolve(result).then(onF);
  return b;
}

const fromMock = vi.fn();
const getUser = vi.fn();

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (...a: unknown[]) => fromMock(...a),
    auth: { getUser: (...a: unknown[]) => getUser(...a) },
  },
}));

vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({ user: { id: 'u1' }, session: null, loading: false }),
}));

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

vi.mock('@/components/dashboard/sequences/SequenceCard', () => ({
  SequenceCard: () => null,
}));

vi.mock('@/components/dashboard/sequences/CreateSequenceDialog', () => ({
  CreateSequenceDialog: () => null,
}));

import { SequencesTab } from '@/components/dashboard/SequencesTab';
import { SequenceDetail } from '@/components/dashboard/sequences/SequenceDetail';
import { SequenceStatsChart } from '@/components/dashboard/sequences/SequenceStatsChart';
import { SequenceWebhookLogs } from '@/components/dashboard/sequences/SequenceWebhookLogs';

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

beforeEach(() => {
  fromMock.mockReset();
  getUser.mockReset();
  fromMock.mockReturnValue(makeBuilder({ data: null, error: { message: 'erro 500' } }));
  getUser.mockResolvedValue({ data: { user: { id: 'u1' } }, error: null });
});

afterEach(() => {
  cleanup();
});

describe('E113 - estado de erro das sequências', () => {
  it('SequencesTab mostra "Não foi possível carregar as sequências" com Tentar de novo', async () => {
    const { container } = renderWithQuery(<SequencesTab />);
    expect(await screen.findByText('Não foi possível carregar as sequências')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Tentar de novo' }).length).toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(/0,0%/);
    expect(container.textContent).not.toMatch(/ajustar os filtros/i);
  });

  it('SequencesTab: clicar em Tentar de novo refaz a consulta', async () => {
    renderWithQuery(<SequencesTab />);
    await screen.findByText('Não foi possível carregar as sequências');
    const callsBefore = fromMock.mock.calls.length;
    fireEvent.click(screen.getAllByRole('button', { name: 'Tentar de novo' })[0]);
    await waitFor(() => expect(fromMock.mock.calls.length).toBeGreaterThan(callsBefore));
  });

  it('SequenceDetail mostra erro em vez de "não encontrada"', async () => {
    const { container } = renderWithQuery(
      <SequenceDetail sequenceId="s1" onBack={() => undefined} />
    );
    expect(await screen.findByText('Não foi possível carregar a sequência')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Tentar de novo' }).length).toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(/não encontrada/i);
  });

  it('SequenceStatsChart mostra "Não foi possível carregar" e Tentar de novo', async () => {
    const { container } = renderWithQuery(<SequenceStatsChart />);
    expect(await screen.findByText('Não foi possível carregar')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Tentar de novo' }).length).toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(/0,0%/);
  });

  it('SequenceWebhookLogs mostra "Não foi possível carregar" e Tentar de novo', async () => {
    const { container } = renderWithQuery(<SequenceWebhookLogs />);
    expect(await screen.findByText('Não foi possível carregar')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Tentar de novo' }).length).toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(/Nenhuma execução registrada/i);
  });
});
