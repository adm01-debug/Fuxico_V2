# Vercel e deploy — referência para agentes

Ler quando for confirmar um deploy, mexer em env vars, domínio ou deploy de edge functions.

**Domínio de produção: `https://fuxico-v2.vercel.app`** (verificado: HTTP 200). O domínio
`fuxico.app` **não resolve** — não o use em código, doc, sitemap ou `curl`.

| O que                        | Valor                                                                                                                  | Evidência                                 |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| Projeto Vercel               | `fuxico-v2` · ID `prj_sqvItwORPVg56sLBTOW3DrUiQmdY`                                                                    | `mcp__Vercel__list_projects`              |
| Team                         | ID `team_QyN41X0q8hrqhW80AwokbFLv`                                                                                     | mesma chamada                             |
| `vercel.json`                | **existe** — 2 rewrites de tracking + SPA fallback `/(.*) → /index.html`                                               | `vercel.json`                             |
| Framework / build / output   | Vite + React · `npm run build` · `dist/` · Node 20                                                                     | `package.json`, `ci.yml:15`               |
| `og-image`                   | `public/og-image.svg` (1200×630) — `og:image`, `twitter:image`, `canonical`, `og:url` em `index.html` apontam para ele | `index.html:15-69`                        |
| `robots.txt` / `sitemap.xml` | ambos em `public/`, sitemap declarado no robots                                                                        | `public/robots.txt`, `public/sitemap.xml` |

## Como o deploy acontece de fato

1. **Integração Git do Vercel** — é o caminho que funciona. Nas PRs aparecem os checks
   `Vercel Preview Comments` e `Vercel Agent Review`; o projeto está conectado ao repo pelo próprio
   Vercel, sem secret no GitHub. **Merge em `main` = deploy em produção.**
2. **Jobs `deploy` do GitHub Actions — não publicam nada.** `ci.yml` e `deploy.yml` usam
   `amondnet/vercel-action@v42 --prod` com `VERCEL_TOKEN`, `VERCEL_ORG_ID` e `VERCEL_PROJECT_ID`;
   **nenhum desses secrets existe**. Os dois jobs disparam no mesmo push para `main` e ambos têm
   `continue-on-error: true` no step do Vercel — ver a nota "verde que mentia" abaixo.
3. **Edge functions** — job `deploy-functions` do `deploy.yml`:
   `supabase functions deploy --project-ref ${{ secrets.SUPABASE_PROJECT_REF }}` com
   `SUPABASE_ACCESS_TOKEN`. **Esse secret existe** (`SUPABASE_PROJECT_REF`, criado 2026-11-26). O job
   falha por outro motivo: o CLI pede confirmação e aborta com `Re-run with --yes`. PR #142 corrige;
   até lá, rode à mão: `npx supabase functions deploy --project-ref xmyvefffgltlrobazrmg --yes`.
   Sem nome de função, o comando implanta **todas as 52** de uma vez; não há rollback de uma só.
4. **Self-host (Docker/nginx)** — `Dockerfile` + `docker-compose.yml` + `nginx.conf` existem, mas
   **nenhum workflow builda ou publica imagem**. Não trate como canal de deploy sem ordem do dono.
5. **Terraform** (`infra/terraform/`) — template com backend S3 `fuxico-tfstate` e lock DynamoDB
   `fuxico-tflock`, providers supabase/cloudflare/github; **nenhum workflow roda `terraform apply`**.

### O "verde que mentia" do job `deploy`

No run `46020728541` (push na `main`) o job `deploy` do `ci.yml` foi reportado **`success`**, mas o log
do step termina em `##[error]Input required and not supplied: vercel-token`: a action morre, o step
`Verify deployment health` é pulado e o job fecha verde. **Nunca leia `success` no job `deploy` como
"produção publicada e verificada"** — confirme pelo painel do Vercel ou por `curl` no domínio. PR #148
corrige o job (e o health check, que apontava para `fuxico.app`).

Depois de qualquer merge em `main`: confirme com
`curl -sf https://fuxico-v2.vercel.app/` e reporte. Não diga "deployado" com base no merge.

## Env vars

| Variável                        | Quem lê                                                        | Quem define                                                               |
| ------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`             | `src/integrations/supabase/client.ts:7`                        | secret do repo, `ci.yml`, `deploy.yml`, `.env.example`                    |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `src/integrations/supabase/client.ts:8`                        | secret do repo **e** injetada no build por `ci.yml:126` e `deploy.yml:28` |
| `VITE_SUPABASE_ANON_KEY`        | **ninguém** — 0 ocorrências em `src/`, `supabase/`, `scripts/` | não é mais referenciada em `.env.example` nem nos workflows               |

O que faz o site funcionar em produção é a env var configurada **no painel do Vercel** (não legível por
CLI daqui). Ao mexer em build ou env: alinhe código, workflow e `.env.example` no mesmo PR — e secret é
item de **chame o dono**.

Outras `VITE_*` lidas pelo código: `VITE_APP_VERSION`, `VITE_SENTRY_DSN`, `VITE_SENTRY_ENVIRONMENT`,
`VITE_LOG_ENDPOINT`, `VITE_UPSTASH_REDIS_REST_URL`, `VITE_UPSTASH_REDIS_REST_TOKEN`.

### Regras de env vars

- **Nunca** colocar chave de servidor no Vercel: `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_DB_URL`,
  `RESEND_API_KEY`, `GOOGLE_CLIENT_SECRET`, `LOVABLE_API_KEY`, `CRON_SECRET`, `MCP_SECRET`,
  `SEQUENCE_WEBHOOK_SECRET` — todos são das **edge functions** (`supabase secrets set` ou painel do
  Supabase). Não há serverless próprio neste projeto.
- Toda `VITE_*` vai para o bundle e é **pública**. `src/lib/upstash-cache.ts:16-17` lê o token do Redis
  de `VITE_UPSTASH_REDIS_REST_TOKEN`: se alguém configurar essa var, o token vaza no JS do site.
- `scripts/check-security.sh` falha de propósito se `VITE_SUPABASE_SERVICE_ROLE_KEY` existir — o script
  não roda em CI, mas a regra vale.

## Proxy público de tracking

`vercel.json` (rewrites) e `public/_redirects` levam
`/api/public/track/open.gif` e `/api/public/track/click` para
`https://xmyvefffgltlrobazrmg.supabase.co/functions/v1/track-pixel|track-link`. Dois efeitos:

1. é esse arquivo que fixa **qual banco recebe o tracking real** — hoje `xmyvefffgltlrobazrmg`, o mesmo
   projeto Supabase do app. Ver `docs/agentes/banco.md`;
2. **verificado em produção**: `GET https://fuxico-v2.vercel.app/api/public/track/open.gif?tp=<uuid>`
   responde **200 `image/gif`** — o rewrite está sendo honrado. Se os links de tracking pararem de
   funcionar, comece por aqui.
