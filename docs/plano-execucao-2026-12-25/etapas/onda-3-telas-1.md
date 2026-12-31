# Onda 3: Telas que prometem o que não existe — E047 a E053

Objetivo: cada botão, aba e página faz o que diz, ou sai da tela por decisão do dono. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

Dependências entre as etapas desta onda e das anteriores:

```mermaid
graph LR
  E001 --> E047 & E049 & E050 & E051 & E056 & E057 & E058 & E059 & E060 & E062 & E063 & E064 & E066
  E047 --> E048
  E050 --> E052
  E051 --> E052
  E014 --> E053 & E054
  E054 --> E055
  E059 --> E061
  E042 --> E065
  E066 --> E067
  E067 --> E068 & E069
  subgraph fim [verificação da onda]
    E070
  end
```

### E047 — Tirar o que restou da exportação de dados: componente, dependências, textos e teste de guarda

- **Rastreio:** G100, GD-05, G043, G064, G066
- **Onda / ordem:** onda 3 · depois de E001 · paralelizável com E049, E051, E052
- **Objetivo de negócio:** a regra do dono de que o sistema não exporta dados passa a valer em todo o código.
- **Tipo:** front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** nenhuma
- **Contexto mínimo:** G100 (`garimpo/INVENTARIO`): A PR #195 tirou a geração de arquivo: não há mais Blob, jsPDF nem papaparse em src (fora do DSAR). · GD-05 (`garimpo/INVENTARIO`): 4 pacotes no package.json sem nenhum import, e 2 PRs do Dependabot abertas para atualizá-los. · Fecham junto: G043, G064, G066.
- **Escopo — fazer:**
  1. (G100) PR: remover jspdf, jspdf-autotable, papaparse e @types/papaparse do package.json e do lockfile; apagar AutoTableOptions de src/types/tracking-history.ts:20-29; fechar as PRs #176 e #161 do Dependabot.
  2. (G100) PR: apagar src/components/dashboard/ExportDialog.tsx e a linha 'dashboard/ExportDialog.tsx' de src/__tests__/design/component-architecture.test.ts:121.
  3. (G100) PR: tirar o passo "Exportar Dados" de src/components/onboarding/tour-steps.ts:239-245 e trocar os textos de QuickActions.tsx:280, GlobalSearchDialog.tsx:111 e DemoModal.tsx:180.
  4. (G100) PR: remover as chaves export/exportData/exportDesc de src/i18n/locales/pt-BR.json, en.json e es.json se não tiverem uso (grep antes).
  5. (G100) PR: teste de guarda src/__tests__/design/sem-exportacao.test.ts que falha se src (fora de use-dsar.ts) contiver new Blob, createObjectURL, jspdf ou papaparse.
  6. (GD-05) PR: remover as 4 entradas de package.json (:73, :84, :85, :87), regenerar package-lock.json e apagar o tipo AutoTableOptions de src/types/tracking-history.ts:21-25.
  7. (GD-05) Fechar as PRs #161 (jspdf-autotable) e #176 (papaparse) com comentário apontando para a PR de remoção.
- **Escopo — NÃO fazer:** Não tocar em src/hooks/use-dsar.ts (ver G101).
- **Arquivos/objetos esperados:** `package.json`, `src/types/tracking-history.ts`, `src/components/dashboard/ExportDialog.tsx`, `src/__tests__/design/sem-exportacao.test.ts` (novo).
- **Checklist de conclusão:**
  - [ ] grep -cE "jspdf|papaparse" package.json → 0
  - [ ] grep -rnE "new Blob|createObjectURL" src --include=*.ts --include=*.tsx | grep -v __tests__ | grep -v use-dsar.ts | wc -l → 0
  - [ ] grep -rniE "exportar|csv, excel" src/components --include=*.ts --include=*.tsx | wc -l → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: G100, G043, G064, G066, GD-05 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E048 — Decidir relatório por e-mail e exportação LGPD e tirar PDF e CSV dos relatórios agendados

- **Rastreio:** G101, SC-21, ADR7-09
- **Onda / ordem:** onda 3 · depois de E047 · paralelizável com E049–E051
- **Objetivo de negócio:** as únicas saídas de dados que sobram são as que o dono aprovou por escrito.
- **Tipo:** front · **Risco:** R2 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D17
- **Contexto mínimo:** fonte `garimpo/INVENTARIO`, `SCORECARD_22_DIMENSIONS`, `adr/007-data-retention-policy`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (G101) PR: tirar as opções PDF e CSV de src/components/dashboard/reports/CreateReportDialog.tsx:50,142-151 e os rótulos de ReportsTab.tsx:66-67; trocar o texto da l.131 para "receber por e-mail".
  2. (G101) Decisão do dono sobre relatório por e-mail e sobre a exceção LGPD.
  3. (G101) PR só de docs: registrar as exceções aprovadas em docs/agentes/regras-dominio.md e nas linhas G100/G101 do inventário.
  4. (G101) Se o dono restringir destinatários: item nas funções de servidor para process-scheduled-reports validar o domínio.
  5. (SC-21) Compliance/LGPD 10/10: DSAR gera arquivo com URL assinada de 24 h: decisão do dono registrada em ADR.
  6. (SC-21) Se não for exceção: PR front removendo a ação de exportar de src/hooks/use-dsar.ts e da tela que o usa, e PR edge fazendo dsar-export responder 410.
  7. (ADR7-09) Registrar a decisão em docs/adr/007-data-retention-policy.md:34 e em docs/garimpo/INVENTARIO.md (PR de documentação).
- **Escopo — NÃO fazer:** Não remover a exportação LGPD sem decisão: é obrigação legal.
- **Arquivos/objetos esperados:** `src/components/dashboard/reports/CreateReportDialog.tsx`, `src/components/dashboard/ReportsTab.tsx`, `supabase/functions/process-scheduled-reports/index.ts`.
- **Checklist de conclusão:**
  - [ ] grep -c "SelectItem value=\"pdf\"\|SelectItem value=\"csv\"" src/components/dashboard/reports/CreateReportDialog.tsx → 0
  - [ ] rg -c "LGPD" docs/agentes/regras-dominio.md → ≥1
  - [ ] `rg -c 'dsar-export' docs/garimpo/INVENTARIO.md` → ≥ 1 com a decisão
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: G101, ADR7-09, SC-21 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E049 — Decidir a página de planos e tirar os números sem lastro

- **Rastreio:** FQ-01, BP-S8
- **Onda / ordem:** onda 3 · depois de E001 · paralelizável com E047, E048, E050
- **Objetivo de negócio:** o site para de anunciar plano, uptime e número de clientes que não existem.
- **Tipo:** front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D18
- **Contexto mínimo:** FQ-01 (`FAQ`): A página de preços diz outra coisa: Grátis 50 e-mails/mês, Profissional R$ 49 e Empresarial R$ 199 com ilimitado (…). · BP-S8 (`SISTEMA-FUNCIONALIDADES-BLUEPRINT`): Nenhum dos 4 CRMs (HubSpot, Salesforce, Pipedrive, Zoho) tem código; o front não os anuncia (grep em src → 0 ocorrências).
- **Escopo — fazer:**
  1. (FQ-01) Decisão do dono: produto interno ou vendido.
  2. (FQ-01) Se interno: PR removendo a rota /pricing de src/App.tsx:88, o link na landing e o caso em e2e/critical-flows.spec.ts:27 e e2e/accessibility.spec.ts:17.
  3. (FQ-01) Se mantida: PR tirando de src/pages/Pricing.tsx:105-108 os números sem lastro (uptime, clientes) e alinhando docs/FAQ.md l.25 ao texto da página.
  4. (FQ-01) PR só de docs: corrigir docs/FAQ.md l.24-25 conforme a decisão.
  5. (BP-S8) PR só de docs: trocar a §8 por "Integrações reais": extensão do Chrome, webhooks, Slack/Teams, Gmail (leitura), kit de eventos; e uma linha "não existe: CRMs de terceiros, Outlook, Sentry".
- **Escopo — NÃO fazer:** Não implementar cobrança nem cota sem decisão de produto.
- **Arquivos/objetos esperados:** `src/App.tsx`, `e2e/critical-flows.spec.ts`, `e2e/accessibility.spec.ts`.
- **Checklist de conclusão:**
  - [ ] rg -c "HubSpot|Salesforce|Pipedrive|Zoho|Outlook Add-in" docs/SISTEMA-FUNCIONALIDADES-BLUEPRINT.md → 0
  - [ ] rg -c "100/mês" docs/FAQ.md → 0
  - [ ] rg -c "1.000\+ clientes" src/pages/Pricing.tsx → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: BP-S8, FQ-01 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E050 — Decidir a aba de WhatsApp: contratar, integrar ao Zapp ou esconder

- **Rastreio:** RE-G33, RE-BL4, E3-05, SA-03
- **Onda / ordem:** onda 3 · depois de E001 · paralelizável com E048, E049, E053
- **Objetivo de negócio:** a aba deixa de parecer integração pronta quando é só configuração.
- **Tipo:** front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D19
- **Contexto mínimo:** fonte `ROADMAP-EXCELLENCE`, `SYSTEM_AUDIT_ENTERPRISE_V3`; cada passo traz o ID do item, e o título está na matriz. · Fecham junto: SA-03.
- **Escopo — fazer:**
  1. (RE-G33) WhatsApp oficial (Meta Cloud API ou Twilio): decisão do dono: contratar, integrar com o Zapp Web V2 ou esconder.
  2. (RE-G33) Se esconder: PR tirando o item whatsapp de DashboardSidebar.tsx:271, GlobalSearchDialog.tsx:287-290 e do mapa de abas de DashboardLayout.tsx (a tela fica atrás de feature flag, ver AF2-06).
  3. (RE-G33) PR só de docs: reescrever docs/ROADMAP-EXCELLENCE.md l.61-66 com a decisão.
  4. (RE-BL4) WhatsApp oficial: registrar a decisão em docs/ROADMAP-EXCELLENCE.md:47 e :61-66.
  5. (E3-05) Decisão do dono. Se 'não' (recomendado: o WhatsApp da empresa é do Zapp Web), tirar a linha do documento e o texto do tour em src/components/onboarding/tour-steps.ts, se ele prometer a integração.
- **Escopo — NÃO fazer:** Não criar conta, secret nem custo sem o sim do dono; não apagar a tabela whatsapp_configs.
- **Arquivos/objetos esperados:** `src/components/dashboard/DashboardSidebar.tsx`, `src/components/dashboard/GlobalSearchDialog.tsx`, `src/components/dashboard/DashboardLayout.tsx`.
- **Checklist de conclusão:**
  - [ ] rg -n -i 'whatsapp' docs/SYSTEM_AUDIT_ENTERPRISE_V3.md -> só a linha da decisão
  - [ ] grep -c "id: 'whatsapp'" src/components/dashboard/DashboardSidebar.tsx → 0 (se esconder)
  - [ ] npm run typecheck → 0 erros
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: E3-05, RE-G33, SA-03, RE-BL4 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E051 — Tirar a confiança inventada da previsão de tendência e marcar a aba como beta

- **Rastreio:** RE-G32, SA-11
- **Onda / ordem:** onda 3 · depois de E001 · paralelizável com E047, E048, E053
- **Objetivo de negócio:** a tela para de mostrar um percentual de confiança sem cálculo por trás.
- **Tipo:** front · **Risco:** R1 · **Esforço:** P · **Aprovação humana:** não
- **Decisão pendente:** D20
- **Contexto mínimo:** RE-G32 (`ROADMAP-EXCELLENCE`): Nenhum dos 4 itens do plano começou (100 mil eventos, Holt-Winters contra Prophet, erro médio abaixo de 15%, 3 semanas em staging. · SA-11 (`SYSTEM_AUDIT_ENTERPRISE`): A tela não prevê conversão: projeta contagem diária por regressão linear com confiança inventada (ver RE-G32).
- **Escopo — fazer:**
  1. (RE-G32) PR: remover confidence de src/hooks/use-trend-prediction.ts:17,129 e de TrendPredictionTab.tsx:236-238; texto "estimativa linear dos últimos 30 dias".
  2. (RE-G32) PR: trocar o selo new por beta no item trends (DashboardSidebar.tsx:216, mesmo padrão da l.219).
  3. (RE-G32) Leitura: select count(*) from public.tracking_events → volume real para decidir se o estudo faz sentido.
  4. (RE-G32) PR só de docs: reescrever docs/ROADMAP-EXCELLENCE.md l.54-59 com o estado real e a decisão.
  5. (SA-11) Resolvido por SA-01 no documento e por RE-G32 no código.
- **Escopo — NÃO fazer:** Não contratar serviço de previsão nem criar tabela nova.
- **Arquivos/objetos esperados:** `src/hooks/use-trend-prediction.ts`, `src/components/dashboard/TrendPredictionTab.tsx`, `src/components/dashboard/DashboardSidebar.tsx`.
- **Checklist de conclusão:**
  - [ ] grep -c "confidence" src/hooks/use-trend-prediction.ts → 0
  - [ ] npx vitest run src/__tests__/business/trend-prediction.test.ts → passa
  - [ ] rg -c "probabilidade de conversão" SYSTEM_AUDIT_ENTERPRISE.md → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: RE-G32, SA-11 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E052 — Fazer as chaves de funcionalidade valerem de fato nas abas incompletas

- **Rastreio:** AF2-06, RK-05
- **Onda / ordem:** onda 3 · depois de E050, E051 · paralelizável com E047, E053, E054
- **Objetivo de negócio:** o dono liga e desliga aba incompleta sem novo deploy.
- **Tipo:** front · **Risco:** R1 · **Esforço:** M · **Aprovação humana:** não
- **Decisão pendente:** D21
- **Contexto mínimo:** AF2-06 (`AUDITORIA-FINAL-v2`): Existe tabela (migration 20260315132632, feature_flags), hook (src/hooks/use-feature-flags.ts) e tela (FeatureFlagsTab (…). · RK-05 (`ROLLBACK`): Corrigir: existem a tabela `feature_flags`, o hook e a aba de administração.
- **Escopo — fazer:**
  1. (AF2-06) Leitura: select key, enabled, percentage from public.feature_flags order by key → lista do que existe hoje em produção.
  2. (AF2-06) PR: exportar useFeatureFlag(key) em src/hooks/use-feature-flags.ts com hash de chave+user.id para o percentual e teste em src/__tests__/hooks/use-feature-flags.test.tsx.
  3. (AF2-06) PR: DashboardSidebar.tsx e DashboardLayout.tsx passam a esconder as abas whatsapp e trends quando a flag correspondente estiver desligada.
  4. (AF2-06) PR só de docs: alinhar docs/ROLLBACK.md:51-52 e docs/AUDITORIA-FINAL-v2.md l.76-79 com o que passou a existir.
  5. (RK-05) PR de documentação em docs/ROLLBACK.md:51-52.
- **Escopo — NÃO fazer:** Não criar flag por variável VITE_*; não mexer em RLS da tabela.
- **Arquivos/objetos esperados:** `src/hooks/use-feature-flags.ts`, `src/components/dashboard/DashboardSidebar.tsx`, `src/components/dashboard/DashboardLayout.tsx`, `src/__tests__/hooks/use-feature-flags.test.tsx` (novo).
- **Checklist de conclusão:**
  - [ ] grep -rn "useFeatureFlag(" src --include=*.tsx | grep -v __tests__ | wc -l → ≥2
  - [ ] npx vitest run src/__tests__/hooks/use-feature-flags.test.tsx → passa
  - [ ] rg -c "Nao existe tabela de \"feature flag\"" docs/ROLLBACK.md → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Site publicado (status `Vercel` do merge: success)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: AF2-06, RK-05 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E053 — Revisar e publicar o CRM nativo que espera na PR #185

- **Rastreio:** G057, RM-07, AF-14
- **Onda / ordem:** onda 3 · depois de E014 · paralelizável com E050–E052
- **Objetivo de negócio:** o CRM nativo entra em produção ou é formalmente adiado.
- **Tipo:** migration · **Risco:** R3 · **Esforço:** G · **Aprovação humana:** sim
- **Decisão pendente:** D22
- **Contexto mínimo:** G057 (`garimpo/INVENTARIO`): Entrar pela PR #185 (o garimpo diz que ela espera a etapa E258) e aplicar a migration pelo fluxo oficial. · Fecham junto: RM-07, AF-14.
- **Escopo — fazer:**
  1. Leitura: conferir na PR #185 se há supabase/voltas/20261229120000_native_crm_complete/volta.sql (regra 2 de docs/FLUXO-MIGRATION.md, criada depois da PR).
  2. Atualizar o ramo com a main (a main recebeu #190-#195 e a #196 toca DashboardLayout vizinho) e resolver conflitos em DashboardLayout/Sidebar/MobileBottomNav/Breadcrumbs.
  3. CI verde na PR (CI/CD Pipeline, Lint, Tests, check 'Liberacao de banco') e merge por squash.
  4. Workflow 'Migrations de producao' em modo conferir para 20261229120000_native_crm_complete (só leitura).
  5. Com o sim do dono: mesmo workflow em modo aplicar; reconciliação deve terminar ALINHADA.
- **Escopo — NÃO fazer:** Não reintroduzir nada de Bitrix24; não aplicar migration fora do workflow.
- **Arquivos/objetos esperados:** `supabase/migrations/<timestamp>_<slug>.sql` (novo), `supabase/voltas/<timestamp>_<slug>/volta.sql` (novo), `docs/FLUXO-MIGRATION.md`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] git ls-files | rg -c 'CrmTab.tsx|use-crm.ts' → 2
  - [ ] npm run db:reconciliar -- --arquivo 20261229120000_native_crm_complete.sql → ALINHADA
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Migration aplicada pelo fluxo oficial (id do run) e `volta.sql` na PR
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: AF-14, G057, RM-07 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** aplicar o `volta.sql` da própria PR; reverter a PR não desfaz o banco · **Se travar:** regra 11.
