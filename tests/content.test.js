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

function runContentScript(stored) {
  const listeners = [];
  const chrome = {
    runtime: { getURL: (path) => path, sendMessage: vi.fn(async () => null) },
    storage: { local: { get: async () => stored }, onChanged: { addListener: (fn) => listeners.push(fn) } },
  };
  const loadExtractor = vi.fn(async () => extractor);
  document.body.innerHTML = readFileSync(join(here, 'fixtures', 'feed-card.html'), 'utf8');
  new Function('chrome', 'loadExtractor', source)(chrome, loadExtractor);
  const toggle = (newValue) => listeners.forEach((fn) => fn({ showButton: { newValue } }, 'local'));
  return { loadExtractor, toggle };
}

const buttons = () => document.querySelectorAll('.tg-send').length;
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

describe('the show-button option', () => {
  it('leaves the page alone while off, and follows the popup', async () => {
    const page = runContentScript({ showButton: false });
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

  it('shows the button when nothing was chosen yet', async () => {
    runContentScript({});
    await settle();
    expect(buttons()).toBe(1);
  });
});
