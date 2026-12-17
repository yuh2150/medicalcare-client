import MockAdapter from 'axios-mock-adapter';
import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => { localStorage.clear(); vi.unstubAllGlobals(); vi.resetModules(); });

it('M06 coordinates refresh across independent tabs with the origin-wide Web Lock', async () => {
  // Deterministic synchronous BroadcastChannel bridge for JSDOM two-tab simulation
  const channels: Array<{ onmessage: ((ev: MessageEvent) => void) | null }> = [];
  class MockBroadcastChannel {
    onmessage: ((ev: MessageEvent) => void) | null = null;
    constructor() { channels.push(this); }
    postMessage(data: unknown) {
      for (const ch of channels) {
        if (ch !== this && ch.onmessage) {
          ch.onmessage({ data } as MessageEvent);
        }
      }
    }
    close() {}
  }
  vi.stubGlobal('BroadcastChannel', MockBroadcastChannel);
  // Each module import owns an independent in-memory singleflight, like two tabs.
  const first = await import('../src/services/config');
  vi.resetModules();
  const second = await import('../src/services/config');
  let queue = Promise.resolve();
  const request = vi.fn((_name: string, _options: unknown, action: () => Promise<unknown>) => {
    const pending = queue.then(action);
    queue = pending.then(() => undefined, () => undefined);
    return pending;
  });
  vi.stubGlobal('navigator', { locks: { request } });
  const one = new MockAdapter(first.sessionClient), two = new MockAdapter(second.sessionClient);
  const accessToken = 'e30.' + btoa(JSON.stringify({ exp: Date.now() / 1000 + 600 })) + '.signature';
  first.TokenManager.setTokens('expired-access', 'old-refresh');
  second.TokenManager.rotateTokens('expired-access', 'old-refresh');
  expect(localStorage.getItem('admin_accessToken')).toBeNull();
  expect(localStorage.getItem('admin_refreshToken')).toBeNull();
  one.onPost('/auth/refresh').reply(async () => {
    await new Promise(resolve => setTimeout(resolve, 10));
    return [200, { success: true, data: { accessToken, refreshToken: 'rotated-refresh' } }];
  });
  two.onPost('/auth/refresh').reply(401);
  const results = await Promise.all([first.refreshSession(), second.refreshSession()]);
  expect(results).toEqual([{ accessToken, refreshToken: 'rotated-refresh' }, { accessToken, refreshToken: 'rotated-refresh' }]);
  expect(one.history.post).toHaveLength(1);
  expect(two.history.post).toHaveLength(0);
  expect(request).toHaveBeenCalledTimes(2);
  one.restore(); two.restore();
});
