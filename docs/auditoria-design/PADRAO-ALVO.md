# PADRÃO-ALVO — Fuxico V2

Decidido a partir do que já predomina no código: os nomes das classes do Tailwind ficam, o que muda é o valor
de cada token em `tailwind.config.ts` e `src/index.css`. Contagens medidas em `src/` (329 arquivos, sem testes)
na `main` `1cc0c50`. Contrastes calculados por script com a fórmula WCAG 2.1.

- **[C]** = regra comum, reaproveitável nos outros sistemas (escala, espaço, proporção).
- **[P]** = próprio do Fuxico (cor e identidade; matiz e marca não mudam).

---

## 1. Tela aprovada [C]

Uma tela só passa quando, em 375, 1366 e 1920 px, no claro e no escuro, com conteúdo normal, extremo
(80 caracteres, 9 dígitos), vazio e com 1 item:

1. não tem espaço vazio: o conteúdo ocupa a largura útil ou fica centralizado na largura máxima única;
2. não tem quebra: nada corta, sobrepõe, estoura ou gera rolagem horizontal da página;
3. não tem elemento fora de proporção: o maior elemento é o mais importante para a tarefa.

## 2. Trabalho × vitrine [C a regra · P a lista]

| Tipo                                             | Telas                                                                                                                                                                          |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Trabalho** (corpo 14, tamanhos fixos, teto 32) | `/dashboard` (36 abas), `/settings`, `/security`, `/permissions`, `/roles`, `/two-factor-auth`, `/tracking`, `/audit`, `/admin/observability`                                  |
| **Vitrine** (corpo 16, títulos até 56)           | `/`, `/auth`, `/pricing`, `/privacy`, `/forgot-password`, `/reset-password`, `/verify-email`, `/mfa-verify`, `/sign/:token`, `/poll/:id`, `*` (404), assistente de boas-vindas |

Acima de 36 px, só em vitrine.

## 3. Tipografia

### 3.1 Família e pesos

- Interface e títulos: **Space Grotesk** [P], pesos **400, 500, 600, 700**. O 300 é carregado e nunca usado: sai.
- Código, chave, ID e tecla: **JetBrains Mono** 400. Nunca em rótulo, número de painel ou texto corrido.
- Fallback `system-ui, sans-serif`; `font-display: swap`.

### 3.2 Escala: 8 papéis [C]

| Papel                    | Classe                  | Hoje         | **Alvo**       | Linha      | Peso                   | Tracking | Uso                                                    |
| ------------------------ | ----------------------- | ------------ | -------------- | ---------- | ---------------------- | -------- | ------------------------------------------------------ |
| Apoio                    | `text-xs`               | 10,24 px     | **12 px**      | 16         | 400/500                | 0        | data, legenda, badge, cabeçalho de tabela              |
| Corpo                    | `text-sm`               | 12,8 px      | **14 px**      | 20         | 400/500                | 0        | texto de trabalho, célula, botão, menu, rótulo         |
| Leitura / título de card | `text-base`             | 16 px        | **16 px**      | 24         | 400 corpo · 600 título | 0        | título de card, corpo de vitrine, campo no celular     |
| Seção                    | `text-lg`               | 20 px        | **18 px**      | 26         | 600                    | -0,01em  | título de seção e de modal                             |
| Página (celular)         | `text-xl`               | 25 px        | **20 px**      | 28         | 700                    | -0,01em  | H1 abaixo de 768 px                                    |
| Página                   | `text-2xl`              | 31,2 px      | **24 px**      | 32         | 700                    | -0,02em  | H1 e número de KPI em grade                            |
| Destaque                 | `text-3xl`              | 39 px        | **32 px**      | 36         | 700                    | -0,02em  | no máximo 1 número por tela de trabalho; H2 de vitrine |
| Vitrine                  | `text-4xl` · `text-5xl` | 48,8 · 61 px | **40 · 56 px** | 1,1 · 1,05 | 700                    | -0,03em  | H1 de vitrine · herói da landing                       |

Regras:

- Nada abaixo de 12 px. `text-[9px]`, `text-[10px]`, `text-[11px]` e `fontSize` de gráfico 10/11 viram 12.
- `text-6xl`, `text-7xl` e `text-8xl` deixam de ser usados.
- `h1`–`h4` globais seguem os papéis: h1 = Página, h2 = Seção, h3 = Título de card, h4 = Corpo 600.
- `CardTitle` = 16/24/600. Um H1 por tela: é o do cabeçalho do shell; a tela não repete o nome.
- Tamanho em tela de trabalho não cresce com a largura (sem `sm:text-3xl`).
- Número em coluna, KPI ou contador: `tabular-nums`; em tabela, também `text-right`.
- Texto corrido com no máximo 75 caracteres por linha (`max-w-prose`).

## 4. Cor [P]

Só token semântico em tela. Matiz preservado; muda a luminosidade onde o contraste reprovava. Para cada estado há
dois tokens: o **preenchimento** (fundo com texto em cima) e o **`-strong`** (texto e ícone sobre fundo claro ou tingido).

### 4.1 Primitivo → semântico

| Semântico                         | Claro hoje → **alvo**                        | Escuro hoje → **alvo**            | Contraste alvo (claro · escuro)          |
| --------------------------------- | -------------------------------------------- | --------------------------------- | ---------------------------------------- |
| `--muted-foreground`              | `220 9% 46%` → **`220 9% 40%`**              | `220 15% 60%` (mantém)            | 5,48 em `muted` · 5,57                   |
| `--primary` (preenchimento)       | `220 90% 56%` (mantém)                       | `217 91% 60%` → **`220 85% 54%`** | branco em cima 4,57 · 4,90               |
| `--primary-strong` (link e texto) | novo **`220 80% 46%`**                       | novo **`217 91% 68%`**            | 4,74 no tingido 15% · 5,75               |
| `--accent` (marca)                | `262 83% 58%` (mantém)                       | `265 89% 62%` (mantém)            | branco 5,67 · 4,75                       |
| `--accent-strong`                 | novo **`262 70% 50%`**                       | novo **`265 89% 76%`**            | 5,35 · 6,10                              |
| `--destructive`                   | `0 84% 60%` → **`0 72% 48%`**                | `0 72% 45%` (mantém)              | branco 5,22 · 5,83                       |
| `--destructive-strong`            | novo **`0 74% 42%`**                         | novo **`0 90% 72%`**              | 4,65 · 6,10                              |
| `--success`                       | `142 71% 45%` → **`142 72% 29%`**            | `152 76% 42%` → **`152 76% 28%`** | branco 5,08 · 5,11                       |
| `--success-strong`                | novo **`142 76% 26%`**                       | novo **`152 65% 50%`**            | 4,40 → usar tingido de 10% (4,71) · 7,71 |
| `--warning`                       | `38 92% 50%` (mantém)                        | `40 95% 55%` (mantém)             | texto escuro em cima 9,45 · 10,49        |
| `--warning-foreground`            | `0 0% 100%` → **`224 71% 4%`**               | `0 0% 5%` (mantém)                | idem acima                               |
| `--warning-strong`                | novo **`28 90% 32%`**                        | novo **`40 95% 55%`**             | 4,58 · 8,20                              |
| `--info` / `--info-strong`        | novos, iguais a `primary` / `primary-strong` | idem                              | idem                                     |
| `--input` (borda de controle)     | `220 13% 91%` → **`220 9% 55%`**             | `225 40% 16%` → **`225 20% 44%`** | 3,28 · 3,38 (mínimo 3:1)                 |
| `--border` (divisória)            | mantém                                       | mantém                            | decorativa, sem mínimo                   |

### 4.2 Regras

- Estado = cor **+** ícone ou palavra. Nunca só cor.
- Receita única de selo e aviso: `bg-<estado>/10 text-<estado>-strong border-<estado>/30`.
- Opacidade em texto (`text-muted-foreground/60`, `/40`, `/70`, `text-destructive/80`) é proibida.
- Uma ação primária (`bg-primary`) por tela. O "+ Novo" do cabeçalho é a primária global; nas telas com ação
  própria, a da tela é primária e o "+ Novo" passa a `outline`.
- `hover` de `outline`, `ghost` e item de menu: `bg-muted text-foreground`. Roxo sólido (`accent`) só na marca.
- Gráfico: `--chart-1` a `--chart-5` = `primary`, `accent`, `success`, `warning`, `destructive`. Sem hex.
- Gradiente, brilho e vidro: só em vitrine. O logo fica como está.

## 5. Espaço [C]

Grade de 4 px. Escala: **4 · 8 · 12 · 16 · 24 · 32 · 48 · 64** (`1 2 3 4 6 8 12 16`). Exceção: `0.5` (2 px) dentro
de badge e tecla.

| Onde                      | Valor                                                                   |
| ------------------------- | ----------------------------------------------------------------------- |
| Página                    | 16 no celular · 24 a partir de 768 (`p-4 md:p-6`)                       |
| Entre seções              | 24 (`space-y-6`)                                                        |
| Entre cards               | 16 (`gap-4`)                                                            |
| Card                      | 16 no celular · 24 a partir de 640 (`p-4 sm:p-6`)                       |
| Título → conteúdo do card | 16                                                                      |
| Entre campos              | 16 · rótulo → campo 8                                                   |
| Ícone → texto             | 8                                                                       |
| Célula de tabela          | 12 × 8 (`px-3 py-2`), cabeçalho 40 px de altura, linha de 1 linha 44 px |

## 6. Forma [C]

| Token          | Valor         | Uso                                                                                                            |
| -------------- | ------------- | -------------------------------------------------------------------------------------------------------------- |
| `rounded-sm`   | 8 px          | tecla, selo quadrado, miniatura (exceção: a caixa de seleção de 16 px usa `rounded-[4px]`, senão vira círculo) |
| `rounded-md`   | 10 px         | botão, campo, item de menu                                                                                     |
| `rounded-lg`   | 12 px         | card, modal, popover, tabela                                                                                   |
| `rounded-full` | —             | badge, avatar, ponto de status                                                                                 |
| `shadow-sm`    | `--shadow-sm` | card                                                                                                           |
| `shadow-md`    | `--shadow-md` | popover, menu, toast                                                                                           |
| `shadow-lg`    | `--shadow-lg` | modal, painel lateral                                                                                          |

- Borda de 1 px em `--border`; em controle, `--input`.
- `shadow-glow` só em vitrine (identidade). `--elevation-*` sai (3 tokens sem nenhum uso).
- Camadas nomeadas: `z-sticky` 10 · `z-header` 20 · `z-nav` 30 · `z-overlay` 50 · `z-toast` 60 · `z-skip` 70.

## 7. Controles e proporção [C]

| Item                         | Regra                                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Altura                       | **40** padrão (formulário, cabeçalho, filtro) · **32** `sm` (dentro de tabela, card e lista). `lg` 48 só em vitrine. 28, 36 e 44 fixos saem |
| Campo e botão na mesma linha | mesma altura                                                                                                                                |
| Toque (`pointer: coarse`)    | área ≥ 44 × 44 sem deformar o desenho: a área cresce por pseudo-elemento; `switch`, `checkbox`, `radio` e link em texto ficam de fora       |
| Mouse                        | alvo ≥ 24 × 24                                                                                                                              |
| Ícone ao lado de texto       | 16 · em título ou menu 20 · ação solta 20, teto 24 · estado vazio 48                                                                        |
| Espessura do ícone           | 2 (padrão do `lucide-react`, única biblioteca)                                                                                              |
| Hierarquia de botão          | `default` primária · `outline` secundária · `ghost` terciária · `destructive` só na confirmação                                             |
| Botão em andamento           | `disabled` + ícone girando + verbo no gerúndio ("Salvando…"), sem mudar a largura                                                           |
| Campo no celular             | 16 px (evita o zoom do iOS)                                                                                                                 |
| Avatar                       | 32 na lista · 40 no detalhe                                                                                                                 |
| Modal                        | `max-w-md` 448 confirmação · `max-w-lg` 512 formulário (padrão) · `max-w-2xl` 672 editor ou tabela                                          |
| Painel lateral               | `sm:max-w-xl` 576                                                                                                                           |
| Menu lateral                 | 256 aberto · 48 recolhido (mantém)                                                                                                          |

## 8. Página e tabela [C]

- **Dashboard**: fluido, ocupa toda a largura útil. **Páginas avulsas de trabalho**: `max-w-[1400px]` centralizado (o
  `container` que o Tailwind do projeto já define), em todas elas. **Formulário de vitrine**: `max-w-md` centralizado.
- O shell tem `min-w-0`: quem rola na horizontal é a tabela, nunca a página.
- Em 1366×768 o primeiro dado útil aparece sem rolar (até 320 px do topo) e a tabela mostra ao menos 8 linhas.
- KPIs em faixa única: grade com o mesmo número de colunas que de cards, todos com a mesma altura (até 96 px).
- Card tem a altura do conteúdo; cards da mesma fileira têm a mesma altura.
- Tabela: `Table` de `src/components/ui/table.tsx`, texto à esquerda, número à direita com `tabular-nums`, cabeçalho
  fixo, texto longo com `truncate` + tooltip, paginação única "1–20 de 240", estado vazio dentro da tabela.
- Em 375 px a tabela mostra o identificador, o status e a ação; as demais colunas usam `hidden md:table-cell`.

## 9. Estados e retorno [C]

- Toda busca tem três estados: carregando (`Skeleton` no formato do conteúdo), vazio (`EmptyState`: o que é + 1 ação) e
  erro (`EmptyState` de erro + "Tentar de novo"). Erro nunca aparece como vazio nem como zero.
- Toda ação confirma por toast (uma biblioteca só: `sonner`). Mensagem de falha: o que não deu certo + o que fazer.
- Ação destrutiva: `AlertDialog` que cita o item, com botão "Excluir <coisa>". `window.confirm` não é usado.
- Todo interativo tem hover, `focus-visible`, active, disabled e, se dispara requisição, loading.
- Foco único: anel de 2 px `--ring` com afastamento de 2 px, definido uma vez, sem alterar o raio do elemento.
- Modal: Esc e X fecham (com alteração não salva, perguntam antes), o foco volta ao botão que abriu, e o Esc que fecha
  uma camada não navega a tela de trás.

## 10. Movimento [C]

150 ms (cor e hover) · 200 ms (abrir, fechar, trocar aba) · 250 ms (painel lateral, teto). Uma curva:
`cubic-bezier(0.16, 1, 0.3, 1)`. Fora de vitrine, nada em laço, exceto indicador de carregamento. Com
`prefers-reduced-motion`, sem deslocamento, inclusive no `framer-motion`.

## 11. Texto e formato

- pt-BR com acento, "você", frase com inicial maiúscula só na primeira palavra, verbo no botão. [C]
- Data `23/12/2026`, hora `14:30`, relativo "há 2 horas", número `1.284`, percentual `62,4%`, moeda `R$ 1.234,56`,
  sempre por uma função única com `pt-BR` fixo. Plural correto ("1 dia", "2 dias"). [C]
- Vocabulário único: [P]

| Usar                             | Não usar                        |
| -------------------------------- | ------------------------------- |
| E-mail / e-mails                 | Email, Emails                   |
| Rastreamento                     | Tracking, Rastreio              |
| Acompanhamento                   | Follow-up                       |
| Pontuação de leads               | Lead Scoring                    |
| Relatórios e análises            | Analytics                       |
| Modelos                          | Templates                       |
| Entregabilidade                  | Reputação, Deliverability       |
| E-mail devolvido / devoluções    | Bounce, Bounces                 |
| Comparativo                      | Benchmark                       |
| Recursos em teste                | Feature Flags                   |
| Notificações no navegador        | Push Notifications, Push Notif. |
| Perfil de acesso                 | Role, Roles, Papel              |
| Lista de permissão / de bloqueio | Whitelist / Blacklist           |
| Novo · Teste                     | NEW · BETA                      |

Ficam em inglês por serem nome próprio ou termo técnico de quem configura: API, Webhook, Slack, Zapier, WhatsApp,
SPF, DKIM, DMARC, pixel, link.

---

## 12. Tabela de migração "valor atual → token"

### Texto

| Atual                                             | Ocorrências | Alvo                                                         |
| ------------------------------------------------- | ----------- | ------------------------------------------------------------ |
| `text-xs` 10,24 px                                | 517         | mesma classe, passa a 12 px no config                        |
| `text-sm` 12,8 px                                 | 513         | mesma classe, passa a 14 px no config                        |
| `text-lg` 20 px                                   | 80          | mesma classe, passa a 18 px                                  |
| `text-xl` 25 px                                   | 27          | mesma classe, passa a 20 px                                  |
| `text-2xl` 31,2 px                                | 113         | mesma classe, passa a 24 px                                  |
| `text-3xl` 39 px                                  | 16          | 32 px; em trabalho, no máximo 1 por tela, o resto `text-2xl` |
| `text-4xl` 48,8 px                                | 15          | 40 px, só vitrine                                            |
| `text-5xl` 61 px                                  | 8           | 56 px, só no herói                                           |
| `text-6xl`, `text-7xl`, `text-8xl`                | 3           | `text-5xl`                                                   |
| `text-[9px]` 3, `text-[10px]` 45, `text-[11px]` 6 | 54          | `text-xs`                                                    |
| `text-[0.8rem]`                                   | 1           | `text-sm`                                                    |
| `fontSize: 10/11/12` em gráfico                   | 26          | `12` por constante única                                     |
| `CardTitle` sem tamanho                           | 102         | padrão do componente, 16 px                                  |

### Cor

| Atual                                           | Ocorrências | Alvo                                                  |
| ----------------------------------------------- | ----------- | ----------------------------------------------------- |
| `green`, `emerald`, `teal`, `lime`              | 270         | `success` / `success-strong`                          |
| `amber`, `yellow`, `orange`                     | 239         | `warning` / `warning-strong`                          |
| `red`, `rose`                                   | 69          | `destructive` / `destructive-strong`                  |
| `blue`, `sky`, `cyan`                           | 140         | `info` / `info-strong`                                |
| `violet`, `purple`, `indigo`, `fuchsia`, `pink` | 98          | `accent` / `accent-strong`                            |
| `slate`, `gray`                                 | 19          | `muted`, `muted-foreground`, `border`                 |
| hex em componente                               | 32          | `chart-1…5` (ficam os 4 do logo do Google)            |
| `hsl(...)` literal em TSX                       | 24          | `hsl(var(--chart-N))`                                 |
| `text-white`                                    | 33          | `text-primary-foreground` ou o `-foreground` do fundo |

### Espaço, forma e movimento

| Atual                                    | Ocorrências | Alvo                                    |
| ---------------------------------------- | ----------- | --------------------------------------- |
| passo `1.5` (6 px)                       | 104         | `2` (8); em badge e tecla, `1` (4)      |
| `2.5` (10)                               | 18          | `2` ou `3`                              |
| `5` (20)                                 | 15          | `4` ou `6`                              |
| `10` (40)                                | 33          | `8` ou `12`                             |
| `3.5`, `7`, `9`, `14`, `20`, `24`, `28`  | 21          | passo vizinho da escala (20 a 28: `16`) |
| `rounded` (4 px)                         | 36          | `rounded-sm`                            |
| `rounded-xl` (12 px, igual a `lg`)       | 54          | `rounded-lg`                            |
| `rounded-2xl`, `rounded-3xl`             | 20          | `rounded-lg`                            |
| `shadow-xl`, `shadow-2xl`                | 22          | `shadow-lg`                             |
| `z-10/20/40/50/[60]/[100]/[1]`           | 45          | camada nomeada                          |
| `duration-300`, `500`, `1000`            | 33          | `duration-200`; painel lateral `250`    |
| `duration` do framer ≥ 0,3 s em trabalho | —           | `0.2` com a curva única                 |
| ícone 12 e 14 px ao lado de texto        | 178         | 16 px                                   |
| ícone 40+ fora de estado vazio           | —           | 24 px                                   |
