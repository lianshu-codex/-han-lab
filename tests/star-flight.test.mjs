import assert from 'node:assert/strict';
import test from 'node:test';
import { starFlight } from '../app/star-flight.ts';

test('stars fall, make a small rebound, and settle inside the viewport', () => {
  for (const [w,h] of [[320,568],[844,390],[1440,900],[1920,1080]]) {
    for (const vy of [-860,-360,0,280]) {
      const { frames, duration } = starFlight(w*.8, h*.38, 490, vy, 12, w, h, 5);
      assert.ok(duration < 4000);
      assert.ok(frames.every(p => p.x >= 12 && p.x <= w-12 && p.y >= 12 && p.y <= h-12));
      const impact = frames.findIndex((p,i) => i && frames[i-1].y < p.y && frames[i+1]?.y < p.y);
      assert.ok(impact > 0);
      const rise = h-12-Math.min(...frames.slice(impact).map(p => p.y));
      assert.ok(rise > 2 && rise < h*.065);
      assert.equal(frames.at(-1).y, h-12);
    }
  }
});
