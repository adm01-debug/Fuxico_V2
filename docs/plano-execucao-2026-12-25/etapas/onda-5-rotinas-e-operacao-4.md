# Onda 5: Rotinas, publicação e operação — E130 a E138

Objetivo: as rotinas automáticas da main ficam verdes pelo motivo certo, e backup, ambiente de teste e monitoramento saem do papel ou saem dos documentos. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

### E130 — Provar que o banco se recria do zero a partir das migrations

- **Rastreio:** DR-05, BD-10, BD-21, ST-08
- **Onda / ordem:** onda 5 · depois de E015 · paralelizável com E126–E128
- **Objetivo de negócio:** ambiente local e de teste deixam de depender do banco de produção.
- **Tipo:** teste · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `DR_PLAN`, `agentes/banco`, `STAGING-SETUP`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (DR-05) Verificação em máquina descartável (sem tocar a produção): `supabase start` + `supabase db reset`; registrar tempo e a primeira migration que falhar.
  2. (DR-05) Se falhar: PR com a correção mínima para a recriação (por exemplo, arquivo de instruções em supabase/ para as 15 de nome antigo); renomear migration já aplicada só com o dono (BD-14).
  3. (DR-05) PR de documentação em docs/DR_PLAN.md:34-39 e docs/STAGING-SETUP.md:21 com o número de migrations e o tempo medido.
  4. (BD-10) Não existe supabase/seed.sql: PR: criar supabase/seed.sql a partir de scripts/seed-test-data.sql, só com dado sintético.
  5. (BD-10) Verificação: `supabase db reset` local aplica as migrations e o seed sem erro (depende de DR-05).
  6. (BD-21) PR: criar .env.local.example com as chaves do Supabase local e seção 'Ambiente local' em docs/agentes/banco.md:126-133.
  7. (BD-21) Verificação: `supabase start` + `npm run dev` abre a tela de login contra o banco local (depende de DR-05 e BD-10).
  8. (ST-08) Comandos do guia de staging usam nomes de variável que os arquivos não leem: PR de documentação em docs/STAGING-SETUP.md:21-26.
- **Escopo — NÃO fazer:** Não rodar `supabase db push` nem `db reset` contra o projeto de produção.
- **Arquivos/objetos esperados:** `scripts/seed-test-data.sql`, `supabase/seed.sql` (novo).
- **Checklist de conclusão:**
  - [ ] `test -f supabase/seed.sql; echo $?` → 0
  - [ ] `supabase db reset` local → sai 0
  - [ ] `test -f .env.local.example; echo $?` → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: BD-10, BD-21, DR-05, ST-08 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E131 — Decidir o ambiente de teste (staging) e o que fazer com o guia e os scripts dele

- **Rastreio:** ST-01, RE-C9, W3-88, ST-04, ST-05, ST-06, RE-BL5, ST-03
- **Onda / ordem:** onda 5 · depois de E130 · paralelizável com E126–E128
- **Objetivo de negócio:** mudança arriscada ganha um lugar para ser testada, ou o guia de staging sai.
- **Tipo:** config · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D46
- **Contexto mínimo:** fonte `STAGING-SETUP`, `ROADMAP-EXCELLENCE`, `WAVE3-SCENARIO-SIMULATIONS`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (ST-01) Não existe ambiente de teste (staging): decisão do dono.
  2. (ST-01) Se sim: executar ST-02 a ST-06 na ordem.
  3. (W3-88) Ambiente de staging (item C9): decisão do dono: criar projeto Supabase de staging (custo) ou usar branch de banco do Supabase.
  4. (W3-88) Se sim: PR de infraestrutura separado com as variáveis do ambiente Preview apontando para o staging e o passo de migrations no workflow migrations-producao.yml rodando primeiro lá.
  5. (ST-04) Rotina de limpeza dos dados do staging: se ST-01 = sim: PR com script de reset (truncate + seed) executado só contra o ref do staging.
  6. (ST-05) Se ST-01 = sim: PR (deixar aberta, chamar o dono) com job que implanta as funções no ref do staging em push de branch `staging`.
  7. (ST-06) Secrets do staging: se ST-01 = sim: o dono cria os secrets.
  8. (ST-03) PR em scripts/seed-staging.ts: recusar quando a URL contiver o ref de produção lido de supabase/config.toml e exigir `--confirmo-staging`; corrigir o cabeçalho.
  9. (ST-03) PR de documentação em docs/STAGING-SETUP.md:12, :15 e :22-23.
- **Escopo — NÃO fazer:** Nunca copiar dado de produção para o ambiente de teste (LGPD, docs/STAGING-SETUP.md:30).
- **Arquivos/objetos esperados:** `.github/workflows/migrations-producao.yml`, `scripts/seed-staging.ts`, `supabase/config.toml`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] vercel env ls preview mostra VITE_SUPABASE_URL diferente da produção
  - [ ] `gh secret list -R adm01-debug/Fuxico_V2 | rg -c STAGING` → ≥ 1 (se a decisão for criar)
  - [ ] `STAGING_SUPABASE_URL=https://xmyvefffgltlrobazrmg.supabase.co STAGING_SERVICE_ROLE=x npm run seed:staging` → sai 1 com 'Recusando'
  - [ ] Ajuste aplicado e lido depois, com data (segredo: só o nome)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: IDs que esta etapa fecha → resolvido
- **Evidência a anexar:** leitura antes e depois, com data · **Rollback:** voltar ao valor anterior registrado · **Se travar:** regra 11.

### E132 — Decidir e ligar a medição de disponibilidade com monitor externo

- **Rastreio:** SL-01, W3-81, RE-BL3
- **Onda / ordem:** onda 5 · depois de E008 · paralelizável com E127–E129
- **Objetivo de negócio:** a meta de disponibilidade passa a ter número medido.
- **Tipo:** config · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D47
- **Contexto mínimo:** fonte `SLO`, `WAVE3-SCENARIO-SIMULATIONS`, `ROADMAP-EXCELLENCE`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (SL-01) Metas de disponibilidade sem nenhuma medição: decisão do dono (serviço e conta).
  2. (SL-01) Com o sim: o dono cria 2 monitores (https://fuxico-v2.vercel.app/ e a função health-check) com aviso por e-mail.
  3. (SL-01) PR de documentação em docs/SLO.md:8-15 e docs/RUNBOOK.md:19-27 com o nome do monitor e o endereço do painel.
  4. (W3-81) Monitor externo de expiração de certificado e de disponibilidade (BetterStack): decisão do dono (custo novo e canal de aviso).
  5. (W3-81) Se sim: criar os monitores para https://fuxico-v2.vercel.app/ e para /functions/v1/health-check e registrar a URL do painel em docs/RUNBOOK.md.
- **Escopo — NÃO fazer:** Não criar conta em nome do dono.
- **Arquivos/objetos esperados:** `supabase/functions/health-check/index.ts`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] docs/RUNBOOK.md cita o monitor e o canal de aviso
  - [ ] Painel do monitor mostra 2 verificações ativas com histórico ≥ 24h
  - [ ] Ver RB-06 e SL-01
  - [ ] Ajuste aplicado e lido depois, com data (segredo: só o nome)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: W3-81, SL-01, RE-BL3 → resolvido
- **Evidência a anexar:** leitura antes e depois, com data · **Rollback:** voltar ao valor anterior registrado · **Se travar:** regra 11.

### E133 — Ligar a captura de erro do front de verdade ou tirar o simulacro

- **Rastreio:** RB-06, SL-06, AF2-05, V4-2, V5-5, V7-09, BP-S12, RE-A3, DP-04
- **Onda / ordem:** onda 5 · depois de E006 · paralelizável com E129, E134, E135
- **Objetivo de negócio:** erro de tela do usuário passa a chegar a alguém.
- **Tipo:** front · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D47
- **Contexto mínimo:** fonte `RUNBOOK`, `SLO`, `FUXICO-MELHORIAS-PENDENTES-v4`, `FUXICO-MELHORIAS-PENDENTES-PLANO-v5`; cada passo traz o ID do item, e o título está na matriz. · Fecham junto: AF2-05.
- **Escopo — fazer:**
  1. (RB-06) Captura de erro do front é um simulacro: decisão do dono (serviço/conta).
  2. (RB-06) Se sim: PR instalando o SDK e trocando o simulacro em src/lib/sentry.ts, com um único `initSentry()` (remover a chamada duplicada de App.tsx:63); dependência nova avisada na PR.
  3. (RB-06) Com o dono: configurar VITE_SENTRY_DSN no painel da Vercel (o DSN é público por natureza).
  4. (RB-06) Se não: PR de remoção de src/lib/sentry.ts e das 2 chamadas.
  5. (RB-06) PR de documentação em docs/RUNBOOK.md:64-70 e docs/SLO.md:45-48.
  6. (V4-2) PR só de docs: em docs/FUXICO-MELHORIAS-PENDENTES-v4.md l.19 trocar "Implementado: Sentry + Web Vitals" por "Web Vitals implementado; Sentry é mock (src/lib/sentry.ts:75)".
  7. (V5-5) PR só de docs: em docs/FUXICO-MELHORIAS-PENDENTES-PLANO-v5.md l.17 acrescentar "initSentry é chamado, mas src/lib/sentry.ts é mock".
  8. (BP-S12) src/lib/apm.ts e "Frontend: Console + Sentry": PR só de docs: corrigir as 3 linhas de docs/SISTEMA-FUNCIONALIDADES-BLUEPRINT.md l.760-768.
  9. (RE-A3) Gravação de sessão do usuário: não existe: registrar a decisão em docs/ROADMAP-EXCELLENCE.md:25 (PR de documentação).
  10. (DP-04) Guia cita um arquivo de monitoramento que não existe e uma integração com Sentry que (…): PR de documentação em docs/DEPLOYMENT.md:95-105.
- **Escopo — NÃO fazer:** Não ligar gravação de sessão; não enviar e-mail ou dado de cliente no evento.
- **Arquivos/objetos esperados:** `src/lib/sentry.ts`, `src/App.tsx`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] grep -c "initSentry" src/App.tsx → 0 após AF2-05
  - [ ] rg -c "Sentry e mock|Sentry é mock" docs/FUXICO-MELHORIAS-PENDENTES-v4.md → 1
  - [ ] rg -c "mock" docs/FUXICO-MELHORIAS-PENDENTES-PLANO-v5.md → ≥1
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: IDs que esta etapa fecha → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E134 — Decidir o arquivo de regras de alerta que nada lê e a prática de postmortem

- **Rastreio:** RE-A2, MR-08, CT-04
- **Onda / ordem:** onda 5 · depois de E028 · paralelizável com E129, E133, E135
- **Objetivo de negócio:** alerta e postmortem passam a existir como prática ou saem dos documentos.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D47
- **Contexto mínimo:** fonte `ROADMAP-EXCELLENCE`, `agentes/mapa-repo`, `CONTRIBUTING`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (RE-A2) Arquivo de 10 regras de alerta que nada lê, com canais que não existem (Slack e (…): decisão do dono (junto com RB-05).
  2. (RE-A2) PR de remoção de observability/alerts.yml e das menções em docs/agentes/mapa-repo.md:46 e docs/agentes/regras-dominio.md:76.
  3. (RE-A2) PR de documentação em docs/ROADMAP-EXCELLENCE.md:24 com o estado final.
  4. (CT-04) PR de documentação: criar docs/postmortems/2026-12-30-publicacao-bloqueada.md a partir do modelo (após REV-01).
  5. (CT-04) PR de documentação em CONTRIBUTING.md:21-36 com o rito escolhido.
- **Escopo — NÃO fazer:** Não contratar PagerDuty/BetterStack/Sentry sem o dono; o detalhe das tabelas de alerta no banco ficam em outras etapas.
- **Arquivos/objetos esperados:** `observability/alerts.yml`, `docs/agentes/mapa-repo.md`, `docs/agentes/regras-dominio.md`, `docs/postmortems/2026-12-30-publicacao-bloqueada.md` (novo).
- **Checklist de conclusão:**
  - [ ] `rg -n "observability/alerts" docs` mostra só o estado decidido
  - [ ] Ver RE-A2
  - [ ] `test -e observability/alerts.yml; echo $?` → 1 (se a decisão for remover)
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: MR-08, RE-A2, CT-04 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E135 — Registrar segredos lidos pelo código, rotinas de manutenção e a volta do site

- **Rastreio:** RB-10, RB-09, RK-01, DP-05
- **Onda / ordem:** onda 5 · depois de E005, E006 · paralelizável com E133, E134, E136
- **Objetivo de negócio:** quem opera sabe quais segredos existem, quem faz a manutenção e como voltar o site.
- **Tipo:** docs · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D48
- **Contexto mínimo:** fonte `RUNBOOK`, `ROLLBACK`, `DEPLOYMENT`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (RB-10) Montar a tabela nome lido pelo código x configurado (sim/não) x função afetada em docs/RUNBOOK.md:91-105 (PR de documentação).
  2. (RB-10) Decisão do dono por função afetada; cada secret novo é ato dele.
  3. (RB-09) PR de documentação: criar docs/operacao/registro-manutencao.md com a tabela de execuções e corrigir docs/RUNBOOK.md:89.
  4. (RB-09) Rotina do dono: lembretes semanal (PRs do Dependabot e falhas de cron), mensal e trimestral apontando para o registro.
  5. (RK-01) Voltar o site para a versão anterior depende só do dono no painel: PR de documentação em docs/ROLLBACK.md:12-25 trocando o comando com token pelo procedimento real.
  6. (DP-05) Comandos de rollback do guia não existem ou não estão disponíveis: PR de documentação em docs/DEPLOYMENT.md:107-115.
- **Escopo — NÃO fazer:** Não imprimir valores; não criar secret sem o dono.
- **Arquivos/objetos esperados:** `docs/RUNBOOK.md`, `docs/ROLLBACK.md`, `docs/DEPLOYMENT.md`, `docs/operacao/registro-manutencao.md` (novo).
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] `test -f docs/operacao/registro-manutencao.md; echo $?` → 0
  - [ ] `rg -c 'supabase/tests/all-tables-coverage' docs/RUNBOOK.md` → 0
  - [ ] Tabela no runbook com uma linha por nome lido pelo código (25) e nenhuma célula 'não medido'
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: RB-09, RB-10, RK-01, DP-05 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E136 — Registrar as decisões de longo prazo: multi-região, migration sem parada, caos e teste de invasão

- **Rastreio:** W3-76, SC-111a, SC-111b, SC-111c, RE-BL2
- **Onda / ordem:** onda 5 · depois de E001 · paralelizável com E135, E137
- **Objetivo de negócio:** o que não vai ser feito agora fica escrito como adiado, com a condição para reabrir.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D49
- **Contexto mínimo:** W3-76 (`WAVE3-SCENARIO-SIMULATIONS`): Não existe redundância de região: um projeto Supabase (us-east-1 segundo docs/API-REFERENCE-COMPLETE.md) e um projeto Vercel. · RE-BL2 (`ROADMAP-EXCELLENCE`): Decidir a contratação. Nada no repositório indica que foi feito. · Fecham junto: SC-111a, SC-111b, SC-111c.
- **Escopo — fazer:**
  1. (W3-76) Decisão do dono (custo e arquitetura). Se 'não', registrar no documento como risco aceito e fechar.
  2. (RE-BL2) Decisão do dono.
  3. (RE-BL2) Se sim: registrar escopo, data e fornecedor em docs/ (sem achados sensíveis em repo público).
- **Escopo — NÃO fazer:** Não montar segunda região sem o sim do dono.
- **Arquivos/objetos esperados:** `docs/API-REFERENCE-COMPLETE.md`, `docs/ROADMAP-EXCELLENCE.md`.
- **Checklist de conclusão:**
  - [ ] Cada um dos 5 itens com decisão, data e condição de reabertura no documento de origem
  - [ ] docs/WAVE3-SCENARIO-SIMULATIONS.md item 76 com a decisão escrita
  - [ ] Documento de escopo existe em docs/ com data
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: W3-76, RE-BL2, SC-111a, SC-111b, SC-111c → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E137 — Decidir se o repositório continua público e corrigir os documentos que dizem privado

- **Rastreio:** CI-01, AG-01
- **Onda / ordem:** onda 5 · depois de E001 · paralelizável com E136
- **Objetivo de negócio:** as instruções dos agentes param de partir de um repositório privado que não existe.
- **Tipo:** docs · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D13
- **Contexto mínimo:** CI-01 (`agentes/github-ci`): Trocar 'privado' por 'PÚBLICO' na linha 8 e apagar/reescrever as linhas 39-40 ('Como o repo é privado...'): em repo público o raw funciona (…). · AG-01 (`AGENTS`): Corrigir AGENTS.md:62 e .hermes.md:8 para 'PÚBLICO' com o aviso de não expor nada sensível.
- **Escopo — fazer:**
  1. (CI-01) PR de documentação em docs/agentes/github-ci.md (linhas 8 e 39-40) + AGENTS.md:62 + .hermes.md:8, no mesmo commit, rodando antes `node scripts/ci/check-claude-md-integrity.mjs`.
  2. (CI-01) Decisão do dono sobre a visibilidade; se 'privado', o dono (ou agente com o sim) muda a visibilidade nas configurações e a PR acima é revertida para 'privado'.
  3. (AG-01) Mesma PR de CI-01.
- **Escopo — NÃO fazer:** Não mudar a visibilidade sem o sim do dono.
- **Arquivos/objetos esperados:** `docs/agentes/github-ci.md`, `AGENTS.md`, `.hermes.md`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] `gh api repos/adm01-debug/Fuxico_V2 --jq .private` igual ao que os documentos dizem
  - [ ] `rg -n 'privado' docs/agentes/github-ci.md AGENTS.md .hermes.md` → 0 linhas (ou, se o dono privatizar, `gh api repos/adm01-debug/Fuxico_V2 --jq .private` → true)
  - [ ] `node scripts/ci/check-claude-md-integrity.mjs` → sai 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: CI-01, AG-01 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E138 — Verificar a onda 5 em produção: todas as rotinas da main verdes, tipos do banco do dia, backup conferido e canal de erro ligado

- **Rastreio:** todos os IDs das etapas da onda 5
- **Onda / ordem:** onda 5 · depois de E107–E137 · paralelizável com nenhuma
- **Objetivo de negócio:** a onda só fecha quando as rotinas automáticas da main ficam verdes pelo motivo certo, e backup, ambiente de teste e monitoramento saem do papel ou saem dos documentos.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** IDs e evidências estão nas etapas desta onda.
- **Escopo — fazer:**
  1. Exercitar em produção, só leitura ou com registro de teste, os comportamentos do título.
  2. Anexar as evidências e listar o que ficou bloqueado e por qual decisão.
- **Escopo — NÃO fazer:** não corrigir o que reprovar: reabrir a etapa de origem.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] Etapas E107–E137: cada uma ✅ concluída ou ⛔ bloqueada com a decisão que falta
  - [ ] Uma evidência de produção por comportamento do título (consulta, chamada, run ou captura, com data)
  - [ ] Rotinas do último push da `main` com conclusão `success` ou a falha ligada a uma etapa aberta
  - [ ] Resultado registrado no plano + decisão de fluxo (abrir a próxima onda / reabrir Exxx)
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** não se aplica: só leitura · **Se travar:** regra 11.
