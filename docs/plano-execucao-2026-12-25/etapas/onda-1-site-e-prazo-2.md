# Onda 1: Site publicando e prazo de 05/01 — E017 a E026

Objetivo: o que entra na main chega ao usuário, o caminho oficial de mudança no banco funciona e os indicadores estreiam no prazo. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

### E017 — Decidir o guarda de migrations sem chamador e trazer o comparador de funções para o repositório

- **Rastreio:** FM-10, FM-06, MR-05
- **Onda / ordem:** onda 1 · depois de E016 · paralelizável com E011–E013
- **Objetivo de negócio:** sobra um só mecanismo de conferência, documentado.
- **Tipo:** ci · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D02
- **Contexto mínimo:** fonte `scripts/check-migrations.mjs`, `FLUXO-MIGRATION`, `agentes/mapa-repo`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (FM-10) Guarda de migrations por 'ledger fechado' sem chamador e sem o arquivo de que depende: decisão do dono.
  2. (FM-10) Se remover: PR de remoção de scripts/check-migrations.mjs (depois de FM-14 reaproveitar a checagem de nome).
  3. (FM-06) A comparação de funções exigida no checklist usa um script que não está no (…): verificação: localizar o script de origem (fora do repo) e conferir que não carrega segredo.
  4. (FM-06) PR: adicionar scripts/db/compara-funcoes.py e a entrada no scripts/README.md (MR-05); atualizar docs/FLUXO-MIGRATION.md:107.
  5. (MR-05) PR de documentação: criar scripts/README.md com uma linha por script e o estado medido (chamado por quem / órfão).
  6. (MR-05) PR de documentação em docs/agentes/mapa-repo.md:43 e :103-111.
- **Escopo — NÃO fazer:** Não criar ledger.json 'vazio' para o script passar.
- **Arquivos/objetos esperados:** `scripts/check-migrations.mjs`, `scripts/db/compara-funcoes.py` (novo).
- **Checklist de conclusão:**
  - [ ] `test -f scripts/README.md; echo $?` → 0
  - [ ] `rg -c 'check-migrations|check-promo-tarefas|scripts/db' docs/agentes/mapa-repo.md` → ≥ 3
  - [ ] `test -f scripts/db/compara-funcoes.py; echo $?` → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: MR-05, FM-06, FM-10 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E018 — Confirmar que a porta dos indicadores 360 está no ar antes da estreia de 05/01

- **Rastreio:** I360-ESTREIA
- **Onda / ordem:** onda 1 · depois de E013 · paralelizável com E012, E015, E024
- **Objetivo de negócio:** a estreia de 05/01/2027 não falha por migration ou chave faltando.
- **Tipo:** verificação · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** I360-ESTREIA (`contratos/indicadores-360/fuxico`): A migration está na main (PR #192) com a data fixa (l.92,144,206). Falta provar que foi aplicada em produção e que existe chave emitida (…).
- **Escopo — fazer:**
  1. Leitura: npm run db:reconciliar -- --arquivo 20261231120000_porta_indicadores_360_fuxico.sql e --arquivo 20261231120001_porta_indicadores_360_chaves_admin.sql → ALINHADA nas duas.
  2. Leitura: select nome, ativo from public.indicadores_360_chaves_publicas → ≥1 chave ativa.
  3. Em 05/01/2027: chamada HTTP da porta com a chave → 200 com itens não vazio se houve envio no dia; sem chave → 401.
- **Escopo — NÃO fazer:** Não emitir chave nem aplicar migration sem o sim do dono; a chave em claro só aparece uma vez.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] as duas reconciliações devolvem ALINHADA
  - [ ] curl sem X-Indicadores-Chave → 401
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir / fechar item)
  - [ ] Matriz: I360-ESTREIA → resolvido
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** parar e voltar ao estado anterior registrado · **Se travar:** regra 11.

### E019 — Corrigir o endereço "abrir" dos indicadores, que aponta para função que não existe

- **Rastreio:** I360-REF, I360-DOC
- **Onda / ordem:** onda 1 · depois de E014, E018 · paralelizável com E015
- **Objetivo de negócio:** quem clica no indicador chega a uma tela real.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo:** I360-REF (`contratos/indicadores-360/fuxico`): Todo item leva referencia_abrir = .../functions/v1/tracking-events?fonte=fuxico&desde=... (migration l.139-141). · I360-DOC (`contratos/indicadores-360/fuxico`): A l.53-54 diz que só o service_role lê a versão; a l.67-69 diz que as três funções de administração têm GRANT para authenticated e (…).
- **Escopo — fazer:**
  1. (I360-REF) Decisão do dono sobre o destino.
  2. (I360-REF) PR de preparação: migration que troca v_referencia pelo endereço aprovado e ajusta a condição de P13.F2.I02 para v_enviados > 0, com volta.sql e asserção.
  3. (I360-REF) Aplicação pelo workflow oficial com o sim do dono.
  4. (I360-REF) PR só de docs: alinhar docs/contratos/indicadores-360/fuxico.md l.14-23.
  5. (I360-DOC) PR só de docs: na l.67-69 separar "emitir e revogar: authenticated + service_role; versão: só service_role".
- **Escopo — NÃO fazer:** Não criar a função tracking-events só para o link funcionar sem decisão.
- **Arquivos/objetos esperados:** `supabase/migrations/<timestamp>_<slug>.sql` (novo), `supabase/voltas/<timestamp>_<slug>/volta.sql` (novo), `supabase/migrations/20261231120000_porta_indicadores_360_fuxico.sql`, `supabase/migrations/20261231120001_porta_indicadores_360_chaves_admin.sql`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] select public.indicadores_360_fuxico_calcular(now())::text not like '%tracking-events%' → true
  - [ ] rg -c "indicadores_360_versao` são `REVOKE`" docs/contratos/indicadores-360/fuxico.md → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Migration aplicada pelo fluxo oficial (id do run) e `volta.sql` na PR
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: I360-REF, I360-DOC → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** aplicar o `volta.sql` da própria PR; reverter a PR não desfaz o banco · **Se travar:** regra 11.

### E020 — Decidir e, se aprovado, trocar o modo de execução da visão de chaves dos indicadores

- **Rastreio:** I360-INVOKER, G112
- **Onda / ordem:** onda 1 · depois de E018 · paralelizável com E015
- **Objetivo de negócio:** a ressalva de segurança do garimpo fica resolvida ou registrada como aceita.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D04
- **Contexto mínimo:** I360-INVOKER (`contratos/indicadores-360/fuxico`): O contrato descreve a visão rodando com o dono e filtrando por has_role no WHERE (migration l.59-73). · G112 (`garimpo/INVENTARIO`): Só a ressalva: trocar para security_invoker=true exige dar SELECT por coluna (sem chave_hash) e policy de admin na tabela base.
- **Escopo — fazer:**
  1. (I360-INVOKER) Decisão do dono; se trocar: PR de preparação com migration + volta.sql + asserção nova em supabase/tests/porta_indicadores_360_assertions.sql.
  2. (I360-INVOKER) Aplicação pelo workflow oficial.
  3. (G112) Leitura: select reloptions from pg_class where oid='public.indicadores_360_chaves_publicas'::regclass; esperado hoje {security_invoker=false}.
  4. (G112) Se o dono quiser: PR com migration (GRANT SELECT (id,nome,ativo,criado_em,revogado_em,ultimo_acesso_em) ON public.indicadores_360_chaves TO authenticated; policy FOR SELECT USING (has_role(auth.uid(),'admin')); ALTER VIEW … SET (security_invoker = true)) + volta.sql + ajuste em supabase/tests/porta_indicadores_360_assertions.sql.
  5. (G112) Aplicar pelo workflow 'Migrations de producao' com aprovação.
- **Escopo — NÃO fazer:** Não dar GRANT na tabela base a authenticated sem política.
- **Arquivos/objetos esperados:** `supabase/migrations/<timestamp>_<slug>.sql` (novo), `supabase/voltas/<timestamp>_<slug>/volta.sql` (novo), `supabase/tests/porta_indicadores_360_assertions.sql`, `supabase/migrations/20261231120000_porta_indicadores_360_fuxico.sql`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] select reloptions from pg_class where relname='indicadores_360_chaves_publicas' → contém security_invoker=true (se trocar)
  - [ ] select has_column_privilege('authenticated','public.indicadores_360_chaves','chave_hash','SELECT'); → false (antes e depois)
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Migration aplicada pelo fluxo oficial (id do run) e `volta.sql` na PR
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: I360-INVOKER, G112 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** aplicar o `volta.sql` da própria PR; reverter a PR não desfaz o banco · **Se travar:** regra 11.

### E021 — Definir a fonte de "e-mail respondido" e registrar o evento de resposta

- **Rastreio:** I360-P09.E.04
- **Onda / ordem:** onda 1 · depois de E018 · paralelizável com E023–E025
- **Objetivo de negócio:** três indicadores do contrato passam a ter dado de origem.
- **Tipo:** edge · **Risco:** R3 · **Esforço:** G · **Aprovação humana:** sim
- **Decisão pendente:** D05
- **Contexto mínimo:** I360-P09.E.04 (`contratos/indicadores-360/fuxico`): A função indicadores_360_fuxico_calcular já conta v_respondidos por metadata ? 'replied' (migration 20261231120000 l.151), mas não usa o (…).
- **Escopo — fazer:**
  1. Leitura: select count(*) filter (where metadata ? 'replied') as com_resposta, count(*) as total from public.tracked_emails → confirma 0 respostas.
  2. Decisão do dono sobre a fonte da resposta.
  3. PR de preparação (funções de servidor): função que registra evento reply em tracking_events (o gatilho de 20261231010100 já publica interacao.registrada) com volta.sql.
- **Escopo — NÃO fazer:** Não ler corpo de e-mail além do necessário para casar a resposta; nenhum dado pessoal no indicador.
- **Arquivos/objetos esperados:** `supabase/migrations/20261231120000_porta_indicadores_360_fuxico.sql`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: parte desta etapa anotada em I360-P09.E.04
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E022 — Entregar os indicadores de resposta: sem resposta em 24 h úteis e tempo de resposta

- **Rastreio:** I360-P09.E.04, I360-P09.F1.I06, I360-P09.F1.I07
- **Onda / ordem:** onda 1 · depois de E021 · paralelizável com nenhuma
- **Objetivo de negócio:** o painel 360 recebe os números de resposta de e-mail prometidos no contrato.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D05
- **Contexto mínimo:** fonte `contratos/indicadores-360/fuxico`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (I360-P09.E.04) PR de preparação: migration que acrescenta P09.E.04 a indicadores_360_fuxico_calcular (dias úteis de America/Sao_Paulo) + asserção em supabase/tests/porta_indicadores_360_assertions.sql.
  2. (I360-P09.E.04) Aplicação pelo workflow migrations-producao.yml com o sim do dono.
  3. (I360-P09.E.04) PR só de docs: mover a linha de "Falta entregar" para "Já entrega" em docs/contratos/indicadores-360/fuxico.md.
  4. (I360-P09.F1.I06) Depois de I360-P09.E.04 (fonte de resposta no ar): PR de preparação com migration que acrescenta P09.F1.I06 (mediana em minutos úteis, n_amostra = respondidos) + asserção + volta.sql.
  5. (I360-P09.F1.I06) Aplicação pelo workflow oficial com o sim do dono.
- **Escopo — NÃO fazer:** Não ler corpo de e-mail além do necessário para casar a resposta; nenhum dado pessoal no indicador.
- **Arquivos/objetos esperados:** `supabase/migrations/<timestamp>_<slug>.sql` (novo), `supabase/voltas/<timestamp>_<slug>/volta.sql` (novo), `supabase/tests/porta_indicadores_360_assertions.sql`, `.github/workflows/migrations-producao.yml`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] select public.indicadores_360_fuxico_calcular(now())->'itens' @> '[{"codigo":"P09.E.04"}]' → true em dia com e-mail sem resposta
  - [ ] psql -f supabase/tests/porta_indicadores_360_assertions.sql → sem erro
  - [ ] select public.indicadores_360_fuxico_calcular(now())->'itens' @> '[{"codigo":"P09.F1.I06"}]' → true em dia com resposta
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Migration aplicada pelo fluxo oficial (id do run) e `volta.sql` na PR
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: I360-P09.E.04, I360-P09.F1.I06, I360-P09.F1.I07 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** aplicar o `volta.sql` da própria PR; reverter a PR não desfaz o banco · **Se travar:** regra 11.

### E023 — Entregar o indicador de mensagens fora do expediente

- **Rastreio:** I360-P09.F2.I07
- **Onda / ordem:** onda 1 · depois de E018 · paralelizável com E021
- **Objetivo de negócio:** o painel 360 recebe o indicador de fora do expediente com a regra de horário aprovada.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D05
- **Contexto mínimo:** I360-P09.F2.I07 (`contratos/indicadores-360/fuxico`): Depende de tracking_events ter eventos de abertura; o contrato diz que a tabela está vazia em produção.
- **Escopo — fazer:**
  1. Leitura: select event_type, count(*), max(created_at) from public.tracking_events group by 1 → volume e data do último evento.
  2. Leitura: select count(*) from public.tracked_emails where created_at > now() - interval '30 days' → se há envio sem evento, investigar o track-pixel nas funções de servidor.
  3. Com dado e expediente definidos: PR de preparação com migration que acrescenta P09.F2.I07 + asserção + volta.sql.
  4. Aplicação pelo workflow oficial com o sim do dono.
- **Escopo — NÃO fazer:** Não popular tracking_events com dado de teste em produção.
- **Arquivos/objetos esperados:** `supabase/migrations/<timestamp>_<slug>.sql` (novo), `supabase/voltas/<timestamp>_<slug>/volta.sql` (novo), `supabase/functions/track-pixel/index.ts`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] a primeira consulta devolve count > 0 para open
  - [ ] select public.indicadores_360_fuxico_calcular(now())->'itens' @> '[{"codigo":"P09.F2.I07"}]' → true
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Migration aplicada pelo fluxo oficial (id do run) e `volta.sql` na PR
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: I360-P09.F2.I07 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** aplicar o `volta.sql` da própria PR; reverter a PR não desfaz o banco · **Se travar:** regra 11.

### E024 — Conferir e aplicar as duas migrations que avisam Singu e Champions de e-mail aberto, clicado e respondido

- **Rastreio:** G058
- **Onda / ordem:** onda 1 · depois de E013, E014 · paralelizável com E018, E021
- **Objetivo de negócio:** o aviso aos outros sistemas, já mergeado, passa a existir no banco.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D06
- **Contexto mínimo:** G058 (`garimpo/INVENTARIO`): Confirmar se as 2 migrations foram aplicadas em produção; se não, aplicar pelo workflow.
- **Escopo — fazer:**
  1. Leitura no banco: select to_regclass('public.outbox') is not null as kit, exists(select 1 from pg_trigger where tgname='tracking_events_publicar_interacao' and not tgisinternal) as gatilho, pg_get_constraintdef(oid) from pg_constraint where conname='tracking_events_event_type_check'; esperado se aplicado: kit=true, gatilho=true, CHECK com reply e bounce.
  2. Workflow 'Migrations de producao' (modo conferir) para 20261231010000_promo_eventos e depois 20261231010100_tracking_events_interacao_registrada; ler a saída.
  3. Com o sim do dono: modo aplicar, primeiro 010000, depois 010100 (a 010100 chama public.eventos_publicar_em, criada pela 010000).
- **Escopo — NÃO fazer:** Não aplicar por painel, script local ou supabase db push; não rodar volta.sql do kit com dado na fila (ele dropa tabelas sem guarda).
- **Arquivos/objetos esperados:** `supabase/migrations/<timestamp>_<slug>.sql` (novo), `supabase/voltas/<timestamp>_<slug>/volta.sql` (novo), `supabase/migrations/20261231010000_promo_eventos.sql`, `supabase/migrations/20261231010100_tracking_events_interacao_registrada.sql`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Migration aplicada pelo fluxo oficial (id do run) e `volta.sql` na PR
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: parte desta etapa anotada em G058
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** aplicar o `volta.sql` da própria PR; reverter a PR não desfaz o banco · **Se travar:** regra 11.

### E025 — Cadastrar os destinos dos avisos, agendar o despacho e proteger o desfazer

- **Rastreio:** G058
- **Onda / ordem:** onda 1 · depois de E024 · paralelizável com E021
- **Objetivo de negócio:** Singu e Champions começam a receber os avisos, e o desfazer não apaga fila com mensagem.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D06
- **Contexto mínimo:** G058 (`garimpo/INVENTARIO`): Confirmar se as 2 migrations foram aplicadas em produção; se não, aplicar pelo workflow.
- **Escopo — fazer:**
  1. PR com migration nova + volta.sql que cadastra os destinos com public.eventos_destino_salvar (20261231010000_promo_eventos.sql:1095) e agenda o despachante com cron.schedule (nomes e URLs vêm do contrato do kit em supabase/promo-tarefas/); segredos PROMO_EVENTOS_* gravados pelo dono.
  2. Leitura: select status, count(*) from public.outbox_entregas group by 1; e select * from public.evento_rota_saude; esperado: entregas saindo, nenhuma rota quebrada.
  3. PR: pôr guarda (RAISE EXCEPTION se houver linha em public.outbox) em supabase/voltas/20261231010000_promo_eventos/volta.sql, que hoje dropa as 7 tabelas sem guarda (regra de docs/FLUXO-MIGRATION.md:94-95).
- **Escopo — NÃO fazer:** Não aplicar por painel, script local ou supabase db push; não rodar volta.sql do kit com dado na fila (ele dropa tabelas sem guarda).
- **Arquivos/objetos esperados:** `supabase/migrations/<timestamp>_<slug>.sql` (novo), `supabase/voltas/<timestamp>_<slug>/volta.sql` (novo), `supabase/migrations/20261231010000_promo_eventos.sql`, `supabase/voltas/20261231010000_promo_eventos/volta.sql`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] npm run db:reconciliar -- --arquivo 20261231010000_promo_eventos.sql → ALINHADA
  - [ ] select count(*) from pg_trigger where tgname='tracking_events_publicar_interacao' and not tgisinternal; → 1
  - [ ] select count(*) from public.evento_destinos where ativo; → ≥ 2
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Migration aplicada pelo fluxo oficial (id do run) e `volta.sql` na PR
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: G058 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** aplicar o `volta.sql` da própria PR; reverter a PR não desfaz o banco · **Se travar:** regra 11.

### E026 — Verificar a onda 1 em produção: site no commit da main, fluxo de migration em modo conferir, porta dos indicadores e fila de avisos aos outros sistemas

- **Rastreio:** todos os IDs das etapas da onda 1
- **Onda / ordem:** onda 1 · depois de E006–E025 · paralelizável com nenhuma
- **Objetivo de negócio:** a onda só fecha quando o que entra na main chega ao usuário, o caminho oficial de mudança no banco funciona e os indicadores estreiam no prazo.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** IDs e evidências estão nas etapas desta onda.
- **Escopo — fazer:**
  1. Exercitar em produção, só leitura ou com registro de teste, os comportamentos do título.
  2. Anexar as evidências e listar o que ficou bloqueado e por qual decisão.
- **Escopo — NÃO fazer:** não corrigir o que reprovar: reabrir a etapa de origem.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] Etapas E006–E025: cada uma ✅ concluída ou ⛔ bloqueada com a decisão que falta
  - [ ] Uma evidência de produção por comportamento do título (consulta, chamada, run ou captura, com data)
  - [ ] Rotinas do último push da `main` com conclusão `success` ou a falha ligada a uma etapa aberta
  - [ ] Resultado registrado no plano + decisão de fluxo (abrir a próxima onda / reabrir Exxx)
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** não se aplica: só leitura · **Se travar:** regra 11.
