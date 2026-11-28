# Plano de Disaster Recovery (DR) — FUXICO

> Revisado em 28/11/2026 com o estado real do projeto `xmyvefffgltlrobazrmg` (regiao `us-east-1`).

## 1. Estado real dos backups

Consulta `GET /v1/projects/xmyvefffgltlrobazrmg/database/backups` em 28/11/2026:

```json
{
  "region": "us-east-1",
  "walg_enabled": true,
  "pitr_enabled": false,
  "backups": []
}
```

| Item                               | Estado             | Consequencia                                                                                                    |
| ---------------------------------- | ------------------ | --------------------------------------------------------------------------------------------------------------- |
| WAL-G (backup continuo)            | **ligado**         | existe recuperacao para um ponto do dia                                                                         |
| PITR (Point-in-Time Recovery)      | **desligado**      | **nao** da para restaurar para "14h32 de ontem"; so para o snapshot diario                                      |
| Replicacao cross-region do Storage | **nao confirmada** | o documento anterior afirmava que estava ativa; nao ha evidencia                                                |
| Terraform aplicado                 | **nao**            | `infra/terraform/README.md:3` diz "template pronto, requer tokens" e nao ha `tfstate`. Nada do IaC foi aplicado |

O documento anterior prometia RPO de 5 minutos via PITR. **Com `pitr_enabled: false` o RPO real e o
intervalo do backup diario** — ate 24h de perda.

### Acao recomendada

Ativar PITR no plano do Supabase para este projeto. E decisao de custo, portanto do dono.

## 2. Cenarios

### A. Queda total da regiao `us-east-1`

- **Acao**: criar projeto novo em outra regiao, aplicar as 229 migrations, repontar os secrets
  (`SUPABASE_URL`, chaves, `SUPABASE_DB_URL`) nas Edge Functions e na Vercel.
- **RTO**: 4 horas (depende de rodar todas as migrations em ordem).
- **RPO**: o ultimo backup diario.

### B. Corrupcao de dados por erro humano

- **Acao**: restaurar o backup diario mais recente anterior ao erro.
- **RTO**: 1 hora.
- **RPO**: ate 24h. Sem PITR nao existe recuperacao "para 1 minuto antes do erro".

### C. Falha so no frontend

- Nao precisa de DR de banco. Promover o deploy anterior na Vercel. Ver `ROLLBACK.md`.

## 3. Procedimento de restore

1. Supabase > Database > Backups.
2. Selecionar o backup diario desejado.
3. Restaurar. **Se PITR estiver ativo**, escolher "point in time" em vez do snapshot.
4. Validar: contagem de `tracked_emails`, `auth.users` e a ultima execucao em `cron.job_run_details`.
5. Se o projeto mudou de ID, atualizar os secrets das Edge Functions e o `.env` da Vercel.

## 4. Teste de restore

- **Frequencia desejada**: trimestral.
- **Responsavel**: dono do produto (nao ha time de DevOps/SRE neste projeto).
- **Criterio de aceite**: contagem de 3 tabelas de referencia bate com o momento do backup.
- **Ultimo teste registrado**: nenhum.
