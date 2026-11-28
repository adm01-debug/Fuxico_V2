# GitHub (perímetro, CI, workflows) — referência para agentes

Ler quando mexer em settings do repo, `.github/workflows/`, ou quando um merge ou um workflow falhar de
forma estranha.

## Escrita no GitHub

- Repo `adm01-debug/Fuxico_V2` (grafia canônica; a API aceita `fuxico_v2`), branch `main`, **privado**,
  licença MIT, linguagem TypeScript.
- **Escrita: somente MCP `GITHUB - MCP - FOREVER`** (`github_push_files`). O MCP padrão do GitHub retorna
  403 em write. `github_push_files` sobrescreve o arquivo — mande o conteúdo integral com apenas a mudança
  semântica, e confira depois que o arquivo remoto bate com o que você testou. Ele aceita `files` e
  `delete` no mesmo commit (1 commit atômico).
- Commits: `<tipo>(<escopo>): <assunto>` sem ponto final, cabeçalho ≤ 100 caracteres; tipos do
  `@commitlint/config-conventional` (`commitlint.config.js`): `build chore ci docs feat fix perf refactor
revert style test`. Não há tipo `infra`. Hooks do husky: `.husky/pre-commit` → `npx lint-staged`,
  `.husky/commit-msg` → `npx --no-install commitlint --edit "$1"`. Via MCP o hook não roda — siga o padrão
  mesmo assim.
- Para listar PRs abertas com os arquivos que tocam numa chamada só, use `github_graphql`
  (`pullRequests(states:OPEN){ nodes { number files { nodes { path } } } }`):
  `github_list_pull_requests` devolve o repositório inteiro em cada nó e estoura o contexto.

## Perímetro do GitHub — estado canônico

**Regra:** qualquer mudança nos campos abaixo atualiza **esta tabela** no mesmo PR.

| Campo                               | Estado verificado (2026-11-08)                                                                                                                                              | Como foi verificado                                           |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Branch protection em `main`         | **não existe**                                                                                                                                                              | `github_get_branch_protection` → 404 `"Branch not protected"` |
| Rulesets                            | **nenhum**                                                                                                                                                                  | `github_list_rulesets` → `[]`                                 |
| Required checks                     | **nenhum** — nada bloqueia merge                                                                                                                                            | consequência das duas linhas acima                            |
| Merge                               | `allow_squash_merge=true` · `allow_merge_commit=true` · `allow_rebase_merge=true` · `allow_auto_merge=false` · `delete_branch_on_merge=false` · `allow_update_branch=false` | `github_get_repo`                                             |
| Squash                              | `squash_merge_commit_title=COMMIT_OR_PR_TITLE` · `squash_merge_commit_message=COMMIT_MESSAGES`                                                                              | `github_get_repo`                                             |
| Environments                        | **2**: `production` e `Preview` — ambos **sem** regra de proteção e `can_admins_bypass=true`                                                                                | `github_list_environments`                                    |
| Secrets do repo                     | **6**: `E2E_TEST_EMAIL`, `E2E_TEST_PASSWORD`, `SUPABASE_ACCESS_TOKEN`, `SUPABASE_PROJECT_REF`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_SUPABASE_URL`                         | `gh secret list` (2026-11-28)                                 |
| Secrets do environment `production` | **0**                                                                                                                                                                       | `gh api .../environments`                                     |
| Branches remotas                    | `main` + branches `claude/*` de PRs abertas (Dependabot não deixa branch aberta no momento)                                                                                 | `git ls-remote --heads origin` (2026-11-28)                   |

Como o repo é privado, `raw.githubusercontent.com` **não** funciona sem token: leia por
`github_get_file`/`github_get_content` ou pelo clone da sessão.

### Secrets referenciados pelos workflows que NÃO existem

Causa dos jobs "verdes por acidente" e dos vermelhos:

`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` (`ci.yml`, `deploy.yml`), `CODECOV_TOKEN`
(`ci.yml`, `test.yml`), `LOAD_TEST_BASE_URL` (`load-test.yml`), `SUPABASE_PROJECT_ID`
(`supabase-codegen.yml`, **deveria ser `SUPABASE_PROJECT_REF`** — corrigido na PR #146).

Não "conserte" adicionando secret: secret é item de **chame o dono**.

### Jobs que falham e o motivo real (verificado 2026-11-28)

| Job                               | Estado                              | Causa                                                                                                                                                                                     |
| --------------------------------- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `deploy-functions` (`deploy.yml`) | **vermelho em todo push na `main`** | `supabase functions deploy` pede confirmação interativa → `Re-run with --yes`. PR #142 corrige. Contorno até lá: `npx supabase functions deploy --project-ref xmyvefffgltlrobazrmg --yes` |
| `Supabase Types Codegen`          | vermelho até a PR #146 entrar       | secret com nome errado + falta de `permissions: contents: write`                                                                                                                          |
| `Load Test`                       | vermelho no cron                    | `LOAD_TEST_BASE_URL` ausente                                                                                                                                                              |
| `Generate Audit Report`           | verde (bun)                         | —                                                                                                                                                                                         |
| Todos os demais                   | **verde**                           | `npm ci` voltou a funcionar (o `ERESOLVE` de `typescript@^7` da época descrita abaixo foi resolvido)                                                                                      |

## Estado real da CI — verde, mas com um verde que mentia

Em 2026-11-28 a `main` está **verde** em Changelog, Lint, Tests, CodeQL, Security, Bundle Size e Build.
Os problemas remanescentes são:

1. **`deploy-functions` vermelho em todo push** (tabela acima, PR #142).
2. **`ci.yml > deploy` reportava `success` com o deploy do Vercel falhando.** Log do run `46020728541`
   (job `deploy`), última linha do step: `##[error]Input required and not supplied: vercel-token`. Sem
   `continue-on-error`, a action morre, o step `Verify deployment health` é **pulado** e o job fecha
   verde. O health check apontava também para `https://fuxico.app/health`, domínio que **não resolve**
   — o domínio real é `https://fuxico-v2.vercel.app/` (HTTP 200). PR #148 corrige os dois.

Falhas históricas já resolvidas (não são mais a causa de nada): o `ERESOLVE` do
`typescript@^7` vs `i18next` e o `Code scanning is not enabled` do CodeQL.

## Workflows — 12 arquivos em `.github/workflows/`

| arquivo                | `name:`                | gatilho                                                                                                 | o que faz de fato                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ---------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ci.yml`               | CI/CD Pipeline         | push/PR em `main`, `develop`                                                                            | `audit` (bun, `scripts/generate-pdf.ts`, **commita na `main`** o relatório e o README), `lint` (`npm ci` + `npm run lint` + `npm run typecheck` + guard GA02 das instruções de agentes), `test` (coverage + Codecov), `build` (artifact `dist`), `bundle-size` (`continue-on-error`), `security` (CodeQL), `lighthouse` (só PR, `continue-on-error`), `e2e` (só PR), `deploy` (só push em `main`: Vercel `continue-on-error` + `curl https://fuxico-v2.vercel.app/`) |
| `lint.yml`             | Lint                   | push/PR `main`, `develop`                                                                               | duplica `lint` do `ci.yml` + `format-check` (`prettier --check "src/**/*.{ts,tsx,css}"`)                                                                                                                                                                                                                                                                                                                                                                             |
| `test.yml`             | Tests                  | push/PR `main`, `develop`                                                                               | duplica `test` e `e2e` do `ci.yml`                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `deploy.yml`           | Deploy                 | push `main`, dispatch                                                                                   | `deploy` (Vercel `--prod`) + `deploy-functions` (**`supabase functions deploy` de TODAS as 52 funções**)                                                                                                                                                                                                                                                                                                                                                             |
| `audit.yml`            | Dependency Audit       | cron `0 0 * * 1`, push em `package-lock.json`                                                           | `npm audit --audit-level=high` (`continue-on-error`), `npm outdated`, abre issue em falha                                                                                                                                                                                                                                                                                                                                                                            |
| `bundle-size.yml`      | Bundle Size            | PR em `src/**`, `package.json`, `vite.config.ts`, `bundlesize.config.json`                              | `bun install --frozen-lockfile` + `bun run build` + `bunx bundlesize` — **sem `continue-on-error`, logo bloqueante de fato**                                                                                                                                                                                                                                                                                                                                         |
| `changelog.yml`        | Changelog              | push `main` (ignora `CHANGELOG.md`), `release: published`                                               | `git-cliff` com `cliff.toml`, commita `docs: update changelog [skip ci]`                                                                                                                                                                                                                                                                                                                                                                                             |
| `codeql.yml`           | CodeQL Analysis        | push/PR `main`, cron `0 0 * * 0`                                                                        | CodeQL javascript/typescript                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `load-test.yml`        | Load Test (k6)         | PR em `supabase/functions/track-open/**`, `track-click/**`, `tests/load/**`; cron `0 6 * * 1`; dispatch | k6 em `tests/load/track-endpoints.k6.js`, comenta p95 no PR                                                                                                                                                                                                                                                                                                                                                                                                          |
| `release.yml`          | Release                | tag `v*`, release                                                                                       | build + `softprops/action-gh-release` com `dist/**`                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `security.yml`         | Security Scan          | push/PR `main`, cron `0 0 * * 0`                                                                        | `npm audit`, Trivy (SARIF), `trufflehog --only-verified`                                                                                                                                                                                                                                                                                                                                                                                                             |
| `supabase-codegen.yml` | Supabase Types Codegen | cron `0 6 * * *`, dispatch                                                                              | `supabase gen types` → commita `src/integrations/supabase/types.ts` como `fuxico-bot`                                                                                                                                                                                                                                                                                                                                                                                |

Pontos que já custam retrabalho:

- **Deploy duplicado:** `ci.yml` (job `deploy`) e `deploy.yml` disparam no **mesmo** push para `main`, os
  dois com `amondnet/vercel-action --prod`. Mexer em um sem o outro deixa o repo inconsistente.
- **`ci.yml` escreve na `main`:** o job `audit` commita `SYSTEM_AUDIT_ENTERPRISE.md`,
  `docs/SYSTEM_AUDIT_ENTERPRISE_V3.md`, o `.pdf` e o `README.md` com `[skip ci]`. Se você editar esses
  arquivos, espere que o bot os reescreva.
- **Cobertura duplicada:** lint/typecheck em `ci.yml` **e** `lint.yml`; testes em `ci.yml` **e** `test.yml`;
  CodeQL em `ci.yml` **e** `codeql.yml`. Um fix de lint precisa passar nos dois.
- **`supabase functions deploy` sem nome de função** implanta as 52 de uma vez — rollback de uma só não
  existe nesse caminho.
- **`.secret-scan.yml` é decorativo:** nenhuma ferramenta o lê (grep em `.github/`, `.husky/`, `scripts/`
  sem resultado). O scan real é o `trufflehog --only-verified` do `security.yml`. E
  `scripts/check-security.sh` **não é chamado por nenhum workflow**.
- **`CODEOWNERS` não existe**; não há composite action em `.github/actions/`.
- **Dependabot** (`.github/dependabot.yml`): npm semanal (segunda), limite 10 PRs, grupos `react`,
  `radix`, `tanstack`, `supabase`, `dev-dependencies`, prefixo `chore(deps)`; `github-actions` semanal.
  Por isso há sempre PRs abertas em `package.json`/`package-lock.json`: **não toque nesses dois arquivos**
  sem avisar o dono.

## Guards que você pode rodar antes do PR

- `node scripts/ci/check-claude-md-integrity.mjs` — GA02: exige as 8 seções do `AGENTS.md` e barra o
  conjunto `AGENTS.md` + `CLAUDE.md` + `docs/agentes/*.md` encolher >30% (ou >50% em um arquivo só) em
  relação à `main`. Roda no job `lint` do `ci.yml`. Mexeu em instruções de agente → rode antes de abrir a PR.
- **`npx tsc --noEmit -p tsconfig.app.json`** (não `npm run typecheck` — veja aviso em `mapa-repo.md`),
  `npx eslint <arquivos>`, `npx vitest run <caminho>`, `npm run format:check`.
