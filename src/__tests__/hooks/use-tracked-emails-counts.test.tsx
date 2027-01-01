import type { ReactNode } from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTrackedEmails } from '@/features/tracking/hooks/use-tracking';
import { supabase } from '@/integrations/supabase/client';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'u1' } } }) },
    rpc: vi.fn().mockResolvedValue({
      data: [{ id: 'e1', open_count: 3, click_count: 1, total_count: 1 }],
      error: null,
    }),
    from: vi.fn(),
  },
}));

const rpcMock = vi.mocked(supabase.rpc);
const fromMock = vi.mocked(supabase.from);

function makeWrapper() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { wrapper, client };
}

describe('useTrackedEmails', () => {
  beforeEach(() => {
    rpcMock.mockReset();
    fromMock.mockReset();
  });

  it('entrega aberturas e cliques nos campos que a lista lê', async () => {
    rpcMock.mockResolvedValue({
      data: [{ id: 'e1', open_count: 3, click_count: 1, total_count: 1 }],
      error: null,
    } as never);
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useTrackedEmails(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.[0]).toMatchObject({ opens: 3, clicks: 1, total_count: 1 });
  });

  it('acesso negado na RPC vira falha visível e não cai na consulta direta', async () => {
    rpcMock.mockResolvedValue({
      data: null,
      error: { code: '42501', message: 'permission denied for function get_emails_with_stats' },
    } as never);
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useTrackedEmails(), { wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(result.current.isError).toBe(true);
    expect(result.current.data).toBeUndefined();
    expect(fromMock).not.toHaveBeenCalled();
  });

  it('RPC indisponível (função ausente) ainda usa a consulta direta como reserva', async () => {
    rpcMock.mockResolvedValue({
      data: null,
      error: { code: 'PGRST202', message: 'Could not find the function' },
    } as never);
    const chain: Record<string, unknown> = {};
    chain.select = vi.fn(() => chain);
    chain.eq = vi.fn(() => chain);
    chain.order = vi.fn(() => chain);
    chain.limit = vi.fn(() => Promise.resolve({ data: [{ id: 'e1' }], error: null }));
    fromMock.mockReturnValue(chain as never);
    const { wrapper } = makeWrapper();
    const { result } = renderHook(() => useTrackedEmails(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(fromMock).toHaveBeenCalledWith('tracked_emails');
    expect(result.current.data).toEqual([{ id: 'e1' }]);
  });
});
