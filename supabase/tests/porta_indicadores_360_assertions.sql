-- Assercoes da porta indicadores-360 do Fuxico (contrato 1 do Promo 360, decisao Q70).
-- Abre a propria transacao e desfaz tudo no fim.
-- pre-migration: SELECT count(*) FROM pg_proc WHERE oid = to_regprocedure('public.indicadores_360_fuxico(timestamptz)')
\set ON_ERROR_STOP on
BEGIN;

INSERT INTO public.indicadores_360_chaves (nome, chave_hash)
VALUES ('teste_360', encode(extensions.digest('chave-teste-360', 'sha256'), 'hex'));

DO $$
DECLARE v_r jsonb; v_n int; v_def text; v_it jsonb; v_cod text;
BEGIN
  -- 1. sem cabecalho, ou com chave errada: 42501 (para o anon o PostgREST responde 401)
  FOR v_n IN 1..2 LOOP
    PERFORM set_config('request.headers', CASE v_n WHEN 1 THEN '' ELSE '{"x-indicadores-chave":"errada"}' END, true);
    BEGIN
      PERFORM public.indicadores_360_fuxico();
      RAISE EXCEPTION 'chave ausente ou invalida foi aceita (caso %)', v_n;
    EXCEPTION WHEN insufficient_privilege THEN NULL;
    END;
  END LOOP;

  -- 2. so a porta e chamavel de fora; o calculo e as funcoes de chave ficam fechados
  IF has_function_privilege('anon', 'public.indicadores_360_fuxico_calcular(timestamptz)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.indicadores_360_fuxico_calcular(timestamptz)', 'EXECUTE')
     OR has_function_privilege('anon', 'public.indicadores_360_versao(text)', 'EXECUTE')
     OR has_function_privilege('authenticated', 'public.indicadores_360_versao(text)', 'EXECUTE')
     OR has_function_privilege('anon', 'public.indicadores_360_chave_emitir(text)', 'EXECUTE')
     OR has_function_privilege('anon', 'public.indicadores_360_chave_revogar(text)', 'EXECUTE')
     OR NOT has_function_privilege('anon', 'public.indicadores_360_fuxico(timestamptz)', 'EXECUTE') THEN
    RAISE EXCEPTION 'permissoes da porta fora do esperado';
  END IF;

  -- 3. a tabela de chaves nao e legivel pelo usuario logado nem pelo visitante.
  --    O cadastro sai por uma visao mascarada, aberta so para authenticated e
  --    sem a coluna do hash.
  IF has_table_privilege('anon', 'public.indicadores_360_chaves', 'SELECT')
     OR has_table_privilege('authenticated', 'public.indicadores_360_chaves', 'SELECT') THEN
    RAISE EXCEPTION 'tabela de chaves legivel por anon/authenticated';
  END IF;

  IF has_table_privilege('anon', 'public.indicadores_360_chaves_publicas', 'SELECT') THEN
    RAISE EXCEPTION 'visao de chaves legivel pelo visitante';
  END IF;

  IF NOT has_table_privilege('authenticated', 'public.indicadores_360_chaves_publicas', 'SELECT') THEN
    RAISE EXCEPTION 'admin nao consegue ler o cadastro pela visao mascarada';
  END IF;

  IF EXISTS (SELECT 1 FROM information_schema.columns
              WHERE table_schema = 'public'
                AND table_name = 'indicadores_360_chaves_publicas'
                AND column_name = 'chave_hash') THEN
    RAISE EXCEPTION 'a visao publica carrega a coluna chave_hash';
  END IF;

  -- 4. envelope: hora com fuso certo, e nada antes da estreia
  PERFORM set_config('request.headers', '{"x-indicadores-chave":"chave-teste-360"}', true);
  v_r := public.indicadores_360_fuxico();
  -- o Promo 360 manda ?desde= a partir da segunda leitura: mesma resposta, nunca erro
  IF public.indicadores_360_fuxico(desde => now()) IS DISTINCT FROM v_r THEN
    RAISE EXCEPTION 'desde mudou a resposta';
  END IF;
  IF v_r->>'contrato_versao' IS DISTINCT FROM '1'
     OR v_r->>'fonte' IS DISTINCT FROM 'fuxico'
     OR v_r->>'data_de_estreia' IS DISTINCT FROM '2027-01-05' THEN
    RAISE EXCEPTION 'envelope errado: %', v_r - 'itens';
  END IF;
  IF (v_r->>'gerado_em') !~ '^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d-03:00$'
     OR abs(extract(epoch FROM (v_r->>'gerado_em')::timestamptz - now())) > 1
     OR v_r->>'sinal_de_vida' IS DISTINCT FROM v_r->>'gerado_em' THEN
    RAISE EXCEPTION 'hora fora do contrato: %', v_r->>'gerado_em';
  END IF;
  IF (now() AT TIME ZONE 'America/Sao_Paulo')::date < (v_r->>'data_de_estreia')::date
     AND jsonb_array_length(v_r->'itens') <> 0 THEN
    RAISE EXCEPTION 'entregou % itens antes da data de estreia', jsonb_array_length(v_r->'itens');
  END IF;

  -- 5. como se ja tivesse estreado: a mesma funcao de calculo com a data puxada para tras.
  --    A troca e cirurgica (so a condicao de corte): o envelope anuncia a estreia
  --    real e o teste confere isso logo abaixo, entao trocar tudo se autoinvalidaria.
  v_def := pg_get_functiondef('public.indicadores_360_fuxico_calcular(timestamptz)'::regprocedure);
  IF position('v_dia >= c_estreia' IN v_def) = 0 THEN RAISE EXCEPTION 'condicao de corte mudou: ajuste este teste'; END IF;
  EXECUTE replace(v_def, 'v_dia >= c_estreia', 'true');
  v_r := public.indicadores_360_fuxico();

  SELECT count(*) INTO v_n FROM jsonb_array_elements(v_r->'itens') e
   WHERE (e->>'referencia_abrir' IS NOT NULL
        AND e->>'referencia_abrir' !~ '^https://')
     OR jsonb_typeof(e#>'{recorte,setor}') <> 'null'
     OR jsonb_typeof(e#>'{recorte,empresa}') <> 'null'
     OR (e->>'n_amostra')::int = 0
     OR coalesce(e->>'unidade', '') = ''
     OR (e->>'codigo') !~ '^P[0-9]{2}\.(F[0-9]+\.I[0-9]{2}|E\.[0-9]{2})$'
     OR (e#>'{periodo,tipo}') IS NULL
     OR (e#>'{periodo,inicio}') IS NULL
     OR (e#>'{periodo,fim}') IS NULL;
  IF v_n > 0 THEN RAISE EXCEPTION '% item(ns) fora do contrato', v_n; END IF;

  -- periodo e endereco: fuso de Sao Paulo e dominio publicado
  SELECT count(*) INTO v_n FROM jsonb_array_elements(v_r->'itens') e
   WHERE (e#>>'{periodo,inicio}') !~ 'T00:00:00-03:00$'
      OR (e#>>'{periodo,fim}') !~ '-03:00$'
      OR e->>'referencia_abrir' IS DISTINCT FROM 'https://fuxico-v2.vercel.app/tracking';
  IF v_n > 0 THEN RAISE EXCEPTION '% item(ns) com periodo ou endereco errado', v_n; END IF;

  -- 6. um codigo aparece no maximo uma vez, e nenhum e-mail ou nome de pessoa sai na resposta
  SELECT count(*) INTO v_n FROM (
    SELECT e->>'codigo' c FROM jsonb_array_elements(v_r->'itens') e GROUP BY 1 HAVING count(*) > 1
  ) x;
  IF v_n > 0 THEN RAISE EXCEPTION '% codigo(s) duplicado(s) na resposta', v_n; END IF;

  IF v_r::text ~* '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}' THEN
    RAISE EXCEPTION 'a resposta carrega e-mail, que a secao 4 do contrato proibe';
  END IF;

  RAISE NOTICE 'porta indicadores-360 do fuxico: ok (% itens)', jsonb_array_length(v_r->'itens');
END $$;

-- 7. leitura por GET (PostgREST abre a transacao somente leitura): responde do mesmo jeito.
--    Fica por ultimo: dentro da transacao nao ha volta para leitura e escrita.
SET LOCAL transaction_read_only = on;
DO $$
BEGIN
  PERFORM set_config('request.headers', '{"x-indicadores-chave":"chave-teste-360"}', true);
  IF public.indicadores_360_fuxico()->>'fonte' IS DISTINCT FROM 'fuxico' THEN
    RAISE EXCEPTION 'porta nao respondeu em transacao somente leitura';
  END IF;
  RAISE NOTICE 'porta indicadores-360 do fuxico: leitura somente leitura ok';
END $$;

ROLLBACK;
