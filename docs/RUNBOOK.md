# FUXICO - Runbook de Operacoes

> Revisado em 28/11/2026 medindo o que existe de fato. O documento anterior descrevia uma stack
> que o produto nao usa: Lovable como plataforma de deploy, Nginx, Sentry e um endpoint `/health`
> em `fuxico.app`. Nada disso esta em producao.

## O que realmente roda

| Camada         | Onde                              | Como verificar                                     |
| -------------- | --------------------------------- | -------------------------------------------------- |
| Frontend       | Vercel (`fuxico-v2.vercel.app`)   | `curl -I https://fuxico-v2.vercel.app/`            |
| Edge Functions | Supabase (`xmyvefffgltlrobazrmg`) | dashboard Supabase > Edge Functions                |
| Banco          | Supabase `xmyvefffgltlrobazrmg`   | dashboard Supabase > Database                      |
| Agendamentos   | `pg_cron` no banco (31 jobs)      | `select * from cron.job`, view `admin_cron_status` |

Nao ha Nginx, Redis, Docker Swarm nem Traefik em producao. O `docker-compose.yml` do repo existe
mas **nenhum workflow faz deploy por ele** — e ambiente de desenvolvimento local.

## Aplicacao fora do ar

1. `curl -I https://fuxico-v2.vercel.app/` — 200 significa frontend no ar.
2. `https://status.supabase.com` — se o Supabase estiver em incidente, nada a fazer alem de esperar.
3. Vercel > projeto `fuxico-v2 > Deployments` — se o ultimo deploy falhou, promover o anterior para
   producao. Ver `ROLLBACK.md`.

**Nao existe endpoint `/health`.** `curl https://fuxico-v2.vercel.app/health` devolve o HTML do SPA
(200, mas nao e health check). Para saber se o app esta de pe, use a raiz e verifique o conteudo.

## Latencia alta

1. Supabase > Reports > Query Performance — ver as queries lentas.
2. `select * from admin_slow_queries();` — view do proprio banco sobre `pg_stat_statements`.
3. Se a lentidao for no dashboard, verificar se `email_stats_mv` esta atualizada:
   ```sql
   select pg_relation_is_scannable('public.email_stats_mv'::regclass);
   ```
   Refresh manual: `select refresh_email_stats_mv();` (usa `CONCURRENTLY` com fallback).
4. `select * from admin_ops_dashboard();` — visao consolidada (tem `statement_timeout` de 5s desde
   28/11/2026, para nao segurar a connection).

## Jobs agendados falhando

```sql
-- falhas recentes
select * from public.cron_job_failures order by failed_at desc limit 20;

-- status consolidado
select * from public.admin_cron_status;

-- reprocessar uma falha
select public.admin_replay_cron_failure('<failure_id>');
```

O cron `fuxico-monitor-cron-jobs` (`*/30`) ja grava falhas nessa tabela.

## Alertas

**Nao existe canal de alerta configurado.** `alert_dispatch_log` tem 364 linhas `skipped` e 5 `sent`;
`alert-dispatcher/index.ts:102-111` grava `skipped` quando nao ha webhook. Nos ultimos 30 dias houve
**107 eventos `high`** e 32 `medium` em `security_events` — ninguem foi avisado.

Ver `AUDITORIA-BACKEND-SR-2026-07.md` (F-07). E a maior lacuna operacional do sistema hoje.

## Observabilidade de erro

`src/lib/sentry.ts` **nao e o SDK do Sentry**. O comentario do proprio arquivo diz "Sentry-like
interface for when real Sentry is not available": `@sentry/*` nao esta no `package.json` e nada e
enviado a lugar nenhum. `initSentry()` existe e e chamado em `App.tsx:63`, mas sem DSN real.

Para ver erro de producao hoje: Vercel > Logs e Supabase > Logs (Edge Functions e Postgres).

## Manutencao

### Semanal

- [ ] Revisar PRs do Dependabot
- [ ] `select * from public.cron_job_failures where failed_at > now() - interval '7 days';`
- [ ] Conferir `admin_system_health_score()` (so `service_role`)

### Mensal

- [ ] `select run_retention_cleanup();` roda automaticamente; conferir `cron.job_run_details`
- [ ] Verificar uso de disco das particoes mais antigas

### Trimestral

- [ ] Rotacionar `SUPABASE_SERVICE_ROLE_KEY`
- [ ] Revisar `docs/OWASP-ASVS-L2-CHECKLIST.md`
- [ ] Auditoria de policies RLS (`pgTAP supabase/tests/all-tables-coverage.test.sql`)

## Secrets

Os 8 secrets configurados nas Edge Functions:

```
SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY,
SUPABASE_PUBLISHABLE_KEYS, SUPABASE_SECRET_KEYS, SUPABASE_DB_URL,
SUPABASE_JWKS, APP_URL
```

**Nao existe** `LOVABLE_API_KEY` nem `CRON_SECRET` em producao. Os dois foram removidos do codigo
porque os guards que os usavam nunca eram avaliados (`cleanup-security-data/index.ts:44`,
`process-scheduled-reports/index.ts:16`).

Rotacao: a `SERVICE_ROLE_KEY` e a `SECRET_KEY` sao as que importam. As demais sao derivadas.
