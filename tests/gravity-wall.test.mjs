import assert from 'node:assert/strict';
import test from 'node:test';
import { buildCells } from '../components/podie/uicapsule--gravity-wall/author/2/build-cells.ts';

const photos = Array.from({ length: 88 }, () => ({ aspect: 16 / 9 }));

test('the low-repeat gravity wall keeps the shared tile size and spreads photos across the seam', () => {
  for (const dims of [
    { vw: 1604, vh: 612, isMobile: false },
    { vw: 351, vh: 560, isMobile: true },
  ]) {
    const { cells: [reference] } = buildCells(dims, photos);
    const { cells, tile } = buildCells(dims, photos, true);
    assert.deepEqual([cells[0].width, cells[0].height], [reference.width, reference.height]);

    const columns = cells.length / tile.rows;
    const rowsInView = Math.ceil(dims.vh / (tile.height / tile.rows)) + 1;
    const columnsInView = Math.ceil(dims.vw / (tile.width / columns)) + 1;

    for (const [row, column] of [[0, 0], [1, 2], [tile.rows - 2, columns - 2]]) {
      const visible = new Set();
      for (let y = 0; y < rowsInView; y++) {
        for (let x = 0; x < columnsInView; x++) {
          const index = ((row + y) % tile.rows) * columns + (column + x) % columns;
          visible.add(cells[index].photoIndex);
        }
      }
      assert.equal(visible.size, rowsInView * columnsInView);
    }
  }
});
