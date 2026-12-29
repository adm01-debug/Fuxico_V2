-- Feature 10/27: CRM Nativo — substituto do Bitrix24
--
-- Contexto: o PR #172 removeu a integração Bitrix24 (painel, hooks e edge function)
-- sem entregar o substituto. Esta migration consolida o CRM nativo que estava
-- apenas planejado em `20251223_010_native_crm.sql` (nunca aplicada), corrigindo as
-- lacunas daquele rascunho:
--   * `updated_at` + trigger (o rascunho não tinha)
--   * `GRANT` para `authenticated` (o rascunho não tinha)
--   * policies com `WITH CHECK` (o rascunho tinha só `USING`, o que permite write)
--   * tabela de negócios (`crm_deals`) — o Bitrix24 tinha negócios/funil
--   * tabela de atividades (`crm_activities`) — o Bitrix24 tinha atividades
--   * tabela de configuração (`crm_settings`) — substitui `bitrix24_config`
--
-- Idempotente: pode rodar sobre um banco que já tenha o rascunho parcial.

-- =============================================================================
-- 1. CONTATOS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.crm_contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT,
  company TEXT,
  phone TEXT,
  source TEXT NOT NULL DEFAULT 'manual',
  tags TEXT[] NOT NULL DEFAULT '{}',
  notes TEXT NOT NULL DEFAULT '',
  list_ids UUID[] NOT NULL DEFAULT '{}',
  last_contacted TIMESTAMPTZ,
  emails_sent INTEGER NOT NULL DEFAULT 0,
  emails_opened INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT crm_contacts_email_not_blank CHECK (length(btrim(email)) > 0),
  CONSTRAINT crm_contacts_email_lowercase CHECK (email = lower(btrim(email))),
  CONSTRAINT crm_contacts_email_unique UNIQUE (user_id, email)
);

-- Tabela pré-existente (rascunho 20251223_010): completar colunas faltantes.
ALTER TABLE public.crm_contacts ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'manual';
ALTER TABLE public.crm_contacts ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_crm_contacts_user ON public.crm_contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_crm_contacts_email ON public.crm_contacts(email);
CREATE INDEX IF NOT EXISTS idx_crm_contacts_user_updated ON public.crm_contacts(user_id, updated_at DESC);

-- =============================================================================
-- 2. LISTAS
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.crm_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  contact_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT crm_lists_name_not_blank CHECK (length(btrim(name)) > 0)
);

ALTER TABLE public.crm_lists ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_crm_lists_user ON public.crm_lists(user_id);

-- =============================================================================
-- 3. NEGÓCIOS (substitui "deals" do Bitrix24)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.crm_deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  contact_id UUID REFERENCES public.crm_contacts(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  stage TEXT NOT NULL DEFAULT 'NEW',
  value NUMERIC(14, 2),
  currency TEXT NOT NULL DEFAULT 'BRL',
  source TEXT,
  notes TEXT NOT NULL DEFAULT '',
  closed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT crm_deals_title_not_blank CHECK (length(btrim(title)) > 0),
  CONSTRAINT crm_deals_stage_valid CHECK (
    stage IN ('NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'WON', 'LOST')
  ),
  CONSTRAINT crm_deals_value_non_negative CHECK (value IS NULL OR value >= 0)
);

CREATE INDEX IF NOT EXISTS idx_crm_deals_user ON public.crm_deals(user_id);
CREATE INDEX IF NOT EXISTS idx_crm_deals_user_stage ON public.crm_deals(user_id, stage);
CREATE INDEX IF NOT EXISTS idx_crm_deals_contact ON public.crm_deals(contact_id);
CREATE INDEX IF NOT EXISTS idx_crm_deals_user_created ON public.crm_deals(user_id, created_at DESC);

-- =============================================================================
-- 4. ATIVIDADES (substitui "activities" do Bitrix24)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.crm_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  contact_id UUID REFERENCES public.crm_contacts(id) ON DELETE CASCADE,
  contact_email TEXT,
  type TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  tracking_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT crm_activities_type_valid CHECK (
    type IN ('email_open', 'link_click', 'document_view', 'email_sent', 'note', 'deal_stage')
  )
);

CREATE INDEX IF NOT EXISTS idx_crm_activities_user_created
  ON public.crm_activities(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_crm_activities_contact
  ON public.crm_activities(contact_id);
CREATE INDEX IF NOT EXISTS idx_crm_activities_tracking
  ON public.crm_activities(tracking_id) WHERE tracking_id IS NOT NULL;

-- =============================================================================
-- 5. CONFIGURAÇÃO (substitui bitrix24_config)
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.crm_settings (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  auto_sync_contacts BOOLEAN NOT NULL DEFAULT TRUE,
  auto_register_activities BOOLEAN NOT NULL DEFAULT TRUE,
  auto_create_deals BOOLEAN NOT NULL DEFAULT FALSE,
  send_notifications BOOLEAN NOT NULL DEFAULT TRUE,
  default_deal_stage TEXT NOT NULL DEFAULT 'NEW',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT crm_settings_deal_stage_valid CHECK (
    default_deal_stage IN ('NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'WON', 'LOST')
  )
);

-- =============================================================================
-- 6. TRIGGER updated_at
-- =============================================================================
DROP TRIGGER IF EXISTS set_crm_contacts_updated_at ON public.crm_contacts;
CREATE TRIGGER set_crm_contacts_updated_at
  BEFORE UPDATE ON public.crm_contacts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS set_crm_lists_updated_at ON public.crm_lists;
CREATE TRIGGER set_crm_lists_updated_at
  BEFORE UPDATE ON public.crm_lists
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS set_crm_deals_updated_at ON public.crm_deals;
CREATE TRIGGER set_crm_deals_updated_at
  BEFORE UPDATE ON public.crm_deals
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS set_crm_settings_updated_at ON public.crm_settings;
CREATE TRIGGER set_crm_settings_updated_at
  BEFORE UPDATE ON public.crm_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================================================
-- 7. RLS + policies (USING e WITH CHECK — o rascunho só tinha USING)
-- =============================================================================
ALTER TABLE public.crm_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.crm_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users manage own contacts" ON public.crm_contacts;
CREATE POLICY "Users manage own contacts" ON public.crm_contacts
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own lists" ON public.crm_lists;
CREATE POLICY "Users manage own lists" ON public.crm_lists
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own deals" ON public.crm_deals;
CREATE POLICY "Users manage own deals" ON public.crm_deals
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own activities" ON public.crm_activities;
CREATE POLICY "Users manage own activities" ON public.crm_activities
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users manage own crm settings" ON public.crm_settings;
CREATE POLICY "Users manage own crm settings" ON public.crm_settings
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- =============================================================================
-- 8. GRANTs (o rascunho não tinha — sem isso o PostgREST não enxerga as tabelas)
-- =============================================================================
GRANT SELECT, INSERT, UPDATE, DELETE ON public.crm_contacts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.crm_lists TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.crm_deals TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.crm_activities TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.crm_settings TO authenticated;

GRANT ALL ON public.crm_contacts TO service_role;
GRANT ALL ON public.crm_lists TO service_role;
GRANT ALL ON public.crm_deals TO service_role;
GRANT ALL ON public.crm_activities TO service_role;
GRANT ALL ON public.crm_settings TO service_role;

-- =============================================================================
-- 9. RPCs do CRM (upsert de contato, criação de negócio e registro de atividade)
--    SECURITY INVOKER: passam pelas policies de RLS como o próprio usuário.
-- =============================================================================

-- Upsert de contato por e-mail. Retorna a linha e se era novo.
CREATE OR REPLACE FUNCTION public.crm_upsert_contact(
  p_email TEXT,
  p_name TEXT DEFAULT NULL,
  p_phone TEXT DEFAULT NULL,
  p_company TEXT DEFAULT NULL,
  p_source TEXT DEFAULT NULL
)
RETURNS TABLE (id UUID, is_new BOOLEAN)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_email TEXT := lower(btrim(p_email));
  v_id UUID;
  v_inserted BOOLEAN := FALSE;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '28000';
  END IF;
  IF v_email IS NULL OR v_email = '' THEN
    RAISE EXCEPTION 'email is required' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.crm_contacts AS c (user_id, email, name, phone, company, source)
  VALUES (v_user, v_email, p_name, p_phone, p_company, COALESCE(p_source, 'manual'))
  ON CONFLICT (user_id, email) DO NOTHING
  RETURNING c.id INTO v_id;

  IF v_id IS NULL THEN
    UPDATE public.crm_contacts AS c
       SET name = COALESCE(NULLIF(btrim(p_name), ''), c.name),
           phone = COALESCE(NULLIF(btrim(p_phone), ''), c.phone),
           company = COALESCE(NULLIF(btrim(p_company), ''), c.company),
           updated_at = NOW()
     WHERE c.user_id = v_user AND c.email = v_email
     RETURNING c.id INTO v_id;
  ELSE
    v_inserted := TRUE;
  END IF;

  RETURN QUERY SELECT v_id, v_inserted;
END;
$$;

-- Cria negócio; se p_email for informado, garante o contato antes.
CREATE OR REPLACE FUNCTION public.crm_create_deal(
  p_title TEXT,
  p_email TEXT DEFAULT NULL,
  p_value NUMERIC DEFAULT NULL,
  p_source TEXT DEFAULT NULL,
  p_stage TEXT DEFAULT NULL
)
RETURNS TABLE (id UUID, is_new BOOLEAN)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_contact UUID;
  v_id UUID;
  v_stage TEXT := COALESCE(NULLIF(btrim(p_stage), ''), 'NEW');
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '28000';
  END IF;
  IF p_title IS NULL OR btrim(p_title) = '' THEN
    RAISE EXCEPTION 'title is required' USING ERRCODE = '22023';
  END IF;

  IF p_email IS NOT NULL AND btrim(p_email) <> '' THEN
    SELECT c.id INTO v_contact
      FROM public.crm_contacts c
     WHERE c.user_id = v_user AND c.email = lower(btrim(p_email));
  END IF;

  INSERT INTO public.crm_deals (user_id, contact_id, title, stage, value, source)
  VALUES (v_user, v_contact, btrim(p_title), v_stage, p_value, p_source)
  RETURNING crm_deals.id INTO v_id;

  RETURN QUERY SELECT v_id, TRUE;
END;
$$;

-- Registra atividade e incrementa contadores do contato.
CREATE OR REPLACE FUNCTION public.crm_register_activity(
  p_type TEXT,
  p_subject TEXT,
  p_email TEXT DEFAULT NULL,
  p_tracking_id UUID DEFAULT NULL,
  p_description TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_email TEXT := lower(btrim(COALESCE(p_email, '')));
  v_contact UUID;
  v_id UUID;
BEGIN
  IF v_user IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '28000';
  END IF;

  IF v_email <> '' THEN
    SELECT c.id INTO v_contact
      FROM public.crm_contacts c
     WHERE c.user_id = v_user AND c.email = v_email;
  END IF;

  INSERT INTO public.crm_activities (
    user_id, contact_id, contact_email, type, subject, description, tracking_id
  )
  VALUES (
    v_user, v_contact, NULLIF(v_email, ''), p_type, p_subject,
    COALESCE(p_description, ''), p_tracking_id
  )
  RETURNING crm_activities.id INTO v_id;

  IF v_contact IS NOT NULL THEN
    UPDATE public.crm_contacts c
       SET last_contacted = NOW(),
           emails_sent = c.emails_sent + CASE WHEN p_type = 'email_sent' THEN 1 ELSE 0 END,
           emails_opened = c.emails_opened + CASE WHEN p_type = 'email_open' THEN 1 ELSE 0 END,
           updated_at = NOW()
     WHERE c.id = v_contact;
  END IF;

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.crm_upsert_contact(TEXT, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.crm_create_deal(TEXT, TEXT, NUMERIC, TEXT, TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.crm_register_activity(TEXT, TEXT, TEXT, UUID, TEXT) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.crm_upsert_contact(TEXT, TEXT, TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.crm_create_deal(TEXT, TEXT, NUMERIC, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.crm_register_activity(TEXT, TEXT, TEXT, UUID, TEXT) TO authenticated;

COMMENT ON TABLE public.crm_contacts IS 'CRM nativo — contatos do usuário (substitui Bitrix24)';
COMMENT ON TABLE public.crm_lists IS 'CRM nativo — listas de contatos';
COMMENT ON TABLE public.crm_deals IS 'CRM nativo — negócios/funil (substitui deals do Bitrix24)';
COMMENT ON TABLE public.crm_activities IS 'CRM nativo — atividades (substitui activities do Bitrix24)';
COMMENT ON TABLE public.crm_settings IS 'CRM nativo — configuração de automações por usuário (substitui bitrix24_config)';
