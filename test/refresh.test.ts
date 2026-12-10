import MockAdapter from 'axios-mock-adapter';
import { afterEach, expect, it } from 'vitest';
import {
  createApiClient,
  sessionClient,
  TokenManager,
  apiClient,
} from '../src/services/config';
import { userAuthApi } from '../src/services/userAuthApi';

const client = createApiClient('/api/v1'),
  resources = new MockAdapter(client),
  auth = new MockAdapter(sessionClient),
  identity = new MockAdapter(apiClient);
const token = (exp: number) =>
  'e30.' + btoa(JSON.stringify({ exp })) + '.signature';
afterEach(() => {
  resources.reset();
  auth.reset();
  identity.reset();
  TokenManager.clearTokens();
});
it('M06 refreshes once for concurrent expired requests without losing the valid refresh token', async () => {
  TokenManager.setTokens(token(1), 'valid-refresh-token');
  auth
    .onPost('/auth/refresh', { refreshToken: 'valid-refresh-token' })
    .reply(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10));
      return [
        200,
        {
          success: true,
          data: {
            accessToken: token(Date.now() / 1000 + 600),
            refreshToken: 'rotated-refresh-token',
          },
        },
      ];
    });
  resources
    .onGet('/protected')
    .reply(200, { success: true, data: { ok: true } });
  const responses = await Promise.all([
    client.get('/protected'),
    client.get('/protected'),
  ]);
  expect(auth.history.post).toHaveLength(1);
  expect(responses.map((response) => response.data)).toEqual([
    { ok: true },
    { ok: true },
  ]);
  expect(TokenManager.getRefreshToken()).toBe('rotated-refresh-token');
});
it('does not erase tokens on a temporary refresh network failure', async () => {
  TokenManager.setTokens(token(1), 'valid-refresh-token');
  auth.onPost('/auth/refresh').networkError();
  await expect(client.get('/protected')).rejects.toThrow();
  expect(TokenManager.getRefreshToken()).toBe('valid-refresh-token');
});

it('M06 preserves credentials when the authentication store returns 503', async () => {
  TokenManager.setTokens(token(1), 'valid-refresh-token');
  auth.onPost('/auth/refresh').reply(503, { message: 'Authentication service is temporarily unavailable' });
  await expect(client.get('/protected')).rejects.toThrow();
  expect(TokenManager.getRefreshToken()).toBe('valid-refresh-token');
});

it('M06/M08 cannot overwrite a new account after an earlier refresh resolves', async () => {
  TokenManager.setTokens(token(1), 'old-account');
  let resolveReply: ((reply: [number, unknown]) => void) | undefined;
  auth.onPost('/auth/refresh').reply(
    () =>
      new Promise<[number, unknown]>((resolve) => {
        resolveReply = resolve;
      }),
  );
  const pending = client.get('/protected');
  // Wait for the adapter to receive the request, without advancing the refresh result.
  while (!resolveReply) await new Promise((resolve) => setTimeout(resolve, 0));
  TokenManager.setTokens(token(Date.now() / 1000 + 600), 'new-account');
  resolveReply([
    200,
    {
      success: true,
      data: {
        accessToken: token(Date.now() / 1000 + 600),
        refreshToken: 'old-rotated',
      },
    },
  ]);
  await expect(pending).rejects.toThrow('thay đổi');
  expect(TokenManager.getRefreshToken()).toBe('new-account');
});

it('M06/M08 never retries an earlier mutation with credentials from a different login', async () => {
  TokenManager.setTokens(token(Date.now() / 1000 + 600), 'first-account');
  let finish: ((reply: [number, unknown]) => void) | undefined;
  resources.onPost('/protected').replyOnce(
    () => new Promise<[number, unknown]>((resolve) => { finish = resolve; }),
  );
  resources.onPost('/protected').reply(200, { success: true, data: { changed: true } });
  auth.onPost('/auth/refresh').reply(200, { success: true, data: {
    accessToken: token(Date.now() / 1000 + 600), refreshToken: 'second-rotated',
  } });
  const pending = client.post('/protected', { notes: 'first account data' });
  while (!finish) await new Promise((resolve) => setTimeout(resolve, 0));
  TokenManager.setTokens(token(Date.now() / 1000 + 600), 'second-account');
  finish([401, { message: 'Token expired' }]);
  await expect(pending).rejects.toThrow('thay đổi');
  expect(resources.history.post).toHaveLength(1);
  expect(auth.history.post).toHaveLength(0);
  expect(TokenManager.getRefreshToken()).toBe('second-account');
});

it('M08 rejects data arriving from the previous session after logout', async () => {
  TokenManager.setTokens(token(Date.now() / 1000 + 600), 'first-account');
  let finish: ((reply: [number, unknown]) => void) | undefined;
  resources.onGet('/protected').reply(
    () => new Promise<[number, unknown]>((resolve) => { finish = resolve; }),
  );
  const pending = client.get('/protected');
  while (!finish) await new Promise((resolve) => setTimeout(resolve, 0));
  TokenManager.clearTokens();
  finish([200, { success: true, data: { privateRecord: 'first account' } }]);
  await expect(pending).rejects.toThrow('thay đổi');
});

it('M08 an earlier logout cannot clear credentials from a later login', async () => {
  TokenManager.setTokens(token(Date.now() / 1000 + 600), 'first-account');
  let finish: ((reply: [number, unknown]) => void) | undefined;
  identity.onPost('/auth/logout').reply(
    () => new Promise<[number, unknown]>((resolve) => { finish = resolve; }),
  );
  const pending = userAuthApi.logout();
  while (!finish) await new Promise((resolve) => setTimeout(resolve, 0));
  TokenManager.setTokens(token(Date.now() / 1000 + 600), 'second-account');
  finish([200, { success: true, data: { message: 'Logged out' } }]);
  await expect(pending).rejects.toThrow('thay đổi');
  expect(TokenManager.getRefreshToken()).toBe('second-account');
});

it('M06 a delayed 401 reuses a completed rotation within the same session', async () => {
  const oldToken = token(Date.now() / 1000 + 600);
  const nextToken = token(Date.now() / 1000 + 1200);
  TokenManager.setTokens(oldToken, 'first-refresh');
  let finish: ((reply: [number, unknown]) => void) | undefined;
  resources.onGet('/delayed').replyOnce(
    () => new Promise<[number, unknown]>((resolve) => { finish = resolve; }),
  );
  resources.onGet('/delayed').reply(200, { success: true, data: 'ok' });
  resources.onGet('/rotate').replyOnce(401);
  resources.onGet('/rotate').reply(200, { success: true, data: 'ok' });
  auth.onPost('/auth/refresh').reply(200, { success: true, data: {
    accessToken: nextToken, refreshToken: 'second-refresh',
  } });
  const sessionId = TokenManager.getSessionId();
  const pending = client.get('/delayed');
  while (!finish) await new Promise((resolve) => setTimeout(resolve, 0));
  await client.get('/rotate');
  finish([401, { message: 'Expired access token' }]);
  expect((await pending).data).toBe('ok');
  expect(auth.history.post).toHaveLength(1);
  expect(TokenManager.getSessionId()).toBe(sessionId);
});
