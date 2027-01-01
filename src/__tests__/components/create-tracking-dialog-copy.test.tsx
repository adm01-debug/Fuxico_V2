import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const mutateAsync = vi.fn();
const writeText = vi.fn();
const toastSuccess = vi.fn();
const toastError = vi.fn();

const response = {
  success: true,
  trackingId: 'trk-abc',
  pixelUrl: 'https://exemplo.com/pixel/trk-abc',
  pixelHtml: '<img src="https://exemplo.com/pixel/trk-abc" width="1" height="1" />',
  wrappedLinks: [
    { original: 'https://exemplo.com/oferta', wrapped: 'https://exemplo.com/r/1', linkId: 'l1' },
  ],
};

vi.mock('@/features/tracking/lib/tracking-api', () => ({
  createTracking: (...args: unknown[]) => mutateAsync(...args),
}));
vi.mock('sonner', () => ({
  toast: {
    success: (...a: unknown[]) => toastSuccess(...a),
    error: (...a: unknown[]) => toastError(...a),
  },
}));
vi.mock('@/hooks/use-user-preferences', () => ({
  useUserPreferences: () => ({ preferences: { auto_reminder_enabled: false } }),
}));
vi.mock('@/hooks/use-follow-up-reminders', () => ({
  useCreateReminder: () => ({ mutate: vi.fn() }),
}));
vi.mock('@/hooks/use-unsaved-changes', () => ({
  useUnsavedChanges: () => ({
    isBlocked: false,
    confirmClose: (cb?: () => void) => {
      cb?.();
      return true;
    },
    discard: vi.fn(),
    keepEditing: vi.fn(),
  }),
}));
vi.mock('@/components/navigation/UnsavedChangesDialog', () => ({
  UnsavedChangesDialog: () => null,
}));

import { CreateTrackingDialog } from '@/components/dashboard/CreateTrackingDialog';

function renderCreated() {
  mutateAsync.mockResolvedValue(response);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <CreateTrackingDialog open onOpenChange={vi.fn()} />
    </QueryClientProvider>
  );
  fireEvent.change(screen.getByLabelText(/Email do Destinat/), {
    target: { value: 'cliente@exemplo.com' },
  });
  fireEvent.click(screen.getByText('Criar Rastreamento', { selector: 'button[type="submit"]' }));
}

function primaryButtons() {
  return screen.getAllByRole('button').filter((b) => /\bbg-primary\b/.test(b.className));
}

describe('CreateTrackingDialog — resultado (E122)', () => {
  beforeEach(() => {
    mutateAsync.mockReset();
    writeText.mockReset();
    toastSuccess.mockReset();
    toastError.mockReset();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
  });

  it('mostra Copiar pixel como única ação primária e copia com confirmação', async () => {
    writeText.mockResolvedValue(undefined);
    renderCreated();

    await screen.findByLabelText('ID do rastreamento');
    const copyPixel = primaryButtons()[0];
    const close = screen.getByRole('button', { name: 'Fechar' });
    expect(close.className).not.toContain('bg-primary');
    expect(copyPixel.className).toContain('bg-primary');

    const primaries = primaryButtons();
    expect(primaries).toHaveLength(1);
    expect(primaries[0]).toHaveTextContent('Copiar pixel');
    expect(primaries[0]).toBe(copyPixel);

    // acessibilidade: todo botão do modal tem nome acessível
    for (const b of screen.getAllByRole('button')) {
      expect((b.getAttribute('aria-label') || b.textContent || '').trim()).not.toBe('');
    }
    expect(screen.getByRole('button', { name: 'Copiar ID do rastreamento' })).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Copiar link https://exemplo.com/oferta' })
    ).toBeTruthy();

    // ordem: Pixel antes de Links, ID por último
    const labels = screen.getAllByText(/Código do pixel|Links Rastreados|ID do rastreamento/);
    expect(labels.map((l) => l.textContent)).toEqual([
      'Código do pixel',
      'Links Rastreados',
      'ID do rastreamento',
    ]);

    fireEvent.click(copyPixel);
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(response.pixelHtml));
    expect(await screen.findByText('Copiado')).toBeTruthy();
    expect(toastSuccess).toHaveBeenCalledWith('Copiado');
  });

  it('trata falha ao copiar com orientação em texto', async () => {
    writeText.mockRejectedValue(new Error('negado'));
    renderCreated();

    await screen.findByLabelText('ID do rastreamento');
    const copyPixel = primaryButtons()[0];
    fireEvent.click(copyPixel);

    await waitFor(() =>
      expect(toastError).toHaveBeenCalledWith(
        'Não foi possível copiar. Selecione o texto e use Ctrl+C.'
      )
    );
    expect(toastSuccess).not.toHaveBeenCalledWith('Copiado');
  });
});
