/** Hook para navegação por teclado */
import { useCallback, useEffect } from 'react';

type KeyHandler = (event: KeyboardEvent) => void;

/** Camadas que o Radix desenha por cima do painel e que fecham sozinhas com Esc. */
export const OPEN_LAYER_SELECTOR = [
  '[role="dialog"][data-state="open"]',
  '[role="alertdialog"][data-state="open"]',
  '[role="menu"][data-state="open"]',
  '[data-radix-popper-content-wrapper]',
  '[data-state="open"][data-radix-menu-content]',
].join(',');

interface KeyBindings {
  [key: string]: KeyHandler;
}

/**
 * Hook for keyboard navigation and shortcuts
 */
export function useKeyboardNavigation(bindings: KeyBindings, enabled = true) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;
      if (event.defaultPrevented) return;

      // Ignore if typing in an input
      const target = event.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return;
      }

      // Quando há uma camada aberta (diálogo, menu, popover, sino), quem
      // fecha é ela: o atalho global não deve voltar de aba por baixo.
      if (event.key === 'Escape' && document.querySelector(OPEN_LAYER_SELECTOR)) {
        return;
      }

      const key = [
        event.ctrlKey && 'ctrl',
        event.shiftKey && 'shift',
        event.altKey && 'alt',
        event.metaKey && 'meta',
        event.key.toLowerCase(),
      ]
        .filter(Boolean)
        .join('+');

      const handler = bindings[key] || bindings[event.key.toLowerCase()];
      if (handler) {
        event.preventDefault();
        handler(event);
      }
    },
    [bindings, enabled]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [handleKeyDown]);
}

/**
 * Common keyboard shortcuts
 */
export const SHORTCUTS = {
  SEARCH: 'ctrl+k',
  SAVE: 'ctrl+s',
  NEW: 'ctrl+n',
  CLOSE: 'escape',
  NEXT: 'arrowdown',
  PREV: 'arrowup',
  SELECT: 'enter',
} as const;

/**
 * Dashboard navigation shortcuts help
 */
export function getKeyboardShortcutsHelp(): { key: string; description: string }[] {
  return [
    { key: '⌘B', description: 'Colapsar/expandir sidebar' },
    { key: 'Alt+H', description: 'Ir para início' },
    { key: 'Alt+E', description: 'Ir para e-mails' },
    { key: 'Alt+A', description: 'Ir para análises' },
    { key: 'Alt+L', description: 'Ir para contatos' },
    { key: 'Alt+S', description: 'Ir para Configurações' },
  ];
}
