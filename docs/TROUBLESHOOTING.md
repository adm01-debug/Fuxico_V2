# Guia de Troubleshooting

## Problemas Comuns

### Erro de Autenticação

```
Solução: Limpar cookies e fazer login novamente
```

### Emails não rastreando

1. Verificar se tracking está ativo
2. Confirmar pixel inserido no email
3. Checar logs no dashboard

### Performance lenta

- Limpar cache do navegador
- Verificar conexão de rede
- Reduzir intervalo de refetch

### Erro de CORS

- Verificar domínio está na whitelist
- Confirmar headers corretos

## Logs

```bash
# Ver logs das Edge Functions
supabase functions logs [function-name]
```

## Suporte

Nao existe dominio `fuxico.app`, e-mail de suporte nem site de documentacao publico. `fuxico.app`
resolve para um host de terceiro que nao responde, e `api.fuxico.app` nao existe.

- Documentacao: os arquivos em `docs/` deste repositorio.
- Base real da API: `https://xmyvefffgltlrobazrmg.supabase.co/functions/v1`.
- Contato: o dono do produto.
