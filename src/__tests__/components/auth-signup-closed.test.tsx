import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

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
});
