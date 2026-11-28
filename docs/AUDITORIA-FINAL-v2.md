# FUXICO - Auditoria v2: o que foi verificado e o que era alegacao

> Reescrito em 28/11/2026. A versao anterior dizia "100% VERIFICADO via API GitHub" e apresentava
> tabelas com check em todas as celulas. Varias dessas celulas sao falsas. Tudo abaixo foi medido
> no commit atual, lendo arquivo por arquivo e o banco de producao.

## Metricas

| Metrica | v2 antiga | Medido |
| --- | --- | --- |
| Arquivos | 643 | **939** |
| Diretorios | 74 | **140** |
| Edge Functions | 28 | **52** |
| Hooks | 55 | **56** |
| Componentes `dashboard/` | 57 | **57** (confere) |
| Migrations | 47 | **229** |
| Arquivos de teste | "227+" | **85** em `src/__tests__` + **5** em `e2e/` |

## Edge Functions: as colunas "test", "Zod", "Logger", "IP Whitelist" e "Rate Limit"

A tabela antiga marcava ✅ em todas as linhas para as 28 funcoes que existiam. Medicao nas 52 atuais:

| Capability | v2 antiga | Medido |
| --- | --- | --- |
| `index_test.ts` | "28/28 ✅" | **21 de 52** |
| Zod / `_shared/schemas.ts` | "28/28 ✅" | **37 de 52** |
| Logger estruturado | "28/28 ✅" | **21 de 52** |
| IP whitelist / rate limit | "28/28 ✅" | **35 de 52** usam `_shared/security-middleware.ts` (que aplica os dois) |

Importante sobre IP whitelist: ela **nao bloqueia trafego autenticado**. `validateIPAccess`
(`_shared/ip-whitelist.ts:53-54`) libera na hora se a requisicao tiver `Authorization: Bearer`.
O bloqueio por IP so vale para trafego anonimo. Detalhe em `IP-SECURITY.md`.

## Shared utilities: a coluna "+ test" era falsa

A v2 marcava `cors.ts + test`, `rate-limit.ts + test`, `schemas.ts + test`,
`security-headers.ts + test`. Realidade: **nenhum dos 7 utilitarios citados tem teste**. Os unicos
arquivos de teste em `_shared/` sao `email-audit_test.ts` e `signatures_test.ts`, que o documento nao
menciona.

## Testes frontend

| Categoria | v2 antiga | Medido |
| --- | --- | --- |
| Hooks | 54 | **21** |
| Componentes | 94 | **5** |
| Lib/Utils | 33 | **9** |
| Pages | 5 | **1** |
| E2E | 5 | **5** (confere) |
| TOTAL | "191" | **41** |

## Pages: "5/5 + test" — o app tem 20 paginas

A v2 listava 5 paginas (`Auth`, `Dashboard`, `Index`, `NotFound`, `Settings`) e afirmava teste em
todas. O app tem **20 paginas** em `src/pages/`. Das 20, **8 sao importadas por algum teste**
(`Auth`, `Dashboard`, `Index`, `NotFound`, `Pricing`, `Privacy`, `Security`, `Settings`).

Duas dessas 8 (`Pricing` e `Privacy`) passaram a ter teste em 28/11/2026 — a v2 nao podia estar certa
sobre elas. As outras 12 paginas (`ForgotPassword`, `ResetPassword`, `VerifyEmail`, `TrackingAnalytics`
e demais) **nao tem nenhum teste**.

## Scripts do package.json: 15/15

Conferido: existem **16** scripts — `build`, `build:dev`, `clean`, `dev`, `format`, `format:check`,
`lint`, `lint-staged`, `prepare`, `preview`, `test`, `test:coverage`, `test:e2e`, `test:unit`,
`test:watch`, `typecheck`. A lista antiga estava correta; so cresceu.

## Integracoes no App.tsx: 4 de 5, nao 5 de 5

| Item | v2 antiga | Real |
| --- | --- | --- |
| Sentry | ✅ | **sim** — `App.tsx:16` (`initSentry`) |
| APM | ✅ | **sim** — `App.tsx:17` (`initTracing` do `lib/otel`) |
| Analytics | ✅ | **sim** — `App.tsx:19` (`initWebVitals`) |
| ErrorBoundary | ✅ | **sim** — `App.tsx:9` |
| Feature Flags | ✅ "em App.tsx" | **funciona, mas nao esta no App.tsx**: `use-feature-flags.ts`, `FeatureFlagsTab.tsx`, `DashboardLayout.tsx`, `DashboardSidebar.tsx` |

Feature flags estao implementadas e em uso dentro do dashboard; a afirmacao "integrada ao App.tsx" e
que esta errada.

## Configuracoes: 8/8

Conferido — todos os 8 arquivos existem, incluindo `.env.example` (atualizado nas PRs recentes).

## Repositorio

A v2 apontava para `https://github.com/adm01-debug/fuxico`. O correto e
`https://github.com/adm01-debug/Fuxico_V2`.

## Resumo

| Afirmacao da v2 | Situacao |
| --- | --- |
| Metrica de arquivos/migrations | desatualizada (639 -> 939, 47 -> 229) |
| "28/28 com Zod, logger, teste, IP, rate limit" | **falsa** — 37, 21, 21, 35 de 52 |
| "7/7 shared utilities com teste" | **falsa** — zero dos 7 citados tem teste |
| "191 arquivos de teste" | **falsa** — 41 no front + 5 E2E |
| "5/5 pages com teste" | **falsa** — 8 de 20 |
| "15/15 scripts" | correta |
| "Feature flags no App.tsx" | **imprecisa** — estao no dashboard |
| Repositorio `adm01-debug/fuxico` | **errado** — e `adm01-debug/Fuxico_V2` |