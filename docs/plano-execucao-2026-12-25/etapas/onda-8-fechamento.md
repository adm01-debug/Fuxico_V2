# Fechamento — E191 a E200

Objetivo: o plano termina com prova de que nada quebrou, documentos-fonte atualizados e uma nova conferência do que foi planejado. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

Dependências entre as etapas desta onda e das anteriores:

```mermaid
graph LR
  E026 --> E191
  E046 --> E191
  E070 --> E191
  E106 --> E191
  E138 --> E191
  E166 --> E191
  E190 --> E191
  E191 --> E192 & E193
  E193 --> E194 & E195 & E196 & E197 & E198 & E199
  E197 --> E199
  E198 --> E199
  E199 --> E200
```

### E191 — Rodar a regressão completa na main: tipos, lint, testes, build e ponta a ponta

- **Rastreio:** todos os IDs em aberto (matriz)
- **Onda / ordem:** onda 8 · depois de E026, E046, E070, E106, E138, E166, E190 · paralelizável com nenhuma
- **Objetivo de negócio:** prova-se que as 190 etapas anteriores não quebraram o que funcionava.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** os 547 IDs da matriz de rastreabilidade; retrato reconferido em 31/12/2026 no HEAD `d3ce0958`.
- **Escopo — fazer:**
  1. Rodar os quatro comandos na `main` do dia e anexar as saídas.
  2. Listar as rotinas do último push e do último agendamento, com conclusão.
  3. Para cada falha, apontar a etapa de origem e reabri-la; não corrigir aqui.
- **Escopo — NÃO fazer:** não corrigir falha nesta etapa: reabrir a etapa de origem.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] `npm run typecheck`, `npm run lint`, `npm run test` e `npm run build` com saída 0 na `main` do dia
  - [ ] Todas as rotinas do push mais recente da `main` com conclusão `success` (lista anexada)
  - [ ] Testes de ponta a ponta: resultado por navegador anexado
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir / reabrir Exxx)
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** não se aplica: só leitura · **Se travar:** regra 11.

### E192 — Verificar em produção, de ponta a ponta, rastreio, alerta, envio e indicadores

- **Rastreio:** todos os IDs em aberto (matriz)
- **Onda / ordem:** onda 8 · depois de E191 · paralelizável com nenhuma
- **Objetivo de negócio:** o dono vê, com um e-mail de teste, o caminho inteiro funcionando.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** os 547 IDs da matriz de rastreabilidade; retrato reconferido em 31/12/2026 no HEAD `d3ce0958`.
- **Escopo — fazer:**
  1. Enviar um e-mail de teste rastreado e conferir abertura, clique e descadastro no banco.
  2. Disparar um evento grave de teste e conferir a entrega do alerta.
  3. Chamar a porta dos indicadores com e sem chave.
- **Escopo — NÃO fazer:** não usar dado de cliente no teste.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] E-mail de teste: 1 abertura e 1 clique gravados, e a abertura do próprio remetente fora da contagem
  - [ ] Evento grave de teste entregue pelo canal de alerta escolhido
  - [ ] Porta dos indicadores 360 responde com a chave e recusa sem a chave
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir / reabrir Exxx)
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** não se aplica: só leitura · **Se travar:** regra 11.

### E193 — Reconciliar a matriz: cada ID com estado final e prova

- **Rastreio:** todos os IDs em aberto (matriz)
- **Onda / ordem:** onda 8 · depois de E191 · paralelizável com nenhuma
- **Objetivo de negócio:** sabe-se, item por item, o que foi resolvido, adiado ou recusado.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** os 547 IDs da matriz de rastreabilidade; retrato reconferido em 31/12/2026 no HEAD `d3ce0958`.
- **Escopo — fazer:**
  1. Percorrer a matriz e gravar o estado final de cada ID com a prova.
  2. Conferir o CSV contra as etapas e corrigir divergências.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** os documentos desta pasta.
- **Checklist de conclusão:**
  - [ ] Nenhuma linha da matriz sem estado final (`resolvido`, `adiado por decisão`, `descartado por decisão`, `bloqueado`)
  - [ ] Cada `resolvido` com PR ou run que prova
  - [ ] CSV com `status` e `data_conclusao` preenchidos nas 200 linhas
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir / reabrir Exxx)
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E194 — Atualizar o inventário do garimpo com o veredito final dos itens G

- **Rastreio:** todos os IDs em aberto (matriz)
- **Onda / ordem:** onda 8 · depois de E193 · paralelizável com nenhuma
- **Objetivo de negócio:** a fonte de 30/12 passa a refletir o que este plano entregou.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** os 547 IDs da matriz de rastreabilidade; retrato reconferido em 31/12/2026 no HEAD `d3ce0958`.
- **Escopo — fazer:**
  1. Atualizar as linhas G de `docs/garimpo/INVENTARIO.md` tratadas neste plano.
  2. Registrar no cabeçalho do inventário a data e o link deste plano.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** os documentos desta pasta.
- **Checklist de conclusão:**
  - [ ] `docs/garimpo/INVENTARIO.md`: cada item G tratado aqui com veredito, data e PR
  - [ ] Nenhum item G com veredito "entregue" sem prova no HEAD
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir / reabrir Exxx)
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E195 — Pôr o aviso "remedido em" nos documentos-fonte de 28/11 e 21/12

- **Rastreio:** todos os IDs em aberto (matriz)
- **Onda / ordem:** onda 8 · depois de E193 · paralelizável com nenhuma
- **Objetivo de negócio:** ninguém volta a usar auditoria antiga como lista de tarefas.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** os 547 IDs da matriz de rastreabilidade; retrato reconferido em 31/12/2026 no HEAD `d3ce0958`.
- **Escopo — fazer:**
  1. Acrescentar a linha de estado no topo de cada documento-fonte, sem reescrever o corpo.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** os documentos desta pasta.
- **Checklist de conclusão:**
  - [ ] Cada documento-fonte da tabela da seção 8 com a linha "Estado conferido em <data>: ver plano de execução"
  - [ ] Planos v1, v4, v5 e v7 continuam marcados HISTÓRICO - SUPERADO
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir / reabrir Exxx)
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E196 — Limpar os resíduos do que o dono decidiu descartar

- **Rastreio:** todos os IDs em aberto (matriz)
- **Onda / ordem:** onda 8 · depois de E193 · paralelizável com nenhuma
- **Objetivo de negócio:** código, textos e dependências de recurso descartado saem do repositório.
- **Tipo:** front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** os 547 IDs da matriz de rastreabilidade; retrato reconferido em 31/12/2026 no HEAD `d3ce0958`.
- **Escopo — fazer:**
  1. Listar as decisões respondidas com remover ou descartar.
  2. Um PR por recurso removendo código, textos, traduções e dependências que ficaram sem uso.
- **Escopo — NÃO fazer:** nunca apagar tabela nem dado: isso exige etapa própria com decisão do dono.
- **Arquivos/objetos esperados:** os documentos desta pasta.
- **Checklist de conclusão:**
  - [ ] Para cada decisão respondida com "remover": `rg` do recurso em `src`, `supabase` e `docs` → 0 linhas fora de histórico
  - [ ] `npm run build` e `npm run test` com saída 0 depois da remoção
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir / reabrir Exxx)
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E197 — Registrar as decisões do dono num documento único e datado

- **Rastreio:** todos os IDs em aberto (matriz)
- **Onda / ordem:** onda 8 · depois de E193 · paralelizável com nenhuma
- **Objetivo de negócio:** daqui a seis meses sabe-se o que foi decidido, por quem e quando.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** os 547 IDs da matriz de rastreabilidade; retrato reconferido em 31/12/2026 no HEAD `d3ce0958`.
- **Escopo — fazer:**
  1. Criar `DECISOES.md` nesta pasta com a resposta de cada decisão.
  2. Apontar para ele a partir do AGENTS.md.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** os documentos desta pasta.
- **Checklist de conclusão:**
  - [ ] `docs/plano-execucao-2026-12-25/DECISOES.md` com D01 em diante: resposta, data e quem respondeu
  - [ ] Decisão sem resposta listada como pendente, com as etapas que continuam bloqueadas
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir / reabrir Exxx)
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E198 — Triar com o dono os achados fora de escopo anotados durante a execução

- **Rastreio:** todos os IDs em aberto (matriz)
- **Onda / ordem:** onda 8 · depois de E193 · paralelizável com nenhuma
- **Objetivo de negócio:** o que apareceu no caminho vira item de um próximo plano, e não correção escondida.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** os 547 IDs da matriz de rastreabilidade; retrato reconferido em 31/12/2026 no HEAD `d3ce0958`.
- **Escopo — fazer:**
  1. Listar os achados da seção 9 e levar ao dono com recomendação.
  2. Registrar o destino de cada um.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** os documentos desta pasta.
- **Checklist de conclusão:**
  - [ ] Seção 9 do plano: cada achado com destino (`novo item`, `descartado`, `já resolvido`) e data
  - [ ] Nenhum achado corrigido dentro de etapa alheia (conferido nas PRs)
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir / reabrir Exxx)
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E199 — Escrever o relatório final do plano

- **Rastreio:** todos os IDs em aberto (matriz)
- **Onda / ordem:** onda 8 · depois de E193, E197, E198 · paralelizável com nenhuma
- **Objetivo de negócio:** o dono recebe em uma página o que mudou no negócio e o que ficou para depois.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** os 547 IDs da matriz de rastreabilidade; retrato reconferido em 31/12/2026 no HEAD `d3ce0958`.
- **Escopo — fazer:**
  1. Contar etapas e itens por estado a partir do CSV e da matriz.
  2. Escrever o relatório em linguagem de negócio, com o que ficou pendente e por quê.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** os documentos desta pasta.
- **Checklist de conclusão:**
  - [ ] `RELATORIO_FINAL.md` nesta pasta com: etapas concluídas, bloqueadas e revertidas; itens por estado final; decisões pendentes
  - [ ] Cada número do relatório confere com o CSV (comando de contagem anexado)
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir / reabrir Exxx)
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E200 — Refazer a conferência "planejado × não executado" no HEAD final

- **Rastreio:** todos os IDs em aberto (matriz)
- **Onda / ordem:** onda 8 · depois de E199 · paralelizável com nenhuma
- **Objetivo de negócio:** mede-se o que sobrou e nasce a lista do próximo ciclo, já com evidência.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** G · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** os 547 IDs da matriz de rastreabilidade; retrato reconferido em 31/12/2026 no HEAD `d3ce0958`.
- **Escopo — fazer:**
  1. Reler os documentos-fonte e o código no HEAD final com o mesmo método de 31/12.
  2. Publicar o resultado como a auditoria-fonte do próximo plano.
- **Escopo — NÃO fazer:** não corrigir o que reprovar: reabrir a etapa de origem.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] Documento novo em `docs/` com data, HEAD e contagem de itens abertos por documento-fonte
  - [ ] Cada item ainda aberto com arquivo e linha ou consulta que prova
  - [ ] Diferença para 31/12 registrada: abertos antes, abertos agora
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir / reabrir Exxx)
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** não se aplica: só leitura · **Se travar:** regra 11.
