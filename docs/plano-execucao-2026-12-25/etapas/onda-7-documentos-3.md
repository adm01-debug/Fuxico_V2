# Onda 7: Documentos que dizem o contrário do sistema — E183 a E190

Objetivo: quem lê um documento do repositório, pessoa ou agente, encontra o estado de hoje e não o de um plano antigo. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

### E183 — Atualizar as contagens das auditorias finais e do status final

- **Rastreio:** AF-01, AF2E-01, AF2E-02, AF2-01, AF2-04, AF2-07, SF-01
- **Onda / ordem:** onda 7 · depois de E101 · paralelizável com E181, E182, E184
- **Objetivo de negócio:** as três auditorias "finais" passam a mostrar 53 funções, 20 páginas e os testes de hoje.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `AUDITORIA-FINAL`, `AUDITORIA-FINAL-v2`, `FUXICO-STATUS-FINAL-2026-01-10`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (AF-01) PR só de documento: atualizar a tabela de métricas (L9-21), a linha 'CI/CD: 12 workflows' (L76) e a frase '35 funções' (L90) de docs/AUDITORIA-FINAL.md com os números acima e a data da medição.
  2. (AF2E-01) PR só de documento em docs/AUDITORIA-FINAL-v2.md: atualizar as três tabelas e a linha dos scripts com os números acima e a data.
  3. (AF2E-02) PR só de documento: reescrever a linha L28 de docs/AUDITORIA-FINAL-v2.md com 'IP: 20 de 53 (protectedHandler); rate limit: 36 de 53 (chamada própria)'.
  4. (AF2-01) PR só de docs: corrigir a tabela de docs/AUDITORIA-FINAL-v2.md l.9-17 com os números medidos no HEAD e a data da medição.
  5. (AF2-04) PR só de docs: atualizar docs/AUDITORIA-FINAL-v2.md l.62-66 e a linha l.99 do Resumo para 19 scripts, listando os 3 novos.
  6. (AF2-07) "8/8 arquivos de configuração existem": PR só de docs: listar nominalmente os 8 arquivos em docs/AUDITORIA-FINAL-v2.md l.83.
  7. (SF-01) Placar de contagens do status final com os números de hoje: PR só de documento em docs/FUXICO-STATUS-FINAL-2026-01-10.md: atualizar a tabela e a data.
- **Escopo — NÃO fazer:** Não mexer em código; não reescrever as seções que continuam verdadeiras.
- **Arquivos/objetos esperados:** `docs/AUDITORIA-FINAL.md`, `docs/AUDITORIA-FINAL-v2.md`, `docs/FUXICO-STATUS-FINAL-2026-01-10.md`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] rg -n '\*\*939\*\*|\*\*52\*\*|12 workflows|35\s*$' docs/AUDITORIA-FINAL.md -> 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: IDs que esta etapa fecha → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E184 — Corrigir cabeçalho e afirmações das auditorias de sistema de março a julho

- **Rastreio:** SY-0, SY-7.CICD, E3-02, I6-05, I8-03
- **Onda / ordem:** onda 7 · depois de E001 · paralelizável com E181–E183
- **Objetivo de negócio:** as auditorias antigas deixam de dar como feito o que o código não tem.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `SYSTEM_AUDIT`, `SYSTEM_AUDIT_ENTERPRISE_V3`, `IMPLEMENTACAO-CONCLUIDA-v6`, `IMPLEMENTACAO-COMPLETA-v8`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (SY-0) PR só de documento: aviso no topo de SYSTEM_AUDIT.md ('retrato de 26/03/2026; estado de cada achado em 31/12/2026: ver docs/plano-execucao-2026-12-25/') e remoção da palavra 'Confidencial'.
  2. (E3-02) PR só de documento: trocar '22 de 52' por '20 de 53' e 'as outras 30' por '14 públicas por desenho e 19 com checagem própria' em docs/SYSTEM_AUDIT_ENTERPRISE_V3.md.
  3. (I6-05) PR só de documento: trocar 'chamado por toda funcao via middleware' por 'chamado pelo protectedHandler (20 de 53 funções); só bloqueia tráfego sem Bearer'.
  4. (I8-03) PR só de documento: registrar no placar que as fases 2, 3 e 6 foram conferidas em 31/12 e que 4 e 5 dependem do inventário de testes de front.
- **Escopo — NÃO fazer:** Não apagar o histórico dos achados.
- **Arquivos/objetos esperados:** `SYSTEM_AUDIT.md`, `docs/SYSTEM_AUDIT_ENTERPRISE_V3.md`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] rg -n 'Classificacao:\*\* Confidencial' SYSTEM_AUDIT.md -> 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: SY-0, SY-7.CICD, E3-02, I6-05, I8-03 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E185 — Marcar como histórico os placares de "100% concluído" e corrigir o inventário do garimpo

- **Rastreio:** SA-01, SA-06, RE-SCORE, RE-SIM, G115, G116
- **Onda / ordem:** onda 7 · depois de E001 · paralelizável com E182, E186, E187
- **Objetivo de negócio:** os placares de missão cumprida deixam de ser lidos como estado atual.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D51
- **Contexto mínimo:** fonte `SYSTEM_AUDIT_ENTERPRISE`, `ROADMAP-EXCELLENCE`, `garimpo/INVENTARIO`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (SA-01) PR só de docs: substituir o conteúdo de SYSTEM_AUDIT_ENTERPRISE.md por 5 linhas apontando para docs/SYSTEM_AUDIT_ENTERPRISE_V3.md, com a data.
  2. (SA-01) PR só de docs: README.md:5 perde o selo "Audit-Passed" e as l.11-13 apontam só para a versão revisada.
  3. (SA-06) "40+ edge functions", "protectedHandler em todas as internas", "RLS validada por (…): resolvido por SA-01 no documento; os fatos seguem nas funções de servidor e de banco.
  4. (RE-SCORE) PR só de docs: trocar a tabela de docs/ROADMAP-EXCELLENCE.md l.70-81 por uma lista "ligado / solto / não existe" por item, com a data.
  5. (RE-SIM) PR de documentação em docs/WAVE3-SCENARIO-SIMULATIONS.md:95 e :100 (marcar como parciais) e em docs/ROADMAP-EXCELLENCE.md:38 (placar igual ao do arquivo).
  6. (G115) PR só de docs: na linha G115 de docs/garimpo/INVENTARIO.md registrar que o Sentry é mock e apontar para o item de decisão de conta.
  7. (G116) Roadmap de excelência dado como inventário entregue (A): PR só de docs: trocar o veredito de G116 para C e listar os ids RE-* abertos.
- **Escopo — NÃO fazer:** Fazer junto com SA-08, senão o job da CI regrava o PDF a partir deste arquivo.
- **Arquivos/objetos esperados:** `SYSTEM_AUDIT_ENTERPRISE.md`, `docs/SYSTEM_AUDIT_ENTERPRISE_V3.md`, `README.md`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] rg -c "9\.6" docs/ROADMAP-EXCELLENCE.md → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: RE-SCORE, SA-01, SA-06, G115, G116, RE-SIM → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E186 — Corrigir exemplos e referências soltas em planos, ADRs e guia de problemas

- **Rastreio:** V1-S2, CR-EX, IM-F2-2, IM-MET, ADR3-06, ADR2-06, TS-01
- **Onda / ordem:** onda 7 · depois de E004 · paralelizável com E181, E185, E187
- **Objetivo de negócio:** os exemplos citam hooks, ferramentas e comandos que existem.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `FUXICO-ANALISE-EXAUSTIVA-PLANO-v1`, `CRUD-IMPROVEMENTS`, `IMPLEMENTACAO-MELHORIAS`, `adr/003-testing-strategy`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (V1-S2) Leitura: listar as 19 edges fora do middleware e a forma de auth de cada uma (entrega nas funções de servidor).
  2. (CR-EX) PR só de docs: reescrever os dois blocos de código de docs/CRUD-IMPROVEMENTS.md l.37-41 e l.47-51 com a assinatura real.
  3. (IM-F2-2) PR só de docs: corrigir docs/IMPLEMENTACAO-MELHORIAS.md l.23 para "feito: src/features/tracking/hooks/use-tracking.ts:70".
  4. (IM-MET) Ganhos prometidos sem medição (101→1 consultas, 2 s→100 ms, bundle −40%): PR só de docs: gravar os dois números e a data em docs/IMPLEMENTACAO-MELHORIAS.md l.47-49 como linha de base.
  5. (ADR3-06) PR só de docs: corrigir as três seções de docs/adr/003-testing-strategy.md e trocar a data da última atualização (l.203).
  6. (ADR2-06) Corrigir a tabela de autenticação por categoria com o que o código faz hoje e tirar a linha de aquecimento ou apontar para W3-85.
  7. (TS-01) PR de documentação reescrevendo docs/TROUBLESHOOTING.md:3-33 com um bloco por sintoma (sintoma, consulta ou comando, resultado esperado).
- **Escopo — NÃO fazer:** Não executar aqui.
- **Arquivos/objetos esperados:** `docs/CRUD-IMPROVEMENTS.md`, `docs/IMPLEMENTACAO-MELHORIAS.md`, `src/features/tracking/hooks/use-tracking.ts`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] rg -n 'webhook-dispatch \| Sim' docs/adr/002-edge-functions-architecture.md -> 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: IDs que esta etapa fecha → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E187 — Corrigir os números e limites declarados nos documentos de segurança

- **Rastreio:** IP-01, IP-02, SE-01, SE-03, RD-05, OW-V13.1
- **Onda / ordem:** onda 7 · depois de E077, E086 · paralelizável com E185, E186, E188
- **Objetivo de negócio:** os documentos de segurança dizem em quantas funções cada controle vale de fato.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `IP-SECURITY`, `SECURITY`, `agentes/regras-dominio`, `OWASP-ASVS-L2-CHECKLIST`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (IP-01) Número de funções em que a checagem de IP é aplicada: PR só de documento: corrigir o parágrafo L67-69 e incluir a lista nominal das 20 funções (saída do grep).
  2. (IP-02) PR só de documento: trocar health-check por get-tracking-stats nos dois curl e dizer o resultado esperado de cada um (403 IP_NOT_ALLOWED sem token; 401 com token inválido).
  3. (SE-01) Número de funções com whitelist no SECURITY.md: PR só de documento: trocar por '20 das 53'.
  4. (SE-03) Limites de requisição declarados no SECURITY.md: PR só de documento: substituir as duas passagens pela tabela real de API-06 e pela ressalva de SY-1.8.
  5. (RD-05) Contagem de funções por tipo de autorização no documento de regras: PR só de documento: reescrever a frase com 20 / 14 / 19 de 53 e os seis mecanismos.
  6. (OW-V13.1) Segurança de API documentada em OpenAPI: PR só de documento: linha V13.1 passa a 🟡 até a referência cobrir as 53.
- **Escopo — NÃO fazer:** Não mexer em código.
- **Arquivos/objetos esperados:** `supabase/functions/health-check/index.ts`, `supabase/functions/get-tracking-stats/index.ts`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] mesmos checks de API-01
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: OW-V13.1, IP-01, IP-02, RD-05, SE-01, SE-03 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E188 — Alinhar as quatro referências de API com o que as funções recebem e devolvem

- **Rastreio:** API-02, API-03, API-04, API-06, API-07, API-09
- **Onda / ordem:** onda 7 · depois de E086 · paralelizável com E187
- **Objetivo de negócio:** as referências de API deixam de se contradizer entre si.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `openapi.yaml`, `API`, `API-REFERENCE`, `API-REFERENCE-COMPLETE`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (API-02) PR só de documento: reescrever os 5 caminhos em docs/openapi.yaml a partir dos schemas CommonTrackPixelSchema, CommonTrackLinkSchema, CommonTrackDocSchema, CommonStandaloneLinkSchema e CommonUnsubSchema, citando também os caminhos do proxy (/api/public/track/open.gif?tp= e /click?tp=&l=).
  2. (API-03) PR só de documento: manter um único texto (docs/API-REFERENCE-COMPLETE.md) com os campos reais das duas funções; docs/API.md e docs/API-REFERENCE.md viram uma linha apontando para ele e para docs/openapi.yaml.
  3. (API-04) PR só de documento: substituir cada bloco pelo corpo real (ou remover e apontar para o OpenAPI depois de API-01).
  4. (API-06) PR só de documento: uma única tabela (em docs/API-REFERENCE-COMPLETE.md) gerada do grep, com a ressalva 'em memória por instância'; apagar as tabelas das outras referências.
  5. (API-07) Autenticação e eventos de webhook da referência completa: PR só de documento: completar a lista de públicas (14) e a regra 403 x 401.
  6. (API-09) swagger.json antigo (5 endpoints, repositório e servidor errados): leitura: rg -n 'swagger.json' . --glob '!docs/swagger.json' para saber se algo o consome.
  7. (API-09) PR só de documento: apagar docs/swagger.json (ou gerar a partir do openapi.yaml depois de API-01) e ajustar as referências achadas.
- **Escopo — NÃO fazer:** Não mudar os parâmetros no código (invalida e-mails já enviados).
- **Arquivos/objetos esperados:** `docs/openapi.yaml`, `docs/API-REFERENCE-COMPLETE.md`, `docs/API.md`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] rg -n 'name: tid|name: sid|name: doc_id|name: token' docs/openapi.yaml -> 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: API-02, API-03, API-04, API-06, API-07, API-09 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E189 — Gerar a referência OpenAPI cobrindo todas as funções de servidor

- **Rastreio:** API-01, RE-W2-05
- **Onda / ordem:** onda 7 · depois de E188 · paralelizável com nenhuma
- **Objetivo de negócio:** existe uma referência única e completa das 53 funções.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** G · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** API-01 (`API-REFERENCE-COMPLETE`): O texto diz '52 edge functions' e '27 + 10 = 37 endpoints declarados'. Medido: 53 funções. · Fecham junto: RE-W2-05.
- **Escopo — fazer:**
  1. PR 1: fundir docs/openapi-new-functions.yaml dentro de docs/openapi.yaml (um único arquivo, sem prefixo /functions/v1 nos caminhos) e apagar o arquivo extra.
  2. PR 2 (funções de usuário): descrever create-reminder, get-tracking-detail, get-tracking-history, generate-followup, send-slack-notification, sign-document, totp, dsar-export, refresh-stats, gmail-auth com o schema Zod de cada index.ts.
  3. PR 3 (integração): webhook-dispatch, zapier-webhook, webhook-sequences, eventos-inbox, check-rate-limit.
  4. PR 4 (internas, marcadas x-internal): admin-rpc, simulate-tracking-e2e, mcp-query e as de cron (ab-test-dispatch, alert-dispatcher, cleanup-security-data, cold-archive-verifier, process-scheduled-reports, webhook-retry-worker, eventos-despachante).
  5. PR 5: script scripts/ci/check-openapi-coverage.mjs que compara ls supabase/functions com os caminhos do openapi.yaml e falha se faltar; ligar no workflow Lint só com o sim do dono.
  6. PR 6: corrigir as contagens em docs/API-REFERENCE-COMPLETE.md:25-27 e docs/openapi.yaml:6.
- **Escopo — NÃO fazer:** Não documentar campo que o código não valida; não publicar valor de segredo em exemplo.
- **Arquivos/objetos esperados:** `docs/openapi-new-functions.yaml`, `docs/openapi.yaml`, `supabase/functions/create-reminder/index.ts`, `scripts/ci/check-openapi-coverage.mjs` (novo).
- **Checklist de conclusão:**
  - [ ] Script de conferência: toda pasta de `supabase/functions` (fora `_shared`) aparece em `docs/openapi.yaml`
  - [ ] node scripts/ci/check-openapi-coverage.mjs -> exit 0 (53 de 53)
  - [ ] ls docs/openapi-new-functions.yaml -> não existe
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: API-01, RE-W2-05 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E190 — Verificar a onda 7 em produção: documentos do repositório dizendo o que o sistema faz hoje

- **Rastreio:** todos os IDs das etapas da onda 7
- **Onda / ordem:** onda 7 · depois de E167–E189 · paralelizável com nenhuma
- **Objetivo de negócio:** a onda só fecha quando quem lê um documento do repositório, pessoa ou agente, encontra o estado de hoje e não o de um plano antigo.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** IDs e evidências estão nas etapas desta onda.
- **Escopo — fazer:**
  1. Exercitar em produção, só leitura ou com registro de teste, os comportamentos do título.
  2. Anexar as evidências e listar o que ficou bloqueado e por qual decisão.
- **Escopo — NÃO fazer:** não corrigir o que reprovar: reabrir a etapa de origem.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] Etapas E167–E189: cada uma ✅ concluída ou ⛔ bloqueada com a decisão que falta
  - [ ] Uma evidência de produção por comportamento do título (consulta, chamada, run ou captura, com data)
  - [ ] Rotinas do último push da `main` com conclusão `success` ou a falha ligada a uma etapa aberta
  - [ ] Resultado registrado no plano + decisão de fluxo (abrir a próxima onda / reabrir Exxx)
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** não se aplica: só leitura · **Se travar:** regra 11.
