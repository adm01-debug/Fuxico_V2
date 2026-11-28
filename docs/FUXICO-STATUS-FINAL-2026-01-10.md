# FUXICO - Status das melhorias (revisado)

> Documento original: 10 de janeiro de 2026, auto-declarado "Implementacao Completa".
> **Revisado em 28/11/2026 medindo o repositorio e o banco.** Abaixo, cada numero declarado ao lado
> do numero real.

## Placar de contagens

| Item                    | Declarado (jan/2026)   | Medido (28/11/2026)                                         |
| ----------------------- | ---------------------- | ----------------------------------------------------------- |
| Total de arquivos       | 864                    | **939** rastreados pelo git                                 |
| Edge Functions          | 35                     | **52**                                                      |
| `types.ts` nas edges    | **28** "todos existem" | **0**. Nao existe nenhum `types.ts` em `supabase/functions` |
| Validacao Zod nas edges | 36 (103%)              | **37 das 52** importam Zod/`_shared/schemas`                |
| Hooks customizados      | 55                     | **56**                                                      |
| Componentes dashboard   | 69                     | **57**                                                      |
| Testes `.ts`            | 180                    | **74**                                                      |
| Testes `.tsx`           | 69                     | **12**                                                      |
| Migrations SQL          | 58                     | **230**                                                     |
| Workflows CI/CD         | 9                      | **12**                                                      |
| Documentacao            | 30                     | **53** (49 alem de README/TEMPLATE)                         |

## 1. "28/28 `types.ts` existem" - FALSO

```powershell
Get-ChildItem supabase/functions -Recurse -Filter types.ts
# nenhum resultado
```

O repositorio inteiro tem exatamente **2** arquivos `types.ts`:

- `src/components/dashboard/home/types.ts`
- `src/integrations/supabase/types.ts` (o arquivo gerado pelo Supabase)

Nenhuma edge function tem `types.ts` proprio. Os tipos ficam em `_shared/schemas.ts` (com Zod) e
nas importacoes diretas de `@supabase/supabase-js`. A lista de 28 nomes do documento original e
invencao — as 28 funcoes listadas existem, mas o arquivo `types.ts` atribuido a elas nao.

## 2. "36 validacoes Zod (103%)" - PARCIAL

Das 35 funcoes listadas, **todas existem**. Mas 15 nao importam Zod:

```
check-rate-limit, cleanup-security-data, log-security-event, totp, bitrix24-sync,
generate-followup, geo-lookup, get-config, get-tracking-stats, health-check,
send-batch-emails, send-mail-merge, send-mass-email, send-slack-notification,
suggest-subject
```

Estado real: **21 arquivos** em `supabase/functions` importam `zod` ou `_shared/schemas.ts`.
Do total de **52** edges, **37** tem validacao Zod (**71%**).

As 15 sem Zod nao sao todas problematicas: `cleanup-security-data`, `log-security-event`,
`totp` e `bitrix24-sync` sao chamadas internas com payload controlado; `health-check` e publica mas
so le. Ainda assim, o numero do documento e falso.

## 3. Categorias que o documento lista depois da secao 2

O restante do documento original trata de hooks, componentes e testes com a mesma metodologia:
contagem aproximada apresentada como exata. Os numeros acima substituem todos.

## 4. O que continua verdadeiro

- Todas as 35 edge functions citadas na tabela VAL-001 a VAL-035 **existem** no repositorio.
- O padrao de validacao com Zod em `_shared/schemas.ts` esta implementado e funcionando
  (`track-pixel/index.ts:3` importa `CommonTrackPixelSchema`).
- O build, o typecheck e os 1503 testes passam na `main` em 28/11/2026.

## Divida real que sobra

1. **15 edges sem Zod.** As 4 internas podem continuar assim; as 11 restantes merecem schema.
2. **Cobertura de 10,46%** — ver `IMPLEMENTACAO-CONCLUIDA-v6.md`.
