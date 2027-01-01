-- FUXICO - Versionamento de entidades: liga os triggers que faltavam
--
-- Contexto: as migrations 20241231000001 e 20251226_002 criaram a tabela
-- entity_versions, as policies e a funcao create_entity_version(), mas
-- NUNCA criaram um CREATE TRIGGER. Resultado em producao: tabela com 0 linhas,
-- 0 triggers e nenhuma referencia em src/. A funcao create_entity_version()
-- tambem nao existe no banco (a migration nunca foi aplicada).
-- Esta migration fecha o trabalho: corrige a funcao, cria um trigger generico
-- e o aplica nas entidades de negocio versionaveis, e fecha o furo de RLS
-- que permitia INSERT anonimo (policy com role public e WITH CHECK changed_by IS NULL).

-- ---------------------------------------------------------------------------
-- 1. Funcao de captura de versao
-- ---------------------------------------------------------------------------
-- Substitui a versao antiga (que nao existe no banco). Corrige tres defeitos:
--   * sem SET search_path em funcao SECURITY DEFINER (vetor de escalada);
--   * row_to_json(OLD) sem to_jsonb -> preserva o cast correto para JSONB;
--   * max(version_number)+1 sujeito a corrida -> usa advisory lock por entidade.
CREATE OR REPLACE FUNCTION public.create_entity_version()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $function$
DECLARE
  next_version INT;
  v_entity_id  UUID;
BEGIN
  -- Na exclusao ainda temos OLD; em INSERT/UPDATE o alvo e OLD (estado anterior).
  v_entity_id := OLD.id;

  -- Serializa a numeracao por entidade: dois updates simultaneos nao geram
  -- o mesmo version_number (a constraint unique_version falharia o segundo).
  PERFORM pg_advisory_xact_lock(hashtext(TG_TABLE_NAME || ':' || v_entity_id::text));

  SELECT COALESCE(MAX(version_number), 0) + 1
    INTO next_version
    FROM public.entity_versions
   WHERE entity_type = TG_TABLE_NAME
     AND entity_id   = v_entity_id;

  -- Loggi: o gatilho e SECURITY DEFINER e roda dentro da transacao do usuario.
  -- Duas gravacoes simultaneas na mesma entidade calculavam o mesmo
  -- version_number e a constraint unique_version derrubava a segunda gravacao
  -- (o UPDATE do usuario falhava por causa do historico). O advisory lock
  -- acima cobre o caminho normal; o ON CONFLICT fecha o resto (lock perdido,
  -- duas sessoes em bases diferentes, chamada manual). Historico duplicado e
  -- aceitavel; perder a gravacao do usuario nao e.
  INSERT INTO public.entity_versions (
    entity_type, entity_id, version_number, data, changed_by, change_summary
  ) VALUES (
    TG_TABLE_NAME,
    v_entity_id,
    next_version,
    to_jsonb(OLD),
    auth.uid(),
    'Auto-save antes de ' || lower(TG_OP)
  )
  ON CONFLICT (entity_type, entity_id, version_number) DO NOTHING;

  RETURN COALESCE(NEW, OLD);
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.create_entity_version() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.create_entity_version() FROM anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Triggers nas entidades versionaveis
-- ---------------------------------------------------------------------------
-- Entidades de negocio com id UUID cuja edicao precisa de historico e reverter.
-- Ficam de fora as tabelas que guardam credencial ou segredo (whatsapp_configs,
-- webhook_configs, mfa_settings, gmail_configurations): o snapshot e a linha
-- inteira em JSONB e um admin de qualquer organizacao leria o segredo.
-- Trigger de linha, AFTER, dispara em UPDATE e DELETE (o estado anterior e o
-- que interessa para auditoria e rollback). Sempre DROP + CREATE para a
-- migration ser idempotente.
DO $$
DECLARE
  t TEXT;
  tabelas TEXT[] := ARRAY[
    'crm_contacts',
    'crm_deals',
    'crm_lists',
    'campaigns',
    'email_templates',
    'email_sequences',
    'sequence_steps',
    'feature_flags',
    'saved_filters',
    'user_preferences',
    'alert_thresholds',
    'custom_domains',
    'whitelabel_config',
    'polls',
    'scheduled_reports',
    'tracked_documents'
  ];
BEGIN
  FOREACH t IN ARRAY tabelas LOOP
    IF EXISTS (
      SELECT 1 FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = t
         AND column_name = 'id' AND data_type = 'uuid'
    ) THEN
      EXECUTE format('DROP TRIGGER IF EXISTS trg_%1$s_entity_version ON public.%1$I', t);
      EXECUTE format(
        'CREATE TRIGGER trg_%1$s_entity_version
           AFTER UPDATE OR DELETE ON public.%1$I
           FOR EACH ROW EXECUTE FUNCTION public.create_entity_version()', t);
    END IF;
  END LOOP;
END;
$$;

-- ---------------------------------------------------------------------------
-- 3. Fecha o furo de RLS
-- ---------------------------------------------------------------------------
-- A policy "Users can insert versions" tinha role {public} e
-- WITH CHECK (auth.uid() = changed_by OR changed_by IS NULL): um anonimo
-- podia inserir linhas com changed_by NULL. Os triggers sao SECURITY DEFINER
-- e rodam como owner, portanto nao dependem desta policy para gravar.
-- Ser admin nao basta: o snapshot de outro tenant so e visivel quando o
-- registro de origem tambem esta visivel pela RLS de quem consulta.
CREATE OR REPLACE FUNCTION public.can_view_entity(p_type TEXT, p_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_existe BOOLEAN;
  v_tem_id_uuid BOOLEAN;
BEGIN
  IF to_regclass(format('public.%I', p_type)) IS NULL THEN
    RETURN FALSE;
  END IF;
  SELECT EXISTS (
    SELECT 1 FROM pg_attribute
     WHERE attrelid = format('public.%I', p_type)::regclass
       AND attname = 'id'
       AND atttypid = 'uuid'::regtype
       AND NOT attisdropped
  ) INTO v_tem_id_uuid;
  IF NOT COALESCE(v_tem_id_uuid, FALSE) THEN
    RETURN FALSE;
  END IF;
  EXECUTE format('SELECT EXISTS (SELECT 1 FROM public.%I WHERE id = $1)', p_type)
    INTO v_existe
    USING p_id;
  RETURN COALESCE(v_existe, FALSE);
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.can_view_entity(TEXT, UUID) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.can_view_entity(TEXT, UUID) FROM anon;
GRANT EXECUTE ON FUNCTION public.can_view_entity(TEXT, UUID) TO authenticated;

DROP POLICY IF EXISTS "Authenticated users can view versions" ON public.entity_versions;

-- Quem gravou a versao ve a propria linha. Admin so ve a versao de registro
-- que a RLS de origem deixa ver: entidade sem tabela public com coluna id
-- (ex.: logs) ou de outro tenant fica fora. Em falha da consulta a origem,
-- a funcao fecha o acesso em vez de propagar erro.
CREATE OR REPLACE FUNCTION public.entity_version_visivel(p_tipo TEXT, p_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_oid oid;
  v_tem_id BOOLEAN := FALSE;
  v_existe BOOLEAN := FALSE;
BEGIN
  IF p_tipo IS NULL THEN
    RETURN FALSE;
  END IF;
  v_oid := to_regclass(format('public.%I', p_tipo))::oid;
  IF v_oid IS NULL THEN
    RETURN FALSE;
  END IF;
  SELECT TRUE INTO v_tem_id
    FROM pg_attribute
   WHERE attrelid = v_oid
     AND attname = 'id'
     AND NOT attisdropped
   LIMIT 1;
  IF NOT COALESCE(v_tem_id, FALSE) THEN
    RETURN FALSE;
  END IF;
  EXECUTE format('SELECT EXISTS (SELECT 1 FROM public.%I WHERE id = $1)', p_tipo)
    INTO v_existe
    USING p_id;
  RETURN COALESCE(v_existe, FALSE);
EXCEPTION WHEN others THEN
  RETURN FALSE;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.entity_version_visivel(TEXT, UUID) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.entity_version_visivel(TEXT, UUID) FROM anon;
GRANT EXECUTE ON FUNCTION public.entity_version_visivel(TEXT, UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.can_view_entity(p_type TEXT, p_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $function$
  SELECT public.entity_version_visivel(p_type, p_id);
$function$;

GRANT EXECUTE ON FUNCTION public.can_view_entity(TEXT, UUID) TO authenticated;

CREATE POLICY "Authenticated users can view versions"
  ON public.entity_versions FOR SELECT TO authenticated
  USING (
    changed_by = auth.uid()
    OR (
      public.has_role(auth.uid(), 'admin'::public.app_role)
      AND public.entity_version_visivel(entity_type, entity_id)
    )
  );

-- Ninguem grava historico pela API: o gatilho grava como dono. Com INSERT
-- aberto a qualquer logado, uma linha forjada com version_number no topo do
-- integer travava todo UPDATE/DELETE do registro, e um admin podia restaurar
-- snapshot falso como se fosse historico real.
DROP POLICY IF EXISTS "Users can insert versions" ON public.entity_versions;
DROP POLICY IF EXISTS "Users can create versions" ON public.entity_versions;
DROP POLICY IF EXISTS "Authenticated users can insert own versions" ON public.entity_versions;

REVOKE INSERT, UPDATE, DELETE ON public.entity_versions FROM anon, authenticated;

-- ---------------------------------------------------------------------------
-- 4. Indice para buscar a ultima versao de uma entidade
-- ---------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_versions_entity_version_desc
  ON public.entity_versions(entity_type, entity_id, version_number DESC);

-- ---------------------------------------------------------------------------
-- 5. Restaurar uma versao anterior
-- ---------------------------------------------------------------------------
-- Copia o snapshot para a tabela viva. Restrito a admin: reverter um registro
-- de negocio e acao privilegiada. SECURITY INVOKER de proposito: quem executa
-- deve passar pela RLS da tabela destino.
CREATE OR REPLACE FUNCTION public.restore_entity_version(p_version_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $function$
DECLARE
  v_row      public.entity_versions;
  v_payload  JSONB;
  v_sql      TEXT;
  v_sets     TEXT;
  v_linhas   BIGINT;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Apenas administradores podem restaurar versoes'
      USING ERRCODE = 'insufficient_privilege';
  END IF;

  SELECT * INTO v_row FROM public.entity_versions WHERE id = p_version_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Versao % nao encontrada', p_version_id USING ERRCODE = 'no_data_found';
  END IF;

  IF to_regclass(format('public.%I', v_row.entity_type)) IS NULL THEN
    RAISE EXCEPTION 'Tabela % nao existe', v_row.entity_type USING ERRCODE = 'undefined_table';
  END IF;

  -- Sem esta guarda um snapshot gravado para qualquer tabela de public com id
  -- era restaurado com o privilegio de admin.
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
     WHERE tgrelid = to_regclass(format('public.%I', v_row.entity_type))
       AND tgname  = format('trg_%s_entity_version', v_row.entity_type)
       AND NOT tgisinternal
  ) THEN
    RAISE EXCEPTION 'Tabela % nao tem versionamento habilitado', v_row.entity_type
      USING ERRCODE = 'invalid_parameter_value';
  END IF;

  -- Cast explicito para jsonb: o operador ->> e ambiguo (json x jsonb).
  v_payload := to_jsonb(v_row.data) - 'id';

  -- Nomes de tabela e coluna vem do banco (pg_attribute), nunca do snapshot:
  -- identifica exatamente as colunas que o JSON tem e devolve os valores ja no
  -- tipo real da coluna. O filtro por tipo antigo descartava uuid/jsonb em
  -- silencio (registro ficava metade versao antiga, metade atual) e quebrava
  -- coluna de array ('["a"]'::text[] nao e literal valido).
  SELECT string_agg(format('%1$I = r.%1$I', att.attname), ', ' ORDER BY att.attnum)
    INTO v_sets
    FROM pg_attribute att
   WHERE att.attrelid = format('public.%I', v_row.entity_type)::regclass
     AND att.attnum   > 0
     AND NOT att.attisdropped
     AND att.attgenerated = ''
     AND att.attidentity <> 'a'
     AND att.attname <> 'id'
     AND v_payload ? att.attname::text;

  IF v_sets IS NULL THEN
    RAISE EXCEPTION 'Snapshot sem campos restauraveis';
  END IF;

  v_sql := format(
    'UPDATE public.%1$I AS t SET %2$s FROM jsonb_populate_record(NULL::public.%1$I, $1) AS r WHERE t.id = $2',
    v_row.entity_type, v_sets);
  EXECUTE v_sql USING v_payload, v_row.entity_id;

  -- Loggi: a funcao e SECURITY INVOKER, entao a RLS da tabela destino pode
  -- filtrar a linha. Sem esta conferencia um admin devolvia "restaurado" para
  -- registro de outra organizacao sem ter alterado nada. Zero linha alterada
  -- agora e erro explicito, nunca sucesso silencioso.
  GET DIAGNOSTICS v_linhas = ROW_COUNT;
  IF v_linhas = 0 THEN
    RAISE EXCEPTION
      'Nada restaurado: registro % de % nao existe ou nao esta acessivel para este usuario',
      v_row.entity_id, v_row.entity_type
      USING ERRCODE = 'no_data_found';
  END IF;

  RETURN jsonb_build_object(
    'entity_type', v_row.entity_type,
    'entity_id',   v_row.entity_id,
    'version_number', v_row.version_number
  );
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.restore_entity_version(UUID) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.restore_entity_version(UUID) FROM anon;
GRANT EXECUTE ON FUNCTION public.restore_entity_version(UUID) TO authenticated;