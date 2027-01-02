-- Porta indicadores-360: o coletor do Promo 360 le por GET, em transacao somente
-- leitura, e a porta respondia 405 ao tentar marcar o ultimo acesso da chave.
-- Tambem: horas com o fuso -03:00 e referencia_abrir no endereco publicado.
-- Redefine so as duas funcoes; tabela, chaves, visao e dados ficam como estao.
-- Volta: supabase/voltas/20270102130000_porta_indicadores_360_leitura_e_fuso/volta.sql

CREATE OR REPLACE FUNCTION public.indicadores_360_fuxico_calcular(
  p_desde timestamptz DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
-- O offset das horas (-03:00) sai deste fuso.
SET timezone = 'America/Sao_Paulo'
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
  -- Hora do envelope: sem fracao de segundo e com o fuso de Sao Paulo.
  -- sinal_de_vida repete a mesma hora.
  v_gerado  := to_char(v_agora, 'YYYY-MM-DD"T"HH24:MI:SSTZH:TZM');
  v_sp      := v_agora AT TIME ZONE 'America/Sao_Paulo';
  v_dia     := v_sp::date;

  -- Periodo corrente (retrato de hoje, no dia de Sao Paulo). O contrato manda
  -- toda fonte entregar o periodo corrente a cada leitura.
  v_inicio  := (v_dia::timestamp) AT TIME ZONE 'America/Sao_Paulo';
  v_fim     := v_agora;
  v_periodo := jsonb_build_object(
    'tipo',   'dia',
    'inicio', to_char(v_inicio, 'YYYY-MM-DD"T"HH24:MI:SSTZH:TZM'),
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

  -- `referencia_abrir`: tela de rastreamento no endereco publicado do Fuxico.
  v_referencia := 'https://fuxico-v2.vercel.app/tracking';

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

  -- Marca de vida da chave, para o administrador ver qual esta em uso. No GET
  -- o PostgREST abre transacao somente leitura: ali a marca e pulada, porque a
  -- leitura nunca pode falhar por causa dela.
  IF current_setting('transaction_read_only') = 'off' THEN
    UPDATE public.indicadores_360_chaves
       SET ultimo_acesso_em = now()
     WHERE id = v_id;
  END IF;

  -- desde e ajuda, nunca obrigacao: a resposta e a mesma.
  RETURN public.indicadores_360_fuxico_calcular(p_desde => desde);
END
$fn$;

COMMENT ON FUNCTION public.indicadores_360_fuxico(timestamptz) IS
  'Porta indicadores-360 do Fuxico. GET com o cabecalho X-Indicadores-Chave; sem chave devolve 42501 (401 no PostgREST).';

REVOKE ALL ON FUNCTION public.indicadores_360_fuxico(timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.indicadores_360_fuxico(timestamptz) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.indicadores_360_fuxico(timestamptz) TO anon, authenticated, service_role;
