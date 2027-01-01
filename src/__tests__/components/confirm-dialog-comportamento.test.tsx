import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

import { ConfirmDialog } from '@/components/dashboard/ConfirmDialog';

const renderDialog = (props: Partial<React.ComponentProps<typeof ConfirmDialog>> = {}) => {
  const onOpenChange = vi.fn();
  const onConfirm = props.onConfirm ?? vi.fn();
  render(
    <ConfirmDialog
      open
      onOpenChange={onOpenChange}
      title="Excluir item"
      description="Esta ação não pode ser desfeita."
      confirmLabel="Excluir"
      {...props}
      onConfirm={onConfirm}
    />
  );
  return { onOpenChange, onConfirm };
};

describe('ConfirmDialog comportamento', () => {
  it('mantém o diálogo aberto enquanto a ação não termina', async () => {
    let resolve!: () => void;
    const pending = new Promise<void>((r) => {
      resolve = r;
    });
    const onConfirm = vi.fn(() => pending);
    const { onOpenChange } = renderDialog({ onConfirm });

    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();

    resolve();
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    await new Promise((r) => setTimeout(r, 0));
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('mantém o diálogo aberto quando a ação falha', async () => {
    const onConfirm = vi.fn().mockRejectedValue(new Error('falhou'));
    const { onOpenChange } = renderDialog({ onConfirm });

    fireEvent.click(screen.getByRole('button', { name: 'Excluir' }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
    await new Promise((r) => setTimeout(r, 0));
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('chama a ação uma única vez mesmo com duplo clique', async () => {
    const onConfirm = vi.fn();
    renderDialog({ onConfirm });
    const button = screen.getByRole('button', { name: 'Excluir' });

    fireEvent.click(button);
    fireEvent.click(button);

    expect(onConfirm).toHaveBeenCalledTimes(1);
    await new Promise((r) => setTimeout(r, 0));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('bloqueia botões e fechamento enquanto processa', () => {
    const { onOpenChange } = renderDialog({ isLoading: true });

    expect(screen.getByRole('button', { name: /Processando/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled();

    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});
