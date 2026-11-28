# Arquitetura detalhada

> Revisado em 28/11/2026. Os numeros anteriores (35 edge functions, PostgreSQL 15, 12 tabelas,
> 18 indices) eram de um snapshot inicial e estavam errados por ordem de grandeza.

## Visao geral

```
Chrome Extension  ──▶  Supabase Edge Functions (52, Deno)  ──▶  PostgreSQL 17.6 (136 tabelas, RLS)
React App         ──▶                │
                                    ├──▶  Realtime
                                    └──▶  pg_cron (31 jobs)
```

## Componentes

### Frontend

- React 18 + TypeScript + Vite
- TanStack Query (cache) e TanStack Virtual (tabelas longas)
- shadcn/ui (62 componentes em `src/components/ui`)
- 20 pages, 56 hooks, 230 componentes `.tsx` (62 em `ui/`)

### Backend

- **52** Edge Functions em Deno, TypeScript
- `_shared/`: `cors.ts`, `security-middleware.ts`, `schemas.ts`, `url-validator.ts`, `llm-sanitizer.ts`,
  `html-sanitizer.ts`, `ip-whitelist.ts`, `logger.ts`
- Validacao Zod em **37** das 52 funcoes

### Banco

- PostgreSQL **17.6**
- **136** tabelas base, **0** sem RLS
- **352** particoes mensais
- **312** indices em tabelas base
- **21** tabelas com optimistic locking (`version` + `increment_version_column()`)

Para a visao por dominio e as FKs principais, ver `DATABASE_ER_DIAGRAM.md`.
Para as camadas de seguranca e fluxos de tracking, ver `ARCHITECTURE.md`.
