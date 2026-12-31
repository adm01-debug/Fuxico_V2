# Onda 7: Documentos que dizem o contrário do sistema — E167 a E174

Objetivo: quem lê um documento do repositório, pessoa ou agente, encontra o estado de hoje e não o de um plano antigo. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

Dependências entre as etapas desta onda e das anteriores:

```mermaid
graph LR
  E002 --> E167 & E169
  E107 --> E167
  E116 --> E167
  E115 --> E168
  E003 --> E169 & E173 & E174 & E177 & E179 & E180 & E182
  E001 --> E170 & E171 & E172 & E175 & E178 & E181 & E184 & E185
  E175 --> E176
  E095 --> E177
  E178 --> E179
  E004 --> E182 & E186
  E181 --> E182
  E101 --> E183
  E077 --> E187
  E086 --> E187 & E188
  E188 --> E189
  subgraph fim [verificação da onda]
    E190
  end
```

### E167 — Corrigir no AGENTS.md o que contradiz o repositório de hoje

- **Rastreio:** AG-02, AG-04, AG-06, AG-07, AG-09, AG-10, AG-11, BD-04
- **Onda / ordem:** onda 7 · depois de E002, E107, E116 · paralelizável com E170–E172
- **Objetivo de negócio:** o agente que começa pelo AGENTS.md para de receber CI, banco e contagens que já mudaram.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `AGENTS`, `agentes/banco`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (AG-02) AGENTS.md diz que a CI está vermelha por falha de instalação: PR de documentação em AGENTS.md:41-42.
  2. (AG-04) AGENTS.md diz que o banco oficial ainda não foi decidido; banco.md diz que foi: mesma PR de BD-02.
  3. (AG-06) Contagens de banco do AGENTS.md desatualizadas e diferentes das do banco.md: PR de documentação em AGENTS.md:98-99.
  4. (AG-07) AGENTS.md: 52 funções, 12 workflows e nenhum check exigido: PR de documentação em AGENTS.md:107 e :113-114.
  5. (AG-09) AGENTS.md diz que a extensão do Chrome usa outro banco: mesma PR de BD-02.
  6. (AG-10) AGENTS.md descreve o typecheck como `tsc --noEmit` puro, que o mapa manda não usar: PR de documentação em AGENTS.md:122 (junto com CI-40).
  7. (AG-11) AGENTS.md subestima o uso de bun na CI: PR de documentação em AGENTS.md:125-126 (junto com MR-11).
  8. (BD-04) PR de documentação em docs/agentes/banco.md:31-36 e AGENTS.md:90-93 (o conector existe; os de outros projetos continuam proibidos).
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `AGENTS.md`, `docs/agentes/banco.md`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] Consulta devolve um número (último valor conhecido: 136, em 28/11)
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: IDs que esta etapa fecha → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E168 — Corrigir o documento de CI: workflows, jobs, branches e comando de typecheck

- **Rastreio:** CI-10, CI-15, CI-21, CI-22, CI-40, DP-03
- **Onda / ordem:** onda 7 · depois de E115 · paralelizável com E170–E172
- **Objetivo de negócio:** o documento de CI lista os 13 workflows reais e um só comando de typecheck.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `agentes/github-ci`, `DEPLOYMENT`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (CI-10) Lista de branches remotas não cita as branches que os bots passaram a criar: leitura: `git ls-remote --heads https://github.com/adm01-debug/Fuxico_V2` e anotar as branches.
  2. (CI-10) PR de documentação atualizando docs/agentes/github-ci.md:37.
  3. (CI-15) PR de documentação: apagar de docs/agentes/github-ci.md:56 e :67 o 'vermelho em todo push' e o contorno manual (o AGENTS.md:110 proíbe deploy à mão).
  4. (CI-21) Documento lista 12 workflows; são 13 e falta a linha do migrations-producao.yml: PR de documentação em docs/agentes/github-ci.md:77-92 (junto com AGENTS.md:114).
  5. (CI-22) Linha do ci.yml cita um job `e2e` (só PR) que não existe nesse arquivo: PR de documentação em docs/agentes/github-ci.md:81 e docs/agentes/mapa-repo.md:88-94.
  6. (CI-40) github-ci.md manda não usar `npm run typecheck`: PR de documentação em docs/agentes/github-ci.md:119.
  7. (DP-03) Guia cita 3 workflows de 13 e descreve o ci.yml como 'lint, test, build': PR de documentação em docs/DEPLOYMENT.md:87-93.
- **Escopo — NÃO fazer:** Não apagar branch de bot com PR aberta.
- **Arquivos/objetos esperados:** `docs/agentes/github-ci.md`, `AGENTS.md`, `docs/agentes/mapa-repo.md`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] `rg -c 'chore/changelog-automatico' docs/agentes/github-ci.md` → ≥ 1
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: CI-10, CI-15, CI-21, CI-22, CI-40, DP-03 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E169 — Atualizar contagens e portas do mapa do repositório e do documento de banco

- **Rastreio:** MR-01, MR-02, MR-15, MR-17, BD-02, BD-08, BD-22, VD-02, VD-23
- **Onda / ordem:** onda 7 · depois de E002, E003 · paralelizável com E173–E175
- **Objetivo de negócio:** mapa e documento de banco mostram os números do dia: 53 funções, 237 migrations, 13 workflows.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `agentes/mapa-repo`, `agentes/banco`, `agentes/vercel-deploy`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (MR-01) PR de documentação em docs/agentes/mapa-repo.md:12 e :26-39 (rodar `node scripts/ci/check-claude-md-integrity.mjs` antes).
  2. (MR-02) README.md ainda diz 'Edge Functions (14)'; são 53: PR de documentação em README.md:70 e docs/agentes/mapa-repo.md:19.
  3. (MR-15) Documento diz que o E2E não roda; já foi corrigido: PR de documentação em docs/agentes/mapa-repo.md:76-80.
  4. (MR-17) Tabela de portas desatualizada: PR de documentação em docs/agentes/mapa-repo.md:88-94.
  5. (BD-02) Refs antigos de banco ainda citados como vivos em documentos de agentes: PR de documentação em AGENTS.md:86-89 e docs/agentes/extensao-chrome.md:18-19.
  6. (BD-08) Contagens do documento de banco desatualizadas: PR de documentação em docs/agentes/banco.md:49, :83-86, :94-100, :107-112 e :117-120.
  7. (BD-22) Documento acusa uma divergência do .env.example que já não existe: PR de documentação em docs/agentes/banco.md:131-132.
  8. (VD-02) Identificação do projeto e do time na Vercel: PR de documentação: corrigir docs/agentes/vercel-deploy.md:10-11 e AGENTS.md:102-103 se o time mudou.
  9. (VD-23) PR de documentação em docs/agentes/vercel-deploy.md:82-84 trocando a prova de 200 pela prova de evento gravado.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `docs/agentes/mapa-repo.md`, `scripts/ci/check-claude-md-integrity.mjs`, `README.md`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] Listagem de projetos do time devolve fuxico-v2 sem 403
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: IDs que esta etapa fecha → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E170 — Completar o arquivo de exemplo de variáveis e corrigir chave e extensão nos documentos

- **Rastreio:** VD-17, VD-19, DM-02, EX-02, EX-03
- **Onda / ordem:** onda 7 · depois de E001 · paralelizável com E167, E168, E173
- **Objetivo de negócio:** quem configura um ambiente novo encontra todas as variáveis que o front lê.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `agentes/vercel-deploy`, `README`, `agentes/extensao-chrome`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (VD-17) Nome antigo da chave ainda é ensinado em docs/README.md: PR de documentação em docs/README.md:118.
  2. (VD-19) .env.example não lista 6 variáveis que o front lê: PR de documentação em .env.example (seção 'Opcionais do front', linhas comentadas).
  3. (DM-02) PR docs: em docs/README.md:117-121 deixar VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY (como .env.example) e remover IP_GEOLOCATION_API_KEY.
  4. (EX-02) PR docs: reescrever docs/agentes/extensao-chrome.md:22-25 como 'config.js:11 e service-worker.js:10 trazem a chave publishable do projeto (publica por desenho, mesma do front). O repositorio e publico. Nunca colocar chave secret/service_role na extensao.'.
  5. (EX-03) PR docs: reescrever chrome-extension/README.md:12-35 ('Configuracao: tudo em config.js; SUPABASE_URL, chave publishable e DASHBOARD_URL'), incluir config.js na árvore (:65-79) e atualizar 'Próximos Passos' (:81-86) deixando só o que falta de fato (ícones reais, publicação na loja).
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `docs/README.md`, `.env.example`, `docs/agentes/extensao-chrome.md`.
- **Checklist de conclusão:**
  - [ ] `.env.example` lista as 6 variáveis que faltavam, sem valor real
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg -c 'VITE_SUPABASE_ANON_KEY=' docs/README.md` → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: VD-17, VD-19, EX-02, EX-03, DM-02 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E171 — Corrigir o README: selo de auditoria, versão, requisitos, endereço e arquitetura

- **Rastreio:** RM-01, RM-02, RM-03, RM-04, RM-05, RM-06, RM-08
- **Onda / ordem:** onda 7 · depois de E001 · paralelizável com E167, E168, E174
- **Objetivo de negócio:** a primeira página do repositório para de anunciar auditoria aprovada e endereço errado.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `README`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (RM-01) PR docs: remover a linha 5 de README.md e reescrever :9-13 como 'Estado auditado: docs/AUDITORIA-BACKEND-SR-2026-07.md e docs/garimpo/INVENTARIO.md (remedidos em 28/11 e 30/12/2026). SYSTEM_AUDIT_ENTERPRISE.md e historico.'.
  2. (RM-02) Selo de versão 1.1.0: PR docs: remover a linha 6 de README.md (ou trocar pelo selo dinâmico do package.json quando houver release).
  3. (RM-03) Pré-requisito 'Node.js 18+': PR docs: em README.md:29 e :154 trocar por 'Node.js 20+ (ver .nvmrc)'.
  4. (RM-04) PR docs: em README.md:38-39, :162-163 e :183 trocar por https://github.com/adm01-debug/Fuxico_V2.git e `cd Fuxico_V2`; o mesmo em docs/README.md:95-96.
  5. (RM-05) PR docs: em README.md:70 trocar por 'Edge Functions (53)' e acrescentar src/features/, supabase/voltas/ e supabase/tests/ à árvore, apontando para docs/ARCHITECTURE.md.
  6. (RM-06) PR docs: trocar 'React 18' por 'React 19' em README.md:81, docs/README.md:30, docs/ARCHITECTURE.md:17 e docs/ARCHITECTURE-DETAILED.md:19.
  7. (RM-08) PR docs: apagar README.md:150-175 e, em :25-50, deixar um só passo de ambiente (.env) e 'Acesse http://localhost:8080'.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `README.md`, `docs/AUDITORIA-BACKEND-SR-2026-07.md`, `docs/garimpo/INVENTARIO.md`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] rg -c 'Audit-Passed' README.md → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: IDs que esta etapa fecha → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E172 — Corrigir o índice de documentos e o endereço antigo do repositório

- **Rastreio:** DM-01, DM-03, DM-05, AF2-08
- **Onda / ordem:** onda 7 · depois de E001 · paralelizável com E167, E168, E174
- **Objetivo de negócio:** o índice de documentos aponta para o repositório e a stack certos.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `README`, `AUDITORIA-FINAL-v2`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (DM-01) Endereço do repositório 'fuxico.git': corrigir no mesmo PR de RM-04.
  2. (DM-03) PR docs: em docs/README.md:56 trocar por '57 hooks, 173 componentes'; em :130-131 trocar por 'GET /track-pixel?t=<id>' e 'GET /track-link?t=<id>&l=<link>' e apontar para docs/API.md para as outras 49.
  3. (DM-05) PR docs: em docs/README.md:30 'React 19'; em :184 a data do PR; acrescentar no topo o link para docs/agentes/ e docs/ARCHITECTURE.md como fonte viva.
  4. (AF2-08) Endereço do repositório errado (adm01-debug/fuxico) ainda em uso: PR: trocar adm01-debug/fuxico por adm01-debug/Fuxico_V2 em README.md:38,162,183.
  5. (AF2-08) PR: trocar o endereço em cliff.toml:33,126,127,138 (config do changelog, não é workflow).
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `docs/README.md`, `docs/API.md`, `supabase/functions/track-pixel/index.ts`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] grep -c "adm01-debug/fuxico" README.md cliff.toml → README.md:0 e cliff.toml:0 (a busca diferencia maiúsculas; Fuxico_V2 não casa)
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: AF2-08, DM-01, DM-03, DM-05 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E173 — Atualizar os números e as afirmações do documento de arquitetura

- **Rastreio:** AR-01, AR-02, AR-03, AR-04, AR-05, AR-10, AR-06
- **Onda / ordem:** onda 7 · depois de E003 · paralelizável com E169, E170, E175
- **Objetivo de negócio:** a visão geral mostra o barramento de eventos, a porta dos indicadores e as contagens de hoje.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `ARCHITECTURE`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (AR-01) PR docs: trocar 52 por 53 em docs/ARCHITECTURE.md:11, :32, :41 ('mais 48') e docs/ARCHITECTURE-DETAILED.md:9, :26.
  2. (AR-02) 'todas index.ts com handler Deno.serve': PR docs: em docs/ARCHITECTURE.md:32 trocar por '48 com Deno.serve e 5 com serve() do std (listar)'.
  3. (AR-03) PR docs: em docs/ARCHITECTURE.md:43-45 trocar por '21 de 53 usam protectedHandler, 14 usam publicHandler e 18 fazem a própria autorização'.
  4. (AR-04) PR docs: em docs/ARCHITECTURE.md:47 e docs/ARCHITECTURE-DETAILED.md:29 trocar por '36 das 53' e listar as 17 sem Zod.
  5. (AR-05) PR docs: em docs/ARCHITECTURE.md:17-28 e docs/ARCHITECTURE-DETAILED.md:19-22 trocar por 20 pages, 57 hooks, 173 componentes .tsx (62 em ui/), 16 em lib, React 19, com o comando de contagem ao lado.
  6. (AR-10) PR docs: em docs/ARCHITECTURE.md acrescentar ao diagrama (:9-15) 'outbox → eventos-despachante → SINGU/CHAMPIONS' e 'Promo 360 → porta indicadores-360', e um fluxo curto 'Aviso de interacao (E283)' depois de :87, com a ressalva do estado de aplicação (G058).
  7. (AR-06) PR docs: atualizar docs/ARCHITECTURE.md:11, :51-58, :67 e docs/ARCHITECTURE-DETAILED.md:9, :33-37 com os valores e a data.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `docs/ARCHITECTURE.md`, `docs/ARCHITECTURE-DETAILED.md`, `supabase/functions/eventos-despachante/index.ts`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] rg -c '\b52\b' docs/ARCHITECTURE.md docs/ARCHITECTURE-DETAILED.md → 0 em ambos
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: IDs que esta etapa fecha → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E174 — Corrigir o diagrama de tabelas: tabelas faltando, trava de edição e resíduo do Bitrix24

- **Rastreio:** ER-01, ER-02, ER-03, ER-04, ER-06
- **Onda / ordem:** onda 7 · depois de E003 · paralelizável com E169, E171, E172
- **Objetivo de negócio:** o diagrama deixa de omitir 39 tabelas e de citar relações que não existem.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `DATABASE_ER_DIAGRAM`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (ER-01) Leitura no banco: select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','p') and not c.relispartition; esperado ≥ 142 (garimpo 30/12).
  2. (ER-01) PR docs: em docs/DATABASE_ER_DIAGRAM.md acrescentar os domínios 'Assinatura e enquetes', 'LGPD/DSAR', 'Operação do banco (snapshots, advisor, cron)' e 'Barramento de eventos e porta indicadores-360' com as 39 tabelas, e atualizar a linha 7 com a contagem medida e a data.
  3. (ER-02) PR docs: substituir docs/DATABASE_ER_DIAGRAM.md:79-80 pela lista das 21 tabelas e marcar '(+ version)' nas 17 que faltam nos domínios.
  4. (ER-03) PR docs: em docs/DATABASE_ER_DIAGRAM.md:59 trocar por '`bitrix24_config`, `bitrix24_sync_logs` — aposentadas (Bitrix24 retirado por ordem do dono); ficam no banco vazias, não dropar' e tirar `bitrix24_config` do diagrama de FKs (:97).
  5. (ER-04) Leitura no banco: select indexdef from pg_indexes where schemaname='public' and tablename in ('tracking_events','tracked_emails','link_click_events','sequence_enrollments') order by tablename, indexname; usar a saída como fonte.
  6. (ER-04) PR docs: reescrever docs/DATABASE_ER_DIAGRAM.md:105-112 com os índices reais e tirar as setas 'campaigns ──< ab_tests' (:95) e 'tracked_links ──< link_click_events' (:91), marcando-as como ligação lógica sem FK.
  7. (ER-06) PR docs: substituir docs/DATABASE_ER_DIAGRAM.md:114 por 'Este documento e mantido a mao; conferir contra supabase/migrations e src/integrations/supabase/types.ts'.
- **Escopo — NÃO fazer:** Não gerar o diagrama por ferramenta que não está no repositório.
- **Arquivos/objetos esperados:** `docs/DATABASE_ER_DIAGRAM.md`, `src/integrations/supabase/types.ts`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] for t in polls signature_requests dsar_requests outbox evento_inbox indicadores_360_chaves entity_versions; do rg -c "\`$t\`" docs/DATABASE_ER_DIAGRAM.md; done → todos ≥ 1
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: ER-01, ER-02, ER-03, ER-04, ER-06 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.
