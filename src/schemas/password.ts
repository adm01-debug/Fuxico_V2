import { z } from 'zod';

/**
 * Tamanho minimo da senha. Fonte unica: a UI (indicador de forca, cadastro e
 * redefinicao) e a validacao de schema leem daqui. O Supabase Auth aceita
 * senhas menores; esta regra e a do produto.
 */
export const PASSWORD_MIN_LENGTH = 12;

export const passwordPolicySchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `A senha precisa ter no mínimo ${PASSWORD_MIN_LENGTH} caracteres`)
  .regex(/[A-Z]/, 'A senha precisa ter uma letra maiúscula')
  .regex(/[a-z]/, 'A senha precisa ter uma letra minúscula')
  .regex(/\d/, 'A senha precisa ter um número')
  .regex(/[!@#$%^&*(),.?":{}|<>]/, 'A senha precisa ter um caractere especial');

/** Regras exibidas ao usuario, na ordem em que aparecem no indicador. */
export const passwordRequirements: { label: string; test: (p: string) => boolean }[] = [
  {
    label: `Mínimo ${PASSWORD_MIN_LENGTH} caracteres`,
    test: (p) => p.length >= PASSWORD_MIN_LENGTH,
  },
  { label: 'Letra maiúscula', test: (p) => /[A-Z]/.test(p) },
  { label: 'Letra minúscula', test: (p) => /[a-z]/.test(p) },
  { label: 'Número', test: (p) => /\d/.test(p) },
  { label: 'Caractere especial (!@#$%^&*)', test: (p) => /[!@#$%^&*(),.?":{}|<>]/.test(p) },
];
