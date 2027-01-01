// Fake de cliente Supabase para testes de funções de e-mail que não devem
// gravar "enviado" sem envio comprovado pelo provedor.
export type Captura = Record<string, Array<Record<string, unknown>>>;

function consultaTemplates(template: Record<string, unknown> | null) {
  return {
    eq: () => ({
      eq: () => ({
        single: () => Promise.resolve({ data: template, error: null }),
      }),
    }),
  };
}

export function fakeSupabase(opts: { template?: Record<string, unknown> | null } = {}) {
  const capturado: Captura = {};
  const registra = (tabela: string, rows: unknown) => {
    const lista = Array.isArray(rows) ? rows : [rows];
    capturado[tabela] = capturado[tabela] ?? [];
    capturado[tabela].push(...(lista as Array<Record<string, unknown>>));
  };
  const client = {
    auth: {
      getUser: () =>
        Promise.resolve({
          data: { user: { id: 'u-teste', email: 'u@exemplo.com' } },
          error: null,
        }),
    },
    from(tabela: string) {
      if (tabela === 'email_templates') {
        const template = opts.template ?? null;
        return { select: () => consultaTemplates(template) };
      }
      return {
        insert: (rows: unknown) => {
          registra(tabela, rows);
          return Promise.resolve({ error: null });
        },
      };
    },
  };
  return { client, capturado };
}
