# FUXICO — Estrategia de Rollback

> Revisado em 28/11/2026. O documento anterior era de dezembro/2024 e citava Lovable, uma "equipe"
> com on-call em 3 niveis e feature flags `VITE_ENABLE_*` que nao existem no codigo.

## Quando fazer rollback

- Erro acima de 5% ou P95 acima de 2 s (ver `SLO.md` — os limiares existem, o alerta nao).
- Funcionalidade critica quebrada: login, envio de campanha, tracking pixel.
- Dados corrompidos por migration.

## 1. Frontend (Vercel)

O deploy da Vercel e automatico a cada merge em `main`.

```bash
# promover o deploy anterior para producao
vercel rollback <deployment-id> --token $VERCEL_TOKEN
```

Sem token, pelo painel: Vercel > projeto `fuxico-v2` > Deployments > escolher o anterior >
"Promote to Production".

**Alternativa via git**: `git revert <merge-commit>` e push. E mais lento (passa por CI + build) que
promover o deploy anterior, e nao deve ser usado para incidente em andamento.

## 2. Edge Functions

O deploy e feito pelo workflow `deploy-functions` a partir do codigo em `supabase/functions/<nome>`.

```bash
# reverter um arquivo e redeployar
git revert <commit> -- supabase/functions/<nome>
git push
```

Nao ha versionamento de edge function no Supabase — a versao ativa e sempre a ultima publicada.

## 3. Banco de dados

**Migrations nao tem rollback automatico.** O `supabase db push` nao suporta `down` nativo.

Opcoes, em ordem de seguranca:

1. **Restaurar backup** — ver `DR_PLAN.md`. Lembrar: `pitr_enabled: false`, entao o RPO e o backup
   diario.
2. **Migration corretiva** — escrever uma nova migration que desfaca a anterior. Preferivel quando os
   dados ainda nao foram corrompidos.
3. **Ajuste manual via SQL** — so com registro do que foi feito. Nunca `DROP TABLE` sem backup.

Nao existe tabela de "feature flag" no banco nem variavel `VITE_ENABLE_*` no codigo. Para desligar
uma funcionalidade, o caminho e remover o deploy ou a policy, nao uma flag.

## Checklist pos-rollback

- [ ] `curl -I https://fuxico-v2.vercel.app/` devolve 200
- [ ] Login funciona (testar com uma conta real)
- [ ] `select count(*) from cron_job_failures where failed_at > now() - interval '1 hour';` sem crescimento
- [ ] Registrar o que aconteceu e por que

## Escalation

Nao ha on-call. O projeto tem um unico responsavel: o dono do produto. Ate ele ser avisado, os
sintomas ficam visiveis apenas pelos logs da Vercel e do Supabase.
