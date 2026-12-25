import test from 'node:test';
import assert from 'node:assert/strict';
import {createLoop, sigilPaths, sigilPose} from './engine.ts';

for (const fps of [10,20,25,50]) {
  test('seam and timing at '+fps+' fps', () => {
    const loop = createLoop(123,6,fps);
    assert.equal(loop.delay % 10,0);
    assert.equal(loop.count * loop.delay,6000);
    assert.deepEqual(loop.frame(loop.count),loop.frame(0));
    assert.deepEqual(loop.frame(loop.count-1),
      sigilPaths(sigilPose(128),sigilPose(123),(fps-1)/fps));
    assert.notDeepEqual(loop.frame(loop.count-1),loop.frame(0));
    assert.deepEqual(loop.frame(1),sigilPaths(sigilPose(123),sigilPose(124),1/fps));
  });
}
test('rejects fractional GIF ticks',()=>assert.throws(()=>createLoop(123,6,30),RangeError));

import {parts,timestamp} from './calendar.mjs';
test('calendar supports leap days and pre-1970 UTC dates',()=>{
  for (const seed of [-1,0,Date.UTC(2024,1,29,12,34,56)/1000]) {
    assert.equal(timestamp(parts(seed,true),true),seed);
  }
  assert.ok(Number.isNaN(timestamp([2023,1,29,0,0,0],true)));
});
test('local calendar rejects missing times when the clock moves forward',()=>{
  const previous = process.env.TZ;
  try {
    process.env.TZ = 'America/New_York';
    assert.ok(Number.isNaN(timestamp([2024,2,10,2,30,0],false)));
    assert.equal(timestamp([2024,2,10,3,30,0],false),Date.UTC(2024,2,10,7,30)/1000);
  } finally {
    if (previous === undefined) delete process.env.TZ;
    else process.env.TZ = previous;
  }
});
