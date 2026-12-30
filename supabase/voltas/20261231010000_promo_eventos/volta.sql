-- Desfazer da instalacao do kit de eventos (Promo_Tarefas_Integra-o_Sistemas 0.23.4).
--
-- ORDEM OBRIGATORIA (medida no ensaio, nao teorica):
--   1) views     -> dependem das tabelas
--   2) gatilhos  -> dependem das funcoes e ficam presos nas tabelas
--   3) tabelas
--   4) funcoes   -> as 2 de gatilho por ultimo
-- Dropar tabela antes da view  : "view ... depends on table".
-- Dropar funcao antes do gatilho: "cannot drop function ... other objects depend on it".
-- As assinaturas abaixo sao as reais (pg_get_function_identity_arguments).
-- Usar CASCADE nao e opcao: derrubaria objetos que nao sao do kit.

-- 1) views (todas com security_invoker = true)
drop view if exists public.evento_rota_entrada;
drop view if exists public.evento_rota_saude;
drop view if exists public.evento_inbox_sem_tratador;
drop view if exists public.evento_fila_motivos;
drop view if exists public.evento_fila_saude;

-- 2) gatilhos criados pelo kit
drop trigger if exists trg_evento_inbox_processar on public.evento_inbox;
drop trigger if exists trg_evento_destino_ligou on public.evento_destinos;

-- 3) tabelas, na ordem de dependencia
drop table if exists public.outbox_entregas;
drop table if exists public.outbox;
drop table if exists public.evento_inbox_erros;
drop table if exists public.evento_inbox;
drop table if exists public.evento_publicacao_falha;
drop table if exists public.contratos_produzidos;
drop table if exists public.evento_destinos;

-- 4) funcoes de apoio
drop function if exists public.eventos_rota_testar(p_origem text, p_destino text);
drop function if exists public.eventos_destino_salvar(p_nome text, p_url text, p_tipos text[], p_segredo_env text, p_ativo boolean, p_max_tentativas integer);
drop function if exists public.eventos_destino_ativar(p_nome text, p_ativo boolean);
drop function if exists public.eventos_destino_aceitar_historico(p_nome text, p_aceita boolean);
drop function if exists public.eventos_contrato_ativar(p_tipo text, p_ativo boolean, p_por text);
drop function if exists public.eventos_republicar_como_atual(p_tipo text, p_limite integer);
drop function if exists public.eventos_republicar_sem_destino(p_tipo text, p_limite integer);
drop function if exists public.eventos_republicar(p_tipo text, p_limite integer, p_historico boolean);
drop function if exists public.eventos_reenviar_janela(p_destino text, p_de timestamp with time zone, p_ate timestamp with time zone);
drop function if exists public.eventos_reprocessar_sem_tratador(p_tipo text, p_desde timestamp with time zone, p_limite integer);
drop function if exists public.eventos_reprocessar_erros(p_limite integer);
drop function if exists public.eventos_reprocessar_entrada(p_evento_id uuid);
drop function if exists public.eventos_reenfileirar(p_evento_id uuid, p_destino text);
drop function if exists public.eventos_receber_historico(p_remetente text, p_evento_id uuid, p_tipo text, p_origem text, p_ocorrido_em timestamp with time zone, p_ids jsonb, p_dados jsonb);
drop function if exists public.eventos_receber_identificado(p_remetente text, p_evento_id uuid, p_tipo text, p_origem text, p_ocorrido_em timestamp with time zone, p_ids jsonb, p_dados jsonb);
drop function if exists public.eventos_receber(p_evento_id uuid, p_tipo text, p_origem text, p_ocorrido_em timestamp with time zone, p_ids jsonb, p_dados jsonb, p_processar text);
drop function if exists public.eventos_finalizar(p_evento_id uuid, p_destino text, p_ok boolean, p_erro text);
drop function if exists public.eventos_reservar_lote(p_limite integer);
drop function if exists public.eventos_segredo_destino(p_nome text);
drop function if exists public.eventos_cron_valido(p_token text);
drop function if exists public.eventos_publicar(p_tipo text, p_origem text, p_dados jsonb, p_ids jsonb, p_chave_unica text, p_versao integer);
drop function if exists public.eventos_publicar_em(p_tipo text, p_origem text, p_dados jsonb, p_ids jsonb, p_chave_unica text, p_versao integer, p_ocorrido_em timestamp with time zone, p_historico boolean);

-- 4b) funcoes de gatilho, por ultimo
drop function if exists public.evento_destino_ligou();
drop function if exists public.evento_inbox_ao_receber();
drop function if exists public.tarefas_processar_evento(p_evento_id uuid, p_tipo text, p_origem text, p_dados jsonb);
drop function if exists public.evento_inbox_processar(p_evento_id uuid, p_processar text);
drop function if exists public.evento_corpo_esqueleto(p_prosrc text);
drop function if exists public.evento_tratador_assinatura(p_fn text);