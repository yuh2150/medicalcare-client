import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios';

export interface ApiEnvelope<T> {
  success: true;
  data: T;
  timestamp: string;
  path: string;
}
export function apiBaseUrl(
  input = process.env.NEXT_PUBLIC_API_URL?.trim() || '/api/v1',
): string {
  const url = input.replace(/\/$/, '');
  return /^https?:\/\/[^/]+$/.test(url) ? url + '/api/v1' : url;
}
export const API_BASE_URL = apiBaseUrl();
export const AUTH_CHANGED = 'medicalcare:auth-changed';
const LEGACY_ACCESS = 'admin_accessToken',
  LEGACY_REFRESH = 'admin_refreshToken',
  SESSION = 'medicalcare_sessionId';

// Security: keep JWTs in memory only (never in localStorage).
// Refresh persistence across page reloads relies on Core's HttpOnly cookie.
let memoryAccessToken: string | null = null;
let memoryRefreshToken: string | null = null;
let memorySessionId: string | null = null;

function purgeLegacyLocalStorageTokens(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(LEGACY_ACCESS);
    localStorage.removeItem(LEGACY_REFRESH);
    localStorage.removeItem('admin_user');
  } catch {
    // Ignore storage access errors in restricted environments
  }
}

type AuthBroadcastMessage =
  | {
      type: 'rotated';
      sessionId: string;
      accessToken: string;
      refreshToken: string;
    }
  | { type: 'cleared' };

const authChannel =
  typeof BroadcastChannel !== 'undefined'
    ? new BroadcastChannel('medicalcare:auth')
    : null;

if (authChannel) {
  authChannel.onmessage = (event: MessageEvent<AuthBroadcastMessage>) => {
    const msg = event.data;
    if (!msg) return;
    if (msg.type === 'cleared') {
      memoryAccessToken = null;
      memoryRefreshToken = null;
      memorySessionId = null;
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event(AUTH_CHANGED));
      }
    } else if (
      msg.type === 'rotated' &&
      msg.sessionId &&
      msg.sessionId === memorySessionId
    ) {
      memoryAccessToken = msg.accessToken;
      memoryRefreshToken = msg.refreshToken;
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event(AUTH_CHANGED));
      }
    }
  };
}

export class TokenManager {
  static getSessionId(): string | null {
    if (!this.getAccessToken() && !this.getRefreshToken()) return null;
    if (!memorySessionId && typeof window !== 'undefined') {
      memorySessionId = localStorage.getItem(SESSION) || crypto.randomUUID();
      localStorage.setItem(SESSION, memorySessionId);
    }
    return memorySessionId;
  }
  static getAccessToken(): string | null {
    return typeof window === 'undefined' ? null : memoryAccessToken;
  }
  static getRefreshToken(): string | null {
    return typeof window === 'undefined' ? null : memoryRefreshToken;
  }
  static setTokens(accessToken: string, refreshToken: string): void {
    if (typeof window === 'undefined') return;
    purgeLegacyLocalStorageTokens();
    memorySessionId = crypto.randomUUID();
    localStorage.setItem(SESSION, memorySessionId);
    this.storeTokens(accessToken, refreshToken);
  }
  static rotateTokens(accessToken: string, refreshToken: string): void {
    if (typeof window === 'undefined') return;
    purgeLegacyLocalStorageTokens();
    this.getSessionId();
    this.storeTokens(accessToken, refreshToken);
    if (authChannel && memorySessionId) {
      authChannel.postMessage({
        type: 'rotated',
        sessionId: memorySessionId,
        accessToken,
        refreshToken,
      } satisfies AuthBroadcastMessage);
    }
  }
  private static storeTokens(accessToken: string, refreshToken: string): void {
    memoryAccessToken = accessToken;
    memoryRefreshToken = refreshToken;
    window.dispatchEvent(new Event(AUTH_CHANGED));
  }
  static clearTokens(): void {
    if (typeof window === 'undefined') return;
    memoryAccessToken = null;
    memoryRefreshToken = null;
    memorySessionId = null;
    purgeLegacyLocalStorageTokens();
    localStorage.removeItem(SESSION);
    if (authChannel) {
      authChannel.postMessage({ type: 'cleared' } satisfies AuthBroadcastMessage);
    }
    window.dispatchEvent(new Event(AUTH_CHANGED));
  }
  static isTokenExpired(token: string): boolean {
    try {
      const body: unknown = JSON.parse(
        atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')),
      );
      return (
        !isRecord(body) ||
        typeof body.exp !== 'number' ||
        body.exp <= Date.now() / 1000
      );
    } catch {
      return true;
    }
  }
}
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
export function unwrapEnvelope(value: unknown): unknown {
  if (!isRecord(value) || value.success !== true || !('data' in value))
    throw new Error('Invalid API response contract');
  return value.data;
}
export function errorMessage(error: unknown): string {
  if (axios.isAxiosError<unknown>(error) && isRecord(error.response?.data)) {
    const message = error.response.data.message;
    if (typeof message === 'string') return message;
    if (
      Array.isArray(message) &&
      message.every((item) => typeof item === 'string')
    )
      return message.join('; ');
  }
  return error instanceof Error ? error.message : 'Yêu cầu thất bại';
}
interface Tokens {
  accessToken: string;
  refreshToken: string;
}
function parseTokens(value: unknown): Tokens {
  if (
    !isRecord(value) ||
    typeof value.accessToken !== 'string' ||
    typeof value.refreshToken !== 'string'
  )
    throw new Error('Invalid authentication response');
  return { accessToken: value.accessToken, refreshToken: value.refreshToken };
}
export const sessionClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  withCredentials: true,
});
let refreshing: Promise<Tokens> | null = null;
let refreshingToken: string | null = null;
export function refreshSession(): Promise<Tokens> {
  const refreshToken = TokenManager.getRefreshToken();
  const sessionId = TokenManager.getSessionId();
  if (!refreshToken)
    return Promise.reject(new Error('Phiên đăng nhập đã hết hạn'));
  if (refreshing && refreshingToken === refreshToken) return refreshing;
  const rotate = async (): Promise<Tokens> => {
    if (TokenManager.getSessionId() !== sessionId)
      throw new Error('Phiên đăng nhập đã thay đổi; vui lòng thử lại');
    // Another tab may have rotated while this tab waited for the origin-wide lock.
    if (TokenManager.getRefreshToken() !== refreshToken) {
      const accessToken = TokenManager.getAccessToken();
      const currentRefresh = TokenManager.getRefreshToken();
      if (accessToken && currentRefresh && !TokenManager.isTokenExpired(accessToken))
        return { accessToken, refreshToken: currentRefresh };
      throw new Error('Phiên đăng nhập đã thay đổi; vui lòng thử lại');
    }
    const response = await sessionClient.post<unknown>('/auth/refresh', { refreshToken });
      const tokens = parseTokens(unwrapEnvelope(response.data));
      if (TokenManager.getRefreshToken() !== refreshToken ||
          TokenManager.getSessionId() !== sessionId)
        throw new Error('Phiên đăng nhập đã thay đổi; vui lòng thử lại');
      TokenManager.rotateTokens(tokens.accessToken, tokens.refreshToken);
      return tokens;
  };
  const operation = typeof navigator !== 'undefined' && navigator.locks
    ? navigator.locks.request('medicalcare:refresh', { signal: AbortSignal.timeout(30000) }, rotate)
    : rotate();
  const pending: Promise<Tokens> = Promise.resolve(operation)
    .catch((error: unknown) => {
      if (
        axios.isAxiosError(error) &&
        error.response?.status === 401 &&
        TokenManager.getRefreshToken() === refreshToken &&
        TokenManager.getSessionId() === sessionId
      )
        TokenManager.clearTokens();
      throw error;
    })
    .finally(() => {
      if (refreshing === pending) {
        refreshing = null;
        refreshingToken = null;
      }
    });
  refreshing = pending;
  refreshingToken = refreshToken;
  return pending;
}
export function createApiClient(baseURL: string): AxiosInstance {
  const client = axios.create({ baseURL, timeout: 30000, withCredentials: true });
  type SessionRequest = InternalAxiosRequestConfig & {
    sessionId?: string | null;
    retried?: boolean;
  };
  const assertSession = (config: SessionRequest) => {
    if (config.sessionId !== undefined &&
        config.sessionId !== TokenManager.getSessionId())
      throw new Error('Phiên đăng nhập đã thay đổi; vui lòng thử lại');
  };
  client.interceptors.request.use(
    async (config: SessionRequest) => {
      if (
        config.params &&
        typeof config.params === 'object' &&
        !(config.params instanceof URLSearchParams)
      )
        config.params = Object.fromEntries(
          Object.entries(config.params).filter(
            ([, value]) =>
              value !== '' && value !== undefined && value !== null,
          ),
        );
      const isAuthentication = /^\/auth\/(login|register|refresh)$/.test(
        config.url ?? '',
      );
      if (!isAuthentication) {
        assertSession(config);
        config.sessionId = TokenManager.getSessionId();
      }
      let token = TokenManager.getAccessToken();
      if (
        !isAuthentication &&
        token &&
        TokenManager.isTokenExpired(token) &&
        TokenManager.getRefreshToken()
      )
        token = (await refreshSession()).accessToken;
      assertSession(config);
      if (!isAuthentication && token)
        config.headers.Authorization = 'Bearer ' + token;
      return config;
    },
  );
  client.interceptors.response.use(
    (response) => {
      assertSession(response.config);
      if (response.status !== 204 && !['blob', 'arraybuffer'].includes(response.config.responseType ?? ''))
        response.data = unwrapEnvelope(response.data);
      return response;
    },
    async (error: AxiosError) => {
      const original = error.config as SessionRequest | undefined;
      if (original) assertSession(original);
      if (
        error.response?.status === 401 &&
        original &&
        !original.retried &&
        !/^\/auth\/(login|register|refresh)$/.test(original.url ?? '') &&
        TokenManager.getRefreshToken()
      ) {
        original.retried = true;
        const currentToken = TokenManager.getAccessToken();
        const accessToken = currentToken &&
          !TokenManager.isTokenExpired(currentToken) &&
          original.headers.Authorization !== 'Bearer ' + currentToken
            ? currentToken
            : (await refreshSession()).accessToken;
        assertSession(original);
        original.headers.Authorization = 'Bearer ' + accessToken;
        return client(original);
      }
      throw error;
    },
  );
  return client;
}
export const apiClient = createApiClient(API_BASE_URL);
export const adminApiClient = apiClient;
