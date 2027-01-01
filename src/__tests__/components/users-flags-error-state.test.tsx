import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// -----------------------------------------------------------------------------
// E114: Usuários e Recursos em teste precisam distinguir erro de lista vazia.
// - erro (500) nunca pode virar "Nenhum usuário" / "Nenhum recurso em teste";
// - busca sem resultado mostra "Limpar filtros" e devolve a lista;
// - lista vazia de recursos em teste traz "Novo recurso" abrindo o diálogo.
// -----------------------------------------------------------------------------

type Result = { data: unknown; error: unknown };

function makeBuilder(result: Result) {
  const b: Record<string, unknown> = {};
  for (const m of ['select', 'eq', 'not', 'gte', 'order', 'limit', 'in']) b[m] = vi.fn(() => b);
  b.single = vi.fn(() => Promise.resolve(result));
  b.maybeSingle = vi.fn(() => Promise.resolve(result));
  b.then = (onF: (v: unknown) => unknown) => Promise.resolve(result).then(onF);
  return b;
}

const fromMock = vi.fn();

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (...a: unknown[]) => fromMock(...a),
  },
}));

vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({ user: { id: 'u1' }, session: null, loading: false }),
}));

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() },
}));

import { UserRolesTab } from '@/components/dashboard/UserRolesTab';
import { FeatureFlagsTab } from '@/components/dashboard/FeatureFlagsTab';

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 }, mutations: { retry: false } },
  });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

beforeEach(() => {
  fromMock.mockReset();
});

afterEach(() => {
  cleanup();
});

describe('E114 - estado de erro de Usuários', () => {
  it('user_roles 500 mostra "Não foi possível carregar os usuários" e não mostra vazio', async () => {
    fromMock.mockImplementation(() => makeBuilder({ data: null, error: { message: 'erro 500' } }));
    renderWithQuery(<UserRolesTab />);

    expect(await screen.findByText('Não foi possível carregar os usuários')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
    expect(screen.queryByText(/Nenhum usuário/i)).not.toBeInTheDocument();
  });

  it('busca "zzz" mostra "Nenhum usuário com esses filtros" e "Limpar filtros" restaura a lista', async () => {
    fromMock.mockImplementation((table: string) => {
      if (table === 'email_audit_logs') {
        return makeBuilder({
          data: [{ user_id: 'u1', user_email: 'ana@exemplo.com' }],
          error: null,
        });
      }
      return makeBuilder({
        data: [{ id: 'r1', user_id: 'u1', role: 'admin', created_at: '2026-01-01T00:00:00Z' }],
        error: null,
      });
    });
    renderWithQuery(<UserRolesTab />);

    expect(await screen.findByText('ana@exemplo.com')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText(/Buscar por email/i), {
      target: { value: 'zzz' },
    });
    expect(screen.getByText('Nenhum usuário com esses filtros')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    await waitFor(() => expect(screen.getByText('ana@exemplo.com')).toBeInTheDocument());
    expect(screen.queryByText('Nenhum usuário com esses filtros')).not.toBeInTheDocument();
  });

  it('lista vazia mostra "Nenhum usuário ainda"', async () => {
    fromMock.mockImplementation((table: string) => {
      if (table === 'email_audit_logs') return makeBuilder({ data: [], error: null });
      return makeBuilder({ data: [], error: null });
    });
    renderWithQuery(<UserRolesTab />);

    expect(await screen.findByText('Nenhum usuário ainda')).toBeInTheDocument();
  });
});

describe('E114 - estado de erro de Recursos em teste', () => {
  it('feature_flags 500 mostra "Não foi possível carregar os recursos em teste" e "Tentar de novo"', async () => {
    fromMock.mockImplementation(() => makeBuilder({ data: null, error: { message: 'erro 500' } }));
    renderWithQuery(<FeatureFlagsTab />);

    expect(
      await screen.findByText('Não foi possível carregar os recursos em teste')
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tentar de novo' })).toBeInTheDocument();
    expect(screen.queryByText(/Nenhum/i)).not.toBeInTheDocument();
  });

  it('lista vazia mostra "Nenhum recurso em teste" e "Novo recurso" abre o diálogo', async () => {
    fromMock.mockImplementation(() => makeBuilder({ data: [], error: null }));
    renderWithQuery(<FeatureFlagsTab />);

    expect(await screen.findByText('Nenhum recurso em teste')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Novo recurso' }));

    expect(await screen.findByRole('heading', { name: 'Criar marcador' })).toBeInTheDocument();
  });
});
