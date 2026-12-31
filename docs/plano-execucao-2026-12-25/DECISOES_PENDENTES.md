# Decisões pendentes do dono — Fuxico V2

Parte do [plano de 200 etapas](PLANO_200_ETAPAS.md). Responda pelo número, por exemplo "D01 A, D02 A". Sem resposta, vale a última linha de cada decisão.

### D01 — Libera a publicação do site na Vercel, bloqueada desde 30/12?

- **Itens afetados:** REV-01
- **Opções:** (A) abrir o painel do projeto fuxico-v2, ler o motivo do bloqueio, liberar e republicar a main: sem custo se for só liberação. (B) deixar como está: o site segue na versão de 25/12 e 7 PRs já aprovadas não chegam ao usuário.
- **Recomendação:** A, hoje; se a causa for conta ou time pausado, mover o projeto para o time ativo.
- **Etapas bloqueadas:** E006 (outras 13 dependem delas)
- **Se não houver resposta:** nada do que entra na main aparece no site; as etapas de tela ficam prontas em PR, sem efeito.

### D02 — Aprova o caminho único de mudança de banco: ambiente de aprovação com você como aprovador, sem reescrever o passado?

- **Itens afetados:** FM-02, CI-07, FM-07, BD-14, FM-10
- **Opções:** (A) criar o ambiente `producao` com você como único aprovador; não renomear as 15 migrations antigas nem escrever desfazer para as 231 anteriores a 27/11; apagar o guarda antigo sem uso. (B) manter como está: o modo aplicar rodaria sem aprovação real.
- **Recomendação:** A; o ambiente `production` fica sem trava por enquanto, porque os jobs que o usam não publicam nada.
- **Etapas bloqueadas:** E009, E012, E014, E015, E017 (outras 32 dependem delas)
- **Se não houver resposta:** nenhuma migration é aplicada; as etapas de banco param na PR.

### D03 — Renova o acesso de leitura dos agentes ao banco do Fuxico e à Vercel?

- **Itens afetados:** BD-04, AG-05, VD-02
- **Opções:** (A) gerar token novo para o conector do banco e dar ao conector da Vercel leitura do time do fuxico-v2: sem custo. (B) não renovar: toda leitura de banco e de painel passa por você.
- **Recomendação:** A, só leitura.
- **Etapas bloqueadas:** E002 (outras 60 dependem delas)
- **Se não houver resposta:** as medições da preparação ficam com você, pelo painel; as etapas que dependem delas esperam.

### D04 — Para onde o botão "abrir" dos indicadores 360 deve levar, e a visão de chaves muda de modo de execução?

- **Itens afetados:** I360-REF, I360-INVOKER, G112
- **Opções:** (A) abrir na tela do próprio Fuxico (aba de e-mails), sem dado na URL; manter a visão como está e registrar a decisão. (B) apontar para outro destino e trocar o modo da visão agora, com mais uma janela de mudança no banco.
- **Recomendação:** A; a troca do modo fica para quando houver outra migration na porta dos indicadores.
- **Etapas bloqueadas:** E019, E020
- **Se não houver resposta:** o endereço continua apontando para uma função que não existe.

### D05 — Como o sistema sabe que um e-mail foi respondido, e qual é o expediente oficial dos indicadores?

- **Itens afetados:** I360-P09.E.04, I360-P09.F1.I06, I360-P09.F1.I07, I360-P09.F2.I07
- **Opções:** (A) ler a caixa do Gmail pela permissão já concedida, com rotina periódica, e informar dias e horas do expediente. (B) a extensão do Chrome avisa, ou marcação manual na tela: menos acesso à caixa, mais falha de registro.
- **Recomendação:** A, depois da estreia de 05/01.
- **Etapas bloqueadas:** E021–E023
- **Se não houver resposta:** os 3 indicadores de resposta e o de fora do expediente ficam fora do painel 360.

### D06 — Autoriza aplicar em produção as 2 migrations de 31/12 que avisam Singu e Champions e gravar os segredos desse canal?

- **Itens afetados:** G058
- **Opções:** (A) sim, nesta ordem: base de eventos, gatilho de interação, destinos, agendamento. (B) não agora: o código já mergeado fica sem efeito.
- **Recomendação:** A.
- **Etapas bloqueadas:** E024, E025
- **Se não houver resposta:** Singu e Champions não recebem aviso de e-mail aberto, clicado ou respondido.

### D07 — Por qual canal os alertas críticos de segurança chegam, e quem responde por eles?

- **Itens afetados:** F-07, RD-06, E3-07, SL-05, RB-05, SY-7.MON, W3-11
- **Opções:** (A) Slack: o código já existe; falta você criar o endereço de recebimento e gravar o segredo. (B) só dentro do painel, passando de diário para a cada 15 minutos; WhatsApp ou e-mail exigem código novo.
- **Recomendação:** A, em um canal de equipe; troca de IP no meio da sessão só é registrada, sem derrubar a sessão.
- **Etapas bloqueadas:** E027, E028, E045 (e mais 1 que depende delas)
- **Se não houver resposta:** os eventos graves continuam gravados como "pulados"; em 28/11 eram 364 pulados para 5 entregues.

### D08 — Quem envia os e-mails de sequência, campanha e agendamento, que hoje só entram em fila?

- **Itens afetados:** RD-08, BP-S7-AG
- **Opções:** (A) o Gmail do próprio vendedor, com limite diário: a conversa fica na caixa dele. (B) um provedor de envio contratado: custo mensal e remetente único; ou tirar as abas que prometem envio.
- **Recomendação:** A.
- **Etapas bloqueadas:** E032, E035
- **Se não houver resposta:** nada é enviado; a tela só para de mostrar "enviado" para o que não saiu.

### D09 — Aposenta o caminho de SQL por função e script e troca o segredo que está em arquivo público?

- **Itens afetados:** API-08, MR-20, BD-05, SY-1.1
- **Opções:** (A) aposentar, trocar o segredo no provedor e encerrar o projeto antigo cujas chaves ficaram no histórico. (B) manter o caminho, trocando o segredo mesmo assim.
- **Recomendação:** A; a troca do segredo é necessária nas duas opções e só você pode fazer.
- **Etapas bloqueadas:** E081, E082
- **Se não houver resposta:** o endereço sensível continua válido em repositório público.

### D10 — A partir de que data o segundo fator passa a ser obrigatório para quem é admin?

- **Itens afetados:** OW-V2.2, RE-F26, SY-7.MFA
- **Opções:** (A) obrigatório, com aviso de 7 dias; chave de segurança e biometria ficam para depois. (B) continuar opcional por usuário.
- **Recomendação:** A.
- **Etapas bloqueadas:** E074–E076
- **Se não houver resposta:** conta de admin continua entrando só com senha.

### D11 — Qual proteção de backup a empresa contrata: diário, recuperação por minuto, cópia de arquivos e ensaio de restauração?

- **Itens afetados:** DR-01, ADR1-01, DR-03, DR-02, W3-89, DR-09, RE-C12
- **Opções:** (A) garantir o backup diário do plano, fazer um ensaio de restauração por trimestre em projeto temporário, e só depois avaliar recuperação por minuto; cópia de arquivos em outra região fica como risco registrado. (B) aceitar o risco sem contratar nada: em 28/11 a lista de backups veio vazia.
- **Recomendação:** A; nunca usar cópia do banco em repositório.
- **Etapas bloqueadas:** E127–E129
- **Se não houver resposta:** fica só o registro do estado lido; nenhum ensaio é feito.

### D12 — Quais checagens passam a ser exigidas para entrar na main?

- **Itens afetados:** CI-04, AG-14, CI-05
- **Opções:** (A) exigir lint e tipos, testes e build; o check de banco só nas PRs que tocam migration; apagar a branch ao mergear. (B) manter só o check de banco, que hoje nenhum workflow do repositório emite.
- **Recomendação:** A, depois de acabar com a execução em dobro.
- **Etapas bloqueadas:** E116 (e mais 1 que depende delas)
- **Se não houver resposta:** PR com teste vermelho continua podendo entrar.

### D13 — O repositório continua público?

- **Itens afetados:** CI-01, AG-01
- **Opções:** (A) tornar privado: ele traz identificadores do projeto, roteiros de operação e histórico de auditoria. (B) manter público e seguir a regra de não detalhar falha aberta.
- **Recomendação:** A.
- **Etapas bloqueadas:** E137
- **Se não houver resposta:** continua público e os documentos são corrigidos para dizer isso.

### D14 — As funções de IA (sugestão de assunto e de retorno) ficam, e com qual fornecedor?

- **Itens afetados:** RD-07
- **Opções:** (A) decidir pelo uso: se os registros mostram que ninguém usa, tirar o botão e apagar a função de assunto. (B) manter, configurando o segredo do fornecedor atual ou trocando de fornecedor (custo por uso).
- **Recomendação:** A.
- **Etapas bloqueadas:** E036
- **Se não houver resposta:** os botões continuam na tela e podem falhar sem aviso.

### D15 — Aceita as regras de contagem de abertura recomendadas?

- **Itens afetados:** RD-03, FQ-02, W3-46, W3-49, E3-06
- **Opções:** (A) abertura do IP do remetente é marcada como "do remetente" e não notifica; pré-carregamento de provedor é gravado como automático e fora da taxa; reabertura conta após 5 minutos, com "únicas por dia" no painel; localização pelo país que a borda informa, sem serviço pago. (B) revisar regra por regra antes de mexer.
- **Recomendação:** A.
- **Etapas bloqueadas:** E037, E038, E040, E041 (e mais 1 que depende delas)
- **Se não houver resposta:** vale o comportamento de hoje e só os documentos são corrigidos.

### D16 — Guarda o histórico mensal de rastreio além de 180 dias e limita o histórico das rotinas a 14 dias?

- **Itens afetados:** COST-01, F-08
- **Opções:** (A) guardar o acumulado mensal (custo pequeno) e limpar execuções de rotina com mais de 14 dias. (B) aceitar só 6 meses de histórico e não limpar.
- **Recomendação:** A.
- **Etapas bloqueadas:** E043, E044
- **Se não houver resposta:** só o agregado mensal passa a ser atualizado; o histórico antigo continua sendo apagado aos 180 dias.

### D17 — Relatório agendado por e-mail e exportação LGPD são exceções à regra de que o sistema não exporta dados?

- **Itens afetados:** G101, SC-21, ADR7-09
- **Opções:** (A) tirar PDF e CSV já; LGPD fica como exceção formal, só para o próprio titular; relatório por e-mail só para endereços da empresa. (B) proibir também as duas saídas.
- **Recomendação:** A.
- **Etapas bloqueadas:** E048
- **Se não houver resposta:** PDF e CSV saem do formulário; as duas saídas ficam como estão, sem registro de exceção.

### D18 — O Fuxico é vendido a terceiros?

- **Itens afetados:** FQ-01, BP-S8
- **Opções:** (A) não, é uso interno: tirar a página de planos, a pergunta do FAQ e a seção de CRMs de terceiros. (B) sim: definir os planos e só então implementar cota; até lá tirar os números sem lastro.
- **Recomendação:** A.
- **Etapas bloqueadas:** E049
- **Se não houver resposta:** a página fica, sem os números de uptime e de clientes.

### D19 — O Fuxico deve ter WhatsApp próprio?

- **Itens afetados:** RE-G33, RE-BL4, E3-05
- **Opções:** (A) não: esconder a aba e, se quiser aviso por WhatsApp, pedir ao Zapp Web V2 pelos eventos. (B) contratar a API oficial: custo por mensagem e aprovação da Meta.
- **Recomendação:** A.
- **Etapas bloqueadas:** E050 (e mais 1 que depende delas)
- **Se não houver resposta:** a aba continua visível, só como configuração.

### D20 — A previsão de tendência fica na tela?

- **Itens afetados:** RE-G32
- **Opções:** (A) fica, sem o campo de confiança e com selo beta; estudo estatístico só com volume real. (B) tirar a aba.
- **Recomendação:** A.
- **Etapas bloqueadas:** E051 (e mais 1 que depende delas)
- **Se não houver resposta:** vale A, porque só corrige o que a tela afirma.

### D21 — As chaves de funcionalidade passam a valer de verdade?

- **Itens afetados:** AF2-06, RK-05
- **Opções:** (A) sim, com duas chaves reais (WhatsApp e tendência) e documento alinhado. (B) tirar a tela de chaves.
- **Recomendação:** A.
- **Etapas bloqueadas:** E052
- **Se não houver resposta:** a tela de chaves continua sem efeito.

### D22 — O CRM nativo da PR #185 entra em produção?

- **Itens afetados:** G057, AF-14
- **Opções:** (A) sim, depois da etapa E258 do garimpo e com arquivo de desfazer. (B) adiar e fechar a PR.
- **Recomendação:** A, se a E258 já saiu.
- **Etapas bloqueadas:** E053
- **Se não houver resposta:** a PR #185 continua aberta e fica mais difícil de atualizar a cada merge.

### D23 — Autoriza publicar o versionamento de registros da PR #188 e fechar a gravação direta na trilha, na mesma janela?

- **Itens afetados:** G059, CR-07, G105
- **Opções:** (A) sim: gatilhos em 20 tabelas e a trilha fechada antes de os gatilhos gravarem. (B) adiar: o inventário continua dando o recurso como entregue sem estar.
- **Recomendação:** A.
- **Etapas bloqueadas:** E054, E055
- **Se não houver resposta:** nada é versionado e a trilha continua aceitando gravação direta.

### D24 — O que fazer com o código de interface pronto e sem uso?

- **Itens afetados:** G096, RE-W1-05, RE-W2-01, UX-5.1, ADR5-03, G098, RE-W2-02, G097, RE-W1-01, CR-05, CR-09, RE-W1-09
- **Opções:** (A) apagar os 9 componentes sem plano e o cabeçalho duplicado; instalar os atalhos de teclado; usar os formatos brasileiros; ações em lote só na lista de e-mails; descartar duplicar registro e histórico de atividade. (B) manter tudo como biblioteca, como o garimpo registrou.
- **Recomendação:** A.
- **Etapas bloqueadas:** E056–E058
- **Se não houver resposta:** nada é apagado; só os atalhos são instalados.

### D25 — Confirma a ordem do plano de design e dispensa medir experiência de uso em sistema interno?

- **Itens afetados:** UX-6, DS-01
- **Opções:** (A) terminar a onda 1 do PLANO-150 antes das demais e descartar as métricas de experiência. (B) reordenar o plano de design.
- **Recomendação:** A.
- **Etapas bloqueadas:** E063, E064
- **Se não houver resposta:** o plano de design segue na ordem dele.

### D26 — A extensão continua no site, com login Google, checagem automática e ida para a loja?

- **Itens afetados:** EX-05, EX-09, EX-06, EX-08
- **Opções:** (A) regenerar o pacote por script e manter no site; consertar o login Google; criar a checagem automática; decidir a loja antes de gastar com ícones. (B) tirar o pacote do site até a extensão ir para a loja.
- **Recomendação:** A.
- **Etapas bloqueadas:** E067–E069
- **Se não houver resposta:** o pacote é regenerado; loja e ícones esperam.
