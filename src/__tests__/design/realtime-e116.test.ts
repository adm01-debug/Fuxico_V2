import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const src = fs.readFileSync(
  path.resolve(__dirname, '../../components/dashboard/RealtimeAnalyticsTab.tsx'),
  'utf-8'
);

describe('E116 - sinais de conexão do Tempo Real', () => {
  it('não usa animação sem fim nem selo LIVE nas métricas', () => {
    expect(src).not.toMatch(/repeat:\s*Infinity/);
    expect(src).not.toMatch(/\bLIVE\b/);
  });

  it('tem um único selo de estado com os três textos e o aviso de reconexão', () => {
    expect(src).toContain("'Ao vivo'");
    expect(src).toContain("'Sem conexão'");
    expect(src).toContain("'Pausado'");
    expect(src).toContain('Os eventos voltam quando a conexão for refeita');
    expect(src).toContain('bg-success/10 text-success-strong');
    expect(src).toContain('bg-destructive/10 text-destructive-strong');
    expect(src).not.toContain('Conectado');
    expect(src).not.toContain('Desconectado');
  });

  it('o botão alterna Pausar/Retomar e a queda de devoluções é verde', () => {
    expect(src).toContain("'Retomar'");
    expect(src).toContain('metric.change < 0');
  });
});
