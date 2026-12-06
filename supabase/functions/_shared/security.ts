const DEFAULT_ALLOWED_ORIGINS = ['https://vpproperties.lk', 'https://www.vpproperties.lk'];

/**
 * Parses a comma-separated list of allowed origins into normalized origin strings
 * (scheme + host + optional port). Invalid entries are discarded.
 */
export function parseAllowedOrigins(raw: string | undefined): string[] {
  if (!raw || !raw.trim()) {
    return [...DEFAULT_ALLOWED_ORIGINS];
  }
  const origins: string[] = [];
  for (const part of raw.split(',')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        origins.push(parsed.origin.toLowerCase());
      }
    } catch {
      // Skip malformed origin entries
    }
  }
  return origins.length > 0 ? origins : [...DEFAULT_ALLOWED_ORIGINS];
}

/**
 * Builds strict CORS response headers restricted to allowlisted origins.
 * Returns Vary: Origin and omits wildcard '*' access.
 */
export function buildCorsHeaders(
  requestOrigin: string | null,
  allowedOrigins: string[],
  methods = 'POST, OPTIONS',
): Record<string, string> {
  const normalized = requestOrigin ? requestOrigin.trim().toLowerCase() : '';
  const matchedOrigin = allowedOrigins.includes(normalized)
    ? normalized
    : allowedOrigins[0] || DEFAULT_ALLOWED_ORIGINS[0];

  return {
    'Access-Control-Allow-Origin': matchedOrigin,
    'Access-Control-Allow-Headers':
      'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
    'Access-Control-Allow-Methods': methods,
    'Vary': 'Origin',
  };
}

/**
 * Validates a caller-supplied redirect origin against the strict server-side allowlist.
 * Returns the normalized origin if allowed, or null if untrusted/invalid.
 */
export function resolveSafeRedirectOrigin(
  requestedOrigin: unknown,
  allowedOrigins: string[],
): string | null {
  if (!requestedOrigin) {
    return allowedOrigins[0] || null;
  }
  if (typeof requestedOrigin !== 'string') {
    return null;
  }
  try {
    const parsed = new URL(requestedOrigin.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    // Reject URLs containing paths, query strings, credentials, or fragments
    if (
      parsed.username ||
      parsed.password ||
      (parsed.pathname !== '/' && parsed.pathname !== '') ||
      parsed.search ||
      parsed.hash
    ) {
      return null;
    }
    const normalized = parsed.origin.toLowerCase();
    return allowedOrigins.includes(normalized) ? normalized : null;
  } catch {
    return null;
  }
}

/**
 * Validates that a storage object path is a safe relative filename without path traversal.
 */
export function isSafeStorageObjectPath(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 255) return false;
  if (trimmed.includes('..') || trimmed.startsWith('/') || trimmed.includes('\\')) return false;
  if (/^https?:\/\//i.test(trimmed)) return false;
  return /^[a-zA-Z0-9._/-]+$/.test(trimmed);
}
