import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

const setOpenMobile = vi.fn();
let sidebarCtx = { openMobile: false, setOpenMobile };

vi.mock('@/components/ui/sidebar', () => ({
  useSidebar: () => sidebarCtx,
}));

import { MobileBottomNav } from '@/components/dashboard/MobileBottomNav';

describe('MobileBottomNav', () => {
  beforeEach(() => {
    setOpenMobile.mockReset();
    sidebarCtx = { openMobile: false, setOpenMobile };
  });

  it('mostra os quatro atalhos e o botão Mais', () => {
    render(<MobileBottomNav activeTab="home" onTabChange={vi.fn()} />);
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' });
    expect(nav).toBeTruthy();
    ['Início', 'E-mails', 'Análise avançada', 'Pontuação de leads', 'Mais'].forEach((label) => {
      expect(screen.getByRole('button', { name: label })).toBeTruthy();
    });
  });

  it('marca o atalho ativo com aria-current', () => {
    render(<MobileBottomNav activeTab="emails" onTabChange={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'E-mails' }).getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('button', { name: 'Início' }).getAttribute('aria-current')).toBeNull();
  });

  it('chama onTabChange ao clicar em um atalho', () => {
    const onTabChange = vi.fn();
    render(<MobileBottomNav activeTab="home" onTabChange={onTabChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Análise avançada' }));
    expect(onTabChange).toHaveBeenCalledWith('analytics');
  });

  it('o botão Mais abre a gaveta lateral (setOpenMobile)', () => {
    const onTabChange = vi.fn();
    render(<MobileBottomNav activeTab="home" onTabChange={onTabChange} />);
    const more = screen.getByRole('button', { name: 'Mais' });
    expect(more.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(more);
    expect(setOpenMobile).toHaveBeenCalledWith(true);
    expect(onTabChange).not.toHaveBeenCalled();
  });

  it('marca Mais como expandido e ativo quando a aba não está nos atalhos', () => {
    sidebarCtx = { openMobile: true, setOpenMobile };
    render(<MobileBottomNav activeTab="bouncealerts" onTabChange={vi.fn()} />);
    const more = screen.getByRole('button', { name: 'Mais' });
    expect(more.getAttribute('aria-expanded')).toBe('true');
    expect(more.className).toContain('text-primary');
    expect(screen.getByRole('button', { name: 'Início' }).getAttribute('aria-current')).toBeNull();
  });
});
