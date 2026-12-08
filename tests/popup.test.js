// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it, vi } from 'vitest';

const html = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'extension', 'popup.html'), 'utf8');
const page = new DOMParser().parseFromString(html, 'text/html');

describe('the support card', () => {
  // Screens hide whole sections, so the card has to sit outside all of them.
  it('is on every screen and opens the Support us page in a new tab', () => {
    const card = page.querySelector('#support-link');
    expect(card.parentElement.matches('main.sheet')).toBe(true);
    expect(card.hidden).toBe(false);
    expect(card.getAttribute('href')).toBe('https://istqb.top/support');
    expect(card.target).toBe('_blank');
  });
});

describe('the popup when there is a newer version', () => {
  const open = async (state, session = { signedIn: true, userName: 'Sample' }) => {
    vi.resetModules();
    document.body.innerHTML = page.body.innerHTML;
    delete document.body.dataset.screen;
    document.body.dataset.screen = 'login';
    const update = { state, current: '1.1.0', latest: '1.2.0', downloadUrl: 'https://example.test/get', notesUrl: '' };
    vi.stubGlobal('chrome', {
      storage: { local: { get: async () => ({}), set: async () => {} } },
      tabs: { query: async () => [] },
      runtime: {
        sendMessage: async ({ type }) => (type === 'update' ? update : session),
      },
    });
    await import('../extension/popup.js');
    await new Promise((resolve) => setTimeout(resolve, 20));
    return (id) => document.getElementById(id);
  };

  it('offers it from a chip and lets the user put it off', async () => {
    const $ = await open('available');
    expect($('update-chip').hidden).toBe(false);
    expect($('home').hidden).toBe(false);

    $('update-chip').click();
    expect($('update').hidden).toBe(false);
    expect($('home').hidden).toBe(true);

    $('update-later').click();
    expect($('home').hidden).toBe(false);
  });

  it('does not flash the sign-in form when the answer beats the session', async () => {
    const $ = await open('available', new Promise(() => {}));
    expect($('login-form').hidden).toBe(true);
  });

  it('shows only the update when the version is too old', async () => {
    const $ = await open('required');
    expect($('update').hidden).toBe(false);
    expect($('update-later').hidden).toBe(true);
    expect($('home').hidden).toBe(true);
    expect($('update-chip').hidden).toBe(true);
    expect($('update-get').href).toBe('https://example.test/get');
  });
});
