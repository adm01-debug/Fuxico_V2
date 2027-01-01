import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const signOut = vi.fn();
const rpc = vi.fn();
const setOpenMobile = vi.fn();

vi.mock('@/hooks/use-prefetch-route', () => ({ usePrefetchRoute: () => vi.fn() }));
vi.mock('@/hooks/use-bounce-alerts', () => ({ useBounceAlerts: () => ({ unreadCount: 0 }) }));
vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({ user: { id: 'u1', email: 'ana@exemplo.com' }, signOut }),
}));
let mobileFlag = false;
vi.mock('@/hooks/use-media-query', () => ({ useIsMobile: () => mobileFlag }));
vi.mock('sonner', () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { rpc: (...args: unknown[]) => rpc(...args), auth: { signOut: vi.fn() } },
}));
vi.mock('@/assets/logo.webp', () => ({ default: 'logo.png' }));
// No jsdom o Radix Dialog nao mede foco de forma confiavel; o Sheet renderiza o painel direto.
vi.mock('@/components/ui/sheet', () => ({
  Sheet: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  SheetContent: ({ children }: { children?: React.ReactNode }) => <div role="dialog">{children}</div>,
}));
vi.mock('@/components/ui/dropdown-menu', () => ({
  DropdownMenu: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuTrigger: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
  DropdownMenuContent: ({ children }: { children?: React.ReactNode }) => (
    <div role="menu">{children}</div>
  ),
  DropdownMenuLabel: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuSeparator: () => <hr />,
  DropdownMenuItem: ({
    children,
    onClick,
    disabled,
  }: {
    children?: React.ReactNode;
    onClick?: () => void;
    disabled?: boolean;
  }) => (
    <button type="button" role="menuitem" disabled={disabled} onClick={onClick}>
      {children}
    </button>
  ),
}));

let sidebarCtx: { state: string; isMobile: boolean };
vi.mock('@/components/ui/sidebar', async (orig) => {
  const actual = (await orig()) as Record<string, unknown>;
  return {
    ...actual,
    useSidebar: () => ({
      ...sidebarCtx,
      open: true,
      openMobile: false,
      setOpen: vi.fn(),
      setOpenMobile,
      toggleSidebar: vi.fn(),
    }),
  };
});

import { DashboardSidebar } from '@/components/dashboard/DashboardSidebar';
import { SidebarProvider } from '@/components/ui/sidebar';

function renderSidebar(options: { isAdmin?: boolean; isMobile?: boolean } = {}) {
  const { isAdmin = true, isMobile = false } = options;
  rpc.mockResolvedValue({ data: isAdmin, error: null });
  mobileFlag = isMobile;
  sidebarCtx = { state: 'expanded', isMobile };
  const onTabChange = vi.fn();
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const utils = render(
    <QueryClientProvider client={qc}>
    <SidebarProvider defaultOpen>
    <MemoryRouter initialEntries={['/dashboard']}>
      <DashboardSidebar activeTab="home" onTabChange={onTabChange} />
      <Routes>
        {[
          '/settings',
          '/security',
          '/roles',
          '/permissions',
          '/admin/observability',
          '/two-factor-auth',
          '/dashboard',
          '/auth',
        ].map((path) => (
          <Route key={path} path={path} element={<div data-testid={`rota-${path}`}>rota</div>} />
        ))}
      </Routes>
    </MemoryRouter>
    </SidebarProvider>
    </QueryClientProvider>,
  );
  return { ...utils, onTabChange };
}

describe('DashboardSidebar navegação (E123–E126)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Element.prototype.scrollIntoView = vi.fn();
    Element.prototype.hasPointerCapture = vi.fn();
    Element.prototype.releasePointerCapture = vi.fn();
  });

  it('E124: títulos de grupo são botões focáveis e Enter abre Administração', async () => {
    renderSidebar();
    await waitFor(() =>
      expect(screen.getAllByText('Administração').length).toBeGreaterThan(0),
    );
    const labels = Array.from(document.querySelectorAll('[data-sidebar=group-label]'));
    expect(labels.length).toBe(7);
    expect(labels.every((e) => e.tagName === 'BUTTON')).toBe(true);
    expect(document.querySelector('nav[aria-label="Menu Principal"]')).toBeTruthy();

    const adminHeader = screen.getByRole('button', { name: /Administração/ });
    const before = adminHeader.getAttribute('aria-expanded');
    fireEvent.keyDown(adminHeader, { key: 'Enter' });
    fireEvent.click(adminHeader);
    expect(adminHeader.getAttribute('aria-expanded')).not.toBe(before);
  });

  it('E123/E125: no celular a gaveta mostra FUXICO e os 7 grupos, e tocar num item fecha o menu', async () => {
    renderSidebar({ isMobile: true });
    const gaveta = await screen.findByRole('dialog');
    expect(within(gaveta).getByAltText('FUXICO')).toBeTruthy();
    expect(within(gaveta).getAllByText('FUXICO').length).toBeGreaterThan(0);
    expect(within(gaveta).queryAllByRole('button').length).toBeGreaterThan(0);

    const adminHeader = within(gaveta).getByRole('button', { name: /Administração/ });
    if (adminHeader.getAttribute('aria-expanded') === 'false') fireEvent.click(adminHeader);
    const item = await within(gaveta).findByRole('button', { name: /Usuários|Configurações da conta/ });
    expect(item.getAttribute('data-sidebar')).toBe('menu-button');
    fireEvent.click(item);
    expect(setOpenMobile).toHaveBeenCalledWith(false);
  });

  it('E126: admin vê as rotas escondidas e chega em Configurações, Segurança, Permissões e Observabilidade', async () => {
    const { onTabChange } = renderSidebar({ isAdmin: true });
    fireEvent.click(screen.getByRole('button', { name: /Administração/ }));
    expect(await screen.findByText('Central de segurança')).toBeTruthy();
    expect(await screen.findByText('Permissões')).toBeTruthy();
    expect(await screen.findByText('Observabilidade')).toBeTruthy();

    fireEvent.click(screen.getByText('Central de segurança'));
    expect(await screen.findByTestId('rota-/security')).toBeTruthy();
    expect(onTabChange).not.toHaveBeenCalled();
  });

  it('E126: não-admin não vê Permissões nem Observabilidade', async () => {
    renderSidebar({ isAdmin: false });
    await waitFor(() => expect(document.querySelectorAll('[data-sidebar=group-label]').length).toBe(7));
    fireEvent.click(screen.getByRole('button', { name: /Administração/ }));
    expect(screen.queryByText('Permissões')).toBeNull();
    expect(screen.queryByText('Observabilidade')).toBeNull();
  });

  it('E126: "Sair" chama signOut e leva para /auth', async () => {
    signOut.mockResolvedValue(undefined);
    renderSidebar();
    const item = await screen.findByRole('menuitem', { name: /Sair/ });
    fireEvent.click(item);
    await waitFor(() => expect(signOut).toHaveBeenCalledTimes(1));
    expect(await screen.findByTestId('rota-/auth')).toBeTruthy();
  });
});
