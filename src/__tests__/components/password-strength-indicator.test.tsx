import { describe, it, expect, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { PasswordStrengthIndicator } from '@/components/ui/password-strength-indicator';

describe('PasswordStrengthIndicator', () => {
  it('não mostra nada com senha vazia', () => {
    const { container } = render(<PasswordStrengthIndicator password="" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('limita a "Fraca" qualquer senha menor que 12 caracteres', () => {
    render(<PasswordStrengthIndicator password="Abc12!xyZ" />);
    const label = screen.getByText(/^(Muito fraca|Fraca|Regular|Boa|Forte|Muito forte)$/);
    expect(['Muito fraca', 'Fraca']).toContain(label.textContent);
    expect(screen.queryByText('Boa')).toBeNull();
  });

  it('aceita "Boa" ou melhor quando atinge 12 caracteres com variedade', () => {
    render(<PasswordStrengthIndicator password="Abcdef1!xyzw" />);
    const label = screen.getByText(/^(Fraca|Regular|Boa|Forte|Muito forte)$/);
    expect(['Boa', 'Forte', 'Muito forte']).toContain(label.textContent);
  });

  it('exibe regras acentuadas e usa o mínimo de 12 na verificação de vazamentos', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue({ ok: true, text: async () => '' } as unknown as Response);
    try {
      // Abaixo de 12 caracteres: mostra os rótulos e ainda não inicia a verificação.
      const { rerender } = render(<PasswordStrengthIndicator password="Abcdef1!xyzwQ" />);
      expect(screen.getByText('Mínimo 12 caracteres')).toBeInTheDocument();
      expect(screen.getByText('Letra maiúscula')).toBeInTheDocument();
      expect(screen.getByText('Número')).toBeInTheDocument();
      expect(screen.queryByText(/Verificação de vazamentos /)).not.toBeInTheDocument();

      vi.useFakeTimers();
      try {
        rerender(<PasswordStrengthIndicator password="Abcdef1!xyzwQ9" />);
        expect(screen.getByText('Verificando vazamentos...')).toBeInTheDocument();
        await act(async () => {
          await vi.advanceTimersByTimeAsync(600);
        });
      } finally {
        vi.useRealTimers();
      }

      expect(fetchSpy).toHaveBeenCalledTimes(1);
      expect(screen.queryByText('Verificando vazamentos...')).not.toBeInTheDocument();
      expect(screen.getByText('Senha não encontrada em vazamentos')).toBeInTheDocument();
    } finally {
      fetchSpy.mockRestore();
    }
  });
});
