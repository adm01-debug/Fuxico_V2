# API Reference Completa

> **Revisado em 28/11/2026 medindo o código das edge functions e a produção.**
> Versão anterior nao informava a base URL nem o rate limit real.

## Base URL

```
https://xmyvefffgltlrobazrmg.supabase.co/functions/v1
```

Projeto Supabase: `xmyvefffgltlrobazrmg` (regiao `us-east-1`).

## Autenticacao

```
Authorization: Bearer <JWT_TOKEN>
```

Requisicao sem `Bearer` em rota protegida responde **403** (comprovado em
producao com `POST /functions/v1/get-tracking-stats`). Rotas publicas por
design (`get-config`, `track-pixel`, `track-link`, `track-document`) respondem
200 sem token.

Ha **52 edge functions** em `supabase/functions/`. A referencia completa e
gerada em `docs/openapi.yaml` (27 endpoints) e `docs/openapi-new-functions.yaml`
(10 endpoints) — os 37 declarados existem no repositorio.

## Endpoints

### POST /create-tracking

Cria novo rastreamento.

**Request:**

```json
{ "recipientEmail": "string", "subject": "string", "trackOpens": true }
```

**Response:**

```json
{ "success": true, "data": { "trackingId": "uuid", "pixelUrl": "string" } }
```

### GET /get-tracking-stats

Lista estatisticas.

**Query Params:** `limit` (default **100**, maximo **500**), `offset`, `dateFrom`, `dateTo`

**Rate limit:** 60 requisicoes por 60 s por IP (`rate-limit.ts`, chave `tracking-stats`).

### POST /report-bounce

Reporta bounce.

**Request:**

```json
{ "trackingId": "string", "bounceType": "hard|soft", "reason": "string" }
```

### GET /geo-lookup

Busca geolocalizacao.

**Query:** `ip=1.2.3.4` — se omitido, usa o `x-forwarded-for` da requisicao.

**Rate limit:** 60 requisicoes por 60 s por IP (chave `geo`).

## Webhooks

Eventos aceitos por `webhook-dispatch` (enum em `_shared/schemas.ts:71`):

`email.opened`, `email.clicked`, `email.bounced`, `document.viewed`, `link.clicked`

O evento so e entregue se estiver habilitado na configuracao do webhook do
usuario (`config.events`); caso contrario a entrega e registrada como `skipped`.

## Rate Limits

O limite **nao e global de 100/min** — cada funcao chama `checkRateLimit` com
sua propria janela. Os valores medidos:

| Funcao               | Limite    |
| -------------------- | --------- |
| `get-tracking-stats` | 60 / 60 s |
| `geo-lookup`         | 60 / 60 s |

O header `X-RateLimit-Remaining` **nao e emitido globalmente**: existe apenas na funcao `check-rate-limit` (`index.ts:169-171`, que devolve `X-RateLimit-Limit`, `X-RateLimit-Remaining` e `X-RateLimit-Reset`). Nas demais funcoes, o estouro de limite retorna **HTTP 429** sem header informativo. Valores de
outras funcoes: consultar o `checkRateLimit(...)` de cada `index.ts`.
