import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ContactHistoryDialog } from '@/components/dashboard/ContactHistoryDialog';
import { isSendProven } from '@/features/tracking/lib/send-proof';

const rows = vi.hoisted(() => ({ emails: [] as unknown[], events: [] as unknown[] }));

vi.mock('@/integrations/supabase/client', () => {
  const consulta = (dados: () => unknown[]) => {
    const q = {
      select: () => q,
      eq: () => q,
      in: () => q,
      order: () => Promise.resolve({ data: dados(), error: null }),
    };
    return q;
  };
  return {
    supabase: {
      auth: { getUser: () => Promise.resolve({ data: { user: { id: 'user-1' } } }) },
      from: (tabela: string) =>
        consulta(() => (tabela === 'tracked_emails' ? rows.emails : rows.events)),
    },
  };
});

const registro = (id: string, delivery_status: string) => ({
  id,
  tracking_id: id,
  subject: `Assunto ${id}`,
  created_at: '2026-12-20T10:00:00.000Z',
  delivery_status,
});

const abrir = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ContactHistoryDialog email="contato@exemplo.com" open onOpenChange={() => {}} />
    </QueryClientProvider>
  );

describe('E660: enviado só com envio comprovado', () => {
  beforeEach(() => {
    rows.emails = [];
    rows.events = [];
  });

  it('pendente, falha e vazio não contam como enviado', () => {
    for (const status of ['pending', 'failed', 'rejected', 'deferred', '', null, undefined]) {
      expect(isSendProven(status)).toBe(false);
    }
    for (const status of ['sent', 'delivered', 'bounced']) {
      expect(isSendProven(status)).toBe(true);
    }
    expect(isSendProven('pending', 1)).toBe(true);
  });

  it('histórico do contato não chama de enviado o registro pendente', async () => {
    rows.emails = [registro('a', 'pending')];
    abrir();
    await waitFor(() => expect(screen.getByText('Email não enviado')).toBeInTheDocument());
    expect(screen.queryByText('Email Enviado')).not.toBeInTheDocument();
  });

  it('abertura do próprio remetente não comprova envio', async () => {
    rows.emails = [registro('a', 'pending')];
    rows.events = [
      {
        id: 'ev',
        tracking_id: 'a',
        event_type: 'open',
        created_at: '2026-12-20T11:00:00.000Z',
        is_self_open: true,
      },
    ];
    abrir();
    await waitFor(() => expect(screen.getByText('Email não enviado')).toBeInTheDocument());
  });

  it('registro entregue continua como enviado', async () => {
    rows.emails = [registro('a', 'delivered')];
    abrir();
    await waitFor(() => expect(screen.getByText('Email Enviado')).toBeInTheDocument());
    expect(screen.queryByText('Email não enviado')).not.toBeInTheDocument();
  });
});
