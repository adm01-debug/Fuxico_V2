# Onda 6: Provas automáticas — E139 a E147

Objetivo: o que protege o sistema passa a ser teste que roda na main, e não frase em documento. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

Dependências entre as etapas desta onda e das anteriores:

```mermaid
graph LR
  E001 --> E139 & E141
  E139 --> E140 & E151 & E154
  E130 --> E142
  E141 --> E143 & E144 & E146 & E147 & E148
  E144 --> E145
  E148 --> E149 & E150
  E151 --> E152 & E159 & E161
  E152 --> E153
  E154 --> E155 & E156 & E157 & E158 & E162 & E163
  E142 --> E160
  E163 --> E164
  E156 --> E165
  subgraph fim [verificação da onda]
    E166
  end
```

### E139 — Medir a cobertura de testes de hoje e registrar como linha de base

- **Rastreio:** AF-15, SF-05, E3-01, I6-02, SY-9.COV, ADR4-02, SA-02, BA-01, IM-F3-5
- **Onda / ordem:** onda 6 · depois de E001 · paralelizável com E141–E143
- **Objetivo de negócio:** a discussão de cobertura parte de um número medido (10,46% em 28/11), não de 80% ou 85% declarados.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `AUDITORIA-FINAL`, `FUXICO-STATUS-FINAL-2026-01-10`, `SYSTEM_AUDIT_ENTERPRISE_V3`, `IMPLEMENTACAO-CONCLUIDA-v6`; cada passo traz o ID do item, e o título está na matriz. · Fecham junto: BA-01.
- **Escopo — fazer:**
  1. (AF-15) Cobertura de testes do front medida e piso do vitest: verificação: npm run test:coverage e anotar % de linhas total e por pasta (lib, hooks, components).
  2. (AF-15) PR 1: incluir src/pages, src/features e src/services em coverage.include no vitest.config.ts e subir os thresholds para o valor medido menos 1 ponto (catraca).
  3. (SY-9.COV) PR só de documento: corrigir a linha em SYSTEM_AUDIT.md §9 e em docs/adr/004-security-audit-hardening.md (ver ADR4-02).
  4. (ADR4-02) Piso de cobertura de 60%: PR só de documento: corrigir a frase do ADR para o piso real e apontar para AF-15.
  5. (SA-02) "Cobertura de testes automatizados: 85%": resolvido por SA-01 (o arquivo deixa de afirmar 85%).
- **Escopo — NÃO fazer:** Não subir o piso acima do medido (quebra a main); Testes de página/hook/componente ficam em outras etapas.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] Saída de `npm run test:coverage` anexada, com as 4 porcentagens e a data
  - [ ] npm run test:coverage -> exit 0 e imprime % de linhas
  - [ ] rg -n 'lines: 4' vitest.config.ts -> 0 linhas depois do PR
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir / fechar item)
  - [ ] Matriz: IDs que esta etapa fecha → resolvido
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** não se aplica: só leitura · **Se travar:** regra 11.

### E140 — Definir a escada do piso de cobertura e subir o primeiro degrau

- **Rastreio:** ADR3-01
- **Onda / ordem:** onda 6 · depois de E139 · paralelizável com E141–E143
- **Objetivo de negócio:** a cobertura não pode mais cair sem a CI reprovar.
- **Tipo:** teste · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D50
- **Contexto mínimo:** ADR3-01 (`adr/003-testing-strategy`): vitest.config.ts:21-26 trava em linhas 4, funções 3, ramos 2, declarações 4.
- **Escopo — fazer:**
  1. Leitura: rodar npm run test:coverage em um run de CI e registrar os 4 percentuais do dia.
  2. PR: subir os 4 pisos de vitest.config.ts:21-26 para o medido menos 1 ponto.
  3. PR: incluir src/pages/**, src/features/** e src/services/** em coverage.include (vitest.config.ts:17) e reajustar o piso ao novo medido.
  4. PR só de docs: atualizar docs/adr/003-testing-strategy.md l.52-64 com a regra de degraus e a data.
  5. A cada item de teste concluído (AF2-P1..P3, ADR3-02*, ADR3-03): PR de 1 linha subindo o piso ao novo medido menos 1.
- **Escopo — NÃO fazer:** Não subir o piso acima do medido; não rodar a suíte contra produção.
- **Arquivos/objetos esperados:** `vitest.config.ts`.
- **Checklist de conclusão:**
  - [ ] node -e "const c=require('fs').readFileSync('vitest.config.ts','utf8');process.exit(/lines: 4,/.test(c)?1:0)" → sai 0
  - [ ] npm run test:coverage → passa com o piso novo
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: ADR3-01 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E141 — Fazer os testes das funções de servidor rodarem no comando e na CI

- **Rastreio:** AF-13, MR-16, ADR2-01, V7-07, V4-3, V5-3, V1-S4, SY-7.TESTES
- **Onda / ordem:** onda 6 · depois de E001 · paralelizável com E139, E140, E142
- **Objetivo de negócio:** os 20 testes de função que já existem passam a rodar em toda PR.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D50
- **Contexto mínimo:** fonte `AUDITORIA-FINAL`, `adr/002-edge-functions-architecture`, `FUXICO-PLANO-IMPLEMENTACAO-v7`, `FUXICO-MELHORIAS-PENDENTES-v4`; cada passo traz o ID do item, e o título está na matriz. · Fecham junto: MR-16.
- **Escopo — fazer:**
  1. (AF-13) PR 1 (R0): corrigir supabase/functions/deno.json - tarefas test/test:watch/test:coverage para 'deno test --allow-env --allow-net --allow-read .' (ou globs **/*_test.ts e **/*.test.ts).
  2. (AF-13) Leitura: rodar 'deno task test' localmente e listar o que falha hoje (anexar a saída ao PR).
  3. (AF-13) PR 2: remover o try/catch que engole o assert nos 15 index_test.ts que o têm e corrigir o que quebrar (um PR por grupo de 5 arquivos).
  4. (AF-13) PR 3 (R3, sim do dono - workflow): job 'edge-tests' em .github/workflows/test.yml com denoland/setup-deno e 'deno task test' em supabase/functions.
  5. (AF-13) Depois de verde por uma semana: propor ao dono tornar o job obrigatório no ruleset da main.
  6. (ADR2-01) Suíte de testes de integração das edge functions: PR só de documento: tirar _tests/ da árvore do ADR ou criar a suíte (decisão junto com SY-5.1).
  7. (V7-07) Testes de edge functions (plano dizia 28/28): leitura: ls supabase/functions/*/index_test.ts | wc -l → 20.
- **Escopo — NÃO fazer:** Workflow novo só com o sim do dono; não mexer nos outros jobs.
- **Arquivos/objetos esperados:** `supabase/functions/deno.json`, `.github/workflows/test.yml`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] cd supabase/functions && deno task test -> exit 0
  - [ ] grep -lE 'catch \(_e\)' supabase/functions/*/index_test.ts | wc -l -> 0
  - [ ] rg -n 'deno task test|deno test' .github/workflows/test.yml -> >= 1
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: IDs que esta etapa fecha → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E142 — Fazer os testes de regra de acesso do banco rodarem na CI

- **Rastreio:** MR-03, I6-04, DX-05, RE-W2-04, SY-7.RLS, BD-09, W3-16, BD-15, OW-V4.1
- **Onda / ordem:** onda 6 · depois de E130 · paralelizável com E139–E141
- **Objetivo de negócio:** regra de acesso quebrada por migration nova reprova antes de chegar à produção.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** G · **Aprovação humana:** sim
- **Decisão pendente:** D50
- **Contexto mínimo:** fonte `agentes/mapa-repo`, `ROADMAP-EXCELLENCE`, `SYSTEM_AUDIT`, `agentes/banco`; cada passo traz o ID do item, e o título está na matriz. · Fecham junto: I6-04, DX-05.
- **Escopo — fazer:**
  1. (MR-03) Leitura: em Postgres local descartável, `supabase db reset` e anotar se as 237 migrations aplicam do zero (liga com DR-05).
  2. (MR-03) PR (deixar aberta, chamar o dono): novo .github/workflows/db-tests.yml, em PR que toque supabase/**: `supabase start`, `supabase test db` e `psql -f supabase/tests/porta_indicadores_360_assertions.sql`.
  3. (MR-03) PR de teste: ampliar supabase/tests/rls/all-tables-coverage.test.sql para gerar as asserções a partir de pg_tables em vez da lista fixa de 52.
  4. (MR-03) PR de teste: casos de RLS para as 8 tabelas de 20261231010000_promo_eventos.sql e 20261231120000_porta_indicadores_360_fuxico.sql.
  5. (MR-03) PR de documentação: corrigir docs/agentes/mapa-repo.md:40, docs/agentes/banco.md:73-76 e docs/RUNBOOK.md:89 (o caminho certo é supabase/tests/rls/).
  6. (RE-W2-04) Leitura: select extname from pg_extension where extname='pgtap' → 0 ou 1 linha; select count(*) from pg_tables where schemaname='public' → número de tabelas.
  7. (W3-16) RLS: '52 tabelas cobertas' por teste pgTAP (cenários 16 a 30): PR só de documento: trocar '52 tabelas' pelo número medido e o ✅ por 🟡 até o teste rodar.
  8. (OW-V4.1) RLS em 100% das tabelas, com teste pgTAP: PR só de documento: corrigir o caminho do teste na linha V4.1 e dizer que ele não roda na CI (ver I6-04).
- **Escopo — NÃO fazer:** Não instalar pgtap nem rodar teste no banco de produção.
- **Arquivos/objetos esperados:** `supabase/tests/porta_indicadores_360_assertions.sql`, `supabase/tests/rls/all-tables-coverage.test.sql`, `supabase/migrations/20261231010000_promo_eventos.sql`, `.github/workflows/db-tests.yml` (novo).
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] consulta de AF-16 -> sem_rls = 0
  - [ ] rg -n 'supabase/tests/rls/all-tables-coverage' docs/OWASP-ASVS-L2-CHECKLIST.md -> 1 linha
  - [ ] rg -n '52 tabelas' docs/WAVE3-SCENARIO-SIMULATIONS.md -> 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: IDs que esta etapa fecha → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E143 — Testar as funções públicas de rastreio, descadastro e enquete

- **Rastreio:** AF-05
- **Onda / ordem:** onda 6 · depois de E141 · paralelizável com E139, E140, E144
- **Objetivo de negócio:** as funções que qualquer pessoa na internet alcança ganham teste.
- **Tipo:** teste · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** AF-05 (`AUDITORIA-FINAL`): Hoje 20 de 53 têm index_test.ts. Sem teste neste grupo (7): track-pixel, track-standalone-link, unsubscribe, vote-poll, sign-document (…).
- **Escopo — fazer:**
  1. PR 1: supabase/functions/track-pixel/index_test.ts - prefetch devolve GIF sem gravar; sem 't' devolve GIF; dedupe na janela.
  2. PR 2: supabase/functions/track-standalone-link/index_test.ts - shortCode inválido 400; válido redireciona.
  3. PR 3: supabase/functions/unsubscribe/index_test.ts - GET sem parâmetros; POST grava em unsubscribed_emails (cliente Supabase simulado).
  4. PR 4: supabase/functions/vote-poll/index_test.ts e sign-document/index_test.ts - corpo inválido 400; token inexistente 404.
  5. PR 5: supabase/functions/zapier-webhook/index_test.ts - sem x-api-key 401; corpo inválido 400.
  6. PR 6: supabase/functions/webhook-dispatch/index_test.ts - corpo inválido 400; sem configuração devolve skipped.
- **Escopo — NÃO fazer:** Teste não pode engolir erro com try/catch (padrão atual de track-link/index_test.ts); usar asserts que falham.
- **Arquivos/objetos esperados:** `supabase/functions/track-pixel/index.ts`, `supabase/functions/track-standalone-link/index.ts`, `supabase/functions/vote-poll/index.ts`.
- **Checklist de conclusão:**
  - [ ] ls supabase/functions/{track-pixel,track-standalone-link,unsubscribe,vote-poll,sign-document,zapier-webhook,webhook-dispatch}/index_test.ts | wc -l -> 7
  - [ ] deno test --allow-env --allow-net --allow-read supabase/functions/<fn>/index_test.ts -> ok em cada uma
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: AF-05 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E144 — Testar as funções de login, admin e LGPD (parte 1)

- **Rastreio:** AF-06
- **Onda / ordem:** onda 6 · depois de E141 · paralelizável com E143, E146, E147
- **Objetivo de negócio:** as funções que decidem quem entra ganham teste.
- **Tipo:** teste · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** AF-06 (`AUDITORIA-FINAL`): Sem teste (6): admin-rpc, dsar-export, totp, log-security-event, check-rate-limit, refresh-stats.
- **Escopo — fazer:**
  1. PR 1: admin-rpc/index_test.ts - sem Authorization 401; fn fora da lista 400; não-admin 403 (cliente simulado).
  2. PR 2: dsar-export/index_test.ts - sem Bearer 401; refresh de dsar de outro usuário 404.
  3. PR 3: totp/index_test.ts - action inválida 400; estouro de limite 429 com Retry-After.
  4. PR 4: log-security-event/index_test.ts - corpo inválido 400; sem usuário 401.
  5. PR 5: check-rate-limit/index_test.ts - corpo inválido 400; cabeçalhos X-RateLimit-* presentes; 429 ao estourar.
  6. PR 6: refresh-stats/index_test.ts - sem Bearer 401; erro da RPC devolve 400.
- **Escopo — NÃO fazer:** Não chamar o banco de produção nos testes; usar cliente simulado.
- **Arquivos/objetos esperados:** `supabase/functions/admin-rpc/index.ts`, `supabase/functions/dsar-export/index.ts`, `supabase/functions/log-security-event/index.ts`.
- **Checklist de conclusão:**
  - [ ] ls supabase/functions/{admin-rpc,dsar-export,totp,log-security-event,check-rate-limit,refresh-stats}/index_test.ts | wc -l -> 6
  - [ ] deno test --allow-env --allow-net --allow-read nos 6 arquivos -> ok
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: AF-06 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E145 — Testar as funções de login, admin e LGPD (parte 2)

- **Rastreio:** AF-07
- **Onda / ordem:** onda 6 · depois de E144 · paralelizável com E146–E148
- **Objetivo de negócio:** conexão de e-mail, exportação LGPD e administração ganham teste.
- **Tipo:** teste · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** AF-07 (`AUDITORIA-FINAL`): Sem teste (7): gmail-auth, get-tracking-history, get-tracking-detail, create-reminder, verify-custom-domain, simulate-tracking-e2e (…).
- **Escopo — fazer:**
  1. PR 1: gmail-auth/index_test.ts - casos de erro e de sucesso do início da conexão.
  2. PR 2: get-tracking-history/index_test.ts e get-tracking-detail/index_test.ts - sem Authorization 401.
  3. PR 3: create-reminder/index_test.ts - corpo inválido 400.
  4. PR 4: verify-custom-domain/index_test.ts - domínio inválido 400.
  5. PR 5: simulate-tracking-e2e/index_test.ts - não-admin 403.
  6. PR 6: mcp-query/index_test.ts - sem segredo 401; GET 405; SQL vazio 400; DROP/TRUNCATE 400.
- **Escopo — NÃO fazer:** Não pôr segredo real em teste; usar valores de exemplo via Deno.env.set.
- **Arquivos/objetos esperados:** `supabase/functions/gmail-auth/index.ts`, `supabase/functions/get-tracking-history/index.ts`, `supabase/functions/get-tracking-detail/index.ts`.
- **Checklist de conclusão:**
  - [ ] ls supabase/functions/{gmail-auth,get-tracking-history,get-tracking-detail,create-reminder,verify-custom-domain,simulate-tracking-e2e,mcp-query}/index_test.ts | wc -l -> 7
  - [ ] deno test nos 7 arquivos -> ok
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: AF-07 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E146 — Testar as funções de IA e de notificação

- **Rastreio:** AF-08
- **Onda / ordem:** onda 6 · depois de E141 · paralelizável com E144, E145, E147
- **Objetivo de negócio:** sugestão por IA e notificação ganham teste de erro e de sucesso.
- **Tipo:** teste · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** AF-08 (`AUDITORIA-FINAL`): Sem teste (3): generate-followup, suggest-subject, send-slack-notification.
- **Escopo — fazer:**
  1. PR 1: generate-followup/index_test.ts - sem Authorization 401; sem LOVABLE_API_KEY 503; entrada com injeção de prompt 400.
  2. PR 2: suggest-subject/index_test.ts - mesmos três casos.
  3. PR 3: send-slack-notification/index_test.ts - URL privada (http://127.0.0.1) devolve 400; plataforma inválida 400.
- **Escopo — NÃO fazer:** Não chamar o gateway de IA de verdade em teste.
- **Arquivos/objetos esperados:** `supabase/functions/generate-followup/index.ts`, `supabase/functions/suggest-subject/index.ts`, `supabase/functions/send-slack-notification/index.ts`.
- **Checklist de conclusão:**
  - [ ] ls supabase/functions/{generate-followup,suggest-subject,send-slack-notification}/index_test.ts | wc -l -> 3
  - [ ] deno test nos 3 arquivos -> ok
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: AF-08 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E147 — Testar as funções de rotina e da malha de eventos

- **Rastreio:** AF-09
- **Onda / ordem:** onda 6 · depois de E141 · paralelizável com E144–E146
- **Objetivo de negócio:** as rotinas que rodam sozinhas ganham teste.
- **Tipo:** teste · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** AF-09 (`AUDITORIA-FINAL`): Sem teste (10): ab-test-dispatch, alert-dispatcher, cleanup-security-data, cold-archive-verifier, process-scheduled-reports (…).
- **Escopo — fazer:**
  1. PR 1: process-sequences/index_test.ts e process-scheduled-reports/index_test.ts - sem x-cron-secret 401; sem segredo configurado 503.
  2. PR 2: alert-dispatcher/index_test.ts e cold-archive-verifier/index_test.ts - mesmos dois casos.
  3. PR 3: webhook-retry-worker/index_test.ts e cleanup-security-data/index_test.ts - mesmos dois casos.
  4. PR 4: ab-test-dispatch/index_test.ts - sem x-cron-token 403; hashBucket determinístico (mesma entrada, mesmo braço).
  5. PR 5: webhook-sequences/index_test.ts - sem segredo 401; método PUT 405; SEQUENCE_WEBHOOK_SECRET ausente 500.
  6. PR 6: eventos-inbox/index_test.ts e eventos-despachante/index_test.ts - importar o módulo sem subir porta (guarda import.meta.main) e conferir que o handler recusa sem assinatura/segredo.
- **Escopo — NÃO fazer:** Não disparar envio real; não depender de pg_cron.
- **Arquivos/objetos esperados:** `supabase/functions/process-sequences/index.ts`, `supabase/functions/process-scheduled-reports/index.ts`, `supabase/functions/alert-dispatcher/index.ts`.
- **Checklist de conclusão:**
  - [ ] ls dos 10 index_test.ts | wc -l -> 10
  - [ ] deno test --allow-env --allow-net --allow-read nos 10 arquivos -> ok
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: AF-09 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.
