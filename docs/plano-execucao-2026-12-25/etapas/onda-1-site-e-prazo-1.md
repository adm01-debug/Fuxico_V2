# Onda 1: Site publicando e prazo de 05/01 — E006 a E016

Objetivo: o que entra na main chega ao usuário, o caminho oficial de mudança no banco funciona e os indicadores estreiam no prazo. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

Dependências entre as etapas desta onda e das anteriores:

```mermaid
graph LR
  E002 --> E006
  E006 --> E007 & E008
  E001 --> E009 & E010
  E010 --> E011 & E012 & E013 & E015 & E016
  E011 --> E012
  E009 --> E013
  E013 --> E014 & E018 & E024
  E016 --> E017
  E014 --> E019 & E024
  E018 --> E019 & E020 & E021 & E023
  E021 --> E022
  E024 --> E025
  subgraph fim [verificação da onda]
    E026
  end
```

### E006 — Destravar a publicação do site na Vercel e republicar a main

- **Rastreio:** REV-01, DR-07
- **Onda / ordem:** onda 1 · depois de E002 · paralelizável com E009–E011
- **Objetivo de negócio:** as correções de 30 e 31/12 (PRs #186 e #190 a #195) passam a valer para quem usa o site.
- **Tipo:** config · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D01
- **Contexto mínimo:** REV-01 (`conferência de 31/12`): Ler no painel da Vercel o motivo do bloqueio, liberar e republicar o HEAD da main. · Fecham junto: DR-07.
- **Escopo — fazer:**
  1. Leitura: `gh api repos/adm01-debug/Fuxico_V2/commits/main/status --jq '.statuses[]|select(.context=="Vercel")|.state+" "+.description'` e registrar o resultado.
  2. Leitura: listar os deployments do projeto prj_sqvItwORPVg56sLBTOW3DrUiQmdY e copiar o motivo do bloqueio do último deployment da main.
  3. Decisão do dono: liberar a publicação (ou mover o projeto de time).
  4. Republicar o HEAD da main pelo painel (Redeploy) ou por um novo merge; não criar token.
  5. Conferir que o commit publicado em produção é o HEAD da main e que o status 'Vercel' virou success.
- **Escopo — NÃO fazer:** Não criar VERCEL_TOKEN/VERCEL_ORG_ID/VERCEL_PROJECT_ID para contornar; não publicar por CLI da máquina de um agente; não trocar de hospedagem.
- **Arquivos/objetos esperados:** `index.html`, `vercel.json`, `package.json`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] Ajuste aplicado e lido depois, com data (segredo: só o nome)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: DR-07 → resolvido
- **Evidência a anexar:** leitura antes e depois, com data · **Rollback:** voltar ao valor anterior registrado · **Se travar:** regra 11.

### E007 — Corrigir os documentos que dizem que todo merge na main já está publicado

- **Rastreio:** REV-01, VD-08, RK-02, AG-15, RM-09, VD-13
- **Onda / ordem:** onda 1 · depois de E006 · paralelizável com E008–E010
- **Objetivo de negócio:** quem opera para de confirmar publicação por um teste que passa com o site parado.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `conferência de 31/12`, `agentes/vercel-deploy`, `ROLLBACK`, `AGENTS`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (REV-01) PR só de documentação: registrar em docs/agentes/vercel-deploy.md (seção 'Como o deploy acontece de fato') a causa do bloqueio e que 'publicado' se confirma pelo status do commit, não por curl 200.
  2. (VD-08) Documento afirma que merge na main publica; desde 30/12 não publica: PR de documentação em docs/agentes/vercel-deploy.md:19-21 e :45-46 (após REV-01).
  3. (RK-02) Documento de rollback parte de que todo merge é publicado; desde 30/12 não é: mesma PR de VD-08, incluindo docs/ROLLBACK.md:14.
  4. (AG-15) AGENTS.md afirma que merge é produção; a publicação está bloqueada: mesma PR de VD-08.
  5. (RM-09) PR docs (depois de resolvido o bloqueio) reescrever README.md:217-225 dizendo quem publica (integração GitHub x Vercel do time novo) e como conferir o status.
  6. (VD-13) Regra de confirmar deploy por curl 200 não prova publicação: PR de documentação em docs/agentes/vercel-deploy.md:37-46 (junto com CI-20).
- **Escopo — NÃO fazer:** Não criar VERCEL_TOKEN/VERCEL_ORG_ID/VERCEL_PROJECT_ID para contornar; não publicar por CLI da máquina de um agente; não trocar de hospedagem.
- **Arquivos/objetos esperados:** `docs/agentes/vercel-deploy.md`, `docs/ROLLBACK.md`, `README.md`.
- **Checklist de conclusão:**
  - [ ] `rg -n "curl" docs/agentes/vercel-deploy.md` não traz mais a regra de confirmar publicação por resposta 200
  - [ ] `gh api repos/adm01-debug/Fuxico_V2/commits/main/status --jq '[.statuses[]|select(.context=="Vercel")][0].state'` → success
  - [ ] Deployment de produção mais recente do projeto fuxico-v2: meta.githubCommitSha == `git rev-parse origin/main`
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: REV-01, VD-08, VD-13, AG-15, RK-02, RM-09 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E008 — Fazer a checagem pós-publicação reprovar quando o site não foi publicado

- **Rastreio:** CI-20, RB-03
- **Onda / ordem:** onda 1 · depois de E006 · paralelizável com E007, E009, E010
- **Objetivo de negócio:** um bloqueio como o de 30/12 aparece como rotina vermelha no mesmo dia, não seis dias depois.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** CI-20 (`agentes/github-ci`): A PR #148 trocou o domínio, mas o passo continua incapaz de falhar: `curl . · RB-03 (`RUNBOOK`): Usar a função `health-check` (pública, consulta o banco e devolve 200/503) no runbook, na verificação pós-deploy e no monitor externo.
- **Escopo — fazer:**
  1. (CI-20) PR (deixar aberta, chamar o dono) em .github/workflows/ci.yml:258-262: substituir o curl por um passo que espere até 10 min e leia `gh api repos/${{ github.repository }}/commits/${{ github.sha }}/status`, saindo 1 se o contexto 'Vercel' for failure/error ou não aparecer; sem continue-on-error.
  2. (CI-20) PR de documentação: reescrever docs/agentes/github-ci.md:68-72 e docs/agentes/vercel-deploy.md:37-46 com a nova regra de confirmação.
  3. (RB-03) Leitura: `curl -s -o /dev/null -w '%{http_code}' https://xmyvefffgltlrobazrmg.supabase.co/functions/v1/health-check`.
  4. (RB-03) PR de documentação em docs/RUNBOOK.md:19-27 e docs/DEPLOYMENT.md:101-105 com o endereço real.
  5. (RB-03) PR (deixar aberta, chamar o dono): acrescentar a chamada ao health-check como segundo passo da verificação pós-deploy (CI-20) e do job deploy-functions.
- **Escopo — NÃO fazer:** Não usar curl 200 como prova de publicação; não criar token da Vercel.
- **Arquivos/objetos esperados:** `.github/workflows/ci.yml`, `supabase/functions/health-check/index.ts`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] `rg -n 'Health check pending' .github/workflows/ci.yml` → 0 linhas
  - [ ] Com a Vercel bloqueada, o job deploy do run da main termina failure; liberada, termina success
  - [ ] curl → 200
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: CI-20, RB-03 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E009 — Criar o ambiente de aprovação do fluxo de migration, com o dono como aprovador

- **Rastreio:** FM-02, CI-07
- **Onda / ordem:** onda 1 · depois de E001 · paralelizável com E006–E008
- **Objetivo de negócio:** nenhuma mudança de banco roda em produção sem um sim registrado.
- **Tipo:** config · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D02
- **Contexto mínimo:** FM-02 (`FLUXO-MIGRATION`): Criar o environment `producao` com revisor obrigatório (o dono) e restrito à branch main antes de qualquer uso do modo aplicar. · CI-07 (`agentes/github-ci`): Decidir a proteção. O environment que precisa de aprovação é 'producao' (usado pelo fluxo de migration) e ele nem aparece na lista: ver (…).
- **Escopo — fazer:**
  1. Leitura: `gh api repos/adm01-debug/Fuxico_V2/environments --jq '.environments[]|{name,protection_rules}'`.
  2. Com o sim do dono: criar `producao` com required reviewer = dono e deployment branch = main (configuração do repo).
  3. PR de documentação em docs/agentes/github-ci.md:34 e docs/FLUXO-MIGRATION.md:59-60 com o estado real.
- **Escopo — NÃO fazer:** Não usar o modo aplicar antes desta proteção existir.
- **Arquivos/objetos esperados:** `docs/agentes/github-ci.md`, `docs/FLUXO-MIGRATION.md`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] `gh api repos/adm01-debug/Fuxico_V2/environments --jq '[.environments[].name]'` contém producao
  - [ ] `gh api repos/adm01-debug/Fuxico_V2/environments/producao --jq '[.protection_rules[]|select(.type=="required_reviewers")]|length'` → 1
  - [ ] Disparo em modo conferir fica 'Waiting' até a aprovação
  - [ ] Ajuste aplicado e lido depois, com data (segredo: só o nome)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: CI-07, FM-02 → resolvido
- **Evidência a anexar:** leitura antes e depois, com data · **Rollback:** voltar ao valor anterior registrado · **Se travar:** regra 11.

### E010 — Consertar o parâmetro de arquivo do workflow oficial de migration

- **Rastreio:** FM-01
- **Onda / ordem:** onda 1 · depois de E001 · paralelizável com E006–E008
- **Objetivo de negócio:** o caminho oficial de mudança de banco passa a funcionar; hoje nenhuma forma do nome passa pelos três passos.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** FM-01 (`FLUXO-MIGRATION`): Normalizar o parâmetro `arquivo`. Medido hoje sem token: com o nome puro (como pede a descrição do workflow) o migracao.mjs responde 'nome (…).
- **Escopo — fazer:**
  1. PR (deixar aberta, chamar o dono) em .github/workflows/migrations-producao.yml: passo inicial que recebe `inputs.arquivo` por variável de ambiente (não por interpolação no shell), tira caminho e `.sql`, valida `^[0-9]{14}_[A-Za-z0-9._-]+$` e exporta NOME; reconciliação com `--arquivo "$NOME"`; migracao e sha256 com `supabase/migrations/$NOME.sql`.
- **Escopo — NÃO fazer:** Não afrouxar as recusas do migracao.mjs (caminho canônico, volta obrigatória, sha256); não disparar o modo aplicar para testar.
- **Arquivos/objetos esperados:** `.github/workflows/migrations-producao.yml`, `scripts/db/migracao.mjs`, `scripts/db/conferir-reconciliacao.mjs`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: parte desta etapa anotada em FM-01
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E011 — Fazer o fluxo oficial aceitar o arquivo de desfazer

- **Rastreio:** FM-03
- **Onda / ordem:** onda 1 · depois de E010 · paralelizável com E006, E016, E017
- **Objetivo de negócio:** toda mudança de banco passa a ter volta pelo mesmo caminho da ida.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** FM-03 (`FLUXO-MIGRATION`): Implementar o modo desfazer. O migracao.mjs recusa qualquer arquivo que não se chame `<14 dígitos>_<slug>.sql` dentro de (…).
- **Escopo — fazer:**
  1. PR (deixar aberta, chamar o dono) em scripts/db/migracao.mjs: modo `--desfazer --arquivo supabase/migrations/<nome>.sql` que lê supabase/voltas/<nome>/volta.sql, exige `--sha256` do volta e mede depois que os objetos da ida deixaram de existir.
  2. PR (deixar aberta, chamar o dono) em .github/workflows/migrations-producao.yml: opção `desfazer` no input `modo`, exigindo a confirmação literal `DESFACO`.
  3. PR de documentação em docs/FLUXO-MIGRATION.md:88-99 e docs/ROLLBACK.md:39-49.
- **Escopo — NÃO fazer:** Não executar volta.sql direto no painel; não testar o desfazer na produção.
- **Arquivos/objetos esperados:** `scripts/db/migracao.mjs`, `.github/workflows/migrations-producao.yml`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] Sem token, `node scripts/db/migracao.mjs --desfazer --arquivo supabase/migrations/20261231120000_porta_indicadores_360_fuxico.sql --sha256 x` → para em 'sha256 divergente' ou 'fora do fluxo oficial', não em 'nome recusado'
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: FM-03 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E012 — Reescrever as regras de migration nos documentos com o fluxo oficial

- **Rastreio:** FM-01, BD-13, AG-12, DP-01, RK-04, FM-08, FM-07
- **Onda / ordem:** onda 1 · depois de E010, E011 · paralelizável com E016–E018
- **Objetivo de negócio:** os documentos param de ensinar a aplicar migration à mão.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D02
- **Contexto mínimo:** fonte `FLUXO-MIGRATION`, `agentes/banco`, `AGENTS`, `DEPLOYMENT`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (FM-01) PR de documentação em docs/FLUXO-MIGRATION.md:39, :56 e :76 e no cabeçalho de scripts/db/migracao.mjs:27-28 com a forma única (nome sem caminho e sem .sql no workflow; caminho completo na linha de comando).
  2. (BD-13) PR de documentação em docs/agentes/banco.md:63-79 apontando para docs/FLUXO-MIGRATION.md (depois de FM-01, para não documentar fluxo quebrado).
  3. (AG-12) AGENTS.md não cita o fluxo oficial de migration com aprovação nem o desfazer (…): mesma PR de BD-13.
  4. (DP-01) Guia de deploy ensina a aplicar migration e implantar função à mão, o que as regras (…): PR de documentação em docs/DEPLOYMENT.md:39-53.
  5. (RK-04) Documento de volta de banco ignora os arquivos de desfazer que passaram a existir: PR de documentação em docs/ROLLBACK.md:39-49 (após FM-03).
  6. (FM-08) Regra 'ninguém apaga tabela' contradiz a política de retenção, que apaga partições (…): PR de documentação em docs/FLUXO-MIGRATION.md:18.
  7. (FM-07) 231 das 237 migrations não têm arquivo de desfazer: PR de documentação em docs/FLUXO-MIGRATION.md:14-15 com a data de corte.
- **Escopo — NÃO fazer:** Não afrouxar as recusas do migracao.mjs (caminho canônico, volta obrigatória, sha256); não disparar o modo aplicar para testar.
- **Arquivos/objetos esperados:** `docs/FLUXO-MIGRATION.md`, `scripts/db/migracao.mjs`, `docs/agentes/banco.md`.
- **Checklist de conclusão:**
  - [ ] `rg -n "supabase db push" docs/DEPLOYMENT.md docs/agentes/banco.md AGENTS.md` → 0 linhas fora de bloco marcado como proibido
  - [ ] `rg -c 'FLUXO-MIGRATION' docs/agentes/banco.md` → ≥ 1
  - [ ] `rg -c 'Não existe ledger próprio' docs/agentes/banco.md` → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: BD-13, AG-12, RK-04, DP-01, FM-07, FM-08 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E013 — Rodar o fluxo em modo conferir e descobrir quais migrations com desfazer estão aplicadas

- **Rastreio:** FM-01, FM-12, BD-03
- **Onda / ordem:** onda 1 · depois de E009, E010 · paralelizável com E016, E017
- **Objetivo de negócio:** sabe-se o que do repositório ainda não está no banco antes de aplicar qualquer coisa.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `FLUXO-MIGRATION`, `agentes/banco`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (FM-01) Verificação: disparar o workflow na main em modo `conferir` para 20261231120000_porta_indicadores_360_fuxico (após FM-02) e ler o log.
  2. (FM-12) Leitura: workflow em modo conferir para cada uma das 6 (ou consulta direta: `select to_regclass('public.evento_destinos'), to_regclass('public.outbox'), to_regclass('public.evento_inbox'), to_regclass('public.indicadores_360_chaves')`).
  3. (BD-03) Caminho de consulta ao banco por API: leitura: disparar `migrations-producao.yml` em modo conferir (após FM-01) e ver se a consulta responde.
- **Escopo — NÃO fazer:** Não afrouxar as recusas do migracao.mjs (caminho canônico, volta obrigatória, sha256); não disparar o modo aplicar para testar.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] Log do passo de reconciliação termina com 'NADA FOI ESCRITO'
  - [ ] Sem token, `node scripts/db/migracao.mjs --conferir --arquivo supabase/migrations/20261231120000_porta_indicadores_360_fuxico.sql` → última linha 'SUPABASE_ACCESS_TOKEN ausente' (passa da validação de nome)
  - [ ] Run do workflow em modo conferir: conclusão success e log com 'NADA FOI ESCRITO' e 'CONFERIDO' ou 'nada a fazer'
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir / fechar item)
  - [ ] Matriz: BD-03, FM-01 → resolvido
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** não se aplica: só leitura · **Se travar:** regra 11.

### E014 — Aplicar pelo fluxo oficial as migrations de dezembro que faltarem no banco

- **Rastreio:** FM-12
- **Onda / ordem:** onda 1 · depois de E013 · paralelizável com nenhuma
- **Objetivo de negócio:** o banco de produção fica igual ao que o código da main espera.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D02
- **Contexto mínimo:** FM-12 (`FLUXO-MIGRATION`): Rodar a reconciliação para as 6 e registrar o resultado. As funções novas (eventos-despachante, eventos-inbox) já foram implantadas pelo (…).
- **Escopo — fazer:**
  1. Se faltar: pedir a liberação ao dono e aplicar pelo fluxo, uma migration por vez, na ordem dos nomes.
- **Escopo — NÃO fazer:** não aplicar mais de uma migration por execução; não aplicar a que o modo conferir recusar.
- **Arquivos/objetos esperados:** `supabase/migrations/<timestamp>_<slug>.sql` (novo), `supabase/voltas/<timestamp>_<slug>/volta.sql` (novo).
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] Run do workflow em modo conferir, depois da aplicação: `nada a fazer` para cada uma das 6
  - [ ] Reconciliação das 6 → 'RESUMO: alinhadas 6 | parciais 0 | ausentes 0'
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Migration aplicada pelo fluxo oficial (id do run) e `volta.sql` na PR
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: FM-12 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** aplicar o `volta.sql` da própria PR; reverter a PR não desfaz o banco · **Se travar:** regra 11.

### E015 — Fazer o medidor de diferença entre repositório e banco enxergar as 15 migrations de nome antigo

- **Rastreio:** FM-05, BD-14
- **Onda / ordem:** onda 1 · depois de E010 · paralelizável com E018–E020
- **Objetivo de negócio:** a conferência do banco deixa de ter ponto cego.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D02
- **Contexto mínimo:** FM-05 (`FLUXO-MIGRATION`): Alinhar o conferir-reconciliacao.mjs ao migracao.mjs: (1) ele ignora em silêncio as 15 migrations de nome antigo (filtro da linha 55). · BD-14 (`agentes/banco`): Decidir o que fazer com as 15: os scripts do fluxo novo as ignoram em silêncio e um ambiente recriado do zero pode recusar versões (…).
- **Escopo — fazer:**
  1. PR (deixar aberta, chamar o dono): extrair `objetosDa` e a consulta de existência para scripts/db/objetos.mjs e usar nos dois scripts.
  2. Mesma PR: listar no fim as migrations fora do padrão de nome como 'NÃO CONFERIDAS (nome antigo)' em vez de omiti-las.
  3. Mesma PR: enviar `read_only: true` nas consultas do modo conferir do migracao.mjs.
  4. PR de teste: scripts/db/objetos.test.mjs com uma migration de exemplo contendo policy nomeada, coluna e visão materializada.
- **Escopo — NÃO fazer:** Não fazer a ferramenta aplicar nem reparar nada (regra 5 do documento).
- **Arquivos/objetos esperados:** `scripts/db/migracao.mjs`, `scripts/db/conferir-reconciliacao.mjs`, `scripts/db/objetos.mjs` (novo), `scripts/db/objetos.test.mjs` (novo).
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] Ver DR-05
  - [ ] `rg -c 'function objetosDa' scripts/db/migracao.mjs scripts/db/conferir-reconciliacao.mjs` → 0 ocorrências (função única em objetos.mjs)
  - [ ] `node --test scripts/db/objetos.test.mjs` → passa
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: BD-14, FM-05 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E016 — Pôr a guarda de migration e a guarda do módulo promo-tarefas para rodar em toda PR

- **Rastreio:** FM-14, FM-11
- **Onda / ordem:** onda 1 · depois de E010 · paralelizável com E011–E013
- **Objetivo de negócio:** o checklist de migration deixa de depender só de disciplina.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** FM-14 (`FLUXO-MIGRATION`): Criar um guarda de PR que reprove migration nova sem pasta em supabase/voltas, com nome fora do padrão, vazia, ou contendo DROP TABLE / (…). · FM-11 (`scripts/check-promo-tarefas.mjs`): Ligar o guarda na CI. Hoje a cópia confere com o lock (versão 0.23.4), mas nada impede uma edição local da pasta (…).
- **Escopo — fazer:**
  1. (FM-14) PR: scripts/db/guarda-pr.mjs (só leitura de arquivos; lista as migrations acrescentadas em relação à main e aplica as 4 checagens).
  2. (FM-14) PR (deixar aberta, chamar o dono): passo no job de lint rodando o guarda quando a PR tocar supabase/migrations/**.
  3. (FM-14) PR de documentação em docs/FLUXO-MIGRATION.md:113-120 marcando o que passou a ser automático.
  4. (FM-11) PR (deixar aberta, chamar o dono): passo `node scripts/check-promo-tarefas.mjs` no job de lint (.github/workflows/lint.yml).
  5. (FM-11) PR de documentação: entrada no scripts/README.md (MR-05) e parágrafo em docs/agentes/mapa-repo.md sobre a cópia e o lock.
- **Escopo — NÃO fazer:** O guarda não consulta nem escreve no banco.
- **Arquivos/objetos esperados:** `scripts/check-promo-tarefas.mjs`, `.github/workflows/lint.yml`, `scripts/db/guarda-pr.mjs` (novo).
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] `rg -c 'check-promo-tarefas' .github/workflows` → ≥ 1 ocorrência
  - [ ] Run do job de lint numa PR que edite um arquivo da pasta copiada: failure
  - [ ] `node scripts/db/guarda-pr.mjs` na main → sai 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: FM-11, FM-14 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.
