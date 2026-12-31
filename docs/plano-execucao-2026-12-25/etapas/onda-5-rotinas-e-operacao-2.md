# Onda 5: Rotinas, publicação e operação — E114 a E121

Objetivo: as rotinas automáticas da main ficam verdes pelo motivo certo, e backup, ambiente de teste e monitoramento saem do papel ou saem dos documentos. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

### E114 — Decidir o envio de cobertura sem token

- **Rastreio:** CI-12, CT-02
- **Onda / ordem:** onda 5 · depois de E001 · paralelizável com E116–E118
- **Objetivo de negócio:** a cobertura passa a ser publicada de verdade ou o passo sai.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D40
- **Contexto mínimo:** CI-12 (`agentes/github-ci`): Remover o passo `codecov/codecov-action` dos dois workflows ou criar o secret. Hoje `fail_ci_if_error: false` esconde a falha. · CT-02 (`CONTRIBUTING`): Escrever o número real e a regra de subida. O Vitest barra abaixo de 4% de linhas, 3% de funções, 2% de ramos.
- **Escopo — fazer:**
  1. (CI-12) PR (deixar aberta, chamar o dono): remover o passo 'Upload Coverage to Codecov' de .github/workflows/ci.yml:97-103.
  2. (CI-12) Mesma PR ou PR irmã: remover o passo de .github/workflows/test.yml:27-31.
  3. (CI-12) PR de documentação: tirar CODECOV_TOKEN de docs/agentes/github-ci.md:46-47.
  4. (CT-02) PR de documentação em CONTRIBUTING.md:16 com o piso real e a regra.
- **Escopo — NÃO fazer:** Não criar conta/secret sem o sim do dono.
- **Arquivos/objetos esperados:** `.github/workflows/ci.yml`, `.github/workflows/test.yml`, `CONTRIBUTING.md`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] `rg -c 'codecov' .github/workflows` → 0 ocorrências
  - [ ] `rg -c '80%' CONTRIBUTING.md` → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: CI-12, CT-02 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E115 — Parar de rodar lint, testes e análise duas vezes em cada push e PR

- **Rastreio:** CI-35, CI-38, CT-03
- **Onda / ordem:** onda 5 · depois de E112, E113 · paralelizável com E119, E124, E125
- **Objetivo de negócio:** cada PR espera metade do tempo pelas mesmas checagens.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D40
- **Contexto mínimo:** fonte `agentes/github-ci`, `CONTRIBUTING`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (CI-35) PR (deixar aberta, chamar o dono) em .github/workflows/ci.yml: remover os jobs lint (mantendo o guard GA02 movido para lint.yml), test e security; `build` deixa de depender deles.
  2. (CI-35) Mesma PR em .github/workflows/lint.yml: acrescentar o passo 'Integridade das instrucoes de agentes (GA02)' (hoje só em ci.yml:64-67).
  3. (CI-35) PR irmã: tirar `develop` dos gatilhos de ci.yml:10-12, lint.yml:5-7 e test.yml:5-7.
  4. (CI-35) PR de documentação: reescrever docs/agentes/github-ci.md:79-92 e :101-102.
  5. (CI-38) Repositório sem CODEOWNERS e sem ação composta compartilhada: registrar a decisão em docs/agentes/github-ci.md:108 (PR de documentação).
  6. (CT-03) Guia descreve uma equipe e um fluxo de branches que não existem: PR de documentação reduzindo CONTRIBUTING.md a um resumo que aponta para AGENTS.md.
- **Escopo — NÃO fazer:** Não remover o guard GA02 nem o E2E.
- **Arquivos/objetos esperados:** `.github/workflows/ci.yml`, `.github/workflows/lint.yml`, `.github/workflows/test.yml`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] `rg -c 'npm run lint' .github/workflows` → 1 arquivo
  - [ ] `rg -c 'check-claude-md-integrity' .github/workflows/lint.yml` → 1
  - [ ] `rg -c 'develop' .github/workflows` → 0 ocorrências
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: CI-35, CI-38, CT-03 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E116 — Definir quais checagens são exigidas para merge e quem emite a "Liberacao de banco"

- **Rastreio:** CI-04, AG-14, CI-03, AG-03, CI-05
- **Onda / ordem:** onda 5 · depois de E115 · paralelizável com E114, E120, E122
- **Objetivo de negócio:** PR com teste vermelho deixa de poder entrar na main.
- **Tipo:** config · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D12
- **Contexto mínimo:** fonte `agentes/github-ci`, `AGENTS`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (CI-04) Nenhum job da CI é exigido para merge (só o check externo 'Liberacao de banco'): leitura: listar os nomes de check das 5 últimas PRs mergeadas (`gh pr checks <n>`) e escolher os 3 estáveis.
  2. (CI-04) Com o sim do dono: acrescentar os 3 checks ao ruleset existente (configuração do repo, sem PR).
  3. (CI-04) PR de documentação atualizando docs/agentes/github-ci.md:31.
  4. (AG-14) Regra de merge não explica o check 'Liberacao de banco', que nenhum workflow do repo (…): leitura: `gh api repos/adm01-debug/Fuxico_V2/rulesets --jq '.[].id'` e ler as condições do ruleset.
  5. (AG-14) PR de documentação em AGENTS.md:74-79 com o procedimento.
  6. (CI-03) PR de documentação: reescrever docs/agentes/github-ci.md:27-37 com o estado de hoje e acrescentar um parágrafo 'Quem libera' (o check é externo ao repo).
  7. (AG-03) AGENTS.md nega o ruleset que existe desde 29/12: mesma PR de CI-03.
  8. (CI-05) Com o sim do dono: `gh api -X PATCH repos/adm01-debug/Fuxico_V2 -f delete_branch_on_merge=true` e atualizar a linha 32 em PR de documentação.
- **Escopo — NÃO fazer:** Não exigir E2E nem Bundle Size antes de estabilizá-los (CI-27, MR-11).
- **Arquivos/objetos esperados:** `AGENTS.md`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] `rg -c 'Liberacao de banco' docs/agentes/github-ci.md` → ≥ 1
  - [ ] `gh api repos/adm01-debug/Fuxico_V2/rulesets --jq 'length'` → 1
  - [ ] `gh api repos/adm01-debug/Fuxico_V2/rulesets/<id> --jq '[.rules[]|select(.type=="required_status_checks")|.parameters.required_status_checks[].context]|length'` → 4
  - [ ] Ajuste aplicado e lido depois, com data (segredo: só o nome)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: CI-03, CI-04, CI-05, AG-03, AG-14 → resolvido
- **Evidência a anexar:** leitura antes e depois, com data · **Rollback:** voltar ao valor anterior registrado · **Se travar:** regra 11.

### E117 — Decidir a publicação das funções de servidor: todas a cada push ou só as que mudaram

- **Rastreio:** CI-26, VD-10, RK-03, AG-08
- **Onda / ordem:** onda 5 · depois de E009 · paralelizável com E114, E120, E122
- **Objetivo de negócio:** uma função com erro não derruba as outras 52 no mesmo push, e a volta fica por função.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D41
- **Contexto mínimo:** fonte `agentes/github-ci`, `agentes/vercel-deploy`, `ROLLBACK`, `AGENTS`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (CI-26) PR (deixar aberta, chamar o dono) em .github/workflows/deploy.yml: `fetch-depth: 2`, calcular as pastas alteradas com `git diff --name-only HEAD~1 -- supabase/functions`, implantar cada uma por nome; mudança em `_shared/` implanta todas.
  2. (CI-26) Mesma PR: input `funcao` no workflow_dispatch para reimplantar uma função a partir de um commit escolhido (a volta).
  3. (CI-26) PR de documentação: docs/agentes/github-ci.md:84, :103-104, docs/agentes/vercel-deploy.md:31 e docs/ROLLBACK.md:27-37 (trocar 52 por 53 e descrever a volta).
  4. (VD-10) Deploy das funções: correção do --yes entrou: PR de documentação em docs/agentes/vercel-deploy.md:26-31.
  5. (RK-03) Comando de volta de função está errado e a volta reimplanta todas as funções: PR de documentação em docs/ROLLBACK.md:27-37 (depois de CI-26, descrever o disparo manual por função).
  6. (AG-08) AGENTS.md diz que faltam os secrets do deploy de funções e proíbe deploy manual: PR de documentação em AGENTS.md:108-110, docs/agentes/vercel-deploy.md:29-30 e docs/agentes/github-ci.md:56.
- **Escopo — NÃO fazer:** Não implantar funções à mão (AGENTS.md:110).
- **Arquivos/objetos esperados:** `.github/workflows/deploy.yml`, `AGENTS.md`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] Push que altera só supabase/functions/vote-poll: o log do job mostra 1 função implantada
  - [ ] `rg -c 'workflow_dispatch' .github/workflows/deploy.yml` → ≥ 1 com input funcao
  - [ ] `rg -n 'rode à mão' docs/agentes/vercel-deploy.md` → 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: CI-26, VD-10, AG-08, RK-03 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E118 — Aplicar as atualizações pequenas e seguras do Dependabot

- **Rastreio:** GD-01, CI-39, G041, G042, G044, G047, G062, G065, G068, G069, G070
- **Onda / ordem:** onda 5 · depois de E047 · paralelizável com E112–E114
- **Objetivo de negócio:** as dependências do dia a dia ficam em dia e a fila do Dependabot esvazia.
- **Tipo:** front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D42
- **Contexto mínimo:** GD-01 (`garimpo/INVENTARIO`): 5 PRs abertas sem merge: i18next-browser-languagedetector 8.3.2, lucide-react 1.94.0, tanstack, terser 5.51.4 e o grupo react. · Fecham junto: CI-39, G041, G042, G044, G047, G062, G065, G068, G069, G070.
- **Escopo — fazer:**
  1. PR #177 (i18next-browser-languagedetector): comentar '@dependabot rebase', esperar CI verde, merge por squash.
  2. PR #167 (terser): rebase, CI verde (job de build), merge.
  3. PR #175 (tanstack query/virtual): rebase, CI verde, merge.
  4. PR #178 (lucide-react 1.50 → 1.94): rebase; se o typecheck acusar ícone renomeado, corrigir o import no mesmo ramo; merge.
  5. PR #184 (grupo react: router, hook-form, day-picker, i18next, resizable-panels): rebase, CI verde incluindo Playwright, merge.
- **Escopo — NÃO fazer:** Não aceitar nenhuma PR que traga tailwindcss 4 ou typescript 7; não juntar tudo num commit só.
- **Arquivos/objetos esperados:** `package.json`.
- **Checklist de conclusão:**
  - [ ] gh pr list --author 'app/dependabot' --state open --json number -q 'length' → 6 depois deste grupo (11 − 5)
  - [ ] rg -n '"lucide-react": "\^1\.94' package.json → 1 linha
  - [ ] run de 'CI/CD Pipeline' e 'Tests' no commit de merge → success
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: IDs que esta etapa fecha → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E119 — Validar os saltos de versão maior de teste e o grupo de componentes de interface

- **Rastreio:** GD-02, GD-03, G045, G063, G071, G040, G046, G067
- **Onda / ordem:** onda 5 · depois de E118 · paralelizável com E112, E113, E115
- **Objetivo de negócio:** as atualizações que podem quebrar tela ou teste entram testadas, uma por PR.
- **Tipo:** front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D42
- **Contexto mínimo:** GD-02 (`garimpo/INVENTARIO`): 2 PRs abertas com salto de major em bibliotecas de teste; exigem rodar as 87 suítes. · GD-03 (`garimpo/INVENTARIO`): PR #174 aberta com os 27 pacotes @radix-ui de uma vez. · Fecham junto: G045, G063, G071, G040, G046, G067.
- **Escopo — fazer:**
  1. (GD-02) PR #179 (jsdom 31.3.0): rebase e rodar npx vitest run completo no CI; corrigir no mesmo ramo os testes que dependam de comportamento antigo do jsdom.
  2. (GD-02) PR #164 (jest-dom 8): rebase e rodar npx vitest run; ajustar src/test/setup.ts:4 (import '@testing-library/jest-dom/vitest') se a entrada mudou.
  3. (GD-02) PR pequena: mover jsdom, @testing-library/jest-dom e terser de dependencies para devDependencies em package.json (+ lock).
  4. (GD-03) PR #174: rebase, CI verde (typecheck, vitest, Playwright e2e/visual).
  5. (GD-03) Se o teste visual (playwright-visual.config.ts) acusar diferença, anexar na PR e corrigir só o componente afetado em src/components/ui/.
  6. (GD-03) Merge por squash.
- **Escopo — NÃO fazer:** Não baixar os thresholds de cobertura de vitest.config.ts:21-26 para fazer passar.
- **Arquivos/objetos esperados:** `src/test/setup.ts`, `package.json`, `playwright-visual.config.ts`.
- **Checklist de conclusão:**
  - [ ] npx vitest run → 0 falhas (87 arquivos de teste)
  - [ ] rg -n '"jsdom"' package.json → linha dentro do bloco devDependencies
  - [ ] run de 'CI/CD Pipeline' na PR #174 → success
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: IDs que esta etapa fecha → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E120 — Decidir a atualização que toca workflow e fazer a auditoria semanal abrir aviso

- **Rastreio:** GD-04, G061, G048, CI-25
- **Onda / ordem:** onda 5 · depois de E119 · paralelizável com E116, E117, E122
- **Objetivo de negócio:** vulnerabilidade em dependência passa a gerar aviso em vez de passar calada.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D42
- **Contexto mínimo:** fonte `garimpo/INVENTARIO`, `agentes/github-ci`; cada passo traz o ID do item, e o título está na matriz. · Fecham junto: G061.
- **Escopo — fazer:**
  1. (GD-04) Leitura: notas da versão 13 da action (entradas removidas ou renomeadas) contra os inputs usados em ci.yml:219-221.
  2. (GD-04) Com o sim do dono: rebase da #171 e merge se o job 'lighthouse' passar.
  3. (G048) PR 1: package.json:123 e :136 (eslint 10.16.x, vite 8.4.x) + package-lock.json; rodar lint, typecheck, test e build no CI.
  4. (G048) PR 2: package.json:114 (@faker-js/faker 10) e ajustar os usos em src/test/ e e2e/ se a API mudou; rodar npx vitest run.
  5. (CI-25) PR (deixar aberta, chamar o dono) em .github/workflows/audit.yml: dar `id: audit` ao passo da linha 21, trocar a condição da linha 29 por `steps.audit.outcome == 'failure'` e acrescentar `permissions: issues: write`.
- **Escopo — NÃO fazer:** Não alterar outros jobs do ci.yml nessa PR.
- **Arquivos/objetos esperados:** `.github/workflows/ci.yml`, `package.json`, `package-lock.json`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] `rg -c "steps.audit.outcome == 'failure'" .github/workflows/audit.yml` → 1
  - [ ] Disparo manual com uma dependência vulnerável conhecida em branch de teste cria 1 issue com rótulo security
  - [ ] rg -n '"vite": "\^8\.4' package.json → 1 linha
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: CI-25, G048, G061, GD-04 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E121 — Ficar com um só gerenciador de pacotes

- **Rastreio:** MR-11, CI-27, CT-01, RE-F28
- **Onda / ordem:** onda 5 · depois de E113 · paralelizável com E123–E125
- **Objetivo de negócio:** o tamanho do site é medido com o mesmo arquivo de versões que vai para produção.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D43
- **Contexto mínimo:** fonte `agentes/mapa-repo`, `agentes/github-ci`, `CONTRIBUTING`, `ROADMAP-EXCELLENCE`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (MR-11) PR (deixar aberta, chamar o dono) em .github/workflows/bundle-size.yml: setup-node 20 + `npm ci` + `npm run build` (com VITE_SUPABASE_URL/PUBLISHABLE_KEY) + `npx bundlesize --config bundlesize.config.json`.
  2. (MR-11) Mesma PR em .github/workflows/ci.yml:150-166: `npx bundlesize` no lugar de setup-bun/bunx.
  3. (MR-11) PR separada (avisar o dono: toca package.json, há PRs do Dependabot abertas): apagar bun.lock e bun.lockb e acrescentar `"packageManager": "npm@10"` e `"engines": {"node": ">=20"}`.
  4. (MR-11) PR de documentação: docs/agentes/mapa-repo.md:52-60, CONTRIBUTING.md:14-15 (bun run → npm run) e AGENTS.md:125-126.
  5. (CI-27) Bundle Size é bloqueante e mede um build feito com o lockfile do bun: tratar em MR-11 (trocar bun por npm no workflow).
  6. (CT-01) Guia de contribuição manda usar bun; o projeto usa npm: PR de documentação em CONTRIBUTING.md:14-15 (junto com MR-11).
  7. (RE-F28) CI de tamanho do bundle bloqueando PR: leitura: gh api repos/adm01-debug/Fuxico_V2/rulesets → listar os checks exigidos.
- **Escopo — NÃO fazer:** Não regenerar o package-lock.json; não aceitar bump de dependência dentro desta PR.
- **Arquivos/objetos esperados:** `.github/workflows/bundle-size.yml`, `bundlesize.config.json`, `.github/workflows/ci.yml`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] o check "size" aparece em required_status_checks do ruleset
  - [ ] `rg -c 'bun' .github/workflows/bundle-size.yml` → 0 após MR-11
  - [ ] `ls bun.lock bun.lockb 2>/dev/null | wc -l` → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: RE-F28, CI-27, MR-11, CT-01 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.
