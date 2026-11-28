# FUXICO - MELHORIAS PENDENTES v4

> Status: **HISTORICO - SUPERADO**
> Documento original descrevia um repo com 405 arquivos, 56 testes, 25 edges e
> 42 migrations (commit `69a85e96`). Ultima remedicao: estado atual do repo.
>
> Este arquivo e mantido por rastreabilidade. **Nao use como lista de tarefas.**
> As 8 pendencias listadas na secao original foram remedidas uma a uma e todas
> estao implementadas (tabela abaixo). O que sobra de trabalho real esta nos
> planos v5/v7 e nas PRs abertas do GitHub.

---

## Pendencia original x estado real medido

| #   | Pendencia do v4                          | Estado real                                                  | Evidencia                                                                                    |
| --- | ---------------------------------------- | ------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| 1   | Webhook retry com backoff exponencial    | **Implementado**, com jitter de +-10% e cap de 10s           | `supabase/functions/webhook-dispatch/index.ts:29-62` (`calculateDelay`, `cryptoRandomFloat`) |
| 2   | APM / performance monitoring real        | **Implementado**: Sentry + Web Vitals (CLS/LCP/INP/FCP/TTFB) | `src/lib/sentry.ts`, `src/lib/web-vitals.ts`; inicializados em `src/main.tsx:5,6,10,50`      |
| 3   | Testes de integracao para edge functions | **21 arquivos** `index_test.ts` sobre 52 edges               | `supabase/functions/*/index_test.ts`                                                         |
| 4   | Mode Toggle component standalone         | **Implementado**                                             | `src/components/ui/mode-toggle.tsx` (`ModeToggle`, `ThemeToggleSimple`)                      |
| 5   | Logging estruturado para Deno            | **Implementado**                                             | `supabase/functions/_shared/logger.ts` (`LogLevel`, `LogEntry`, JSON por linha)              |
| 6   | ADRs de arquitetura                      | **8 ADRs**                                                   | `docs/adr/001-*.md` a `docs/adr/007-*.md` + template                                         |
| 7   | Changelog automatico                     | **Implementado**                                             | `CHANGELOG.md`                                                                               |
| 8   | Bundle size monitoring em CI             | **Implementado**                                             | `.github/workflows/bundle-size.yml` + job no `ci.yml:136-170`                                |

### Workers de webhook em producao

Verificado via `supabase functions list`: `webhook-dispatch` (v7),
`webhook-retry-worker` (v8), `webhook-sequences` (v6) e `zapier-webhook` (v10),
todos com status **ACTIVE**. O backoff nao e apenas codigo local: esta deployado.

---

## O que mudou no repo desde o v4

| Metrica                | v4  | Hoje                                         |
| ---------------------- | --- | -------------------------------------------- |
| Edge Functions         | 25  | **52**                                       |
| Migrations SQL         | 42  | **230**                                      |
| Arquivos de teste      | 56  | **86 arquivos** (medido em 28/11/2026)       |
| Componentes `.tsx`     | -   | **230** (62 em `ui/`)                        |
| Scripts `package.json` | -   | **17** (inclui `typecheck` e `seed:staging`) |

---

## Onde esta o estado real hoje

- `docs/agentes/mapa-repo.md` - mapa atualizado do repositorio.
- `docs/agentes/banco.md` - schema, RLS, funcoes e triggers.
- `docs/agentes/regras-dominio.md` - regras de negocio.
- `docs/FUXICO-MELHORIAS-PENDENTES-PLANO-v5.md` e
  `docs/FUXICO-PLANO-IMPLEMENTACAO-v7.md` - versoes posteriores, tambem
  marcadas como superadas.
- Pendencias vigentes: issues e PRs abertas no GitHub.
