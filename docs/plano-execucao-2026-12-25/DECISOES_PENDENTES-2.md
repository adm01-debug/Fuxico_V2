# Decisões pendentes do dono — Fuxico V2 (parte 2)

Continuação de [DECISOES_PENDENTES.md](DECISOES_PENDENTES.md).

### D27 — Religa a verificação de sessão na borda para as funções só de painel?

- **Itens afetados:** SY-1.7
- **Opções:** (A) sim, em lote pequeno, depois do teste de cobertura de autorização. (B) manter desligada em todas as 53 funções.
- **Recomendação:** A.
- **Etapas bloqueadas:** E073
- **Se não houver resposta:** continua desligada; a proteção depende de cada função.

### D28 — A lista de IPs vira restrição de verdade para funções de admin?

- **Itens afetados:** I8-01, IP-03
- **Opções:** (A) não: o IP muda; o segundo fator protege melhor; os documentos passam a chamar o controle pelo que ele é, e a variável de ambiente de produção é criada se faltar. (B) sim: funções de admin só dos IPs do escritório.
- **Recomendação:** A.
- **Etapas bloqueadas:** E077 (e mais 1 que depende delas)
- **Se não houver resposta:** só os documentos são corrigidos.

### D29 — Quem chama hoje o webhook de sequências, e em que data o modo antigo pode ser desligado?

- **Itens afetados:** W3-60
- **Opções:** (A) informar o chamador e marcar a data: a troca exige mudar os dois lados no mesmo dia. (B) manter o modo atual.
- **Recomendação:** A.
- **Etapas bloqueadas:** E080
- **Se não houver resposta:** a assinatura nova fica pronta e o modo antigo continua aceito.

### D30 — Onde fica o contador de limite de requisições?

- **Itens afetados:** SY-1.8
- **Opções:** (A) no próprio banco: sem custo novo. (B) em serviço de cache contratado: custo mensal.
- **Recomendação:** A.
- **Etapas bloqueadas:** E085, E086 (outras 3 dependem delas)
- **Se não houver resposta:** o limite continua por instância, em memória.

### D31 — Sobe a senha mínima para 12 também no servidor de login e aceita por escrito a sessão no armazenamento do navegador?

- **Itens afetados:** OW-V2.1, OW-V3.2, SY-1.13
- **Opções:** (A) sim para os dois, priorizando a política de conteúdo em modo de bloqueio. (B) manter 8 no servidor e tratar a sessão como item de trabalho.
- **Recomendação:** A.
- **Etapas bloqueadas:** E087, E089
- **Se não houver resposta:** a regra de 12 vale só na tela e o risco da sessão segue constando como resolvido.

### D32 — Aprova o pacote de endurecimento recomendado?

- **Itens afetados:** OW-V5.2, ADR2-02, RD-11, SY-3.3, AF-03, W3-77
- **Opções:** (A) fixar as actions por versão exata; tirar os endereços herdados da lista de origens aceitas; registrar por teste as funções isentas de schema; não barrar no banco agendamento com data passada; trocar o filtro de HTML por biblioteca quando o envio real for ligado. (B) revisar item por item.
- **Recomendação:** A.
- **Etapas bloqueadas:** E090, E094, E096, E101, E123 (e mais 1 que depende delas)
- **Se não houver resposta:** entram só os testes; nenhuma configuração muda.

### D33 — Qual cofre guarda as credenciais de integração?

- **Itens afetados:** OW-V8.1
- **Opções:** (A) o cofre do Supabase. (B) criptografia no banco com chave guardada em segredo.
- **Recomendação:** A.
- **Etapas bloqueadas:** E092, E093
- **Se não houver resposta:** as credenciais continuam como estão; só a classificação das colunas é feita.

### D34 — Qual é o e-mail oficial de contato, de segurança e do encarregado de dados do Fuxico?

- **Itens afetados:** SE-02, TS-02, CT-05, ADR7-10
- **Opções:** (A) um endereço de equipe do domínio da Promo Brindes para os três, com o relato privado do GitHub ligado. (B) endereços separados por assunto.
- **Recomendação:** A.
- **Etapas bloqueadas:** E097
- **Se não houver resposta:** os arquivos continuam publicando e-mail de um domínio que não é do projeto.

### D35 — Como a política de dados passa a tratar exclusão, pedido de titular, aceite e anonimização?

- **Itens afetados:** ADR7-05, ADR7-08, ADR7-11, ADR7-12
- **Opções:** (A) corrigir a política agora para o que o sistema faz; escrever o procedimento manual de exclusão por titular; caixa de aceite e lixeira viram itens de produto; anonimização de IP decidida com apoio jurídico. (B) construir as quatro coisas antes de corrigir a política.
- **Recomendação:** A, antes da revisão de 12/01/2027.
- **Etapas bloqueadas:** E098
- **Se não houver resposta:** a política continua prometendo o que o sistema não faz.

### D36 — Aceita as decisões técnicas de front recomendadas?

- **Itens afetados:** ADR6-01, SF-02, SY-5.2
- **Opções:** (A) duas fontes de schema com teste de contrato; sem arquivo de tipos por função; refatoração em camadas só junto com teste. (B) geração automática de schemas e refatoração em bloco.
- **Recomendação:** A.
- **Etapas bloqueadas:** E105, E165
- **Se não houver resposta:** vale o que existe; os documentos de decisão são corrigidos.

### D37 — O produto vai ter versão numerada e changelog automático?

- **Itens afetados:** CI-19, V4-7, CI-31, CT-06
- **Opções:** (A) não: publicação contínua pela main; tirar o gatilho de push do changelog e o workflow de release. (B) sim: adotar versão mensal e manter a geração automática.
- **Recomendação:** A.
- **Etapas bloqueadas:** E107, E108 (e mais 1 que depende delas)
- **Se não houver resposta:** a rotina de changelog continua vermelha em todo push.

### D38 — Permite que o GitHub Actions abra PRs neste repositório?

- **Itens afetados:** CI-16, RE-C11
- **Opções:** (A) sim: é o que falta para a geração diária dos tipos do banco funcionar. (B) não: os tipos passam a ser gerados à mão.
- **Recomendação:** A.
- **Etapas bloqueadas:** E109
- **Se não houver resposta:** os tipos do front continuam os de 05/12.

### D39 — Contra qual ambiente o teste de carga pode rodar?

- **Itens afetados:** CI-17, RE-W1-07, W3-56, SL-02, RE-B7
- **Opções:** (A) desligar o agendamento até existir ambiente de teste; produção só no cenário mínimo e por disparo manual; 2,5 s como limite de alerta e 300 ms como alvo do pixel; remover os scripts de caos. (B) manter o agendamento semanal contra a produção.
- **Recomendação:** A.
- **Etapas bloqueadas:** E110, E111
- **Se não houver resposta:** o teste semanal continua falhando e mirando a produção.

### D40 — Aprova a limpeza das rotinas que fingem ou repetem trabalho?

- **Itens afetados:** CI-11, VD-09, SY-4.1, CI-18, MR-18, SA-08, CI-12, CT-02, CI-35, CI-38, CI-37, VD-22, MR-21
- **Opções:** (A) apagar os dois jobs de publicação que não publicam, o relatório com PDF de mentira, o envio de cobertura sem token e os dois arquivos de segurança sem chamador; ficar com um workflow por assunto; sem CODEOWNERS por ora. (B) manter e consertar cada um.
- **Recomendação:** A.
- **Etapas bloqueadas:** E112–E115, E122 (outras 5 dependem delas)
- **Se não houver resposta:** as rotinas continuam verdes sem provar nada.

### D41 — As funções de servidor passam a ser publicadas só quando mudam?

- **Itens afetados:** CI-26
- **Opções:** (A) sim, com disparo manual por nome para a volta. (B) manter a publicação das 53 a cada push.
- **Recomendação:** A.
- **Etapas bloqueadas:** E117
- **Se não houver resposta:** continua tudo de uma vez, sem volta por função.

### D42 — As atualizações do Dependabot são adotadas?

- **Itens afetados:** GD-01, G062, G065, G068, G069, G070, GD-02, GD-03, G063, G071, G067, GD-04, G061
- **Opções:** (A) adotar nesta ordem: remover pacotes mortos, pequenas, saltos maiores, componentes de interface; a que toca workflow só com seu sim. (B) fechar as 11 PRs de vez e mandar o bot ignorar.
- **Recomendação:** A; o garimpo registra que você mandou fechar, e as PRs seguem abertas.
- **Etapas bloqueadas:** E118–E120
- **Se não houver resposta:** as 11 PRs continuam abertas.

### D43 — Padroniza em npm e apaga os arquivos do bun?

- **Itens afetados:** MR-11, RE-F28
- **Opções:** (A) sim: é o que a CI principal usa. (B) manter os dois.
- **Recomendação:** A.
- **Etapas bloqueadas:** E121
- **Se não houver resposta:** o tamanho do site continua medido com um arquivo de versões diferente do de produção.

### D44 — O Fuxico vai sair da Vercel para servidor próprio?

- **Itens afetados:** VD-11, INF-02, SY-4.2, INF-01, MR-07, OW-V14.1
- **Opções:** (A) não: remover os 5 arquivos de hospedagem própria (voltam do histórico se precisar). (B) sim: consertar a imagem, que hoje não funcionaria e roda como administrador.
- **Recomendação:** A.
- **Etapas bloqueadas:** E124, E125
- **Se não houver resposta:** os arquivos ficam, marcados como legado.

### D45 — Terraform, Cloudflare e cache Upstash, nunca aplicados, saem do repositório?

- **Itens afetados:** RE-C8, VD-12, MR-06, DR-04, ST-02, RE-BL1, RE-C10, RE-F29
- **Opções:** (A) sim: remover; domínio próprio com Cloudflare vira projeto à parte. (B) investir em terminar: exige contas e um segundo projeto de banco.
- **Recomendação:** A.
- **Etapas bloqueadas:** E126
- **Se não houver resposta:** ficam como estão, marcados como não aplicados.

### D46 — Como fica o ambiente de teste?

- **Itens afetados:** ST-01, RE-C9, W3-88, ST-04, ST-05, ST-06, RE-BL5
- **Opções:** (A) começar sem custo, com banco descartável na CI; ambiente pago só se não bastar. (B) contratar já um segundo projeto de banco.
- **Recomendação:** A.
- **Etapas bloqueadas:** E131
- **Se não houver resposta:** o guia de staging é marcado como não implantado.

### D47 — Contrata monitor de disponibilidade e captura de erro do front?

- **Itens afetados:** SL-01, W3-81, RE-BL3, RB-06, SL-06, AF2-05, V4-2, RE-A3, RE-A2, MR-08, CT-04
- **Opções:** (A) sim, nos planos gratuitos, avisando o canal dos alertas; sem gravação de tela do usuário; apagar o arquivo de regras de alerta sem leitor; um registro por incidente em vez de reunião mensal. (B) não contratar e tirar dos documentos o que promete monitoramento.
- **Recomendação:** A.
- **Etapas bloqueadas:** E132–E134
- **Se não houver resposta:** o simulacro de captura sai do código e os documentos são corrigidos.

### D48 — Quem cuida de segredos ausentes, troca trimestral de chave e volta do site?

- **Itens afetados:** RB-10, RB-09, RK-01
- **Opções:** (A) decidir função a função depois da lista de segredos; marcar a primeira troca de chave; dar ao conector da Vercel permissão de promover versão anterior do fuxico-v2. (B) manter tudo só com você, pelo painel.
- **Recomendação:** A.
- **Etapas bloqueadas:** E135
- **Se não houver resposta:** os documentos passam a dizer que só você executa esses três procedimentos.

### D49 — Multi-região, migration sem parada, caos em produção e teste de invasão externo entram agora?

- **Itens afetados:** W3-76, SC-111a, SC-111b, SC-111c, RE-BL2
- **Opções:** (A) não: registrar como adiados, com a condição de reabertura; teste de invasão depois de fechar o checklist interno. (B) sim: orçar e planejar agora.
- **Recomendação:** A.
- **Etapas bloqueadas:** E136
- **Se não houver resposta:** ficam registrados como adiados.

### D50 — Aprova rodar testes de função e de banco na CI e a escada de cobertura?

- **Itens afetados:** ADR3-01, AF-13, MR-16, MR-03, I6-04, DX-05, RE-W2-04, ADR3-02B, ADR3-04, SY-5.1
- **Opções:** (A) sim: job para testes das funções, job com banco descartável para regras de acesso, piso igual ao medido menos 1 ponto subindo 5 pontos por mês até 40%; os 26 testes de regra viram especificação; integração com banco local e varredura dinâmica ficam adiadas. (B) manter como está: nenhum teste de backend roda.
- **Recomendação:** A.
- **Etapas bloqueadas:** E140–E142, E158, E160 (outras 8 dependem delas)
- **Se não houver resposta:** os testes novos são escritos, mas nada os executa em PR.

### D51 — Documentos antigos com nota ou placar falso são arquivados ou recalculados?

- **Itens afetados:** SC-00, IE-03
- **Opções:** (A) arquivar com aviso no topo e retirar a seção que manda eventos ao Zapier. (B) recalcular as 22 notas e reescrever os placares.
- **Recomendação:** A.
- **Etapas bloqueadas:** E175, E176, E180, E185
- **Se não houver resposta:** vale A, porque só acrescenta aviso.
