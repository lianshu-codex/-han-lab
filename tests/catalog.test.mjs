import test from 'node:test';
import assert from 'node:assert/strict';
import { access, open } from 'node:fs/promises';
import { pptGroups } from '../app/portfolio/teaching-works.ts';
import { apps, agents, games } from '../app/portfolio/web-works.ts';
import { getWorkThumbnail } from '../app/portfolio/preview-thumbnails.ts';

const works = [...apps, ...agents, ...games, ...Object.values(pptGroups).flat()];

test('every published preview, download, thumbnail and attachment exists', async () => {
  for (const work of works) {
    const thumbnail = getWorkThumbnail(work);
    assert.ok(thumbnail, `${work.title}: preview cover is missing`);
    const paths = [work.href, work.download, thumbnail, ...(work.attachments || []).map((a) => a.href)].filter(Boolean);
    for (const resource of paths) {
      const file = new URL(`../public${decodeURIComponent(resource)}`, import.meta.url);
      await access(file).catch(() => assert.fail(`${work.title}: missing ${resource}`));
      if (!/\.(pdf|pptx|docx)$/.test(resource)) continue;
      const handle = await open(file);
      try {
        const bytes = Buffer.alloc(5);
        await handle.read(bytes, 0, 5, 0);
        assert.equal(bytes.subarray(0, resource.endsWith('.pdf') ? 5 : 2).toString(), resource.endsWith('.pdf') ? '%PDF-' : 'PK', resource);
      } finally { await handle.close(); }
    }
  }
});
