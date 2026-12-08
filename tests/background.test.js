import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const answer = (latest, min = '1.0.0') =>
  new Response(JSON.stringify({ latest, min_supported: min, download_url: 'https://example.test/get' }), { status: 200 });

let store;
let listener;
let badge;

function pick(keys) {
  return Object.fromEntries([keys].flat().filter((key) => key in store).map((key) => [key, store[key]]));
}

const ask = (type, extra = {}) => new Promise((resolve) => listener({ type, ...extra }, { id: 'tg' }, resolve));

beforeEach(async () => {
  vi.resetModules();
  store = {};
  badge = '';
  const event = { addListener: () => {} };
  vi.stubGlobal('chrome', {
    runtime: {
      id: 'tg',
      getManifest: () => ({ version: '1.1.0' }),
      onMessage: { addListener: (fn) => { listener = fn; } },
      onInstalled: event,
      onStartup: event,
      setUninstallURL: async () => {},
    },
    storage: {
      local: {
        get: async (keys) => pick(keys),
        set: async (values) => { Object.assign(store, values); },
        remove: async (keys) => { for (const key of [keys].flat()) delete store[key]; },
      },
    },
    action: {
      setBadgeText: async ({ text }) => { badge = text; },
      setBadgeBackgroundColor: async () => {},
      setBadgeTextColor: async () => {},
    },
  });
  vi.stubGlobal('fetch', vi.fn(async () => answer('1.2.0')));
  await import('../extension/background.js');
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('the update check', () => {
  it('asks without a token, badges the icon, and asks again only a day later', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    expect((await ask('update')).state).toBe('available');
    await ask('update');
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0][0]).toMatch(/\/api\/extension\/version$/);
    expect(fetch.mock.calls[0][1].headers.Authorization).toBeUndefined();
    expect(badge).toBe('↑');

    vi.advanceTimersByTime(24 * 60 * 60 * 1000 + 1);
    await ask('update');
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('blocks nobody when the server cannot be reached', async () => {
    fetch.mockRejectedValue(new TypeError('offline'));
    expect((await ask('update')).state).toBe('none');
    expect(badge).toBe('');
    expect(store.updateRequiredFor).toBeUndefined();
  });

  it('refuses to send from a version below the minimum', async () => {
    store.token = 'signed-in';
    fetch.mockImplementation(async () => answer('1.3.0', '1.2.0'));
    expect((await ask('update')).state).toBe('required');
    expect(store.updateRequiredFor).toBe('1.1.0');
    expect(badge).toBe('!');

    const sent = await ask('capture', { post: { source_url: 'https://www.linkedin.com/posts/x-activity-1' } });
    expect(sent).toMatchObject({ ok: false, updateRequired: true, toast: { kind: 'update' } });
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
