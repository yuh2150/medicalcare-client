import type { AdminAuthResponse, AdminLoginRequest } from '@/types/admin';
import { userAuthApi } from './userAuthApi';
export const authApi = {
  async login(credentials: AdminLoginRequest): Promise<AdminAuthResponse> {
    const response = await userAuthApi.login(credentials);
    if (response.user.role !== 'admin') {
      await userAuthApi.logout();
      throw new Error('Bạn không có quyền truy cập trang quản trị');
    }
    return response;
  },
  logout: userAuthApi.logout,
  refreshToken: () => userAuthApi.refreshToken(),
};
