# Fuxico V2 — auditoria de design, padrão-alvo e plano de 150 etapas

Documento único, para ler tudo de uma vez: junta [AUDITORIA.md](AUDITORIA.md), [PADRAO-ALVO.md](PADRAO-ALVO.md) e [PLANO-150.md](PLANO-150.md) sem mudar o conteúdo.

> **O andamento das etapas (`Status`) é marcado só no [PLANO-150.md](PLANO-150.md).** Aqui fica a fotografia de 23/12/2026, na `main` em `1cc0c50`.

## Partes

- [Parte 1 · Auditoria](#parte-1--auditoria)
- [Parte 2 · Padrão-alvo](#parte-2--padrão-alvo)
- [Parte 3 · Plano de 150 etapas](#parte-3--plano-de-150-etapas)

---

# Parte 1 · Auditoria

Base: `main` em `1cc0c50`, 23/12/2026. Plano em [PLANO-150.md](PLANO-150.md), regras em [PADRAO-ALVO.md](PADRAO-ALVO.md), pedido em [BRIEFING.md](BRIEFING.md).

**Como foi medido.** O sistema foi montado a partir da `main` e aberto num navegador de verdade, com um servidor de dados fictício: nenhum banco real foi lido ou alterado. Foram 55 telas em 375, 1366 e 1920 px, nos temas claro e escuro, com dados normais, dados extremos (nomes de 80 letras, valores de 9 dígitos), lista vazia e servidor fora do ar. O arquivo de estilo que está no ar é idêntico ao que foi medido (mesma assinatura md5) e 33 capturas das telas públicas em produção têm altura e tamanhos de letra iguais às locais. O que só foi lido no código está marcado **NÃO VERIFICADO VISUALMENTE**.

---

### 1. Resumo para o dono

O sistema tem base boa: uma biblioteca de componentes, uma família de ícones, 93% dos espaços na grade. O que atrapalha quem usa são três coisas: **letra pequena demais no texto e grande demais no título**, **dado útil escondido abaixo da dobra** e **falha de conexão que aparece como "zero" ou "nenhum"**. As três têm conserto pontual, sem mudar menu, fluxo ou identidade.

#### Nota por dimensão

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

#### Os 10 piores problemas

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

#### O que o usuário vai perceber depois

- Lê sem apertar os olhos e vê mais linhas por tela.
- Abre E-mails e vê e-mails; clica em um e vê quem abriu, quando e onde.
- Quando algo falha, a tela diz que falhou e oferece "Tentar de novo".
- No celular, nada foge para o lado e o menu fecha depois do toque.
- Antes de apagar, vê o nome do que será apagado.
- Menu, título e busca usam o mesmo nome, em português e com acento.

---

### 2. O que importa neste sistema (Fase 0)

**Para que serve.** Rastrear e-mails de venda: saber se o cliente abriu, clicou, baixou a proposta e quando vale retornar. Uma extensão do Chrome põe o rastreio no Gmail; o painel mostra o resultado.

**Quem usa.** `user` (vendedor, uso contínuo, notebook 1366 e às vezes celular na rua) e `admin` (cuida de entrega, acessos e integrações, uso eventual, monitor maior). O menu é o mesmo para os dois; as telas de administração travam por permissão. O aparelho é suposição pelo tipo de tarefa: **NÃO VERIFICADO**, não há dado de uso no código.

#### Tarefas frequentes do vendedor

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

#### Tarefas frequentes do administrador

|   # | Tarefa                      | Caminho                                  | Procura primeiro           | Ação principal    |
| --: | --------------------------- | ---------------------------------------- | -------------------------- | ----------------- |
|   1 | Ver a saúde do envio        | Entregabilidade → domínio                | domínio com problema       | verificar domínio |
|   2 | Dar ou tirar acesso         | Usuários ou /roles → pessoa              | nome da pessoa e perfil    | mudar o perfil    |
|   3 | Investigar um evento        | Auditoria → filtro → linha               | evento, quem, quando       | filtrar           |
|   4 | Ligar integrações           | API, Webhooks, Slack → salvar → testar   | está ligado e funcionando? | salvar e testar   |
|   5 | Ver se o sistema está de pé | /admin/observability                     | nota de saúde e alertas    | abrir o alerta    |
|   6 | Ajustar regras              | Configuração, Recursos em teste, Modelos | valor atual                | salvar            |

#### Referências de proporção (não de cópia)

- [HubSpot, feed de atividade](https://knowledge.hubspot.com/prospecting/view-your-sales-notifications-in-the-activity-feed): atividade agrupada por contato, filtros no topo e ações na própria linha.
- [Mailsuite (Mailtrack), painel](https://mailsuite.com/hc/en-us/articles/360005927238-The-Mailsuite-Mailtrack-dashboard): a tela inicial é a última atividade; a lista diz quem abriu, quando e quantas vezes.
- [Atlassian, tipografia](https://atlassian.design/foundations/typography/applying-typography): título até 2 vezes o corpo, mínimo de 12 px, linha de 60 a 80 caracteres.
- [GitHub Primer, tamanhos](https://primer.style/product/primitives/size/): controles de 28, 32 e 40 px; 48 só para destaque.

#### Reconhecimento técnico

Vite, React e TypeScript; Tailwind 3 com shadcn/Radix; `framer-motion`, `recharts` e `lucide-react`. Tokens em `tailwind.config.ts` e `src/index.css` (tema por classe `dark`), mais `src/styles/accessibility.css`, `responsive-xl.css` e `motion-presets.ts`. Fontes locais, 7 arquivos. 20 rotas em `src/App.tsx`, das quais `/dashboard` guarda 36 abas.

---

### 3. Inventário em números e linha de base

Varredura de 329 arquivos de `src` (217 `.tsx`).

#### 3.0 Linha de base: quanto já está no padrão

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

#### 3.1 Escala e proporção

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

#### 3.2 Espaços vazios · 3.3 Quebras

Ver a seção 4, com a tabela por tela e largura.

#### 3.4 Fontes

7 arquivos carregados. Space Grotesk 300 tem 0 usos e `index.html` ainda abre conexão com o Google Fonts, que o sistema não usa. `font-mono` aparece 94 vezes e `font-display`, 29.

#### 3.5 Texto

| Item                            | Distintos |  Usos | Detalhe                                                                                   |
| ------------------------------- | --------: | ----: | ----------------------------------------------------------------------------------------- |
| Tamanho por classe              |        12 | 1.355 | xs 517, sm 513, 2xl 113, lg 80, base 63, xl 27, 3xl 16, 4xl 15, 5xl 8, 6xl/7xl/8xl 1 cada |
| Tamanho escrito à mão           |         4 |    55 | 10 px 45, 11 px 6, 9 px 3, 0,8rem 1                                                       |
| Tamanho em gráfico (`fontSize`) |         4 |    26 | 10, 11, 12 e "12px"                                                                       |
| Peso                            |         4 |   475 | medium 240, bold 131, semibold 97, normal 7                                               |
| Altura de linha                 |         5 |    19 |                                                                                           |

Mais concentrado em: `pages/Settings.tsx` (84), `MFASettingsPanel.tsx` (41), `SecurityPosturePanel.tsx` (28), `CriticalAlertsPanel.tsx` (25), `ABTestingTab.tsx` (23).

#### 3.6 Cor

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

#### 3.7 Espaçamento

3.445 usos em 23 passos. 197 fora da escala combinada (mais 69 de 2 px). Os mais comuns fora dela: 6 px (104), 40 px (33), 10 px (18), 20 px (15). Dois valores escritos à mão.

#### 3.8 Forma e movimento

| Item                       | Distintos | Usos |
| -------------------------- | --------: | ---: |
| Raio                       |        17 |  602 |
| Sombra                     |        12 |   88 |
| `z-index`                  |         7 |   45 |
| Opacidade                  |         9 |  104 |
| Duração em classe          |         4 |   54 |
| Duração no `framer-motion` |        17 |   81 |

#### 3.9 Layout

Breakpoints: `sm` 539, `md` 100, `lg` 69, `xl` 10, `xs` 5. Larguras máximas: 29 valores em 125 usos. As 6 páginas avulsas têm 672, 896, 1.152, 1.152, 672 e 1.400 px.

#### 3.10 Componentes e CSS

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

#### 3.11 Ícones

Uma biblioteca só (`lucide-react`, 170 importações). 23 tamanhos quadrados: 16 px 625, 20 px 207, 12 px 144, 32 px 58, 48 px 55, 24 px 55, 40 px 38, 14 px 34. Emojis fazem papel de ícone em Observabilidade, Segurança e em estados vazios.

#### 3.12 Estados dos componentes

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

#### 3.13 Acessibilidade

Verificação automática (axe) nas 55 telas em 1366: botão sem nome 364 nós em 38 rotas; atributo ARIA proibido 252 em 36 (os títulos de grupo do menu); conteúdo principal repetido em 37 rotas; barra de progresso sem nome 45 em 5; títulos fora de ordem 28; 9 rotas sem H1. No código: 27 botões de ícone sem nome, 74 campos sem rótulo ligado, 9 áreas clicáveis que o teclado não alcança, 0 imagens sem texto alternativo. "Reduzir movimento" só é respeitado em 3 arquivos.

#### 3.14 Textos

- "Email" em 264 textos de 80 arquivos; "E-mail" em 20 de 13.
- Inglês na tela: Follow-up 31, Template 29, Analytics 22, Tracking 20, Bounce 34 (22 arquivos), Feature Flags 8, Lead Scoring 6.
- Ao menos 37 linhas sem acento em 10 arquivos, a maior parte em `CustomDomainsTab.tsx` (16).
- Percentual com ponto em 35 lugares; 18 números no formato do navegador; 4 formatos de data.
- 57 avisos dizem só "Erro ao …", sem causa nem próximo passo.

---

### 4. Espaços vazios e quebras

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

### 5. Percurso das tarefas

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

#### As 10 heurísticas de Nielsen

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

### 6. Achados por tela

Leitura das capturas e do código de cada tela. A nota de 0 a 10, onde aparece, serve só para comparar telas do mesmo grupo.

#### Casco e Início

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

#### Rastreamento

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

#### Análises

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

#### Engajamento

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

#### Entregabilidade e administração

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

#### Integrações, conta e segurança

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

#### Páginas públicas e acesso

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

### 7. Cobertura

#### Rotas e abas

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

#### Componentes e páginas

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

### 8. Fora de escopo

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

### 9. Não verificado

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

---

# Parte 2 · Padrão-alvo

Decidido a partir do que já predomina no código: os nomes das classes do Tailwind ficam, o que muda é o valor
de cada token em `tailwind.config.ts` e `src/index.css`. Contagens medidas em `src/` (329 arquivos, sem testes)
na `main` `1cc0c50`. Contrastes calculados por script com a fórmula WCAG 2.1.

- **[C]** = regra comum, reaproveitável nos outros sistemas (escala, espaço, proporção).
- **[P]** = próprio do Fuxico (cor e identidade; matiz e marca não mudam).

---

### 1. Tela aprovada [C]

Uma tela só passa quando, em 375, 1366 e 1920 px, no claro e no escuro, com conteúdo normal, extremo
(80 caracteres, 9 dígitos), vazio e com 1 item:

1. não tem espaço vazio: o conteúdo ocupa a largura útil ou fica centralizado na largura máxima única;
2. não tem quebra: nada corta, sobrepõe, estoura ou gera rolagem horizontal da página;
3. não tem elemento fora de proporção: o maior elemento é o mais importante para a tarefa.

### 2. Trabalho × vitrine [C a regra · P a lista]

| Tipo                                             | Telas                                                                                                                                                                          |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Trabalho** (corpo 14, tamanhos fixos, teto 32) | `/dashboard` (36 abas), `/settings`, `/security`, `/permissions`, `/roles`, `/two-factor-auth`, `/tracking`, `/audit`, `/admin/observability`                                  |
| **Vitrine** (corpo 16, títulos até 56)           | `/`, `/auth`, `/pricing`, `/privacy`, `/forgot-password`, `/reset-password`, `/verify-email`, `/mfa-verify`, `/sign/:token`, `/poll/:id`, `*` (404), assistente de boas-vindas |

Acima de 36 px, só em vitrine.

### 3. Tipografia

#### 3.1 Família e pesos

- Interface e títulos: **Space Grotesk** [P], pesos **400, 500, 600, 700**. O 300 é carregado e nunca usado: sai.
- Código, chave, ID e tecla: **JetBrains Mono** 400. Nunca em rótulo, número de painel ou texto corrido.
- Fallback `system-ui, sans-serif`; `font-display: swap`.

#### 3.2 Escala: 8 papéis [C]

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

### 4. Cor [P]

Só token semântico em tela. Matiz preservado; muda a luminosidade onde o contraste reprovava. Para cada estado há
dois tokens: o **preenchimento** (fundo com texto em cima) e o **`-strong`** (texto e ícone sobre fundo claro ou tingido).

#### 4.1 Primitivo → semântico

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

#### 4.2 Regras

- Estado = cor **+** ícone ou palavra. Nunca só cor.
- Receita única de selo e aviso: `bg-<estado>/10 text-<estado>-strong border-<estado>/30`.
- Opacidade em texto (`text-muted-foreground/60`, `/40`, `/70`, `text-destructive/80`) é proibida.
- Uma ação primária (`bg-primary`) por tela. O "+ Novo" do cabeçalho é a primária global; nas telas com ação
  própria, a da tela é primária e o "+ Novo" passa a `outline`.
- `hover` de `outline`, `ghost` e item de menu: `bg-muted text-foreground`. Roxo sólido (`accent`) só na marca.
- Gráfico: `--chart-1` a `--chart-5` = `primary`, `accent`, `success`, `warning`, `destructive`. Sem hex.
- Gradiente, brilho e vidro: só em vitrine. O logo fica como está.

### 5. Espaço [C]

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

### 6. Forma [C]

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

### 7. Controles e proporção [C]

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

### 8. Página e tabela [C]

- **Dashboard**: fluido, ocupa toda a largura útil. **Páginas avulsas de trabalho**: `max-w-[1400px]` centralizado (o
  `container` que o Tailwind do projeto já define), em todas elas. **Formulário de vitrine**: `max-w-md` centralizado.
- O shell tem `min-w-0`: quem rola na horizontal é a tabela, nunca a página.
- Em 1366×768 o primeiro dado útil aparece sem rolar (até 320 px do topo) e a tabela mostra ao menos 8 linhas.
- KPIs em faixa única: grade com o mesmo número de colunas que de cards, todos com a mesma altura (até 96 px).
- Card tem a altura do conteúdo; cards da mesma fileira têm a mesma altura.
- Tabela: `Table` de `src/components/ui/table.tsx`, texto à esquerda, número à direita com `tabular-nums`, cabeçalho
  fixo, texto longo com `truncate` + tooltip, paginação única "1–20 de 240", estado vazio dentro da tabela.
- Em 375 px a tabela mostra o identificador, o status e a ação; as demais colunas usam `hidden md:table-cell`.

### 9. Estados e retorno [C]

- Toda busca tem três estados: carregando (`Skeleton` no formato do conteúdo), vazio (`EmptyState`: o que é + 1 ação) e
  erro (`EmptyState` de erro + "Tentar de novo"). Erro nunca aparece como vazio nem como zero.
- Toda ação confirma por toast (uma biblioteca só: `sonner`). Mensagem de falha: o que não deu certo + o que fazer.
- Ação destrutiva: `AlertDialog` que cita o item, com botão "Excluir <coisa>". `window.confirm` não é usado.
- Todo interativo tem hover, `focus-visible`, active, disabled e, se dispara requisição, loading.
- Foco único: anel de 2 px `--ring` com afastamento de 2 px, definido uma vez, sem alterar o raio do elemento.
- Modal: Esc e X fecham (com alteração não salva, perguntam antes), o foco volta ao botão que abriu, e o Esc que fecha
  uma camada não navega a tela de trás.

### 10. Movimento [C]

150 ms (cor e hover) · 200 ms (abrir, fechar, trocar aba) · 250 ms (painel lateral, teto). Uma curva:
`cubic-bezier(0.16, 1, 0.3, 1)`. Fora de vitrine, nada em laço, exceto indicador de carregamento. Com
`prefers-reduced-motion`, sem deslocamento, inclusive no `framer-motion`.

### 11. Texto e formato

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

### 12. Tabela de migração "valor atual → token"

#### Texto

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

#### Cor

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

#### Espaço, forma e movimento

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

---

# Parte 3 · Plano de 150 etapas

Base: `main` em `1cc0c50`, 23/12/2026. Evidências em [AUDITORIA.md](AUDITORIA.md); tokens e regras em [PADRAO-ALVO.md](PADRAO-ALVO.md). Nenhum código da aplicação foi alterado para gerar este plano.

A auditoria levantou **407 etapas candidatas**. 64 descreviam o mesmo padrão em outra tela e foram juntadas à etapa principal, com a evidência preservada; 1 era o resumo das etapas de erro da onda 7. Ficaram as 150 de maior impacto e 192 foram para o Backlog.

**Como executar uma etapa:** uma etapa = uma branch = uma PR. Leia só os arquivos de `Arquivos`, aplique `Mudança`, prove com `Aceite`, marque `Status: [x]` com o link da PR. Os números de linha valem para `1cc0c50`; se a linha andou, procure pelo trecho. Etapa com `NÃO VERIFICADO VISUALMENTE` foi achada lendo o código: confirme na tela antes de mudar.

Impacto e Risco: A alto, M médio, B baixo. Esforço: P pequeno, M médio, G grande.

### Índice por onda

| Onda                            | Etapas    | Quantidade |
| ------------------------------- | --------- | ---------: |
| 1 Quebras de design             | E001–E024 |         24 |
| 2 Fundação                      | E025–E035 |         11 |
| 3 Fontes e proporções globais   | E036–E041 |          6 |
| 4 Componentes base              | E042–E060 |         19 |
| 5 Telas das tarefas frequentes  | E061–E077 |         17 |
| 6 Demais telas                  | E078–E086 |          9 |
| 7 Estados e retorno             | E087–E122 |         36 |
| 8 Navegação e acessibilidade    | E123–E136 |         14 |
| 9 Responsivo, textos e formatos | E137–E145 |          9 |
| 10 Blindagem                    | E146–E150 |          5 |
| **Total**                       |           |    **150** |

Por tipo: Correção 81 · Ajuste 37 · Padronização 32. Impacto alto: 120. Esforço pequeno: 73.

### As 15 primeiras, se só der para fazer 15

Na ordem de execução. Nenhuma depende de etapa fora desta lista.

|   # | Etapa                                                                               | O que o usuário percebe                                                                                      |
| --: | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
|   1 | E001 — Impedir que o casco do dashboard fique mais largo que a tela do celular      | No celular a tela para de "dançar" para os lados e os botões do topo voltam a aparecer.                      |
|   2 | E002 — Fechar o modal "Criar Novo Rastreamento" quando não há nada digitado         | O botão mais usado do sistema deixa de prender a pessoa: clicou em "Novo" sem querer, fecha normalmente.     |
|   3 | E003 — Devolver a cor legível à linha de e-mail selecionada                         | O e-mail que a pessoa acabou de escolher volta a ser lido.                                                   |
|   4 | E004 — Fechar só a camada aberta quando a pessoa aperta Esc                         | Fechar um filtro ou aviso deixa a pessoa na mesma tela, sem perder o lugar.                                  |
|   5 | E005 — Refazer a grade de Ações Rápidas do Início para caber no card                | Os seis atalhos do Início passam a ser legíveis e fáceis de acertar.                                         |
|   6 | E025 — Corrigir a escala de texto no Tailwind                                       | O texto do dia a dia fica maior e os títulos param de gritar: menos esforço para ler, mais conteúdo na tela. |
|   7 | E036 — Padronizar o título de card em 16 px                                         | O nome do bloco deixa de competir com o dado: cabe em uma linha e sobra tela para a informação.              |
|   8 | E037 — Deixar um único título de página por tela                                    | A pessoa vê o nome da tela uma vez, no mesmo lugar, e o conteúdo sobe.                                       |
|   9 | E061 — Abrir o detalhe ao clicar em um e-mail nas listas de até 30 itens            | Clicar no e-mail volta a mostrar quem abriu, quando e onde, que é a tarefa principal da tela.                |
|  10 | E062 — Colocar busca, filtros e contagem dos e-mails em uma linha só                | A lista sobe cerca de 75 px e a contagem fica ao lado dos filtros.                                           |
|  11 | E063 — Recolher o cartão "Lembretes vencidos" para a lista de e-mails aparecer      | Ao abrir a tela a pessoa vê os e-mails; os lembretes continuam a um clique, com a quantidade à vista.        |
|  12 | E087 — Criar o estado de erro padrão com "Tentar de novo"                           | Quando algo falha, a pessoa sabe que falhou e tem um botão para tentar outra vez.                            |
|  13 | E088 — Mostrar erro no Início em vez de zeros                                       | Quando algo falha, a tela diz que falhou e oferece tentar de novo; ninguém acha que perdeu os dados.         |
|  14 | E098 — Mostrar erro com "Tentar de novo" na lista de e-mails, sem virar lista vazia | Quem está sem conexão entende que houve falha e tenta de novo, em vez de achar que perdeu os e-mails.        |
|  15 | E123 — Fechar o menu lateral do celular ao escolher uma tela                        | Tocou na tela, o menu some e a tela aparece.                                                                 |

### Onda 1 — Quebras de design

#### E001 — Impedir que o casco do dashboard fique mais largo que a tela do celular

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Em 375 px, 32 das 36 abas rolam para o lado (até 703 px a mais em Documentos) porque o contêiner principal não tem `min-w-0` e cresce até a largura da tabela.
- Usuário percebe: No celular a tela para de "dançar" para os lados e os botões do topo voltam a aparecer.
- Evidência: `src/components/ui/sidebar.tsx:312`, `src/components/dashboard/DashboardLayout.tsx:308` (32 de 36 abas; com `min-width:0` injetado na medição, 0 de 36)
- Mudança: `SidebarInset`: `relative flex min-h-svh flex-1 flex-col` → `relative flex min-h-svh min-w-0 flex-1 flex-col`
- Arquivos: src/components/ui/sidebar.tsx
- Aceite: Em 375 px, `document.documentElement.scrollWidth - innerWidth` = 0 nas 36 abas
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E002 — Fechar o modal "Criar Novo Rastreamento" quando não há nada digitado

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Com os campos vazios, Esc, X e "Cancelar" não fecham o modal: `handleOpenChange` ignora o retorno `true` de `confirmClose` e nunca chama `handleClose`.
- Usuário percebe: O botão mais usado do sistema deixa de prender a pessoa: clicou em "Novo" sem querer, fecha normalmente.
- Evidência: `src/components/dashboard/CreateTrackingDialog.tsx:122`, `src/hooks/use-unsaved-changes.ts:48` (73 das 78 aberturas que não fecharam no Esc são deste modal; “Nova enquete” e “Novo Template” têm o mesmo defeito)
- Mudança: Em `useUnsavedChanges.confirmClose`: quando não há alteração, chamar `onDiscard?.()` antes de devolver `true`. O ajuste no hook conserta os 8 pontos que o chamam (modelos, sequências, etapas, enquetes)
- Arquivos: src/hooks/use-unsaved-changes.ts, src/components/dashboard/CreateTrackingDialog.tsx
- Aceite: Abrir "Novo" vazio e apertar Esc: `document.querySelectorAll("[role=dialog]").length` = 0; idem para X e "Cancelar"; com texto digitado, aparece a pergunta de descarte
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E003 — Devolver a cor legível à linha de e-mail selecionada

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: A linha clicada fica com o endereço branco sobre fundo quase branco (invisível): uma regra global pinta todo `button[aria-pressed=true]` com a cor de texto do botão primário.
- Usuário percebe: O e-mail que a pessoa acabou de escolher volta a ser lido.
- Evidência: `src/styles/accessibility.css:351`, `src/styles/accessibility.css:354`, `src/components/dashboard/EmailTable.tsx:55` (1 regra global, 4 telas com `aria-pressed`)
- Mudança: Remover o bloco `button[aria-pressed=true], [role=button][aria-pressed=true]`; quem precisa de estado ligado usa `aria-pressed:bg-primary aria-pressed:text-primary-foreground` no próprio componente (ModeToggle, InsightsTab, lib/theme)
- Arquivos: src/styles/accessibility.css, src/components/ui/mode-toggle.tsx, src/components/dashboard/InsightsTab.tsx, src/lib/theme.tsx
- Aceite: `grep -c "aria-pressed" src/styles/accessibility.css` = 0; endereço da linha selecionada com contraste ≥ 4,5:1
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E004 — Fechar só a camada aberta quando a pessoa aperta Esc

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Esc com sino, filtro de período ou modal aberto fecha a camada e também volta para a aba anterior: o atalho global `escape` chama `handleBack()` sem checar se há camada aberta.
- Usuário percebe: Fechar um filtro ou aviso deixa a pessoa na mesma tela, sem perder o lugar.
- Evidência: `src/components/dashboard/DashboardLayout.tsx:274`, `src/hooks/use-keyboard-navigation.ts:16` (medido no sino (Usuários → Início), no filtro de período (E-mails → Início) e em Templates → Início)
- Mudança: Em `useKeyboardNavigation`, sair cedo quando `event.defaultPrevented` ou quando existir `[role=dialog][data-state=open]`, `[role=alertdialog][data-state=open]`, `[role=menu][data-state=open]` ou `[data-radix-popper-content-wrapper]`; checar na fase de captura, antes de o Radix remover a camada
- Arquivos: src/hooks/use-keyboard-navigation.ts
- Aceite: Em E-mails, abrir o filtro de período e apertar Esc: o título continua "Emails"
- Impacto: A · Esforço: P · Risco: M
- Depende de: —
- Status: [ ]

#### E005 — Refazer a grade de Ações Rápidas do Início para caber no card

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: A grade abre 6 colunas a partir de 1024 px dentro de um card de cerca de 332 px: cada botão fica com ~34 px em 1366 e ~60 px em 1920, com rótulos cortados ("umer", "latóri"), ícone aparado, selo por cima do ícone, título "Ações Rápidas" repetido e um card dentro do outro.
- Usuário percebe: Os seis atalhos do Início passam a ser legíveis e fáceis de acertar.
- Evidência: `src/components/dashboard/QuickActions.tsx:317`, `src/components/dashboard/QuickActions.tsx:288`, `src/components/dashboard/QuickActions.tsx:300`, `src/components/dashboard/QuickActions.tsx:202`, `src/components/dashboard/DashboardHome.tsx:384` (6 de 6 botões cortados em 1366)
- Mudança: Em QuickActions, trocar o `Card`/`CardHeader`/`CardContent` interno (linhas 288-312 e 329-330) por uma `div` só com a lista, sem título. Grade: `grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6` → `grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1`. ActionCard: botão empilhado `rounded-2xl p-4` → `<Button variant="outline" className="h-10 w-full justify-start gap-2">` com ícone `h-4 w-4` + rótulo `text-sm`. Remover gradientes por ação, brilho que passa, giro infinito do raio, selo NEW, selo de atalho sobre o ícone, seta e descrição (a descrição fica no tooltip). Remover o botão de teclado da linha 305, que não tem ação. Apagar QuickActionsCompact e QuickActionsFAB (linhas 334-480), que ninguém importa.
- Arquivos: src/components/dashboard/QuickActions.tsx
- Aceite: `grep -nE "lg:grid-cols-6|bg-gradient|repeat: Infinity|NEW" src/components/dashboard/QuickActions.tsx` = 0; em 375, 1366 e 1920 os 6 botões têm 40 px de altura e scrollWidth <= clientWidth
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E006 — Abrir o tour só depois do assistente de boas-vindas

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: No primeiro acesso o assistente abre em 0,5 s e o tour em 1,5 s por cima dele, no celular e no computador: duas janelas empilhadas, as duas com "Bem-vindo ao FUXICO!". É a primeira imagem do produto.
- Usuário percebe: Quem entra pela primeira vez vê uma coisa de cada vez.
- Evidência: `src/hooks/use-onboarding-tour.ts:72`, `src/hooks/use-onboarding-tour.ts:76`, `src/components/dashboard/DashboardLayout.tsx:227`, `src/components/onboarding/tour-steps.ts:16`, `src/components/onboarding/wizard-steps.tsx:49` (2 janelas em 100% dos primeiros acessos)
- Mudança: Remover o início automático do tour (linhas 65-84). Em handleWizardComplete, mostrar `toast('Quer conhecer o painel?', { action: { label: 'Fazer o tour', onClick: () => startTour('dashboard') } })`; em handleWizardSkip, nada. O tour continua disponível pelo cabeçalho. Primeiro passo do tour: "🎉 Bem-vindo ao FUXICO!" → "Tour do painel".
- Arquivos: src/hooks/use-onboarding-tour.ts, src/components/dashboard/DashboardLayout.tsx, src/components/onboarding/tour-steps.ts
- Aceite: Com localStorage limpo, 5 s após abrir há só o assistente na tela, em 375 e 1366
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E007 — Igualar a grade de números do Início a 4 colunas e segurar valores grandes

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: São 4 cartões numa grade de 5 colunas: sobram 215 px mortos à direita em 1366 e 326 px em 1920; as alturas saem 118/150/150/138; com 9 dígitos o número é cortado ("987.654.3") e o ícone sai do cartão em 1366 e 375.
- Usuário percebe: Os quatro números enchem a linha, ficam alinhados e nunca aparecem pela metade.
- Evidência: `src/components/dashboard/DashboardHome.tsx:303`, `src/components/dashboard/home/MetricCard.tsx:118`, `src/components/dashboard/home/MetricCard.tsx:146`, `src/components/dashboard/home/MetricCard.tsx:165`, `src/components/dashboard/home/MetricCard.tsx:200` (4 cartões, 5 colunas; 4 alturas diferentes)
- Mudança: Grade: `grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 xl:gap-6` → `grid grid-cols-2 gap-4 lg:grid-cols-4`. MetricCard: `motion.div` externo e `Card` com `h-full`; `CardContent` `pt-6` → `p-4`; coluna de texto `flex-1` → `min-w-0 flex-1`; número `text-2xl sm:text-3xl` → `text-xl md:text-2xl tabular-nums`; o quadro de 40/48 px do ícone sai e o ícone (`h-4 w-4 text-muted-foreground`) vai para antes do título; a taxa fica na mesma linha do número (`flex flex-wrap items-baseline gap-2`). Tirar `card-futuristic`, `hover:shadow-xl`, brilho, tremida do ícone e a barra animada do rodapé. Skeleton com a mesma estrutura.
- Arquivos: src/components/dashboard/DashboardHome.tsx, src/components/dashboard/home/MetricCard.tsx
- Aceite: Em 1366 e 1920 a borda direita do 4º cartão = borda direita da seção (±1 px); os 4 cartões têm a mesma altura, até 96 px; com 987654321 em 375 e 1366, scrollWidth <= clientWidth no número
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E008 — Impedir que um e-mail longo alargue a tela de Pontuação de leads

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: O endereço não é cortado: com e-mail longo em 1366 px a página ganha 462 px de rolagem lateral e os botões `Atualizar` e `Recalcular` saem da vista.
- Usuário percebe: A tabela cabe na tela mesmo com endereços compridos.
- Evidência: `src/components/dashboard/LeadScoringTab.tsx:265`, `src/components/dashboard/LeadScoringTab.tsx:241` (462 px de sobra em 1366; 1165 px em 375 (cenário extremo))
- Mudança: Linha 265: `<TableCell className="font-medium">{contact.email}` → `<TableCell className="max-w-0 w-full font-medium"><span className="block truncate" title={contact.email}>{contact.email}</span>`; as outras 7 colunas ganham `whitespace-nowrap`.
- Arquivos: src/components/dashboard/LeadScoringTab.tsx
- Aceite: Em 1366 px com e-mail de 80 caracteres, `document.documentElement.scrollWidth - innerWidth` = 0
- Impacto: A · Esforço: P · Risco: B
- Depende de: E001
- Status: [ ]

#### E009 — Desfazer a sobreposição do e-mail do cliente no modal de sugestão por IA no celular

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Em 375 px o bloco de dados usa 2 colunas fixas (cerca de 130 px cada) e o endereço do destinatário passa por cima de `0 dias`; o título encosta no X de fechar.
- Usuário percebe: Dá para ler para quem é o e-mail e há quantos dias está sem resposta.
- Evidência: `src/components/dashboard/AIFollowUpDialog.tsx:133`, `src/components/dashboard/AIFollowUpDialog.tsx:136`, `src/components/dashboard/AIFollowUpDialog.tsx:140`, `src/components/dashboard/AIFollowUpDialog.tsx:123` (1 modal, 3 campos)
- Mudança: Linha 133: `grid grid-cols-2 gap-4` → `grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4`; linha 142: `col-span-2` → `sm:col-span-2`; linhas 136 e 144: acrescentar `break-all` (e-mail) e `break-words` (assunto); linha 123: acrescentar `pr-8 text-left`.
- Arquivos: src/components/dashboard/AIFollowUpDialog.tsx
- Aceite: Em 375 px, com e-mail de 80 caracteres, nenhum texto do bloco cruza outro e `scrollWidth` do modal = `clientWidth`
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E010 — Empilhar título e botões no celular em Engajamento, Perfis e Relatórios

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Em 5 telas o título e os botões dividem a mesma linha sem quebra: em 375 px o título da Lista de exclusão vira 3 linhas, o subtítulo de Sequências vira 4 e a página rola de 161 a 188 px nas telas sem tabela.
- Usuário percebe: No celular o título fica em cima e os botões aparecem inteiros logo abaixo.
- Evidência: `src/components/dashboard/SequencesTab.tsx:134`, `src/components/dashboard/CampaignsTab.tsx:119`, `src/components/dashboard/ABTestingTab.tsx:193`, `src/components/dashboard/TemplatesTab.tsx:181`, `src/components/dashboard/UnsubscribeTab.tsx:138`, `src/pages/Roles.tsx:165`, `src/pages/Roles.tsx:171`, `src/pages/Roles.tsx:254`, `src/components/dashboard/ReportsTab.tsx:129`, `src/components/dashboard/ReportsTab.tsx:167`, `src/components/dashboard/ReportsTab.tsx:202`, `src/components/dashboard/ReportsTab.tsx:300` (5 telas; rolagem em 375: Sequências 161, Teste A/B 167, Modelos 178, Exclusão 188 px)
- Mudança: Nas 5 linhas: `flex items-center justify-between` → `flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`; no grupo de botões de Sequências (141) e Exclusão (146) acrescentar `flex-wrap`; o texto ao lado recebe `min-w-0`.
  - Mesmo padrão, mesma etapa:
    - Impedir que o cabeçalho e os cartões estourem no celular em Perfis: Com o NavigationHeader o botão entra em `actions`, que já quebra linha; na lista, bloco da pessoa com `min-w-0 flex-1` e texto `truncate`; selo e menu com `shrink-0`; cartões de total `p-4`.
    - Empilhar os cabeçalhos e o relatório no celular (Relatórios): Cabeçalhos dos 2 cards: `flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`, botão `w-full sm:w-auto`. Item do relatório: `flex-col` abaixo de `md`, nome `line-clamp-2` com o texto completo no `title`; "Gerar agora" vira ícone com `aria-label` abaixo de `sm`. Bloco de texto com `min-w-0`
- Arquivos: src/components/dashboard/{SequencesTab,CampaignsTab,ABTestingTab,TemplatesTab,UnsubscribeTab}.tsx, src/pages/Roles.tsx, src/components/dashboard/ReportsTab.tsx
- Aceite: Em 375 px, os botões do cabeçalho das 5 telas terminam antes de x = 375 e o título ocupa no máximo 2 linhas
  - Impedir que o cabeçalho e os cartões estourem no celular em Perfis: Em 375, scrollWidth da página = 375 e cada linha ≤ 64 px.
  - Empilhar os cabeçalhos e o relatório no celular (Relatórios): Em 375 px, `document.documentElement.scrollWidth` = 375 com dados normais e extremos; o nome ocupa no máximo 2 linhas
- Impacto: A · Esforço: M · Risco: B
- Depende de: E001
- Status: [ ]

#### E011 — Devolver cor às barras e fatias pretas do mapa por país (Geo Analytics)

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Em Geo Analytics, 3 das 4 fatias, todas as barras de "Cliques" e 2 dos 3 ícones do topo saem pretos, porque `--chart-2…5` e as classes `chart-2/3` não existem; no tema escuro as barras e os rótulos somem no fundo.
- Usuário percebe: Cada país ganha uma cor própria e o gráfico passa a ser legível também no tema escuro.
- Evidência: `src/components/dashboard/GeoAnalyticsTab.tsx:43`, `src/components/dashboard/GeoAnalyticsTab.tsx:289`, `src/components/dashboard/GeoAnalyticsTab.tsx:226`, `src/components/dashboard/GeoAnalyticsTab.tsx:240` (4 variáveis inexistentes, 4 classes sem efeito)
- Mudança: Criar `--chart-1` a `--chart-5` em `src/index.css`, no claro e no escuro (valores de primary, accent, success, warning e destructive). `COLORS` → `hsl(var(--chart-1))` a `hsl(var(--chart-5))`. Linha 283 → `hsl(var(--chart-1))`; linha 289 → `hsl(var(--chart-2))`. Caixas dos ícones: 226 `bg-chart-2/10` → `bg-accent/10`; 227 `text-chart-2` → `text-accent`; 240 `bg-chart-3/10` → `bg-success/10`; 241 `text-chart-3` → `text-success`
- Arquivos: src/index.css, src/components/dashboard/GeoAnalyticsTab.tsx
- Aceite: `grep -nE "(bg|text)-chart-" src/components/dashboard/GeoAnalyticsTab.tsx` = 0; no claro e no escuro nenhum `path` ou `rect` de `.recharts-pie, .recharts-bar` tem `fill` calculado `rgb(0, 0, 0)`
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E012 — Alinhar os números da tabela de regiões ao cabeçalho certo (Geo Analytics)

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: As linhas do corpo não seguem as colunas do cabeçalho: em 1366 px "Aberturas" está em x≈953 e o valor 45 em x≈614, e cada país começa em um x diferente, porque um `<div>` do `Collapsible` envolve as `<tr>`.
- Usuário percebe: O número de aberturas fica embaixo da palavra "Aberturas", em todas as linhas.
- Evidência: `src/components/dashboard/GeoAnalyticsTab.tsx:86`, `src/components/dashboard/GeoAnalyticsTab.tsx:124`, `src/components/dashboard/GeoAnalyticsTab.tsx:104`, `src/components/dashboard/GeoAnalyticsTab.tsx:353` (4 de 4 linhas desalinhadas)
- Mudança: Em `CountryRow`: trocar `<Collapsible>` por fragmento `<>…</>`; o `Button` da linha 90 passa a ter `onClick={() => setIsOpen(!isOpen)}`, `aria-expanded={isOpen}` e `className="h-8 px-2 justify-start"` (sem `h-auto p-0`), com `gap-2` no lugar de `mr-2`/`ml-2`; as linhas de cidade renderizam com `{isOpen && country.cities.map(...)}` como `TableRow` irmãs. Aberturas, Cliques e Total: `TableHead` e `TableCell` com `text-right tabular-nums`, sem os ícones `Eye` e `MousePointerClick` repetidos em cada linha. Remover o import de `Collapsible`
- Arquivos: src/components/dashboard/GeoAnalyticsTab.tsx
- Aceite: `grep -n "Collapsible" src/components/dashboard/GeoAnalyticsTab.tsx` = 0; para cada coluna, a borda direita de `th` e `td` difere no máximo 1 px; clicar no país mostra as cidades nas mesmas colunas
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E013 — Impedir que título longo alargue o histórico de notificações

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Com título comprido, o histórico estoura 771 px para o lado em 1366 e 1474 px em 375: os botões "Marcar todas como lidas" e "Limpar" e as ações de cada item somem da tela.
- Usuário percebe: Mesmo com assunto grande, os botões continuam à vista e o título termina em reticências.
- Evidência: `src/components/dashboard/NotificationHistoryTab.tsx:400`, `src/components/dashboard/NotificationHistoryTab.tsx:109`, `src/components/dashboard/NotificationHistoryTab.tsx:106`
- Mudança: Trocar `<ScrollArea className="h-[500px] pr-4">` por `<div>` comum (a área interna do Radix usa display:table e anula o `truncate`); no item manter `min-w-0 flex-1` e `truncate` e acrescentar `title={notification.title}` no título.
- Arquivos: src/components/dashboard/NotificationHistoryTab.tsx
- Aceite: Com o título de 90+ caracteres da massa "extreme", document.documentElement.scrollWidth <= innerWidth em 1366 e em 375, e os 2 botões do cabeçalho ficam visíveis; `grep -c ScrollArea src/components/dashboard/NotificationHistoryTab.tsx` = 0.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E001
- Status: [ ]

#### E014 — Impedir que o logo do cabeçalho público seja esmagado no celular

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Em 375 px o logo de 40 px aparece com 1 px de largura (medido: 1×40), vira um risco azul, e o lema quebra em 2 linhas, levando o cabeçalho de 84 para 99 px. A produção mostra o mesmo.
- Usuário percebe: A marca volta a aparecer inteira no celular, na página inicial e na de privacidade.
- Evidência: `src/components/landing/HeaderSection.tsx:13`, `src/components/landing/HeaderSection.tsx:21`, `src/components/landing/HeaderSection.tsx:25`, `src/components/landing/HeaderSection.tsx:31`, `src/components/landing/HeaderSection.tsx:56` (2 rotas (/ e /privacy))
- Mudança: Linha 13: `px-6` → `px-4 sm:px-6`. Linha 16: `gap-3` → `gap-2 sm:gap-3`. Linha 21: `group relative` → `group relative shrink-0`. Linha 30: `text-2xl` → `text-xl sm:text-2xl`. Linha 31: `text-[10px]` → `hidden text-xs sm:block`. Linha 56: `ml-1 h-4 w-4 sm:ml-2` → `ml-2 hidden h-4 w-4 sm:block`.
- Arquivos: src/components/landing/HeaderSection.tsx
- Aceite: Em 375×812, em / e /privacy, `document.querySelector('header img').getBoundingClientRect().width` = 40, altura do header menor que 80 px e scrollWidth da página = 375.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E015 — Mostrar inteiros o selo e a hora em Atividade em Tempo Real

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Em 1366 e 375 o selo do evento e a hora ficam cortados na borda direita: o conteúdo do ScrollArea cresce com o e-mail mais longo e o `truncate` não age.
- Usuário percebe: Dá para ver o que aconteceu e quando em cada linha da lista.
- Evidência: `src/components/dashboard/home/RealtimeEvents.tsx:57`, `src/components/dashboard/home/RealtimeEvents.tsx:76`, `src/components/dashboard/DashboardHome.tsx:391`
- Mudança: Trocar `<ScrollArea className="h-[320px]">` por `<div className="max-h-[320px] overflow-y-auto" tabIndex={0} role="region" aria-label="Últimos eventos">`; círculo do ícone ganha `shrink-0`; coluna do selo `flex flex-col items-end gap-1` → `flex shrink-0 flex-col items-end gap-1 whitespace-nowrap`; linha `xl:gap-4 xl:p-4` sai, fica `gap-3 p-3`.
- Arquivos: src/components/dashboard/home/RealtimeEvents.tsx
- Aceite: Em 375, 1366 e 1920 o selo e a hora de todas as linhas têm right <= right do card; e-mail de 80 caracteres termina em reticências; axe `scrollable-region-focusable` = 0 nessa lista
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E016 — Parar de deformar chaves, caixas e links no toque

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: No celular, `min-height/min-width: 44px` em todo `button`, `a` e checkbox deforma o desenho: a chave liga/desliga (24 px) vira um bloco de 44 px e o link em texto ganha altura de botão.
- Usuário percebe: No celular, as chaves e caixas voltam ao formato normal, sem ficar difíceis de tocar.
- Evidência: `src/styles/accessibility.css:99`, `src/styles/accessibility.css:105`, `src/styles/accessibility.css:112` (telas medidas com chave de 44 px no toque: relatórios (12), recursos em teste (13), chaves de API (12), notificações no navegador (7), ajustes (8))
- Mudança: Trocar a regra por área invisível: `button, [role=button] { position: relative }` com `::after { inset: 50% auto auto 50%; width: max(100%, 44px); height: max(100%, 44px); translate: -50% -50% }`, excluindo `[role=switch]`, `[role=checkbox]`, `[role=radio]` da altura mínima e `a` dentro de `p, li, td`. Remover o `padding` de `nav a, nav button`
- Arquivos: src/styles/accessibility.css
- Aceite: Em 375 px com toque, `[role=switch]` mede 44×24 (tamanho do componente) e o alvo efetivo dos botões é ≥ 44 px
- Impacto: A · Esforço: M · Risco: M
- Depende de: —
- Status: [ ]

#### E017 — Impedir que e-mail, origem e motivo longos estourem a Lista de exclusão

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: E-mail e selo de origem dividem a linha sem limite: no cenário extremo o selo vira uma bolha de 180 px de altura com texto cortado, a página rola 33 px em 1366 e 736 px em 375.
- Usuário percebe: Cada endereço bloqueado ocupa uma linha arrumada e o botão de remover fica sempre no lugar.
- Evidência: `src/components/dashboard/UnsubscribeTab.tsx:283`, `src/components/dashboard/UnsubscribeTab.tsx:285`, `src/components/dashboard/UnsubscribeTab.tsx:286`, `src/components/dashboard/UnsubscribeTab.tsx:296` (33 px (1366) e 736 px (375) de sobra)
- Mudança: Linha 283: `flex-1` → `min-w-0 flex-1`; 285: `font-medium` → `truncate text-sm font-medium` com `title={item.email}`; 286: selo com `shrink-0 max-w-40 truncate`; 291: data com `shrink-0`; 296: motivo com `truncate` e `title={item.reason}`; botão da linha 299 com `shrink-0`.
- Arquivos: src/components/dashboard/UnsubscribeTab.tsx
- Aceite: Com e-mail de 80 e motivo de 200 caracteres, todas as linhas medem a mesma altura (≤ 60 px) e a página não rola para o lado em 1366 nem em 375
- Impacto: A · Esforço: P · Risco: B
- Depende de: E001
- Status: [ ]

#### E018 — Separar título, selo e ações dos cards de Teste A/B, Modelos e Sequências

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: O título não tem limite nem espaço reservado: em 375 px `Em Execução` quebra dentro do selo, em 1366 com nome longo o selo cola no botão `Pausar`, e em Sequências o nome encosta em `Ativa`.
- Usuário percebe: Nome, situação e botões do card não se atropelam mais.
- Evidência: `src/components/dashboard/ABTestingTab.tsx:419`, `src/components/dashboard/ABTestingTab.tsx:421`, `src/components/dashboard/TemplatesTab.tsx:292`, `src/components/dashboard/TemplatesTab.tsx:294`, `src/components/dashboard/sequences/SequenceCard.tsx:77` (3 cards)
- Mudança: Teste A/B 419 e Modelos 292: `flex items-start justify-between` → `flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between`; Sequências 77: acrescentar `gap-3`. Nos 3: bloco do título com `min-w-0 flex-1` (AB 420, Modelos 293, Sequências 78), nome com `line-clamp-2` e `title`, selo com `shrink-0 whitespace-nowrap`, grupo de botões com `shrink-0`; linha do nome com `flex-wrap`.
- Arquivos: src/components/dashboard/{ABTestingTab,TemplatesTab}.tsx, src/components/dashboard/sequences/SequenceCard.tsx
- Aceite: Com nome de 100 caracteres em 375 e 1366 px, distância entre selo e botão ≥ 8 px e altura do selo ≤ 24 px
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E019 — Fazer o radar de desempenho mostrar as duas séries (Benchmark)

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: O "Radar de Performance" aparece como um hexágono cinza sólido que cobre as séries "Você" e "Média do Setor", nos três tamanhos e nos dois temas: `className="fill-muted-foreground"` do eixo vence o `fill="none"` do polígono da biblioteca; a escala ainda estoura de 100 para 600.
- Usuário percebe: O gráfico deixa de ser um bloco cinza e passa a comparar a pessoa com o setor.
- Evidência: `src/components/dashboard/BenchmarkReportsTab.tsx:329`, `src/components/dashboard/BenchmarkReportsTab.tsx:335`, `src/components/dashboard/BenchmarkReportsTab.tsx:334`, `src/components/dashboard/BenchmarkReportsTab.tsx:130` (2 eixos)
- Mudança: Remover `className` de `PolarAngleAxis` (329) e `PolarRadiusAxis` (335) e usar `tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }}`; em `PolarRadiusAxis` `tick={false}` e `axisLine={false}`. Em `radarData`, para as métricas inversas (devolução, rejeição, tempo) usar `topPerformers / valor * 100`, e limitar `you` e `industry` com `Math.min(100, …)`. Séries: `hsl(var(--primary))` e `hsl(var(--muted-foreground))`
- Arquivos: src/components/dashboard/BenchmarkReportsTab.tsx
- Aceite: O polígono `.recharts-polar-angle-axis > polygon` tem `fill` calculado `none`; as duas `.recharts-radar-polygon` ficam visíveis; nenhum valor de `radarData` passa de 100
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E020 — Cortar domínio longo no cartão de alerta para não empurrar os botões

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: A linha do alerta não encolhe: com domínio de 65 letras a tela passa 73 px da largura em 1366 e corta "Verificar Agora"; em 375, com dado normal, a linha força 709 px de largura.
- Usuário percebe: O botão "Resolver" aparece sempre, inclusive no celular.
- Evidência: `src/components/dashboard/BounceAlertsTab.tsx:193`, `src/components/dashboard/BounceAlertsTab.tsx:215`, `src/components/dashboard/BounceAlertsTab.tsx:245`, `src/components/dashboard/BounceAlertsTab.tsx:60`
- Mudança: Linha 193: `flex items-center justify-between` → `flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`; bloco esquerdo (197) e a div de texto (213) ganham `min-w-0`; domínio (215) ganha `truncate` + `title={alert.domain}`; selos ganham `shrink-0`; ações (245) ganham `shrink-0 self-end sm:self-auto`. Cabeçalho (60): `flex flex-wrap items-center justify-between gap-3`.
- Arquivos: src/components/dashboard/BounceAlertsTab.tsx
- Aceite: Com a massa "extreme", scrollWidth <= innerWidth em 1366 e 375 e o botão "Resolver" inteiro dentro da tela.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E001
- Status: [ ]

#### E021 — Corrigir as letras quebradas na tela de assinatura

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Dois textos perderam o acento e mostram "?": "A assinatura ? vinculada a este e-mail" (sempre visível) e "? necessário concordar com os termos para assinar." (ao tentar assinar sem marcar).
- Usuário percebe: O cliente que recebe o contrato lê um texto correto no momento em que mais precisa confiar na página.
- Evidência: `src/pages/SignDocument.tsx:132`, `src/pages/SignDocument.tsx:272` (2 textos)
- Mudança: Linha 132: `'? necessário concordar com os termos para assinar.'` → `'Marque a caixa acima para confirmar que você leu e concorda.'`. Linha 272: `A assinatura ? vinculada` → `A assinatura é vinculada`.
- Arquivos: src/pages/SignDocument.tsx
- Aceite: `grep -nE "'\? |assinatura \? " src/pages/SignDocument.tsx` = 0 resultados.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E022 — Trocar os "?" soltos dos textos de assinatura pelo separador certo

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Na tela aparece "1 de 1 assinaram ? criada há 2 horas ? expira cerca de 5 horas": o separador virou "?" e falta "em".
- Usuário percebe: O texto deixa de parecer defeito do sistema.
- Evidência: `src/features/signatures/components/SignatureStatusList.tsx:65`, `src/features/signatures/components/SignatureStatusList.tsx:71`, `src/features/signatures/components/SignatureRequestDialog.tsx:161` (3 "?" em 2 arquivos)
- Mudança: SignatureStatusList 65: `assinaram ? criada` → `{signedCount} de {n} {n === 1 ? "assinou" : "assinaram"} · criada`. Linha 71: `' ? expira ' + formatDistanceToNow(data, { locale: ptBR })` → `' · expira ' + formatDistanceToNow(data, { locale: ptBR, addSuffix: true })` e só quando o status for `sent` ou `in_progress`. SignatureRequestDialog 161: ` ? o signatário` → `: o signatário`
- Arquivos: src/features/signatures/components/SignatureStatusList.tsx, src/features/signatures/components/SignatureRequestDialog.tsx
- Aceite: `grep -nE " \? (criada|expira|o signat)" src/features/signatures/components/SignatureStatusList.tsx src/features/signatures/components/SignatureRequestDialog.tsx` = 0; a tela mostra "expira em cerca de 5 horas"
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E023 — Impedir que os selos "Crescente/Decrescente" se sobreponham no celular (Tendências)

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Em 375 px os selos medem cerca de 92 a 107 px dentro de cartões de 87 px: cada um invade o cartão vizinho e o último passa da borda do card.
- Usuário percebe: No celular, cada selo fica dentro do próprio cartão.
- Evidência: `src/components/dashboard/TrendPredictionTab.tsx:115`, `src/components/dashboard/TrendPredictionTab.tsx:116`, `src/components/dashboard/TrendPredictionTab.tsx:41` (3 selos)
- Mudança: Linha 115 `grid grid-cols-3 gap-4` → `grid gap-2 sm:grid-cols-3 sm:gap-4`; cartões 116, 120 e 124 `p-4 text-center` → `flex items-center justify-between p-3 sm:block sm:p-4 sm:text-center`; o rótulo perde `mb-1` abaixo de `sm` (`sm:mb-1`)
- Arquivos: src/components/dashboard/TrendPredictionTab.tsx
- Aceite: Em 375 px, `right` de cada selo ≤ `right` do cartão que o contém, com dados crescentes e decrescentes
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E024 — Centralizar o campo do código na verificação em dois fatores

- Onda: 1 Quebras de design
- Tipo: Correção
- Problema: Ícone, título, texto e botões estão no centro, mas as 6 caixas do código (240 px) ficam coladas à esquerda de uma área de 398 px, com 158 px vazios à direita; em 375 px sobram 53 px.
- Usuário percebe: O campo que a pessoa precisa preencher fica no lugar para onde ela já está olhando.
- Evidência: `src/pages/MFAVerify.tsx:159`, `src/pages/MFAVerify.tsx:160` (1 tela, em 375, 1366 e 1920)
- Mudança: Linha 159: `<InputOTP maxLength={6} …>` recebe `containerClassName="justify-center"`. Linha 160: retirar `className="justify-center"` do InputOTPGroup, que não tem efeito porque o grupo tem a largura das caixas.
- Arquivos: src/pages/MFAVerify.tsx
- Aceite: Em 375 e 1366, a distância das caixas até a borda esquerda e até a direita do conteúdo do card difere em no máximo 1 px.
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

### Onda 2 — Fundação

#### E025 — Corrigir a escala de texto no Tailwind

- Onda: 2 Fundação
- Tipo: Ajuste
- Problema: A escala é geométrica (razão 1,25) e ficou pequena embaixo e gigante em cima: `text-xs` = 10,24 px, `text-sm` = 12,8 px, `text-2xl` = 31,2 px.
- Usuário percebe: O texto do dia a dia fica maior e os títulos param de gritar: menos esforço para ler, mais conteúdo na tela.
- Evidência: `tailwind.config.ts:32`, `tailwind.config.ts:33`, `tailwind.config.ts:37` (1.355 usos de classe em 12 tamanhos; 47% dos 8.080 textos renderizados abaixo de 12 px)
- Mudança: `fontSize` → xs `0.75rem/1rem`, sm `0.875rem/1.25rem`, base `1rem/1.5rem`, lg `1.125rem/1.625rem`, xl `1.25rem/1.75rem`, 2xl `1.5rem/2rem`, 3xl `2rem/2.25rem`, 4xl `2.5rem/1.1`, 5xl `3.5rem/1.05` e remover 6xl a 8xl com `theme.fontSize` no lugar de `extend`
- Arquivos: tailwind.config.ts
- Aceite: Build e, na aba Início, `getComputedStyle` de `.text-xs` = 12px, `.text-sm` = 14px, `.text-2xl` = 24px
- Impacto: A · Esforço: P · Risco: M
- Depende de: —
- Status: [ ]

#### E026 — Criar os tokens de cor de texto por estado

- Onda: 2 Fundação
- Tipo: Padronização
- Problema: Não existe token para texto verde, amarelo, vermelho ou azul sobre fundo claro; cada tela escolhe um tom e a maioria reprova: verde 2,31:1, amarelo 1,83:1, vermelho 3,78:1.
- Usuário percebe: Avisos, percentuais e selos coloridos ficam legíveis no claro e no escuro.
- Evidência: `src/index.css:75`, `src/index.css:78`, `src/index.css:184`, `tailwind.config.ts:86` (835 usos de paleta crua em 234 combinações)
- Mudança: Criar em `:root` e `.dark` `--primary-strong`, `--accent-strong`, `--success-strong`, `--warning-strong`, `--destructive-strong`, `--info`, `--info-foreground`, `--info-strong` com os valores do PADRAO-ALVO §4.1 e mapear cada um em `theme.extend.colors` (`success.strong` etc.)
- Arquivos: src/index.css, tailwind.config.ts
- Aceite: As classes `text-success-strong`, `text-warning-strong`, `text-destructive-strong` e `text-info-strong` geram cor com contraste ≥ 4,5:1 sobre `--card` nos dois temas (calcular por script)
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E027 — Ajustar a luminosidade de sucesso, alerta e erro para o texto em cima passar no contraste

- Onda: 2 Fundação
- Tipo: Ajuste
- Problema: Branco sobre `--success` dá 2,30:1, sobre `--warning` 2,13:1 e sobre `--destructive` 3,78:1; o mínimo é 4,5:1.
- Usuário percebe: Selo "Enviado", botão "Excluir" e avisos ficam nítidos, sem mudar de cor.
- Evidência: `src/index.css:72`, `src/index.css:75`, `src/index.css:79`, `src/index.css:184` (3 tokens no claro, 1 no escuro)
- Mudança: Claro: `--destructive: 0 72% 48%`, `--success: 142 72% 29%`, `--warning-foreground: 224 71% 4%`. Escuro: `--success: 152 76% 28%`. Atualizar os gradientes que repetem os valores (linhas 129 a 131)
- Arquivos: src/index.css
- Aceite: Contraste preenchimento × `-foreground` ≥ 4,5:1 nos 3 pares, nos 2 temas
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E028 — Escurecer o cinza de apoio e proibir cinza com opacidade

- Onda: 2 Fundação
- Tipo: Ajuste
- Problema: O cinza de apoio dá 4,39:1 sobre `muted` e chega a 1,67:1 quando recebe opacidade (`/40`, `/60`, `/70`).
- Usuário percebe: Datas, legendas e dicas deixam de sumir em monitor claro.
- Evidência: `src/index.css:67`, `src/components/dashboard/DashboardSidebar.tsx:513`, `src/pages/Auth.tsx:374` (742 usos do token; 36 telas com "colapsar" a 2,32:1)
- Mudança: `--muted-foreground: 220 9% 40%`; `text-muted-foreground/40|/50|/60|/70|/80` → `text-muted-foreground`
- Arquivos: src/index.css, `grep -rnE "text-muted-foreground/[0-9]+" src`
- Aceite: `grep -rnE "text-muted-foreground/[0-9]+" src --include=*.tsx` = 0
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E029 — Igualar as variáveis `--text-*` e os títulos globais aos papéis da escala

- Onda: 2 Fundação
- Tipo: Padronização
- Problema: A escala está escrita duas vezes (config e CSS) e o CSS dá a `h1`–`h4` 48,8 / 39 / 31,2 / 25 px em qualquer tela.
- Usuário percebe: Título sem classe deixa de nascer gigante.
- Evidência: `src/index.css:23`, `src/index.css:274`, `src/index.css:280`, `src/index.css:285`, `src/index.css:289` (9 variáveis duplicadas; 10 títulos `h3`/`h4` sem tamanho próprio herdam o valor global)
- Mudança: `--text-*` com os mesmos valores do config; h1 → `--text-2xl`/700, h2 → `--text-lg`/600, h3 → `--text-base`/600, h4 → `--text-sm`/600, `line-height` do papel
- Arquivos: src/index.css
- Aceite: `h1` sem classe mede 24px, `h2` 18px, `h3` 16px, `h4` 14px; `npx vitest run src/__tests__/design` passa
- Impacto: A · Esforço: P · Risco: M
- Depende de: E025
- Status: [ ]

#### E030 — Corrigir o azul primário do tema escuro

- Onda: 2 Fundação
- Tipo: Ajuste
- Problema: No escuro, branco sobre o azul primário dá 3,64:1 em botões, selos e no link de pular.
- Usuário percebe: No tema escuro, o texto do botão principal fica nítido.
- Evidência: `src/index.css:168`, `src/index.css:192`, `src/index.css:205` (353 textos em 55 rotas abaixo do mínimo no tema escuro)
- Mudança: `.dark --primary` e `--sidebar-primary`: `217 91% 60%` → `220 85% 54%`; texto e ícone azuis sobre fundo escuro passam a `text-primary-strong`; `--ring` mantém `217 91% 60%`
- Arquivos: src/index.css
- Aceite: axe `color-contrast` sem ocorrência em botão primário nas 55 rotas do tema escuro
- Impacto: A · Esforço: P · Risco: B
- Depende de: E026
- Status: [ ]

#### E031 — Dar contorno visível a campos e caixas de seleção

- Onda: 2 Fundação
- Tipo: Ajuste
- Problema: A borda dos campos tem 1,24:1 contra o card branco; o mínimo para borda de controle é 3:1.
- Usuário percebe: Dá para ver onde começa e termina cada campo, sem precisar clicar para descobrir.
- Evidência: `src/index.css:82`, `src/index.css:191` (122 `Input`, 43 `Select`, 23 `Textarea`, 8 `Checkbox`)
- Mudança: `--input`: claro `220 9% 55%`, escuro `225 20% 44%`; `--border` fica como está (divisória). Botão `outline` passa a usar `border-border`
- Arquivos: src/index.css, src/components/ui/button.tsx
- Aceite: Contraste `--input` × `--card` ≥ 3:1 nos dois temas (script)
- Impacto: M · Esforço: P · Risco: M
- Depende de: —
- Status: [ ]

#### E032 — Reduzir para 4 raios e 3 sombras nomeados

- Onda: 2 Fundação
- Tipo: Padronização
- Problema: Há 17 formas de raio e 12 de sombra em uso; `rounded-xl` e `rounded-lg` dão os mesmos 12 px.
- Usuário percebe: Cards, campos e janelas passam a parecer do mesmo sistema.
- Evidência: `tailwind.config.ts:127`, `src/index.css:143`, `src/components/onboarding/wizard-steps.tsx:141` (602 raios, 88 sombras; `--elevation-*` com 0 usos)
- Mudança: Em `theme` (não `extend`): `borderRadius` = none, sm 8, md 10, lg 12, full; `boxShadow` = none, sm, md, lg (das variáveis `--shadow-*`), glow, glow-lg. Trocar `rounded` → `rounded-sm`, `rounded-xl/2xl/3xl` → `rounded-lg`, `shadow-xl/2xl` → `shadow-lg`. Remover `--elevation-*` e as asserções dele em `design-tokens.test.ts`
- Arquivos: tailwind.config.ts, src/index.css, src/**tests**/design/design-tokens.test.ts e os arquivos de `grep -rlE "rounded-(xl|2xl|3xl)|shadow-(xl|2xl)" src`
- Aceite: `grep -rnE "rounded-(xl|2xl|3xl)|shadow-(xl|2xl)" src --include=*.tsx` = 0
- Impacto: M · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E033 — Unificar duração e curva das animações das telas de trabalho e dos gráficos

- Onda: 2 Fundação
- Tipo: Padronização
- Problema: 4 durações em classe, 17 no `framer-motion` (até 2 s) e 4 curvas diferentes; `duration-400` nem existe no Tailwind.
- Usuário percebe: A interface responde no mesmo ritmo em todo lugar e parece mais rápida.
- Evidência: `tailwind.config.ts:203`, `src/index.css:522`, `src/styles/motion-presets.ts:4`, `src/components/dashboard/RealtimeAnalyticsTab.tsx:330`, `src/components/dashboard/TrendPredictionTab.tsx:177`, `src/components/dashboard/GeoAnalyticsTab.tsx:308`, `src/components/dashboard/SmartSegmentationTab.tsx:243`, `src/components/dashboard/TrackingMonthlyChart.tsx:81` (54 classes de duração, 81 durações no framer)
- Mudança: `transitionDuration`: fast 150, DEFAULT 200, slow 250; `transitionTimingFunction.DEFAULT` = `cubic-bezier(0.16,1,0.3,1)`. Reescrever `motion-presets.ts` (`fade`, `fadeUp`, `scale`, 0,2 s) e importar dele em src/components/dashboard, src/features e src/pages de trabalho no lugar de `transition={{…}}` solto; `duration-300/500` → `duration-200`
  - Mesmo padrão, mesma etapa:
    - Encurtar a animação de entrada dos gráficos: Criar em `src/components/ui/chart.tsx` `export const CHART_MOTION = { animationBegin: 0, animationDuration: 200, animationEasing: "ease-out" } as const` e aplicar `{...CHART_MOTION}` em todo `Area`, `Bar`, `Line`, `Pie` e `Radar`; com `useReducedMotion()` verdadeiro, `isAnimationActive={false}`
- Arquivos: tailwind.config.ts, src/styles/motion-presets.ts, src/index.css, src/components/ui/chart.tsx
- Aceite: `grep -rnE "duration-(300|400|500|1000)" src/components/dashboard src/components/ui src/features` = 0
  - Encurtar a animação de entrada dos gráficos: Todo `<Area|Bar|Line|Pie|Radar ` em `src/components` recebe `CHART_MOTION`; 300 ms após os dados chegarem o gráfico está completo
- Impacto: M · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E034 — Fixar a grade de 4 px no Tailwind e limpar os passos soltos

- Onda: 2 Fundação
- Tipo: Padronização
- Problema: 23 passos de espaçamento em uso; 6% dos 3.341 usos com valor ficam fora da escala combinada (6, 10, 20, 36, 40 px…).
- Usuário percebe: Alinhamentos e respiros ficam iguais entre as telas.
- Evidência: `src/index.css:147`, `src/pages/Settings.tsx:890` (104 usos de `1.5`, 33 de `10`, 18 de `2.5`, 15 de `5`, 21 de outros)
- Mudança: Aplicar a tabela "Espaço" do PADRAO-ALVO §12 por busca e troca em `p|m|gap|space` de telas de trabalho; `0.5` só em badge e tecla. Medidas de altura e largura ficam fora
- Arquivos: `grep -rlE "\b(p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|space-x|space-y)-(1\.5|2\.5|3\.5|5|7|9|10|14|20|28)\b" src/components/dashboard src/features src/pages`
- Aceite: O mesmo grep nas pastas de trabalho = 0
- Impacto: M · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E035 — Nomear as camadas de sobreposição

- Onda: 2 Fundação
- Tipo: Padronização
- Problema: 7 valores de `z-index`, com cabeçalho e linhas internas empatados em 10 e três coisas diferentes disputando `z-[100]`.
- Usuário percebe: Menu, aviso e janela aparecem sempre na frente do que devem.
- Evidência: `src/components/ui/toast.tsx:22`, `src/components/onboarding/OnboardingWizard.tsx:131`, `src/components/dashboard/DashboardLayout.tsx:311`, `src/pages/Index.tsx:54` (45 usos em 7 valores)
- Mudança: `theme.zIndex`: 0, auto, sticky 10, header 20, nav 30, overlay 50, toast 60, skip 70; trocar `z-10/20/40/50/[60]/[100]/[1]` pelo nome da função
- Arquivos: tailwind.config.ts, `grep -rlE "\bz-(\[|[0-9])" src`
- Aceite: `grep -rnE "\bz-(\[|[1-9])" src --include=*.tsx` = 0
- Impacto: M · Esforço: M · Risco: M
- Depende de: —
- Status: [ ]

### Onda 3 — Fontes e proporções globais

#### E036 — Padronizar o título de card em 16 px

- Onda: 3 Fontes e proporções globais
- Tipo: Ajuste
- Problema: `CardTitle` nasce com `text-2xl` (31,2 px), maior que o título da página (25 px); 102 cards usam o padrão.
- Usuário percebe: O nome do bloco deixa de competir com o dado: cabe em uma linha e sobra tela para a informação.
- Evidência: `src/components/ui/card.tsx:27` (102 de 165 títulos de card)
- Mudança: `text-2xl font-semibold leading-none tracking-tight` → `text-base font-semibold leading-6`; apagar as classes de tamanho dos outros 63 que ficam redundantes ou divergentes (`text-base` 38, `text-sm` 12, `text-lg` 6, `text-2xl` 5, `text-xl` 2)
- Arquivos: src/components/ui/card.tsx, `grep -rnE "<CardTitle[^>]*text-(sm|base|lg|xl|2xl)" src`
- Aceite: `grep -rnE "<CardTitle[^>]*text-(xs|sm|base|lg|xl|2xl)" src --include=*.tsx` = 0
- Impacto: A · Esforço: M · Risco: B
- Depende de: E025
- Status: [ ]

#### E037 — Deixar um único título de página por tela

- Onda: 3 Fontes e proporções globais
- Tipo: Correção
- Problema: O nome da tela aparece no cabeçalho e de novo no conteúdo; em Histórico e Segurança há dois H1, o segundo com 39 px, maior que o primeiro.
- Usuário percebe: A pessoa vê o nome da tela uma vez, no mesmo lugar, e o conteúdo sobe.
- Evidência: `src/components/dashboard/DashboardLayout.tsx:318`, `src/pages/TrackingAnalytics.tsx:121`, `src/pages/AuditLogs.tsx:104` (19 `h2` com `text-2xl` dentro de abas)
- Mudança: Cabeçalho do shell: `text-xl md:text-2xl font-bold`. Nas abas, remover o título que repete o nome e manter a descrição em `text-sm text-muted-foreground` com as ações à direita. `TrackingAnalytics` e `AuditLogs` recebem `hideTitle` quando abertos como aba
- Arquivos: src/components/dashboard/DashboardLayout.tsx, src/components/dashboard/*Tab.tsx, src/pages/TrackingAnalytics.tsx, src/pages/AuditLogs.tsx
- Aceite: Em cada uma das 36 abas, `document.querySelectorAll("h1").length` = 1 e nenhum `h2` repete o texto do H1
- Impacto: A · Esforço: M · Risco: B
- Depende de: E025
- Status: [ ]

#### E038 — Limitar os números de destaque a 24 px nas grades de KPI

- Onda: 3 Fontes e proporções globais
- Tipo: Ajuste
- Problema: Números de KPI vão de 31,2 a 48,8 px em telas de trabalho, com 39 px na Início, Agendamento, Geo e Entregabilidade.
- Usuário percebe: Os números continuam em destaque, mas todos cabem lado a lado e sobra lugar para a lista.
- Evidência: `src/components/dashboard/BenchmarkReportsTab.tsx:201`, `src/components/dashboard/EmailSchedulingTab.tsx:311`, `src/components/dashboard/GeoAnalyticsTab.tsx:210`, `src/components/dashboard/DeliverabilityTab.tsx:158` (16 `text-3xl` e 15 `text-4xl` em `src/`)
- Mudança: Número de KPI → `text-2xl font-bold tabular-nums`, sem `sm:text-3xl`; `text-3xl` só no indicador único de Entregabilidade (nota de reputação) e de Benchmark (nota geral)
- Arquivos: src/components/dashboard/{BenchmarkReportsTab,EmailSchedulingTab,GeoAnalyticsTab,DeliverabilityTab}.tsx, src/components/dashboard/home/MetricCard.tsx, src/pages/TrackingAnalytics.tsx
- Aceite: Em 1366 px, nenhum texto acima de 32 px nas rotas de trabalho e no máximo 1 acima de 24 px por tela
- Impacto: A · Esforço: M · Risco: B
- Depende de: E025
- Status: [ ]

#### E039 — Trocar os textos de 9, 10 e 11 px por 12 px

- Onda: 3 Fontes e proporções globais
- Tipo: Ajuste
- Problema: 54 textos têm tamanho fixo abaixo do mínimo de 12 px: selos do menu, teclas de atalho, metadados de segurança.
- Usuário percebe: Fim da letra miúda em menu, selo e legenda.
- Evidência: `src/components/dashboard/DashboardLayout.tsx:334`, `src/components/dashboard/DashboardSidebar.tsx:160`, `src/features/security/components/MFASettingsPanel.tsx:467` (`text-[10px]` 45, `text-[11px]` 6, `text-[9px]` 3)
- Mudança: `text-[9px]`, `text-[10px]`, `text-[11px]` → `text-xs`; `text-[0.8rem]` → `text-sm`; conferir se o selo do menu continua em 1 linha
- Arquivos: `grep -rlE "text-\[[0-9.]+(px|rem)\]" src`
- Aceite: `grep -rnE "text-\[[0-9.]+(px|rem)\]" src --include=*.tsx` = 0
- Impacto: A · Esforço: P · Risco: B
- Depende de: E025
- Status: [ ]

#### E040 — Levar os ícones ao lado de texto para 16 px

- Onda: 3 Fontes e proporções globais
- Tipo: Padronização
- Problema: 178 ícones têm 12 ou 14 px ao lado de texto, menores que a letra depois da correção da escala, em 23 tamanhos quadrados distintos.
- Usuário percebe: Ícones ficam reconhecíveis e alinhados com o texto.
- Evidência: `src/components/dashboard/NotificationCenter.tsx:373`, `src/components/dashboard/TrackingDetailSheet.tsx:99` (`h-3 w-3` 144, `h-3.5 w-3.5` 34; 1.286 no total)
- Mudança: `h-3 w-3` e `h-3.5 w-3.5` em ícone lucide → `h-4 w-4`; em título e menu `h-5 w-5`; ponto de status `h-2 w-2` fica
- Arquivos: `grep -rlE "h-3(\.5)? w-3(\.5)?" src/components src/features src/pages`
- Aceite: `grep -rnE "h-3(\.5)? w-3(\.5)?" src --include=*.tsx` só devolve elementos que não são ícone lucide
- Impacto: M · Esforço: M · Risco: B
- Depende de: E025
- Status: [ ]

#### E041 — Padronizar a letra dos gráficos em 12 px

- Onda: 3 Fontes e proporções globais
- Tipo: Padronização
- Problema: Os gráficos usam 10, 11, 12 e 16 px definidos à mão em cada tela; a legenda sai em 16 px, maior que o título corrigido.
- Usuário percebe: Eixos e legendas ficam legíveis e do mesmo tamanho em todos os gráficos.
- Evidência: `src/components/dashboard/BenchmarkReportsTab.tsx:330`, `src/components/dashboard/TrendPredictionTab.tsx:161`, `src/components/admin/IndexUsageDashboard.tsx:198` (26 `fontSize` soltos em 4 valores)
- Mudança: Criar em `src/components/ui/chart.tsx` as constantes `CHART_TICK = { fontSize: 12, fill: "hsl(var(--muted-foreground))" }`, `CHART_TOOLTIP` e `CHART_LEGEND` e usá-las em todo `XAxis`, `YAxis`, `Tooltip` e `Legend`
- Arquivos: src/components/ui/chart.tsx, `grep -rl "from .recharts." src`
- Aceite: `grep -rnE "fontSize: ?.?1[01]|fontSize: ?.?12px" src --include=*.tsx` = 0
- Impacto: M · Esforço: M · Risco: B
- Depende de: E025
- Status: [ ]

### Onda 4 — Componentes base

#### E042 — Trocar o realce roxo sólido dos botões por cinza

- Onda: 4 Componentes base
- Tipo: Correção
- Problema: Passar o mouse em botão `outline` ou `ghost` pinta o fundo de roxo sólido (accent 262 83% 58%) com texto branco: 219 botões secundários ficam mais fortes que o primário azul.
- Usuário percebe: O botão secundário continua discreto ao passar o mouse e o ícone vermelho de excluir não some no roxo.
- Evidência: `src/components/ui/button.tsx:14`, `src/components/ui/button.tsx:16`, `src/components/ui/toggle.tsx:8` (140 outline + 79 ghost = 219 botões)
- Mudança: `hover:bg-accent hover:text-accent-foreground` → `hover:bg-muted hover:text-foreground` nas variantes outline e ghost de button.tsx.
- Arquivos: src/components/ui/button.tsx
- Aceite: `grep -c "hover:bg-accent" src/components/ui/button.tsx` dá 0; ao passar o mouse em "Atualizar" o fundo é igual a hsl(var(--muted)).
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E043 — Dar ao botão pequeno a altura de 32 px

- Onda: 4 Componentes base
- Tipo: Correção
- Problema: `size="sm"` tem h-10, a mesma altura do padrão (40 px): 138 botões pedem o tamanho pequeno e não o recebem; `icon-sm` tem 36 px.
- Usuário percebe: Ações dentro de tabelas e cards deixam de competir com a ação principal e as linhas ficam mais baixas.
- Evidência: `src/components/ui/button.tsx:21`, `src/components/ui/button.tsx:24` (138 usos de size="sm" em 350 botões; `icon-sm` 36 px)
- Mudança: `sm: h-10 rounded-md px-3` → `h-8 px-3`; `icon-sm: h-9 w-9` → `h-8 w-8`; `lg` fica em h-12 (vitrine). No toque a área de 44 px vem do pseudo-elemento global. Botão `sm` na mesma linha de um campo h-10 (barra de filtro ou cabeçalho) passa a `size="default"`.
- Arquivos: src/components/ui/button.tsx e os usos de size="sm" ao lado de Input ou SelectTrigger
- Aceite: No navegador, `getBoundingClientRect().height` = 32 em botão size="sm" e 40 no padrão; `grep -nE "sm: .h-10|h-9 w-9" src/components/ui/button.tsx` dá 0.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E016
- Status: [ ]

#### E044 — Reduzir a altura das linhas de tabela

- Onda: 4 Componentes base
- Tipo: Ajuste
- Problema: A célula tem `p-4` e o cabeçalho 48 px: a linha mede 73 px na captura de API & Zapier e a 1366×768 aparecem de 3 a 8 linhas.
- Usuário percebe: Mais registros por tela, sem rolar.
- Evidência: `src/components/ui/table.tsx:76`, `src/components/ui/table.tsx:63` (42 tabelas em 31 arquivos; linha 73 px → alvo 44 px)
- Mudança: TableCell `p-4` → `px-3 py-2`; TableHead `h-12 px-4` → `h-10 px-3 text-xs`; botões e chave dentro da linha usam `size="icon-sm"` (32 px); botão "ver" e afins mantêm vão de 4 px.
- Arquivos: src/components/ui/table.tsx
- Aceite: Em `/dashboard?tab=api-keys` a 1366×768 a linha de 1 linha mede ≤ 48 px e aparecem ao menos 8 linhas.
- Impacto: A · Esforço: P · Risco: M
- Depende de: E043
- Status: [ ]

#### E045 — Dar ao botão um estado de carregamento próprio

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: NÃO VERIFICADO VISUALMENTE: o Button não tem `loading`: cada tela monta o seu e, dos 97 botões que se desativam durante o envio, 43 não mostram ícone girando e 26 não mudam nada além de esmaecer.
- Usuário percebe: Quem clica em salvar vê na hora que o pedido está em andamento e não clica de novo.
- Evidência: `src/components/ui/button.tsx:35`, `src/components/dashboard/TemplatesTab.tsx:337`, `src/components/dashboard/CampaignsTab.tsx:382`, `src/components/dashboard/PollsTab.tsx:124`, `src/pages/Settings.tsx:838` (97 botões com pendência em 61 arquivos; 43 sem ícone girando em 31 arquivos)
- Mudança: Em button.tsx criar `loading?: boolean` e `loadingText?: string`: com loading, `disabled`, `aria-busy="true"`, `<Loader2 className="animate-spin" />` no lugar do primeiro ícone e texto no gerúndio ("Salvando…"), com a largura mantida por `min-w` medido antes. Migrar primeiro os 43 sem ícone, depois os que montam `Loader2` à mão. Com `asChild` o loading é ignorado.
- Arquivos: src/components/ui/button.tsx e os 61 arquivos com `disabled={…isPending}` em Button
- Aceite: `grep -c "loading" src/components/ui/button.tsx` ≥ 3; varredura de Button com `isPending` em `disabled` sem `loading=` dá 0; a largura do botão não muda ao enviar.
- Impacto: A · Esforço: G · Risco: B
- Depende de: —
- Status: [ ]

#### E046 — Corrigir o vão duplo entre ícone e texto do botão

- Onda: 4 Componentes base
- Tipo: Correção
- Problema: O botão já separa ícone e texto em 8 px (`gap-2`), mas 137 botões somam `mr-2` no ícone: o vão medido na captura é 16 px, o dobro do "+ Novo" do cabeçalho.
- Usuário percebe: Ícone e texto do botão passam a ser lidos juntos, com o mesmo vão em todo o sistema.
- Evidência: `src/components/ui/button.tsx:8`, `src/components/dashboard/CampaignsTab.tsx:133`, `src/components/dashboard/DeliverabilityTab.tsx:111`, `src/components/dashboard/ApiKeysTab.tsx:171`, `src/components/dashboard/ReportsTab.tsx:218`, `src/components/dashboard/PollsTab.tsx:117`, `src/components/dashboard/ABTestingTab.tsx:206`, `src/components/dashboard/UnsubscribeTab.tsx:150`, `src/components/dashboard/CampaignsTab.tsx:134`, `src/components/dashboard/WebhookTab.tsx:276`, `src/components/dashboard/CustomDomainsTab.tsx:436`, `src/pages/Roles.tsx:172`, `src/pages/AdminObservability.tsx:202`, `src/pages/Settings.tsx:756` (137 botões em 67 arquivos)
- Mudança: Na base do botão (linha 8 de `button.tsx`), ao lado de `[&_svg]:size-4`, acrescentar `[&_svg]:mr-0`: o vão passa a vir só do `gap-2` e nenhuma tela precisa mudar. Ícone fora de Button (menu, selo, aba) não muda.
- Arquivos: src/components/ui/button.tsx
- Aceite: A distância medida entre a borda do ícone e o início do texto é 8 px em "Nova Campanha", "Gerar nova chave" e "Copiar link"
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E047 — Trocar a caixa de seleção redonda por quadrada

- Onda: 4 Componentes base
- Tipo: Correção
- Problema: A caixa de 16 px usa `rounded-sm` (8 px), que a transforma em círculo: em "Criar Relatório Agendado" as 8 métricas parecem opção única.
- Usuário percebe: Fica claro que dá para marcar várias opções.
- Evidência: `src/components/ui/checkbox.tsx:14`, `src/components/dashboard/WebhookTab.tsx:235`, `src/pages/permissions/PermissionMatrix.tsx:108` (6 arquivos usam Checkbox; raio 8 px em caixa de 16 px)
- Mudança: `rounded-sm` → `rounded-[4px]` só neste componente (exceção já registrada no PADRAO-ALVO: 8 px em caixa de 16 px dá um círculo); `border-primary` → `border-input`; estado marcado continua `bg-primary`.
- Arquivos: src/components/ui/checkbox.tsx
- Aceite: Raio calculado da caixa = 4 px; na captura do modal de relatório as 8 métricas são quadradas.
- Impacto: M · Esforço: P · Risco: B
- Depende de: E032
- Status: [ ]

#### E048 — Trocar o realce roxo de menus, busca e linhas de lista por cinza

- Onda: 4 Componentes base
- Tipo: Correção
- Problema: NÃO VERIFICADO VISUALMENTE: o item em foco de Select, DropdownMenu e Command usa roxo sólido `bg-accent`, a mesma cor da marca, e o CSS de acessibilidade repete a regra.
- Usuário percebe: Percorrer uma lista com o mouse ou o teclado mostra um realce suave, com texto sempre legível.
- Evidência: `src/components/ui/select.tsx:112`, `src/components/ui/dropdown-menu.tsx:87`, `src/components/ui/dropdown-menu.tsx:33`, `src/components/ui/command.tsx:119`, `src/components/ui/calendar.tsx:41`, `src/components/dashboard/SmartSegmentationTab.tsx:287`, `src/components/dashboard/PushNotificationsTab.tsx:416`, `src/components/dashboard/WebhookTab.tsx:233`, `src/components/dashboard/RealtimeAnalyticsTab.tsx:377`, `src/components/dashboard/EmailFilters.tsx:376` (select 1, dropdown-menu 4, command 1, calendar 4 ocorrências)
- Mudança: `focus:bg-accent focus:text-accent-foreground` e `data-[selected=true]:bg-accent …text-accent-foreground` → `bg-muted text-foreground` com o mesmo prefixo; em calendar.tsx, dia de hoje → `border border-primary text-foreground` e intervalo → `bg-primary/10 text-foreground`; em accessibility.css (menuitem:focus) → `hsl(var(--muted))` e `hsl(var(--foreground))`.
  - Mesmo padrão, mesma etapa:
    - Suavizar o realce roxo das linhas de lista: `hover:bg-accent/50` e `hover:bg-accent` → `hover:bg-muted`; em linha que não é clicável (SmartSegmentationTab, RealtimeAnalyticsTab) apagar o hover e o `transition-colors`.
- Arquivos: src/components/ui/{select,dropdown-menu,command,calendar}.tsx, src/styles/accessibility.css, SmartSegmentationTab, PushNotificationsTab, WebhookTab, RealtimeAnalyticsTab
- Aceite: `grep -c "bg-accent" src/components/ui/select.tsx src/components/ui/dropdown-menu.tsx src/components/ui/command.tsx src/components/ui/calendar.tsx` dá 0 em todos.
  - Suavizar o realce roxo das linhas de lista: `grep -rn "hover:bg-accent" src/components/dashboard` dá 0.
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E049 — Criar os selos de sucesso, alerta e informação

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: Badge só tem 4 variantes (padrão, secundário, destrutivo, contorno): 42 selos em 20 arquivos pintam o estado com paleta crua e "Ativa" aparece azul cheio em Campanhas e verde claro em API & Zapier.
- Usuário percebe: O mesmo estado tem a mesma cor em todas as telas.
- Evidência: `src/components/ui/badge.tsx:11`, `src/components/ui/badge.tsx:7`, `src/components/dashboard/CampaignsTab.tsx:277`, `src/components/dashboard/ApiKeysTab.tsx:295`, `src/components/admin/RlsCanaryPanel.tsx:62` (213 selos em 90 arquivos; 42 com paleta crua em 20 arquivos)
- Mudança: Em badge.tsx criar `success`, `warning`, `info` com `border-<estado>/30 bg-<estado>/10 text-<estado>-strong` e passar `destructive` à mesma receita; apagar `hover:*` e `focus:ring-*` (selo não é clicável); `font-semibold` → `font-medium`; `<div>` → `<span>`. Trocar os 42 usos pela variante: ativo, entregue e verificado = success; pendente e atenção = warning; falha e bloqueado = destructive; em andamento = info; arquivado e rascunho = secondary.
- Arquivos: src/components/ui/badge.tsx e os arquivos de `grep -rlE "<Badge" src --include=*.tsx`
- Aceite: `grep -rnE -A4 "<Badge" src --include=*.tsx | grep -cE "(green|emerald|red|amber|yellow|blue|orange|purple)-[0-9]"` = 0; "Ativa" tem o mesmo fundo calculado em Campanhas e em API & Zapier
- Impacto: A · Esforço: M · Risco: B
- Depende de: E026, E027
- Status: [ ]

#### E050 — Ligar os gráficos às cores do sistema

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: Os gráficos têm 14 cores em hex e 16 em `hsl(...)` literal; no tema escuro a série "Inativos" fica a 4,03:1 e "Top Performers" a 1,65:1 no claro.
- Usuário percebe: A cor da linha no gráfico é a mesma do selo na tabela, no claro e no escuro.
- Evidência: `src/components/dashboard/TrackingMonthlyChart.tsx:61`, `src/components/admin/IndexUsageDashboard.tsx:137`, `src/components/dashboard/SmartSegmentationTab.tsx:133`, `src/components/dashboard/TrendPredictionTab.tsx:156` (32 hex e 24 `hsl()` literais)
- Mudança: Ajustar `--chart-1…5` (primary, accent, success, warning, destructive para as versões `-strong`) nos dois temas e trocar os literais por `hsl(var(--chart-N))`. Ficam os 4 hex do logo do Google e o `confetti`
- Arquivos: src/index.css, src/components/dashboard/{TrackingMonthlyChart,TrendPredictionTab,SmartSegmentationTab,RealtimeAnalyticsTab}.tsx, src/components/dashboard/home/*.tsx, src/components/dashboard/sequences/SequenceStatsChart.tsx, src/components/admin/IndexUsageDashboard.tsx
- Aceite: `grep -rnE "#[0-9a-fA-F]{6}|hsl\([0-9]" src/components/dashboard src/components/admin src/features` = 0
- Impacto: M · Esforço: M · Risco: B
- Depende de: E026
- Status: [ ]

#### E051 — Colocar a legenda dos gráficos em um único formato e nomear todas as séries

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: Tempo Real não tem legenda e pinta aberturas e cliques em dois azuis quase iguais; Tendências tem 3 séries e uma legenda que só fala "Histórico" e "Previsão" com o mesmo traço cheio; nos demais o texto da legenda herda a cor da série e o amarelo fica ilegível no claro.
- Usuário percebe: Em todo gráfico dá para saber qual linha é qual sem passar o mouse.
- Evidência: `src/components/dashboard/RealtimeAnalyticsTab.tsx:341`, `src/components/dashboard/TrendPredictionTab.tsx:203`, `src/components/dashboard/TrendPredictionTab.tsx:194`, `src/components/dashboard/BenchmarkReportsTab.tsx:384`, `src/components/dashboard/SmartSegmentationTab.tsx:264` (2 gráficos sem nome de série; 7 `<Legend />` com texto colorido)
- Mudança: Adicionar `<Legend {...CHART_LEGEND} />` em Tempo Real e Tendências. `CHART_LEGEND` ganha `formatter={(v) => <span className="text-xs text-muted-foreground">{v}</span>}` e `iconSize: 8`. Cores fixas por significado: E-mails = `--muted-foreground`, Aberturas = `--chart-1`, Cliques = `--chart-2`, Respostas = `--chart-3`, Devoluções = `--chart-5`. Em Tendências, apagar a legenda manual (203-214), tirar `strokeDasharray="4 2"` de Cliques e marcar o futuro com `<ReferenceArea>` de hoje até o fim, `fill="hsl(var(--muted))"` `fillOpacity={0.5}`, com o rótulo "Previsão" em `position="insideTop"`; "Hoje" com `position: "insideTopLeft"` para não cruzar a linha
- Arquivos: src/components/ui/chart.tsx, src/components/dashboard/RealtimeAnalyticsTab.tsx, src/components/dashboard/TrendPredictionTab.tsx, src/components/dashboard/GeoAnalyticsTab.tsx, src/components/dashboard/BenchmarkReportsTab.tsx, src/components/dashboard/SmartSegmentationTab.tsx, src/components/dashboard/TrackingMonthlyChart.tsx, src/components/dashboard/home/WeeklyTrendChart.tsx, src/components/dashboard/sequences/SequenceStatsChart.tsx, src/components/dashboard/ABTestResultsDialog.tsx
- Aceite: `grep -rn "<Legend />" src/components` = 0; em Tempo Real e Tendências a legenda lista todas as séries; Aberturas e Cliques têm matizes diferentes
- Impacto: A · Esforço: M · Risco: B
- Depende de: E041, E050
- Status: [ ]

#### E052 — Unificar os avisos em uma única biblioteca

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: NÃO VERIFICADO VISUALMENTE: dois sistemas de aviso estão montados ao mesmo tempo: `sonner` em 56 arquivos e o `toast` do Radix em 22 importações, com desenho, posição no celular e tempo diferentes; o segundo mostra um aviso por vez e só libera após 1.000 segundos.
- Usuário percebe: Todos os avisos aparecem no mesmo canto, com a mesma cara, e nenhum substitui o anterior.
- Evidência: `src/App.tsx:76`, `src/App.tsx:77`, `src/components/ui/toaster.tsx:13`, `src/components/ui/toast.tsx:31`, `src/components/dashboard/ApiKeysTab.tsx:122`, `src/components/dashboard/FollowUpRemindersCard.tsx:11`, `src/components/dashboard/LinksTab.tsx:32`, `src/components/dashboard/LinkCreateDialog.tsx:44`, `src/components/dashboard/DocumentUploadDialog.tsx:77`, `src/features/signatures/components/SignatureStatusList.tsx:6`, `src/components/dashboard/SlackTeamsTab.tsx:28`, `src/components/dashboard/WebhookTab.tsx:29`, `src/components/dashboard/ApiKeysTab.tsx:33`, `src/components/dashboard/CustomDomainsTab.tsx:47`, `src/hooks/use-whatsapp-config.ts:4` (85 chamadas `toast({` em 16 arquivos, 53 com `variant: destructive`)
- Mudança: `toast({title, description})` → `toast.success(title, {description})` quando confirma ação e `toast.info` quando só informa; `variant: "destructive"` → `toast.error(title, {description})`; apagar `<Toaster />` do App, toast.tsx, toaster.tsx e o hook use-toast. A dependência do Radix sai em PR próprio.
  - Mesmo padrão, mesma etapa:
    - Usar um só tipo de aviso no Rastreamento, com texto que diz o que houve: Trocar `useToast`/`toast` de `@/hooks/use-toast` por `toast` de `sonner`: sucesso → `toast.success("Documento enviado")`, erro → `toast.error("Não foi possível enviar o documento", { description })`. Sem os títulos "Erro" e "Sucesso!" (LinkCreateDialog 44, 67, 80; DocumentUploadDialog 37, 77, 93)
- Arquivos: Arquivos com use-toast (SlackTeamsTab, WebhookTab, ApiKeysTab, CustomDomainsTab, LeadScoringTab, FollowUpRemindersCard…), src/App.tsx, src/components/ui/{toast,toaster}.tsx, src/components/dashboard/FollowUpRemindersCard.tsx, src/components/dashboard/FollowUpReminderControl.tsx, src/components/dashboard/LinksTab.tsx, src/components/dashboard/LinkCreateDialog.tsx, src/components/dashboard/DocumentsTab.tsx, src/components/dashboard/DocumentUploadDialog.tsx, src/features/signatures/components/SignatureRequestDialog.tsx, src/features/signatures/components/SignatureStatusList.tsx
- Aceite: `grep -rnE "use-toast|ui/toaster" src --include=*.ts --include=*.tsx` dá 0.
  - Usar um só tipo de aviso no Rastreamento, com texto que diz o que houve: `grep -lE "hooks/use-toast" src/components/dashboard/FollowUpRemindersCard.tsx src/components/dashboard/FollowUpReminderControl.tsx src/components/dashboard/LinksTab.tsx src/components/dashboard/LinkCreateDialog.tsx src/components/dashboard/DocumentsTab.tsx src/components/dashboard/DocumentUploadDialog.tsx src/features/signatures/components/SignatureRequestDialog.tsx src/features/signatures/components/SignatureStatusList.tsx` não devolve arquivo
- Impacto: A · Esforço: M · Risco: M
- Depende de: —
- Status: [ ]

#### E053 — Trocar o verde solto pelos tokens `success`

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: As telas usam green, emerald, teal, lime direto da paleta, em tons que mudam de uma tela para outra e ignoram o tema escuro.
- Usuário percebe: A mesma cor passa a querer dizer a mesma coisa em todas as telas.
- Evidência: `src/components/dashboard/DeliverabilityTab.tsx:96`, `src/components/admin/DatabaseMaintenancePanel.tsx:83`, `src/components/dashboard/QuickActions.tsx:153` (270 usos em 71 arquivos)
- Mudança: Texto e ícone → `text-<token>-strong`; fundo claro → `bg-<token>/10`; borda → `border-<token>/30`; fundo cheio → `bg-<token> text-<token>-foreground`; apagar as variantes `dark:` que só corrigiam tom. Exceção: arquivos de vitrine em `src/components/landing`
- Arquivos: `grep -rlE "-(green|emerald|teal|lime)-[0-9]{2,3}" src --include=*.tsx`
- Aceite: `grep -rnE "(bg|text|border|from|to|via|ring|fill|stroke)-(green|emerald|teal|lime)-[0-9]{2,3}" src --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude-dir=landing` = 0
- Impacto: M · Esforço: M · Risco: B
- Depende de: E026
- Status: [ ]

#### E054 — Trocar o amarelo e laranja solto pelos tokens `warning`

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: As telas usam amber, yellow, orange direto da paleta, em tons que mudam de uma tela para outra e ignoram o tema escuro.
- Usuário percebe: A mesma cor passa a querer dizer a mesma coisa em todas as telas.
- Evidência: `src/components/admin/RlsCanaryPanel.tsx:62`, `src/components/ui/gamification.tsx:20`, `src/components/admin/CriticalAlertsPanel.tsx:66` (239 usos em 57 arquivos)
- Mudança: Texto e ícone → `text-<token>-strong`; fundo claro → `bg-<token>/10`; borda → `border-<token>/30`; fundo cheio → `bg-<token> text-<token>-foreground`; apagar as variantes `dark:` que só corrigiam tom. Exceção: arquivos de vitrine em `src/components/landing`
- Arquivos: `grep -rlE "-(amber|yellow|orange)-[0-9]{2,3}" src --include=*.tsx`
- Aceite: `grep -rnE "(bg|text|border|from|to|via|ring|fill|stroke)-(amber|yellow|orange)-[0-9]{2,3}" src --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude-dir=landing` = 0
- Impacto: M · Esforço: M · Risco: B
- Depende de: E026
- Status: [ ]

#### E055 — Retirar as alturas escritas à mão nos botões

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: 61 botões trocam a altura por classe, com 9 valores (20, 24, 28, 32, 36, 40, 44, 48 px e automática); 15 deles fixam 44 px.
- Usuário percebe: Botões da mesma linha passam a ter a mesma altura em todas as telas.
- Evidência: `src/features/security/components/MFASettingsPanel.tsx:267`, `src/components/dashboard/CreateTrackingDialog.tsx:197`, `src/components/dashboard/EmailFilters.tsx:245`, `src/components/dashboard/NotificationCenter.tsx:366`, `src/components/dashboard/ExportDialog.tsx:232` (61 botões; h-10 18, h-11 15, h-8 8, h-9 7, h-12 4, h-7 3, outros 6)
- Mudança: `h-11` e `h-10` → apagar (tamanho padrão); `h-9`, `h-8`, `h-7`, `h-6`, `h-5` → apagar e usar `size="sm"` ou `size="icon-sm"`; `h-12` da vitrine → `size="lg"`; `min-h-[44px]` → apagar. Ficam `h-full` do olho da senha e `h-auto` do link em texto.
- Arquivos: MFASettingsPanel, CreateTrackingDialog, EmailFilters, NotificationCenter, ExportDialog, ActiveSessionsList, Settings, NotificationHistoryTab e os demais de `grep -rnE -A6 "<Button" src --include=*.tsx`
- Aceite: `grep -rnE -A6 "<Button" src --include=*.tsx | grep -cE "[^-]h-(9|11|12)[^0-9]|min-h-\[44px\]"` = 0; nas abas, os botões com texto medem 32 ou 40 px
- Impacto: M · Esforço: M · Risco: B
- Depende de: E043
- Status: [ ]

#### E056 — Alinhar números à direita com algarismos de mesma largura

- Onda: 4 Componentes base
- Tipo: Ajuste
- Problema: Colunas de número são centralizadas ou à esquerda: só 56 de 228 cabeçalhos usam `text-right`, 17 centralizam, e `tabular-nums` aparece 11 vezes no sistema.
- Usuário percebe: Dá para comparar valores de linhas diferentes de relance.
- Evidência: `src/components/dashboard/CampaignsTab.tsx:254`, `src/components/dashboard/CampaignsTab.tsx:255`, `src/components/dashboard/CampaignsTab.tsx:257` (17 cabeçalhos e 20 células com text-center; 11 usos de tabular-nums)
- Mudança: TableHead e TableCell ganham `numeric?: boolean` = `text-right tabular-nums`; usar nas colunas de contagem, taxa, duração e tamanho; `text-center` → `numeric` nas 17 colunas centralizadas de número (ícone e ação ficam como estão).
- Arquivos: src/components/ui/table.tsx, CampaignsTab.tsx e as telas com TableHead text-center
- Aceite: `grep -c "text-center\">" src/components/dashboard/CampaignsTab.tsx` dá 0 nos cabeçalhos numéricos; os dígitos da coluna Aberturas terminam no mesmo x.
- Impacto: M · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E057 — Padronizar largura, margem e rodapé dos modais

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: NÃO VERIFICADO VISUALMENTE: as 39 janelas usam 10 larguras diferentes; a de confirmação não tem margem lateral nem rolagem no celular e, no rodapé empilhado, os dois botões ficam colados (0 px).
- Usuário percebe: No celular a confirmação não encosta na borda e fica difícil tocar no botão errado.
- Evidência: `src/components/ui/alert-dialog.tsx:42`, `src/components/ui/dialog.tsx:44`, `src/components/ui/dialog.tsx:67` (DialogContent: 10 larguras em 39 usos; AlertDialogContent: 12 usos)
- Mudança: AlertDialogContent: `w-full max-w-lg p-6 sm:rounded-lg` → `w-[calc(100%-2rem)] max-w-md max-h-[calc(100vh-2rem)] overflow-y-auto rounded-lg p-4 sm:p-6`; rodapé dos dois: `flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2` → `flex-col-reverse gap-2 sm:flex-row sm:justify-end`; título e texto `text-left`. Usos: `sm:max-w-md` e `sm:max-w-[500px]` e `max-w-xl` → padrão `max-w-lg`; `max-w-3xl` → `max-w-2xl`; apagar `max-w-[calc(100vw-2rem)]`.
- Arquivos: src/components/ui/{dialog,alert-dialog}.tsx e os 14 usos com largura fora do padrão
- Aceite: Em 375 px a confirmação tem 16 px de margem de cada lado e 8 px entre os botões; `grep -rnE "max-w-3xl|max-w-xl\"|max-w-\[500px\]" src --include=*.tsx | grep Content` dá 0.
- Impacto: M · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E058 — Trocar o vermelho solto pelos tokens `destructive`

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: As telas usam red, rose direto da paleta, em tons que mudam de uma tela para outra e ignoram o tema escuro.
- Usuário percebe: A mesma cor passa a querer dizer a mesma coisa em todas as telas.
- Evidência: `src/components/dashboard/DeliverabilityTab.tsx:178`, `src/components/dashboard/LeadScoringTab.tsx:43`, `src/components/dashboard/WebhookTab.tsx:362` (69 usos em 24 arquivos)
- Mudança: Texto e ícone → `text-<token>-strong`; fundo claro → `bg-<token>/10`; borda → `border-<token>/30`; fundo cheio → `bg-<token> text-<token>-foreground`; apagar as variantes `dark:` que só corrigiam tom. Exceção: arquivos de vitrine em `src/components/landing`
- Arquivos: `grep -rlE "-(red|rose)-[0-9]{2,3}" src --include=*.tsx`
- Aceite: `grep -rnE "(bg|text|border|from|to|via|ring|fill|stroke)-(red|rose)-[0-9]{2,3}" src --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude-dir=landing` = 0
- Impacto: M · Esforço: M · Risco: B
- Depende de: E026
- Status: [ ]

#### E059 — Trocar o azul solto pelos tokens `info`

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: As telas usam blue, sky, cyan direto da paleta, em tons que mudam de uma tela para outra e ignoram o tema escuro.
- Usuário percebe: A mesma cor passa a querer dizer a mesma coisa em todas as telas.
- Evidência: `src/components/dashboard/LeadScoringTab.tsx:57`, `src/components/dashboard/InsightsTab.tsx:36`, `src/features/security/components/SecurityEventsList.tsx:60` (140 usos em 39 arquivos)
- Mudança: Texto e ícone → `text-<token>-strong`; fundo claro → `bg-<token>/10`; borda → `border-<token>/30`; fundo cheio → `bg-<token> text-<token>-foreground`; apagar as variantes `dark:` que só corrigiam tom. Exceção: arquivos de vitrine em `src/components/landing`
- Arquivos: `grep -rlE "-(blue|sky|cyan)-[0-9]{2,3}" src --include=*.tsx`
- Aceite: `grep -rnE "(bg|text|border|from|to|via|ring|fill|stroke)-(blue|sky|cyan)-[0-9]{2,3}" src --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude-dir=landing` = 0
- Impacto: M · Esforço: M · Risco: B
- Depende de: E026
- Status: [ ]

#### E060 — Trocar o roxo, rosa e cinza solto pelos tokens `accent` e `muted`

- Onda: 4 Componentes base
- Tipo: Padronização
- Problema: As telas usam violet, purple, indigo, fuchsia, pink, slate, gray direto da paleta, em tons que mudam de uma tela para outra e ignoram o tema escuro.
- Usuário percebe: A mesma cor passa a querer dizer a mesma coisa em todas as telas.
- Evidência: `src/components/ui/empty-state-configs.tsx:109`, `src/components/dashboard/QuickActions.tsx:231`, `src/components/dashboard/UserRolesTab.tsx:99` (117 usos em 22 arquivos)
- Mudança: Texto e ícone → `text-<token>-strong`; fundo claro → `bg-<token>/10`; borda → `border-<token>/30`; fundo cheio → `bg-<token> text-<token>-foreground`; apagar as variantes `dark:` que só corrigiam tom. Exceção: arquivos de vitrine em `src/components/landing`
- Arquivos: `grep -rlE "-(violet|purple|indigo|fuchsia|pink|slate|gray)-[0-9]{2,3}" src --include=*.tsx`
- Aceite: `grep -rnE "(bg|text|border|from|to|via|ring|fill|stroke)-(violet|purple|indigo|fuchsia|pink|slate|gray)-[0-9]{2,3}" src --include=*.tsx --include=*.ts --exclude-dir=__tests__ --exclude-dir=landing` = 0
- Impacto: M · Esforço: M · Risco: B
- Depende de: E026
- Status: [ ]

### Onda 5 — Telas das tarefas frequentes

#### E061 — Abrir o detalhe ao clicar em um e-mail nas listas de até 30 itens

- Onda: 5 Telas das tarefas frequentes
- Tipo: Correção
- Problema: Com 30 itens ou menos, o clique só pinta a linha: `onSelect` não chama `setDetailId`; na captura do clique nenhum painel abre. Acima de 30 itens o mesmo clique abre o detalhe.
- Usuário percebe: Clicar no e-mail volta a mostrar quem abriu, quando e onde, que é a tarefa principal da tela.
- Evidência: `src/components/dashboard/EmailTable.tsx:267`, `src/components/dashboard/EmailTable.tsx:310` (1 de 2 ramos da lista sem o detalhe)
- Mudança: Linha 267: `onSelect={() => onSelect(email.tracking_id)}` → `onSelect={() => { onSelect(email.tracking_id); setDetailId(email.tracking_id); }}`, igual ao ramo virtualizado (linhas 308 a 311)
- Arquivos: src/components/dashboard/EmailTable.tsx
- Aceite: `grep -c "setDetailId(email.tracking_id)" src/components/dashboard/EmailTable.tsx` = 2; com 12 e-mails, clicar em uma linha abre o painel lateral com o assunto daquele e-mail e fechar o painel volta à lista
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E062 — Colocar busca, filtros e contagem dos e-mails em uma linha só

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: A barra ocupa 3 linhas, de y=141 a y=289 (148 px): busca, filtros e uma linha inteira só para "24 emails".
- Usuário percebe: A lista sobe cerca de 75 px e a contagem fica ao lado dos filtros.
- Evidência: `src/components/dashboard/EmailFilters.tsx:195`, `src/components/dashboard/EmailFilters.tsx:203`, `src/components/dashboard/EmailFilters.tsx:219`, `src/components/dashboard/EmailFilters.tsx:510`, `src/components/dashboard/EmailTable.tsx:239` (148 px antes da lista)
- Mudança: Linha 195: `flex flex-col gap-3` → `flex flex-col gap-2 lg:flex-row lg:items-center`; busca em `relative lg:max-w-sm lg:flex-1`, `h-11` → `h-10`. Mover a contagem (linhas 510 a 520) para o fim dessa linha com `lg:ml-auto text-sm tabular-nums`. A linha das etiquetas de filtro só existe quando `hasActiveFilters`. Caixa externa `p-4` → `px-4 py-3`. O botão "Ordenar" passa a mostrar a ordem atual ("Ordenar: Mais recentes")
- Arquivos: src/components/dashboard/EmailFilters.tsx, src/components/dashboard/EmailTable.tsx
- Aceite: Em 1366 sem filtro ativo a barra mede até 72 px; com filtro ativo, até 112 px
- Impacto: M · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E063 — Recolher o cartão "Lembretes vencidos" para a lista de e-mails aparecer

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Com 12 lembretes o cartão vai de y=306 a y=1066 (760 px) e o primeiro e-mail só aparece em y=1083: 0 e-mails visíveis em 1366×768.
- Usuário percebe: Ao abrir a tela a pessoa vê os e-mails; os lembretes continuam a um clique, com a quantidade à vista.
- Evidência: `src/components/dashboard/FollowUpRemindersCard.tsx:69`, `src/components/dashboard/FollowUpRemindersCard.tsx:78`, `src/components/dashboard/EmailTable.tsx:249` (12 lembretes = 760 px)
- Mudança: Card `m-4` → `mx-4 mt-4`; envolver em `Collapsible` (`src/components/ui/collapsible.tsx`) fechado por padrão, com o cabeçalho em uma linha de 48 px (`flex h-12 items-center justify-between px-4 py-0`): "Lembretes vencidos (12)" à esquerda e `Button variant="ghost" size="sm"` "Ver lembretes" / "Ocultar" à direita. Aberto: `max-h-64 overflow-y-auto` na lista. Manter os `data-testid`
- Arquivos: src/components/dashboard/FollowUpRemindersCard.tsx
- Aceite: Em 1366×768 com 12 lembretes o cartão fechado mede até 56 px; aberto, até 320 px; o botão tem `aria-expanded`
- Impacto: A · Esforço: P · Risco: B
- Depende de: E062
- Status: [ ]

#### E064 — Encurtar o topo do Acompanhamento e dar caminho para todos os vencidos

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: 3 cartões de 132 px mais um alerta de 262 px empurram a tabela para 680 px, com 1 linha visível; o alerta diz `12 emails precisam`, mostra 3 e o filtro não tem a opção Vencidos; há 4 botões principais azuis no conteúdo.
- Usuário percebe: Um clique mostra todos os clientes que esperam retorno, e a lista aparece sem rolar.
- Evidência: `src/components/dashboard/FollowUpTab.tsx:183`, `src/components/dashboard/FollowUpTab.tsx:224`, `src/components/dashboard/FollowUpTab.tsx:233`, `src/components/dashboard/FollowUpTab.tsx:286`, `src/components/dashboard/FollowUpTab.tsx:265` (1º dado em y = 680; 9 de 12 vencidos sem caminho)
- Mudança: KPIs em `grid-cols-3 gap-4` com `p-4` e altura ≤ 86 px; alerta vira faixa única `flex items-center justify-between rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3` com o texto e um botão outline `sm` `Ver vencidos`, que aplica o filtro novo `due` (`status === pending && days_since_sent >= reminder_days`); acrescentar `Vencidos` e `Abertos` ao filtro; células `px-3 py-2`; sino sem `animate-pulse`. As ações Marcar e IA continuam na linha da tabela.
- Arquivos: src/components/dashboard/FollowUpTab.tsx
- Aceite: Em 1366×768 com 12 vencidos, primeira linha em y ≤ 430 e ≥ 6 linhas visíveis; `Ver vencidos` lista 12 linhas; 1 botão primário no conteúdo
- Impacto: A · Esforço: M · Risco: M
- Depende de: E037, E038
- Status: [ ]

#### E065 — Compactar a linha da lista de e-mails para 56 px

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Cada e-mail ocupa 97 px em 1366 (81 em 375) com 3 linhas de texto; a linha cresce e anda no hover e, em 1920, a sombra é cortada pela borda da lista; "cliques" é só um ícone sem explicação.
- Usuário percebe: Cabem 8 ou mais e-mails na tela e os números de aberturas e cliques ficam alinhados em coluna.
- Evidência: `src/components/dashboard/EmailTable.tsx:57`, `src/components/dashboard/EmailTable.tsx:52`, `src/components/dashboard/EmailTable.tsx:66`, `src/components/dashboard/EmailTable.tsx:81`, `src/components/dashboard/EmailTable.tsx:132` (97 px por linha)
- Mudança: Botão: `motion.button` com `whileHover`/`whileTap` → `button` simples; classe → `group flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left transition-colors hover:bg-muted/50` (sem `hover-lift` e `touch-target`). Avatar `h-10 w-10` → `h-8 w-8`, ícone `h-4 w-4`. E-mail `text-sm font-medium` sem `sm:text-base`, com `title={email.recipient_email}`. Linha 2: "assunto · há 2 horas" em um só `p truncate text-xs text-muted-foreground`. Aberturas e cliques: cada um em caixa `w-16 justify-end tabular-nums`, cliques com o mesmo `Tooltip` das aberturas ("N cliques"). `estimateSize` 92 → 56. Tirar a entrada animada de cada linha (linhas 291 a 296)
- Arquivos: src/components/dashboard/EmailTable.tsx
- Aceite: Em 1366×768 cada linha mede de 52 a 60 px; `grep -cE "whileHover|hover-lift|initial=" src/components/dashboard/EmailTable.tsx` = 0
- Impacto: A · Esforço: M · Risco: B
- Depende de: E003, E025
- Status: [ ]

#### E066 — Compactar o topo do Agendamento e contar os envios que falharam

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: O primeiro e-mail só aparece em y=501 e cabem 3 linhas em 1366×768; os 3 cartões somam 8 de 12 envios porque os 4 que falharam não são contados; e-mail longo passa 393 px da tela.
- Usuário percebe: A lista aparece logo e as falhas, que pedem ação, ficam à vista.
- Evidência: `src/components/dashboard/EmailSchedulingTab.tsx:305`, `src/components/dashboard/EmailSchedulingTab.tsx:307`, `src/components/dashboard/EmailSchedulingTab.tsx:352`, `src/components/dashboard/EmailSchedulingTab.tsx:383`, `src/components/dashboard/EmailSchedulingTab.tsx:390` (4 de 12 envios fora do resumo; 3 linhas visíveis)
- Mudança: Indicadores: `grid-cols-1 md:grid-cols-3` → `grid-cols-2 gap-4 md:grid-cols-4`, na ordem Agendados, Enviados, Falharam (`status === "failed"`, número em `text-destructive-strong` quando maior que 0), Cancelados; `CardContent p-6` → `p-4`; ícone em `p-2` com `h-5 w-5`. Tirar o `CardHeader` "Lista de Emails" (352 e 353) e usar `CardContent p-0`. Destinatário e "De:": `max-w-xs truncate` + `title`; não mostrar "De:" quando igual ao destinatário. Assunto com `title`. Data em `whitespace-nowrap tabular-nums`
- Arquivos: src/components/dashboard/EmailSchedulingTab.tsx
- Aceite: Em 1366×768 a 1ª linha da tabela começa até y=330 e aparecem 7 ou mais linhas; cartões até 96 px; no cenário extremo a tela não rola para o lado
- Impacto: A · Esforço: M · Risco: B
- Depende de: E037, E038
- Status: [ ]

#### E067 — Aproximar a lista do Histórico: largura única e tabela antes do gráfico

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Nenhuma linha da tabela aparece em 1366×768: a 1ª está em y=968 na aba e y=843 em /tracking; a página repete a margem do casco (conteúdo a 64 px da barra lateral) e em 1920 usa só 1.280 px.
- Usuário percebe: Quem abre o Histórico vê o histórico, sem rolar uma tela e meia.
- Evidência: `src/pages/TrackingAnalytics.tsx:115`, `src/pages/TrackingAnalytics.tsx:116`, `src/pages/TrackingAnalytics.tsx:178`, `src/pages/TrackingAnalytics.tsx:213`, `src/pages/TrackingAnalytics.tsx:255` (0 linhas visíveis; 80% da largura em 1920)
- Mudança: Prop `embedded` (true vinda de `DashboardLayout`): na aba, contêiner `space-y-6` sem `min-h-screen`, `p-*`, `max-w-7xl` nem `BackButton`; em /tracking, `mx-auto max-w-[1400px] p-4 md:p-6`. Mover o cartão da tabela (213 a 291) para antes do gráfico (199 a 211). Indicadores: `grid-cols-2 lg:grid-cols-4`, cabeçalho `p-4 pb-1`, conteúdo `p-4 pt-0`. Círculo verde vazio (178) → ícone `Eye h-4 w-4 text-muted-foreground`; Taxa de abertura `Calendar` → `Percent`; Cliques `ExternalLink` → `MousePointerClick`. Destinatário `max-w-xs truncate` + `title`; assunto `max-w-[200px]` → `max-w-sm` + `title`. Aberturas e Cliques: `text-right tabular-nums` sem `Badge`. Tirar a segunda borda (`rounded-md border`, 239)
- Arquivos: src/pages/TrackingAnalytics.tsx, src/components/dashboard/DashboardLayout.tsx
- Aceite: Em 1366×768 na aba, a 1ª linha da tabela começa até y=430 e aparecem 7 ou mais; em 1920 a aba usa a largura toda; `grep -c "max-w-7xl" src/pages/TrackingAnalytics.tsx` = 0
- Impacto: A · Esforço: M · Risco: M
- Depende de: E037, E038
- Status: [ ]

#### E068 — Trazer a tabela de contatos para a primeira dobra em Pontuação de leads

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: O primeiro contato aparece a 537 px do topo e só 3 linhas cabem em 1366×768; o título `Contatos (12)` tem 31 px, os números ficam no centro e 3 colunas têm só ícone, uma delas com dois envelopes iguais.
- Usuário percebe: A lista de contatos aparece logo ao abrir, com nome em cada coluna.
- Evidência: `src/components/dashboard/LeadScoringTab.tsx:157`, `src/components/dashboard/LeadScoringTab.tsx:225`, `src/components/dashboard/LeadScoringTab.tsx:245`, `src/components/dashboard/LeadScoringTab.tsx:275`, `src/components/dashboard/LeadScoringTab.tsx:198` (1º dado em y = 537; 3 linhas visíveis; linha de 73 px)
- Mudança: Remover o bloco 156-162; juntar busca (`max-w-sm`) e os 2 botões numa linha só, abaixo dos KPIs; remover `CardHeader` e pôr a fórmula da pontuação em `text-xs text-muted-foreground` sob a tabela; cabeçalhos em texto: `Enviados`, `Aberturas`, `Cliques`; colunas numéricas `text-right tabular-nums`; células `px-3 py-2`, cabeçalho `h-10`; botão de histórico `h-8 w-8`; Frios usam `Snowflake` e Gelados `ThermometerSnowflake`; `Atualizar` em ghost.
- Arquivos: src/components/dashboard/LeadScoringTab.tsx
- Aceite: Em 1366×768, primeira linha da tabela em y ≤ 340 e pelo menos 8 linhas visíveis; nenhum `th` sem texto
- Impacto: A · Esforço: M · Risco: B
- Depende de: E037
- Status: [ ]

#### E069 — Compactar o topo de Sequências para a lista aparecer mais cedo

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: A primeira sequência só aparece a 1036 px do topo: antes dela há título repetido, KPIs de 106 px, gráfico de 332 px e 252 px do bloco `Execuções Automáticas` vazio, com triângulo de alerta sem haver erro.
- Usuário percebe: Ao abrir, a pessoa vê suas sequências em vez de um gráfico e um aviso vazio.
- Evidência: `src/components/dashboard/SequencesTab.tsx:136`, `src/components/dashboard/SequencesTab.tsx:201`, `src/components/dashboard/sequences/SequenceStatsChart.tsx:47`, `src/components/dashboard/sequences/SequenceWebhookLogs.tsx:62`, `src/components/dashboard/sequences/SequenceWebhookLogs.tsx:63` (1ª sequência em y = 1036 (tela de 768))
- Mudança: Remover o bloco 135-140 e levar os 2 botões para a linha dos filtros (à direita); KPIs `grid-cols-3` com `p-4`; gráfico `h-[250px]` → `h-40`, sem legenda duplicada em 16 px (`wrapperStyle={{ fontSize: 12 }}`); logs vazios viram uma linha de texto `text-sm text-muted-foreground` dentro de um card `px-4 py-3` com ícone `Clock`, sem `h-32` nem `AlertTriangle`; título do bloco com `text-base`.
- Arquivos: src/components/dashboard/SequencesTab.tsx, src/components/dashboard/sequences/{SequenceStatsChart,SequenceWebhookLogs}.tsx
- Aceite: Em 1366×768 sem execuções registradas, o primeiro card de sequência começa em y ≤ 640
- Impacto: A · Esforço: M · Risco: B
- Depende de: E037
- Status: [ ]

#### E070 — Fazer o login caber na tela sem rolar

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: O bloco da marca (logo de 80 px, nome a 48,8 px, lema e 3 selos) ocupa 285 px antes do formulário. Em 1366×768 a página tem 916 px, o botão Entrar vai de y=711 a 755 e "Esqueceu sua senha?" fica fora da tela. No mesmo card há 3 alturas de controle: 48, 44 e 40 px.
- Usuário percebe: Quem entra todo dia vê e-mail, senha, Entrar e "Esqueci a senha" de uma vez.
- Evidência: `src/components/auth/AuthHeader.tsx:13`, `src/components/auth/AuthHeader.tsx:24`, `src/components/auth/AuthHeader.tsx:28`, `src/components/auth/LoginForm.tsx:132`, `src/components/auth/GoogleSignInButton.tsx:14` (1366×768: 148 px de rolagem; 375×812: 158 px)
- Mudança: AuthHeader: `mb-8` → `mb-6`; logo `h-20 w-20 rounded-2xl shadow-2xl` → `h-12 w-12 rounded-lg shadow-md`; h1 `mt-6 … text-4xl` → `mt-3 … text-2xl`; lema `mt-2` → `mt-1 text-sm`; apagar o bloco dos 3 selos (linhas 45 a 64) e a lista `features`, que repetem a página inicial. LoginForm e SignupForm: `h-11` → `h-10` nos campos e no botão. GoogleSignInButton: `h-12` → `h-10`. Auth.tsx linha 395: `mt-6` → `mt-4`.
- Arquivos: src/components/auth/{AuthHeader,LoginForm,SignupForm,GoogleSignInButton}.tsx, src/pages/Auth.tsx
- Aceite: Em 1366×768, `document.documentElement.scrollHeight` = 768 na aba Entrar; campos, abas e botões medem 40 px de altura no mouse.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E025
- Status: [ ]

#### E071 — Refinar a tabela de Links: endereço legível, cliques em coluna e linha menor

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Os cliques são 12 pílulas azuis cheias que parecem botões; o endereço é cortado em 250 px sem reticências e sem o ícone de abrir, com mais de 250 px livres em 1920; título longo quebra em 3 linhas (113 px).
- Usuário percebe: O número de cliques se compara de cima a baixo e dá para ler para onde o link aponta.
- Evidência: `src/components/dashboard/LinksTab.tsx:105`, `src/components/dashboard/LinksTab.tsx:107`, `src/components/dashboard/LinksTab.tsx:118`, `src/components/dashboard/LinksTab.tsx:95`, `src/components/dashboard/LinksTab.tsx:125` (12 pílulas azuis em 12 linhas; linha de 73 px)
- Mudança: Título: `max-w-xs truncate font-medium` + `title`. Descrição `max-w-[200px] text-sm` → `max-w-xs truncate text-xs`. Endereço: `a` com `flex max-w-xs xl:max-w-md items-center gap-1`, texto dentro de `<span className="truncate">`, ícone `h-4 w-4 shrink-0`, `title={link.original_url}`. Cliques: cabeçalho e célula `text-right tabular-nums`, texto `toLocaleString("pt-BR")` no lugar do `Badge` (zero em `text-muted-foreground`). Último clique com `whitespace-nowrap`
- Arquivos: src/components/dashboard/LinksTab.tsx
- Aceite: Em 1366 com 12 links a linha mede até 57 px e aparecem 8 ou mais; `grep -c "<Badge" src/components/dashboard/LinksTab.tsx` = 0; 123456789 aparece como 123.456.789
- Impacto: A · Esforço: P · Risco: B
- Depende de: E037, E044
- Status: [ ]

#### E072 — Refinar a tabela de Documentos: destinatário contido e contagens em coluna

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Destinatário sem corte empurra Visualizações, Downloads e Ações para fora com nome longo (+447 px em 1366); a linha inteira mostra a mãozinha mas não faz nada ao clicar; o ícone do PDF tem 32 px.
- Usuário percebe: As ações ficam sempre visíveis e a tela não promete um clique que não existe.
- Evidência: `src/components/dashboard/DocumentsTab.tsx:108`, `src/components/dashboard/DocumentsTab.tsx:111`, `src/components/dashboard/DocumentsTab.tsx:125`, `src/components/dashboard/DocumentsTab.tsx:127`, `src/components/dashboard/DocumentsTab.tsx:134` (+447 px em 1366 com nome longo)
- Mudança: Linha 108: tirar `cursor-pointer`. Ícone `h-8 w-8 text-red-500` → `h-5 w-5 shrink-0 text-muted-foreground`. Nome do arquivo e descrição `max-w-[200px]` → `max-w-xs` + `title`. Nome e e-mail do destinatário: `max-w-[220px] truncate` + `title`, e-mail em `text-xs`. Visualizações e Downloads: cabeçalho e célula `text-right tabular-nums`, número pt-BR no lugar dos `Badge`. Cabeçalho "Última Visualização" → "Última visita" com `whitespace-nowrap`
- Arquivos: src/components/dashboard/DocumentsTab.tsx
- Aceite: Em 1366 com o cenário extremo a tela não rola para o lado; `grep -cE "cursor-pointer|text-red-500|h-8 w-8" src/components/dashboard/DocumentsTab.tsx` = 0; linha até 57 px
- Impacto: A · Esforço: P · Risco: B
- Depende de: E037, E044
- Status: [ ]

#### E073 — Subir os números do Início para a primeira dobra

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: O primeiro número só aparece em y≈372 (alvo até 320): antes dele vêm o H2 "Visão Geral" de 31 px, que repete o título do cabeçalho, um subtítulo e a faixa de nível de 94 px, a mais colorida da tela.
- Usuário percebe: Ao abrir o sistema, a pessoa vê primeiro os resultados, não a pontuação do jogo.
- Evidência: `src/components/dashboard/DashboardHome.tsx:257`, `src/components/dashboard/DashboardHome.tsx:269`, `src/components/dashboard/DashboardHome.tsx:293`, `src/components/ui/gamification.tsx:138`, `src/components/ui/gamification.tsx:142` (y≈372 em 1366)
- Mudança: Remover o bloco de título e subtítulo (linhas 255-271). Em uma única linha `flex flex-wrap items-center gap-4`: LevelProgress compacto (`flex-1`), StreakIndicator e botão Atualizar. LevelProgress vira faixa de 1 linha: `rounded-lg border bg-card px-4 py-2 flex items-center gap-3` com "Nível {level}" `text-sm font-semibold`, barra `h-2 flex-1 bg-primary` e "390 de 1.000 XP" `text-xs text-muted-foreground`. Sai o quadrado com gradiente, o "Explorador" fixo e `font-mono`. Barra: `duration: 1` → `0.2`.
- Arquivos: src/components/dashboard/DashboardHome.tsx, src/components/ui/gamification.tsx
- Aceite: Em 1366×768 o topo do 1º número fica em y <= 320; `grep -n "Visão Geral" src/components/dashboard/DashboardHome.tsx` = 0; altura da linha de nível <= 48 px
- Impacto: M · Esforço: P · Risco: B
- Depende de: E007, E037
- Status: [ ]

#### E074 — Enxugar a lista de Assinaturas abaixo dos documentos

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: São 3 caixas uma dentro da outra (cartão, cartão, borda) e cada pedido mede de 163 a 220 px: 12 pedidos somam cerca de 2.500 dos 3.705 px da página.
- Usuário percebe: Dá para ver quem falta assinar sem rolar três telas.
- Evidência: `src/features/signatures/components/SignatureStatusList.tsx:59`, `src/features/signatures/components/SignatureStatusList.tsx:63`, `src/features/signatures/components/SignatureStatusList.tsx:87`, `src/features/signatures/components/SignatureStatusList.tsx:173` (12 pedidos ≈ 2.500 px)
- Mudança: Pedido deixa de ser `Card`: a lista vira `divide-y` dentro do cartão "Assinaturas" e cada pedido é `py-3 space-y-2`. Nome do documento `text-sm font-medium` + `title`. Signatário sem borda: `flex min-h-8 items-center justify-between gap-2 text-sm`, nome e e-mail na mesma linha (`text-xs text-muted-foreground` no e-mail). "Cancelar solicitação" sobe para a linha do título, à direita do selo, `variant="ghost" size="sm"`. Mostrar 5 pedidos e `Button variant="outline" size="sm"` "Ver todas (12)"
- Arquivos: src/features/signatures/components/SignatureStatusList.tsx
- Aceite: Com 12 pedidos de 1 signatário, cada pedido mede até 96 px e o bloco fechado até 620 px em 1366
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E075 — Paginar em 20 todas as listas longas com um componente só

- Onda: 5 Telas das tarefas frequentes
- Tipo: Padronização
- Problema: Links, Documentos, Agendamento e Histórico desenham todas as linhas de uma vez (até 500 no Histórico; 200 no cenário extremo), sem dizer quantas são.
- Usuário percebe: A tela abre rápido, tem fim, e a pessoa sabe onde está na lista.
- Evidência: `src/pages/TrackingAnalytics.tsx:253`, `src/components/dashboard/LinksTab.tsx:101`, `src/components/dashboard/DocumentsTab.tsx:107`, `src/components/dashboard/EmailSchedulingTab.tsx:380`, `src/components/dashboard/LeadScoringTab.tsx:259`, `src/components/dashboard/FollowUpTab.tsx:400`, `src/components/dashboard/CampaignsTab.tsx:264`, `src/components/dashboard/PollsTab.tsx:316`, `src/components/ui/pagination.tsx:1`, `src/pages/AuditLogs.tsx:39`, `src/pages/AuditLogs.tsx:182`, `src/pages/AuditLogs.tsx:52`, `src/components/ui/pagination.tsx:57`, `src/components/ui/pagination.tsx:69`, `src/components/admin/CriticalAlertsPanel.tsx:681`, `src/components/admin/CriticalAlertsPanel.tsx:689` (4 tabelas sem paginação; até 500 linhas)
- Mudança: Reescrever `src/components/ui/pagination.tsx` (hoje em inglês e sem uso) (props `page`, `pageSize=20`, `total`, `onPageChange`): `flex items-center justify-between border-t px-3 py-2 text-sm text-muted-foreground`, à esquerda "1–20 de 240" em `tabular-nums`, à direita dois `Button variant="outline" size="sm"` "Anterior" e "Próxima". Usar nas 4 tabelas com fatia local da lista; some quando `total <= 20`; busca no Histórico volta à página 1
  - Mesmo padrão, mesma etapa:
    - Paginar as listas de leads, acompanhamento, campanhas e enquetes: Fatiar a lista já filtrada em 20 por página (`useState` da página, volta a 1 quando busca ou filtro mudam) e pôr no rodapé, com `Pagination` do ui, `1–20 de N` à esquerda em `text-sm text-muted-foreground tabular-nums` e Anterior/Próxima à direita; esconder o rodapé com até 20 itens.
    - Paginar os eventos de segurança: Na consulta: `select("*", { count: "exact" })` + `.range(inicio, inicio+19)` com `page` no estado e na queryKey; busca por texto passa para o servidor com `.or("description.ilike.%termo%,event_type.ilike.%termo%")` (termo com vírgula, parêntese e % removidos) e espera de 300 ms; rodapé com "1–20 de 240" em `text-sm text-muted-foreground tabular-nums` e botões "Anterior"/"Próxima" `variant="outline" size="sm"`, desabilitados nas pontas; mudar filtro volta à página 1.
- Arquivos: src/components/ui/pagination.tsx, src/pages/TrackingAnalytics.tsx, src/components/dashboard/LinksTab.tsx, src/components/dashboard/DocumentsTab.tsx, src/components/dashboard/EmailSchedulingTab.tsx, src/components/dashboard/{LeadScoringTab,FollowUpTab,CampaignsTab,PollsTab}.tsx, src/pages/AuditLogs.tsx
- Aceite: Com 200 registros cada tabela tem 20 linhas no DOM e mostra "1–20 de 200"; com 12, a barra não aparece
  - Paginar as listas de leads, acompanhamento, campanhas e enquetes: Com 200 registros, cada tela mostra 20 e o rodapé `1–20 de 200`; buscar volta para a página 1
  - Paginar os eventos de segurança: Com 200 eventos: 50 linhas no DOM, rodapé "1–50 de 200", "Próxima" mostra "51–100 de 200" e a busca encontra registro que está na página 3.
- Impacto: M · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E076 — Mostrar mais campanhas por tela, com nome e data em uma linha

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: A tabela começa a 493 px e mostra 3 campanhas em 1366; a data quebra em 2 linhas, o cabeçalho das taxas também, e um nome longo leva a linha a 133 px, enquanto em 1920 a descrição é cortada em 200 px com espaço sobrando.
- Usuário percebe: Dá para comparar 8 campanhas de uma vez, sem rolar.
- Evidência: `src/components/dashboard/CampaignsTab.tsx:125`, `src/components/dashboard/CampaignsTab.tsx:241`, `src/components/dashboard/CampaignsTab.tsx:268`, `src/components/dashboard/CampaignsTab.tsx:270`, `src/components/dashboard/CampaignsTab.tsx:305` (1º dado em y = 493; 3 linhas visíveis de 73 a 133 px)
- Mudança: Remover o bloco 120-130 e o `CardHeader` 240-246; `Nova campanha` vai para uma linha alinhada à direita acima da tabela; KPIs `grid-cols-2 md:grid-cols-4` com `p-4` (≤ 86 px); coluna do nome `w-full max-w-0` com nome e descrição em `truncate` e `title`; números `text-right tabular-nums`; cabeçalhos `Abertura` e `Clique` com `whitespace-nowrap`; data `dd/MM/yyyy` com `whitespace-nowrap`; células `px-3 py-2`; menu `h-8 w-8`.
- Arquivos: src/components/dashboard/CampaignsTab.tsx
- Aceite: Em 1366×768, primeira linha em y ≤ 340 e ≥ 6 linhas visíveis; com nome de 100 caracteres a linha mede ≤ 60 px
- Impacto: A · Esforço: M · Risco: B
- Depende de: E037, E044
- Status: [ ]

#### E077 — Ajustar o formulário Criar Novo Rastreamento ao padrão

- Onda: 5 Telas das tarefas frequentes
- Tipo: Ajuste
- Problema: Campos e botões têm 44 px e o título 25 px; no celular "Cancelar" fica acima de "Criar"; ao enviar, o rótulo não muda; a falha diz só "Erro / Não foi possível criar o rastreamento."; link inválido é aceito sem aviso.
- Usuário percebe: O formulário principal fica na medida das outras telas e explica o que deu errado.
- Evidência: `src/components/dashboard/CreateTrackingDialog.tsx:163`, `src/components/dashboard/CreateTrackingDialog.tsx:196`, `src/components/dashboard/CreateTrackingDialog.tsx:207`, `src/components/dashboard/CreateTrackingDialog.tsx:80`, `src/components/dashboard/CreateTrackingDialog.tsx:93` (5 controles de 44 px no formulário)
- Mudança: `h-11` → `h-10` em 163, 176, 201 e 205; DialogTitle sem `text-lg sm:text-xl` (usa `text-lg`). Rodapé: `flex-col gap-2 sm:flex-row` → `flex-col-reverse gap-2 sm:flex-row`. Botão: `{mutation.isPending ? 'Criando…' : 'Criar rastreamento'}`. Erro: `toast.error('Não foi possível criar o rastreamento. Seus dados continuam aqui: tente de novo.')` do `sonner`. Validar cada linha de links com `new URL()` e http(s); inválida → texto sob o campo `text-xs text-destructive-strong` "Linha 2 não é um link válido. Use https://…", `aria-invalid` e `aria-describedby`. Rótulos: "E-mail do destinatário", "Assunto do e-mail", "Links para rastrear (opcional)".
- Arquivos: src/components/dashboard/CreateTrackingDialog.tsx
- Aceite: `grep -n "h-11" src/components/dashboard/CreateTrackingDialog.tsx` = 0; em 375 "Criar rastreamento" vem antes de "Cancelar"; enviar "abc" em links mostra a mensagem e não chama a API
- Impacto: M · Esforço: M · Risco: B
- Depende de: E002
- Status: [ ]

### Onda 6 — Demais telas

#### E078 — Reduzir o item do histórico de notificações e tirar a rolagem dentro da rolagem

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: O título de cada notificação herda o h4 global e sai com 25 px; cada item ocupa 137 px e só 3 cabem numa caixa fixa de 500 px com barra própria — em 1920 sobram 270 px vazios abaixo dela.
- Usuário percebe: A lista vira uma lista: mais avisos por tela e uma barra de rolagem só.
- Evidência: `src/components/dashboard/NotificationHistoryTab.tsx:108`, `src/components/dashboard/NotificationHistoryTab.tsx:97`, `src/components/dashboard/NotificationHistoryTab.tsx:122`, `src/components/dashboard/NotificationHistoryTab.tsx:400`
- Mudança: Título: `<h4>` → `<p className="truncate text-sm font-medium">` (não lida `font-semibold`); cartão `p-4` → `px-3 py-2`; tipo e tempo na mesma linha das ações, ícone 16 px; botões 32 px; `space-y-3` → `space-y-2`; lista sem altura fixa, rolando com a página; quando houver 50 itens, rodapé "Mostrando as 50 notificações mais recentes" em `text-xs text-muted-foreground`.
- Arquivos: src/components/dashboard/NotificationHistoryTab.tsx
- Aceite: Em 1366x768 cada item tem <= 76 px e pelo menos 6 aparecem; nenhum título de item acima de 14 px; `grep -c "h-\[500px\]" src/components/dashboard/NotificationHistoryTab.tsx` = 0.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E025
- Status: [ ]

#### E079 — Ajustar a abertura da página inicial à primeira tela

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: Título a 96 px, subtítulo a 31 px em 4 linhas (a última com uma palavra só) e botões de 56 px empurram a imagem do produto para y=863, fora da tela de 768. A prova social fica cortada no rodapé da janela, e as iniciais dos avatares, a 10 px, ficam cobertas pelo círculo seguinte.
- Usuário percebe: Em uma olhada se vê a promessa, o botão e o produto.
- Evidência: `src/components/landing/HeroSection.tsx:142`, `src/components/landing/HeroSection.tsx:164`, `src/components/landing/HeroSection.tsx:174`, `src/components/landing/HeroSection.tsx:193`, `src/components/landing/HeroSection.tsx:215` (Imagem do produto 95 px abaixo da dobra em 1366×768)
- Mudança: Linha 142: `pb-8 pt-12 sm:pt-20 md:pt-28` → `pb-8 pt-12 md:pt-16`. Linha 164: `text-4xl … sm:text-5xl md:text-7xl lg:text-8xl` → `text-4xl … md:text-5xl` e `mb-6` → `mb-4`. Linha 174: `mb-8 max-w-3xl text-base leading-relaxed sm:mb-10 sm:text-xl md:text-2xl` → `mb-8 max-w-2xl text-base md:text-lg`, e apagar o `<br />` das linhas 179 a 181. Linhas 193 e 202: `h-12 … rounded-xl … sm:h-14 … sm:px-10 sm:text-lg` → `h-12 rounded-lg px-8 text-base`. Linha 212: `mt-8 sm:mt-10` → `mt-6`. Linha 215: `-space-x-2.5` → `-space-x-1`. Linhas 76, 124 e 222: `text-[10px]` → `text-xs`.
- Arquivos: src/components/landing/HeroSection.tsx
- Aceite: Em 1366×768 o topo da moldura "app.fuxico…" fica em y < 700; subtítulo com no máximo 2 linhas; as 5 iniciais inteiras; `grep -nE "text-(6|7|8)xl|text-\[10px\]|h-14" src/components/landing/HeroSection.tsx` = 0.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E025
- Status: [ ]

#### E080 — Reorganizar Entregabilidade: faixa compacta de indicadores e tabela de domínios antes das verificações

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: Em 1366 a 1ª linha da tabela de domínios só aparece em y=932 (0 linhas visíveis): antes dela vêm título repetido, 4 cartões de 154 px com número de 39 px e 2 cartões de verificação de 171 px cada; em 1920 os campos `max-w-md` deixam uns 900 px mortos em cada um.
- Usuário percebe: Quem abre a tela vê logo quais domínios vão mal, sem rolar.
- Evidência: `src/components/dashboard/DeliverabilityTab.tsx:105`, `src/components/dashboard/DeliverabilityTab.tsx:139`, `src/components/dashboard/DeliverabilityTab.tsx:230`, `src/components/dashboard/DeliverabilityTab.tsx:333`, `src/components/dashboard/DeliverabilityTab.tsx:405`
- Mudança: 1) Apagar o h2 e manter só a frase de apoio (106) em `text-sm`; linha 103 vira `flex flex-wrap items-center justify-between gap-3`. 2) Indicadores: `grid grid-cols-2 gap-4 lg:grid-cols-4`, cada Card com `CardContent className="px-4 py-3"`, rótulo `text-xs text-muted-foreground`, número `text-2xl font-semibold tabular-nums`, apoio `text-xs`; remover a barra Progress (145), que repete o número. 3) Ordem: indicadores → tabela de domínios → verificações → histórico. 4) Os 2 cartões de verificação lado a lado em `grid gap-4 lg:grid-cols-2`, campo `flex-1` (sem `max-w-md`). 5) Botões "Verificar" com `variant="outline"`. 6) Tirar `mr-2` dos ícones dentro de Button (o botão já tem `gap-2`).
- Arquivos: src/components/dashboard/DeliverabilityTab.tsx
- Aceite: Em 1366x768: 1ª linha da tabela com topo <= 420 px e pelo menos 5 linhas visíveis; faixa de indicadores <= 96 px de altura; `grep -c "text-3xl\|max-w-md\|<Progress" src/components/dashboard/DeliverabilityTab.tsx` = 0.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E037, E038
- Status: [ ]

#### E081 — Alinhar a Auditoria à largura e à escala das outras abas

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: A aba tem 2 títulos principais (25 px no cabeçalho e 39 px no conteúdo), usa `container` e por isso ocupa só 83% da largura em 1920; a 1ª linha só surge em y=536 e 4 linhas de 56 px cabem em 1366. Aberta em /audit, a mesma tela começa colada no topo (título em y=0) e sem caminho de volta.
- Usuário percebe: O registro aparece mais cedo, com o dobro de linhas e na mesma régua das outras telas.
- Evidência: `src/pages/AuditLogs.tsx:102`, `src/pages/AuditLogs.tsx:104`, `src/pages/AuditLogs.tsx:105`, `src/pages/AuditLogs.tsx:155`, `src/pages/AuditLogs.tsx:186`
- Mudança: Raiz `container mx-auto space-y-6` → `space-y-6`; apagar o h1 (104-106) e manter a frase em `text-sm`; "Histórico de Eventos" vira título de card padrão, sem descrição. Em src/App.tsx, só na rota /audit, envolver `<AuditLogs />` em `<div className="mx-auto max-w-[1400px] space-y-6 p-4 md:p-6">` com link "Voltar ao painel" (`/`) e `<h1 className="text-xl md:text-2xl font-semibold">Auditoria de segurança</h1>`; o painel não abre aba pela URL, por isso não redirecionar. Células `px-3 py-2`; data `dd/MM/yyyy HH:mm` (segundos no `title`).
- Arquivos: src/pages/AuditLogs.tsx, src/App.tsx
- Aceite: Em 1366x768 na aba: 1 só h1 no documento, 1ª linha com topo <= 360 px e >= 8 linhas de 44 px; em 1920 a tabela vai até a mesma margem direita da aba Usuários; em /audit o título tem pelo menos 16 px acima.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E037, E044
- Status: [ ]

#### E082 — Usar o mesmo cabeçalho e a mesma largura nas 6 páginas avulsas

- Onda: 6 Demais telas
- Tipo: Padronização
- Problema: Cada página tem uma largura (672, 896, 1.152, 1.152, 672 e 1.400 px) e um cabeçalho próprio; Segurança não tem botão de voltar nem título principal, e o Voltar das outras sai do sistema quando a página é aberta direto por link.
- Usuário percebe: As páginas passam a parecer partes do mesmo sistema e o Voltar sempre leva a algum lugar.
- Evidência: `src/pages/Settings.tsx:270`, `src/pages/Security.tsx:22`, `src/pages/Permissions.tsx:214`, `src/pages/Roles.tsx:163`, `src/pages/TwoFactorAuth.tsx:201` (6 páginas, 4 larguras)
- Mudança: Em Settings, Security, Permissions, Roles, TwoFactorAuth e AdminObservability: trocar o cabeçalho feito à mão por `<NavigationHeader title description actions fallbackPath="/dashboard">` (componente pronto que hoje ninguém importa), com título `text-xl font-semibold md:text-2xl`; contêiner `mx-auto w-full max-w-[1400px] space-y-6 p-4 md:p-6`. Em TwoFactorAuth, `onBack` volta um passo quando step ≠ overview.
- Arquivos: src/components/navigation/NavigationHeader.tsx; src/pages/{Settings,Security,Permissions,Roles,TwoFactorAuth,AdminObservability}.tsx; src/features/security/components/SecurityDashboard.tsx
- Aceite: grep -E "max-w-(2xl|4xl|6xl)" nos contêineres das 6 páginas = 0; cada página tem exatamente 1 h1; abrir a URL direto e clicar em Voltar leva a /dashboard.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E037
- Status: [ ]

#### E083 — Encurtar o formulário de Webhooks para o histórico aparecer sem rolar tanto

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: O formulário ocupa cerca de 1.040 px: os 5 eventos vão um por linha com 70 px cada, e o primeiro registro do histórico só começa em y=1353 numa tela de 768 px.
- Usuário percebe: Dá para ver se os envios estão funcionando logo depois do formulário.
- Evidência: `src/components/dashboard/WebhookTab.tsx:229`, `src/components/dashboard/WebhookTab.tsx:233`, `src/components/dashboard/WebhookTab.tsx:193`, `src/components/dashboard/WebhookTab.tsx:268` (1º registro em y=1353)
- Mudança: Lista de eventos: `grid gap-3` → `grid gap-3 sm:grid-cols-2 xl:grid-cols-3`; caixa `items-start space-x-3` → `items-start gap-3` com Checkbox `mt-0.5`; URL e segredo lado a lado (`grid gap-4 md:grid-cols-2`); interruptor "Webhook ativo" no canto direito do cabeçalho do cartão, sem a caixa própria (254-264); "Salvar" sem `flex-1`, largura do conteúdo, alinhado à esquerda com "Testar conexão" ao lado.
- Arquivos: src/components/dashboard/WebhookTab.tsx
- Aceite: Em 1366×768 o cartão de configuração mede ≤ 560 px e o primeiro registro do histórico começa em y ≤ 900.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E036
- Status: [ ]

#### E084 — Mostrar quem é a pessoa na lista de perfis de acesso

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: A lista identifica cada pessoa por um código de 36 letras, a busca só aceita esse código, a linha mede 72 px e "admin" usa o vermelho de erro duas vezes (ponto e selo).
- Usuário percebe: Dá para achar a pessoa pelo e-mail e o vermelho deixa de sugerir problema.
- Evidência: `src/pages/Roles.tsx:263`, `src/pages/Roles.tsx:134`, `src/pages/Roles.tsx:258`, `src/pages/Roles.tsx:271`, `src/pages/Roles.tsx:220` (12 linhas só com código)
- Mudança: Buscar os e-mails com o hook `useUsersWithRoles` (já usado na aba Usuários) e montar um mapa user_id → e-mail; linha principal = e-mail em `text-sm font-medium truncate`, secundária = "ID 11111111… · desde 23/12/2026"; busca por e-mail ou ID, com placeholder "Buscar por e-mail ou ID…"; apagar o ponto colorido; selo Administrador `variant="default"` e Usuário `variant="secondary"`; linha `px-3 py-2` com borda entre linhas (≤ 56 px).
- Arquivos: src/pages/Roles.tsx
- Aceite: Digitar parte de um e-mail filtra a lista; nenhum elemento vermelho na lista em repouso; ≥ 8 linhas em 1366×768.
- Impacto: A · Esforço: M · Risco: M
- Depende de: —
- Status: [ ]

#### E085 — Dividir Observabilidade em abas por assunto

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: A página empilha 24 blocos e mede 19.879 px em 1366 (27.601 no celular), sem índice; a nota geral de saúde só aparece depois de 9 blocos.
- Usuário percebe: Quem investiga um problema chega ao bloco certo em um clique, em vez de rolar 26 telas.
- Evidência: `src/pages/AdminObservability.tsx:187`, `src/pages/AdminObservability.tsx:275`, `src/pages/AdminObservability.tsx:620`, `src/pages/AdminObservability.tsx:623`, `src/pages/AdminObservability.tsx:656` (19.879 px em 1366)
- Mudança: Manter no topo os 4 números e o SystemHealthScoreCard; abaixo, `<Tabs>` com o valor na URL (`?secao=`): Resumo (pedidos LGPD, checagem 24h, alertas críticos), Rotinas (cron e fila de falhas), Webhooks (circuito, taxas, reenvios), Banco (saúde, integridade, travas, regressões, inchaço, partições, conexões), Índices (4 painéis), Segurança (RLS e postura). Cada TabsContent só monta os seus painéis.
- Arquivos: src/pages/AdminObservability.tsx
- Aceite: Nenhuma aba passa de 5.000 px em 1366 com os dados de teste; recarregar a página mantém a aba; o score aparece em y ≤ 400.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E082
- Status: [ ]

#### E086 — Compactar os relatórios agendados em linhas (Relatórios e Analytics Avançado)

- Onda: 6 Demais telas
- Tipo: Ajuste
- Problema: Cada relatório ocupa cerca de 322 px de altura para 4 dados: 12 relatórios fazem a página ter 4.833 px, só 1 cabe inteiro em 1366×768, e em 1920 px as duas datas ficam a 766 px uma da outra.
- Usuário percebe: A pessoa vê a lista de relatórios de uma vez, em vez de rolar 6 telas.
- Evidência: `src/components/dashboard/ReportsTab.tsx:197`, `src/components/dashboard/ReportsTab.tsx:202`, `src/components/dashboard/ReportsTab.tsx:235`, `src/components/dashboard/ReportsTab.tsx:245`, `src/components/dashboard/ReportsTab.tsx:182` (12 cartões de ~322 px)
- Mudança: Trocar os cartões internos por linhas de no máximo 72 px em 1366: `<ul className="divide-y rounded-lg border">` com cada item `flex flex-col gap-2 p-4 md:flex-row md:items-center md:gap-4`: nome (`h4`, `truncate`) + selos na 1ª coluna `flex-1 min-w-0`; "Próximo envio" e "Último envio" em `w-40 text-sm`; ações à direita ("Gerar agora" `size="sm"`, excluir, chave). Métricas e destinatários, com o campo de adicionar, vão para dentro de um `Collapsible` por item, fechado, com o botão "Ver destinatários (2)". Relatório desligado: tirar `opacity-60`, mostrar selo `outline` "Pausado"
- Arquivos: src/components/dashboard/ReportsTab.tsx
- Aceite: Em 1366 px com 12 relatórios fechados, cada item ≤ 72 px e a página ≤ 1.500 px; `grep -n "opacity-60" src/components/dashboard/ReportsTab.tsx` = 0
- Impacto: A · Esforço: M · Risco: M
- Depende de: E036
- Status: [ ]

### Onda 7 — Estados e retorno

#### E087 — Criar o estado de erro padrão com "Tentar de novo"

- Onda: 7 Estados e retorno
- Tipo: Padronização
- Problema: NÃO VERIFICADO VISUALMENTE: o EmptyState tem 18 tipos e nenhum de erro: Enquetes mostra a falha com a ilustração de "sem relatórios" e sem botão.
- Usuário percebe: Quando algo falha, a pessoa sabe que falhou e tem um botão para tentar outra vez.
- Evidência: `src/components/ui/empty-state.tsx:36`, `src/components/ui/empty-state-configs.tsx:78` (18 tipos; 0 de erro)
- Mudança: Criar `src/components/ui/error-state.tsx`: ícone AlertTriangle 48 px `text-destructive`, título "Não foi possível carregar <coisa>", texto "Verifique sua conexão e tente de novo.", `<Button variant="outline" onClick={onRetry} disabled={isRetrying}>{isRetrying ? "Tentando…" : "Tentar de novo"}</Button>` e `role="alert"`. Usar já em PollsTab.
- Arquivos: src/components/ui/error-state.tsx (novo), PollsTab.tsx
- Aceite: Em `tab-polls` com falha de rede aparecem o título de erro e o botão, e clicar refaz a busca.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E088 — Mostrar erro no Início em vez de zeros

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Com o servidor respondendo erro, a captura em 1366 é idêntica à de conta vazia: 0, 0, 0, 0.0% e "↘ 0%" em vermelho. A tela nunca lê `isError`, o hook ignora o erro da busca reserva, e eventos e devoluções engolem a falha no log.
- Usuário percebe: Quando algo falha, a tela diz que falhou e oferece tentar de novo; ninguém acha que perdeu os dados.
- Evidência: `src/components/dashboard/DashboardHome.tsx:56`, `src/components/dashboard/DashboardHome.tsx:63`, `src/components/dashboard/DashboardHome.tsx:110`, `src/components/dashboard/DashboardHome.tsx:163`, `src/features/tracking/hooks/use-tracking.ts:192` (5 blocos afetados (números, nível, gráfico, eventos e devoluções))
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. Em useTrackingStats, ler `error` das duas consultas da busca reserva e fazer `throw`; idem em `useTrackingTrends`. No Início: usar `isError` e `refetch`; com erro nos números, trocar grade e nível por um único bloco de erro (título "Não foi possível carregar seus números", texto "Verifique a conexão e tente de novo.", botão outline "Tentar de novo" → refetch). Em loadRecentData, checar `error` de cada consulta e guardar `eventsError`/`bouncesError`; os dois cards e o gráfico mostram o mesmo bloco em versão curta. Zero só aparece quando a resposta veio com sucesso.
- Arquivos: src/components/dashboard/DashboardHome.tsx, src/features/tracking/hooks/use-tracking.ts, src/hooks/use-tracking-trends.ts, src/components/dashboard/home/RealtimeEvents.tsx, src/components/dashboard/home/BounceAlerts.tsx, src/components/dashboard/home/WeeklyTrendChart.tsx
- Aceite: Com 500 em rest/v1, a tela mostra "Tentar de novo" e nenhum "0" nos cartões; com conta vazia continua mostrando 0; clicar em "Tentar de novo" refaz a busca
- Impacto: A · Esforço: M · Risco: M
- Depende de: E087
- Status: [ ]

#### E089 — Trocar o falso vazio por erro em 6 telas de Engajamento

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Nas 5 telas a falha de busca é ignorada: as capturas de erro mostram `0`, `Nenhuma campanha criada` ou `Nenhum teste A/B criado`, com convite para criar o primeiro.
- Usuário percebe: Quando a internet falha, a tela diz isso e oferece tentar de novo; ninguém acha que perdeu os dados.
- Evidência: `src/components/dashboard/LeadScoringTab.tsx:108`, `src/components/dashboard/FollowUpTab.tsx:69`, `src/components/dashboard/CampaignsTab.tsx:57`, `src/components/dashboard/ABTestingTab.tsx:79`, `src/components/dashboard/TemplatesTab.tsx:30`, `src/components/dashboard/UnsubscribeTab.tsx:26`, `src/components/dashboard/UnsubscribeTab.tsx:103`, `src/components/dashboard/UnsubscribeTab.tsx:252`, `src/hooks/use-unsubscribed-emails.ts:123` (5 telas)
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. Ler `isError` e `refetch` (em `use-ab-tests` e `use-email-templates`, que já devolvem `error`, acrescentar `refetch`); quando houver erro, devolver `EmptyState` com `Não foi possível carregar <coisa>`, `Verifique a conexão e tente de novo.` e botão outline `Tentar de novo`, no lugar de KPIs e lista.
  - Mesmo padrão, mesma etapa:
    - Avisar quando a Lista de exclusão não carrega, em vez de mostrar zero bloqueados: Exportar `refetch` no hook; na tela ler `error` e, antes do conteúdo, devolver `EmptyState` com título `Não foi possível carregar a lista de exclusão`, descrição `Os bloqueios continuam salvos. Verifique a conexão e tente de novo.` e botão outline `Tentar de novo` que chama `refetch`; sem KPIs nesse estado.
- Arquivos: src/components/dashboard/{LeadScoringTab,FollowUpTab,CampaignsTab,ABTestingTab,TemplatesTab}.tsx, src/hooks/{use-ab-tests,use-email-templates}.ts, src/components/dashboard/UnsubscribeTab.tsx, src/hooks/use-unsubscribed-emails.ts
- Aceite: Com a consulta respondendo 500, cada uma das 5 telas mostra `Tentar de novo` e nenhum texto `Nenhum` ou `Nenhuma`
  - Avisar quando a Lista de exclusão não carrega, em vez de mostrar zero bloqueados: Com a consulta respondendo 500, a tela não contém `0` nos KPIs nem `Nenhum e-mail`, e mostra `Tentar de novo`
- Impacto: A · Esforço: M · Risco: B
- Depende de: E087
- Status: [ ]

#### E090 — Parar de dizer "dentro dos limites" quando os alertas não carregaram

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Com a consulta em erro a tela mostra 0 alertas, um visto verde e "Todas as taxas de bounce estão dentro dos limites", igual à tela sem problema nenhum.
- Usuário percebe: Falha de carregamento deixa de virar um "está tudo bem" falso.
- Evidência: `src/components/dashboard/BounceAlertsTab.tsx:182`, `src/components/dashboard/BounceAlertsTab.tsx:186`, `src/hooks/use-bounce-alerts.ts:230`, `src/hooks/use-bounce-alerts.ts:232`
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. No hook expor `isError: alertsQuery.isError || thresholdsQuery.isError` e `refetch` das duas consultas. Na tela, antes dos cartões: se `isError`, `<EmptyState type="notifications" title="Não foi possível carregar os alertas" description="Não sabemos se há devoluções acima do limite agora." action={<Button variant="outline" onClick={() => refetch()}>Tentar de novo</Button>} />` no lugar de cartões e lista.
- Arquivos: src/components/dashboard/BounceAlertsTab.tsx, src/hooks/use-bounce-alerts.ts
- Aceite: Com bounce_alerts respondendo 500, a tela não contém "dentro dos limites" nem o cartão "0"; mostra "Tentar de novo".
- Impacto: A · Esforço: P · Risco: B
- Depende de: E087
- Status: [ ]

#### E091 — Impedir que a Configuração mostre valores padrão e "salve" sem salvar

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Quando a configuração não carrega, a tela exibe 08:00, 18:00, 50 e 200 como se fossem os valores gravados, some com os domínios, e o botão "Salvar" não faz nada nem avisa.
- Usuário percebe: Ninguém altera regras de alerta achando que gravou.
- Evidência: `src/components/dashboard/AuditConfigTab.tsx:35`, `src/components/dashboard/AuditConfigTab.tsx:40`, `src/components/dashboard/AuditConfigTab.tsx:44`, `src/components/dashboard/AuditConfigTab.tsx:70`
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. Ler `isError` e `refetch` de useAuditConfig; se `isError` ou não houver `config`, renderizar só `EmptyState type="search"` "Não foi possível carregar a configuração" + "Tentar de novo" e não montar o formulário. Remover o `return` silencioso da linha 70, que deixa de ser alcançável; botão em andamento "Salvando…".
- Arquivos: src/components/dashboard/AuditConfigTab.tsx
- Aceite: Com a tabela de configuração respondendo 500, a tela não mostra "08:00" nem "200" e não há botão de salvar; "Tentar de novo" monta o formulário com os valores gravados.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E087
- Status: [ ]

#### E092 — Avisar quando a configuração de webhook não carrega

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: O hook descarta o erro do banco: numa falha, Slack/Teams e Webhooks abrem como se nada estivesse configurado (URL vazia, 3 eventos marcados, "Nenhum webhook enviado") e salvar ali grava por cima da configuração real.
- Usuário percebe: Quem vê a tela sabe que houve falha e não apaga a integração sem querer.
- Evidência: `src/hooks/use-webhook.ts:38`, `src/hooks/use-webhook.ts:60`, `src/components/dashboard/SlackTeamsTab.tsx:37`, `src/components/dashboard/WebhookTab.tsx:58`, `src/components/dashboard/WebhookTab.tsx:59` (2 consultas, 2 telas)
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. Nas duas consultas, `const { data, error } =` e `if (error) throw error;`. Em SlackTeamsTab e WebhookTab ler `isError` e `refetch`: com erro na configuração, trocar o formulário inteiro por EmptyState de erro com título "Não foi possível carregar <coisa>", descrição "Verifique a conexão e tente de novo." e Button variant="outline" "Tentar de novo" chamando refetch(); com erro no histórico, o mesmo só dentro do cartão do histórico.
- Arquivos: src/hooks/use-webhook.ts; src/components/dashboard/{SlackTeamsTab,WebhookTab}.tsx
- Aceite: Com a consulta respondendo 500, as duas abas mostram o aviso de erro e nenhum botão Salvar; "Tentar de novo" refaz a consulta.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E087
- Status: [ ]

#### E093 — Tirar os números inventados do painel de WhatsApp

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Os 4 números do topo (156 enviadas, 148 entregues, 124 lidas, 67 respondidas) são constantes no código e aparecem iguais até para quem nunca configurou o WhatsApp (captura "vazio", com selo Inativo).
- Usuário percebe: A tela deixa de mostrar resultado que não existe; quem usa pode confiar no que lê.
- Evidência: `src/components/dashboard/WhatsAppIntegrationTab.tsx:58`, `src/components/dashboard/WhatsAppIntegrationTab.tsx:59`, `src/components/dashboard/WhatsAppIntegrationTab.tsx:80`, `src/components/dashboard/WhatsAppIntegrationTab.tsx:143` (4 números fixos)
- Mudança: Remover o estado `stats` (58-63), a interface WhatsAppStats (38-43), `statsItems` (79-84) e o bloco Stats (142-160), com os imports que ficarem sem uso (Send, Users, motion). Não pôr zero nem traço no lugar: enquanto não houver contagem real, a faixa não existe e o formulário sobe.
- Arquivos: src/components/dashboard/WhatsAppIntegrationTab.tsx
- Aceite: grep -nE "156|148,|124,|67," no arquivo = 0; a aba abre com o cartão de configuração no lugar da faixa de números.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E094 — Parar de inventar números na Segmentação quando não há dados

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Com erro, carregando ou sem contatos, a tela mostra 15, 35, 30 e 20 contatos como se fossem reais; com 200 contatos engajados e 0 nos outros grupos, mostra 200 (100%) e mais 35, 30 e 20.
- Usuário percebe: Se não há dados, a tela diz isso, em vez de mostrar contatos que não existem.
- Evidência: `src/components/dashboard/SmartSegmentationTab.tsx:49`, `src/components/dashboard/SmartSegmentationTab.tsx:61`, `src/components/dashboard/SmartSegmentationTab.tsx:63`, `src/components/dashboard/SmartSegmentationTab.tsx:66`, `src/components/dashboard/SmartSegmentationTab.tsx:70` (5 valores de reserva)
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. Na busca, ler `error` e fazer `throw`; usar `isLoading`, `isError`, `refetch`. Trocar `|| 100`, `|| 15`, `|| 35`, `|| 30`, `|| 20` por contagem real (percentual 0 quando total = 0). Carregando: 4 `Skeleton h-24` + 2 `Skeleton h-80`. Erro: `<EmptyState type="analytics" size="sm" title=… description=… action={<Button variant="outline" onClick={() => refetch()}>Tentar de novo</Button>} />` com "Não foi possível carregar os segmentos". Vazio: `EmptyState type="leads"` "Nenhum contato pontuado ainda" / "Os grupos aparecem quando seus contatos abrirem ou clicarem em e-mails rastreados."
- Arquivos: src/components/dashboard/SmartSegmentationTab.tsx
- Aceite: `grep -nE "\|\| (100|15|35|30|20)\b" src/components/dashboard/SmartSegmentationTab.tsx` = 0; com a consulta falhando aparece "Tentar de novo" e nenhum número; a soma dos grupos é igual ao total de contatos
- Impacto: A · Esforço: M · Risco: B
- Depende de: E087
- Status: [ ]

#### E095 — Mostrar erro ou vazio em Entregabilidade em vez de reputação 0 ou 50

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Quando a consulta falha, a tela mostra "0/100 N/A", "0%" de entrega, "0%" de devolução em verde com seta para baixo e "Nenhum domínio de envio encontrado"; o erro existe no hook e a tela não o lê.
- Usuário percebe: Uma falha de conexão deixa de parecer reputação destruída (ou devolução perfeita).
- Evidência: `src/components/dashboard/DeliverabilityTab.tsx:78`, `src/components/dashboard/DeliverabilityTab.tsx:140`, `src/components/dashboard/DeliverabilityTab.tsx:180`, `src/components/dashboard/DeliverabilityTab.tsx:400`, `src/hooks/use-deliverability.ts:260`, `src/hooks/use-deliverability.ts:121`, `src/hooks/use-deliverability.ts:246`, `src/components/dashboard/DeliverabilityTab.tsx:159`, `src/components/dashboard/DeliverabilityTab.tsx:398`
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. Ler `error` de useDeliverability; se houver, renderizar no lugar de indicadores e tabela `<EmptyState type="analytics" title="Não foi possível carregar a entregabilidade" description="Verifique sua conexão e tente de novo." action={<Button variant="outline" onClick={() => refetch()}>Tentar de novo</Button>} />`. Expor `snapshotsError` e `refetchSnapshots` no hook e, no cartão de histórico, usar o mesmo modelo em vez de "Nenhum snapshot gravado ainda".
  - Mesmo padrão, mesma etapa:
    - Não inventar nota de reputação para conta sem envio: Hook: `: 50` → `: null` (tipo `number | null`). Tela: se `domains.length === 0`, não renderizar a faixa de indicadores nem a tabela e mostrar um único `EmptyState type="analytics"` com título "Ainda não há envios para medir", descrição "Os números aparecem depois do primeiro e-mail rastreado." e ação "Criar e-mail rastreado" (mesma ação do botão "+ Novo"). As verificações de domínio continuam disponíveis.
- Arquivos: src/components/dashboard/DeliverabilityTab.tsx, src/hooks/use-deliverability.ts
- Aceite: Com a RPC respondendo 500, a tela não contém "0%", "/100" nem "Nenhum domínio"; mostra o texto de erro e "Tentar de novo", que refaz a chamada.
  - Não inventar nota de reputação para conta sem envio: Com lista vazia, a tela não contém "Regular", "Crítico", "50" nem "%"; `grep -c ": 50," src/hooks/use-deliverability.ts` = 0.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E087
- Status: [ ]

#### E096 — Parar de dizer "Sua conta está segura" quando os dados de segurança falham

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Com falha na consulta, a Visão geral mostra 0 sessões, 0 alertas em verde, "Nenhuma tentativa falha" e "Sua conta está segura" (captura de erro idêntica à de vazio).
- Usuário percebe: Numa tela de segurança, falha deixa de parecer tranquilidade.
- Evidência: `src/features/security/components/SecurityOverviewCards.tsx:41`, `src/features/security/components/SecurityOverviewCards.tsx:107`, `src/features/security/components/SecurityAlertsList.tsx:102`, `src/features/security/components/ActiveSessionsList.tsx:150`, `src/features/security/components/SecurityEventsList.tsx:124`, `src/features/security/components/SecurityAlertsList.tsx:101`, `src/features/security/components/GeoWhitelistPanel.tsx:75`, `src/features/security/components/GeoWhitelistPanel.tsx:186`, `src/features/security/components/LockedAccountsPanel.tsx:272`, `src/features/security/components/IPWhitelistPanel.tsx:39`, `src/features/security/components/MFASettingsPanel.tsx:49`, `src/pages/TwoFactorAuth.tsx:65`, `src/pages/TwoFactorAuth.tsx:247`, `src/pages/TwoFactorAuth.tsx:253` (7 consultas sem erro tratado)
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. Nos 3 componentes de lista ler `isError` e `refetch` e, antes do caso vazio, mostrar EmptyState de erro com título "Não foi possível carregar <coisa>", descrição "Verifique a conexão e tente de novo." e Button variant="outline" "Tentar de novo" chamando refetch(). Nos cartões, com erro: valor "—", descrição "Não foi possível carregar" e ícone cinza (`bg-muted text-muted-foreground`).
  - Mesmo padrão, mesma etapa:
    - Não dizer que a conta está segura quando a busca de alertas falha: Só mostrar o visto quando a busca terminou com sucesso; com erro, `ErrorState coisa="os alertas de segurança"`. Mesmo tratamento em LockedAccountsPanel, GeoWhitelistPanel, IPWhitelistPanel, BlockedIPsPanel e PasswordResetRequestsPanel; nos cards do topo, "—" no lugar de 0.
    - Mostrar erro nas listas de IPs, países, contas bloqueadas, senhas e duas etapas: Em cada useQuery ler `isError` e `refetch`; com erro, o CardContent mostra só EmptyState de erro com título "Não foi possível carregar <coisa>", descrição "Verifique a conexão e tente de novo." e Button variant="outline" "Tentar de novo" chamando refetch(), sem faixa de estado, contadores nem busca; em MFASettingsPanel o erro substitui os cartões e esconde "Ativar MFA".
    - Não oferecer "Configurar MFA" quando o estado não carregou: Criar estado `loadError`; no catch, `setLoadError(true)`; na visão geral, com erro, mostrar EmptyState de erro com título "Não foi possível carregar <coisa>", descrição "Verifique a conexão e tente de novo." e Button variant="outline" "Tentar de novo" chamando refetch() (chamando loadMFASettings) no lugar do cartão.
- Arquivos: src/features/security/components/{SecurityOverviewCards,SecurityAlertsList,ActiveSessionsList,SecurityEventsList}.tsx, src/features/security/components/{GeoWhitelistPanel,LockedAccountsPanel,IPWhitelistPanel,BlockedIPsPanel,PasswordResetRequestsPanel,MFASettingsPanel}.tsx, src/pages/TwoFactorAuth.tsx
- Aceite: Com as consultas em 500: texto "Sua conta está segura" ausente, nenhum "0" e nenhum ícone verde nos cartões.
  - Não dizer que a conta está segura quando a busca de alertas falha: Com as respostas em 500, `/security` não contém o texto "Sua conta está segura".
  - Mostrar erro nas listas de IPs, países, contas bloqueadas, senhas e duas etapas: Com cada tabela em 500, o painel mostra o aviso e nenhum dos textos citados; grep -L "isError" nos 6 arquivos = vazio.
  - Não oferecer "Configurar MFA" quando o estado não carregou: Com mfa_settings em 500 o botão "Configurar" não aparece e "Tentar de novo" refaz a leitura.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E087
- Status: [ ]

#### E097 — Parar de mostrar zero e "tudo certo" quando Observabilidade falha

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: As 7 consultas da página não tratam erro: a falha vira "0" com selo OK em pedidos LGPD atrasados, 0/0 conexões, "Nenhuma regressão detectada" e "Nenhuma falha registrada". NÃO VERIFICADO VISUALMENTE.
- Usuário percebe: O painel feito para achar problema deixa de esconder problema.
- Evidência: `src/pages/AdminObservability.tsx:280`, `src/pages/AdminObservability.tsx:291`, `src/pages/AdminObservability.tsx:232`, `src/pages/AdminObservability.tsx:420`, `src/pages/AdminObservability.tsx:559`, `src/components/admin/CriticalAlertsPanel.tsx:503`, `src/components/admin/CriticalAlertsPanel.tsx:562`, `src/components/admin/IndexAdvisorPanel.tsx:149`, `src/components/admin/IndexUsageDashboard.tsx:183`, `src/components/admin/SystemHealthScoreCard.tsx:89` (7 consultas)
- Mudança: Extrair para src/components/admin/PanelState.tsx o tratamento que já existe em SecurityPosturePanel.tsx:78-99 (caixa de erro e carregamento) com botão "Tentar de novo", e usar nos 7 blocos; nos 4 números do topo, com erro, valor "—" e "Não foi possível carregar" embaixo; sevBadge só aparece com dado.
  - Mesmo padrão, mesma etapa:
    - Tratar erro nos 4 painéis de Observabilidade que ainda não tratam: Usar o PanelState criado para a página nos 2 blocos de CriticalAlertsPanel, em IndexAdvisorPanel, nos 3 de IndexUsageDashboard (183, 234/287, 339) e em SystemHealthScoreCard, onde o `error` da RPC passa a ficar em estado e a mostrar o aviso no lugar de "Calculando…".
- Arquivos: src/pages/AdminObservability.tsx; src/components/admin/PanelState.tsx (novo); src/components/admin/SecurityPosturePanel.tsx, src/components/admin/{CriticalAlertsPanel,IndexAdvisorPanel,IndexUsageDashboard,SystemHealthScoreCard}.tsx
- Aceite: Com todas as RPCs em 500: nenhum selo OK, nenhum "0" e 7 avisos com "Tentar de novo".
  - Tratar erro nos 4 painéis de Observabilidade que ainda não tratam: Com as RPCs em 500, os 4 painéis mostram aviso; "Calculando…" some em até 15 s.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E087
- Status: [ ]

#### E098 — Mostrar erro com "Tentar de novo" na lista de e-mails, sem virar lista vazia

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: A consulta descarta `isError`: a falha termina em "Nenhum email rastreado"; durante a espera a tela é só um giro no centro e os filtros somem (visto na captura de erro).
- Usuário percebe: Quem está sem conexão entende que houve falha e tenta de novo, em vez de achar que perdeu os e-mails.
- Evidência: `src/components/dashboard/EmailTable.tsx:196`, `src/components/dashboard/EmailTable.tsx:227`, `src/components/dashboard/EmailTable.tsx:251`
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. 1) `const { data, isLoading, isError, refetch } = useTrackedEmails(...)`. 2) Tirar o `return` antecipado do giro: a barra de filtros fica sempre na tela e, no lugar da lista, 8 linhas `<Skeleton className="h-14 w-full" />`. 3) Se `isError && !externalEmails`: `EmptyState` de `ui/empty-state` com título "Não foi possível carregar os e-mails", descrição "Verifique sua conexão." e `action={<Button variant="outline" onClick={() => refetch()}>Tentar de novo</Button>}`, antes do teste de lista vazia
- Arquivos: src/components/dashboard/EmailTable.tsx
- Aceite: Com a RPC `get_emails_with_stats` e a consulta reserva respondendo 500, a tela mostra "Tentar de novo" e não mostra "Nenhum"; os filtros aparecem durante o carregamento
- Impacto: A · Esforço: P · Risco: B
- Depende de: E087
- Status: [ ]

#### E099 — Mostrar erro em Links e em Documentos em vez do convite para criar o primeiro

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Com erro no servidor, Links mostra "Crie seu primeiro link rastreável" e Documentos mostra "Nenhum documento rastreado": as capturas de erro e de vazio são idênticas.
- Usuário percebe: A pessoa não pensa que os links e documentos foram apagados nem cria tudo de novo.
- Evidência: `src/components/dashboard/LinksTab.tsx:38`, `src/components/dashboard/LinksTab.tsx:81`, `src/components/dashboard/DocumentsTab.tsx:42`, `src/components/dashboard/DocumentsTab.tsx:86` (2 telas)
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. Ler também `isError` e `refetch` de `useTrackedLinks` / `useTrackedDocuments`; antes do teste de vazio, `isError` → `EmptyState` (type `links` / `documents`) com título "Não foi possível carregar os links" / "Não foi possível carregar os documentos" e `action={<Button variant="outline" onClick={() => refetch()}>Tentar de novo</Button>}`. No erro, não mostrar o botão de criar dentro do aviso
- Arquivos: src/components/dashboard/LinksTab.tsx, src/components/dashboard/DocumentsTab.tsx
- Aceite: Com `standalone_tracked_links` e `tracked_documents` respondendo 500, as telas mostram "Tentar de novo" e nenhuma mostra "primeiro link" ou "Nenhum documento"
- Impacto: A · Esforço: P · Risco: B
- Depende de: E087
- Status: [ ]

#### E100 — Parar de mostrar zero quando o Histórico falha ao carregar

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: A consulta troca o erro por lista vazia (`return []`): a captura de erro mostra "0", "0%", "0", "0" e a tabela diz "Nenhum registro encontrado."; o gráfico manda recarregar a página, sem botão.
- Usuário percebe: Números errados deixam de parecer verdadeiros e há um botão para tentar de novo.
- Evidência: `src/pages/TrackingAnalytics.tsx:61`, `src/pages/TrackingAnalytics.tsx:63`, `src/pages/TrackingAnalytics.tsx:156`, `src/pages/TrackingAnalytics.tsx:282`, `src/components/dashboard/TrackingMonthlyChart.tsx:35` (4 indicadores e 1 tabela)
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. 1) Linhas 61 a 64: `if (error) throw error;`. 2) Ler `isError` e `refetch`. 3) Indicadores: carregando → `<Skeleton className="h-8 w-20" />`; erro → "—". 4) Tabela: carregando → 8 linhas de Skeleton no lugar do giro (linha 236); erro → `EmptyState` "Não foi possível carregar o histórico" + "Tentar de novo". 5) Gráfico: nova prop `onRetry` ligada ao `refetch` da consulta mensal e a linha 35 vira `Button variant="outline" size="sm"` "Tentar de novo"
- Arquivos: src/pages/TrackingAnalytics.tsx, src/components/dashboard/TrackingMonthlyChart.tsx
- Aceite: Com `v_tracking_summary` respondendo 500 os 4 indicadores mostram "—" e há 2 botões "Tentar de novo"; `grep -c "return \[\]" src/pages/TrackingAnalytics.tsx` = 0
- Impacto: A · Esforço: P · Risco: B
- Depende de: E087
- Status: [ ]

#### E101 — Mostrar o erro em Tendências em vez de 0,0%

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Quando a consulta falha, a tela mostra "0.0%", três selos "Estável" e um gráfico plano, igual ao estado vazio, porque o hook ignora o erro; e, se o erro chegasse, a mensagem seria "Dados insuficientes".
- Usuário percebe: A pessoa fica sabendo que houve uma falha e pode tentar de novo, em vez de achar que as aberturas zeraram.
- Evidência: `src/hooks/use-trend-prediction.ts:73`, `src/hooks/use-trend-prediction.ts:80`, `src/components/dashboard/TrendPredictionTab.tsx:67`, `src/components/dashboard/TrendPredictionTab.tsx:73` (2 consultas sem tratamento de erro)
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. No hook, `const { data, error }` nas duas consultas e `if (error) throw error`. Na tela, separar: `error` → `<EmptyState type="analytics" size="sm" title=… description=… action={<Button variant="outline" onClick={() => refetch()}>Tentar de novo</Button>} />` com "Não foi possível carregar as tendências"; total de e-mails, aberturas e cliques do histórico = 0 → `EmptyState type="analytics"` "Ainda não há dados para prever" / "A previsão aparece depois dos primeiros dias com e-mails rastreados."; `isLoading` mantém o esqueleto, com o formato da faixa + gráfico
- Arquivos: src/hooks/use-trend-prediction.ts, src/components/dashboard/TrendPredictionTab.tsx
- Aceite: Com a consulta falhando, "Tentar de novo" aparece e `0,0%` não; com 0 eventos aparece o estado vazio, sem gráfico
- Impacto: A · Esforço: P · Risco: B
- Depende de: E087
- Status: [ ]

#### E102 — Mostrar o erro em Relatórios em vez de zeros e lista vazia

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Com a busca falhando, a tela mostra 0, 0, 0 e 0 e o convite "Nenhum relatório agendado", idêntica à de quem nunca criou um relatório.
- Usuário percebe: Quem já tem relatórios não vê mais a lista "sumir" quando a conexão falha.
- Evidência: `src/components/dashboard/ReportsTab.tsx:25`, `src/components/dashboard/ReportsTab.tsx:86`, `src/components/dashboard/ReportsTab.tsx:87`, `src/components/dashboard/ReportsTab.tsx:145`, `src/components/dashboard/ReportsTab.tsx:183` (3 buscas sem estado de erro)
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. Ler `error` e `refetch` de `useScheduledReports`, `isError`/`isLoading` de `useTrackedEmails` e `useTrackingStats`. Lista com erro: `<EmptyState type="analytics" size="sm" title=… description=… action={<Button variant="outline" onClick={() => refetch()}>Tentar de novo</Button>} />` com "Não foi possível carregar os relatórios". Números: carregando `Skeleton h-8 w-16`; erro "—" com "Não carregou" em `text-xs`. "Exportar dados" desabilitado enquanto `emails` não chega ou falha
- Arquivos: src/components/dashboard/ReportsTab.tsx, src/hooks/use-scheduled-reports.ts
- Aceite: Com as 3 buscas falhando: 0 ocorrências de "Nenhum relatório agendado" e do número 0 nos cartões; "Tentar de novo" visível; exportar desabilitado
- Impacto: A · Esforço: P · Risco: B
- Depende de: E087
- Status: [ ]

#### E103 — Mostrar erro em vez de tela em branco no WhatsApp

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Quando a configuração falha ao carregar, a aba inteira some: `if (!config) return null` deixa a área de conteúdo vazia (captura de erro).
- Usuário percebe: A pessoa entende o que houve e pode tentar de novo.
- Evidência: `src/components/dashboard/WhatsAppIntegrationTab.tsx:94`, `src/components/dashboard/WhatsAppIntegrationTab.tsx:46`, `src/hooks/use-whatsapp-config.ts:116`
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. O hook já devolve `error`: passar a devolver também `refetch`; no componente, `if (error || !config) return` EmptyState de erro com título "Não foi possível carregar <coisa>", descrição "Verifique a conexão e tente de novo." e Button variant="outline" "Tentar de novo" chamando refetch().
- Arquivos: src/components/dashboard/WhatsAppIntegrationTab.tsx; src/hooks/use-whatsapp-config.ts
- Aceite: Com a consulta em 500, a aba mostra título, texto e "Tentar de novo"; grep "return null" no componente = 0.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E087
- Status: [ ]

#### E104 — Diferenciar "falhou" de "nenhum" em API & Zapier e em Domínio próprio

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Uma falha de leitura mostra "Nenhuma chave criada", igual a uma conta nova, e leva a pessoa a gerar outra chave sem precisar.
- Usuário percebe: Ninguém cria chave repetida achando que as antigas sumiram.
- Evidência: `src/components/dashboard/ApiKeysTab.tsx:68`, `src/components/dashboard/ApiKeysTab.tsx:247`, `src/components/dashboard/ApiKeysTab.tsx:251`, `src/components/dashboard/CustomDomainsTab.tsx:195`, `src/components/dashboard/CustomDomainsTab.tsx:398`, `src/hooks/use-custom-domains.ts:116`
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. Ler `isError` e `refetch` de useApiKeys e pôr antes do caso vazio (246) um caso `isError` com EmptyState de erro com título "Não foi possível carregar <coisa>", descrição "Verifique a conexão e tente de novo." e Button variant="outline" "Tentar de novo" chamando refetch().
  - Mesmo padrão, mesma etapa:
    - Diferenciar "falhou" de "nenhum domínio" em Domínio próprio: Ler `isError` de useCustomDomain e inserir, depois de `isLoading`, um caso `isError` com EmptyState de erro com título "Não foi possível carregar <coisa>", descrição "Verifique a conexão e tente de novo." e Button variant="outline" "Tentar de novo" chamando refetch(); o formulário de cadastro não aparece nesse caso.
- Arquivos: src/components/dashboard/ApiKeysTab.tsx, src/components/dashboard/CustomDomainsTab.tsx
- Aceite: Com a consulta em 500 aparece o aviso de erro e o texto "Nenhuma chave criada" não aparece.
  - Diferenciar "falhou" de "nenhum domínio" em Domínio próprio: Com a consulta em 500 o botão de adicionar domínio não existe na tela e o aviso de erro aparece.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E087
- Status: [ ]

#### E105 — Só dizer "Permissões salvas" quando o banco confirmar

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: O laço que grava as permissões não lê o erro de cada gravação: se uma falhar, a tela mostra "Permissões salvas com sucesso" e limpa a lista de mudanças. NÃO VERIFICADO VISUALMENTE.
- Usuário percebe: Ninguém sai achando que mudou o acesso de alguém sem ter mudado.
- Evidência: `src/pages/Permissions.tsx:144`, `src/pages/Permissions.tsx:151`, `src/pages/Permissions.tsx:162`, `src/pages/Permissions.tsx:126` (3 gravações sem checagem)
- Mudança: Em cada chamada das linhas 126, 144 e 151: `const { error } = await ...; if (error) throw error;`. No onError manter `pendingChanges` como está e usar a mensagem "Não foi possível salvar as permissões. Suas marcações continuam na tela."
- Arquivos: src/pages/Permissions.tsx
- Aceite: Com role_permissions em 500 no salvar, aparece erro e o botão continua "Salvar (n)"; a mensagem de sucesso não aparece.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E052
- Status: [ ]

#### E106 — Separar erro de "nenhum aviso" nas duas telas de notificações

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: A falha de carga cai no estado "Nenhuma notificação — Suas notificações aparecerão aqui", porque a tela não lê o erro que o hook já devolve.
- Usuário percebe: Quem tem avisos não é informado de que não tem nenhum.
- Evidência: `src/components/dashboard/NotificationHistoryTab.tsx:159`, `src/components/dashboard/NotificationHistoryTab.tsx:374`, `src/components/dashboard/NotificationHistoryTab.tsx:378`, `src/hooks/use-notification-history.ts:26`, `src/components/dashboard/PushNotificationsTab.tsx:168`, `src/components/dashboard/PushNotificationsTab.tsx:175`, `src/components/dashboard/PushNotificationsTab.tsx:261`, `src/components/dashboard/PushNotificationsTab.tsx:466`
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. Desestruturar `error` e expor `refetch` no hook; em matchFirst, primeiro caso: `[!!error, () => <EmptyState type="notifications" title="Não foi possível carregar o histórico" description="Seus avisos continuam guardados." action={<Button variant="outline" onClick={() => refetch()}>Tentar de novo</Button>} />]`. Com lista vazia ou em erro, esconder a linha de filtros.
  - Mesmo padrão, mesma etapa:
    - Tratar erro na tela de notificações no navegador sem mostrar zeros: Desestruturar `refetch` de usePushNotifications; enquanto carrega, valor do indicador = `<Skeleton className="h-8 w-12" />`; em erro, valor = "—". Bloco 466-469 → `<EmptyState type="notifications" size="sm" title="Não foi possível carregar suas notificações" action={<Button variant="outline" onClick={() => refetch()}>Tentar de novo</Button>} />`. Preferências: se a consulta falhar, chaves desabilitadas com "Não foi possível carregar suas preferências" em vez de ligadas por padrão.
- Arquivos: src/components/dashboard/NotificationHistoryTab.tsx, src/hooks/use-notification-history.ts, src/components/dashboard/PushNotificationsTab.tsx, src/hooks/use-user-preferences.ts
- Aceite: Com notification_history respondendo 500, a tela não contém "Nenhuma notificação" e o botão refaz a consulta.
  - Tratar erro na tela de notificações no navegador sem mostrar zeros: Com resposta 500, nenhum indicador mostra "0" e existe botão "Tentar de novo"; as 7 chaves ficam desabilitadas.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E087
- Status: [ ]

#### E107 — Mostrar erro na Auditoria e em "E-mails e fraude" em vez de "nenhum log" e zeros

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Se a consulta falha, a tela diz "Nenhum log encontrado — Não existem registros que correspondam aos seus filtros atuais", mesmo sem filtro algum; numa tela de segurança isso esconde o problema.
- Usuário percebe: Fica claro se não houve evento, se o filtro escondeu ou se a tela falhou.
- Evidência: `src/pages/AuditLogs.tsx:36`, `src/pages/AuditLogs.tsx:215`, `src/pages/AuditLogs.tsx:217`, `src/components/dashboard/AuditTab.tsx:41`, `src/components/dashboard/AuditTab.tsx:42`, `src/components/dashboard/AuditTab.tsx:193`, `src/features/audit/hooks/use-email-audit.ts:223`, `src/features/audit/components/AuditStatsCards.tsx:16`
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. Usar `isError` e `refetch` do useQuery: 1º caso do matchFirst = `EmptyState type="search"` "Não foi possível carregar os eventos" + "Tentar de novo". Separar os vazios: sem filtro → "Nenhum evento registrado"; com busca ou tipo → "Nenhum evento com esses filtros" + botão outline "Limpar filtros" (zera searchTerm e typeFilter).
  - Mesmo padrão, mesma etapa:
    - Mostrar erro no painel "E-mails e fraude" em vez de zeros e visto verde: Em useAuditStats, lançar o `error` de cada uma das 5 consultas. Em AuditTab, ler `isError`/`refetch` de stats, alertas, logs e atividade: indicadores em erro mostram "—" com "Não foi possível carregar" em `text-xs text-destructive-strong`; cada lista em erro mostra `EmptyState type="search"` + "Tentar de novo". Número de alertas em laranja só quando > 0.
- Arquivos: src/pages/AuditLogs.tsx, src/components/dashboard/AuditTab.tsx, src/features/audit/hooks/use-email-audit.ts, src/features/audit/components/AuditStatsCards.tsx
- Aceite: Com audit_logs respondendo 500 a tela não contém "Nenhum"; com lista vazia sem filtro não contém a palavra "filtros"; "Limpar filtros" devolve a lista.
  - Mostrar erro no painel "E-mails e fraude" em vez de zeros e visto verde: Com fraud_alerts e email_audit_logs respondendo 500, a aba não contém "Nenhum alerta" nem indicador "0".
- Impacto: A · Esforço: M · Risco: B
- Depende de: E087
- Status: [ ]

#### E108 — Não mostrar valores de fábrica como se fossem as preferências salvas

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Se as preferências falham ao carregar, Configurações abre com os valores padrão nos interruptores; se o Gmail falha, mostra "Conectar Gmail"; se os pedidos falham, "Nenhuma exportação solicitada ainda".
- Usuário percebe: A pessoa não muda opções achando que perdeu as próprias escolhas.
- Evidência: `src/pages/Settings.tsx:67`, `src/pages/Settings.tsx:70`, `src/pages/Settings.tsx:78`, `src/pages/Settings.tsx:467`, `src/pages/Settings.tsx:767` (3 consultas sem erro tratado)
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. useUserPreferences passa a devolver `refetch` (o `error` já volta): com erro, trocar os cartões de notificação, eventos, lembretes e aparência por um só EmptyState de erro com título "Não foi possível carregar <coisa>", descrição "Verifique a conexão e tente de novo." e Button variant="outline" "Tentar de novo" chamando refetch(). Gmail e pedidos: ler `isError` e mostrar no lugar do botão ou da lista uma linha `text-sm text-destructive-strong` "Não foi possível carregar." com "Tentar de novo" ao lado.
- Arquivos: src/pages/Settings.tsx; src/hooks/use-user-preferences.ts
- Aceite: Com user_preferences em 500 nenhum Switch aparece; com gmail_configurations em 500 o botão "Conectar Gmail Corporativo" não aparece.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E087
- Status: [ ]

#### E109 — Mostrar o erro de login junto do campo, sempre

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Com campo vazio ou senha errada, o único sinal é um aviso vermelho no canto inferior direito, longe do formulário, que some sozinho; nada muda nos campos. Se o serviço de contagem de tentativas responder vazio, não aparece erro nenhum (esse caso: NÃO VERIFICADO VISUALMENTE). Durante a espera, o botão perde o texto e fica só um ícone girando.
- Usuário percebe: A pessoa sabe na hora qual campo corrigir e que o sistema está trabalhando.
- Evidência: `src/pages/Auth.tsx:161`, `src/pages/Auth.tsx:195`, `src/pages/Auth.tsx:182`, `src/pages/Auth.tsx:212`, `src/components/auth/LoginForm.tsx:137` (10 avisos por toast em Auth.tsx; 0 mensagens nos campos)
- Mudança: Em Auth.tsx criar `loginError` e `signupError` (string) e `fieldErrors` ({email?, password?}). Campo vazio: "Informe seu e-mail." ou "Informe sua senha." sob o campo, em `text-sm text-destructive-strong`, com `aria-invalid` e `aria-describedby`, e foco no primeiro inválido. Login recusado: bloco `role="alert"` acima do botão (`rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive-strong`): "E-mail ou senha incorretos. Confira e tente de novo." Definir essa mensagem antes de chamar `record_failed_login`, para valer também com `data` vazio. Erro diferente de credencial: "Não foi possível entrar agora. Tente de novo em instantes.", nunca `error.message`. Tentativas: `remaining === 1 ? 'Resta 1 tentativa' : `Restam ${remaining} tentativas``. Botão em espera: `<Loader2 className="h-4 w-4 animate-spin" /> Entrando...` e, no cadastro, `Criando conta...`. Avisos que restarem usam `toast` do `sonner`; retirar `useToast`. Linhas 283 a 292: aviso de sessão expirada sai de `destructive` para `border-warning/30 bg-warning/10 text-warning-strong`, título "Sua sessão expirou".
- Arquivos: src/pages/Auth.tsx, src/components/auth/LoginForm.tsx, src/components/auth/SignupForm.tsx
- Aceite: `grep -nE "use-toast|error\.message,|tentativa\(s\)" src/pages/Auth.tsx src/components/auth/LoginForm.tsx` = 0; com senha errada há 1 elemento `role=alert` dentro do formulário, inclusive com `record_failed_login` devolvendo `[]`; durante o envio o botão mostra "Entrando...".
- Impacto: A · Esforço: M · Risco: M
- Depende de: E026, E052
- Status: [ ]

#### E110 — Trocar as janelas do navegador (confirmar e digitar) por janelas do sistema

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: NÃO VERIFICADO VISUALMENTE: 7 exclusões usam a caixa do navegador, em 6 delas sem dizer qual item será apagado; uma desliga a verificação em duas etapas.
- Usuário percebe: Antes de apagar, a pessoa vê o nome do item e o que vai acontecer.
- Evidência: `src/components/dashboard/CampaignsTab.tsx:85`, `src/features/security/components/IPWhitelistPanel.tsx:202`, `src/features/security/components/BlockedIPsPanel.tsx:218`, `src/pages/Roles.tsx:296`, `src/pages/TwoFactorAuth.tsx:147`, `src/features/security/components/GeoWhitelistPanel.tsx:266`, `src/pages/permissions/PermissionListView.tsx:112`, `src/components/dashboard/TemplatesTab.tsx:96`, `src/components/dashboard/TemplatesTab.tsx:97`, `src/components/dashboard/TemplatesTab.tsx:125`, `src/components/dashboard/TemplatesTab.tsx:376` (7 ocorrências em 7 arquivos)
- Mudança: Usar o `ConfirmDialog` que já existe em `src/components/dashboard/ConfirmDialog.tsx` (hoje só Enquetes e Sequências usam); nele, a janela só fecha quando a ação termina: `handleConfirm` deixa de chamar `onOpenChange(false)` e quem chama fecha no sucesso. Textos: "Excluir a campanha <nome>?" / "Excluir campanha"; "Remover <país> da lista de permissão?"; "Remover o IP <ip> da lista de permissão?"; "Desbloquear o IP <ip>?" (botão default); "Remover a permissão <nome>?"; "Remover o perfil de acesso de <pessoa>?"; "Desativar a verificação em duas etapas?".
  - Mesmo padrão, mesma etapa:
    - Trocar a caixa do navegador ao copiar um modelo por um modal do sistema: `Dialog` `max-w-md` `Copiar modelo com rastreamento`: campo `type="email"` obrigatório com `Label` `E-mail do destinatário`, Cancelar e `Copiar modelo` (desabilitado sem e-mail válido; em andamento `Preparando…`); em falha o modal continua aberto com o texto digitado; sucesso: `Modelo copiado. Cole no seu e-mail.`
- Arquivos: src/components/dashboard/ConfirmDialog.tsx, CampaignsTab, TemplatesTab, GeoWhitelistPanel, IPWhitelistPanel, BlockedIPsPanel, PermissionListView, Roles, TwoFactorAuth, src/components/dashboard/TemplatesTab.tsx
- Aceite: `grep -rnE "[^a-zA-Z.]confirm\('|[^a-zA-Z.]confirm\(.Rem" src --include=*.tsx` dá 0.
  - Trocar a caixa do navegador ao copiar um modelo por um modal do sistema: `grep -c "prompt(" src/components/dashboard/TemplatesTab.tsx` = 0; `abc` não habilita o botão
- Impacto: A · Esforço: M · Risco: B
- Depende de: E057
- Status: [ ]

#### E111 — Pedir confirmação antes de cancelar uma solicitação de assinatura

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: "Cancelar solicitação" age no primeiro clique: invalida os links já enviados aos signatários sem perguntar.
- Usuário percebe: Um clique por engano não derruba um contrato em andamento.
- Evidência: `src/features/signatures/components/SignatureStatusList.tsx:118`, `src/features/signatures/components/SignatureStatusList.tsx:122` (1 ação sem confirmação por pedido)
- Mudança: Envolver em `AlertDialog`: título "Cancelar a solicitação de {documentName}?", texto "Os links enviados a {n} signatário(s) deixam de funcionar. Não dá para desfazer.", botões "Voltar" e "Cancelar solicitação" (`bg-destructive text-destructive-foreground hover:bg-destructive/90`); a chamada `cancelRequest.mutate` passa para o botão de confirmar
- Arquivos: src/features/signatures/components/SignatureStatusList.tsx
- Aceite: Clicar em "Cancelar solicitação" abre um diálogo com o nome do documento e nenhuma chamada de rede sai antes da confirmação
- Impacto: A · Esforço: P · Risco: B
- Depende de: E110
- Status: [ ]

#### E112 — Confirmar antes de Processar agora disparar e-mails das sequências

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: O botão `Processar Agora`, ao lado de `Nova Sequência`, chama o envio real em 1 clique; a única pista é o aviso depois, `N emails enviados`.
- Usuário percebe: Ninguém envia e-mail para clientes sem querer.
- Evidência: `src/components/dashboard/SequencesTab.tsx:142`, `src/components/dashboard/SequencesTab.tsx:77`, `src/components/dashboard/SequencesTab.tsx:81` (1 clique até o envio)
- Mudança: Abrir `ConfirmDialog` com `variant="warning"`, título `Enviar etapas pendentes agora?`, descrição `Os contatos com etapa vencida nas sequências ativas receberão o e-mail imediatamente.`, botão `Enviar agora`; rótulo do botão da tela → `Enviar pendentes`; em andamento, `Enviando…`.
- Arquivos: src/components/dashboard/SequencesTab.tsx
- Aceite: Clicar no botão não gera chamada a `process-sequences` até confirmar; Cancelar não gera nenhuma
- Impacto: A · Esforço: P · Risco: B
- Depende de: E110
- Status: [ ]

#### E113 — Mostrar falha em Sequências, no gráfico, nas execuções e no detalhe

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: As buscas do gráfico e das execuções descartam o erro na origem, então falha vira linha em zero e `Nenhuma execução registrada ainda`; a lista cai em `Tente ajustar os filtros` e o detalhe em `Sequência não encontrada`.
- Usuário percebe: Dá para distinguir `nada aconteceu` de `não consegui buscar`.
- Evidência: `src/features/sequences/hooks/useSequenceStats.ts:23`, `src/features/sequences/hooks/useSequenceStats.ts:30`, `src/features/sequences/hooks/useSequenceWebhookLogs.ts:34`, `src/components/dashboard/SequencesTab.tsx:41`, `src/components/dashboard/sequences/SequenceDetail.tsx:52` (3 consultas sem tratar `error`; 4 blocos)
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. Nos 2 hooks: extrair `error` e fazer `if (error) throw error`; em SequencesTab, SequenceDetail, SequenceStatsChart e SequenceWebhookLogs ler `isError` e `refetch`: a tela e o detalhe usam `EmptyState` com `Tentar de novo`; gráfico e execuções usam uma linha `text-sm text-muted-foreground` com `Não foi possível carregar` e botão `sm` ghost `Tentar de novo`.
- Arquivos: src/features/sequences/hooks/{useSequenceStats,useSequenceWebhookLogs}.ts, src/components/dashboard/SequencesTab.tsx, src/components/dashboard/sequences/{SequenceDetail,SequenceStatsChart,SequenceWebhookLogs}.tsx
- Aceite: Com as consultas respondendo 500, os 4 blocos mostram `Tentar de novo`; nenhum mostra `0,0%`, `ajustar os filtros` ou `não encontrada`
- Impacto: A · Esforço: M · Risco: B
- Depende de: E087
- Status: [ ]

#### E114 — Separar erro de lista vazia em Usuários e em Recursos em teste

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: A falha ao buscar perfis aparece como "Nenhum usuário encontrado", e o mesmo texto serve para busca sem resultado, sem botão para limpar.
- Usuário percebe: Quem administra sabe se a lista falhou ou se a busca é que não achou.
- Evidência: `src/components/dashboard/UserRolesTab.tsx:53`, `src/components/dashboard/UserRolesTab.tsx:170`, `src/components/dashboard/UserRolesTab.tsx:174`, `src/components/dashboard/FeatureFlagsTab.tsx:24`, `src/components/dashboard/FeatureFlagsTab.tsx:136`, `src/components/dashboard/FeatureFlagsTab.tsx:138`, `src/hooks/use-feature-flags.ts:94`
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. Ler `isError` e `refetch`: erro → `EmptyState type="search"` "Não foi possível carregar os usuários" + "Tentar de novo"; com busca ou filtro → "Nenhum usuário com esses filtros" + "Limpar filtros"; lista vazia → "Nenhum usuário ainda".
  - Mesmo padrão, mesma etapa:
    - Corrigir vazio e erro dos recursos em teste: Hook passa a devolver `isError` e `refetch`. Tela: se `isError`, `EmptyState type="search"` com título "Não foi possível carregar os recursos em teste" e "Tentar de novo"; se vazia, título "Nenhum recurso em teste", descrição "Crie um recurso para ligar ou desligar uma função sem publicar de novo." e ação "Novo recurso" que abre o diálogo.
- Arquivos: src/components/dashboard/UserRolesTab.tsx, src/components/dashboard/FeatureFlagsTab.tsx, src/hooks/use-feature-flags.ts
- Aceite: Com user_roles respondendo 500, a tela não contém "Nenhum usuário"; busca por "zzz" mostra "Limpar filtros", que devolve a lista.
  - Corrigir vazio e erro dos recursos em teste: Com feature_flags respondendo 500, a tela não contém "Nenhum"; com lista vazia, o botão "Novo recurso" abre o diálogo; `grep -c 'type="webhooks"' src/components/dashboard/FeatureFlagsTab.tsx` = 0.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E087
- Status: [ ]

#### E115 — Não acusar "Acesso Negado" quando a checagem de permissão falha ou ainda carrega

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: A falha na checagem de administrador vira "Acesso Negado" em Permissões e Perfis (captura de erro) e expulsa a pessoa para o painel em Observabilidade; em Perfis a mesma tela pisca enquanto carrega, porque não há estado de carregamento.
- Usuário percebe: Administrador não recebe recusa falsa por causa de uma falha de rede.
- Evidência: `src/pages/Permissions.tsx:50`, `src/pages/Permissions.tsx:191`, `src/pages/Roles.tsx:54`, `src/pages/Roles.tsx:137`, `src/pages/AdminObservability.tsx:96` (3 páginas)
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. Nas 3: `const { data, error } = await supabase.rpc(...)` com `if (error) throw error`; ler `isLoading`, `isError` e `refetch`. Carregando → Skeleton da página; erro → EmptyState de erro com título "Não foi possível carregar <coisa>", descrição "Verifique a conexão e tente de novo." e Button variant="outline" "Tentar de novo" chamando refetch() com o título "Não foi possível conferir seu acesso"; só `data === false` mostra "Acesso negado". Em Observabilidade o redirecionamento só ocorre com `isAdmin === false`.
- Arquivos: src/pages/{Permissions,Roles,AdminObservability}.tsx
- Aceite: Com a RPC em 500 as 3 rotas mostram "Tentar de novo" e não mudam de endereço; com a RPC atrasada em 3 s, "Acesso negado" nunca aparece para administrador.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E087
- Status: [ ]

#### E116 — Acertar os sinais de conexão do Tempo Real

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: A mesma tela diz "Desconectado" no canto e, ao mesmo tempo, exibe bolinha verde pulsando e o selo "LIVE" com outra bolinha; a queda de devoluções, que é boa, aparece em vermelho com seta para baixo.
- Usuário percebe: A tela diz uma coisa só: conectado, reconectando ou pausado.
- Evidência: `src/components/dashboard/RealtimeAnalyticsTab.tsx:225`, `src/components/dashboard/RealtimeAnalyticsTab.tsx:208`, `src/components/dashboard/RealtimeAnalyticsTab.tsx:290`, `src/components/dashboard/RealtimeAnalyticsTab.tsx:273`, `src/components/dashboard/RealtimeAnalyticsTab.tsx:257` (3 sinais contraditórios, 6 animações sem fim (4 barras + 2 pontos))
- Mudança: Um único selo de estado no cabeçalho: ao vivo e `connected` → "Ao vivo" (`bg-success/10 text-success-strong border-success/30`); ao vivo e sem conexão → "Sem conexão" (`bg-destructive/10 text-destructive-strong border-destructive/30`) com o texto "Os eventos voltam quando a conexão for refeita"; pausado → "Pausado" (`bg-muted`). Apagar a bolinha pulsante (208-214), o selo "LIVE" (290-299) e as barras animadas (273-279). Botão: "Pausar" / "Retomar". Métrica de devoluções: `change < 0` em `success-strong`
- Arquivos: src/components/dashboard/RealtimeAnalyticsTab.tsx
- Aceite: `grep -n "repeat: Infinity\|LIVE" src/components/dashboard/RealtimeAnalyticsTab.tsx` = 0; com a conexão caída não há nenhum elemento verde de "ao vivo" na tela
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E117 — Avisar quando a IA falha no Otimizador de assuntos

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: NÃO VERIFICADO VISUALMENTE: se a função de IA falha, a tela mostra aviso verde "Sugestões geradas localmente" com notas 89, 82, 78 e horários fixos descritos como "Baseado no comportamento da sua audiência".
- Usuário percebe: A pessoa sabe quando a IA não respondeu e não decide com base em nota inventada.
- Evidência: `src/components/dashboard/AISubjectOptimizerTab.tsx:78`, `src/components/dashboard/AISubjectOptimizerTab.tsx:80`, `src/components/dashboard/AISubjectOptimizerTab.tsx:89`, `src/components/dashboard/AISubjectOptimizerTab.tsx:353` (1 falha virando sucesso; 5 horários e 5 notas fixos)
- Mudança: Usar o `ErrorState` criado em E087 (onde o texto abaixo cita `EmptyState` de erro, é ele), com título, texto e botão indicados. No `catch`: `toast.error("Não foi possível gerar as sugestões. Tente de novo em instantes.")`, sem preencher `suggestions` nem `bestTimes`; no painel direito, `<EmptyState type="analytics" size="sm" title=… description=… action={<Button variant="outline" onClick={() => generateSuggestions()}>Tentar de novo</Button>} />` com "A IA não respondeu". Na resposta sem `data.suggestions`, tratar como falha. Mostrar "Melhores horários" só quando a função devolver esse dado
- Arquivos: src/components/dashboard/AISubjectOptimizerTab.tsx
- Aceite: Com a função respondendo 500: toast de erro, 0 sugestões na tela e botão "Tentar de novo"; `grep -n "geradas localmente" src/components/dashboard/AISubjectOptimizerTab.tsx` = 0
- Impacto: A · Esforço: P · Risco: M
- Depende de: E087
- Status: [ ]

#### E118 — Dar resposta às verificações de DNS, de lista de bloqueio e de devolução

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: As duas verificações não tratam erro: o botão gira e volta ao normal sem resultado nem aviso; "Atualizar" também não mostra que está atualizando (NÃO VERIFICADO VISUALMENTE).
- Usuário percebe: Quem verifica um domínio sempre sabe se deu certo, se falhou ou se ainda está rodando.
- Evidência: `src/hooks/use-deliverability.ts:150`, `src/hooks/use-deliverability.ts:155`, `src/hooks/use-deliverability.ts:145`, `src/components/dashboard/DeliverabilityTab.tsx:121`, `src/components/dashboard/DeliverabilityTab.tsx:239`, `src/hooks/use-bounce-alerts.ts:219`, `src/hooks/use-bounce-alerts.ts:221`, `src/hooks/use-bounce-alerts.ts:128`, `src/hooks/use-bounce-alerts.ts:142`, `src/components/dashboard/BounceAlertsTab.tsx:251`
- Mudança: Acrescentar em checkDNSMutation `onError: () => toast.error("Não foi possível verificar o DNS. Tente de novo.")` e em checkBlacklistMutation `onError: () => toast.error("Não foi possível consultar as listas de bloqueio. Tente de novo.")`. Botões em andamento com "Verificando…". Expor `isFetching`; "Atualizar" fica desabilitado, com ícone girando e texto "Atualizando…".
  - Mesmo padrão, mesma etapa:
    - Dar resposta em "Verificar agora", "Marcar como lido" e "Resolver": checkAndCreateAlerts: `count === 0` → `toast.success("Nenhum domínio acima do limite")`; `count === 1` → "1 alerta novo", senão `${count} alertas novos`; `onError` → `toast.error("Não foi possível verificar agora. Tente de novo.")`. markAsRead e resolveAlert ganham `onError` com `toast.error("Não foi possível atualizar o alerta.")`. Botões da linha desabilitados só no item em andamento; "Verificando…" e "Salvando…" nos botões do topo e do painel de limites.
- Arquivos: src/components/dashboard/DeliverabilityTab.tsx, src/hooks/use-deliverability.ts, src/components/dashboard/BounceAlertsTab.tsx, src/hooks/use-bounce-alerts.ts
- Aceite: Com a função check-deliverability respondendo 500, cada botão gera 1 aviso de erro e volta ao normal; `grep -c "onError" src/hooks/use-deliverability.ts` >= 3.
  - Dar resposta em "Verificar agora", "Marcar como lido" e "Resolver": Clicar em "Verificar agora" sem alerta novo gera exatamente 1 aviso; com resposta 500, 1 aviso de erro em cada uma das 3 ações; `grep -c "(s)" src/hooks/use-bounce-alerts.ts` = 0.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E052
- Status: [ ]

#### E119 — Pedir confirmação antes das exclusões de um clique só

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: NÃO VERIFICADO VISUALMENTE: a lixeira de Modelos, Relatórios, Testes A/B, Recursos em teste, Exclusão e Lembretes apaga no primeiro clique, sem confirmação nem desfazer.
- Usuário percebe: Um clique errado não apaga um modelo pronto nem volta a liberar envio para quem pediu para sair da lista.
- Evidência: `src/components/dashboard/TemplatesTab.tsx:340`, `src/components/dashboard/ReportsTab.tsx:225`, `src/components/dashboard/ABTestingTab.tsx:486`, `src/components/dashboard/FeatureFlagsTab.tsx:170`, `src/components/dashboard/UnsubscribeTab.tsx:302`, `src/components/dashboard/FollowUpTab.tsx:462`, `src/components/dashboard/CampaignsTab.tsx:85`, `src/components/dashboard/ReportsTab.tsx:264`, `src/components/dashboard/ReportsTab.tsx:266`, `src/components/dashboard/reports/CreateReportDialog.tsx:182`, `src/components/dashboard/FeatureFlagsTab.tsx:169`, `src/components/dashboard/FeatureFlagsTab.tsx:172`, `src/components/dashboard/FeatureFlagsTab.tsx:174`, `src/components/dashboard/NotificationHistoryTab.tsx:144`, `src/components/dashboard/NotificationHistoryTab.tsx:137`, `src/components/dashboard/NotificationHistoryTab.tsx:263`, `src/hooks/use-notification-history.ts:85`, `src/hooks/use-notification-history.ts:104` (6 telas (a sexta é FollowUpTab.tsx:462))
- Mudança: Usar o `ConfirmDialog` do sistema com o nome do item e botão com o verbo: "Excluir o modelo <nome>?" / "Excluir modelo"; "Excluir o relatório <nome>?" / "Excluir relatório"; "Excluir o teste <nome>?" / "Excluir teste"; "Excluir o recurso <nome>?" / "Excluir recurso"; "Remover <e-mail> da lista de exclusão? Ele volta a poder receber envios." / "Remover da lista"; "Excluir o lembrete de <e-mail>?" / "Excluir lembrete".
  - Mesmo padrão, mesma etapa:
    - Pedir confirmação com o nome do item antes de excluir em Engajamento: Usar o `ConfirmDialog` já existente, como em PollsTab 328-337: guardar o item em estado, `title` `Excluir <coisa>`, `description` com o nome entre aspas e a consequência, `confirmLabel` `Excluir <coisa>`, `isLoading` da mutação. Exclusão: `Remover "<e-mail>" da lista? Este endereço voltará a receber e-mails.`, botão `Remover da lista`. Incluir SequenceStepEditor 250, SequenceEnrollments 248 e o nome em SequencesTab 300.
    - Pedir confirmação para excluir relatório e destinatário: Lixeira abre o `ConfirmDialog` existente: título "Excluir o relatório \"{nome}\"?", texto "Ele deixa de ser enviado para {n} destinatários. Não dá para desfazer.", `confirmLabel="Excluir relatório"`, `isLoading={deleteReport.isPending}`. Destinatário: o `Badge` perde `onClick` e `cursor-pointer` e ganha dentro um `<button type="button" aria-label="Remover {e-mail}">` com ícone `X` de 16 px; ao remover, toast com "Desfazer" que chama `addRecipient`. Mesmo desenho do selo no modal de criar
    - Pedir confirmação antes de excluir um recurso em teste: Lixeira abre AlertDialog: título "Excluir o recurso “{flag.name}”?", texto "A chave {flag.key} deixa de existir e o recurso volta ao comportamento padrão. Não dá para desfazer.", botão vermelho "Excluir recurso" (em andamento "Excluindo…"). Ordem na linha: chave primeiro, lixeira por último, `gap-4`; lixeira com `aria-label={"Excluir " + flag.name}` e ícone 16 px; Switch com `aria-label={"Ativar " + flag.name}` e `disabled` só no item em gravação.
    - Confirmar exclusão e responder às ações do histórico de notificações: Lixeira abre AlertDialog: "Excluir a notificação “{título}”?", "Não dá para desfazer.", botão vermelho "Excluir notificação" (em andamento "Excluindo…"). markAsRead/markAllAsRead/clearAll: `onError` com `toast.error("Não foi possível …")`; deleteNotification, markAllAsRead e clearAll também `toast.success` com "Notificação excluída", "Notificações marcadas como lidas" e "Histórico excluído". AlertDialogAction com `className={buttonVariants({ variant: "destructive" })}`, texto "Excluir N notificações". Botões de ícone com `aria-label` além do `title`.
- Arquivos: TemplatesTab, ReportsTab, ABTestingTab, FeatureFlagsTab, UnsubscribeTab, FollowUpTab, src/components/dashboard/{UnsubscribeTab,TemplatesTab,ABTestingTab,FollowUpTab,CampaignsTab,SequencesTab}.tsx, src/components/dashboard/sequences/{SequenceStepEditor,SequenceEnrollments}.tsx, src/components/dashboard/ReportsTab.tsx, src/components/dashboard/reports/CreateReportDialog.tsx, src/components/dashboard/FeatureFlagsTab.tsx, src/components/dashboard/NotificationHistoryTab.tsx, src/hooks/use-notification-history.ts
- Aceite: Nas 6 telas, clicar na lixeira abre a janela e nenhuma requisição de exclusão sai antes de confirmar.
  - Pedir confirmação com o nome do item antes de excluir em Engajamento: `grep -rnE "[^a-zA-Z.]confirm\(" src/components/dashboard/CampaignsTab.tsx` = 0; nos 8 pontos, clicar em excluir abre um diálogo com o nome do item e Cancelar não altera nada
  - Pedir confirmação para excluir relatório e destinatário: Clicar na lixeira não dispara `DELETE` antes do botão "Excluir relatório"; clicar no texto do e-mail não remove; `grep -n "×" src/components/dashboard/ReportsTab.tsx src/components/dashboard/reports/CreateReportDialog.tsx` = 0
  - Pedir confirmação antes de excluir um recurso em teste: Clicar na lixeira não dispara DELETE; só o botão do diálogo dispara; axe sem "button-name" na aba; Esc fecha o diálogo sem apagar.
  - Confirmar exclusão e responder às ações do histórico de notificações: Clicar na lixeira não dispara DELETE; só o botão do diálogo dispara; com resposta 500 cada ação gera 1 aviso de erro; `grep -c onError src/hooks/use-notification-history.ts` >= 4.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E110
- Status: [ ]

#### E120 — Usar um só medidor de senha e fazê-lo dizer a verdade

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: Em Redefinir senha, com 8 letras a regra "Mínimo 12 caracteres" fica verde e, ao enviar, sai o erro "no minimo 12 caracteres". No cadastro, "Abc12" (5 letras) recebe "Força: Boa", o vazamento cita "mín. 8" e os textos saem sem acento ("Minimo", "maiuscula", "Numero"). São dois medidores com cores e nomes diferentes.
- Usuário percebe: A pessoa acerta a senha na primeira tentativa, porque a lista na tela é a regra de verdade.
- Evidência: `src/pages/ResetPassword.tsx:94`, `src/pages/ResetPassword.tsx:248`, `src/components/ui/password-strength-indicator.tsx:26`, `src/components/ui/password-strength-indicator.tsx:255`, `src/schemas/password.ts:21` (2 medidores; 10 textos sem acento em schemas/password.ts)
- Mudança: ResetPassword: apagar `getPasswordStrength`, `strengthColors`, `strengthLabels`, a barra (194 a 212) e a lista (245 a 262); no lugar, `<PasswordStrengthIndicator password={password} />` sob "Nova senha". Quando o campo está vazio, mostrar abaixo dele `text-sm text-muted-foreground`: "Mínimo de 12 caracteres, com letra maiúscula, minúscula, número e símbolo.". Indicador: enquanto `password.length < PASSWORD_MIN_LENGTH`, limitar o rótulo a "Fraca" com `bg-destructive`; apagar a segunda barra segmentada (154 a 171); linha 255: `mín. 8 caracteres` → `mín. ${PASSWORD_MIN_LENGTH} caracteres`; textos `text-success` e `text-warning` → `-strong`; ícones `h-3 w-3` → `h-4 w-4`. schemas/password.ts: acentuar os textos visíveis ("mínimo", "maiúscula", "minúscula", "número", "Mínimo").
- Arquivos: src/pages/ResetPassword.tsx, src/components/ui/password-strength-indicator.tsx, src/schemas/password.ts
- Aceite: Com "Abcd1234" em Redefinir senha, a regra dos 12 caracteres não fica marcada; com "Abc12" no cadastro o rótulo não é "Boa"; `grep -nE "length >= 8|green-[0-9]|strengthColors" src/pages/ResetPassword.tsx` = 0; `grep -nE "'(Letra m[a-z]*uscula|Numero)'|Minimo|no minimo" src/schemas/password.ts` = 0.
- Impacto: A · Esforço: M · Risco: M
- Depende de: E026
- Status: [ ]

#### E121 — Parar de mostrar taxa como se fosse crescimento ou queda

- Onda: 7 Estados e retorno
- Tipo: Correção
- Problema: A taxa de abertura aparece como "↗ +62.5%" em verde e, na conta nova, "↘ 0%" em vermelho: seta e sinal de mais indicam variação que ninguém calculou, com ponto decimal; a taxa de devolução sai "2.4%".
- Usuário percebe: A pessoa entende que 62,5% é a taxa de abertura, não um aumento.
- Evidência: `src/components/dashboard/home/MetricCard.tsx:181`, `src/components/dashboard/home/MetricCard.tsx:183`, `src/components/dashboard/home/MetricCard.tsx:184`, `src/components/dashboard/DashboardHome.tsx:315`, `src/components/dashboard/DashboardHome.tsx:344` (3 dos 4 cartões)
- Mudança: No MetricCard, trocar `change`/`changeLabel`/`trend` por `hint?: string` em `text-xs text-muted-foreground`, sem seta, sem "+" e sem fundo. Aberturas: hint `${pct(openRate)} de abertura`; Cliques: `${pct(clickRate)} de clique`; Taxa: `pct(bounceRate)`. `pct = v => `${v.toLocaleString('pt-BR',{maximumFractionDigits:1})}%`` em src/lib/br-formats.ts. Com 0 e-mails, não mostrar hint.
- Arquivos: src/components/dashboard/home/MetricCard.tsx, src/components/dashboard/DashboardHome.tsx, src/lib/br-formats.ts
- Aceite: `grep -nE "ArrowUpRight|ArrowDownRight|toFixed" src/components/dashboard/home/MetricCard.tsx src/components/dashboard/DashboardHome.tsx` = 0; a tela mostra "62,5% de abertura" e "2,4%"
- Impacto: A · Esforço: P · Risco: B
- Depende de: E007
- Status: [ ]

#### E122 — Fazer da cópia do pixel a ação principal depois de criar

- Onda: 7 Estados e retorno
- Tipo: Ajuste
- Problema: Depois de criar, o botão em destaque é "Fechar"; o passo que falta, copiar o pixel, é um ícone sem nome e sem confirmação em texto, e a falha ao copiar não é tratada. NÃO VERIFICADO VISUALMENTE.
- Usuário percebe: Criou, clicou em "Copiar pixel", viu "Copiado" e pode colar no e-mail.
- Evidência: `src/components/dashboard/CreateTrackingDialog.tsx:253`, `src/components/dashboard/CreateTrackingDialog.tsx:100`, `src/components/dashboard/CreateTrackingDialog.tsx:301`, `src/components/dashboard/CreateTrackingDialog.tsx:231`, `src/components/dashboard/CreateTrackingDialog.tsx:224` (3 botões de copiar sem nome)
- Mudança: Ordem: 1º bloco Pixel, depois Links rastreados, por último ID. Rodapé: `Fechar` vira `variant="outline"` e entra o primário "Copiar pixel" (vira "Copiado" com ícone Check por 2 s). Botões de ícone: `aria-label` "Copiar pixel", "Copiar ID", "Copiar link {original}", `h-10 w-10`. handleCopy com try/catch: sucesso `toast.success('Copiado')`, falha `toast.error('Não foi possível copiar. Selecione o texto e use Ctrl+C.')`. "Tracking ID" → "ID do rastreamento"; "Pixel HTML" → "Código do pixel". `result.wrappedLinks.length` → `(result.wrappedLinks ?? []).length`.
- Arquivos: src/components/dashboard/CreateTrackingDialog.tsx
- Aceite: Após criar, o único `bg-primary` do modal é "Copiar pixel"; clicar grava o HTML do pixel e mostra "Copiado"; axe `button-name` = 0 no modal
- Impacto: A · Esforço: P · Risco: B
- Depende de: E077
- Status: [ ]

### Onda 8 — Navegação e acessibilidade

#### E123 — Fechar o menu lateral do celular ao escolher uma tela

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Em 375, tocar em "Links" troca a tela por trás, mas o menu continua aberto cobrindo 288 dos 375 px: é preciso um segundo toque fora dele.
- Usuário percebe: Tocou na tela, o menu some e a tela aparece.
- Evidência: `src/components/dashboard/DashboardSidebar.tsx:384`, `src/components/dashboard/DashboardSidebar.tsx:443`, `src/components/dashboard/DashboardSidebar.tsx:456`, `src/components/ui/sidebar.tsx:190` (36 itens)
- Mudança: Em DashboardSidebar, `const { state, isMobile, setOpenMobile } = useSidebar();` e `const go = (tab) => { onTabChange(tab); if (isMobile) setOpenMobile(false); }`; passar `go` como onTabChange para CategoryGroup.
- Arquivos: src/components/dashboard/DashboardSidebar.tsx
- Aceite: Em 375, após tocar em qualquer item, não há `[role=dialog]` na página em até 300 ms
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E124 — Permitir abrir os grupos do menu lateral pelo teclado

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Os 7 títulos de grupo são `div` com `type="button"` e tabIndex -1: não recebem foco. Quem usa teclado não alcança as abas dos grupos fechados. axe crítico `aria-allowed-attr`: 252 nós em 36 rotas.
- Usuário percebe: Dá para abrir qualquer grupo do menu com Tab e Enter.
- Evidência: `src/components/dashboard/DashboardSidebar.tsx:396`, `src/components/dashboard/DashboardSidebar.tsx:397`, `src/components/ui/sidebar.tsx:415` (252 nós em 36 rotas)
- Mudança: `<SidebarGroupLabel className=…>` → `<SidebarGroupLabel asChild className={cn('w-full … focus-visible:ring-2', …)}><button type="button">…conteúdo…</button></SidebarGroupLabel>`, dentro do mesmo `CollapsibleTrigger asChild`. Mover `role="navigation" aria-label="Menu Principal"` (linhas 478-479, hoje no logotipo) para um `<nav>` em volta da lista em SidebarContent.
- Arquivos: src/components/dashboard/DashboardSidebar.tsx
- Aceite: `[...document.querySelectorAll('[data-sidebar=group-label]')].every(e=>e.tagName==='BUTTON')` = true; axe `aria-allowed-attr` = 0; Tab + Enter abre Administração
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E125 — Mostrar os títulos dos grupos e o nome do sistema no menu do celular

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: No celular a gaveta de 288 px usa o modo recolhido: some o nome FUXICO, somem os títulos dos 7 grupos e as 36 abas viram uma lista única, com "Histórico" repetido e sem como distinguir.
- Usuário percebe: No celular o menu fica dividido em grupos, como no computador.
- Evidência: `src/components/dashboard/DashboardSidebar.tsx:357`, `src/components/dashboard/DashboardSidebar.tsx:374`, `src/components/dashboard/DashboardSidebar.tsx:457`, `src/components/dashboard/DashboardSidebar.tsx:301`, `src/components/dashboard/DashboardLayout.tsx:304` (7 títulos de grupo ausentes)
- Mudança: Nas três leituras (301, 357, 457): `const isCollapsed = state === 'collapsed'` → `const isCollapsed = state === 'collapsed' && !isMobile`, com `isMobile` de useSidebar. Rodapé com o atalho de teclado só aparece com `!isMobile`.
- Arquivos: src/components/dashboard/DashboardSidebar.tsx
- Aceite: Em 375, com o menu aberto, `[data-sidebar=group-label]` = 7 e "FUXICO" visível
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E126 — Dar um caminho no menu para a conta, o Sair e as 6 páginas escondidas

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Não há "Sair", conta ou perfil em lugar nenhum do painel: o único botão de sair fica em `/settings`, e nenhuma tela do sistema tem link para `/settings` nem para `/security`.
- Usuário percebe: A pessoa encontra onde mudar seus dados e consegue sair do sistema.
- Evidência: `src/components/dashboard/DashboardSidebar.tsx:509`, `src/App.tsx:106`, `src/App.tsx:114`, `src/pages/Settings.tsx:718`, `src/App.tsx:122`, `src/App.tsx:130`, `src/App.tsx:162` (0 links para /settings e /security)
- Mudança: No SidebarFooter, acima da linha de recolher, um SidebarMenuButton com avatar de 32 px (iniciais) + e-mail truncado, abrindo DropdownMenu: "Minha conta" → /settings, "Segurança" → /security e "Sair" → `signOut()` do useAuth, com "Saindo…" enquanto roda e toast de erro se falhar. Recolhida: só o avatar, com tooltip.
  - Mesmo padrão, mesma etapa:
    - Dar um caminho no menu para as 6 páginas que só abrem digitando o endereço: Em DashboardSidebar, grupo "Administração", aceitar itens com `href` (renderizados com `<Link to>` no mesmo SidebarMenuItemButton) e somar ao fim: "Configurações" /settings (ícone Settings), "Central de segurança" /security (ShieldCheck), "Permissões" /permissions (KeyRound), "Observabilidade" /admin/observability (Activity). "Perfis de acesso" /roles vira botão outline no cabeçalho de Permissões; /two-factor-auth ganha botão outline "Verificação em duas etapas" no cartão Conta de Configurações. Permissões e Observabilidade só aparecem para administrador (RPC has_role).
- Arquivos: src/components/dashboard/DashboardSidebar.tsx, src/pages/{Permissions,Settings}.tsx
- Aceite: Em 375 e 1366, a partir do Início, chega-se a /settings em 2 cliques e "Sair" leva a /auth
  - Dar um caminho no menu para as 6 páginas que só abrem digitando o endereço: Partindo de /dashboard, cada uma das 6 rotas é alcançada em até 3 cliques, sem digitar endereço.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E125
- Status: [ ]

#### E127 — Dar nome aos botões de ícone do cabeçalho

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Em 1366 o sino e o botão de atalhos não têm nome; em 375 são três: busca, "+" e sino. O nome só existe no balão de passar o mouse. É a maior parte do erro crítico `button-name` do axe, que aparece em 39 rotas.
- Usuário percebe: Quem usa leitor de tela ou comando de voz consegue buscar, criar e abrir avisos.
- Evidência: `src/components/dashboard/DashboardLayout.tsx:342`, `src/components/dashboard/DashboardLayout.tsx:354`, `src/components/dashboard/DashboardLayout.tsx:372`, `src/components/dashboard/NotificationCenter.tsx:161`, `src/components/dashboard/NotificationCenter.tsx:219` (368 nós `button-name` em 39 rotas (total do app))
- Mudança: Adicionar: linha 342 `aria-label="Buscar"`; 354 `aria-label="Novo rastreamento"`; 372 `aria-label="Atalhos de teclado"`; NotificationCenter 161 `aria-label={unreadCount ? `Notificações, ${unreadCount} não lidas` : 'Notificações'}`; 219 `aria-label="Configurar notificações"` com `aria-pressed={showSettings}`.
- Arquivos: src/components/dashboard/DashboardLayout.tsx, src/components/dashboard/NotificationCenter.tsx
- Aceite: Na aba Início, em 375 e 1366, `[...document.querySelectorAll('header button')].filter(b=>!b.innerText.trim()&&!b.getAttribute('aria-label')&&!b.querySelector('.sr-only')).length` = 0
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E128 — Guardar a aba aberta no endereço e fazer o Voltar respeitar os atalhos

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: As 36 abas usam o mesmo endereço `/dashboard`: recarregar a página volta para o Início (medido em E-mails), o Voltar do navegador sai do painel e não dá para mandar o link de uma tela.
- Usuário percebe: Atualizar a página não tira a pessoa de onde ela estava, e dá para compartilhar o link da tela.
- Evidência: `src/components/dashboard/DashboardLayout.tsx:212`, `src/components/dashboard/DashboardLayout.tsx:213`, `src/components/dashboard/DashboardLayout.tsx:249` (36 abas)
- Mudança: Trocar o `useState<TabId>` por `useSearchParams`: aba = `?aba=<id>` validado contra TAB_COMPONENTS, padrão 'home'. handleTabChange faz `setSearchParams({ aba: value })` (push); handleBack usa `navigate(-1)` quando há histórico interno, senão vai para 'home'. Preservar os demais parâmetros da URL. Remover tabHistory.
- Arquivos: src/components/dashboard/DashboardLayout.tsx
- Aceite: Abrir /dashboard?aba=links mostra Links; recarregar mantém; Voltar do navegador volta à aba anterior; id inválido abre o Início
- Impacto: A · Esforço: M · Risco: M
- Depende de: E004
- Status: [ ]

#### E129 — Criar um único dicionário com os nomes das 36 abas

- Onda: 8 Navegação e acessibilidade
- Tipo: Padronização
- Problema: Os nomes estão copiados em 5 listas que divergem: a mesma aba é "Segurança" no menu e no título, "Auditoria" na trilha e na busca; "Dominio proprio" sem acento no título e "Domínio próprio" na trilha; duas abas se chamam "Histórico"; "Push Notif." abreviado.
- Usuário percebe: A mesma tela tem o mesmo nome no menu, no título, na busca e no celular.
- Evidência: `src/components/dashboard/DashboardLayout.tsx:135`, `src/components/dashboard/DashboardBreadcrumbs.tsx:76`, `src/components/dashboard/DashboardSidebar.tsx:260`, `src/components/dashboard/GlobalSearchDialog.tsx:259`, `src/components/dashboard/MobileBottomNav.tsx:58`, `src/components/dashboard/DashboardSidebar.tsx:249`, `src/components/dashboard/DashboardSidebar.tsx:250` (5 listas; pelo menos 12 abas com nomes diferentes)
- Mudança: Criar src/components/dashboard/tab-labels.ts com `TAB_LABELS: Record<TabId,string>` e importar nas 5 listas: home Início · emails E-mails · links Links · documents Documentos · scheduling Agendamento · tracking_history Histórico de rastreamento · reports Relatórios · analytics Análise avançada · realtime Tempo real · geo Geolocalização · trends Tendências · benchmark Comparativo · ai-optimizer Otimizador com IA · insights Recomendações com IA · leads Pontuação de leads · segmentation Segmentação · followup Acompanhamento · sequences Sequências · campaigns Campanhas · polls Enquetes · abtesting Teste A/B · unsubscribe Lista de exclusão · deliverability Entregabilidade · bouncealerts E-mails devolvidos · push-notifications Notificações no navegador · notifications Histórico de notificações · templates Modelos · featureflags Recursos em teste · audit Auditoria · users Usuários · config Configurações · integrations Slack e Teams · whatsapp WhatsApp · webhooks Webhooks · api-keys API e Zapier · custom-domains Domínio próprio. Grupo "Analytics" → "Relatórios e análises"; grupo "Entregabilidade" → "Entrega e avisos". tourLabels e DATA_GROUPS seguem os mesmos nomes. Atualizar os testes que buscam o texto antigo.
- Arquivos: src/components/dashboard/tab-labels.ts (novo), src/components/dashboard/DashboardLayout.tsx, src/components/dashboard/DashboardBreadcrumbs.tsx, src/components/dashboard/DashboardSidebar.tsx, src/components/dashboard/GlobalSearchDialog.tsx, src/components/dashboard/MobileBottomNav.tsx, src/components/onboarding/tour-steps.ts
- Aceite: `grep -rnE "Dominio proprio|Push Notif|'Lead Scoring'|'Feature Flags'|'Benchmark'" src/components/dashboard --include=Dashboard*.tsx --include=Global*.tsx --include=Mobile*.tsx` = 0; `npm run typecheck` acusa aba sem nome
- Impacto: A · Esforço: M · Risco: M
- Depende de: —
- Status: [ ]

#### E130 — Levar todas as abas ao menu do celular e ligar o "Mais" à barra lateral

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: O "Mais" do celular traz 15 abas e a barra 4: 17 das 36 ficam de fora (Relatórios, Tempo real, WhatsApp, Integrações…) e, nelas, nenhum item da barra acende. O menu repete com outros nomes o que a barra lateral já tem completo.
- Usuário percebe: No celular, "Mais" mostra o sistema inteiro e a barra sempre indica onde a pessoa está.
- Evidência: `src/components/dashboard/MobileBottomNav.tsx:44`, `src/components/dashboard/MobileBottomNav.tsx:75`, `src/components/dashboard/MobileBottomNav.tsx:102`, `src/components/dashboard/MobileBottomNav.tsx:195`, `src/components/dashboard/MobileBottomNav.tsx:138` (17 de 36 abas ausentes)
- Mudança: Apagar MORE_NAV_ITEMS e o painel próprio (linhas 43-60 e 79-149). "Mais" passa a chamar `setOpenMobile(true)` do useSidebar, com `aria-haspopup="dialog"` e `aria-expanded={openMobile}`. Ativo do "Mais" = `!MAIN_NAV_ITEMS.some(i => i.id === activeTab)`. Barra: rótulos `text-[10px]` → `text-xs`, sem `scale-105/110`; `<nav aria-label="Navegação principal">`; `aria-current={isActive ? 'page' : undefined}`; um só item aceso por vez.
- Arquivos: src/components/dashboard/MobileBottomNav.tsx
- Aceite: Em 375, "Mais" lista 36 abas; em Relatórios o "Mais" está aceso; exatamente 1 item da barra com aria-current ou aceso por vez
- Impacto: A · Esforço: M · Risco: M
- Depende de: E123, E129
- Status: [ ]

#### E131 — Fazer funcionar "Ver todas as sessões" e "Ver todos os alertas"

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Os dois links azuis da Visão geral de Segurança são botões sem nenhuma ação: clicar não faz nada.
- Usuário percebe: O clique leva para a lista completa, como o texto promete.
- Evidência: `src/features/security/components/ActiveSessionsList.tsx:279`, `src/features/security/components/SecurityAlertsList.tsx:175`, `src/features/security/components/SecurityDashboard.tsx:98`, `src/features/security/components/SecurityDashboard.tsx:111` (2 botões sem onClick)
- Mudança: Criar a prop opcional `onViewAll?: () => void` em ActiveSessionsList e SecurityAlertsList, ligar em onClick do Button e só renderizar o botão quando ela existir. Em SecurityDashboard passar `onViewAll={() => setActiveTab("sessions")}` e `onViewAll={() => setActiveTab("alerts")}`. Trocar a seta escrita "→" por ChevronRight h-4 w-4.
- Arquivos: src/features/security/components/{ActiveSessionsList,SecurityAlertsList,SecurityDashboard}.tsx
- Aceite: Clicar em cada link troca a aba ativa para Sessões e Alertas; grep "→" nos dois arquivos = 0.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E132 — Abrir cada página no topo

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Ao clicar em Preços no rodapé da página inicial, a página de preços abre rolada em 1.011 px, já no fim: a pessoa vê "Ainda tem dúvidas?" e não os planos.
- Usuário percebe: Todo link leva ao começo da página certa.
- Evidência: `src/components/navigation/RouteTransitions.tsx:12`, `src/App.tsx:83` (0 controles de rolagem entre rotas no código; vale para todas as rotas)
- Mudança: Em RouteTransitions.tsx, importar `useNavigationType` e acrescentar: `const navType = useNavigationType(); useEffect(() => { if (navType !== 'POP' && !location.hash) window.scrollTo(0, 0); }, [location.pathname, location.hash, navType]);`. O voltar do navegador (POP) mantém a posição.
- Arquivos: src/components/navigation/RouteTransitions.tsx
- Aceite: Do rodapé de /, clicar em Preços: 1 s depois, `window.scrollY` = 0 em /pricing; `#features-section` continua funcionando.
- Impacto: A · Esforço: P · Risco: B
- Depende de: —
- Status: [ ]

#### E133 — Tornar cada notificação um botão acessível que leva ao e-mail

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: Cada aviso é uma `div` clicável, fora do alcance do teclado; o clique só marca como lido e não abre nada; o botão de remover tem 20 px, não tem nome e só aparece com o mouse em cima, ou seja, some no celular.
- Usuário percebe: Tocar no aviso abre a lista de e-mails, e dá para remover um aviso também no celular.
- Evidência: `src/components/dashboard/NotificationCenter.tsx:412`, `src/components/dashboard/NotificationCenter.tsx:422`, `src/components/dashboard/NotificationCenter.tsx:457`, `src/components/dashboard/NotificationCenter.tsx:470`, `src/components/dashboard/NotificationCenter.tsx:477`
- Mudança: Conteúdo do aviso vira `<button type="button" className="flex w-full gap-3 text-left">` que marca como lido, fecha o painel e chama o novo prop `onNavigate('emails')` (passado por DashboardLayout com handleTabChange; avisos de devolução → 'bouncealerts'). Remover: `h-5 w-5 opacity-0 … group-hover:opacity-100` → botão irmão `h-8 w-8` sempre visível em `text-muted-foreground`, ícone `h-4 w-4`, `aria-label={`Remover: ${notification.title}`}`. Selo e hora `text-[10px]` → `text-xs`. Botões 370 e 380: `h-7` → `size="sm"` de 32 px; `text-destructive/70` → `text-destructive-strong`.
- Arquivos: src/components/dashboard/NotificationCenter.tsx, src/components/dashboard/DashboardLayout.tsx
- Aceite: Com Tab chega-se a cada aviso e Enter abre a aba de destino; em 375 o botão de remover é visível; `grep -nE "opacity-0 transition|text-\[10px\]" src/components/dashboard/NotificationCenter.tsx` = 0
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E134 — Dar nome aos botões só com ícone e às barras de progresso

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: NÃO VERIFICADO VISUALMENTE: 27 botões com ícone não têm nome: o leitor de tela diz só "botão" na lixeira de modelos, no copiar e no menu de perfis.
- Usuário percebe: Quem usa leitor de tela sabe o que cada botão faz, e a dica ajuda os demais.
- Evidência: `src/components/dashboard/TemplatesTab.tsx:337`, `src/components/dashboard/ReportsTab.tsx:222`, `src/components/dashboard/CreateTrackingDialog.tsx:231`, `src/pages/Roles.tsx:277`, `src/features/security/components/IPWhitelistPanel.tsx:197`, `src/components/dashboard/LinksTab.tsx:144`, `src/components/dashboard/LinksTab.tsx:156`, `src/components/dashboard/DocumentsTab.tsx:163`, `src/components/dashboard/DocumentsTab.tsx:184`, `src/components/dashboard/EmailSchedulingTab.tsx:410`, `src/components/dashboard/LeadScoringTab.tsx:286`, `src/components/dashboard/UnsubscribeTab.tsx:299`, `src/components/dashboard/CampaignsTab.tsx:310`, `src/components/dashboard/sequences/SequenceCard.tsx:88`, `src/components/dashboard/ReportsTab.tsx:229`, `src/components/dashboard/AISubjectOptimizerTab.tsx:297`, `src/components/dashboard/BenchmarkReportsTab.tsx:165`, `src/components/dashboard/GeoAnalyticsTab.tsx:120`, `src/pages/permissions/PermissionListView.tsx:104`, `src/pages/permissions/PermissionListView.tsx:107`, `src/features/security/components/IPWhitelistPanel.tsx:191`, `src/features/security/components/BlockedIPsPanel.tsx:213` (27 botões em 20 arquivos)
- Mudança: Acrescentar `aria-label` com verbo e item: "Excluir modelo <nome>", "Excluir relatório <nome>", "Copiar código de rastreamento", "Copiar link", "Mais ações de <pessoa>", "Remover IP <ip>", "Voltar", "Atalhos de teclado". Em Button com `size="icon"` ou `"icon-sm"`, tornar `aria-label` obrigatório no tipo.
  - Mesmo padrão, mesma etapa:
    - Dar nome e dica aos botões que só têm ícone: Cada botão recebe `aria-label` com o item e `TooltipWrapper` com o texto curto: Links "Copiar link de X" e "Ver cliques de X" (ícone → `History h-4 w-4`); Documentos "Copiar link de X" e "Ver visualizações de X" (ícone → `History`) e dica em "Solicitar assinatura"; Agendamento 410 "Cancelar envio para X" e 437 "Excluir envio para X"; EmailFilters 206 "Limpar busca". Nos lembretes (FollowUpRemindersCard 94 e 106) só falta a dica: "Marcar como visto" e "Remover lembrete"
    - Dar nome aos botões de ícone e às barras de progresso de Engajamento: `aria-label` com ação e item: `Ver histórico de {email}`, `Ações da campanha {name}`, `Ações da sequência {name}`, `Excluir modelo {name}`, `Visualizar modelo {name}`, `Remover {email} da lista`; também em FollowUp 424, 441, 449, 459, AB 475 e 483, SequenceDetail 127 (`Voltar para sequências`) e Enrollments 225. Trocar `title` solto por `Tooltip` + `aria-label`. `Progress` com `aria-label` (`Pontuação de {email}`, `Votos em {opção}`, `Abertura da variante A`). Coluna de ação com `<span className="sr-only">Ações</span>`.
    - Dar nome aos botões de ícone, chaves e barras das telas de análise: Lixeira `aria-label="Excluir relatório {nome}"`; chave `aria-label="Envio automático de {nome}"`; copiar `aria-label="Copiar sugestão {n}"`; seletores `aria-label="Setor"` e `"Período"`; exportar CSV `aria-label="Exportar CSV"` no lugar de `title` (188), com `TooltipWrapper`; `Progress` `aria-label="Proporção de {país}"` (120 e 144)
    - Dar nome aos botões só com ícone e aos interruptores de segurança e permissões: `aria-label` com o item ("Editar Ver relatórios", "Remover o IP 187.45.12.10", "Ações de <e-mail>", "Ativar Brasil", "Testar som de aviso", "Atualizar nota de saúde") e TooltipWrapper com o verbo curto; em Settings trocar `title` pelos dois. Botões dentro de linha → `h-8 w-8`.
- Arquivos: src/components/ui/button.tsx e os `size="icon"` sem `aria-label`: `grep -rnE "size=\"icon" src --include=*.tsx`, src/components/dashboard/LinksTab.tsx, src/components/dashboard/DocumentsTab.tsx, src/components/dashboard/EmailSchedulingTab.tsx, src/components/dashboard/EmailFilters.tsx, src/components/dashboard/FollowUpRemindersCard.tsx, src/components/dashboard/{LeadScoringTab,FollowUpTab,CampaignsTab,ABTestingTab,TemplatesTab,UnsubscribeTab,PollsTab}.tsx, src/components/dashboard/sequences/{SequenceCard,SequenceDetail,SequenceEnrollments}.tsx, src/components/dashboard/ReportsTab.tsx, src/components/dashboard/AISubjectOptimizerTab.tsx, src/components/dashboard/BenchmarkReportsTab.tsx, src/components/dashboard/GeoAnalyticsTab.tsx, src/pages/{Roles,TwoFactorAuth,Settings}.tsx, src/pages/permissions/PermissionListView.tsx, src/features/security/components/{IPWhitelistPanel,GeoWhitelistPanel,BlockedIPsPanel}.tsx, src/components/admin/SystemHealthScoreCard.tsx
- Aceite: axe nas 36 abas: `button-name` = 0 (hoje 364 nós em 38 rotas) e `aria-progressbar-name` = 0 (hoje 45 em 5 rotas)
  - Dar nome e dica aos botões que só têm ícone: axe `button-name` = 0 no conteúdo das abas Emails, Links, Documentos e Agendamento
  - Dar nome aos botões de ícone e às barras de progresso de Engajamento: axe sem `button-name`, `aria-progressbar-name` e `empty-table-header` nas 8 telas
  - Dar nome aos botões de ícone, chaves e barras das telas de análise: axe sem `button-name`, `aria-progressbar-name` e `aria-toggle-field-name` nas 4 abas
  - Dar nome aos botões só com ícone e aos interruptores de segurança e permissões: axe button-name = 0 nas 4 telas; todo Button size="icon" dos arquivos tem aria-label.
- Impacto: A · Esforço: G · Risco: B
- Depende de: E043
- Status: [ ]

#### E135 — Ligar cada campo, chave e controle deslizante ao seu rótulo

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: 74 campos de texto e 39 seleções não têm rótulo ligado: a medição do modal "Criar Relatório Agendado" achou 4 de 4 sem nome e os 2 de "Adicionar Email à Lista de Exclusão" também.
- Usuário percebe: Clicar no rótulo leva ao campo e o leitor de tela diz o que preencher.
- Evidência: `src/components/dashboard/UnsubscribeTab.tsx:203`, `src/components/dashboard/reports/CreateReportDialog.tsx:113`, `src/components/dashboard/reports/CreateReportDialog.tsx:128`, `src/components/dashboard/FeatureFlagsTab.tsx:91`, `src/components/dashboard/TemplatesTab.tsx:208`, `src/components/dashboard/FeatureFlagsTab.tsx:90`, `src/components/dashboard/FeatureFlagsTab.tsx:202`, `src/components/dashboard/AuditConfigTab.tsx:162`, `src/components/dashboard/DeliverabilityTab.tsx:226`, `src/pages/AuditLogs.tsx:127`, `src/components/dashboard/ABTestingTab.tsx:219`, `src/components/dashboard/TemplatesTab.tsx:207`, `src/components/dashboard/UnsubscribeTab.tsx:202`, `src/components/dashboard/FollowUpTab.tsx:308`, `src/components/dashboard/sequences/SequenceStepEditor.tsx:177`, `src/components/dashboard/WhatsAppIntegrationTab.tsx:174`, `src/components/dashboard/WhatsAppIntegrationTab.tsx:183`, `src/components/dashboard/WhatsAppIntegrationTab.tsx:193`, `src/components/dashboard/WhatsAppIntegrationTab.tsx:207`, `src/components/dashboard/WhatsAppIntegrationTab.tsx:227`, `src/pages/Roles.tsx:324`, `src/pages/Roles.tsx:332`, `src/pages/permissions/PermissionFormDialog.tsx:99`, `src/pages/permissions/PermissionFormDialog.tsx:208`, `src/features/security/components/BlockedIPsPanel.tsx:241`, `src/components/dashboard/reports/CreateReportDialog.tsx:112`, `src/components/dashboard/reports/CreateReportDialog.tsx:121`, `src/components/dashboard/reports/CreateReportDialog.tsx:175`, `src/components/dashboard/AISubjectOptimizerTab.tsx:178`, `src/components/dashboard/AISubjectOptimizerTab.tsx:198`, `src/components/dashboard/EmailFilters.tsx:199`, `src/components/dashboard/EmailFilters.tsx:227`, `src/components/dashboard/EmailFilters.tsx:246`, `src/pages/TrackingAnalytics.tsx:224`, `src/components/dashboard/EmailSchedulingTab.tsx:286`, `src/components/dashboard/ReportsTab.tsx:229`, `src/components/dashboard/ABTestingTab.tsx:348`, `src/components/dashboard/FeatureFlagsTab.tsx:174`, `src/features/security/components/IPWhitelistPanel.tsx:191`, `src/components/dashboard/PushNotificationsTab.tsx:425`, `src/components/dashboard/PushNotificationsTab.tsx:422`, `src/components/dashboard/PushNotificationsTab.tsx:416`, `src/components/dashboard/NotificationCenter.tsx:268`, `src/components/dashboard/NotificationCenter.tsx:305`, `src/components/dashboard/NotificationCenter.tsx:335`, `src/components/dashboard/NotificationCenter.tsx:261`, `src/components/dashboard/NotificationCenter.tsx:316`, `src/pages/Settings.tsx:341`, `src/pages/Settings.tsx:358`, `src/pages/Settings.tsx:404`, `src/pages/Settings.tsx:671` (74 Input/Textarea + 39 SelectTrigger; os maiores: ABTestingTab 9, TemplatesTab 8, SequenceStepEditor 8, FeatureFlagsTab 6)
- Mudança: Com `<Label>` ao lado: `const id = useId()`, `<Label htmlFor={id}>` e `id={id}` no Input, Textarea ou SelectTrigger. Sem rótulo visível (busca e filtro): `aria-label` igual ao texto do campo sem os três pontos.
  - Mesmo padrão, mesma etapa:
    - Ligar o rótulo ao campo nas telas de entregabilidade e administração: FeatureFlagsTab: 7 `<Label>` com `htmlFor` e `id` no campo. AuditConfigTab: 5 `<Label>` com `htmlFor` (no Select, `id` no SelectTrigger) e rótulo "Novo domínio interno" no campo 131. DeliverabilityTab: rótulo visível "Domínio" nos 2 campos (226, 329). AuditLogs: `<label>` → `<Label htmlFor>` nos 2 filtros. UserRolesTab: `aria-label="Buscar por e-mail"` no campo 137 e `aria-label="Filtrar por perfil"` no Select.
    - Ligar cada rótulo ao seu campo nos formulários de Engajamento: Par `htmlFor`/`id` em cada `Label` com `Input`, `Textarea`, `SelectTrigger` ou `Switch` (nas etapas, `id` com `step.id`); `<label>` cru de FollowUpTab e AIFollowUpDialog → `Label`; `aria-label` nas buscas, no filtro de situação e no `Textarea` de Importar; `Switch` da enquete (PollFormDialog 199) com `aria-labelledby`; os `<label>` sem campo das linhas 268 e 285 do modal de IA viram `<p>`.
    - Ligar cada rótulo ao seu campo no WhatsApp: Somar `htmlFor`/`id` aos 5 pares: wa-enabled, wa-phone, wa-api-key, wa-delay, wa-message, conforme o campo de cada linha; ajuda do campo de mensagem com id e `aria-describedby`.
    - Ligar rótulo e campo nos diálogos de perfis, permissões, IPs e senhas: Roles: ids role-user e role-type; PermissionFormDialog: `id="perm-category"` e `id="edit-category"` no SelectTrigger; IPWhitelistPanel 228 e 236, BlockedIPsPanel 241, 249, 258 e 267, GeoWhitelistPanel 290, PasswordResetRequestsPanel 268 e 272: mesmo par htmlFor/id.
    - Associar os rótulos aos campos de criar relatório e do Otimizador: `Label htmlFor` + `id` no `Input`/`Textarea`/`SelectTrigger`: `report-name`, `report-frequency`, `report-format`, `report-recipient`; `subject-original`, `subject-context`, `subject-audience`, `subject-tone`. "Métricas" vira `<fieldset>` com `<legend className="text-sm font-medium">`; ids dos checkboxes com prefixo `metric-`. Campo de e-mail `type="email"`
    - Dar rótulo à busca e aos filtros, sem nomes técnicos: `Input` da busca: `aria-label="Buscar e-mails por destinatário ou assunto"`. `SelectTrigger`: `aria-label="Status"`. Período: `aria-label` → `Período: ${rótulo atual}`; Ordenar: tirar o `aria-label` e deixar o texto visível. Histórico 224: `<input>` cru → `Input` de `ui/input` com `className="pl-9"` e `aria-label="Buscar por e-mail ou assunto"`, ícone `left-3 top-1/2 -translate-y-1/2`. EmailSchedulingTab 158, 159, 285 e 286: tirar `role` e `aria-label`
    - Dar nome às 15 chaves de ligar e desligar: Em lista: `aria-label="Ativar <nome do item>"`; em formulário: `id` na chave e `htmlFor` no texto ao lado.
    - Dar nome às 4 chaves de tipo de notificação: Na linha: `<Label htmlFor={`push-type-${type.key}`} className="flex-1 cursor-pointer">` com título `text-sm font-medium` e descrição `text-xs font-normal text-muted-foreground`; Switch com `id` igual; `disabled` também em `preferencesLoading`.
    - Ligar rótulo e interruptor nas preferências de notificação: Dar `id` a cada Switch (`notif-navegador`, `notif-som`, `notif-${key}`) e trocar o `<span>` do rótulo por `<Label htmlFor>`. Textos: "Notificações Desktop" → "Notificações no navegador"; "Bounces" → "Devoluções"; "Tipos de Alerta" → "Avisar sobre" sem `uppercase tracking-wider`; toasts "Notificações desktop ativadas!" → "Notificações no navegador ativadas".
    - Dar nome aos 3 controles deslizantes de Configurações: Slider em ui/slider.tsx passa a repassar `aria-label` e `aria-valuetext` ao Thumb; usar "Volume do aviso", "Volume do alerta crítico" e "Tamanho da letra", com valuetext "40%" e "16 px".
- Arquivos: src/components/dashboard, src/features/security/components, src/components/admin, src/pages (`grep -rnE "<(Input|Textarea|SelectTrigger|Switch|Slider)" src --include=*.tsx`), src/components/dashboard/FeatureFlagsTab.tsx, src/components/dashboard/AuditConfigTab.tsx, src/components/dashboard/DeliverabilityTab.tsx, src/pages/AuditLogs.tsx, src/components/dashboard/UserRolesTab.tsx, src/components/dashboard/{ABTestingTab,TemplatesTab,UnsubscribeTab,FollowUpTab,AIFollowUpDialog,LeadScoringTab,SequencesTab}.tsx, src/components/dashboard/sequences/{SequenceStepEditor,SequenceDetail}.tsx, src/features/polls/components/PollFormDialog.tsx, src/components/dashboard/WhatsAppIntegrationTab.tsx, src/pages/Roles.tsx, src/pages/permissions/PermissionFormDialog.tsx, src/features/security/components/{IPWhitelistPanel,BlockedIPsPanel,GeoWhitelistPanel,PasswordResetRequestsPanel}.tsx, src/components/dashboard/reports/CreateReportDialog.tsx, src/components/dashboard/AISubjectOptimizerTab.tsx, src/components/dashboard/EmailFilters.tsx, src/pages/TrackingAnalytics.tsx, src/components/dashboard/EmailSchedulingTab.tsx, ReportsTab, PushNotificationsTab, src/components/dashboard/PushNotificationsTab.tsx, src/components/dashboard/NotificationCenter.tsx, src/pages/Settings.tsx, src/components/ui/slider.tsx
- Aceite: axe em todas as abas e modais: `label`, `select-name`, `aria-toggle-field-name` e `aria-input-field-name` = 0; clicar em qualquer rótulo leva o foco ao campo
  - Ligar o rótulo ao campo nas telas de entregabilidade e administração: axe sem violação `label` nas abas featureflags, config, deliverability, audit e users; `grep -n "<Label>" src/components/dashboard/FeatureFlagsTab.tsx src/components/dashboard/AuditConfigTab.tsx` = 0
  - Ligar cada rótulo ao seu campo nos formulários de Engajamento: axe sem `label` e `select-name` com cada modal aberto; clicar no rótulo foca o campo
  - Ligar cada rótulo ao seu campo no WhatsApp: `grep -n "<Label>" src/components/dashboard/WhatsAppIntegrationTab.tsx` = 0; clicar em cada rótulo foca o campo
  - Ligar rótulo e campo nos diálogos de perfis, permissões, IPs e senhas: grep -n "<Label>" nos arquivos = 0; axe label e button-name = 0 com cada diálogo aberto.
  - Associar os rótulos aos campos de criar relatório e do Otimizador: Nos dois, `document.querySelectorAll("input,textarea,button[role=combobox]")` tem nome acessível em 100% dos casos; clicar em cada rótulo foca o campo
  - Dar rótulo à busca e aos filtros, sem nomes técnicos: `grep -rn "aria-label=\"EmailSchedulingTab\"" src` = 0; axe `label-content-name-mismatch` = 0 em Emails
  - Dar nome às 15 chaves de ligar e desligar: Varredura de `<Switch` sem `aria-label` nem `htmlFor` correspondente dá 0.
  - Dar nome às 4 chaves de tipo de notificação: Clicar no texto "Link clicado" muda a chave; axe sem "button-name" na aba push-notifications; as 7 chaves da tela têm nome.
  - Ligar rótulo e interruptor nas preferências de notificação: axe `button-name` = 0 com o painel de preferências aberto; clicar em "Som" muda o interruptor
  - Dar nome aos 3 controles deslizantes de Configurações: axe em /settings: aria-input-field-name = 0.
- Impacto: A · Esforço: G · Risco: B
- Depende de: —
- Status: [ ]

#### E136 — Permitir abrir pelo teclado o que hoje só abre com o mouse

- Onda: 8 Navegação e acessibilidade
- Tipo: Correção
- Problema: NÃO VERIFICADO VISUALMENTE: linhas e cards clicáveis são `div` ou `tr` sem foco: a linha de contato em Pontuação de leads, o card de sequência e o alerta crítico só abrem com o mouse.
- Usuário percebe: Quem usa teclado consegue abrir os mesmos detalhes.
- Evidência: `src/components/dashboard/LeadScoringTab.tsx:260`, `src/components/dashboard/sequences/SequenceCard.tsx:72`, `src/components/admin/CriticalAlertsPanel.tsx:592`, `src/components/dashboard/NotificationCenter.tsx:412`, `src/components/onboarding/wizard-steps.tsx:207`, `src/components/dashboard/sequences/SequenceCard.tsx:74`, `src/components/dashboard/sequences/SequenceCard.tsx:79`, `src/components/dashboard/sequences/SequenceStepEditor.tsx:145`, `src/components/dashboard/sequences/SequenceStepEditor.tsx:146`, `src/components/dashboard/LeadScoringTab.tsx:263` (9 candidatos; 5 a corrigir (os outros só param a propagação ou são fundo de menu))
- Mudança: Na linha ou card, o nome vira `<button type="button" className="text-left hover:underline">` com a ação de abrir, e o clique na área continua; em wizard-steps, a opção vira `<button aria-pressed>`.
  - Mesmo padrão, mesma etapa:
    - Permitir abrir sequência, etapa e lead pelo teclado: SequenceCard: nome dentro de `<button type="button" className="text-left hover:underline focus-visible:ring-2 focus-visible:ring-ring">` que chama `onSelect`, mantendo o clique do card; StepEditor: `CollapsibleTrigger asChild` passa a envolver um `<button className="w-full text-left">` dentro do `CardHeader`; Leads: e-mail como `Button variant="link"` que abre o histórico.
- Arquivos: LeadScoringTab, SequenceCard, CriticalAlertsPanel, NotificationCenter, wizard-steps, src/components/dashboard/sequences/{SequenceCard,SequenceStepEditor}.tsx, src/components/dashboard/LeadScoringTab.tsx
- Aceite: Com Tab e Enter abre-se o detalhe do contato, da sequência, do alerta e da notificação.
  - Permitir abrir sequência, etapa e lead pelo teclado: Com Tab e Enter abre-se uma sequência, uma etapa e o histórico de um lead, com contorno de foco visível
- Impacto: M · Esforço: M · Risco: B
- Depende de: E003
- Status: [ ]

### Onda 9 — Responsivo, textos e formatos

#### E137 — Mostrar só o essencial das tabelas de Engajamento no celular

- Onda: 9 Responsivo, textos e formatos
- Tipo: Ajuste
- Problema: Em 375 px as tabelas de Leads, Acompanhamento e Campanhas mantêm de 6 a 9 colunas: sobram de 538 a 606 px para o lado, a ação fica fora da tela e a data quebra em até 4 linhas.
- Usuário percebe: No celular cada linha mostra quem é, a situação e o botão de ação.
- Evidência: `src/components/dashboard/LeadScoringTab.tsx:240`, `src/components/dashboard/FollowUpTab.tsx:353`, `src/components/dashboard/CampaignsTab.tsx:251`, `src/components/dashboard/sequences/SequenceEnrollments.tsx:159` (Rolagem em 375: Leads 538, Acompanhamento 601, Campanhas 606 px)
- Mudança: `hidden md:table-cell` no `TableHead` e no `TableCell` de: Leads → barra de pontuação, Enviados, Aberturas, Cliques, Última interação; Acompanhamento → Assunto, Enviado, Lembrar após; Campanhas → E-mails, Aberturas, Cliques, Clique (%), Criada em; Inscritos → Progresso, Próximo envio, Inscrito. A linha secundária vai sob o nome em `text-xs text-muted-foreground md:hidden` (assunto; taxa de abertura). Acompanhamento em 375: `Marcar enviado` visível e o resto em menu de três pontos. KPIs de Campanhas `grid-cols-2`.
- Arquivos: src/components/dashboard/{LeadScoringTab,FollowUpTab,CampaignsTab}.tsx, src/components/dashboard/sequences/SequenceEnrollments.tsx
- Aceite: Em 375 px, sem rolagem lateral nas 4 tabelas, linha ≤ 72 px e botão de ação visível
- Impacto: A · Esforço: M · Risco: B
- Depende de: E001, E008
- Status: [ ]

#### E138 — Deixar todos os filtros de e-mail alcançáveis no celular

- Onda: 9 Responsivo, textos e formatos
- Tipo: Correção
- Problema: Em 375 px o seletor de status ocupa a largura toda e empurra Período, Ordenar e Filtros salvos para fora da tela, sem sinal de que existem.
- Usuário percebe: No celular dá para filtrar por período, ordenar e usar os filtros salvos.
- Evidência: `src/components/dashboard/EmailFilters.tsx:219`, `src/components/dashboard/EmailFilters.tsx:227`, `src/components/dashboard/EmailFilters.tsx:248` (3 de 4 filtros fora da tela em 375 px)
- Mudança: Linha 219: `flex gap-2 overflow-x-auto` → `grid grid-cols-2 gap-2 sm:flex sm:flex-wrap`. Status e período: `w-full sm:w-[160px]` e `w-full sm:w-[180px]`, sem `shrink-0` e sem `min-w-[130px]`/`min-w-[140px]`. Ordenar e Filtros salvos: texto sempre visível (tirar `hidden sm:inline`), `w-full sm:w-auto`
- Arquivos: src/components/dashboard/EmailFilters.tsx
- Aceite: Em 375×812 os 4 controles têm `getBoundingClientRect().right` até 375 e não há rolagem lateral na barra
- Impacto: A · Esforço: P · Risco: B
- Depende de: E001, E062
- Status: [ ]

#### E139 — Arrumar filtros e tabela da Auditoria no celular

- Onda: 9 Responsivo, textos e formatos
- Tipo: Ajuste
- Problema: Em 375 a busca aparece com 213 px encostada à direita, com o texto cortado, enquanto o filtro de baixo ocupa a largura toda; na rota /audit a tabela corta "Evento" ao meio e esconde Status e Descrição.
- Usuário percebe: A busca fica do tamanho certo e o que importa do evento aparece sem arrastar.
- Evidência: `src/pages/AuditLogs.tsx:125`, `src/pages/AuditLogs.tsx:126`, `src/pages/AuditLogs.tsx:132`, `src/pages/AuditLogs.tsx:175`, `src/pages/AuditLogs.tsx:178`
- Mudança: Linha 125: `flex flex-col gap-4 md:flex-row md:items-end`; bloco da busca `w-full md:max-w-sm`; Input sem `max-w-sm`; filtro logo ao lado da busca, sem o vão de 398 px de 1366. Tabela: em 375 mostrar Data, Evento e Status, com a descrição em 2ª linha `text-xs text-muted-foreground line-clamp-1 md:hidden` sob o evento; colunas Descrição e IP `hidden md:table-cell`.
- Arquivos: src/pages/AuditLogs.tsx
- Aceite: Em 375 busca e filtro têm a mesma largura e a mesma margem esquerda; tabela sem rolagem lateral, 3 colunas; em 1366 a distância entre busca e filtro é de 16 px.
- Impacto: A · Esforço: P · Risco: B
- Depende de: E081
- Status: [ ]

#### E140 — Mostrar só o essencial das chaves de API e do histórico de webhooks no celular

- Onda: 9 Responsivo, textos e formatos
- Tipo: Correção
- Problema: A tabela de 6 colunas passa 419 px da largura em 375, escondendo o interruptor e as ações, e um nome longo quebra em 11 linhas.
- Usuário percebe: No celular dá para ver e desligar uma chave sem rolar de lado.
- Evidência: `src/components/dashboard/ApiKeysTab.tsx:259`, `src/components/dashboard/ApiKeysTab.tsx:264`, `src/components/dashboard/ApiKeysTab.tsx:265`, `src/components/dashboard/ApiKeysTab.tsx:266`, `src/components/dashboard/ApiKeysTab.tsx:303`, `src/components/dashboard/WebhookTab.tsx:287`, `src/components/dashboard/WebhookTab.tsx:342`, `src/components/dashboard/WebhookTab.tsx:344`, `src/components/dashboard/WebhookTab.tsx:384` (419 px de sobra)
- Mudança: Chave, Criada em e Último uso → `hidden md:table-cell` no título e na célula; em telas menores a chave mascarada vai abaixo do nome em `text-xs font-mono md:hidden`; nome `max-w-[150px] truncate`; em < md, Revelar, Copiar e Testar entram num DropdownMenu "Ações" e o interruptor fica visível.
  - Mesmo padrão, mesma etapa:
    - Fazer o histórico de webhooks caber no celular: Código HTTP e Erro → `hidden md:table-cell`; em < md, o erro vai abaixo do evento em `text-xs truncate`; cabeçalho `flex items-center justify-between` → `flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`.
- Arquivos: src/components/dashboard/ApiKeysTab.tsx, src/components/dashboard/WebhookTab.tsx
- Aceite: Em 375 a tabela tem rolagem lateral 0 e linha ≤ 64 px com nome de 80 letras.
  - Fazer o histórico de webhooks caber no celular: Em 375 rolagem lateral da tabela = 0 com dados normais e extremos.
- Impacto: A · Esforço: M · Risco: B
- Depende de: E001
- Status: [ ]

#### E141 — Colocar os acentos que faltam em 10 arquivos

- Onda: 9 Responsivo, textos e formatos
- Tipo: Correção
- Problema: Textos sem acento em 10 arquivos: "Dominio proprio" no menu e no título, "Integracao com Zapier", "Acoes", "Ultimo uso", "Nao foi possivel copiar".
- Usuário percebe: O sistema deixa de parecer inacabado.
- Evidência: `src/components/dashboard/DashboardSidebar.tsx:274`, `src/components/dashboard/ApiKeysTab.tsx:364`, `src/components/dashboard/CustomDomainsTab.tsx:292`, `src/components/dashboard/SlackTeamsTab.tsx:184`, `src/components/dashboard/FollowUpRemindersCard.tsx:48`, `src/components/dashboard/SlackTeamsTab.tsx:171`, `src/components/dashboard/SlackTeamsTab.tsx:140`, `src/components/dashboard/SlackTeamsTab.tsx:53`, `src/components/dashboard/SlackTeamsTab.tsx:85`, `src/components/dashboard/ApiKeysTab.tsx:266`, `src/components/dashboard/ApiKeysTab.tsx:268`, `src/components/dashboard/ApiKeysTab.tsx:392`, `src/components/dashboard/ApiKeysTab.tsx:54`, `src/components/dashboard/DashboardLayout.tsx:150`, `src/components/dashboard/CustomDomainsTab.tsx:438`, `src/hooks/use-custom-domains.ts:58` (ao menos 37 linhas em 10 arquivos (CustomDomainsTab 16, ApiKeysTab 7, SlackTeamsTab 5))
- Mudança: Dominio → Domínio, proprio → próprio, Integracao → Integração, notificacao → notificação, Nao → Não, possivel → possível, Voce → Você, verificacao → verificação, pagina → página, Acoes → Ações, Ultimo → Último, conexao → conexão, apos → após, Cabecalho → Cabeçalho, autenticacao → autenticação, requisicao → requisição, historico → histórico, "as HH:mm" → sai com a função de data. Não mexer em `keywords`, chaves de API nem mensagens de log.
  - Mesmo padrão, mesma etapa:
    - Acentuar os textos da aba Slack/Teams: Acentuar as linhas 53, 62, 78, 85, 94, 95, 113, 116, 140 ("a mensagem é montada no servidor"), 171 e 184; "bounce" (139) → "e-mail devolvido".
    - Acentuar os textos da aba API & Zapier: Acentuar 88, 105, 118, 129, 155, 252, 266, 268, 364, 367, 392, 402 e 410 e revisar 194-202; formato da linha 54: "dd/MM/yyyy 'as' HH:mm" → "dd/MM/yyyy HH:mm".
    - Acentuar os textos de Domínio próprio, no menu e na tela: "Dominio proprio" → "Domínio próprio" nos 3 arquivos; na aba, acentuar 150, 151, 162, 177, 221, 229, 230, 240-248, 262, 270, 279, 282, 287, 295, 296, 359, 362, 386, 387, 398, 399, 404, 415 e 438; no hook, "Aguardando verificação"; data da linha 57 → "dd/MM/yyyy HH:mm".
- Arquivos: CustomDomainsTab, ApiKeysTab, SlackTeamsTab, FollowUpRemindersCard, FollowUpReminderControl, use-custom-domains, use-gmail-integration, schemas/password, DashboardSidebar, DashboardLayout, src/components/dashboard/SlackTeamsTab.tsx, src/components/dashboard/ApiKeysTab.tsx, src/components/dashboard/{CustomDomainsTab,DashboardLayout,DashboardSidebar}.tsx, src/hooks/use-custom-domains.ts
- Aceite: `grep -rnE "[>'].*(Dominio|dominio|Nao |possivel|ntegracao|erificacao|Voce )" src/components src/hooks --include=*.ts --include=*.tsx | grep -vE "log\.|keywords"` dá 0.
  - Acentuar os textos da aba Slack/Teams: grep -nE "integracao|notificacao|obrigatoria|Nao |possivel|valida " fora de log.error = 0.
  - Acentuar os textos da aba API & Zapier: grep -nE "Ultimo|Acoes|acao |Integracao|integracoes|autenticacao|requisicao|sao |Nao |'as'" = 0.
  - Acentuar os textos de Domínio próprio, no menu e na tela: grep -rniE "dominio|verificacao|propagacao|voce " nos 4 arquivos, fora de comentário e log = 0.
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E142 — Traduzir os termos em inglês das telas para um vocabulário só

- Onda: 9 Responsivo, textos e formatos
- Tipo: Padronização
- Problema: O menu e as telas misturam inglês: Follow-up 31 vezes, Template 29, Analytics 22, Tracking 20, Feature Flags 8, Lead Scoring 6, Push Notifications 3, Benchmark 2, "NEW" e "BETA" nos selos.
- Usuário percebe: Quem não fala inglês entende o menu sem abrir cada tela.
- Evidência: `src/components/dashboard/DashboardSidebar.tsx:169`, `src/components/dashboard/DashboardSidebar.tsx:217`, `src/components/dashboard/DashboardSidebar.tsx:227`, `src/components/dashboard/DashboardSidebar.tsx:249`, `src/components/dashboard/DashboardSidebar.tsx:259`, `src/components/dashboard/TrendPredictionTab.tsx:110`, `src/components/dashboard/BenchmarkReportsTab.tsx:94`, `src/components/dashboard/BenchmarkReportsTab.tsx:199`, `src/components/dashboard/SmartSegmentationTab.tsx:151`, `src/components/dashboard/RealtimeAnalyticsTab.tsx:184`, `src/components/dashboard/UnsubscribeTab.tsx:142`, `src/components/dashboard/TemplatesTab.tsx:184`, `src/components/dashboard/sequences/SequenceEnrollments.tsx:69`, `src/components/dashboard/LeadScoringTab.tsx:227`, `src/components/dashboard/FollowUpTab.tsx:304`, `src/components/dashboard/DashboardLayout.tsx:148`, `src/components/dashboard/DashboardBreadcrumbs.tsx:89`, `src/components/dashboard/EmailTable.tsx:126`, `src/components/dashboard/EmailSchedulingTab.tsx:353`, `src/components/dashboard/TrackingMonthlyChart.tsx:100` (119 textos visíveis (contagem automática por termo))
- Mudança: Follow-up → Acompanhamento; Templates → Modelos; Analytics → Relatórios e análises (nome de tela é sempre o do dicionário criado em E129); Tracking e Rastreio → Rastreamento; Feature Flags → Recursos em teste; Lead Scoring → Pontuação de leads; Push Notifications e Push Notif. → Notificações no navegador; Benchmark → Comparativo; NEW → Novo; BETA → Teste. Manter os `id` das abas e os termos em inglês nas palavras de busca.
  - Mesmo padrão, mesma etapa:
    - Trocar os termos em inglês das telas de análise: Tabela única: Bounce(s) → "Devoluções" / "Taxa de devolução"; Taxa de Rejeição (102) → "Marcados como spam" se o dado for esse, senão remover o item; Score → "Pontuação"; Top Performer(s) → "Melhores do setor"; Performance → "Desempenho"; Forecast → "Previsão"; "abr" (Tendências 235) → "aberturas"; "Engajados (Hot)" → "Engajados", "Interessados (Warm)" → "Interessados", "Frios (Cold)" → "Frios"; "+25% para Hot" → "+25% viram engajados"; nurturing → "relacionamento"; Feed de Eventos ao Vivo → "Eventos ao vivo"; tracking → "rastreamento"; Email(s) → "E-mail(s)"; "bounces" sem tradução em Relatórios (251): incluir `bounces: "Devoluções"` em `metricOptions`; "Top Destinatários" → "Destinatários mais ativos"; "Exporte… em CSV ou JSON" → "Baixe seus dados de rastreamento em planilha ou JSON"
    - Escrever as 8 telas de Engajamento em português e com um só vocabulário: Trocar só texto visível: Email(s) → E-mail(s); Lead Scoring e Score → Pontuação de leads e Pontuação; Follow-up → Acompanhamento; Template → Modelo; tracking → rastreamento; Preview → Prévia; performance → desempenho; Bounce e Bounced → Devolvido; Unsubscribe → sai; `Emails Completos` (SequencesTab 179) → `Sequências concluídas`; `40pts` → `40 pontos`; `webhook`, `Pipedream`, `Make` e `Zapier` (SequenceWebhookLogs 51, 65) → `integração automática`; maiúscula só na primeira palavra; exemplo `Black Friday 2024` → `Black Friday`; sem emoji (UnsubscribeTab 336, ABTestingTab 235).
    - Falar uma língua só no Rastreamento: Nome único "Histórico" no topo e na trilha; em /tracking, H1 "Histórico de rastreamento". "Email(s)" → "E-mail(s)"/"e-mail(s)" em EmailTable 162, 255 e 279, EmailFilters 193, 513 e 517, EmailSchedulingTab, DocumentUploadDialog 145. "self-opens (filtrados)" → "aberturas próprias (não contadas)". "bounces"/"Bounces" → "devoluções" em TrackingAnalytics 202 e TrackingMonthlyChart 100. Só a 1ª palavra com maiúscula: "Último clique", "Última atividade", "Taxa de abertura", "E-mails enviados", "Total de aberturas", "Total de cliques", "Criar link", "Enviar documento"
- Arquivos: DashboardSidebar, DashboardLayout, DashboardBreadcrumbs, GlobalSearchDialog, KeyboardShortcutsDialog, tour-steps, TemplatesTab, FollowUpTab, LeadScoringTab, FeatureFlagsTab, PushNotificationsTab, empty-state-configs, landing, src/components/dashboard/ReportsTab.tsx, src/components/dashboard/reports/report-metric-options.ts, src/components/dashboard/reports/CreateReportDialog.tsx, src/components/dashboard/RealtimeAnalyticsTab.tsx, src/components/dashboard/GeoAnalyticsTab.tsx, src/components/dashboard/TrendPredictionTab.tsx, src/components/dashboard/BenchmarkReportsTab.tsx, src/components/dashboard/AISubjectOptimizerTab.tsx, src/components/dashboard/SmartSegmentationTab.tsx, src/components/dashboard/TrackingMonthlyChart.tsx, src/components/dashboard/{LeadScoringTab,FollowUpTab,AIFollowUpDialog,SequencesTab,CampaignsTab,ABTestingTab,ABTestResultsDialog,TemplatesTab,UnsubscribeTab}.tsx, src/components/dashboard/sequences/, src/components/dashboard/DashboardLayout.tsx, src/components/dashboard/DashboardBreadcrumbs.tsx, src/components/dashboard/EmailTable.tsx, src/components/dashboard/EmailFilters.tsx, src/components/dashboard/EmailSchedulingTab.tsx, src/components/dashboard/DocumentUploadDialog.tsx, src/components/dashboard/LinkCreateDialog.tsx, src/components/dashboard/LinksTab.tsx, src/components/dashboard/DocumentsTab.tsx, src/pages/TrackingAnalytics.tsx
- Aceite: `grep -nE "label: .*(Follow-up|Templates|Analytics|Feature Flags|Lead Scoring|Push Notif|Benchmark)|.NEW.|.BETA." src/components/dashboard/DashboardSidebar.tsx` dá 0; menu, título e trilha usam o mesmo nome.
  - Trocar os termos em inglês das telas de análise: `grep -rnE ">[^<]*(Forecast|Bounce|Score|Performer|nurturing|Feed )|'[^']*(Bounce|Score |Top Performer|\(Hot\)|\(Warm\)|\(Cold\))" ` nesses arquivos = 0
  - Escrever as 8 telas de Engajamento em português e com um só vocabulário: Busca por `Email`, `Template`, `Follow-up`, `Score`, `Bounce`, `Preview` e `performance` no texto exibido das 8 telas e seus modais (`document.body.innerText`, com dados neutros) = 0
  - Falar uma língua só no Rastreamento: `grep -rnE "Tracking'|self-opens|[Bb]ounces dos|name=\"Bounces\"|Analytics de Tracking" src/components/dashboard/DashboardLayout.tsx src/components/dashboard/DashboardBreadcrumbs.tsx src/components/dashboard/EmailTable.tsx src/pages/TrackingAnalytics.tsx src/components/dashboard/TrackingMonthlyChart.tsx` = 0
- Impacto: A · Esforço: M · Risco: B
- Depende de: E129
- Status: [ ]

#### E143 — Formatar números e percentuais em português

- Onda: 9 Responsivo, textos e formatos
- Tipo: Padronização
- Problema: Percentual sai com ponto ("100.0%", "87.0%") em 35 lugares e 18 números usam o formato do navegador; na mesma tela de Entregabilidade a data sai em português e a taxa em inglês.
- Usuário percebe: Os números aparecem como no Brasil: 62,4% e 1.284.
- Evidência: `src/components/dashboard/DeliverabilityTab.tsx:438`, `src/components/dashboard/DeliverabilityTab.tsx:189`, `src/components/dashboard/SequencesTab.tsx:193`, `src/components/dashboard/DashboardHome.tsx:344`, `src/components/dashboard/ABTestResultsDialog.tsx:101`, `src/components/dashboard/ReportsTab.tsx:145`, `src/components/dashboard/TrendPredictionTab.tsx:135`, `src/components/dashboard/BenchmarkReportsTab.tsx:284`, `src/components/dashboard/GeoAnalyticsTab.tsx:224`, `src/components/dashboard/SmartSegmentationTab.tsx:225`, `src/components/dashboard/LeadScoringTab.tsx:269`, `src/components/dashboard/FollowUpTab.tsx:412`, `src/components/dashboard/PollsTab.tsx:86`, `src/components/dashboard/ABTestingTab.tsx:61` (35 `toFixed` visíveis + 18 `toLocaleString()` sem idioma)
- Mudança: Em src/lib/br-formats.ts criar `formatNumber(n)`, `formatPercent(n, casas = 1)` (sem ",0" quando inteiro) e `formatBytes(n)` com Intl.NumberFormat("pt-BR"); trocar `x.toFixed(1)%` → `formatPercent(x)` e `toLocaleString()` → `formatNumber()`; apagar as 3 cópias de cálculo de tamanho nos painéis de índice.
  - Mesmo padrão, mesma etapa:
    - Escrever números e porcentagens no formato brasileiro nas telas de análise: Criar em `src/lib/br-formats.ts` `formatNumber(n)` (`toLocaleString("pt-BR")`) e `formatPercent(n, casas = 1)` (`8,5%`, sem casa quando inteiro) e usar em: Relatórios 145-157; Geo 107, 113, 117, 135-141, 210, 224, 238 e eixo X com `tickFormatter={formatNumber}`; Tendências 135, 141, 234-238; Comparativo 284, 300, 304; Segmentação 212-225; resultados A/B 101, 108, 146 (1 casa). Unidades com espaço: "4,2 h", "72 pts"
    - Formatar números, percentuais e plurais nas telas de Engajamento: Criar em `src/lib/br-formats.ts` `formatNumber(n)` (`toLocaleString('pt-BR')`), `formatPercent(n)` (até 1 casa, vírgula) e `plural(n, um, varios)`; usar nos KPIs e tabelas de Leads, Acompanhamento, Sequências, Campanhas, Enquetes, Teste A/B, Modelos (`Usado 3 vezes`) e Exclusão, e nas linhas 140 do modal de IA e 306 de Enquetes; coluna e KPI com `tabular-nums`.
- Arquivos: br-formats.ts, DeliverabilityTab, SequencesTab, BounceAlertsTab, ABTestResultsDialog, GeoAnalyticsTab, TrendPredictionTab, DashboardHome e painéis de src/components/admin, src/lib/br-formats.ts, src/components/dashboard/ReportsTab.tsx, src/components/dashboard/GeoAnalyticsTab.tsx, src/components/dashboard/TrendPredictionTab.tsx, src/components/dashboard/BenchmarkReportsTab.tsx, src/components/dashboard/SmartSegmentationTab.tsx, src/components/dashboard/ABTestResultsDialog.tsx, src/components/dashboard/{LeadScoringTab,FollowUpTab,AIFollowUpDialog,SequencesTab,CampaignsTab,PollsTab,ABTestingTab,TemplatesTab,UnsubscribeTab}.tsx, src/components/dashboard/sequences/SequenceCard.tsx
- Aceite: `grep -rnE "toFixed\(|toLocaleString\(\)" src --include=*.tsx` dá 0 (logger.ts e otel.ts não são tela).
  - Escrever números e porcentagens no formato brasileiro nas telas de análise: `grep -nE "toFixed\(" src/components/dashboard/TrendPredictionTab.tsx src/components/dashboard/ABTestResultsDialog.tsx` = 0; em nenhuma das 8 abas há `\d+\.\d%` no texto
  - Formatar números, percentuais e plurais nas telas de Engajamento: `grep -rnE "(voto|enquete|contato|link|reescrito)\(s\)|\} dias" src/components/dashboard/{PollsTab,ABTestingTab,TemplatesTab,FollowUpTab,AIFollowUpDialog}.tsx` = 0; com 1284 inscritos a tela mostra `1.284`
- Impacto: A · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

#### E144 — Mostrar só o essencial das 4 tabelas de Rastreamento no celular

- Onda: 9 Responsivo, textos e formatos
- Tipo: Ajuste
- Problema: Em 375 px a tabela de 5 colunas passa 452 px da tela; Cliques e Ações ficam fora.
- Usuário percebe: No celular a pessoa vê o item, o estado e a ação sem arrastar a tela para o lado.
- Evidência: `src/components/dashboard/LinksTab.tsx:94`, `src/components/dashboard/LinksTab.tsx:96`, `src/components/dashboard/LinksTab.tsx:113`, `src/components/dashboard/DocumentsTab.tsx:99`, `src/components/dashboard/DocumentsTab.tsx:101`, `src/components/dashboard/DocumentsTab.tsx:102`, `src/components/dashboard/EmailSchedulingTab.tsx:305`, `src/components/dashboard/EmailSchedulingTab.tsx:373`, `src/components/dashboard/EmailSchedulingTab.tsx:374`, `src/pages/TrackingAnalytics.tsx:117`, `src/pages/TrackingAnalytics.tsx:244`, `src/pages/TrackingAnalytics.tsx:245`, `src/pages/TrackingAnalytics.tsx:248`
- Mudança: URL original e Último clique (cabeçalho e célula): `hidden md:table-cell`. Título com `max-w-[150px] md:max-w-xs`. Ficam Link, Cliques e Ações
  - Mesmo padrão, mesma etapa:
    - Mostrar só o essencial em 375 px: tabela de Documentos: Destinatário, Downloads e Última visualização (cabeçalho e célula): `hidden md:table-cell`. No celular o destinatário entra como 2ª linha do nome do arquivo (`text-xs text-muted-foreground md:hidden`, `max-w-[130px] truncate`). Ficam Documento, Visualizações e Ações, com `gap-1` entre os botões
    - Mostrar só o essencial em 375 px: tabela e indicadores do Agendamento: Assunto e "Agendado para" (cabeçalho e célula): `hidden md:table-cell`. No celular, assunto e data entram sob o destinatário em `text-xs text-muted-foreground md:hidden truncate max-w-[150px]`. Ficam Destinatário, Status e Ações; indicadores em 2 colunas
    - Mostrar só o essencial em 375 px: tabela do Histórico e topo de /tracking: Assunto, Data e Última atividade: `hidden md:table-cell`; assunto e data entram sob o destinatário em `text-xs text-muted-foreground md:hidden truncate max-w-[170px]`. Linha 117: `flex items-center justify-between` → `flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between`. Datas com `whitespace-nowrap`
- Arquivos: src/components/dashboard/LinksTab.tsx, src/components/dashboard/DocumentsTab.tsx, src/components/dashboard/EmailSchedulingTab.tsx, src/pages/TrackingAnalytics.tsx
- Aceite: Em 375 px a tabela mede até 343 px e os 2 botões de cada linha estão visíveis
  - Mostrar só o essencial em 375 px: tabela de Documentos: Em 375 px a tabela mede até 343 px e os 3 botões de cada linha estão visíveis
  - Mostrar só o essencial em 375 px: tabela e indicadores do Agendamento: Em 375 px a tabela mede até 343 px, com Status e Ações visíveis; indicadores ocupam até 210 px
  - Mostrar só o essencial em 375 px: tabela do Histórico e topo de /tracking: Em 375 px em /tracking não há rolagem lateral, o título ocupa 1 linha e cada linha da tabela mede até 64 px
- Impacto: M · Esforço: M · Risco: B
- Depende de: E001
- Status: [ ]

#### E145 — Formatar datas e horas por uma única função

- Onda: 9 Responsivo, textos e formatos
- Tipo: Padronização
- Problema: A data tem vários formatos: "23/12/2026 as 08:30" (sem crase) em API, "23/12/2026, 08:30:21" em Entregabilidade, "23 dez 2026" em Campanhas e "23/12, 08:34" em Relatórios.
- Usuário percebe: A mesma data é escrita do mesmo jeito em todas as telas.
- Evidência: `src/components/dashboard/ApiKeysTab.tsx:54`, `src/components/dashboard/CustomDomainsTab.tsx:57`, `src/components/dashboard/TrackingDetailSheet.tsx:56`, `src/components/dashboard/DeliverabilityTab.tsx:507`, `src/pages/Roles.tsx:265`, `src/pages/TwoFactorAuth.tsx:235`, `src/features/security/components/IPWhitelistPanel.tsx:186`, `src/features/security/components/BlockedIPsPanel.tsx:205`, `src/pages/Settings.tsx:793`, `src/components/dashboard/TrendPredictionTab.tsx:84`, `src/components/dashboard/TrendPredictionTab.tsx:91`, `src/components/dashboard/TrendPredictionTab.tsx:233`, `src/components/dashboard/ReportsTab.tsx:38`, `src/pages/TrackingAnalytics.tsx:258`, `src/pages/TrackingAnalytics.tsx:272`, `src/pages/TrackingAnalytics.tsx:182`, `src/pages/TrackingAnalytics.tsx:193`, `src/pages/TrackingAnalytics.tsx:267` (47 formatações por toLocale/Intl e 4 por date-fns; 4 formatos vistos em captura)
- Mudança: Em br-formats.ts criar `formatDate` (23/12/2026), `formatTime` (14:30), `formatDateTime` (23/12/2026 14:30) e `formatRelative` ("há 2 horas", com a data completa em `title`); segundos só em Auditoria; trocar os usos e apagar as funções locais.
  - Mesmo padrão, mesma etapa:
    - Fixar o formato de data nas telas de segurança e acesso: Criar `formatDate` ("dd/MM/yyyy") e `formatDateTime` ("dd/MM/yyyy HH:mm") em src/lib/br-formats.ts com date-fns e ptBR e usar nas 5, em Settings 135 e 793, em SecurityEventsList 170, nas páginas e em components/admin no lugar de `toLocaleString("pt-BR")`.
    - Mostrar as datas em ordem brasileira em Tendências e com ano em Relatórios: Tendências: `d.date.slice(5)` → `format(parseISO(d.date), "dd/MM", { locale: ptBR })` nas linhas 84, 91 e 233 (eixo curto); na caixa de detalhe `labelFormatter` com `dd/MM/yyyy`. Relatórios: adicionar `year: "numeric"` em `formatDate`, saída "23/12/2026, 08:30"; sem data, "Ainda não enviado" no lugar de "-"
    - Usar um só formato de data e milhar no Histórico: As duas datas → `format(data, "dd/MM/yyyy HH:mm")` com `whitespace-nowrap tabular-nums`; "Nunca" fica. Totais e colunas de contagem com `toLocaleString("pt-BR")`
- Arquivos: br-formats.ts e as telas com toLocaleDateString, toLocaleString("pt-BR") ou format(), src/lib/format-date.ts, src/pages/{Roles,TwoFactorAuth,Settings,AdminObservability}.tsx, src/features/security/components/{IPWhitelistPanel,BlockedIPsPanel,SecurityEventsList}.tsx, src/components/admin/, src/components/dashboard/TrendPredictionTab.tsx, src/components/dashboard/ReportsTab.tsx, src/pages/TrackingAnalytics.tsx
- Aceite: `grep -rnE "toLocale(Date|Time)String|' as '|'as' HH" src/components src/pages src/features --include=*.tsx` dá 0.
  - Fixar o formato de data nas telas de segurança e acesso: grep -rnE "toLocaleDateString\(\)" src = 0 nos arquivos do grupo; nenhuma data visível com segundos.
  - Mostrar as datas em ordem brasileira em Tendências e com ano em Relatórios: `grep -n "slice(5)" src/components/dashboard/TrendPredictionTab.tsx` = 0; o cartão do dia seguinte a 23/12 mostra "24/12"; Relatórios mostra o ano
  - Usar um só formato de data e milhar no Histórico: `grep -cE "dd MMM, HH:mm|dd/MM HH:mm" src/pages/TrackingAnalytics.tsx` = 0; 24713466700 aparece como 24.713.466.700
- Impacto: M · Esforço: M · Risco: B
- Depende de: —
- Status: [ ]

### Onda 10 — Blindagem

#### E146 — Barrar no lint cor e tamanho fora dos tokens

- Onda: 10 Blindagem
- Tipo: Padronização
- Problema: Nada impede que a próxima tela volte a usar `text-[10px]` ou `bg-green-500`: o ESLint não tem regra de estilo e a paleta crua soma 835 usos.
- Usuário percebe: O padrão não se perde na semana seguinte.
- Evidência: `eslint.config.js:25` (0 regras de estilo hoje)
- Mudança: Adicionar `no-restricted-syntax` para `Literal` e `TemplateElement` com os padrões: `text-\[`, `(bg|text|border|from|to|via|ring|fill|stroke)-(red|green|…)-\d{2,3}`, `rounded-(xl|2xl|3xl)`, `shadow-(xl|2xl)`, `text-muted-foreground/`, `z-\[`, e hex em `.tsx`. Exceções: `src/components/landing/**`, `GoogleSignInButton.tsx`, `confetti.tsx`
- Arquivos: eslint.config.js
- Aceite: `npx eslint src` sem erro dessa regra; um arquivo de teste com `text-[10px]` faz o comando falhar
- Impacto: A · Esforço: M · Risco: B
- Depende de: E032, E035, E039, E053, E054, E058, E059, E060
- Status: [ ]

#### E147 — Travar a escala e o contraste dos tokens em teste

- Onda: 10 Blindagem
- Tipo: Padronização
- Problema: O teste de tokens só confere se o nome existe; uma mudança de valor que quebre o contraste passa.
- Usuário percebe: Ninguém consegue publicar um cinza ilegível sem o teste avisar.
- Evidência: `src/__tests__/design/design-tokens.test.ts:15`, `src/__tests__/design/design-tokens.test.ts:41` (0 asserções de contraste)
- Mudança: Ler os HSL de `:root` e `.dark`, calcular WCAG e exigir ≥ 4,5 para os pares de texto e ≥ 3 para `--input`; exigir `fontSize.xs` ≥ 12 px e no máximo 9 tamanhos, 4 raios e 3 sombras no `tailwind.config.ts`
- Arquivos: src/**tests**/design/design-tokens.test.ts
- Aceite: `npx vitest run src/__tests__/design` passa; trocar `--muted-foreground` para `220 9% 60%` faz falhar
- Impacto: A · Esforço: P · Risco: B
- Depende de: E025, E026, E027, E028, E031
- Status: [ ]

#### E148 — Conferir rolagem lateral e tamanho máximo de texto em cada aba por teste de tela

- Onda: 10 Blindagem
- Tipo: Padronização
- Problema: Não há teste que abra as abas em 375 px; a rolagem lateral chegou a 32 de 36 abas sem ninguém ser avisado.
- Usuário percebe: A tela quebrada no celular é descoberta antes de chegar ao usuário.
- Evidência: `playwright.config.ts:20`, `src/components/dashboard/DashboardLayout.tsx:157` (0 testes de layout por aba)
- Mudança: Criar `e2e/design-guard.spec.ts` que, com respostas simuladas por `page.route`, percorre as 36 abas e as rotas avulsas em 375, 1366 e 1920 px e exige `scrollWidth <= innerWidth`, 1 H1 e nenhum texto fora de 12 a 32 px em tela de trabalho
- Arquivos: e2e/design-guard.spec.ts
- Aceite: `npx playwright test e2e/design-guard.spec.ts --trace off` passa
- Impacto: A · Esforço: M · Risco: B
- Depende de: E001, E025, E037
- Status: [ ]

#### E149 — Barrar no lint os elementos crus e o `window.confirm`

- Onda: 10 Blindagem
- Tipo: Padronização
- Problema: 26 botões, 2 tabelas e 7 `confirm()` do navegador foram feitos por fora dos componentes do sistema.
- Usuário percebe: Todo botão, tabela e confirmação novos já nascem no padrão.
- Evidência: `eslint.config.js:40`, `src/components/dashboard/CampaignsTab.tsx:85`, `src/components/dashboard/DeliverabilityTab.tsx:405` (26 `<button>`, 2 `<table>`, 7 `confirm(`)
- Mudança: `no-restricted-globals` para `confirm`, `alert` e `prompt` como erro em todo o `src`. `no-restricted-syntax` para `JSXOpeningElement` com nome `button`, `table`, `input`, `select`, `textarea` fora de `src/components/ui/**`, com os arquivos que ainda têm os 26 botões e 2 tabelas crus numa lista de exceção no próprio config, que só pode diminuir
- Arquivos: eslint.config.js
- Aceite: `npx eslint src` sem erro dessas regras; criar um `<button>` cru num arquivo fora da lista faz o lint falhar
- Impacto: M · Esforço: P · Risco: B
- Depende de: E110, E134
- Status: [ ]

#### E150 — Publicar a página de referência do sistema de design

- Onda: 10 Blindagem
- Tipo: Padronização
- Problema: Não existe lugar que mostre os tokens e os componentes certos; as três variações de botão pequeno e os dois avisos nasceram dessa falta.
- Usuário percebe: Quem mexer no sistema (pessoa ou agente) copia o jeito certo em vez de inventar.
- Evidência: `src/App.tsx:169`, `src/components/ui/button.tsx:8` (62 arquivos em `src/components/ui` sem catálogo)
- Mudança: Rota `/design-system` só quando `import.meta.env.DEV`, com escala de texto, cores com contraste, espaço, raio, sombra, botões, campos, tabela, estados e modais, usando os componentes reais; apontar para ela em `docs/agentes/mapa-repo.md`
- Arquivos: src/pages/DesignSystem.tsx, src/App.tsx, docs/agentes/mapa-repo.md
- Aceite: `npm run dev` e `/design-system` mostra todos os itens; o build de produção não contém a rota
- Impacto: M · Esforço: M · Risco: B
- Depende de: E025, E036, E049, E087
- Status: [ ]

### Backlog além das 150

192 etapas com evidência levantada, de impacto menor. Só títulos, pela onda em que entrariam.

**1 Quebras de design (4)**

- Parar de afirmar "Proteção Ativa" quando a verificação em duas etapas está desligada
- Encaixar o painel de notificações no celular e no estado vazio
- Fazer o cabeçalho da página inicial acompanhar a rolagem
- Fechar o buraco da grade de funcionalidades

**2 Fundação (2)**

- Apagar o CSS que ninguém usa
- Alinhar as fontes carregadas às usadas

**4 Componentes base (27)**

- Limpar a moldura e o item selecionado da busca global
- Acertar o logotipo e lembrar a barra recolhida
- Usar a cor certa nos selos de Agendamento e de Assinaturas
- Usar o mesmo selo para a mesma situação em Sequências, Campanhas, Enquetes e Teste A/B
- Unificar campo de texto, área de texto e seleção
- Usar um único cartão de página avulsa, com título principal
- Usar um único mapa de status de e-mail
- Simplificar o estado vazio para uma ação na cor primária
- Deixar o sino visível ao passar o mouse e com o painel aberto
- Deixar a barra lateral quieta: selos, contador e rodapé
- Levar as tabelas escritas à mão para o componente Table
- Traduzir o botão de fechar dos modais e painéis
- Reduzir para dois os respiros internos do card
- Trocar os botões crus pelo componente Button
- Fixar o cabeçalho das tabelas longas
- Igualar a altura dos gráficos e a caixa de detalhe
- Dar realce e rolagem às abas internas
- Mostrar atalhos com as teclas do Windows
- Aplicar as cores do sistema aos avisos
- Usar os campos na altura padrão de 40 px
- Abrir o painel lateral em 576 px e 250 ms
- Impedir que a dica seja cortada e limitar sua largura
- Usar um só esqueleto de carregamento
- Montar a trilha do dashboard com o componente Breadcrumb
- Manter um só controle de tema
- Apagar os 16 componentes base sem uso
- Mostrar a força da senha uma vez só

**5 Telas das tarefas frequentes (9)**

- Reorganizar a fileira de baixo do Início sem buracos
- Tirar o peso do seletor de tour do cabeçalho
- Desencostar o círculo do texto e tornar o assistente uma janela de verdade
- Tirar do login os estilos próprios que apagam campos e aba ativa
- Corrigir a lista de atalhos de teclado
- Caber o balão do tour no celular e acertar o título
- Tirar do tour os passos que apontam para lugares inexistentes
- Alinhar os cards de sequência na mesma fileira
- Alinhar o título do cabeçalho com o conteúdo

**6 Demais telas (51)**

- Limpar o card de Teste A/B e corrigir a mensagem de empate
- Subir a tabela e apertar os cartões do topo (Geo Analytics)
- Igualar títulos e respiros das seções da página inicial
- Traduzir a página não encontrada e dar um botão de saída
- Pôr a pergunta da enquete como título
- Separar as unidades no comparativo por métrica (Benchmark)
- Compactar a lista de alertas de e-mail devolvido
- Caber 8 chaves de API na primeira vista
- Dividir Configurações em duas colunas
- Compactar a matriz de permissões
- Dar tamanho certo aos campos e deixar "Salvar" à vista na Configuração
- Pôr os números antes do lembrete no painel de detalhe do e-mail
- Compactar a lista de Modelos e tirar a rolagem dentro da rolagem
- Deixar uma ação principal por tela em Relatórios e Insights IA
- Dar proporção à tela de Tendências
- Rebaixar o cartão da nota geral (Benchmark)
- Arrumar a faixa de indicadores e os cartões da tela de notificações no navegador
- Reservar o vermelho de Configurações para excluir dados
- Acertar proporção e respiro da página de preços
- Reorganizar a hierarquia da tela de assinatura
- Usar o componente Table e formato brasileiro nas 2 tabelas de Entregabilidade
- Arrumar a hierarquia da tela de WhatsApp
- Padronizar os formulários de criar link e enviar PDF
- Alinhar o diálogo Exportar Dados ao tamanho padrão e só comemorar quando exporta
- Refinar o histórico do contato: cores do sistema, celular e erro
- Dar rótulo visível aos campos do pedido de assinatura
- Tornar honesto e legível o editor de etapas da sequência
- Adaptar o detalhe da sequência e a aba Inscritos ao celular
- Compactar o card de enquete
- Encurtar o modal Criar Teste A/B e deixar o botão sempre à vista
- Compactar a Lista de exclusão e tirar a rolagem interna
- Reunir os números de Relatórios em uma faixa só no topo
- Igualar a altura do campo e do botão "Adicionar" destinatário
- Equilibrar as colunas e o estado inicial do Otimizador IA
- Colocar os filtros do Insights IA em uma linha só
- Arrumar cartões, gráfico e lista da Segmentação
- Tirar as caixas de ícone com degradê do alto das abas
- Aproveitar a tela do Tempo Real
- Mostrar conexão e teste do Slack/Teams lado a lado em tela larga
- Pôr o campo de domínio no topo quando ainda não há domínio
- Mostrar a nota de saúde do sistema uma vez só em destaque
- Compactar a Visão geral de Segurança
- Ajustar a janela de resultados do Teste A/B ao celular e à linguagem do usuário
- Igualar os dois modais de Relatórios
- Trocar os emojis de estado por ícones do sistema
- Dar o mesmo desenho aos números da página inicial
- Alinhar depoimentos, benefícios e a linha dos 4 passos
- Limitar a largura de leitura da política de privacidade
- Ajustar proporções e repetição do modal de sugestão por IA
- Resumir a lista de pedidos de dados em Configurações
- Alinhar o título da coluna com o número embaixo nas tabelas de Observabilidade

**7 Estados e retorno (39)**

- Avisar quando a busca global falha
- Só dizer Lembrete criado ou Copiado depois que deu certo
- Completar os estados de erro e de votos em Enquetes
- Dar estado vazio e de erro à tela de Permissões
- Salvar volume e tamanho de letra só ao soltar o controle
- Dar estado de erro e vazio aos gráficos semanal, mensal e de sequências
- Dar retorno e nova tentativa na tela de assinatura
- Dar uma saída aos dois estados vazios da lista de e-mails
- Dar "Tentar de novo" e carregamento fiel ao Agendamento
- Oferecer "Copiar link" logo depois de criar o link rastreado
- Ajustar a altura e o erro dos históricos de cliques e visualizações
- Separar nada cadastrado, busca sem resultado e carregando em Leads e Acompanhamento
- Mostrar andamento e travar o segundo clique nas ações de Engajamento
- Dar rodapé com Cancelar e aviso de perda aos modais de Engajamento
- Manter o Salvar à vista e avisar antes de descartar marcações
- Pedir confirmação antes de mudar acesso com um clique
- Dar "Tentar de novo" ao erro da Geo Analytics e limpar a mensagem técnica do Insights IA
- Corrigir o cartão do domínio já cadastrado
- Mostrar o andamento do teste só na chave testada
- Explicar por que "Criar conta" está apagado e trocar o texto da aba
- Dar nova tentativa e textos corretos aos estados da enquete
- Fazer título, ícone e ação da verificação de e-mail contarem a mesma história
- Usar o esqueleto da própria tela ao carregar uma rota
- Confirmar o Atualizar do Início e recarregar a tela toda
- Avisar quando lembretes ou assinaturas não carregam
- Confirmar a exclusão de filtro salvo e dar "Desfazer" ao remover lembrete
- Dizer qual envio está sendo cancelado ou excluído no Agendamento
- Confirmar a exportação do Histórico e nomear os botões
- Explicar o que fazer quando o navegador bloqueou os avisos
- Mostrar o pedido de nova senha como enviado, não como alerta
- Explicar nas mensagens de erro o que fazer
- Trocar o círculo girando por esqueleto nas listas
- Mostrar vazio no gráfico semanal quando tudo é zero
- Perguntar antes de limpar todas as notificações
- Dizer por que o botão está apagado em Slack e Webhooks
- Mostrar o reprocessamento em andamento na fila de falhas
- Trocar a rodinha de carregamento por esqueleto nas telas de administração
- Trocar a roda girando pelo esboço da tela ao carregar
- Girar só o botão do lembrete clicado

**8 Navegação e acessibilidade (23)**

- Dar nome, foco e preenchimento automático aos campos de senha
- Nomear o campo do código, mostrar o erro nele e dar saída na tela de dois fatores
- Fazer o Voltar respeitar os atalhos de teclado
- Devolver o foco ao botão que abriu a busca, o novo rastreamento e os atalhos
- Aumentar as ações da notificação recebida para o toque
- Trocar os links mortos e pequenos do rodapé por links de verdade
- Respeitar "reduzir movimento" nas animações do framer-motion
- Deixar um único contorno de foco
- Deixar um único conteúdo principal por página para leitor de tela
- Fazer a preferência "alto contraste" funcionar
- Incluir na busca as 4 abas que faltam
- Remover o nome técnico do componente lido pelo leitor de tela
- Dizer por que "Criar recurso" não criou
- Fazer as 5 sub-abas de "E-mails e fraude" caberem no celular
- Devolver o foco à busca global ao fechar
- Aumentar os alvos dos filtros salvos e das etiquetas de filtro
- Dar texto ao resultado de SPF, DKIM e DMARC e nome certo às regiões da tela
- Fazer os códigos de reserva copiáveis pelo teclado
- Dar título próprio à aba do navegador em cada página pública
- Tirar a aparência de botão do selo "Novo: IA"
- Tornar visíveis e tocáveis os passos da demonstração
- Trocar os nomes técnicos lidos pelo leitor de tela no Início e na busca
- Limpar as marcações erradas para leitor de tela em Webhooks

**9 Responsivo, textos e formatos (37)**

- Mostrar só o essencial da tabela de países no celular (Geo Analytics)
- Trocar "role" por "perfil de acesso" e dizer o que o botão confirma
- Encurtar a linha de usuário e proteger e-mail longo
- Corrigir os textos e botões que saem dos cartões de Observabilidade no celular
- Corrigir acentos e plurais dos lembretes de abertura
- Mostrar as tabelas de Entregabilidade no celular sem rolar para o lado
- Trocar "Role", "admin" e "user" por palavras em português
- Traduzir os tipos de evento de segurança que aparecem em código
- Traduzir os termos em inglês e corrigir a vírgula dos números na vitrine
- Traduzir os estados e títulos técnicos de Observabilidade
- Consertar a trilha de navegação no celular
- Tirar do assistente as promessas que o sistema não cumpre
- Ajustar o diálogo de agendar e-mail no celular
- Reorganizar o cabeçalho e as linhas de evento do Tempo Real no celular
- Dar largura ao texto da recomendação no celular (Segmentação)
- Reacomodar a linha e o formulário de recursos em teste
- Mostrar o nome do evento em português no histórico de webhooks
- Impedir que ícones encolham no celular
- Mostrar as 6 abas de Segurança no celular
- Usar um nome só para a verificação em duas etapas
- Trocar "whitelist" e outros termos em inglês nas listas de IPs e países
- Parar de crescer a letra conforme a tela em Configurações e Segurança
- Trocar "Role", "Whitelist" e "Blacklist" por português
- Limpar inglês e nome técnico dos textos do grupo
- Corrigir os plurais
- Escrever "E-mail" com hífen em todo o sistema
- Trocar "Bounce" e "Deliverability" por português
- Impedir que o nível alto vaze do quadrado e acertar o plural da sequência
- Ajustar os filtros do histórico de notificações
- Reduzir a lista de permissões ao que cabe no celular
- Alinhar os textos de WhatsApp e Webhooks ao vocabulário do sistema
- Alinhar os textos de Configurações ao vocabulário do sistema
- Mostrar datas curtas no gráfico de uso de índices
- Escrever "e-mail" do mesmo jeito em toda a vitrine e no acesso
- Acertar o plural dos contadores em Insights IA e Tempo Real
- Usar maiúscula só na primeira palavra de títulos e botões
- Trocar emojis por ícones nas telas de trabalho

### Propostas além do refinamento

Mudam estrutura, fluxo ou identidade. Só títulos; dependem de decisão do dono.

- Abrir direto o item encontrado na busca global
- Comparar os números do Início com o período anterior
- Deixar a pessoa ligar ou desligar nível e sequência de dias
- Unir Histórico e E-mails em uma tela só
- Abrir o detalhe do e-mail a partir da linha do Histórico e do lembrete
- Busca em Links, Documentos e Agendamento
- Editar e excluir link e documento
- Separar Assinaturas em aba própria dentro de Documentos
- Reagendar envio que falhou
- Unir "Analytics Avançado" e "Relatórios" em um único item de menu
- Trocar os dados simulados de Tempo Real e Comparativo por dados reais, ou marcar a tela como "Dados de exemplo"
- Fazer cada segmento abrir a lista de contatos do grupo
- Fazer cada recomendação da Segmentação abrir a sequência ou campanha já preenchida
- Escolher o período em Tendências (7, 30 e 90 dias)
- Reunir Tempo Real, Países, Tendências e Comparativo em uma tela "Análises" com seções
- Colocar a lista de sequências antes do gráfico e das execuções
- Guardar a sequência aberta no endereço da página
- Ações em lote no Acompanhamento
- Reordenar etapas da sequência por arrastar
- Ordenar colunas em Campanhas e Leads
- Abrir os e-mails de uma campanha a partir da linha
- Busca em Modelos e em Enquetes
- Unir "Notificações no navegador" e "Histórico de notificações" numa tela só
- Tirar de Segurança as sub-abas "Gerenciar Roles" e "Configurações", que repetem Usuários e Configuração
- Verificar listas de bloqueio e DNS com um campo só de domínio
- Separar "Rastreamento com a sua marca" de "Recursos em teste"
- Contagem real de mensagens de WhatsApp
- Controles para ligar e desligar as regras de automação do WhatsApp
- Unificar /roles com a aba Usuários do painel
- Unificar /two-factor-auth com a aba de duas etapas da Central de segurança
- Escolher a pessoa por nome ou e-mail ao adicionar perfil
- Exportar os códigos de reserva em arquivo
- Aviso automático quando um webhook falha várias vezes
- Trocar o arquivo do logo, que traz o texto de modelo "COMMUNICATION LOGO / TAGLINE HERE" (visível no login)
- Colocar a marca (ou o nome de quem enviou) no topo das telas de assinatura, enquete e recuperação de senha
- Mostrar o documento, ou um link para abri-lo, antes de pedir a assinatura
- Criar a página de Termos de Uso
- Juntar em um só os blocos repetidos de confiança (faixa, selos do fim e números do topo)
- Levar quem está conectado direto ao painel ao abrir a página inicial
- Usar o mesmo cabeçalho e rodapé da página inicial em Preços
- Acrescentar perguntas frequentes à página de preços
- Página de componentes com exemplos vivos dentro do sistema
- Ações em massa padronizadas em todas as tabelas
- Desfazer por alguns segundos em vez de confirmar exclusões simples
- Densidade compacta ou confortável das tabelas como preferência
- Retirar a gamificação (nível e XP) da tela de trabalho
