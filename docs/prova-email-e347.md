# E347 — Prova do rastreio de e-mail de ponta a ponta

Estado: **preparação e mapa somente leitura**. A prova com e-mail real (seção 7 da ordem) **não foi executada**: depende de envio real pelo Zapp (fora deste repositório) e de consulta de leitura em produção, que ficou impossível nesta sessão porque o WSL não subiu. Nenhum e-mail foi enviado, nenhum dado foi alterado. Dados de `simulate-tracking-e2e` são simulados e **não** servem como prova.

Base do mapa: `main` em `20e06a7b4e451a7eaaa698fdda976ff0d6e23342`.

## O que existe hoje (arquivo:linha → função → tabela)

| Elo | Onde | Efeito |
|---|---|---|
| Criação do registro do envio | `supabase/functions/create-tracking/index.ts:40-42` (chamado por `src/features/tracking/lib/tracking-api.ts:129`) | insere `tracked_emails` (sem JWT não passa). Não grava evento "enviado". |
| Sequências | `process-sequences/index.ts:221` e `webhook-sequences/index.ts:390` | inserem `tracked_emails` e registram `sequence_step_executions` com `enviado:false`, `provedorMessageId:null`, `motivo:SEM_PROVEDOR` (`:233-241`, `:399-409`). O envio real é do Zapp, que é outro sistema. |
| Abertura (pixel) | `track-pixel/index.ts:69-80` | insere `tracking_events` `event_type:'open'`; descarta prefetch/preview; dedupe 5 min por IP (`:53-67`); `is_self_open` quando IP = `sender_ip`. O insert não confere erro. |
| Clique (link) | `track-link/index.ts:55-82` | insere `tracking_events` `event_type:'click'` com `link_url`; dedupe 30 s por IP+link; incrementa `tracked_links.click_count`; redireciona 302. O insert não confere erro. |
| Beacon de sessão | `track-beacon/index.ts:45-56` | insere `tracking_events` com `event_type` vindo de `e` (padrão `open`); dedupe 30 s. Aceita `reply`/`bounce` pelo CHECK novo, mas **nenhum código do repositório o chama**. |
| Resposta/bounce | `report-bounce/index.ts:22` | atualiza só `tracked_emails` (`delivery_status:'bounced'`); não grava `tracking_events` e não publica aviso. |
| Gatilho para o ecossistema | `supabase/migrations/20261231010100_tracking_events_interacao_registrada.sql` (trigger `tracking_events_publicar_interacao` AFTER INSERT) | `tracking_events` novo → `eventos_publicar_em('interacao.registrada','fuxico',...)` com `interacao_origem_id = new.id`, canal `email`. Exceção vira só WARNING. |
| Destinos e filas | `supabase/migrations/20261231010000_promo_eventos.sql:27` (`evento_destinos`), outbox, `evento_inbox`, `evento_publicacao_falha` | `eventos-despachante` entrega pelo cron; `eventos-inbox` recebe com HMAC. `tarefas_processar_evento` é stub que retorna null → `evento_inbox_sem_tratador`. |
| Tela | `get-tracking-detail/index.ts:73-100` (chamado por `src/features/tracking/lib/tracking-api.ts:91-104` via `src/features/tracking/hooks/use-tracking.ts:163`) | devolve a linha do tempo (`open`/`click`/…) só para o dono do e-mail (`user_id`); monta `timeline` em `TrackingDetailSheet.tsx`. |
| Aviso ao vendedor | `send-push-notification/index.ts` (chamado só manualmente em `src/components/dashboard/PushNotificationsTab.tsx:166-169`) | grava `push_notifications`; **nenhum disparo automático** a partir de abertura, clique ou resposta. |
| Simulador (descartar) | `simulate-tracking-e2e/index.ts:109-120` | cria `tracked_emails` sintético (`tracking_id sim_*`, domínio `e2e.fuxico.internal`, `metadata.simulation=true`) e chama `track-pixel` com IPs falsos `10.99.x.x`. |

Regras de domínio que valem para a prova: prefetch/preview não conta (contrato); abertura do próprio remetente dentro do limite configurado (extensão, `chrome-extension/config.js:52`) não conta; dedupe por IP (5 min abertura, 30 s clique/beacon); tráfego real entra pelo proxy `/api/public/track/open.gif?tp=` e `/api/public/track/click?tp=&l=` (`public/_redirects`).

## Lacunas que a prova vai encontrar (código lido)

1. **"Enviado" nunca é evento.** `tracking_events` só recebe `open`/`click`/`reply`/`bounce`; o envio do Zapp só aparece como linha em `tracked_emails`. Logo "evento ligado ao envio" hoje é: registro em `tracked_emails` com `tracking_id`, e os eventos apontando para esse `tracking_id` por FK.
2. **`reply` e `bounce` não têm produtor interno.** `track-beacon?e=reply` existe mas não é chamado por ninguém; `report-bounce` não cria evento. Sem isso, "respondido/devolvido" não chega ao ecossistema.
3. **Erro de insert ignorado** em `track-pixel`, `track-link`, `track-beacon` → pode responder sucesso sem gravar evento.
4. **Gatilho engole falha** (`exception when others then raise warning`): se a publicação falhar, o evento fica só em `tracking_events` e nenhuma falha visível é registrada.
5. **Singu/Champions sem destino ativo** → `sem_destino_ativo` → `evento_publicacao_falha`. A decisão D06 (aplicar as duas migrations de 31/12 que avisam Singu/Champions) está pendente do dono. Sem isso a interação **não chega ao Singu**.
6. Inbox sem tratador (`tarefas_processar_evento` é stub).
7. **Nenhum aviso automático ao vendedor** (push só manual; sem ligação e-mail→contato/proposta definida em DD-45/DD-03/DD-35/DD-72; prazo/canal do aviso não definidos).
8. Contrato de indicadores 360 (`docs/contratos/indicadores-360/fuxico.md`) aponta `tracking_events` **vazia em produção** em 31/12 e não há registro de resposta na base (`metadata.replied` vazio).
9. Edge `tracking-events` citada em `20261231120000_porta_indicadores_360_fuxico.sql` não existe na `main` (pendência registrada, fora do escopo E347).

## O que precisa de consulta de leitura em produção (NÃO VERIFICADO nesta sessão)

Rodar via `~/projetos/_tmp/claude-coordenador/consulta.py` (WSL). Só contagem e horário; nunca endereço, nome, assunto, corpo, IP ou link.

```sql
-- versão aplicada e estrutura
select max(version) from supabase_migrations.schema_migrations;
select column_name, data_type from information_schema.columns
 where table_schema='public' and table_name='tracking_events' order by ordinal_position;
select pg_get_constraintdef(oid) from pg_constraint where conname='tracking_events_event_type_check';

-- volumes e eventos reais
select count(*) as trackeds from public.tracked_emails;
select coalesce(sum(case when metadata->>'simulation'='true' or tracking_id like 'sim\_%' or recipient_email like '%@e2e.fuxico.internal' then 1 else 0 end),0) as simulados,
       coalesce(sum(case when metadata->>'simulation'='true' or tracking_id like 'sim\_%' or recipient_email like '%@e2e.fuxico.internal' then 0 else 1 end),0) as reais
  from public.tracked_emails;
select event_type, count(*) from public.tracking_events group by 1 order by 1;
select count(*) as eventos_sem_envio from public.tracking_events te
  left join public.tracked_emails t on t.tracking_id=te.tracking_id where t.tracking_id is null;

-- elo do ecossistema
select nome, ativo, tipos from public.evento_destinos order by nome;
select status, count(*) from public.evento_publicacao_falha group by 1;
select count(*) from public.evento_inbox_sem_tratador;
```

Critério de descarte: tudo que for `simulation=true`, domínio `e2e.fuxico.internal`, `tracking_id` com prefixo `sim_`, dados de semente/demonstração e eventos sem `tracked_emails` correspondente. O e-mail real a usar na prova é um e-mail enviado pelo Gmail **pelo Zapp**, aberto e clicado pelo destinatário interno.

## Depende de (seção 9 da ordem)

- `DEPENDE E347 | de um colaborador com Gmail conectado no Zapp enviar um e-mail real a outro endereço interno, abrir e clicar; informar só data e hora`
- `DEPENDE E347 | de Singu/Champions: destino ativo para 'interacao.registrada' e tratador no inbox (hoje ausente)`
- `DEPENDE E347 | do dono: decidir D06 (publicar a interação ao Singu/Champions) e definir o aviso ao vendedor (canal, prazo, repetição)`

## Como a prova fecha (ainda NÃO VERIFICADO)

Com WSL operante e um envio real `S` (id interno `E`) aberto em `A` e clicado em `C`:
1. Consulta de leitura acha `E` em `tracked_emails` e eventos `open`/`click` ligados a `E` com datas `A`/`C` (`tracking_events`), sem nenhum dado pessoal na saída.
2. Tela: `get-tracking-detail` (arquivo:linha acima) devolve `timeline` com os dois eventos; conferido por chamada autenticada do dono ou captura sem dado pessoal.
3. Aviso ao vendedor: registro em `push_notifications` ligado ao mesmo envio (hoje **não existe** caminho automático → elo a implementar com a definição do dono).
4. Singu: entrega registrada em `outbox`/`outbox_entregas` para o destino e confirmada pelo Singu (hoje **depende** de D06 e do tratador).
5. Casos da seção 5 da ordem (normal, erro, vazio, limite, sem permissão, repetido, concorrente) rodados em `pg-descartavel` com as migrations + testes automatizados dos elos que faltam — não executados nesta sessão (WSL fora; vitest/deno/pg-descartavel indisponíveis).