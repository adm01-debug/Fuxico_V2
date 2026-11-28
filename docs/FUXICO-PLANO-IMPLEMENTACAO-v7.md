# FUXICO - PLANO DE IMPLEMENTACAO v7

> Status: **HISTORICO - SUPERADO**
> Documento original: 26 de dezembro de 2025.
> Ultima verificacao contra o codigo/producao: ver tabela abaixo.
>
> Este arquivo e mantido por rastreabilidade. **Nao use como lista de tarefas.**
> Cada pendencia original foi remedida contra o repositorio real; quase todas ja
> estavam resolvidas na epoca em que o plano foi escrito, e as duas restantes
> nao correspondem a codigo existente (ver "Itens sem correspondencia no repo").

---

## Plano v7 x estado real medido

| Item do plano                | Plano dizia               | Estado real medido                                                                                | Evidencia                                                                       |
| ---------------------------- | ------------------------- | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Edge Functions               | 28                        | **52**                                                                                            | `supabase/functions/*/index.ts`                                                 |
| Migrations SQL               | 47                        | **230**                                                                                           | `supabase/migrations/*.sql`                                                     |
| IP Whitelist nas edges       | "0/22, arquivo nao usado" | **35 de 52** usam `_shared/security-middleware.ts`, que aplica `validateIPAccess`                 | `_shared/security-middleware.ts:27`                                             |
| Rate limiting                | 27/28                     | **Aplicado via o mesmo middleware**                                                               | `_shared/rate-limit.ts`                                                         |
| Security headers             | 27/28                     | **Aplicado via o mesmo middleware**                                                               | `_shared/security-headers.ts`                                                   |
| Validacao Zod                | 28/28                     | **37 de 52** validam payload com Zod                                                              | grep por `z.object` e `_shared/schemas` nas edges (37 confirmado em 28/11/2026) |
| Testes de edge functions     | 28/28                     | **21** arquivos `index_test.ts`                                                                   | `supabase/functions/*/index_test.ts`                                            |
| Scripts `package.json`       | 8, faltam 6               | **17 scripts**, incluindo `typecheck`, `test:coverage`, `format:check`, `test:e2e`, `lint-staged` | `package.json:6-22`                                                             |
| Integracoes `App.tsx`        | 1/4                       | Sentry + Web Vitals + ErrorBoundary + Toaster integrados                                          | `src/App.tsx:16,19,63,65`; `src/main.tsx:5,6,10,50`                             |
| Testes de componentes        | 80 (faltam 14)            | **230 componentes `.tsx`, 86 arquivos de teste** (medido em 28/11/2026)                           | `npx vitest run`                                                                |
| Acessibilidade `EmailDetail` | "0 aria, 0 role"          | **Componente nao existe**                                                                         | ver abaixo                                                                      |

### Itens sem correspondencia no repositorio

1. **`EmailDetail`** (item 52, Fase 6). Nao existe `src/**/EmailDetail*`. O
   detalhe de email foi substituido por `src/components/dashboard/EmailTable.tsx`
   na arquitetura atual. Nao ha o que corrigir: o alvo do plano nao existe.
2. **Testes das pages `Auth` / `Index` / `Settings` / `NotFound`** (itens 48-51,
   Fase 5): `src/__tests__/components/pages.test.tsx` testava apenas
   `PrivateRoute` e `ErrorBoundary`, nunca uma page. Cobertura criada agora em
   `src/__tests__/pages/public-pages.test.tsx` (NotFound, Privacy, Pricing).
   `Auth`, `Index` e `Settings` dependem de `useAuth` + Supabase e seguem sem
   teste de page. `ForgotPassword`, `ResetPassword` e `VerifyEmail` tambem nao
   tem teste de page: a validacao de senha deles e coberta apenas pelo schema
   (`src/schemas/`), nao pelo componente.

---

## Licao aprendida (registrada para nao se repetir)

A Fase 1 do plano mandava "ligar o IP whitelist em 22 funcoes". Ao executar isso
sem distinguir requisicoes autenticadas de anonimas, **21 funcoes quebraram em
producao**: dashboards logados passaram a receber 403 porque o IP do usuario
final nao estava na lista. A correcao foi o `hasBearerToken` em
`_shared/ip-whitelist.ts`: requisicao com `Authorization: Bearer` e liberada, e o
bloqueio por IP se aplica somente ao trafego anonimo. O middleware ja esta ativo
nas 35 funcoes que o usam. Verificacao em producao: `POST
/functions/v1/get-tracking-stats` sem token devolve **403**; `get-config` sem
token devolve **200** (publica por design).

---

## Onde esta o estado real hoje

- `docs/agentes/mapa-repo.md` - mapa atualizado do repositorio.
- `docs/agentes/banco.md` - schema, RLS, funcoes e triggers.
- `docs/agentes/regras-dominio.md` - regras de negocio.
- Prontuario de pendencias vigentes: issues e PRs abertas no GitHub.
