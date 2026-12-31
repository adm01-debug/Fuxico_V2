# Onda 5: Rotinas, publicação e operação — E122 a E129

Objetivo: as rotinas automáticas da main ficam verdes pelo motivo certo, e backup, ambiente de teste e monitoramento saem do papel ou saem dos documentos. Leia antes as [regras globais](../PLANO_200_ETAPAS.md#4-regras-globais-de-execução).

### E122 — Decidir os dois arquivos de segurança e o pré-deploy que nada executa

- **Rastreio:** CI-37, VD-22, MR-21, BD-19
- **Onda / ordem:** onda 5 · depois de E115 · paralelizável com E116, E117, E120
- **Objetivo de negócio:** regra de segurança que só existe em arquivo morto vira checagem ou sai.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D40
- **Contexto mínimo:** fonte `agentes/github-ci`, `agentes/vercel-deploy`, `agentes/mapa-repo`, `agentes/banco`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (CI-37) Dois arquivos de segurança que nada executa: .secret-scan.yml e (…): PR de remoção de código morto: apagar .secret-scan.yml e scripts/check-security.sh.
  2. (CI-37) PR de documentação: tirar as menções em docs/agentes/github-ci.md:105-107, docs/agentes/vercel-deploy.md:71-72 e docs/agentes/mapa-repo.md:43, :109.
  3. (BD-19) Nome da variável da lista de IPs: leitura: listar os nomes dos secrets das funções (RB-10) e conferir se ALLOWED_IPS existe.
- **Escopo — NÃO fazer:** Não ligar o script quebrado na CI.
- **Arquivos/objetos esperados:** `.secret-scan.yml`, `scripts/check-security.sh`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] `rg -c 'check-security|secret-scan' --hidden -g '!.git' -g '!CHANGELOG.md' -g '!docs/garimpo/**' .` → 0 ocorrências
  - [ ] `rg -c 'WHITELISTED_IPS' --hidden -g '!.git' -g '!docs/**' -g '!CHANGELOG.md' .` → 0 ocorrências
  - [ ] Ver CI-37
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: CI-37, BD-19, VD-22, MR-21 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E123 — Fixar as actions dos workflows por versão exata e declarar permissões mínimas

- **Rastreio:** W3-77
- **Onda / ordem:** onda 5 · depois de E115 · paralelizável com E121, E125, E126
- **Objetivo de negócio:** atualização silenciosa de uma action de terceiros não muda o que a rotina faz.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D32
- **Contexto mínimo:** W3-77 (`WAVE3-SCENARIO-SIMULATIONS`): As actions dos workflows são referenciadas por tag móvel, não por SHA (ex.: actions/checkout@v7 em 22 usos, amondnet/vercel-action@v42).
- **Escopo — fazer:**
  1. PR de preparação (sim do dono - workflows): fixar cada 'uses:' no SHA do commit da versão em uso, com a tag em comentário, nos 13 arquivos de .github/workflows.
  2. PR 2: declarar 'permissions:' mínimas no topo dos 10 workflows que não declaram (só changelog.yml, migrations-producao.yml e release.yml têm). O Dependabot já cobre github-actions (.github/dependabot.yml:33), então os SHAs passam a ser atualizados por PR.
- **Escopo — NÃO fazer:** Workflows só com o sim do dono; não mudar a lógica dos jobs no mesmo PR.
- **Arquivos/objetos esperados:** `.github/workflows/changelog.yml`, `.github/workflows/migrations-producao.yml`, `.github/workflows/release.yml`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] grep -rhoE 'uses: [^ ]+@v[0-9]+' .github/workflows | wc -l -> 0
  - [ ] grep -c '^permissions:' .github/workflows/*.yml -> 1 em cada um dos 13 arquivos
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: W3-77 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E124 — Decidir a hospedagem própria que existe no repositório e ninguém usa

- **Rastreio:** VD-11, INF-02, SY-4.2, RB-02, DP-02
- **Onda / ordem:** onda 5 · depois de E001 · paralelizável com E113, E115, E121
- **Objetivo de negócio:** sobra um só caminho de publicação documentado.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D44
- **Contexto mínimo:** fonte `agentes/vercel-deploy`, `docker-compose.yml`, `SYSTEM_AUDIT`, `RUNBOOK`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (VD-11) Caminho de hospedagem própria (Dockerfile, docker-compose, nginx) existe e nenhum (…): decisão do dono (manter ou remover).
  2. (VD-11) Se remover: PR (deixar aberta, chamar o dono) apagando Dockerfile, docker-compose.yml, nginx.conf, docker/nginx.conf e .dockerignore.
  3. (VD-11) PR de documentação: tirar o self-host de docs/agentes/vercel-deploy.md:32-33, docs/agentes/mapa-repo.md:45, docs/DEPLOYMENT.md:67-75 e docs/RUNBOOK.md:16-17.
  4. (INF-02) docker-compose sobe um Redis que nenhum código usa e publica a porta dele: se manter: PR (deixar aberta, chamar o dono) em docker-compose.yml removendo redis, depends_on e redis_data.
  5. (SY-4.2) Decisão junto com SY-1.8: se o contador de limite for para o Postgres, remover o serviço redis do docker-compose.yml (sim do dono - infra) e apagar src/lib/upstash-cache.ts com o teste (R0).
  6. (RB-02) Runbook descreve o docker-compose como ambiente de desenvolvimento: PR de documentação em docs/RUNBOOK.md:16-17 (após VD-11).
  7. (DP-02) Guia lista três formas de publicar que não são usadas ou não funcionam: PR de documentação em docs/DEPLOYMENT.md:55-85 (após VD-11).
- **Escopo — NÃO fazer:** Não criar pipeline de imagem sem a decisão.
- **Arquivos/objetos esperados:** `docker-compose.yml`, `src/lib/upstash-cache.ts`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] rg -c 'redis' docker-compose.yml -> 0
  - [ ] ls src/lib/upstash-cache.ts -> não existe
  - [ ] Se remover: `ls Dockerfile docker-compose.yml nginx.conf docker 2>/dev/null | wc -l` → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: SY-4.2, VD-11, RB-02, DP-02, INF-02 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E125 — Se a hospedagem própria ficar: consertar a imagem e tirar o root

- **Rastreio:** INF-01, MR-07, OW-V14.1, RE-B5
- **Onda / ordem:** onda 5 · depois de E124 · paralelizável com E115, E121, E123
- **Objetivo de negócio:** a imagem, se mantida, sobe e não roda como administrador.
- **Tipo:** ci · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D44
- **Contexto mínimo:** fonte `Dockerfile`, `agentes/mapa-repo`, `OWASP-ASVS-L2-CHECKLIST`, `ROADMAP-EXCELLENCE`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (INF-01) Se manter: PR (deixar aberta, chamar o dono) no Dockerfile com `ARG VITE_SUPABASE_URL` e `ARG VITE_SUPABASE_PUBLISHABLE_KEY` no estágio de build e `npm ci` sem `--legacy-peer-deps`.
  2. (INF-01) Mesma PR em nginx.conf: dois `location` com proxy para as funções track-pixel e track-link e o hash do script embutido na política de conteúdo.
  3. (INF-01) Mesma PR: apagar docker/nginx.conf (duplicado).
  4. (INF-01) Workflow de PR que monta a imagem (`docker build`) e faz `curl /health` e `curl -I '/api/public/track/open.gif?tp=x'` no contêiner.
  5. (MR-07) Se manter: PR (deixar aberta, chamar o dono) no Dockerfile (USER appuser, porta 8080), nginx.conf:2 (listen 8080) e docker-compose.yml:7 (3000:8080).
  6. (MR-07) PR de documentação em docs/agentes/mapa-repo.md:45.
  7. (OW-V14.1) Imagem Docker rodando como usuário não-root: verificação: docker build . && docker run --rm <img> id -u -> diferente de 0; HEALTHCHECK passa.
  8. (RE-B5) Checklist de segurança com 5 itens parciais: PR de documentação em docs/OWASP-ASVS-L2-CHECKLIST.md:16 (36 de 53) e :27 (após MR-07/VD-11).
- **Escopo — NÃO fazer:** Nada disso antes da decisão VD-11; não publicar imagem em registro.
- **Arquivos/objetos esperados:** `supabase/functions/track-pixel/index.ts`, `supabase/functions/track-link/index.ts`, `docker-compose.yml`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] grep -c '^USER' Dockerfile -> >= 1 (ou base nginx-unprivileged)
  - [ ] docker run --rm <img> id -u -> != 0
  - [ ] `rg -c '^USER appuser' Dockerfile` → 1 (ou o arquivo não existe, se VD-11 = remover)
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Run na `main` com o passo novo executado (link)
  - [ ] Matriz: OW-V14.1, MR-07, RE-B5, INF-01 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR do workflow · **Se travar:** regra 11.

### E126 — Decidir Terraform, Cloudflare e cache Upstash, nunca aplicados

- **Rastreio:** RE-C8, VD-12, MR-06, DR-04, ST-02, RE-BL1, RE-C10, VD-21, RE-F29
- **Onda / ordem:** onda 5 · depois de E001 · paralelizável com E123, E130, E131
- **Objetivo de negócio:** os documentos param de contar infraestrutura que não existe.
- **Tipo:** docs · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D45
- **Contexto mínimo:** fonte `ROADMAP-EXCELLENCE`, `agentes/vercel-deploy`, `agentes/mapa-repo`, `DR_PLAN`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (RE-C8) Terraform nunca aplicado e o template está incompleto: decisão do dono.
  2. (RE-C8) Se remover: PR (deixar aberta, chamar o dono) apagando infra/terraform/.
  3. (RE-C8) PR de documentação em docs/ROADMAP-EXCELLENCE.md:28, :30, :44, docs/DR_PLAN.md:23, docs/STAGING-SETUP.md:11, docs/agentes/vercel-deploy.md:34-35 e docs/agentes/mapa-repo.md:44.
  4. (RE-C10) Proteção Cloudflare (CDN e firewall) nunca aplicada: registrar a decisão em docs/ROADMAP-EXCELLENCE.md:30 (junto com RE-C8).
  5. (VD-21) PR de remoção de código morto: apagar src/lib/upstash-cache.ts, src/__tests__/lib/upstash-cache.test.ts e as menções em docs/agentes/vercel-deploy.md:61, :69-70 e docs/agentes/mapa-repo.md:31.
  6. (RE-F29) Decisão do dono; se apagar: PR removendo src/lib/upstash-cache.ts, src/__tests__/lib/upstash-cache.test.ts e as duas variáveis de docs/agentes/vercel-deploy.md:61.
  7. (RE-F29) PR só de docs: tirar a linha F29 de docs/ROADMAP-EXCELLENCE.md ou marcar "removido".
- **Escopo — NÃO fazer:** Não rodar `terraform apply` nem `init` com credenciais reais sem o dono.
- **Arquivos/objetos esperados:** `docs/ROADMAP-EXCELLENCE.md`, `docs/DR_PLAN.md`, `docs/STAGING-SETUP.md`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] Decisão registrada com data em `docs/ROADMAP-EXCELLENCE.md`
  - [ ] Se remover: `ls infra/terraform` não existe mais na `main`
  - [ ] grep -rc "VITE_UPSTASH" src → 0
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: IDs que esta etapa fecha → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E127 — Registrar plano contratado, backups e cópia de arquivos, e decidir o que falta

- **Rastreio:** DR-01, ADR1-01, DR-03, DR-06
- **Onda / ordem:** onda 5 · depois de E005 · paralelizável com E130–E132
- **Objetivo de negócio:** fica escrito se existe backup do banco e de quando é o último.
- **Tipo:** docs · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D11
- **Contexto mínimo:** fonte `DR_PLAN`, `adr/001-supabase-backend`; cada passo traz o ID do item, e o título está na matriz.
- **Escopo — fazer:**
  1. (DR-01) Backup do banco: a consulta de 28/11 devolveu a lista de backups vazia: decisão do dono sobre o plano/backup.
  2. (DR-01) PR de documentação em docs/DR_PLAN.md:5-26 com o resultado e a data.
  3. (ADR1-01) Plano do Supabase em uso não está registrado e define se existe backup: PR de documentação acrescentando ao ADR a seção 'Estado em <data>' com plano e limites.
  4. (DR-03) Cópia dos arquivos (Storage) em outra região: sem evidência: PR de documentação em docs/DR_PLAN.md:22.
- **Escopo — NÃO fazer:** Não gerar cópia do banco para dentro de repositório nem para lugar público.
- **Arquivos/objetos esperados:** `docs/DR_PLAN.md`, `docs/adr/001-supabase-backend.md`.
- **Checklist de conclusão:**
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] `jq '.backups|length'` da resposta → ≥ 1 e data do último backup ≤ 24h
  - [ ] Linha 22 do documento passa a dizer 'ativa' ou 'inexistente (risco aceito em <data>)'
  - [ ] Ver DR-09
  - [ ] CI verde e PR mergeada na `main`
  - [ ] Matriz: DR-01, DR-03, DR-06, ADR1-01 → resolvido
- **Evidência a anexar:** PR, run e saída dos comandos · **Rollback:** reverter a PR · **Se travar:** regra 11.

### E128 — Decidir a recuperação para um minuto exato (PITR)

- **Rastreio:** DR-02, W3-89
- **Onda / ordem:** onda 5 · depois de E127 · paralelizável com E130–E132
- **Objetivo de negócio:** define-se quanto dado a empresa aceita perder num desastre.
- **Tipo:** config · **Risco:** R3 · **Esforço:** P · **Aprovação humana:** sim
- **Decisão pendente:** D11
- **Contexto mínimo:** DR-02 (`DR_PLAN`): Decidir se ativa o PITR. Sem ele a perda possível é de até 24h (se houver backup diário, DR-01). · W3-89 (`WAVE3-SCENARIO-SIMULATIONS`): O cenário diz que o PITR está contratado; só o painel do Supabase prova. Não há registro de teste de restauração no repo.
- **Escopo — fazer:**
  1. (DR-02) Decisão do dono.
  2. (DR-02) Se sim: o dono ativa no painel do Supabase; verificação pela API de backups (`pitr_enabled`).
  3. (DR-02) PR de documentação em docs/DR_PLAN.md:21-30 e docs/ROLLBACK.md:45-46.
  4. (W3-89) Se false: levar ao dono (custo) e corrigir o item 89 do documento para 🔴 sem 'contratado'.
  5. (W3-89) Se true: agendar com o dono um ensaio de restauração em projeto separado e registrar a data em docs/RUNBOOK.md.
- **Escopo — NÃO fazer:** Não ativar complemento pago sem o dono.
- **Arquivos/objetos esperados:** `docs/DR_PLAN.md`, `docs/ROLLBACK.md`, `docs/RUNBOOK.md`.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] GET database/backups -> pitr_enabled: true
  - [ ] `jq .pitr_enabled` da resposta da API de backups → true (se a decisão for ativar)
  - [ ] Ajuste aplicado e lido depois, com data (segredo: só o nome)
  - [ ] Verificado em produção (consulta ou chamada real)
  - [ ] Matriz: W3-89, DR-02 → resolvido
- **Evidência a anexar:** leitura antes e depois, com data · **Rollback:** voltar ao valor anterior registrado · **Se travar:** regra 11.

### E129 — Fazer o primeiro ensaio de restauração do banco em projeto separado

- **Rastreio:** DR-09, RE-C12
- **Onda / ordem:** onda 5 · depois de E127 · paralelizável com E132–E134
- **Objetivo de negócio:** o backup passa a ser um backup testado.
- **Tipo:** verificação · **Risco:** R3 · **Esforço:** M · **Aprovação humana:** sim
- **Decisão pendente:** D11
- **Contexto mínimo:** DR-09 (`DR_PLAN`): Fazer o primeiro ensaio: restaurar o backup mais recente num projeto temporário e conferir as 3 contagens do procedimento (tracked_emails (…). · RE-C12 (`ROADMAP-EXCELLENCE`): Ensaio de recuperação de desastre.
- **Escopo — fazer:**
  1. Verificação só leitura na produção: anotar `select count(*) from tracked_emails`, `select count(*) from auth.users` e `select max(end_time) from cron.job_run_details`.
  2. Com o sim do dono: restaurar o backup em projeto temporário, repetir as 3 consultas e comparar.
  3. Apagar o projeto temporário (com o dono) e registrar data, tempo gasto e resultado em docs/DR_PLAN.md:59-64.
  4. Criar lembrete trimestral (rotina do dono) para repetir.
- **Escopo — NÃO fazer:** Não restaurar por cima da produção; não copiar dado real para ambiente permanente.
- **Arquivos/objetos esperados:** só o registro neste plano.
- **Checklist de conclusão:**
  - [ ] Estado anterior registrado
  - [ ] Aprovação humana registrada (quem/quando) antes de aplicar
  - [ ] `rg -c 'Ultimo teste registrado.*nenhum' docs/DR_PLAN.md` → 0
  - [ ] As 3 contagens do projeto restaurado batem com as do momento do backup
  - [ ] Ver DR-09
  - [ ] Resultado registrado no plano + decisão de fluxo (seguir / fechar item)
  - [ ] Matriz: DR-09, RE-C12 → resolvido
- **Evidência a anexar:** saída das leituras, com data · **Rollback:** parar e voltar ao estado anterior registrado · **Se travar:** regra 11.
