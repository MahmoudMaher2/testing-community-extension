// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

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
