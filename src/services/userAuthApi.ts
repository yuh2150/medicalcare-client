import type {
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  User,
} from '@/types/auth';
import { z } from 'zod';
import { apiClient, refreshSession, TokenManager } from './config';
import { userSchema } from './models';
export type UserAuthResponse = AuthResponse;
export type UserLoginRequest = LoginRequest;
export type UserRegisterRequest = RegisterRequest;
const authResponseSchema = z.object({
  user: userSchema,
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});
export const userAuthApi = {
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    const sessionId = TokenManager.getSessionId();
    const response = await apiClient.post<unknown>('/auth/login', credentials);
    const data = authResponseSchema.parse(response.data);
    if (sessionId !== TokenManager.getSessionId())
      throw new Error('Phiên đăng nhập đã thay đổi; vui lòng thử lại');
    TokenManager.setTokens(data.accessToken, data.refreshToken);
    return data;
  },
  async register(input: RegisterRequest): Promise<AuthResponse> {
    const sessionId = TokenManager.getSessionId();
    const data = authResponseSchema.parse(
      (await apiClient.post<unknown>('/auth/register', input)).data,
    );
    if (sessionId !== TokenManager.getSessionId())
      throw new Error('Phiên đăng nhập đã thay đổi; vui lòng thử lại');
    TokenManager.setTokens(data.accessToken, data.refreshToken);
    return data;
  },
  async logout(): Promise<void> {
    const sessionId = TokenManager.getSessionId();
    try {
      await apiClient.post('/auth/logout');
    } finally {
      if (TokenManager.getSessionId() === sessionId) TokenManager.clearTokens();
    }
  },
  refreshToken: () => refreshSession(),
  async getProfile(): Promise<User> {
    return userSchema.parse(
      (await apiClient.get<unknown>('/auth/profile')).data,
    );
  },
  async updateProfile(
    input: Pick<User, 'name' | 'phone' | 'avatar'>,
  ): Promise<User> {
    return userSchema.parse(
      (await apiClient.put<unknown>('/auth/profile', input)).data,
    );
  },
};
