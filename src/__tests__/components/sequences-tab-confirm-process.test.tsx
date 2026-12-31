import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const invoke = vi.fn();
const toastSuccess = vi.fn();
const toastError = vi.fn();
const refetch = vi.fn();

vi.mock('@/integrations/supabase/client', () => ({
  supabase: { functions: { invoke: (...args: unknown[]) => invoke(...args) } },
}));
vi.mock('sonner', () => ({
  toast: {
    success: (...a: unknown[]) => toastSuccess(...a),
    error: (...a: unknown[]) => toastError(...a),
  },
}));
vi.mock('@/features/sequences/hooks/useEmailSequences', () => ({
  useEmailSequences: () => ({ data: [], isLoading: false, refetch }),
  useUpdateSequence: () => ({ mutateAsync: vi.fn() }),
  useDeleteSequence: () => ({ mutateAsync: vi.fn() }),
  useCreateSequence: () => ({ mutateAsync: vi.fn() }),
}));
vi.mock('@/components/dashboard/sequences/SequenceCard', () => ({ SequenceCard: () => null }));
vi.mock('@/components/dashboard/sequences/SequenceDetail', () => ({ SequenceDetail: () => null }));
vi.mock('@/components/dashboard/sequences/CreateSequenceDialog', () => ({
  CreateSequenceDialog: () => null,
}));
vi.mock('@/components/dashboard/sequences/SequenceStatsChart', () => ({
  SequenceStatsChart: () => null,
}));
vi.mock('@/components/dashboard/sequences/SequenceWebhookLogs', () => ({
  SequenceWebhookLogs: () => null,
}));

import { SequencesTab } from '@/components/dashboard/SequencesTab';

beforeEach(() => {
  vi.clearAllMocks();
  invoke.mockResolvedValue({ data: { processed: 3 }, error: null });
});

describe('SequencesTab enviar pendentes', () => {
  it('clicar no botão só abre a confirmação, sem chamar process-sequences', () => {
    render(<SequencesTab />);
    fireEvent.click(screen.getByRole('button', { name: /Enviar pendentes/ }));
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(screen.getByText('Enviar etapas pendentes agora?')).toBeInTheDocument();
    expect(
      screen.getByText(
        'Os contatos com etapa vencida nas sequências ativas receberão o e-mail imediatamente.'
      )
    ).toBeInTheDocument();
    expect(invoke).not.toHaveBeenCalled();
  });

  it('Cancelar fecha sem nenhuma chamada', async () => {
    render(<SequencesTab />);
    fireEvent.click(screen.getByRole('button', { name: /Enviar pendentes/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
    expect(invoke).not.toHaveBeenCalled();
  });

  it('Confirmar envia agora chama process-sequences uma vez e avisa', async () => {
    render(<SequencesTab />);
    fireEvent.click(screen.getByRole('button', { name: /Enviar pendentes/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Enviar agora' }));
    await waitFor(() => expect(invoke).toHaveBeenCalledWith('process-sequences'));
    expect(invoke).toHaveBeenCalledTimes(1);
    await waitFor(() =>
      expect(toastSuccess).toHaveBeenCalledWith('Processamento concluído: 3 emails enviados')
    );
  });
});
