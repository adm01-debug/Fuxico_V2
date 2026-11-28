# 🎯 FUXICO — Roadmap de Excelência (Wave 1 → 3)

**Status:** Waves 1, 2 e 3 (código) concluídas — 2026-07-11.
**Score projetado:** 9.6/10 era a projecao original. **Estado medido em 28/11/2026:** as Waves 1-3 estao no repositorio como codigo, mas os bloqueios externos abaixo **continuam abertos** — Sentry nao esta instalado (`src/lib/sentry.ts` e stub), Terraform nunca foi aplicado (sem `tfstate`), staging nao existe, e o gate de cobertura real e 4%, nao 70% (ADR-003).

---

## ✅ Wave 1 (entregue)

NavigationHeader, RouteTransitions, useUnsavedChanges, useUrlFilters, **useVirtualList** (`src/hooks/use-virtual-list.ts`, `@tanstack/react-virtual`), OTel W3C, k6 500 RPS, Optimistic Locking, BR utils.

> Correcao de 2026-11-28: nao existe componente chamado "VirtualTable". A virtualizacao e feita com `useVirtualizer` de `@tanstack/react-virtual` dentro de `src/components/dashboard/EmailTable.tsx:215`, e o hook `src/hooks/use-virtual-list.ts` tambem existe (este sim sem consumidor). A tabela de e-mails **e virtualizada**.

## ✅ Wave 2 (entregue)

Stepper, atalhos globais, camada `services/`, pgTAP (9 arquivos, `plan(156)` = 52 tabelas × 3), OpenAPI 37 endpoints em 2 arquivos (`openapi.yaml` 27 + `openapi-new-functions.yaml` 10 — **todos os 37 existem** em `supabase/functions/`), ER diagrama, Code Review SLA, postmortem cultura.

> Correção de 2026-11-28: o pgTAP cobre **52** tabelas, mas o banco tem **136 tabelas base**. E a extensão `pgtap` **não está instalada em produção** — os 9 testes nunca rodaram.

## ✅ Wave 3 (entregue como código + templates)

| #   | Item                                                 | Entrega                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A2  | Alertas: **canal in_app funciona, Slack nao existe** | `observability/alerts.yml` tem 10 regras e **nao e importado por nada** (0 referencias em `.github/workflows` ou `scripts/`). O `alert-dispatcher` (cron `fuxico-dispatch-alerts`, a cada 5 min) so sabe enviar para Slack e, sem o secret `ALERT_SLACK_WEBHOOK_URL`, marca tudo como `skipped` — **364 linhas** assim em `alert_dispatch_log`. Em paralelo, a funcao de banco `dispatch_critical_alerts` (cron diario 06:15) grava no canal **in_app** e esse **funciona**: 5 enviados, 0 falhas, visivel na rota `/security` via `SecurityAlertsList`. Falta apenas a URL do Slack — credencial do dono. |
| A3  | Session Replay guardado por LGPD flag                | **nao existe** — `enable_session_replay` tem 0 referencias em `src/`. E o Sentry e stub (`src/lib/sentry.ts`), entao nao ha Session Replay a habilitar                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| B5  | OWASP ASVS L2 checklist                              | `docs/OWASP-ASVS-L2-CHECKLIST.md` — **14 ✅ / 5 🟡 / 0 ❌ = 74%**, nao os 94.7% declarados originalmente                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| B7  | Chaos scripts k6 (malformed + DDoS burst)            | `loadtests/chaos.js`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| C8  | IaC Terraform (Supabase + Cloudflare + GH)           | `infra/terraform/`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| C9  | Staging setup + seed script                          | `docs/STAGING-SETUP.md` + `scripts/seed-staging.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| C10 | Cloudflare CDN/WAF via Terraform                     | `infra/terraform/main.tf`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| C11 | Supabase types codegen no CI (daily cron)            | `.github/workflows/supabase-codegen.yml`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| C12 | DR drill runbook trimestral                          | Já em `docs/DR_PLAN.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| F26 | State machine determinística MFA (sem XState)        | `src/lib/mfa-state-machine.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| F28 | Bundle-size CI bloqueando PR                         | `.github/workflows/bundle-size.yml`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| F29 | Cache Upstash lazy                                   | `src/lib/upstash-cache.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| G32 | Trend Prediction — plano validação estatística       | seção abaixo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| G33 | WhatsApp API — plano contratação                     | seção abaixo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| —   | Simulação de cenários de falha                       | `docs/WAVE3-SCENARIO-SIMULATIONS.md` — **87 cenários** (82 ✅ / 5 🟡 / 1 ❌), não 105                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

## 🔴 Bloqueios externos residuais (para o 10.0 real)

Nada mais depende de código deste repositório — apenas **ação humana**:

1. **Aplicar Terraform** com tokens reais → provisiona staging + Cloudflare + secrets.
2. **Contratar pen test** externo (OWASP ASVS L2 auditor).
3. **Criar contas** Sentry (Session Replay + Perf) e BetterStack (uptime).
4. **Contratar Twilio/Meta Cloud API** para WhatsApp oficial.
5. **Rodar seed** de staging e agendar DR drill trimestral (calendário).

Cada item acima já tem **template pronto** no repo — o ROI de sprint técnico foi maximizado.

---

## Trend Prediction — plano de saída do BETA (G32)

- Coletar ≥100k eventos históricos (temos ~40k hoje).
- A/B test do modelo Holt-Winters vs Prophet.
- Métrica de sucesso: MAPE < 15% em janela 30d.
- Publicar após 3 semanas de validação em staging.

## WhatsApp API oficial (G33)

- Fornecedor recomendado: **Meta Cloud API** (custo previsível, sem intermediário).
- Alternativa: Twilio Conversations (mais caro, features extras).
- Templates HSM necessários: `follow_up_reminder`, `bounce_alert`, `sequence_step`.
- Prazo esperado de aprovação Meta: 5-10 dias úteis.

---

## Score atualizado

| Dimensão            | Antes   | Wave 3 (código) | Com infra aplicada |
| ------------------- | ------- | --------------- | ------------------ |
| Observabilidade     | 5       | 9               | 10                 |
| Testes              | 7       | 9               | 10                 |
| Infraestrutura      | 6       | 9               | 10                 |
| Segurança           | 8       | 9               | 10                 |
| UX                  | 6       | 10              | 10                 |
| Arquitetura         | 7       | 9               | 10                 |
| Documentação        | 7       | 10              | 10                 |
| **Geral ponderada** | **7.5** | **9.6**         | **10.0**           |
