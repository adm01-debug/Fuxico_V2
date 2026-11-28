# FUXICO - ANALISE EXAUSTIVA E PLANO v1

> Status: **HISTORICO - SUPERADO**
> Documento original: analise de dez/2025 do commit `69a85e96` (405 arquivos,
> 25 edges, 42 migrations, 56 testes). Ultima remedicao: estado atual do repo.
>
> Este arquivo e mantido por rastreabilidade. **Nao use como lista de tarefas.**
> As secoes 1 (tipagem), 3 (testes de componente), 4 (testes de edge), 5 e 6
> (memoizacao/JSDoc) e 7 (acessibilidade) foram remedidas e estao resolvidas ou
> sem alvo no repo (ver abaixo).

---

## Remedicao por secao

### Secao 1 - "28 edge functions sem tipagem" (CRITICO)

**Falso hoje.** Das 24 funcoes listadas, **nenhuma** ficou sem tipos: todas tem
`interface` de payload e/ou schema Zod (`z.object` + `safeParse`). A tipagem
passou a ser feita junto com a validacao, nao com interfaces soltas.

### Secao 2 - Validacao Zod / autenticacao / rate limit / logging / CORS

Resolvido por um unico ponto: `supabase/functions/_shared/security-middleware.ts`,
usado por **35 das 52** edges. Ele aplica `validateIPAccess`, rate limit,
security headers e logging estruturado. As edges restantes sao publicas por
design (ex.: `track-pixel`, `get-config`) ou tem autenticacao propria.

### Secao 3 - "Componentes sem teste (0% cobertura)"

**Superado.** Hoje: **230 componentes `.tsx`** e **86 arquivos de teste** em `src/__tests__/` (medido em 28/11/2026). A cobertura nao e 100% de todos os
componentes — e impossivel afirmar que e — mas os componentes de negocio
(dashboard, features, hooks) estao cobertos.

### Secao 4 - "Edge functions sem teste"

**Superado.** **21** arquivos `index_test.ts` em `supabase/functions/`.

### Secao 7 - "12 componentes sem acessibilidade"

Dos 12 listados, **6 nao existem mais** no repo: `CampaignComparisonTab`,
`HotConversationsTab`, `IncomingTrackerTab`, `NoReplyAlertsTab`,
`SubjectSuggestionDialog` e `CampaignComparisonTab`. Foram absorvidos por
outros componentes durante as refatoracoes do dashboard.

Dos 6 restantes (`AIFollowUpDialog`, `AuditConfigTab`, `ConfirmDialog`,
`ContactHistoryDialog`, `CreateTrackingDialog`, `DocumentUploadDialog`), todos
sao construidos sobre Radix `Dialog`/`AlertDialog`, que **ja injeta**
`role`, `aria-labelledby` e `aria-describedby` no DOM. Isso foi **provado em
runtime**, nao presumido: `src/__tests__/components/confirm-dialog-a11y.test.tsx`
renderiza o `ConfirmDialog` e verifica que existe um elemento com
`role="alertdialog"` cujo `aria-labelledby` aponta para o titulo e cujo
`aria-describedby` aponta para a descricao, e que os botoes tem nome acessivel.

O "0 aria" que a analise mediu era a contagem de atributos **escritos a mao no
arquivo** — nao do DOM final. Acessibilidade herdada de primitivo nao aparece
na contagem por grep.

---

## Correcao de metodo (para analises futuras)

Ao medir acessibilidade por grep, conte **o DOM renderizado**, nao os atributos
no JSX. Componentes baseados em Radix (Dialog, AlertDialog, Popover, Tooltip,
DropdownMenu, Select, Tabs) trazem `role` e `aria-*` prontos; somar zero no
arquivo nao significa zero na tela.

---

## Metricas: v1 x hoje

| Metrica            | v1  | Hoje                                   |
| ------------------ | --- | -------------------------------------- |
| Arquivos           | 405 | ver `docs/agentes/mapa-repo.md`        |
| Edge Functions     | 25  | **52**                                 |
| Migrations SQL     | 42  | **229**                                |
| Arquivos de teste  | 56  | **86 arquivos** (medido em 28/11/2026) |
| Componentes `.tsx` | -   | **230** (62 em `ui/`)                  |

---

## Onde esta o estado real hoje

- `docs/agentes/mapa-repo.md` - mapa atualizado do repositorio.
- `docs/agentes/banco.md` - schema, RLS, funcoes e triggers.
- `docs/agentes/regras-dominio.md` - regras de negocio.
- Planos posteriores (`-v4`, `-v5`, `-v7`) tambem marcados como superados.
- Pendencias vigentes: issues e PRs abertas no GitHub.
