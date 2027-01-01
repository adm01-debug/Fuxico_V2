import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import React, { type ReactNode, type ElementType } from 'react';

const navigate = vi.hoisted(() => vi.fn());
const signOut = vi.hoisted(() => vi.fn());
const queryClear = vi.hoisted(() => vi.fn());
const toastError = vi.hoisted(() => vi.fn());
const authState = vi.hoisted(() => ({
  user: { email: 'ana@fuxico.app' } as { email?: string } | null,
}));
const roleState = vi.hoisted(() => ({ data: false as boolean | undefined }));

vi.mock('sonner', () => ({ toast: { error: (...a: unknown[]) => toastError(...a) } }));
vi.mock('react-router-dom', () => ({ useNavigate: () => navigate }));
vi.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({ clear: queryClear }),
}));
vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({ user: authState.user, signOut }),
}));
vi.mock('@/hooks', () => ({ useIsAdmin: () => ({ data: roleState.data }) }));
vi.mock('@/hooks/use-bounce-alerts', () => ({ useBounceAlerts: () => ({ unreadCount: 0 }) }));
vi.mock('@/hooks/use-prefetch-route', () => ({ usePrefetchRoute: () => ({ prefetch: vi.fn() }) }));
vi.mock('@/assets/logo.webp', () => ({ default: 'logo.webp' }));

const make = (tag: string) => {
  const Component = ({ children, ...rest }: { children?: ReactNode } & Record<string, unknown>) => {
    void tag;
    const clean = { ...rest };
    delete clean.isActive;
    delete clean.tooltip;
    return <div {...clean}>{children}</div>;
  };
  Component.displayName = tag;
  return Component;
};

vi.mock('framer-motion', () => {
  const tag =
    (Name: string) =>
    ({ children, ...rest }: { children?: ReactNode } & Record<string, unknown>) => {
      void Name;
      const clean = { ...rest };
      delete clean.initial;
      delete clean.animate;
      delete clean.exit;
      delete clean.transition;
      delete clean.whileHover;
      delete clean.whileTap;
      delete clean.layout;
      delete clean.variants;
      const Element = Name as ElementType;
      return <Element {...clean}>{children}</Element>;
    };
  return {
    motion: new Proxy({}, { get: (_t, key: string) => tag(key) }),
    AnimatePresence: ({ children }: { children?: ReactNode }) => <>{children}</>,
  };
});

vi.mock('@/components/ui/sidebar', () => {
  const Box = ({ children, ...rest }: { children?: ReactNode } & Record<string, unknown>) => {
    const clean = { ...rest };
    delete clean.state;
    delete clean.side;
    delete clean.variant;
    delete clean.collapsible;
    delete clean.tooltip;
    delete clean.isActive;
    const Tag = rest.onClick ? 'button' : 'div';
    return <Tag type={rest.onClick ? 'button' : undefined} onClick={rest.onClick as never} className={rest.className as string}>{children}</Tag>;
  };
  return {
    Sidebar: Box,
    SidebarContent: Box,
    SidebarGroup: Box,
    SidebarGroupContent: Box,
    SidebarGroupLabel: Box,
    SidebarHeader: Box,
    SidebarMenu: Box,
    SidebarMenuButton: Box,
    SidebarMenuItem: Box,
    SidebarFooter: Box,
    SidebarTrigger: Box,
    useSidebar: () => ({ state: 'expanded', isMobile: false }),
  };
});

vi.mock('@/components/ui/collapsible', () => ({
  Collapsible: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  CollapsibleTrigger: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  CollapsibleContent: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
}));

vi.mock('@/components/ui/scroll-area', () => ({
  ScrollArea: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
}));

vi.mock('@/components/ui/dropdown-menu', () => {
  const Wrapper = ({ children }: { children?: ReactNode }) => <div>{children}</div>;
  return {
    DropdownMenu: Wrapper,
    DropdownMenuTrigger: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
    DropdownMenuContent: Wrapper,
    DropdownMenuLabel: Wrapper,
    DropdownMenuSeparator: () => <hr />,
    DropdownMenuItem: ({
      children,
      onClick,
      disabled,
    }: {
      children?: ReactNode;
      onClick?: () => void;
      disabled?: boolean;
    }) => (
      <button type="button" role="menuitem" onClick={onClick} disabled={disabled}>
        {children}
      </button>
    ),
  };
});

vi.mock('@/components/ui/avatar', () => ({
  Avatar: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
  AvatarFallback: ({ children }: { children?: ReactNode }) => <span>{children}</span>,
}));

import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';

const renderSidebar = () =>
  render(<DashboardSidebar activeTab="home" onTabChange={vi.fn()} />);

describe('Menu da conta na DashboardSidebar', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authState.user = { email: 'ana@fuxico.app' };
    roleState.data = false;
    signOut.mockResolvedValue(undefined);
  });

  it('mostra o botão da conta com as iniciais e o e-mail do usuário', () => {
    renderSidebar();
    const trigger = screen.getByRole('button', { name: 'Abrir menu da conta' });
    expect(trigger).toHaveTextContent('AN');
    expect(trigger).toHaveTextContent('ana@fuxico.app');
  });

  it('navega para Minha conta e Segurança pelos itens do menu', () => {
    renderSidebar();
    fireEvent.click(screen.getByRole('menuitem', { name: /Minha conta/i }));
    expect(navigate).toHaveBeenCalledWith('/settings');
    fireEvent.click(screen.getByRole('menuitem', { name: /Segurança/i }));
    expect(navigate).toHaveBeenCalledWith('/security');
  });

  it('Sair encerra a sessão, limpa o cache e leva para /auth', async () => {
    renderSidebar();
    fireEvent.click(screen.getByRole('menuitem', { name: /Sair/i }));
    await waitFor(() => expect(signOut).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(queryClear).toHaveBeenCalledTimes(1));
    expect(navigate).toHaveBeenCalledWith('/auth', { replace: true });
    expect(toastError).not.toHaveBeenCalled();
  });

  it('mostra aviso e mantém a sessão quando o Sair falha', async () => {
    signOut.mockRejectedValueOnce(new Error('rede'));
    renderSidebar();
    fireEvent.click(screen.getByRole('menuitem', { name: /Sair/i }));
    await waitFor(() =>
      expect(toastError).toHaveBeenCalledWith('Não foi possível sair da conta. Tente novamente.')
    );
    expect(queryClear).not.toHaveBeenCalled();
    expect(navigate).not.toHaveBeenCalledWith('/auth', { replace: true });
  });

  it('oculta itens administrativos para usuário comum', () => {
    renderSidebar();
    expect(screen.queryByText(/Logs de auditoria/i)).toBeNull();
    expect(screen.queryByText(/Permissões/i)).toBeNull();
    expect(screen.queryByText(/Perfis de acesso/i)).toBeNull();
    expect(screen.queryByText(/Observabilidade/i)).toBeNull();
    fireEvent.click(screen.getByText('Administração').closest('div') as HTMLElement);
    expect(screen.getByText('Configuração')).toBeInTheDocument();
  });

  it('exibe e navega pelos itens administrativos para admin', () => {
    roleState.data = true;
    renderSidebar();
    fireEvent.click(screen.getByText('Administração').closest('div') as HTMLElement);
    fireEvent.click(screen.getByText('Logs de auditoria'));
    expect(navigate).toHaveBeenCalledWith('/audit');
    fireEvent.click(screen.getByText('Permissões'));
    expect(navigate).toHaveBeenCalledWith('/permissions');
    fireEvent.click(screen.getByText('Perfis de acesso'));
    expect(navigate).toHaveBeenCalledWith('/roles');
    fireEvent.click(screen.getByText('Observabilidade'));
    expect(navigate).toHaveBeenCalledWith('/admin/observability');
  });
});
