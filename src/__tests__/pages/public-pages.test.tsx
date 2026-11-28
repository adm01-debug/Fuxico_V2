import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

import { ThemeProvider } from '@/lib/theme';
import NotFound from '@/pages/NotFound';
import Privacy from '@/pages/Privacy';
import Pricing from '@/pages/Pricing';

vi.mock('@/lib/logger', () => ({
  log: { error: vi.fn(), warn: vi.fn(), info: vi.fn(), debug: vi.fn() },
}));

vi.mock('framer-motion', () => ({
  motion: new Proxy(
    {},
    {
      get:
        () =>
        ({ children }: { children?: React.ReactNode }) => <>{children}</>,
    }
  ),
  AnimatePresence: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
}));

const renderAt = (path: string) =>
  render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/404" element={<NotFound />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/pricing" element={<Pricing />} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>
  );

describe('NotFound', () => {
  beforeEach(() => vi.clearAllMocks());

  it('mostra o codigo 404 e um caminho de volta para a home', () => {
    renderAt('/404');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('404');
    expect(screen.getByText(/page not found/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /return to home/i })).toHaveAttribute('href', '/');
  });

  it('registra a rota inexistente no log, para diagnostico', async () => {
    const { log } = await import('@/lib/logger');
    renderAt('/404');
    expect(log.error).toHaveBeenCalledWith(expect.stringContaining('404'), expect.any(String));
  });
});

describe('Privacy', () => {
  it('renderiza a politica sob a LGPD', () => {
    renderAt('/privacy');
    expect(
      screen.getByRole('heading', { level: 1, name: /pol[ií]tica de privacidade/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/LGPD/i).length).toBeGreaterThan(0);
  });
});

describe('Pricing', () => {
  it('lista os planos com seus precos', () => {
    renderAt('/pricing');
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(screen.getAllByRole('heading').length).toBeGreaterThan(1);
  });
});
