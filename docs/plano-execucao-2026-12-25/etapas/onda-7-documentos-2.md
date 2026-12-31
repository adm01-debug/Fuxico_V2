# Onda 7: Documentos que dizem o contrário do sistema — E175 a E182

Objetivo: quem lê um documento do repositório, pessoa ou agente, encontra o estado de hoje e não o de um plano antigo. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

### E175 — Rebaixar no scorecard as notas 10 de CI, documentação, infraestrutura, monitoramento e manutenção

- **Rastreio:** SC-00, SC-05, SC-07, SC-08, SC-09, SC-12
- **Onda / ordem:** onda 7 · depois de E001 · paralelizável com E169, E173, E178
- **Objetivo de negócio:** o scorecard para de declarar nota global 10 com itens que este plano ainda vai resolver.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D51
- **Contexto mínimo:** fonte `SCORECARD_22_DIMENSIONS`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (SC-00) PR docs: inserir na linha 1 de SCORECARD_22_DIMENSIONS.md o aviso '(HISTORICO - SUPERADO) Notas de 23/07/2026, nao remedidas. Estado real: docs/AUDITORIA-BACKEND-SR-2026-07.md, docs/BACKEND_AUDIT_REPORT.md e docs/garimpo/INVENTARIO.md'.
  2. (SC-05) PR docs: em SCORECARD_22_DIMENSIONS.md:17 trocar a evidência por '13 workflows; em 31/12 Changelog, Codegen e Load Test falhando e deploy Vercel bloqueado' (ou cobrir pelo aviso do SC-00).
  3. (SC-07) PR docs: em SCORECARD_22_DIMENSIONS.md:19 trocar por 'OpenAPI, ER, ADRs existem; README e arquitetura com contagens vencidas' (ou cobrir pelo aviso do SC-00).
  4. (SC-08) PR docs: em SCORECARD_22_DIMENSIONS.md:20 e :81 trocar por 'Terraform: modelo nao aplicado; Docker: caminho de self-host sem USER' (ou cobrir pelo aviso do SC-00).
  5. (SC-09) PR docs: em SCORECARD_22_DIMENSIONS.md:21 e :79 trocar por 'Sentry: stub sem SDK; alertas: so in_app diario, sem canal externo (F-07)'.
  6. (SC-12) PR docs: em SCORECARD_22_DIMENSIONS.md:24 trocar por 'Dependabot ativo com 11 PRs abertas em 31/12' (ou cobrir pelo aviso do SC-00).
- **Escopo — NÃO fazer:** Não apagar o arquivo.
- **Arquivos/objetos esperados:** `SCORECARD_22_DIMENSIONS.md`, `docs/AUDITORIA-BACKEND-SR-2026-07.md`, `docs/BACKEND_AUDIT_REPORT.md`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] head -3 SCORECARD_22_DIMENSIONS.md | rg -c 'HISTORICO' → 1
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: SC-00, SC-05, SC-07, SC-08, SC-09, SC-12 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E176 — Rebaixar no scorecard as notas 10 de segurança, testes, tipagem, validação e operações

- **Rastreio:** SC-16, SC-17, SC-18, SC-19, SC-20, SC-GAPS
- **Onda / ordem:** onda 7 · depois de E175 · paralelizável com E178–E180
- **Objetivo de negócio:** a tabela "gaps 100% resolvidos" sai ou passa a apontar para a matriz deste plano.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D51
- **Contexto mínimo:** fonte `SCORECARD_22_DIMENSIONS`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (SC-16) PR docs: em SCORECARD_22_DIMENSIONS.md:15 e :28 trocar por 'abertos em 31/12: G105, F-06, F-07' (ou cobrir pelo aviso do SC-00).
  2. (SC-17) PR docs: em SCORECARD_22_DIMENSIONS.md:29 e :80 trocar por 'Vitest 10,46% (piso do CI 4%), pgTAP escrito e nao executado, k6 falhando' (ou cobrir pelo aviso do SC-00).
  3. (SC-18) PR docs: em SCORECARD_22_DIMENSIONS.md:30 trocar por 'strict ok; codegen agendado falhando; types.ts de 05/12' (ou cobrir pelo aviso do SC-00).
  4. (SC-19) Validação 10/10: 'Zod ADR-006': PR docs: em SCORECARD_22_DIMENSIONS.md:31 trocar por 'Zod em 36 de 53 edges' (ou cobrir pelo aviso do SC-00).
  5. (SC-20) PR docs: em SCORECARD_22_DIMENSIONS.md:32 trocar por 'runbooks e SLO escritos; alertas do SLO nao implementados' (ou cobrir pelo aviso do SC-00).
  6. (SC-GAPS) PR docs: em SCORECARD_22_DIMENSIONS.md:79-83 marcar as linhas 1, 2, 3 e 5 como 'parcial' com a evidência acima (ou cobrir pelo aviso do SC-00).
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `SCORECARD_22_DIMENSIONS.md`, `docs/garimpo/INVENTARIO.md`, `docs/AUDITORIA-BACKEND-SR-2026-07.md`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] head -3 SCORECARD_22_DIMENSIONS.md | rg -c 'HISTORICO' → 1
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: SC-16, SC-17, SC-18, SC-19, SC-20, SC-GAPS → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E177 — Corrigir as conclusões das auditorias de backend e de banco com os valores medidos

- **Rastreio:** F-09, BA-03, DX-14a20, DX-03, F-10
- **Onda / ordem:** onda 7 · depois de E003, E095 · paralelizável com E178–E180
- **Objetivo de negócio:** as duas auditorias de backend deixam de dizer "9 de 9 resolvidos".
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `AUDITORIA-BACKEND-SR-2026-07`, `BACKEND_AUDIT_REPORT`, `DATABASE_EXCELLENCE_10_10`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (F-09) PR docs: em docs/AUDITORIA-BACKEND-SR-2026-07.md:20 trocar 'Nao ha mais esse arquivo no repo' por 'Aberto: o arquivo segue na raiz (v5, 23/07/2026, nota 10/10) e esta desatualizado; ver cabecalho HISTORICO'.
  2. (F-09) No mesmo PR: pôr no topo de SCORECARD_22_DIMENSIONS.md o aviso '(HISTORICO - SUPERADO) notas de 23/07/2026 nao remedidas; estado real em docs/AUDITORIA-BACKEND-SR-2026-07.md' (ver SC-00).
  3. (BA-03) PR docs: em docs/BACKEND_AUDIT_REPORT.md:110-117 acrescentar a lista 'Abertos em 31/12/2026: F-07 (canal de alerta), F-06 (severity no código), G105 (policy de entity_versions), COST-01 (refresh da MV mensal)' com link para cada documento.
  4. (DX-14a20) PR docs: acrescentar ao placar de docs/DATABASE_EXCELLENCE_10_10.md as linhas 14 a 20 com o valor medido e corrigir '23 ondas' e '21 de 22' para a contagem real.
  5. (DX-03) Onda 3: índices de FK (nunca medida): PR docs: trocar 'Nao reverificado' em docs/DATABASE_EXCELLENCE_10_10.md:13 pelo resultado e a data.
  6. (F-10) PR docs: registrar os dois resultados com a data em docs/AUDITORIA-BACKEND-SR-2026-07.md (seção F-10); se houver duplicado, abrir item próprio com migration de DROP INDEX + volta.
- **Escopo — NÃO fazer:** Não apagar o SCORECARD (histórico).
- **Arquivos/objetos esperados:** `docs/AUDITORIA-BACKEND-SR-2026-07.md`, `SCORECARD_22_DIMENSIONS.md`, `docs/BACKEND_AUDIT_REPORT.md`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] rg -c 'Nao ha mais esse arquivo' docs/AUDITORIA-BACKEND-SR-2026-07.md → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: F-09, F-10, BA-03, DX-03, DX-14a20 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E178 — Corrigir no blueprint as versões, a árvore de pastas e os nomes de função que não existem

- **Rastreio:** BP-S1, BP-S2, BP-S4, BP-S4B
- **Onda / ordem:** onda 7 · depois de E001 · paralelizável com E175–E177
- **Objetivo de negócio:** o blueprint deixa de citar 15 funções que não existem.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `SISTEMA-FUNCIONALIDADES-BLUEPRINT`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (BP-S1) PR só de docs: regenerar as tabelas de versão de docs/SISTEMA-FUNCIONALIDADES-BLUEPRINT.md §1 e §9 a partir do package.json e trocar next-themes por src/lib/theme.tsx.
  2. (BP-S2) Árvore de pastas: PR só de docs: reescrever o bloco de docs/SISTEMA-FUNCIONALIDADES-BLUEPRINT.md l.50-80 com a árvore real.
  3. (BP-S4) PR só de docs: substituir as tabelas de docs/SISTEMA-FUNCIONALIDADES-BLUEPRINT.md l.191-259 pela lista das 53 pastas de supabase/functions com método e forma de autenticação lidos do código.
  4. (BP-S4) PR só de docs: tirar da correspondência os 3 pares errados e a linha de bitrix24-webhook/sync-crm (retirados).
  5. (BP-S4B) Arquivos de _shared citados: PR só de docs: trocar a tabela l.261-270 pela lista real de supabase/functions/_shared.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `docs/SISTEMA-FUNCIONALIDADES-BLUEPRINT.md`, `package.json`, `src/lib/theme.tsx`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] rg -c "\^18\.3\.1|next-themes" docs/SISTEMA-FUNCIONALIDADES-BLUEPRINT.md → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: BP-S1, BP-S2, BP-S4, BP-S4B → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E179 — Corrigir no blueprint hooks, componentes, funcionalidades e números do checklist

- **Rastreio:** BP-S5, BP-S6, BP-S7, BP-CHK, BP-S3
- **Onda / ordem:** onda 7 · depois de E003, E178 · paralelizável com E176, E177, E180
- **Objetivo de negócio:** o blueprint anuncia só o que existe.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `SISTEMA-FUNCIONALIDADES-BLUEPRINT`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (BP-S5) PR só de docs: regenerar as duas tabelas de docs/SISTEMA-FUNCIONALIDADES-BLUEPRINT.md l.274-311 a partir de src/hooks/index.ts e src/features/*/hooks.
  2. (BP-S6) PR só de docs: regenerar a §6 a partir de src/components/dashboard (56 arquivos) e src/pages (20), sem a linha "ExportOptions".
  3. (BP-S7) PR só de docs: na §7 remover as linhas de exportação, rolagem infinita e CRM/adaptadores, e corrigir os nomes de função pela tabela real da §4.
  4. (BP-CHK) Números do checklist: PR só de docs: atualizar os 3 números em docs/SISTEMA-FUNCIONALIDADES-BLUEPRINT.md l.792,808,809.
  5. (BP-S3) PR só de docs: corrigir a linha l.146 de docs/SISTEMA-FUNCIONALIDADES-BLUEPRINT.md conforme o resultado (se faltar no banco, abrir item de reconciliação nas etapas de banco).
- **Escopo — NÃO fazer:** Não criar hooks para bater com o documento.
- **Arquivos/objetos esperados:** `docs/SISTEMA-FUNCIONALIDADES-BLUEPRINT.md`, `src/hooks/index.ts`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] a primeira consulta devolve 2 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: BP-S3, BP-S5, BP-S6, BP-S7, BP-CHK → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E180 — Corrigir glossário, FAQ e exemplos de integração

- **Rastreio:** GL-02, GL-03, GL-01, FQ-04, IE-01, IE-02, IE-03
- **Onda / ordem:** onda 7 · depois de E003 · paralelizável com E176, E177, E179
- **Objetivo de negócio:** glossário legível e exemplos que funcionam contra as funções reais.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D51
- **Contexto mínimo:** fonte `GLOSSARY`, `FAQ`, `INTEGRATION-EXAMPLES`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (GL-02) Texto corrompido no glossário (letras engolidas): PR só de docs: reescrever docs/GLOSSARY.md l.25-51 com os nomes inteiros entre crases (fazer junto com GL-01).
  2. (GL-03) PR só de docs: corrigir os dois caminhos e tirar a frase sobre use-follow-up-reminders.ts:204 (junto com GL-01/GL-02).
  3. (GL-01) Tabela "Gravável?" de delivery_status (duas constraints simultâneas): se vier 1 linha: PR só de docs reescrevendo a tabela l.27-39 (os 10 valores graváveis) e apagando l.41-51.
  4. (GL-01) Se vierem 2 linhas: registrar nas etapas de banco que a migration 20261128185118 não foi aplicada (npm run db:reconciliar -- --arquivo 20261128185118_consolidate_delivery_status_check.sql).
  5. (FQ-04) Limite de requisições ("100 por minuto por usuário"): PR só de docs: docs/FAQ.md l.31 → "Sim: por padrão 60 requisições por minuto por IP, por função".
  6. (IE-01) PR só de docs: completar os dois exemplos de docs/INTEGRATION-EXAMPLES.md l.7-18 com os cabeçalhos e um exemplo de segunda página por cursor.
  7. (IE-02) PR só de docs: reescrever o bloco de docs/INTEGRATION-EXAMPLES.md l.22-29 com data.tracking_id e a verificação da assinatura (nome do cabeçalho lido de webhook-dispatch/index.ts).
  8. (IE-03) Zapier: gatilho "Email Opened" e ação "Create CRM Task": decisão do dono; em seguida PR só de docs removendo ou reescrevendo docs/INTEGRATION-EXAMPLES.md l.31-34.
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `docs/GLOSSARY.md`, `src/hooks/use-follow-up-reminders.ts`, `supabase/migrations/20261128185118_consolidate_delivery_status_check.sql`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] a consulta devolve exatamente 1 linha
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: IDs que esta etapa fecha → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E181 — Reclassificar o placar de cenários de falha: itens declarados sem verificação

- **Rastreio:** W3-NV, W3-43, W3-44, W3-51
- **Onda / ordem:** onda 7 · depois de E001 · paralelizável com E183, E184, E186
- **Objetivo de negócio:** o placar "82 mitigados" passa a separar o que foi verificado do que foi só declarado.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `WAVE3-SCENARIO-SIMULATIONS`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (W3-NV) PR só de documento: corrigir o placar (4 🟡, 7 🔴) e marcar como '⚠ não confirmado no código' os cenários listados, apontando para o item de cada um.
  2. (W3-NV) Abrir verificação dos ✅ restantes que não citam arquivo (4, 13, 50, 62, 65, 66, 67, 74, 80): uma linha por cenário com o comando que prova ou 'sem prova'.
  3. (W3-43) ReDoS: 'safe-regex em URL patterns': PR só de documento: item 43 passa a 🟡.
  4. (W3-43) Verificação: rodar eslint com a regra sonarjs/slow-regex (já há comentários sonarjs/super-linear-regex no código) e listar os 'disable' existentes: rg -n 'super-linear-regex' supabase/functions src.
  5. (W3-44) Zip bomb em importações: 'limite 10MB': PR só de documento: reescrever o item 44 citando os limites dos buckets (OW-V12.1) ou marcar 🟡.
  6. (W3-51) Vazamento de Referer: 'Referrer-Policy: no-referrer': PR só de documento: corrigir o item 51 para o valor real.
- **Escopo — NÃO fazer:** Não marcar cenário como mitigado sem arquivo:linha.
- **Arquivos/objetos esperados:** `docs/WAVE3-SCENARIO-SIMULATIONS.md`, `package.json`, `src/__tests__/business/document-tracking.test.ts`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] rg -n 'parciais: \*\*5\*\*' docs/WAVE3-SCENARIO-SIMULATIONS.md -> 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: W3-NV, W3-43, W3-44, W3-51 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E182 — Reescrever os cenários de sequência, índice, envio duplicado, personificação e aquecimento

- **Rastreio:** W3-57, W3-73, W3-92, W3-15, W3-85
- **Onda / ordem:** onda 7 · depois de E003, E004, E181 · paralelizável com E183–E185
- **Objetivo de negócio:** cada cenário descreve o mecanismo que existe no código.
- **Tipo:** docs · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `WAVE3-SCENARIO-SIMULATIONS`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (W3-57) Laço infinito em sequência: 'max_iterations check': PR só de documento: reescrever o item 57 com o mecanismo real ou marcar 🟡.
  2. (W3-73) PR só de documento: seção 'Índice inchado' em docs/RUNBOOK.md com a consulta de diagnóstico (admin_table_bloat via admin-rpc) e o comando REINDEX INDEX CONCURRENTLY, dizendo que rodar em produção exige o sim do dono.
  3. (W3-92) Envio duplicado: 'botão disabled + idempotency key': PR só de documento: item 92 passa a 🟡 'só botão desabilitado'.
  4. (W3-92) Decisão: se o dono quiser a chave, abrir item próprio começando por create-tracking (cabeçalho Idempotency-Key + tabela).
  5. (W3-15) PR só de documento: marcar o item 15 como 'não se aplica: o sistema não tem personificação' e tirar o '(feito)'.
  6. (W3-85) Partida a frio das edges: 'warmup no cron': se vazio: PR só de documento marcando o item 85 como 🟡 (ou decisão do dono de criar o job).
- **Escopo — NÃO fazer:** Não marcar ✅ sem arquivo:linha.
- **Arquivos/objetos esperados:** `docs/RUNBOOK.md`, `supabase/functions/admin-rpc/index.ts`, `supabase/functions/create-tracking/index.ts`.
- **Checklist de conclusão:**
  - [ ] Cada afirmação corrigida traz o comando que a mede e a data da medição
  - [ ] `rg` do texto antigo de cada item no documento → 0 linhas
  - [ ] consulta roda sem erro e o item do documento cita o resultado
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: W3-15, W3-57, W3-73, W3-85, W3-92 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.
