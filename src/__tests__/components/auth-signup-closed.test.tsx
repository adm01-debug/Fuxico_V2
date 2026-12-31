import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const signInWithEmail = vi.fn().mockResolvedValue({ error: null });
const signInWithGoogle = vi.fn().mockResolvedValue(undefined);
const rpc = vi.fn().mockResolvedValue({ data: [], error: null });
const lovableOAuth = vi.fn().mockResolvedValue(undefined);

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: (...args: unknown[]) => rpc(...args),
    auth: {
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
    },
  },
}));

vi.mock('@/integrations/lovable/index', () => ({
  lovable: { auth: { signInWithOAuth: (...args: unknown[]) => lovableOAuth(...args) } },
}));

vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(),
  Link: ({ children, to }: { children: React.ReactNode; to: string }) => (
    <a href={to}>{children}</a>
  ),
}));

vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({ user: null, session: null, loading: false, signInWithEmail, signInWithGoogle }),
}));

import Auth from '@/pages/Auth';

describe('Auth (cadastro livre fechado)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('mostra só o login e orienta a pedir acesso ao administrador', () => {
    render(<Auth />);
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByText('Não tem conta? Peça acesso ao administrador.')).toBeInTheDocument();
    expect(screen.queryByText(/Criar conta/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
    expect(document.querySelector('#signup-email')).toBeNull();
    expect(document.querySelector('#signup-password')).toBeNull();
    expect(screen.getByRole('button', { name: /Esqueceu|Entrar/i })).toBeInTheDocument();
  });

  it('não renderiza texto de cadastro livre em nenhum botão', () => {
    render(<Auth />);
    const labels = screen.getAllByRole('button').map((b) => b.textContent ?? '');
    expect(labels.some((l) => /criar|cadastr|sign up/i.test(l))).toBe(false);
  });

  it('mostra campo vazio como erro junto do campo e foca o primeiro inválido', async () => {
    render(<Auth />);
    fireEvent.click(screen.getByRole('button', { name: /^Entrar/i }));
    expect(await screen.findByText('Informe seu e-mail.')).toBeInTheDocument();
    expect(screen.getByText('Informe sua senha.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Email')).toHaveFocus();
    expect(signInWithEmail).not.toHaveBeenCalled();
  });

  it('mostra credencial incorreta em role=alert mesmo quando record_failed_login devolve []', async () => {
    signInWithEmail.mockResolvedValueOnce({ error: { message: 'Invalid login credentials' } });
    render(<Auth />);
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ana@exemplo.com' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'senha-errada' } });
    fireEvent.click(screen.getByRole('button', { name: /^Entrar/i }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('E-mail ou senha incorretos. Confira e tente de novo.');
    expect(rpc).toHaveBeenCalledWith('record_failed_login', { _email: 'ana@exemplo.com' });
    await waitFor(() => expect(screen.getByRole('button', { name: /^Entrar/i })).toBeEnabled());
  });

  it('não expõe mensagem técnica quando o erro não é de credencial', async () => {
    signInWithEmail.mockResolvedValueOnce({
      error: { message: 'relation "login_attempts" does not exist' },
    });
    render(<Auth />);
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ana@exemplo.com' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'x' } });
    fireEvent.click(screen.getByRole('button', { name: /^Entrar/i }));
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Não foi possível entrar agora. Tente de novo em instantes.');
    expect(alert).not.toHaveTextContent('login_attempts');
  });

  it('mostra Entrando... e desabilita o botão durante o envio', async () => {
    let resolve!: (v: { error: null }) => void;
    signInWithEmail.mockImplementationOnce(() => new Promise((r) => (resolve = r)));
    render(<Auth />);
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ana@exemplo.com' } });
    fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 'x' } });
    fireEvent.click(screen.getByRole('button', { name: /^Entrar/i }));
    const btn = await screen.findByRole('button', { name: /Entrando\.\.\./ });
    expect(btn).toBeDisabled();
    resolve({ error: null });
    await waitFor(() => expect(signInWithEmail).toHaveBeenCalledTimes(1));
  });
});
