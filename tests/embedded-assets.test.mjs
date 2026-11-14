import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile, readdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const publicRoot = fileURLToPath(new URL('../public/', import.meta.url));

test('HTML works include all local scripts, styles and media they reference', async () => {
  const files = await readdir(publicRoot, { recursive: true });
  for (const file of files.filter((name) => name.endsWith('.html'))) {
    const absolute = resolve(publicRoot, file);
    const html = await readFile(absolute, 'utf8');
    const tags = html.matchAll(/<(script|img|iframe|audio|video|source|link)\b[^>]*>/gi);
    for (const [tag, name] of tags) {
      if (name.toLowerCase() === 'link' && !/\brel=["'](?:stylesheet|icon|preload|modulepreload)["']/i.test(tag)) continue;
      const reference = tag.match(/\b(?:src|href)=["']([^"']+)["']/i)?.[1];
      if (!reference || /^(?:[a-z]+:|\/\/|#)/i.test(reference)) continue;
      // Some standalone pages build image tags from a runtime avatar or media source.
      if (reference.includes('${')) continue;
      const pathname = decodeURIComponent(reference.split(/[?#]/)[0]);
      const target = pathname.startsWith('/')
        ? resolve(publicRoot, `.${pathname}`)
        : resolve(dirname(absolute), pathname);
      await access(target).catch(() => assert.fail(`${file}: missing ${reference}`));
    }
  }
});
