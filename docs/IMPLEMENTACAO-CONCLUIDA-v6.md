# FUXICO — Implementacao "Concluida" v6: o que se confirmou

> Revisado em 28/11/2026. Este documento declarava conclusao. Abaixo, o que sobreviveu a medicao no
> codigo e no banco de producao.

## O que existe de fato

| Item                            | Estado medido                                                | Evidencia                                                                 |
| ------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------- |
| IP whitelist nas Edge Functions | Existe e e chamado por toda funcao via middleware            | `_shared/ip-whitelist.ts`, chamado em `_shared/security-middleware.ts:27` |
| Rate limit                      | Existe em `_shared/rate-limit.ts` + tabela `rate_limit_logs` | migrations + `pg_cron` de limpeza                                         |
| Security headers nas edges      | Existe, com CSP sem `unsafe-inline`                          | `_shared/security-headers.ts:15`                                          |
| Security headers na pagina      | Existe                                                       | `vercel.json` (5 headers, verificados com `curl -I` em 28/11/2026)        |
| Retencao de dados               | Completa, com 8 jobs `pg_cron` e execucao diaria confirmada  | ADR-007                                                                   |
| RLS em todas as tabelas         | 136 tabelas base, nenhuma sem RLS                            | `supabase/tests/rls/all-tables-coverage.test.sql`                         |

## O que o documento antigo afirmava e nao se sustenta

| Afirmacao                | Realidade                                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| "100% concluido"         | Faltam as dividas listadas em `AUDITORIA-BACKEND-SR-2026-07.md` (F-07 sem canal de alerta, Zod em 15 das 52 edges) |
| Cobertura de testes alta | 10,46% real; o gate do `vitest.config.ts` trava em 4%                                                              |
| pgTAP rodando na CI      | A extensao `pgtap` **nao esta instalada** no projeto; os 9 testes nunca rodaram                                    |

## Como ler os documentos v4..v8

`FUXICO-MELHORIAS-PENDENTES-v4.md`, `FUXICO-MELHORIAS-PENDENTES-PLANO-v5.md`,
`IMPLEMENTACAO-CONCLUIDA-v6.md` e `IMPLEMENTACAO-COMPLETA-v8.md` sao **historico de execucao de
sessoes anteriores**, nao descricao do estado atual. Para o estado atual use `AUDITORIA-FINAL-v2.md` e
`AUDITORIA-BACKEND-SR-2026-07.md`.
