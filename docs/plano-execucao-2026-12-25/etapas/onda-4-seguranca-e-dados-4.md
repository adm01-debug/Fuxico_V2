# Onda 4: Acesso, segurança e dados pessoais — E099 a E106

Objetivo: ninguém entra ou age sem a autorização devida, e o tratamento de dado pessoal fica igual ao que a política promete. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

### E099 — Validar a entrada das funções administrativas e de simulação

- **Rastreio:** AF-02
- **Onda / ordem:** onda 4 · depois de E001 · paralelizável com E098, E102, E105
- **Objetivo de negócio:** corpo malformado recebe erro claro em vez de chegar à lógica da função.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** AF-02 (`AUDITORIA-FINAL`): Hoje são 36 de 53 com Zod/_shared/schemas (o doc diz 37 de 52). As 17 sem schema: ab-test-dispatch, admin-rpc, alert-dispatcher (…).
- **Escopo — fazer:**
  1. PR 1: admin-rpc - schema z.object({fn: z.string().min(1).max(80), args: z.record(z.unknown()).optional()}) em supabase/functions/admin-rpc/index.ts, mantendo a lista ALLOWED; 400 com details quando falhar.
  2. PR 2: dsar-export - schema z.object({action: z.enum(['refresh']).optional(), dsar_id: z.string().uuid().optional()}) em supabase/functions/dsar-export/index.ts; corpo vazio continua valendo como exportação nova.
  3. PR 3: simulate-tracking-e2e - schema com samples (1-50), spread_ms (500-120000), cleanup e include_dedup_test booleanos, substituindo os Math.min/Math.max manuais em supabase/functions/simulate-tracking-e2e/index.ts.
- **Escopo — NÃO fazer:** Não mudar a autorização nem o contrato de resposta dessas funções; deploy de edge só com o sim do dono.
- **Arquivos/objetos esperados:** `supabase/functions/admin-rpc/index.ts`, `supabase/functions/dsar-export/index.ts`, `supabase/functions/simulate-tracking-e2e/index.ts`.
- **Checklist de conclusão:**
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: parte desta etapa anotada em AF-02
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E100 — Validar a entrada das funções de conexão de e-mail e de consulta e centralizar os schemas

- **Rastreio:** AF-02, OW-V5.1, ADR2-03, SE-04, V7-06, V5-2, V1-S1
- **Onda / ordem:** onda 4 · depois de E099 · paralelizável com E102, E105
- **Objetivo de negócio:** as 5 funções que recebem dado de fora sem schema passam a validar.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `AUDITORIA-FINAL`, `OWASP-ASVS-L2-CHECKLIST`, `adr/002-edge-functions-architecture`, `SECURITY`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (AF-02) PR 4: gmail-auth - schema para os parâmetros de entrada das duas fases em supabase/functions/gmail-auth/index.ts.
  2. (AF-02) PR 5: mcp-query - schema z.object({sql: z.string().min(1).max(20000), limit: z.number().int().min(1).max(1000).default(100)}) em supabase/functions/mcp-query/index.ts.
  3. (AF-02) PR 6: mover os 5 schemas novos para supabase/functions/_shared/schemas.ts (padrão Common*Schema) e atualizar a contagem em docs/AUDITORIA-FINAL.md.
  4. (OW-V5.1) Validação de entrada com Zod em todas as edges: PR só de documento: atualizar a linha V5.1 com 36 de 53 e a regra de isenção.
  5. (SE-04) Validação Zod declarada como geral: PR só de documento: dizer '36 de 53; 12 isentas por não lerem corpo' até AF-02 entrar.
  6. (V7-06) Leitura: for d in supabase/functions/*/; do grep -qE "z\.object|_shared/schemas" $d/index.ts || echo $d; done → 17 nomes.
  7. (V1-S1) Edge functions sem tipagem: verificação só leitura do comando acima → 10 nomes; execução nas funções de servidor junto com V7-06.
- **Escopo — NÃO fazer:** Não mudar a autorização nem o contrato de resposta dessas funções; deploy de edge só com o sim do dono.
- **Arquivos/objetos esperados:** `supabase/functions/gmail-auth/index.ts`, `supabase/functions/mcp-query/index.ts`, `supabase/functions/_shared/schemas.ts`.
- **Checklist de conclusão:**
  - [ ] rg -l 'safeParse|\.parse\(' supabase/functions/{admin-rpc,dsar-export,simulate-tracking-e2e,gmail-auth,mcp-query}/index.ts | wc -l -> 5
  - [ ] para cada uma: deno test --allow-env --allow-net --allow-read supabase/functions/<fn>/index_test.ts -> ok (teste de corpo inválido devolve 400)
  - [ ] rg -n '37 das 52' docs/OWASP-ASVS-L2-CHECKLIST.md -> 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: IDs que esta etapa fecha → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E101 — Registrar por teste quais funções ficam isentas de schema

- **Rastreio:** AF-03, SF-03
- **Onda / ordem:** onda 4 · depois de E100 · paralelizável com E102–E104
- **Objetivo de negócio:** a lista de funções sem schema passa a ser uma decisão travada, não um esquecimento.
- **Tipo:** teste · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D32
- **Contexto mínimo:** AF-03 (`AUDITORIA-FINAL`): 12 das 17 sem Zod não leem corpo: cron/servidor (ab-test-dispatch, alert-dispatcher, cleanup-security-data, cold-archive-verifier (…). · SF-03 (`FUXICO-STATUS-FINAL-2026-01-10`): A lista do documento (check-rate-limit, log-security-event, totp, generate-followup, geo-lookup, get-config, get-tracking-stats (…).
- **Escopo — fazer:**
  1. (AF-03) PR único: criar supabase/functions/_shared/zod-coverage_test.ts que lista as pastas de função, exige import de zod/_shared/schemas em todas, menos numa lista nominal de isentas com o motivo de cada uma (as 12 acima).
  2. (AF-03) Atualizar docs/AUDITORIA-FINAL.md e docs/FUXICO-STATUS-FINAL-2026-01-10.md com a regra: isenta = não lê corpo nem query de negócio.
  3. (SF-03) PR só de documento: substituir a lista e o parágrafo 'As 15 sem Zod...' pela lista de 17 e pela divisão de AF-02 (5 precisam) e AF-03 (12 isentas).
- **Escopo — NÃO fazer:** Não adicionar schema vazio só para subir a contagem.
- **Arquivos/objetos esperados:** `docs/AUDITORIA-FINAL.md`, `docs/FUXICO-STATUS-FINAL-2026-01-10.md`, `supabase/functions/_shared/zod-coverage_test.ts` (novo).
- **Checklist de conclusão:**
  - [ ] deno test --allow-read supabase/functions/_shared/zod-coverage_test.ts -> ok
  - [ ] criar pasta de função de teste sem zod faz o teste falhar (conferir no PR e remover)
  - [ ] rg -n 'check-rate-limit, cleanup-security-data, log-security-event, totp' docs/FUXICO-STATUS-FINAL-2026-01-10.md -> 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: AF-03, SF-03 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E102 — Trocar o log solto pelo log estruturado nas funções públicas, de envio e de rotina

- **Rastreio:** AF-04
- **Onda / ordem:** onda 4 · depois de E001 · paralelizável com E099–E101
- **Objetivo de negócio:** erro de função passa a ser achado por campo, e não por texto solto.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** AF-04 (`AUDITORIA-FINAL`): Hoje 20 de 53 usam createLogger; 33 usam console.* ou nada. Tracking/públicas (11): track-pixel, track-link, track-beacon, track-document (…).
- **Escopo — fazer:**
  1. PR 1 (tracking/públicas, 11 funções): trocar console.* por createLogger('<fn>') em track-pixel, track-link, track-beacon, track-document, track-standalone-link, report-bounce, vote-poll, zapier-webhook, get-config, health-check, geo-lookup.
  2. PR 2 (envio, 5 funções): idem em send-batch-emails, send-mail-merge, send-mass-email, send-push-notification, verify-custom-domain.
  3. PR 3 (cron/malha, 8 funções): idem em ab-test-dispatch, cleanup-security-data, cold-archive-verifier, process-sequences, webhook-retry-worker, webhook-sequences, eventos-despachante, eventos-inbox; registrar início, total processado e erros por execução.
- **Escopo — NÃO fazer:** Não alterar regra de negócio nem resposta HTTP no mesmo PR; não logar segredo, token ou PII.
- **Arquivos/objetos esperados:** `supabase/functions/track-pixel/index.ts`, `supabase/functions/track-link/index.ts`, `supabase/functions/track-beacon/index.ts`.
- **Checklist de conclusão:**
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: parte desta etapa anotada em AF-04
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E103 — Trocar o log nas funções de login e admin, no intermediário e travar com teste

- **Rastreio:** AF-04, ADR2-04, SE-06
- **Onda / ordem:** onda 4 · depois de E102 · paralelizável com E101, E105
- **Objetivo de negócio:** nenhuma função volta a usar log solto sem o teste reprovar.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `AUDITORIA-FINAL`, `adr/002-edge-functions-architecture`, `SECURITY`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (AF-04) PR 4 (auth/admin, 9 funções): idem em admin-rpc, check-rate-limit, log-security-event, dsar-export, gmail-auth, refresh-stats, get-tracking-history, simulate-tracking-e2e, mcp-query; nunca logar corpo de SQL, token ou e-mail completo.
  2. (AF-04) PR 5: supabase/functions/_shared/security-middleware.ts usar createLogger no lugar de console.error (L37 e L62).
  3. (AF-04) PR 6: teste supabase/functions/_shared/logger-coverage_test.ts que falha se algum index.ts não importar _shared/logger.ts.
  4. (SE-06) Registro de todos os acessos (sucessos, IPs bloqueados, estouros de limite, falhas (…): PR só de documento: reescrever a seção Audit Logging com o que de fato é registrado e onde.
- **Escopo — NÃO fazer:** Não alterar regra de negócio nem resposta HTTP no mesmo PR; não logar segredo, token ou PII.
- **Arquivos/objetos esperados:** `supabase/functions/admin-rpc/index.ts`, `supabase/functions/check-rate-limit/index.ts`, `supabase/functions/log-security-event/index.ts`, `supabase/functions/_shared/logger-coverage_test.ts` (novo).
- **Checklist de conclusão:**
  - [ ] grep -LE 'createLogger' supabase/functions/*/index.ts | wc -l -> 0
  - [ ] rg -n 'console\.(log|error|warn)' supabase/functions --glob '*/index.ts' | wc -l -> 0
  - [ ] deno test --allow-read supabase/functions/_shared/logger-coverage_test.ts -> ok
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: AF-04, ADR2-04, SE-06 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E104 — Tirar detalhe interno das respostas de erro e mascarar dado sensível no log

- **Rastreio:** OW-V7.1, SE-05
- **Onda / ordem:** onda 4 · depois de E103 · paralelizável com E101
- **Objetivo de negócio:** resposta de erro e log param de carregar detalhe interno.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** OW-V7.1 (`OWASP-ASVS-L2-CHECKLIST`): sanitizeData existe (logger.ts:54-66), mas: (1) só 20 de 53 funções usam o logger (AF-04). · SE-05 (`SECURITY`): JWT: nenhuma função verifica na borda (53 com verify_jwt = false); a checagem é interna (SY-1.7).
- **Escopo — fazer:**
  1. (OW-V7.1) PR 1: supabase/functions/_shared/security-middleware.ts - resposta 500 do protectedHandler sem error.message (só código e trace id), log completo no servidor.
  2. (OW-V7.1) PR 2: supabase/functions/_shared/logger.ts - corrigir a chave apiKey e aplicar a máscara de forma recursiva (limite de profundidade 4); teste em logger_test.ts.
  3. (OW-V7.1) PR 3 (auth/admin): admin-rpc, refresh-stats, get-tracking-history, dsar-export - trocar error.message na resposta por código estável.
  4. (OW-V7.1) PR 4 (IA/notificação/webhook): generate-followup, suggest-subject, send-slack-notification, report-bounce - idem.
  5. (OW-V7.1) PR 5 (cron): ab-test-dispatch, cold-archive-verifier, process-sequences, webhook-retry-worker, alert-dispatcher - idem (resposta só vai para o cron, mas fica no log do pg_net).
  6. (OW-V7.1) PR só de documento: linha V7.1 passa a 🟡 até os PRs entrarem.
  7. (SE-05) PR 1: trocar new Response(JSON.stringify(...)) por secureJsonResponse/secureErrorResponse em admin-rpc, dsar-export, refresh-stats e get-tracking-history.
  8. (SE-05) PR 2: idem em ab-test-dispatch, cold-archive-verifier, process-sequences, process-scheduled-reports, webhook-retry-worker, webhook-sequences e mcp-query.
  9. (SE-05) PR só de documento: ajustar as duas frases do SECURITY.md.
- **Escopo — NÃO fazer:** Não remover o detalhe do log do servidor; só da resposta HTTP.
- **Arquivos/objetos esperados:** `supabase/functions/_shared/security-middleware.ts`, `supabase/functions/_shared/logger.ts`, `supabase/functions/admin-rpc/index.ts`.
- **Checklist de conclusão:**
  - [ ] rg -n 'error\.message' supabase/functions/_shared/security-middleware.ts -> 0 linhas
  - [ ] deno test supabase/functions/_shared/logger_test.ts -> ok
  - [ ] grep -lE 'JSON.stringify\(\{ ?error: ?(error|e)\.message' supabase/functions/*/index.ts | wc -l -> 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: OW-V7.1, SE-05 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E105 — Trocar conversão de tipo insegura por validação nos retornos do banco

- **Rastreio:** ADR6-02, ADR6-01, SF-02
- **Onda / ordem:** onda 4 · depois de E001 · paralelizável com E099, E100, E103
- **Objetivo de negócio:** dado fora do formato esperado é barrado na leitura, não na tela.
- **Tipo:** front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D36
- **Contexto mínimo:** fonte `adr/006-validation-strategy`, `FUXICO-STATUS-FINAL-2026-01-10`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (ADR6-02) Leitura: listar as 14 ocorrências e classificar (retorno de RPC, retorno de consulta, tipo gerado desatualizado).
  2. (ADR6-02) PR 1: retornos de RPC - validar com Zod (schemas em src/schemas) nas ocorrências dessa classe.
  3. (ADR6-02) PR 2: as demais - corrigir o tipo na origem (regenerar src/integrations/supabase/types.ts quando o tipo gerado estiver defasado).
  4. (ADR6-01) Decisão técnica: (a) manter duas fontes e criar teste de contrato que compara os campos dos schemas equivalentes; (b) gerar um lado a partir do outro.
  5. (ADR6-01) PR (opção a): src/__tests__/schemas/contract.test.ts comparando src/schemas/tracking.ts com CommonTrackingSchema (campos e obrigatoriedade).
  6. (ADR6-01) PR só de documento: atualizar o ADR com a decisão.
  7. (SF-02) Decisão do dono/tech lead; se a resposta for 'não criar', registrar a decisão em uma linha no documento e encerrar.
- **Escopo — NÃO fazer:** Não silenciar com 'any'.
- **Arquivos/objetos esperados:** `src/integrations/supabase/types.ts`, `src/schemas/tracking.ts`, `src/__tests__/schemas/contract.test.ts` (novo).
- **Checklist de conclusão:**
  - [ ] rg -n 'types.ts' docs/FUXICO-STATUS-FINAL-2026-01-10.md mostra a decisão registrada
  - [ ] npx vitest run src/__tests__/schemas/contract.test.ts -> passa
  - [ ] grep -rn 'as unknown as' src --include=*.ts --include=*.tsx | grep -v __tests__ | wc -l -> <= 3
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: SF-02, ADR6-01, ADR6-02 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E106 — Verificar a onda 4 em produção: função sem autorização fechada, admin com segundo fator, limites de requisição e regras de dados pessoais

- **Rastreio:** todos os IDs das etapas da onda 4
- **Onda / ordem:** onda 4 · depois de E071–E105 · paralelizável com nenhuma
- **Objetivo de negócio:** a onda só fecha quando ninguém entra ou age sem a autorização devida, e o tratamento de dado pessoal fica igual ao que a política promete.
- **Tipo:** verificação · **Risco:** R0 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** IDs e evidências estão nas etapas desta onda.
- **Escopo — fazer:**
  1. Exercitar em produção, só leitura ou com registro de teste, os comportamentos do título.
  2. Anexar as evidências e listar o que ficou bloqueado e por qual decisão.
- **Escopo — NÃO fazer:** não corrigir o que reprovar: reabrir a etapa de origem.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] Etapas E071–E105: cada uma ✅ concluída ou ⛔ bloqueada com a decisão que falta
  - [ ] Uma evidência de produção por comportamento do título (consulta, chamada, run ou captura, com data)
  - [ ] Rotinas do último push da `main` com conclusão `success` ou a falha ligada a uma etapa aberta
  - [ ] Resultado registrado no plano + decisão de fluxo (abrir a próxima onda / reabrir Exxx)
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** não se aplica: só leitura · **Se travar:** regra 11.
