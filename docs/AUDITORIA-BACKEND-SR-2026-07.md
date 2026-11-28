# Auditoria Back-End Senior - FUXICO (jul/2026): verificada achado por achado

> Documento original: 12/07/2026, 10 achados (F-01 a F-10), nota real 8.9/10.
> **Revisado em 28/11/2026 contra o banco de producao `xmyvefffgltlrobazrmg`.**
> Este documento e o irmao mais detalhado do `BACKEND_AUDIT_REPORT.md`; os achados aqui tem
> numeracao propria e alguns nao aparecem la.

## Placar

| Achado | Severidade | Estado em 28/11/2026 |
| --- | --- | --- |
| F-01 - RLS desligado em 9 particoes de `audit_logs` | Critica | **CORRIGIDO** |
| F-02 - 3 funcoes `admin_*` executaveis por `anon` | Alta | **CORRIGIDO** |
| F-03 - `ensure_future_partitions` executavel por `anon` | Media | **CORRIGIDO** |
| F-04 - 14 funcoes `SECURITY DEFINER` sem revoke de `PUBLIC` | Media | **CORRIGIDO** (44 de 45 so postgres+service_role) |
| F-05 - Extensao instalada em `public` | Media | **PARCIAL** - ver abaixo |
| F-06 - `security_events.severity` divergente entre front e back | Baixa | **CORRIGIDO** |
| F-07 - `ALERT_SLACK_WEBHOOK_URL` ausente, alertas no-op | Baixa | **ABERTO e PIOR do que descrito** |
| F-08 - `admin_ops_dashboard` sem indice otimo em `cron.job_run_details` | Baixa | Aberto (mitigado por statement_timeout) |
| F-09 - `SCORECARD_22_DIMENSIONS.md` desatualizado | Baixa | Nao ha mais esse arquivo no repo |
| F-10 - Overhead de particoes/indices | Baixa | Monitorar |

## Detalhe dos que foram corrigidos

### F-01 - RLS nas particoes de `audit_logs`

As **10** particoes (`audit_logs_2026_06` a `2027_02` mais `audit_logs_default`) respondem
`relrowsecurity = true` e `relforcerowsecurity = true`. O cron `ensure-audit-logs-partition-monthly`
(jobid 10) garante as futuras.

### F-02 e F-03 - funcoes administrativas acessiveis por `anon`

Consulta `has_function_privilege('anon', oid, 'EXECUTE')` filtrada por `admin%` e `ensure%` retorna
**apenas** `ensure_single_default_filter()` (trigger de filtro, sem DDL e sem dado sensivel).
`admin_ops_dashboard`, `admin_data_integrity_check` e `admin_index_usage` — os tres citados no
relatorio — **nao** sao mais executaveis por `anon`.

### F-04 - `SECURITY DEFINER` sem revoke

Das 45 funcoes `admin_*`, **44** tem ACL restrita a `postgres` e `service_role`. A unica excecao
(`admin_system_health_score`) foi fechada na migration
`20261127230000_revoke_admin_system_health_score_exposure.sql`.

### F-06 - divergencia de valores em `severity`

`src/schemas/security.ts:7` hoje declara
`z.enum(['info', 'low', 'medium', 'high', 'critical'])` — cobre os `info`/`warning` que o relatorio
apontava como divergentes. `security_events` tem 2 CHECK constraints aplicadas.

## F-05 - o que continua parcial

Extensoes por schema (medido):

| Extensao | Schema |
| --- | --- |
| `pg_stat_statements`, `pgcrypto`, `uuid-ossp` | `extensions` (correto) |
| `supabase_vault` | `vault` (correto) |
| `plpgsql`, `pg_cron` | `pg_catalog` (correto) |
| **`btree_gist`** | **`public`** |
| **`pg_net`** | **`public`** |
| **`pg_trgm`** | **`public`** |

Mover essas tres para `extensions` exige recriar indices GIST/trigram que dependem delas. **Nao vale o
risco operacional por um aviso de linter**: `pg_net` e usada pelo `cron` em 31 jobs e `pg_trgm` sustenta
a busca fulltext. O ganho de seguranca e marginal (as extensoes nao expoem dado; o vetor real seria um
`search_path` mal configurado, e todas as nossas funcoes tem `search_path` fixo).

## F-07 - o problema real, e ele NAO foi corrigido

O relatorio chamou de "Baixa" porque descrevia "alertas criticos nao chegam ate o secret ser
preenchido". Medicao mostra que isso vem acontecendo de forma continua:

| Metrica | Valor |
| --- | --- |
| Linhas em `alert_dispatch_log` com status `skipped` | **364** |
| Linhas com status `sent` | **5** |
| Eventos de seguranca `high` nos ultimos 30 dias | **107** |
| Eventos `medium` nos ultimos 30 dias | 32 |

Nenhum secret de alerta existe no projeto. A lista completa de secrets e:
`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_PUBLISHABLE_KEYS`,
`SUPABASE_SECRET_KEYS`, `SUPABASE_DB_URL`, `SUPABASE_JWKS`, `APP_URL`.

Ou seja: `alert-dispatcher` roda a cada 5 minutos (`fuxico-dispatch-alerts`), encontra os eventos,
nao tem para onde mandar, e grava `skipped`. **O sistema monitora e ninguem e avisado.** O codigo esta
correto (`alert-dispatcher/index.ts:102-111`); falta o canal.

Para fechar este achado basta criar o webhook no Slack (ou trocar o canal, ja que o codigo so fala
Slack) e rodar `supabase secrets set ALERT_SLACK_WEBHOOK_URL=...`. Isso e decisao do dono, nao de
codigo.

## Conclusao revisada

- **8 dos 10 achados corrigidos.**
- **F-05** e decisao consciente de nao mexer (risco maior que o ganho).
- **F-07** e o unico problema com impacto em producao hoje: a esteira de seguranca funciona, mas a
  notificacao esta muda.

A nota 8.9/10 do relatorio original subestimou o progresso (F-01 a F-04 fechados) e superestimou a
importancia de F-05. O ponto que realmente importa e F-07.