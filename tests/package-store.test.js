import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const STORE = 'https://example.test/store';

function filesListedIn(manifest) {
  return [...new Set([
    manifest.background?.service_worker,
    manifest.action?.default_popup,
    ...Object.values(manifest.icons || {}),
    ...Object.values(manifest.action?.default_icon || {}),
    ...(manifest.content_scripts || []).flatMap((entry) => [...(entry.js || []), ...(entry.css || [])]),
    ...(manifest.web_accessible_resources || []).flatMap((entry) => entry.resources || []),
  ].filter(Boolean))];
}

describe('the Edge store package', () => {
  let out;
  let zipPath;
  let entries;

  beforeAll(() => {
    out = mkdtempSync(join(tmpdir(), 'tg-edge-store-'));
    const version = JSON.parse(readFileSync(join(root, 'extension', 'manifest.json'), 'utf8')).version;
    zipPath = execFileSync(join(root, 'scripts', 'package-store.sh'), {
      cwd: root,
      env: { ...process.env, STORE_OUT_DIR: out, EDGE_STORE_URL: STORE },
      encoding: 'utf8',
    }).trim();
    expect(zipPath).toBe(join(out, `test-genius-extension-edge-v${version}.zip`));
    entries = execFileSync('unzip', ['-Z1', zipPath], { encoding: 'utf8' })
      .trim()
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  });

  afterAll(() => {
    if (out) rmSync(out, { recursive: true, force: true });
  });

  it('zips the working tree with the store channel and the store name', () => {
    expect(entries).toContain('manifest.json');
    expect(entries).toContain('icons/icon128.png');
    expect(entries).toContain('popup.html');
    expect(entries.some((entry) => entry.startsWith('test-genius-extension/'))).toBe(false);

    const manifest = JSON.parse(execFileSync('unzip', ['-p', zipPath, 'manifest.json'], { encoding: 'utf8' }));
    expect(manifest.name).toBe('Test Genius \u2013 Community Sender');

    const channel = execFileSync('unzip', ['-p', zipPath, 'channel.js'], { encoding: 'utf8' });
    expect(channel).toContain("CHANNEL = 'store'");
    expect(channel).toContain(STORE);

    const source = readFileSync(join(root, 'extension', 'channel.js'), 'utf8');
    expect(source).toContain("CHANNEL = 'github'");
    expect(source).not.toContain("CHANNEL = 'store'");
  });

  it('packs every file the manifest lists', () => {
    const manifest = JSON.parse(execFileSync('unzip', ['-p', zipPath, 'manifest.json'], { encoding: 'utf8' }));
    const listed = filesListedIn(manifest);
    expect(listed).toEqual(expect.arrayContaining([
      'background.js',
      'popup.html',
      'content.js',
      'content.css',
      'icons/icon128.png',
      'extractor.js',
      'lib.js',
    ]));
    for (const file of listed) expect(entries, file).toContain(file);
  });
});
