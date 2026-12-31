# Onda 6: Provas automáticas — E157 a E166

Objetivo: o que protege o sistema passa a ser teste que roda na main, e não frase em documento. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

### E157 — Apontar os testes de segurança para o código real

- **Rastreio:** ADR3-02S
- **Onda / ordem:** onda 6 · depois de E154 · paralelizável com E155, E156, E158
- **Objetivo de negócio:** os testes de segurança passam a falhar quando o código de segurança muda.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** ADR3-02S (`adr/003-testing-strategy`): 8 dos 10 arquivos de src/__tests__/security não importam nada do app (auth-security, html-sanitizer, input-validation, llm-sanitizer (…).
- **Escopo — fazer:**
  1. PR: html-sanitizer.test.ts passa a importar supabase/functions/_shared/html-sanitizer.ts.
  2. PR: llm-sanitizer.test.ts passa a importar supabase/functions/_shared/llm-sanitizer.ts.
  3. PR: url-validator.test.ts passa a importar supabase/functions/_shared/url-validator.ts (endereços internos e privados).
  4. PR: rbac.test.ts e auth-security.test.ts passam a importar src/lib/auth-guards.ts e src/components/PrivateRoute.tsx.
  5. PR: input-validation.test.ts passa a importar os schemas de src/schemas/*.ts; rate-limiting.test.ts e mfa-backup-timing.test.ts importam o módulo real ou são apagados com justificativa.
- **Escopo — NÃO fazer:** Se um teste real falhar, abrir item para as funções de servidor; não afrouxar o teste.
- **Arquivos/objetos esperados:** `src/__tests__/security/html-sanitizer.test.ts`, `supabase/functions/_shared/html-sanitizer.ts`, `src/__tests__/security/llm-sanitizer.test.ts`.
- **Checklist de conclusão:**
  - [ ] for f in src/__tests__/security/*.ts; do grep -cE "from '(@/|\.\./)|import\(" $f; done → nenhum zero
  - [ ] npx vitest run src/__tests__/security → passa
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: ADR3-02S → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E158 — Decidir os 26 testes de regra de negócio que testam funções escritas no próprio teste

- **Rastreio:** ADR3-02B
- **Onda / ordem:** onda 6 · depois de E154 · paralelizável com E156, E157, E160
- **Objetivo de negócio:** some a falsa sensação de 26 regras cobertas.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** G · **Aprovação humana:** não
- **Decisão pendente:** D50
- **Contexto mínimo:** ADR3-02B (`adr/003-testing-strategy`): Os 26 arquivos de src/__tests__/business não importam o app (2 leem arquivos por fs).
- **Escopo — fazer:**
  1. PR: apagar src/__tests__/business/export-formats.test.ts (exportação proibida, G100).
  2. PR: engagement-score, lead-scoring, tracking-stats e trend-prediction passam a importar as funções de src/features/tracking/hooks/use-tracking.ts (extrair calculateEngagementScore l.364 para lib) e src/hooks/use-trend-prediction.ts.
  3. PR: follow-up-reminders, auto-reminder e scheduled-emails passam a importar os hooks reais.
  4. PR: saved-filters, user-preferences, notifications e feature-flags passam a importar os hooks reais.
  5. PR: date-formatting e i18n-formatting passam a importar src/lib/br-formats.ts (resolve o órfão RE-W1-09).
  6. PR: os demais (ab-testing, audit-log, campaigns, data-integrity, data-sanitization, deliverability, document-tracking, email-sequences, geo-analytics, tracked-links, unsubscribe, webhook-dispatch) são reapontados ou movidos para docs/especificacoes/ com a decisão registrada.
- **Escopo — NÃO fazer:** Não apagar em massa sem substituir; um PR por grupo.
- **Arquivos/objetos esperados:** `src/__tests__/business/export-formats.test.ts`, `src/features/tracking/hooks/use-tracking.ts`, `src/hooks/use-trend-prediction.ts`.
- **Checklist de conclusão:**
  - [ ] test ! -f src/__tests__/business/export-formats.test.ts → ok
  - [ ] grep -LE "from '@/|from '\.\./" src/__tests__/business/*.ts | wc -l → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: ADR3-02B → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E159 — Testar os componentes das telas mais usadas do painel

- **Rastreio:** ADR3-03, V7-10, V1-S3
- **Onda / ordem:** onda 6 · depois de E151 · paralelizável com nenhuma
- **Objetivo de negócio:** as telas do dia a dia ganham teste de componente.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** G · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `adr/003-testing-strategy`, `FUXICO-PLANO-IMPLEMENTACAO-v7`, `FUXICO-ANALISE-EXAUSTIVA-PLANO-v1`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. PR: src/__tests__/components/EmailTable.test.tsx (carregando, vazio, lista ≤30 sem virtualização, clique abre o detalhe).
  2. PR: src/__tests__/components/EmailFilters.test.tsx (busca, filtro salvo, contador filtrados/total l.513-517).
  3. PR: src/__tests__/components/DashboardHome.test.tsx (cartões, ações rápidas, atalho de teclado).
  4. PR: src/__tests__/components/CreateTrackingDialog.test.tsx (validação, envio, aviso de alteração não salva).
  5. PR: src/__tests__/components/TemplatesTab.test.tsx (criar, editar, excluir com confirmação).
  6. PR: src/__tests__/components/FollowUpTab.test.tsx (lista de pendentes, criar lembrete, cancelar).
- **Escopo — NÃO fazer:** Sem snapshot de HTML inteiro; testar comportamento.
- **Arquivos/objetos esperados:** `src/__tests__/components/EmailTable.test.tsx` (novo), `src/__tests__/components/EmailFilters.test.tsx` (novo).
- **Checklist de conclusão:**
  - [ ] ls src/__tests__/components | wc -l → >5
  - [ ] ver ADR3-02
  - [ ] ls src/__tests__/components | wc -l → 11
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: V7-10, V1-S3, ADR3-03 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E160 — Decidir os testes de integração com banco local e os testes de segurança de ponta a ponta

- **Rastreio:** ADR3-04, SY-5.1
- **Onda / ordem:** onda 6 · depois de E142 · paralelizável com E158, E161, E162
- **Objetivo de negócio:** login, permissão e isolamento entre usuários passam a ser testados contra um banco real de teste.
- **Tipo:** teste · **Risco:** R3 · **Esforço:** G · **Aprovação humana:** sim
- **Decisão pendente:** D50
- **Contexto mínimo:** ADR3-04 (`adr/003-testing-strategy`): Nada do que o ADR descreve existe: não há supabase/functions/_tests/, nem _shared/cors.test.ts, rate-limit.test.ts ou schemas.test.ts, nem (…). · SY-5.1 (`SYSTEM_AUDIT`): E2E de autenticação: há e2e/auth.setup.ts e o bloco 'Auth Page' em e2e/critical-flows.spec.ts (roda no workflow Tests).
- **Escopo — fazer:**
  1. (ADR3-04) Decisão do dono; em seguida PR só de docs reescrevendo docs/adr/003-testing-strategy.md l.66-95 com a estrutura real (index_test.ts por função, Deno).
  2. (ADR3-04) Correção do padrão de arquivo em supabase/functions/deno.json: executar nas funções de servidor.
  3. (SY-5.1) PR (sim do dono - workflow): job semanal de varredura dinâmica passiva (ZAP baseline) contra o ambiente de preview, só relatório, sem bloquear.
  4. (SY-5.1) PR 2: e2e/auth-negative.spec.ts - rota protegida sem sessão redireciona para /auth; 5 senhas erradas mostram bloqueio.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `supabase/functions/deno.json`, `e2e/auth-negative.spec.ts` (novo).
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] gh run list --workflow Tests --limit 1 -> success com os jobs edge-tests e pgtap
  - [ ] npx playwright test e2e/auth-negative.spec.ts -> passa
  - [ ] rg -c "_tests/" docs/adr/003-testing-strategy.md → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: SY-5.1, ADR3-04 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E161 — Cobrir 5 fluxos em 3 navegadores nos testes de ponta a ponta

- **Rastreio:** ADR3-05, SA-07
- **Onda / ordem:** onda 6 · depois de E151 · paralelizável com E160, E162, E163
- **Objetivo de negócio:** os fluxos principais são testados em Chrome, Firefox e Safari.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** ADR3-05 (`adr/003-testing-strategy`): Existem 4 specs (critical-flows, dashboard, accessibility, visual) + auth.setup. · SA-07 (`SYSTEM_AUDIT_ENTERPRISE`): Há 4 specs e o job e2e-tests roda em .github/workflows/test.yml:33-68 só com chromium (o workflow Tests está verde, FATOS).
- **Escopo — fazer:**
  1. PR: e2e/tracking.spec.ts em /tracking cobrindo busca e filtro; remover o test.fixme de e2e/dashboard.spec.ts:68.
  2. PR: e2e/create-tracking.spec.ts (abrir o diálogo, preencher, enviar com a edge simulada, ver o item na lista).
  3. PR: e2e/settings.spec.ts (alterar uma preferência e ver persistir após recarregar).
  4. PR: remover ou reescrever o test.fixme de e2e/dashboard.spec.ts:81 contra o TrackingDetailSheet (o painel de detalhe hoje existe).
  5. PR: corrigir o comentário de playwright.config.ts:12-14 e a baseURL de playwright-visual.config.ts (ou apagar o arquivo, com a decisão sobre teste visual).
  6. PR só de docs: reescrever docs/adr/003-testing-strategy.md l.97-123 (chromium na CI, lista real de specs, sem "exportação de dados").
- **Escopo — NÃO fazer:** Não gravar imagens de referência com dados reais; não rodar E2E contra produção; mudar test.yml só com o sim do dono.
- **Arquivos/objetos esperados:** `e2e/dashboard.spec.ts`, `supabase/functions/create-tracking/index.ts`, `playwright.config.ts`, `e2e/tracking.spec.ts` (novo), `e2e/create-tracking.spec.ts` (novo).
- **Checklist de conclusão:**
  - [ ] grep -c "fixme" e2e/dashboard.spec.ts → 0
  - [ ] ls e2e/*.spec.ts | wc -l → 7
  - [ ] run do workflow Tests na PR → job E2E Tests success
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: SA-07, ADR3-05 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E162 — Testar os arquivos de biblioteca do front que estão sem teste

- **Rastreio:** ADR3-07
- **Onda / ordem:** onda 6 · depois de E154 · paralelizável com E160, E161, E163
- **Objetivo de negócio:** a base comum do front ganha teste.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** ADR3-07 (`adr/003-testing-strategy`): Dos 16 arquivos de src/lib, 6 não são importados por nenhum teste: admin-rpc.ts (usado por 14 arquivos), otel.ts, notification-sound.ts (…).
- **Escopo — fazer:**
  1. PR: src/__tests__/lib/admin-rpc.test.ts (chamada com sucesso, erro da edge, resposta sem permissão).
  2. PR: src/__tests__/lib/otel.test.ts (traceparent no formato W3C, não sobrescreve cabeçalho existente, fetch original preservado em erro).
  3. PR: src/__tests__/lib/notification-sound.test.ts (toca só com preferência ligada; falha de áudio não lança).
  4. PR: src/__tests__/lib/variant.test.ts.
  5. Web-vitals.ts: coberto pelo passo 2 de AF2-05.
- **Escopo — NÃO fazer:** Não alterar os módulos.
- **Arquivos/objetos esperados:** `supabase/functions/admin-rpc/index.ts`, `src/lib/web-vitals.ts`, `src/__tests__/lib/admin-rpc.test.ts` (novo), `src/__tests__/lib/otel.test.ts` (novo).
- **Checklist de conclusão:**
  - [ ] ls src/__tests__/lib | wc -l → ≥13
  - [ ] npx vitest run src/__tests__/lib → passa
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: ADR3-07 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E163 — Testar os hooks de dados sensíveis: LGPD, chaves de API, domínios e preferências

- **Rastreio:** ADR3-08A
- **Onda / ordem:** onda 6 · depois de E154 · paralelizável com E161, E162, E165
- **Objetivo de negócio:** os hooks que mexem com dado sensível ganham teste.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** ADR3-08A (`adr/003-testing-strategy`): Só 11 dos 56 hooks de src/hooks são importados por algum teste. Dos 45 restantes: 6 estão neste item (dado sensível ou configuração de (…).
- **Escopo — fazer:**
  1. PR: src/__tests__/hooks/use-dsar.test.tsx (pedir, renovar link, link expirado: use-dsar.ts:118-122) com supabase.functions.invoke simulado.
  2. PR: src/__tests__/hooks/use-api-keys.test.tsx (criar, revogar, a chave em claro só aparece na criação).
  3. PR: src/__tests__/hooks/use-custom-domains.test.tsx (adicionar, verificar, remover).
  4. PR: src/__tests__/hooks/use-user-preferences.test.tsx (padrões de use-user-preferences.ts:36, salvar, erro).
  5. PR: src/__tests__/hooks/use-gmail-integration.test.tsx (iniciar ligação, desligar, estado sem ligação).
  6. PR: src/__tests__/hooks/use-whitelabel.test.tsx.
- **Escopo — NÃO fazer:** Nenhum teste chama a rede; não pôr chave real em fixture.
- **Arquivos/objetos esperados:** `src/hooks/use-dsar.ts`, `src/hooks/use-user-preferences.ts`, `src/__tests__/hooks/use-dsar.test.tsx` (novo), `src/__tests__/hooks/use-api-keys.test.tsx` (novo).
- **Checklist de conclusão:**
  - [ ] grep -rhoE "from '@/hooks/use-[a-z-]+'" src/__tests__ | sort -u | wc -l → ≥17
  - [ ] npx vitest run src/__tests__/hooks → passa
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: ADR3-08A → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E164 — Testar os hooks de leitura do painel

- **Rastreio:** ADR3-08B
- **Onda / ordem:** onda 6 · depois de E163 · paralelizável com nenhuma
- **Objetivo de negócio:** os números do painel ganham teste de leitura.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** ADR3-08B (`adr/003-testing-strategy`): Seis hooks que alimentam abas do painel e não têm teste: use-tracked-links, use-lead-scoring, use-deliverability, use-geo-stats (…).
- **Escopo — fazer:**
  1. PR: src/__tests__/hooks/use-tracked-links.test.tsx.
  2. PR: src/__tests__/hooks/use-lead-scoring.test.tsx (conta da pontuação com eventos simulados).
  3. PR: src/__tests__/hooks/use-deliverability.test.tsx.
  4. PR: src/__tests__/hooks/use-geo-stats.test.tsx.
  5. PR: src/__tests__/hooks/use-notification-history.test.tsx.
  6. PR: src/__tests__/hooks/use-unsubscribed-emails.test.tsx.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `src/__tests__/hooks/use-tracked-links.test.tsx` (novo), `src/__tests__/hooks/use-lead-scoring.test.tsx` (novo).
- **Checklist de conclusão:**
  - [ ] grep -rlE "hooks/use-(tracked-links|lead-scoring|deliverability|geo-stats|notification-history|unsubscribed-emails)'" src/__tests__ | wc -l → 6
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: ADR3-08B → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E165 — Decidir a separação dos hooks em camadas e extrair os dois primeiros serviços com teste

- **Rastreio:** SY-5.2
- **Onda / ordem:** onda 6 · depois de E156 · paralelizável com E163
- **Objetivo de negócio:** a refatoração segue só onde vem acompanhada de teste.
- **Tipo:** front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D36
- **Contexto mínimo:** SY-5.2 (`SYSTEM_AUDIT`): Começou: src/services tem campaigns.service.ts e sequences.service.ts. Os demais hooks (57 em src/hooks) continuam misturando consulta (…).
- **Escopo — fazer:**
  1. Decisão: continuar a extração só onde houver teste a escrever (não refatorar em massa).
  2. PR 1: extrair src/services/tracking.service.ts de src/hooks/use-tracking.ts com teste do serviço.
  3. PR 2: extrair src/services/webhooks.service.ts do hook de webhooks com teste do serviço.
- **Escopo — NÃO fazer:** Não refatorar hook sem teste novo junto; não mudar comportamento.
- **Arquivos/objetos esperados:** `src/services/campaigns.service.ts`, `src/services/sequences.service.ts`, `src/services/tracking.service.ts` (novo), `src/services/webhooks.service.ts` (novo).
- **Checklist de conclusão:**
  - [ ] ls src/services/*.service.ts | wc -l -> >= 4
  - [ ] npx vitest run src/__tests__/services -> passa
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: SY-5.2 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E166 — Verificar a onda 6 em produção: testes das funções e do banco rodando na main e piso de cobertura novo valendo

- **Rastreio:** todos os IDs das etapas da onda 6
- **Onda / ordem:** onda 6 · depois de E139–E165 · paralelizável com nenhuma
- **Objetivo de negócio:** a onda só fecha quando o que protege o sistema passa a ser teste que roda na main, e não frase em documento.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** IDs e evidências estão nas etapas desta onda.
- **Escopo — fazer:**
  1. Exercitar em produção, só leitura ou com registro de teste, os comportamentos do título.
  2. Anexar as evidências e listar o que ficou bloqueado e por qual decisão.
- **Escopo — NÃO fazer:** não corrigir o que reprovar: reabrir a etapa de origem.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] Etapas E139–E165: cada uma ✅ concluída ou ⛔ bloqueada com a decisão que falta
  - [ ] Uma evidência de produção por comportamento do título (consulta, chamada, run ou captura, com data)
  - [ ] Rotinas do último push da `main` com conclusão `success` ou a falha ligada a uma etapa aberta
  - [ ] Resultado registrado no plano + decisão de fluxo (abrir a próxima onda / reabrir Exxx)
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** não se aplica: só leitura · **Se travar:** regra 11.
