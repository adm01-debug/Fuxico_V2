# Indicadores 360 — porta do Fuxico

O Fuxico serve os indicadores 360 pela função `public.indicadores_360_fuxico(desde timestamptz)`,
chamada por HTTP. A chave de acesso vai no cabeçalho **`X-Indicadores-Chave`**; sem ela, ou com ela
errada, a porta responde **401**. A porta não fica no ar antes da data de estreia: até lá ela devolve
o envelope completo com `itens` vazio, nunca um 200 vazio nem um erro.

- **Data de estreia:** 05/01/2027 — antes disso `itens` é `[]`.
- **Contrato:** `Promo_360_V1/docs/contratos/indicadores-360/LEIAME.md` (v1.7) e
  `Promo_360_V1/supabase/contratos/indicadores-360.v1.schema.json` (a lei executável).
- **Desfazer:** `supabase/voltas/20261231120000_porta_indicadores_360_fuxico/volta.sql` (porta inteira) e
  `supabase/voltas/20270102130000_porta_indicadores_360_leitura_e_fuso/volta.sql` (só o ajuste de leitura e fuso).
- **Asserções:** `supabase/tests/porta_indicadores_360_assertions.sql`.

## Já entrega

| Código | O que é | De onde sai no Fuxico |
|---|---|---|
| `P09.F2.I04` | E-mails enviados e recebidos | contagem de `public.tracked_emails` criados no dia corrente (`America/Sao_Paulo`); unidade `e-mails` |
| `P13.F2.I02` | Mensagens enviadas contra entregues | `tracked_emails` do dia com `delivery_status = 'delivered'`; unidade `mensagens`; `n_amostra` é o total enviado, então a razão sai de `valor / n_amostra` |
| `P13.F2.I04` | Mensagens rejeitadas aguardando conserto | `tracked_emails` do dia com `delivery_status = 'bounced'`; unidade `mensagens`; `n_amostra` é o total enviado |

Todos os itens usam `periodo.tipo = 'dia'`, com `inicio` e `fim` como instante no fuso de São Paulo
(`...-03:00`, igual a `gerado_em`), e `referencia_abrir = https://fuxico-v2.vercel.app/tracking`. Um item só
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
- **Leitura por GET:** a transação é somente leitura, então `ultimo_acesso_em` só é gravado quando a
  chamada permite escrita (POST). A leitura responde nos dois casos.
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

## Como chamar

- **Endereço:** `https://xmyvefffgltlrobazrmg.supabase.co/rest/v1/rpc/indicadores_360_fuxico`
- **Método:** `GET`, com o parâmetro opcional `desde` em ISO-8601 com fuso
  (`/rest/v1/rpc/indicadores_360_fuxico?desde=2027-01-05T00:00:00Z`). `desde` é aceito e ignorado (ver
  "Regras combinadas"); omitido também funciona.
- **Cabeçalhos:**
  - `apikey: <chave pública (anon) do projeto>` — exigida pelo gateway do Supabase;
  - `X-Indicadores-Chave: <chave emitida por indicadores_360_chave_emitir>` — **é a autenticação da porta**.
- **Não use `Authorization`** para a chave de indicadores: o gateway só interpreta `Authorization` como JWT
  de usuário. Uma chamada com `Authorization` e sem `X-Indicadores-Chave` é tratada como sem chave e recebe
  **401** (`42501`, "chave de indicadores ausente").
- **Resposta:** `200` com o envelope JSON abaixo; `401` para chave ausente, errada ou revogada. A função
  `public.indicadores_360_fuxico` já devolve `jsonb`, então o PostgREST entrega o próprio objeto (não uma
  lista).

```bash
curl -s "https://xmyvefffgltlrobazrmg.supabase.co/rest/v1/rpc/indicadores_360_fuxico" \
  -H "apikey: <chave pública (anon) do projeto>" \
  -H "X-Indicadores-Chave: <chave de indicadores>"
```

Evidência: `supabase/migrations/20261231120000_porta_indicadores_360_fuxico.sql` (função
`indicadores_360_fuxico`) e `supabase/tests/porta_indicadores_360_assertions.sql`.

## Exemplo de resposta (dados fictícios)

Resposta de um dia com movimento (06/01/2027, depois da estreia). O PostgreSQL guarda `jsonb` sem ordem
fixa de chaves, então a ordem das chaves pode variar entre chamadas — a ordem abaixo é só de leitura.

```json
{
  "contrato_versao": "1",
  "fonte": "fuxico",
  "gerado_em": "2027-01-06T12:00:00Z",
  "sinal_de_vida": "2027-01-06T12:00:00Z",
  "data_de_estreia": "2027-01-05",
  "itens": [
    {
      "codigo": "P09.F2.I04",
      "recorte": {
        "empresa": null, "setor": null, "pessoa": null, "cliente": null, "ramo": null,
        "produto": null, "unidade": null, "fornecedor": null, "pedido": null, "canal": null,
        "tecnica": null, "maquina": null, "transportadora": null, "rota": null, "camera": null,
        "sistema": null, "etapa": null, "turno": null, "cargo": null
      },
      "periodo": {
        "tipo": "dia",
        "inicio": "2027-01-06T03:00:00Z",
        "fim": "2027-01-06T12:00:00Z"
      },
      "valor": 120,
      "unidade": "e-mails",
      "n_amostra": 120,
      "referencia_abrir": "https://xmyvefffgltlrobazrmg.supabase.co/functions/v1/tracking-events?fonte=fuxico&desde=2027-01-06T03:00:00Z"
    },
    {
      "codigo": "P13.F2.I02",
      "recorte": { "empresa": null, "setor": null, "pessoa": null, "cliente": null, "ramo": null, "produto": null, "unidade": null, "fornecedor": null, "pedido": null, "canal": null, "tecnica": null, "maquina": null, "transportadora": null, "rota": null, "camera": null, "sistema": null, "etapa": null, "turno": null, "cargo": null },
      "periodo": { "tipo": "dia", "inicio": "2027-01-06T03:00:00Z", "fim": "2027-01-06T12:00:00Z" },
      "valor": 100,
      "unidade": "mensagens",
      "n_amostra": 120,
      "referencia_abrir": "https://xmyvefffgltlrobazrmg.supabase.co/functions/v1/tracking-events?fonte=fuxico&desde=2027-01-06T03:00:00Z"
    },
    {
      "codigo": "P13.F2.I04",
      "recorte": { "empresa": null, "setor": null, "pessoa": null, "cliente": null, "ramo": null, "produto": null, "unidade": null, "fornecedor": null, "pedido": null, "canal": null, "tecnica": null, "maquina": null, "transportadora": null, "rota": null, "camera": null, "sistema": null, "etapa": null, "turno": null, "cargo": null },
      "periodo": { "tipo": "dia", "inicio": "2027-01-06T03:00:00Z", "fim": "2027-01-06T12:00:00Z" },
      "valor": 3,
      "unidade": "mensagens",
      "n_amostra": 120,
      "referencia_abrir": "https://xmyvefffgltlrobazrmg.supabase.co/functions/v1/tracking-events?fonte=fuxico&desde=2027-01-06T03:00:00Z"
    }
  ],
  "dimensoes": null
}
```

Os números acima são inventados para ilustrar a forma. Antes da estreia (ou num dia sem envio), `itens` vem
como `[]` e o restante do envelope é o mesmo.

## Roteiro da chave: emitir, entregar, usar e revogar

Os passos de administração usam o PostgREST com o JWT de um **usuário com papel `admin`**
(`public.has_role(auth.uid(), 'admin'::app_role)`) e a chave pública (`apikey`) do projeto. Nunca use
valor de chave neste arquivo, no mural, em commit ou em chat. A chave em claro só existe na resposta da
emissão; o banco guarda apenas o hash SHA-256.

1. **Emitir** (uma vez por projeto consumidor, ex.: Promo 360):

   ```bash
   curl -s -X POST "https://xmyvefffgltlrobazrmg.supabase.co/rest/v1/rpc/indicadores_360_chave_emitir" \
     -H "apikey: <chave pública (anon) do projeto>" \
     -H "Authorization: Bearer <JWT do usuário admin>" \
     -H "Content-Type: application/json" \
     -d '{"p_nome":"promo-360-producao"}'
   ```

   Retorna a chave em claro (texto de 64 caracteres hexadecimais), mostrada **uma única vez**. Nome vazio
   ou nulo → erro `22023`; nome já existente (mesmo de chave revogada) → erro de unicidade; quem não é
   `admin` ou não tem sessão → `42501`.

2. **Entregar:** guardar a chave no cofre de segredos do projeto consumidor e configurá-la para ir em
   `X-Indicadores-Chave` (no Promo 360: preencher `url_porta` da fonte `fuxico` e trocar o cabeçalho para
   `X-Indicadores-Chave`). Não colar a chave no mural, em documento versionado nem em conversa.

3. **Usar:** chamar a porta como em "Como chamar".

4. **Conferir:** o administrador lê o cadastro, sem hash, pela visão pública — `ultimo_acesso_em` muda a cada
   chamada bem-sucedida:

   ```bash
   curl -s "https://xmyvefffgltlrobazrmg.supabase.co/rest/v1/indicadores_360_chaves_publicas?select=id,nome,ativo,criado_em,revogado_em,ultimo_acesso_em" \
     -H "apikey: <chave pública (anon) do projeto>" \
     -H "Authorization: Bearer <JWT do usuário admin>"
   ```

5. **Revogar** (por exemplo, se a chave vazar):

   ```bash
   curl -s -X POST "https://xmyvefffgltlrobazrmg.supabase.co/rest/v1/rpc/indicadores_360_chave_revogar" \
     -H "apikey: <chave pública (anon) do projeto>" \
     -H "Authorization: Bearer <JWT do usuário admin>" \
     -H "Content-Type: application/json" \
     -d '{"p_nome":"promo-360-producao"}'
   ```

   Retorna `true` se havia chave ativa com esse nome (sem diferenciar maiúsculas) e `false` se não existe
   ou já estava revogada. Só desliga `ativo = false` e preenche `revogado_em`; a linha e o nome ficam. A
   chave revogada passa a responder **401**. Para voltar a emitir, use outro nome.

6. **Versão do contrato:** `indicadores_360_versao('fuxico')` devolve `'1'``; só o `service_role` lê (ver
   "Regras combinadas").
