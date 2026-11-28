# Banco de dados — referência para agentes

Ler quando for rodar SQL, criar/aplicar migration, montar Postgres local ou auditar RLS.
Resumo das regras no `AGENTS.md`; aqui está o detalhe. Errar o banco neste repo é fácil: há **três**
project refs diferentes no código.

## Qual é o banco — RESOLVIDO

O projeto oficial é **`xmyvefffgltlrobazrmg`** (nome `Fuxico_V2`, status `ACTIVE_HEALTHY`).

| Fonte | Ref | Situação |
| ----- | --- | -------- |
| `supabase/config.toml:1` | `xmyvefffgltlrobazrmg` | alvo de qualquer comando `supabase` CLI na raiz |
| `public/_redirects` | `xmyvefffgltlrobazrmg` | proxy público de pixel/clique aponta para o ref oficial |
| `chrome-extension/config.js:10` | `xmyvefffgltlrobazrmg` | extensão do Gmail |
| `index.html:51-52` | `xmyvefffgltlrobazrmg` | `preconnect` / `dns-prefetch` |
| `src/integrations/supabase/client.ts:7-8` | via `VITE_SUPABASE_URL` | o front não tem ref hardcoded |

**Os dois refs antigos citados neste documento estão mortos.** Verificado por
`GET /v1/projects/<ref>`: `blopallcxuotfutblkoe` e `npjfwzzapbtcguoupozd` devolvem
**403** — não pertencem mais à conta. Todo o código já aponta para o ref oficial;
não há remanescente para migrar.

### Como rodar SQL (o caminho real)

`POST https://api.supabase.com/v1/projects/xmyvefffgltlrobazrmg/database/query`
com `Authorization: Bearer <SUPABASE_ACCESS_TOKEN>` (token `sbp_...`) e corpo
`{"query":"..."}`. Responde JSON com as linhas. Foi assim que o estado abaixo foi
medido nesta sessão.

## MCP para SQL — não existe para este projeto

Os MCPs Supabase carregados nas sessões são de **outros** projetos
(`pgxfvjmuubtbowutlide`, `doufsxqlfjyuvxuezpln`, `tnnnlkbymytvtqngbbqh`). **Nunca**
rodar `apply_migration`, `execute_sql` de escrita ou `deploy_edge_function` neles a
partir deste repo. Use a Management API acima ou o CLI.

Existe ainda `supabase/functions/mcp-query/`, um proxy `service_role` para um Worker
Cloudflare (`MCP_SECRET` nas edges). `scripts/seed-via-mcp.py:11` tem a URL desse
Worker **com um segmento-segredo em claro no path** — não reutilize em resposta,
log ou PR.

## Estado do schema (medido no banco ao vivo)

| O que | Valor | Evidência |
| ----- | ----- | --------- |
| Tabelas | **136** (inclui partições filhas) | `select tablename from pg_tables where schemaname='public'` |
| Tabelas sem RLS | **0** | `... and not rowsecurity` retornou 0 linhas |
| Migrations | **229** `.sql` | `ls supabase/migrations/*.sql \| wc -l` |
| Testes de RLS | **9** arquivos pgTAP | `supabase/tests/rls/*.test.sql` |
| Seed oficial | **não existe** (`supabase/seed.sql` ausente) | seeds avulsos em `scripts/seed-*` |

`src/integrations/supabase/types.ts` é **gerado** (`supabase gen types`) pelo
workflow `supabase-codegen.yml`. Esse workflow **falha todos os dias** (ver
`docs/agentes/github-ci.md`; correção na PR #146), então os tipos no repo podem
estar atrasados em relação ao banco.

Tabelas particionadas aparecem com sufixo `_default` (`audit_logs_default`,
`login_attempts_default`, `rate_limit_logs_default`, `security_events_default`,
`tracking_events_default`, `webhook_logs_default`) — a partição `_default` é parte
do schema, não tabela órfã. Há cobertura de RLS específica para partições em
`supabase/tests/rls/partition-rls-coverage.test.sql`.
## Regras de migration

1. **Ordem obrigatória: arquivo → PR → merge em `main` → deploy do código → apply.** Nunca DDL a partir
   de branch aberta. `REVOKE`, `DROP`, rename ou mudança de contrato de função usada pelo front/edges:
   nunca antes do deploy do código correspondente.
2. **Versão sem colisão:** antes de criar arquivo, no mesmo turno: `ls supabase/migrations | tail`, e busca
   de PRs abertas tocando `supabase/migrations/` (`github_graphql`). A maioria dos nomes é
   `<timestamp>_<uuid>.sql` (herança do Lovable); arquivo novo escrito à mão usa
   `<AAAAMMDDHHMMSS>_<slug_descritivo>.sql`, como `20251219171600_rls_security_update.sql`.
3. Migration destrutiva, rotação de chave ou mudança de `service_role`: **só com o dono**.
4. Toda tabela nova nasce com **RLS habilitado + policy explícita + GRANT explícito** e com caso em
   `supabase/tests/rls/` — `all-tables-coverage.test.sql` e `policy-conformance.test.sql` existem
   justamente para pegar tabela sem policy. **Nenhum workflow roda esses testes hoje** (`supabase test db`
   não aparece em `.github/`): rodar é manual, e a falta de CI não dispensa o teste.
5. Não existe ledger próprio nem guard de drift neste repo (não há `scripts/db-audit/`): a verdade é o
   banco ao vivo. Confirme o estado real por `pg_get_functiondef` / `pg_indexes` / `pg_policies` antes de
   afirmar que algo foi aplicado.

## Edge functions e autorização

**52 funções** em `supabase/functions/` (52 diretórios, 52 blocos `[functions.*]` em
`supabase/config.toml`), **todas com `verify_jwt = false`**. Não há verificação de JWT na borda: cada
função precisa validar sozinha. Os módulos compartilhados que fazem isso estão em
`supabase/functions/_shared/` (20 arquivos): `security-middleware.ts`, `ip-whitelist.ts`, `cron-auth.ts`,
`rate-limit.ts`, `cors.ts`, `security-headers.ts`, `url-validator.ts`, `schemas.ts` (Zod),
`html-sanitizer.ts`, `llm-sanitizer.ts`, `circuit-breaker.ts`, `domain-verification.ts`,
`email-audit.ts`, `signatures.ts`, `env.ts`, `logger.ts`, `otel.ts`, `tracking-inject.ts` e dois arquivos
de teste (`email-audit_test.ts`, `signatures_test.ts`).

### Como o IP whitelist é aplicado (dois wrappers, não um)

`_shared/security-middleware.ts` exporta dois wrappers e **22 das 52 funções usam `protectedHandler`**,
que é quem chama `validateIPAccess`:

| Wrapper            | Aplica IP whitelist | Uso                                                     |
| ------------------ | ------------------- | ------------------------------------------------------- |
| `protectedHandler` | sim                 | funções de usuário final e administrativas (22 funções) |
| `publicHandler`    | não                 | tracking, unsubscribe, webhook de entrada (11 funções)  |

`validateIPAccess` **só bloqueia requisição anônima**: se o header `Authorization` trouxer um Bearer
token, ela deixa passar e a checagem de JWT/role acontece dentro da função. Isso é intencional — a
whitelist padrão é `127.0.0.1`/`::1`, e aplicá-la a todo request derrubaria o dashboard para qualquer
usuário real (ver o comentário em `ip-whitelist.ts`).

As demais 19 funções não usam os wrappers porque têm autorização própria e mais forte: `admin-rpc`
(JWT + `has_role`), `mcp-query`, `dsar-export`, `refresh-stats`, `gmail-auth`, `get-tracking-history`,
`generate-followup`, `suggest-subject`, `send-slack-notification` (JWT via `auth.getUser`),
`webhook-sequences` (`SEQUENCE_WEBHOOK_SECRET`), e as de cron (`verifyCronRequest`: `alert-dispatcher`,
`ab-test-dispatch`, `process-sequences`, `process-scheduled-reports`, `webhook-retry-worker`,
`cold-archive-verifier`).

**Variável de ambiente:** o código lê **`ALLOWED_IPS`** (`ip-whitelist.ts:25`), não `WHITELISTED_IPS`.
Configurar o nome errado no painel não tem efeito nenhum — a lista cai no default só-loopback.

Função nova **sem** `security-middleware`/`ip-whitelist` e sem uma dessas checagens próprias fica aberta
na internet. Públicas por design (documentado no cabeçalho de cada arquivo): `track-pixel`, `track-link`,
`track-beacon`, `track-document`, `track-standalone-link`, `unsubscribe`, `vote-poll`, `webhook-dispatch`,
`zapier-webhook`, `get-config`.

Funções com `service_role` que **precisam** de checagem de papel: `admin-rpc` (valida JWT + `has_role`
antes de chamar `admin_*`), `mcp-query`, `refresh-stats`, `ab-test-dispatch` (cron), `process-sequences`,
`process-scheduled-reports` (`CRON_SECRET` ou admin), `webhook-retry-worker`, `cold-archive-verifier`.

## Ambiente local

- O front sem `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY` não sobe: `createClient` recebe
  `undefined` (`src/integrations/supabase/client.ts:13`). **Não há desvio para Supabase local** neste repo
  (nenhuma variável `*_LOCAL_*`): o `npm run dev` aponta para o que estiver no `.env`, inclusive produção.
- `.env.example` documenta `VITE_SUPABASE_ANON_KEY`, que **o código não lê** — ver a divergência em
  `docs/agentes/vercel-deploy.md`.
- Teste de comportamento de banco: Postgres descartável. Nunca "testar" escrevendo em produção.
