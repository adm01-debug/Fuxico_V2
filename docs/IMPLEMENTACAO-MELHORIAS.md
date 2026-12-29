# FUXICO - Pacote de melhorias de Dez/2024: o que virou

> Reescrito em 28/11/2026. O documento original era um **pacote de arquivos para copiar e colar**
> (4 fases, com `cp -r` e instrucoes manuais). Nao e mais um plano: virou registro do que foi
> absorvido pelo codigo e do que nunca aconteceu. Cada linha abaixo foi medida no commit atual e
> no banco de producao.

## Fase 1 - Correcoes criticas

| Item do pacote | Estado | Evidencia |
| --- | --- | --- |
| Migration `optimize_tracking_stats` | **feito** | `email_stats_mv` existe em producao como materialized view (`pg_class.relkind = 'm'`), com 4 indices |
| `_shared/cors.ts` | **feito** | centraliza `ALLOWED_ORIGINS` e `getCorsHeaders`; **15 das 52** edges importam (o resto nao tem CORS ou responde sem browser) |
| Edge `get-tracking-stats` | **feito** | `supabase/functions/get-tracking-stats/index.ts` |
| `src/lib/logger.ts` | **feito** | usado em 21 das 52 edges e no front |
| `console.log` em producao | **feito** | **0 ocorrencias** em `src/**` fora de teste |

## Fase 2 - Performance

| Item do pacote | Estado | Evidencia |
| --- | --- | --- |
| Lazy loading no Dashboard | **feito** | rotas ja carregam as paginas por `lazy()` |
| Hook `use-tracking.ts` usando a RPC nova | **nao existe com esse nome** | o arquivo nunca foi criado; o consumo de estatisticas ficou em `use-tracking-monthly-stats.ts` e `use-tracking-trends.ts` |
| Paginacao cursor-based | **nao implementado** | hoje e `limit`/`offset` |

## Fase 3 - Qualidade

| Item do pacote | Estado | Evidencia |
| --- | --- | --- |
| `vitest.config.ts` | **feito** | com `coverage` configurado |
| `.github/workflows/ci.yml` | **feito** | e hoje existem 9 workflows (CI, Lint, Security, CodeQL, Deploy, etc.) |
| Teste do `logger` | **feito** | `src/__tests__/lib/logger.test.ts` |
| Teste do `use-tracking` | **feito** | `src/__tests__/hooks/use-tracking.test.ts` |
| "Cobertura acima de 70%" | **NAO atingido** | cobertura real de **10,46%** de linhas (detalhe em `IMPLEMENTACAO-CONCLUIDA-v6.md`) |

## Fase 4 - Novas funcionalidades

| Item do pacote | Estado | Evidencia |
| --- | --- | --- |
| `AdvancedAnalytics.tsx` | **nao existe com esse nome** | a funcionalidade foi entregue como `TrackingAnalytics.tsx` + `GeoAnalyticsTab.tsx` + `RealtimeAnalyticsTab.tsx` |
| `crm-integration.ts` / adapter Bitrix24 | **substituido** | o Bitrix24 foi descontinuado; o CRM passou a ser nativo — `crm_contacts`, `crm_deals`, `crm_activities`, `crm_settings` + `src/features/crm/hooks/use-crm.ts` + `src/components/dashboard/CrmTab.tsx` (PR #185) |

## Metricas de impacto prometidas x realidade

| Metrica | Prometido | Medido |
| --- | --- | --- |
| Queries do get-tracking-stats | 101 -> 1 | **NAO VERIFICADO** — a RPC existe, mas nao ha medicao registrada de antes/depois |
| Tempo de resposta | ~2s -> ~100ms | **NAO VERIFICADO** — sem baseline |
| Bundle inicial | -40% | **NAO VERIFICADO** — sem baseline |
| Cobertura de testes | 0% -> ~70% | **10,46%** (real) |
| `console.log` em producao | 99 -> 0 | **0** — confirmado |

## O que continua valendo como pendencia

1. **Cobertura 10,46%** — o unico item de qualidade do pacote que de fato nao foi cumprido.
2. **Integracao CRM** — resolvida por substituicao: o CRM e nativo (PR #185). O que falta e migrar
   dados historicos do Bitrix24, se o dono tiver exportacao; ate hoje as tabelas legadas estavam vazias.