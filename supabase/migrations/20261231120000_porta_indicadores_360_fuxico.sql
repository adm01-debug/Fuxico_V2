-- Porta de indicadores do Fuxico para o Promo 360 (contrato 1.2, decisao Q70).
--
-- O Promo 360 faz GET nesta porta e recebe os indicadores do Fuxico no formato
-- de docs/contratos/indicadores-360. A chave vem no cabecalho
-- X-Indicadores-Chave (o cabeçalho Authorization do gateway e do dono, nao
-- nosso). Sem chave, ou com chave errada, a resposta e 42501 (o PostgREST
-- devolve 401).
--
-- Regras que esta migration respeita:
--   * so agregado: nunca e-mail, nome, telefone, assunto ou corpo;
--   * item sem dado nao e enviado (valor nulo nao entra);
--   * antes da data de estreia a lista de itens vai vazia;
--   * a chave e guardada so como hash sha256 e nao pode ser lida de fora;
--   * ninguem alem da porta executa as funcoes de fora.

-- ---------------------------------------------------------------------------
-- 1. Onde ficam as chaves. So o hash: a chave em si aparece uma vez, no ato
--    da emissao, e nunca mais volta do banco.
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.indicadores_360_chaves (
  id             uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  nome           text        NOT NULL,
  chave_hash     text        NOT NULL,
  ativo          boolean     NOT NULL DEFAULT true,
  criado_em      timestamptz NOT NULL DEFAULT now(),
  revogado_em    timestamptz,
  ultimo_acesso_em timestamptz,
  CONSTRAINT indicadores_360_chaves_nome_nao_vazio CHECK (length(btrim(nome)) > 0),
  CONSTRAINT indicadores_360_chaves_hash_sha256    CHECK (chave_hash ~ '^[0-9a-f]{64}$')
);

CREATE UNIQUE INDEX IF NOT EXISTS indicadores_360_chaves_hash_unico
  ON public.indicadores_360_chaves (chave_hash);

CREATE UNIQUE INDEX IF NOT EXISTS indicadores_360_chaves_nome_unico
  ON public.indicadores_360_chaves (lower(nome));

COMMENT ON TABLE public.indicadores_360_chaves IS
  'Chaves de acesso a porta indicadores-360. Guarda apenas o sha256 da chave; a chave em si so aparece na emissao.';

ALTER TABLE public.indicadores_360_chaves ENABLE ROW LEVEL SECURITY;

-- O administrador ve a lista (sem a chave, que nao existe em claro no banco).
DROP POLICY IF EXISTS indicadores_360_chaves_leitura_admin ON public.indicadores_360_chaves;
CREATE POLICY indicadores_360_chaves_leitura_admin
  ON public.indicadores_360_chaves
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

-- A escrita passa so pelas funcoes: nenhuma policy de INSERT/UPDATE/DELETE.

REVOKE ALL ON TABLE public.indicadores_360_chaves FROM PUBLIC;
REVOKE ALL ON TABLE public.indicadores_360_chaves FROM anon, authenticated;
GRANT ALL    ON TABLE public.indicadores_360_chaves TO service_role;

-- A tabela fica ilegivel para quem entra pela aplicacao: o hash da chave nao
-- sai de dentro do banco. O admin enxerga o cadastro por esta visao, que roda
-- com o dono (security_invoker = false) e filtra por papel no WHERE. O hash
-- nunca entra na lista de colunas.
CREATE OR REPLACE VIEW public.indicadores_360_chaves_publicas
WITH (security_invoker = false) AS
SELECT id, nome, ativo, criado_em, revogado_em, ultimo_acesso_em
  FROM public.indicadores_360_chaves
 WHERE public.has_role(auth.uid(), 'admin'::app_role);

COMMENT ON VIEW public.indicadores_360_chaves_publicas IS
  'Cadastro de chaves da porta indicadores-360 sem o hash. Visivel apenas para admin.';

REVOKE ALL ON TABLE public.indicadores_360_chaves_publicas FROM PUBLIC;
REVOKE ALL ON TABLE public.indicadores_360_chaves_publicas FROM anon, authenticated;
GRANT SELECT ON TABLE public.indicadores_360_chaves_publicas TO authenticated;
GRANT ALL    ON TABLE public.indicadores_360_chaves_publicas TO service_role;

-- ---------------------------------------------------------------------------
-- 2. O calculo. Toda a montagem do envelope acontece aqui; a porta so confere
--    a chave e chama esta funcao. Fechada para anon e authenticated: e
--    interna, e chamar isto de fora daria o dado sem chave.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.indicadores_360_fuxico_calcular(
  p_desde timestamptz DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $fn$
DECLARE
  -- Data de estreia declarada no contrato (champions.md l.4 e o LEIAME).
  -- Literal de proposito: o teste da porta confere este texto na definicao.
  c_estreia   constant date := DATE '2027-01-05';
  c_contrato  constant text := '1';
  v_agora     timestamptz := now();
  v_gerado    text;
  v_sp        timestamp;      -- agora em Sao Paulo, sem fuso
  v_dia       date;
  v_inicio    timestamptz;
  v_fim       timestamptz;
  v_periodo   jsonb;
  v_recorte   jsonb;
  v_referencia text;
  v_itens     jsonb := '[]'::jsonb;
  v_dimensoes jsonb := '[]'::jsonb;
  v_enviados  int;
  v_entregues int;
  v_rejeitados int;
  v_respondidos int;
BEGIN
  -- Hora do envelope: sem fracao de segundo e com Z, que e o que a regra
  -- executavel aceita. sinal_de_vida repete a mesma hora.
  v_gerado  := to_char(v_agora AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"');
  v_sp      := v_agora AT TIME ZONE 'America/Sao_Paulo';
  v_dia     := v_sp::date;

  -- Periodo corrente (retrato de hoje, no dia de Sao Paulo). O contrato manda
  -- toda fonte entregar o periodo corrente a cada leitura.
  v_inicio  := (v_dia::timestamp) AT TIME ZONE 'America/Sao_Paulo';
  v_fim     := v_agora;
  v_periodo := jsonb_build_object(
    'tipo',   'dia',
    'inicio', to_char(v_inicio AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
    'fim',    v_gerado
  );

  -- Nada da Fuxico e por empresa, setor ou pessoa: as tres chaves sociais
  -- ficam nulas (sao dados proibidos de sair).
  v_recorte := jsonb_build_object(
    'empresa', null, 'setor', null, 'pessoa', null,
    'cliente', null, 'ramo', null, 'produto', null, 'unidade', null,
    'fornecedor', null, 'pedido', null, 'canal', null, 'tecnica', null,
    'maquina', null, 'transportadora', null, 'rota', null, 'camera', null,
    'sistema', null, 'etapa', null, 'turno', null, 'cargo', null
  );

  -- O schema exige, quando `referencia_abrir` vem preenchido, que seja um
  -- endereco https do sistema dono (LEIAME, secao 4). O Fuxico aponta para a
  -- lista de eventos da propria caixa de e-mails.
  v_referencia := 'https://xmyvefffgltlrobazrmg.supabase.co/functions/v1/'
                  || 'tracking-events?fonte=fuxico&desde='
                  || to_char(v_inicio AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"');

  -- Antes da estreia o envelope vai completo, mas sem item nenhum.
  IF v_dia >= c_estreia THEN

    -- Contagens do dia. So agregado; nenhuma coluna de texto de e-mail e lida.
    SELECT
      count(*),
      count(*) FILTER (WHERE delivery_status = 'delivered'),
      count(*) FILTER (WHERE delivery_status = 'bounced'),
      count(*) FILTER (WHERE metadata ? 'replied')
    INTO v_enviados, v_entregues, v_rejeitados, v_respondidos
    FROM public.tracked_emails
    WHERE created_at >= v_inicio;

    -- P09.F2.I04 - e-mails enviados e recebidos no dia.
    IF v_enviados > 0 THEN
      v_itens := v_itens || jsonb_build_array(jsonb_build_object(
        'codigo',          'P09.F2.I04',
        'recorte',         v_recorte,
        'periodo',         v_periodo,
        'valor',           v_enviados,
        'unidade',         'e-mails',
        'n_amostra',       v_enviados,
        'referencia_abrir', v_referencia
      ));
    END IF;

    -- P13.F2.I02 - mensagens enviadas contra entregues no dia.
    IF v_enviados > 0 AND v_entregues > 0 THEN
      v_itens := v_itens || jsonb_build_array(jsonb_build_object(
        'codigo',          'P13.F2.I02',
        'recorte',         v_recorte,
        'periodo',         v_periodo,
        'valor',           v_entregues,
        'unidade',         'mensagens',
        'n_amostra',       v_enviados,
        'referencia_abrir', v_referencia
      ));
    END IF;

    -- P13.F2.I04 - mensagens rejeitadas aguardando conserto no dia.
    IF v_rejeitados > 0 THEN
      v_itens := v_itens || jsonb_build_array(jsonb_build_object(
        'codigo',          'P13.F2.I04',
        'recorte',         v_recorte,
        'periodo',         v_periodo,
        'valor',           v_rejeitados,
        'unidade',         'mensagens',
        'n_amostra',       v_enviados,
        'referencia_abrir', v_referencia
      ));
    END IF;

  END IF;

  RETURN jsonb_build_object(
    'contrato_versao',  c_contrato,
    'fonte',            'fuxico',
    'gerado_em',        v_gerado,
    'sinal_de_vida',    v_gerado,
    -- Literal repetido de proposito: e dado do contrato, nao variavel de
    -- simulacao. O teste da porta forca a data de corte trocando um unico
    -- trecho de texto, entao o envelope tem de continuar anunciando a estreia
    -- real depois da troca.
    'data_de_estreia',  '2027-01-05',
    'itens',            v_itens,
    'dimensoes',        v_dimensoes
  );
END
$fn$;

COMMENT ON FUNCTION public.indicadores_360_fuxico_calcular(timestamptz) IS
  'Monta o envelope indicadores-360 do Fuxico. Interna: quem chama de fora e so a porta, que exige a chave.';

REVOKE ALL ON FUNCTION public.indicadores_360_fuxico_calcular(timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.indicadores_360_fuxico_calcular(timestamptz) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.indicadores_360_fuxico_calcular(timestamptz) TO service_role;

-- ---------------------------------------------------------------------------
-- 3. A porta. E a unica funcao que o Promo 360 alcanca.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.indicadores_360_fuxico(
  desde timestamptz DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $fn$
DECLARE
  v_cabecalhos text;
  v_chave      text;
  v_hash       text;
  v_id         uuid;
BEGIN
  v_cabecalhos := current_setting('request.headers', true);

  IF v_cabecalhos IS NOT NULL AND length(btrim(v_cabecalhos)) > 0 THEN
    BEGIN
      v_chave := (v_cabecalhos::jsonb) ->> 'x-indicadores-chave';
    EXCEPTION WHEN others THEN
      v_chave := NULL;
    END;
  END IF;

  IF v_chave IS NULL OR length(btrim(v_chave)) = 0 THEN
    RAISE EXCEPTION 'chave de indicadores ausente'
      USING ERRCODE = '42501',
            HINT    = 'Envie o cabecalho X-Indicadores-Chave.';
  END IF;

  v_hash := encode(extensions.digest(v_chave, 'sha256'), 'hex');

  SELECT c.id INTO v_id
    FROM public.indicadores_360_chaves c
   WHERE c.chave_hash = v_hash
     AND c.ativo
   LIMIT 1;

  IF v_id IS NULL THEN
    RAISE EXCEPTION 'chave de indicadores invalida ou revogada'
      USING ERRCODE = '42501';
  END IF;

  -- Marca de vida da chave, para o administrador ver qual esta em uso.
  UPDATE public.indicadores_360_chaves
     SET ultimo_acesso_em = now()
   WHERE id = v_id;

  -- desde e ajuda, nunca obrigacao: a resposta e a mesma.
  RETURN public.indicadores_360_fuxico_calcular(p_desde => desde);
END
$fn$;

COMMENT ON FUNCTION public.indicadores_360_fuxico(timestamptz) IS
  'Porta indicadores-360 do Fuxico. GET com o cabecalho X-Indicadores-Chave; sem chave devolve 42501 (401 no PostgREST).';

REVOKE ALL ON FUNCTION public.indicadores_360_fuxico(timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.indicadores_360_fuxico(timestamptz) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.indicadores_360_fuxico(timestamptz) TO anon, authenticated, service_role;
