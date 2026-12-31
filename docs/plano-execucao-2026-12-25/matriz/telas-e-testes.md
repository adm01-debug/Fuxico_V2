# Matriz — Telas, produto e testes de front

129 IDs. Volta para o [índice da matriz](../MATRIZ_RASTREABILIDADE.md).

| ID | Fonte | Item | Etapas | Decisão |
| --- | --- | --- | --- | --- |
| AF2-01 | AUDITORIA-FINAL-v2 | Tabela de métricas do repositório (edges, hooks (…) | E183 | – |
| AF2-03 | AUDITORIA-FINAL-v2 | Documento diz que 8 das 20 páginas são importadas por (…) | E151 | – |
| AF2-P1 | AUDITORIA-FINAL-v2 | Teste de render das 6 páginas públicas de acesso: Auth (…) | E151 | – |
| AF2-P2 | AUDITORIA-FINAL-v2 | Teste de render das 6 páginas privadas: Dashboard (…) | E152 | – |
| AF2-P3 | AUDITORIA-FINAL-v2 | Teste de render das 5 páginas restantes (…) | E153 | – |
| AF2-04 | AUDITORIA-FINAL-v2 | Lista de scripts do package.json (documento diz 16) | E183 | – |
| AF2-05 | AUDITORIA-FINAL-v2 | Sentry, APM (otel) e Web Vitals inicializados no App.tsx | E133 | D47 |
| AF2-06 | AUDITORIA-FINAL-v2 | Feature flags "implementadas e em uso dentro do dashboard" | E052 | D21 |
| AF2-07 | AUDITORIA-FINAL-v2 | "8/8 arquivos de configuração existem" | E183 | – |
| AF2-08 | AUDITORIA-FINAL-v2 | Endereço do repositório errado (adm01-debug/fuxico) ainda (…) | E172 | – |
| V7-06 | FUXICO-PLANO-IMPLEMENTACAO-v7 | Validação Zod em todas as edges | E100 | – |
| V7-07 | FUXICO-PLANO-IMPLEMENTACAO-v7 | Testes de edge functions (plano dizia 28/28) | E141 | – |
| V7-09 | FUXICO-PLANO-IMPLEMENTACAO-v7 | Integrações no App.tsx (Sentry, Web Vitals (…) | E133 | – |
| V7-10 | FUXICO-PLANO-IMPLEMENTACAO-v7 | Testes de componentes (plano: 80, faltam 14) | E159 | – |
| V7-12 | FUXICO-PLANO-IMPLEMENTACAO-v7 | Testes das páginas Auth, Index, Settings, ForgotPassword (…) | E151 | – |
| V1-S1 | FUXICO-ANALISE-EXAUSTIVA-PLANO-v1 | Edge functions sem tipagem | E100 | – |
| V1-S2 | FUXICO-ANALISE-EXAUSTIVA-PLANO-v1 | Zod/auth/rate limit/logging/CORS por um middleware único | E186 | – |
| V1-S3 | FUXICO-ANALISE-EXAUSTIVA-PLANO-v1 | Componentes sem teste | E159 | – |
| V1-S4 | FUXICO-ANALISE-EXAUSTIVA-PLANO-v1 | Edge functions sem teste | E141 | – |
| V4-2 | FUXICO-MELHORIAS-PENDENTES-v4 | APM real: Sentry + Web Vitals | E133 | D47 |
| V4-3 | FUXICO-MELHORIAS-PENDENTES-v4 | Testes de integração das edge functions | E141 | – |
| V4-7 | FUXICO-MELHORIAS-PENDENTES-v4 | Changelog automático | E107 | D37 |
| V4-9 | FUXICO-MELHORIAS-PENDENTES-v4 | Workers de webhook publicados e ACTIVE | E004 | – |
| V5-2 | FUXICO-MELHORIAS-PENDENTES-PLANO-v5 | Validação Zod em todas as funções | E100 | – |
| V5-3 | FUXICO-MELHORIAS-PENDENTES-PLANO-v5 | Testes de edge functions | E141 | – |
| V5-5 | FUXICO-MELHORIAS-PENDENTES-PLANO-v5 | Sentry integrado no App.tsx | E133 | – |
| CR-03 | CRUD-IMPROVEMENTS | Tabelas saved_filters e entity_versions em produção | E003 | – |
| CR-EX | CRUD-IMPROVEMENTS | Exemplos de uso dos hooks no documento | E186 | – |
| CR-05 | CRUD-IMPROVEMENTS | Ações em massa (use-bulk-actions + BulkActionsBar) | E058 | D24 |
| CR-07 | CRUD-IMPROVEMENTS | Versionamento de fato (gatilhos + painel de histórico) | E054 | D23 |
| CR-08 | CRUD-IMPROVEMENTS | Rolagem infinita nas listas | E059 | – |
| CR-09 | CRUD-IMPROVEMENTS | use-duplicate, use-activity-history, SavedFiltersDropdown (…) | E058 | D24 |
| IM-F1-1 | IMPLEMENTACAO-MELHORIAS | View materializada email_stats_mv | E003 | – |
| IM-F2-2 | IMPLEMENTACAO-MELHORIAS | Hook use-tracking usando a RPC nova | E186 | – |
| IM-F2-3 | IMPLEMENTACAO-MELHORIAS | Paginação por cursor na lista de e-mails | E059 | – |
| IM-F3-3 | IMPLEMENTACAO-MELHORIAS | Teste do logger | E154 | – |
| IM-F3-4 | IMPLEMENTACAO-MELHORIAS | Teste do use-tracking | E154 | – |
| IM-F3-5 | IMPLEMENTACAO-MELHORIAS | Cobertura acima de 70% | E139 | – |
| IM-MET | IMPLEMENTACAO-MELHORIAS | Ganhos prometidos sem medição (101→1 consultas, 2 s→100 (…) | E004, E186 | – |
| RE-W1-01 | ROADMAP-EXCELLENCE | NavigationHeader (cabeçalho global com voltar) | E057 | D24 |
| RE-W1-03 | ROADMAP-EXCELLENCE | useUnsavedChanges (aviso de alteração não salva) | E062 | – |
| RE-W1-04 | ROADMAP-EXCELLENCE | useUrlFilters (filtros na URL) | E061 | – |
| RE-W1-05 | ROADMAP-EXCELLENCE | useVirtualList e VirtualTable | E056 | D24 |
| RE-W1-07 | ROADMAP-EXCELLENCE | Teste de carga k6 a 500 RPS | E110 | D39 |
| RE-W1-08 | ROADMAP-EXCELLENCE | Trava otimista (optimistic locking) | E065 | – |
| RE-W1-09 | ROADMAP-EXCELLENCE | Utilitários de formato brasileiro (BR utils) | E058 | D24 |
| RE-W2-01 | ROADMAP-EXCELLENCE | Stepper (passo a passo) | E056 | D24 |
| RE-W2-02 | ROADMAP-EXCELLENCE | Atalhos globais de teclado | E057 | D24 |
| RE-W2-03 | ROADMAP-EXCELLENCE | Camada services/ | E065 | – |
| RE-W2-04 | ROADMAP-EXCELLENCE | Testes pgTAP de RLS | E142 | D50 |
| RE-W2-05 | ROADMAP-EXCELLENCE | OpenAPI dos endpoints | E189 | – |
| RE-W2-06 | ROADMAP-EXCELLENCE | Diagrama ER | E003 | – |
| RE-F26 | ROADMAP-EXCELLENCE | Máquina de estados determinística do MFA | E076 | D10 |
| RE-F28 | ROADMAP-EXCELLENCE | CI de tamanho do bundle bloqueando PR | E121 | D43 |
| RE-F29 | ROADMAP-EXCELLENCE | Cache Upstash sob demanda | E126 | D45 |
| RE-G32 | ROADMAP-EXCELLENCE | Previsão de tendência: plano de saída do BETA | E051 | D20 |
| RE-G33 | ROADMAP-EXCELLENCE | WhatsApp oficial (Meta Cloud API ou Twilio) | E050 | D19 |
| RE-SCORE | ROADMAP-EXCELLENCE | Placar "Waves 1-3 concluídas, UX 10, Testes 9, geral 9,6" | E185 | – |
| UX-1.3 | UX_STRATEGY_PERFECTION | Histórico de navegação persistente (filtros e abas na URL) | E061 | – |
| UX-3.1 | UX_STRATEGY_PERFECTION | Padronização dos controles de navegação | E063 | – |
| UX-3.2 | UX_STRATEGY_PERFECTION | Hierarquia visual e contraste | E064 | – |
| UX-4.1 | UX_STRATEGY_PERFECTION | Atalhos de teclado (Esc para voltar/fechar) | E057 | – |
| UX-4.2 | UX_STRATEGY_PERFECTION | Rótulos e papéis ARIA em todo elemento interativo | E063 | – |
| UX-5.1 | UX_STRATEGY_PERFECTION | Barra de progresso em fluxos de várias etapas (Stepper) | E056 | D24 |
| UX-5.2 | UX_STRATEGY_PERFECTION | Aviso antes de sair com alteração não salva | E062 | – |
| UX-6 | UX_STRATEGY_PERFECTION | Métricas de UX e teste A/B da posição do botão Voltar | E063 | D25 |
| SA-01 | SYSTEM_AUDIT_ENTERPRISE | "Implementação concluída, 100% das funcionalidades, UX (…) | E185 | – |
| SA-02 | SYSTEM_AUDIT_ENTERPRISE | "Cobertura de testes automatizados: 85%" | E139 | – |
| SA-03 | SYSTEM_AUDIT_ENTERPRISE | "Integração WhatsApp API ✅ (Ready)" | E050 | – |
| SA-06 | SYSTEM_AUDIT_ENTERPRISE | "40+ edge functions", "protectedHandler em todas as (…) | E185 | – |
| SA-07 | SYSTEM_AUDIT_ENTERPRISE | "Testes E2E (Playwright) ✅ para fluxos críticos e (…) | E161 | – |
| SA-08 | SYSTEM_AUDIT_ENTERPRISE | Job "audit" da CI regrava e commita o relatório e um PDF (…) | E113 | D40 |
| SA-11 | SYSTEM_AUDIT_ENTERPRISE | "Trend Prediction: prever probabilidade de conversão ✅" | E051 | – |
| BP-S1 | SISTEMA-FUNCIONALIDADES-BLUEPRINT | Versões da stack e das dependências | E178 | – |
| BP-S2 | SISTEMA-FUNCIONALIDADES-BLUEPRINT | Árvore de pastas | E178 | – |
| BP-S3 | SISTEMA-FUNCIONALIDADES-BLUEPRINT | View materializada tracking_events_monthly_agg "não (…) | E003, E179 | – |
| BP-S4 | SISTEMA-FUNCIONALIDADES-BLUEPRINT | 15 nomes de edge function que não existem | E178 | – |
| BP-S4B | SISTEMA-FUNCIONALIDADES-BLUEPRINT | Arquivos de _shared citados | E178 | – |
| BP-S5 | SISTEMA-FUNCIONALIDADES-BLUEPRINT | Hooks citados que não existem | E179 | – |
| BP-S6 | SISTEMA-FUNCIONALIDADES-BLUEPRINT | Componentes citados que não existem | E179 | – |
| BP-S7 | SISTEMA-FUNCIONALIDADES-BLUEPRINT | Funcionalidades anunciadas que não existem | E179 | – |
| BP-S7-AG | SISTEMA-FUNCIONALIDADES-BLUEPRINT | Agendamento de e-mails: tela grava, nada envia | E032 | D08 |
| BP-S8 | SISTEMA-FUNCIONALIDADES-BLUEPRINT | CRMs suportados, Sentry e add-in do Outlook | E049 | D18 |
| BP-S12 | SISTEMA-FUNCIONALIDADES-BLUEPRINT | src/lib/apm.ts e "Frontend: Console + Sentry" | E133 | – |
| BP-S11 | SISTEMA-FUNCIONALIDADES-BLUEPRINT | Confirmação automática de e-mail e OAuth Google | E005 | – |
| BP-CHK | SISTEMA-FUNCIONALIDADES-BLUEPRINT | Números do checklist | E179 | – |
| GL-01 | GLOSSARY | Tabela "Gravável?" de delivery_status (duas constraints (…) | E003, E180 | – |
| GL-02 | GLOSSARY | Texto corrompido no glossário (letras engolidas) | E180 | – |
| GL-03 | GLOSSARY | Referências de código do glossário | E180 | – |
| FQ-01 | FAQ | Limite de e-mails por plano ("Free: 100/mês, Pro (…) | E049 | D18 |
| FQ-02 | FAQ | Detecção de abertura pelo próprio remetente ("por IP e (…) | E037 | D15 |
| FQ-04 | FAQ | Limite de requisições ("100 por minuto por usuário") | E180 | – |
| IE-01 | INTEGRATION-EXAMPLES | Exemplos curl de create-tracking e get-tracking-stats | E180 | – |
| IE-02 | INTEGRATION-EXAMPLES | Exemplo de recebimento de webhook | E180 | – |
| IE-03 | INTEGRATION-EXAMPLES | Zapier: gatilho "Email Opened" e ação "Create CRM Task" | E180 | D51 |
| ADR3-01 | adr/003-testing-strategy | Cobertura mínima de 70% (meta) contra piso de 4% (CI) | E140 | D50 |
| ADR3-02 | adr/003-testing-strategy | Testes unitários que não testam o código do app | E154 | – |
| ADR3-02H1 | adr/003-testing-strategy | Testes reais dos hooks de campanhas, alertas de bounce (…) | E155 | – |
| ADR3-02H2 | adr/003-testing-strategy | Testes reais de sequências, webhook, notificações em (…) | E156 | – |
| ADR3-02S | adr/003-testing-strategy | Testes de segurança apontando para o código real | E157 | – |
| ADR3-02B | adr/003-testing-strategy | 26 testes de "business" que testam funções declaradas no (…) | E158 | D50 |
| ADR3-03 | adr/003-testing-strategy | Testes de componente das telas mais usadas do painel | E159 | – |
| ADR3-04 | adr/003-testing-strategy | Testes de integração com Supabase local | E160 | D50 |
| ADR3-05 | adr/003-testing-strategy | E2E com Playwright: 3 navegadores e 5 fluxos cobertos | E161 | – |
| ADR3-06 | adr/003-testing-strategy | Ferramentas e comandos do ADR que não existem | E186 | – |
| ADR5-03 | adr/005-state-management-strategy | Estado de formulário com React Hook Form + Zod | E056 | D24 |
| I360-P09.E.04 | contratos/indicadores-360/fuxico | Indicador P09.E.04: e-mails sem resposta há mais de 24 (…) | E021, E022 | D05 |
| I360-P09.F1.I06 | contratos/indicadores-360/fuxico | Indicador P09.F1.I06: tempo de resposta de e-mail | E022 | D05 |
| I360-P09.F1.I07 | contratos/indicadores-360/fuxico | Indicador P09.F1.I07: e-mails sem resposta há mais de 24 (…) | E022 | D05 |
| I360-P09.F2.I07 | contratos/indicadores-360/fuxico | Indicador P09.F2.I07: mensagens fora do expediente | E023 | D05 |
| I360-ESTREIA | contratos/indicadores-360/fuxico | Porta no ar e estreia em 05/01/2027 | E018 | – |
| I360-INVOKER | contratos/indicadores-360/fuxico | Visão indicadores_360_chaves_publicas com (…) | E020 | D04 |
| I360-REF | contratos/indicadores-360/fuxico | Endereço "abrir" dos indicadores aponta para função que (…) | E019 | D04 |
| I360-DOC | contratos/indicadores-360/fuxico | Contrato se contradiz sobre quem executa (…) | E019 | – |
| G096 | garimpo/INVENTARIO | 11 componentes de src/components/ui sem nenhum uso | E056 | D24 |
| G097 | garimpo/INVENTARIO | NavigationHeader nunca montado | E057 | D24 |
| G098 | garimpo/INVENTARIO | Atalhos globais declarados e não instalados | E057 | D24 |
| G099 | garimpo/INVENTARIO | KeyboardShortcutsPanel e getKeyboardShortcutsHelp nunca (…) | E057 | – |
| G100 | garimpo/INVENTARIO | Botão "Exportar Dados" do ExportDialog (gera CSV) | E047 | – |
| G101 | garimpo/INVENTARIO | Segundo "Exportar Dados" em ReportsTab e saídas que (…) | E048 | D17 |
| G113 | garimpo/INVENTARIO | PLANO-150: 150 etapas de refinamento de design (21 feitas (…) | E064 | – |
| G114 | garimpo/INVENTARIO | Onda 1 do PLANO-150: restam E021 a E024 (E001 a E020 (…) | E064 | – |
| G115 | garimpo/INVENTARIO | Plano v5: 5 pendências dadas como resolvidas (A) | E185 | – |
| G116 | garimpo/INVENTARIO | Roadmap de excelência dado como inventário entregue (A) | E185 | – |
| G118 | garimpo/INVENTARIO | CRUD: "versionamento já entregue" (B) | E054 | – |
| DS-01 | auditoria-design/PLANO-150 | PLANO-150 de refinamento de design: plano próprio em (…) | E064 | D25 |
| ADR3-07 | adr/003-testing-strategy | Arquivos de src/lib sem teste | E162 | – |
| ADR3-08A | adr/003-testing-strategy | Hooks de dados sensíveis sem teste: LGPD, chaves de API (…) | E163 | – |
| ADR3-08B | adr/003-testing-strategy | Hooks de leitura do painel sem teste: links, pontuação (…) | E164 | – |
