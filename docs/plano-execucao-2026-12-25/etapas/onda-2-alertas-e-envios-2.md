# Onda 2: Alertas e e-mails que não chegam — E037 a E046

Objetivo: quem deve ser avisado é avisado, o que a tela agenda é enviado, e o rastreio conta só o que é abertura de verdade. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

### E037 — Definir e implementar a regra de abertura pelo próprio remetente

- **Rastreio:** RD-03, W3-47, SY-9.SELF, FQ-02
- **Onda / ordem:** onda 2 · depois de E001 · paralelizável com E033–E035
- **Objetivo de negócio:** a abertura feita por quem enviou para de inflar a taxa de abertura.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D15
- **Contexto mínimo:** fonte `agentes/regras-dominio`, `WAVE3-SCENARIO-SIMULATIONS`, `SYSTEM_AUDIT`, `FAQ`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (RD-03) Decisão de produto: o que conta como abertura do remetente (janela de 2 min após o envio, mesmo IP do envio, ou os dois).
  2. (RD-03) PR 1: supabase/functions/create-tracking/index.ts gravar sender_ip (IP da requisição) em tracked_emails.
  3. (RD-03) PR 2: supabase/functions/track-pixel/index.ts marcar is_self_open quando IP = sender_ip OU a abertura ocorrer até N ms depois de created_at vindo do mesmo IP; N em constante única exportada de _shared; teste em index_test.ts.
  4. (RD-03) PR 3: supabase/functions/get-config/index.ts devolver detection.selfOpenThresholdMs (mesma constante) para a extensão, como config.js:106 já espera.
  5. (RD-03) Leitura: conferir que o painel e as notificações filtram is_self_open (rg -n 'is_self_open' src).
  6. (RD-03) PR só de documento: corrigir a regra 2 (linha do config.js e o que cada lado faz).
  7. (FQ-02) Detecção de abertura pelo próprio remetente ("por IP e user-agent"): PR só de docs: docs/FAQ.md l.20 → "Detectamos pelo IP de quem enviou (mesmo IP = abertura própria)".
- **Escopo — NÃO fazer:** Não descartar o evento (gravar marcado); não duplicar o número do limiar em mais de um lugar.
- **Arquivos/objetos esperados:** `supabase/functions/create-tracking/index.ts`, `supabase/functions/track-pixel/index.ts`, `supabase/functions/get-config/index.ts`.
- **Checklist de conclusão:**
  - [ ] mesmos checks de RD-03
  - [ ] rg -n 'sender_ip' supabase/functions/create-tracking/index.ts -> >= 1
  - [ ] deno test supabase/functions/track-pixel/index_test.ts -> ok com o caso de abertura do remetente
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: W3-47, SY-9.SELF, RD-03, FQ-02 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E038 — Marcar como robô, e não como abertura, o pré-carregamento dos provedores de e-mail

- **Rastreio:** W3-46, RD-02
- **Onda / ordem:** onda 2 · depois de E037 · paralelizável com E034, E035, E041
- **Objetivo de negócio:** abertura automática de provedor deixa de contar como leitura do cliente.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D15
- **Contexto mínimo:** W3-46 (`WAVE3-SCENARIO-SIMULATIONS`): As funções de tracking só olham o cabeçalho Purpose/Sec-Purpose (prefetch/preview). · RD-02 (`agentes/regras-dominio`): Divergências: (1) track-link grava o clique em tracking_events (index.ts:75-82), não em link_click_events como a tabela diz.
- **Escopo — fazer:**
  1. PR 1: extrair para supabase/functions/_shared/bot-detect.ts a lista de User-Agents de proxy/pré-carregamento (GoogleImageProxy, YahooMailProxy, Outlook safelinks, etc.) com teste.
  2. PR 2: track-pixel e track-beacon gravarem o evento com metadata.bot = true em vez de contar como abertura (decisão de produto: gravar marcado ou descartar).
  3. PR 3: track-link e track-document idem.
  4. PR só de documento: atualizar o item 46 e a regra 1 de docs/agentes/regras-dominio.md.
- **Escopo — NÃO fazer:** Não mudar o parâmetro ?tp= nem a URL do pixel.
- **Arquivos/objetos esperados:** `supabase/functions/track-pixel/index.ts`, `supabase/functions/track-beacon/index.ts`, `supabase/functions/track-link/index.ts`, `supabase/functions/_shared/bot-detect.ts` (novo).
- **Checklist de conclusão:**
  - [ ] deno test supabase/functions/_shared/bot-detect_test.ts -> ok
  - [ ] rg -l 'bot-detect' supabase/functions/track-*/index.ts | wc -l -> 4
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: W3-46 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E039 — Alinhar a tabela de cliques usada pelas telas com o que o rastreio grava

- **Rastreio:** RD-02, RD-01
- **Onda / ordem:** onda 2 · depois de E038 · paralelizável com E035, E041, E042
- **Objetivo de negócio:** os gráficos de clique leem a mesma tabela que o rastreio preenche.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** RD-02 (`agentes/regras-dominio`): Divergências: (1) track-link grava o clique em tracking_events (index.ts:75-82), não em link_click_events como a tabela diz. · RD-01 (`agentes/regras-dominio`): public/_redirects e vercel.json apontam para xmyvefffgltlrobazrmg.supabase.co (2 ocorrências em cada).
- **Escopo — fazer:**
  1. (RD-02) Leitura: rg -n 'link_click_events' src para saber quais telas leem essa tabela (RealtimeAnalyticsTab.tsx:104 assina inserções nela).
  2. (RD-02) Decisão técnica: track-link passa a gravar também em link_click_events (com link_id) ou a tabela do documento é corrigida para tracking_events.
  3. (RD-02) PR conforme a decisão (código em supabase/functions/track-link/index.ts com teste, ou só documento).
  4. (RD-01) PR só de documento: trocar o ref na regra 3 e citar os dois arquivos.
- **Escopo — NÃO fazer:** Não gravar o clique duas vezes na mesma tabela.
- **Arquivos/objetos esperados:** `src/components/dashboard/RealtimeAnalyticsTab.tsx`, `supabase/functions/track-link/index.ts`.
- **Checklist de conclusão:**
  - [ ] rg -n 'blopallcxuotfutblkoe' docs/agentes/regras-dominio.md -> 0 linhas
  - [ ] rg -n 'link_click_events' supabase/functions/track-link/index.ts -> >= 1, ou a tabela do doc cita tracking_events
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: RD-01, RD-02 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E040 — Decidir a janela de repetição de abertura e corrigir os documentos

- **Rastreio:** W3-49, W3-48, OW-V11.1
- **Onda / ordem:** onda 2 · depois de E037 · paralelizável com E041–E043
- **Objetivo de negócio:** fica escrito, e igual no código, quando uma reabertura conta de novo.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D15
- **Contexto mínimo:** fonte `WAVE3-SCENARIO-SIMULATIONS`, `OWASP-ASVS-L2-CHECKLIST`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (W3-49) Decisão de produto: qual é a janela certa (5 min, 1 h ou 24 h) e se o painel mostra aberturas únicas ou totais.
  2. (W3-49) PR (se mudar): constante DEDUPE_WINDOW_MS em supabase/functions/track-pixel/index.ts com teste; atualizar os dois documentos.
  3. (W3-48) Enxurrada de cliques: dedupe por 'tracking_id + IP + 60s': PR só de documento: corrigir para 30 s (junto com W3-49).
  4. (OW-V11.1) Rate limit distribuído e deduplicação de 24 h em eventos de tracking: PR só de documento: linha V11.1 passa a 🟡 com o texto real (limite em memória; dedupe 5 min/30 s).
- **Escopo — NÃO fazer:** Não marcar ✅ sem arquivo:linha.
- **Arquivos/objetos esperados:** `supabase/functions/track-pixel/index.ts`, `supabase/functions/track-link/index.ts`, `supabase/functions/_shared/rate-limit.ts`.
- **Checklist de conclusão:**
  - [ ] rg -n 'IP \+ 60s' docs/WAVE3-SCENARIO-SIMULATIONS.md -> 0 linhas
  - [ ] rg -n 'dedup 24h window' docs/WAVE3-SCENARIO-SIMULATIONS.md -> 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: W3-48, W3-49 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E041 — Decidir a geolocalização das aberturas, que hoje devolve dado fixo

- **Rastreio:** E3-06, API-05
- **Onda / ordem:** onda 2 · depois de E001 · paralelizável com E038–E040
- **Objetivo de negócio:** o mapa de aberturas mostra lugar real ou sai da tela.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D15
- **Contexto mínimo:** E3-06 (`SYSTEM_AUDIT_ENTERPRISE_V3`): A função existe mas não consulta nada: devolve sempre Brasil / São Paulo com coordenadas fixas (index.ts:24-38). · API-05 (`API-REFERENCE-COMPLETE`): geo-lookup: é GET com ?ip= (não POST com ip_address/include_timezone) e devolve dado fixo (E3-06).
- **Escopo — fazer:**
  1. (E3-06) Leitura: rg -n 'country|geo_|latitude' src/components/dashboard --glob '*Geo*' e descobrir de onde a tela de geografia tira o dado hoje.
  2. (E3-06) Decisão do dono: usar os cabeçalhos de país/região que a borda já fornece (sem custo) ou um serviço de geolocalização (custo novo).
  3. (E3-06) PR: implementar a opção escolhida em supabase/functions/geo-lookup/index.ts (ou apagar a função, se a tela não usa) com teste em index_test.ts.
  4. (E3-06) PR só de documento: corrigir a linha em docs/SYSTEM_AUDIT_ENTERPRISE_V3.md e as três referências de API (ver API-05).
  5. (API-05) Leitura: ler supabase/functions/health-check/index.ts e anotar os campos da resposta.
  6. (API-05) PR só de documento: corrigir os dois blocos nas três referências.
- **Escopo — NÃO fazer:** Não contratar serviço pago sem o sim do dono.
- **Arquivos/objetos esperados:** `supabase/functions/geo-lookup/index.ts`, `supabase/functions/health-check/index.ts`.
- **Checklist de conclusão:**
  - [ ] rg -n 'São Paulo' supabase/functions/geo-lookup/index.ts -> 0 linhas
  - [ ] deno test supabase/functions/geo-lookup/index_test.ts -> ok
  - [ ] rg -n 'include_timezone' docs/API-REFERENCE.md -> 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: E3-06, API-05 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E042 — Corrigir o contador de inscritos das sequências

- **Rastreio:** SY-2.2
- **Onda / ordem:** onda 2 · depois de E003 · paralelizável com E039, E040, E043
- **Objetivo de negócio:** o número de inscritos da sequência para de ficar preso em 1.
- **Tipo:** front · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** SY-2.2 (`SYSTEM_AUDIT`): A RPC increment_sequence_enrolled existe nas migrations, mas o front não a chama (só o teste a menciona).
- **Escopo — fazer:**
  1. PR 1: src/features/sequences/hooks/useEmailSequences.ts - trocar o update das linhas 319-326 por supabase.rpc('increment_sequence_enrolled', { p_sequence_id: data.sequenceId }).
  2. PR 1 (mesmo PR): ajustar src/__tests__/hooks/use-email-sequences.test.ts para exigir a chamada da RPC e proibir update de total_enrolled.
  3. Leitura: select s.id, s.total_enrolled, count(e.*) from email_sequences s left join sequence_enrollments e on e.sequence_id=s.id group by 1,2 having s.total_enrolled <> count(e.*); para medir o desvio.
  4. PR de preparação (R3, se houver desvio): migration + volta que recalcula total_enrolled a partir de sequence_enrollments; aplicação com o sim do dono.
- **Escopo — NÃO fazer:** Não recalcular dado em produção sem migration com volta.
- **Arquivos/objetos esperados:** `src/features/sequences/hooks/useEmailSequences.ts`, `src/__tests__/hooks/use-email-sequences.test.ts`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] rg -n "rpc\('increment_sequence_enrolled'" src/features/sequences/hooks/useEmailSequences.ts -> 1 linha
  - [ ] rg -n 'total_enrolled:' src/features/sequences/hooks/useEmailSequences.ts -> 0 linhas
  - [ ] consulta do passo 3 depois da correção -> 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: SY-2.2 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E043 — Atualizar o agregado mensal de rastreio, decidir o histórico além de 180 dias e corrigir os documentos

- **Rastreio:** COST-01, ER-05
- **Onda / ordem:** onda 2 · depois de E003, E014 · paralelizável com E040, E042, E045
- **Objetivo de negócio:** o gráfico mensal deixa de ler um agregado que ninguém atualiza.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D16
- **Contexto mínimo:** COST-01 (`BACKEND_AUDIT_REPORT`): O documento diz 'sem MV mensal', mas a MV existe nas migrations. O que falta: confirmar no banco se está populada, agendar o refresh (…). · Fecham junto: ER-05.
- **Escopo — fazer:**
  1. Leitura no banco: select ispopulated from pg_matviews where schemaname='public' and matviewname='tracking_events_monthly_agg'; select max(month), count(*) from public.tracking_events_monthly_agg; select jobname, schedule from cron.job where command ilike '%monthly_agg%'; esperado pela leitura do repo: ispopulated = true, 0 jobs.
  2. PR de preparação: migration com cron.schedule('fuxico-refresh-tracking-monthly-agg', '20 * * * *', $$select public.refresh_tracking_events_monthly_agg()$$) + supabase/voltas/<versão>/volta.sql.
  3. Aplicação pelo workflow 'Migrations de producao' com o sim do dono.
  4. Se o dono quiser guardar o histórico: PR com migration + volta criando public.tracking_events_monthly_hist (month, tracking_id, event_type, event_count, distinct_ips, RLS, sem grant a anon) com upsert mensal antes de run_tracking_events_retention(), e get_tracking_monthly_stats lendo a união.
  5. PR docs: corrigir docs/BACKEND_AUDIT_REPORT.md:96-99, docs/SISTEMA-FUNCIONALIDADES-BLUEPRINT.md:146 e docs/DATABASE_ER_DIAGRAM.md:20 (email_stats_mv não é a única materialized view).
  6. PR front: tirar o `as any` de src/hooks/use-tracking-monthly-stats.ts:36 (types.ts:6615 já tipa get_tracking_monthly_stats).
- **Escopo — NÃO fazer:** Não aumentar a retenção de 180 dias da tabela crua; não expor a MV a anon/authenticated (revogado em 20261125235500_matview_pii_anon_lockdown.sql).
- **Arquivos/objetos esperados:** `supabase/migrations/<timestamp>_<slug>.sql` (novo), `supabase/voltas/<timestamp>_<slug>/volta.sql` (novo), `src/hooks/use-tracking-monthly-stats.ts`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] select count(*) from cron.job where command ilike '%refresh_tracking_events_monthly_agg%'; → 1
  - [ ] select max(month) = date_trunc('month', now())::date from public.tracking_events_monthly_agg; → true havendo evento no mês
  - [ ] rg -c 'as any' src/hooks/use-tracking-monthly-stats.ts → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Migration aplicada pelo fluxo oficial (id do run) e `volta.sql` na PR
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: COST-01, ER-05 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** aplicar o `volta.sql` da própria PR; reverter a PR não desfaz o banco · **Se travar:** regra 11.

### E044 — Limitar o histórico de execuções das rotinas para o painel operacional voltar a responder

- **Rastreio:** F-08, SL-03
- **Onda / ordem:** onda 2 · depois de E004, E014 · paralelizável com E045
- **Objetivo de negócio:** o painel operacional abre sem estourar tempo.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D16
- **Contexto mínimo:** F-08 (`AUDITORIA-BACKEND-SR-2026-07`): Só a mitigação existe (teto de 5 s). Falta conter o crescimento de cron.job_run_details: nenhuma migration cria índice nem limpeza para (…). · Fecham junto: SL-03.
- **Escopo — fazer:**
  1. Leitura no banco: select count(*), min(start_time), pg_size_pretty(pg_total_relation_size('cron.job_run_details')) from cron.job_run_details; anotar o resultado (não há valor anterior medido).
  2. PR de preparação: migration com cron.schedule('fuxico-purge-cron-run-details', '17 3 * * *', $$delete from cron.job_run_details where end_time < now() - interval '14 days'$$) + supabase/voltas/<versão>/volta.sql com cron.unschedule.
  3. Aplicação pelo workflow 'Migrations de producao' (conferir, depois aplicar com o sim do dono).
  4. Leitura 2 dias depois: select min(start_time) > now() - interval '15 days' from cron.job_run_details;.
- **Escopo — NÃO fazer:** Não reescrever admin_ops_dashboard; não tirar o statement_timeout.
- **Arquivos/objetos esperados:** `supabase/migrations/<timestamp>_<slug>.sql` (novo), `supabase/voltas/<timestamp>_<slug>/volta.sql` (novo), `supabase/migrations/20261127230000_revoke_admin_system_health_score_exposure.sql`, `supabase/migrations/20261126020000_fix_admin_rpcs_service_context.sql`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] select count(*) from cron.job where jobname='fuxico-purge-cron-run-details'; → 1
  - [ ] select min(start_time) > now() - interval '15 days' from cron.job_run_details; → true
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Migration aplicada pelo fluxo oficial (id do run) e `volta.sql` na PR
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: SL-03, F-08 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** aplicar o `volta.sql` da própria PR; reverter a PR não desfaz o banco · **Se travar:** regra 11.

### E045 — Decidir se troca de IP no meio da sessão vira evento de segurança

- **Rastreio:** W3-11
- **Onda / ordem:** onda 2 · depois de E027 · paralelizável com E043, E044
- **Objetivo de negócio:** fica decidido o que o sistema faz quando a sessão muda de endereço.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D07
- **Contexto mínimo:** W3-11 (`WAVE3-SCENARIO-SIMULATIONS`): Não achei código que detecte troca de IP durante a sessão (nem no front, nem nas edges, nem em migration).
- **Escopo — fazer:**
  1. Leitura: select event_type, count(*) from security_events group by 1 order by 2 desc; para ver se existe algum tipo de evento de troca de IP gravado por gatilho fora do repo.
  2. Se não existir: decidir com o dono se entra (edge log-security-event comparando o IP da sessão ativa em active_sessions) ou se o cenário sai do ✅.
- **Escopo — NÃO fazer:** Não marcar ✅ sem arquivo:linha.
- **Arquivos/objetos esperados:** `supabase/functions/log-security-event/index.ts`.
- **Checklist de conclusão:**
  - [ ] consulta executada e resultado citado no documento
  - [ ] rg -n '^11\. ✅' docs/WAVE3-SCENARIO-SIMULATIONS.md -> 0 linhas se não houver prova
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: W3-11 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E046 — Verificar a onda 2 em produção: alerta crítico entregue, e-mail agendado enviado, descadastro respeitado e abertura do próprio remetente fora da conta

- **Rastreio:** todos os IDs das etapas da onda 2
- **Onda / ordem:** onda 2 · depois de E027–E045 · paralelizável com nenhuma
- **Objetivo de negócio:** a onda só fecha quando quem deve ser avisado é avisado, o que a tela agenda é enviado, e o rastreio conta só o que é abertura de verdade.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** IDs e evidências estão nas etapas desta onda.
- **Escopo — fazer:**
  1. Exercitar em produção, só leitura ou com registro de teste, os comportamentos do título.
  2. Anexar as evidências e listar o que ficou bloqueado e por qual decisão.
- **Escopo — NÃO fazer:** não corrigir o que reprovar: reabrir a etapa de origem.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] Etapas E027–E045: cada uma ✅ concluída ou ⛔ bloqueada com a decisão que falta
  - [ ] Uma evidência de produção por comportamento do título (consulta, chamada, run ou captura, com data)
  - [ ] Rotinas do último push da `main` com conclusão `success` ou a falha ligada a uma etapa aberta
  - [ ] Resultado registrado no plano + decisão de fluxo (abrir a próxima onda / reabrir Exxx)
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** não se aplica: só leitura · **Se travar:** regra 11.
