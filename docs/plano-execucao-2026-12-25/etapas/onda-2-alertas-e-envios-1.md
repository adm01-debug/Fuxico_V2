# Onda 2: Alertas e e-mails que não chegam — E027 a E036

Objetivo: quem deve ser avisado é avisado, o que a tela agenda é enviado, e o rastreio conta só o que é abertura de verdade. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

Dependências entre as etapas desta onda e das anteriores:

```mermaid
graph LR
  E004 --> E027 & E029 & E031 & E044
  E009 --> E028
  E027 --> E028 & E045
  E029 --> E030
  E031 --> E032
  E003 --> E033 & E042 & E043
  E033 --> E034
  E032 --> E035
  E034 --> E035
  E005 --> E036
  E001 --> E037 & E041
  E037 --> E038 & E040
  E038 --> E039
  E014 --> E043 & E044
  subgraph fim [verificação da onda]
    E046
  end
```

### E027 — Escolher o canal dos alertas críticos e preparar o despachante para ele

- **Rastreio:** F-07, RD-06, E3-07, SL-05, RB-05, SY-7.MON, I6-03
- **Onda / ordem:** onda 2 · depois de E004 · paralelizável com E029–E031
- **Objetivo de negócio:** evento grave de segurança deixa de ser gravado como "pulado" sem ninguém ver.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D07
- **Contexto mínimo:** F-07 (`AUDITORIA-BACKEND-SR-2026-07`): Escolher o canal e configurá-lo. O dispatcher de 5 em 5 minutos só fala Slack e não tem o secret. · Fecham junto: RD-06, E3-07, SL-05, RB-05, SY-7.MON, I6-03.
- **Escopo — fazer:**
  1. Leitura no banco: select channel, status, count(*) from public.alert_dispatch_log group by 1,2 order by 1,2; esperado (28/11): slack/skipped ≥ 364, in_app/sent ≥ 5, slack/sent = 0. E: select count(*) from public.security_events where severity in ('high','critical') and created_at > now() - interval '30 days'; (28/11: 107).
  2. Decisão do dono sobre o canal (a, b ou c).
  3. PR edge (vale para qualquer canal): em supabase/functions/alert-dispatcher/index.ts tirar o metadata do texto (:39) e criar index_test.ts cobrindo: sem secret → 'skipped'; webhook 200 → 'sent'; webhook 500 → 'failed'.
- **Escopo — NÃO fazer:** Não colar a URL do webhook em PR, log ou documento; não reenviar o passivo de 364 eventos.
- **Arquivos/objetos esperados:** `supabase/functions/alert-dispatcher/index.ts`, `supabase/migrations/20261126030000_fix_cron_functions.sql`, `SCORECARD_22_DIMENSIONS.md`.
- **Checklist de conclusão:**
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: SY-7.MON, E3-07, I6-03, RD-06, SL-05, RB-05 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E028 — Ligar o canal escolhido e provar a entrega de um alerta em 24 horas

- **Rastreio:** F-07, AR-08
- **Onda / ordem:** onda 2 · depois de E009, E027 · paralelizável com E029–E031
- **Objetivo de negócio:** o dono recebe o primeiro alerta real pelo canal que escolheu.
- **Tipo:** segredo · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D07
- **Contexto mínimo:** F-07 (`AUDITORIA-BACKEND-SR-2026-07`): Escolher o canal e configurá-lo. O dispatcher de 5 em 5 minutos só fala Slack e não tem o secret. · Fecham junto: AR-08.
- **Escopo — fazer:**
  1. Se (a): o dono cria o Incoming Webhook e grava o secret ALERT_SLACK_WEBHOOK_URL no projeto (o agente não vê o valor); conferir só pelo nome com supabase secrets list.
  2. Se (b): PR com migration + supabase/voltas/<versão>/volta.sql que reagenda dispatch_critical_alerts_daily para '*/15 * * * *' e desagenda fuxico-dispatch-alerts; aplicar pelo workflow 'Migrations de producao' com aprovação.
  3. Verificação de entrega 24 h depois e PR docs corrigindo docs/AUDITORIA-BACKEND-SR-2026-07.md:18 e docs/ARCHITECTURE.md:71: select status, count(*) from public.alert_dispatch_log where dispatched_at > now() - interval '24 hours' group by channel, status;.
- **Escopo — NÃO fazer:** Não colar a URL do webhook em PR, log ou documento; não reenviar o passivo de 364 eventos.
- **Arquivos/objetos esperados:** `docs/AUDITORIA-BACKEND-SR-2026-07.md`, `docs/ARCHITECTURE.md`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] supabase secrets list | rg -c '^ *ALERT_SLACK_WEBHOOK_URL' → 1 (se canal a)
  - [ ] select count(*) from public.alert_dispatch_log where channel='slack' and status='skipped' and dispatched_at > now() - interval '24 hours'; → 0
  - [ ] select count(*) from public.alert_dispatch_log where status='sent' and dispatched_at > now() - interval '24 hours'; → ≥ 1 havendo evento high no período
  - [ ] Ajuste aplicado e lido depois, com data (segredo: só o nome)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: F-07, AR-08 → resolvido
- **Evidência a anexar:** leitura antes e depois, com data, sem valor · **Rollback:** manter a credencial anterior válida até provar a nova · **Se travar:** regra 11.

### E029 — Alinhar a gravidade dos eventos de segurança nas funções de servidor

- **Rastreio:** F-06
- **Onda / ordem:** onda 2 · depois de E004 · paralelizável com E027, E028, E031
- **Objetivo de negócio:** eventos de segurança param de ser recusados pelo banco por valor fora da lista.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** F-06 (`AUDITORIA-BACKEND-SR-2026-07`): O schema Zod do front foi corrigido, mas escritores e leitores continuam usando 'warning'/'error', que o CHECK do banco não aceita.
- **Escopo — fazer:**
  1. Leitura no banco: select severity, count(*) from public.security_events where created_at > now() - interval '30 days' group by 1 order by 1; esperado: só info/low/medium/high/critical (28/11: high 107, medium 32).
  2. PR edge log-security-event: em supabase/functions/log-security-event/index.ts:13 aceitar o domínio do banco e converter os nomes antigos (warning→medium, error→high, success→info) antes do RPC em :63-71; criar index_test.ts (a pasta só tem index.ts).
  3. PR edge totp: trocar 'warning' por 'medium' em supabase/functions/totp/index.ts:359 e :419.
  4. PR edge check-rate-limit: trocar '_severity: warning' por 'medium' em supabase/functions/check-rate-limit/index.ts:149.
- **Escopo — NÃO fazer:** Não afrouxar o CHECK do banco para aceitar 'warning'; não confundir com notification_history.severity, que tem outro domínio (warning/error).
- **Arquivos/objetos esperados:** `supabase/functions/log-security-event/index.ts`, `supabase/functions/totp/index.ts`, `supabase/functions/check-rate-limit/index.ts`.
- **Checklist de conclusão:**
  - [ ] `rg -n "severity: .warning.|_severity: .warning." supabase/functions` → 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: parte desta etapa anotada em F-06
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E030 — Alinhar a gravidade dos eventos nas telas e corrigir o documento que dá o caso como resolvido

- **Rastreio:** F-06
- **Onda / ordem:** onda 2 · depois de E029 · paralelizável com E027, E028, E032
- **Objetivo de negócio:** a lista de alertas de segurança mostra todos os eventos graves.
- **Tipo:** front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** F-06 (`AUDITORIA-BACKEND-SR-2026-07`): O schema Zod do front foi corrigido, mas escritores e leitores continuam usando 'warning'/'error', que o CHECK do banco não aceita.
- **Escopo — fazer:**
  1. PR front: MFASettingsPanel.tsx:169 → 'medium'; SecurityAlertsList.tsx:28 → ['medium','high','critical'] e o case de :51; SecurityOverviewCards.tsx:49 → .in('severity', ['medium','high','critical']); SecurityEventsList.tsx:76-90 e :150-151 → cores pelo domínio novo; teste de componente para SecurityAlertsList.
  2. PR docs: corrigir docs/AUDITORIA-BACKEND-SR-2026-07.md:44-48 (o enum não cobre 'warning'; o que foi corrigido foi só o schema Zod).
- **Escopo — NÃO fazer:** Não afrouxar o CHECK do banco para aceitar 'warning'; não confundir com notification_history.severity, que tem outro domínio (warning/error).
- **Arquivos/objetos esperados:** `src/features/security/components/MFASettingsPanel.tsx`, `src/features/security/components/SecurityAlertsList.tsx`, `src/features/security/components/SecurityOverviewCards.tsx`.
- **Checklist de conclusão:**
  - [ ] rg -n "'warning'|\"warning\"" supabase/functions/totp supabase/functions/check-rate-limit supabase/functions/log-security-event/index.ts src/features/security/components/MFASettingsPanel.tsx src/features/security/components/SecurityAlertsList.tsx src/features/security/components/SecurityOverviewCards.tsx → hoje 8 linhas; depois 0 (fora o mapa de conversão da edge)
  - [ ] deno test supabase/functions/log-security-event/index_test.ts → passa
  - [ ] npx vitest run src/features/security → passa
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: F-06 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E031 — Parar de marcar como enviado o e-mail de sequência que ninguém enviou

- **Rastreio:** RD-08
- **Onda / ordem:** onda 2 · depois de E004 · paralelizável com E027–E029
- **Objetivo de negócio:** a tela para de mostrar "enviado" para mensagem que nunca saiu.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** RD-08 (`agentes/regras-dominio`): Lido hoje: send-batch-emails, send-mail-merge e send-mass-email só gravam em email_batches, mail_merge_jobs e mass_email_campaigns.
- **Escopo — fazer:**
  1. Leitura: conferir se a extensão Chrome envia pelo Gmail do usuário o que está nas filas (rg -n 'mail_merge_jobs|scheduled_emails|sequence_step_executions' chrome-extension src) e registrar a resposta.
  2. PR 1 (independente da decisão): process-sequences e webhook-sequences deixam de marcar 'sent' quando nada foi enviado (status 'queued').
  3. PR 2: src/components/dashboard/SequencesTab.tsx - tirar o botão que chama process-sequences ou trocá-lo por uma edge autenticada de 'processar as minhas sequências'.
- **Escopo — NÃO fazer:** não ligar envio real nesta etapa.
- **Arquivos/objetos esperados:** `supabase/functions/process-sequences/index.ts`, `supabase/functions/webhook-sequences/index.ts`, `src/components/dashboard/SequencesTab.tsx`.
- **Checklist de conclusão:**
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: parte desta etapa anotada em RD-08
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E032 — Decidir quem envia os e-mails de sequência, campanha e agendamento

- **Rastreio:** RD-08, BP-S7-AG
- **Onda / ordem:** onda 2 · depois de E031 · paralelizável com E030, E033, E036
- **Objetivo de negócio:** define-se por onde o e-mail sai e em nome de quem, antes de construir o envio.
- **Tipo:** verificação · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D08
- **Contexto mínimo:** RD-08 (`agentes/regras-dominio`): Lido hoje: send-batch-emails, send-mail-merge e send-mass-email só gravam em email_batches, mail_merge_jobs e mass_email_campaigns. · BP-S7-AG (`SISTEMA-FUNCIONALIDADES-BLUEPRINT`): O blueprint anuncia "processamento automático por process-scheduled-emails (cron)". Essa função não existe.
- **Escopo — fazer:**
  1. (RD-08) Decisão do dono (arquitetura e custo): quem envia - Gmail do vendedor pela API (o OAuth do Gmail já pede só leitura) ou provedor transacional; e em nome de quem.
  2. (BP-S7-AG) Leitura: select jobname, schedule, command from cron.job where command ilike '%scheduled_emails%' or command ilike '%process-scheduled%' → esperado ≥1 linha se houver processador.
  3. (BP-S7-AG) Leitura: select status, count(*) from public.scheduled_emails group by 1 → se houver pending com scheduled_at no passado, confirma o defeito.
  4. (BP-S7-AG) Se confirmado: levar ao dono a escolha (construir nas funções de servidor ou esconder a aba em DashboardSidebar.tsx).
  5. (BP-S7-AG) PR só de docs: corrigir l.183 e l.419-427 do blueprint com o estado real.
- **Escopo — NÃO fazer:** Não ligar envio real sem a decisão do dono e sem o guarda de descadastro (RD-04).
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] select count(*) from public.scheduled_emails where status='pending' and scheduled_at < now() - interval '1 hour' → 0
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir / fechar item)
  - [ ] Matriz: BP-S7-AG → resolvido
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** parar e voltar ao estado anterior registrado · **Se travar:** regra 11.

### E033 — Criar o guarda de descadastro e usá-lo nos envios em lote

- **Rastreio:** RD-04
- **Onda / ordem:** onda 2 · depois de E003 · paralelizável com E032, E036, E037
- **Objetivo de negócio:** quem pediu descadastro deixa de entrar em lote de envio (LGPD).
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** RD-04 (`agentes/regras-dominio`): Nenhum caminho consulta a lista: a tabela unsubscribed_emails só é lida e gravada pela própria função unsubscribe.
- **Escopo — fazer:**
  1. PR 1: criar supabase/functions/_shared/unsubscribe-guard.ts com filterUnsubscribed(supabase, userId, emails) (uma consulta com .in) e teste.
  2. PR 2: usar o guarda em send-batch-emails, send-mail-merge e send-mass-email (remover os descadastrados antes de gravar e devolver a contagem de ignorados).
- **Escopo — NÃO fazer:** Não apagar inscrições; não ligar envio real neste item.
- **Arquivos/objetos esperados:** `supabase/functions/send-batch-emails/index.ts`, `supabase/functions/send-mail-merge/index.ts`, `supabase/functions/send-mass-email/index.ts`, `supabase/functions/_shared/unsubscribe-guard.ts` (novo).
- **Checklist de conclusão:**
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: parte desta etapa anotada em RD-04
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E034 — Usar o guarda de descadastro nas sequências e no teste A/B e travar regressão com teste

- **Rastreio:** RD-04, W3-106
- **Onda / ordem:** onda 2 · depois de E033 · paralelizável com E036–E038
- **Objetivo de negócio:** nenhum caminho de envio ignora a lista de descadastro.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** RD-04 (`agentes/regras-dominio`): Nenhum caminho consulta a lista: a tabela unsubscribed_emails só é lida e gravada pela própria função unsubscribe. · W3-106 (`WAVE3-SCENARIO-SIMULATIONS`): A referência é a uma memória do Lovable que não existe no repositório; os 10 cenários estão ✅ sem nenhum arquivo citado.
- **Escopo — fazer:**
  1. (RD-04) PR 3: usar o guarda em process-sequences e webhook-sequences (inscrição de descadastrado vira 'unsubscribed' em vez de avançar o passo).
  2. (RD-04) PR 4: usar o guarda em ab-test-dispatch antes de montar a audiência.
  3. (RD-04) Leitura: select count(*) from sequence_enrollments e join unsubscribed_emails u on lower(u.email)=lower(e.contact_email) where e.status='active'; para medir quantos descadastrados estão ativos hoje.
  4. (RD-04) Teste supabase/functions/_shared/unsubscribe-coverage_test.ts que falha se uma função que grava em tracked_emails, scheduled_emails, mail_merge_jobs ou email_batches não importar o guarda.
  5. (W3-106) PR só de documento: abrir os cenários 106-115 um por linha (acesso, correção, exclusão, portabilidade, consentimento, descadastro, retenção, registro, incidente, encarregado), cada um com arquivo:linha ou 'sem prova'.
- **Escopo — NÃO fazer:** Não apagar inscrições; não ligar envio real neste item.
- **Arquivos/objetos esperados:** `supabase/functions/process-sequences/index.ts`, `supabase/functions/webhook-sequences/index.ts`, `supabase/functions/ab-test-dispatch/index.ts`, `supabase/functions/_shared/unsubscribe-coverage_test.ts` (novo).
- **Checklist de conclusão:**
  - [ ] rg -n 'mem://' docs/WAVE3-SCENARIO-SIMULATIONS.md -> 0 linhas
  - [ ] rg -l 'unsubscribe-guard' supabase/functions/*/index.ts | wc -l -> 6
  - [ ] deno test supabase/functions/_shared/unsubscribe-guard_test.ts -> ok
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: W3-106, RD-04 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E035 — Construir o envio real das filas, com descadastro, limite por usuário e registro

- **Rastreio:** RD-08, SY-9.HTML
- **Onda / ordem:** onda 2 · depois de E032, E034 · paralelizável com E037–E039
- **Objetivo de negócio:** sequências, campanhas e mala direta passam a sair de fato.
- **Tipo:** edge · **Risco:** R3 · **Esforço:** G · **Aprovação humana:** sim
- **Decisão pendente:** D08
- **Contexto mínimo:** RD-08 (`agentes/regras-dominio`): Lido hoje: send-batch-emails, send-mail-merge e send-mass-email só gravam em email_batches, mail_merge_jobs e mass_email_campaigns. · SY-9.HTML (`SYSTEM_AUDIT`): send-batch-emails sanitiza (index.ts:12). send-mass-email tem só o comentário 'Sanitize HTML' (index.ts:47): o htmlBody é validado e (…).
- **Escopo — fazer:**
  1. (RD-08) PR 3 (depois da decisão): worker de envio que consome as filas com o guarda de descadastro (RD-04), limite por usuário e registro em email_audit_logs.
  2. (SY-9.HTML) PR 1: supabase/functions/send-mail-merge/index.ts - passar rawBody por sanitizeEmailHtml antes de injectTracking; teste em index_test.ts.
  3. (SY-9.HTML) PR 2: supabase/functions/send-mass-email/index.ts - decidir com o dono o que a função deve fazer com htmlBody (hoje descarta) e sanitizar no ponto em que for gravado; remover o comentário enganoso.
  4. (SY-9.HTML) PR só de documento: corrigir a linha do Round 3.
- **Escopo — NÃO fazer:** Não ligar envio real sem a decisão do dono e sem o guarda de descadastro (RD-04).
- **Arquivos/objetos esperados:** `supabase/functions/send-mail-merge/index.ts`, `supabase/functions/send-mass-email/index.ts`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] E-mail de teste de uma sequência chega à caixa de destino e gera linha em `email_audit_logs`
  - [ ] Destinatário descadastrado na mesma leva: 0 envios
  - [ ] rg -n 'sanitizeEmailHtml' supabase/functions/send-mail-merge/index.ts -> >= 1
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: SY-9.HTML, RD-08 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E036 — Decidir o fornecedor das funções de IA e alinhar código e documento

- **Rastreio:** RD-07, RB-11
- **Onda / ordem:** onda 2 · depois de E005 · paralelizável com E032–E034
- **Objetivo de negócio:** sugestão de assunto e de retorno passam a funcionar ou saem da tela, em vez de falhar caladas.
- **Tipo:** edge · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D14
- **Contexto mínimo:** RD-07 (`agentes/regras-dominio`): generate-followup (index.ts:51-55) e suggest-subject (index.ts:73-77) leem LOVABLE_API_KEY e chamam o gateway de IA da Lovable. · RB-11 (`RUNBOOK`): Corrigir: LOVABLE_API_KEY é lida por generate-followup e suggest-subject (sem ela as duas devolvem erro).
- **Escopo — fazer:**
  1. (RD-07) Decisão do dono (custo e fornecedor): manter o gateway da Lovable, trocar por outro provedor de IA, ou desligar o recurso.
  2. (RD-07) PR conforme a decisão: (a) trocar o provedor nas duas funções mantendo _shared/llm-sanitizer.ts; ou (b) esconder o botão em AIFollowUpDialog atrás de feature flag e apagar suggest-subject (sem uso).
  3. (RD-07) PR só de documento: corrigir docs/RUNBOOK.md:101-103 ('removidos do código' é falso para LOVABLE_API_KEY) e a seção de IA de docs/agentes/regras-dominio.md.
  4. (RB-11) PR de documentação em docs/RUNBOOK.md:101-103.
- **Escopo — NÃO fazer:** Não remover o sanitizador de entrada da IA; secret e custo novo só com o sim do dono.
- **Arquivos/objetos esperados:** `supabase/functions/_shared/llm-sanitizer.ts`, `supabase/functions/suggest-subject/index.ts`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] supabase secrets list -> resultado registrado no RUNBOOK
  - [ ] rg -n 'LOVABLE_API_KEY' supabase/functions -> 0 linhas se trocar de provedor, ou RUNBOOK coerente se mantiver
  - [ ] chamada autenticada a generate-followup em preview -> 200
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: RD-07, RB-11 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.
