vi.mock('framer-motion', async () => {
  const React = await vi.importActual<typeof import('react')>('react');
  const motion = new Proxy(
    {},
    {
      get: (_target, tag) =>
        React.forwardRef(function MotionTag(
          props: Record<string, unknown>,
          ref: React.Ref<HTMLElement>
        ) {
          const rest = { ...props };
          delete rest.initial;
          delete rest.animate;
          delete rest.transition;
          return React.createElement(
            String(tag),
            { ...rest, ref },
            props.children as React.ReactNode
          );
        }),
    }
  );
  return { motion };
});

import { render, screen } from '@testing-library/react';
import { MetricCard } from '@/components/dashboard/home/MetricCard';

describe('MetricCard › dica em vez de variação', () => {
  it('mostra a dica em pt-BR sem seta nem "+"', () => {
    const { container } = render(
      <MetricCard title="Aberturas" value="1.234" hint="62,5% de abertura" icon={null} />
    );
    expect(screen.getByText('62,5% de abertura')).toBeInTheDocument();
    const text = container.textContent ?? '';
    expect(text).not.toContain('+');
    expect(text).not.toContain('% de abertura'.replace(' de abertura', '+'));
    expect(
      container.querySelector('svg.lucide-arrow-up-right, svg.lucide-arrow-down-right')
    ).toBeNull();
  });

  it('não mostra dica quando o prop hint é vazio', () => {
    render(<MetricCard title="Aberturas" value="0" hint={undefined} icon={null} />);
    expect(screen.queryByText(/%/)).toBeNull();
  });
});
