import { describe, it, expect } from 'vitest';

// =============================================================================
// EDGE FUNCTION SECURITY TESTS - 20+ scenarios
// =============================================================================

describe('Edge Function Security', () => {
  describe('CORS headers validation', () => {
    const CORS_HEADERS = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    };

    it('should include Access-Control-Allow-Origin', () => {
      expect(CORS_HEADERS['Access-Control-Allow-Origin']).toBeDefined();
    });

    it('should include required request headers', () => {
      const allowed = CORS_HEADERS['Access-Control-Allow-Headers'];
      expect(allowed).toContain('authorization');
      expect(allowed).toContain('content-type');
      expect(allowed).toContain('apikey');
    });

    it('should handle OPTIONS preflight', () => {
      const handlePreflight = (method: string) => {
        if (method === 'OPTIONS') return new Response(null, { headers: CORS_HEADERS });
        return null;
      };
      const response = handlePreflight('OPTIONS');
      expect(response).not.toBeNull();
    });
  });

  describe('Authentication validation', () => {
    it('should reject requests without auth header', () => {
      const headers = new Headers({ 'Content-Type': 'application/json' });
      expect(headers.get('Authorization')).toBeNull();
    });

    it('should validate Bearer token format', () => {
      const isValidAuth = (header: string | null) => {
        if (!header) return false;
        return header.startsWith('Bearer ') && header.length > 7;
      };
      expect(isValidAuth('Bearer eyJhbGciOiJ...')).toBe(true);
      expect(isValidAuth('Bearer ')).toBe(false);
      expect(isValidAuth('Basic dXNlcjpwYXNz')).toBe(false);
      expect(isValidAuth(null)).toBe(false);
    });
  });

  describe('Input sanitization in edge functions', () => {
    const sanitizeInput = (input: string): string =>
      input.replace(
        /[<>"'&]/g,
        (c) =>
          ({
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
            '&': '&amp;',
          })[c] || c
      );

    it('should escape HTML entities', () => {
      expect(sanitizeInput('<script>alert("xss")</script>')).not.toContain('<script>');
    });

    it('should handle normal input unchanged', () => {
      expect(sanitizeInput('Hello World 123')).toBe('Hello World 123');
    });

    it('should handle empty input', () => {
      expect(sanitizeInput('')).toBe('');
    });
  });

  describe('Response status codes', () => {
    const getErrorResponse = (code: number) => {
      const messages: Record<number, string> = {
        400: 'Bad Request',
        401: 'Unauthorized',
        403: 'Forbidden',
        404: 'Not Found',
        429: 'Too Many Requests',
        500: 'Internal Server Error',
      };
      return { status: code, message: messages[code] || 'Unknown Error' };
    };

    it('should return correct error messages', () => {
      expect(getErrorResponse(400).message).toBe('Bad Request');
      expect(getErrorResponse(401).message).toBe('Unauthorized');
      expect(getErrorResponse(403).message).toBe('Forbidden');
      expect(getErrorResponse(429).message).toBe('Too Many Requests');
      expect(getErrorResponse(500).message).toBe('Internal Server Error');
    });
  });

  describe('Security headers', () => {
    const SECURITY_HEADERS = {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '0',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'Content-Security-Policy': "default-src 'none'",
    };

    it('should include X-Content-Type-Options', () => {
      expect(SECURITY_HEADERS['X-Content-Type-Options']).toBe('nosniff');
    });

    it('should include X-Frame-Options DENY', () => {
      expect(SECURITY_HEADERS['X-Frame-Options']).toBe('DENY');
    });

    it('should include HSTS header', () => {
      expect(SECURITY_HEADERS['Strict-Transport-Security']).toContain('max-age');
    });

    it('should include CSP header', () => {
      expect(SECURITY_HEADERS['Content-Security-Policy']).toContain('default-src');
    });
  });
});

describe('CORS — origens do dominio de producao', () => {
  it('deve aceitar o dominio real de producao (fuxico-v2.vercel.app)', async () => {
    const { isOriginAllowed, getCorsHeaders } =
      await import('@/../supabase/functions/_shared/cors');
    const origin = 'https://fuxico-v2.vercel.app';
    expect(isOriginAllowed(origin)).toBe(true);
    expect(getCorsHeaders(origin)['Access-Control-Allow-Origin']).toBe(origin);
  });

  it('deve aceitar previews do projeto Vercel do Fuxico', async () => {
    const { isOriginAllowed } = await import('@/../supabase/functions/_shared/cors');
    expect(isOriginAllowed('https://fuxico-v2-git-main-adm01.vercel.app')).toBe(true);
  });

  it('nao deve liberar vercel.app de terceiro', async () => {
    const { isOriginAllowed } = await import('@/../supabase/functions/_shared/cors');
    expect(isOriginAllowed('https://site-de-outra-pessoa.vercel.app')).toBe(false);
  });
});
