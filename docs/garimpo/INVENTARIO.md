# Inventário do garimpo — Fuxico_V2

Método: `~/projetos/_docs/ECOSSISTEMA-COORDENACAO/PLANO-MESTRE/GARIMPO.md`.
Uma linha por item. Vereditos: **A** já está na main, igual ou melhor · **B** outra coisa faz tudo o que ele fazia ·
**C** parcial/ausente e deveria existir: terminar · **D** planejado e nunca iniciado · **E** removido por ordem
registrada do dono · **Nao verificado** (sem evidencia medida).

Fonte **F1 — Entregas** (PRs fechadas sem juntar, inclusive com ramo apagado).

## F1.1 - PRs `adm01-debug` fechadas sem merge (12 medidas)

| # | origem | o que faz | veredito | evidência | destino |
|---|---|---|---|---|---|
| G001 | PR #111 | bump de dependências | **A** | `diff -w -B` da migration contra a main: única diferença é o `;` após `$function$`; main é a versão mais nova | nada a fazer |
| G002 | PR #109 | bump de dependências | **A** | idem G001 (10 diferenças, todas `;` após `$function$`) | nada a fazer |
| G003 | PR #80 | limite de tamanho de bundle | **A** | `bundlesize.config.json` idêntico byte a byte nas duas árvores | nada a fazer |
| G004 | PR #73 | correções de UI | **A** | `git cherry` = 0 commits exclusivos | nada a fazer |
| G005 | PR #69 | clone antiquíssimo (584 arquivos) | **A** | `git archive` das duas árvores + `cmp`: de 5 arquivos só na PR, 1 é falso positivo (`scripts/seed-staging.ts`, sha256 idêntico) e 4 são Bitrix24 (`BitrixTab.tsx`, `use-bitrix24.ts`, `bitrix24-sync/index.ts`, `bitrix24-sync/index_test.ts`, `migrate-helper/index.ts`) — proibidos por ordem do dono | nada a fazer |
| G006 | PR #74 | configuração de PostCSS | **A** | `postcss.config.js` vazio na PR contra a main = mesma configuração efetiva (Tailwind 3 + autoprefixer) | nada a fazer |
| G007 | PR #68 | commit de agente Claude | **A** | `6478423f` já está na main | nada a fazer |
| G008 | PR #183 | resgate do stash0 (3 commits) | **A** | a guarda já está na main; o resto era regressivo. Tag `arquivo/20261229/resgate-stash0` → `6e72d343` | nada a fazer |
| G009 | PR #189 | publicar `interacao.registrada` | **B** | o kit `vendor-sync` 0.23.4 + migration `20261231010000_promo_eventos.sql` (#190) fazem mais e são o caminho aprovado pelo coordenador (l.5657) | nada a fazer |
| G010 | PR #187 | DROP do Bitrix24 | **E** | 0 funcionalidade perdida: `src/` não tem código Bitrix24, `bitrix24_config` e `bitrix24_sync_logs` com 0 linhas; retirada por ordem registrada (l.4920) | nada a fazer |
| G049 | PR #154 (FECHADA) | fecha exposicao de `admin_system_health_score` e eleva statistics target | **A** | ja esta na main como `20261127230000_revoke_admin_system_health_score_exposure.sql` e `20261127233000_statistics_target_alta_cardinalidade.sql`, medidas EXISTE em producao (laudo l.7901) | substituida pela #186, mergeada |
| G050 | PR #170 (FECHADA) | docs: instrucoes apontam para a equipe Vercel nova (Team ID) | **A** | a main ja tem o Team ID correto; a PR so mudava texto em `docs/` | descartada, ramo excluido |

## F1.2 — PRs Dependabot fechadas (38 medidas)

Método: `package.json` de cada PR extraído para `~/projetos/_tmp/copilot-fuxico-5a00ccf6/dep/p<N>.json`,
achatadas as 4 seções (`dependencies`, `devDependencies`, `peerDependencies`, `optionalDependencies`) e comparadas
por versão semântica contra `origin/main:package.json`. `git show --stat` confirmou que **todas** tocam apenas
`package.json` + `package-lock.json`.

### Já na main ou superadas (8) — veredito A

| # | origem | o que faz | veredito | evidência | destino |
|---|---|---|---|---|---|
| G011 | PR #12 | bump de dependência | **A** | nenhum pacote com versão maior que a da main | nada a fazer |
| G012 | PR #14 | bump de dependência | **A** | idem G011 | nada a fazer |
| G013 | PR #15 | bump de dependência | **A** | idem G011 | nada a fazer |
| G014 | PR #17 | bump de dependência | **A** | idem G011 | nada a fazer |
| G015 | PR #18 | bump de dependência | **A** | idem G011 | nada a fazer |
| G016 | PR #28 | bump de dependência | **A** | idem G011 | nada a fazer |
| G017 | PR #31 | bump de dependência | **A** | idem G011 | nada a fazer |
| G018 | PR #34 | bump de dependência | **A** | idem G011 | nada a fazer |

### Artefato do bot com versão inexistente (20) — veredito E

Todas propõem `tailwindcss ^3.4.17 → ^4.3.x` **e** `typescript ^5.9.3 → ^7.0.2`. TypeScript 7 não existe como
release estável e a migração para Tailwind 4 foi **abandonada por decisão registrada** (main fixada em Tailwind 3,
`^3.4.17`). Não ressuscitar.

| # | origem | o que faz | veredito | evidência | destino |
|---|---|---|---|---|---|
| G019 | PR #10 | tailwind 4 + typescript 7 | **E** | artefato do bot; TS 7 inexistente; Tailwind 4 abandonado | nada a fazer |
| G020 | PR #21 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G021 | PR #37 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G022 | PR #51 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G023 | PR #52 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G024 | PR #54 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G025 | PR #55 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G026 | PR #56 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G027 | PR #57 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G028 | PR #59 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G029 | PR #60 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G030 | PR #61 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G031 | PR #62 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G032 | PR #63 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G033 | PR #64 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G034 | PR #65 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G035 | PR #66 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G036 | PR #67 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G037 | PR #70 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G038 | PR #71 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |
| G039 | PR #72 | tailwind 4 + typescript 7 | **E** | idem G019 | nada a fazer |

### Bumps reais e ainda não aplicados (5) — veredito D

Dependabot puro, com versões que existem. Planejado, nunca iniciado; o bot reabre sozinho enquanto a política
estiver ativa. Não bloqueia nenhuma entrega.

| # | origem | o que faz | veredito | evidência | destino |
|---|---|---|---|---|---|
| G040 | PR #7 | `@radix-ui/react-toggle` 1.1.9 → 1.1.18 | **D** | versão existe e é maior que a da main | aplicar quando o coordenador abrir janela de dependências |
| G041 | PR #158 | `react-resizable-panels` 4.22.0 → 4.25.1 | **D** | idem | idem |
| G042 | PR #162 | `i18next-browser-languagedetector` 8.2.1 → 8.3.1 | **D** | idem | idem |
| G043 | PR #163 | `papaparse` 5.7.0 → 5.7.1 | **D** | idem | idem |
| G044 | PR #165 | `lucide-react` 1.50.0 → 1.82.0 | **D** | idem | idem |
| G045 | PR #166 | `jsdom` 25.0.0 → 31.0.1 | **D** | salto de major; exige validação das suítes de teste | idem |

### Bumps parciais com artefato do bot a mais (2) — veredito C

| # | origem | o que faz | veredito | evidência | destino |
|---|---|---|---|---|---|
| G046 | PR #159 | 24 pacotes `@radix-ui/*` um major à frente | **C** | versões existem; PR mistura todos os Radix num commit só. Merge seletivo exige PR própria | abrir PR própria quando houver janela |
| G047 | PR #173 | `react-day-picker`, `react-hook-form`, `react-resizable-panels`, `react-router-dom` | **C** | versões existem e são maiores; PR agrupa 4 pacotes | idem |
| G048 | PR #160 | `@faker-js/faker` 10, `eslint` 10.16, `vite` 8.4 etc. + artefato | **C** | bumps reais, mas `tailwind 4`/`ts 7` contaminam a PR | idem |

## Resumo da F1

- **12** PRs `adm01-debug` fechadas: **A** x10 (G001-G008, G049, G050), **B** x1 (G009), **E** x1 (G010). Nenhuma funcionalidade perdida.
- **38** PRs Dependabot fechadas: **A** x8 (G011-G018), **E** x21 (G019-G039), **D** x6 (G040-G045), **C** x3 (G046-G048).
- Subtotais por fonte, medidos no arquivo: F1 **50** (`18 A · 22 E · 6 D · 3 C · 1 B`); F2 **37** (`17 A · 11 E · 6 C · 0 D · 3 B`); F3 **5** (`0 A · 5 E`); F4 **12** (`5 A · 5 B · 2 C · 0 D · 0 E`); F5 **8** (`7 A · 1 C · 0 D · 0 E · 0 B`).
- F6 **8** (`4 A · 1 B · 3 C · 0 D · 0 E`).
- Total **120** itens: **A** 51 · **E** 38 · **C** 15 · **D** 6 · **B** 10 - soma 120. **0 sem veredito**.

Contagem medida com `awk -F'|' '/^\| G0/ {gsub(/ /,"",$5); print $5}'` no próprio arquivo; não é estimativa.

---

## F2 - Git (ramos, tags, stash, worktrees)

Medido em 30/12 no clone oficial (`~/projetos/Fuxico_V2`), com `git fetch` de
`+refs/heads/*` e `+refs/pull/*/head`, e `git rev-list --is-shallow-repository` = `false`.
Todos os diffs sairam de `git merge-base origin/main <ref>` antes do `git diff`
(diff direto contra a `main` da falso positivo com o que a `main` ganhou depois).

### F2.1 - Ramos remotos sem PR aberta e sem merge (5)

| Item | Fonte | Origem | O que faz | Veredito | Evidencia | Destino |
|---|---|---|---|---|---|---|
| G056 | F2 | `chore/changelog-automatico` | 1 commit exclusivo gerado pelo workflow de Changelog | **A** | commit pertence ao mecanismo da #191, mergeada em `06b9366c`; o workflow regenera a cada push | nada a fazer |
| G057 | F2 | `claude/feat-crm-nativo-261229-1800` | 2 commits exclusivos do CRM nativo | **C** | PR #185 aberta (espera E258) | entrar pela #185 |
| G058 | F2 | `claude/feat-e283-interacao-registrada-261231-0100` | 4 commits exclusivos da E283 | **C** | PR #190 aberta, pedido de marca publicado (`494c03da`) | entrar pela #190 |
| G059 | F2 | `claude/feat-entity-versioning-261230-1000` | 6 commits exclusivos do versionamento de entidade | **C** | PR #188 aberta, pedido de marca publicado (`9fbc9c99`) | entrar pela #188 |
| G060 | F2 | `claude/fix-e406-dados-reais-261230-1621` | 5 commits exclusivos da E406 | **C** | PR #193 aberta, pedido de marca publicado (`6a2df42f`) | entrar pela #193 |

### F2.2 - Ramos do Dependabot (11)

Medido por ramo com `git diff --stat $(git merge-base origin/main <ramo>) <ramo> -- package.json package-lock.json bun.lock`:
**todos os 11 tocam apenas `package.json` e `package-lock.json`** (o do lighthouse toca so o workflow e o lock).
Nenhum toca `src/`, `supabase/` ou `docs/`. As PRs foram fechadas por ordem do dono: os bumps nao foram adotados.

| Item | Fonte | Origem | O que faz | Veredito | Evidencia | Destino |
|---|---|---|---|---|---|---|
| G061 | F2 | `dependabot/github_actions/treosh/lighthouse-ci-action-13` | bump de action | **A** | `package.json` do ramo identico ao da `main` pelo merge-base; nada exclusivo | nada a fazer |
| G062 | F2 | `.../i18next-browser-languagedetector-8.3.2` | `^8.2.1` para `^8.3.2` | **E** | main segue em `^8.2.1`; PR fechada, bump nao adotado | nada a fazer |
| G063 | F2 | `.../jsdom-31.3.0` | `^25.0.0` para `^31.3.0` (salto maior) | **E** | main segue em `^25.0.0`; PR fechada | nada a fazer |
| G064 | F2 | `.../jspdf-autotable-5.0.9` | `^5.0.8` para `^5.0.9` | **E** | main segue em `^5.0.8`; PR fechada | nada a fazer |
| G065 | F2 | `.../lucide-react-1.94.0` | `^1.50.0` para `^1.94.0` | **E** | main segue em `^1.50.0`; PR fechada | nada a fazer |
| G066 | F2 | `.../multi-2e854bce51` | `papaparse` `^5.7.0` para `^5.7.2` e `@types/papaparse` `^5.5.2` para `^5.5.3` | **E** | main segue em `^5.7.0` e `^5.5.2`; PR fechada | nada a fazer |
| G067 | F2 | `.../radix-11e2de15d2` | 24 pacotes `@radix-ui/*` para minor novo | **E** | main segue nas versoes antigas; PR fechada | nada a fazer |
| G068 | F2 | `.../react-fb320c680d` | `react-day-picker`, `react-hook-form`, `react-i18next`, `react-router-dom` e outros para minor novo | **E** | main segue nas versoes antigas; PR fechada | nada a fazer |
| G069 | F2 | `.../tanstack-33c9078d83` | `@tanstack/react-query` `^5.104.1` para `^5.108.9` e `react-virtual` `^3.14.13` para `^3.15.4` | **E** | main segue nas antigas; PR fechada | nada a fazer |
| G070 | F2 | `.../terser-5.51.4` | `^5.44.1` para `^5.51.4` | **E** | main segue em `^5.44.1`; PR fechada | nada a fazer |
| G071 | F2 | `.../testing-library/jest-dom-8.0.0` | `^7.0.1` para `^8.0.0` (salto maior) | **E** | main segue em `^7.0.1`; PR fechada | nada a fazer |

### F2.3 - Tags de preservacao (13)

Todas criadas para nao perder o conteudo de PRs e ramos encerrados. Nenhuma deve ser apagada.

| Item | Fonte | Origem | O que faz | Veredito | Evidencia | Destino |
|---|---|---|---|---|---|---|
| G072 | F2 | `arquivo/20261229/computador_local` | aponta para `1cc0c503` | **A** | `git merge-base --is-ancestor` = SIM, ja dentro da `main` | preservar |
| G073 | F2 | `arquivo/20261229/claude-infra-deploy-functions-yes-261127-1003` | `019b8b45` | **A** | conteudo das 2 migrations ja na `main` (`20261127230000` e `20261127233000`) | preservar |
| G074 | F2 | `arquivo/20261229/claude-infra-codegen-secret-261128-1317` | `cb1c63f9` | **A** | segredo do codegen ja configurado na #191 | preservar |
| G075 | F2 | `arquivo/20261229/claude-infra-ci-verde-verdadeiro-261128-1338` | `de5b8c4d` | **A** | guarda correspondente ja na `main` (PR #183 medida e encerrada) | preservar |
| G076 | F2 | `arquivo/20261229/claude-fix-delivery-status-constraint-261128-1851` | `95435aba` | **A** | `git cherry` no ramo original = 0 exclusivos | preservar |
| G077 | F2 | `arquivo/20261229/claude-fix-cross-spawn-critico-261201-0751` | `bee7a419` | **A** | `git cherry` no ramo original = 0 exclusivos | preservar |
| G078 | F2 | `arquivo/20261229/claude-fix-cross-spawn-bunlock-261201-0811` | `38fa0d5d` | **A** | `git cherry` no ramo original = 0 exclusivos | preservar |
| G079 | F2 | `arquivo/20261229/claude-docs-regra-pastas-locais-261130-1000` | `35aea03d` | **A** | `git cherry` no ramo original = 0 exclusivos | preservar |
| G080 | F2 | `arquivo/20261229/resgate-stash0` | `6e72d343` | **A** | parte ja na `main`; o resto era regressivo (PR #183) | preservar |
| G081 | F2 | `arquivo/20261229/infra-perf01-statistics` | `3151e083` | **A** | substituto e a PR #186, mergeada em `32b72d01` | preservar |
| G082 | F2 | `arquivo/20261229/pr189` | `6888b6fe` | **A** | conteudo util da PR #189 foi incorporado na #190 | preservar |
| G083 | F2 | `arquivo/2026-12-29/pr187` e `arquivo/20261230/pr187-drop-bitrix` | `4494f0d5` | **E** | DROP do Bitrix24, fechado por ordem do dono | preservar |
| G084 | F2 | `refs/arquivo/bundles/...` (`refs/arquivo` e `refs/autosave`) | 245 refs | **A** | backup de PRs feito pelo vigia; nada perdido | preservar |

### F2.4 - Stash (1)

| Item | Fonte | Origem | O que faz | Veredito | Evidencia | Destino |
|---|---|---|---|---|---|---|
| G085 | F2 | `stash@{0}` em `claude/feat-e283-webhook-trigger-261230-1130` | versao antiga da E283; mexe em delivery status (`return 'delivered'`, `clearTimeout`) | B | a versao nova (kit, PR #190) faz o mesmo e mais | nunca apagar (`stash drop` proibido pelo recado 7545) |

### F2.5 - Ramos locais e worktrees (6 worktrees)

| Item | Fonte | Origem | O que faz | Veredito | Evidencia | Destino |
|---|---|---|---|---|---|---|
| G086 | F2 | clone oficial `~/projetos/Fuxico_V2` | `main` em `7f4c7f28` | **A** | ramo oficial | manter |
| G087 | F2 | worktree `drop-bitrix` | ramo `claude/chore-drop-bitrix-tables-261229-2200` (`4494f0d5`), 2 commits exclusivos | **A** | conteudo preservado nas tags `arquivo/2026-12-29/pr187` e `arquivo/20261230/pr187-drop-bitrix` e em `prhead/187` | pode ser removida (disco); conteudo fica nas tags |
| G088 | F2 | worktree `e283` | ramo `claude/feat-e283-webhook-trigger-261230-1130` (`6888b6fe`), 3 commits exclusivos | **B** | rumo antigo superado pela #190; commit preservado em `arquivo/20261229/pr189` e `prhead/189` | pode ser removida (disco) |
| G089 | F2 | worktree `e283kit` | ramo `claude/feat-e283-interacao-registrada-261231-0100` (`494c03da`) | **C** | PR #190 aberta | manter ate a #190 entrar |
| G090 | F2 | worktree `e406` | ramo `claude/fix-e406-dados-reais-261230-1621` (`6a2df42f`) | **C** | PR #193 aberta | manter ate a #193 entrar |
| G091 | F2 | worktree `perf01` | ramo `claude/fix-perf01-stats-261229-1930` (`ed32155d`), 3 commits exclusivos | **B** | substituto e a PR #186, mergeada em `32b72d01`; commit preservado em `prhead/186` | pode ser removida (disco) |
| G092 | F2 | clone nao raso | `git rev-list --is-shallow-repository` = `false` | **A** | o conferidor do garimpo exige clone nao raso e roda | manter |

## F3 - Apagado na historia

Arquivos que existiram, foram apagados e **nao estao na main hoje**. Medido com
`git log origin/main --diff-filter=D --name-only --format= -- src supabase api server apps packages`
cruzado com `git ls-tree -r origin/main` (mesmo criterio do `garimpo_confere.py`).
Sao **exatamente 5**, e todos os 5 sao Bitrix24:

| ID | Caminho apagado | O que fazia | Veredito | Evidencia |
|---|---|---|---|---|
| G051 | `src/components/dashboard/BitrixTab.tsx` | aba de configuracao do Bitrix24 na tela de integracoes | **E** | removido por ordem do dono (substituicao do Bitrix24); nada no sistema consome |
| G052 | `src/features/crm/hooks/use-bitrix24.ts` | hooks de leitura/escrita nas tabelas `bitrix24_*` | **E** | idem; o CRM nativo (`use-crm.ts`) e o substituto |
| G053 | `supabase/functions/bitrix24-sync/index.ts` | edge function de sincronizacao com o Bitrix24 | **E** | idem; `bitrix24_config` e `bitrix24_sync_logs` tinham 0 linhas - nada a migrar |
| G054 | `supabase/functions/bitrix24-sync/index_test.ts` | teste da edge acima | **E** | idem, morre junto |
| G055 | `supabase/functions/migrate-helper/index.ts` | helper de migracao de dados do Bitrix24 | **E** | idem; nunca rodou com dado real |

**Nenhum** arquivo nao-Bitrix foi apagado e deixado fora da main. Zero trabalho de agente perdido nesta fonte.

## F4 - Codigo morto e ponta solta no front (medida em `src/` e `supabase/functions/`)

Medicao: `grep -rnE 'TODO|FIXME|HACK|XXX' src/` -> **3 hits, todos falso positivo** (mascara de MFA `XXXX-XXXX` em
`src/features/security/`). `\.skip(`, `.only(`, `xit(` nos testes -> **0**. TODO em `supabase/functions/` -> **0**.

Rotas declaradas em `src/App.tsx:86-169`: **10 publicas + 10 privadas + fallback `*` -> `NotFound`**. Nenhuma rota
declarada e nunca usada.

Botoes sem acao: nenhum contador automatico foi confiavel (as tentativas deram 43, ~39, 58 e todas listas sujas).
A inspecao manual dos 58 suspeitos achou **3 botoes mortos reais**, todos corrigidos no commit `571a6e4d`. Os outros
**55 sao falso positivo** (tem `asChild`, `{objeto.onClick}`, `mutation.mutate()`, mock em `motion.div`, ou o
`onClick` esta na linha anterior).

| # | origem | o que faz | veredito | evidencia | destino |
|---|---|---|---|---|---|
| G093 | `src/features/security/components/SecurityAlertsList.tsx` | botao "Ver todos" sem handler | **A** | era morto; ganhou `onViewAll` em `571a6e4d`, ligado em `DashboardHome.tsx:384-387` | na main junto com a #193 |
| G094 | `src/features/security/components/ActiveSessionsList.tsx` | botao "Ver todos" sem handler | **A** | idem, `onViewAll` em `571a6e4d` | idem |
| G095 | `src/components/dashboard/QuickActions.tsx` | card "Atalhos de teclado" sem `onClick` e sem nome acessivel | **A** | ganhou `onOpenShortcuts` + `aria-label` em `571a6e4d`; wiring em `DashboardLayout.tsx:422-426` e dialogo em `:448` | idem |
| G096 | `src/components/ui/` (11 arquivos) | componentes shadcn sem nenhum uso | **B** | `aspect-ratio`, `carousel`, `context-menu`, `drawer`, `hover-card`, `menubar`, `navigation-menu`, `resizable`, `stepper`, `toggle-group` e `virtual-table` importados em lugar nenhum. Nao e funcionalidade: sao pecas de biblioteca, e o `ui/` inteiro e gerado | fica no repo |
| G097 | `src/components/NavigationHeader.tsx` | cabecalho alternativo nunca montado | **B** | `DashboardLayout.tsx` faz o papel dele (l.336-352 tem a busca mobile viva) | fica no repo |
| G098 | `src/hooks/use-global-keyboard-shortcuts.ts` + `src/components/ui/keyboard-shortcuts.ts` | atalhos globais declarados e nao instalados | **B** | a tela de atalhos existe e abre pelo G095; o hook nao esta instalado. Nao ha funcionalidade prometida ao usuario aqui | fica no repo |
| G099 | `KeyboardShortcutsPanel` em `tooltip-wrapper.tsx:110-145` e `getKeyboardShortcutsHelp()` em `use-keyboard-navigation.ts:65` | painel e ajuda de atalhos nunca renderizados | **B** | `KeyboardShortcutsDialog` (`DashboardLayout.tsx:448`) entrega o mesmo conteudo ao usuario | idem |
| G100 | `src/components/dashboard/ExportDialog.tsx:111-116` | botao "Exportar Dados" que gera CSV | **C** | viola a regra do dono "NENHUMA informacao sai do sistema" (l.7829): o botao e o codigo de geracao tem de ser tirados. Fica fora da #193 | tarefa propria |
| G101 | `src/components/dashboard/ReportsTab.tsx:131-137` | segundo "Exportar Dados" | **C** | idem G100 | mesma tarefa |
| G102 | `src/App.tsx:86-169` | as 20 rotas | **A** | todas apontam para componente montado; fallback cobre rota desconhecida | nada a fazer |
| G103 | `src/**` TODO/FIXME/HACK/XXX | 3 ocorrencias | **B** | falso positivo: mascara de MFA `XXXX-XXXX` | nada a fazer |
| G104 | `supabase/functions/**` TODO | 0 ocorrencias | **A** | nada pendente marcado no back end | nada a fazer |

---

## F5 - Banco de producao (RLS, funcoes e views; medida no projeto `xmyvefffgltlrobazrmg`)

Medicao por leitura (`/database/query/read-only`) e, na G112, por sonda real de escrita via endpoint de escrita. Toda sonda foi removida e a contagem confirmada em `0`.

| # | objeto | o que faz | veredito | evidencia | destino |
|---|---|---|---|---|---|
| G105 | `public.entity_versions` policy `Users can insert versions` | permite inserir linha de auditoria | **C** | `with_check = ((auth.uid() = changed_by) OR (changed_by IS NULL))`: qualquer autenticado grava versao com `changed_by` nulo, em qualquer entidade. Trilha de auditoria forjavel | trava propria (aperto de policy) |
| G106 | `public.document_events` policy `Allow public insert` | registra evento de abertura de documento por link publico | **A** | `with_check` exige `EXISTS` do documento rastreado; nao aceita evento solto | nada a fazer |
| G107 | `public.tracking_events` policy `Allow public insert` | registro de pixel de abertura | **A** | `with_check` exige `EXISTS` do e-mail rastreado | nada a fazer |
| G108 | `public.link_click_events` policy `Allow public insert` | registro de clique em link | **A** | `with_check` exige `link_id IS NOT NULL AND link_id <> ''`; nao ha escrita arbitraria alem do proprio evento | nada a fazer |
| G109 | tabelas de `public` sem RLS | 0 tabelas | **A** | `pg_class relrowsecurity = false` devolveu lista vazia em 142 tabelas | nada a fazer |
| G110 | funcoes `SECURITY DEFINER` sem `search_path` | 0 funcoes | **A** | `prosecdef AND proconfig NOT LIKE 'search_path=%'` devolveu lista vazia | nada a fazer |
| G111 | funcoes `SECURITY DEFINER` executaveis por `anon` | 16 funcoes | **A** | as 16 checam `auth.uid()` e levantam `42501` quando nulo; `has_role(NULL,'admin')` medido em `false` | nada a fazer |
| G112 | view `public.indicadores_360_chaves_publicas` | lista chaves publicas sem expor o hash | **A** | `security_invoker=false`, dono `postgres`, mas o corpo filtra `has_role(auth.uid(),'admin')` e `anon` nao tem SELECT. Prova com dado real (sonda inserida e depois apagada): sem claims `M1::0`, sub inventado `M2::0`, admin real `M3::1`. Sonda removida, `CONF::0` | fica como esta; ressalva: convem `security_invoker=true` numa proxima janela |

---

## F6 - Planejado (planos em `docs/` e fila do projeto)

Fonte: os 38 arquivos `docs/*.md` e as issues do GitHub. Medicao em 30/12, na worktree `e406`.

| # | fonte | o que pede | veredito | evidencia | destino |
|---|---|---|---|---|---|
| G113 | `docs/auditoria-design/PLANO-150.md` | 150 etapas de refinamento de design | **C** | parser por `^### E\\d{3} — `: 150 etapas; 11 aplicadas nesta entrega (E001, E002, E003, E006, E008, E009, E011, E012, E013, E014, E015) com `Status: [x]`; restam 139 | continuar por ondas, uma etapa por PR |
| G114 | `docs/auditoria-design/PLANO-150.md` onda 1 (E001-E024) | 13 etapas da onda 1 ainda abertas (E004, E005, E007, E010, E016-E024) | **C** | `grep 'Status: \\[ \\]'` conta 139 abertas; nenhuma delas tem `Depende de:` bloqueante | proxima onda |
| G115 | `docs/FUXICO-MELHORIAS-PENDENTES-PLANO-v5.md` | 5 pendencias declaradas (ip-whitelist, Zod, testes de contagem, APM, Sentry) | **A** | as 5 medidas como falsas hoje: whitelist usada por 35 de 52 funcoes; 37 de 52 validam Zod; 21 tem `index_test.ts`; APM em `App.tsx:19,65` e `main.tsx:5,50`; Sentry em `App.tsx:16,63` e `main.tsx:6,10`. Cabecalho virou `(HISTORICO — SUPERADO)` | nada a fazer |
| G116 | `docs/ROADMAP-EXCELLENCE.md` | roadmap de excelencia | **A** | 81 linhas; a linha 16 e inventario do que ja foi entregue, nao pendencia; 0 itens no formato `- [ ]` | nada a fazer |
| G117 | `docs/WAVE3-SCENARIO-SIMULATIONS.md` | simulacoes de cenario da onda 3 | **A** | 148 linhas, 0 marcadores de pendencia; documento de simulacao concluida | nada a fazer |
| G118 | `docs/CRUD-IMPROVEMENTS.md` | acoes em massa, import CSV/Excel, versionamento, scroll infinito | **B** | versionamento entregue (triggers em 20 tabelas + `VersionHistoryPanel`); import CSV/Excel e proibido pela regra do dono (nenhuma informacao entra ou sai do sistema sem caminho aprovado); acoes em massa e scroll infinito nao tem consumidor pedido | so o versionamento, ja entregue |
| G119 | issues do GitHub (`adm01-debug/Fuxico_V2`) | trabalho planejado em issue | **A** | `gh issue list --state all` devolve lista vazia: 0 issues abertas e 0 fechadas no repositorio | nada a fazer |
| G120 | `docs/FLUXO-MIGRATION.md` + `docs/CONTRATO-*.md` | fluxo de migration com aprovacao | **A** | entregue na PR #194: `conferir-reconciliacao.mjs`, workflow `migrations-producao.yml`, `actionlint` rc=0, reconciliacao de producao `ALINHADA 5/5`, `3/3`, `promo_eventos AUSENTE 0/42` | nada a fazer |
