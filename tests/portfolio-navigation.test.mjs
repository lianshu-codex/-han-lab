import test from 'node:test';
import assert from 'node:assert/strict';
import { resolvePreview } from '../lib/portfolio-navigation.ts';

const works = [
  { href: '/portfolio/apps/random-roll-call.html', title: '点名' },
  { href: '/portfolio/ppt/cpp/array-insert.pdf', title: '数组' },
  { href: '/portfolio/ppt/python/%E7%AC%AC1%E8%AF%BE.pdf', title: 'Python' },
];

test('valid registered previews resolve to their canonical resource', () => {
  assert.equal(resolvePreview('/portfolio/apps/random-roll-call.html', works)?.title, '点名');
  assert.equal(resolvePreview('/portfolio/ppt/python/第1课.pdf', works)?.href, '/portfolio/ppt/python/%E7%AC%AC1%E8%AF%BE.pdf');
});

test('invalid previews never resolve to an iframe source', () => {
  for (const source of ['', '/portfolio/missing.pdf', '/portfolio/../resume',
    '/portfolio/%2e%2e/resume', '/portfolio/apps/../apps/random-roll-call.html',
    '/portfolio/apps/random-roll-call.html?redirect=https://example.com',
    '/portfolio/apps/random-roll-call.html#fragment',
    '/portfolio/apps/random-roll-call.html%00', '/portfolio/apps/%E0%A4%A',
    '//example.com/portfolio/apps/random-roll-call.html',
    'https://example.com/portfolio/apps/random-roll-call.html',
    '/portfolio/\\example.com', '/portfolio/viewer']) {
    assert.equal(resolvePreview(source, works), undefined, source);
  }
});
