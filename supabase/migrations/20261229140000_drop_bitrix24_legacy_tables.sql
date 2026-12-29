-- Remove as últimas tabelas legadas do Bitrix24.
--
-- Substituídas pelo CRM nativo (20261229120000_native_crm_complete.sql):
--   bitrix24_config      -> crm_settings
--   bitrix24_sync_logs   -> crm_activities
--
-- Verificado em produção antes deste drop:
--   bitrix24_config    = 0 linhas
--   bitrix24_sync_logs = 0 linhas
--   nenhuma função, view ou FK externa aponta para elas
--   nenhum arquivo em src/ consulta essas tabelas (auditoria 29/12/2026)

DROP TABLE IF EXISTS public.bitrix24_sync_logs CASCADE;
DROP TABLE IF EXISTS public.bitrix24_config CASCADE;
