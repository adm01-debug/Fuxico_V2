import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

import { ConfirmDialog } from '@/components/dashboard/ConfirmDialog';

describe('ConfirmDialog comportamento', () => {
  it('fecha quando a ação termina com sucesso', async () => {
    const onOpenChange = vi.fn();
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    render(
      <ConfirmDialog
        open
        onOpenChange={onOpenChange}
        title="Remover IP"
        description="Remover o IP 10.0.0.1 da lista de permissão?"
        confirmLabel="Remover"
        onConfirm={onConfirm}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Remover' }));

    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('continua aberto quando a ação falha', async () => {
    const onOpenChange = vi.fn();
    const onConfirm = vi.fn().mockRejectedValue(new Error('falhou'));
    render(
      <ConfirmDialog
        open
        onOpenChange={onOpenChange}
        title="Remover IP"
        description="Remover o IP 10.0.0.1 da lista de permissão?"
        confirmLabel="Remover"
        onConfirm={onConfirm}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Remover' }));

    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    expect(onOpenChange).not.toHaveBeenCalledWith(false);
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
  });

  it('variant default não usa o estilo destrutivo', () => {
    render(
      <ConfirmDialog
        open
        onOpenChange={vi.fn()}
        title="Desbloquear IP"
        description="Desbloquear o IP 10.0.0.1?"
        confirmLabel="Desbloquear IP"
        variant="default"
        onConfirm={vi.fn()}
      />
    );

    const button = screen.getByRole('button', { name: 'Desbloquear IP' });
    expect(button.className).not.toContain('bg-destructive');
  });
});
