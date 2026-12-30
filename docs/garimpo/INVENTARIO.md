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
- **38** PRs Dependabot fechadas: **A** ×8 (G011-G018), **E** ×21 (G019-G039), **D** ×6 (G040-G045), **C** ×3 (G046-G048).
- Total **50** itens: **A** 18 · **E** 22 · **D** 6 · **C** 3 · **B** 1 - soma 50. **0 sem veredito**.

Contagem medida com `awk -F'|' '/^\| G0/ {gsub(/ /,"",$5); print $5}'` no próprio arquivo; não é estimativa.

---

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
