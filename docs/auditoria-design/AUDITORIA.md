# Auditoria de design — Fuxico V2

Base: `main` em `1cc0c50`, 23/12/2026. Plano em [PLANO-150.md](PLANO-150.md), regras em [PADRAO-ALVO.md](PADRAO-ALVO.md), pedido em [BRIEFING.md](BRIEFING.md).

**Como foi medido.** O sistema foi montado a partir da `main` e aberto num navegador de verdade, com um servidor de dados fictício: nenhum banco real foi lido ou alterado. Foram 55 telas em 375, 1366 e 1920 px, nos temas claro e escuro, com dados normais, dados extremos (nomes de 80 letras, valores de 9 dígitos), lista vazia e servidor fora do ar. O arquivo de estilo que está no ar é idêntico ao que foi medido (mesma assinatura md5) e 33 capturas das telas públicas em produção têm altura e tamanhos de letra iguais às locais. O que só foi lido no código está marcado **NÃO VERIFICADO VISUALMENTE**.

---

## 1. Resumo para o dono

O sistema tem base boa: uma biblioteca de componentes, uma família de ícones, 93% dos espaços na grade. O que atrapalha quem usa são três coisas: **letra pequena demais no texto e grande demais no título**, **dado útil escondido abaixo da dobra** e **falha de conexão que aparece como "zero" ou "nenhum"**. As três têm conserto pontual, sem mudar menu, fluxo ou identidade.

### Nota por dimensão

| Dimensão                  | Nota | Número que sustenta                                                                             |
| ------------------------- | ---: | ----------------------------------------------------------------------------------------------- |
| Tamanho e proporção       |    2 | 47,1% dos textos medem menos de 12 px; 40 das 44 telas de trabalho têm texto de 30 px ou mais   |
| Primeira dobra (1366×768) |    2 | 0 das 16 telas com tabela medida mostram 8 linhas; só 2 mostram o 1º dado até 320 px            |
| Estados e retorno         |    3 | em pelo menos 20 telas a falha aparece igual a "vazio" ou "zero"; 10 exclusões agem em 1 clique |
| Acessibilidade            |    4 | 364 botões sem nome em 38 rotas; 74 campos sem rótulo ligado                                    |
| Navegação                 |    4 | 36 abas com o mesmo endereço; 6 páginas sem nenhum link; sem "Sair" no painel                   |
| Quebras no celular        |    4 | 35 das 55 telas rolam para o lado em 375 px (32 das 36 abas); 1 em 1366; 0 em 1920              |
| Textos em pt-BR           |    5 | "Email" em 264 textos e "E-mail" em 20; ao menos 37 linhas sem acento; 35 percentuais com ponto |
| Componentes               |    6 | 89% dos botões na altura certa, mas só 23% dos títulos de card e 72% dos avisos no padrão       |
| Forma e movimento         |    6 | raios 81%, sombras 60%, durações 39% dentro do padrão                                           |
| Cor e contraste           |    6 | 71% dos usos com cor do sistema; 9,0% dos textos reprovados no claro e 8,2% no escuro           |
| Espaçamento               |    8 | 93% dentro da grade                                                                             |

Média simples: **4,5**.

### Os 10 piores problemas

1. **A lista de e-mails não abre o detalhe** com 30 itens ou menos: o clique só pinta a linha, e em letra branca sobre fundo quase branco (E061, E003).
2. **Falha vira "zero" ou "nenhum".** Sem conexão, o Início mostra 0 e-mails, Segurança diz "Sua conta está segura" e Entregabilidade mostra reputação 0 (E087 e as que dependem dela).
3. **Quase metade do texto tem menos de 12 px**, enquanto título de card tem 31 px e o da página, 25 (E025, E036, E037).
4. **O modal "Novo" não fecha** com os campos vazios: nem Esc, nem X, nem Cancelar (E002).
5. **No celular, 32 das 36 abas "dançam" para o lado**, por uma única classe que falta no casco (E001).
6. **Os e-mails ficam escondidos** atrás de um cartão de lembretes de 760 px: 0 e-mails visíveis em 1366×768 (E063, E062).
7. **Números inventados aparecem como reais** no WhatsApp (156 enviadas) e na Segmentação (15, 35, 30 e 20 contatos) (E093, E094).
8. **As Ações Rápidas do Início são ilegíveis** em 1366: 6 botões de cerca de 34 px com rótulo cortado (E005).
9. **Um clique apaga** modelo, relatório, teste, lembrete e tira gente da lista de exclusão, sem perguntar (E119).
10. **Não há como sair nem chegar à conta** pelo painel; Configurações, Segurança, Permissões, Perfis, Duas etapas e Observabilidade só abrem digitando o endereço (E126).

### O que o usuário vai perceber depois

- Lê sem apertar os olhos e vê mais linhas por tela.
- Abre E-mails e vê e-mails; clica em um e vê quem abriu, quando e onde.
- Quando algo falha, a tela diz que falhou e oferece "Tentar de novo".
- No celular, nada foge para o lado e o menu fecha depois do toque.
- Antes de apagar, vê o nome do que será apagado.
- Menu, título e busca usam o mesmo nome, em português e com acento.

---

## 2. O que importa neste sistema (Fase 0)

**Para que serve.** Rastrear e-mails de venda: saber se o cliente abriu, clicou, baixou a proposta e quando vale retornar. Uma extensão do Chrome põe o rastreio no Gmail; o painel mostra o resultado.

**Quem usa.** `user` (vendedor, uso contínuo, notebook 1366 e às vezes celular na rua) e `admin` (cuida de entrega, acessos e integrações, uso eventual, monitor maior). O menu é o mesmo para os dois; as telas de administração travam por permissão. O aparelho é suposição pelo tipo de tarefa: **NÃO VERIFICADO**, não há dado de uso no código.

### Tarefas frequentes do vendedor

|   # | Tarefa                        | Caminho                                   | Procura primeiro                           | Ação principal       |
| --: | ----------------------------- | ----------------------------------------- | ------------------------------------------ | -------------------- |
|   1 | Ver se o cliente abriu        | Início → E-mails → linha → detalhe        | aberturas e última abertura daquele e-mail | abrir o detalhe      |
|   2 | Criar um rastreamento         | "+ Novo" → formulário → copiar o pixel    | campo de destinatário                      | Criar e copiar       |
|   3 | Saber quem precisa de retorno | Início ou Acompanhamento → marcar feito   | vencidos de hoje                           | marcar como feito    |
|   4 | Rastrear link ou documento    | Links ou Documentos → criar → copiar link | cliques ou visualizações                   | copiar o link        |
|   5 | Reagir a um aviso             | sino → aviso → e-mail                     | quem abriu agora                           | abrir o e-mail       |
|   6 | Priorizar contatos            | Pontuação de leads → histórico            | maior pontuação                            | abrir o contato      |
|   7 | Tocar sequência ou campanha   | Sequências ou Campanhas → item            | ativas e taxa de resposta                  | abrir, pausar, criar |
|   8 | Tirar relatório               | Relatórios → exportar                     | período e formato                          | exportar             |

### Tarefas frequentes do administrador

|   # | Tarefa                      | Caminho                                  | Procura primeiro           | Ação principal    |
| --: | --------------------------- | ---------------------------------------- | -------------------------- | ----------------- |
|   1 | Ver a saúde do envio        | Entregabilidade → domínio                | domínio com problema       | verificar domínio |
|   2 | Dar ou tirar acesso         | Usuários ou /roles → pessoa              | nome da pessoa e perfil    | mudar o perfil    |
|   3 | Investigar um evento        | Auditoria → filtro → linha               | evento, quem, quando       | filtrar           |
|   4 | Ligar integrações           | API, Webhooks, Slack → salvar → testar   | está ligado e funcionando? | salvar e testar   |
|   5 | Ver se o sistema está de pé | /admin/observability                     | nota de saúde e alertas    | abrir o alerta    |
|   6 | Ajustar regras              | Configuração, Recursos em teste, Modelos | valor atual                | salvar            |

### Referências de proporção (não de cópia)

- [HubSpot, feed de atividade](https://knowledge.hubspot.com/prospecting/view-your-sales-notifications-in-the-activity-feed): atividade agrupada por contato, filtros no topo e ações na própria linha.
- [Mailsuite (Mailtrack), painel](https://mailsuite.com/hc/en-us/articles/360005927238-The-Mailsuite-Mailtrack-dashboard): a tela inicial é a última atividade; a lista diz quem abriu, quando e quantas vezes.
- [Atlassian, tipografia](https://atlassian.design/foundations/typography/applying-typography): título até 2 vezes o corpo, mínimo de 12 px, linha de 60 a 80 caracteres.
- [GitHub Primer, tamanhos](https://primer.style/product/primitives/size/): controles de 28, 32 e 40 px; 48 só para destaque.

### Reconhecimento técnico

Vite, React e TypeScript; Tailwind 3 com shadcn/Radix; `framer-motion`, `recharts` e `lucide-react`. Tokens em `tailwind.config.ts` e `src/index.css` (tema por classe `dark`), mais `src/styles/accessibility.css`, `responsive-xl.css` e `motion-presets.ts`. Fontes locais, 7 arquivos. 20 rotas em `src/App.tsx`, das quais `/dashboard` guarda 36 abas.

---

## 3. Inventário em números e linha de base

Varredura de 329 arquivos de `src` (217 `.tsx`).

### 3.0 Linha de base: quanto já está no padrão

É o número que mede o progresso do plano.

| Dimensão                                  | Dentro do padrão hoje | Como se mede                               |
| ----------------------------------------- | --------------------: | ------------------------------------------ |
| Texto exibido na escala-alvo              |                  7,2% | 8.080 textos medidos em 1366 px            |
| Texto com 12 px ou mais                   |                 52,9% | idem                                       |
| Título de card com 16 px                  |                   23% | 38 de 165 `CardTitle`                      |
| Cor por token do sistema                  |                   71% | 2.134 de 3.011 usos                        |
| Contraste aprovado (claro / escuro)       |         91,0% / 91,8% | pares texto e fundo medidos por tela       |
| Espaço na grade                           |                   93% | 3.445 usos                                 |
| Raio                                      |                   81% | 602 usos                                   |
| Sombra                                    |                   60% | 88 usos                                    |
| Duração de animação                       |                   39% | 54 classes                                 |
| Tamanho de ícone                          |                   75% | 1.286 ícones quadrados                     |
| Altura de botão (32 ou 40)                |                   89% | 1.268 de 1.428 na tela                     |
| Altura de campo (32 ou 40)                |                   94% | 116 de 124 na tela                         |
| Botão de ícone com nome                   |                   37% | 16 de 43 `size="icon"`                     |
| Campo com rótulo ligado                   |                   49% | 145 campos de texto                        |
| Exclusão confirmada por janela do sistema |                   65% | 13 de 20 (as outras 7 usam a do navegador) |
| Aviso pela biblioteca única               |                   72% | 57 de 79 arquivos                          |
| Tela sem rolagem lateral em 375 px        |                   36% | 20 de 55                                   |
| Tabela com 8 linhas visíveis em 1366×768  |                    0% | 0 de 16                                    |

### 3.1 Escala e proporção

Os 30 maiores textos do código, pela classe (a escala atual é maior que a do Tailwind: `text-3xl` = 39 px, `4xl` = 48,8, `5xl` = 61):

|   # | Classe     | Tamanho hoje | Onde                                                      | Tela         |
| --: | ---------- | -----------: | --------------------------------------------------------- | ------------ |
|   1 | `text-8xl` |     119,2 px | `src/components/landing/HeroSection.tsx:164`              | vitrine      |
|   2 | `text-6xl` |      76,3 px | `src/pages/Pricing.tsx:164`                               | vitrine      |
|   3 | `text-5xl` |        61 px | `src/components/landing/BeforeAfterSection.tsx:37`        | vitrine      |
|   4 | `text-5xl` |        61 px | `src/components/landing/BenefitsSection.tsx:46`           | vitrine      |
|   5 | `text-5xl` |        61 px | `src/components/landing/CTASection.tsx:42`                | vitrine      |
|   6 | `text-5xl` |        61 px | `src/components/landing/FeaturesSection.tsx:57`           | vitrine      |
|   7 | `text-5xl` |        61 px | `src/components/landing/HowItWorksSection.tsx:47`         | vitrine      |
|   8 | `text-5xl` |        61 px | `src/components/landing/TestimonialsSection.tsx:49`       | vitrine      |
|   9 | `text-4xl` |      48,8 px | `src/components/admin/HealthScoreSnapshotHistory.tsx:116` | **trabalho** |
|  10 | `text-4xl` |      48,8 px | `src/components/admin/SystemHealthScoreCard.tsx:72`       | **trabalho** |
|  11 | `text-4xl` |      48,8 px | `src/components/auth/AuthHeader.tsx:28`                   | vitrine      |
|  12 | `text-4xl` |      48,8 px | `src/components/dashboard/BenchmarkReportsTab.tsx:201`    | **trabalho** |
|  13 | `text-4xl` |      48,8 px | `src/components/landing/StatsSection.tsx:69`              | vitrine      |
|  14 | `text-4xl` |      48,8 px | `src/pages/NotFound.tsx:15`                               | vitrine      |
|  15 | `text-4xl` |      48,8 px | `src/pages/Pricing.tsx:212`                               | vitrine      |
|  16 | `text-4xl` |      48,8 px | `src/pages/Privacy.tsx:16`                                | vitrine      |
|  17 | `text-3xl` |        39 px | `src/components/dashboard/DeliverabilityTab.tsx:139`      | **trabalho** |
|  18 | `text-3xl` |        39 px | `src/components/dashboard/DeliverabilityTab.tsx:158`      | **trabalho** |
|  19 | `text-3xl` |        39 px | `src/components/dashboard/DeliverabilityTab.tsx:178`      | **trabalho** |
|  20 | `text-3xl` |        39 px | `src/components/dashboard/DeliverabilityTab.tsx:203`      | **trabalho** |
|  21 | `text-3xl` |        39 px | `src/components/dashboard/EmailSchedulingTab.tsx:311`     | **trabalho** |
|  22 | `text-3xl` |        39 px | `src/components/dashboard/EmailSchedulingTab.tsx:325`     | **trabalho** |
|  23 | `text-3xl` |        39 px | `src/components/dashboard/EmailSchedulingTab.tsx:339`     | **trabalho** |
|  24 | `text-3xl` |        39 px | `src/components/dashboard/GeoAnalyticsTab.tsx:210`        | **trabalho** |
|  25 | `text-3xl` |        39 px | `src/components/dashboard/GeoAnalyticsTab.tsx:224`        | **trabalho** |
|  26 | `text-3xl` |        39 px | `src/components/dashboard/GeoAnalyticsTab.tsx:238`        | **trabalho** |
|  27 | `text-3xl` |        39 px | `src/components/dashboard/home/MetricCard.tsx:165`        | **trabalho** |
|  28 | `text-3xl` |        39 px | `src/components/landing/BenefitsSection.tsx:83`           | vitrine      |
|  29 | `text-3xl` |        39 px | `src/pages/AdminObservability.tsx:291`                    | **trabalho** |
|  30 | `text-3xl` |        39 px | `src/pages/AuditLogs.tsx:104`                             | **trabalho** |

- Texto de 30 px ou mais em tela de trabalho: 40 de 44 telas; acima de 32 px, 10 telas. A maior fonte é o `CardTitle` padrão, com 31,2 px em 102 usos (`src/components/ui/card.tsx`).
- Título ÷ corpo: 25 ÷ 12,8 = 1,95 no cabeçalho e 31,2 ÷ 12,8 = 2,4 no card: o bloco grita mais que a página.
- `h1` em 6 tamanhos diferentes; `h2` tem 19 usos em `text-2xl`.
- Altura de botão: 32 e 40 px em 89%; o resto em 20, 24, 28, 36, 44 e 48. `size="sm"` tem os mesmos 40 px do padrão, e 138 botões pedem o tamanho pequeno sem receber.
- Ícone de 12 ou 14 px ao lado de texto: 178.
- Card: 14 respiros internos diferentes; o padrão é 24 px também em 375 px.
- Modal: 10 larguras em 39 usos. Barra lateral: 256 px aberta, 288 na gaveta do celular. Logo do login: 80 px; do cabeçalho público em 375: 1 px de largura.

**Tela a tela em 1366×768** (título da página, maior texto, onde começa o primeiro dado e quantas linhas cabem):

| Tela                      | Título (H1) | Maior texto                                | 1º dado em y | Linhas visíveis (altura) |
| ------------------------- | ----------: | ------------------------------------------ | -----------: | ------------------------ |
| Início                    |       25 px | 39,1 px “1.284”                            |            — | —                        |
| E-mails                   |       25 px | 25 px “Emails”                             |       1083 * | 0 (97)                   |
| Links                     |       25 px | 25 px “Links”                              |          250 | 7 (73)                   |
| Documentos                |       25 px | 25 px “Documentos”                         |          250 | 7 (73)                   |
| Agendamento               |       25 px | 39,1 px “4”                                |          501 | 3 (73)                   |
| Histórico de rastreamento |       25 px | 39,1 px “Analytics de Tracking”            |          968 | 0 (55)                   |
| Relatórios                |       25 px | 31,2 px “Exportar Dados”                   |            — | —                        |
| Analytics Avançado        |       25 px | 31,2 px “Exportar Dados”                   |            — | —                        |
| Tempo Real                |       25 px | 31,2 px “0”                                |            — | —                        |
| Geo Analytics             |       25 px | 39,1 px “4”                                |          849 | 0 (57)                   |
| Tendências                |       25 px | 31,2 px “Previsão de Tendências”           |            — | —                        |
| Benchmark                 |       25 px | 48,8 px “88”                               |            — | —                        |
| Otimizador IA             |       25 px | 31,2 px “Otimize seus assuntos”            |            — | —                        |
| Insights IA               |       25 px | 31,2 px “Insights IA”                      |            — | —                        |
| Segmentação               |       25 px | 31,2 px “2”                                |            — | —                        |
| Lead Scoring              |       25 px | 31,2 px “Lead Scoring”                     |          537 | 3 (73)                   |
| Follow-up                 |       25 px | 31,2 px “6”                                |          680 | 1 (73)                   |
| Sequências                |       25 px | 31,2 px “Sequências de Email”              |            — | —                        |
| Campanhas                 |       25 px | 31,2 px “Campanhas”                        |          493 | 3 (73)                   |
| Enquetes                  |       25 px | 25 px “Enquetes”                           |            — | —                        |
| Teste A/B                 |       25 px | 31,2 px “Testes A/B”                       |            — | —                        |
| Modelos                   |       25 px | 31,2 px “Templates de Email”               |            — | —                        |
| Lista de exclusão         |       25 px | 31,2 px “12”                               |            — | —                        |
| Entregabilidade           |       25 px | 39,1 px “49”                               |          932 | 0 (50)                   |
| Alertas de devolução      |       25 px | 31,2 px “Alertas de Bounce”                |            — | —                        |
| Notificações no navegador |       25 px | 31,2 px “12”                               |            — | —                        |
| Histórico de notificações |       25 px | 31,2 px “Histórico de Notificações”        |            — | —                        |
| Recursos em teste         |       25 px | 31,2 px “Feature Flags”                    |            — | —                        |
| Auditoria (aba)           |       25 px | 39,1 px “Auditoria de Segurança”           |          536 | 4 (56)                   |
| Usuários                  |       25 px | 31,2 px “Gerenciamento de Roles”           |          329 | 1 (73)                   |
| Configuração              |       25 px | 31,2 px “Domínios Internos”                |            — | —                        |
| Slack/Teams               |       25 px | 31,2 px “Conectar Slack ou Microsoft Team” |            — | —                        |
| WhatsApp                  |       25 px | 31,2 px “156”                              |            — | —                        |
| Webhooks                  |       25 px | 31,2 px “Configuração de Webhook”          |         1353 | 0 (56)                   |
| API & Zapier              |       25 px | 31,2 px “Chaves de API”                    |          452 | 4 (73)                   |
| Domínio próprio           |       25 px | 31,2 px “Dominio proprio”                  |            — | —                        |
| /settings                 |     31,2 px | 31,2 px “Configurações”                    |            — | —                        |
| /security                 |      sem H1 | 31,2 px “Central de Segurança”             |            — | —                        |
| /permissions              |     31,2 px | 31,2 px “Gerenciamento de Permissões”      |            — | —                        |
| /roles                    |     31,2 px | 31,2 px “Gerenciamento de Roles”           |            — | —                        |
| /two-factor-auth          |      sem H1 | 31,2 px “Autenticação de Dois Fatores”     |            — | —                        |
| /tracking                 |     39,1 px | 39,1 px “Analytics de Tracking”            |          843 | 0 (55)                   |
| /audit                    |     39,1 px | 39,1 px “Auditoria de Segurança”           |          411 | 6 (56)                   |
| /admin/observability      |     31,2 px | 48,8 px “8.7”                              |          847 | 0 (55)                   |
| / (página inicial)        |       96 px | 96 px “Saiba quando seus”                  |            — | —                        |
| /auth                     |     48,8 px | 48,8 px “FUXICO”                           |            — | —                        |
| /pricing                  |     31,2 px | 60 px “Escolha o plano ideal para”         |            — | —                        |
| /privacy                  |     48,8 px | 48,8 px “Política de Privacidade (LGPD)”   |            — | —                        |
| /forgot-password          |      sem H1 | 31,2 px “Esqueceu sua senha?”              |            — | —                        |
| /reset-password           |      sem H1 | 31,2 px “Link Inválido ou Expirado”        |            — | —                        |
| /verify-email             |      sem H1 | 31,2 px “Verificação Pendente”             |            — | —                        |
| /mfa-verify               |      sem H1 | 31,2 px “Verificação de Dois Fatores”      |            — | —                        |
| /sign/:token              |      sem H1 | 31,2 px “Assinatura de documento”          |            — | —                        |
| /poll/:id                 |      sem H1 | 31,2 px “Enquete”                          |            — | —                        |
| * (não encontrada)        |     48,8 px | 48,8 px “404”                              |            — | —                        |

\* E-mails usa lista, não tabela: posição lida na captura com 12 lembretes vencidos. "—" na coluna do primeiro dado: tela sem tabela, em que a medida automática não se aplica; a posição foi vista na captura e está nos achados por tela.

### 3.2 Espaços vazios · 3.3 Quebras

Ver a seção 4, com a tabela por tela e largura.

### 3.4 Fontes

7 arquivos carregados. Space Grotesk 300 tem 0 usos e `index.html` ainda abre conexão com o Google Fonts, que o sistema não usa. `font-mono` aparece 94 vezes e `font-display`, 29.

### 3.5 Texto

| Item                            | Distintos |  Usos | Detalhe                                                                                   |
| ------------------------------- | --------: | ----: | ----------------------------------------------------------------------------------------- |
| Tamanho por classe              |        12 | 1.355 | xs 517, sm 513, 2xl 113, lg 80, base 63, xl 27, 3xl 16, 4xl 15, 5xl 8, 6xl/7xl/8xl 1 cada |
| Tamanho escrito à mão           |         4 |    55 | 10 px 45, 11 px 6, 9 px 3, 0,8rem 1                                                       |
| Tamanho em gráfico (`fontSize`) |         4 |    26 | 10, 11, 12 e "12px"                                                                       |
| Peso                            |         4 |   475 | medium 240, bold 131, semibold 97, normal 7                                               |
| Altura de linha                 |         5 |    19 |                                                                                           |

Mais concentrado em: `pages/Settings.tsx` (84), `MFASettingsPanel.tsx` (41), `SecurityPosturePanel.tsx` (28), `CriticalAlertsPanel.tsx` (25), `ABTestingTab.tsx` (23).

### 3.6 Cor

| Item                  | Distintos |  Usos | Mais concentrado em                                                                                                                        |
| --------------------- | --------: | ----: | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Token do sistema      |       179 | 2.134 |                                                                                                                                            |
| Paleta crua           |       234 |   835 | `empty-state-configs.tsx` (109), `wizard-steps.tsx` (41), `DeliverabilityTab.tsx` (29), `QuickActions.tsx` (28), `RlsCanaryPanel.tsx` (26) |
| Hex                   |        22 |    32 | `IndexUsageDashboard.tsx` (9)                                                                                                              |
| `hsl()` escrito à mão |        10 |    24 | `TrackingMonthlyChart.tsx` (6)                                                                                                             |
| Branco e preto        |         5 |    42 | páginas públicas                                                                                                                           |

Paleta crua por estado: sucesso 270 usos em 71 arquivos, alerta 239 em 57, informação 140 em 39, marca 98 em 20, erro 69 em 24, neutro 19 em 4. Variáveis de cor sem uso: 28 de 100.

Contraste calculado por script (mínimo 4,5:1 para texto e 3:1 para borda de controle):

| Par (tema claro)                                           |        Hoje | Passa?        |
| ---------------------------------------------------------- | ----------: | ------------- |
| Cinza de apoio sobre card / sobre `muted`                  | 4,83 / 4,39 | sim / **não** |
| Azul primário sobre card (texto) / sobre o fundo da página | 4,57 / 4,27 | sim / **não** |
| Branco sobre botão de erro                                 |        3,78 | **não**       |
| Verde de sucesso sobre card                                |        2,30 | **não**       |
| Amarelo de alerta sobre card                               |        2,13 | **não**       |
| Borda de campo sobre card                                  |        1,24 | **não**       |

| Par (tema escuro)          | Hoje | Passa?  |
| -------------------------- | ---: | ------- |
| Cinza de apoio sobre card  | 6,39 | sim     |
| Branco sobre azul primário | 3,64 | **não** |
| Verde sobre card           | 7,86 | sim     |

### 3.7 Espaçamento

3.445 usos em 23 passos. 197 fora da escala combinada (mais 69 de 2 px). Os mais comuns fora dela: 6 px (104), 40 px (33), 10 px (18), 20 px (15). Dois valores escritos à mão.

### 3.8 Forma e movimento

| Item                       | Distintos | Usos |
| -------------------------- | --------: | ---: |
| Raio                       |        17 |  602 |
| Sombra                     |        12 |   88 |
| `z-index`                  |         7 |   45 |
| Opacidade                  |         9 |  104 |
| Duração em classe          |         4 |   54 |
| Duração no `framer-motion` |        17 |   81 |

### 3.9 Layout

Breakpoints: `sm` 539, `md` 100, `lg` 69, `xl` 10, `xs` 5. Larguras máximas: 29 valores em 125 usos. As 6 páginas avulsas têm 672, 896, 1.152, 1.152, 672 e 1.400 px.

### 3.10 Componentes e CSS

| Componente                  |             Usos | Situação                                                          |
| --------------------------- | ---------------: | ----------------------------------------------------------------- |
| Button                      |              350 | 61 com altura escrita à mão; 26 `<button>` feitos por fora        |
| Card                        |              249 | título com 6 tamanhos                                             |
| Badge                       |              213 | 42 com paleta crua em 20 arquivos                                 |
| Skeleton / giro (`Loader2`) |         189 / 79 | duas formas de "carregando"                                       |
| Input / Select / Textarea   |    122 / 43 / 23 | 74 campos sem rótulo ligado                                       |
| Table                       |               42 | mais 2 `<table>` por fora em `DeliverabilityTab.tsx:405` e `:485` |
| Dialog / AlertDialog        |          39 / 13 | 7 `confirm()` do navegador por fora                               |
| EmptyState                  |               21 | nenhum tipo de erro                                               |
| Avisos                      | 57 e 22 arquivos | `sonner` e `use-toast` ao mesmo tempo                             |

`!important` 20 vezes no CSS (13 em `accessibility.css`); `style=` inline 39. CSS que nenhum componente usa: 62 de 84 classes em `index.css`, 64 de 65 em `responsive-xl.css` e 17 de 22 em `accessibility.css`. Sem nenhuma importação: `NavigationHeader` e 18 arquivos de `ui/` (accordion, aspect-ratio, avatar, breadcrumb, carousel, chart, context-menu, drawer, form, hover-card, menubar, navigation-menu, pagination, resizable, scroll-indicator, stepper, toggle-group, virtual-table).

### 3.11 Ícones

Uma biblioteca só (`lucide-react`, 170 importações). 23 tamanhos quadrados: 16 px 625, 20 px 207, 12 px 144, 32 px 58, 48 px 55, 24 px 55, 40 px 38, 14 px 34. Emojis fazem papel de ícone em Observabilidade, Segurança e em estados vazios.

### 3.12 Estados dos componentes

| Componente       | Mouse em cima                      | Foco no teclado       | Desativado    | Carregando         | Erro                     |
| ---------------- | ---------------------------------- | --------------------- | ------------- | ------------------ | ------------------------ |
| Button           | roxo sólido em `outline` e `ghost` | sim                   | sim           | **não tem**        | não se aplica            |
| Input / Textarea | não                                | sim                   | sim           | não se aplica      | **não tem**              |
| Select           | roxo sólido no item                | sim, também no clique | sim           | não se aplica      | **não tem**              |
| Checkbox         | não                                | sim                   | sim           | não se aplica      | **não tem**              |
| Tabs             | **não tem**                        | sim                   | sim           | não se aplica      | não se aplica            |
| Table (linha)    | sim                                | só onde há botão      | não se aplica | esqueleto em parte | **vira vazio**           |
| EmptyState       | não se aplica                      | sim, no botão         | não se aplica | não se aplica      | **não tem tipo de erro** |

O foco é desenhado em 3 lugares diferentes do CSS, além de cada componente.

### 3.13 Acessibilidade

Verificação automática (axe) nas 55 telas em 1366: botão sem nome 364 nós em 38 rotas; atributo ARIA proibido 252 em 36 (os títulos de grupo do menu); conteúdo principal repetido em 37 rotas; barra de progresso sem nome 45 em 5; títulos fora de ordem 28; 9 rotas sem H1. No código: 27 botões de ícone sem nome, 74 campos sem rótulo ligado, 9 áreas clicáveis que o teclado não alcança, 0 imagens sem texto alternativo. "Reduzir movimento" só é respeitado em 3 arquivos.

### 3.14 Textos

- "Email" em 264 textos de 80 arquivos; "E-mail" em 20 de 13.
- Inglês na tela: Follow-up 31, Template 29, Analytics 22, Tracking 20, Bounce 34 (22 arquivos), Feature Flags 8, Lead Scoring 6.
- Ao menos 37 linhas sem acento em 10 arquivos, a maior parte em `CustomDomainsTab.tsx` (16).
- Percentual com ponto em 35 lugares; 18 números no formato do navegador; 4 formatos de data.
- 57 avisos dizem só "Erro ao …", sem causa nem próximo passo.

---

## 4. Espaços vazios e quebras

Rolagem lateral em px além da tela, com dados normais e, depois da barra, com dados extremos. "Vazio abaixo" é a área sem função entre o fim do conteúdo e o fim da tela.

| Tela                      |     375 px | 1366 px | 1920 px | Vazio abaixo 1366 / 1920 | Largura usada em 1920 |
| ------------------------- | ---------: | ------: | ------: | -----------------------: | --------------------: |
| Início                    |      0 / 0 |   0 / 0 |       0 |                    0 / 0 |                  100% |
| E-mails                   |  220 / 708 |   0 / 5 |       0 |                    0 / 0 |                  100% |
| Links                     |  452 / 494 |   0 / 0 |       0 |                    0 / 0 |                  100% |
| Documentos                | 703 / 1150 | 0 / 447 |       0 |                    0 / 0 |                  100% |
| Agendamento               | 596 / 1096 | 0 / 393 |       0 |                    0 / 0 |                  100% |
| Histórico de rastreamento |  541 / 969 | 0 / 298 |       0 |                    0 / 0 |                   80% |
| Relatórios                |  184 / 185 |   0 / 0 |       0 |                    0 / 0 |                  100% |
| Analytics Avançado        |  184 / 185 | 30 / 30 |       0 |                    0 / 0 |                  100% |
| Tempo Real                |      1 / 1 |   0 / 0 |       0 |                   0 / 67 |                  100% |
| Geo Analytics             |  536 / 698 |   0 / 0 |       0 |                    0 / 0 |                  100% |
| Tendências                |      1 / 1 |   0 / 0 |       0 |                  0 / 141 |                  100% |
| Benchmark                 |      1 / 1 |   0 / 0 |       0 |                    0 / 0 |                  100% |
| Otimizador IA             |    13 / 13 |   0 / 0 |       0 |                129 / 441 |                  100% |
| Insights IA               |      0 / 0 |   0 / 0 |       0 |                206 / 551 |                  100% |
| Segmentação               |    19 / 19 |   0 / 0 |       0 |                   0 / 75 |                  100% |
| Lead Scoring              | 538 / 1165 | 0 / 462 |       0 |                    0 / 0 |                  100% |
| Follow-up                 |  601 / 601 |   0 / 0 |       0 |                    0 / 0 |                  100% |
| Sequências                |  161 / 161 |   0 / 0 |       0 |                    0 / 0 |                  100% |
| Campanhas                 |  606 / 609 |   0 / 0 |       0 |                    0 / 0 |                  100% |
| Enquetes                  |      0 / 0 |   0 / 0 |       0 |                    0 / 0 |                  100% |
| Teste A/B                 |  167 / 499 |   0 / 0 |       0 |                    0 / 0 |                  100% |
| Modelos                   |  178 / 179 |   0 / 0 |       0 |                    0 / 0 |                  100% |
| Lista de exclusão         |  188 / 736 |  0 / 33 |       0 |                    0 / 0 |                  100% |
| Entregabilidade           |  418 / 928 | 0 / 225 |       0 |                    0 / 0 |                  100% |
| Alertas de devolução      |  334 / 776 |  0 / 73 |       0 |                    0 / 0 |                  100% |
| Notificações no navegador |    49 / 49 |   0 / 0 |       0 |                    0 / 0 |                  100% |
| Histórico de notificações | 299 / 1474 | 0 / 771 |       0 |                    0 / 0 |                  100% |
| Recursos em teste         |    38 / 62 |   0 / 0 |       0 |                    0 / 0 |                  100% |
| Auditoria (aba)           |  522 / 578 |   0 / 0 |       0 |                    0 / 0 |                   83% |
| Usuários                  |  430 / 893 | 0 / 190 |       0 |                341 / 653 |                  100% |
| Configuração              |    15 / 15 |   0 / 0 |       0 |                  0 / 152 |                  100% |
| Slack/Teams               |      8 / 8 |   0 / 0 |       0 |                  0 / 270 |                  100% |
| WhatsApp                  |      0 / 0 |   0 / 0 |       0 |                  0 / 101 |                  100% |
| Webhooks                  |  357 / 467 |   0 / 0 |       0 |                    0 / 0 |                  100% |
| API & Zapier              |  419 / 427 |   0 / 0 |       0 |                    0 / 0 |                  100% |
| Domínio próprio           |    32 / 32 |   0 / 0 |       0 |                176 / 508 |                  100% |
| /settings                 |      0 / 0 |   0 / 0 |       0 |                    0 / 0 |                   33% |
| /security                 |      0 / 0 |   0 / 0 |       0 |                    0 / 0 |                   57% |
| /permissions              |      0 / 0 |   0 / 0 |       0 |                    0 / 0 |                   60% |
| /roles                    |    50 / 50 |   0 / 0 |       0 |                    0 / 0 |                   47% |
| /two-factor-auth          |      0 / 0 |   0 / 0 |       0 |                431 / 743 |                   35% |
| /tracking                 |    15 / 15 |   0 / 0 |       0 |                    0 / 0 |                   67% |
| /audit                    |      0 / 0 |   0 / 0 |       0 |                    0 / 0 |                   70% |
| /admin/observability      |    77 / 77 |   0 / 0 |       0 |                    0 / 0 |                   70% |
| / (página inicial)        |      0 / 0 |   0 / 0 |       0 |                    0 / 0 |                  100% |
| /auth                     |      0 / 0 |   0 / 0 |       0 |                    0 / 0 |                  100% |
| /pricing                  |      0 / 0 |   0 / 0 |       0 |                    0 / 0 |                  100% |
| /privacy                  |      0 / 0 |   0 / 0 |       0 |                  0 / 158 |                  100% |
| /forgot-password          |      0 / 0 |   0 / 0 |       0 |                219 / 375 |                   23% |
| /reset-password           |      0 / 0 |   0 / 0 |       0 |                253 / 409 |                   23% |
| /verify-email             |      0 / 0 |   0 / 0 |       0 |                251 / 407 |                   23% |
| /mfa-verify               |      0 / 0 |   0 / 0 |       0 |                195 / 351 |                   23% |
| /sign/:token              |      0 / 0 |   0 / 0 |       0 |                 98 / 254 |                   27% |
| /poll/:id                 |      0 / 0 |   0 / 0 |       0 |                136 / 292 |                   30% |
| * (não encontrada)        |      0 / 0 |   0 / 0 |       0 |                315 / 471 |                   14% |

**Leitura.** Em 375 px, 35 telas passam da largura (contando sobras de 1 px): 32 abas, `/roles`, `/tracking` e `/admin/observability`. Com `min-width: 0` injetado no casco, todas as 36 abas voltam a 0 (E001). As tabelas passam então a rolar dentro do próprio quadro, e as etapas E137, E144, E139, E140 tiram as colunas secundárias. Em 1366 com dados extremos, 11 telas passam da largura: E008, E017, E013, E020, E072, E066, E067 cortam o texto longo com o completo na dica; Usuários, Entregabilidade e o ajuste próprio de `/admin/observability` ficaram no Backlog. As telas de acesso têm vazio dos dois lados de um cartão central, o que é esperado em vitrine.

Quebras que não são de largura, vistas na tela: E005 (refazer a grade de Ações Rápidas do Início para caber no card); E007 (igualar a grade de números do Início a 4 colunas e segurar valores grandes); E011 (devolver cor às barras e fatias pretas do mapa por país (Geo Analytics)); E012 (alinhar os números da tabela de regiões ao cabeçalho certo (Geo Analytics)); E019 (fazer o radar de desempenho mostrar as duas séries (Benchmark)); E014 (impedir que o logo do cabeçalho público seja esmagado no celular); E006 (abrir o tour só depois do assistente de boas-vindas); E022 (trocar os "?" soltos dos textos de assinatura pelo separador certo).

---

## 5. Percurso das tarefas

As quatro perguntas em cada passo: (1) sei o que fazer? (2) vejo onde clicar? (3) entendo o que o controle faz? (4) vejo que deu certo?

| Tarefa e passo                    |  1  |  2  |  3  |  4  | Causa do "não"                                                                           |
| --------------------------------- | :-: | :-: | :-: | :-: | ---------------------------------------------------------------------------------------- |
| Ver abertura · Início             | sim | não | sim | sim | o 1º número está em y≈372 e as Ações Rápidas têm rótulo cortado (E073, E005)             |
| Ver abertura · lista de e-mails   | não | não | sim | não | lembretes de 760 px na frente (E063); clicar não abre nada (E061)                        |
| Ver abertura · detalhe            | sim | sim | sim |  —  | NÃO VERIFICADO VISUALMENTE: não abre com a massa de 12 e-mails                           |
| Criar rastreamento · formulário   | sim | sim | sim | não | não fecha vazio (E002); link inválido passa sem aviso (E077)                             |
| Criar rastreamento · copiar pixel | não | não | não | não | o destaque é "Fechar"; copiar é um ícone sem nome (E122)                                 |
| Quem precisa de retorno           | sim | não | sim | sim | a tabela começa em y=680; 9 de 12 vencidos sem caminho (E064)                            |
| Link ou documento · lista         | sim | sim | não | sim | cliques em pílula azul parecem botão (E071)                                              |
| Reagir a um aviso                 | sim | não | não | não | sino sem nome; o clique só marca como lido (E127, E133)                                  |
| Priorizar contatos                | sim | não | sim | sim | 1º contato em y=537 com 3 linhas; só abre com o mouse (E068, E136)                       |
| Sequência ou campanha             | sim | não | sim | não | lista em y=1.036; "Processar agora" dispara envio sem perguntar (E069, E112)             |
| Exportar relatório                | sim | não | não | não | 3 botões azuis cheios e linhas de 322 px (E086); a exportação ignora o período (seção 8) |
| Admin · saúde do envio            | sim | não | sim | não | tabela em y=932; verificação que falha não avisa (E080, E118)                            |
| Admin · dar acesso                | não | sim | não | não | pessoa identificada por um código de 36 letras (E084); página sem link (E126)            |
| Admin · investigar evento         | sim | sim | sim | não | falha aparece como "Nenhum log encontrado" (E107)                                        |
| Admin · integrações               | sim | sim | não | não | falha abre o formulário vazio e salvar grava por cima (E092)                             |
| Admin · observabilidade           | não | não | não | não | 24 blocos em 19.879 px (E085); falha mostra zero com OK (E097)                           |

### As 10 heurísticas de Nielsen

| Heurística                   | Situação | Onde                                                                             |
| ---------------------------- | -------- | -------------------------------------------------------------------------------- |
| Estado do sistema visível    | fraca    | falha igual a vazio; botões sem "carregando" · E087, E045                        |
| Linguagem do usuário         | fraca    | inglês, nomes de função e códigos na tela · E129, E142                           |
| Controle e liberdade         | fraca    | Esc troca de tela; modal que não fecha; sem Sair · E004, E002, E126              |
| Consistência                 | fraca    | mesma aba com até 3 nomes; dois avisos; 10 larguras de modal · E129, E052, E057  |
| Prevenção de erros           | fraca    | exclusão em 1 clique · E119, E110                                                |
| Reconhecer em vez de lembrar | média    | ícones sem nome nem dica · E127, E134                                            |
| Eficiência                   | média    | atalhos existem, mas Voltar não os respeita e o endereço não guarda a aba · E128 |
| Desenho enxuto               | fraca    | título repetido, KPIs altos, selos "NEW" · E037, E038                            |
| Ajuda a sair do erro         | fraca    | "Erro ao…" sem próximo passo; erro de login que some · E087, E109                |
| Ajuda e documentação         | média    | há tours, mas 22 dos 32 destinos não existem na tela (Backlog)                   |

---

## 6. Achados por tela

Leitura das capturas e do código de cada tela. A nota de 0 a 10, onde aparece, serve só para comparar telas do mesmo grupo.

### Casco e Início

**/dashboard (Início)** · painel

- Salta primeiro: A faixa de nível com gradiente azul e roxo e o número 1.284 de 39 px
- Deveria saltar: Os 4 números da conta (e-mails, aberturas, cliques, devoluções)
- Ação principal: + Novo (rastreamento), no cabeçalho
- 375 px: Selo e hora dos eventos cortados; ícones dos cartões encostam na borda; número de 9 dígitos cortado
- 1366 px: Ações Rápidas com botões de ~34 px e rótulos cortados; selo e hora dos eventos cortados; 215 px mortos à direita dos números
- 1920 px: Ações Rápidas com botões de ~60 px e rótulos cortados; 326 px mortos à direita dos números
- Vazio: 1366: 215 px à direita dos números, ~145 px em Alertas e ~280 px em Estatísticas de Entrega. 1920: 326 px à direita dos números
- Estados: Carregando: existe (Skeleton). Vazio: existe nas listas, falta no gráfico zerado e nos números. Erro: não existe, aparece como zero. Sucesso: Atualizar não confirma
- Quatro perguntas: Sabe o que fazer? sim, pelo + Novo. Enxerga onde clicar? não, atalhos cortados. Entende o controle? não, taxa parece crescimento e nível não é explicado. Vê que deu certo? não, Atualizar é mudo
- Navegação: Título do cabeçalho Início e H2 Visão Geral repetido; sem link para conta nem Sair
- Heurísticas ou observação: visibilidade do estado, prevenção de erro, estética minimalista, recuperação de erro

**/dashboard (casco: cabeçalho, barra lateral, barra do celular)** · painel

- Salta primeiro: Dois botões azuis: + Novo e Iniciar tour (desligado)
- Deveria saltar: Título da tela e + Novo
- Ação principal: + Novo
- 375 px: Menu lateral não fecha ao escolher e perde títulos de grupo; Mais omite 17 abas; painel de notificações de 380 px; trilha com botão invisível
- 1366 px: Título 8 px fora do alinhamento; logotipo espremido com a barra recolhida
- 1920 px: Título 8 px fora do alinhamento
- Vazio: 1366 e 1920: seletor de tour ocupa ~274 px; painel de avisos vazio com 340 px para ~130 de conteúdo
- Estados: Busca: carregando e vazio existem; erro aparece como nenhum resultado. Notificações: vazio existe. Criar rastreamento: erro genérico, sucesso existe
- Quatro perguntas: Sabe o que fazer? sim. Enxerga onde clicar? parcial, 12 selos competem. Entende o controle? não, 8 sem explicação e teclas de Mac. Vê que deu certo? parcial, cópia sem texto
- Navegação: 36 abas no mesmo endereço; recarregar volta ao Início; Voltar falha após atalho; 5 listas de nomes divergentes; sem caminho para /settings
- Heurísticas ou observação: controle e liberdade, consistência, reconhecimento, correspondência com o mundo real

**/dashboard (primeiro acesso: assistente e tour)** · vitrine

- Salta primeiro: O balão do tour por cima do assistente
- Deveria saltar: Uma única mensagem de boas-vindas
- Ação principal: Continuar
- 375 px: Tour encosta nas duas bordas e cobre o assistente; círculo de 96 px cobre a descrição
- 1366 px: Tour sobre o assistente; círculo cobre a descrição
- 1920 px: NÃO VERIFICADO
- Vazio: Não se aplica (janela centralizada)
- Estados: Conclusão existe, mas afirma ter salvo o que não salvou
- Quatro perguntas: Sabe o que fazer? não, duas janelas pedem ação. Enxerga onde clicar? sim. Entende o controle? sim. Vê que deu certo? não, a confirmação é falsa
- Navegação: Sem Esc nem foco preso no assistente; 22 de 32 destinos do tour não existem
- Heurísticas ou observação: visibilidade do estado, controle e liberdade, estética minimalista

### Rastreamento

**aba emails** · lista · nota 4

- Salta primeiro: Cartão azul "Lembretes vencidos", 760 px com 12 itens
- Deveria saltar: A lista de e-mails, com aberturas e cliques de cada um
- Ação principal: Clicar no e-mail para ver o detalhe; hoje não abre com 30 itens ou menos
- 375 px: Rolagem lateral de 220 px; só 1 de 4 filtros à vista
- 1366 px: 0 e-mails visíveis em 768 px de altura (1º em y=1083); linha de 97 px
- 1920 px: Vão largo entre o texto e os números; sombra do hover cortada
- Vazio: Tem texto mas nenhum botão
- Estados: Carregando: giro que esconde os filtros. Erro: vira lista vazia. Escuro: ok
- Quatro perguntas: Onde estou: sim. O que há: não, só lembretes. O que faço: não, a linha não abre. O que mudou: parcial, pelos selos
- Navegação: Sem volta a partir do detalhe porque ele não abre; Esc troca de aba (global)

**aba links** · lista · nota 6

- Salta primeiro: 12 pílulas azuis de cliques e o botão "Criar Link"
- Deveria saltar: Nome do link e número de cliques
- Ação principal: Criar link; copiar link
- 375 px: Rolagem lateral de 452 px; Cliques e Ações fora
- 1366 px: 1º dado em y=250 e 7 linhas de 73 px; ok fora isso
- 1920 px: Endereço cortado em 250 px com espaço livre ao lado
- Vazio: Claro, com ação; repete dois botões "Criar Link" iguais
- Estados: Erro idêntico ao vazio. Carregando com Skeleton. Escuro: ok
- Quatro perguntas: Onde estou: sim, duas vezes. O que há: sim. O que faço: em parte, ícones sem nome. O que mudou: sim, último clique
- Navegação: Histórico de cliques abre em diálogo; sem busca nem paginação

**aba documents** · lista · nota 5

- Salta primeiro: Ícones vermelhos de PDF de 32 px e pílulas azuis
- Deveria saltar: Documento, destinatário e visualizações
- Ação principal: Enviar PDF; pedir assinatura
- 375 px: Rolagem lateral de 703 px; só o nome do arquivo aparece
- 1366 px: 7 linhas de 73 px; com nome longo, +447 px e ações fora
- 1920 px: Página de 3.705 px, 2.500 só de assinaturas
- Vazio: Claro, com ação; botão repetido
- Estados: Erro idêntico ao vazio, com a área de assinaturas presa no carregamento. Escuro: ok
- Quatro perguntas: Onde estou: sim, duas vezes. O que há: sim. O que faço: não, a linha parece clicável e não é. O que mudou: em parte
- Navegação: Assinaturas só depois de toda a tabela, com "?" no lugar do separador

**aba scheduling** · lista · nota 5

- Salta primeiro: Os números "4", "4", "0" de 39 px
- Deveria saltar: Próximos envios e os que falharam
- Ação principal: Agendar e-mail
- 375 px: Rolagem lateral de 596 px; indicadores empilhados antes da lista
- 1366 px: 1º dado em y=501, 3 linhas visíveis; com e-mail longo, +393 px
- 1920 px: Bom uso da largura; indicadores com vazio no meio
- Vazio: Bom: diz o que é e tem ação, repetida no topo
- Estados: Tem erro, sem "Tentar de novo" (lido no código); carregamento quase invisível. Escuro: ok
- Quatro perguntas: Onde estou: sim, três títulos. O que há: em parte, falhas fora do resumo. O que faço: sim. O que mudou: sim, pelos selos
- Navegação: Diálogos de confirmação não dizem qual envio

**aba tracking_history** · painel · nota 3

- Salta primeiro: "Analytics de Tracking" em 39 px, maior que o título da página
- Deveria saltar: A lista de e-mails com aberturas e cliques
- Ação principal: Buscar e exportar
- 375 px: Rolagem lateral de 541 px; indicadores empilhados em 4 linhas
- 1366 px: 0 linhas da tabela visíveis (1ª em y=968); margem repetida
- 1920 px: Usa 1.280 de 1.600 px disponíveis
- Vazio: Gráfico com vazio próprio; tabela só diz "Nenhum registro encontrado."
- Estados: Erro vira 0, 0%, 0, 0. Gráfico avisa sem botão. Escuro: ok
- Quatro perguntas: Onde estou: confuso, 3 nomes. O que há: não sem rolar. O que faço: em parte. O que mudou: não
- Navegação: Duas setas de voltar; linhas não abrem o detalhe

**/tracking** · painel · nota 4

- Salta primeiro: "Analytics de Tracking" em 39 px
- Deveria saltar: A lista de e-mails com aberturas e cliques
- Ação principal: Buscar e exportar
- 375 px: Rolagem lateral de 15 px; título em 3 linhas; da tabela só se vê o destinatário
- 1366 px: 0 linhas da tabela visíveis (1ª em y=843)
- 1920 px: Usa 1.280 de 1.920 px; o padrão é 1.400
- Vazio: Igual à aba
- Estados: Erro vira 0, 0%, 0, 0
- Quatro perguntas: Onde estou: em parte, sem trilha. O que há: não sem rolar. O que faço: em parte. O que mudou: não
- Navegação: Voltar leva a /dashboard, sempre à Início

### Análises

**aba reports** · lista · nota 4

- Salta primeiro: Títulos "Exportar Dados" e "Relatórios Agendados" (31 px)
- Deveria saltar: A lista de relatórios com o próximo envio
- Ação principal: Novo relatório
- 375 px: Passa 184 px da largura; nome em 3 linhas (7 com nome longo); botão encosta na descrição
- 1366 px: Só 1 relatório inteiro cabe na tela; campo 32 px ao lado de botão 40 px
- 1920 px: Datas a 766 px uma da outra; campo de e-mail com 1.424 px
- Vazio: Convite "Nenhum relatório agendado" + botão; bom
- Estados: Carregando ok; erro vira zeros e lista vazia
- Quatro perguntas: 1 sim; 2 parcial (3 botões azuis); 3 não ("×" no e-mail inteiro remove); 4 não ("Gerar Agora" diz "gerado" sem baixar)
- Navegação: URL ?tab reflete a aba, item ativo no menu, breadcrumb e H1 corretos; lixeira sem confirmação; modais fecham com Esc, foco não volta (global)

**aba analytics** · lista · nota 3

- Salta primeiro: Igual a Relatórios: mesmo componente
- Deveria saltar: Análise avançada, que não existe aqui
- Ação principal: Novo relatório
- 375 px: Igual a Relatórios (184 px)
- 1366 px: Passa 30 px por causa de "Iniciar Tour" no cabeçalho (SHELL)
- 1920 px: Igual a Relatórios
- Vazio: Igual a Relatórios
- Estados: Igual a Relatórios
- Quatro perguntas: 1 não (promete "Analytics Avançado" e mostra relatórios); 2 a 4 como em Relatórios
- Navegação: Dois itens de menu levam à mesma tela (DashboardLayout.tsx:80-81)

**aba realtime** · painel · nota 4

- Salta primeiro: Número 31 px dos 4 cartões, hoje "0"
- Deveria saltar: Os eventos chegando
- Ação principal: Pausar / retomar
- 375 px: Título em 3 linhas, descrição em 4; e-mail do evento espremido
- 1366 px: Lista de eventos abaixo da dobra (y≈740)
- 1920 px: Lista vazia com 1.550 px de largura; 67 px de sobra
- Vazio: "Aguardando eventos…" feito à mão, sem EmptyState
- Estados: Sem carregando e sem erro; "Desconectado" junto de "LIVE"
- Quatro perguntas: 1 sim; 2 sim; 3 parcial; 4 não (sinais contraditórios)
- Navegação: URL ?tab reflete a aba, item ativo no menu, breadcrumb e H1 corretos; botão "Pausar" vira "Ao Vivo", que parece estado

**aba geo** · painel · nota 3

- Salta primeiro: Barras pretas e números de 39 px
- Deveria saltar: A tabela de países
- Ação principal: Abrir um país para ver cidades
- 375 px: Passa 536 px (698 no extremo); cartões empilham 3 × 110 px
- 1366 px: Tabela em y=849, 0 linhas visíveis; colunas desalinhadas; rótulo da pizza cortado
- 1920 px: Colunas do corpo param em x≈894 e as do cabeçalho vão a 1.815
- Vazio: EmptyState claro, sem ação
- Estados: Carregando ok; erro sem "Tentar de novo"
- Quatro perguntas: 1 sim; 2 parcial (seta pequena); 3 não (número fora da coluna); 4 sim
- Navegação: URL ?tab reflete a aba, item ativo no menu, breadcrumb e H1 corretos; cidades abrem na própria linha

**aba trends** · painel · nota 4

- Salta primeiro: "Previsão de Tendências" em 31 px e "185.7%"
- Deveria saltar: A direção (sobe ou cai) e o gráfico
- Ação principal: Nenhuma (só leitura)
- 375 px: Selos se sobrepõem e saem do card; 7 cartões em 2 colunas
- 1366 px: Gráfico começa a 448 px; seta invisível no selo
- 1920 px: Taxas em caixas de 767 px para um número; 141 px de sobra
- Vazio: Gráfico zerado com "0.0%" e "Estável"
- Estados: Carregando ok; erro igual ao vazio, com zeros
- Quatro perguntas: 1 parcial; 2 sim; 3 não (legenda não nomeia as séries); 4 não se aplica
- Navegação: URL ?tab reflete a aba, item ativo no menu, breadcrumb e H1 corretos; sem filtros de período

**aba benchmark** · painel · nota 3

- Salta primeiro: "88" em 48,8 px sobre degradê
- Deveria saltar: Onde estou abaixo do setor
- Ação principal: Trocar setor e período
- 375 px: Não passa da largura; rótulos do radar cortados ("to Médio")
- 1366 px: Radar é um hexágono cinza sólido; duas colunas "Abertura"
- 1920 px: Radar com 185 px em card de 787 px; mesma falha
- Vazio: Não tem (números fixos no código)
- Estados: Sem carregando, vazio ou erro: dados são fixos
- Quatro perguntas: 1 sim; 2 sim; 3 não (seletores não mudam nada); 4 não
- Navegação: URL ?tab reflete a aba, item ativo no menu, breadcrumb e H1 corretos; setor e período não vão para a URL

**aba ai-optimizer** · formulário · nota 6

- Salta primeiro: "Otimize seus assuntos" em 31 px, no painel vazio
- Deveria saltar: O campo "Assunto original"
- Ação principal: Gerar sugestões
- 375 px: Passa 13 px; formulário bom em 1 coluna
- 1366 px: Colunas 442 × 209 px; 129 px de sobra
- 1920 px: 441 px de sobra; campo de 576 px
- Vazio: É o estado inicial, com instrução clara
- Estados: Carregando no botão ok; falha da IA vira sucesso (código)
- Quatro perguntas: 1 sim; 2 sim; 3 sim; 4 não (falha avisa sucesso)
- Navegação: URL ?tab reflete a aba, item ativo no menu, breadcrumb e H1 corretos; texto digitado se perde ao trocar de aba (não verificado)

**aba insights** · painel · nota 6

- Salta primeiro: "Insights IA" 31 px repetindo o H1
- Deveria saltar: O primeiro alerta da análise
- Ação principal: Atualizar análise
- 375 px: 228 px de cabeçalho antes do conteúdo; "Atualizar" em 2ª linha
- 1366 px: "Atualizar" cai para a 2ª linha; 206 px de sobra
- 1920 px: 551 px de sobra no vazio
- Vazio: Claro, com ação; botão amarelo com texto branco e ícone de mais
- Estados: Carregando, vazio e erro com repetição; erro mostra texto técnico em inglês
- Quatro perguntas: 1 sim; 2 sim; 3 sim; 4 sim
- Navegação: URL ?tab reflete a aba, item ativo no menu, breadcrumb e H1 corretos; período não vai para a URL

**aba segmentation** · painel · nota 3

- Salta primeiro: 4 cartões com número de 31 px
- Deveria saltar: O grupo que precisa de ação e a recomendação
- Ação principal: Nenhuma funciona ("Exportar" sem ação)
- 375 px: Passa 19 px; recomendação em até 7 linhas
- 1366 px: Linha roxa ao passar o mouse; legenda da rosca em 2 linhas
- 1920 px: 75 px de sobra; proporção aceitável
- Vazio: Mostra 15/35/30/20 contatos inventados
- Estados: Sem carregando e sem erro: ambos mostram números inventados
- Quatro perguntas: 1 sim; 2 não (cartões parecem clicáveis); 3 não; 4 não
- Navegação: URL ?tab reflete a aba, item ativo no menu, breadcrumb e H1 corretos; a recomendação não leva a lugar nenhum

### Engajamento

**aba leads** · lista

- Salta primeiro: Título repetido `Lead Scoring` e `Contatos (12)` em 31 px
- Deveria saltar: Os contatos quentes no topo da tabela
- Ação principal: Recalcular pontuação
- 375 px: 538 px de rolagem lateral; 8 colunas; dois envelopes empilhados no cabeçalho
- 1366 px: Normal não quebra; com e-mail longo rola 462 px e esconde os botões
- 1920 px: Não quebra; coluna Contato muito larga
- Vazio: Pede para clicar em `Recalcular Todos` sem oferecer o botão; igual ao de busca sem resultado
- Estados: Erro vira 0 e `Nenhum contato encontrado`; carga é um giro solto
- Quatro perguntas: Onde estou: sim (2 vezes). O que há aqui: em parte, 3 colunas só com ícone. O que faço: sim. Deu certo: sim, por aviso
- Navegação: Linha abre o histórico só com mouse; botão de histórico sem nome
- Heurísticas ou observação: KPIs contam a lista filtrada, então mudam ao digitar na busca

**aba followup** · lista

- Salta primeiro: Alerta vermelho de 262 px com 3 dos 12 vencidos
- Deveria saltar: A lista de todos os vencidos, com a ação ao lado
- Ação principal: Marcar como enviado
- 375 px: 601 px de rolagem lateral; data em 4 linhas; linha de 113 px
- 1366 px: Primeira linha em y = 680; 1 linha visível
- 1920 px: Assunto cortado em 200 px com espaço sobrando
- Vazio: Bom convite para criar, mas repetido quando o filtro não acha nada
- Estados: Erro vira 0/0/0 e `Nenhum lembrete encontrado`; carga mostra 0 nos KPIs
- Quatro perguntas: Onde estou: sim. O que há aqui: em parte, 9 vencidos sem caminho. O que faço: confuso, 5 botões azuis contando o do topo. Deu certo: sim
- Navegação: Filtro sem Vencidos e sem Abertos; 4 botões por linha só com ícone
- Heurísticas ou observação: Excluir e cancelar agem em 1 clique

**aba sequences** · painel

- Salta primeiro: Gráfico de 332 px e `Execuções Automáticas` vazio
- Deveria saltar: As sequências ativas
- Ação principal: Nova sequência
- 375 px: 161 px de rolagem lateral; subtítulo em 4 linhas ao lado dos botões
- 1366 px: Primeira sequência em y = 1036; nome encosta no selo
- 1920 px: Não quebra; gráfico muito largo para poucos dados
- Vazio: Bom para nenhuma sequência; execuções vazias usam triângulo de alerta
- Estados: Erro vira 0, linha zerada e `Tente ajustar os filtros`
- Quatro perguntas: Onde estou: sim (2 vezes). O que há aqui: só depois de rolar. O que faço: sim, mas `Processar Agora` não diz que envia e-mail. Deu certo: sim
- Navegação: Card e etapa só abrem com mouse; sequência aberta não fica no endereço da página
- Heurísticas ou observação: Detalhe, etapas e inscritos lidos só no código

**aba campaigns** · lista

- Salta primeiro: `Comparativo de Campanhas` em 31 px
- Deveria saltar: A taxa de abertura de cada campanha
- Ação principal: Nova campanha
- 375 px: 606 px de rolagem lateral; 4 KPIs empilhados ocupam 490 px antes da tabela
- 1366 px: Data e cabeçalhos em 2 linhas; 3 campanhas visíveis
- 1920 px: Descrição cortada em 200 px com espaço livre
- Vazio: Bom, com botão para criar
- Estados: Erro vira 0 e `Nenhuma campanha criada`; carga com esqueleto próprio, bom
- Quatro perguntas: Onde estou: sim (2 vezes). O que há aqui: sim. O que faço: sim. Deu certo: sim, por aviso
- Navegação: Editar, arquivar e excluir só no menu sem nome; não há como abrir a campanha
- Heurísticas ou observação: Confirmação nativa do navegador ao excluir; 200 linhas sem página

**aba polls** · lista

- Salta primeiro: O resultado da primeira enquete ativa
- Deveria saltar: O mesmo; é a tela mais equilibrada do grupo
- Ação principal: Nova enquete
- 375 px: Não rola para o lado; ações em 2 linhas e página de 3841 px com 12 enquetes
- 1366 px: Não quebra; com pergunta longa as ações descem para outra linha
- 1920 px: Barra de 1558 px, longe do número
- Vazio: Claro, com ação; botão laranja em degradê foge do azul do sistema
- Estados: Erro da tela tratado, sem `Tentar de novo`; erro de votos vira `Nenhum voto`
- Quatro perguntas: Onde estou: sim (2 vezes). O que há aqui: sim. O que faço: sim, exceto `Reabrir` em rascunho. Deu certo: sim
- Navegação: Modal com rodapé, rótulos e proteção de texto; servir de modelo para o grupo
- Heurísticas ou observação: Exclusão já cita o nome e a consequência

**aba abtesting** · lista

- Salta primeiro: `Testes A/B` em 31 px e as barras azuis
- Deveria saltar: Qual variante está ganhando
- Ação principal: Novo teste
- 375 px: 167 px de rolagem lateral; `Em Execução` quebra dentro do selo; título em 3 linhas
- 1366 px: Com nome longo o selo cola em `Pausar`; botão do modal abaixo da dobra
- 1920 px: Não quebra; mesmos 12 cards em coluna única
- Vazio: Claro, com ação
- Estados: Erro vira `Nenhum teste A/B criado`; carga com esqueleto, bom
- Quatro perguntas: Onde estou: sim (2 vezes). O que há aqui: sim. O que faço: em parte, resultado e excluir só com ícone. Deu certo: faixa vazia em 8 de 12 e mensagem falsa no empate
- Navegação: Excluir em 1 clique; botões sem nome
- Heurísticas ou observação: Taxas de 100% são dado fictício, não defeito

**aba templates** · lista

- Salta primeiro: Os nomes dos modelos em 25 px
- Deveria saltar: Nome e assunto, prontos para copiar
- Ação principal: Copiar o modelo
- 375 px: 178 px de rolagem lateral; nome em 3 linhas ao lado de 4 botões
- 1366 px: 3 modelos visíveis e o quarto cortado pela rolagem interna
- 1920 px: Lista presa em 500 px com 290 px vazios abaixo
- Vazio: Claro, com ação
- Estados: Erro vira `Nenhum template criado`; carga com esqueleto, bom
- Quatro perguntas: Onde estou: sim (2 vezes). O que há aqui: sim. O que faço: em parte, copiar é um ícone entre quatro. Deu certo: aviso com endereço técnico
- Navegação: Categorias parecem filtro e não filtram; copiar abre caixa do navegador
- Heurísticas ou observação: Edição e criação têm proteção de texto digitado, bom

**aba unsubscribe** · lista

- Salta primeiro: `Lista de Exclusão (Unsubscribe)` em 31 px e 4 ícones coloridos
- Deveria saltar: A busca e os endereços bloqueados
- Ação principal: Adicionar endereço
- 375 px: 188 px de rolagem lateral; título em 3 linhas
- 1366 px: Primeiro endereço em y = 432; com textos longos o selo vira bolha de 180 px
- 1920 px: Lista presa em 400 px
- Vazio: Claro, com ação, mas o botão cinza em degradê parece desativado
- Estados: Erro vira `0 descadastrados`, com risco de a pessoa achar que ninguém está bloqueado
- Quatro perguntas: Onde estou: sim. O que há aqui: sim. O que faço: sim. Deu certo: sim, por aviso
- Navegação: Remover em 1 clique devolve o contato aos envios, sem perguntar
- Heurísticas ou observação: Selos `valor 1` são dado fictício; o padrão real é Manual, Link, Devolvido e Reclamação

### Entregabilidade e administração

**aba deliverability** · painel

- Salta primeiro: Título repetido de 31 px e a nota "49" em 39 px
- Deveria saltar: A situação dos domínios: quais estão com devolução alta
- Ação principal: Ver o domínio com problema; hoje os 2 botões azuis de verificação e o "+ Novo" competem
- 375 px: Rolagem lateral de 418 px (928 com texto longo); cabeçalho com 2 botões não quebra; tabelas de 7 colunas
- 1366 px: Dado normal cabe; texto longo passa 225 px e corta "Atualizar" e o 4º indicador; 1ª linha da tabela em y=932, 0 linhas visíveis
- 1920 px: Sem rolagem lateral
- Vazio: 1366: metade direita dos 2 cartões de verificação; 1920: cerca de 900 px mortos em cada um
- Estados: Carregando: esqueleto. Vazio: inventa "50 Regular" e "0.0% Crítico". Erro: vira 0/100 e 0%. Sucesso: salvar registro avisa; verificar e atualizar não
- Quatro perguntas: Sabe o que fazer? não: 3 botões azuis. Enxerga onde clicar? sim. Entende o controle? em parte: "snapshot", "DNSBL". Vê que deu certo? não: falha de verificação é muda
- Navegação: Menu "Reputação", conteúdo "Monitoramento de Deliverability"
- Heurísticas ou observação: Visibilidade do estado; correspondência com o mundo real; prevenção e diagnóstico de erro

**aba bouncealerts** · lista

- Salta primeiro: Título repetido de 31 px e "Alertas Ativos" também de 31 px
- Deveria saltar: O domínio com a maior taxa de devolução
- Ação principal: "Resolver" em cada alerta; o destaque está em "Verificar Agora"
- 375 px: Página com 709 px; rolagem lateral de 334 px (776 com texto longo); botões da linha fora da tela
- 1366 px: Dado normal cabe; domínio longo passa 73 px; só 3 alertas inteiros visíveis
- 1920 px: Sem quebra; cerca de 1.000 px entre o texto e os botões da linha
- Vazio: Lista preenche; na tela vazia sobram 150 px abaixo em 1366
- Estados: Carregando: rodinha. Vazio: visto verde. Erro: o mesmo visto verde com "dentro dos limites". Sucesso: resolver avisa; verificar sem achado não
- Quatro perguntas: Sabe o que fazer? sim. Enxerga onde clicar? sim. Entende o controle? em parte: "bounce". Vê que deu certo? não em "Verificar agora"
- Navegação: Menu "Alertas Bounce", conteúdo "Alertas de Bounce"
- Heurísticas ou observação: Visibilidade do estado; ajuda a reconhecer erros; minimalismo

**aba push-notifications** · configuração

- Salta primeiro: "há cerca de …" cortado em 31 px e o aviso vermelho de bloqueio
- Deveria saltar: O estado da permissão do navegador e como liberar
- Ação principal: Permitir notificações; hoje "Enviar notificação" é o único botão azul da tela
- 375 px: Rolagem lateral de 49 px; 9 sobreposições de toque; indicador "há cerc…"
- 1366 px: Sem rolagem lateral; 4º indicador cortado
- 1920 px: Sem quebra
- Vazio: Cerca de 85 px mortos no cartão da esquerda em 1366 e 110 em 1920
- Estados: Carregando: esqueleto parcial, indicadores em zero. Vazio: bom. Erro: aviso sem "Tentar de novo" e indicadores 0. Sucesso: preferências avisam
- Quatro perguntas: Sabe o que fazer? em parte: não ensina a liberar no navegador. Enxerga onde clicar? sim. Entende o controle? não: "via send-push-notification". Vê que deu certo? sim
- Navegação: Menu "Push Notif.", cabeçalho "Push Notifications"
- Heurísticas ou observação: Correspondência com o mundo real; flexibilidade; estética minimalista

**aba notifications** · lista

- Salta primeiro: Título de 31 px e o título de 25 px de cada item
- Deveria saltar: As notificações não lidas
- Ação principal: Ler e marcar como lida
- 375 px: Rolagem lateral de 299 px (1.474 com texto longo)
- 1366 px: Texto longo passa 771 px e leva embora os botões; só 3 itens visíveis; rolagem dentro da rolagem
- 1920 px: Caixa fixa de 500 px com 270 px vazios embaixo
- Vazio: 0 em 1366; 270 px em 1920
- Estados: Carregando: esqueleto. Vazio: bom. Erro: igual ao vazio. Sucesso: nenhuma ação avisa
- Quatro perguntas: Sabe o que fazer? sim. Enxerga onde clicar? em parte: ícones sem texto. Entende o controle? sim. Vê que deu certo? não
- Navegação: 2 itens "Histórico" no menu
- Heurísticas ou observação: Controle e liberdade (excluir sem volta); visibilidade do estado; consistência

**aba featureflags** · configuração

- Salta primeiro: Título repetido de 31 px
- Deveria saltar: A lista e o que está ligado
- Ação principal: Ligar e desligar um recurso; o destaque está em "Nova Flag"
- 375 px: Rolagem lateral de 38 px; título encosta no botão; nome em 3 linhas
- 1366 px: Sem rolagem lateral; linha de 116 px com texto longo
- 1920 px: Campos de 767 px para textos de 2 letras
- Vazio: Sem vazio relevante
- Estados: Carregando: esqueleto. Vazio: desenho de webhooks, sem ação. Erro: igual ao vazio. Sucesso: ligar, criar e excluir avisam
- Quatro perguntas: Sabe o que fazer? em parte. Enxerga onde clicar? sim. Entende o controle? não: "flag", "slug", "white-label". Vê que deu certo? sim, menos ao criar com campo vazio
- Navegação: Conteúdo e menu iguais, em inglês; mistura duas tarefas: recursos em teste e marca do rastreamento
- Heurísticas ou observação: Prevenção de erro (excluir ao lado da chave); correspondência com o mundo real

**aba audit** · lista

- Salta primeiro: "Auditoria de Segurança" em 39 px
- Deveria saltar: Os eventos com erro mais recentes
- Ação principal: Filtrar e achar um evento
- 375 px: Página com 897 px; busca de 213 px jogada para a direita
- 1366 px: 4 linhas visíveis de 56 px; vão de 398 px entre busca e filtro
- 1920 px: Usa 83% da largura
- Vazio: Margens laterais de 132 px em 1920 por causa do container
- Estados: Carregando: texto solto. Vazio: fala de filtro mesmo sem filtro. Erro: igual ao vazio
- Quatro perguntas: Sabe o que fazer? sim. Enxerga onde clicar? sim. Entende o controle? sim. Vê que deu certo? não se aplica (só leitura)
- Navegação: 3 nomes: "Segurança", "Auditoria", "Auditoria de Segurança"; a sub-aba abre mais 5 abas
- Heurísticas ou observação: Consistência; diagnóstico de erro

**/audit** · lista

- Salta primeiro: "Auditoria de Segurança" em 39 px, cortado no topo
- Deveria saltar: Os eventos com erro mais recentes
- Ação principal: Filtrar e achar um evento
- 375 px: Busca de 213 px à direita; tabela corta "Evento" e esconde Status e Descrição; aba "Emails e Fraude" encosta na borda
- 1366 px: 6 linhas visíveis; título em y=0, sem margem
- 1920 px: Usa 70% da largura (292–1628)
- Vazio: Laterais de 292 px em 1920
- Estados: Mesmos da aba
- Quatro perguntas: As mesmas da aba
- Navegação: Sem cabeçalho, menu ou volta ao painel
- Heurísticas ou observação: Controle e liberdade; consistência

**aba config** · formulário

- Salta primeiro: 3 títulos de 31 px do mesmo peso
- Deveria saltar: Os valores atuais e o que falta salvar
- Ação principal: "Salvar Configurações", fora da tela em 1366x768 (y=908)
- 375 px: Rolagem lateral de 15 px; X do domínio com cerca de 16 px
- 1366 px: Sem rolagem lateral; salvar abaixo da dobra
- 1920 px: Campos numéricos de 767 px
- Vazio: 152 px abaixo em 1920
- Estados: Carregando: rodinha. Vazio: não se aplica. Erro: mostra 08:00/18:00/50/200 como gravados. Sucesso: avisa; com erro de carga o salvar é mudo
- Quatro perguntas: Sabe o que fazer? sim. Enxerga onde clicar? em parte: salvar longe. Entende o controle? sim. Vê que deu certo? não quando a carga falhou
- Navegação: Menu "Configuração"; o conteúdo são regras de alerta da auditoria; a mesma tela existe numa sub-aba de Segurança
- Heurísticas ou observação: Visibilidade do estado; prevenção de erro

**aba users** · lista

- Salta primeiro: "Gerenciamento de Roles" em 31 px
- Deveria saltar: Quem é administrador
- Ação principal: Mudar o perfil de um usuário
- 375 px: Rolagem lateral de 430 px (893 com texto longo); ações fora da tela
- 1366 px: E-mail longo passa 190 px e corta as ações; linha de 73 px
- 1920 px: Busca com 1.378 px de largura
- Vazio: 341 px abaixo em 1366 e 653 em 1920 (1 usuário na massa)
- Estados: Carregando: rodinha. Vazio: sem ação. Erro: igual ao vazio. Sucesso: avisa
- Quatro perguntas: Sabe o que fazer? sim. Enxerga onde clicar? sim. Entende o controle? não: "role", "Atribuir". Vê que deu certo? sim
- Navegação: A mesma tela existe na sub-aba "Gerenciar Roles" de Segurança
- Heurísticas ou observação: Correspondência com o mundo real; diagnóstico de erro

### Integrações, conta e segurança

**aba integrations** · formulário · nota 6

- Salta primeiro: Título do cartão em 31 px
- Deveria saltar: Campo da URL e se já está conectado
- Ação principal: Salvar integração
- 375 px: Rolagem lateral de 8 px (causa global do casco)
- 1366 px: Sem quebra; cabe em uma vista
- 1920 px: Campos de cerca de 1.480 px; 270 px vazios embaixo
- Vazio: Igual ao erro: formulário em branco
- Estados: Erro parece vazio; carregamento com roda; botão de teste apagado sem motivo
- Quatro perguntas: Onde estou: sim. O que faço: sim. Está funcionando: parcial (só o selo Configurado). O que falhou: não
- Navegação: Aba do menu Integrações

**aba whatsapp** · configuração · nota 3

- Salta primeiro: 4 números inventados (156, 148, 124, 67)
- Deveria saltar: Estado salvo e formulário de configuração
- Ação principal: Salvar configurações
- 375 px: Sem rolagem lateral
- 1366 px: Título repetido; 3 selos azuis competem com o botão
- 1920 px: 101 px vazios; sem estouro
- Vazio: Mostra os números inventados com selo Inativo
- Estados: Erro = tela em branco; carregamento com roda
- Quatro perguntas: Onde estou: sim. O que faço: sim. Está funcionando: não, números falsos. O que falhou: não
- Navegação: Aba do menu Integrações

**aba webhooks** · configuração · nota 4

- Salta primeiro: Título de 31 px e a pilha de 5 eventos
- Deveria saltar: Webhook ativo ou não e último envio
- Ação principal: Salvar configuração
- 375 px: Tabela passa 357 px (467 no extremo); título do histórico espremido
- 1366 px: Histórico só em y=1353; no extremo 1 texto cortado em 50 px
- 1920 px: Botão Salvar de 823 px; eventos em uma coluna
- Vazio: Mensagem pequena sem ícone, adequada
- Estados: Erro parece vazio; caixas de seleção redondas
- Quatro perguntas: Onde estou: sim. O que faço: sim. Está funcionando: só rolando. O que falhou: não
- Navegação: Aba do menu Integrações

**aba api-keys** · lista · nota 5

- Salta primeiro: Título de 31 px
- Deveria saltar: Lista de chaves e qual está ativa
- Ação principal: Gerar nova chave
- 375 px: Tabela passa 419 px; interruptor e ações fora da tela
- 1366 px: 4 linhas de 73 px; 1º dado em y=452
- 1920 px: Sem estouro; muito espaço entre colunas
- Vazio: Texto claro, com vão grande
- Estados: Erro diz "Nenhuma chave criada"; teste gira todas as linhas
- Quatro perguntas: Onde estou: sim. O que faço: sim. Está funcionando: sim. O que falhou: não
- Navegação: Aba do menu Integrações

**aba custom-domains** · formulário · nota 4

- Salta primeiro: Título "Dominio proprio" sem acento, em 31 px
- Deveria saltar: Campo do domínio
- Ação principal: Adicionar domínio
- 375 px: Rolagem lateral de 32 px (causa global)
- 1366 px: Campo empurrado para y=491
- 1920 px: 508 px vazios embaixo
- Vazio: Aviso de 200 px acima da única ação
- Estados: Erro igual ao vazio; domínio cadastrado não capturado
- Quatro perguntas: Onde estou: sim. O que faço: sim, tarde. Está funcionando: não verificado. O que falhou: não
- Navegação: Aba do menu Integrações

**settings** · configuração · nota 4

- Salta primeiro: Títulos dos cartões e o botão vermelho de sair
- Deveria saltar: Canais de notificação e estado salvo
- Ação principal: Nenhuma única: cada opção salva sozinha
- 375 px: Sem estouro; "Bloqueado" some
- 1366 px: Coluna de 672 px, página de 3.338 px
- 1920 px: Usa 33% da largura
- Vazio: Pedidos LGPD: texto simples
- Estados: Erro mostra valores de fábrica; aviso ao salvar existe
- Quatro perguntas: Onde estou: sim. O que faço: sim. Está funcionando: parcial. O que falhou: não
- Navegação: Nenhum link leva a ela; Voltar sem destino reserva

**security** · painel · nota 3

- Salta primeiro: Título de 31 px e os 4 cartões
- Deveria saltar: Alertas e estado da proteção
- Ação principal: Ativar verificação em duas etapas (na 3ª aba)
- 375 px: Só 4 de 6 abas visíveis
- 1366 px: Cartão de sessões com 75 px vazios; eventos de 100 px
- 1920 px: Usa 57% da largura
- Vazio: "Sua conta está segura", também quando falha
- Estados: Erro parece conta segura; dois links sem ação; códigos em inglês
- Quatro perguntas: Onde estou: sim. O que faço: não claro. Está funcionando: contraditório (Proteção ativa x Inativo). O que falhou: não
- Navegação: Nenhum link leva a ela e não há Voltar

**permissions** · configuração · nota 4

- Salta primeiro: 3 cartões de total
- Deveria saltar: Matriz do perfil escolhido
- Ação principal: Salvar (só aparece após mudar)
- 375 px: 3 totais empilhados; matriz em y≈620
- 1366 px: 94 px por item; página de 1.864 px
- 1920 px: Usa 60% da largura
- Vazio: Área em branco abaixo das abas
- Estados: Falha na checagem vira "Acesso Negado"; sucesso falso ao salvar
- Quatro perguntas: Onde estou: sim. O que faço: sim. Está funcionando: não garantido. O que falhou: não
- Navegação: Nenhum link leva a ela

**roles** · lista · nota 3

- Salta primeiro: Selos vermelhos "admin"
- Deveria saltar: Nome ou e-mail da pessoa
- Ação principal: Adicionar perfil
- 375 px: Botão principal passa 50 px da tela; código em 3 linhas
- 1366 px: Linhas de 72 px só com código
- 1920 px: Usa 47% da largura
- Vazio: "Nenhum usuário encontrado" sem ícone nem ação
- Estados: Carregamento e falha mostram "Acesso Negado"
- Quatro perguntas: Onde estou: sim. O que faço: não sei com quem. Está funcionando: sim. O que falhou: não
- Navegação: Nenhum link leva a ela; repete a aba Usuários

**two-factor-auth** · configuração · nota 5

- Salta primeiro: Título de 31 px (h3, sem título principal)
- Deveria saltar: Estado: ligada ou desligada
- Ação principal: Ativar verificação
- 375 px: Círculo do ícone espremido
- 1366 px: Tela limpa; 431 px vazios, aceitável para uma ação
- 1920 px: Usa 35% da largura; 743 px vazios
- Vazio: Não se aplica
- Estados: Erro igual a "nunca configurou"
- Quatro perguntas: Onde estou: sim. O que faço: sim. Está funcionando: não diz que está desligada. O que falhou: não
- Navegação: Nenhum link leva a ela; Voltar pode sair do sistema

**admin-observability** · painel · nota 3

- Salta primeiro: Dois números de 48,8 px no meio da página
- Deveria saltar: Nota de saúde e o que está crítico
- Ação principal: Nenhuma única; botões por bloco
- 375 px: Passa 77 px; textos sobrepostos; 27.601 px de altura
- 1366 px: 19.879 px sem índice; cortes de 565 px no extremo
- 1920 px: Largura correta (1.400)
- Vazio: Mensagens comemorativas com emoji
- Estados: 8 painéis tratam erro; a página e 4 painéis não
- Quatro perguntas: Onde estou: sim. O que faço: não. Está funcionando: enterrado. O que falhou: não na página
- Navegação: Nenhum link leva a ela; Voltar vai ao painel

### Páginas públicas e acesso

**/** · vitrine

- Salta primeiro: O título de 96 px
- Deveria saltar: Título, botão Começar e a imagem do produto, juntos na primeira tela
- Ação principal: Começar agora, em degradê, com 56 px de altura; repetida no cabeçalho e no fim
- 375 px: Logo do cabeçalho com 1 px de largura e lema em 2 linhas; iniciais dos avatares cobertas; sem rolagem lateral
- 1366 px: 5 cards em grade de 3 deixam um buraco; cabeçalho some ao rolar; imagem do produto começa em y=863
- 1920 px: O mesmo buraco de cerca de 370×245 px; conteúdo limitado a 1.400 px, sem estouro
- Vazio: 192 px entre seções; buraco de cerca de 370×245 px na grade de funcionalidades em 1366 e 1920. O vão da seção Antes e depois só existe na foto longa: com rolagem normal os cards aparecem
- Estados: Página estática; a demonstração tem 5 passos e final; não há carregamento nem erro a tratar
- Quatro perguntas: Sabe o que fazer? sim. Enxerga onde clicar? sim no botão, não no selo "Novo: IA", que parece link. Entende o controle? parcialmente, por termos em inglês. Vê que deu certo? sim, vai para o login
- Navegação: Cabeçalho deveria ser fixo e não é; Termos de Uso leva a #; ir para Preços abre no fim da página
- Heurísticas ou observação: Consistência e padrões; correspondência com o mundo real (inglês); prevenção de erro (link morto)

**/auth** · formulário

- Salta primeiro: Logo de 80 px e o nome FUXICO a 48,8 px
- Deveria saltar: Os campos e o botão Entrar
- Ação principal: Entrar, azul, largura total, em y=711 a 755 de 768
- 375 px: Selos em 2 linhas; página de 970 px; sem rolagem lateral
- 1366 px: 916 px de altura em tela de 768; "Esqueceu sua senha?" fica fora da tela; aviso legal com contraste 2,3:1
- 1920 px: Nada quebra; formulário de 448 px no centro
- Vazio: Laterais preenchidas por fundo decorativo, aceitável para login
- Estados: Carregando: só o ícone, sem texto. Erro: apenas aviso no canto, nada no campo; pode não aparecer. Sucesso do cadastro: apenas aviso passageiro. Bloqueio com contagem existe
- Quatro perguntas: Sabe o que fazer? sim. Enxerga onde clicar? sim, com campos de contorno fraco. Entende o controle? não: Criar conta apagado sem motivo. Vê que deu certo? não: erro longe do campo
- Navegação: Não há link de volta à página inicial; o olho da senha não recebe foco pelo teclado
- Heurísticas ou observação: Visibilidade do estado; ajuda para reconhecer e corrigir erros; flexibilidade (teclado e preenchimento automático)

**/pricing** · vitrine

- Salta primeiro: O título de 60 px
- Deveria saltar: O plano Profissional e seu preço
- Ação principal: Botão do plano do meio em degradê; os outros dois em contorno (correto)
- 375 px: 3 cards empilhados, 3.294 px de altura; sem quebra
- 1366 px: Preço a 6 px da descrição; dois H1; rodapé com 2025
- 1920 px: Igual a 1366, conteúdo em 1.152 px
- Vazio: Cerca de 130 px entre os cards e os selos de confiança; aceitável
- Estados: Página estática; não se aplica
- Quatro perguntas: Sabe o que fazer? sim. Enxerga onde clicar? sim. Entende o controle? não: Falar com Vendas e Falar com Suporte abrem o login. Vê que deu certo? não, pelo mesmo motivo
- Navegação: Seta de voltar funciona; não há Entrar no cabeçalho; chega rolada quando vem do rodapé
- Heurísticas ou observação: Correspondência com o mundo real; consistência (ano e cabeçalho diferentes da página inicial)

**/privacy** · vitrine

- Salta primeiro: O título de 48,8 px
- Deveria saltar: Título e início do texto
- Ação principal: Leitura; não há ação
- 375 px: Logo esmagado (mesmo cabeçalho); título em 3 linhas
- 1366 px: Linhas de até 864 px; "e-mail" partido no fim da linha
- 1920 px: Mesma coluna de 864 px no centro
- Vazio: 0 em 1366; 158 px abaixo do rodapé em 1920; aceitável
- Estados: Estática; não se aplica
- Quatro perguntas: Sabe o que fazer? sim. Enxerga onde clicar? sim. Entende o controle? sim. Vê que deu certo? não se aplica
- Navegação: Cabeçalho fixo funciona aqui; sem link de volta explícito além do rodapé
- Heurísticas ou observação: Estética e desenho enxuto (linha longa)

**/forgot-password** · formulário

- Salta primeiro: Título de 31 px
- Deveria saltar: Título e campo de e-mail
- Ação principal: Solicitar redefinição de senha, largura total, correta
- 375 px: Título em 2 linhas; sem quebra
- 1366 px: Nada
- 1920 px: Nada; cartão de 448 px no centro
- Vazio: 219 px abaixo em 1366 e 375 px em 1920, simétricos ao topo; aceitável em cartão único
- Estados: Carregando com texto (bom); erro no campo sem ligação para leitor de tela; sucesso com cara de alerta
- Quatro perguntas: Sabe o que fazer? sim. Enxerga onde clicar? sim. Entende o controle? sim. Vê que deu certo? parcialmente: sucesso em amarelo
- Navegação: Voltar para login existe; sem H1; sem marca
- Heurísticas ou observação: Visibilidade do estado; desenho enxuto (4 blocos dizem o mesmo)

**/reset-password** · formulário

- Salta primeiro: Título de 31 px
- Deveria saltar: Campos e lista de requisitos
- Ação principal: Alterar senha, largura total
- 375 px: Link inválido: título em 2 linhas, sem quebra. Formulário não capturado em 375
- 1366 px: Regra de 12 caracteres fica verde com 8
- 1920 px: Nada
- Vazio: 253 px abaixo em 1366 e 409 px em 1920; cartão central, aceitável
- Estados: Verificando: ícone girando em tela cheia, sem texto. Inválido: bom, com ação. Erro: um só para os dois campos. Sucesso: sem botão, espera 3 s
- Quatro perguntas: Sabe o que fazer? sim. Enxerga onde clicar? sim. Entende o controle? não: lista verde e envio recusado. Vê que deu certo? sim
- Navegação: Sem link de volta ao login no formulário
- Heurísticas ou observação: Prevenção de erro; consistência (dois medidores de senha)

**/verify-email** · detalhe

- Salta primeiro: Ícone X vermelho e "Verificação Pendente"
- Deveria saltar: O que aconteceu e o botão para resolver
- Ação principal: Voltar para Login; reenviar só aparece quando há sessão
- 375 px: Título em 2 linhas; vão vazio acima do botão
- 1366 px: Vão de 58 px entre texto e botão
- 1920 px: Igual
- Vazio: 251 px abaixo em 1366 e 407 px em 1920; aceitável
- Estados: Carregando, sucesso, erro e reenviado existem; erro e pendência estão misturados
- Quatro perguntas: Sabe o que fazer? não: pendente ou falhou? Enxerga onde clicar? sim. Entende o controle? sim. Vê que deu certo? sim
- Navegação: Volta ao login; sem H1
- Heurísticas ou observação: Reconhecer e recuperar-se de erros

**/mfa-verify** · formulário

- Salta primeiro: Título de 31 px
- Deveria saltar: As 6 caixas do código
- Ação principal: Verificar, apagado até completar 6 dígitos
- 375 px: Caixas à esquerda, 53 px vazios à direita; título em 2 linhas
- 1366 px: Caixas à esquerda, 158 px vazios à direita
- 1920 px: Igual a 1366
- Vazio: 195 px abaixo em 1366 e 351 px em 1920; aceitável
- Estados: Carregando com texto (bom); erro só por aviso passageiro com texto do servidor; sucesso por aviso
- Quatro perguntas: Sabe o que fazer? sim. Enxerga onde clicar? sim. Entende o controle? sim. Vê que deu certo? não quando erra
- Navegação: Sem saída para o login; campo sem nome para leitor de tela
- Heurísticas ou observação: Controle e liberdade; ajuda para corrigir erros

**/sign/:token** · formulário

- Salta primeiro: "Assinatura de documento" a 31 px
- Deveria saltar: O nome do documento e o botão Assinar
- Ação principal: Assinar documento; 151 px à direita, em 375 px solto no meio
- 375 px: Botão pequeno sob o selo; título em 2 linhas com ícone encolhido
- 1366 px: Letras quebradas ("?"); nome longo cortado dentro do campo, compensado pela prévia abaixo
- 1920 px: Nada além de 1366
- Vazio: 98 px abaixo em 1366 e 254 px em 1920; aceitável
- Estados: Carregando em forma de cartão (bom); erro sem tentar de novo; bloqueado tem motivo; sucesso sem copiar o código
- Quatro perguntas: Sabe o que fazer? sim. Enxerga onde clicar? sim. Entende o controle? não: a caixa parece opção única. Vê que deu certo? sim
- Navegação: Página avulsa; não há como ver o documento antes de assinar
- Heurísticas ou observação: Correspondência com o mundo real; ajuda para corrigir erros

**/poll/:id** · formulário

- Salta primeiro: "Enquete" a 31 px
- Deveria saltar: A pergunta
- Ação principal: Votar, largura total, apagado até escolher (aceitável)
- 375 px: Nada; campos empilham bem
- 1366 px: Nada; opções longas com entrelinha apertada
- 1920 px: Nada
- Vazio: 136 px abaixo em 1366 e 292 px em 1920; aceitável
- Estados: Carregando em blocos (bom); erro sem tentar de novo; sucesso com resultado (bom); encerrada mostra motivo
- Quatro perguntas: Sabe o que fazer? sim, se achar a pergunta. Enxerga onde clicar? sim. Entende o controle? sim. Vê que deu certo? sim
- Navegação: Só o link Conhecer o FUXICO
- Heurísticas ou observação: Desenho enxuto (hierarquia invertida); ajuda para corrigir erros

*** (não encontrada)** · detalhe

- Salta primeiro: 404 a 48,8 px
- Deveria saltar: "Página não encontrada" e o botão de voltar
- Ação principal: Link sublinhado em inglês
- 375 px: Nada
- 1366 px: Nada
- 1920 px: Nada
- Vazio: 315 px abaixo em 1366 e 471 px em 1920; tela quase vazia, sem marca
- Estados: Só este estado
- Quatro perguntas: Sabe o que fazer? não, está em inglês. Enxerga onde clicar? pouco, é só um link. Entende o controle? não. Vê que deu certo? sim
- Navegação: Leva sempre à página de vendas, mesmo quem está conectado
- Heurísticas ou observação: Correspondência com o mundo real; controle e liberdade

---

## 7. Cobertura

### Rotas e abas

A coluna "Etapas" lista as que citam o arquivo principal da tela; as etapas de fundação e de componente valem para todas.

| Tela                      | Tipo                 | Arquivo principal                                        | Vista na tela | Etapas                                                                       |
| ------------------------- | -------------------- | -------------------------------------------------------- | ------------- | ---------------------------------------------------------------------------- |
| Início                    | painel               | `src/components/dashboard/DashboardHome.tsx`             | sim           | E005, E007, E015, E073, E088, E121, E143                                     |
| E-mails                   | lista                | `src/components/dashboard/EmailTable.tsx`                | sim           | E003, E061, E062, E063, E065, E098, E142                                     |
| Links                     | lista                | `src/components/dashboard/LinksTab.tsx`                  | sim           | E052, E071, E075, E099, E134, E144                                           |
| Documentos                | lista                | `src/components/dashboard/DocumentsTab.tsx`              | sim           | E072, E075, E099, E134, E144                                                 |
| Agendamento               | lista                | `src/components/dashboard/EmailSchedulingTab.tsx`        | sim           | E038, E066, E075, E134, E135, E142, E144                                     |
| Histórico de rastreamento | painel               | `src/pages/TrackingAnalytics.tsx`                        | sim           | E037, E067, E075, E100, E135, E144, E145                                     |
| Relatórios                | lista                | `src/components/dashboard/ReportsTab.tsx`                | sim           | E010, E046, E086, E102, E119, E134, E135, E143, E145                         |
| Analytics Avançado        | lista                | `src/components/dashboard/ReportsTab.tsx`                | sim           | E010, E046, E086, E102, E119, E134, E135, E143, E145                         |
| Tempo Real                | painel               | `src/components/dashboard/RealtimeAnalyticsTab.tsx`      | sim           | E033, E048, E051, E116, E142                                                 |
| Geo Analytics             | painel               | `src/components/dashboard/GeoAnalyticsTab.tsx`           | sim           | E011, E012, E033, E038, E134, E143                                           |
| Tendências                | painel               | `src/components/dashboard/TrendPredictionTab.tsx`        | sim           | E023, E033, E041, E050, E051, E101, E142, E143, E145                         |
| Benchmark                 | painel               | `src/components/dashboard/BenchmarkReportsTab.tsx`       | sim           | E019, E038, E041, E051, E134, E142, E143                                     |
| Otimizador IA             | formulário           | `src/components/dashboard/AISubjectOptimizerTab.tsx`     | sim           | E117, E134, E135                                                             |
| Insights IA               | painel               | `src/components/dashboard/InsightsTab.tsx`               | sim           | E059                                                                         |
| Segmentação               | painel               | `src/components/dashboard/SmartSegmentationTab.tsx`      | sim           | E033, E048, E050, E051, E094, E142, E143                                     |
| Lead Scoring              | lista                | `src/components/dashboard/LeadScoringTab.tsx`            | sim           | E008, E058, E059, E068, E075, E089, E134, E136, E137, E142, E143             |
| Follow-up                 | lista                | `src/components/dashboard/FollowUpTab.tsx`               | sim           | E064, E075, E089, E119, E135, E137, E142, E143                               |
| Sequências                | painel               | `src/components/dashboard/SequencesTab.tsx`              | sim           | E010, E069, E112, E113, E143                                                 |
| Campanhas                 | lista                | `src/components/dashboard/CampaignsTab.tsx`              | sim           | E010, E045, E046, E049, E056, E075, E076, E089, E110, E119, E134, E137, E149 |
| Enquetes                  | lista                | `src/components/dashboard/PollsTab.tsx`                  | sim           | E045, E046, E075, E143                                                       |
| Teste A/B                 | lista                | `src/components/dashboard/ABTestingTab.tsx`              | sim           | E010, E018, E046, E089, E119, E135, E143                                     |
| Modelos                   | lista                | `src/components/dashboard/TemplatesTab.tsx`              | sim           | E010, E018, E045, E089, E110, E119, E134, E135, E142                         |
| Lista de exclusão         | lista                | `src/components/dashboard/UnsubscribeTab.tsx`            | sim           | E010, E017, E046, E089, E119, E134, E135, E142                               |
| Entregabilidade           | painel               | `src/components/dashboard/DeliverabilityTab.tsx`         | sim           | E038, E046, E053, E058, E080, E095, E118, E135, E143, E145, E149             |
| Alertas de devolução      | lista                | `src/components/dashboard/BounceAlertsTab.tsx`           | sim           | E020, E090, E118                                                             |
| Notificações no navegador | configuração         | `src/components/dashboard/PushNotificationsTab.tsx`      | sim           | E048, E106, E135                                                             |
| Histórico de notificações | lista                | `src/components/dashboard/NotificationHistoryTab.tsx`    | sim           | E013, E078, E106, E119                                                       |
| Recursos em teste         | configuração         | `src/components/dashboard/FeatureFlagsTab.tsx`           | sim           | E114, E119, E135                                                             |
| Auditoria (aba)           | lista                | `src/pages/AuditLogs.tsx`                                | sim           | E037, E075, E081, E107, E135, E139                                           |
| Usuários                  | lista                | `src/components/dashboard/UserRolesTab.tsx`              | sim           | E060, E114                                                                   |
| Configuração              | formulário           | `src/components/dashboard/AuditConfigTab.tsx`            | sim           | E091, E135                                                                   |
| Slack/Teams               | formulário           | `src/components/dashboard/SlackTeamsTab.tsx`             | sim           | E052, E092, E141                                                             |
| WhatsApp                  | configuração         | `src/components/dashboard/WhatsAppIntegrationTab.tsx`    | sim           | E093, E103, E135                                                             |
| Webhooks                  | configuração         | `src/components/dashboard/WebhookTab.tsx`                | sim           | E046, E047, E048, E052, E058, E083, E092, E140                               |
| API & Zapier              | lista                | `src/components/dashboard/ApiKeysTab.tsx`                | sim           | E046, E049, E052, E104, E140, E141, E145                                     |
| Domínio próprio           | formulário           | `src/components/dashboard/CustomDomainsTab.tsx`          | sim           | E046, E052, E104, E141, E145                                                 |
| /settings                 | configuração         | `src/pages/Settings.tsx`                                 | sim           | E034, E045, E046, E082, E108, E126, E135, E145                               |
| /security                 | painel               | `src/features/security/components/SecurityDashboard.tsx` | sim           | E131                                                                         |
| /permissions              | configuração         | `src/pages/Permissions.tsx`                              | sim           | E082, E105, E115                                                             |
| /roles                    | lista                | `src/pages/Roles.tsx`                                    | sim           | E010, E046, E082, E084, E110, E115, E134, E135, E145                         |
| /two-factor-auth          | configuração         | `src/pages/TwoFactorAuth.tsx`                            | sim           | E082, E096, E110, E145                                                       |
| /tracking                 | painel               | `src/pages/TrackingAnalytics.tsx`                        | sim           | E037, E067, E075, E100, E135, E144, E145                                     |
| /audit                    | lista                | `src/pages/AuditLogs.tsx`                                | sim           | E037, E075, E081, E107, E135, E139                                           |
| /admin/observability      | painel               | `src/pages/AdminObservability.tsx`                       | sim           | E046, E085, E097, E115                                                       |
| / (página inicial)        | vitrine              | `src/components/landing/HeroSection.tsx`                 | sim           | E079                                                                         |
| /auth                     | formulário (vitrine) | `src/pages/Auth.tsx`                                     | sim           | E028, E109                                                                   |
| /pricing                  | vitrine              | `src/pages/Pricing.tsx`                                  | sim           | só as globais; específicas no Backlog                                        |
| /privacy                  | vitrine              | `src/pages/Privacy.tsx`                                  | sim           | só as globais; específicas no Backlog                                        |
| /forgot-password          | formulário (vitrine) | `src/pages/ForgotPassword.tsx`                           | sim           | só as globais; específicas no Backlog                                        |
| /reset-password           | formulário (vitrine) | `src/pages/ResetPassword.tsx`                            | sim           | E120                                                                         |
| /verify-email             | detalhe (vitrine)    | `src/pages/VerifyEmail.tsx`                              | sim           | só as globais; específicas no Backlog                                        |
| /mfa-verify               | formulário (vitrine) | `src/pages/MFAVerify.tsx`                                | sim           | E024                                                                         |
| /sign/:token              | formulário (vitrine) | `src/pages/SignDocument.tsx`                             | sim           | E021                                                                         |
| /poll/:id                 | formulário (vitrine) | `src/pages/VotePoll.tsx`                                 | sim           | só as globais; específicas no Backlog                                        |
| * (não encontrada)        | vitrine              | `src/pages/NotFound.tsx`                                 | sim           | só as globais; específicas no Backlog                                        |

Total: 55 telas (36 abas de `/dashboard`, 8 páginas internas e 11 públicas); as 20 rotas de `src/App.tsx` estão cobertas.

### Componentes e páginas

213 arquivos `.tsx` de `src/components`, `src/features`, `src/pages` e `src/App.tsx`, todos auditados. (∅) = não é importado por ninguém.

| Pasta                                    | Arquivos auditados                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src` (1)                                | App                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `src/components` (4)                     | AccessibilityManager, ErrorBoundary, NotificationBadgeManager, PrivateRoute                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `src/components/admin` (13)              | CriticalAlertsPanel, DatabaseMaintenancePanel, HealthScoreSnapshotHistory, IndexAdvisorPanel, IndexLifecyclePanel, IndexRestorePanel, IndexUsageDashboard, RlsCanaryPanel, SecurityPosturePanel, SystemHealthScoreCard, WebhookCircuitDashboard, WebhookFailureRatesTable, WebhookRetryHistoryTable                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `src/components/auth` (5)                | AuthBackgrounds, AuthHeader, GoogleSignInButton, LoginForm, SignupForm                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `src/components/dashboard` (56)          | ABTestResultsDialog, ABTestingTab, AIFollowUpDialog, AISubjectOptimizerTab, ApiKeysTab, AuditConfigTab, AuditTab, BenchmarkReportsTab, BounceAlertsTab, CampaignsTab, ConfirmDialog, ContactHistoryDialog, CreateTrackingDialog, CustomDomainsTab, DashboardBreadcrumbs, DashboardHome, DashboardLayout, DashboardSidebar, DeliverabilityTab, DocumentUploadDialog, DocumentsTab, EmailFilters, EmailSchedulingTab, EmailTable, ExportDialog, FeatureFlagsTab, FollowUpReminderControl, FollowUpRemindersCard, FollowUpTab, GeoAnalyticsTab, GlobalSearchDialog, InsightsTab, KeyboardShortcutsDialog, LeadScoringTab, LinkCreateDialog, LinksTab, MobileBottomNav, NotificationCenter, NotificationHistoryTab, PollsTab, PushNotificationsTab, QuickActions, RealtimeAnalyticsTab, ReportsTab, SequencesTab, SlackTeamsTab, SmartSegmentationTab, TabSkeleton, TemplatesTab, TrackingDetailSheet, TrackingMonthlyChart, TrendPredictionTab, UnsubscribeTab, UserRolesTab, WebhookTab, WhatsAppIntegrationTab |
| `src/components/dashboard/home` (4)      | BounceAlerts, MetricCard, RealtimeEvents, WeeklyTrendChart                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `src/components/dashboard/reports` (1)   | CreateReportDialog                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| `src/components/dashboard/sequences` (7) | CreateSequenceDialog, SequenceCard, SequenceDetail, SequenceEnrollments, SequenceStatsChart, SequenceStepEditor, SequenceWebhookLogs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `src/components/landing` (14)            | BeforeAfterSection, BenefitsSection, CTASection, DemoModal, FeaturesSection, FooterSection, HeaderSection, HeroSection, HowItWorksSection, OrbBackground, StatsSection, TestimonialsSection, ThemeToggleButton, TrustSignals                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `src/components/navigation` (3)          | NavigationHeader (∅), RouteTransitions, UnsavedChangesDialog                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `src/components/onboarding` (4)          | FeatureCard, JoyrideTour, OnboardingWizard, wizard-steps                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `src/components/ui` (62)                 | accordion (∅), alert-dialog, alert, aspect-ratio (∅), avatar (∅), back-button, badge, breadcrumb (∅), button, calendar, card, carousel (∅), chart (∅), checkbox, collapsible, command, confetti, context-menu (∅), dialog, drawer (∅), dropdown-menu, email-status-badge, empty-state-configs, empty-state, form (∅), gamification, hover-card (∅), input-otp, input, label, menubar (∅), mode-toggle, navigation-menu (∅), pagination (∅), password-strength-indicator, popover, progress, radio-group, resizable (∅), scroll-area, scroll-indicator (∅), select, separator, sheet, sidebar, skeleton, skeletons, slider, sonner, stepper (∅), switch, table, tabs, textarea, toast, toaster, toggle-group (∅), toggle, tooltip-wrapper, tooltip, top-progress-bar, virtual-table (∅)                                                                                                                                                                                                                        |
| `src/features/audit/components` (2)      | AuditStatsCards, AuditTableRows                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `src/features/polls/components` (1)      | PollFormDialog                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| `src/features/security/components` (11)  | ActiveSessionsList, BlockedIPsPanel, GeoWhitelistPanel, IPWhitelistPanel, LockedAccountsPanel, MFASettingsPanel, PasswordResetRequestsPanel, SecurityAlertsList, SecurityDashboard, SecurityEventsList, SecurityOverviewCards                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `src/features/signatures/components` (2) | SignatureRequestDialog, SignatureStatusList                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `src/pages` (20)                         | AdminObservability, AuditLogs, Auth, Dashboard, ForgotPassword, Index, MFAVerify, NotFound, Permissions, Pricing, Privacy, ResetPassword, Roles, Security, Settings, SignDocument, TrackingAnalytics, TwoFactorAuth, VerifyEmail, VotePoll                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `src/pages/permissions` (3)              | PermissionFormDialog, PermissionListView, PermissionMatrix                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

---

## 8. Fora de escopo

Defeitos de funcionamento achados no caminho. Não viraram etapa e nenhum foi corrigido.

**O mais grave**

- **A lista de e-mails mostra sempre 0 aberturas e 0 cliques, e o estado nunca vira "aberto".** O banco devolve `open_count` e `click_count` (`src/features/tracking/hooks/use-tracking.ts:32`), mas a tela lê `email.opens` e `email.clicks` (`src/components/dashboard/EmailTable.tsx:33`). É a informação principal do produto.

**Deploy**

- O projeto da Vercel está numa equipe diferente da citada no `AGENTS.md`, que hoje responde "sem acesso", e há prévia bloqueada.

**Casco e Início**

- src/components/dashboard/DashboardHome.tsx:213 a sequência de dias não é gravada: zera na segunda visita do mesmo dia e nunca passa de 2
- src/features/tracking/hooks/use-tracking.ts:195 a busca reserva conta todos os tracking_events, sem filtrar pelo usuário (depende da RLS), e não devolve as taxas
- src/components/onboarding/OnboardingWizard.tsx:92 as preferências escolhidas nunca são gravadas
- src/components/dashboard/GlobalSearchDialog.tsx:440 o resultado da busca abre a aba, não o item encontrado
- src/hooks/use-global-keyboard-shortcuts.ts:12 hook de atalhos sem nenhum uso
- src/components/dashboard/CreateTrackingDialog.tsx:269 a tela inteira cai no erro geral se a resposta vier sem wrappedLinks

**Rastreamento**

- Exportar dados ignora período, "incluir estatísticas" e "incluir histórico", e a opção Excel baixa CSV: src/components/dashboard/ExportDialog.tsx:82 e src/components/dashboard/ExportDialog.tsx:94
- Data mínima do agendamento calculada em UTC (3 h a mais no Brasil): src/components/dashboard/EmailSchedulingTab.tsx:140
- Totais e taxa do Histórico calculados só sobre os 500 mais recentes: src/pages/TrackingAnalytics.tsx:53
- Copiar link sem tratar falha da área de transferência: src/components/dashboard/LinksTab.tsx:49, src/components/dashboard/DocumentsTab.tsx:54 e src/features/signatures/components/SignatureStatusList.tsx:52
- Filtros de status e período agem só nos e-mails já carregados, mas a contagem usa o total do servidor: src/components/dashboard/EmailTable.tsx:207

**Análises**

- src/components/dashboard/ReportsTab.tsx:63 "Gerar Agora" só mostra avisos ("Relatório gerado!") e não baixa arquivo algum
- src/components/dashboard/ExportDialog.tsx:92 a opção "Excel" baixa um CSV
- src/components/dashboard/ExportDialog.tsx:100 exportar sem dados mostra "Exportação concluída com sucesso!"; período e opções não filtram o arquivo
- src/components/dashboard/RealtimeAnalyticsTab.tsx:173 variações 12/8/-3/5% fixas (173, 180, 184, 188); gráfico e eventos simulados (67-78 e 128-167) exibidos como reais
- src/components/dashboard/BenchmarkReportsTab.tsx:76 métricas fixas no código; setor (47) e período (48) não mudam nada
- src/components/dashboard/SmartSegmentationTab.tsx:82 médias de abertura e clique fixas (82-83, 95-96, 108-109, 121-122); recomendações e impactos fixos (141-166)
- src/components/dashboard/SmartSegmentationTab.tsx:188 botão "Exportar" sem ação
- src/components/dashboard/AISubjectOptimizerTab.tsx:69 "Melhores horários" fixos, inclusive quando a IA responde
- src/components/dashboard/AISubjectOptimizerTab.tsx:148 "Assunto copiado!" aparece sem esperar a cópia dar certo
- src/hooks/use-trend-prediction.ts:144 taxa prevista = aberturas ÷ e-mails do período, chega a 185,7%
- src/hooks/use-trend-prediction.ts:80 eventos não são filtrados pelo usuário na consulta (só o RLS protege; conferir)
- src/components/dashboard/GeoAnalyticsTab.tsx:54 o mapa de bandeiras não tem "Estados Unidos" e outros nomes em português; mostra o globo
- src/components/dashboard/DashboardLayout.tsx:81 "Analytics Avançado" abre a mesma tela de "Relatórios"

**Engajamento**

- Cancelar a edição de uma campanha não limpa o formulário, e `Nova Campanha` abre com os dados dela: src/components/dashboard/CampaignsTab.tsx:379
- Duplicar uma sequência copia nome, descrição e gatilho, sem as etapas: src/components/dashboard/SequencesTab.tsx:61
- KPIs de leads são calculados sobre a lista filtrada pela busca: src/components/dashboard/LeadScoringTab.tsx:134
- Vencedor sugerido do Teste A/B aceita uma variante com menos de 10 envios, porque a condição usa `&&`: src/components/dashboard/ABTestingTab.tsx:153
- Importação da lista de exclusão considera válido qualquer texto com `@`: src/components/dashboard/UnsubscribeTab.tsx:49
- Janela de votos busca no máximo 100 votos sem avisar: src/features/polls/hooks/use-polls.ts:137

**Entregabilidade e administração**

- Limites de devolução gravados nunca entram no formulário: o estado nasce antes da consulta e fica em 5 e 10, então salvar pode sobrescrever o valor real — src/components/dashboard/BounceAlertsTab.tsx:34
- Limite apagado vira NaN e segue para o banco — src/components/dashboard/BounceAlertsTab.tsx:101
- Configuração de marca do rastreamento gravada nunca aparece no formulário (estado inicial antes da carga); salvar sobrescreve com /px e /l — src/components/dashboard/FeatureFlagsTab.tsx:28
- Resolver alerta de fraude não atualiza os indicadores (consulta audit-stats não é invalidada) — src/features/audit/hooks/use-email-audit.ts:217
- Falha ao checar se a pessoa é administradora vira "Acesso Restrito" — src/features/audit/hooks/use-email-audit.ts:78
- Lista de usuários depende do log de e-mails; falha nessa leitura só vai para o log — src/features/security/hooks/use-user-roles.ts:26
- Alerta resolvido sem data mostra a data de hoje — src/components/dashboard/BounceAlertsTab.tsx:287
- Alertas resolvidos mostram só 5, sem dizer que há mais — src/components/dashboard/BounceAlertsTab.tsx:274
- Domínio interno é aceito sem validar formato (ex.: "@empresa" ou com espaço) — src/components/dashboard/AuditConfigTab.tsx:58
- "Recebidas" e "Não lidas" contam só as 50 notificações carregadas, não o total — src/components/dashboard/PushNotificationsTab.tsx:176

**Integrações, conta e segurança**

- src/features/security/components/SecurityAlertsList.tsx:27 e SecurityOverviewCards.tsx:49 filtram severity warning/error, mas a migration supabase/migrations/20260712220024_e023329a-be77-44f6-a9b5-e9c8c725ca6d.sql só aceita info/low/medium/high/critical: pelo código, a lista de alertas fica sempre vazia ("Sua conta está segura") e o contador sempre 0. Banco ao vivo não conferido.
- supabase/functions/check-rate-limit/index.ts:149 grava severity "warning" e supabase/functions/log-security-event/index.ts:13 aceita warning/error/success, valores que a mesma restrição recusaria.
- src/pages/TwoFactorAuth.tsx:126 o upsert de mfa_settings não confere erro, e depois de ativar a tela não relê a configuração: voltar à visão geral mostra "Configurar MFA" com a proteção já ativa.
- src/pages/TwoFactorAuth.tsx:158 a remoção do fator não confere erro: a tela pode dizer "MFA desativado" com ele ainda ativo.
- src/pages/Permissions.tsx:126 apaga os vínculos da permissão antes de excluir a própria permissão e sem conferir erro.
- src/components/dashboard/WhatsAppIntegrationTab.tsx:112 "Limite de Retentativas" aparece sempre Ativo e as regras não têm controle para mudar.
- src/features/security/components/MFASettingsPanel.tsx:519 o selo "Configurado" do e-mail de recuperação é fixo, mesmo com "Não configurado" ao lado.
- src/hooks/use-gmail-integration.ts:24 a conexão do Gmail manda o identificador da pessoa no endereço; conferir a segurança desse fluxo.

**Páginas públicas e acesso**

- Falar com Vendas abre o login em vez de um contato: src/pages/Pricing.tsx:219
- Falar com Suporte abre o login em vez de um contato: src/pages/Pricing.tsx:289
- Cadastro aceita senha com 4 de 5 regras (pode ter menos de 12 caracteres), enquanto a redefinição exige as 5: src/components/ui/password-strength-indicator.tsx:273
- Pedido de nova senha gravado com user_id fixo de zeros: src/pages/ForgotPassword.tsx:45
- Link de enquete sem id fica carregando para sempre, porque a consulta nunca dispara: src/pages/VotePoll.tsx:89
- Após entrar, navigate('/') passa pela página de vendas antes do painel: src/pages/Auth.tsx:223
- Afirmações sem comprovação encontrada no código: "1.000+ profissionais" (src/components/landing/HeroSection.tsx:235), "+300%" (src/components/landing/BenefitsSection.tsx:19 e src/components/landing/BeforeAfterSection.tsx:136), "criptografia de ponta-a-ponta" (src/components/landing/FooterSection.tsx:104), "SLA garantido" (src/pages/Pricing.tsx:106) e depoimentos fixos no código (src/components/landing/TestimonialsSection.tsx:7); confirmar com o dono antes de manter
- Extensão Chrome aponta para a página geral da loja, não para a extensão: src/components/landing/FooterSection.tsx:55
- CompanyLogos não é usado em lugar nenhum e traz empresas de exemplo: src/components/landing/TrustSignals.tsx:63

**Componentes base**

- src/pages/Roles.tsx:54: a consulta de administrador não distingue falha de "não é administrador" (tratada também como etapa de design)
- src/hooks/use-toast.ts: TOAST_LIMIT 1 e TOAST_REMOVE_DELAY 1000000 fazem um aviso substituir o outro (sai com a unificação)
- src/index.css:577: regra [style*="transform"] cria will-change em todo elemento animado e pode borrar texto e gastar memória
- src/components/ui/gamification.tsx:147: nível "Explorador" é fixo no código, não muda com o XP
- Captura dlg-novo-criado_1366: depois de criar um rastreamento a tela inteira virou "Algo deu errado"; pode ser efeito da resposta fictícia, precisa de verificação funcional

---

## 9. Não verificado

- Dados reais: todas as medidas usam massa fictícia. Quantidade, nomes e textos da conta de verdade não foram vistos.
- Aparelho e largura em que cada perfil trabalha: suposição pela tarefa.
- iPhone e Android reais: a medida de 375 px é do navegador em modo celular.
- `Insights IA` e `Otimizador IA` só foram vistos vazios, em carregamento ou em erro.
- Extensão do Chrome: fora das telas do painel, não auditada.

- Casco e Início: queda para "Algo deu errado" após criar rastreamento: ocorreu com o servidor simulado, que responde {} em create-tracking; a função real sempre devolve wrappedLinks (supabase/functions/create-tracking/index.ts:113)
- Casco e Início: tela de sucesso do Criar Novo Rastreamento: só lida no código
- Casco e Início: preferências do sino, "Limpar" e lista com notificações reais: só lidas no código
- Casco e Início: tours de cada módulo em execução: destinos conferidos por busca no código
- Casco e Início: retorno de foco no modal de atalhos: inferido do mesmo mecanismo
- Casco e Início: assistente em 1920
- Rastreamento: painel de detalhe do e-mail aberto (o clique não abre com 12 itens; lido só no código)
- Rastreamento: diálogos Criar link, Enviar PDF e Solicitar assinatura (sem captura)
- Rastreamento: diálogos de histórico de cliques, de visualizações e do contato (sem captura)
- Rastreamento: menu de filtros salvos e etiquetas de filtro ativo (sem captura)
- Rastreamento: tela final de erro do Agendamento: a captura pegou o carregamento
- Rastreamento: aviso final de erro da lista de e-mails: a captura pegou o giro; o vazio foi deduzido do código
- Rastreamento: aparência dos dois tipos de aviso lado a lado
- Análises: sugestões do Otimizador IA preenchidas, horários e barras de nota: nenhuma captura mostra o resultado
- Análises: cartões de Insights IA com dados: todas as capturas estão no estado vazio ou de erro
- Análises: linhas de cidade da Geo Analytics abertas
- Análises: gráfico de Sequências e modal de resultados A/B com dados (lidos só no código)
- Análises: tempo Real com conexão ativa: nas capturas aparece sempre "Desconectado"
- Análises: estados de carregando das 9 abas (sem captura)
- Análises: contraste exato dos selos sobre a linha realçada: observado na imagem, não medido
- Análises: escala do radar após a correção: a causa foi confirmada no código da biblioteca (recharts 3.10.1), o resultado não foi executado
- Engajamento: detalhe da sequência, editor de etapas e aba Inscritos: sem captura, só código
- Engajamento: resultado das sugestões por IA: sem captura, só código
- Engajamento: janela de resultados do Teste A/B e janela de votos da enquete: sem captura, só código
- Engajamento: modais Nova sequência, Novo lembrete, Editar modelo e Editar campanha: sem captura, só código
- Engajamento: menus de três pontos abertos
- Engajamento: alturas e posições citadas nos aceites são metas calculadas a partir das medidas atuais; conferir em captura após a mudança
- Engajamento: contagem de 145 botões com espaço dobrado vem de leitura automática do código, não de medição na tela
- Entregabilidade e administração: sub-aba "Emails e Fraude" (AuditTab): não foi capturada, avaliada só pelo código
- Entregabilidade e administração: resultado das verificações de DNS e lista de bloqueio, painel "Configurar Limites" e lista de alertas resolvidos
- Entregabilidade e administração: diálogos de confirmação de perfil e de limpar histórico; calendário de período
- Entregabilidade e administração: estados de carregamento de todas as telas
- Entregabilidade e administração: selos "low/medium/high" e eventos "login_success" da Auditoria vêm da massa fictícia: o banco só aceita info, warning, error e critical, por isso não viraram etapa
- Integrações, conta e segurança: abas Sessões, MFA, IPs, Geo e Alertas da Central de segurança: sem captura, só leitura do código
- Integrações, conta e segurança: permissões: aba Administrador sem captura; aba Lista vista só ao fundo do diálogo de edição
- Integrações, conta e segurança: duas etapas: passos de ativação, códigos de reserva e estado ativado sem captura
- Integrações, conta e segurança: domínio próprio já cadastrado (pendente, verificado, falhou) sem captura
- Integrações, conta e segurança: observabilidade em erro: a captura de erro só mostra o redirecionamento para o painel
- Integrações, conta e segurança: diálogos de confirmação, de IPs, países e rejeição de senha não abertos
- Integrações, conta e segurança: comportamento de arrastar os controles de volume e de testar chave não executado
- Integrações, conta e segurança: severidades e tipos de evento conferidos nas migrations e funções, não no banco ao vivo
- Integrações, conta e segurança: data do gráfico de índices: o formato visto vem dos dados de teste; o real pode vir sem horário
- Páginas públicas e acesso: redefinir senha com link válido só foi visto em 1366 claro (com dados simulados); 375 e escuro não foram vistos nesse estado
- Páginas públicas e acesso: tela de erro geral (ErrorBoundary) não foi provocada; avaliada só pelo código
- Páginas públicas e acesso: conta bloqueada por tentativas e aviso de sessão expirada no login foram lidos no código, sem captura
- Páginas públicas e acesso: verificar e-mail nos estados sucesso, pendente com e-mail e reenviado, lidos só no código
- Páginas públicas e acesso: convite de assinatura e enquete bloqueados (expirado, encerrado), lidos só no código
- Páginas públicas e acesso: produção (prod-*) existe só para página inicial, login e preços: as alturas batem com as locais e o logo esmagado em 375 px também aparece lá
- Páginas públicas e acesso: A data "Invalid Date" vista após assinar vem do servidor simulado, não é defeito comprovado
- Componentes base: realce ao passar o mouse em menus e botões: lido no código e visto em 1 captura (Segmentação); as demais capturas não têm hover
- Componentes base: aparência das janelas de confirmação em 375 px: sem captura
- Componentes base: avisos (toasts): sem captura de nenhum dos dois sistemas
- Componentes base: os 33 arquivos sem ramo de erro vieram de varredura automática; 20 telas foram abertas em captura de erro, as demais só no código
- Componentes base: contagens de vocabulário e maiúsculas vêm de expressão regular sobre texto visível: margem de alguns itens
- Componentes base: causa exata do foco não voltar à busca: medido, mas a origem no código não foi isolada
- Componentes base: comportamento real em iPhone (zoom ao tocar no campo) não foi testado em aparelho
