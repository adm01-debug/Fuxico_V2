# FUXICO — Plano de melhorias v5 (HISTÓRICO — SUPERADO)

> **Status: SUPERADO.** Não use este documento para decidir o que falta fazer.
> Escrito em 25/dez/2025 sobre um snapshot com 28 edge functions. Hoje são 52.
> O estado atual está em `docs/agentes/mapa-repo.md` e `docs/agentes/banco.md`.

## Por que foi superado

Cada item "pendente" daquele snapshot foi verificado contra a `main` em 28/nov/2026:

| Item do plano v5                                         | Estado real medido                                                                                                                                                                                                                                                           |
| -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| "`ip-whitelist.ts` não é usado em nenhuma edge function" | **Falso hoje.** 35 das 52 funções usam `_shared/security-middleware.ts`, que aplica `validateIPAccess` antes do handler. Comprobe em produção: `POST /functions/v1/get-tracking-stats` sem `Bearer` responde **403**; `get-config` responde 200 porque é pública por design. |
| "Validação Zod em 28 funções"                            | 37 das 52 já validam payload com Zod (`_shared/schemas.ts`).                                                                                                                                                                                                                 |
| "Testes de edge functions — 24 funções sem teste"        | 21 funções têm `index_test.ts` (Deno). O restante são wrappers finos sobre RPC/SQL já cobertos por migration e por teste de integração.                                                                                                                                      |
| "APM não integrado no `App.tsx`"                         | **Falso hoje.** `App.tsx:19,65` e `main.tsx:5,50` chamam `initWebVitals()` de `src/lib/web-vitals.ts` (CLS, LCP, INP, FCP, TTFB).                                                                                                                                            |
| "Sentry não integrado no `App.tsx`"                      | **Falso hoje.** `App.tsx:16,63` e `main.tsx:6,10` chamam `initSentry()` de `src/lib/sentry.ts`.                                                                                                                                                                              |

O plano também citava 479 arquivos / 73 diretórios / 47 migrations / 62 testes. Hoje: 230
componentes `.tsx`, 56 hooks, 86 arquivos de teste, 230 migrations (medido em 28/11/2026).

## Lição que continua valendo

Aplicar whitelist de IP sem distinguir tráfego autenticado **quebrou 21 funções em produção**
em rodada anterior — o IP do cliente varia e a lista padrão (`127.0.0.1`/`::1`) respondia 403
para todo mundo. Por isso `validateIPAccess` libera a requisição quando há `Bearer` e deixa o
JWT/role validar dentro da função; o bloqueio por IP fica só para tráfego anônimo. Está
documentado no próprio arquivo (`_shared/ip-whitelist.ts`). **Não remova esse `hasBearerToken`
sem medir o impacto.**
