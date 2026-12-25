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

import {frameSVG} from './engine.ts';
import {encodeLoop} from './encode.mjs';

test('custom paint applies independently and transparent mode removes both fills',()=>{
  const frame = createLoop(123).frame(0);
  const colors = {rim:'#110000',primary:'#220000',secondary:'#330000',stars:'#440000',background:'#550000'};
  const solid = frameSVG(frame,256,{colors});
  for (const color of Object.values(colors)) assert.ok(solid.includes(color));
  const clear = frameSVG(frame,256,{colors,transparent:true});
  assert.doesNotMatch(clear, /<rect|#550000|opacity=/);
  assert.match(clear, /circle r="44" fill="none"/);
  assert.match(clear, /stroke="#220000"/);
});

test('transparent frames reserve index zero and clear before the next frame',async()=>{
  const loop = {...createLoop(123),count:2};
  const bytes = await encodeLoop(loop,2,async()=>new Uint8Array([
    0,0,0,0, 0,0,0,255, 255,255,255,255, 0,0,0,0
  ]),undefined,{transparent:true});
  const controls = [];
  for(let i=0;i<bytes.length;i++){
    if(bytes[i]===33 && bytes[i+1]===249 && bytes[i+2]===4)
      controls.push([bytes[i+3],bytes[i+6]]);
  }
  assert.deepEqual(controls,[[9,0],[9,0]]);
});
