import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';

const reminders = Array.from({ length: 12 }, (_, i) => ({
  id: `r${i + 1}`,
  user_id: 'u1',
  tracking_id: `t${i + 1}`,
  reminder_days: 3,
  status: 'pending',
  reminded_at: null,
  created_at: new Date(Date.now() - 10 * 86_400_000).toISOString(),
  updated_at: new Date(Date.now() - 10 * 86_400_000).toISOString(),
  recipient_email: `cliente${i + 1}@exemplo.com`,
  subject: `E-mail ${i + 1}`,
  email_created_at: new Date(Date.now() - 10 * 86_400_000).toISOString(),
  days_since_sent: 10,
}));

const mutateUpdate = vi.fn();
const mutateDelete = vi.fn();
const mutateCreate = vi.fn();

vi.mock('@/hooks/use-follow-up-reminders', () => ({
  useFollowUpReminders: () => ({ data: reminders, isLoading: false }),
  useDueReminders: () => ({ data: reminders, isLoading: false }),
  useCreateReminder: () => ({ mutateAsync: mutateCreate, isPending: false }),
  useUpdateReminderStatus: () => ({ mutateAsync: mutateUpdate, isPending: false }),
  useDeleteReminder: () => ({ mutateAsync: mutateDelete, isPending: false }),
}));
vi.mock('@/features/tracking/hooks/use-tracking', () => ({
  useTrackedEmails: () => ({ data: [], isLoading: false }),
}));
vi.mock('@/components/dashboard/AIFollowUpDialog', () => ({ AIFollowUpDialog: () => null }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import FollowUpTab from '@/components/dashboard/FollowUpTab';

beforeEach(() => {
  vi.clearAllMocks();
});

describe('FollowUpTab (E064)', () => {
  it('mostra faixa única de alerta com botão Ver vencidos e sem sino pulsante', () => {
    const { container } = render(<FollowUpTab />);
    expect(screen.getByRole('region', { name: 'FollowUpTab' })).toBeInTheDocument();
    expect(screen.getByText(/12 emails precisam de acompanhamento!/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ver vencidos' })).toBeInTheDocument();
    expect(container.innerHTML).toContain('grid grid-cols-3 gap-4');
    expect(container.innerHTML).toContain('border-destructive/30');
    expect(container.innerHTML).toContain('px-4 py-3');
    expect(container.innerHTML).toContain('p-4 pt-0');
    expect(container.innerHTML).not.toContain('animate-pulse');
  });

  it('Ver vencidos lista todos os 12 vencidos e 1 botão primário no conteúdo', () => {
    const { container } = render(<FollowUpTab />);
    fireEvent.click(screen.getByRole('button', { name: 'Ver vencidos' }));
    const rows = container.querySelectorAll('tbody tr');
    expect(rows.length).toBe(12);
    expect(screen.getAllByText('Vencido').length).toBeGreaterThanOrEqual(12);
    const primary = container.querySelectorAll('.bg-primary');
    expect(primary.length).toBe(1);
  });
});
