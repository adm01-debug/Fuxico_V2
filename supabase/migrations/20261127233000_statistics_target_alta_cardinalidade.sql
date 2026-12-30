-- Onda 7 do DATABASE_EXCELLENCE_10_10.md: a parte de statistics target nunca foi aplicada
-- (attstattarget = null, padrao 100). Os indices BRIN citados no mesmo documento tambem nao
-- existem, mas NAO sao recriados aqui: cada particao mensal e pequena, e BRIN so compensa em
-- tabela grande append-only na mesma particao. O ganho seria nulo.
--
-- Statistics target elevado tem efeito real: em joins do dashboard o planner amostra mais
-- valores e escolhe plano melhor. Custo: um pouco mais de tempo de ANALYZE.

ALTER TABLE public.tracked_emails      ALTER COLUMN tracking_id     SET STATISTICS 500;
ALTER TABLE public.tracked_emails      ALTER COLUMN user_id         SET STATISTICS 500;
ALTER TABLE public.tracked_emails      ALTER COLUMN recipient_email SET STATISTICS 500;
ALTER TABLE public.sequence_enrollments ALTER COLUMN sequence_id    SET STATISTICS 500;
ALTER TABLE public.sequence_enrollments ALTER COLUMN user_id        SET STATISTICS 500;
ALTER TABLE public.campaigns           ALTER COLUMN user_id         SET STATISTICS 500;
ALTER TABLE public.email_sequences     ALTER COLUMN user_id         SET STATISTICS 500;
ALTER TABLE public.contact_scores      ALTER COLUMN user_id         SET STATISTICS 500;
ALTER TABLE public.domain_reputation   ALTER COLUMN user_id         SET STATISTICS 500;

ANALYZE public.tracked_emails;
ANALYZE public.sequence_enrollments;
ANALYZE public.campaigns;
ANALYZE public.email_sequences;
ANALYZE public.contact_scores;
ANALYZE public.domain_reputation;
