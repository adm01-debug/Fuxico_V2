import type { ReactNode } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTrackedEmails } from '@/features/tracking/hooks/use-tracking';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: { getUser: vi.fn().mockResolvedValue({ data: { user: { id: 'u1' } } }) },
    rpc: vi.fn().mockResolvedValue({
      data: [{ id: 'e1', open_count: 3, click_count: 1, total_count: 1 }],
      error: null,
    }),
  },
}));

const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
);

describe('useTrackedEmails', () => {
  it('entrega aberturas e cliques nos campos que a lista lê', async () => {
    const { result } = renderHook(() => useTrackedEmails(), { wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.data?.[0]).toMatchObject({ opens: 3, clicks: 1, total_count: 1 });
  });
});
