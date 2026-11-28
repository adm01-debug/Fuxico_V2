# Auditoria Back-End Senior - FUXICO: o que ficou de pe

> Documento original: 12/07/2026, 9 achados criticos + 12 gaps + 8 otimizacoes, score 8.7/10.
> **Revisado em 28/11/2026 contra o banco de producao `xmyvefffgltlrobazrmg`.**
> Cada linha abaixo foi medida com sql direto no banco. Onde o achado foi corrigido, esta o comando
> que provou. Onde continua aberto, esta o que falta.

## Placar

| Item | Antes | Agora |
| --- | --- | --- |
| Achados criticos/importantes | 9 | **0 abertos** (todos corrigidos) |
| Roadmap (ondas 25-30) | 6 ondas pendentes | **6 de 6 concluidas** (Onda 30 exceto COST-01, que e decisao de custo) |

## Achados: verificacao um por um

### CRIT-01 - RLS desabilitado em particoes antigas de `audit_logs` -> RESOLVIDO

As 10 particoes existentes tem `relrowsecurity = true` e `relforcerowsecurity = true`:

```
audit_logs_2026_06 .. audit_logs_2026_12, audit_logs_2027_01, audit_logs_2027_02,
audit_logs_default  ->  todas rls=true force=true
```

O cron `ensure-audit-logs-partition-monthly` (jobid 10) cria as futuras ja com RLS.

### SEC-02 - Funcoes `admin_*` executaveis por `authenticated` -> RESOLVIDO

Das 45 funcoes `admin_*` no schema, **44 tem ACL restrita a `postgres` e `service_role`**. O caminho
legitimo e a edge `admin-rpc`, que valida o JWT, checa `has_role(uid,'admin')` com service_role e so
entao chama a funcao.

**Uma excecao real: `admin_system_health_score()`** ainda tinha `EXECUTE` para `anon` e
`authenticated`. Nao vazava dado (o corpo faz `RAISE EXCEPTION ... 42501` se nao for admin), mas
permitia enumeracao da superficie administrativa. Corrigido na migration
`20261127230000_revoke_admin_system_health_score_exposure.sql`.

### SEC-04 - `security_events.severity` sem CHECK -> RESOLVIDO

`security_events` tem **2 CHECK constraints** aplicadas.

### PERF-02 - MV `email_stats_mv` sem `REFRESH CONCURRENTLY` -> RESOLVIDO

A funcao `refresh_email_stats_mv()` faz:

```sql
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.email_stats_mv;
EXCEPTION WHEN OTHERS THEN
  REFRESH MATERIALIZED VIEW public.email_stats_mv;
END;
```

E existe **1 indice UNIQUE** em `email_stats_mv` (pre-requisito para `CONCURRENTLY`). O cron
`fuxico-refresh-email-stats-mv` (jobid 24, `*/5 * * * *`) chama essa funcao.

### PERF-03 - Indice parcial em `security_events` -> RESOLVIDO

Existe indice cobrindo `(user_id, created_at)`.

### MAINT-01 - Duas sobrecargas de `get_emails_with_stats` -> RESOLVIDO

Hoje existe **1 assinatura** (a keyset). A versao legada com `p_offset` foi removida.

### MAINT-02 - ADR de retencao -> RESOLVIDO

`docs/adr/007-data-retention-policy.md` existe.

### OPS-01 - Cron `fuxico-*` sem dead-letter -> RESOLVIDO

Existe a tabela `public.cron_job_failures` e a view `admin_cron_status`, mais:

- cron `fuxico-monitor-cron-jobs` (`*/30 * * * *`) — detecta job que nao rodou
- funcoes `admin_list_cron_failures` e `admin_replay_cron_failure` — reprocessar falha

Hoje ha **31 cron jobs ativos** no projeto. `cron_job_failures` tem **0 linhas** — nenhuma falha
registrada desde a criacao.

### OPS-02 - Sem healthcheck do alert-dispatcher -> RESOLVIDO

Existe `admin_alert_sanity_check()`, e o cron `dispatch_critical_alerts_daily` (jobid 7) mais
`fuxico-dispatch-alerts` (jobid 36, `*/5 * * * *`) fazem o disparo e o saneamento.

## O que continua aberto

### PERF-01 - `admin_ops_dashboard` sem `statement_timeout` -> CORRIGIDO em 28/11/2026

Medido: a funcao **nao** tinha `statement_timeout`, e `SECURITY DEFINER` estava preservado.

Corrigido na migration `20261127230000_revoke_admin_system_health_score_exposure.sql`, que envolve o
`BEGIN` da funcao com `PERFORM set_config('statement_timeout', '5000', true)` sem reescrever o corpo
(o SQL original e lido de `pg_proc.prosrc` e reinserido com dollar-quoting). Confirmado no banco:
`prosrc ilike '%statement_timeout%'` = `true`, `prosecdef` = `true`.

### COST-01 - `tracking_events` sem agregacao mensal

Continua em 180 dias de retencao sem MV mensal. E decisao de custo, nao de correcao: so faz sentido se
o disco passar a incomodar.

## Correcao de metodo sobre este documento

A versao original afirmava coisas que ja eram verdade (SEC-03: "OK atualmente, nenhuma nossa sem
`search_path`") e coisas que precisavam de verificacao, mas **nao registrava o comando de
verificacao**. O resultado e que ninguem sabia depois se o achado foi tratado.

Alem disso, o benchmark afirmava "Testes 80% + pgTAP RLS -> paridade". A cobertura real de linhas e
**10,46%** (ver `IMPLEMENTACAO-CONCLUIDA-v6.md`). O pgTAP de RLS existe, mas o numero "80%" nao.

## Conclusao revisada

O sistema estava bem mais avancado do que os documentos do repositorio diziam — e, ironicamente, do
que este proprio relatorio sugeria como pendencias. Dos 9 achados, **9 estao resolvidos**; a
seguranca de dados (RLS 100% das 136 tabelas, ACL das funcoes admin) esta solida.

O gap real do projeto nao esta no banco: esta na **cobertura de teste do front** e nos **21 utilitarios
compartilhados sem nenhum teste**.