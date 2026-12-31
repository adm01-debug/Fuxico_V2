import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const mutate = vi.fn();
const mutateAsync = vi.fn();
const toastSuccess = vi.fn();
const toastError = vi.fn();

const requests = [
  {
    id: 'req-1',
    document_id: 'doc-1',
    documentName: 'Contrato de Serviço',
    status: 'sent',
    message: null,
    expires_at: null,
    completed_at: null,
    created_at: new Date().toISOString(),
    signers: [
      {
        id: 's-1',
        request_id: 'req-1',
        email: 'ana@exemplo.com',
        name: 'Ana',
        order: 1,
        status: 'pending',
        signed_at: null,
        token: 'tok-1',
      },
      {
        id: 's-2',
        request_id: 'req-1',
        email: 'bruno@exemplo.com',
        name: 'Bruno',
        order: 2,
        status: 'pending',
        signed_at: null,
        token: 'tok-2',
      },
    ],
  },
];

vi.mock('@/features/signatures/hooks/use-signatures', () => ({
  buildSignUrl: (token: string) => 'https://fuxico.test/sign/' + token,
  SIGNER_STATUS_LABELS: {
    pending: 'Pendente',
    viewed: 'Visualizou',
    signed: 'Assinou',
    declined: 'Recusou',
  },
  SIGNATURE_STATUS_LABELS: {
    draft: 'Rascunho',
    sent: 'Enviada',
    in_progress: 'Em andamento',
    completed: 'Concluída',
    cancelled: 'Cancelada',
    expired: 'Expirada',
  },
  useSignatureRequests: () => ({ data: requests, isLoading: false }),
  useCancelSignatureRequest: () => ({ mutate, mutateAsync, isPending: false }),
}));

vi.mock('sonner', () => ({
  toast: {
    success: (...a: unknown[]) => toastSuccess(...a),
    error: (...a: unknown[]) => toastError(...a),
  },
}));

import { SignatureStatusList } from '@/features/signatures/components/SignatureStatusList';

beforeEach(() => {
  vi.clearAllMocks();
  mutateAsync.mockResolvedValue(undefined);
});

describe('SignatureStatusList cancelamento', () => {
  it('abre o diálogo com o nome do documento e não cancela antes de confirmar', () => {
    render(<SignatureStatusList />);

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar solicitação' }));

    const dialog = screen.getByRole('alertdialog');
    expect(dialog.textContent).toContain('Cancelar a solicitação de Contrato de Serviço?');
    expect(dialog.textContent).toContain(
      'Os links enviados a 2 signatário(s) deixam de funcionar. Não dá para desfazer.'
    );
    expect(mutate).not.toHaveBeenCalled();
    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it('voltar fecha o diálogo sem chamar o cancelamento', async () => {
    render(<SignatureStatusList />);

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar solicitação' }));
    fireEvent.click(screen.getByRole('button', { name: 'Voltar' }));

    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(mutate).not.toHaveBeenCalled();
    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it('confirmar no diálogo executa o cancelamento uma única vez', async () => {
    render(<SignatureStatusList />);

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar solicitação' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar cancelamento' }));

    await waitFor(() => expect(mutateAsync).toHaveBeenCalledWith('req-1'));
    expect(mutateAsync).toHaveBeenCalledTimes(1);
    expect(toastSuccess).toHaveBeenCalledWith('Solicitação cancelada');
  });

  it('quando o cancelamento falha, mantém o diálogo aberto e avisa o erro', async () => {
    mutateAsync.mockRejectedValue(new Error('falhou'));
    render(<SignatureStatusList />);

    fireEvent.click(screen.getByRole('button', { name: 'Cancelar solicitação' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar cancelamento' }));

    await waitFor(() => expect(toastError).toHaveBeenCalledWith('Não foi possível cancelar'));
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
  });
});
