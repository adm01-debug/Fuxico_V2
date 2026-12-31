# Onda 4: Acesso, segurança e dados pessoais — E091 a E098

Objetivo: ninguém entra ou age sem a autorização devida, e o tratamento de dado pessoal fica igual ao que a política promete. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

### E091 — Passar a política de conteúdo do site de relatório para bloqueio

- **Rastreio:** OW-V9.1, SY-7.CSP, AR-07
- **Onda / ordem:** onda 4 · depois de E006 · paralelizável com E089, E090, E093
- **Objetivo de negócio:** o navegador passa a barrar script não autorizado no site, não só a registrar.
- **Tipo:** config · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** fonte `OWASP-ASVS-L2-CHECKLIST`, `SYSTEM_AUDIT`, `ARCHITECTURE`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (OW-V9.1) Verificação: abrir o site publicado com o console e listar violações da CSP em modo relatório nas 20 páginas (ou ler o endpoint de report, se configurado).
  2. (OW-V9.1) PR 1: ajustar a política em vercel.json até zerar violações legítimas (hash do script de tema do index.html:59, domínios do Supabase, Sentry e fontes).
  3. (OW-V9.1) PR 2 (sim do dono): trocar a chave para Content-Security-Policy em vercel.json; validar no preview antes de produção.
  4. (OW-V9.1) PR só de documento: atualizar a linha V9.1.
  5. (AR-07) PR docs: em docs/ARCHITECTURE.md:64-65 trocar por 'CORS restrito a APP_URL, exceto o pixel publico (track-pixel); CSP: script-src sem unsafe-inline, style-src com unsafe-inline, e na Vercel em modo Report-Only'.
- **Escopo — NÃO fazer:** Não usar unsafe-inline para script; não publicar em produção sem passar pelo preview (deploy da Vercel está bloqueado hoje).
- **Arquivos/objetos esperados:** `vercel.json`, `index.html`, `supabase/functions/track-pixel/index.ts`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] rg -n 'Content-Security-Policy-Report-Only' vercel.json -> 0 linhas
  - [ ] curl -sI https://fuxico-v2.vercel.app/ | grep -ci '^content-security-policy:' -> 1
  - [ ] npx playwright test e2e/critical-flows.spec.ts no preview -> passa sem erro de CSP no console
  - [ ] Ajuste aplicado e lido depois, com data (segredo: só o nome)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: OW-V9.1, SY-7.CSP, AR-07 → resolvido
- **Evidência a anexar:** leitura antes e depois, com data · **Rollback:** voltar ao valor anterior registrado · **Se travar:** regra 11.

### E092 — Classificar as colunas com credencial e decidir o cofre

- **Rastreio:** OW-V8.1
- **Onda / ordem:** onda 4 · depois de E003 · paralelizável com nenhuma
- **Objetivo de negócio:** sabe-se quais credenciais de integração estão em texto e para onde vão.
- **Tipo:** verificação · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D33
- **Contexto mínimo:** OW-V8.1: detalhe só no item da fonte e no relato ao dono; reconfirmar antes de mexer.
- **Escopo — fazer:**
  1. Leitura: select table_name, column_name from information_schema.columns where table_schema='public' and column_name ~* '(token|secret|password|api_key|refresh)' order by 1,2; classificar cada coluna em cifrada / hash / texto.
  2. Decisão do dono sobre o método (Supabase Vault ou pgcrypto com chave fora do banco) e a ordem das colunas.
- **Escopo — NÃO fazer:** não corrigir o que reprovar: reabrir a etapa de origem.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir / fechar item)
  - [ ] Matriz: parte desta etapa anotada em OW-V8.1
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** parar e voltar ao estado anterior registrado · **Se travar:** regra 11.

### E093 — Mover as credenciais de integração para o cofre, uma tabela por vez

- **Rastreio:** OW-V8.1
- **Onda / ordem:** onda 4 · depois de E014, E092 · paralelizável com E091, E094, E097
- **Objetivo de negócio:** credencial de integração deixa de ficar legível no banco.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** G · **Aprovação humana:** sim
- **Decisão pendente:** D33
- **Contexto mínimo:** OW-V8.1: detalhe só no item da fonte e no relato ao dono; reconfirmar antes de mexer.
- **Escopo — fazer:**
  1. PR de preparação por tabela: migration que cria coluna cifrada + função de leitura restrita + volta em supabase/voltas/ (sem apagar a coluna antiga).
  2. Aplicação em produção pelo workflow migrations-producao.yml, uma tabela por vez, com o sim do dono.
  3. PR de limpeza: trocar o código que lê a coluna antiga e, depois de validado, remover a coluna antiga (outra migration com volta).
- **Escopo — NÃO fazer:** nada além dos itens do rastreio; não refatorar o que funciona.
- **Arquivos/objetos esperados:** `supabase/migrations/<timestamp>_<slug>.sql` (novo), `supabase/voltas/<timestamp>_<slug>/volta.sql` (novo), `.github/workflows/migrations-producao.yml`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Migration aplicada pelo fluxo oficial (id do run) e `volta.sql` na PR
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: OW-V8.1 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** aplicar o `volta.sql` da própria PR; reverter a PR não desfaz o banco · **Se travar:** regra 11.

### E094 — Reduzir as origens aceitas pelas funções aos endereços do Fuxico

- **Rastreio:** ADR2-02, RD-11
- **Onda / ordem:** onda 4 · depois de E001 · paralelizável com E093, E095, E096
- **Objetivo de negócio:** as funções param de aceitar chamadas de endereços herdados de outra plataforma.
- **Tipo:** edge · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D32
- **Contexto mínimo:** ADR2-02 (`adr/002-edge-functions-architecture`): O suporte genérico a chrome-extension:// saiu (a extensão entra pela origem mail.google.com, cors.ts:16). · RD-11 (`agentes/regras-dominio`): Rotas: faltam as públicas /sign/:token e /poll/:id (App.tsx:94-95). Herança: o painel da extensão já não é fuxico.lovable.app e sim (…).
- **Escopo — fazer:**
  1. (ADR2-02) Decisão técnica: reduzir a lista a fuxico-v2.vercel.app, previews fuxico-v2-*.vercel.app, mail.google.com e localhost só quando ENVIRONMENT != production.
  2. (ADR2-02) PR: supabase/functions/_shared/cors.ts com a lista reduzida + cors_test.ts (AF-10); atualizar o ADR.
  3. (RD-11) PR só de documento: completar as rotas e corrigir o endereço do painel.
  4. (RD-11) Decisão técnica (R2, PR separado): remover os padrões lovable.app/lovable.dev e a origem fuxico.lovable.app de supabase/functions/_shared/cors.ts depois de confirmar que ninguém usa mais o preview da Lovable.
- **Escopo — NÃO fazer:** Não remover mail.google.com (quebra a extensão).
- **Arquivos/objetos esperados:** `supabase/functions/_shared/cors.ts`, `src/App.tsx`, `chrome-extension/config.js`.
- **Checklist de conclusão:**
  - [ ] rg -n 'fuxico.lovable.app' docs/agentes/regras-dominio.md -> 0 linhas
  - [ ] rg -c 'sign/:token' docs/agentes/regras-dominio.md -> 1
  - [ ] rg -n 'lovable|supabase\\.co' supabase/functions/_shared/cors.ts -> 0 linhas
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Função publicada (run `Deploy` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: RD-11, ADR2-02 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR; o push seguinte republica a versão anterior da função · **Se travar:** regra 11.

### E095 — Dar regra de exclusão às referências a usuário que estão sem ela

- **Rastreio:** SY-3.2, DX-03
- **Onda / ordem:** onda 4 · depois de E003, E014 · paralelizável com E094, E097, E098
- **Objetivo de negócio:** apagar um usuário deixa de falhar ou de deixar linha órfã.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** SY-3.2 (`SYSTEM_AUDIT`): A migration de 26/03 recria com ON DELETE SET NULL as FKs de entity_versions.changed_by, fraud_alerts.resolved_by e geo_whitelist.added_by. · DX-03 (`DATABASE_EXCELLENCE_10_10`): Medir a cobertura de índice por chave estrangeira e, se faltar, criar os índices.
- **Escopo — fazer:**
  1. (SY-3.2) Leitura: select conname, confdeltype from pg_constraint where conrelid='public.password_reset_requests'::regclass and contype='f'; e select count(*) from password_reset_requests r where reviewed_by is not null and not exists (select 1 from auth.users u where u.id=r.reviewed_by);.
  2. (SY-3.2) PR de preparação: migration + volta adicionando FK reviewed_by -> auth.users(id) ON DELETE SET NULL (NOT VALID + VALIDATE).
  3. (SY-3.2) Aplicação pelo workflow migrations-producao.yml (sim do dono).
  4. (DX-03) Se vierem linhas: PR de preparação com migration (CREATE INDEX IF NOT EXISTS por FK listada) + supabase/voltas/<versão>/volta.sql.
  5. (DX-03) Aplicação pelo workflow 'Migrations de producao' com o sim do dono.
- **Escopo — NÃO fazer:** Não aplicar sem conferir órfãos antes.
- **Arquivos/objetos esperados:** `supabase/migrations/<timestamp>_<slug>.sql` (novo), `supabase/voltas/<timestamp>_<slug>/volta.sql` (novo), `.github/workflows/migrations-producao.yml`, `supabase/migrations/20260326000001_security_audit_fixes.sql`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] select count(*) from pg_constraint where conrelid='public.password_reset_requests'::regclass and contype='f' and conname ilike '%reviewed_by%'; -> 1
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Migration aplicada pelo fluxo oficial (id do run) e `volta.sql` na PR
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: SY-3.2 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** aplicar o `volta.sql` da própria PR; reverter a PR não desfaz o banco · **Se travar:** regra 11.

### E096 — Corrigir as regras de valor que contradizem o dado real e criar as que faltam

- **Rastreio:** SY-3.3, W3-58
- **Onda / ordem:** onda 4 · depois de E003, E014 · paralelizável com E094, E097, E098
- **Objetivo de negócio:** o banco recusa valor inválido nas colunas de preferência e para de recusar valor legítimo.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D32
- **Contexto mínimo:** SY-3.3 (`SYSTEM_AUDIT`): Feitas: sequence_steps (delay_days e delay_hours >= 0) e bounce_alerts.bounce_rate. · W3-58 (`WAVE3-SCENARIO-SIMULATIONS`): Não achei índice ou constraint única ligada a lembretes nas migrations (busca por nome). Pode existir com outro nome; só o banco confirma.
- **Escopo — fazer:**
  1. (SY-3.3) Leitura: select conname, pg_get_constraintdef(oid) from pg_constraint where conrelid='public.bounce_alerts'::regclass and contype='c'; e select min(bounce_rate), max(bounce_rate) from bounce_alerts;.
  2. (SY-3.3) PR de preparação 1: migration + volta removendo a regra de faixa que contradiz o dado real de bounce_alerts.
  3. (SY-3.3) PR de preparação 2: migration + volta com CHECK em user_preferences.email_digest_frequency (valores distintos lidos por select distinct) - NOT VALID + VALIDATE.
  4. (SY-3.3) Decisão: scheduled_at no passado deve ser barrado no banco? (reagendamento de atrasados pode precisar gravar passado).
  5. (SY-3.3) Aplicação das migrations pelo workflow (sim do dono).
  6. (W3-58) Se vazio: PR de preparação com migration + volta criando o índice único (R3, aplicação com o sim do dono).
- **Escopo — NÃO fazer:** Não criar CHECK que os dados atuais violam.
- **Arquivos/objetos esperados:** `supabase/migrations/<timestamp>_<slug>.sql` (novo), `supabase/voltas/<timestamp>_<slug>/volta.sql` (novo), `supabase/migrations/20260326000001_security_audit_fixes.sql`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] consulta -> >= 1 linha
  - [ ] consulta do passo 1 -> uma única regra de faixa para bounce_rate
  - [ ] select count(*) from pg_constraint where conrelid='public.user_preferences'::regclass and contype='c' and pg_get_constraintdef(oid) ilike '%email_digest_frequency%'; -> 1
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Migration aplicada pelo fluxo oficial (id do run) e `volta.sql` na PR
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: W3-58, SY-3.3 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** aplicar o `volta.sql` da própria PR; reverter a PR não desfaz o banco · **Se travar:** regra 11.

### E097 — Definir o e-mail oficial de contato, de segurança e do encarregado de dados e trocar nos arquivos

- **Rastreio:** SE-02, TS-02, CT-05, ADR7-10
- **Onda / ordem:** onda 4 · depois de E001 · paralelizável com E093, E095, E096
- **Objetivo de negócio:** relato de falha e pedido de titular chegam a uma caixa que a empresa lê.
- **Tipo:** front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D34
- **Contexto mínimo:** fonte `SECURITY`, `TROUBLESHOOTING`, `CODE_OF_CONDUCT`, `adr/007-data-retention-policy`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (SE-02) Versões suportadas, e-mail de contato e prazos de resposta: decisão do dono: qual endereço recebe relato de vulnerabilidade e qual prazo a empresa consegue cumprir.
  2. (SE-02) PR só de documento: SECURITY.md com o endereço confirmado, prazo real e 'versão suportada: a que está em produção (main)'; ativar 'Private vulnerability reporting' no GitHub (configuração do repositório, com o sim do dono).
  3. (TS-02) Arquivos do repositório ainda publicam e-mails de um domínio que o documento diz não (…): PR trocando o endereço em SECURITY.md:13 e CODE_OF_CONDUCT.md:43.
  4. (TS-02) PR de front trocando o `mailto:` em src/components/landing/FooterSection.tsx:92.
  5. (TS-02) PR de documentação em docs/TROUBLESHOOTING.md:35-42 com o contato definido.
  6. (ADR7-10) A política aponta para um contato de encarregado de dados que não existe no (…): PR de documentação em SECURITY.md (seção 'Encarregado de dados') e docs/adr/007-data-retention-policy.md:36.
- **Escopo — NÃO fazer:** Não publicar e-mail pessoal de funcionário.
- **Arquivos/objetos esperados:** `SECURITY.md`, `CODE_OF_CONDUCT.md`, `src/components/landing/FooterSection.tsx`.
- **Checklist de conclusão:**
  - [ ] rg -n '1.x.x' SECURITY.md -> 0 linhas
  - [ ] gh api repos/adm01-debug/Fuxico_V2/private-vulnerability-reporting -> enabled: true
  - [ ] `rg -c '@fuxico\.app' SECURITY.md CODE_OF_CONDUCT.md src/components` → 0 ocorrências
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: SE-02, TS-02, ADR7-10, CT-05 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E098 — Decidir exclusão lógica, exclusão por titular, aceite e anonimização e alinhar a política

- **Rastreio:** ADR7-05, ADR7-08, ADR7-11, ADR7-12, ADR7-14
- **Onda / ordem:** onda 4 · depois de E001 · paralelizável com E095, E096, E099
- **Objetivo de negócio:** a política de dados passa a descrever o que o sistema faz, antes da revisão de 12/01/2027.
- **Tipo:** docs · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D35
- **Contexto mínimo:** fonte `adr/007-data-retention-policy`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (ADR7-05) A política diz que e-mails e campanhas usam exclusão lógica (deleted_at): PR de documentação em docs/adr/007-data-retention-policy.md:27-28 dizendo o comportamento real.
  2. (ADR7-05) Se o dono quiser a exclusão lógica: item novo em plano de produto (migration + volta + ajuste das consultas), fora deste pacote.
  3. (ADR7-08) PR de documentação em docs/adr/007-data-retention-policy.md:33 dizendo que o endpoint não existe e apontando o procedimento.
  4. (ADR7-08) PR de documentação: docs/operacao/lgpd-exclusao.md com o passo a passo manual (tabelas envolvidas, ordem, registro em audit_logs).
  5. (ADR7-08) Planejamento da função (migration + volta + função protegida por papel de admin) como item próprio.
  6. (ADR7-11) A tela de entrada só informa que 'ao entrar, você concorda'; não há aceite explícito: PR de documentação em docs/adr/007-data-retention-policy.md:35 descrevendo o aceite por aviso.
  7. (ADR7-11) Item de produto (fora deste pacote): caixa de aceite + registro do consentimento.
  8. (ADR7-12) A política diz que IP e navegador são anonimizados na entrada: PR de documentação em docs/adr/007-data-retention-policy.md:40 dizendo o comportamento real.
  9. (ADR7-12) Se a decisão for anonimizar: item próprio para as funções (track-pixel, track-link, track-beacon, track-document) com teste, fora deste pacote.
  10. (ADR7-14) PR de documentação em docs/adr/007-data-retention-policy.md com seção 'Revisão 2027-01' depois das decisões dos itens ADR7-05 a ADR7-12.
- **Escopo — NÃO fazer:** Não criar a coluna sem o plano das consultas que a respeitam.
- **Arquivos/objetos esperados:** `docs/adr/007-data-retention-policy.md`, `supabase/functions/track-pixel/index.ts`, `supabase/functions/track-link/index.ts`, `docs/operacao/lgpd-exclusao.md` (novo).
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] `docs/adr/007-data-retention-policy.md` com a seção "Revisão 2027-01" e as quatro decisões datadas
  - [ ] `docs/operacao/lgpd-exclusao.md` existe com o passo a passo manual
  - [ ] `rg -c 'Soft delete' docs/adr/007-data-retention-policy.md` → 0 (ou a coluna passa a existir em types.ts)
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: ADR7-05, ADR7-08, ADR7-11, ADR7-12, ADR7-14 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.
