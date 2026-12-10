import { QueryProvider } from '../src/context/QueryProvider';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  act,
} from '@testing-library/react';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { AdminProvider, useAdmin } from '../src/context/AdminContext';
import { userAuthApi } from '../src/services/userAuthApi';
import { TokenManager } from '../src/services/config';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

function Probe() {
  const auth = useAuth(),
    admin = useAdmin();
  return (
    <>
      <span data-testid="identity">
        {auth.user?.name ?? 'guest'}:{admin.user?.name ?? 'guest'}:
        {String(admin.hasPermission('users.write'))}
      </span>
      <button
        onClick={() =>
          void auth.login({
            email: 'admin@example.com',
            password: 'StrongPassword123',
          })
        }
      >
        login
      </button>
      <button onClick={() => void admin.logout()}>logout</button>
    </>
  );
}
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});
describe('M08 shared auth state', () => {
  it('retains verified identity/cache on rotation and clears both on another tab switching accounts', async () => {
    const adminUser = { id: 'admin-id', name: 'Admin', email: 'admin@example.com', role: 'admin' as const, status: 'active' as const };
    const customer = { ...adminUser, id: 'customer-id', name: 'Customer', role: 'customer' as const };
    const profile = vi.spyOn(userAuthApi, 'getProfile').mockResolvedValueOnce(adminUser).mockResolvedValueOnce(customer);
    TokenManager.setTokens('access', 'refresh');
    const client = new QueryClient();
    render(<QueryClientProvider client={client}><AuthProvider><AdminProvider><Probe /></AdminProvider></AuthProvider></QueryClientProvider>);
    await waitFor(() => expect(screen.getByTestId('identity').textContent).toBe('Admin:Admin:true'));
    client.setQueryData(['private-record'], 'admin data');
    await act(async () => TokenManager.rotateTokens('rotated-access', 'rotated-refresh'));
    expect(profile).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('identity').textContent).toBe('Admin:Admin:true');
    expect(client.getQueryData(['private-record'])).toBe('admin data');
    localStorage.setItem('admin_accessToken', 'customer-access');
    localStorage.setItem('admin_refreshToken', 'customer-refresh');
    localStorage.setItem('medicalcare_sessionId', 'customer-session');
    await act(async () => window.dispatchEvent(new StorageEvent('storage', { key: 'medicalcare_sessionId' })));
    await waitFor(() => expect(screen.getByTestId('identity').textContent).toBe('Customer:Customer:false'));
    expect(client.getQueryData(['private-record'])).toBeUndefined();
  });
  it('derives admin identity and permissions from verified auth, never cached admin_user', async () => {
    localStorage.setItem(
      'admin_user',
      JSON.stringify({ name: 'Forged admin', role: 'admin' }),
    );
    vi.spyOn(userAuthApi, 'login').mockResolvedValue({
      user: {
        id: 'u1',
        name: 'Admin',
        email: 'admin@example.com',
        role: 'admin',
        status: 'active',
      },
      accessToken: 'a',
      refreshToken: 'r',
    });
    vi.spyOn(userAuthApi, 'logout').mockImplementation(async () => {
      TokenManager.clearTokens();
    });
    render(
      <QueryProvider>
        <AuthProvider>
          <AdminProvider>
            <Probe />
          </AdminProvider>
        </AuthProvider>
      </QueryProvider>,
    );
    expect(screen.getByTestId('identity').textContent).toBe(
      'guest:guest:false',
    );
    fireEvent.click(screen.getByText('login'));
    await waitFor(() =>
      expect(screen.getByTestId('identity').textContent).toBe(
        'Admin:Admin:true',
      ),
    );
    fireEvent.click(screen.getByText('logout'));
    await waitFor(() =>
      expect(screen.getByTestId('identity').textContent).toBe(
        'guest:guest:false',
      ),
    );
  });
});
