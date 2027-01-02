import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import type { Mock } from 'vitest';
import { EmailTable } from '@/components/dashboard/EmailTable';
import type { TrackedEmailWithStats } from '@/features/tracking/hooks/use-tracking';
import type { EmailDetailResponse } from '@/features/tracking/lib/tracking-api';

const useTrackedEmailsMock = vi.fn();
const useEmailDetailMock = vi.fn();

vi.mock('@/features/tracking/hooks/use-tracking', () => ({
  useTrackedEmails: (filters: unknown) => useTrackedEmailsMock(filters),
  useEmailDetail: (trackingId: string) => useEmailDetailMock(trackingId),
}));

vi.mock('@/hooks/use-follow-up-reminders', () => ({
  usePendingReminders: () => ({ data: [] }),
  useCreateReminder: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useDueReminders: () => ({ data: [], isLoading: false }),
  useUpdateReminderStatus: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useDeleteReminder: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

vi.mock('@/hooks/use-saved-filters', () => ({
  useSavedFilters: () => ({
    filters: [],
    defaultFilter: null,
    isLoading: false,
    saveFilter: vi.fn(),
    deleteFilter: vi.fn(),
    setDefault: vi.fn(),
    isSaving: false,
    isDeleting: false,
  }),
}));

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn(), info: vi.fn() } }));

function email(id: string, overrides: Partial<TrackedEmailWithStats> = {}): TrackedEmailWithStats {
  return {
    id,
    tracking_id: id,
    recipient_email: `${id}@exemplo.com`,
    subject: `Assunto ${id}`,
    sender_email: 'remetente@exemplo.com',
    created_at: '2026-12-20T10:00:00.000Z',
    metadata: null,
    delivery_status: 'delivered',
    bounce_type: null,
    bounce_reason: null,
    bounce_detected_at: null,
    user_id: 'user-1',
    open_count: 0,
    click_count: 0,
    unique_opens: 0,
    first_opened_at: null,
    last_opened_at: null,
    total_link_clicks: 0,
    unique_links_clicked: 0,
    total_count: 3,
    ...overrides,
  };
}

function detail(id: string, overrides: Partial<EmailDetailResponse> = {}): EmailDetailResponse {
  return {
    email: {
      trackingId: id,
      recipientEmail: `${id}@exemplo.com`,
      subject: `Assunto ${id}`,
      createdAt: '2026-12-20T10:00:00.000Z',
      deliveryStatus: 'delivered',
    },
    summary: { opens: 1, selfOpens: 0, firstOpenAt: null, lastOpenAt: null, clicks: 0 },
    links: [],
    timeline: [],
    ...overrides,
  };
}

function listResult(result: Record<string, unknown>) {
  (useTrackedEmailsMock as Mock).mockReturnValue({
    data: undefined,
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
    ...result,
  });
}

function detailResult(result: Record<string, unknown>) {
  (useEmailDetailMock as Mock).mockReturnValue({
    data: undefined,
    isLoading: false,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
    ...result,
  });
}

const three = [email('trk-a'), email('trk-b'), email('trk-c')];

describe('EmailTable (E420) — lista, detalhe, fechamento e erro de consulta', () => {
  beforeEach(() => {
    useTrackedEmailsMock.mockReset();
    useEmailDetailMock.mockReset();
    detailResult({ data: undefined });
  });

  it('abre o detalhe do e-mail clicado (o do meio da lista)', () => {
    listResult({ data: three });
    detailResult({ data: detail('trk-b') });
    render(<EmailTable />);

    fireEvent.click(screen.getByRole('button', { name: /trk-b@exemplo\.com/i }));

    const dialog = screen.getByRole('dialog', { name: 'Detalhe do rastreamento' });
    expect(within(dialog).getAllByText('Assunto trk-b').length).toBeGreaterThan(0);
    expect(within(dialog).getAllByText('trk-b@exemplo.com').length).toBeGreaterThan(0);
    expect(useEmailDetailMock).toHaveBeenCalledWith('trk-b');
  });

  function openDetail() {
    listResult({ data: three });
    detailResult({ data: detail('trk-a') });
    render(<EmailTable />);
    fireEvent.click(screen.getByRole('button', { name: /trk-a@exemplo\.com/i }));
    return screen.getByRole('dialog', { name: 'Detalhe do rastreamento' });
  }

  it('fecha o detalhe pelo X', () => {
    const dialog = openDetail();
    fireEvent.click(within(dialog).getByRole('button', { name: /close/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('fecha o detalhe pelo Esc', () => {
    const dialog = openDetail();
    fireEvent.keyDown(dialog, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('fecha o detalhe pelo botão Fechar', () => {
    const dialog = openDetail();
    fireEvent.click(within(dialog).getByRole('button', { name: /^fechar$/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('consulta com falha mostra mensagem e Tentar de novo, sem lista vazia nem zero', () => {
    listResult({ isError: true });
    render(<EmailTable />);

    expect(screen.getByRole('button', { name: /tentar de novo/i })).toBeInTheDocument();
    expect(screen.queryByText(/Nenhum e-?mail rastreado/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/0\s+e-?mails?/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: 'Lista de emails rastreados' })
    ).not.toBeInTheDocument();
  });

  it('Tentar de novo refaz a consulta e mostra os dados quando ela volta bem', () => {
    const refetch = vi.fn();
    listResult({ isError: true, refetch });
    const { rerender } = render(<EmailTable />);

    fireEvent.click(screen.getByRole('button', { name: /tentar de novo/i }));
    expect(refetch).toHaveBeenCalledTimes(1);

    listResult({ data: three, isError: false, refetch });
    rerender(<EmailTable />);

    expect(screen.queryByText(/tentar de novo/i)).not.toBeInTheDocument();
    expect(screen.getByText('trk-b@exemplo.com')).toBeInTheDocument();
  });

  it('falha persistente mantém erro e botão, sem zero', () => {
    const refetch = vi.fn();
    listResult({ isError: true, refetch });
    render(<EmailTable />);

    fireEvent.click(screen.getByRole('button', { name: /tentar de novo/i }));
    expect(refetch).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: /tentar de novo/i })).toBeInTheDocument();
    expect(screen.queryByText(/Nenhum e-?mail rastreado/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/0\/0/)).not.toBeInTheDocument();
  });

  it('sucesso sem itens mostra o vazio legítimo, sem mensagem de falha', () => {
    listResult({ data: [] });
    render(<EmailTable />);

    expect(screen.getByText('Nenhum email rastreado')).toBeInTheDocument();
    expect(screen.queryByText(/Não foi possível carregar/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /tentar de novo/i })).not.toBeInTheDocument();
  });

  it('abre o primeiro e o último item, inclusive com campo opcional ausente', () => {
    listResult({
      data: [
        email('trk-first', { subject: null }),
        email('trk-b'),
        email('trk-last', { bounce_type: null }),
      ],
    });
    detailResult({
      data: detail('trk-first', { email: { ...detail('trk-first').email, subject: null } }),
    });
    render(<EmailTable />);
    const lastButton = screen.getByRole('button', { name: /trk-last@exemplo\.com/i });

    fireEvent.click(screen.getByRole('button', { name: /trk-first@exemplo\.com/i }));
    const firstDialog = screen.getByRole('dialog', { name: 'Detalhe do rastreamento' });
    expect(within(firstDialog).getAllByText('trk-first@exemplo.com').length).toBeGreaterThan(0);
    expect(useEmailDetailMock).toHaveBeenLastCalledWith('trk-first');

    fireEvent.click(within(firstDialog).getByRole('button', { name: /^fechar$/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    detailResult({ data: detail('trk-last') });
    fireEvent.click(lastButton);
    const lastDialog = screen.getByRole('dialog', { name: 'Detalhe do rastreamento' });
    expect(within(lastDialog).getAllByText('Assunto trk-last').length).toBeGreaterThan(0);
    expect(useEmailDetailMock).toHaveBeenLastCalledWith('trk-last');
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });

  it('acesso negado aparece como falha visível, sem zero e sem dado indevido', () => {
    listResult({
      data: undefined,
      isError: true,
      error: { code: '42501', message: 'permission denied' },
    });
    render(<EmailTable />);

    expect(screen.getByRole('button', { name: /tentar de novo/i })).toBeInTheDocument();
    expect(screen.queryByText(/Nenhum/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('region', { name: 'Lista de emails rastreados' })
    ).not.toBeInTheDocument();
  });

  it('abrir, fechar e abrir outro mostra o item atual, em uma só janela; repetir o clique mantém o atual', () => {
    listResult({ data: three });
    detailResult({ data: detail('trk-a') });
    render(<EmailTable />);
    const btnA = screen.getByRole('button', { name: /trk-a@exemplo\.com/i });
    const btnC = screen.getByRole('button', { name: /trk-c@exemplo\.com/i });

    fireEvent.click(btnA);
    const dialogA = screen.getByRole('dialog', { name: 'Detalhe do rastreamento' });
    expect(within(dialogA).getAllByText('Assunto trk-a').length).toBeGreaterThan(0);
    fireEvent.click(within(dialogA).getByRole('button', { name: /close/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    detailResult({ data: detail('trk-c') });
    fireEvent.click(btnC);
    const dialogC = screen.getByRole('dialog', { name: 'Detalhe do rastreamento' });
    expect(within(dialogC).getAllByText('Assunto trk-c').length).toBeGreaterThan(0);
    fireEvent.click(btnC);
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(useEmailDetailMock).toHaveBeenLastCalledWith('trk-c');
  });

  it('abrir A e logo B: a janela única passa a mostrar B', () => {
    listResult({ data: three });
    detailResult({ data: detail('trk-a') });
    const { rerender } = render(<EmailTable />);
    const btnA = screen.getByRole('button', { name: /trk-a@exemplo\.com/i });
    const btnB = screen.getByRole('button', { name: /trk-b@exemplo\.com/i });

    fireEvent.click(btnA);
    expect(within(screen.getByRole('dialog')).getAllByText('Assunto trk-a').length).toBeGreaterThan(
      0
    );
    fireEvent.click(btnB);

    detailResult({ data: detail('trk-b') });
    rerender(<EmailTable />);

    expect(useEmailDetailMock).toHaveBeenLastCalledWith('trk-b');
    const dialog = screen.getByRole('dialog', { name: 'Detalhe do rastreamento' });
    expect(within(dialog).getAllByText('Assunto trk-b').length).toBeGreaterThan(0);
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
  });

  it('filtros continuam visíveis durante o carregamento', () => {
    listResult({ isLoading: true });
    render(<EmailTable />);

    expect(screen.getByRole('button', { name: /Ordenar resultados/i })).toBeInTheDocument();
    expect(screen.queryByText(/Nenhum email rastreado/i)).not.toBeInTheDocument();
  });
});

describe('EmailTable (E660) — enviado só com envio comprovado', () => {
  beforeEach(() => {
    useTrackedEmailsMock.mockReset();
    useEmailDetailMock.mockReset();
    detailResult({ data: undefined });
  });

  it('lista marca como não enviado o que está pendente ou falhou', () => {
    listResult({
      data: [
        email('trk-a', { delivery_status: 'pending' }),
        email('trk-b', { delivery_status: 'failed' }),
        email('trk-c', { delivery_status: 'sent' }),
      ],
    });
    render(<EmailTable />);

    expect(screen.getAllByText('Não enviado')).toHaveLength(2);
    expect(screen.getAllByText('Enviado')).toHaveLength(1);
  });

  it('detalhe de pendente sem abertura diz "Registrado em", não "Enviado em"', () => {
    listResult({ data: [email('trk-a', { delivery_status: 'pending' })] });
    const pendente = detail('trk-a');
    detailResult({
      data: {
        ...pendente,
        email: { ...pendente.email, deliveryStatus: 'pending' },
        summary: { ...pendente.summary, opens: 0 },
      },
    });
    render(<EmailTable />);
    fireEvent.click(screen.getByRole('button', { name: /trk-a@exemplo\.com/i }));

    const dialog = screen.getByRole('dialog', { name: 'Detalhe do rastreamento' });
    expect(within(dialog).getByText(/Registrado em/)).toBeInTheDocument();
    expect(within(dialog).queryByText(/Enviado em/)).not.toBeInTheDocument();
    expect(within(dialog).getByText('Não enviado')).toBeInTheDocument();
  });
});
