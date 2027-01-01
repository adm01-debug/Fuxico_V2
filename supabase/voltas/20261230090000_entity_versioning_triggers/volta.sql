-- Volta da migration 20261230090000_entity_versioning_triggers.sql
-- Desfaz o versionamento automatico: remove os gatilhos, as funcoes
-- create_entity_version / restore_entity_version / can_view_entity, o indice novo e devolve a
-- policy de INSERT original (role public, WITH CHECK auth.uid() = changed_by
-- OR changed_by IS NULL), que existia em 20241231000001_entity_versions.sql,
-- e a policy de leitura de 20261125224500_security_hardening_anon_pii_e_execute.
-- can_view_entity e entity_version_visivel saem depois de recriar a policy antiga.
-- Nao apaga dado: as linhas ja gravadas em entity_versions continuam la.
\set ON_ERROR_STOP on
BEGIN;

DROP TRIGGER IF EXISTS trg_alert_thresholds_entity_version ON public.alert_thresholds;
DROP TRIGGER IF EXISTS trg_campaigns_entity_version ON public.campaigns;
DROP TRIGGER IF EXISTS trg_crm_contacts_entity_version ON public.crm_contacts;
DROP TRIGGER IF EXISTS trg_crm_deals_entity_version ON public.crm_deals;
DROP TRIGGER IF EXISTS trg_crm_lists_entity_version ON public.crm_lists;
DROP TRIGGER IF EXISTS trg_custom_domains_entity_version ON public.custom_domains;
DROP TRIGGER IF EXISTS trg_email_sequences_entity_version ON public.email_sequences;
DROP TRIGGER IF EXISTS trg_email_templates_entity_version ON public.email_templates;
DROP TRIGGER IF EXISTS trg_feature_flags_entity_version ON public.feature_flags;
DROP TRIGGER IF EXISTS trg_gmail_configurations_entity_version ON public.gmail_configurations;
DROP TRIGGER IF EXISTS trg_mfa_settings_entity_version ON public.mfa_settings;
DROP TRIGGER IF EXISTS trg_polls_entity_version ON public.polls;
DROP TRIGGER IF EXISTS trg_saved_filters_entity_version ON public.saved_filters;
DROP TRIGGER IF EXISTS trg_scheduled_reports_entity_version ON public.scheduled_reports;
DROP TRIGGER IF EXISTS trg_sequence_steps_entity_version ON public.sequence_steps;
DROP TRIGGER IF EXISTS trg_tracked_documents_entity_version ON public.tracked_documents;
DROP TRIGGER IF EXISTS trg_user_preferences_entity_version ON public.user_preferences;
DROP TRIGGER IF EXISTS trg_webhook_configs_entity_version ON public.webhook_configs;
DROP TRIGGER IF EXISTS trg_whatsapp_configs_entity_version ON public.whatsapp_configs;
DROP TRIGGER IF EXISTS trg_whitelabel_config_entity_version ON public.whitelabel_config;

DROP POLICY IF EXISTS "Authenticated users can insert own versions" ON public.entity_versions;
DROP POLICY IF EXISTS "Authenticated users can view versions" ON public.entity_versions;
CREATE POLICY "Users can insert versions" ON public.entity_versions
  AS PERMISSIVE FOR INSERT TO public
  WITH CHECK ((auth.uid() = changed_by) OR (changed_by IS NULL));
-- A policy original de leitura (20261125224500_security_hardening_anon_pii_e_execute)
-- volta DEPOIS de apagar a funcao que ela usa.
DROP FUNCTION IF EXISTS public.restore_entity_version(uuid);

DROP FUNCTION IF EXISTS public.create_entity_version();
DROP FUNCTION IF EXISTS public.can_view_entity(text, uuid);
DROP FUNCTION IF EXISTS public.entity_version_visivel(text, uuid);

-- Devolve os privilegios de tabela que existiam antes (Supabase concede a
-- anon/authenticated por padrao em public).
GRANT INSERT, UPDATE, DELETE ON public.entity_versions TO anon, authenticated;

CREATE POLICY "Authenticated users can view versions" ON public.entity_versions
  FOR SELECT TO authenticated
  USING (((changed_by = auth.uid()) OR public.has_role(auth.uid(), 'admin'::public.app_role)));

DROP INDEX IF EXISTS public.idx_versions_entity_version_desc;

COMMIT;