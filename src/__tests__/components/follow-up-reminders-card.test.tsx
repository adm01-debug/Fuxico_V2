import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

const reminders = Array.from({ length: 12 }, (_, i) => ({
  id: `r${i + 1}`,
  tracking_id: `t${i + 1}`,
  reminder_days: 3,
  recipient_email: `cliente${i + 1}@exemplo.com`,
  subject: `E-mail ${i + 1}`,
  created_at: new Date(Date.now() - 10 * 86_400_000).toISOString(),
}));

const mutateUpdate = vi.fn();
const mutateDelete = vi.fn();

vi.mock('@/hooks/use-follow-up-reminders', () => ({
  useDueReminders: () => ({ data: reminders, isLoading: false }),
  useUpdateReminderStatus: () => ({ mutateAsync: mutateUpdate, isPending: false }),
  useDeleteReminder: () => ({ mutateAsync: mutateDelete, isPending: false }),
}));

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

import FollowUpRemindersCard from '@/components/dashboard/FollowUpRemindersCard';

beforeEach(() => {
  vi.clearAllMocks();
});

describe('FollowUpRemindersCard (E063)', () => {
  it('com 12 lembretes fecha por padrao e mostra a quantidade no cabecalho de uma linha', () => {
    render(<FollowUpRemindersCard />);

    const card = screen.getByTestId('follow-up-reminders');
    expect(card.className).toContain('mx-4');
    expect(card.className).toContain('mt-4');
    expect(card.className).not.toContain(' m-4');

    const header = screen.getByRole('heading', { name: /Lembretes vencidos \(12\)/ });
    expect(header.closest('div')?.className).toContain('h-12');

    const toggle = screen.getByRole('button', { name: 'Ver lembretes' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByTestId('reminder-r1')).not.toBeInTheDocument();
  });

  it('um clique abre a lista com rolagem limitada e o botao muda para Ocultar', () => {
    render(<FollowUpRemindersCard />);

    const toggle = screen.getByRole('button', { name: 'Ver lembretes' });
    fireEvent.click(toggle);

    expect(screen.getByRole('button', { name: 'Ocultar' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(screen.getAllByTestId(/^reminder-r/).length).toBe(12);
    expect(screen.getByText('E-mail 1')).toBeInTheDocument();
    const list = screen.getByTestId('reminder-r1').parentElement;
    expect(list?.className).toContain('max-h-64');
    expect(list?.className).toContain('overflow-y-auto');
  });

  it('um segundo clique recolhe a lista', () => {
    render(<FollowUpRemindersCard />);
    fireEvent.click(screen.getByRole('button', { name: 'Ver lembretes' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar' }));

    expect(screen.getByRole('button', { name: 'Ver lembretes' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
    expect(screen.queryByTestId('reminder-r1')).not.toBeInTheDocument();
  });
});
