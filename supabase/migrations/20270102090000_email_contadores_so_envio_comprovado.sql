-- E660: contadores de "enviado" so contam envio comprovado.
--
-- Causa: total_emails_sent (pontuacao do contato) e total_sent (entregabilidade)
-- contavam toda linha de tracked_emails, inclusive a pendente, que nunca saiu.
-- Conta so: estado gravado depois do envio (sent, delivered, bounced) ou aberta.
--
-- So troca o corpo de duas funcoes (um filtro em cada). Nao altera dado, tabela
-- nem permissao. Desfazer: supabase/voltas/20270102090000_email_contadores_so_envio_comprovado/volta.sql.

CREATE OR REPLACE FUNCTION public.calculate_domain_deliverability(p_user_id uuid)
 RETURNS TABLE(domain text, total_sent bigint, total_delivered bigint, total_bounced bigint, total_opened bigint, bounce_rate numeric, open_rate numeric, delivery_rate numeric, reputation_score integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_user_id THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
  WITH domain_stats AS (
    SELECT LOWER(SPLIT_PART(te.sender_email,'@',2)) AS sender_domain,
      COUNT(*)::bigint AS sent,
      COUNT(*) FILTER (WHERE te.delivery_status='delivered' OR te.delivery_status='sent')::bigint AS delivered,
      COUNT(*) FILTER (WHERE te.delivery_status='bounced')::bigint AS bounced,
      COALESCE(SUM(esm.open_count),0)::bigint AS opened
    FROM tracked_emails te
    LEFT JOIN email_stats_mv esm ON te.tracking_id=esm.tracking_id
    WHERE te.user_id=p_user_id AND te.sender_email IS NOT NULL
      AND (te.delivery_status IN ('sent','delivered','bounced') OR COALESCE(esm.open_count,0) > 0)
    GROUP BY LOWER(SPLIT_PART(te.sender_email,'@',2))
  )
  SELECT ds.sender_domain, ds.sent, ds.delivered, ds.bounced, ds.opened,
    CASE WHEN ds.sent>0 THEN ROUND((ds.bounced::numeric/ds.sent)*100,2) ELSE 0 END,
    CASE WHEN ds.delivered>0 THEN ROUND((ds.opened::numeric/ds.delivered)*100,2) ELSE 0 END,
    CASE WHEN ds.sent>0 THEN ROUND((ds.delivered::numeric/ds.sent)*100,2) ELSE 0 END,
    CASE WHEN ds.sent=0 THEN 50 ELSE GREATEST(0, LEAST(100,
      50 + (CASE WHEN ds.sent>0 THEN ((ds.delivered::numeric/ds.sent)*25) ELSE 0 END)
         + (CASE WHEN ds.delivered>0 THEN ((ds.opened::numeric/ds.delivered)*15) ELSE 0 END)
         - (CASE WHEN ds.sent>0 THEN ((ds.bounced::numeric/ds.sent)*40) ELSE 0 END)
    ))::integer END
  FROM domain_stats ds WHERE ds.sender_domain IS NOT NULL AND ds.sender_domain<>''
  ORDER BY ds.sent DESC;
END; $function$;

CREATE OR REPLACE FUNCTION public.update_contact_score(p_user_id uuid, p_email text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_total_emails INTEGER;
  v_total_opens INTEGER;
  v_total_clicks INTEGER;
  v_total_bounces INTEGER;
  v_unique_opens INTEGER;
  v_first_interaction TIMESTAMP WITH TIME ZONE;
  v_last_interaction TIMESTAMP WITH TIME ZONE;
  v_score INTEGER;
  v_level TEXT;
BEGIN
  IF NOT public.is_service_context()
     AND (auth.uid() IS NULL OR auth.uid() <> p_user_id) THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;

  SELECT
    COUNT(*),
    COALESCE(SUM(esm.open_count), 0),
    COALESCE(SUM(esm.click_count), 0),
    COUNT(*) FILTER (WHERE esm.delivery_status = 'bounced'),
    COUNT(*) FILTER (WHERE esm.open_count > 0),
    MIN(esm.created_at),
    MAX(GREATEST(esm.last_opened_at, esm.created_at))
  INTO
    v_total_emails, v_total_opens, v_total_clicks,
    v_total_bounces, v_unique_opens, v_first_interaction, v_last_interaction
  FROM email_stats_mv esm
  WHERE esm.user_id = p_user_id AND esm.recipient_email = p_email
    AND (esm.delivery_status IN ('sent','delivered','bounced') OR COALESCE(esm.open_count,0) > 0);

  v_score := 0;

  IF v_total_emails > 0 THEN
    v_score := v_score + LEAST(40, (v_unique_opens::FLOAT / v_total_emails) * 40);
    v_score := v_score + LEAST(40, (v_total_clicks::FLOAT / GREATEST(v_total_opens, 1)) * 40);
    IF v_last_interaction IS NOT NULL THEN
      v_score := v_score + GREATEST(0, 20 - EXTRACT(DAY FROM (now() - v_last_interaction)));
    END IF;
  END IF;

  v_score := GREATEST(0, v_score - (v_total_bounces * 10));

  v_level := CASE
    WHEN v_score >= 70 THEN 'hot'
    WHEN v_score >= 40 THEN 'warm'
    WHEN v_score >= 20 THEN 'cool'
    ELSE 'cold'
  END;

  INSERT INTO contact_scores (
    user_id, email, total_emails_sent, total_opens, total_clicks,
    total_bounces, unique_opens, first_interaction_at, last_interaction_at,
    engagement_score, score_level
  ) VALUES (
    p_user_id, p_email, v_total_emails, v_total_opens, v_total_clicks,
    v_total_bounces, v_unique_opens, v_first_interaction, v_last_interaction,
    v_score, v_level
  )
  ON CONFLICT (user_id, email) DO UPDATE SET
    total_emails_sent = EXCLUDED.total_emails_sent,
    total_opens = EXCLUDED.total_opens,
    total_clicks = EXCLUDED.total_clicks,
    total_bounces = EXCLUDED.total_bounces,
    unique_opens = EXCLUDED.unique_opens,
    first_interaction_at = EXCLUDED.first_interaction_at,
    last_interaction_at = EXCLUDED.last_interaction_at,
    engagement_score = EXCLUDED.engagement_score,
    score_level = EXCLUDED.score_level,
    updated_at = now();
END;
$function$;
