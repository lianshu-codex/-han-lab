import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePrepImport, mergePrepCards, PREP_APP } from '../components/apps/foundation-kanban/lesson-prep.ts';

test('imports genuine prep records from old backups without generating empty cards', () => {
  const backup = {
    app: 'teacher-prep-manager',
    version: 1,
    state: {
      months: {
        '2026-09': {
          lessons: [
            { id: 'blank', date: '2026-09-02', className: '四年级' },
            { id: 'notes', date: '2026-09-09', time: '15:30', className: '四年级', notes: '带方格纸' },
            { id: 'ready', date: '2026-09-16', className: '四年级', prepTitle: '植树问题', prepared: true },
          ],
        },
      },
    },
  };
  const cards = parsePrepImport(backup);
  assert.deepEqual(cards.map(card => [card.id, card.title, card.columnId]), [
    ['legacy-notes', '四年级备课', 'to-do'],
    ['legacy-ready', '植树问题', 'done'],
  ]);
  assert.match(cards[0].description, /带方格纸/);
  assert.match(cards[0].description, /15:30/);
  assert.equal(cards[0].dueDate, '2026-09-09');
  assert.equal(mergePrepCards(cards, parsePrepImport(backup)).length, 2);
});

test('a backup merges by card ID and a malformed record rejects the entire import', () => {
  const saved = { app: PREP_APP, version: 1, cards: [
    { id: 'card-a', title: '循环', columnId: 'in-progress', dueDate: '2026-11-20' },
    { id: 'card-b', title: '数组', columnId: 'done' },
  ] };
  const cards = parsePrepImport(saved);
  const merged = mergePrepCards(cards.slice(0, 1), cards);
  assert.deepEqual(merged.map(card => [card.id, card.columnId, card.order]), [
    ['card-a', 'in-progress', 0],
    ['card-b', 'done', 0],
  ]);
  assert.throws(() => parsePrepImport({ ...saved, cards: [...saved.cards, null] }));
});
