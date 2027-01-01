import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';

const mutate = vi.fn();
const mutateAsync = vi.fn();
const createTracking = vi.fn();
const toastSuccess = vi.fn();
const toastError = vi.fn();

const templates = [
  {
    id: 'tpl-1',
    name: 'Boas-vindas',
    subject: 'Olá',
    body: '<p>Veja <a href="https://exemplo.com">nossa oferta</a></p>',
    category: 'Geral',
    usage_count: 2,
  },
];

vi.mock('@/hooks/use-email-templates', () => ({
  useEmailTemplates: () => ({
    templates,
    createTemplate: { mutate, mutateAsync, isPending: false },
    updateTemplate: { mutate, mutateAsync, isPending: false },
    deleteTemplate: { mutate, mutateAsync, isPending: false },
    incrementUsage: { mutate },
  }),
}));
vi.mock('@/features/tracking/lib/tracking-api', () => ({
  createTracking: (...args: unknown[]) => createTracking(...args),
}));
vi.mock('sonner', () => ({
  toast: {
    success: (...a: unknown[]) => toastSuccess(...a),
    error: (...a: unknown[]) => toastError(...a),
  },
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

import { TemplatesTab } from '@/components/dashboard/TemplatesTab';

beforeEach(() => {
  vi.clearAllMocks();
  Object.assign(navigator, {
    clipboard: { writeText: vi.fn().mockResolvedValue(undefined) },
  });
});

const openModal = () => {
  fireEvent.click(screen.getByRole('button', { name: /^Copiar .* com rastreamento$/ }));
  return screen.getByLabelText('E-mail do destinatário');
};

describe('TemplatesTab copiar modelo com rastreamento', () => {
  it('abre um modal em vez de prompt do navegador', () => {
    const promptSpy = vi.spyOn(window, 'prompt');
    render(<TemplatesTab />);
    openModal();
    expect(screen.getByText('Copiar modelo com rastreamento')).toBeInTheDocument();
    expect(promptSpy).not.toHaveBeenCalled();
  });

  it('não habilita o botão sem e-mail válido', () => {
    render(<TemplatesTab />);
    const input = openModal();
    const confirm = screen.getByRole('button', { name: 'Copiar modelo' });
    expect(confirm).toBeDisabled();
    fireEvent.change(input, { target: { value: 'abc' } });
    expect(confirm).toBeDisabled();
    fireEvent.change(input, { target: { value: 'destino@empresa.com' } });
    expect(confirm).toBeEnabled();
  });

  it('mantém o modal aberto com o texto digitado quando falha', async () => {
    createTracking.mockRejectedValueOnce(new Error('sem rede'));
    render(<TemplatesTab />);
    const input = openModal();
    fireEvent.change(input, { target: { value: 'destino@empresa.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Copiar modelo' }));

    await waitFor(() => expect(toastError).toHaveBeenCalled());
    expect(screen.getByText('Copiar modelo com rastreamento')).toBeInTheDocument();
    expect((screen.getByLabelText('E-mail do destinatário') as HTMLInputElement).value).toBe(
      'destino@empresa.com'
    );
    expect(mutate).not.toHaveBeenCalled();
  });

  it('copia com tracking, avisa e fecha no sucesso', async () => {
    createTracking.mockResolvedValueOnce({
      trackingId: 'trk-1',
      wrappedLinks: [{ original: 'https://exemplo.com', linkId: 'lnk-1' }],
    });
    render(<TemplatesTab />);
    const input = openModal();
    fireEvent.change(input, { target: { value: 'destino@empresa.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Copiar modelo' }));

    await waitFor(() => expect(toastSuccess).toHaveBeenCalled());
    expect(toastSuccess.mock.calls[0][0]).toBe('Modelo copiado. Cole no seu e-mail.');
    expect(createTracking).toHaveBeenCalledWith(
      expect.objectContaining({ recipientEmail: 'destino@empresa.com' })
    );
    expect(navigator.clipboard.writeText).toHaveBeenCalled();
    await waitFor(() =>
      expect(screen.queryByText('Copiar modelo com rastreamento')).not.toBeInTheDocument()
    );
    expect(mutate).toHaveBeenCalledWith('tpl-1');
  });
});
