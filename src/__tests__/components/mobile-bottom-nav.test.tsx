import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { TabId } from '@/components/dashboard/DashboardSidebar';

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...rest }: { children?: ReactNode } & Record<string, unknown>) => {
      const clean = { ...rest };
      delete clean.layoutId;
      return <div {...clean}>{children}</div>;
    },
  },
}));

vi.mock('@/hooks/use-bounce-alerts', () => ({ useBounceAlerts: () => ({ unreadCount: 0 }) }));
vi.mock('@/hooks/use-prefetch-route', () => ({ usePrefetchRoute: () => ({ prefetch: vi.fn() }) }));
vi.mock('@/hooks/use-auth', () => ({ useAuth: () => ({ user: null, signOut: vi.fn() }) }));
vi.mock('react-router-dom', () => ({ useNavigate: () => vi.fn() }));

import { SidebarProvider, Sidebar, useSidebar } from '@/components/ui/sidebar';
import { MobileBottomNav } from '@/components/dashboard/MobileBottomNav';
import { TAB_LABELS } from '@/components/dashboard/tab-labels';

let sidebarApi: ReturnType<typeof useSidebar>;

function Spy() {
  sidebarApi = useSidebar();
  return null;
}

function renderNav(activeTab: TabId, onTabChange = vi.fn()) {
  render(
    <SidebarProvider>
      <Spy />
      <Sidebar>
        <nav aria-label="Navegação lateral">
          {(Object.keys(TAB_LABELS) as TabId[]).map((id) => (
            <a key={id} href={`#${id}`}>
              {TAB_LABELS[id]}
            </a>
          ))}
        </nav>
      </Sidebar>
      <MobileBottomNav activeTab={activeTab} onTabChange={onTabChange} />
    </SidebarProvider>
  );
  return { onTabChange };
}

const moreButton = () => screen.getByRole('button', { name: 'Mais' });

describe('MobileBottomNav (E130)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: (query: string) => ({
        matches: query.includes('max-width: 767px'),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }),
    });
  });

  it('expõe barra principal acessível com rótulos de 12px e sem escala no ativo', () => {
    renderNav('home');
    const barra = screen.getByRole('navigation', { name: 'Navegação principal' });
    const botoes = within(barra).getAllByRole('button');
    expect(botoes).toHaveLength(5);
    expect(within(barra).getByText(TAB_LABELS.home)).toHaveClass('text-xs');
    expect(within(barra).queryByText(/text-\[10px\]/)).toBeNull();
    expect(barra.innerHTML).not.toContain('scale-105');
    expect(barra.innerHTML).not.toContain('scale-110');
  });

  it('"Mais" abre o menu lateral (Sheet) em vez de painel próprio', () => {
    renderNav('home');
    const botao = moreButton();
    expect(botao).toHaveAttribute('aria-haspopup', 'dialog');
    expect(botao).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(botao);
    expect(botao).toHaveAttribute('aria-expanded', 'true');
    expect(sidebarApi.openMobile).toBe(true);
    const dialogo = screen.getByRole('dialog');
    expect(dialogo).toHaveAttribute('data-sidebar', 'sidebar');
    const abas = within(dialogo).getByRole('navigation', { name: 'Navegação lateral' });
    expect(within(abas).getAllByRole('link')).toHaveLength(Object.keys(TAB_LABELS).length);
    expect(within(abas).getByRole('link', { name: TAB_LABELS.reports })).toBeInTheDocument();
  });

  it('atalho principal ativo fica aceso e "Mais" apagado', () => {
    renderNav('home');
    const barra = screen.getByRole('navigation', { name: 'Navegação principal' });
    const acesos = within(barra)
      .getAllByRole('button')
      .filter((b) => b.getAttribute('aria-current') === 'page');
    expect(acesos).toHaveLength(1);
    expect(acesos[0]).toHaveTextContent(TAB_LABELS.home);
    expect(moreButton()).not.toHaveAttribute('aria-current');
  });

  it('aba fora do atalho (Relatórios) acende somente o "Mais"', () => {
    renderNav('reports');
    const barra = screen.getByRole('navigation', { name: 'Navegação principal' });
    const acesos = within(barra)
      .getAllByRole('button')
      .filter((b) => b.getAttribute('aria-current') === 'page');
    expect(acesos).toHaveLength(1);
    expect(acesos[0]).toBe(moreButton());
    const home = within(barra).getByText(TAB_LABELS.home).closest('button');
    expect(home).not.toHaveAttribute('aria-current');
  });

  it('clicar num atalho chama onTabChange com a aba certa', () => {
    const { onTabChange } = renderNav('home');
    const barra = screen.getByRole('navigation', { name: 'Navegação principal' });
    fireEvent.click(within(barra).getByText(TAB_LABELS.analytics).closest('button')!);
    expect(onTabChange).toHaveBeenCalledWith('analytics');
  });
});
