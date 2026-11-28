# FUXICO — Arquitetura

> Revisado em 28/11/2026 com as contagens medidas no repositorio e no banco de producao
> (`xmyvefffgltlrobazrmg`). Os numeros anteriores deste documento eram de um estagio muito
> inicial do projeto e estavam errados por ordem de grandeza.

## Visao geral

```
Chrome Extension (Gmail)  ──┐
                            ├──▶  Supabase Edge Functions (Deno, 52)  ──▶  PostgreSQL 17.6 (136 tabelas, RLS)
React Dashboard (Vite)    ──┘                    │
                                                 ├──▶  Realtime subscriptions
                                                 └──▶  pg_cron (31 jobs) ──▶ materialized view
```

## Frontend (React 18 + Vite + TypeScript)

| Camada              | Caminho                      | Arquivos                    |
| ------------------- | ---------------------------- | --------------------------- |
| Pages               | `src/pages/`                 | **20**                      |
| Hooks customizados  | `src/hooks/`                 | **56**                      |
| Componentes         | `src/components/`            | **230** `.tsx`              |
| shadcn/ui           | `src/components/ui/`         | **62**                      |
| Utilitarios         | `src/lib/`                   | **16**                      |
| Integracao Supabase | `src/integrations/supabase/` | cliente + `types.ts` gerado |

Os numeros antigos (5 pages, 13 hooks, 78 componentes) vinham de um snapshot do inicio do projeto.

## Backend (Supabase Edge Functions)

**52** funcoes em `supabase/functions/`, todas `index.ts` com handler `Deno.serve`.

| Funcao               | Proposito                       | Auth                      |
| -------------------- | ------------------------------- | ------------------------- |
| `create-tracking`    | Cria o registro de rastreamento | JWT                       |
| `get-tracking-stats` | Estatisticas agregadas          | JWT                       |
| `track-pixel`        | Registra abertura de e-mail     | Publica (proposital)      |
| `track-link`         | Registra clique em link         | Publica                   |
| `webhook-dispatch`   | Webhooks de saida               | JWT ou secret             |
| `bitrix24-sync`      | Integracao CRM                  | JWT                       |
| ...                  | mais 46                         | ver `supabase/functions/` |

**22 das 52** usam `protectedHandler` de `_shared/security-middleware.ts`. As outras 30 usam outro
esquema (JWT direto, `x-mcp-secret`, `service_role` server-to-server, ou sao publicas por design —
`track-pixel`, `track-link`, `unsubscribe`, `track-document`).

**37 das 52** validam entrada com Zod (`_shared/schemas.ts` ou `*.zod.ts` ao lado da funcao).

## Banco de dados (PostgreSQL 17.6)

**136 tabelas** no schema `public`, **0 sem RLS**.

- **352 particoes** declarativas (mensais) em tabelas append-only.
- **312 indices** em tabelas base + particoes (584 no total do schema).
- **21 tabelas** com coluna `version` para optimistic locking.
- `email_stats_mv`: materialized view agregando `tracked_emails` x `tracking_events`, com indice
  UNIQUE e refresh `CONCURRENTLY`.
- **31 cron jobs** ativos, incluindo particionamento futuro, retention e refresh da MV.

Detalhamento por dominio: `DATABASE_ER_DIAGRAM.md`.

## Camadas de seguranca

1. **Rede**: CORS restrito a `APP_URL` (desde 28/11/2026, PR #152 — antes 7 edges devolviam `*`),
   rate limiting, CSP sem `unsafe-inline`.
2. **Autenticacao**: JWT do Supabase Auth, MFA/TOTP em `mfa_settings`, passkeys em `webauthn_credentials`.
3. **Autorizacao**: RLS em 100% das tabelas + 44 de 45 funcoes `admin_*` restritas a `service_role`.
4. **Validacao**: Zod nas edges; constraints CHECK e EXCLUDE no banco.
5. **Anti-SSRF**: `_shared/url-validator.ts` bloqueia IPs privados, `localhost` e metadata endpoints.
6. **Monitoramento**: `security_events`, `audit_logs` particionado, `cron_job_failures`.
   **Sem canal de alerta configurado** — ver `AUDITORIA-BACKEND-SR-2026-07.md`, F-07.

## Fluxo de rastreamento de e-mail

1. A extensao Chrome intercepta o envio no Gmail.
2. Chama `create-tracking`, que grava em `tracked_emails` e devolve o `tracking_id`.
3. O HTML do e-mail recebe o pixel e tem os links reescritos para `track-link`.
4. O destinatario abre → o pixel dispara `track-pixel` → linha em `tracking_events`.
5. Clicar num link → `track-link` → `link_click_events` → redireciona para o destino original.
6. O dashboard atualiza por Realtime; `email_stats_mv` e recalculada pelo cron.

## Fluxo de rastreamento de documento

1. Upload do documento → `create-watermarked-pdf` gera o PDF marcado.
2. `track-document` serve o arquivo e registra a visualizacao.
3. Eventos (visualizacao, scroll, tempo) vao para `document_events`.
4. Consolidacao no dashboard.
