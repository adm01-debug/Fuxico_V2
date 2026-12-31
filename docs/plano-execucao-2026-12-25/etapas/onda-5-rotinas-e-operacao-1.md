# Onda 5: Rotinas, publicação e operação — E107 a E113

Objetivo: as rotinas automáticas da main ficam verdes pelo motivo certo, e backup, ambiente de teste e monitoramento saem do papel ou saem dos documentos. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

Dependências entre as etapas desta onda e das anteriores:

```mermaid
graph LR
  E001 --> E107 & E110 & E113 & E114 & E124 & E126 & E136 & E137
  E107 --> E108
  E009 --> E109 & E117
  E110 --> E111
  E006 --> E112 & E133 & E135
  E112 --> E115
  E113 --> E115 & E121
  E115 --> E116 & E122 & E123
  E047 --> E118
  E118 --> E119
  E119 --> E120
  E124 --> E125
  E005 --> E127 & E135
  E127 --> E128 & E129
  E015 --> E130
  E130 --> E131
  E008 --> E132
  E028 --> E134
  subgraph fim [verificação da onda]
    E138
  end
```

### E107 — Consertar a rotina de changelog, vermelha em todo push desde a PR #191

- **Rastreio:** CI-19, G056, V4-7
- **Onda / ordem:** onda 5 · depois de E001 · paralelizável com E109–E111
- **Objetivo de negócio:** a main para de mostrar uma rotina vermelha a cada merge.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D37
- **Contexto mínimo:** CI-19 (`agentes/github-ci`): Corrigir ou desligar. O YAML de hoje publica por PR e tem dois defeitos certos: (1) `git push origin (…). · V4-7 (`FUXICO-MELHORIAS-PENDENTES-v4`): CHANGELOG.md existe, mas o workflow Changelog falhou nos 7 pushes na main desde 30/12 18:40Z (FATOS), depois da PR #191. · Fecham junto: G056.
- **Escopo — fazer:**
  1. (CI-19) Leitura: `gh run view <id do último Changelog> -R adm01-debug/Fuxico_V2 --log-failed`; anotar a mensagem.
  2. (CI-19) PR (deixar aberta, chamar o dono) em .github/workflows/changelog.yml: remover o gatilho `push` (linhas 9-12), mantendo `release: published`; ou, se o dono quiser manter por push, trocar a linha 62 por push com `--force` e tirar o `[skip ci]` da linha 59.
  3. (CI-19) Apagar a branch remota `chore/changelog-automatico` se existir sem PR.
  4. (CI-19) PR de documentação: corrigir docs/agentes/github-ci.md:60, :64 e :87.
  5. (V4-7) Leitura: gh run list --workflow=changelog.yml -L 7 --json conclusion → 7 failure; ler o log do último.
- **Escopo — NÃO fazer:** Não dar bypass do ruleset ao bot.
- **Arquivos/objetos esperados:** `.github/workflows/changelog.yml`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] gh run list --workflow=changelog.yml -L 1 --json conclusion → success
  - [ ] `gh run list -R adm01-debug/Fuxico_V2 --workflow Changelog --branch main -L 3 --json conclusion --jq '[.[].conclusion]|unique'` → ["success"] ou lista vazia (gatilho removido)
  - [ ] `rg -n 'main verde em Changelog|está \*\*verde\*\* em Changelog' docs/agentes/github-ci.md` → 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: V4-7, CI-19, G056 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E108 — Decidir versão e release: ligar de fato ou tirar a promessa

- **Rastreio:** CI-31, CT-06
- **Onda / ordem:** onda 5 · depois de E107 · paralelizável com E109–E111
- **Objetivo de negócio:** o repositório para de prometer versão numerada que nunca existiu.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D37
- **Contexto mínimo:** CI-31 (`agentes/github-ci`): Decidir se há release versionada. Não existe nenhuma tag (`git tag` vazio), o package.json está em 0.0.0 e o build do workflow (linha 29) (…). · CT-06 (`CHANGELOG`): Decidir se o produto terá versões. Tudo está em [Unreleased] (única seção `## [`), não há tag, o package.json está em 0.0.0, as entradas (…).
- **Escopo — fazer:**
  1. (CI-31) PR (deixar aberta, chamar o dono): apagar .github/workflows/release.yml.
  2. (CI-31) PR de documentação: tirar a linha 90 de docs/agentes/github-ci.md.
  3. (CT-06) Decisão do dono.
  4. (CT-06) PR em cliff.toml (cabeçalho, linhas 8-16) tirando a menção a Semantic Versioning, se a decisão for publicação contínua.
- **Escopo — NÃO fazer:** Não criar tag para 'testar' o workflow.
- **Arquivos/objetos esperados:** `.github/workflows/release.yml`, `cliff.toml`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] `test -e .github/workflows/release.yml; echo $?` → 1
  - [ ] `rg -c 'Semantic Versioning' cliff.toml CHANGELOG.md` → 0 ocorrências (se publicação contínua)
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: CI-31, CT-06 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E109 — Fazer a geração diária dos tipos do banco voltar a rodar

- **Rastreio:** CI-16, BD-11, RE-C11
- **Onda / ordem:** onda 5 · depois de E009 · paralelizável com E107, E108, E110
- **Objetivo de negócio:** o front volta a ser compilado contra o banco de hoje; os tipos do repositório são de 05/12.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D38
- **Contexto mínimo:** fonte `agentes/github-ci`, `agentes/banco`, `ROADMAP-EXCELLENCE`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. Leitura: `gh run list -R adm01-debug/Fuxico_V2 --workflow 'Supabase Types Codegen' -L 5` e `gh run view <id> --log-failed`; anotar a linha de erro.
  2. Leitura: `gh api repos/adm01-debug/Fuxico_V2/actions/permissions/workflow --jq .can_approve_pull_request_reviews` (false = o bot não pode criar PR).
  3. Com o sim do dono: ligar 'Allow GitHub Actions to create and approve pull requests' (configuração, sem PR).
  4. PR (deixar aberta, chamar o dono) em .github/workflows/supabase-codegen.yml: tirar o passo setup-bun (linha 16), gerar em arquivo temporário e só mover se o comando der certo, trocar o e-mail do bot por noreply do GitHub.
  5. Disparar o workflow à mão (workflow_dispatch) e conferir a PR `chore/supabase-types-automatico`.
  6. PR de documentação: atualizar docs/agentes/github-ci.md:57, :92 e docs/agentes/banco.md:53-56.
- **Escopo — NÃO fazer:** Não editar types.ts à mão; não voltar ao push direto na main.
- **Arquivos/objetos esperados:** `.github/workflows/supabase-codegen.yml`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] `gh run list -R adm01-debug/Fuxico_V2 --workflow 'Supabase Types Codegen' -L 1 --json conclusion --jq '.[0].conclusion'` → success
  - [ ] `rg -c 'indicadores_360_chaves' src/integrations/supabase/types.ts` → ≥ 1 depois de a PR do bot entrar (se a migration já estiver aplicada, FM-12)
  - [ ] Ver CI-16
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: CI-16, BD-11, RE-C11 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E110 — Fazer o teste de carga parar de falhar e de mirar a produção

- **Rastreio:** CI-17, CI-30, CI-13, RE-W1-07
- **Onda / ordem:** onda 5 · depois de E001 · paralelizável com E107–E109
- **Objetivo de negócio:** o teste semanal deixa de bater no sistema que os clientes usam.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D39
- **Contexto mínimo:** fonte `agentes/github-ci`, `ROADMAP-EXCELLENCE`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (CI-17) Leitura: `gh run view <id do último Load Test> -R adm01-debug/Fuxico_V2 --log-failed` e anotar se a falha é instalação do k6, limite estourado ou bloqueio por rate limit.
  2. (CI-17) PR (deixar aberta, chamar o dono): remover o bloco `schedule` de .github/workflows/load-test.yml:10-12 e trocar o fallback de produção (linhas 52-55) por `exit 1` com mensagem quando BASE_URL estiver vazio em evento que não seja workflow_dispatch.
  3. (CI-17) PR de documentação: corrigir docs/agentes/github-ci.md:58 e :89.
  4. (CI-30) PR (deixar aberta, chamar o dono) em .github/workflows/load-test.yml: corrigir as linhas 6-7 e os rótulos/limites das linhas 84-85 para os do script.
  5. (CI-30) PR de documentação: corrigir docs/agentes/github-ci.md:89.
  6. (CI-13) Teste de carga falhava por falta do secret LOAD_TEST_BASE_URL: PR de documentação: reescrever docs/agentes/github-ci.md:47 e :58 com a causa atual (após CI-17).
  7. (RE-W1-07) Teste de carga k6 a 500 RPS: leitura: gh run list --workflow=load-test.yml -L 9 --json conclusion → 9 failure; ler o log.
- **Escopo — NÃO fazer:** Não aumentar a carga nem apontar 'load'/'stress' para a produção.
- **Arquivos/objetos esperados:** `.github/workflows/load-test.yml`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] gh run list --workflow=load-test.yml -L 1 --json conclusion → success, com alvo que não seja a produção
  - [ ] `rg -n 'LOAD_TEST_BASE_URL. ausente' docs/agentes/github-ci.md` → 0 linhas
  - [ ] `rg -c 'cron:' .github/workflows/load-test.yml` → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: RE-W1-07, CI-13, CI-17, CI-30 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E111 — Validar com carga os endereços reais de rastreio e alinhar a meta de tempo

- **Rastreio:** W3-56, SL-02, RE-B7, ST-07
- **Onda / ordem:** onda 5 · depois de E110 · paralelizável com E107, E108, E112
- **Objetivo de negócio:** a meta de tempo do pixel passa a ser um número medido.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D39
- **Contexto mínimo:** fonte `WAVE3-SCENARIO-SIMULATIONS`, `SLO`, `ROADMAP-EXCELLENCE`, `STAGING-SETUP`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (W3-56) Teste de carga k6 validando os endpoints de tracking e o tratamento de bounce: leitura: gh run view do último Load Test e copiar a causa da falha.
  2. (W3-56) Decisão do dono: alvo do teste (produção, preview ou projeto de staging) e janela.
  3. (W3-56) PR (sim do dono - workflow + secret): corrigir os caminhos para track-pixel/track-link em .github/workflows/load-test.yml, usar o secret LOAD_TEST_BASE_URL e falhar com mensagem clara quando ele faltar.
  4. (W3-56) Rodar o cenário smoke manualmente (workflow_dispatch) e anexar o resumo.
  5. (W3-56) PR só de documento: item 56 passa a ✅ só depois de uma execução verde.
  6. (SL-02) Meta de latência do pixel (100 ms) contradiz a medição registrada no próprio teste (…): PR de documentação em docs/SLO.md:19-23 com a meta revista e a referência à medição.
  7. (RE-B7) PR de remoção de loadtests/chaos.js e loadtests/chaos-extended.js (ou, se o dono quiser manter, PR que exige a variável de alvo e recusa o ref de produção).
  8. (RE-B7) PR de documentação em docs/ROADMAP-EXCELLENCE.md:27, docs/STAGING-SETUP.md:16 e docs/agentes/mapa-repo.md:47.
- **Escopo — NÃO fazer:** Não rodar carga contra produção sem o sim do dono; workflow e secret exigem o sim do dono.
- **Arquivos/objetos esperados:** `.github/workflows/load-test.yml`, `supabase/functions/track-pixel/index.ts`, `supabase/functions/track-link/index.ts`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] gh run list --workflow 'Load Test (k6 - tracking endpoints)' --limit 1 --json conclusion -> success
  - [ ] rg -n 'track-open|track-click' .github/workflows/load-test.yml -> 0 linhas
  - [ ] Ver RE-B7
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: W3-56, ST-07, SL-02, RE-B7 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E112 — Tirar os jobs de publicação que rodam a cada push e não publicam nada

- **Rastreio:** CI-11, VD-09, SY-4.1
- **Onda / ordem:** onda 5 · depois de E006 · paralelizável com E111, E118, E119
- **Objetivo de negócio:** a rotina verde de "deploy" deixa de enganar: quem publica é a Vercel.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D40
- **Contexto mínimo:** fonte `agentes/github-ci`, `agentes/vercel-deploy`, `SYSTEM_AUDIT`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (CI-11) PR (deixar aberta, chamar o dono): remover o job `deploy` inteiro de .github/workflows/deploy.yml:9-41 (checkout, build e passo da Vercel só serviam a ele), mantendo o job deploy-functions.
  2. (CI-11) PR (deixar aberta, chamar o dono): remover de .github/workflows/ci.yml o passo 'Deploy to Vercel' (linhas 243-256), deixando no job só a verificação real de publicação (CI-20).
  3. (CI-11) PR de documentação: atualizar docs/agentes/github-ci.md:46, :81, :84, :96-97 e docs/agentes/vercel-deploy.md:22-25.
  4. (SY-4.1) Deploy de mentira no ci.yml: verificação (precisa de acesso ao time da Vercel): ler o motivo do bloqueio do deployment do commit dca56f5.
  5. (SY-4.1) Decisão do dono: um único caminho de deploy - integração Git da Vercel (remover os jobs de vercel-action) ou vercel-action (criar os 3 secrets).
  6. (SY-4.1) PR (sim do dono - workflow): remover o caminho que não será usado de ci.yml e deploy.yml e documentar em docs/agentes/vercel-deploy.md.
- **Escopo — NÃO fazer:** Não criar os secrets da Vercel sem o sim do dono; não mexer no job deploy-functions nesta PR.
- **Arquivos/objetos esperados:** `.github/workflows/deploy.yml`, `.github/workflows/ci.yml`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] gh api repos/adm01-debug/Fuxico_V2/commits/main/status -> contexto Vercel = success
  - [ ] rg -c 'vercel-action' .github/workflows -> 0 ou os 3 secrets existem
  - [ ] `rg -c 'amondnet/vercel-action' .github/workflows` → 0 ocorrências
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: SY-4.1, CI-11, VD-09 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E113 — Tirar o job que gera um PDF de mentira e tenta escrever direto na main

- **Rastreio:** CI-18, MR-18, SA-08
- **Onda / ordem:** onda 5 · depois de E001 · paralelizável com E118, E119, E124
- **Objetivo de negócio:** nenhuma rotina tenta escrever na main nem regrava relatório com nota inventada.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D40
- **Contexto mínimo:** fonte `agentes/github-ci`, `agentes/mapa-repo`, `SYSTEM_AUDIT_ENTERPRISE`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (CI-18) Job 'audit' do ci.yml gera um PDF de mentira e tenta dar push direto na main: PR (deixar aberta, chamar o dono): remover o job `audit` de .github/workflows/ci.yml:18-40.
  2. (CI-18) PR de remoção de código morto: apagar scripts/generate-pdf.ts e docs/SYSTEM_AUDIT_ENTERPRISE_V3.pdf.
  3. (CI-18) PR de documentação: tirar as menções em docs/agentes/github-ci.md:59, :81, :98-100 e docs/agentes/mapa-repo.md:43, :105-106; AGENTS.md:125-126.
  4. (SA-08) Job "audit" da CI regrava e commita o relatório e um PDF de mentira: com o sim do dono: PR removendo o job audit de .github/workflows/ci.yml:18-40.
  5. (SA-08) PR: apagar scripts/generate-pdf.ts e docs/SYSTEM_AUDIT_ENTERPRISE_V3.pdf e tirar a l.13 do README.md.
  6. (SA-08) Verificação: run de CI da PR verde sem o job "Generate Audit Report".
- **Escopo — NÃO fazer:** Não reescrever o job para publicar por PR: a decisão é remover.
- **Arquivos/objetos esperados:** `.github/workflows/ci.yml`, `scripts/generate-pdf.ts`, `AGENTS.md`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] grep -c "generate-pdf" .github/workflows/ci.yml → 0
  - [ ] test ! -f docs/SYSTEM_AUDIT_ENTERPRISE_V3.pdf → ok
  - [ ] `rg -c 'generate-pdf' .github scripts docs/agentes AGENTS.md` → 0 ocorrências
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: SA-08, CI-18, MR-18 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.
