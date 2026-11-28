# Staging Environment — Setup

> Revisado em 28/11/2026. **Nao existe ambiente de staging.** Este documento descreve o que seria
> preciso para criar um, nao algo que ja roda. Nenhum dos passos abaixo foi executado.

## O que falta hoje

| Item                                                         | Estado                                                                                                           |
| ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Projeto Supabase de staging                                  | nao existe                                                                                                       |
| Workspace Terraform `staging`                                | so `infra/terraform/envs/staging.tfvars.example` (exemplo, nao aplicado)                                         |
| Script `seed:staging`                                        | **existe** — `scripts/seed-staging.ts` + entrada no `package.json`; recusa rodar se a URL não contiver `staging` |
| Edge function `reset-staging-data`                           | **nao existe**                                                                                                   |
| Job `deploy-staging` nos workflows                           | **nao existe**                                                                                                   |
| Secrets `STAGING_SUPABASE_URL` / `STAGING_SUPABASE_ANON_KEY` | nao configurados                                                                                                 |
| `loadtests/` (k6)                                            | **existem**: `performance.js`, `chaos.js`, `chaos-extended.js` — mas sem ambiente alvo                           |

## Como criar (se for decidido)

1. Criar projeto Supabase novo e anotar `project-ref`.
2. `supabase db push --project-ref <staging>` — aplica as 229 migrations.
3. Script de seed **já existe** (`scripts/seed-staging.ts`, com guarda que recusa rodar fora de staging). Cria 100 usuários × 500 e-mails em `tracked_emails`. **Nunca executado** — não há ambiente de staging.
4. Configurar os secrets no GitHub: `STAGING_SUPABASE_URL`, `STAGING_SUPABASE_ANON_KEY`.
5. Adicionar um job `deploy-staging` no workflow de deploy, condicionado a uma branch `staging`.
6. Rodar `PW_BASE_URL=https://<staging> npm run test:e2e` e
   `STAGING_URL=https://<staging> k6 run loadtests/performance.js`.

## Dados

- So sinteticos. Nunca copiar producao para staging (LGPD).
- Reset: precisa de job proprio de cron; hoje nao ha.

## Custo

Um segundo projeto Supabase tem custo mensal. Decisao do dono antes de qualquer passo acima.
