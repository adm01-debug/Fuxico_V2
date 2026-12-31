# Onda 3: Telas que prometem o que não existe — E054 a E061

Objetivo: cada botão, aba e página faz o que diz, ou sai da tela por decisão do dono. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

### E054 — Revisar e publicar o versionamento de registros que espera na PR #188

- **Rastreio:** G059, CR-07, G118, DM-06
- **Onda / ordem:** onda 3 · depois de E014 · paralelizável com E052, E056, E057
- **Objetivo de negócio:** o histórico de alterações passa a existir de verdade; hoje o inventário o dá como entregue.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D23
- **Contexto mínimo:** fonte `garimpo/INVENTARIO`, `CRUD-IMPROVEMENTS`; cada passo traz o ID do item, e o título está na matriz. · Fecham junto: DM-06.
- **Escopo — fazer:**
  1. (G059) Leitura: na PR #188, conferir se existe supabase/voltas/20261230090000_entity_versioning_triggers/volta.sql e se a função do gatilho é SECURITY DEFINER com search_path fixo.
  2. (G059) Atualizar o ramo com a main e rodar CI (inclui check 'Liberacao de banco').
  3. (G059) Merge por squash.
  4. (G059) Workflow 'Migrations de producao' em modo conferir e, com o sim do dono, aplicar.
  5. (G059) Leitura no banco: select count(distinct tgrelid) from pg_trigger t join pg_proc p on p.oid=t.tgfoid where not t.tgisinternal and p.prosrc ilike '%entity_versions%'; esperado 20 (número do garimpo G118).
  6. (CR-07) PR só de docs: corrigir G118 em docs/garimpo/INVENTARIO.md e a seção "O que falta" de docs/CRUD-IMPROVEMENTS.md.
- **Escopo — NÃO fazer:** Não aplicar os gatilhos sem fechar a policy de INSERT (G105).
- **Arquivos/objetos esperados:** `supabase/migrations/<timestamp>_<slug>.sql` (novo), `supabase/voltas/<timestamp>_<slug>/volta.sql` (novo), `docs/garimpo/INVENTARIO.md`, `docs/CRUD-IMPROVEMENTS.md`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] test -f src/hooks/use-version-history.ts → ok
  - [ ] npm run db:reconciliar -- --arquivo 20261230090000_entity_versioning_triggers.sql → ALINHADA
  - [ ] select count(*) from public.entity_versions → >0 após o teste de fumaça
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Migration aplicada pelo fluxo oficial (id do run) e `volta.sql` na PR
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: CR-07, G118, G059, DM-06 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** aplicar o `volta.sql` da própria PR; reverter a PR não desfaz o banco · **Se travar:** regra 11.

### E055 — Fechar a gravação direta na trilha de versões

- **Rastreio:** G105
- **Onda / ordem:** onda 3 · depois de E054 · paralelizável com E056–E058
- **Objetivo de negócio:** a trilha de auditoria não aceita linha escrita por fora do gatilho.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D23
- **Contexto mínimo:** G105: detalhe só no item da fonte (`docs/garimpo/INVENTARIO.md`); reconfirmar antes de mexer.
- **Escopo — fazer:**
  1. Leitura no banco: select policyname, roles, cmd, with_check from pg_policies where schemaname='public' and tablename='entity_versions' order by 1; esperado hoje: a linha "Users can insert versions" com o with_check do garimpo. E: select count(*) from public.entity_versions; (28/11: 0).
  2. Leitura na PR #188: abrir 20261230090000_entity_versioning_triggers.sql e anotar se dropa a policy de INSERT e se a função do gatilho é SECURITY DEFINER.
  3. PR de preparação: supabase/migrations/<versão>_entity_versions_fecha_insert.sql com DROP POLICY IF EXISTS "Users can insert versions" e "Users can create versions" ON public.entity_versions; REVOKE INSERT, UPDATE, DELETE ON public.entity_versions FROM anon, authenticated; mais supabase/voltas/<versão>_entity_versions_fecha_insert/volta.sql recriando a policy original.
  4. No mesmo PR: acrescentar em supabase/tests/rls/policy-conformance.test.sql a asserção de que authenticated não insere em entity_versions.
  5. Aplicação: workflow 'Migrations de producao' em modo conferir e, com o sim do dono, aplicar.
  6. Leitura no banco: repetir a consulta do passo 1.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `supabase/migrations/<timestamp>_<slug>.sql` (novo), `supabase/voltas/<timestamp>_<slug>/volta.sql` (novo), `supabase/tests/rls/policy-conformance.test.sql`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Migration aplicada pelo fluxo oficial (id do run) e `volta.sql` na PR
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: G105 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** aplicar o `volta.sql` da própria PR; reverter a PR não desfaz o banco · **Se travar:** regra 11.

### E056 — Decidir os 11 componentes de interface sem uso: manter como biblioteca ou apagar

- **Rastreio:** G096, RE-W1-05, RE-W2-01, UX-5.1, ADR5-03
- **Onda / ordem:** onda 3 · depois de E001 · paralelizável com E054, E055, E057
- **Objetivo de negócio:** o repositório para de carregar componente e dependência que nenhuma tela usa.
- **Tipo:** front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D24
- **Contexto mínimo:** fonte `garimpo/INVENTARIO`, `ROADMAP-EXCELLENCE`, `UX_STRATEGY_PERFECTION`, `adr/005-state-management-strategy`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (G096) Decisão do dono; se apagar: PR removendo aspect-ratio, carousel, context-menu, drawer, hover-card, menubar, navigation-menu, resizable e toggle-group de src/components/ui.
  2. (G096) PR: remover do package.json as dependências que ficaram sem uso (conferir com npx depcheck) e atualizar o lockfile.
  3. (G096) PR só de docs: atualizar a linha G096 de docs/garimpo/INVENTARIO.md com o destino.
  4. (RE-W1-05) Decisão do dono; se apagar: PR removendo os dois arquivos, a linha 'use-virtual-list.ts' de src/__tests__/design/component-architecture.test.ts:183 e corrigindo docs/ROADMAP-EXCELLENCE.md l.10-12.
  5. (UX-5.1) Decisão do dono; se usar: PR montando <Stepper> em src/components/dashboard/sequences/CreateSequenceDialog.tsx com teste de componente.
  6. (UX-5.1) Se não usar: PR removendo src/components/ui/stepper.tsx.
  7. (ADR5-03) Estado de formulário com React Hook Form + Zod: decisão do dono; PR só de docs ajustando docs/adr/005-state-management-strategy.md (status e decisão 3).
  8. (ADR5-03) Se migrar: PR em src/components/dashboard/CreateTrackingDialog.tsx com useForm + schema de src/schemas/tracking.ts e teste (ADR3-03).
  9. (ADR5-03) Se não migrar: PR removendo src/components/ui/form.tsx e as dependências react-hook-form e @hookform/resolvers do package.json.
- **Escopo — NÃO fazer:** Não apagar componentes com importador; não trocar versão de dependência no mesmo PR.
- **Arquivos/objetos esperados:** `package.json`, `src/hooks/use-virtual-list.ts`, `src/__tests__/design/component-architecture.test.ts`.
- **Checklist de conclusão:**
  - [ ] test ! -f src/hooks/use-virtual-list.ts → ok
  - [ ] npx vitest run src/__tests__/design/component-architecture.test.ts → passa
  - [ ] grep -rln "ui/stepper" src --include=*.tsx | wc -l → ≥1 ou arquivo removido
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: RE-W1-05, RE-W2-01, UX-5.1, ADR5-03, G096 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E057 — Instalar os atalhos de teclado que estão declarados e apagar o painel nunca mostrado

- **Rastreio:** UX-4.1, G098, G099, RE-W2-02, G097, RE-W1-01
- **Onda / ordem:** onda 3 · depois de E001 · paralelizável com E054–E056
- **Objetivo de negócio:** Esc e os atalhos anunciados funcionam; o que não vai ser usado sai.
- **Tipo:** front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D24
- **Contexto mínimo:** fonte `UX_STRATEGY_PERFECTION`, `garimpo/INVENTARIO`, `ROADMAP-EXCELLENCE`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (UX-4.1) PR: instalar useGlobalKeyboardShortcuts em um componente dentro do BrowserRouter de src/App.tsx e ouvir os eventos open-shortcuts-dialog e open-global-search no DashboardLayout.tsx.
  2. (UX-4.1) PR: teste src/__tests__/hooks/use-global-keyboard-shortcuts.test.tsx (Esc navega, ? dispara evento, digitar em input não dispara).
  3. (UX-4.1) PR: apagar KeyboardShortcutsPanel de src/components/ui/tooltip-wrapper.tsx:110-145 e getKeyboardShortcutsHelp de src/hooks/use-keyboard-navigation.ts:65 e src/hooks/index.ts:31 (duplicam o KeyboardShortcutsDialog).
  4. (RE-W1-01) Decisão do dono; se apagar: PR removendo src/components/navigation/NavigationHeader.tsx e a menção em docs/ROADMAP-EXCELLENCE.md l.10.
- **Escopo — NÃO fazer:** Esc não pode fechar formulário com alteração não salva sem o aviso (UX-5.2).
- **Arquivos/objetos esperados:** `src/App.tsx`, `src/components/dashboard/DashboardLayout.tsx`, `src/components/ui/tooltip-wrapper.tsx`, `src/__tests__/hooks/use-global-keyboard-shortcuts.test.tsx` (novo).
- **Checklist de conclusão:**
  - [ ] test ! -f src/components/navigation/NavigationHeader.tsx → ok
  - [ ] npm run typecheck → 0 erros
  - [ ] grep -c "useGlobalKeyboardShortcuts" src/App.tsx → 1 ou arquivo removido
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: RE-W1-01, RE-W2-02, UX-4.1, G097, G098, G099 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E058 — Decidir ações em lote, duplicar registro e histórico de atividade

- **Rastreio:** CR-05, CR-09, RE-W1-09
- **Onda / ordem:** onda 3 · depois de E001 · paralelizável com E055, E060, E062
- **Objetivo de negócio:** o que o documento promete para as listas vira recurso ou é descartado por escrito.
- **Tipo:** front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D24
- **Contexto mínimo:** fonte `CRUD-IMPROVEMENTS`, `ROADMAP-EXCELLENCE`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (CR-05) Ações em massa (use-bulk-actions + BulkActionsBar): decisão do dono: quais listas e quais ações em lote.
  2. (CR-05) PR: src/hooks/use-bulk-selection.ts (seleção por id, selecionar página, limpar) com teste.
  3. (CR-05) PR: barra de ações em src/components/dashboard/EmailTable.tsx com a ação aprovada e ConfirmDialog.
  4. (CR-05) PR: teste de componente cobrindo selecionar 3, confirmar e conferir 1 chamada em lote.
  5. (CR-09) use-duplicate, use-activity-history, SavedFiltersDropdown e AdvancedSearch: decisão do dono; em seguida PR só de docs marcando os quatro como descartados em docs/CRUD-IMPROVEMENTS.md.
  6. (RE-W1-09) Leitura: listar em docs/auditoria-design/PLANO-150.md as etapas da onda 9 que pedem formato de data/número e apontar br-formats como a peça a usar.
- **Escopo — NÃO fazer:** Sem exclusão definitiva em massa e sem exportar a seleção.
- **Arquivos/objetos esperados:** `src/components/dashboard/EmailTable.tsx`, `src/hooks/use-bulk-selection.ts` (novo).
- **Checklist de conclusão:**
  - [ ] npx vitest run src/__tests__/hooks/use-bulk-selection.test.ts → passa
  - [ ] grep -c "useBulkSelection" src/components/dashboard/EmailTable.tsx → ≥1
  - [ ] rg -c "descartad" docs/CRUD-IMPROVEMENTS.md → ≥1
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: CR-05, CR-09, RE-W1-09 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E059 — Paginar a lista de e-mails por cursor

- **Rastreio:** IM-F2-3, CR-08
- **Onda / ordem:** onda 3 · depois de E001 · paralelizável com E060, E062, E063
- **Objetivo de negócio:** a lista de e-mails rastreados deixa de travar com muitos registros.
- **Tipo:** front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** IM-F2-3 (`IMPLEMENTACAO-MELHORIAS`): O documento diz "não implementado, hoje é limit/offset". No HEAD: o banco já pagina por cursor (RPC com p_last_id/p_last_timestamp (…). · CR-08 (`CRUD-IMPROVEMENTS`): O documento diz que "as listas carregam paginadas com botão". Não há botão: a lista de e-mails busca só os 100 primeiros e para (ver (…).
- **Escopo — fazer:**
  1. (IM-F2-3) PR: em src/features/tracking/hooks/use-tracking.ts criar useTrackedEmailsInfinite com useInfiniteQuery, getNextPageParam = (id, created_at) da última linha, página de 100.
  2. (IM-F2-3) PR: src/components/dashboard/EmailTable.tsx troca useTrackedEmails por useTrackedEmailsInfinite e chama fetchNextPage quando o virtualizador chega ao fim (l.215-220).
  3. (IM-F2-3) PR: teste src/__tests__/hooks/use-tracked-emails-infinite.test.tsx com RPC mockada: 2 páginas, cursor certo, fim quando vem menos de 100.
  4. (IM-F2-3) PR: reativar em e2e/dashboard.spec.ts um caso que rola a lista mockada de 250 itens e encontra o item 201.
  5. (IM-F2-3) PR só de docs: corrigir docs/IMPLEMENTACAO-MELHORIAS.md l.24.
  6. (CR-08) PR só de docs: corrigir a frase de docs/CRUD-IMPROVEMENTS.md l.63.
- **Escopo — NÃO fazer:** Não mexer na RPC nem criar migration; FollowUpTab.tsx:71 e DashboardHome.tsx:62 continuam com o hook simples.
- **Arquivos/objetos esperados:** `src/features/tracking/hooks/use-tracking.ts`, `src/components/dashboard/EmailTable.tsx`, `e2e/dashboard.spec.ts`, `src/__tests__/hooks/use-tracked-emails-infinite.test.tsx` (novo).
- **Checklist de conclusão:**
  - [ ] grep -c "useInfiniteQuery" src/features/tracking/hooks/use-tracking.ts → ≥1
  - [ ] rg -c "paginadas com botao" docs/CRUD-IMPROVEMENTS.md → 0
  - [ ] npx vitest run src/__tests__/hooks/use-tracked-emails-infinite.test.tsx → passa
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: CR-08, IM-F2-3 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E060 — Paginar a busca textual

- **Rastreio:** SY-2.4
- **Onda / ordem:** onda 3 · depois de E001 · paralelizável com E058, E059, E061
- **Objetivo de negócio:** a busca global mostra resultados além da primeira página.
- **Tipo:** front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** SY-2.4 (`SYSTEM_AUDIT`): Continua com limit(100) fixo e sem paginação (use-fulltext-search.ts:85-89). O hook é usado pela busca global (GlobalSearchDialog.tsx).
- **Escopo — fazer:**
  1. PR 1: src/hooks/use-fulltext-search.ts - trocar por useInfiniteQuery com .range(from, to) e ordenação estável (created_at desc, id), página de 50; escapar vírgula, parênteses e % do termo antes de montar o filtro.
  2. PR 2: src/components/dashboard/GlobalSearchDialog.tsx - botão 'Carregar mais' e contador de resultados.
  3. Teste src/__tests__/hooks/use-fulltext-search.test.ts: segunda página pede o intervalo seguinte; termo com vírgula não quebra o filtro.
- **Escopo — NÃO fazer:** Não trocar ilike por busca textual do Postgres neste item (exige índice e migration).
- **Arquivos/objetos esperados:** `src/hooks/use-fulltext-search.ts`, `src/components/dashboard/GlobalSearchDialog.tsx`, `src/__tests__/hooks/use-fulltext-search.test.ts`.
- **Checklist de conclusão:**
  - [ ] rg -n 'limit\(100\)' src/hooks/use-fulltext-search.ts -> 0 linhas
  - [ ] npx vitest run src/__tests__/hooks/use-fulltext-search.test.ts -> passa
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: SY-2.4 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E061 — Guardar aba e filtros na URL do painel

- **Rastreio:** UX-1.3, RE-W1-04
- **Onda / ordem:** onda 3 · depois de E059 · paralelizável com E060, E062, E063
- **Objetivo de negócio:** recarregar a página ou mandar o link mantém a aba e o filtro.
- **Tipo:** front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** UX-1.3 (`UX_STRATEGY_PERFECTION`): Só a página /tracking guarda 1 filtro na URL (TrackingAnalytics.tsx:25). · RE-W1-04 (`ROADMAP-EXCELLENCE`): Ligado só em src/pages/TrackingAnalytics.tsx:21,25 (1 filtro, q). A lista de e-mails do painel (use-email-filters) e a aba ativa do painel (…).
- **Escopo — fazer:**
  1. PR: DashboardLayout.tsx lê e grava a aba em ?tab= (useSearchParams), mantendo home como padrão e validando contra a lista de abas.
  2. PR: src/components/dashboard/EmailTable.tsx usa useUrlFilters para busca e estado de entrega.
  3. PR: teste src/__tests__/components/dashboard-tab-url.test.tsx (abrir /dashboard?tab=emails monta a aba certa; aba inválida cai em home).
  4. PR: caso novo em e2e/dashboard.spec.ts: trocar de aba, recarregar e continuar na mesma aba.
- **Escopo — NÃO fazer:** Não pôr dado pessoal (e-mail do destinatário) na URL.
- **Arquivos/objetos esperados:** `src/components/dashboard/DashboardLayout.tsx`, `src/components/dashboard/EmailTable.tsx`, `e2e/dashboard.spec.ts`, `src/__tests__/components/dashboard-tab-url.test.tsx` (novo).
- **Checklist de conclusão:**
  - [ ] grep -rln "useUrlFilters\|useSearchParams" src/components/dashboard | wc -l → ≥1
  - [ ] grep -c "useSearchParams" src/components/dashboard/DashboardLayout.tsx → ≥1
  - [ ] npx vitest run src/__tests__/components/dashboard-tab-url.test.tsx → passa
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: RE-W1-04, UX-1.3 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.
