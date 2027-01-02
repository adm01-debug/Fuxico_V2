import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { toast } from 'sonner';
import SequencesTab from '@/components/dashboard/SequencesTab';

const invoke = vi.hoisted(() => vi.fn());

vi.mock('@/integrations/supabase/client', () => ({
  supabase: { functions: { invoke } },
}));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));
vi.mock('@/features/sequences/hooks/useEmailSequences', () => ({
  useEmailSequences: () => ({ data: [], isLoading: false, refetch: vi.fn() }),
  useUpdateSequence: () => ({ mutateAsync: vi.fn() }),
  useDeleteSequence: () => ({ mutateAsync: vi.fn() }),
  useCreateSequence: () => ({ mutateAsync: vi.fn() }),
}));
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

describe('SequencesTab (E660) — aviso do processamento', () => {
  beforeEach(() => vi.clearAllMocks());

  it('não diz que enviou quando nada foi enviado', async () => {
    invoke.mockResolvedValue({ data: { processed: 3, sent: 0 }, error: null });
    render(<SequencesTab />);
    fireEvent.click(screen.getByRole('button', { name: /processar/i }));

    await waitFor(() =>
      expect(toast.info).toHaveBeenCalledWith(
        'Processamento concluído: 3 passos processados, nenhum email enviado'
      )
    );
    expect(toast.success).not.toHaveBeenCalled();
  });
});
