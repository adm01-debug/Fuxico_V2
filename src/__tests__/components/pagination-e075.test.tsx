import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { useState } from 'react';
import { Pagination } from '@/components/ui/pagination';

vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

describe('Pagination (E075)', () => {
  it('mostra o intervalo e desabilita Anterior na primeira página', () => {
    render(<Pagination page={1} total={200} onPageChange={vi.fn()} />);
    expect(screen.getByText('1–20 de 200')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Próxima' })).toBeEnabled();
  });

  it('mostra a última página e desabilita Próxima no fim', () => {
    render(<Pagination page={10} total={200} onPageChange={vi.fn()} />);
    expect(screen.getByText('181–200 de 200')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Próxima' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeEnabled();
  });

  it('não aparece quando tudo cabe na primeira página', () => {
    const { container } = render(<Pagination page={1} total={12} onPageChange={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('no limite de 20 itens ainda não aparece', () => {
    const { container } = render(<Pagination page={1} total={20} onPageChange={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('clica Próxima e Anterior alterando o intervalo exibido', () => {
    function Wrapper() {
      const [page, setPage] = useState(1);
      return <Pagination page={page} total={200} onPageChange={setPage} />;
    }
    render(<Wrapper />);
    fireEvent.click(screen.getByRole('button', { name: 'Próxima' }));
    expect(screen.getByText('21–40 de 200')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Anterior' }));
    expect(screen.getByText('1–20 de 200')).toBeInTheDocument();
  });
});
