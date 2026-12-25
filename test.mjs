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
