// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import * as extractor from '../extension/extractor.js';

const here = dirname(fileURLToPath(import.meta.url));
// content.js is a classic script, so it is run as a function body with its one import() replaced.
const source = readFileSync(join(here, '..', 'extension', 'content.js'), 'utf8')
  .replace("import(chrome.runtime.getURL('extractor.js'))", 'loadExtractor()');

// Each run leaves its observer on the shared document. Disconnect it before the next page.
const observers = [];
const NativeMutationObserver = globalThis.MutationObserver;

class RecordingMutationObserver {
  constructor(callback) {
    this.observer = new NativeMutationObserver(callback);
    observers.push(this);
  }

  observe(target, options) {
    this.observer.observe(target, options);
  }

  disconnect() {
    this.observer.disconnect();
  }

  takeRecords() {
    return this.observer.takeRecords();
  }
}

function disconnectObservers() {
  for (const observer of observers.splice(0)) observer.disconnect();
}

function runContentScript(stored, fixture = 'feed-card.html') {
  disconnectObservers();
  document.getElementById('tg-toast')?.remove();
  globalThis.MutationObserver = RecordingMutationObserver;
  const listeners = [];
  const chrome = {
    runtime: { getURL: (path) => path, getManifest: () => ({ version: '1.1.0' }), sendMessage: vi.fn(async () => null) },
    storage: { local: { get: async () => stored }, onChanged: { addListener: (fn) => listeners.push(fn) } },
  };
  const loadExtractor = vi.fn(async () => extractor);
  document.body.innerHTML = readFileSync(join(here, 'fixtures', fixture), 'utf8');
  new Function('chrome', 'loadExtractor', source)(chrome, loadExtractor);
  const emit = (changes) => listeners.forEach((fn) => fn(changes, 'local'));
  return {
    loadExtractor,
    chrome,
    toggle: (newValue) => emit({ showButton: { newValue } }),
    setToken: (newValue) => emit({ token: { oldValue: stored.token, newValue } }),
    setBlock: (newValue) => emit({ updateRequiredFor: { newValue } }),
  };
}

const buttons = () => document.querySelectorAll('.tg-send').length;
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

describe('the show-button option', () => {
  it('leaves the page alone while off, and follows the popup', async () => {
    const page = runContentScript({ showButton: false, token: 'signed-in' });
    await settle();
    expect(page.loadExtractor).not.toHaveBeenCalled();
    expect(buttons()).toBe(0);

    page.toggle(true);
    await settle();
    expect(buttons()).toBe(1);

    page.toggle(false);
    await settle();
    expect(buttons()).toBe(0);
  });

  it('shows the button when the option was never stored and a token is', async () => {
    runContentScript({ token: 'signed-in' });
    await settle();
    expect(buttons()).toBe(1);
  });
});

describe('the button needs a sign-in', () => {
  it('adds nothing when there is no token, even if the option is on', async () => {
    const page = runContentScript({ showButton: true });
    await settle();
    expect(page.loadExtractor).not.toHaveBeenCalled();
    expect(buttons()).toBe(0);
  });

  it('removes the buttons when the token is removed', async () => {
    const page = runContentScript({ showButton: true, token: 'signed-in' });
    await settle();
    expect(buttons()).toBe(1);

    page.setToken(undefined);
    await settle();
    expect(buttons()).toBe(0);
  });

  it('brings the buttons back when a token arrives while the option is on', async () => {
    const page = runContentScript({ showButton: true });
    await settle();
    expect(buttons()).toBe(0);

    page.setToken('signed-in');
    await settle();
    expect(buttons()).toBe(1);
  });

  it('leaves the page alone when a token arrives while the option is off', async () => {
    const page = runContentScript({ showButton: false });
    await settle();

    page.setToken('signed-in');
    await settle();
    expect(page.loadExtractor).not.toHaveBeenCalled();
    expect(buttons()).toBe(0);
  });

  it('removes the buttons when a check says the sign-in was revoked', async () => {
    const page = runContentScript({ showButton: true, token: 'signed-in' }, 'text-post.html');
    page.chrome.runtime.sendMessage.mockResolvedValue({ signedIn: false, signedOut: true });
    await settle();
    expect(document.getElementById('tg-toast')?.textContent).toContain('signed out');
    expect(buttons()).toBe(0);
  });
});

describe('the support link on the message', () => {
  const press = async (toast) => {
    const page = runContentScript({ token: 'signed-in' }, 'text-post.html');
    page.chrome.runtime.sendMessage.mockImplementation(async (message) => (message.type === 'capture' ? { toast } : null));
    await settle();
    document.querySelector('.tg-send').click();
    await vi.waitFor(() => expect(document.getElementById('tg-toast')).not.toBeNull());
    return document.getElementById('tg-toast');
  };

  it('comes after the logo and opens in a new tab', async () => {
    const node = await press({ kind: 'sent', message: 'Sent to review', support: 'https://istqb.top/support' });
    const link = node.lastElementChild;
    expect(link.className).toBe('tg-toast__support');
    expect(link.href).toBe('https://istqb.top/support');
    expect(link.target).toBe('_blank');
    expect(link.previousElementSibling.className).toBe('tg-toast__logo');
  });

  it('is absent when the answer does not ask for it', async () => {
    const node = await press({ kind: 'error', message: 'Could not send this post.' });
    expect(node.querySelector('.tg-toast__support')).toBeNull();
  });
});

describe('a version too old to send', () => {
  const label = () => document.querySelector('.tg-send__label').textContent;

  it('says why without reading or sending the post', async () => {
    const page = runContentScript({ token: 'signed-in', updateRequiredFor: '1.1.0' }, 'text-post.html');
    const toast = { kind: 'update', message: 'Update the extension', href: 'https://example.test/get' };
    page.chrome.runtime.sendMessage.mockImplementation(async () => ({ state: 'required', toast }));
    await settle();
    expect(label()).toBe('Update');

    document.querySelector('.tg-send').click();
    await vi.waitFor(() => expect(document.getElementById('tg-toast')).not.toBeNull());
    expect(document.querySelector('#tg-toast a').href).toBe('https://example.test/get');
    const types = page.chrome.runtime.sendMessage.mock.calls.map(([message]) => message.type);
    expect(types).not.toContain('capture');
    expect(types).not.toContain('check');
  });

  it('ignores a block left over from the previous version', async () => {
    runContentScript({ token: 'signed-in', updateRequiredFor: '1.0.0' });
    await settle();
    expect(label()).toBe('Send to');
  });

  it('follows the block arriving and being lifted', async () => {
    const page = runContentScript({ token: 'signed-in' });
    await settle();
    page.setBlock('1.1.0');
    expect(label()).toBe('Update');
    page.setBlock(undefined);
    expect(label()).toBe('Send to');
  });
});
