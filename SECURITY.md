# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.x.x   | :white_check_mark: |
| < 1.0   | :x:                |

## Reporting a Vulnerability

If you discover a security vulnerability, please send an email to
security@fuxico.app. Do NOT create a public GitHub issue.

### What to include:

- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

### Response Timeline:

- Initial response: 24 hours
- Status update: 72 hours
- Resolution: 7-14 days (depending on severity)

## Security Measures

### 🔒 IP Whitelist

22 das 52 Edge Functions usam `protectedHandler` (`_shared/security-middleware.ts`), que aplica a
whitelist. Ela **só bloqueia tráfego anônimo**: requisições com Bearer token seguem para a validação de
JWT/role dentro de cada função — senão o dashboard ficaria inacessível para qualquer usuário real. As
demais funções têm autorização própria (JWT/`has_role`, `SEQUENCE_WEBHOOK_SECRET` ou `verifyCronRequest`).

**Configuration:**

1. `supabase secrets set ALLOWED_IPS=203.0.113.50,198.51.100.25` — o código lê **`ALLOWED_IPS`**
   (`ip-whitelist.ts:25`), não `WHITELISTED_IPS`
2. Or edit `supabase/functions/_shared/ip-whitelist.ts`

**See:** [docs/IP-SECURITY.md](docs/IP-SECURITY.md) for detailed configuration.

### Other Security Measures

- ✅ All data encrypted at rest and in transit
- ✅ Row Level Security (RLS) on all database tables
- ✅ Rate limiting on all API endpoints (100 req/min)
- ✅ Input validation with Zod schemas
- ✅ CORS restricted to allowed origins
- ✅ JWT authentication with expiration
- ✅ Security headers on all responses
- ✅ Request logging and monitoring

## Security Headers

All responses include:

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: 0
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

`X-XSS-Protection: 0` (e não `1; mode=block`) é intencional: o filtro XSS de navegadores antigos
introduz vulnerabilidades próprias e é ignorado por todos os navegadores atuais, que usam CSP. O valor
`0` desliga o filtro herdado — é o que `nginx.conf:17` já envia.

## Rate Limiting

| Endpoint Type     | Limit        |
| ----------------- | ------------ |
| Public (tracking) | 1000 req/min |
| Authenticated     | 100 req/min  |
| Admin             | 200 req/min  |

## Audit Logging

All access attempts are logged:

- Successful accesses
- Blocked IPs
- Rate limit violations
- Authentication failures
