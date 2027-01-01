import { format, formatDistanceToNow, isValid } from 'date-fns';
import { ptBR } from 'date-fns/locale';

/**
 * Utilitários de formatação e validação para dados brasileiros.
 * Cobre CPF, CNPJ, telefone e CEP com máscaras e checagem de dígitos.
 */

const onlyDigits = (v: string) => v.replace(/\D+/g, '');

// ---------- CPF ----------
export const maskCPF = (v: string) => {
  const d = onlyDigits(v).slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
};

export const isValidCPF = (input: string): boolean => {
  const cpf = onlyDigits(input);
  if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;
  const calc = (base: string, factor: number) => {
    let sum = 0;
    for (let i = 0; i < base.length; i++) sum += Number(base[i]) * (factor - i);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };
  const d1 = calc(cpf.slice(0, 9), 10);
  const d2 = calc(cpf.slice(0, 10), 11);
  return d1 === Number(cpf[9]) && d2 === Number(cpf[10]);
};

// ---------- CNPJ ----------
export const maskCNPJ = (v: string) => {
  const d = onlyDigits(v).slice(0, 14);
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
};

export const isValidCNPJ = (input: string): boolean => {
  const cnpj = onlyDigits(input);
  if (cnpj.length !== 14 || /^(\d)\1+$/.test(cnpj)) return false;
  const weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const calc = (base: string, weights: number[]) => {
    let sum = 0;
    for (let i = 0; i < weights.length; i++) sum += Number(base[i]) * weights[i];
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };
  const d1 = calc(cnpj.slice(0, 12), weights1);
  const d2 = calc(cnpj.slice(0, 13), weights2);
  return d1 === Number(cnpj[12]) && d2 === Number(cnpj[13]);
};

// ---------- Telefone BR ----------
export const maskPhoneBR = (v: string) => {
  const d = onlyDigits(v).slice(0, 11);
  if (d.length <= 10) {
    return d.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d{1,4})$/, '$1-$2');
  }
  return d.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d{1,4})$/, '$1-$2');
};

export const isValidPhoneBR = (input: string): boolean => {
  const d = onlyDigits(input);
  return d.length === 10 || d.length === 11;
};

// ---------- CEP ----------
export const maskCEP = (v: string) =>
  onlyDigits(v)
    .slice(0, 8)
    .replace(/^(\d{5})(\d)/, '$1-$2');

export const isValidCEP = (input: string): boolean => onlyDigits(input).length === 8;

// ---------- Moeda BRL ----------
export const formatBRL = (value: number): string =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number.isFinite(value) ? value : 0);

// ---------- Percentual pt-BR ----------
export const pct = (value: number): string =>
  `${(Number.isFinite(value) ? value : 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`;

// ---------- Números, percentuais e plural ----------
export const formatNumber = (value: number | null | undefined): string =>
  Number.isFinite(value as number) ? Number(value).toLocaleString('pt-BR') : '0';

export const formatPercent = (value: number | null | undefined, digits = 1): string =>
  `${(Number.isFinite(value as number) ? Number(value) : 0).toLocaleString('pt-BR', { maximumFractionDigits: digits })}%`;

export const formatBytes = (bytes: number | null | undefined): string => {
  if (bytes === null || bytes === undefined || !Number.isFinite(bytes)) return '0 B';
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${formatNumber(bytes)} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let value = bytes / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) { value /= 1024; i++; }
  return `${value.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} ${units[i]}`;
};

export const plural = (value: number, one: string, many: string): string =>
  value === 1 ? one : many;

// ---------- Datas e horas pt-BR (padr?o ?nico) ----------
type DateInput = string | number | Date | null | undefined;

const toDate = (value: DateInput): Date | null => {
  if (value === null || value === undefined || value === '') return null;
  const d = value instanceof Date ? value : new Date(value);
  return isValid(d) ? d : null;
};

export const formatDate = (value: DateInput): string => {
  const d = toDate(value);
  return d ? format(d, 'dd/MM/yyyy', { locale: ptBR }) : '?';
};

export const formatTime = (value: DateInput): string => {
  const d = toDate(value);
  return d ? format(d, 'HH:mm', { locale: ptBR }) : '?';
};

export const formatDateTime = (value: DateInput): string => {
  const d = toDate(value);
  return d ? format(d, 'dd/MM/yyyy HH:mm', { locale: ptBR }) : '?';
};

export const formatRelative = (value: DateInput): string => {
  const d = toDate(value);
  return d ? formatDistanceToNow(d, { addSuffix: true, locale: ptBR }) : '?';
};
