import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';

const signInWithEmail = vi.fn();
const signInWithGoogle = vi.fn();
const navigate = vi.fn();
const rpc = vi.fn();
const toastError = vi.fn();
const toastSuccess = vi.fn();
const toastWarning = vi.fn();
const toastInfo = vi.fn();

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: (...args: unknown[]) => rpc(...args),
    auth: {
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
    },
  },
}));

vi.mock('react-router-dom', () => ({
  useNavigate: () => navigate,
  Link: ({ children, to }: { children: ReactNode; to: string }) => <a href={to}>{children}</a>,
}));

vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({
    user: null,
    session: null,
    loading: false,
    signInWithEmail,
    signInWithGoogle,
  }),
}));

vi.mock('sonner', () => ({
  toast: {
    error: (...a: unknown[]) => toastError(...a),
    success: (...a: unknown[]) => toastSuccess(...a),
    warning: (...a: unknown[]) => toastWarning(...a),
    info: (...a: unknown[]) => toastInfo(...a),
  },
}));

vi.mock('framer-motion', () => {
  const tag =
    (Tag: string) =>
    ({ children, ...rest }: { children?: ReactNode } & Record<string, unknown>) => {
      const clean = { ...rest };
      delete clean.initial;
      delete clean.animate;
      delete clean.exit;
      delete clean.transition;
      delete clean.whileHover;
      delete clean.whileTap;
      delete clean.layout;
      delete clean.variants;
      const Element = Tag as React.ElementType;
      return <Element {...clean}>{children}</Element>;
    };
  return {
    motion: new Proxy({}, { get: (_t, key: string) => tag(key) }),
    AnimatePresence: ({ children }: { children?: ReactNode }) => <>{children}</>,
  };
});

import Auth from '@/pages/Auth';

const submit = () => {
  fireEvent.click(screen.getByRole('button', { name: /Entrar|Entrando/i }));
};

describe('Auth - login', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    rpc.mockResolvedValue({ data: [], error: null });
    window.history.replaceState({}, '', '/auth');
  });

  it('exige e-mail e senha antes de chamar o servidor', async () => {
    render(<Auth />);
    submit();

    expect(await screen.findByText('Informe seu e-mail.')).toBeInTheDocument();
    expect(screen.getByText('Informe sua senha.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Senha')).toHaveAttribute('aria-invalid', 'true');
    expect(signInWithEmail).not.toHaveBeenCalled();
  });

  it('limpa a mensagem do campo quando a pessoa começa a corrigir', async () => {
    render(<Auth />);
    submit();
    expect(await screen.findByText('Informe seu e-mail.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'pessoa@fuxico.app' } });
    expect(screen.queryByText('Informe seu e-mail.')).not.toBeInTheDocument();
    expect(screen.getByText('Informe sua senha.')).toBeInTheDocument();
  });

  it('avisa quando senha ou e-mail não confere, sem expor detalhes técnicos', async () => {
    signInWithEmail.mockResolvedValue({
      error: new Error('Invalid login credentials: auth/internal'),
    });
    render(<Auth />);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'pessoa@fuxico.app' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'senha-errada' } });
    submit();

    const alerts = await screen.findAllByRole('alert');
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toHaveTextContent('E-mail ou senha incorretos. Confira e tente de novo.');
    expect(alerts[0].textContent).not.toContain('auth/internal');
    expect(toastError).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('mostra bloqueio temporário quando o servidor informa travamento', async () => {
    signInWithEmail.mockResolvedValue({ error: new Error('bad') });
    rpc.mockImplementation(async (fn: string) => {
      if (fn === 'record_failed_login') {
        return {
          data: [{ total_attempts: 5, is_now_locked: true, lockout_seconds: 900 }],
          error: null,
        };
      }
      return { data: [], error: null };
    });
    render(<Auth />);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'pessoa@fuxico.app' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'errada' } });
    submit();

    await waitFor(() => expect(screen.getByRole('button', { name: /Bloqueado/i })).toBeDisabled());
    expect(screen.getByText(/Conta bloqueada/i)).toBeInTheDocument();
  });

  it('avisa de falha inesperada sem derrubar a tela', async () => {
    signInWithEmail.mockRejectedValue(new Error('rede fora'));
    render(<Auth />);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'pessoa@fuxico.app' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'qualquer-uma' } });
    submit();

    const alerts = await screen.findAllByRole('alert');
    expect(alerts).toHaveLength(1);
    expect(alerts[0]).toHaveTextContent('Não foi possível entrar agora. Tente de novo em instantes.');
    expect(alerts[0].textContent).not.toContain('rede fora');
    expect(toastError).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: /Entrar/i })).toBeEnabled();
  });

  it('entra e leva ao painel quando as credenciais são aceitas', async () => {
    signInWithEmail.mockResolvedValue({ error: null });
    render(<Auth />);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'Pessoa@Fuxico.app' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'senha-correta' } });
    submit();

    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/dashboard', { replace: true }));
    expect(signInWithEmail).toHaveBeenCalledWith('Pessoa@Fuxico.app', 'senha-correta');
    expect(rpc).toHaveBeenCalledWith(
      'reset_login_lockout',
      expect.objectContaining({ _email: 'pessoa@fuxico.app' })
    );
    expect(toastError).not.toHaveBeenCalled();
  });

  it('avisa de falha no login com Google sem quebrar', async () => {
    signInWithGoogle.mockRejectedValue(new Error('Popup bloqueado'));
    render(<Auth />);

    fireEvent.click(screen.getByRole('button', { name: /Google/i }));

    await waitFor(() =>
      expect(toastError).toHaveBeenCalledWith('Não foi possível entrar agora', {
        description: 'Tente novamente em instantes.',
      })
    );
  });

  it('mostra aviso amigável quando a sessão expirou por inatividade', async () => {
    window.history.replaceState({}, '', '/auth?reason=idle');
    render(<Auth />);

    expect(await screen.findByText('Sua sessão expirou')).toBeInTheDocument();
    expect(screen.getByText(/expirou por inatividade/i)).toBeInTheDocument();
  });
});
