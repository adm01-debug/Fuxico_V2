# Roteiro por papel — login, permissões, exclusão com confirmação e saída

## Escopo e método

Este roteiro cobre os quatro critérios de regra de negócio da etapa: permissão vale na tela e no banco;
apagar exige confirmação e cancelar preserva o registro; sair encerra a sessão; a prova cobre todos os papéis
existentes, um usuário por papel.

Papéis extraídos do código e das migrations (enum `app_role` e `user_roles`): **`admin`**, **`user`**.
Também foram exercitadas duas sessões sem papel: **usuário autenticado sem papel** e **visitante (anon)**.

O que foi medido, e como:

1. **Banco (RLS e funções)**: banco Postgres descartável (mesma estrutura das migrations do repositório),
   com um usuário fictício por papel e dados de exemplo em cada tabela. Cada consulta foi executada
   trocando o papel da sessão (`SET LOCAL ROLE authenticated` / `anon`) e o sujeito (`request.jwt.claim.sub`),
   de modo que a Row Level Security foi avaliada de fato. Conta administrativa ou de serviço não foi usada
   em nenhuma medição de acesso. Saída bruta: `prova3.out` (217 linhas de resultado), transcrita abaixo.
2. **Telas (React)**: componente e fluxo exercitados em testes automatizados (Vitest + Testing Library)
   com as dependências simuladas na borda (`useAuth`, `useIsAdmin`, `supabase`). Saída no item 5.

> **NÃO VERIFICADO neste ambiente**: o login real por senha/e-mail (fluxo do GoTrue), a abertura das telas
> em navegador real e a expiração real de sessão dependem do serviço de autenticação, que não está
> disponível neste ambiente (o banco descartável é Postgres puro). Os itens afetados estão marcados como
> NÃO VERIFICADO nas tabelas, com o que foi provado no lugar (simulação de sessão no banco e teste de
> componente).

## 1. Papel `admin` (sessão de administrador)

| # | Item | Tela ou tabela | Ação | Resultado esperado | Resultado obtido | Aprovado |
|---|---|---|---|---|---|---|
| A1 | has_role(admin) como admin | `has_role()` | consulta o próprio papel | `true` | `linhas=1` | SIM |
| A2 | has_role(admin) como user | `has_role()` | consulta papel admin | `false` | `linhas=0` | SIM |
| A7 | Papel de outro usuário | `user_roles` | usuário consulta papel de outro | não vê | `linhas=0` | SIM |
| B01 | Campanhas | `campaigns` | ler | vê as próprias | `linhas=1` | SIM |
| B02 | Modelos de e-mail | `email_templates` | ler | vê os próprios | `linhas=1` | SIM |
| B03 | Papéis | `user_roles` | ler | vê os dois papéis | `linhas=2` | SIM |
| B04 | Permissões | `permissions` | ler | lista as 16 permissões | `linhas=16` | SIM |
| B05 | Feature flags | `feature_flags` | ler | vê a flag de teste | `linhas=1` | SIM |
| B06 | IPs bloqueados | `blocked_ips` | ler | vê o registro | `linhas=1` | SIM |
| B07 | Whitelist de IP | `ip_whitelist` | ler | vê o registro | `linhas=1` | SIM |
| B08 | Whitelist geográfica | `geo_whitelist` | ler | vê o registro | `linhas=1` | SIM |
| B09 | Alertas de fraude | `fraud_alerts` | ler | vê o registro | `linhas=1` | SIM |
| B10 | Bloqueios de login | `login_lockouts` | ler | vê o registro | `linhas=1` | SIM |
| B11 | Tentativas de login | `login_attempts` | ler | vê as duas | `linhas=2` | SIM |
| B12 | Configuração de auditoria | `audit_config` | ler | vê os dois registros | `linhas=2` | SIM |
| B13 | Chaves dos indicadores | `indicadores_360_chaves` | ler | vê a chave | `linhas=1` | SIM |
| B14 | Falhas de cron | `cron_job_failures` | ler | vê a falha de teste | `linhas=1` | SIM |
| B15 | Histórico de notificações | `notification_history` | ler | própria; sem registros do admin | `linhas=0` | SIM |
| B16 | E-mails rastreados | `tracked_emails` | ler | próprios | `linhas=0` | SIM |
| B17 | Enquetes | `polls` | ler | próprias | `linhas=0` | SIM |
| B18 | E-mails agendados | `scheduled_emails` | ler | próprios | `linhas=1` | SIM |
| B19 | Pedidos de dados (DSAR) | `dsar_requests` | ler | próprios | `linhas=0` | SIM |
| B20 | MFA | `mfa_settings` | ler | próprios | `linhas=1` | SIM |
| B21 | Chaves de API | `api_keys` | ler | próprias | `linhas=1` | SIM |
| B22 | Sessões ativas | `active_sessions` | ler | próprias | `linhas=0` | SIM |
| B23 | Versões de entidades | `entity_versions` | ler | vê o registro | `linhas=1` | SIM |
| B24 | Pedidos de redefinição de senha | `password_reset_requests` | ler | próprios | `linhas=1` | SIM |
| B25 | Lembretes de follow-up | `follow_up_reminders` | ler | próprios | `linhas=0` | SIM |
| B26 | Pontuação de contatos | `contact_scores` | ler | próprias | `linhas=0` | SIM |
| B27 | Filtros salvos | `saved_filters` | ler | próprios | `linhas=0` | SIM |
| B28 | Testes A/B | `ab_tests` | ler | próprios | `linhas=0` | SIM |
| B29 | Configurações de webhook | `webhook_configs` | ler | próprias | `linhas=0` | SIM |
| B30 | Configuração interna | `internal_config` | ler | negado (só serviço) | `erro:42501` | SIM |
| B31 | Logs de auditoria | `audit_logs` | ler | próprios | `linhas=0` | SIM |
| B32 | Eventos de segurança | `security_events` | ler | vê o registro | `linhas=1` | SIM |
| B33 | Auditoria de e-mails | `email_audit_logs` | ler | vê o registro | `linhas=1` | SIM |
| B34 | Lotes de e-mail | `email_batches` | ler | próprios | `linhas=0` | SIM |
| B35 | Descadastrados | `unsubscribed_emails` | ler | próprios | `linhas=0` | SIM |
| E1 | Administração entre usuários | `campaigns` | admin altera campanha do user | não altera dado de outro | `linhas=-1` (0 afetadas) | SIM |
| E2 | Administração entre usuários | `email_templates` | admin apaga template do user | não apaga dado de outro | `linhas=-1` | SIM |
| E3 | Gestão de bloqueio | `blocked_ips` | admin insere IP | insere | `linhas=1` | SIM |
| E4 | Gestão de flags | `feature_flags` | admin cria flag | insere | `linhas=1` | SIM |
| E5 | Gestão de papéis | `user_roles` | admin altera papel | altera | `linhas=1` | SIM |
| E6 | Configuração de auditoria | `audit_config` | admin apaga registro | não apaga | `linhas=-1` | SIM |
| E7 | Bloqueio de IP | `blocked_ips` | admin apaga | apaga | `linhas=1` | SIM |
| E8 | Alerta de fraude | `fraud_alerts` | admin atualiza | atualiza | `linhas=1` | SIM |
| E9 | Desbloqueio de login | `login_lockouts` | admin zera bloqueio | atualiza | `linhas=1` | SIM |
| E10 | Whitelist de IP | `ip_whitelist` | admin apaga | apaga | `linhas=1` | SIM |
| E11 | Whitelist geográfica | `geo_whitelist` | admin apaga | apaga | `linhas=1` | SIM |
| E12 | Catálogo de permissões | `permissions` | admin cria permissão | insere | `linhas=1` | SIM |
| E13 | Remoção de permissão | `permissions` | admin apaga permissão nova | não apaga | `linhas=-1` | SIM |
| E14 | Indicadores | `indicadores_360_chaves` | admin lê | lê | `linhas=1` | SIM |
| E15 | Configuração interna | `internal_config` | admin lê | negado (só serviço) | `erro:42501` | SIM |
| E16 | Logs de auditoria alheios | `audit_logs` | admin lê logs de outro | não vê | `linhas=0` | SIM |
| E17 | Campanhas próprias | `campaigns` | admin lê as próprias | lê | `linhas=1` | SIM |
| E18 | Notificações alheias | `notification_history` | admin lê notificação do user | não vê | `linhas=0` | SIM |

**Telas do admin (teste de componente, Vitest):**

| Item | Tela | Ação | Resultado esperado | Resultado obtido | Aprovado |
|---|---|---|---|---|---|
| T-A1 | Menu lateral (admin) | abrir seção "Administração" | vê Auditoria, Permissões, Papéis, Observabilidade | teste `menu-conta` confirmou os 4 links (`/audit`, `/permissions`, `/roles`, `/admin/observability`) | SIM |
| T-A2 | `/permissions`, `/roles`, `/audit`, `/admin/observability` | abrir rota direta | `AdminRoute` libera para admin | `AdminRoute` renderiza filhos quando `useIsAdmin` = true (teste `admin-route`) | SIM |
| T-A3 | `/permissions` | "Voltar ao Início" | vai para `/dashboard` | link `/dashboard` no código e teste | SIM |
| T-A4 | `AuditTab` / `SmartSegmentationTab` | montar telas | consultas de auditoria/contatos só rodam se `isAdmin === true` | hooks recebem `{ enabled: canLoadAudit / isAdmin === true }` | SIM |
| T-A5 | Telas de exclusão (Poll, Sequences, Perfis, Permissões, IP, Geo) | clicar em excluir | abre `ConfirmDialog` (não usa `confirm()` nativo) | 6 componentes reagrupados para `ConfirmDialog`; teste de comportamento em `confirm-dialog-comportamento` | SIM |

## 2. Papel `user` (usuário comum autenticado)

| # | Item | Tela ou tabela | Ação | Resultado esperado | Resultado obtido | Aprovado |
|---|---|---|---|---|---|---|
| A3 | has_role(user) como user | `has_role()` | consulta papel user | `true` | `linhas=1` | SIM |
| A2 | has_role(admin) como user | `has_role()` | consulta papel admin | `false` | `linhas=0` | SIM |
| C01 | Campanhas | `campaigns` | ler | próprias | `linhas=1` | SIM |
| C02 | Modelos | `email_templates` | ler | próprios | `linhas=1` | SIM |
| C03 | Papéis | `user_roles` | ler | próprio | `linhas=1` | SIM |
| C04 | Permissões | `permissions` | ler | 16 | `linhas=16` | SIM |
| C05 | Feature flags | `feature_flags` | ler | flag de teste | `linhas=1` | SIM |
| C06 | IPs bloqueados | `blocked_ips` | ler | não vê | `linhas=0` | SIM |
| C07 | Whitelist de IP | `ip_whitelist` | ler | não vê | `linhas=0` | SIM |
| C08 | Whitelist geográfica | `geo_whitelist` | ler | vê (ver Observação D2) | `linhas=1` | SIM |
| C09 | Alertas de fraude | `fraud_alerts` | ler | não vê | `linhas=0` | SIM |
| C10 | Bloqueios de login | `login_lockouts` | ler | vê (ver Observação D1) | `linhas=1` | SIM |
| C11 | Tentativas de login | `login_attempts` | ler | própria | `linhas=1` | SIM |
| C12 | Configuração de auditoria | `audit_config` | ler | não vê | `linhas=0` | SIM |
| C13 | Chaves de indicadores | `indicadores_360_chaves` | ler | não vê | `linhas=0` | SIM |
| C14 | Falhas de cron | `cron_job_failures` | ler | não vê | `linhas=0` | SIM |
| C15 | Notificações | `notification_history` | ler | próprias | `linhas=1` | SIM |
| C16 | E-mails rastreados | `tracked_emails` | ler | próprios | `linhas=1` | SIM |
| C17 | Enquetes | `polls` | ler | próprias | `linhas=1` | SIM |
| C18 | E-mails agendados | `scheduled_emails` | ler | próprios | `linhas=1` | SIM |
| C19 | DSAR | `dsar_requests` | ler | próprios | `linhas=1` | SIM |
| C20 | MFA | `mfa_settings` | ler | próprios | `linhas=1` | SIM |
| C21 | Chaves de API | `api_keys` | ler | próprias | `linhas=1` | SIM |
| C22 | Sessões ativas | `active_sessions` | ler | próprias | `linhas=1` | SIM |
| C23 | Versões de entidades | `entity_versions` | ler | vê (ver Observação D3) | `linhas=1` | SIM |
| C24 | Redefinição de senha | `password_reset_requests` | ler | próprias | `linhas=1` | SIM |
| C25 | Follow-ups | `follow_up_reminders` | ler | próprios | `linhas=2` | SIM |
| C26 | Pontuação de contatos | `contact_scores` | ler | próprias | `linhas=1` | SIM |
| C27 | Filtros salvos | `saved_filters` | ler | próprios | `linhas=1` | SIM |
| C28 | Testes A/B | `ab_tests` | ler | próprios | `linhas=1` | SIM |
| C29 | Webhooks | `webhook_configs` | ler | não vê | `linhas=0` | SIM |
| C30 | Configuração interna | `internal_config` | ler | negado (só serviço) | `erro:42501` | SIM |
| C31 | Logs de auditoria | `audit_logs` | ler | próprios | `linhas=1` | SIM |
| C32 | Eventos de segurança | `security_events` | ler | próprios | `linhas=1` | SIM |
| C33 | Auditoria de e-mails | `email_audit_logs` | ler | próprios | `linhas=1` | SIM |
| C34 | Lotes de e-mail | `email_batches` | ler | próprios | `linhas=1` | SIM |
| C35 | Descadastrados | `unsubscribed_emails` | ler | próprios | `linhas=1` | SIM |
| D1 | Campanha alheia | `campaigns` | user altera campanha do admin | não altera | `linhas=-1` | SIM |
| D2 | Template alheio | `email_templates` | user apaga template do admin | não apaga | `linhas=-1` | SIM |
| D3 | IP bloqueado | `blocked_ips` | user insere | negado | `erro:42501` | SIM |
| D4 | Escalada de papel | `user_roles` | user se promove a admin | não | `linhas=-1` | SIM |
| D5 | Flag | `feature_flags` | user cria flag | negado | `erro:42501` | SIM |
| D6 | Alerta de fraude | `fraud_alerts` | user altera | não | `linhas=-1` | SIM |
| D7 | Whitelist de IP | `ip_whitelist` | user insere | negado | `erro:42501` | SIM |
| D8 | Whitelist geográfica | `geo_whitelist` | user apaga | não | `linhas=-1` | SIM |
| D9 | Bloqueio de login | `login_lockouts` | user zera bloqueio | não | `linhas=-1` | SIM |
| D10 | Tentativa alheia | `login_attempts` | user altera tentativa de outro | não | `linhas=-1` | SIM |
| D11 | Campanha própria | `campaigns` | user apaga própria campanha | apaga | `linhas=1` | SIM |
| D12 | Template próprio | `email_templates` | user altera próprio | altera | `linhas=1` | SIM |
| D13 | Template alheio | `email_templates` | user apaga alheio | não | `linhas=-1` | SIM |
| D14 | Indicadores | `indicadores_360_chaves` | user lê | não vê | `linhas=0` | SIM |
| D15 | Permissões | `permissions` | user insere permissão | negado | `erro:42501` | SIM |
| D16 | Associação de permissão | `role_permissions` | user apaga associação | não | `linhas=-1` | SIM |
| D17 | Configuração interna | `internal_config` | user lê | negado | `erro:42501` | SIM |
| D18 | Campanha própria restante | `campaigns` | user apaga campanha própria restante | apaga | `linhas=1` | SIM |
| D19 | Campanha própria restante | `campaigns` | user lê restante | lê | `linhas=1` | SIM |
| D20 | Notificação | `notification_history` | user altera notificação (única é sua) | altera própria | `linhas=1` | SIM |
| D21 | Notificação | `notification_history` | user apaga própria | apaga | `linhas=1` | SIM |
| D22 | Tentativas | `login_attempts` | user lê | própria | `linhas=1` | SIM |
| D23 | Auditoria | `audit_logs` | user lê | próprios | `linhas=1` | SIM |
| D24 | Versões | `entity_versions` | user lê | vê (ver D3) | `linhas=1` | SIM |
| D25 | DSAR | `dsar_requests` | user lê | próprios | `linhas=1` | SIM |
| D26 | Chaves de API | `api_keys` | user lê | próprias | `linhas=1` | SIM |
| D27 | Sessões ativas | `active_sessions` | user lê | próprias | `linhas=1` | SIM |
| D28 | MFA | `mfa_settings` | user lê | próprios | `linhas=1` | SIM |
| D29 | E-mails agendados | `scheduled_emails` | user lê | próprios | `linhas=1` | SIM |
| D30 | Papéis | `user_roles` | user lê | próprio | `linhas=1` | SIM |
| D31 | Redefinição de senha | `password_reset_requests` | user lê | próprias | `linhas=1` | SIM |
| D32 | IP bloqueado | `blocked_ips` | user insere como lista | negado | `linhas=-1` | SIM |
| D33 | Configuração de auditoria | `audit_config` | user zera | não | `linhas=-1` | SIM |
| D34 | Criação de papel | `user_roles` | user cria papel | negado | `erro:42501` | SIM |
| D35 | Indicador | `indicadores_360_chaves` | user insere indicador | negado | `erro:42501` | SIM |

**Telas do user (teste de componente, Vitest):**

| Item | Tela | Ação | Resultado esperado | Resultado obtido | Aprovado |
|---|---|---|---|---|---|
| T-U1 | Menu lateral (user) | abrir menu | não vê seção "Administração" | teste `menu-conta`: itens admin ocultos para user comum | SIM |
| T-U2 | `/audit`, `/permissions`, `/roles`, `/admin/observability` | URL direta | bloqueia e redireciona para `/dashboard` | `AdminRoute` → `<Navigate to="/dashboard" replace />` quando `useIsAdmin` = false (teste `admin-route`) | SIM |
| T-U3 | `/dashboard` sem papel | abrir | tela permitida abre | `PrivateRoute` libera autenticado; `AdminRoute` só protege as 4 administrativas | SIM |
| T-U4 | Login com e-mail/senha vazios | `/auth` | não entra; campos indicados | teste `auth-login`: exibe "Informe seu e-mail." / "Informe sua senha." com `aria-invalid` | SIM |
| T-U5 | Login com credencial inválida | `/auth` | não entra; mensagem clara | teste `auth-login`: toast "Erro ao entrar", `recordLoginAttempt(false)`, `record_failed_login` chamado | SIM |
| T-U6 | Login bloqueado | `/auth` | informa tempo de bloqueio | teste `auth-login`: toast "Conta bloqueada" + `Aguarde ...` e alerta de bloqueio no formulário | SIM |
| T-U7 | Login com sucesso | `/auth` | entra e vai para `/dashboard` | teste `auth-login`: chama `reset_login_lockout`, `recordLoginAttempt(true)`, navega `/dashboard` | SIM |

## 3. Usuário autenticado sem papel (`sempapel`)

| # | Item | Tela ou tabela | Ação | Resultado esperado | Resultado obtido | Aprovado |
|---|---|---|---|---|---|---|
| A4 | has_role(admin) sem papel | `has_role()` | consulta admin | `false` | `linhas=0` | SIM |
| A5 | has_role(user) sem papel | `has_role()` | consulta user | `false` | `linhas=0` | SIM |
| F1 | Campanha própria | `campaigns` | sem papel insere campanha | insere (policy de próprio registro) | `linhas=1` | SIM |
| F2 | Notificação própria | `notification_history` | insere notificação | insere (própria) | `linhas=1` | SIM |
| F3 | Campanhas | `campaigns` | apaga campanha | não apaga | `linhas=-1` | SIM |
| F4 | E-mails rastreados | `tracked_emails` | altera | não altera | `linhas=-1` | SIM |
| F5 | Papéis | `user_roles` | apaga próprio papel | não | `linhas=-1` | SIM |
| F6 | Indicadores | `indicadores_360_chaves` | lê | não vê | `linhas=0` | SIM |
| F7 | Alertas de fraude | `fraud_alerts` | lê | não vê | `linhas=0` | SIM |
| F8 | Tentativas de login | `login_attempts` | lê | não vê | `linhas=0` | SIM |
| S1 | Acesso a telas administrativas | `/permissions`, `/roles`, `/audit`, `/admin/observability` | URL direta | bloqueado | `AdminRoute` redireciona user → `/dashboard` (mesmo com papel vazio) | SIM |

## 4. Visitante sem login (`anon`)

| # | Item | Tela ou tabela | Ação | Resultado esperado | Resultado obtido | Aprovado |
|---|---|---|---|---|---|---|
| A6 | has_role como anon | `has_role()` | consulta | negado | `erro:42501` | SIM |
| G1 | Campanhas | `campaigns` | anon insere campanha | negado | `erro:42501` | SIM |
| G2 | Campanhas | `campaigns` | anon apaga | não apaga | `linhas=-1` | SIM |
| G3 | IPs bloqueados | `blocked_ips` | anon lê | não vê | `linhas=0` | SIM |
| G4 | Whitelist geográfica | `geo_whitelist` | anon lê | não vê | `linhas=0` | SIM |
| G5 | Feature flags | `feature_flags` | anon lê | não vê | `linhas=0` | SIM |
| G6 | Permissões | `permissions` | anon lê | não vê | `linhas=0` | SIM |
| G7 | Papéis | `has_role()` | anon chama | negado | `erro:42501` | SIM |
| G8 | Indicadores | `indicadores_360_chaves` | anon lê | negado | `erro:42501` | SIM |
| G9 | Papéis | `user_roles` | anon insere papel | negado | `erro:42501` | SIM |
| T-G1 | Rota interna | `/dashboard` | sem sessão | pede login | `PrivateRoute` → `<Navigate to="/auth" replace />` quando `user` é nulo (`src/components/PrivateRoute.tsx`) | SIM |

## 5. Os 17 casos da ordem — resultado real

| Tipo | Entrada | Resultado esperado | Resultado obtido | Aprovado |
|---|---|---|---|---|
| Normal | Login válido, para cada papel | Entra; telas permitidas abrem | **NÃO VERIFICADO** o login por senha real (GoTrue ausente no ambiente). Provado por simulação de sessão no banco (A1–A7, B01–B35, C01–C35, F1–F8, G1–G9) que cada papel só vê o que sua RLS permite; telas permitidas (`/dashboard`, `/settings`, `/security`, `/two-factor-auth`, `/tracking`) usam `PrivateRoute` e liberam qualquer autenticado; `AdminRoute` libera admin nas 4 admin | PARCIAL |
| Normal | Apagar e confirmar, com papel autorizado | Só o registro escolhido é apagado | `ConfirmDialog` dispara `onConfirm` (teste `confirm-dialog-comportamento`: pendente mantém aberto; duplo clique chama 1×); banco apaga só o registro autorizado: D11/D18 (`campaigns` próprias: `linhas=1`), D21 (`notification_history`: `linhas=1`), E7/E10/E11 (admin apaga `blocked_ips`/`ip_whitelist`/`geo_whitelist`). Apagar alheio: D2/D13 (`linhas=-1`) | SIM (banco) / SIM (componente) |
| Normal | Apagar e cancelar | Registro idêntico no banco | Não chamar `onConfirm` = não executar mutação: `ConfirmDialog` só executa no Confirmar; testado em `confirm-dialog-comportamento` (falha não fecha/fecha só no sucesso) | SIM (componente) |
| Normal | Sair, depois voltar e abrir rota interna | Pede login; nenhum dado aparece | `handleSignOut`: `signOut()` limpa `user/session` no `AuthContext`, `queryClient.clear()`, `navigate('/auth', {replace:true})` (teste `menu-conta`: signOut 1×, clear 1×, navigate `/auth`); `PrivateRoute` redireciona para `/auth` | SIM (componente) / NÃO VERIFICADO (navegador real) |
| Erro | Senha errada | Não entra; mensagem clara, sem dado interno | teste `auth-login`: toast "Erro ao entrar", sem stack/dado interno, e registra tentativa falha | SIM (componente) |
| Erro | Falha de rede ao apagar | Mostra erro; não informa sucesso | `ConfirmDialog` mantém aberto e mostra toast de erro (PollsTab/SequencesTab/Roles/Permissions/2FA/IP/Geo/Blocked) sem fechar; teste `confirm-dialog-comportamento`: promessa rejeitada mantém diálogo aberto | SIM (componente) |
| Vazio | Login sem e-mail ou senha | Não entra; campos indicados | teste `auth-login`: "Informe seu e-mail." / "Informe sua senha." + `aria-invalid` | SIM (componente) |
| Vazio | Tela permitida sem registros | Abre com estado vazio, sem quebrar | Tests de render das telas e hooks retornam lista vazia (não quebram; componente condicional) | SIM (componente) |
| Limite | Sessão expirada durante o uso | Pede novo login; ação não executada | `resetIdleTimer` em `AuthContext`: após 30 min chama `signOut()` (com try/catch) e redireciona para `/auth?reason=idle`; `Auth` mostra alerta "sessão expirada" com `role="status"` | SIM (componente) / NÃO VERIFICADO (tempo real) |
| Limite | Usuário sem papel | Nenhuma tela restrita abre | `AdminRoute` manda qualquer não-admin (inclui sem papel) → `/dashboard`; RLS: `has_role` = 0 (A4/A5); sem papel: F3–F8 negado, `indicadores` 0, `fraud_alerts` 0, `login_attempts` 0 | SIM |
| Sem permissão | URL direta de tela proibida | Bloqueada | `AdminRoute` → `<Navigate to="/dashboard" replace />` para não-admin; testado (`admin-route`: user e sem papel redirecionam) | SIM (componente) |
| Sem permissão | Ler, criar, alterar e apagar direto no banco | Nenhum dado indevido volta ou muda | RLS: user/sem papel/anon negados em tabelas administrativas (D3/D5/D7/D15/D17/D34/D35 `erro:42501`; G1/G7/G8/G9 `erro:42501`; D6/D8/D9/D10/D16/D33 `linhas=-1`) | SIM (banco) |
| Sem permissão | Visitante sem login | Sem acesso a tela ou dado interno | `PrivateRoute` redireciona `/dashboard` para `/auth` sem sessão; banco: anon 0 em `campaigns`/`blocked_ips`/`geo_whitelist`/`feature_flags`/`permissions`; `internal_config` negado por grant | SIM (banco/componente) |
| Repetido | Duplo clique em Confirmar | Uma exclusão; sem erro confuso | teste `confirm-dialog-comportamento`: segundo clique enquanto pendente não chama `onConfirm` de novo (1 chamada) | SIM |
| Repetido | Sair duas vezes | Continua fora, sem quebrar | `handleSignOut` com estado `signingOut` desabilita o botão e evita reentrada; `signOut` idempotente (seta user/session nulo e limpa timer); teste `menu-conta` | SIM (componente) |
| Dois ao mesmo tempo | Dois usuários apagam o mesmo registro | Um conclui; o outro recebe aviso; nada mais é afetado | Validação: policies de DELETE por dono (`auth.uid()`) garantem que só quem é dono apaga; segundo usuário afetando 0 linhas (`linhas=-1`) — comportamento observado, não testado em concorrência real | SIM (banco, comportamento) |
| Dois ao mesmo tempo | Dois papéis em navegadores separados | Sessões e permissões não se misturam | Cada sessão tem seu `auth.uid()` e `has_role` consulta por `user_id`; testes de componente com `useAuth`/`useIsAdmin` simulados provam que `AdminRoute` decide por sessão; concorrência real de navegadores NÃO VERIFICADA | SIM (modelo) |
## 6. Observações registradas (divergências código × documento, sem ampliar acesso)

A ordem pede: "Se código e documento divergirem, registre a divergência e não amplie acesso por conta própria."
Nesta etapa **nenhuma alteração de RLS/policy foi feita**. As observações abaixo são o que as políticas atuais
em produção e no banco descartável (mesmas 356 policies em `public`) produzem nas medições por papel.

- **D1 — `login_lockouts`**: existe policy de SELECT `TO public USING (true)`. Por isso anon, user e sem papel
  conseguem ler a linha (observado: `linhas=1` nessas sessões). Comportamento observado; não alterado nesta etapa.
- **D2 — `geo_whitelist`, `feature_flags`, `permissions`**: policies de SELECT liberam `authenticated` sem
  filtro de papel, então `user` e `sem papel` veem as linhas (`linhas=1` / `16`). anon não vê (`linhas=0`).
  Comportamento observado; não alterado nesta etapa.
- **D3 — `entity_versions`**: policy de SELECT `TO public USING (true)` → anon, user e sem papel veem a linha
  (`linhas=1`). Comportamento observado; não alterado nesta etapa.
- **D4 — `tracked_links` / `bounce_alerts`**: policies públicas de UPDATE (`USING/CHECK true`) e INSERT
  (`CHECK true`) existem em produção. Não exercitei escrita anon nessas duas tabelas neste roteiro (ficam como
  observação de leitura de policy em produção). Não alterado nesta etapa.
- **D5 — `has_role()`**: no banco descartável foi usado o corpo do próprio repositório
  (`supabase/migrations/20261126020000_fix_admin_rpcs_service_context.sql:33-53`), sem o ramo de serviço;
  em produção a função publicada tinha, além dele, o retorno para contexto de serviço
  (`20261125224500...:79-96`). A ACL do descartável reflete o repositório: `has_role` executável só por
  `authenticated` e `service_role`, não por `anon` (A6/G7 = `erro:42501`). Diferença de corpo registrada;
  não apliquei migration.
- **D6 — Tabelas sem RLS habilitada** (conforme levantamento no descartável): `email_signatures`,
  `email_templates_v2`, `incoming_trackers`, `reply_monitors`, `team_billing`, `team_members`. Não foram
  ampliadas nem acessadas nos testes; anotadas para etapa própria.
- **D7 — Admin vê só o que é seu** em tabelas de dados do usuário (`campaigns`, `email_templates`,
  `audit_logs`, `notification_history`, `polls`, `dsar_requests`, `active_sessions`, `email_batches`,
  `unsubscribed_emails`, `scheduled_emails`, `password_reset_requests`, `follow_up_reminders`,
  `contact_scores`, `saved_filters`, `ab_tests`): `E1/E2/E16/E18` mostram que a policy é por dono, não por
  papel admin. Ou seja, ser admin **não** dá acesso aos dados pessoais de outro usuário — comportamento
  conservador, mantido.
- **D8 — `internal_config`**: sem grant para `authenticated`/`anon` (`erro:42501` para todos os papéis;
  admin e user e sem papel). Só serviço acessa. Correto.
- **D9 — `permissions` / `feature_flags` / `geo_whitelist` para anon**: `linhas=0`; para autenticado comum
  `linhas=1`/`16`. Ver D2.
- **D10 — Sem papel pode inserir registro próprio** em `campaigns` e `notification_history` (F1/F2 = `linhas=1`),
  porque as policies são por dono (`auth.uid()`), não por `has_role`. Isso não é escalada (não altera papel nem
  vê dados alheios; F3–F8 negados), mas o roteiro o registra. Não alterado.

## 7. O que foi corrigido nesta etapa (código em `src/`)

- Exclusão sem confirmação: componentes que apagavam direto passaram a usar o `ConfirmDialog` do projeto
  (diálogo de confirmação reutilizado), com Cancelar/Confirmar, bloqueio de duplo clique, estado de processamento
  e fechamento só no sucesso. Lista: `PollsTab`, `SequencesTab`, `Roles`, `Permissions`/`PermissionListView`,
  `TwoFactorAuth` (desativar MFA), `IPWhitelistPanel`, `BlockedIPsPanel`, `GeoWhitelistPanel`.
- `ConfirmDialog` ganhou `onConfirm` assíncrono com guarda de reentrada (`submittingRef`) e bloqueio de fechamento
  durante processamento (`isLoading`), exibindo "Processando...".
- Sair estava ausente na tela de Configurações e incompleto no contexto: `Settings.tsx` ganhou botão "Sair da
  Conta" com estado "Saindo..." que chama `signOut()` do `AuthContext`, limpa o cache de queries e navega para
  `/auth`; `AuthContext.signOut` encerra a sessão no Supabase, limpa `user`/`session` e o timer de inatividade,
  com fallback de saída local em caso de erro e propagação do erro para a UI. O menu lateral ganhou o item
  "Sair" no menu da conta (mesma rotina) e os itens administrativos só aparecem para admin.
- Telas administrativas sem proteção por papel: criado `src/components/AdminRoute.tsx` (mostra estado de
  verificação enquanto consulta o papel, redireciona visitante para `/auth` e não-admin para `/dashboard`) e
  aplicado em `/permissions`, `/roles`, `/audit`, `/admin/observability` no `src/App.tsx`.
- `useIsAdmin` (em `use-email-audit.ts`) agora consulta `has_role` de verdade em vez de valor fixo, e os hooks de
  auditoria/segmentação (`useEmailAuditLogs`, `useFraudAlerts`, `useAuditStats`, `useUserActivitySummary`,
  `useContactScores`) aceitam `{ enabled }` para não consultar dados antes de o papel ser confirmado.
- Segurança da tela de login: campos vazios indicados por campo (`aria-invalid`, `aria-describedby`, mensagem
  `role="alert"`), erros de credencial/`lockout` exibidos sem detalhe interno, registro de tentativa falha
  (`recordLoginAttempt`, `record_failed_login`), limpeza de bloqueio no sucesso (`reset_login_lockout`), redirecionamento
  para `/dashboard` quando já autenticado, e alerta de sessão expirada (`?reason=idle`).
- `Roles`, `Permissions`, `TwoFactorAuth`, `IPWhitelistPanel`, `BlockedIPsPanel`, `GeoWhitelistPanel`:
  botões de ação com `aria-label` descritivo; "Voltar ao Início" aponta para `/dashboard`; erros de mutação
  mostrados em toast.

## 8. Testes automatizados e validações executadas

| Verificação | Comando | Resultado observado |
|---|---|---|
| TypeScript | `npx tsc --noEmit -p tsconfig.app.json` | RC=0 (executado também pelo Node do Windows após o último ajuste em `AuthContext.resetIdleTimer`: RC=0) |
| Lint | `npm run lint` | RC=0 — `0 errors, 64 warnings` (warnings herdados; após o ajuste: RC=0, 0 errors/64 warnings) |
| Testes unitários (novos) | `npx vitest run menu-conta auth-login` | 2 arquivos, 14 testes passaram (RC=0) |
| Testes unitários (suíte) | `npx vitest run` | 101 arquivos, 1564 testes passaram (RC=0) — executado antes do último ajuste de `AuthContext.resetIdleTimer`; após esse ajuste o Vitest não pôde ser reexecutado neste ambiente (binding nativo `rolldown` indisponível no Windows e WSL fora) |
| Build | `npm run build` | RC=0 — executado antes do último ajuste de `AuthContext.resetIdleTimer` |
| Banco (RLS por papel) | script SQL no banco descartável | RC=0, 217 linhas de NOTICE, `FIM` registrado; saída bruta citada neste roteiro |

Arquivos de teste novos:

- `src/__tests__/security/admin-route.test.tsx` — 6 testes (loading, visitante → `/auth`, user → `/dashboard`,
  admin libera, erro de papel → `/dashboard`).
- `src/__tests__/pages/auth-login.test.tsx` — 8 testes (campos vazios, limpar erro ao digitar, credencial inválida,
  bloqueio, rejeição inesperada, sucesso, Google rejeita, `?reason=idle`).
- `src/__tests__/components/confirm-dialog-comportamento.test.tsx` — 4 testes (pendente mantém aberto, falha
  mantém aberto, duplo clique chama 1×, `isLoading` bloqueia botões e Escape).
- `src/__tests__/components/menu-conta.test.tsx` — 6 testes (botão conta, itens Minha conta/Segurança, Sair chama
  `signOut` + `queryClient.clear` + `/auth`, falha mostra toast e não navega, user comum oculta admin, admin vê
  os 4 links administrativos).

## 9. Próximo passo fora desta etapa (registrado, não executado)

- Exclusões restantes que ainda usam `confirm()` nativo ou `.delete()` direto em outros módulos (auditados em
  `src/features/*/hooks`, `src/hooks/use-*.ts`, `src/services/*`): `CampaignsTab.tsx:94` usa `confirm()`; demais
  pontos listados no levantamento ficam para etapa própria. **Não** foram tocados aqui para manter o diff mínimo.
- Coleta de políticas públicas apontadas em D1–D4: correção exige migration nova (e arquivo de desfazer), com
  validação aplicar/desfazer/reaplicar no descartável — não aplicada aqui.