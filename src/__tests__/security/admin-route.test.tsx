import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

const authState = {
  user: { id: 'u1', email: 'pessoa@fuxico.app' } as { id: string; email: string } | null,
  loading: false,
};
const roleState = {
  data: undefined as boolean | undefined,
  isLoading: false,
};

vi.mock('react-router-dom', () => ({
  Navigate: ({ to, replace }: { to: string; replace?: boolean }) => (
    <div data-testid="redirect" data-to={to} data-replace={String(!!replace)} />
  ),
}));

vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => authState,
}));

vi.mock('@/hooks', () => ({
  useIsAdmin: () => roleState,
}));

import { AdminRoute } from '@/components/AdminRoute';

const renderRoute = () =>
  render(
    <AdminRoute>
      <div data-testid="conteudo-admin">Tela administrativa</div>
    </AdminRoute>
  );

describe('AdminRoute', () => {
  beforeEach(() => {
    authState.user = { id: 'u1', email: 'pessoa@fuxico.app' };
    authState.loading = false;
    roleState.data = undefined;
    roleState.isLoading = false;
  });

  it('mostra o conteúdo somente para administrador', () => {
    roleState.data = true;
    renderRoute();

    expect(screen.getByTestId('conteudo-admin')).toBeInTheDocument();
    expect(screen.queryByTestId('redirect')).not.toBeInTheDocument();
  });

  it('manda quem não é administrador para o painel', () => {
    roleState.data = false;
    renderRoute();

    const redirect = screen.getByTestId('redirect');
    expect(redirect).toHaveAttribute('data-to', '/dashboard');
    expect(screen.queryByTestId('conteudo-admin')).not.toBeInTheDocument();
  });

  it('manda visitante sem conta para o login', () => {
    authState.user = null;
    roleState.data = false;
    renderRoute();

    expect(screen.getByTestId('redirect')).toHaveAttribute('data-to', '/auth');
  });

  it('mostra carregando enquanto a sessão é verificada', () => {
    authState.loading = true;
    renderRoute();

    expect(screen.getByRole('status')).toHaveAccessibleName('Verificando permissões');
    expect(screen.queryByTestId('conteudo-admin')).not.toBeInTheDocument();
  });

  it('mostra carregando enquanto o papel é consultado', () => {
    roleState.isLoading = true;
    renderRoute();

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.queryByTestId('conteudo-admin')).not.toBeInTheDocument();
  });

  it('não libera o conteúdo quando o papel ainda não chegou', () => {
    roleState.data = undefined;
    renderRoute();

    expect(screen.queryByTestId('conteudo-admin')).not.toBeInTheDocument();
    expect(screen.getByTestId('redirect')).toHaveAttribute('data-to', '/dashboard');
  });
});
