import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

import { ConfirmDialog } from '@/components/dashboard/ConfirmDialog';

describe('ConfirmDialog acessibilidade', () => {
  it('expoe role de dialogo de alerta e rotula titulo/descricao', () => {
    render(
      <ConfirmDialog
        open
        onOpenChange={vi.fn()}
        title="Excluir campanha"
        description="Esta acao nao pode ser desfeita."
        onConfirm={vi.fn()}
      />
    );

    const dialog = screen.getByRole('alertdialog');
    expect(dialog).toBeInTheDocument();

    const titleId = dialog.getAttribute('aria-labelledby');
    const descId = dialog.getAttribute('aria-describedby');
    expect(titleId).toBeTruthy();
    expect(descId).toBeTruthy();
    expect(document.getElementById(titleId as string)?.textContent).toContain('Excluir campanha');
    expect(document.getElementById(descId as string)?.textContent).toContain(
      'nao pode ser desfeita'
    );
  });

  it('botoes sao acessiveis por papel e nome', () => {
    render(
      <ConfirmDialog
        open
        onOpenChange={vi.fn()}
        title="Excluir"
        description="Confirmar exclusao?"
        confirmLabel="Excluir agora"
        cancelLabel="Manter"
        onConfirm={vi.fn()}
      />
    );

    expect(screen.getByRole('button', { name: 'Excluir agora' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Manter' })).toBeInTheDocument();
  });
});
