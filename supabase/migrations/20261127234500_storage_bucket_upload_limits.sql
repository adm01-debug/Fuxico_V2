-- V12.1 do OWASP-ASVS-L2-CHECKLIST: os buckets de storage estavam sem file_size_limit e sem
-- allowed_mime_types (todos os 3 com NULL). Qualquer authenticated podia subir arquivo de tamanho
-- arbitrario e tipo arbitrario em tracked-documents.
--
-- Limites aplicados em producao em 28/11/2026:
--   tracked-documents: 20 MB, so PDF/PNG/JPEG/WebP (o produto processa documento e imagem)
--   cold-archive:      20 MB (arquivo frio de e-mail, nao tem upload de usuario)
--   dsar-exports:       5 MB (export LGPD gerado pelo sistema)

UPDATE storage.buckets
   SET file_size_limit    = 20971520,
       allowed_mime_types = ARRAY['application/pdf', 'image/png', 'image/jpeg', 'image/webp']
 WHERE id = 'tracked-documents';

UPDATE storage.buckets
   SET file_size_limit = 20971520
 WHERE id = 'cold-archive';

UPDATE storage.buckets
   SET file_size_limit = 5242880
 WHERE id = 'dsar-exports';