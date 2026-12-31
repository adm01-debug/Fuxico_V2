# Matriz — Funções de servidor e segurança

146 IDs. Volta para o [índice da matriz](../MATRIZ_RASTREABILIDADE.md).

| ID | Fonte | Item | Etapas | Decisão |
| --- | --- | --- | --- | --- |
| AF-01 | AUDITORIA-FINAL | Tabela de métricas e contagens da auditoria de 28/11 com (…) | E183 | – |
| AF-02 | AUDITORIA-FINAL | Validação de entrada com schema nas edge functions que (…) | E099, E100 | – |
| AF-03 | AUDITORIA-FINAL | Registrar como isentas de schema as funções que não (…) | E101 | D32 |
| AF-04 | AUDITORIA-FINAL | Logger estruturado (_shared/logger.ts) em todas as edge (…) | E102, E103 | – |
| AF-05 | AUDITORIA-FINAL | Teste (index_test.ts) nas funções públicas de tracking (…) | E143 | – |
| AF-06 | AUDITORIA-FINAL | Teste (index_test.ts) nas funções de autenticação, admin (…) | E144 | – |
| AF-07 | AUDITORIA-FINAL | Teste (index_test.ts) nas funções de autenticação, admin (…) | E145 | – |
| AF-08 | AUDITORIA-FINAL | Teste (index_test.ts) nas funções de IA e notificação | E146 | – |
| AF-09 | AUDITORIA-FINAL | Teste (index_test.ts) nas funções de cron e da malha de (…) | E147 | – |
| AF-10 | AUDITORIA-FINAL | Testes dos utilitários compartilhados de acesso: cors (…) | E148 | – |
| AF-11 | AUDITORIA-FINAL | Testes dos utilitários compartilhados de saída: logger (…) | E149 | – |
| AF-12 | AUDITORIA-FINAL | Testes dos utilitários de segurança de _shared que nenhum (…) | E150 | – |
| AF-13 | AUDITORIA-FINAL | Fazer os testes Deno das edge functions rodarem (tarefa (…) | E141 | D50 |
| AF-14 | AUDITORIA-FINAL | Integração/CRM que os documentos antigos davam como pronta | E053 | D22 |
| AF-15 | AUDITORIA-FINAL | Cobertura de testes do front medida e piso do vitest | E139 | – |
| AF-16 | AUDITORIA-FINAL | RLS em 100% das tabelas (medição no banco) | E003 | – |
| AF2E-01 | AUDITORIA-FINAL-v2 | Contagens da auditoria v2 com os números de hoje | E183 | – |
| AF2E-02 | AUDITORIA-FINAL-v2 | Afirmação de que o security-middleware aplica whitelist (…) | E183 | – |
| AF2E-03 | AUDITORIA-FINAL-v2 | Utilitários compartilhados sem teste (cors, rate-limit (…) | E148 | – |
| SF-01 | FUXICO-STATUS-FINAL-2026-01-10 | Placar de contagens do status final com os números de hoje | E183 | – |
| SF-02 | FUXICO-STATUS-FINAL-2026-01-10 | Arquivo types.ts próprio em cada edge function | E105 | D36 |
| SF-03 | FUXICO-STATUS-FINAL-2026-01-10 | Lista nominal das funções sem Zod no status final está (…) | E101 | – |
| SF-05 | FUXICO-STATUS-FINAL-2026-01-10 | Cobertura de testes baixa | E139 | – |
| OW-V2.1 | OWASP-ASVS-L2-CHECKLIST | Senha mínima de 12 caracteres com checagem de vazamento (…) | E087 | D31 |
| OW-V2.2 | OWASP-ASVS-L2-CHECKLIST | MFA obrigatório para quem tem papel admin | E074, E075 | D10 |
| OW-V3.2 | OWASP-ASVS-L2-CHECKLIST | Cookie de sessão HttpOnly + Secure + SameSite | E089 | D31 |
| OW-V4.1 | OWASP-ASVS-L2-CHECKLIST | RLS em 100% das tabelas, com teste pgTAP | E003, E142 | – |
| OW-V4.2 | OWASP-ASVS-L2-CHECKLIST | Autorização no servidor em toda mutação (funções admin_* (…) | E003, E073 | – |
| OW-V5.1 | OWASP-ASVS-L2-CHECKLIST | Validação de entrada com Zod em todas as edges | E100 | – |
| OW-V5.2 | OWASP-ASVS-L2-CHECKLIST | Codificação de saída (escape do React, DOMPurify (…) | E090 | D32 |
| OW-V5.3 | OWASP-ASVS-L2-CHECKLIST | Proteção contra SSRF (url-validator) | E079 | – |
| OW-V6.2 | OWASP-ASVS-L2-CHECKLIST | TLS 1.2+ e HSTS no site | E005 | – |
| OW-V7.1 | OWASP-ASVS-L2-CHECKLIST | Tratamento de erro sem vazamento e log sem dado sensível | E104 | – |
| OW-V8.1 | OWASP-ASVS-L2-CHECKLIST | Criptografia em repouso das colunas sensíveis (pgcrypto) | E092, E093 | D33 |
| OW-V9.1 | OWASP-ASVS-L2-CHECKLIST | Cabeçalhos de segurança no site (CSP em modo bloqueio) | E091 | – |
| OW-V11.1 | OWASP-ASVS-L2-CHECKLIST | Rate limit distribuído e deduplicação de 24 h em eventos (…) | E040, E086 | – |
| OW-V13.1 | OWASP-ASVS-L2-CHECKLIST | Segurança de API documentada em OpenAPI | E187 | – |
| OW-V14.1 | OWASP-ASVS-L2-CHECKLIST | Imagem Docker rodando como usuário não-root | E125 | D44 |
| W3-06 | WAVE3-SCENARIO-SIMULATIONS | Corrida de estado no fluxo de MFA (máquina de estados (…) | E076 | – |
| W3-14 | WAVE3-SCENARIO-SIMULATIONS | Limite de tentativas no pedido de redefinição de senha | E005, E088 | – |
| W3-56 | WAVE3-SCENARIO-SIMULATIONS | Teste de carga k6 validando os endpoints de tracking e o (…) | E111 | D39 |
| W3-15 | WAVE3-SCENARIO-SIMULATIONS | Auditoria de personificação de usuário por admin | E003, E182 | – |
| W3-76 | WAVE3-SCENARIO-SIMULATIONS | Queda de região (depende de multi-região, item C10) | E136 | D49 |
| W3-77 | WAVE3-SCENARIO-SIMULATIONS | Envenenamento de cache de build (endurecimento da CI) | E123 | D32 |
| W3-81 | WAVE3-SCENARIO-SIMULATIONS | Monitor externo de expiração de certificado e de (…) | E132 | D47 |
| W3-88 | WAVE3-SCENARIO-SIMULATIONS | Ambiente de staging (item C9) | E131 | D46 |
| W3-89 | WAVE3-SCENARIO-SIMULATIONS | Recuperação de desastre com perda máxima de 5 minutos (…) | E005, E128 | D11 |
| W3-NV | WAVE3-SCENARIO-SIMULATIONS | Placar '82 mitigados' declarado e não verificado | E181 | – |
| W3-11 | WAVE3-SCENARIO-SIMULATIONS | Mudança de IP no meio da sessão registrada em (…) | E045 | D07 |
| W3-16 | WAVE3-SCENARIO-SIMULATIONS | RLS: '52 tabelas cobertas' por teste pgTAP (cenários 16 a (…) | E142 | – |
| W3-31 | WAVE3-SCENARIO-SIMULATIONS | SQL injection via RPC: 'parametrizado, sem execute_sql' | E081 | – |
| W3-32 | WAVE3-SCENARIO-SIMULATIONS | XSS em e-mail HTML tratado com DOMPurify | E090 | – |
| W3-43 | WAVE3-SCENARIO-SIMULATIONS | ReDoS: 'safe-regex em URL patterns' | E181 | – |
| W3-44 | WAVE3-SCENARIO-SIMULATIONS | Zip bomb em importações: 'limite 10MB' | E181 | – |
| W3-46 | WAVE3-SCENARIO-SIMULATIONS | Robôs de pré-carregamento: 'Bot-Detected + heurística de (…) | E038 | D15 |
| W3-47 | WAVE3-SCENARIO-SIMULATIONS | Abertura do próprio remetente bloqueada ('sender ≠ (…) | E037 | – |
| W3-48 | WAVE3-SCENARIO-SIMULATIONS | Enxurrada de cliques: dedupe por 'tracking_id + IP + 60s' | E040 | – |
| W3-49 | WAVE3-SCENARIO-SIMULATIONS | Repetição do pixel: 'dedup 24h window' | E040 | D15 |
| W3-51 | WAVE3-SCENARIO-SIMULATIONS | Vazamento de Referer: 'Referrer-Policy: no-referrer' | E181 | – |
| W3-55 | WAVE3-SCENARIO-SIMULATIONS | Roubo de cookie: 'HttpOnly + Secure + SameSite' | E089 | – |
| W3-57 | WAVE3-SCENARIO-SIMULATIONS | Laço infinito em sequência: 'max_iterations check' | E182 | – |
| W3-58 | WAVE3-SCENARIO-SIMULATIONS | Lembrete duplicado barrado por 'unique constraint' | E003, E096 | – |
| W3-60 | WAVE3-SCENARIO-SIMULATIONS | Assinatura de webhook de sequências (…) | E080 | D29 |
| W3-73 | WAVE3-SCENARIO-SIMULATIONS | Inchaço de índice: 'REINDEX CONCURRENTLY documentado' | E182 | – |
| W3-85 | WAVE3-SCENARIO-SIMULATIONS | Partida a frio das edges: 'warmup no cron' | E004, E182 | – |
| W3-92 | WAVE3-SCENARIO-SIMULATIONS | Envio duplicado: 'botão disabled + idempotency key' | E182 | – |
| W3-106 | WAVE3-SCENARIO-SIMULATIONS | LGPD (cenários 106 a 115) cobertos em (…) | E034 | – |
| SY-0 | SYSTEM_AUDIT | Cabeçalho da auditoria de março/2026 com números e (…) | E184 | – |
| SY-1.1 | SYSTEM_AUDIT | Credenciais do .env no repositório | E005, E082 | D09 |
| SY-1.3 | SYSTEM_AUDIT | Redirecionamento aberto em track-link | E078, E079 | – |
| SY-1.7 | SYSTEM_AUDIT | Verificação de JWT na borda (verify_jwt) nas funções (…) | E072, E073 | D27 |
| SY-1.8 | SYSTEM_AUDIT | Rate limit distribuído (hoje em memória por instância) | E085, E086 | D30 |
| SY-1.10 | SYSTEM_AUDIT | Canal Realtime de notificações sem filtro por usuário | E083, E084 | – |
| SY-1.13 | SYSTEM_AUDIT | Sessão guardada no armazenamento do navegador | E089 | D31 |
| SY-2.2 | SYSTEM_AUDIT | Contador de inscritos da sequência (total_enrolled) (…) | E042 | – |
| SY-2.4 | SYSTEM_AUDIT | Busca textual sem paginação | E060 | – |
| SY-3.2 | SYSTEM_AUDIT | Chaves estrangeiras para auth.users sem ON DELETE | E095 | – |
| SY-3.3 | SYSTEM_AUDIT | Constraints CHECK ausentes | E096 | D32 |
| SY-4.1 | SYSTEM_AUDIT | Deploy de mentira no ci.yml | E112 | D40 |
| SY-4.2 | SYSTEM_AUDIT | docker-compose desatualizado e Redis sem uso | E124 | D44 |
| SY-5.1 | SYSTEM_AUDIT | Testes de segurança de integração, de invasão (…) | E160 | D50 |
| SY-5.2 | SYSTEM_AUDIT | Separar hooks em camadas (services / hooks / utils) | E165 | D36 |
| SY-7.MFA | SYSTEM_AUDIT | MFA com TOTP e WebAuthn | E076 | D10 |
| SY-7.RATE | SYSTEM_AUDIT | Rate limit abaixo do padrão de mercado | E085 | – |
| SY-7.CSP | SYSTEM_AUDIT | CSP com nonces/hashes | E091 | – |
| SY-7.RLS | SYSTEM_AUDIT | RLS com validação automática | E142 | – |
| SY-7.TESTES | SYSTEM_AUDIT | Testes unitários + integração + E2E | E141 | – |
| SY-7.CICD | SYSTEM_AUDIT | Pipeline com deploy, análise estática e análise dinâmica | E184 | – |
| SY-7.MON | SYSTEM_AUDIT | Monitoramento com alertas que chegam a alguém | E027 | D07 |
| SY-9.COV | SYSTEM_AUDIT | Piso de cobertura de 60% declarado | E139 | – |
| SY-9.SELF | SYSTEM_AUDIT | Correção da detecção de abertura pelo próprio remetente | E037 | – |
| SY-9.HTML | SYSTEM_AUDIT | HTML de e-mail sanitizado nas funções de envio | E035 | – |
| E3-01 | SYSTEM_AUDIT_ENTERPRISE_V3 | Cobertura de testes de 85% declarada | E139 | – |
| E3-02 | SYSTEM_AUDIT_ENTERPRISE_V3 | Contagem de funções com protectedHandler | E184 | – |
| E3-03 | SYSTEM_AUDIT_ENTERPRISE_V3 | Funções fora dos wrappers sem checagem de autorização (…) | E071, E072 | – |
| E3-05 | SYSTEM_AUDIT_ENTERPRISE_V3 | Integração com WhatsApp | E050 | D19 |
| E3-06 | SYSTEM_AUDIT_ENTERPRISE_V3 | Geolocalização por IP (geo-lookup) devolve dado fixo | E041 | D15 |
| E3-07 | SYSTEM_AUDIT_ENTERPRISE_V3 | Canal de alerta operacional | E027 | D07 |
| I6-01 | IMPLEMENTACAO-CONCLUIDA-v6 | Itens confirmados: cabeçalhos nas edges e na página (…) | E004 | – |
| I6-02 | IMPLEMENTACAO-CONCLUIDA-v6 | Cobertura real e piso do vitest | E139 | – |
| I6-03 | IMPLEMENTACAO-CONCLUIDA-v6 | Dívidas que desmentem o '100% concluído' | E027 | – |
| I6-04 | IMPLEMENTACAO-CONCLUIDA-v6 | Testes pgTAP de RLS rodando na CI | E142 | D50 |
| I6-05 | IMPLEMENTACAO-CONCLUIDA-v6 | Afirmação de que a whitelist de IP vale para toda função | E184 | – |
| I6-06 | IMPLEMENTACAO-CONCLUIDA-v6 | Rate limit 'existe' (sem dizer que é em memória) | E085 | – |
| I8-01 | IMPLEMENTACAO-COMPLETA-v8 | Whitelist de IP não é controle de acesso (qualquer (…) | E077 | D28 |
| I8-02 | IMPLEMENTACAO-COMPLETA-v8 | Fase 1: rate limit e cabeçalhos de segurança nas edges | E086 | – |
| I8-03 | IMPLEMENTACAO-COMPLETA-v8 | Fases 2 a 6 (scripts, providers, testes de (…) | E184 | – |
| IP-01 | IP-SECURITY | Número de funções em que a checagem de IP é aplicada | E187 | – |
| IP-02 | IP-SECURITY | Exemplo de verificação usa uma função que não passa pela (…) | E187 | – |
| IP-03 | IP-SECURITY | Variáveis ALLOWED_IPS e ENVIRONMENT em produção | E005, E077 | D28 |
| API-01 | API-REFERENCE-COMPLETE | Referência OpenAPI cobrindo todas as edge functions | E189 | – |
| API-02 | openapi.yaml | Parâmetros dos endpoints públicos de tracking no OpenAPI (…) | E188 | – |
| API-03 | API | Quatro referências descrevem create-tracking e (…) | E188 | – |
| API-04 | API-REFERENCE | Corpos de requisição da referência de janeiro/2026 não (…) | E188 | – |
| API-05 | API-REFERENCE-COMPLETE | geo-lookup e health-check descritos de forma diferente do (…) | E041 | – |
| API-06 | API | Tabela de limites de requisição das referências | E086, E188 | – |
| API-07 | API-REFERENCE-COMPLETE | Autenticação e eventos de webhook da referência completa | E188 | – |
| API-08 | supabase/functions/mcp-query/index.ts | Proxy de SQL (mcp-query) e script com endereço sensível (…) | E081 | D09 |
| API-09 | swagger.json | swagger.json antigo (5 endpoints, repositório e servidor (…) | E188 | – |
| RD-01 | agentes/regras-dominio | Destino do proxy de tracking descrito no documento | E039 | – |
| RD-02 | agentes/regras-dominio | Tabela de caminhos de captura e detecção de (…) | E038, E039 | – |
| RD-03 | agentes/regras-dominio | Regra de abertura pelo próprio remetente (2 minutos) | E037 | D15 |
| RD-04 | agentes/regras-dominio | Lista de descadastro consultada antes de qualquer envio (…) | E033, E034 | – |
| RD-05 | agentes/regras-dominio | Contagem de funções por tipo de autorização no documento (…) | E187 | – |
| RD-06 | agentes/regras-dominio | Canal de alerta de segurança que chegue a uma pessoa | E027 | D07 |
| RD-07 | agentes/regras-dominio | Funções de IA dependem de um secret que o RUNBOOK diz não (…) | E005, E036 | D14 |
| RD-08 | agentes/regras-dominio | Sequências e envios em massa gravam fila mas nenhum (…) | E031, E032, E035 | D08 |
| RD-09 | agentes/regras-dominio | Descrição do MFA no documento de regras | E076 | – |
| RD-11 | agentes/regras-dominio | Lista de rotas e herança do Lovable descritas no documento | E094 | D32 |
| ADR2-01 | adr/002-edge-functions-architecture | Suíte de testes de integração das edge functions | E141 | – |
| ADR2-02 | adr/002-edge-functions-architecture | Padrão de CORS decidido x código | E094 | D32 |
| ADR2-03 | adr/002-edge-functions-architecture | Validação Zod em todos os endpoints | E100 | – |
| ADR2-04 | adr/002-edge-functions-architecture | Log estruturado em todas as funções | E103 | – |
| ADR2-05 | adr/002-edge-functions-architecture | Rate limit: janela deslizante e Deno KV | E085 | – |
| ADR2-06 | adr/002-edge-functions-architecture | Tabela de autenticação por categoria e aquecimento das (…) | E186 | – |
| ADR4-02 | adr/004-security-audit-hardening | Piso de cobertura de 60% | E139 | – |
| ADR4-03 | adr/004-security-audit-hardening | Consequências do ADR de segurança que o código não cumpre (…) | E090 | – |
| ADR6-01 | adr/006-validation-strategy | Fonte única de schemas compartilhada entre front e edge (…) | E105 | D36 |
| ADR6-02 | adr/006-validation-strategy | Trocar conversões de tipo inseguras por validação | E105 | – |
| SE-01 | SECURITY | Número de funções com whitelist no SECURITY.md | E187 | – |
| SE-02 | SECURITY | Versões suportadas, e-mail de contato e prazos de resposta | E097 | D34 |
| SE-03 | SECURITY | Limites de requisição declarados no SECURITY.md | E187 | – |
| SE-04 | SECURITY | Validação Zod declarada como geral | E100 | – |
| SE-05 | SECURITY | Autenticação JWT e cabeçalhos de segurança 'em todas as (…) | E104 | – |
| SE-06 | SECURITY | Registro de todos os acessos (sucessos, IPs bloqueados (…) | E086, E103 | – |
| SE-07 | SECURITY | Itens do SECURITY.md que conferem ou dependem do banco | E003 | – |
