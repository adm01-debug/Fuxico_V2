import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';

const configState = {
  config: {
    enabled: false,
    phone_number: '',
    api_key: '',
    follow_up_delay: 24,
    follow_up_message: '',
    max_retries: 2,
    auto_follow_up: true,
    business_hours_only: true,
  } as Record<string, unknown> | null,
  isLoading: false,
  isUpdating: false,
  updateConfig: vi.fn(),
};

const statsState = {
  data: undefined as Record<string, unknown> | undefined,
  isLoading: false,
  isError: false,
};

vi.mock('@/hooks/use-whatsapp-config', () => ({
  useWhatsAppConfig: () => configState,
}));

vi.mock('@/hooks/use-whatsapp-stats', () => ({
  useWhatsAppStats: () => statsState,
}));

vi.mock('sonner', () => ({
  toast: Object.assign(vi.fn(), {
    success: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
    error: vi.fn(),
  }),
}));

vi.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...rest }: { children?: ReactNode } & Record<string, unknown>) => {
      delete rest.initial;
      delete rest.animate;
      delete rest.transition;
      const clean = rest;
      return <div {...clean}>{children}</div>;
    },
  },
}));

import WhatsAppIntegrationTab from '@/components/dashboard/WhatsAppIntegrationTab';

const LABELS = ['Mensagens Enviadas', 'Entregues', 'Lidas', 'Respondidas'] as const;

function cardText(label: string) {
  return screen.getByLabelText(label).textContent;
}

function setMeasured(values: Partial<Record<(typeof LABELS)[number], number | null>>) {
  statsState.data = {
    messagesSent: values['Mensagens Enviadas'] ?? null,
    delivered: values['Entregues'] ?? null,
    read: values['Lidas'] ?? null,
    replied: values['Respondidas'] ?? null,
    hasMessagingSource: true,
  };
}

beforeEach(() => {
  configState.isLoading = false;
  configState.isUpdating = false;
  statsState.data = undefined;
  statsState.isLoading = false;
  statsState.isError = false;
});

describe('WhatsAppIntegrationTab (E406)', () => {
  it('tabela de mensagens inexistente: os 4 cartoes mostram -- com sem dado, nunca 0', () => {
    statsState.data = {
      messagesSent: null,
      delivered: null,
      read: null,
      replied: null,
      hasMessagingSource: false,
    };

    render(<WhatsAppIntegrationTab />);

    for (const label of LABELS) {
      expect(cardText(label)).toBe('--');
    }
    expect(screen.getAllByText('sem dado')).toHaveLength(4);
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('erro de rede nos contadores mostra -- e nao exibe zero', () => {
    statsState.isError = true;
    statsState.data = {
      messagesSent: null,
      delivered: null,
      read: null,
      replied: null,
      hasMessagingSource: false,
    };

    render(<WhatsAppIntegrationTab />);

    for (const label of LABELS) {
      expect(cardText(label)).toBe('--');
    }
    expect(screen.getAllByText('sem dado')).toHaveLength(4);
  });

  it('carregando mostra reticencias nos contadores (nao mostra 0)', () => {
    statsState.isLoading = true;

    render(<WhatsAppIntegrationTab />);

    for (const label of LABELS) {
      expect(cardText(label)).toBe('…');
    }
    expect(screen.getAllByText('carregando…')).toHaveLength(4);
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('fonte medida com zero lidas mostra 0 como numero medido', () => {
    setMeasured({ 'Mensagens Enviadas': 3, Entregues: 2, Lidas: 0, Respondidas: 1 });

    render(<WhatsAppIntegrationTab />);

    expect(cardText('Mensagens Enviadas')).toBe('3');
    expect(cardText('Entregues')).toBe('2');
    expect(cardText('Lidas')).toBe('0');
    expect(cardText('Respondidas')).toBe('1');
    expect(screen.getAllByText('medido em whatsapp_messages')).toHaveLength(4);
  });

  it('fonte marcada como existente mas contador nulo ainda mostra -- naquele cartao', () => {
    statsState.data = {
      messagesSent: 2,
      delivered: null,
      read: 0,
      replied: null,
      hasMessagingSource: true,
    };

    render(<WhatsAppIntegrationTab />);

    expect(cardText('Mensagens Enviadas')).toBe('2');
    expect(cardText('Entregues')).toBe('--');
    expect(cardText('Lidas')).toBe('0');
    expect(cardText('Respondidas')).toBe('--');
  });
});
