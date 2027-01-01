import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';

const recalc = { mutateAsync: vi.fn(), isPending: false };
const refetchMock = vi.fn();
const toastSuccess = vi.fn();
const toastError = vi.fn();

const rowsState = {
  data: [] as unknown[] | undefined,
  isLoading: false,
  isError: false,
};
const adminState = {
  data: true as boolean | undefined,
  isLoading: false,
};

vi.mock('@/hooks/use-lead-scoring', () => ({
  useContactScores: () => ({
    data: rowsState.data,
    isLoading: rowsState.isLoading,
    isError: rowsState.isError,
    refetch: refetchMock,
  }),
  useRecalculateScores: () => recalc,
}));

vi.mock('@/integrations/supabase/client', () => ({
  supabase: { from: vi.fn(), rpc: vi.fn(), functions: { invoke: vi.fn() } },
}));

vi.mock('@/hooks', () => ({
  useIsAdmin: () => adminState,
}));

vi.mock('sonner', () => ({
  toast: { success: (...a: unknown[]) => toastSuccess(...a), error: (...a: unknown[]) => toastError(...a) },
}));

vi.mock('framer-motion', () => {
  const tag =
    (Tag: 'div' | 'h3' | 'p' | 'span') =>
    ({ children, ...rest }: { children?: ReactNode } & Record<string, unknown>) => {
      delete rest.initial; delete rest.animate; delete rest.transition;
      const clean = rest;
      return <Tag {...clean}>{children}</Tag>;
    };
  return {
    motion: { div: tag('div'), h3: tag('h3'), p: tag('p'), span: tag('span') },
  };
});


vi.mock('recharts', async (importOriginal) => {
  const actual = await importOriginal<Record<string, unknown>>();
  return {
    ...actual,
    ResponsiveContainer: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  };
});

import SmartSegmentationTab from '@/components/dashboard/SmartSegmentationTab';

const baseContact = {
  id: 'c1',
  email: 'a@b.com',
  total_emails_sent: 4,
  total_opens: 2,
  total_clicks: 1,
  total_bounces: 0,
  unique_opens: 2,
  first_interaction_at: '2026-01-01T10:00:00Z',
  last_interaction_at: '2026-01-02T10:00:00Z',
  engagement_score: 80,
  score_level: 'hot' as string | null,
  created_at: '2026-01-01T10:00:00Z',
  updated_at: '2026-01-02T10:00:00Z',
};

beforeEach(() => {
  recalc.mutateAsync.mockReset();
  refetchMock.mockReset();
  toastSuccess.mockReset();
  toastError.mockReset();
  rowsState.data = [];
  rowsState.isLoading = false;
  rowsState.isError = false;
  adminState.data = true;
  adminState.isLoading = false;
});

describe('SmartSegmentationTab (E406)', () => {
  it('sem contatos classificados mostra estado vazio sem percentual inventado e com botao de recalculo para admin', () => {
    render(<SmartSegmentationTab />);

    expect(screen.getByText('Nenhum contato classificado ainda')).toBeInTheDocument();
    expect(screen.queryByText(/% do total/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Recalcular segmentação' })).toBeInTheDocument();
    expect(screen.queryByText(/\bNaN\b|\bInfinity\b/)).not.toBeInTheDocument();
  });

  it('um contato hot gera 100% de participacao e taxas medidas de abertura e cliques', () => {
    rowsState.data = [baseContact];

    render(<SmartSegmentationTab />);

    // Recomendacao Engajados tambem exibe a contagem medida (cartao do segmento + recomendacao)
    expect(screen.getAllByText('1 contato(s)').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('100% do total')).toBeInTheDocument();
    expect(screen.getAllByText('50%').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('25%').length).toBeGreaterThanOrEqual(1);
    // Abertura e cliques exibem 100% (formato `100%`); o website e 100% do total do cartao
  });

  it('contato sem e-mails enviados nao exibe taxa (traco) e nunca NaN ou Infinity', () => {
    rowsState.data = [{ ...baseContact, total_emails_sent: 0, total_opens: 0, total_clicks: 0, unique_opens: 0 }];

    render(<SmartSegmentationTab />);

    expect(screen.getAllByText('—').length).toBeGreaterThanOrEqual(2);
    const text = document.body.textContent ?? '';
    expect(text).not.toMatch(/NaN|Infinity/);
  });

  it('contato com nivel desconhecido nao vira segmento e mostra -- no lugar de percentual', () => {
    rowsState.data = [{ ...baseContact, score_level: 'desconhecido' }];

    render(<SmartSegmentationTab />);

    expect(screen.getAllByText('-- do total').length).toBeGreaterThanOrEqual(1);
    const text = document.body.textContent ?? '';
    expect(text).not.toMatch(/NaN|Infinity/);
  });

  it('admin ve o botao Recalcular; clique chama a RPC e mostra o total reclassificado', async () => {
    recalc.mutateAsync.mockResolvedValue(3);
    rowsState.data = [baseContact];

    render(<SmartSegmentationTab />);

    fireEvent.click(screen.getByRole('button', { name: 'Recalcular' }));

    await waitFor(() => expect(recalc.mutateAsync).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(toastSuccess).toHaveBeenCalledWith('Segmentação recalculada', expect.anything()));
    expect(toastSuccess.mock.calls[0][1]).toEqual({ description: '3 contato(s) reclassificado(s) com base nos eventos registrados.' });
  });

  it('erro no recalculo mostra toast de erro com a mensagem devolvida', async () => {
    recalc.mutateAsync.mockRejectedValue(new Error('sem permissao'));
    rowsState.data = [baseContact];

    render(<SmartSegmentationTab />);

    fireEvent.click(screen.getByRole('button', { name: 'Recalcular' }));

    await waitFor(() => expect(toastError).toHaveBeenCalledWith('Não foi possível recalcular', { description: 'sem permissao' }));
  });

  it('nao-admin nao ve o botao Recalcular', () => {
    adminState.data = false;
    rowsState.data = [baseContact];

    render(<SmartSegmentationTab />);

    expect(screen.queryByRole('button', { name: 'Recalcular' })).not.toBeInTheDocument();
  });

  it('enquanto isAdmin carrega, o botao Recalcular nao aparece', () => {
    adminState.data = undefined;
    adminState.isLoading = true;
    rowsState.data = [baseContact];

    render(<SmartSegmentationTab />);

    expect(screen.queryByRole('button', { name: 'Recalcular' })).not.toBeInTheDocument();
  });

  it('isError mostra mensagem e botao Tentar novamente que chama refetch', () => {
    rowsState.isError = true;

    render(<SmartSegmentationTab />);

    expect(screen.getByText('Não foi possível carregar os contatos classificados.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    expect(refetchMock).toHaveBeenCalledTimes(1);
  });

  it('isLoading mostra o indicador de carregamento sem exibir percentuais', () => {
    rowsState.isLoading = true;

    render(<SmartSegmentationTab />);

    expect(screen.getByText('Carregando contatos classificados…')).toBeInTheDocument();
    expect(screen.queryByText(/% do total/)).not.toBeInTheDocument();
  });
});