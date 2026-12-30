-- ---------------------------------------------------------------------------
-- 4. Administracao da chave: emitir, revogar e ver a versao do contrato.
--    Emitir e revogar sao so para administrador (ou service_role, que executa
--    como dono do banco). A versao e interna.
-- ---------------------------------------------------------------------------

-- Emite uma chave nova. Devolve a chave em claro UMA vez; o banco guarda so o
-- sha256. A chave tem 32 bytes sorteados pelo proprio banco.
CREATE OR REPLACE FUNCTION public.indicadores_360_chave_emitir(
  p_nome text
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $fn$
DECLARE
  v_chave text;
BEGIN
  -- Sem sessao (visitante, ou o gateway chamando com apikey so) nao emite:
  -- auth.uid() nulo nao pode virar passe livre.
  IF auth.uid() IS NULL
     OR NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'apenas administrador emite chave de indicadores'
      USING ERRCODE = '42501';
  END IF;

  IF p_nome IS NULL OR length(btrim(p_nome)) = 0 THEN
    RAISE EXCEPTION 'informe um nome para a chave'
      USING ERRCODE = '22023';
  END IF;

  v_chave := replace(gen_random_uuid()::text, '-', '')
             || replace(gen_random_uuid()::text, '-', '');

  INSERT INTO public.indicadores_360_chaves (nome, chave_hash)
  VALUES (btrim(p_nome), encode(extensions.digest(v_chave, 'sha256'), 'hex'));

  RETURN v_chave;
END
$fn$;

COMMENT ON FUNCTION public.indicadores_360_chave_emitir(text) IS
  'Emite uma chave de indicadores e devolve em claro uma unica vez. So administrador.';

REVOKE ALL ON FUNCTION public.indicadores_360_chave_emitir(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.indicadores_360_chave_emitir(text) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.indicadores_360_chave_emitir(text) TO authenticated, service_role;

-- Revoga sem apagar: o historico de quem usou continua de pe.
CREATE OR REPLACE FUNCTION public.indicadores_360_chave_revogar(
  p_nome text
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $fn$
DECLARE
  v_afetadas int;
BEGIN
  IF auth.uid() IS NULL
     OR NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'apenas administrador revoga chave de indicadores'
      USING ERRCODE = '42501';
  END IF;

  UPDATE public.indicadores_360_chaves
     SET ativo       = false,
         revogado_em = coalesce(revogado_em, now())
   WHERE lower(nome) = lower(btrim(coalesce(p_nome, '')))
     AND ativo;

  GET DIAGNOSTICS v_afetadas = ROW_COUNT;
  RETURN v_afetadas > 0;
END
$fn$;

COMMENT ON FUNCTION public.indicadores_360_chave_revogar(text) IS
  'Revoga uma chave de indicadores pelo nome, sem apagar a linha. So administrador.';

REVOKE ALL ON FUNCTION public.indicadores_360_chave_revogar(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.indicadores_360_chave_revogar(text) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.indicadores_360_chave_revogar(text) TO authenticated, service_role;

-- Versao do contrato que esta porta fala. Interna.
CREATE OR REPLACE FUNCTION public.indicadores_360_versao(
  p_fonte text DEFAULT 'fuxico'
)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $fn$
  SELECT CASE
           WHEN lower(btrim(coalesce(p_fonte, ''))) = 'fuxico' THEN '1'
           ELSE NULL
         END;
$fn$;

COMMENT ON FUNCTION public.indicadores_360_versao(text) IS
  'Versao do contrato indicadores-360 servida por esta porta. Interna.';

REVOKE ALL ON FUNCTION public.indicadores_360_versao(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.indicadores_360_versao(text) FROM anon, authenticated;
GRANT EXECUTE ON FUNCTION public.indicadores_360_versao(text) TO service_role;
