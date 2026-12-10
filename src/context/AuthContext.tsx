'use client';
import { AUTH_CHANGED, TokenManager } from '@/services/config';
import { userAuthApi } from '@/services/userAuthApi';
import type {
  AuthContextType,
  AuthState,
  LoginRequest,
  RegisterRequest,
  User,
} from '@/types/auth';
import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';
const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  isLoading: true,
};
type Action =
  | { type: 'session'; user: User; accessToken: string; refreshToken: string }
  | { type: 'reset'; loading: boolean }
  | { type: 'loading'; loading: boolean };
function reducer(state: AuthState, action: Action): AuthState {
  if (action.type === 'session')
    return {
      user: action.user,
      accessToken: action.accessToken,
      refreshToken: action.refreshToken,
      isAuthenticated: true,
      isLoading: false,
    };
  if (action.type === 'reset')
    return { ...initialState, isLoading: action.loading };
  return { ...state, isLoading: action.loading };
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [state, dispatch] = useReducer(reducer, initialState);
  const verified = useRef<{ sessionId: string | null; user: User } | null>(null);
  const previousIdentity = useRef<string | null>(null);
  useEffect(() => {
    let generation = 0,
      disposed = false;
    const synchronize = async () => {
      const current = ++generation;
      const access = TokenManager.getAccessToken(),
        refresh = TokenManager.getRefreshToken();
      const sessionId = TokenManager.getSessionId();
      if (!access || !refresh) {
        verified.current = null;
        dispatch({ type: 'reset', loading: false });
        return;
      }
      if (verified.current?.sessionId === sessionId) {
        dispatch({ type: 'session', user: verified.current.user, accessToken: access, refreshToken: refresh });
        return;
      }
      dispatch({ type: 'reset', loading: true });
      try {
        const user = await userAuthApi.getProfile();
        const accessToken = TokenManager.getAccessToken(),
          refreshToken = TokenManager.getRefreshToken();
        if (!disposed && current === generation && accessToken && refreshToken &&
            sessionId === TokenManager.getSessionId()) {
          verified.current = { sessionId, user };
          dispatch({ type: 'session', user, accessToken, refreshToken });
        }
      } catch (error: unknown) {
        if (!disposed && current === generation) {
          dispatch({ type: 'reset', loading: false });
          console.error('Không thể xác minh phiên đăng nhập', error);
        }
      }
    };
    const onChange = () => {
      void synchronize();
    };
    const onStorage = (event: StorageEvent) => {
      if (
        event.key === null ||
        event.key === 'admin_accessToken' ||
        event.key === 'admin_refreshToken' ||
        event.key === 'medicalcare_sessionId'
      )
        onChange();
    };
    window.addEventListener(AUTH_CHANGED, onChange);
    window.addEventListener('storage', onStorage);
    void synchronize();
    return () => {
      disposed = true;
      generation++;
      window.removeEventListener(AUTH_CHANGED, onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);
  useEffect(() => {
    const identity = state.user?.id ?? null;
    if (previousIdentity.current === identity) return;
    previousIdentity.current = identity;
    // Reset data and cancel old requests, but retain active query observers so
    // they can refetch. clear() detaches them and can leave mounted UI pending.
    void queryClient.resetQueries();
  }, [state.user?.id, queryClient]);
  const commit = (response: Awaited<ReturnType<typeof userAuthApi.login>>) =>
    dispatch({ type: 'session', ...response });
  const login = async (input: LoginRequest) => {
    dispatch({ type: 'loading', loading: true });
    try {
      commit(await userAuthApi.login(input));
    } catch (error) {
      dispatch({ type: 'loading', loading: false });
      throw error;
    }
  };
  const register = async (input: RegisterRequest) => {
    dispatch({ type: 'loading', loading: true });
    try {
      commit(await userAuthApi.register(input));
    } catch (error) {
      dispatch({ type: 'loading', loading: false });
      throw error;
    }
  };
  const logout = async () => {
    const sessionId = TokenManager.getSessionId();
    try {
      await userAuthApi.logout();
    } finally {
      if (TokenManager.getSessionId() === sessionId || !TokenManager.getSessionId())
        dispatch({ type: 'reset', loading: false });
    }
  };
  const refreshTokens = async () => {
    const token = TokenManager.getRefreshToken();
    if (!token) throw new Error('Cần đăng nhập');
    await userAuthApi.refreshToken();
  };
  const updateProfile = async () => {
    const sessionId = TokenManager.getSessionId();
    const user = await userAuthApi.getProfile(),
      accessToken = TokenManager.getAccessToken(),
      refreshToken = TokenManager.getRefreshToken();
    if (accessToken && refreshToken && sessionId === TokenManager.getSessionId()) {
      verified.current = { sessionId, user };
      dispatch({ type: 'session', user, accessToken, refreshToken });
    }
  };
  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        refreshTokens,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
export function useAuth(): AuthContextType {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth phải được sử dụng trong AuthProvider');
  return value;
}
export default AuthContext;
