/**
 * E660: "enviado" só vale com prova. Serve o estado gravado depois do envio
 * (sent, delivered, bounced) ou o destinatário ter aberto/clicado.
 */
export function isSendProven(
  deliveryStatus: string | null | undefined,
  opens: number | null | undefined = 0,
  clicks: number | null | undefined = 0
): boolean {
  return (
    deliveryStatus === 'sent' ||
    deliveryStatus === 'delivered' ||
    deliveryStatus === 'bounced' ||
    (opens ?? 0) > 0 ||
    (clicks ?? 0) > 0
  );
}

export const NOT_SENT_LABEL = 'Não enviado';
export const NOT_SENT_REASON = 'Sem confirmação de envio pelo provedor';
