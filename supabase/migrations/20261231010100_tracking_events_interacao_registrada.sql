-- E283 (kit): toda abertura, clique, resposta ou devolucao de e-mail registrada em
-- `tracking_events` vira `interacao.registrada` para o SINGU e o CHAMPIONS.
--
-- Regras do dono (mural 5657):
--  * ligacao entre sistemas so pelo kit Promo_Tarefas_Integra-o_Sistemas;
--  * a publicacao acontece na MESMA gravacao do fato;
--  * a falha de publicacao NUNCA derruba o fato;
--  * chave de repeticao para nao duplicar a interacao.

-- 1. O CHECK de `tracking_events.event_type` so aceita open/click; `reply` e
--    `bounce` precisam passar a ser gravaveis (o track-beacon ja os envia).
alter table public.tracking_events
  drop constraint if exists tracking_events_event_type_check;
alter table public.tracking_events
  add constraint tracking_events_event_type_check
  check (event_type = any (array['open'::text, 'click'::text, 'reply'::text, 'bounce'::text]));

-- 2. Traducao do evento de rastreio para o contrato `interacao.registrada`.
--    Direcao: open/click = enviada por nos, reply/bounce = recebida.
create or replace function public.tracking_event_para_interacao(p_event public.tracking_events)
returns table (canal text, direcao text, resumo text)
language sql
immutable
set search_path = ''
as $$
  select 'email'::text,
         case when p_event.event_type in ('reply', 'bounce') then 'recebida' else 'enviada' end,
         case p_event.event_type
           when 'open'   then 'E-mail aberto'
           when 'click'  then 'E-mail clicado'
           when 'reply'  then 'E-mail respondido'
           when 'bounce' then 'E-mail devolvido'
           else 'Interacao de e-mail'
         end
$$;

-- 3. Gatilho. SECURITY DEFINER roda como dono da funcao: nao precisa de EXECUTE
--    para anon/authenticated no `eventos_publicar_em`.
create or replace function public.tracking_events_publicar_interacao()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_canal   text;
  v_direcao text;
  v_resumo  text;
  v_ocorreu timestamptz := coalesce(new.created_at, now());
begin
  begin
    select t.canal, t.direcao, t.resumo
      into v_canal, v_direcao, v_resumo
      from public.tracking_event_para_interacao(new) t;

    -- a chave de repeticao e o proprio id do evento de rastreio: reenvio da
    -- mesma linha devolve o mesmo evento, nunca duplica a interacao.
    perform public.eventos_publicar_em(
      p_tipo       => 'interacao.registrada',
      p_origem     => 'fuxico',
      p_dados      => jsonb_build_object(
                        'origem_sistema', 'fuxico',
                        'canal',          v_canal,
                        'direcao',        v_direcao,
                        'ocorrida_em',    to_jsonb(v_ocorreu),
                        'resumo',         v_resumo,
                        'automatica',     true
                      ),
      p_ids        => jsonb_build_object('interacao_origem_id', new.id::text),
      p_chave_unica => 'interacao:' || new.id::text,
      p_versao     => 1,
      p_ocorrido_em => v_ocorreu,
      p_historico  => false
    );
  exception
    when others then
      -- o fato e soberano: falha de publicacao vira aviso, nunca erro.
      raise warning 'E283: falha ao publicar interacao do tracking_event % (%): %',
        new.id, new.event_type, sqlerrm;
  end;
  return new;
end;
$$;

revoke all on function public.tracking_event_para_interacao(public.tracking_events) from public, anon, authenticated;
grant execute on function public.tracking_event_para_interacao(public.tracking_events)
  to service_role;
revoke all on function public.tracking_events_publicar_interacao() from public, anon, authenticated;

drop trigger if exists tracking_events_publicar_interacao on public.tracking_events;
create trigger tracking_events_publicar_interacao
  after insert on public.tracking_events
  for each row
  execute function public.tracking_events_publicar_interacao();