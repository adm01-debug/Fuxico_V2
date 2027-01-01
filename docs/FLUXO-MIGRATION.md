# Fluxo de migration de producao

Este documento descreve **o unico caminho autorizado** para aplicar uma migration
no banco de producao do Fuxico (`supabase/migrations/` -> projeto `xmyvefffgltlrobazrmg`).

Antes deste fluxo existir, migrations eram aplicadas por script avulso em pasta
temporaria (`aplica.py`). Isso nao era reproduzivel, nao ficava no historico e nao
tinha aprovacao. O script antigo fica apenas como registro historico: **nao use**.

## Regras que nao mudam

1. **Nada e aplicado fora deste fluxo.** Nem por script local, nem pelo painel, nem
   por `supabase db push`.
2. **Toda migration precisa de um desfazer**: `supabase/voltas/<versao>_<slug>/volta.sql`.
   Sem o desfazer o script recusa a migration.
3. **A aplicacao so roda dentro do workflow oficial**, invocado a partir da `main`,
   em um ambiente que exige aprovacao (`environment: producao`).
4. **Ninguem apaga tabela, coluna ou historico.** Aposentado nao quer dizer apagado.
5. **O ledger nunca e reparado pela ferramenta.** Ela mede e reporta; quem conserta
   e uma migration nova, revisada como qualquer outra.

## Peças

| Peca | Para que serve |
|---|---|
| `scripts/db/formato-migration.mjs` | Normaliza o `--arquivo` (os dois scripts usam) e reconhece no texto os objetos criados, inclusive `ALTER TABLE ... ADD COLUMN` e `ADD CONSTRAINT`. |
| `scripts/db/migracao.mjs` | Confere ou aplica **uma** migration. Modos `--conferir` e `--aplicar`. |
| `scripts/db/conferir-reconciliacao.mjs` | Compara o que o repositorio declara com o que existe no banco. **Somente leitura.** |
| `.github/workflows/migrations-producao.yml` | O fluxo oficial, com aprovacao em ambiente protegido. |
| `supabase/voltas/<versao>_<slug>/volta.sql` | O desfazer daquela migration. |

## Modo 1 - conferir (seguro, pode rodar sempre)

Diz o que a migration tentaria criar/alterar e se aquilo **ja existe** no banco.
Nunca escreve nada.

```bash
export SUPABASE_ACCESS_TOKEN=<token>
export SUPABASE_PROJECT_REF=xmyvefffgltlrobazrmg
npm run db:migracao -- --conferir --arquivo 20261231120000_porta_indicadores_360_fuxico.sql
```

O `--arquivo` aceita tres formas, que dao no mesmo arquivo `supabase/migrations/<versao>_<slug>.sql`:
`20261231120000_porta_indicadores_360_fuxico`, `20261231120000_porta_indicadores_360_fuxico.sql` ou
`supabase/migrations/20261231120000_porta_indicadores_360_fuxico.sql`. Qualquer outra pasta, `..`, nome fora do
padrao `<14 digitos>_<slug>` ou arquivo que nao existe e recusado.

Resultado possivel:

- `aplicada (ja estava no banco); nada a fazer.` / `nada a fazer -- todos os objetos ja existem no banco.` -
  todos os objetos da migration ja existem. Nada e escrito.
- `CONFERIDO, nada foi escrito.` - listou o que esta pendente. Pode ir para o modo 2.
- `NAO MEDIDO` - o texto nao tem objeto reconhecido (por exemplo, so comentario). Nada e escrito nem aplicado.

Objetos reconhecidos: `CREATE FUNCTION`, `CREATE TABLE`, `CREATE VIEW`, `CREATE POLICY`, `CREATE TRIGGER`,
`ALTER TABLE ... ADD COLUMN` e `ALTER TABLE ... ADD CONSTRAINT`. Depois de aplicar, o script mede de novo e falha
se faltar algum objeto.

## Modo 2 - aplicar (pelo workflow, com aprovacao)

O script recusa `--aplicar` se nao estiver rodando dentro do workflow oficial a partir
da `main`, e ainda exige o `--sha256` do arquivo conferido. Isso impede aplicar um
arquivo diferente do que foi revisado.

1. Abra `Actions` -> **Migrations de producao** -> `Run workflow`.
2. Escolha o branch `main`.
3. Preencha:
   - `arquivo`: o nome do arquivo da migration (ex.: `20261231120000_porta_indicadores_360_fuxico.sql`).
   - `modo`: `conferir` ou `aplicar`.
   - `confirmacao`: digite exatamente `APLICO` (obrigatorio no modo `aplicar`).
4. O job para no ambiente `producao` esperando **aprovacao**. Ninguem aprova por si:
   a aprovacao e o ato do dono.
5. Aprovado, ele:
   - valida a sintaxe dos dois scripts;
   - roda a reconciliacao (so leitura);
   - roda `--conferir` e calcula o `sha256`;
   - aplica com `--sha256` e **remede** o banco depois.

O job **falha** se algum objeto esperado nao existir ao final. Nesse caso o banco
ficou parcialmente aplicado: **nao reaplique as cegas**, leia o que falta na saida,
corrija em uma migration nova e siga o fluxo outra vez.

## Reconcilianca (somente leitura)

```bash
export SUPABASE_ACCESS_TOKEN=<token>
export SUPABASE_PROJECT_REF=xmyvefffgltlrobazrmg
npm run db:reconciliar -- --arquivo 20261231120000_porta_indicadores_360_fuxico.sql
```

Sem `--arquivo` ele confere todas as migrations do disco. Para cada uma imprime:

- `ALINHADA` - todos os objetos da migration existem no banco.
- `PARCIAL` - alguns existem, outros nao.
- `AUSENTE` - nenhum objeto existe.
- `NAO MEDIDO` - o texto nao tem objeto reconhecido.

Fecha com `RESUMO: alinhadas N | parciais N | ausentes N | nao medidas N` e
`NADA FOI ESCRITO`. Esta ferramenta **nunca aplica nem repara o ledger**.

## Como desfazer

O desfazer de uma migration e o `volta.sql` da pasta correspondente em
`supabase/voltas/`. Ele:

- e escrito junto com a migration, na mesma entrega;
- tem guarda (`RAISE EXCEPTION`) quando o desfazer derrubaria dado que nao pode ser
  recuperado;
- e aplicado **pelo mesmo fluxo**, passando o caminho do `volta.sql` como `arquivo`.

Nunca desfaca "de cabeca" no painel. Se o `volta.sql` nao cobrir o que precisa ser
desfeito, o certo e escrever a migration de correcao, nao improvisar.

## Quando o objeto existe mas com o texto antigo

`ALINHADA` mede **existencia do objeto**, nao o corpo da funcao. Uma funcao pode
existir com a versao antiga. Para isso existe a comparacao de funcoes:

```bash
python3 -I <caminho>/compara-funcoes.py Fuxico_V2 supabase/migrations/<arquivo>.sql
```

Retorno `0` = nada some; `1` = alguma funcao perde conteudo; `2` = nao deu para
comparar. Antes de pedir liberacao de banco, explique **cada linha com `-`**.

## Checklist antes de abrir a PR de uma migration

- [ ] `supabase/migrations/<versao>_<slug>.sql` com nome valido (`YYYYMMDDHHMMSS_slug.sql`).
- [ ] `supabase/voltas/<versao>_<slug>/volta.sql` escrito e com guarda.
- [ ] `--conferir` rodado contra producao e lido.
- [ ] `compara-funcoes.py` rodado; nenhuma linha com `-` sem explicacao.
- [ ] `npm run db:reconciliar` mostrando o estado antes.
- [ ] Nenhum `DROP TABLE`, `DROP COLUMN` ou `DELETE FROM` de historico.
