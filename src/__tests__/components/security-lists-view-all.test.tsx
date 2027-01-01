import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { ActiveSessionsList } from '@/features/security/components/ActiveSessionsList';
import { SecurityAlertsList } from '@/features/security/components/SecurityAlertsList';

const now = new Date();
const future = new Date(now.getTime() + 60 * 60 * 1000).toISOString();
const past = new Date(now.getTime() - 5 * 60 * 1000).toISOString();

let rows: Record<string, unknown>[] = [];

const builder = () => {
  const chain: Record<string, unknown> = {};
  const resolve = () => Promise.resolve({ data: rows, error: null });
  ['select', 'eq', 'gt', 'in', 'order', 'limit', 'neq'].forEach((m) => {
    chain[m] = vi.fn(() => chain);
  });
  (chain as { then?: unknown }).then = (onFulfilled: (v: unknown) => unknown, onRejected?: (e: unknown) => unknown) =>
    resolve().then(onFulfilled, onRejected);
  return chain;
};

vi.mock('@/integrations/supabase/client', () => ({
  supabase: { from: vi.fn(() => builder()) },
}));

vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({ user: { id: 'user-1' }, session: { access_token: 'tok-current' } }),
}));

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

function renderWithQuery(ui: ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe('Listas de segurança (E131)', () => {
  beforeEach(() => {
    rows = [];
  });

  it('sessões compactas exibem "Ver todas as sessões" com ChevronRight e chamam onViewAll', async () => {
    rows = [
      {
        id: 's1',
        user_id: 'user-1',
        session_token: 'tok-other',
        expires_at: future,
        last_activity_at: past,
        created_at: past,
        user_agent: 'Chrome',
        ip_address: '10.0.0.1',
        device_info: { device_type: 'desktop', device_name: 'Notebook' },
      },
    ];
    const onViewAll = vi.fn();
    renderWithQuery(<ActiveSessionsList compact limit={3} onViewAll={onViewAll} />);

    const button = await screen.findByRole('button', { name: /Ver todas as sessões/ });
    expect(button.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    fireEvent.click(button);
    expect(onViewAll).toHaveBeenCalledTimes(1);
  });

  it('sessões sem onViewAll não exibem o botão de ver todas', async () => {
    rows = [
      {
        id: 's1',
        user_id: 'user-1',
        session_token: 'tok-current',
        expires_at: future,
        last_activity_at: past,
        created_at: past,
        user_agent: 'Chrome',
        ip_address: null,
        device_info: null,
      },
    ];
    renderWithQuery(<ActiveSessionsList compact limit={3} />);
    await screen.findByText(/Atual/);
    expect(screen.queryByRole('button', { name: /Ver todas as sessões/ })).toBeNull();
  });

  it('alertas compactos exibem "Ver todos os alertas" com ChevronRight e chamam onViewAll', async () => {
    rows = [
      {
        id: 'a1',
        user_id: 'user-1',
        event_type: 'failed_login',
        severity: 'warning',
        description: 'Tentativa de login falha',
        created_at: past,
        ip_address: '10.0.0.2',
        metadata: { device: 'Chrome' },
      },
    ];
    const onViewAll = vi.fn();
    renderWithQuery(<SecurityAlertsList compact limit={3} onViewAll={onViewAll} />);

    const button = await screen.findByRole('button', { name: /Ver todos os alertas/ });
    expect(button.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    fireEvent.click(button);
    expect(onViewAll).toHaveBeenCalledTimes(1);
  });

  it('alertas sem onViewAll não exibem o botão de ver todos', async () => {
    rows = [
      {
        id: 'a1',
        user_id: 'user-1',
        event_type: 'failed_login',
        severity: 'warning',
        description: 'Tentativa de login falha',
        created_at: past,
        ip_address: null,
        metadata: null,
      },
    ];
    renderWithQuery(<SecurityAlertsList compact limit={3} />);
    await screen.findAllByText('Tentativa de login falha');
    expect(screen.queryByRole('button', { name: /Ver todos os alertas/ })).toBeNull();
  });
});
