# FUXICO - Auditoria do repositorio: estado medido

> Reescrito em 28/11/2026. A versao anterior se chamava "AUDITORIA COMPLETA" e concluia
> "100% CONFORME", afirmando **28/28 edge functions com Zod + Logger + Testes**. Isso nunca foi
> verdade, nem na epoca. Todos os numeros abaixo foram medidos no commit atual.

## Metricas

| Metrica | Doc antigo (26/12/2025) | Medido agora |
| --- | --- | --- |
| Arquivos rastreados | 622 | **939** |
| Pastas | 74 | **140** |
| Edge Functions | 28 | **52** |
| Hooks | 55 | **56** |
| Componentes `dashboard/` | 57 | **57** |
| Migrations SQL | 47 | **229** |
| Arquivos de teste em `src/__tests__` | 209 | **85** |
| Testes E2E | 5 | **5** |
| Paginas | 5 (dizia "5") | **20** |
| Arquivos em `src/lib` | 35 | **16** |
| Chrome Extension | 13 | **13** |

A contagem de "209 arquivos de teste" nao existe hoje nem existiu — `src/__tests__` tem **85**
arquivos `.test.ts(x)`.

## Edge Functions: a tabela "28/28 com tudo" era falsa

| Capability | Doc antigo | Medido (52 edges) |
| --- | --- | --- |
| Validacao com Zod / `_shared/schemas.ts` | "28/28" | **37 de 52** |
| Logger estruturado | "28/28" | **21 de 52** |
| `index_test.ts` | "28/28" | **21 de 52** |

As 15 edges **sem** validacao de schema, por nome:
`ab-test-dispatch`, `admin-rpc`, `alert-dispatcher`, `cleanup-security-data`,
`cold-archive-verifier`, `dsar-export`, `get-tracking-history`, `gmail-auth`, `mcp-query`,
`process-scheduled-reports`, `process-sequences`, `refresh-stats`, `simulate-tracking-e2e`,
`webhook-retry-worker`, `webhook-sequences`.

Das 15, **12 nao sao chamadas por browser** (workers de cron, OAuth server-side, MCP com secret
proprio) — o que reduz o risco real. As que merecem atencao sao `dsar-export` (recebe pedido LGPD do
titular) e `admin-rpc` (executa RPCs administrativas).

### Shared utilities

O doc afirmava `cors.ts`, `rate-limit.ts`, `schemas.ts` e `security-headers.ts` com "✅ + teste".
Realidade em `supabase/functions/_shared/`:

| Arquivo | Existe | Tem teste |
| --- | --- | --- |
| `cors.ts` | sim | **nao** |
| `logger.ts` | sim | **nao** |
| `rate-limit.ts` | sim | **nao** |
| `schemas.ts` | sim | **nao** |
| `security-headers.ts` | sim | **nao** |
| `security-middleware.ts` | sim | **nao** |
| `ip-whitelist.ts` | sim | **nao** |
| `email-audit.ts` | sim | **sim** (nao citado pelo doc) |
| `signatures.ts` | sim | **sim** (nao citado pelo doc) |

Ou seja: dos 7 utilitarios citados como testados, **nenhum tem teste**. Os dois que tem teste sao
justamente os que o documento nao menciona.

## Estrutura: o que o doc inventou

O doc listava `src/lib/crm/` com "10 arquivos (Adapters CRM)". **`src/lib/crm/` nao existe**, e
nenhum arquivo de integracao CRM esta no repositorio (ver `CRUD-IMPROVEMENTS.md` e
`IMPLEMENTACAO-MELHORIAS.md`, que tambem descreviam essa integracao como pronta).

O doc tambem apontava para o repositorio `adm01-debug/fuxico`; o correto e
`adm01-debug/Fuxico_V2`.

## O que de fato esta conforme

- Chrome Extension: 13 arquivos, manifest V3 — confirmado.
- CI/CD: 12 workflows em `.github/workflows/`.
- Docker: `Dockerfile` e `docker-compose.yml` presentes.
- Configs (`package.json`, `tsconfig.json`, `vite.config.ts`, `vitest.config.ts`,
  `playwright.config.ts`, `eslint.config.js`, `tailwind.config.ts`): todos presentes.
- Banco: 136 tabelas em producao, **0 sem RLS** (medido via Management API).

## Conclusao honesta

O repositorio esta em bom estado estrutural, mas **nao estava em 100%** quando este doc foi escrito,
e hoje a lacuna real e:

1. **Cobertura de testes**: 10,46% de linhas. Esse e o item que a auditoria antiga mais disfarcou.
2. **Logger ausente em 31 edges** e **Zod ausente em 15**: e a diferenca entre o "100% conforme"
   anunciado e o codigo.
3. **Zero teste nos utilitarios compartilhados**: `cors.ts` e `rate-limit.ts` sao usados por 35
   funcoes e nao tem uma unica assercao.