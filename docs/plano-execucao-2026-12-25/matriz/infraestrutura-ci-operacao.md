# Matriz — Infraestrutura, CI e operação

174 IDs. Volta para o [índice da matriz](../MATRIZ_RASTREABILIDADE.md).

| ID | Fonte | Item | Etapas | Decisão |
| --- | --- | --- | --- | --- |
| REV-01 | conferência de 31/12 | Site parado na versão de 25/12: a Vercel bloqueia toda (…) | E006, E007 | D01 |
| CI-01 | agentes/github-ci | Documento diz que o repositório é privado e que (…) | E137 | D13 |
| CI-03 | agentes/github-ci | Tabela do perímetro diz 'Rulesets: nenhum'. | E116 | – |
| CI-04 | agentes/github-ci | Nenhum job da CI é exigido para merge (só o check externo (…) | E116 | D12 |
| CI-05 | agentes/github-ci | Configuração de merge (auto-merge desligado, branch não é (…) | E005, E116 | D12 |
| CI-06 | agentes/github-ci | Título e mensagem do squash (COMMIT_OR_PR_TITLE / (…) | E005 | – |
| CI-07 | agentes/github-ci | Environments 'production' e 'Preview' sem regra de (…) | E009 | D02 |
| CI-09 | agentes/github-ci | Secrets do environment production: 0 | E005 | – |
| CI-10 | agentes/github-ci | Lista de branches remotas não cita as branches que os (…) | E168 | – |
| CI-11 | agentes/github-ci | Dois jobs 'deploy' do GitHub Actions rodam a cada push e (…) | E112 | D40 |
| CI-12 | agentes/github-ci | Envio de cobertura ao Codecov sem token (o passo nunca (…) | E114 | D40 |
| CI-13 | agentes/github-ci | Teste de carga falhava por falta do secret (…) | E110 | – |
| CI-15 | agentes/github-ci | Deploy das funções de servidor falhava em todo push por (…) | E168 | – |
| CI-16 | agentes/github-ci | Geração diária de tipos do banco continua falhando. | E109 | D38 |
| CI-17 | agentes/github-ci | Teste de carga semanal falha sempre (9 de 9) e roda (…) | E110 | D39 |
| CI-18 | agentes/github-ci | Job 'audit' do ci.yml gera um PDF de mentira e tenta dar (…) | E113 | D40 |
| CI-19 | agentes/github-ci | Workflow Changelog falha em todo push na main desde a PR (…) | E107 | D37 |
| CI-20 | agentes/github-ci | Verificação de saúde do deploy nunca reprova: o job fica (…) | E008 | – |
| CI-21 | agentes/github-ci | Documento lista 12 workflows; são 13 e falta a linha do (…) | E168 | – |
| CI-22 | agentes/github-ci | Linha do ci.yml cita um job `e2e` (só PR) que não existe (…) | E168 | – |
| CI-25 | agentes/github-ci | Auditoria semanal de dependências nunca abre o aviso de (…) | E120 | – |
| CI-26 | agentes/github-ci | Cada push na main reimplanta as 53 funções de servidor de (…) | E117 | D41 |
| CI-27 | agentes/github-ci | Bundle Size é bloqueante e mede um build feito com o (…) | E121 | – |
| CI-30 | agentes/github-ci | Gatilho do teste de carga em PR aponta para funções que (…) | E110 | – |
| CI-31 | agentes/github-ci | Workflow de release nunca rodou e, se rodar, anexa um (…) | E108 | D37 |
| CI-35 | agentes/github-ci | Lint, testes e CodeQL rodam duas vezes em cada push e PR | E115 | D40 |
| CI-37 | agentes/github-ci | Dois arquivos de segurança que nada executa (…) | E122 | D40 |
| CI-38 | agentes/github-ci | Repositório sem CODEOWNERS e sem ação composta (…) | E115 | D40 |
| CI-39 | agentes/github-ci | 11 PRs do Dependabot abertas sem triagem | E118 | – |
| CI-40 | agentes/github-ci | github-ci.md manda não usar `npm run typecheck`. | E168 | – |
| VD-01 | agentes/vercel-deploy | Domínio de produção fuxico-v2.vercel.app no ar | E005 | – |
| VD-02 | agentes/vercel-deploy | Identificação do projeto e do time na Vercel | E002, E169 | D03 |
| VD-08 | agentes/vercel-deploy | Documento afirma que merge na main publica. | E007 | – |
| VD-09 | agentes/vercel-deploy | Jobs de deploy do GitHub Actions dependem de secrets da (…) | E112 | D40 |
| VD-10 | agentes/vercel-deploy | Deploy das funções: correção do --yes entrou. | E117 | – |
| VD-11 | agentes/vercel-deploy | Caminho de hospedagem própria (Dockerfile (…) | E124 | D44 |
| VD-12 | agentes/vercel-deploy | Terraform em infra/terraform nunca aplicado | E126 | D45 |
| VD-13 | agentes/vercel-deploy | Regra de confirmar deploy por curl 200 não prova (…) | E007 | – |
| VD-17 | agentes/vercel-deploy | Nome antigo da chave ainda é ensinado em docs/README.md | E170 | – |
| VD-18 | agentes/vercel-deploy | Variáveis configuradas no painel da Vercel não são (…) | E002 | – |
| VD-19 | agentes/vercel-deploy | .env.example não lista 6 variáveis que o front lê | E170 | – |
| VD-21 | agentes/vercel-deploy | Módulo de cache Upstash sem nenhum uso e que exporia o (…) | E126 | – |
| VD-23 | agentes/vercel-deploy | Proxy de rastreio (pixel e clique) pelo domínio do site | E005, E169 | – |
| MR-01 | agentes/mapa-repo | Contagens do mapa do repositório desatualizadas | E169 | – |
| MR-02 | agentes/mapa-repo | README.md ainda diz 'Edge Functions (14)'; são 53 | E169 | – |
| MR-03 | agentes/mapa-repo | Testes de banco (9 arquivos pgTAP e o arquivo de (…) | E142 | D50 |
| MR-05 | agentes/mapa-repo | Pasta scripts/ sem README e com lista desatualizada no (…) | E017 | – |
| MR-06 | agentes/mapa-repo | Template Terraform sem aplicação | E126 | D45 |
| MR-07 | agentes/mapa-repo | Dockerfile cria o usuário 1001 mas não muda para ele: o (…) | E125 | D44 |
| MR-08 | agentes/mapa-repo | Alertas declarativos sem nada que os leia | E134 | D47 |
| MR-11 | agentes/mapa-repo | Dois gerenciadores de pacote convivendo (…) | E121 | D43 |
| MR-15 | agentes/mapa-repo | Documento diz que o E2E não roda; já foi corrigido | E169 | – |
| MR-16 | agentes/mapa-repo | Testes das funções de servidor não rodam em nenhum (…) | E141 | D50 |
| MR-17 | agentes/mapa-repo | Tabela de portas desatualizada | E169 | – |
| MR-18 | agentes/mapa-repo | Script que finge gerar PDF e roda na CI | E113 | D40 |
| MR-20 | agentes/mapa-repo | Script de seed com endereço de serviço que carrega um (…) | E081 | D09 |
| BD-02 | agentes/banco | Refs antigos de banco ainda citados como vivos em (…) | E169 | – |
| BD-03 | agentes/banco | Caminho de consulta ao banco por API | E013 | – |
| BD-04 | agentes/banco | Conector do banco do Fuxico existe na sessão, mas (…) | E002, E167 | D03 |
| BD-05 | agentes/banco | Proxy de consulta e script com segredo no endereço | E081 | D09 |
| BD-06 | agentes/banco | Quantidade de tabelas e tabelas sem regra de acesso | E003 | – |
| BD-08 | agentes/banco | Contagens do documento de banco desatualizadas | E169 | – |
| BD-09 | agentes/banco | Testes de RLS existem | E142 | – |
| BD-10 | agentes/banco | Não existe supabase/seed.sql | E130 | – |
| BD-11 | agentes/banco | Tipos do banco no front estão atrasados | E109 | – |
| BD-13 | agentes/banco | Regras de migration do documento de banco ignoram o fluxo (…) | E012 | – |
| BD-14 | agentes/banco | 15 migrations antigas fora do padrão de nome (data de 8 (…) | E015 | D02 |
| BD-15 | agentes/banco | Tabelas novas de dezembro sem caso em supabase/tests/rls | E142 | – |
| BD-19 | agentes/banco | Nome da variável da lista de IPs | E122 | – |
| BD-21 | agentes/banco | Não existe ambiente local de banco: `npm run dev` usa o (…) | E130 | – |
| BD-22 | agentes/banco | Documento acusa uma divergência do .env.example que já (…) | E169 | – |
| AG-01 | AGENTS | Instrução dos agentes diz que o repositório é privado. | E137 | D13 |
| AG-02 | AGENTS | AGENTS.md diz que a CI está vermelha por falha de (…) | E167 | – |
| AG-03 | AGENTS | AGENTS.md nega o ruleset que existe desde 29/12 | E116 | – |
| AG-04 | AGENTS | AGENTS.md diz que o banco oficial ainda não foi decidido. | E167 | – |
| AG-05 | AGENTS | AGENTS.md nega o conector do banco do Fuxico | E002 | D03 |
| AG-06 | AGENTS | Contagens de banco do AGENTS.md desatualizadas e (…) | E167 | – |
| AG-07 | AGENTS | AGENTS.md: 52 funções, 12 workflows e nenhum check exigido | E167 | – |
| AG-08 | AGENTS | AGENTS.md diz que faltam os secrets do deploy de funções (…) | E117 | – |
| AG-09 | AGENTS | AGENTS.md diz que a extensão do Chrome usa outro banco. | E167 | – |
| AG-10 | AGENTS | AGENTS.md descreve o typecheck como `tsc --noEmit` puro (…) | E167 | – |
| AG-11 | AGENTS | AGENTS.md subestima o uso de bun na CI | E167 | – |
| AG-12 | AGENTS | AGENTS.md não cita o fluxo oficial de migration com (…) | E012 | – |
| AG-14 | AGENTS | Regra de merge não explica o check 'Liberacao de banco' (…) | E116 | D12 |
| AG-15 | AGENTS | AGENTS.md afirma que merge é produção. | E007 | – |
| VD-22 | agentes/vercel-deploy | Regra 'chave de serviço nunca em VITE_' só existe num (…) | E122 | D40 |
| MR-21 | agentes/mapa-repo | Checagem de pré-deploy sem chamador | E122 | D40 |
| DR-01 | DR_PLAN | Backup do banco: a consulta de 28/11 devolveu a lista de (…) | E005, E127 | D11 |
| DR-02 | DR_PLAN | Recuperação para um minuto exato (PITR) está desligada | E128 | D11 |
| DR-03 | DR_PLAN | Cópia dos arquivos (Storage) em outra região: sem (…) | E005, E127 | D11 |
| DR-04 | DR_PLAN | Infraestrutura como código nunca aplicada | E126 | D45 |
| DR-05 | DR_PLAN | Recriar o banco do zero a partir das migrations nunca foi (…) | E130 | – |
| DR-06 | DR_PLAN | Restaurar backup diário após erro humano | E127 | – |
| DR-07 | DR_PLAN | Voltar o site para a versão anterior pela Vercel | E006 | – |
| DR-09 | DR_PLAN | Teste de restauração do banco nunca foi feito | E129 | D11 |
| ST-01 | STAGING-SETUP | Não existe ambiente de teste (staging) | E131 | D46 |
| ST-02 | STAGING-SETUP | Configuração Terraform do staging é só um arquivo de (…) | E126 | D45 |
| ST-03 | STAGING-SETUP | Script de dados sintéticos do staging nunca rodou e a (…) | E131 | – |
| ST-04 | STAGING-SETUP | Rotina de limpeza dos dados do staging | E131 | D46 |
| ST-05 | STAGING-SETUP | Publicação automática no staging | E131 | D46 |
| ST-06 | STAGING-SETUP | Secrets do staging | E131 | D46 |
| ST-07 | STAGING-SETUP | Scripts de carga e caos sem alvo | E111 | – |
| ST-08 | STAGING-SETUP | Comandos do guia de staging usam nomes de variável que os (…) | E130 | – |
| SL-01 | SLO | Metas de disponibilidade sem nenhuma medição | E132 | D47 |
| SL-02 | SLO | Meta de latência do pixel (100 ms) contradiz a medição (…) | E111 | D39 |
| SL-03 | SLO | Limite de tempo na função de painel operacional | E004, E044 | – |
| SL-04 | SLO | Metas de integridade conferidas só por consulta manual | E004 | – |
| SL-05 | SLO | Nenhum canal de alerta: os avisos são gravados como (…) | E027 | D07 |
| SL-06 | SLO | Erros do front não são enviados a lugar nenhum | E133 | D47 |
| RB-01 | RUNBOOK | Inventário do que roda em produção | E004 | – |
| RB-02 | RUNBOOK | Runbook descreve o docker-compose como ambiente de (…) | E124 | – |
| RB-03 | RUNBOOK | Existe uma função de verificação de saúde pronta e nada a (…) | E008 | – |
| RB-04 | RUNBOOK | Procedimentos operacionais apoiados em funções do banco | E004 | – |
| RB-05 | RUNBOOK | Eventos de segurança graves não chegam a ninguém | E027 | D07 |
| RB-06 | RUNBOOK | Captura de erro do front é um simulacro | E133 | D47 |
| RB-09 | RUNBOOK | Rotinas de manutenção sem nenhum registro de execução (…) | E135 | D48 |
| RB-10 | RUNBOOK | O código lê secrets que não estão na lista dos 8 (…) | E005, E135 | D48 |
| RB-11 | RUNBOOK | Runbook diz que duas variáveis saíram do código. | E036 | – |
| RK-01 | ROLLBACK | Voltar o site para a versão anterior depende só do dono (…) | E135 | D48 |
| RK-03 | ROLLBACK | Comando de volta de função está errado e a volta (…) | E117 | – |
| RK-04 | ROLLBACK | Documento de volta de banco ignora os arquivos de (…) | E012 | – |
| RK-05 | ROLLBACK | Documento nega a tabela de chaves de funcionalidade, que (…) | E052 | D21 |
| DP-01 | DEPLOYMENT | Guia de deploy ensina a aplicar migration e implantar (…) | E012 | – |
| DP-02 | DEPLOYMENT | Guia lista três formas de publicar que não são usadas ou (…) | E124 | – |
| DP-03 | DEPLOYMENT | Guia cita 3 workflows de 13 e descreve o ci.yml como (…) | E168 | – |
| DP-04 | DEPLOYMENT | Guia cita um arquivo de monitoramento que não existe e (…) | E133 | – |
| DP-05 | DEPLOYMENT | Comandos de rollback do guia não existem ou não estão (…) | E135 | – |
| TS-01 | TROUBLESHOOTING | Guia de solução de problemas é genérico e não cita (…) | E186 | – |
| TS-02 | TROUBLESHOOTING | Arquivos do repositório ainda publicam e-mails de um (…) | E097 | D34 |
| RK-02 | ROLLBACK | Documento de rollback parte de que todo merge é (…) | E007 | – |
| FM-01 | FLUXO-MIGRATION | O workflow oficial de migration não consegue rodar: os (…) | E010, E012, E013 | – |
| FM-02 | FLUXO-MIGRATION | A aprovação prometida não existe: o environment (…) | E009 | D02 |
| FM-03 | FLUXO-MIGRATION | O fluxo não aceita o arquivo de desfazer: desfazer uma (…) | E011 | – |
| FM-05 | FLUXO-MIGRATION | O medidor de diferença entre repositório e banco deixa de (…) | E015 | – |
| FM-06 | FLUXO-MIGRATION | A comparação de funções exigida no checklist usa um (…) | E017 | – |
| FM-07 | FLUXO-MIGRATION | 231 das 237 migrations não têm arquivo de desfazer | E012 | D02 |
| FM-08 | FLUXO-MIGRATION | Regra 'ninguém apaga tabela' contradiz a política de (…) | E012 | – |
| FM-10 | scripts/check-migrations.mjs | Guarda de migrations por 'ledger fechado' sem chamador e (…) | E017 | D02 |
| FM-11 | scripts/check-promo-tarefas.mjs | Guarda da cópia do módulo promo-tarefas não roda em (…) | E016 | – |
| FM-12 | FLUXO-MIGRATION | Não se sabe se as 6 migrations com desfazer (2 de 27/11 e (…) | E013, E014 | – |
| FM-14 | FLUXO-MIGRATION | O checklist de migration depende só de disciplina (…) | E016 | – |
| RE-A2 | ROADMAP-EXCELLENCE | Arquivo de 10 regras de alerta que nada lê, com canais (…) | E134 | D47 |
| RE-A3 | ROADMAP-EXCELLENCE | Gravação de sessão do usuário: não existe | E133 | D47 |
| RE-B5 | ROADMAP-EXCELLENCE | Checklist de segurança com 5 itens parciais | E125 | – |
| RE-B7 | ROADMAP-EXCELLENCE | Scripts de teste de caos apontam para um domínio e uma (…) | E111 | D39 |
| RE-C8 | ROADMAP-EXCELLENCE | Terraform nunca aplicado e o template está incompleto | E126 | D45 |
| RE-C9 | ROADMAP-EXCELLENCE | Guia de staging e script de seed entregues. | E131 | D46 |
| RE-C10 | ROADMAP-EXCELLENCE | Proteção Cloudflare (CDN e firewall) nunca aplicada | E126 | D45 |
| RE-C11 | ROADMAP-EXCELLENCE | Geração diária de tipos do banco na CI | E109 | D38 |
| RE-C12 | ROADMAP-EXCELLENCE | Ensaio de recuperação de desastre | E129 | D11 |
| RE-SIM | ROADMAP-EXCELLENCE | Placar de cenários de falha é declarado, não verificado (…) | E185 | – |
| RE-BL1 | ROADMAP-EXCELLENCE | Aplicar o Terraform | E126 | D45 |
| RE-BL2 | ROADMAP-EXCELLENCE | Teste de invasão por empresa externa | E136 | D49 |
| RE-BL3 | ROADMAP-EXCELLENCE | Contas de captura de erro e de monitor de disponibilidade | E132 | D47 |
| RE-BL4 | ROADMAP-EXCELLENCE | WhatsApp oficial | E050 | D19 |
| RE-BL5 | ROADMAP-EXCELLENCE | Rodar o seed de staging e pôr o ensaio de desastre no (…) | E131 | D46 |
| ADR1-01 | adr/001-supabase-backend | Plano do Supabase em uso não está registrado e define se (…) | E005, E127 | D11 |
| ADR7-01 | adr/007-data-retention-policy | Retenção de 180 dias dos eventos de rastreio | E004 | – |
| ADR7-05 | adr/007-data-retention-policy | A política diz que e-mails e campanhas usam exclusão (…) | E098 | D35 |
| ADR7-08 | adr/007-data-retention-policy | A função de apagar os dados de um titular, citada na (…) | E098 | D35 |
| ADR7-09 | adr/007-data-retention-policy | Exportação LGPD (dsar-export) gera arquivo: conflita com (…) | E048 | D17 |
| ADR7-10 | adr/007-data-retention-policy | A política aponta para um contato de encarregado de dados (…) | E097 | D34 |
| ADR7-11 | adr/007-data-retention-policy | A tela de entrada só informa que 'ao entrar, você (…) | E098 | D35 |
| ADR7-12 | adr/007-data-retention-policy | A política diz que IP e navegador são anonimizados na (…) | E098 | D35 |
| ADR7-13 | adr/007-data-retention-policy | Execução automática da retenção e aviso em caso de falha | E004 | – |
| ADR7-14 | adr/007-data-retention-policy | Revisão semestral da política de retenção vence em (…) | E098 | – |
| CT-01 | CONTRIBUTING | Guia de contribuição manda usar bun; o projeto usa npm | E121 | – |
| CT-02 | CONTRIBUTING | Guia exige 80% de cobertura; o piso real da CI é 4% | E114 | D40 |
| CT-03 | CONTRIBUTING | Guia descreve uma equipe e um fluxo de branches que não (…) | E115 | – |
| CT-04 | CONTRIBUTING | Cultura de postmortem declarada e nunca praticada | E134 | D47 |
| CT-05 | CODE_OF_CONDUCT | Código de conduta manda denúncias para um e-mail de (…) | E097 | D34 |
| CT-06 | CHANGELOG | CHANGELOG promete versionamento semântico. | E108 | D37 |
| INF-01 | Dockerfile | A imagem de hospedagem própria não funcionaria se fosse (…) | E125 | D44 |
| INF-02 | docker-compose.yml | docker-compose sobe um Redis que nenhum código usa e (…) | E124 | D44 |
