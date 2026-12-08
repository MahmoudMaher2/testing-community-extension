import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'extension');
const manifest = JSON.parse(readFileSync(join(root, 'manifest.json'), 'utf8'));

describe('manifest', () => {
  it('asks only for storage and the two sites it talks to', () => {
    expect(manifest.permissions).toEqual(['storage']);
    expect(manifest.host_permissions).toEqual(['https://www.linkedin.com/*', 'https://istqb.top/*']);
  });

  // Chrome runs content scripts as classic scripts. A static import there is a SyntaxError and no button appears.
  it('loads content.js as a classic script that imports the extractor with import()', () => {
    for (const entry of manifest.content_scripts) expect(entry.type).toBeUndefined();
    const content = readFileSync(join(root, 'content.js'), 'utf8');
    expect(content).not.toMatch(/^\s*import\s/m);
    expect(content).toContain("import(chrome.runtime.getURL('extractor.js'))");
    const shared = manifest.web_accessible_resources.flatMap((entry) => entry.resources);
    expect(shared).toEqual(expect.arrayContaining(['extractor.js', 'lib.js']));
  });
});
