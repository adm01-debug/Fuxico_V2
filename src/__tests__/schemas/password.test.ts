import { describe, expect, it } from 'vitest';
import {
  PASSWORD_MIN_LENGTH,
  passwordPolicySchema,
  passwordRequirements,
} from '@/schemas/password';

describe('politica de senha', () => {
  it('exige no minimo 12 caracteres', () => {
    expect(PASSWORD_MIN_LENGTH).toBe(12);
    expect(passwordPolicySchema.safeParse('Abcdef1!xyz').success).toBe(false);
    expect(passwordPolicySchema.safeParse('Abcdef1!xyzw').success).toBe(true);
  });

  it('senha de 8 caracteres completa nao passa mais', () => {
    expect(passwordPolicySchema.safeParse('Abcdef1!').success).toBe(false);
  });

  it('rejeita quando falta cada classe de caractere', () => {
    expect(passwordPolicySchema.safeParse('abcdefghij1!').success).toBe(false);
    expect(passwordPolicySchema.safeParse('ABCDEFGHIJ1!').success).toBe(false);
    expect(passwordPolicySchema.safeParse('Abcdefghijk!').success).toBe(false);
    expect(passwordPolicySchema.safeParse('Abcdefghij12').success).toBe(false);
  });

  it('as regras exibidas na UI batem com o schema', () => {
    const valida = 'Abcdefghij1!';
    expect(passwordRequirements.every((r) => r.test(valida))).toBe(true);
    expect(passwordPolicySchema.safeParse(valida).success).toBe(true);
  });
});
