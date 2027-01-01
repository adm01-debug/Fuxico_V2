import type { ReactNode } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const authState = { user: { id: 'u1' } as { id: string } | null };
const selectResult = {
  head: { error: null as unknown },
  rows: { data: [] as unknown[], error: null as unknown },
};

const selectMock = vi.fn((columns: string, options?: { head?: boolean }) => {
  if (options?.head) {
    return {
      eq: () => ({
        limit: () => Promise.resolve({ data: null, error: selectResult.head.error }),
      }),
    };
  }
  void columns;
  return {
    eq: () => Promise.resolve({ data: selectResult.rows.data, error: selectResult.rows.error }),
  };
});

vi.mock('@/integrations/supabase/client', () => ({
  supabase: { from: vi.fn((table: string) => ({ table, select: selectMock })) },
}));
vi.mock('@/hooks/use-auth', () => ({ useAuth: () => ({ user: authState.user }) }));

import { useWhatsAppStats, EMPTY_WHATSAPP_STATS } from '@/hooks/use-whatsapp-stats';

function makeWrapper() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

const row = (delivery_status: string | null, metadata: Record<string, unknown> | null = null) => ({
  delivery_status,
  metadata,
});

beforeEach(() => {
  authState.user = { id: 'u1' };
  selectResult.head = { error: null };
  selectResult.rows = { data: [], error: null };
});

describe('useWhatsAppStats (E406)', () => {
  it('sem tabela de mensagens devolve nulo em todos os contadores', async () => {
    selectResult.head = { error: { code: '42P01', message: 'relation does not exist' } };

    const { result } = renderHook(() => useWhatsAppStats(), { wrapper: makeWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(EMPTY_WHATSAPP_STATS);
  });

  it('erro de rede tambem devolve nulo, sem virar zero', async () => {
    selectResult.head = { error: { message: 'network error' } };

    const { result } = renderHook(() => useWhatsAppStats(), { wrapper: makeWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.messagesSent).toBeNull();
    expect(result.current.data?.hasMessagingSource).toBe(false);
  });

  it('tabela existente e vazia nao vira contador zero', async () => {
    const { result } = renderHook(() => useWhatsAppStats(), { wrapper: makeWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual(EMPTY_WHATSAPP_STATS);
  });

  it('conta entregues, lidas e respondidas a partir das linhas medidas', async () => {
    selectResult.rows = {
      data: [
        row('delivered'),
        row('read'),
        row('sent', { replied: true }),
        row(null, { reply_count: 2 }),
      ],
      error: null,
    };

    const { result } = renderHook(() => useWhatsAppStats(), { wrapper: makeWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual({
      messagesSent: 4,
      delivered: 1,
      read: 1,
      replied: 2,
      hasMessagingSource: true,
    });
  });

  it('uma unica linha entrega contagem 1 (e nao 100 nem 0)', async () => {
    selectResult.rows = { data: [row('delivered')], error: null };

    const { result } = renderHook(() => useWhatsAppStats(), { wrapper: makeWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.messagesSent).toBe(1);
    expect(result.current.data?.delivered).toBe(1);
    expect(result.current.data?.read).toBe(0);
  });

  it('sem usuario nao consulta o banco', async () => {
    authState.user = null;
    selectMock.mockClear();

    const { result } = renderHook(() => useWhatsAppStats(), { wrapper: makeWrapper() });

    await waitFor(() => expect(result.current.isSuccess).toBe(false));
    expect(selectMock).not.toHaveBeenCalled();
    expect(result.current.data).toBeUndefined();
  });

  it('duas instancias simultaneas leem a mesma query e nao dobram a contagem', async () => {
    selectResult.rows = { data: [row('delivered'), row('read')], error: null };
    const wrapper = makeWrapper();

    const first = renderHook(() => useWhatsAppStats(), { wrapper });
    const second = renderHook(() => useWhatsAppStats(), { wrapper });

    await waitFor(() => expect(first.result.current.isSuccess).toBe(true));
    await waitFor(() => expect(second.result.current.isSuccess).toBe(true));

    expect(second.result.current.data).toEqual(first.result.current.data);
    expect(second.result.current.data?.messagesSent).toBe(2);
  });
});