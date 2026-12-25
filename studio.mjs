import {setupCalendar} from './calendar.mjs';
import {createLoop, frameSVG, defaultColors} from './engine.ts';
import {encodeLoop} from './encode.mjs';
const $ = selector => document.querySelector(selector);
const form = $('form'), save = $('a'), status = $('output');
const value = id => Number($('#'+id).value);
let loop, start, last, paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
function restoreColors() {
  for (const [key, color] of Object.entries(defaultColors)) $('#'+key).value = color;
}
restoreColors();
$('#restore').onclick = () => { restoreColors(); reset(); };
function appearance() {
  const colors = Object.fromEntries(Object.keys(defaultColors).map(key => [key, $('#'+key).value]));
  return {colors, transparent: $('#transparent').checked};
}
function reset() {
  const style = appearance();
  $('#preview').classList.toggle('clear', style.transparent);
  $('#background').disabled = style.transparent;
  displayMoment();
  if (save.href) URL.revokeObjectURL(save.href);
  save.hidden = true;
  status.value = '';
  if (!form.checkValidity()) return;
  loop = createLoop(value('seed'), value('seconds'), value('fps'));
  start = performance.now();
  last = 0;
  $('#preview').innerHTML = frameSVG(loop.frame(0), value('size'), style);
  $('#preview svg').removeAttribute('height');
  status.value = loop.count + ' frames · repeats forever';
}
function tick(time) {
  if (!paused && !form.querySelector('fieldset').disabled && loop) {
    const index = Math.floor((time-start)/loop.delay) % loop.count;
    if (last !== index) {
      const paths = loop.frame(index);
      for (const layer of document.querySelectorAll('[data-sigil-layer]'))
        layer.setAttribute('d', paths[layer.dataset.sigilLayer]);
      last = index;
    }
  }
  requestAnimationFrame(tick);
}
$('#play').textContent = paused ? 'Play' : 'Pause';
$('#play').onclick = () => {
  paused = !paused;
  start = performance.now() - last * loop.delay;
  $('#play').textContent = paused ? 'Play' : 'Pause';
};
$('#now').onclick = () => {
  $('#seed').value = Math.floor(Date.now()/1000);
  reset();
};
const displayMoment = setupCalendar($("#seed"), reset);
form.oninput = reset;
$('#now').click();
requestAnimationFrame(tick);
form.onsubmit = async event => {
  event.preventDefault();
  const size = value('size');
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d',{willReadFrequently:true});
  $('fieldset').disabled = true;
  save.hidden = true;
  try {
    const bytes = await encodeLoop(loop, size, async svg => {
      const image = new Image();
      image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      await image.decode();
      ctx.clearRect(0,0,size,size);
      ctx.drawImage(image,0,0);
      return ctx.getImageData(0,0,size,size).data;
    }, (i,n) => status.value = 'Rendering ' + i + ' / ' + n, appearance());
    if (save.href) URL.revokeObjectURL(save.href);
    save.href = URL.createObjectURL(new Blob([bytes],{type:'image/gif'}));
    save.download = ['sigil',value('seed'),value('seconds')+'s',value('fps')+'fps',size].join('-')+'.gif';
    save.hidden = false;
    status.value = 'Ready · ' + (bytes.length/1e6).toFixed(2) + ' MB';
    save.click();
  } catch (error) {
    status.value = 'Export failed · ' + error.message;
  } finally {
    $('fieldset').disabled = false;
    start = performance.now() - last * loop.delay;
  }
};
