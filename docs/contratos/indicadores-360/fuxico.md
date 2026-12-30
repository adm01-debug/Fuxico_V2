# Indicadores 360 — porta do Fuxico

O Fuxico serve os indicadores 360 pela função `public.indicadores_360_fuxico(desde timestamptz)`,
chamada por HTTP. A chave de acesso vai no cabeçalho **`X-Indicadores-Chave`**; sem ela, ou com ela
errada, a porta responde **401**. A porta não fica no ar antes da data de estreia: até lá ela devolve
o envelope completo com `itens` vazio, nunca um 200 vazio nem um erro.

- **Data de estreia:** 05/01/2027 — antes disso `itens` é `[]`.
- **Contrato:** `Promo_360_V1/docs/contratos/indicadores-360/LEIAME.md` (v1.7) e
  `Promo_360_V1/supabase/contratos/indicadores-360.v1.schema.json` (a lei executável).
- **Desfazer:** `supabase/voltas/20261231120000_porta_indicadores_360_fuxico/volta.sql`.
- **Asserções:** `supabase/tests/porta_indicadores_360_assertions.sql`.

## Já entrega

| Código | O que é | De onde sai no Fuxico |
|---|---|---|
| `P09.F2.I04` | E-mails enviados e recebidos | contagem de `public.tracked_emails` criados no dia corrente (`America/Sao_Paulo`); unidade `e-mails` |
| `P13.F2.I02` | Mensagens enviadas contra entregues | `tracked_emails` do dia com `delivery_status = 'delivered'`; unidade `mensagens`; `n_amostra` é o total enviado, então a razão sai de `valor / n_amostra` |
| `P13.F2.I04` | Mensagens rejeitadas aguardando conserto | `tracked_emails` do dia com `delivery_status = 'bounced'`; unidade `mensagens`; `n_amostra` é o total enviado |

Todos os itens usam `periodo.tipo = 'dia'`, com `inicio` e `fim` como instante UTC (`...Z`). Um item só
aparece quando `n_amostra > 0` — dia sem movimento devolve `itens` menor, nunca item com denominador zero.
Nenhum item carrega dado pessoal: sem nome, sem e-mail, sem telefone, sem CPF na resposta.

## Escopo

O Fuxico é o sistema de e-mail e rastreamento. Ele responde pelo que acontece **na mensagem**: envio,
entrega, rejeição. O que acontece **na conversa** (responder, tempo de resposta, fora do expediente) ainda
não tem dado no Fuxico — não há registro de resposta nem evento de horário na base hoje.

## Falta entregar

| Código | O que falta lá |
|---|---|
| `P09.E.04` | E-mails sem resposta há mais de 24 horas úteis — depende de passar a registrar a resposta na base (`metadata 'replied'` existe, mas está vazio em todas as linhas) |
| `P09.F1.I06` | Tempo de resposta de e-mail — mesma falta: sem resposta registrada não há intervalo para medir |
| `P09.F1.I07` | E-mails sem resposta há mais de 24 horas úteis — mesma falta que `P09.E.04` |
| `P09.F2.I07` | Mensagens fora do expediente — depende de `tracking_events` ter evento de abertura; a tabela está vazia em produção |

## Regras combinadas

- **Chave:** toda chamada leva `X-Indicadores-Chave`. A chave em claro é mostrada **uma única vez**, no
  momento da emissão (`indicadores_360_chave_emitir`); o banco guarda só o hash SHA-256 em
  `public.indicadores_360_chaves`, tabela que nem `anon` nem `authenticated` conseguem ler.
- **Leitura do cadastro de chaves (regra 6151):** o administrador vê nome, estado e datas pela visao
  `public.indicadores_360_chaves_publicas`. A visao roda com o dono (`security_invoker = false`) e filtra
  `where public.has_role(auth.uid(), 'admin'::app_role)` no proprio `WHERE`; nao expoe a coluna `chave_hash`.
  Nenhum papel de aplicacao recebe `GRANT` na tabela base. Nao ha leitura direta de chave por usuario logado.
- **Emissão e revogação**: `indicadores_360_chave_emitir(nome text)` e
  `indicadores_360_chave_revogar(nome text)` exigem papel `admin`. Revogar não apaga a linha nem o nome;
  só desliga (`ativo = false`), e a chave passa a responder 401.
- **Versão do contrato:** `indicadores_360_versao('fuxico')` devolve `'1'`. A função é fechada a `anon` e
  `authenticated`; só o `service_role` lê.
- **Sinal de vida:** `sinal_de_vida` é igual a `gerado_em` e muda a cada chamada — é o que prova que a
  porta está viva e não é cache.
- **`desde`** é aceito e ignorado: o Fuxico sempre devolve o período corrente completo (`periodo.tipo = 'dia'`).
  Ajuda a economizar banda, não é obrigação, e uma chamada idempotente no mesmo segundo devolve o mesmo
  recorte.
- **Por que `anon` executa a porta (é de propósito):** o Promo 360 chama a porta por HTTP, e o gateway do
  Supabase entrega toda chamada HTTP como papel `anon` — ele valida `apikey` e `Authorization: Bearer`, mas
  não vira usuário logado. A autenticação real da porta é a chave no cabeçalho `X-Indicadores-Chave`, como
  manda `Promo_360_V1/docs/contratos/indicadores-360/_modelo.md` (transporte: chave própria em
  `Authorization: Bearer`, ou `X-Indicadores-Chave` atrás de gateway). Chave ausente ou inválida levanta
  `42501` **antes** de qualquer consulta e o gateway devolve **401**; sem chave não sai um único indicador.
  É o mesmo desenho já usado pelo Champions. Fechar `EXECUTE` para `anon` quebraria a porta em produção.
- **Administração não é aberta a `anon`:** `indicadores_360_chave_emitir`, `indicadores_360_chave_revogar`
  e `indicadores_360_versao` são `REVOKE` de `PUBLIC` e de `anon, authenticated` e só têm `GRANT` para
  `authenticated, service_role`. Além do `GRANT`, cada função confere o papel **negando por padrão**: se
  `auth.uid()` for nulo ou o usuário não for `admin`, levanta `42501`. As duas barreiras são independentes,
  então reconceder `EXECUTE` por engano não abre a administração.
- **Nunca 200 vazio:** fora do ar é 503 e chave errada é 401; a porta só devolve 200 com envelope válido.
- **Recorte:** todos os campos de recorte vêm nulos. O Fuxico não separa por empresa, setor ou pessoa —
  sem `organization_id` na base, `recorte.empresa` é sempre `null`.

## Decisões de modelagem

Registradas para que o próximo leitor não refaça a conta:

- `P13.F2.I02` leva `valor = entregues` e `n_amostra = enviados`. O nome do indicador é "enviadas contra
  entregues"; a razão fica legível como `valor / n_amostra` sem precisar de um segundo campo.
- `P13.F2.I04` usa a unidade `mensagens` (não `e-mails`), porque o indicador fala de mensagem rejeitada
  independente do canal; hoje o único canal é e-mail, mas a unidade não trava o futuro.
- `p_desde` é aceito e ignorado de propósito; a asserção prova isso com `IS NOT DISTINCT FROM`.