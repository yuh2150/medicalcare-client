import axios from 'axios';

/**
 * Redacted client logger that prevents leaking Authorization headers or raw
 * AxiosError request configs into browser DevTools.
 */
export function logClientError(context: string, error: unknown): void {
  if (process.env.NODE_ENV === 'test') return;
  if (axios.isAxiosError(error)) {
    const status = error.response?.status ?? 'network';
    const method = error.config?.method?.toUpperCase() ?? 'REQ';
    const url = error.config?.url ?? '';
    console.error(`[${context}] ${method} ${url} failed (${status})`);
    return;
  }
  const message = error instanceof Error ? error.message : 'Unknown error';
  console.error(`[${context}] ${message}`);
}

export function safeRedirectPath(
  candidate: string | null | undefined,
  fallback: string,
): string {
  if (!candidate || !/^\/(?!\/)/.test(candidate)) {
    return fallback;
  }
  return candidate;
}
