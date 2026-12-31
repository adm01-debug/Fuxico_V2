# Onda 6: Provas automáticas — E148 a E156

Objetivo: o que protege o sistema passa a ser teste que roda na main, e não frase em documento. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

### E148 — Testar os utilitários compartilhados de acesso

- **Rastreio:** AF-10, AF2E-03, BA-02, AR-09
- **Onda / ordem:** onda 6 · depois de E141 · paralelizável com E145, E151, E152
- **Objetivo de negócio:** a base comum de acesso das funções ganha teste.
- **Tipo:** teste · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** AF-10 (`AUDITORIA-FINAL`): Nenhum dos 4 tem teste. Em _shared só existem email-audit_test.ts e signatures_test.ts (mais os 14 testes de promo-tarefas). · AF2E-03 (`AUDITORIA-FINAL-v2`): Continua verdadeiro no HEAD; a execução está em AF-10 e AF-11. · Fecham junto: BA-02, AR-09.
- **Escopo — fazer:**
  1. PR 1: supabase/functions/_shared/cors_test.ts - origem permitida ecoa; origem desconhecida cai em fuxico-v2.vercel.app; preview fuxico-v2-*.vercel.app aceito; preflight 204.
  2. PR 2: supabase/functions/_shared/rate-limit_test.ts - conta até o limite, bloqueia no seguinte, zera após a janela; assinatura legada (ip, endpoint, max, janela); getClientIP com cada cabeçalho.
  3. PR 3: supabase/functions/_shared/ip-whitelist_test.ts - anônimo fora da lista 403; ALLOWED_IPS libera; Bearer pula a checagem; ENVIRONMENT diferente de production libera loopback e 'unknown'.
  4. PR 4: supabase/functions/_shared/security-middleware_test.ts - protectedHandler: OPTIONS 204, anônimo 403, erro do handler 500 com cabeçalhos; publicHandler não checa IP.
- **Escopo — NÃO fazer:** Não mudar o comportamento dos utilitários no PR de teste (achado vira PR separado).
- **Arquivos/objetos esperados:** `supabase/functions/_shared/email-audit_test.ts`, `supabase/functions/_shared/signatures_test.ts`, `supabase/functions/_shared/cors_test.ts` (novo), `supabase/functions/_shared/rate-limit_test.ts` (novo).
- **Checklist de conclusão:**
  - [ ] ls supabase/functions/_shared/{cors,rate-limit,ip-whitelist,security-middleware}_test.ts | wc -l -> 4
  - [ ] deno test --allow-env --allow-net --allow-read supabase/functions/_shared/ -> ok
  - [ ] mesmos checks de AF-10 e AF-11
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: AF-10, AF2E-03, BA-02, AR-09 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E149 — Testar os utilitários compartilhados de saída

- **Rastreio:** AF-11
- **Onda / ordem:** onda 6 · depois de E148 · paralelizável com E151–E153
- **Objetivo de negócio:** log, schemas e cabeçalhos de resposta ganham teste.
- **Tipo:** teste · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** AF-11 (`AUDITORIA-FINAL`): Nenhum dos 3 tem teste.
- **Escopo — fazer:**
  1. PR 1: supabase/functions/_shared/logger_test.ts - password/token/secret/authorization viram [REDACTED]; string maior que 1000 é truncada; saída é JSON com timestamp e traceId; incluir o caso da chave 'apiKey' (logger.ts:60 compara key.toLowerCase() com 'apiKey' e nunca casa).
  2. PR 2: supabase/functions/_shared/schemas_test.ts - SafeMetadataSchema recusa mais de 20 chaves e valor aninhado; cada Common*Schema aceita o exemplo válido e recusa o inválido.
  3. PR 3: supabase/functions/_shared/security-headers_test.ts - CSP sem unsafe-inline/unsafe-eval; X-XSS-Protection 0; as três assinaturas de secureJsonResponse.
  4. PR 4 (correção achada no PR 1): trocar 'apiKey' por 'apikey' na lista de supabase/functions/_shared/logger.ts:60 e cobrir no teste.
- **Escopo — NÃO fazer:** Não reescrever o logger; só o ajuste da chave.
- **Arquivos/objetos esperados:** `supabase/functions/_shared/logger.ts`, `supabase/functions/_shared/logger_test.ts` (novo), `supabase/functions/_shared/schemas_test.ts` (novo).
- **Checklist de conclusão:**
  - [ ] ls supabase/functions/_shared/{logger,schemas,security-headers}_test.ts | wc -l -> 3
  - [ ] deno test supabase/functions/_shared/logger_test.ts -> ok, com caso apiKey => [REDACTED]
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: AF-11 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E150 — Testar os utilitários de segurança que nenhum documento cita

- **Rastreio:** AF-12
- **Onda / ordem:** onda 6 · depois de E148 · paralelizável com nenhuma
- **Objetivo de negócio:** validador de endereço, filtro de HTML e autenticação de rotina ganham teste.
- **Tipo:** teste · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** AF-12 (`AUDITORIA-FINAL`): Sem teste também: url-validator.ts, html-sanitizer.ts, llm-sanitizer.ts, cron-auth.ts, circuit-breaker.ts, tracking-inject.ts (…).
- **Escopo — fazer:**
  1. PR 1: url-validator_test.ts - 127.0.0.1, 10.x, 172.16-31.x, 192.168.x, 169.254.169.254, ::1, usuário:senha@ e ftp: recusados; https público aceito; isWebhookUrlSafe exige https com ENVIRONMENT=production.
  2. PR 2: html-sanitizer_test.ts - remove <script>, <style>, on*=, javascript:.
  3. PR 3: llm-sanitizer_test.ts - detectPromptInjection nos padrões conhecidos; wrapUserInput delimita.
  4. PR 4: cron-auth_test.ts - sem segredo configurado 'not_configured'; cabeçalho errado 'unauthorized'; certo 'ok'; timingSafeEqual.
  5. PR 5: circuit-breaker_test.ts e tracking-inject_test.ts - abre após N falhas e fecha após o tempo; injeta pixel e reescreve só links http(s).
  6. PR 6: domain-verification_test.ts - token e registro DNS esperados.
- **Escopo — NÃO fazer:** Não alterar os utilitários no PR de teste.
- **Arquivos/objetos esperados:** ⚠️ confirmar na execução.
- **Checklist de conclusão:**
  - [ ] ls supabase/functions/_shared/*_test.ts | wc -l -> 16 (2 atuais + 4 de AF-10 + 3 de AF-11 + 7 deste item)
  - [ ] deno test --allow-env --allow-net --allow-read supabase/functions/_shared/ -> ok
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: AF-12 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E151 — Testar a abertura das 6 páginas públicas de acesso

- **Rastreio:** AF2-P1, V7-12, AF2-03
- **Onda / ordem:** onda 6 · depois de E139 · paralelizável com E148, E149, E154
- **Objetivo de negócio:** login, cadastro e redefinição de senha ganham teste de tela.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `AUDITORIA-FINAL-v2`, `FUXICO-PLANO-IMPLEMENTACAO-v7`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (AF2-P1) PR: src/__tests__/pages/auth.test.tsx renderiza src/pages/Auth.tsx (MemoryRouter + mock de @/hooks/use-auth e supabase): formulário visível, erro em envio vazio, link para /forgot-password.
  2. (AF2-P1) PR: src/__tests__/pages/forgot-password.test.tsx renderiza src/pages/ForgotPassword.tsx: campo de e-mail, e-mail inválido bloqueia envio, sucesso mostra confirmação.
  3. (AF2-P1) PR: src/__tests__/pages/reset-password.test.tsx renderiza src/pages/ResetPassword.tsx: senha fraca recusada pelo schema, senhas diferentes recusadas, sucesso chama supabase.auth.updateUser.
  4. (AF2-P1) PR: src/__tests__/pages/verify-email.test.tsx renderiza src/pages/VerifyEmail.tsx: estados aguardando, verificado e erro.
  5. (AF2-P1) PR: src/__tests__/pages/mfa-verify.test.tsx renderiza src/pages/MFAVerify.tsx: código de 6 dígitos, alternância para código de backup, erro de código inválido.
  6. (AF2-P1) PR: src/__tests__/pages/index.test.tsx renderiza src/pages/Index.tsx: hero, CTA leva a /auth, link de preços.
  7. (AF2-03) PR só de docs: trocar "8 são importadas" por "3 são renderizadas em teste (NotFound, Privacy, Pricing); 14 têm só checagem de existência do arquivo" em docs/AUDITORIA-FINAL-v2.md l.55-60 e na linha do Resumo l.98.
- **Escopo — NÃO fazer:** Não alterar as páginas; se o teste achar defeito, abrir item separado; Não usar teste que só lê o arquivo com fs.
- **Arquivos/objetos esperados:** `src/pages/Auth.tsx`, `src/pages/ForgotPassword.tsx`, `src/pages/ResetPassword.tsx`, `src/__tests__/pages/auth.test.tsx` (novo), `src/__tests__/pages/forgot-password.test.tsx` (novo).
- **Checklist de conclusão:**
  - [ ] rg -c "8 de 20" docs/AUDITORIA-FINAL-v2.md → 0
  - [ ] npx vitest run src/__tests__/pages → passa com 7 arquivos
  - [ ] grep -rhoE "from '@/pages/[A-Za-z]+'" src/__tests__ | sort -u | wc -l → 9
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: AF2-03, AF2-P1, V7-12 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E152 — Testar a abertura das 6 páginas privadas

- **Rastreio:** AF2-P2
- **Onda / ordem:** onda 6 · depois de E151 · paralelizável com E148, E149, E154
- **Objetivo de negócio:** painel, configurações e segurança ganham teste de tela.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** G · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** AF2-P2 (`AUDITORIA-FINAL-v2`): Nenhuma das 6 é importada por teste. Settings (898 linhas) concentra perfil, notificações e LGPD; Permissions e Roles gravam RBAC.
- **Escopo — fazer:**
  1. PR: src/__tests__/pages/dashboard.test.tsx renderiza src/pages/Dashboard.tsx com usuário mockado: título Helmet "Dashboard | FUXICO" e DashboardLayout montado.
  2. PR: src/__tests__/pages/settings.test.tsx renderiza src/pages/Settings.tsx: abas carregam, salvar preferência chama a mutation, bloco LGPD lista pedidos.
  3. PR: src/__tests__/pages/security.test.tsx renderiza src/pages/Security.tsx: SecurityDashboard com abas sessões e alertas.
  4. PR: src/__tests__/pages/two-factor-auth.test.tsx renderiza src/pages/TwoFactorAuth.tsx: passos overview → ativação, botão voltar (l.205).
  5. PR: src/__tests__/pages/permissions.test.tsx renderiza src/pages/Permissions.tsx: matriz carrega, alteração pendente e salvar (l.142-143).
  6. PR: src/__tests__/pages/roles.test.tsx renderiza src/pages/Roles.tsx: lista papéis, criar/editar, usuário sem papel admin não vê ações.
- **Escopo — NÃO fazer:** Não refatorar Settings.tsx para caber no teste.
- **Arquivos/objetos esperados:** `src/pages/Dashboard.tsx`, `src/pages/Settings.tsx`, `src/pages/Security.tsx`, `src/__tests__/pages/dashboard.test.tsx` (novo), `src/__tests__/pages/settings.test.tsx` (novo).
- **Checklist de conclusão:**
  - [ ] npx vitest run src/__tests__/pages → passa
  - [ ] grep -rlE "pages/(Dashboard|Settings|Security|TwoFactorAuth|Permissions|Roles)['\"]" src/__tests__ | wc -l → 6
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: AF2-P2 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E153 — Testar a abertura das 5 páginas restantes

- **Rastreio:** AF2-P3
- **Onda / ordem:** onda 6 · depois de E152 · paralelizável com E149, E154, E155
- **Objetivo de negócio:** as 20 páginas do sistema passam a ser abertas em teste.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** AF2-P3 (`AUDITORIA-FINAL-v2`): Nenhuma das 5 é importada por teste. SignDocument e VotePoll são públicas e recebem token/id pela URL.
- **Escopo — fazer:**
  1. PR: src/__tests__/pages/tracking-analytics.test.tsx renderiza src/pages/TrackingAnalytics.tsx: lista da view v_tracking_summary mockada, filtro q na URL (useUrlFilters l.25), erro de consulta mostra estado vazio.
  2. PR: src/__tests__/pages/audit-logs.test.tsx renderiza src/pages/AuditLogs.tsx: lista, filtro e estado sem permissão.
  3. PR: src/__tests__/pages/admin-observability.test.tsx renderiza src/pages/AdminObservability.tsx: cartões de saúde e bloco de pedidos LGPD vencidos (l.283).
  4. PR: src/__tests__/pages/sign-document.test.tsx renderiza src/pages/SignDocument.tsx na rota /sign/:token: token inválido, token válido, envio da assinatura.
  5. PR: src/__tests__/pages/vote-poll.test.tsx renderiza src/pages/VotePoll.tsx na rota /poll/:id: enquete inexistente, voto registrado, voto duplicado.
- **Escopo — NÃO fazer:** Não chamar a rede real; mock de supabase.functions.invoke.
- **Arquivos/objetos esperados:** `src/pages/TrackingAnalytics.tsx`, `src/pages/AuditLogs.tsx`, `src/pages/AdminObservability.tsx`, `src/__tests__/pages/tracking-analytics.test.tsx` (novo), `src/__tests__/pages/audit-logs.test.tsx` (novo).
- **Checklist de conclusão:**
  - [ ] npx vitest run src/__tests__/pages → passa
  - [ ] grep -rhoE "from '@/pages/[A-Za-z]+'" src/__tests__ | sort -u | wc -l → 20
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: AF2-P3 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E154 — Trocar os testes que não exercitam o código do sistema: logger e rastreio

- **Rastreio:** ADR3-02, IM-F3-3, IM-F3-4
- **Onda / ordem:** onda 6 · depois de E139 · paralelizável com E151–E153
- **Objetivo de negócio:** teste que passa sem tocar o sistema deixa de contar como prova.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `adr/003-testing-strategy`, `IMPLEMENTACAO-MELHORIAS`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (ADR3-02) PR: scripts/ci/check-tests-importam-app.mjs lista os arquivos de teste sem import de src/ (fora de src/__tests__/design) e falha se a lista crescer; começa com a lista de hoje como exceção.
  2. (ADR3-02) PR só de docs: registrar em docs/adr/003-testing-strategy.md a regra "teste unitário importa o módulo que testa" e a lista de exceções.
  3. (IM-F3-3) PR: reescrever src/__tests__/lib/logger.test.ts importando log/logger de @/lib/logger: níveis, mascaramento das chaves sensíveis, saída em console por nível.
  4. (IM-F3-4) PR: reescrever src/__tests__/hooks/use-tracking.test.ts com renderHook de useTrackedEmails (RPC ok; RPC com erro cai no fallback; filtros repassados).
  5. (IM-F3-4) PR: no mesmo arquivo, renderHook de useTrackingStats (use-tracking.ts:172-181) e do cálculo de engajamento (l.364-366).
- **Escopo — NÃO fazer:** Ligar o script na CI é mudança de workflow: só com o sim do dono; Não apagar teste sem substituir.
- **Arquivos/objetos esperados:** `src/__tests__/lib/logger.test.ts`, `src/__tests__/hooks/use-tracking.test.ts`, `src/features/tracking/hooks/use-tracking.ts`, `scripts/ci/check-tests-importam-app.mjs` (novo).
- **Checklist de conclusão:**
  - [ ] grep -c "from '@/lib/logger'" src/__tests__/lib/logger.test.ts → 1
  - [ ] npx vitest run src/__tests__/lib/logger.test.ts → passa
  - [ ] grep -c "features/tracking/hooks/use-tracking" src/__tests__/hooks/use-tracking.test.ts → ≥1
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: IM-F3-3, IM-F3-4, ADR3-02 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E155 — Escrever testes reais dos hooks de campanhas, alertas, modelos e agendamento

- **Rastreio:** ADR3-02H1
- **Onda / ordem:** onda 6 · depois de E154 · paralelizável com E153, E156, E157
- **Objetivo de negócio:** os hooks de envio ganham teste que chama o código de verdade.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** ADR3-02H1 (`adr/003-testing-strategy`): Os 5 arquivos existem em src/__tests__/hooks mas não importam o hook que dizem testar.
- **Escopo — fazer:**
  1. PR: reescrever src/__tests__/hooks/use-campaigns.test.ts com renderHook de src/hooks/use-campaigns.ts (listar em lote, criar, atribuir e-mails).
  2. PR: reescrever use-bounce-alerts.test.ts com renderHook de src/hooks/use-bounce-alerts.ts.
  3. PR: reescrever use-email-templates.test.ts com renderHook de src/hooks/use-email-templates.ts.
  4. PR: reescrever use-scheduled-emails.test.ts com renderHook de src/hooks/use-scheduled-emails.ts (criar, editar, cancelar l.143-144).
  5. PR: reescrever use-tracked-documents.test.ts com renderHook de src/hooks/use-tracked-documents.ts (contagem de visualizações e downloads l.62-98).
- **Escopo — NÃO fazer:** Não alterar os hooks.
- **Arquivos/objetos esperados:** `src/__tests__/hooks/use-campaigns.test.ts`, `src/hooks/use-campaigns.ts`, `src/__tests__/hooks/use-bounce-alerts.test.ts`.
- **Checklist de conclusão:**
  - [ ] grep -lE "from '@/hooks/use-" src/__tests__/hooks/use-{campaigns,bounce-alerts,email-templates,scheduled-emails,tracked-documents}.test.ts | wc -l → 5
  - [ ] npx vitest run src/__tests__/hooks → passa
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: ADR3-02H1 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E156 — Escrever testes reais de sequências, webhook, tempo real, busca e rastreio

- **Rastreio:** ADR3-02H2
- **Onda / ordem:** onda 6 · depois de E154 · paralelizável com E155, E157, E158
- **Objetivo de negócio:** os hooks de sequência e de tempo real ganham teste de verdade.
- **Tipo:** teste · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** ADR3-02H2 (`adr/003-testing-strategy`): use-email-sequences.test.ts, use-webhook.test.ts, use-realtime-notifications.test.ts (lê o arquivo por fs), use-fulltext-search.test.ts e (…).
- **Escopo — fazer:**
  1. PR: reescrever use-email-sequences.test.ts com renderHook de src/features/sequences/hooks/useEmailSequences.ts.
  2. PR: reescrever use-webhook.test.ts com renderHook de src/hooks/use-webhook.ts (salvar, testar, lista de eventos l.158).
  3. PR: reescrever use-realtime-notifications.test.ts com renderHook de src/hooks/use-realtime-notifications.ts e canal simulado.
  4. PR: fundir use-fulltext-search.test.ts em use-global-data-search.test.tsx (que já importa o hook) e apagar o duplicado.
  5. PR: reescrever src/__tests__/lib/tracking-api.test.ts importando src/features/tracking/lib/tracking-api.ts.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `src/__tests__/hooks/use-email-sequences.test.ts`, `src/features/sequences/hooks/useEmailSequences.ts`, `src/__tests__/hooks/use-webhook.test.ts`.
- **Checklist de conclusão:**
  - [ ] grep -c "features/tracking/lib/tracking-api" src/__tests__/lib/tracking-api.test.ts → ≥1
  - [ ] npx vitest run src/__tests__/hooks src/__tests__/lib → passa
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: ADR3-02H2 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.
