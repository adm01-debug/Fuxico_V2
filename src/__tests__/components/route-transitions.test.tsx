import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

const scrollTo = vi.fn();

function PushTo({ to }: { to: string }) {
  const navigate = useNavigate();
  useEffect(() => {
    if (to) navigate(to);
  }, [navigate, to]);
  return null;
}

import { RouteTransitions } from '@/components/navigation/RouteTransitions';

describe('RouteTransitions (scroll ao trocar de rota)', () => {
  beforeEach(() => {
    scrollTo.mockReset();
    Object.defineProperty(window, 'scrollTo', { value: scrollTo, writable: true });
  });

  it('sobe para o topo ao navegar (PUSH)', () => {
    render(
      <MemoryRouter initialEntries={['/a']}>
        <PushTo to="/b" />
        <RouteTransitions>
          <Routes>
            <Route path="/a" element={<div>Página A</div>} />
            <Route path="/b" element={<div>Página B</div>} />
          </Routes>
        </RouteTransitions>
      </MemoryRouter>
    );
    expect(screen.getByText('Página B')).toBeTruthy();
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('não força topo preservando rolagem ao voltar no histórico (POP)', () => {
    render(
      <MemoryRouter initialEntries={['/a', '/b']} initialIndex={1}>
        <PushTo to="" />
        <RouteTransitions>
          <Routes>
            <Route path="/a" element={<div>Página A</div>} />
            <Route path="/b" element={<div>Página B</div>} />
          </Routes>
        </RouteTransitions>
      </MemoryRouter>
    );
    expect(screen.getByText('Página B')).toBeTruthy();
    expect(scrollTo).not.toHaveBeenCalled();
  });
});
