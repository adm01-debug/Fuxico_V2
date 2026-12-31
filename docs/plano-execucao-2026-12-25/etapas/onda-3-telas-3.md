# Onda 3: Telas que prometem o que não existe — E062 a E070

Objetivo: cada botão, aba e página faz o que diz, ou sai da tela por decisão do dono. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

### E062 — Avisar antes de sair com alteração não salva nos formulários principais

- **Rastreio:** UX-5.2, RE-W1-03
- **Onda / ordem:** onda 3 · depois de E001 · paralelizável com E058, E059, E061
- **Objetivo de negócio:** ninguém perde edição de sequência, campanha ou perfil por um clique fora.
- **Tipo:** front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** UX-5.2 (`UX_STRATEGY_PERFECTION`): Ligado em 2 lugares (TemplatesTab.tsx, CreateTrackingDialog.tsx). Sem aviso: Settings.tsx (perfil e preferências), criação/edição de (…). · RE-W1-03 (`ROADMAP-EXCELLENCE`): O hook e o diálogo existem e estão ligados em 2 formulários (TemplatesTab.tsx:50-51,459-464 e CreateTrackingDialog.tsx:25-26).
- **Escopo — fazer:**
  1. PR: aviso em src/pages/Settings.tsx (formulário de perfil).
  2. PR: aviso no editor de sequência (src/components/dashboard/SequencesTab.tsx e sequences/).
  3. PR: aviso em src/components/dashboard/CampaignsTab.tsx e WebhookTab.tsx.
  4. PR: aviso em src/components/dashboard/EmailSchedulingTab.tsx.
  5. PR: teste src/__tests__/hooks/use-unsaved-changes.test.tsx (hoje o hook não tem teste).
- **Escopo — NÃO fazer:** Não bloquear a saída quando nada mudou.
- **Arquivos/objetos esperados:** `src/pages/Settings.tsx`, `src/components/dashboard/SequencesTab.tsx`, `src/components/dashboard/CampaignsTab.tsx`, `src/__tests__/hooks/use-unsaved-changes.test.tsx` (novo).
- **Checklist de conclusão:**
  - [ ] grep -rln "useUnsavedChanges" src --include=*.tsx | grep -v __tests__ | wc -l → ≥5
  - [ ] grep -rln "useUnsavedChanges" src --include=*.tsx | grep -v __tests__ | wc -l → ≥6
  - [ ] npx vitest run src/__tests__/hooks/use-unsaved-changes.test.tsx → passa
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: RE-W1-03, UX-5.2 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E063 — Padronizar o botão Voltar e medir acessibilidade das telas logadas

- **Rastreio:** UX-3.1, UX-4.2, UX-6
- **Onda / ordem:** onda 3 · depois de E001 · paralelizável com E059, E061, E064
- **Objetivo de negócio:** as telas logadas passam por checagem automática de acessibilidade.
- **Tipo:** front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D25
- **Contexto mínimo:** fonte `UX_STRATEGY_PERFECTION`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (UX-3.1) Padronização dos controles de navegação: PR: trocar o botão manual por <BackButton> em src/pages/Pricing.tsx e src/pages/ForgotPassword.tsx.
  2. (UX-3.1) PR: idem em src/pages/TwoFactorAuth.tsx:205 e src/components/dashboard/sequences/SequenceDetail.tsx.
  3. (UX-4.2) Rótulos e papéis ARIA em todo elemento interativo: PR: e2e/accessibility-app.spec.ts com sessão autenticada rodando axe em /dashboard, /settings e /security.
  4. (UX-4.2) PR: corrigir as violações críticas e sérias que o novo spec apontar, uma tela por PR.
  5. (UX-6) Métricas de UX e teste A/B da posição do botão Voltar: decisão do dono; em seguida PR só de docs marcando a seção 6 de UX_STRATEGY_PERFECTION.md como descartada.
- **Escopo — NÃO fazer:** Não mudar o destino do voltar de cada tela.
- **Arquivos/objetos esperados:** `src/pages/Pricing.tsx`, `src/pages/ForgotPassword.tsx`, `src/pages/TwoFactorAuth.tsx`, `e2e/accessibility-app.spec.ts` (novo).
- **Checklist de conclusão:**
  - [ ] grep -rln "ArrowLeft" src/pages --include=*.tsx | wc -l → 0
  - [ ] npx playwright test e2e/accessibility-app.spec.ts --project=chromium → passa
  - [ ] rg -c "descartad" UX_STRATEGY_PERFECTION.md → ≥1
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: UX-3.1, UX-4.2, UX-6 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E064 — Seguir o plano próprio de design (PLANO-150) sem duplicá-lo aqui

- **Rastreio:** DS-01, G114, G113, UX-3.2
- **Onda / ordem:** onda 3 · depois de E001 · paralelizável com E063, E065, E066
- **Objetivo de negócio:** o refinamento visual segue no plano dele; este plano só registra a ordem e fecha a onda 1.
- **Tipo:** docs · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D25
- **Contexto mínimo:** fonte `auditoria-design/PLANO-150`, `garimpo/INVENTARIO`, `UX_STRATEGY_PERFECTION`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (DS-01) Registrar que as PRs #196 e #197 entraram em 31/12 (E004, E005, E007, E010 e E016 a E020) e que o PLANO-150 está com 21 etapas feitas e 130 abertas.
  2. (G114) Uma PR por etapa restante da onda 1 do PLANO-150 (E021 a E024), na ordem do plano, marcando `Status: [x]` na mesma PR.
  3. (UX-3.2) Leitura: listar em docs/auditoria-design/PLANO-150.md as etapas de contraste e elevação e executar por lá (DS-01).
- **Escopo — NÃO fazer:** não executar aqui as 130 etapas abertas do PLANO-150; uma etapa dele = uma PR, pela regra do próprio plano.
- **Arquivos/objetos esperados:** `docs/auditoria-design/PLANO-150.md`.
- **Checklist de conclusão:**
  - [ ] `docs/auditoria-design/PLANO-150.md` com E021 a E024 marcadas e o link de cada PR
  - [ ] grep -c "Status: \[ \]" docs/auditoria-design/PLANO-150.md → cai a cada PR
  - [ ] grep -c "Status: \[ \]" docs/auditoria-design/PLANO-150.md → 136 após a PR #196
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: UX-3.2, G113, G114, DS-01 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E065 — Ligar a trava de edição simultânea nos hooks de campanhas e sequências

- **Rastreio:** RE-W1-08, RE-W2-03
- **Onda / ordem:** onda 3 · depois de E042 · paralelizável com E064, E066, E067
- **Objetivo de negócio:** duas pessoas editando a mesma campanha não se sobrescrevem em silêncio.
- **Tipo:** front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** RE-W1-08 (`ROADMAP-EXCELLENCE`): O banco tem coluna version e gatilho de incremento (migration 20260711153115 l.6-32), e src/services/campaigns.service.ts:51-65 confere a (…). · RE-W2-03 (`ROADMAP-EXCELLENCE`): src/services/campaigns.service.ts e sequences.service.ts existem com teste, mas nenhum hook ou componente importa @/services.
- **Escopo — fazer:**
  1. PR: src/hooks/use-campaigns.ts passa a atualizar por campaignsService.update(id, version, patch) e trata OptimisticLockError com aviso "alguém alterou, recarregue".
  2. PR: mesmo ajuste no hook de sequências (src/features/sequences/hooks/useEmailSequences.ts) com sequencesService.
  3. PR: teste src/__tests__/hooks/use-campaigns.test.ts cobrindo versão divergente (0 linhas devolvidas → erro tratado).
- **Escopo — NÃO fazer:** Sem migration: a coluna já existe.
- **Arquivos/objetos esperados:** `src/hooks/use-campaigns.ts`, `src/features/sequences/hooks/useEmailSequences.ts`, `src/__tests__/hooks/use-campaigns.test.ts`.
- **Checklist de conclusão:**
  - [ ] grep -c "campaignsService" src/hooks/use-campaigns.ts → ≥1
  - [ ] npx vitest run src/__tests__/hooks/use-campaigns.test.ts → passa
  - [ ] grep -rln "@/services" src/hooks src/features | wc -l → ≥2
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: RE-W1-08, RE-W2-03 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E066 — Alinhar a configuração remota da extensão com o que o servidor devolve

- **Rastreio:** EX-04
- **Onda / ordem:** onda 3 · depois de E001 · paralelizável com E064, E065
- **Objetivo de negócio:** o que o servidor muda na extensão passa a ser o que a extensão lê.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** EX-04 (`agentes/extensao-chrome`): Alinhar o contrato: hoje a única coisa que o servidor muda na extensão é o número da versão, e muda errado.
- **Escopo — fazer:**
  1. PR edge get-config: em supabase/functions/get-config/index.ts:23-41 acrescentar as chaves que a extensão lê (features.emailTracking, linkTracking, documentTracking, bounceDetection, emailAudit, webhooks, geolocation: false) mantendo as antigas, e parar de devolver 'version' como versão da extensão (renomear para configVersion); atualizar supabase/functions/get-config/index_test.ts.
  2. PR extensão: em chrome-extension/config.js:93 não sobrescrever VERSION; subir a versão em manifest.json:5 e config.js:17; regenerar o zip (EX-05).
  3. PR docs: atualizar docs/agentes/extensao-chrome.md:30-33 com o contrato real (quais chaves o servidor controla).
- **Escopo — NÃO fazer:** Não remover as chaves antigas do get-config (extensões instaladas não atualizam junto); não ligar geolocation.
- **Arquivos/objetos esperados:** `supabase/functions/get-config/index.ts`, `supabase/functions/get-config/index_test.ts`, `chrome-extension/config.js`.
- **Checklist de conclusão:**
  - [ ] deno test supabase/functions/get-config/index_test.ts → passa
  - [ ] rg -c 'emailTracking' supabase/functions/get-config/index.ts → ≥ 1
  - [ ] rg -c 'this.VERSION = remoteConfig.version' chrome-extension/config.js → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: EX-04 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E067 — Regenerar por script o pacote da extensão que o site oferece

- **Rastreio:** EX-05, EX-01
- **Onda / ordem:** onda 3 · depois de E066 · paralelizável com E065
- **Objetivo de negócio:** quem baixa a extensão pelo site recebe a versão que fala com o backend atual.
- **Tipo:** front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D26
- **Contexto mínimo:** EX-05 (`agentes/extensao-chrome`): Regenerar o zip a partir de chrome-extension/ (ou tirar do site) e criar um jeito repetível de gerar. · Fecham junto: EX-01.
- **Escopo — fazer:**
  1. PR: criar scripts/build-extension-zip.mjs (empacota chrome-extension/ sem README.md) e o script 'ext:zip' em package.json; rodar e commitar public/fuxico-extension.zip novo.
  2. PR docs: atualizar docs/agentes/extensao-chrome.md:34-35 com o comando npm run ext:zip.
- **Escopo — NÃO fazer:** Não editar o zip à mão; não incluir arquivo fora de chrome-extension/.
- **Arquivos/objetos esperados:** `README.md`, `package.json`, `scripts/build-extension-zip.mjs` (novo).
- **Checklist de conclusão:**
  - [ ] unzip -p public/fuxico-extension.zip config.js | rg -c 'xmyvefffgltlrobazrmg' → 1
  - [ ] unzip -p public/fuxico-extension.zip config.js | rg -c 'npjfwzzapbtcguoupozd|lovable' → 0
  - [ ] unzip -p public/fuxico-extension.zip config.js | cmp - chrome-extension/config.js → sem diferença
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: EX-01, EX-05 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E068 — Consertar o login com Google e o botão de ajuda da extensão

- **Rastreio:** EX-09, EX-10
- **Onda / ordem:** onda 3 · depois de E067 · paralelizável com nenhuma
- **Objetivo de negócio:** o usuário da extensão consegue entrar com Google e o botão de ajuda abre uma página que existe.
- **Tipo:** front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D26
- **Contexto mínimo:** EX-09 (`chrome-extension/README`): O fluxo existe no popup, mas depende de rota e permissão que não existem. Não foi testado em navegador. · EX-10 (`agentes/extensao-chrome`): Corrigir o destino do link.
- **Escopo — fazer:**
  1. (EX-09) PR extensão: acrescentar o host do painel em host_permissions de chrome-extension/manifest.json:19-22 (ou trocar o fluxo por chrome.identity.launchWebAuthFlow) e subir a versão.
  2. (EX-09) PR front: criar a rota /auth/callback em src/App.tsx que conclui a sessão e fecha a aba, com teste de rota.
  3. (EX-10) PR extensão: em chrome-extension/popup/popup.js:521 apontar para uma rota existente (ex.: '/' ou '/settings') e regenerar o zip.
- **Escopo — NÃO fazer:** Não pedir permissão '<all_urls>'.
- **Arquivos/objetos esperados:** `chrome-extension/manifest.json`, `src/App.tsx`, `chrome-extension/popup/popup.js`.
- **Checklist de conclusão:**
  - [ ] rg -c 'auth/callback' src/App.tsx → ≥ 1
  - [ ] rg -c 'fuxico-v2.vercel.app|identity' chrome-extension/manifest.json → ≥ 1
  - [ ] rg -c "/help" chrome-extension/popup/popup.js → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: EX-09, EX-10 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E069 — Decidir a validação automática e a publicação da extensão na loja

- **Rastreio:** EX-06, EX-08
- **Onda / ordem:** onda 3 · depois de E067 · paralelizável com nenhuma
- **Objetivo de negócio:** a extensão ganha checagem automática e ícones próprios; a ida para a loja fica decidida.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D26
- **Contexto mínimo:** EX-06 (`agentes/extensao-chrome`): Nada no CI valida ou empacota a extensão. · EX-08 (`chrome-extension/README`): Os ícones não são os tamanhos pedidos e a extensão não está na loja.
- **Escopo — fazer:**
  1. (EX-06) Com o sim do dono: PR em .github/workflows/ci.yml com job 'extension' (node --check em chrome-extension/**/*.js; jq . chrome-extension/manifest.json; npm run ext:zip e git diff --exit-code public/fuxico-extension.zip).
  2. (EX-08) PR: gerar icon16/32/48/128.png em PNG real a partir do logo e trocar em chrome-extension/icons/.
  3. (EX-08) PR front: em src/components/landing/FooterSection.tsx:55 apontar para a página de instalação real (ou tirar o link até publicar).
  4. (EX-08) Se o dono decidir publicar: ele cria a conta e envia o zip gerado em EX-05 (ação do dono).
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `.github/workflows/ci.yml`, `chrome-extension/manifest.json`, `src/components/landing/FooterSection.tsx`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] rg -c 'chrome-extension' .github/workflows/ci.yml → ≥ 1
  - [ ] job extension do run de CI → success
  - [ ] file chrome-extension/icons/icon16.png | rg -c 'PNG image data, 16 x 16' → 1
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: EX-06, EX-08 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E070 — Verificar a onda 3 em produção: telas sem botão morto, extensão baixada do site, exportação e planos como o dono decidiu

- **Rastreio:** todos os IDs das etapas da onda 3
- **Onda / ordem:** onda 3 · depois de E047–E069 · paralelizável com nenhuma
- **Objetivo de negócio:** a onda só fecha quando cada botão, aba e página faz o que diz, ou sai da tela por decisão do dono.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** IDs e evidências estão nas etapas desta onda.
- **Escopo — fazer:**
  1. Exercitar em produção, só leitura ou com registro de teste, os comportamentos do título.
  2. Anexar as evidências e listar o que ficou bloqueado e por qual decisão.
- **Escopo — NÃO fazer:** não corrigir o que reprovar: reabrir a etapa de origem.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] Etapas E047–E069: cada uma ✅ concluída ou ⛔ bloqueada com a decisão que falta
  - [ ] Uma evidência de produção por comportamento do título (consulta, chamada, run ou captura, com data)
  - [ ] Rotinas do último push da `main` com conclusão `success` ou a falha ligada a uma etapa aberta
  - [ ] Resultado registrado no plano + decisão de fluxo (abrir a próxima onda / reabrir Exxx)
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** não se aplica: só leitura · **Se travar:** regra 11.
