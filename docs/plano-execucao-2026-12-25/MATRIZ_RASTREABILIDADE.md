# Matriz de rastreabilidade — Fuxico V2

547 IDs em aberto, em 4 arquivos por assunto. Em cada linha: ID, documento-fonte, título do item, etapas que o tratam (a última fecha o item) e a decisão do dono que o trava, se houver. A preparação (E001) e o fechamento (E191 a E200) tocam todos os IDs e não se repetem nas linhas.

- [Infraestrutura, CI e operação](matriz/infraestrutura-ci-operacao.md): 174 IDs
- [Funções de servidor e segurança](matriz/funcoes-e-seguranca.md): 146 IDs
- [Telas, produto e testes de front](matriz/telas-e-testes.md): 129 IDs
- [Banco, dependências, extensão e documentos gerais](matriz/banco-e-documentos.md): 98 IDs

## Excluídos

214 IDs lidos que não geram etapa. "Resolvido" = conferido no código do HEAD `d3ce0958`; "não se aplica" = substituído, abandonado por decisão já registrada na fonte ou duplicado de item que segue aberto.

| Fonte | Resolvidos | Não se aplicam mais |
| --- | --- | --- |
| AUDITORIA-BACKEND-SR-2026-07 | F-01, F-02, F-03, F-04 | F-05 |
| AUDITORIA-FINAL-v2 | AF2E-04, AF2E-05, AF2-02 | – |
| BACKEND_AUDIT_REPORT | CRIT-01, SEC-02, SEC-03, SEC-04, PERF-01, PERF-02, PERF-03, MAINT-01, MAINT-02, OPS-01, OPS-02 | – |
| CLAUDE | AG-16 | – |
| CRUD-IMPROVEMENTS | CR-01, CR-02 | CR-06 |
| DATABASE_EXCELLENCE_10_10 | DX-01, DX-02, DX-04, DX-06, DX-08, DX-09, DX-10, DX-11, DX-12, DX-13 | DX-07 |
| DEPLOYMENT | DP-06 | – |
| FAQ | FQ-03, FQ-05 | – |
| FLUXO-MIGRATION | FM-13 | – |
| FUXICO-ANALISE-EXAUSTIVA-PLANO-v1 | V1-S7 | V1-S56, V1-MET |
| FUXICO-MELHORIAS-PENDENTES-PLANO-v5 | V5-1, V5-4 | – |
| FUXICO-MELHORIAS-PENDENTES-v4 | V4-1, V4-4, V4-5, V4-6, V4-8 | V4-MET |
| FUXICO-PLANO-IMPLEMENTACAO-v7 | V7-03, V7-04, V7-05, V7-08 | V7-01, V7-02, V7-11 |
| FUXICO-STATUS-FINAL-2026-01-10 | SF-04 | – |
| IMPLEMENTACAO-MELHORIAS | IM-F1-2, IM-F1-3, IM-F1-4, IM-F1-5, IM-F2-1, IM-F3-1, IM-F3-2, IM-F4-1 | IM-F4-2 |
| IP-SECURITY | IP-04 | – |
| OWASP-ASVS-L2-CHECKLIST | OW-V2.3, OW-V2.7, OW-V10.1, OW-V12.1 | – |
| README | DM-04 | – |
| ROADMAP-EXCELLENCE | RE-W1-02, RE-W1-06, RE-W2-07, RE-W2-08 | – |
| SYSTEM_AUDIT | SY-1.2, SY-1.4, SY-1.6, SY-1.9, SY-1.11, SY-1.12, SY-2.1, SY-2.3, SY-3.1, SY-3.4, SY-7.HSTS | SY-1.5 |
| SYSTEM_AUDIT_ENTERPRISE | SA-04 | SA-05 |
| SYSTEM_AUDIT_ENTERPRISE_V3 | E3-04 | – |
| UX_STRATEGY_PERFECTION | UX-1.1, UX-1.2, UX-2.1, UX-2.2 | – |
| WAVE3-SCENARIO-SIMULATIONS | W3-86 | W3-69, W3-36 |
| adr/001-supabase-backend | ADR1-02 | – |
| adr/004-security-audit-hardening | ADR4-01 | – |
| adr/005-state-management-strategy | ADR5-01, ADR5-02 | – |
| adr/007-data-retention-policy | ADR7-02, ADR7-03, ADR7-04 | ADR7-06 |
| agentes/banco | BD-01, BD-12 | – |
| agentes/extensao-chrome | EX-11 | EX-07 |
| agentes/github-ci | CI-08, CI-14, CI-23, CI-24, CI-28, CI-32 | CI-02 |
| agentes/mapa-repo | MR-04, MR-09, MR-14, MR-19, MR-22 | MR-13 |
| agentes/regras-dominio | RD-10, RD-12 | – |
| agentes/vercel-deploy | VD-04, VD-05, VD-06, VD-07, VD-15 | – |
| garimpo/INVENTARIO | G093, G094, G095, G102, G103, G104, G117, G119, G120, G001, G002, G003, G004, G005, G006, G007, G008, G049, G050, G011, G012, G013, G014, G015, G016, G017, G018, G060, G106, G107, G108, G109, G110, G111 | G009, G010, G019, G020, G021, G022, G023, G024, G025, G026, G027, G028, G029, G030, G031, G032, G033, G034, G035, G036, G037, G038, G039, G072, G073, G074, G075, G076, G077, G078, G079, G080, G081, G082, G084, G083, G085, G086, G087, G088, G089, G090, G091, G092, G051, G052, G053, G054, G055 |
| roadmap | – | CT-07 |

Também fora: as 130 etapas abertas de `docs/auditoria-design/PLANO-150.md` (plano próprio) e as tabelas do Bitrix24, que ficam por decisão já tomada (G010).
