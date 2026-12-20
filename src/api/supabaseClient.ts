/**
 * Primary Supabase REST / Auth / Storage / Edge Functions client.
 * Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local`.
 *
 * Security: NEVER place a `service_role` or secret key in any `VITE_*` variable.
 */

export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
export const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';

export const REFRESH_TOKEN_KEY = 'yatra_sb_refresh';

export const isSupabaseConfigured = (): boolean =>
  Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);

function assertConfigured(): void {
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your environment.'
    );
  }
}

export function supabaseHeaders(accessToken?: string | null, extra?: Record<string, string>) {
  const token = accessToken ?? (typeof window !== 'undefined' ? window.yatraToken : null) ?? null;
  const headers: Record<string, string> = {
    apikey: SUPABASE_PUBLISHABLE_KEY,
    'Content-Type': 'application/json',
    ...extra,
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export async function supabaseRest<T>(
  path: string,
  options: RequestInit & { accessToken?: string | null; prefer?: string } = {}
): Promise<T> {
  assertConfigured();
  const { accessToken, prefer, headers, ...rest } = options;
  const mergedHeaders = supabaseHeaders(accessToken, {
    ...(prefer ? { Prefer: prefer } : {}),
    ...(headers as Record<string, string> | undefined),
  });

  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path.replace(/^\//, '')}`, {
    ...rest,
    headers: mergedHeaders,
  });

  if (!response.ok) {
    const text = await response.text();
    let message = `Supabase request failed (${response.status})`;
    try {
      const parsed = JSON.parse(text) as { message?: string; error_description?: string; hint?: string };
      message = parsed.message || parsed.error_description || parsed.hint || message;
    } catch {
      if (text) message = text;
    }
    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export async function supabaseRestWithCount<T>(
  path: string,
  options: RequestInit & { accessToken?: string | null } = {}
): Promise<{ items: T[]; totalCount: number }> {
  assertConfigured();
  const { accessToken, headers, ...rest } = options;
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path.replace(/^\//, '')}`, {
    ...rest,
    headers: supabaseHeaders(accessToken, {
      Prefer: 'count=exact',
      ...(headers as Record<string, string> | undefined),
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Supabase request failed (${response.status})`);
  }

  const contentRange = response.headers.get('content-range') || '';
  const totalPart = contentRange.split('/')[1];
  const items = (await response.json()) as T[];
  const totalCount = totalPart && totalPart !== '*' ? Number(totalPart) : items.length;
  return { items, totalCount };
}

export async function supabaseAuth<T>(
  path: string,
  options: RequestInit & { accessToken?: string | null } = {}
): Promise<T> {
  assertConfigured();
  const { accessToken, headers, ...rest } = options;
  const response = await fetch(`${SUPABASE_URL}/auth/v1/${path.replace(/^\//, '')}`, {
    ...rest,
    headers: supabaseHeaders(accessToken, headers as Record<string, string> | undefined),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = data as { msg?: string; error_description?: string; message?: string };
    throw new Error(err.msg || err.error_description || err.message || 'Authentication failed.');
  }
  return data as T;
}

export async function supabaseFunction<T>(
  name: string,
  body: unknown,
  accessToken?: string | null
): Promise<T> {
  assertConfigured();
  const response = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
    method: 'POST',
    headers: supabaseHeaders(accessToken),
    body: JSON.stringify(body),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const err = data as { message?: string; error?: string };
    throw new Error(err.message || err.error || `Edge function ${name} failed.`);
  }
  return data as T;
}

export async function supabaseUpload(
  bucket: 'media' | 'kyc',
  objectPath: string,
  file: File,
  accessToken?: string | null
): Promise<{ path: string; publicUrl: string }> {
  assertConfigured();
  const token = accessToken ?? (typeof window !== 'undefined' ? window.yatraToken : null) ?? null;
  const cleanPath = objectPath.replace(/^\//, '');
  const response = await fetch(`${SUPABASE_URL}/storage/v1/object/${bucket}/${cleanPath}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_PUBLISHABLE_KEY,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'Content-Type': file.type || 'application/octet-stream',
      'x-upsert': 'true',
    },
    body: file,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `Upload failed (${response.status}).`);
  }

  return {
    path: cleanPath,
    publicUrl: `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${cleanPath}`,
  };
}
