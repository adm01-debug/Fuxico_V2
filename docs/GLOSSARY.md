# Glossário

## Termos do Sistema

| Termo           | Definição                           |
| --------------- | ----------------------------------- |
| **Tracking ID** | Identificador único de rastreamento |
| **Pixel**       | Imagem 1x1 invisível para tracking  |
| **Open**        | Evento de abertura de email         |
| **Click**       | Evento de clique em link            |
| **Bounce**      | Email não entregue                  |
| **Self-open**   | Abertura pelo próprio remetente     |
| **Unique Open** | Primeira abertura por destinatário  |

## Métricas

| Métrica         | Fórmula                  |
| --------------- | ------------------------ |
| **Open Rate**   | Opens / Enviados × 100   |
| **Click Rate**  | Clicks / Opens × 100     |
| **Bounce Rate** | Bounces / Enviados × 100 |

## Status de Entrega

**Fonte da verdade:** public.tracked_emails.delivery_status. Medido em 28/11/2026.

| Valor      | Significado       | Gravável? |
| ---------- | ----------------- | --------- |
| pending    | Aguardando envio  | sim       |
| sent       | Enviado           | sim       |
| delivered  | Entregue          | sim       |
| ounced     | Não entregue      | sim       |
| ailed      | Falha no envio    | sim       |
| opened     | Aberto            | **NÃO**   |
| clicked    | Link clicado      | **NÃO**   |
|            |
| ejected    | Rejeitado         | **NÃO**   |
| deferred   | Adiado            | **NÃO**   |
| complained | Marcado como spam | **NÃO**   |

**Por que "NÃO":** a tabela tem **duas** constraints de delivery_status
simultâneas e ambas validadas:

- racked_emails_delivery_status_check — aceita pending, sent, delivered, bounced, failed, deferred, complained (20260711192320)
- racked_emails_delivery_status_valid — aceita sent, delivered, opened, clicked, bounced, failed, pending, rejected (20260712195355, que recriou a constraint mas **não removeu a anterior**)

O domínio gravável é a **interseção**: pending, sent, delivered, bounced, failed.
Um INSERT/UPDATE com opened, clicked,
ejected, deferred ou
complained viola uma das duas e é rejeitado. use-follow-up-reminders.ts:204
já registra essa limitação no código e a contorna.

Abertura e clique **não** são gravados em delivery_status. Os eventos ficam na
tabela de eventos de tracking; delivery_status registra apenas o estado do
envio.

**Pendência registrada:** as colunas opens e clicks **não existem** em
nenhuma tabela/view do schema public (medido em 28/11/2026). O hook
src/hooks/use-email-filters.ts declara sortBy: 'opens' | 'clicks' e, no modo
de filtragem, compara (email.opens || 0) > 0 — com o campo undefined o
resultado é sempre "não aberto".

Na prática **isso não afeta a tela hoje**: useEmailFilters não é importado por
nenhum componente (0 consumidores em src/). É código que existe mas não está
ligado à UI.
