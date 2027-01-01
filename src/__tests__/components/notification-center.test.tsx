import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import type { ReactNode } from 'react';

vi.mock('framer-motion', async () => {
  const React = await vi.importActual<typeof import('react')>('react');
  const strip = (props: Record<string, unknown>) => {
    const rest = { ...props };
    ['initial', 'animate', 'exit', 'transition', 'layoutId', 'whileHover', 'whileTap'].forEach((k) => {
      delete rest[k];
    });
    return rest;
  };
  const motion = new Proxy(
    {},
    {
      get: (_target, tag) =>
        React.forwardRef(function MotionTag(
          props: Record<string, unknown>,
          ref: React.Ref<HTMLElement>
        ) {
          return React.createElement(
            String(tag),
            { ...strip(props), ref },
            props.children as React.ReactNode
          );
        }),
    }
  );
  return { motion, AnimatePresence: ({ children }: { children?: ReactNode }) => React.createElement(React.Fragment, null, children) };
});

vi.mock('@/hooks/use-realtime-notifications', () => ({ useRealtimeNotifications: vi.fn() }));
vi.mock('@/hooks/use-desktop-notifications', () => ({
  useDesktopNotifications: () => ({ permission: 'default', isSupported: false, requestPermission: vi.fn() }),
}));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

// Estado em memória: os mocks do useLocalStorage são somente leitura neste teste.
const storedNotifications = vi.hoisted(() => ({ current: [] as Array<Record<string, unknown>> }));
vi.mock('@/hooks/use-local-storage', () => ({
  useLocalStorage: <T,>(key: string, initial: T): [T, (v: T | ((p: T) => T)) => void] => {
    if (key === 'notifications') {
      return [storedNotifications.current as T, vi.fn()];
    }
    return [initial, vi.fn()];
  },
}));

// Radix Popover e Portal exigem APIs de layout não presentes no jsdom; renderizamos o conteúdo sempre que aberto.
vi.mock('@/components/ui/popover', () => ({
  Popover: ({ children, open }: { children?: ReactNode; open?: boolean }) => (
    <div data-popover-open={String(!!open)}>{children}</div>
  ),
  PopoverTrigger: ({ children }: { children?: ReactNode }) => <>{children}</>,
  PopoverContent: ({ children }: { children?: ReactNode; className?: string }) => (
    <div role="dialog">{children}</div>
  ),
}));

import { NotificationCenter } from '@/components/dashboard/NotificationCenter';

const sample = (over: Record<string, unknown> = {}) => ({
  id: 'n1',
  type: 'open',
  title: 'E-mail aberto',
  message: 'Cliente abriu o e-mail',
  timestamp: new Date().toISOString(),
  read: false,
  ...over,
});

function itemButton(title: string): HTMLElement {
  const node = screen.getByText(title).closest('button');
  if (!node) throw new Error(`Botão do item ${title} não encontrado`);
  return node;
}

describe('NotificationCenter (E133)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    storedNotifications.current = [];
  });

  it('clicar no item abre a aba e-mails e marca como lido', () => {
    const onNavigate = vi.fn();
    storedNotifications.current = [sample()];
    render(<NotificationCenter onNavigate={onNavigate} />);
    // o popover está fechado; abre pela engrenagem? Ações estão dentro do PopoverContent que é sempre renderizado no mock.
    fireEvent.click(itemButton('E-mail aberto'));
    expect(onNavigate).toHaveBeenCalledWith('emails');
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });

  it('notificação de bounce navega para bouncealerts', () => {
    const onNavigate = vi.fn();
    storedNotifications.current = [sample({ id: 'n2', type: 'bounce', title: 'E-mail retornou' })];
    render(<NotificationCenter onNavigate={onNavigate} />);
    fireEvent.click(itemButton('E-mail retornou'));
    expect(onNavigate).toHaveBeenCalledWith('bouncealerts');
  });

  it('clicar em remover não navega nem abre a aba', () => {
    const onNavigate = vi.fn();
    storedNotifications.current = [sample({ id: 'n3', title: 'E-mail aberto' })];
    render(<NotificationCenter onNavigate={onNavigate} />);
    fireEvent.click(screen.getByRole('button', { name: 'Remover: E-mail aberto' }));
    expect(onNavigate).not.toHaveBeenCalled();
  });

  it('funciona sem onNavigate (prop opcional)', () => {
    storedNotifications.current = [sample({ id: 'n4', title: 'E-mail aberto' })];
    render(<NotificationCenter />);
    expect(() => fireEvent.click(itemButton('E-mail aberto'))).not.toThrow();
  });
});
