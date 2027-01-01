// Decisao unica de "enviado" x "nao enviado" para todo fluxo que grava envio de e-mail.
// Regra: so existe envio comprovado quando o provedor aceita a mensagem (2xx) e devolve um id nao vazio.
export const MOTIVO_SEM_ENVIO = {
  SEM_PROVEDOR: 'sem_envio: fluxo nao chama provedor de e-mail',
  SEM_CHAVE: 'sem_envio: provedor de e-mail nao configurado',
  SEM_DESTINATARIO: 'sem_envio: nenhum destinatario',
  FORMATO_NAO_EMAIL: 'sem_envio: formato do relatorio nao e e-mail',
  RECUSA: 'recusa: provedor nao aceitou o e-mail',
  ERRO_PROVEDOR: 'erro_provedor: falha ao falar com o provedor',
  TIMEOUT: 'timeout: provedor nao respondeu a tempo',
  ID_VAZIO: 'id_vazio: provedor aceitou sem devolver id',
  SEM_PERMISSAO: 'sem_permissao: envio recusado',
} as const;

export type MotivoSemEnvio = (typeof MOTIVO_SEM_ENVIO)[keyof typeof MOTIVO_SEM_ENVIO];

export type LinhaExecucaoPasso = {
  enrollment_id: string;
  step_id: string;
  tracking_id: string;
  status: 'sent' | 'failed';
  sent_at: string | null;
  provider_message_id: string | null;
  error_message?: string;
};

export interface DecisaoEnvio {
  enviado: boolean;
  provedorMessageId: string | null;
  motivo?: MotivoSemEnvio;
  statusHttp?: number;
}

// Le a resposta crua do provedor e decide. Nunca lanca: erro de rede/timeout vira nao enviado.
export function decidirEnvio(resposta: Response | null | undefined, corpo?: unknown): DecisaoEnvio {
  if (!resposta)
    return { enviado: false, provedorMessageId: null, motivo: MOTIVO_SEM_ENVIO.ERRO_PROVEDOR };
  const statusHttp = resposta.status;
  if (statusHttp < 200 || statusHttp >= 300) {
    return {
      enviado: false,
      provedorMessageId: null,
      motivo:
        statusHttp === 401 || statusHttp === 403
          ? MOTIVO_SEM_ENVIO.SEM_PERMISSAO
          : MOTIVO_SEM_ENVIO.RECUSA,
      statusHttp,
    };
  }
  const id = extrairId(corpo);
  if (!id)
    return {
      enviado: false,
      provedorMessageId: null,
      motivo: MOTIVO_SEM_ENVIO.ID_VAZIO,
      statusHttp,
    };
  return { enviado: true, provedorMessageId: id, statusHttp };
}

function extrairId(corpo: unknown): string | null {
  if (!corpo || typeof corpo !== 'object') return null;
  const bruto = (corpo as { id?: unknown }).id;
  if (typeof bruto !== 'string') return null;
  const id = bruto.trim();
  return id.length > 0 ? id : null;
}

// Interpreta status HTTP do provedor (usado por teste e por quem nao tem Response).
export function decidirPorStatus(statusHttp: number, idBruto?: unknown): DecisaoEnvio {
  const resposta = { status: statusHttp } as Response;
  return decidirEnvio(resposta, { id: idBruto });
}

export interface EnvioProvedor {
  decisao: DecisaoEnvio;
  resposta: Response | null;
}

// Unico ponto que fala com o provedor (Resend). Timeout curto; qualquer excecao vira nao enviado.
export async function enviarPeloProvedor(
  url: string,
  apiKey: string,
  payload: unknown,
  timeoutMs = 10000,
  fetchImpl: typeof fetch = fetch
): Promise<EnvioProvedor> {
  if (!apiKey)
    return {
      decisao: { enviado: false, provedorMessageId: null, motivo: MOTIVO_SEM_ENVIO.SEM_CHAVE },
      resposta: null,
    };
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const resposta = await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    let corpo: unknown = null;
    try {
      corpo = await resposta.json();
    } catch {
      corpo = null;
    }
    return { decisao: decidirEnvio(resposta, corpo), resposta };
  } catch (e) {
    const nome = (e as { name?: string })?.name;
    const motivo =
      nome === 'AbortError' || nome === 'TimeoutError'
        ? MOTIVO_SEM_ENVIO.TIMEOUT
        : MOTIVO_SEM_ENVIO.ERRO_PROVEDOR;
    return { decisao: { enviado: false, provedorMessageId: null, motivo }, resposta: null };
  } finally {
    clearTimeout(timer);
  }
}

// Linha de execucao de passo de sequencia: 'sent' + sent_at + id SO com envio comprovado.
// Sem provedor ou falha: 'failed' + error_message (motivo), sem sent_at e sem id.
export function linhaExecucaoPasso(
  base: { enrollment_id: string; step_id: string; tracking_id: string },
  decisao: DecisaoEnvio
): LinhaExecucaoPasso {
  if (decisao.enviado && decisao.provedorMessageId) {
    return {
      ...base,
      status: 'sent',
      sent_at: new Date().toISOString(),
      provider_message_id: decisao.provedorMessageId,
    };
  }
  return {
    ...base,
    status: 'failed',
    sent_at: null,
    provider_message_id: null,
    error_message: decisao.motivo ?? MOTIVO_SEM_ENVIO.SEM_PROVEDOR,
  };
}
