-- Desfazer da E283 (interacao.registrada a partir do rastreio de e-mail).
drop trigger if exists tracking_events_publicar_interacao on public.tracking_events;
drop function if exists public.tracking_events_publicar_interacao();
drop function if exists public.tracking_event_para_interacao(public.tracking_events);

-- O CHECK volta ao original medido em producao: so open e click.
alter table public.tracking_events
  drop constraint if exists tracking_events_event_type_check;
alter table public.tracking_events
  add constraint tracking_events_event_type_check
  check (event_type = any (array['open'::text, 'click'::text]));
