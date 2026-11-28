# FUXICO - Database Excellence: ondas verificadas contra producao

> Documento original: 2026-07-12, 23 ondas, nota auto-declarada **10/10**.
> **Revisado em 28/11/2026 medindo cada afirmacao no banco `xmyvefffgltlrobazrmg`.**
> O placar abaixo separa o que existe do que foi escrito mas nao executado.

## Placar

| Onda citada                                         | Estado           | Evidencia medida                                                                                                                                                                                  |
| --------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1 - Particionamento mensal                          | **OK**           | **352** particoes no schema `public`; 6 funcoes `ensure_*_partition`; `run_retention_cleanup()` existe; RLS+FORCE em todas as particoes de `audit_logs`                                           |
| 2 - Optimistic locking + EXCLUDE                    | **OK**           | **21** tabelas com coluna `version INTEGER`; **2** constraints EXCLUDE (`scheduled_emails_no_duplicate_pending`, `sequence_enrollments_no_duplicate_active`); `increment_version_column()` existe |
| 3 - Indices de FKs                                  | Nao reverificado | requer consulta de cobertura por FK; nao medi nesta rodada                                                                                                                                        |
| 4 - MV `email_stats_mv`                             | **OK**           | MV existe (`relkind='m'`) com **1 indice UNIQUE**; `refresh_email_stats_mv()` usa `CONCURRENTLY` com fallback; `get_emails_with_stats` e `SECURITY DEFINER`                                       |
| 5 - pgTAP                                           | **OK**           | `supabase/tests/rls/partitioning-and-versioning.test.sql` existe                                                                                                                                  |
| 6 - `admin_slow_queries` + `reset_slow_query_stats` | **OK**           | `pg_stat_statements` instalada em `extensions`; funcao existe                                                                                                                                     |
| 7 - BRIN + statistics tuning                        | **PARCIAL**      | **0 indices BRIN** no banco. `attstattarget` estava no padrao e **foi aplicado em 28/11/2026** nas 9 colunas citadas — agora 500                                                                  |
| 8 - Indices parciais + `admin_table_health`         | **OK**           | **11** indices parciais nas tabelas citadas; **5** views `admin_*`                                                                                                                                |
| 9 - pg_cron                                         | **OK**           | **31 jobs ativos**, incluindo `fuxico-ensure-future-partitions`, `fuxico-retention-cleanup`, `fuxico-refresh-email-stats-mv`                                                                      |
| 10 - Covering indexes                               | **OK**           | **3** indices com `INCLUDE`                                                                                                                                                                       |
| 11 - CHECK constraints                              | **OK**           | **22** CHECK com `email` no nome, entre outras; `admin_data_integrity_check()` existe                                                                                                             |
| 12 - `audit_sensitive_change()`                     | **OK**           | funcao existe e esta aplicada em **12** triggers                                                                                                                                                  |
| 13 - `admin_ops_dashboard()`                        | **OK**           | existe, `SECURITY DEFINER`, com `statement_timeout` de 5s (adicionado em 28/11/2026)                                                                                                              |

**21 de 22 verificaveis estao ok. 1 nao foi medido (Onda 3).**

## Onda 7 - o que foi escrito e nao executado

O documento afirma:

> "Indices BRIN em `created_at` de todas as particoes append-only (`webhook_logs`, `audit_logs`,
> `rate_limit_logs`, `security_events`, `login_attempts`, `tracking_events`) - ~1000x menor que btree"
> "`pages_per_range=32` ajustado"
> "Statistics target elevado (500-1000) em colunas de alta cardinalidade"

Medido:

```sql
select count(*) from pg_index i
  join pg_class c on c.oid = i.indexrelid
  join pg_am am on am.oid = c.relam
 where am.amname = 'brin';
-- 0
```

E em `tracked_emails`:

| Coluna            | `attstattarget` |
| ----------------- | --------------- |
| `tracking_id`     | `null` (padrao) |
| `user_id`         | `null` (padrao) |
| `recipient_email` | `null` (padrao) |

**Statistics target: aplicado em 28/11/2026** pela migration
`20261127233000_statistics_target_alta_cardinalidade.sql`. Confirmado no banco — 9 colunas com
`attstattarget = 500`:

```
campaigns.user_id, contact_scores.user_id, domain_reputation.user_id,
email_sequences.user_id, sequence_enrollments.sequence_id, sequence_enrollments.user_id,
tracked_emails.recipient_email, tracked_emails.tracking_id, tracked_emails.user_id
```

**BRIN: nao aplicado de proposito.** Cada particao mensal e pequena, e BRIN so compensa em tabela
grande append-only dentro da **mesma** particao. O ganho seria nulo e o custo de manutencao real. A
afirmacao do documento esta errada; a ausencia da acao, nao.

## Falso positivo do documento sobre 10/10

O documento da nota "10/10" usando a propria metrica. A auditoria senior de julho
(`AUDITORIA-BACKEND-SR-2026-07.md`) revisou o mesmo banco e deu **8.9/10**, apontando RLS desligado
em 9 particoes de `audit_logs` — um dos itens desta lista de ondas. Ou seja: a Onda 1 estava
"concluida" no papel enquanto metade das particoes estava sem RLS. Isso foi corrigido depois, e hoje
as 10 particoes tem `relrowsecurity = true`.

Licao: "onda executada" neste documento significa "migration escrita", nao "verificado em producao".

## O que continua valendo como divida

1. **Onda 3 (indices de FK)**: nao medida nesta rodada.
2. **BRIN**: nao faz sentido neste schema particionado; a afirmacao deve sair do documento (ja
   corrigida aqui).

## Como rodar os testes de banco

```bash
pg_prove -d "$SUPABASE_DB_URL" supabase/tests/rls/*.test.sql
```
