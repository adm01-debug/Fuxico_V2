# FUXICO - Auditoria Enterprise V3.0 (revisada)

> Documento original: 14 de maio de 2026, auto-declarado "Prontidao Enterprise", 92% implementado,
> cobertura de testes 85%. **Revisado em 28/11/2026 medindo o repositorio e o banco.**
> O placar abaixo separa o que existe do que foi escrito.

## Status real

| Metrica declarada                                 | Declarado | Medido em 28/11/2026                             |
| ------------------------------------------------- | --------- | ------------------------------------------------ |
| Cobertura de testes                               | 85%       | **10,46%** de linhas (hooks 13,49%, lib 49,78%)  |
| Funcionalidades implementadas                     | 92%       | os modulos citados existem; ver ressalvas abaixo |
| Edge functions                                    | "40+"     | **52**                                           |
| `protectedHandler` em "todas as funcoes internas" | todas     | **22 de 52**                                     |

## Funcionalidades: cada caminho citado foi verificado

Todos os arquivos que o documento cita **existem de verdade**. Diferente dos outros relatorios
auditados nesta rodada, aqui nao ha arquivo fantasma.

| Funcionalidade              | Caminho                                             | Existe |
| --------------------------- | --------------------------------------------------- | ------ |
| Tracking de Email (Pixel)   | `supabase/functions/track-pixel`                    | sim    |
| Tracking de Links           | `supabase/functions/track-link`                     | sim    |
| Tracking de Documentos      | `supabase/functions/track-document`                 | sim    |
| Tracking Standalone         | `supabase/functions/track-standalone-link`          | sim    |
| Geo Analytics               | `supabase/functions/geo-lookup`                     | sim    |
| Smart Segmentation          | `src/components/dashboard/SmartSegmentationTab.tsx` | sim    |
| IA Subject Optimizer        | `supabase/functions/suggest-subject`                | sim    |
| AI Insights                 | `supabase/functions/ai-insights`                    | sim    |
| Processamento de Sequencias | `supabase/functions/process-sequences`              | sim    |
| Follow-up Reminders         | `src/__tests__/business/auto-reminder.test.ts`      | sim    |
| Trend Prediction            | `src/components/dashboard/TrendPredictionTab.tsx`   | sim    |
| IP Whitelisting             | `supabase/functions/_shared/ip-whitelist.ts`        | sim    |
| Audit Log                   | `supabase/functions/log-security-event`             | sim    |
| MFA                         | `src/pages/MFAVerify.tsx`                           | sim    |
| Rate Limiting               | `supabase/functions/check-rate-limit`               | sim    |

## Checklist de hardening (secao 5)

| Item                            | Declarado    | Medido                                                                                                                                                                      |
| ------------------------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CORS so em dominios autorizados | OK           | **OK** desde 28/11/2026 (PR #152). Antes disso 7 edges devolviam `*`                                                                                                        |
| Sem `unsafe-inline` na CSP      | OK           | **OK**. `security-headers.ts:15` tem CSP sem `unsafe-inline` nem `unsafe-eval`                                                                                              |
| N+1 em `useCampaigns`           | OK           | **OK**. `src/hooks/use-campaigns.ts` existe com queries em batch                                                                                                            |
| Testes E2E (Playwright)         | em progresso | **OK**. 4 specs: `critical-flows`, `dashboard`, `accessibility`, `visual` (265 linhas no total)                                                                             |
| Virtualizacao de tabelas        | **nao**      | **feito**. `@tanstack/react-virtual` instalado; `EmailTable.tsx:16` usa `useVirtualizer`, com fallback sem virtualizacao para listas de ate 30 itens (`EmailTable.tsx:222`) |
| Integracao WhatsApp             | em progresso | **nao existe**. Nenhum arquivo em `supabase/functions` menciona WhatsApp                                                                                                    |

## Seguranca: o que o documento acertou

- **SSRF**: `_shared/url-validator.ts` bloqueia `::1`, `localhost`, `169.254.169.254` e IPs privados
  (linhas 17-36). Usado por `bitrix24-sync`, `send-slack-notification`, `track-link` e
  `webhook-dispatch`.
- **Prompt injection**: `_shared/llm-sanitizer.ts` existe.
- **HTML**: `_shared/html-sanitizer.ts` existe.
- **RLS**: 136 tabelas em producao, 0 sem RLS.

## O que continua falso

1. **`protectedHandler` em "todas as funcoes internas"**: 22 de 52 edges o usam. As outras 30
   dependem de outras formas de auth (secret header, `service_role`, chamada server-to-server) ou
   nao tem auth propria. A afirmacao de "todas" e falsa.
2. **Cobertura de 85%**: a cobertura real e 10,46%. Foi medido em `docs/IMPLEMENTACAO-CONCLUIDA-v6.md`
   com o numero real.
3. **WhatsApp**: listado como "em progresso" mas nunca houve codigo. Se for funcionalidade desejada,
   nao esta em progresso — nao existe.

## Conclusao

O sistema nao esta "pronto para enterprise" no sentido que o documento da a entender, mas **as
funcionalidades citadas existem e funcionam**. O que falta e cobertura de teste e um canal de
alerta operacional (ver `AUDITORIA-BACKEND-SR-2026-07.md`, F-07).
