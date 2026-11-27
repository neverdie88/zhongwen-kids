import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('PWA manifest is valid and all referenced icons exist locally', () => {
  const manifest = JSON.parse(readFileSync(join(root, 'public/manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  assert.ok(manifest.icons.length >= 2);
  for (const icon of manifest.icons) {
    assert.ok(!icon.src.startsWith('/'), `icon src should be relative for subpath hosting: ${icon.src}`);
    assert.ok(existsSync(join(root, 'public', icon.src)), `missing icon file: ${icon.src}`);
  }
});

test('service worker precache URLs all exist on disk', () => {
  const sw = readFileSync(join(root, 'public/sw.js'), 'utf8');
  const match = sw.match(/const PRECACHE_URLS = \[([\s\S]*?)\];/);
  assert.ok(match, 'PRECACHE_URLS array found');
  const urls = [...match[1].matchAll(/'([^']+)'/g)].map(item => item[1]);
  assert.ok(urls.length >= 15);
  for (const url of urls) {
    if (url === './') continue;
    const clean = url.split('?')[0];
    const diskPath = clean.startsWith('data/') ? join(root, clean) : join(root, 'public', clean);
    assert.ok(existsSync(diskPath), `missing precached asset: ${url}`);
  }
});
