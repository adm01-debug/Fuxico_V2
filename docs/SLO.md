# Service Level Objectives (SLOs) — FUXICO

> Revisado em 28/11/2026. Os alvos abaixo sao **intencao**, nao medicao. O documento anterior
> dizia que os alertas disparam via Sentry — nao disparam, porque nao ha Sentry nem canal de alerta.

## 1. Disponibilidade

| Servico        | SLI                                           | Alvo   |
| -------------- | --------------------------------------------- | ------ |
| Dashboard Web  | Requisicoes 2xx/3xx em `fuxico-v2.vercel.app` | 99,9%  |
| Tracking Pixel | Requisicoes 2xx em `track-pixel`              | 99,99% |
| Edge Functions | Execucoes com sucesso                         | 99,5%  |
| Banco          | Uptime do cluster Postgres                    | 99,95% |

Fonte hoje: **painel da Vercel e do Supabase**, consulta manual. Nao ha coletor proprio de SLI.

## 2. Latencia

| Operacao         | Metrica | Alvo     |
| ---------------- | ------- | -------- |
| Tracking Pixel   | P95     | < 100 ms |
| API do dashboard | P95     | < 500 ms |
| Relatorios (RPC) | P95     | < 2 s    |

`admin_ops_dashboard()` tem `statement_timeout` de 5 s desde 28/11/2026 — acima disso, falha em vez
de segurar a connection.

## 3. Integridade

| Metrica                  | Alvo    | Como verificar                                            |
| ------------------------ | ------- | --------------------------------------------------------- |
| Perda de eventos         | < 0,01% | `select count(*) from cron_job_failures`                  |
| Lag da materialized view | < 1 min | `cron.job_run_details` do `fuxico-refresh-email-stats-mv` |

## 4. Alertas

**Nao implementados.** Os limiares abaixo estao definidos por escrito mas nenhum canal os dispara:

- Critico: erro > 1% em 5 min
- Atencao: P99 > 2 s em 15 min

`alert_dispatch_log` tem 364 registros `skipped` contra 5 `sent`. Sem `ALERT_SLACK_WEBHOOK_URL`
configurado, `alert-dispatcher` so grava `skipped`. Ver `AUDITORIA-BACKEND-SR-2026-07.md`, F-07.

## 5. Observabilidade de erro

`src/lib/sentry.ts` e um stub sem SDK — nao envia nada. Monitoramento de erro hoje e manual, pelos
logs da Vercel e do Supabase.
