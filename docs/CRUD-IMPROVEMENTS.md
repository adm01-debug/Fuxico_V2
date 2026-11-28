# FUXICO - Melhorias CRUD: o que existe de fato

> Reescrito em 28/11/2026. A versao anterior afirmava "18/18 Implementadas" e listava 14 arquivos
> como criados. **12 deles nunca existiram no repositorio.** O que segue foi medido no commit
> atual e no banco de producao (`xmyvefffgltlrobazrmg`).

## Estado real

### Existe e esta em uso

| Item | Arquivo | Onde e consumido |
| --- | --- | --- |
| Filtros salvos | `src/hooks/use-saved-filters.ts` | `EmailFilters.tsx:53`, exportado em `hooks/index.ts` |
| Busca fulltext | `src/hooks/use-fulltext-search.ts` | `GlobalSearchDialog.tsx:43-44` |
| Tabela `saved_filters` | `supabase/migrations/20251226_001_saved_filters.sql` | existe em producao |
| Tabela `entity_versions` | `supabase/migrations/20251226_002_entity_versions.sql` | existe em producao |

Ambos os hooks tem teste: `use-saved-filters.test.ts` e `use-global-data-search.test.tsx`.

### Nunca existiu (planejado, nao entregue)

Estes arquivos constam na versao antiga do documento mas **nao estao no repositorio**:

- Hooks: `use-bulk-actions.ts`, `use-duplicate.ts`, `use-version-history.ts`,
  `use-infinite-scroll.ts`, `use-activity-history.ts`
- Componentes: `SavedFiltersDropdown.tsx`, `AdvancedSearch.tsx`, `DataImporter.tsx`,
  `BulkActionsBar.tsx`, `VersionHistoryPanel.tsx`
- Libs: `csv-importer.ts`, `excel-importer.ts`

Nao ha codigo morto escondido: os arquivos simplesmente nunca foram criados. O checklist
"18/18" da versao antiga era aspiracional.

## Como usar o que existe

### Filtros salvos

```tsx
import { useSavedFilters } from '@/hooks/use-saved-filters';

const { filters, save, remove, apply } = useSavedFilters('emails');
```

A tabela `saved_filters` guarda `entity_type`, `name` e o JSON de filtros por usuario.

### Busca fulltext

```tsx
import { useFulltextSearch } from '@/hooks/use-fulltext-search';

const { results, isSearching, search } = useFulltextSearch('tracked_emails', ['subject', 'recipient']);
```

Ver `GlobalSearchDialog.tsx:43-44` para o uso real em producao.

## O que falta, em ordem de valor

1. **Acoes em massa** (`use-bulk-actions` + `BulkActionsBar`): selecionar varios registros e
   deletar/restaurar de uma vez. Hoje e um por um.
2. **Import CSV/Excel** (`csv-importer` + `DataImporter`): hoje a unica entrada e manual ou via API.
3. **Versionamento de fato** (`VersionHistoryPanel` + triggers): a tabela `entity_versions` existe
   em producao, mas tem **0 linhas e 0 triggers** — nada grava nela e nao ha tela que leia. Hoje o
   "sistema de versionamento" e so uma tabela vazia.
4. **Scroll infinito** (`use-infinite-scroll`): as listas carregam paginadas com botao.

O item 3 e o mais incompleto: foi anunciado como pronto, mas nada grava nem le. Para valer, precisa
de trigger nas tabelas criticas + painel de leitura.