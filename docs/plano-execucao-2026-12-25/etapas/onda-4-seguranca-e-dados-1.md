# Onda 4: Acesso, segurança e dados pessoais — E071 a E080

Objetivo: ninguém entra ou age sem a autorização devida, e o tratamento de dado pessoal fica igual ao que a política promete. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

Dependências entre as etapas desta onda e das anteriores:

```mermaid
graph LR
  E001 --> E071 & E078 & E089 & E090 & E094 & E097 & E098 & E099 & E102 & E105
  E071 --> E072
  E072 --> E073
  E003 --> E074 & E083 & E092 & E095 & E096
  E074 --> E075 & E076
  E005 --> E077 & E082 & E087 & E088
  E078 --> E079
  E031 --> E080
  E002 --> E081
  E014 --> E084 & E085 & E093 & E095 & E096
  E083 --> E084
  E085 --> E086
  E006 --> E091
  E092 --> E093
  E099 --> E100
  E100 --> E101
  E102 --> E103
  E103 --> E104
  subgraph fim [verificação da onda]
    E106
  end
```

### E071 — Fechar a função de servidor que está sem checagem de autorização

- **Rastreio:** E3-03
- **Onda / ordem:** onda 4 · depois de E001 · paralelizável com nenhuma
- **Objetivo de negócio:** a única função sem checagem própria passa a exigir autorização.
- **Tipo:** edge · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** E3-03: detalhe só no item da fonte e no relato ao dono; reconfirmar antes de mexer.
- **Escopo — fazer:**
  1. Corrigir a função indicada ao dono, em PR pequeno, com a checagem de autorização que falta e teste.
- **Escopo — NÃO fazer:** não descrever a falha em PR, commit ou documento antes de a correção estar publicada.
- **Arquivos/objetos esperados:** ⚠️ confirmar na execução.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] Teste novo da função: chamada sem credencial → 401 ou 403
  - [ ] Dono confirma por escrito que a função indicada no relato foi a corrigida
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: parte desta etapa anotada em E3-03
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E072 — Travar com teste que toda função de servidor tem checagem de autorização

- **Rastreio:** SY-1.7, E3-03
- **Onda / ordem:** onda 4 · depois de E071 · paralelizável com E074–E076
- **Objetivo de negócio:** função nova sem autorização passa a reprovar no teste, em vez de ser achada em auditoria.
- **Tipo:** teste · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** SY-1.7 (`SYSTEM_AUDIT`): Hoje as 53 funções estão com verify_jwt = false no supabase/config.toml (0 com true). A correção declarada na seção 9 foi desfeita. · E3-03: detalhe só no item da fonte e no relato ao dono; reconfirmar antes de mexer.
- **Escopo — fazer:**
  1. (SY-1.7) PR 2: teste supabase/functions/_shared/auth-coverage_test.ts que falha se um index.ts não usar protectedHandler, publicHandler (com a função numa lista nominal de públicas), verifyCronRequest, auth.getUser/getClaims ou verificação de segredo/assinatura.
  2. (E3-03) PR 2: teste supabase/functions/_shared/auth-coverage_test.ts (mesmo de SY-1.7) para impedir recorrência.
- **Escopo — NÃO fazer:** Não mudar verify_jwt em produção sem o sim do dono (quebra tracking, cron e extensão se feito em bloco).
- **Arquivos/objetos esperados:** `supabase/config.toml`, `supabase/functions/_shared/auth-coverage_test.ts` (novo).
- **Checklist de conclusão:**
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: E3-03 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E073 — Decidir a verificação de sessão na borda e corrigir o documento que a dá como ligada

- **Rastreio:** SY-1.7, OW-V4.2
- **Onda / ordem:** onda 4 · depois de E072 · paralelizável com E074–E076
- **Objetivo de negócio:** as funções só de painel ganham uma segunda barreira, se o dono aprovar.
- **Tipo:** config · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D27
- **Contexto mínimo:** SY-1.7 (`SYSTEM_AUDIT`): Hoje as 53 funções estão com verify_jwt = false no supabase/config.toml (0 com true). A correção declarada na seção 9 foi desfeita. · Fecham junto: OW-V4.2.
- **Escopo — fazer:**
  1. PR só de documento: corrigir SYSTEM_AUDIT.md §9 ('JWT habilitado em 9' não vale mais) e apontar para docs/agentes/banco.md.
  2. Decisão do dono (arquitetura): voltar verify_jwt = true nas funções chamadas só pelo dashboard com sessão (ex.: ai-insights, create-tracking, get-tracking-stats) - exige conferir o formato das chaves novas do projeto antes.
- **Escopo — NÃO fazer:** Não mudar verify_jwt em produção sem o sim do dono (quebra tracking, cron e extensão se feito em bloco).
- **Arquivos/objetos esperados:** `SYSTEM_AUDIT.md`, `supabase/functions/ai-insights/index.ts`, `supabase/functions/create-tracking/index.ts`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] deno test --allow-read supabase/functions/_shared/auth-coverage_test.ts -> ok
  - [ ] rg -n 'JWT habilitado em 9' SYSTEM_AUDIT.md -> 0 linhas
  - [ ] Ajuste aplicado e lido depois, com data (segredo: só o nome)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: OW-V4.2, SY-1.7 → resolvido
- **Evidência a anexar:** leitura antes e depois, com data · **Rollback:** voltar ao valor anterior registrado · **Se travar:** regra 11.

### E074 — Exigir segundo fator de quem é admin nas telas administrativas

- **Rastreio:** OW-V2.2
- **Onda / ordem:** onda 4 · depois de E003 · paralelizável com E072, E073, E077
- **Objetivo de negócio:** conta de admin sem segundo fator deixa de abrir permissões, papéis e auditoria.
- **Tipo:** front · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D10
- **Contexto mínimo:** OW-V2.2: detalhe só no item da fonte e no relato ao dono; reconfirmar antes de mexer.
- **Escopo — fazer:**
  1. Leitura no banco: select count(*) from user_roles ur where ur.role='admin' and not exists (select 1 from auth.mfa_factors f where f.user_id=ur.user_id and f.status='verified'); para saber quantos admins ficariam bloqueados.
  2. PR 1 (front): criar src/components/AdminRoute.tsx que, para usuário admin (has_role), lê supabase.auth.mfa.getAuthenticatorAssuranceLevel(): sem fator verificado manda para /two-factor-auth; com fator e sessão ainda sem o segundo passo manda para /mfa-verify com state.from.
  3. PR 2 (front): usar AdminRoute nas rotas /permissions, /roles, /admin/observability e /audit em src/App.tsx; teste src/__tests__/components/AdminRoute.test.tsx cobrindo os três estados.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `src/App.tsx`, `src/components/AdminRoute.tsx` (novo), `src/__tests__/components/AdminRoute.test.tsx` (novo).
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: parte desta etapa anotada em OW-V2.2
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E075 — Exigir segundo fator também na função administrativa do servidor e avisar os admins

- **Rastreio:** OW-V2.2
- **Onda / ordem:** onda 4 · depois de E074 · paralelizável com E072, E073, E076
- **Objetivo de negócio:** a exigência vale mesmo para quem chama o servidor sem passar pela tela.
- **Tipo:** edge · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D10
- **Contexto mínimo:** OW-V2.2: detalhe só no item da fonte e no relato ao dono; reconfirmar antes de mexer.
- **Escopo — fazer:**
  1. PR 3 (edge): supabase/functions/admin-rpc/index.ts recusar com 403 quando o JWT do chamador não tiver aal = 'aal2' (ler de getClaims), com log_security_event.
  2. Comunicar os admins e só então publicar (decisão do dono sobre a data).
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `supabase/functions/admin-rpc/index.ts`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: OW-V2.2 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E076 — Ligar a máquina de estados do segundo fator nas telas e decidir chave de segurança

- **Rastreio:** W3-06, RE-F26, SY-7.MFA, RD-09
- **Onda / ordem:** onda 4 · depois de E074 · paralelizável com E072, E073, E075
- **Objetivo de negócio:** dois cliques seguidos na tela de código não deixam mais a verificação em estado inconsistente.
- **Tipo:** front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D10
- **Contexto mínimo:** fonte `WAVE3-SCENARIO-SIMULATIONS`, `SYSTEM_AUDIT`, `agentes/regras-dominio`; cada passo traz o ID do item, e o título está na matriz. · Fecham junto: RE-F26.
- **Escopo — fazer:**
  1. (W3-06) PR 1: src/pages/MFAVerify.tsx - trocar os useState de loading/erro por useReducer(mfaReducer) e só chamar challenge/verify quando o estado permitir (awaiting_code -> verifying).
  2. (W3-06) PR 2: src/features/security/components/MFASettingsPanel.tsx e src/pages/TwoFactorAuth.tsx - mesmo redutor no fluxo de ativação.
  3. (W3-06) PR 3: criar o teste src/__tests__/pages/MFAVerify.race.test.tsx - dois envios seguidos disparam uma única chamada a supabase.auth.mfa.verify.
  4. (W3-06) PR só de documento: reescrever o item 6 e a nota da conclusão em docs/WAVE3-SCENARIO-SIMULATIONS.md.
  5. (SY-7.MFA) MFA com TOTP e WebAuthn: decisão do dono: WebAuthn entra (usar o fator WebAuthn do Supabase Auth) ou as tabelas ficam como reserva.
  6. (SY-7.MFA) PR: escolher uma única fonte de TOTP (recomendado: nativo do Supabase) e marcar a edge totp/mfa_settings como legado no documento, mantendo só os códigos de reserva.
  7. (RD-09) PR só de documento: reescrever o parágrafo com o caminho real e marcar edge totp, máquina de estado e WebAuthn como 'não ligados'.
- **Escopo — NÃO fazer:** Não instalar XState (ADR-005 rejeita biblioteca de estado).
- **Arquivos/objetos esperados:** `src/pages/MFAVerify.tsx`, `src/features/security/components/MFASettingsPanel.tsx`, `src/pages/TwoFactorAuth.tsx`, `src/__tests__/pages/MFAVerify.race.test.tsx` (novo).
- **Checklist de conclusão:**
  - [ ] rg -ln 'mfaReducer' src --glob '!**/__tests__/**' | wc -l -> >= 2
  - [ ] npx vitest run src/__tests__/pages/MFAVerify.race.test.tsx -> passa
  - [ ] rg -n 'sem plano' docs/WAVE3-SCENARIO-SIMULATIONS.md -> 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: W3-06, SY-7.MFA, RD-09, RE-F26 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E077 — Decidir o papel da lista de IPs e alinhar o código ao que ela realmente faz

- **Rastreio:** I8-01, IP-03
- **Onda / ordem:** onda 4 · depois de E005 · paralelizável com E074, E078, E080
- **Objetivo de negócio:** a lista de IPs para de ser apresentada como controle de acesso que não é.
- **Tipo:** edge · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D28
- **Contexto mínimo:** I8-01: a fonte (`IMPLEMENTACAO-COMPLETA-v8`) já descreve o limite do controle. IP-03: detalhe só no item da fonte e no relato ao dono; reconfirmar antes de mexer.
- **Escopo — fazer:**
  1. Decisão do dono: manter o controle só para tráfego anônimo, com o nome certo nos documentos, ou criar restrição de IP de verdade para funções de admin.
  2. PR de documento com a decisão em `docs/IP-SECURITY.md` e a contagem correta de funções em `docs/IMPLEMENTACAO-COMPLETA-v8.md`.
  3. Se a restrição for aprovada: validação própria para admin em `supabase/functions/_shared/ip-whitelist.ts`, com teste, e o segredo da lista com o sim do dono.
  4. Criar a variável de ambiente de produção das funções, se a leitura da E005 mostrar que falta, e tornar o modo de produção o padrão no código, com teste.
  5. Registrar o estado em `docs/IP-SECURITY.md` e `docs/RUNBOOK.md`.
- **Escopo — NÃO fazer:** não aplicar restrição de IP a função de usuário final; segredo só com o sim do dono.
- **Arquivos/objetos esperados:** `supabase/functions/admin-rpc/index.ts`, `supabase/functions/simulate-tracking-e2e/index.ts`, `supabase/functions/_shared/ip-whitelist.ts`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: I8-01, IP-03 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E078 — Validar o destino antes de todo redirecionamento do rastreio de link

- **Rastreio:** SY-1.3
- **Onda / ordem:** onda 4 · depois de E001 · paralelizável com E077, E080, E081
- **Objetivo de negócio:** o link rastreado não pode ser usado para levar alguém a endereço não validado.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** SY-1.3: detalhe só no item da fonte e no relato ao dono; reconfirmar antes de mexer.
- **Escopo — fazer:**
  1. Em `supabase/functions/track-link/index.ts`, validar o destino logo depois de carregar o link, antes de qualquer saída, com um único ponto de saída.
  2. Teste da função cobrindo destino recusado e destino válido.
  3. Leitura no banco: contar links antigos que passariam a ser recusados e registrar o número.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `supabase/functions/track-link/index.ts`, `supabase/functions/track-link/index_test.ts`.
- **Checklist de conclusão:**
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: parte desta etapa anotada em SY-1.3
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E079 — Varrer as chamadas de saída das funções e fazê-las passar pelo validador de endereço

- **Rastreio:** OW-V5.3, SY-1.3
- **Onda / ordem:** onda 4 · depois de E078 · paralelizável com nenhuma
- **Objetivo de negócio:** nenhuma função chama endereço vindo do banco ou do usuário sem validação.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** OW-V5.3: detalhe só no item da fonte e no relato ao dono; reconfirmar antes de mexer.
- **Escopo — fazer:**
  1. Leitura: listar cada chamada de saída das funções e marcar se há validação de endereço antes.
  2. Um PR por função em que a marcação for "não".
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** ⚠️ confirmar na execução.
- **Checklist de conclusão:**
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: OW-V5.3, SY-1.3 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E080 — Trocar o segredo simples do webhook de sequências por assinatura, com transição

- **Rastreio:** W3-60
- **Onda / ordem:** onda 4 · depois de E031 · paralelizável com E077, E078, E081
- **Objetivo de negócio:** só quem tem a chave consegue acionar sequências, e a chave para de trafegar inteira.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D29
- **Contexto mínimo:** W3-60: detalhe só no item da fonte e no relato ao dono; reconfirmar antes de mexer.
- **Escopo — fazer:**
  1. Validar assinatura com carimbo de tempo no webhook de sequências, reaproveitando o módulo de assinatura que já existe em `_shared`.
  2. Teste da função: assinatura válida, inválida e carimbo velho.
  3. Avisar quem chama e só então desligar o modo antigo, na data que o dono definir.
  4. PR só de documento atualizando o item 60.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `supabase/functions/webhook-sequences/index.ts`, `supabase/functions/_shared/promo-tarefas/assinatura.ts`, `supabase/functions/_shared/signatures.ts`.
- **Checklist de conclusão:**
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: W3-60 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.
