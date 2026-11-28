# FUXICO - Controle de acesso por IP nas Edge Functions

> Documento reescrito em 28/11/2026. A versao anterior descrevia um comportamento que nunca
> existiu no codigo. O que segue foi lido de `supabase/functions/_shared/ip-whitelist.ts` e
> conferido contra os secrets do projeto em producao.

## O que existe de verdade

`supabase/functions/_shared/ip-whitelist.ts` expoe duas coisas:

| Export | Funcao |
| --- | --- |
| `isIPAllowed(req)` | compara o IP do cliente com `DEFAULT_WHITELIST` (`127.0.0.1`, `::1`) somado a variavel de ambiente `ALLOWED_IPS` (lista separada por virgula) |
| `validateIPAccess(req)` | devolve `null` (libera) ou uma `Response` 403 com `{ error: 'IP_NOT_ALLOWED' }` |
| `hasBearerToken(req)` | `true` quando o header `Authorization` traz `Bearer <algo>` |

### A regra que importa: JWT tem precedencia sobre IP

```
requisicao
   |
   +-- tem Authorization: Bearer <token>?  --> SIM --> libera o check de IP
   |                                                   (a autorizacao real
   |                                                    acontece dentro da funcao:
   |                                                    JWT + role + RLS)
   |
   +-- trafego anonimo --> IP na lista permitida? --> SIM --> libera
                                                  --> NAO --> 403 IP_NOT_ALLOWED
```

**A whitelist de IP nao e autorizacao.** Ela nunca foi pensada para isso: o IP de um usuario
final varia (celular, rede movel, VPN), entao a lista padrao `127.0.0.1/::1` respondia 403 para
todo mundo. Isso ja deixou 21 funcoes inacessiveis em producao (mesmo problema documentado em
`cleanup-security-data`). Por isso requisicoes autenticadas passam direto para a validacao de JWT,
role e RLS — que e o controle de acesso que de fato protege os dados.

Na pratica, hoje a whitelist so afeta **trafego anonimo**. Se voce quiser restringir algo por IP,
torne a funcao exigir JWT.

## Configuracao

### Variavel de ambiente

O nome correto e **`ALLOWED_IPS`** (a versao antiga deste doc dizia `WHITELISTED_IPS`, que o
codigo nunca le).

```bash
supabase secrets set ALLOWED_IPS="203.0.113.50,198.51.100.25" --project-ref xmyvefffgltlrobazrmg
```

Estado atual do projeto `xmyvefffgltlrobazrmg`: **`ALLOWED_IPS` nao esta definida**. Ou seja,
so `127.0.0.1` e `::1` estao na whitelist — o que, pela regra acima, significa bloqueio apenas de
trafego anonimo sem token.

### Lista padrao no codigo

`DEFAULT_WHITELIST` em `ip-whitelist.ts:14-18` — apenas localhost. Nao coloque IP de cliente ali;
use a variavel de ambiente.

### Ambiente de desenvolvimento

Quando `ENVIRONMENT` e diferente de `production`, IPs locais e `unknown` sao liberados
(`ip-whitelist.ts:31-34`).

## Onde a verificacao e aplicada

`validateIPAccess` e chamado pelo `_shared/security-middleware.ts`, usado por **35 das 52 edge
functions**. A medicao completa (quais funcoes, quais tem rate limit e security headers) esta em
`docs/IMPLEMENTACAO-CONCLUIDA-v6.md`.

## Endpoints publicos

A lista de endpoints que precisam ficar fora de qualquer restricao por IP **nao esta no codigo**
(a versao antiga deste doc apresentava uma lista fixa em `ip-whitelist.ts`, que nao existe). Ela
e consequencia da regra: funcoes chamadas por cliente de email (`track-pixel`, `track-link`,
`track-document`, `track-standalone-link`, `track-beacon`, `unsubscribe`) recebem trafego anonimo
de qualquer IP, logo jamais podem exigir whitelist.

## Logs

Quando `validateIPAccess` bloqueia, emite:

```
[Security] Access denied for IP: <ip>
```

A versao antiga deste doc mostrava um JSON estruturado com `type: "security_event"` e
`path: "/create-tracking"` — esse formato nao existe no codigo.

## Verificacao

```bash
# anonimo, sem token: deve dar 403 se o IP nao estiver em ALLOWED_IPS
curl -i https://xmyvefffgltlrobazrmg.supabase.co/functions/v1/health-check

# autenticado: nao sofre check de IP (vai falhar na validacao de JWT, nao em 403 de IP)
curl -i -H "Authorization: Bearer $TOKEN" \
  https://xmyvefffgltlrobazrmg.supabase.co/functions/v1/health-check
```