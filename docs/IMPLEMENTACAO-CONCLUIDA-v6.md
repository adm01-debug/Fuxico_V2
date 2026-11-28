# FUXICO - IMPLEMENTACAO CONCLUIDA v6

> Status: **HISTORICO - NUMEROS CORRIGIDOS**
> Documento original: 25 de dezembro de 2025, anunciando "171 melhorias,
> 100% implementado" e cobertura de testes de 100% em todas as categorias.
> Ultima remedicao: estado atual do repo, medido por comando.

---

## O que o documento afirmava x o que e real

### "100% das edge functions com Zod / Logger / teste"

Medido sobre as **52** edges atuais (o documento falava de 28):

| Item | v6 afirmava | Real medido | Comando |
|------|-------------|-------------|---------|
| Validacao Zod no payload | 100% | **71%** (37 de 52) | grep `z.object`/`safeParse` em `supabase/functions/*/index.ts` |
| Logger estruturado | 100% | **40%** (21 de 52) | grep `_shared/logger` nas edges |
| Arquivo `index_test.ts` | 100% | **40%** (21 de 52) | `ls supabase/functions/*/index_test.ts` |

As 15 edges sem Zod: `ab-test-dispatch`, `admin-rpc`, `alert-dispatcher`,
`cleanup-security-data`, `cold-archive-verifier`, `dsar-export`,
`get-tracking-history`, `gmail-auth`, `mcp-query`, `process-scheduled-reports`,
`process-sequences`, `refresh-stats`, `simulate-tracking-e2e`,
`webhook-retry-worker`, `webhook-sequences`.

Das 15, tres sao publicas por design (`simulate-tracking-e2e`, `refresh-stats`,
`cleanup-security-data`). **As outras 12 nao tem desculpa**: sao funcoes
autenticadas ou administrativas que recebem payload e nao o validam -- entre elas
`dsar-export` (exporta dados pessoais, LGPD), `gmail-auth`, `admin-rpc` e
`process-sequences`. A cobertura nao regrediu: ela nao cresceu junto com o numero
de funcoes.

### "Cobertura de testes 100% em todas as categorias"

Medido com `npx vitest run --coverage`:

| Escopo | v6 afirmava | Real medido |
|--------|-------------|-------------|
| Projeto inteiro | 100% | **10,46%** de linhas |
| `src/hooks` | 100% | **13,49%** |
| `src/lib` | 100% | **49,78%** |
| Componentes | 100% | abaixo de 10% |

Os **1503 testes** existentes passam, mas testam um recorte estreito: logica de
negocio, hooks utilitarios e guards de seguranca. Componentes de UI e paginas
quase nao sao exercitados pelos testes.

Isso nao e regressao de funcionalidade -- o sistema funciona e tem 22 checks
verdes no CI. E **cobertura menor do que o documento anunciou**, e quem confia
no documento acha que uma refatoracao de UI esta protegida quando nao esta.

---

## O que do documento continua verdadeiro

- Validacao Zod e logger existem e sao usados (via `_shared/security-middleware.ts`,
  aplicado em 35 das 52 edges), mesmo que nao em 100% delas.
- Os testes de CRM adapters existem (`src/__tests__/services/`).
- A suite passa: **86 arquivos / 1503 testes**.

---

## Prioridade real, em ordem de risco

1. **Paginas sem teste** — 17 das 20 em `src/pages/` (Auth, Settings,
   ResetPassword, VotePoll, MFAVerify, ...). Sao as portas de entrada do usuario.
2. **Edges sem `index_test.ts`** — 31 de 52, incluindo `webhook-dispatch` e
   `webhook-retry-worker`, que movem dinheiro/entrega.
3. **Logs estruturados nas edges sem logger** — 31 de 52. Sem log, diagnostico
   em producao depende de adivinhacao.

Nenhum desses itens e "funcionalidade faltando"; todos sao cobertura.

---

## Metricas: v6 x hoje

| Metrica | v6 | Hoje |
|---------|----|------|
| Edge Functions | 28 | **52** |
| Arquivos de teste | 24 + componentes | **86 arquivos / 1503 testes** |
| Cobertura de linhas | 100% (afirmado) | **10,46%** (medido) |
| Migrations SQL | 58 | **229** |

---

## Onde esta o estado real hoje

- `docs/agentes/mapa-repo.md` - mapa atualizado do repositorio.
- `docs/agentes/banco.md` - schema real medido no banco ao vivo.
- Planos `-v4`, `-v5`, `-v7` e a analise `-v1` tambem marcados como superados.
- Pendencias vigentes: issues e PRs abertas no GitHub.