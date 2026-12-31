# Preparação — E001 a E005

Objetivo: confirmar que o retrato de 31/12 ainda vale e que os acessos existem antes de mexer em qualquer coisa. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

Dependências entre as etapas desta onda e das anteriores:

```mermaid
graph LR
  E001 --> E002
  E002 --> E003 & E004 & E005
```

### E001 — Reconferir o HEAD da main e as PRs abertas e marcar o que outra pessoa já resolveu

- **Rastreio:** todos os IDs em aberto (matriz)
- **Onda / ordem:** onda 0 · depois de nenhuma · paralelizável com nenhuma
- **Objetivo de negócio:** ninguém gasta uma etapa com problema que já foi corrigido.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** os 547 IDs da matriz de rastreabilidade; retrato reconferido em 31/12/2026 no HEAD `d3ce0958`.
- **Escopo — fazer:**
  1. Listar commits e arquivos mudados na `main` desde `d3ce0958` e as PRs abertas (em 31/12: #188, #185 e 11 do Dependabot).
  2. Cruzar os arquivos com a coluna Arquivos das etapas e marcar na matriz o que precisa ser reconferido.
- **Escopo — NÃO fazer:** não corrigir o que reprovar: reabrir a etapa de origem.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] `git log --oneline d3ce0958..origin/main` anexado
  - [ ] Lista das PRs abertas com os arquivos que cada uma toca anexada
  - [ ] Cada item cujo arquivo mudou marcado `🔄 revalidar` na matriz, ou `resolvido por terceiros` com o commit que prova
  - [ ] Resultado registrado no plano + decisão de fluxo por item (seguir para a etapa da matriz / fechar item)
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** não se aplica: só leitura · **Se travar:** regra 11.

### E002 — Restabelecer o acesso de leitura ao banco de produção e à Vercel

- **Rastreio:** BD-04, AG-05, VD-02, VD-18
- **Onda / ordem:** onda 0 · depois de E001 · paralelizável com nenhuma
- **Objetivo de negócio:** as etapas que dependem de banco e de painel não param no meio por falta de acesso.
- **Tipo:** verificação · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D03
- **Contexto mínimo:** fonte `agentes/banco`, `agentes/vercel-deploy`; cada passo traz o ID do item, e o título está na matriz. · Fecham junto: AG-05.
- **Escopo — fazer:**
  1. (BD-04) Conector do banco do Fuxico existe na sessão, mas responde 'token inválido': com o dono: gerar token novo e atualizar o conector (fora do repo).
  2. (BD-04) Leitura: `select count(*) from pg_tables where schemaname='public'` pelo conector.
  3. (VD-02) Identificação do projeto e do time na Vercel: leitura: listar os projetos do time e conferir que prj_sqvItwORPVg56sLBTOW3DrUiQmdY existe nele.
  4. (VD-18) Variáveis configuradas no painel da Vercel não são conferíveis: leitura: listar os nomes das variáveis de ambiente do projeto fuxico-v2 (sem valores).
- **Escopo — NÃO fazer:** não usar conector de banco de outro sistema; não criar token em nome do dono.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] Listagem de PRs abertas do repositório pelo conector de escrita devolve resposta
  - [ ] Para Supabase (Auth, Backups, Secrets) e Vercel: `tem acesso` ou `só o dono` anotado por painel
  - [ ] A lista contém VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY e não contém nenhum nome com SERVICE_ROLE, SECRET, DB_URL, RESEND, CRON ou MCP
  - [ ] Resultado registrado no plano + decisão de fluxo por item (seguir para a etapa da matriz / fechar item)
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** parar e voltar ao estado anterior registrado · **Se travar:** regra 11.

### E003 — Medir no banco, só leitura, a estrutura e as regras de acesso que decidem etapas condicionais

- **Rastreio:** AF-16, OW-V4.1, OW-V4.2, BD-06, CR-03, IM-F1-1, BP-S3, GL-01, AR-06, W3-58, W3-15, DX-03, F-10, DX-14a20, RE-W2-06, SE-07
- **Onda / ordem:** onda 0 · depois de E002 · paralelizável com nenhuma
- **Objetivo de negócio:** cada correção de banco começa com o tamanho real do problema, não com o número de um documento antigo.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `AUDITORIA-FINAL`, `OWASP-ASVS-L2-CHECKLIST`, `agentes/banco`, `CRUD-IMPROVEMENTS`; cada passo traz o ID do item, e o título está na matriz. · Fecham junto: OW-V4.1, SE-07.
- **Escopo — fazer:**
  1. (AF-16) Leitura: select count(*) filter (where not c.relrowsecurity) as sem_rls, count(*) as total from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind in ('r','p'); esperado sem_rls = 0.
  2. (AF-16) Se sem_rls > 0: listar os nomes e abrir item R3 por tabela (migration + volta, aplicação só com o sim do dono).
  3. (OW-V4.2) Leitura: select p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname like 'admin\_%' and (has_function_privilege('authenticated', p.oid, 'EXECUTE') or has_function_privilege('anon', p.oid, 'EXECUTE')); esperado: 0 linhas.
  4. (BD-06) Quantidade de tabelas e tabelas sem regra de acesso: leitura: `select count(*) from pg_tables where schemaname='public'`.
  5. (BD-06) Leitura: `select count(*) from pg_tables where schemaname='public' and not rowsecurity`.
  6. (CR-03) Leitura: select to_regclass('public.saved_filters'), to_regclass('public.entity_versions') → dois nomes não nulos.
  7. (IM-F1-1) View materializada email_stats_mv: leitura: select matviewname from pg_matviews where schemaname='public' → contém email_stats_mv.
  8. (BP-S3) Leitura: select matviewname from pg_matviews where schemaname='public' → esperado email_stats_mv e tracking_events_monthly_agg.
  9. (BP-S3) Leitura: select count(*) from public.get_tracking_monthly_stats(auth.uid(), 12) com um usuário real → sem erro.
  10. (GL-01) Leitura: select conname from pg_constraint where conrelid='public.tracked_emails'::regclass and conname like '%delivery_status%' → esperado 1 linha (tracked_emails_delivery_status_valid).
  11. (AR-06) Leitura no banco: contar tabelas (fora partições), partições, jobs ativos do cron e índices do schema public; esperado: tabelas ≥ 142, partições ≥ 352, jobs ≥ 31.
  12. (W3-58) Leitura: select conname, pg_get_constraintdef(oid) from pg_constraint where conrelid::regclass::text ilike '%remind%' and contype in ('u','x'); e select indexdef from pg_indexes where tablename ilike '%remind%' and indexdef ilike '%unique%';.
  13. (W3-15) Auditoria de personificação de usuário por admin: leitura: select count(*) from audit_logs where action ilike '%impersonat%'; esperado 0.
  14. (DX-03) Leitura no banco: listar as chaves estrangeiras do schema public (fora partições) que não têm índice cobrindo as colunas da chave; esperado: 0 linhas ou a lista das que faltam.
  15. (F-10) Leitura no banco: contar partições, índices e índices nunca usados (idx_scan = 0) do schema public; esperado: partições ≥ 352.
  16. (F-10) Leitura no banco: listar índices duplicados (mesma tabela, mesmas colunas, mesmo predicado); esperado: 0 linhas.
  17. (DX-14a20) Leitura no banco: contar as tabelas com RLS forçado, ler o statement_timeout dos papéis anon, authenticated e service_role, contar as 9 funções de monitoramento citadas no documento e os 2 jobs de captura; esperado pelo documento original: ≥ 20, 3s/15s/60s, 9 e 2.
  18. (RE-W2-06) Leitura: comparar os nomes de tabela do diagrama com select tablename from pg_tables where schemaname='public' e listar as ausentes.
- **Escopo — NÃO fazer:** Não habilitar RLS em produção sem migration revisada e volta.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] Resultado de cada consulta anexado com data, sem dado pessoal
  - [ ] Para cada item: próxima etapa da matriz confirmada ou item fechado como `resolvido` com a prova
  - [ ] resultado da consulta: sem_rls = 0
  - [ ] Resultado registrado no plano + decisão de fluxo por item (seguir para a etapa da matriz / fechar item)
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** não se aplica: só leitura · **Se travar:** regra 11.

### E004 — Medir no banco, só leitura, as rotinas agendadas, a retenção e os tempos de consulta

- **Rastreio:** SL-03, SL-04, RB-04, RB-01, ADR7-01, ADR7-13, I6-01, W3-85, IM-MET, V4-9
- **Onda / ordem:** onda 0 · depois de E002 · paralelizável com nenhuma
- **Objetivo de negócio:** sabe-se quais rotinas rodam de verdade antes de prometer alerta, retenção ou meta.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `SLO`, `RUNBOOK`, `adr/007-data-retention-policy`, `IMPLEMENTACAO-CONCLUIDA-v6`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (SL-03) Leitura: `select pg_get_functiondef('public.admin_ops_dashboard()'::regprocedure) ilike '%statement_timeout%'`.
  2. (SL-04) Metas de integridade conferidas só por consulta manual: leitura: `select count(*) from cron_job_failures where failed_at > now() - interval '7 days'`.
  3. (SL-04) Leitura: `select max(end_time) from cron.job_run_details d join cron.job j using (jobid) where j.jobname = 'fuxico-refresh-email-stats-mv' and d.status = 'succeeded'`.
  4. (RB-04) Procedimentos operacionais apoiados em funções do banco: leitura: `select * from admin_cron_status limit 1` e `select count(*) from cron_job_failures`.
  5. (RB-01) Inventário do que roda em produção: leitura: `select count(*) from cron.job where active`.
  6. (RB-01) Leitura: `select jobname, schedule from cron.job order by jobname` e comparar com a tabela do runbook.
  7. (ADR7-01) Leitura: `select status, max(end_time) from cron.job_run_details d join cron.job j using (jobid) where j.jobname = 'fuxico-tracking-events-retention' group by 1`.
  8. (ADR7-13) Leitura: `select j.jobname, max(d.end_time) filter (where d.status='succeeded') from cron.job j left join cron.job_run_details d using (jobid) where j.jobname ~ 'retention|partition|webauthn|monitor' group by 1`.
  9. (I6-01) Leitura: select jobname, schedule, active from cron.job order by 1; e select jobname, max(start_time) as ultima, bool_and(status='succeeded') as ok from cron.job_run_details d join cron.job j using (jobid) where start_time > now() - interval '3 days' group by 1;.
  10. (W3-85) Leitura: select jobname, schedule, command from cron.job where command ilike '%health-check%' or jobname ilike '%warm%';.
  11. (IM-MET) Leitura: select calls, mean_exec_time from pg_stat_statements where query ilike '%get_emails_with_stats%' → registrar o tempo médio atual.
  12. (IM-MET) Leitura: ler o job bundle-size da última PR e registrar o gzip de dist/assets/index-*.js.
  13. (V4-9) Workers de webhook publicados e ACTIVE: leitura: supabase functions list --project-ref <ref> → as 4 funções com status ACTIVE.
- **Escopo — NÃO fazer:** não corrigir o que reprovar: reabrir a etapa de origem.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] Resultado de cada consulta anexado com data
  - [ ] Rotina que não rodou nos últimos 7 dias listada com nome e última execução
  - [ ] Para cada item: próxima etapa da matriz confirmada ou item fechado com a prova
  - [ ] Resultado registrado no plano + decisão de fluxo por item (seguir para a etapa da matriz / fechar item)
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** não se aplica: só leitura · **Se travar:** regra 11.

### E005 — Ler nos painéis os nomes dos segredos, o plano, os backups e a configuração de login

- **Rastreio:** RB-10, RD-07, IP-03, CI-09, ADR1-01, DR-01, DR-03, W3-89, BP-S11, W3-14, OW-V6.2, CI-05, CI-06, VD-01, VD-23, SY-1.1
- **Onda / ordem:** onda 0 · depois de E002 · paralelizável com nenhuma
- **Objetivo de negócio:** o plano deixa de trabalhar com configuração suposta: plano contratado, backup, segredos e login ficam escritos com data.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `RUNBOOK`, `agentes/regras-dominio`, `IP-SECURITY`, `agentes/github-ci`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (RB-10) Leitura: `supabase secrets list --project-ref xmyvefffgltlrobazrmg` (só nomes) pelo dono ou pelo workflow, e registrar.
  2. (RD-07) Leitura: supabase secrets list --project-ref xmyvefffgltlrobazrmg (só nomes) e conferir se LOVABLE_API_KEY existe.
  3. (RD-07) Leitura: logs da edge generate-followup dos últimos 7 dias - contar respostas 503 e 200.
  4. (IP-03) Leitura: listar só os NOMES dos secrets das edges (supabase secrets list --project-ref xmyvefffgltlrobazrmg) e conferir se ENVIRONMENT e ALLOWED_IPS existem.
  5. (CI-09) Secrets do environment production: 0: leitura: `gh api repos/adm01-debug/Fuxico_V2/environments/production/secrets --jq .total_count`.
  6. (ADR1-01) Plano do Supabase em uso não está registrado e define se existe backup: leitura: plano da organização no painel/API do Supabase.
  7. (DR-01) Leitura: `GET https://api.supabase.com/v1/projects/xmyvefffgltlrobazrmg/database/backups` com o token do dono e anotar `backups | length` e a data do mais recente.
  8. (DR-01) Leitura: `GET /v1/projects/xmyvefffgltlrobazrmg` e anotar o plano da organização.
  9. (DR-03) Cópia dos arquivos (Storage) em outra região: sem evidência: verificação só leitura no painel do Supabase (Storage > configurações) pelo dono ou por conector com acesso.
  10. (W3-89) Recuperação de desastre com perda máxima de 5 minutos (PITR 'contratado'): leitura: GET /v1/projects/{ref}/database/backups e conferir pitr_enabled = true.
  11. (BP-S11) Leitura: no painel Authentication > Providers > Email conferir "Confirm email" = ligado; registrar no documento.
  12. (W3-14) Limite de tentativas no pedido de redefinição de senha: leitura: GET /v1/projects/{ref}/config/auth e anotar rate_limit_email_sent e rate_limit_otp.
  13. (OW-V6.2) Verificação: curl -sI https://fuxico-v2.vercel.app/ | grep -i strict-transport-security -> presente com max-age >= 31536000.
  14. (CI-05) Leitura: `gh api repos/adm01-debug/Fuxico_V2 --jq '{allow_auto_merge,delete_branch_on_merge,allow_update_branch}'`.
  15. (CI-06) Título e mensagem do squash (COMMIT_OR_PR_TITLE / COMMIT_MESSAGES): leitura: `gh api repos/adm01-debug/Fuxico_V2 --jq '{squash_merge_commit_title,squash_merge_commit_message}'`.
  16. (VD-01) Domínio de produção fuxico-v2.vercel.app no ar: leitura: `curl -sI https://fuxico-v2.vercel.app/ | head -1`.
  17. (VD-23) Leitura: `curl -s -o /dev/null -w '%{http_code} %{content_type}' 'https://fuxico-v2.vercel.app/api/public/track/open.gif?tp=<id de um e-mail de teste>'`.
  18. (VD-23) Leitura no banco: `select count(*) from tracking_events where tracking_id = '<id>' and created_at > now() - interval '5 minutes'`.
  19. (SY-1.1) Leitura: conferir no painel se o projeto antigo citado em SYSTEM_AUDIT.md §1.1 ainda existe e está ativo.
- **Escopo — NÃO fazer:** Não imprimir valores; não criar secret sem o dono.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] Tabela com os valores lidos, data e quem leu, anexada ao plano
  - [ ] Nenhum valor de segredo copiado: só nomes
  - [ ] Para cada item: próxima etapa da matriz confirmada ou item fechado com a prova
  - [ ] Resultado registrado no plano + decisão de fluxo por item (seguir para a etapa da matriz / fechar item)
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** não se aplica: só leitura · **Se travar:** regra 11.
