'use client';
import type {
  AdminLoginRequest,
  AdminUser,
  Permission,
  UserRole,
} from '@/types/admin';
import { createContext, useContext, type ReactNode } from 'react';
import { useAuth } from './AuthContext';
interface AdminContextType {
  user: AdminUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  permissions: Permission[];
  login: (input: AdminLoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (permission: Permission) => boolean;
  hasRole: (role: UserRole) => boolean;
  canAccessAdmin: () => boolean;
}
const permissions: Permission[] = [
  'users.read',
  'users.write',
  'users.delete',
  'doctors.read',
  'doctors.write',
  'doctors.delete',
  'appointments.read',
  'appointments.write',
  'appointments.delete',
  'orders.read',
  'orders.write',
  'orders.delete',
  'news.read',
  'news.write',
  'news.delete',
  'audit.read',
  'admin.read',
  'admin.write',
];
const Context = createContext<AdminContextType | undefined>(undefined);
export function AdminProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const allowed = auth.user?.role === 'admin';
  const granted = allowed ? permissions : [];
  const login = async (input: AdminLoginRequest) => {
    await auth.login(input);
  };
  return (
    <Context.Provider
      value={{
        ...auth,
        user: auth.user,
        login,
        permissions: granted,
        hasPermission: (permission) => granted.includes(permission),
        hasRole: (role) => auth.user?.role === role,
        canAccessAdmin: () => allowed,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useAdmin(): AdminContextType {
  const value = useContext(Context);
  if (!value) throw new Error('useAdmin phải được sử dụng trong AdminProvider');
  return value;
}
export default Context;
