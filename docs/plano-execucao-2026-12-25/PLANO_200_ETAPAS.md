# Plano de execução em 200 etapas — Fuxico V2

## 1. Cabeçalho

- **Sistema:** Fuxico V2 (rastreamento de e-mail), repositório `adm01-debug/Fuxico_V2`, branch base `main`.
- **Auditoria usada:** o repositório não tem auditoria "planejado × não executado". Fonte equivalente: `docs/garimpo/INVENTARIO.md` (30/12/2026, itens G001 a G120) mais os documentos de estado remedidos em 28/11 e 21/12/2026 e os documentos de operação e dos agentes, todos listados na seção 8. Os planos v1, v4, v5 e v7 estão marcados "HISTÓRICO - SUPERADO" e entraram só como afirmações a conferir.
- **HEAD conferido:** `d3ce0958` (31/12/2026, depois das PRs #196 e #197). Cada item foi reconferido no código desse HEAD.
- **Data do plano:** 31/12/2026.
- **Itens:** 761 lidos · 547 em aberto, todos em etapas (122 deles só andam com decisão do dono) · 214 excluídos.
- **Etapas:** 200 · **Ondas:** 7, mais preparação e fechamento · **Decisões do dono:** 51 · **Etapas R3:** 73.
- **Não verificado em 31/12, e por quê:** banco de produção (o conector do banco recusou o token), painel da Vercel (sem acesso ao time), site e funções por chamada HTTP (rede da sessão não alcança) e cobertura de testes (não reexecutada; vale o número de 28/11). Os itens que dependem disso começam por uma leitura, nas etapas E002 a E005.
- **Fora deste plano:** o refinamento visual de `docs/auditoria-design/PLANO-150.md`, que tem plano próprio (21 etapas feitas e 130 abertas); a E064 só registra a ordem.
- **Como o plano está dividido:** este arquivo traz resumo, regras e mapa; as decisões estão em [`DECISOES_PENDENTES.md`](DECISOES_PENDENTES.md); as 200 etapas ficam em `etapas/`, por onda, com o diagrama de dependências; a matriz e os excluídos em [`MATRIZ_RASTREABILIDADE.md`](MATRIZ_RASTREABILIDADE.md); o controle de andamento é [`plano_200_etapas.csv`](plano_200_etapas.csv).
- **IDs:** os itens G vêm do garimpo. Os demais foram numerados nesta leitura, um prefixo por documento-fonte; a matriz diz a fonte e o título de cada ID.

## 2. Resumo para o dono

1. **Site publicando e prazo de 05/01:** o que entra na main chega ao usuário, o caminho oficial de mudança no banco funciona e os indicadores estreiam no prazo.
2. **Alertas e e-mails que não chegam:** quem deve ser avisado é avisado, o que a tela agenda é enviado, e o rastreio conta só o que é abertura de verdade.
3. **Telas que prometem o que não existe:** cada botão, aba e página faz o que diz, ou sai da tela por decisão do dono.
4. **Acesso, segurança e dados pessoais:** ninguém entra ou age sem a autorização devida, e o tratamento de dado pessoal fica igual ao que a política promete.
5. **Rotinas, publicação e operação:** as rotinas automáticas da main ficam verdes pelo motivo certo, e backup, ambiente de teste e monitoramento saem do papel ou saem dos documentos.
6. **Provas automáticas:** o que protege o sistema passa a ser teste que roda na main, e não frase em documento.
7. **Documentos que dizem o contrário do sistema:** quem lê um documento do repositório, pessoa ou agente, encontra o estado de hoje e não o de um plano antigo.

O fechamento prova que nada quebrou, atualiza os documentos-fonte e refaz a conferência. Depende de você: 51 decisões, cada uma com recomendação, e o sim antes de aplicar cada uma das 73 etapas R3.

## 3. Decisões pendentes

As 51 decisões, com opções, recomendação, etapas bloqueadas e o que acontece sem resposta, estão em [`DECISOES_PENDENTES.md`](DECISOES_PENDENTES.md) (D01 a D26) e [`DECISOES_PENDENTES-2.md`](DECISOES_PENDENTES-2.md) (D27 a D51). As cinco que mais destravam:

- **D03** — Renova o acesso de leitura dos agentes ao banco do Fuxico e à Vercel? Recomendação: A, só leitura. Trava 1 etapa diretamente e outras 60 por dependência.
- **D02** — Aprova o caminho único de mudança de banco: ambiente de aprovação com você como aprovador, sem reescrever o passado? Recomendação: A; o ambiente `production` fica sem trava por enquanto, porque os jobs que o usam não publicam nada. Trava 5 etapas diretamente e outras 32 por dependência.
- **D01** — Libera a publicação do site na Vercel, bloqueada desde 30/12? Recomendação: A, hoje; se a causa for conta ou time pausado, mover o projeto para o time ativo. Trava 1 etapa diretamente e outras 13 por dependência.
- **D50** — Aprova rodar testes de função e de banco na CI e a escada de cobertura? Recomendação: A. Trava 5 etapas diretamente e outras 8 por dependência.
- **D40** — Aprova a limpeza das rotinas que fingem ou repetem trabalho? Recomendação: A. Trava 5 etapas diretamente e outras 5 por dependência.

## 4. Regras globais de execução

1. Uma etapa por vez por agente. Marque no CSV `em andamento — <agente> — <data/hora>` antes de começar; não pegue etapa já marcada por outro.
2. Antes de começar, liste as PRs abertas. Se houver PR aberta tocando os mesmos arquivos, pare e reporte.
3. Branch nova a partir da `main` atualizada: `claude/<tipo>-E<NNN>-<slug>-<AAMMDD-HHMM>` (tipo = fix, feat, chore ou infra). Nunca commit na `main`. Nunca escrever em branch de outro agente.
4. Diff mínimo: só o que a etapa pede. Achou outro problema? Anote em "Achados fora de escopo" e não corrija.
5. Commits curtos em PT-BR, no formato que o commitlint do repositório aceita (`fix:`, `feat:`, `chore:`, `docs:`, `test:`, `ci:`), título até 100 caracteres. PR com a etapa, os IDs, o que mudou e o que foi verificado de verdade.
6. Risco R3 (banco, dado, permissão, segredo, CI, infra, custo, arquitetura): abra a PR com a volta escrita e **não faça o merge** sem a aprovação do dono registrada (quem e quando).
7. Nunca afirme que testou o que não rodou. Sem prova, marque `não verificado — motivo`.
8. Ao concluir, marque os checkboxes, anexe as evidências, atualize a matriz e o status no CSV (`✅ concluída`, `⛔ bloqueada — motivo`, `↩️ revertida`).
9. As restrições do dono e o `AGENTS.md` prevalecem sobre este plano.
10. O retrato é de 31/12/2026 no HEAD `d3ce0958`. Reconfirme a evidência do item na `main` do dia antes de mexer; se já foi resolvido, feche como `resolvido por terceiros` com a prova. Número de linha citado em etapa vale para esse HEAD: se a linha andou, procure pelo trecho.
11. Travou por acesso, erro ou dependência: escreva o erro exato na etapa, marque `⛔ bloqueada` e pare. Não pule a dependência nem amplie o escopo.
12. Etapa com lotes ("PR 1, PR 2") é uma etapa só, com uma PR por lote; ela fecha quando o último lote fechar.
13. Banco: mudança só por migration em PR, com `supabase/voltas/<versão>/volta.sql`, aplicada pelo workflow `Migrations de producao (manual, com aprovacao)`. Nunca `supabase db push` nem SQL de escrita por conector. Ninguém apaga tabela; as do Bitrix24 ficam, por decisão já tomada.
14. Merge na `main` publica: as funções de servidor sobem todas pelo workflow `Deploy` a cada push (até a E117 mudar isso) e o site sobe pela Vercel. "Publicado" se confirma pelo status `Vercel` do commit, não por resposta 200.
15. A `main` exige o status `Liberacao de banco`. Em 31/12 ele chegava às PRs como status externo ("sem banco") e nenhum workflow do repositório o emite. Não crie esse status por conta própria: se ele não chegar, pare e chame o dono (a E116 trata disso).
16. O repositório é público. Segredo, dado pessoal e detalhe de falha aberta não entram em plano, commit ou PR; onde a etapa diz "detalhe só no item da fonte", use o item e fale com o dono.
17. Etapa com decisão pendente fica bloqueada até a resposta, exceto a parte descrita em "Se não houver resposta".
18. O sistema não exporta dados (regra do dono, PR #195). Nenhuma etapa cria saída por arquivo; as exceções em análise estão na D17.
19. `⚠️ confirmar` marca o que não foi conferido no código: confirme antes de usar.

## 5. Mapa de ondas

| Onda | Objetivo | Etapas | Depende de | Paralelismo |
| --- | --- | --- | --- | --- |
| Preparação | confirmar que o retrato de 31/12 ainda vale e que os acessos existem antes de mexer em qualquer coisa | E001–E005 | nenhuma | 0 com par paralelo, 5 só em sequência |
| 1. Site publicando e prazo de 05/01 | o que entra na main chega ao usuário, o caminho oficial de mudança no banco funciona e os indicadores estreiam no prazo | E006–E026 | preparação | 18 com par paralelo, 3 só em sequência |
| 2. Alertas e e-mails que não chegam | quem deve ser avisado é avisado, o que a tela agenda é enviado, e o rastreio conta só o que é abertura de verdade | E027–E046 | preparação, onda 1 | 19 com par paralelo, 1 só em sequência |
| 3. Telas que prometem o que não existe | cada botão, aba e página faz o que diz, ou sai da tela por decisão do dono | E047–E070 | preparação, onda 1, onda 2 | 21 com par paralelo, 3 só em sequência |
| 4. Acesso, segurança e dados pessoais | ninguém entra ou age sem a autorização devida, e o tratamento de dado pessoal fica igual ao que a política promete | E071–E106 | preparação, onda 1, onda 2 | 32 com par paralelo, 4 só em sequência |
| 5. Rotinas, publicação e operação | as rotinas automáticas da main ficam verdes pelo motivo certo, e backup, ambiente de teste e monitoramento saem do papel ou saem dos documentos | E107–E138 | preparação, onda 1, onda 2, onda 3 | 31 com par paralelo, 1 só em sequência |
| 6. Provas automáticas | o que protege o sistema passa a ser teste que roda na main, e não frase em documento | E139–E166 | preparação, onda 5 | 24 com par paralelo, 4 só em sequência |
| 7. Documentos que dizem o contrário do sistema | quem lê um documento do repositório, pessoa ou agente, encontra o estado de hoje e não o de um plano antigo | E167–E190 | preparação, onda 4, onda 5 | 22 com par paralelo, 2 só em sequência |
| Fechamento | o plano termina com prova de que nada quebrou, documentos-fonte atualizados e uma nova conferência do que foi planejado | E191–E200 | onda 1, onda 2, onda 3, onda 4, onda 5, onda 6, onda 7 | 0 com par paralelo, 10 só em sequência |

Uma etapa pode começar assim que as dependências dela fecharem, mesmo que outra da onda anterior esteja bloqueada por decisão. Cada onda termina com uma etapa de verificação em produção. Etapas marcadas como paralelas não tocam os mesmos arquivos; migrations nunca andam em paralelo.

## 6. As 200 etapas

- Preparação: [E001 a E005](etapas/onda-0-preparacao.md) (1 R3)
- Onda 1: Site publicando e prazo de 05/01: [E006 a E016](etapas/onda-1-site-e-prazo-1.md), [E017 a E026](etapas/onda-1-site-e-prazo-2.md) (16 R3)
- Onda 2: Alertas e e-mails que não chegam: [E027 a E036](etapas/onda-2-alertas-e-envios-1.md), [E037 a E046](etapas/onda-2-alertas-e-envios-2.md) (7 R3)
- Onda 3: Telas que prometem o que não existe: [E047 a E053](etapas/onda-3-telas-1.md), [E054 a E061](etapas/onda-3-telas-2.md), [E062 a E070](etapas/onda-3-telas-3.md) (4 R3)
- Onda 4: Acesso, segurança e dados pessoais: [E071 a E080](etapas/onda-4-seguranca-e-dados-1.md), [E081 a E090](etapas/onda-4-seguranca-e-dados-2.md), [E091 a E098](etapas/onda-4-seguranca-e-dados-3.md), [E099 a E106](etapas/onda-4-seguranca-e-dados-4.md) (16 R3)
- Onda 5: Rotinas, publicação e operação: [E107 a E113](etapas/onda-5-rotinas-e-operacao-1.md), [E114 a E121](etapas/onda-5-rotinas-e-operacao-2.md), [E122 a E129](etapas/onda-5-rotinas-e-operacao-3.md), [E130 a E138](etapas/onda-5-rotinas-e-operacao-4.md) (26 R3)
- Onda 6: Provas automáticas: [E139 a E147](etapas/onda-6-provas-automaticas-1.md), [E148 a E156](etapas/onda-6-provas-automaticas-2.md), [E157 a E166](etapas/onda-6-provas-automaticas-3.md) (3 R3)
- Onda 7: Documentos que dizem o contrário do sistema: [E167 a E174](etapas/onda-7-documentos-1.md), [E175 a E182](etapas/onda-7-documentos-2.md), [E183 a E190](etapas/onda-7-documentos-3.md) (0 R3)
- Fechamento: [E191 a E200](etapas/onda-8-fechamento.md) (0 R3)

## 7. Matriz de rastreabilidade e excluídos

Em [`MATRIZ_RASTREABILIDADE.md`](MATRIZ_RASTREABILIDADE.md): cada ID em aberto com fonte, título e as etapas que o resolvem, e cada excluído com o motivo.

## 8. Autoverificação

- [x] Fontes lidas por inteiro (tabela abaixo: 74 arquivos).
- [x] 200 etapas, numeradas de E001 a E200.
- [x] 547 IDs em aberto, todos com etapa na matriz; nenhuma etapa sem ID.
- [x] Nenhum item abandonado voltou sem decisão do dono.
- [x] 73 etapas R3, todas com aprovação no checklist e volta descrita.
- [x] Dependências sem ciclo e nenhuma para etapa posterior.
- [x] Etapas marcadas como paralelas não citam os mesmos arquivos; migrations ficam em sequência.
- [x] Arquivos citados existem na `main` de 31/12 ou estão marcados como novos.
- [x] 51 decisões com recomendação e etapas bloqueadas.

| Arquivo lido por inteiro | Bytes | Itens |
| --- | --- | --- |
| `AGENTS.md` | 11029 | 14 |
| `CHANGELOG.md` | 89050 | 1 |
| `CLAUDE.md` | 11 | 1 |
| `CODE_OF_CONDUCT.md` | 1780 | 1 |
| `CONTRIBUTING.md` | 1779 | 4 |
| `Dockerfile` | 1080 | 1 |
| `README.md` | 5853 | 9 |
| `SCORECARD_22_DIMENSIONS.md` | 5082 | 16 |
| `SECURITY.md` | 2606 | 7 |
| `SYSTEM_AUDIT.md` | 17020 | 37 |
| `SYSTEM_AUDIT_ENTERPRISE.md` | 7485 | 9 |
| `UX_STRATEGY_PERFECTION.md` | 5117 | 12 |
| `chrome-extension/README.md` | 2304 | 2 |
| `docker-compose.yml` | 711 | 1 |
| `docs/API-REFERENCE-COMPLETE.md` | 2660 | 3 |
| `docs/API-REFERENCE.md` | 4298 | 1 |
| `docs/API.md` | 2067 | 2 |
| `docs/ARCHITECTURE-DETAILED.md` | 1373 | 1 |
| `docs/ARCHITECTURE.md` | 4798 | 9 |
| `docs/AUDITORIA-BACKEND-SR-2026-07.md` | 4982 | 10 |
| `docs/AUDITORIA-FINAL-v2.md` | 4402 | 16 |
| `docs/AUDITORIA-FINAL.md` | 3905 | 16 |
| `docs/BACKEND_AUDIT_REPORT.md` | 5022 | 15 |
| `docs/CRUD-IMPROVEMENTS.md` | 2799 | 9 |
| `docs/DATABASE_ER_DIAGRAM.md` | 4716 | 6 |
| `docs/DATABASE_EXCELLENCE_10_10.md` | 6793 | 14 |
| `docs/DEPLOYMENT.md` | 1865 | 6 |
| `docs/DR_PLAN.md` | 3000 | 8 |
| `docs/FAQ.md` | 789 | 5 |
| `docs/FLUXO-MIGRATION.md` | 5244 | 10 |
| `docs/FUXICO-ANALISE-EXAUSTIVA-PLANO-v1.md` | 3939 | 7 |
| `docs/FUXICO-MELHORIAS-PENDENTES-PLANO-v5.md` | 3490 | 5 |
| `docs/FUXICO-MELHORIAS-PENDENTES-v4.md` | 3940 | 10 |
| `docs/FUXICO-PLANO-IMPLEMENTACAO-v7.md` | 5563 | 12 |
| `docs/FUXICO-STATUS-FINAL-2026-01-10.md` | 3920 | 5 |
| `docs/GLOSSARY.md` | 2840 | 3 |
| `docs/IMPLEMENTACAO-COMPLETA-v8.md` | 2735 | 3 |
| `docs/IMPLEMENTACAO-CONCLUIDA-v6.md` | 2756 | 6 |
| `docs/IMPLEMENTACAO-MELHORIAS.md` | 3172 | 16 |
| `docs/INTEGRATION-EXAMPLES.md` | 681 | 3 |
| `docs/IP-SECURITY.md` | 4058 | 4 |
| `docs/OWASP-ASVS-L2-CHECKLIST.md` | 11550 | 19 |
| `docs/README.md` | 7415 | 6 |
| `docs/ROADMAP-EXCELLENCE.md` | 14679 | 38 |
| `docs/ROLLBACK.md` | 2410 | 5 |
| `docs/RUNBOOK.md` | 4533 | 9 |
| `docs/SISTEMA-FUNCIONALIDADES-BLUEPRINT.md` | 35618 | 13 |
| `docs/SLO.md` | 2125 | 6 |
| `docs/STAGING-SETUP.md` | 2789 | 8 |
| `docs/SYSTEM_AUDIT_ENTERPRISE_V3.md` | 5873 | 7 |
| `docs/TROUBLESHOOTING.md` | 916 | 2 |
| `docs/WAVE3-SCENARIO-SIMULATIONS.md` | 7299 | 32 |
| `docs/adr/001-supabase-backend.md` | 1183 | 2 |
| `docs/adr/002-edge-functions-architecture.md` | 4528 | 6 |
| `docs/adr/003-testing-strategy.md` | 4699 | 13 |
| `docs/adr/004-security-audit-hardening.md` | 1467 | 3 |
| `docs/adr/005-state-management-strategy.md` | 937 | 3 |
| `docs/adr/006-validation-strategy.md` | 810 | 2 |
| `docs/adr/007-data-retention-policy.md` | 6680 | 13 |
| `docs/agentes/banco.md` | 8503 | 17 |
| `docs/agentes/extensao-chrome.md` | 4151 | 9 |
| `docs/agentes/github-ci.md` | 18789 | 36 |
| `docs/agentes/mapa-repo.md` | 15288 | 20 |
| `docs/agentes/regras-dominio.md` | 6954 | 12 |
| `docs/agentes/vercel-deploy.md` | 6929 | 19 |
| `docs/auditoria-design/PLANO-150.md` | 277082 | 1 |
| `docs/contratos/indicadores-360/fuxico.md` | 6313 | 8 |
| `docs/garimpo/INVENTARIO.md` | 26251 | 125 |
| `docs/openapi.yaml` | 7701 | 1 |
| `docs/swagger.json` | 3905 | 1 |
| `roadmap.md` | 95 | 1 |
| `scripts/check-migrations.mjs` | 7579 | 1 |
| `scripts/check-promo-tarefas.mjs` | 9254 | 1 |
| `supabase/functions/mcp-query/index.ts` | 3672 | 1 |

## 9. Achados fora de escopo

_Vazio. Os executores anotam aqui: data, etapa, o que foi visto e onde._
