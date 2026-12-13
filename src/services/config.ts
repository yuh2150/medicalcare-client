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
const ACCESS = 'admin_accessToken',
  REFRESH = 'admin_refreshToken',
  SESSION = 'medicalcare_sessionId';
export class TokenManager {
  static getSessionId(): string | null {
    if (!this.getAccessToken() || !this.getRefreshToken()) return null;
    // Adopt existing sessions without changing or discarding their credentials.
    let sessionId = localStorage.getItem(SESSION);
    if (!sessionId) {
      sessionId = crypto.randomUUID();
      localStorage.setItem(SESSION, sessionId);
    }
    return sessionId;
  }
  static getAccessToken(): string | null {
    return typeof window === 'undefined' ? null : localStorage.getItem(ACCESS);
  }
  static getRefreshToken(): string | null {
    return typeof window === 'undefined' ? null : localStorage.getItem(REFRESH);
  }
  static setTokens(accessToken: string, refreshToken: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(SESSION, crypto.randomUUID());
    this.storeTokens(accessToken, refreshToken);
  }
  static rotateTokens(accessToken: string, refreshToken: string): void {
    if (typeof window === 'undefined') return;
    this.getSessionId();
    this.storeTokens(accessToken, refreshToken);
  }
  private static storeTokens(accessToken: string, refreshToken: string): void {
    localStorage.setItem(ACCESS, accessToken);
    localStorage.setItem(REFRESH, refreshToken);
    window.dispatchEvent(new Event(AUTH_CHANGED));
  }
  static clearTokens(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(ACCESS);
    localStorage.removeItem(REFRESH);
    localStorage.removeItem(SESSION);
    localStorage.removeItem('admin_user');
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
  const client = axios.create({ baseURL, timeout: 30000 });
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
