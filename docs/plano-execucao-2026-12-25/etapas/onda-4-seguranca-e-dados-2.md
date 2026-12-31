# Onda 4: Acesso, segurança e dados pessoais — E081 a E090

Objetivo: ninguém entra ou age sem a autorização devida, e o tratamento de dado pessoal fica igual ao que a política promete. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

### E081 — Decidir o caminho de SQL por função e script e trocar o segredo exposto

- **Rastreio:** API-08, MR-20, BD-05, W3-31
- **Onda / ordem:** onda 4 · depois de E002 · paralelizável com E078, E080, E082
- **Objetivo de negócio:** um endereço sensível que está em arquivo público deixa de valer.
- **Tipo:** segredo · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D09
- **Contexto mínimo:** API-08, MR-20 e BD-05: detalhe só no item da fonte e no relato ao dono; reconfirmar antes de mexer.
- **Escopo — fazer:**
  1. Decisão do dono: manter ou aposentar o caminho de SQL por função e por script.
  2. Troca do segredo no provedor, feita pelo dono, fora do repositório.
  3. PR tirando o endereço do script (ou apagando o script) e registrando em `docs/agentes/banco.md` a data em que o valor antigo foi invalidado.
  4. Se aposentar: PR removendo a função e o bloco dela em `supabase/config.toml`; remoção em produção com o sim do dono.
  5. Leitura no banco: confirmar que execução livre de SQL não está concedida a `anon` nem a `authenticated`.
- **Escopo — NÃO fazer:** nunca copiar o valor do endereço para PR, issue, log ou documento; não reescrever o histórico do git sem o sim do dono.
- **Arquivos/objetos esperados:** `supabase/functions/mcp-query/index.ts`, `scripts/seed-via-mcp.py`, `supabase/config.toml`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] Ajuste aplicado e lido depois, com data (segredo: só o nome)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: W3-31, API-08, MR-20, BD-05 → resolvido
- **Evidência a anexar:** leitura antes e depois, com data, sem valor · **Rollback:** manter a credencial anterior válida até provar a nova · **Se travar:** regra 11.

### E082 — Encerrar o projeto antigo cujas chaves ficaram no histórico do repositório

- **Rastreio:** SY-1.1
- **Onda / ordem:** onda 4 · depois de E005 · paralelizável com E081, E083, E084
- **Objetivo de negócio:** as chaves antigas que estão no histórico público deixam de abrir qualquer coisa.
- **Tipo:** segredo · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D09
- **Contexto mínimo:** SY-1.1: detalhe só no item da fonte e no relato ao dono; reconfirmar antes de mexer.
- **Escopo — fazer:**
  1. Decisão do dono: apagar/pausar o projeto antigo ou rotacionar a chave dele (segredo: exige o sim do dono).
  2. PR só de documento: registrar em SYSTEM_AUDIT.md §1.1 o fecho (data e o que foi feito).
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `SYSTEM_AUDIT.md`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] Ajuste aplicado e lido depois, com data (segredo: só o nome)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: SY-1.1 → resolvido
- **Evidência a anexar:** leitura antes e depois, com data, sem valor · **Rollback:** manter a credencial anterior válida até provar a nova · **Se travar:** regra 11.

### E083 — Filtrar por usuário os canais de tempo real que já têm dono na tabela

- **Rastreio:** SY-1.10
- **Onda / ordem:** onda 4 · depois de E003 · paralelizável com E082, E085, E086
- **Objetivo de negócio:** cada usuário recebe em tempo real só os próprios eventos.
- **Tipo:** front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** SY-1.10: detalhe só no item da fonte e no relato ao dono; reconfirmar antes de mexer.
- **Escopo — fazer:**
  1. Leitura: select tablename, policyname, cmd, qual from pg_policies where tablename in ('tracking_events','fraud_alerts','tracked_emails','link_click_events') and cmd in ('SELECT','ALL'); confirmar que toda política de leitura amarra ao dono.
  2. PR 1 (front, R1): fraud_alerts e tracked_emails têm user_id - adicionar filter: `user_id=eq.${user.id}` em use-realtime-notifications.ts:243-249 e RealtimeAnalyticsTab.tsx:88.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `src/hooks/use-realtime-notifications.ts`, `src/components/dashboard/RealtimeAnalyticsTab.tsx`.
- **Checklist de conclusão:**
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: parte desta etapa anotada em SY-1.10
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E084 — Dar dono às tabelas de evento e filtrar os canais de tempo real restantes

- **Rastreio:** SY-1.10
- **Onda / ordem:** onda 4 · depois de E014, E083 · paralelizável com E082, E086, E087
- **Objetivo de negócio:** os canais de evento de rastreio e de clique passam a ter filtro por usuário.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** SY-1.10: detalhe só no item da fonte e no relato ao dono; reconfirmar antes de mexer.
- **Escopo — fazer:**
  1. PR de preparação (R3): migration + volta adicionando user_id a tracking_events e link_click_events (preenchido por gatilho a partir de tracked_emails/tracked_links) com índice.
  2. Aplicação da migration pelo workflow migrations-producao.yml (sim do dono).
  3. PR 2 (front): filtro por user_id nos canais de tracking_events (use-realtime-notifications.ts:214-220, DashboardHome.tsx:180) e link_click_events (RealtimeAnalyticsTab.tsx:104).
  4. Teste src/__tests__/hooks/use-realtime-notifications.test.ts conferindo que todo .on('postgres_changes') recebe filter.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `supabase/migrations/<timestamp>_<slug>.sql` (novo), `supabase/voltas/<timestamp>_<slug>/volta.sql` (novo), `.github/workflows/migrations-producao.yml`, `src/hooks/use-realtime-notifications.ts`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Migration aplicada pelo fluxo oficial (id do run) e `volta.sql` na PR
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: SY-1.10 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** aplicar o `volta.sql` da própria PR; reverter a PR não desfaz o banco · **Se travar:** regra 11.

### E085 — Decidir onde fica o contador de limite de requisições e criar a base no banco

- **Rastreio:** SY-1.8, SY-7.RATE, I6-06, ADR2-05
- **Onda / ordem:** onda 4 · depois de E014 · paralelizável com E083, E087, E088
- **Objetivo de negócio:** o limite de requisições passa a valer somando todas as instâncias.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D30
- **Contexto mínimo:** fonte `SYSTEM_AUDIT`, `IMPLEMENTACAO-CONCLUIDA-v6`, `adr/002-edge-functions-architecture`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (SY-1.8) Decisão do dono: guardar o contador no Postgres (tabela + função atômica, sem custo novo) ou em Redis gerenciado (custo novo).
  2. (SY-1.8) PR de preparação (opção Postgres): migration com tabela rate_limit_counters (chave, janela, contagem), função rate_limit_hit(p_key, p_max, p_window_seconds) atômica, limpeza por pg_cron e volta em supabase/voltas/.
  3. (SY-1.8) Aplicação em produção pelo workflow migrations-producao.yml (sim do dono).
  4. (ADR2-05) Rate limit: janela deslizante e Deno KV: PR só de documento: corrigir o ADR ('janela fixa em memória' até SY-1.8 entrar).
- **Escopo — NÃO fazer:** Não medir abertura de pixel com consulta cara (tracking precisa responder rápido): contador com upsert único.
- **Arquivos/objetos esperados:** `supabase/migrations/<timestamp>_<slug>.sql` (novo), `supabase/voltas/<timestamp>_<slug>/volta.sql` (novo), `.github/workflows/migrations-producao.yml`, `supabase/functions/_shared/rate-limit.ts`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] mesmos checks de SY-1.8
  - [ ] rg -n 'Deno KV' docs/adr/002-edge-functions-architecture.md -> 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Migration aplicada pelo fluxo oficial (id do run) e `volta.sql` na PR
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: SY-7.RATE, I6-06, ADR2-05 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** aplicar o `volta.sql` da própria PR; reverter a PR não desfaz o banco · **Se travar:** regra 11.

### E086 — Fazer as funções usarem o contador compartilhado e devolverem os cabeçalhos de limite

- **Rastreio:** SY-1.8, I8-02, SE-06, OW-V11.1, API-06
- **Onda / ordem:** onda 4 · depois de E085 · paralelizável com E083, E084, E087
- **Objetivo de negócio:** quem estoura o limite recebe a mesma resposta em qualquer função.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D30
- **Contexto mínimo:** fonte `SYSTEM_AUDIT`, `IMPLEMENTACAO-COMPLETA-v8`, `SECURITY`, `OWASP-ASVS-L2-CHECKLIST`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (SY-1.8) PR 2: supabase/functions/_shared/rate-limit.ts - checkRateLimit passa a chamar a função do banco, mantendo a assinatura; cai para o Map local se o banco falhar; teste rate-limit_test.ts.
  2. (SY-1.8) PR 3: devolver X-RateLimit-Limit/Remaining/Reset e Retry-After em um helper único (secureErrorResponse 429) e trocar nas 36 funções.
  3. (SY-1.8) PR 4: check-rate-limit usar o mesmo helper (remover o Map da linha 26) e atualizar docs/API-REFERENCE-COMPLETE.md e SECURITY.md.
  4. (SE-06) PR 1 (junto com SY-1.8, PR 3): o helper único de 429 registrar o estouro com createLogger (campos: função, chave, limite) - sem gravar em tabela a cada requisição.
  5. (SE-06) PR 2: ip-whitelist.ts registrar o bloqueio com createLogger em vez de console.warn.
  6. (API-06) PR 2 (código, R2): conferir a intenção de webhook-dispatch/index.ts:151 e corrigir para (ip, 'webhook-dispatch', 100, 60) ou (…, 60, 60), com teste.
- **Escopo — NÃO fazer:** Não medir abertura de pixel com consulta cara (tracking precisa responder rápido): contador com upsert único.
- **Arquivos/objetos esperados:** `supabase/functions/_shared/rate-limit.ts`, `SECURITY.md`, `supabase/functions/check-rate-limit/index.ts`.
- **Checklist de conclusão:**
  - [ ] rg -n 'Rate limit distribuido' docs/OWASP-ASVS-L2-CHECKLIST.md -> 0 linhas
  - [ ] rg -n 'new Map<string, \{ count' supabase/functions -> só o fallback em _shared/rate-limit.ts
  - [ ] curl de 61 chamadas seguidas a get-tracking-stats com token válido -> a 61ª devolve 429 com Retry-After
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: OW-V11.1, SY-1.8, I8-02 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E087 — Subir o mínimo de senha para 12 no servidor de login e ligar a checagem de senha vazada

- **Rastreio:** OW-V2.1
- **Onda / ordem:** onda 4 · depois de E005 · paralelizável com E084–E086
- **Objetivo de negócio:** a regra de senha da tela passa a valer também para quem fala direto com o servidor.
- **Tipo:** config · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D31
- **Contexto mínimo:** OW-V2.1 (`OWASP-ASVS-L2-CHECKLIST`): O cadastro e a redefinição já exigem 12 (PASSWORD_MIN_LENGTH em src/schemas/password.ts:8, usado por Auth.tsx:7,66 e (…).
- **Escopo — fazer:**
  1. PR 1: src/pages/ResetPassword.tsx - trocar os dois 'password.length >= 8' (L94 e L248) por PASSWORD_MIN_LENGTH ou por passwordRequirements; teste em src/__tests__ cobrindo 11 caracteres = inválida.
  2. Leitura: ler o mínimo de senha e a proteção de senha vazada do projeto xmyvefffgltlrobazrmg (GET /v1/projects/{ref}/config/auth, campos password_min_length e password_hibp_enabled).
  3. Mudança de configuração (R3, sim do dono): subir password_min_length para 12 e ligar a checagem de senha vazada no Supabase Auth.
  4. PR só de documento: corrigir a linha V2.1 de docs/OWASP-ASVS-L2-CHECKLIST.md (12 no front desde src/schemas/password.ts; servidor conforme o resultado do passo 2).
- **Escopo — NÃO fazer:** Não forçar troca de senha dos usuários atuais; configuração do Auth só com o sim do dono.
- **Arquivos/objetos esperados:** `src/pages/ResetPassword.tsx`, `src/schemas/password.ts`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] rg -n 'length >= 8' src/pages/ResetPassword.tsx -> 0 linhas
  - [ ] GET config/auth -> password_min_length = 12
  - [ ] rg -n 'Tamanho: 8' docs/OWASP-ASVS-L2-CHECKLIST.md -> 0 linhas
  - [ ] Ajuste aplicado e lido depois, com data (segredo: só o nome)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: OW-V2.1 → resolvido
- **Evidência a anexar:** leitura antes e depois, com data · **Rollback:** voltar ao valor anterior registrado · **Se travar:** regra 11.

### E088 — Limitar na tela o reenvio de redefinição de senha

- **Rastreio:** W3-14
- **Onda / ordem:** onda 4 · depois de E005 · paralelizável com E085, E089, E090
- **Objetivo de negócio:** o botão de redefinir senha para de aceitar cliques em série.
- **Tipo:** front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** W3-14 (`WAVE3-SCENARIO-SIMULATIONS`): O cenário diz 'depende de rate_limit_logs'. No front, src/pages/ForgotPassword.tsx não tem nenhum limite próprio.
- **Escopo — fazer:**
  1. PR 1: src/pages/ForgotPassword.tsx - bloquear o botão por 60 s após o envio (contador visível) e tratar o 429 do Auth com mensagem clara; criar src/__tests__/pages/ForgotPassword.test.tsx com esses dois casos.
  2. PR só de documento: reescrever o item 14 com o valor lido no passo 1.
- **Escopo — NÃO fazer:** Não mudar configuração do Auth sem o sim do dono.
- **Arquivos/objetos esperados:** `src/pages/ForgotPassword.tsx`, `src/__tests__/pages/ForgotPassword.test.tsx` (novo).
- **Checklist de conclusão:**
  - [ ] GET config/auth -> rate_limit_email_sent <= 4 por hora (ou o valor decidido)
  - [ ] npx vitest run src/__tests__/pages/ForgotPassword.test.tsx -> passa com o caso de 429
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: W3-14 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E089 — Registrar a decisão sobre sessão no armazenamento do navegador

- **Rastreio:** OW-V3.2, SY-1.13, W3-55
- **Onda / ordem:** onda 4 · depois de E001 · paralelizável com E088, E090, E091
- **Objetivo de negócio:** o risco fica aceito por escrito ou vira item de trabalho, em vez de constar como resolvido.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D31
- **Contexto mínimo:** fonte `OWASP-ASVS-L2-CHECKLIST`, `SYSTEM_AUDIT`, `WAVE3-SCENARIO-SIMULATIONS`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (OW-V3.2) PR só de documento: trocar o ✅ da linha V3.2 por 🟡 'risco aceito: sessão em armazenamento do navegador (padrão do SDK); mitigação = CSP em modo bloqueio (OW-V9.1)'.
  2. (OW-V3.2) Decisão do dono registrada no próprio checklist.
  3. (W3-55) Roubo de cookie: 'HttpOnly + Secure + SameSite': PR só de documento: item 55 passa a 🟡 'sessão em armazenamento do navegador; ver OW-V3.2'.
- **Escopo — NÃO fazer:** Não trocar o mecanismo de sessão do Supabase por cookie próprio (arquitetura: exige o sim do dono).
- **Arquivos/objetos esperados:** `src/integrations/supabase/client.ts`, `src/integrations/supabase/previewAuthStorage.ts`.
- **Checklist de conclusão:**
  - [ ] Linha V3.2 de `docs/OWASP-ASVS-L2-CHECKLIST.md` com a decisão, a data e quem decidiu
  - [ ] rg -n 'V3.2.*✅' docs/OWASP-ASVS-L2-CHECKLIST.md -> 0 linhas
  - [ ] rg -n '^55\. ✅' docs/WAVE3-SCENARIO-SIMULATIONS.md -> 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: OW-V3.2, W3-55, SY-1.13 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E090 — Testar o filtro de HTML dos e-mails e decidir a troca por biblioteca

- **Rastreio:** OW-V5.2, ADR4-03, W3-32
- **Onda / ordem:** onda 4 · depois de E001 · paralelizável com E088, E089, E091
- **Objetivo de negócio:** sabe-se com teste o que o filtro de HTML barra antes de ligar envio em massa.
- **Tipo:** teste · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D32
- **Contexto mínimo:** fonte `OWASP-ASVS-L2-CHECKLIST`, `adr/004-security-audit-hardening`, `WAVE3-SCENARIO-SIMULATIONS`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (OW-V5.2) PR só de documento: corrigir a evidência da linha V5.2 (dompurify é override transitivo; sanitizador das edges é por regex).
  2. (OW-V5.2) PR 2: teste supabase/functions/_shared/html-sanitizer_test.ts com vetores conhecidos (svg onload, atributo sem aspas, javascript: com espaço e entidade) e corrigir o que passar.
  3. (OW-V5.2) Decisão: trocar o filtro por regex por biblioteca de sanitização no Deno (dependência nova nas edges).
  4. (ADR4-03) Consequências do ADR de segurança que o código não cumpre por inteiro: PR só de documento: ajustar as três frases do ADR.
  5. (W3-32) XSS em e-mail HTML tratado com DOMPurify: PR só de documento: item 32 passa a 🟡 'filtro por regex'.
- **Escopo — NÃO fazer:** Não introduzir dependência nova nas edges sem o sim do dono.
- **Arquivos/objetos esperados:** `package.json`, `supabase/functions/_shared/html-sanitizer.ts`, `src/components/ui/chart.tsx`, `supabase/functions/_shared/html-sanitizer_test.ts` (novo).
- **Checklist de conclusão:**
  - [ ] rg -n 'package.json:138' docs/OWASP-ASVS-L2-CHECKLIST.md -> 0 linhas
  - [ ] deno test supabase/functions/_shared/html-sanitizer_test.ts -> ok
  - [ ] rg -n 'html-sanitizer.ts` \(DOMPurify\)' docs/WAVE3-SCENARIO-SIMULATIONS.md -> 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: OW-V5.2, W3-32, ADR4-03 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.
