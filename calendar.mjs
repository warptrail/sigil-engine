export function parts(seconds, utc) {
  const date = new Date(seconds * 1000);
  return ['FullYear','Month','Date','Hours','Minutes','Seconds']
    .map(key => date['get' + (utc ? 'UTC' : '') + key]());
}

export function timestamp(fields, utc) {
  const seconds = (utc ? Date.UTC(...fields) : new Date(...fields).getTime()) / 1000;
  // Date silently rolls nonexistent wall times forward during spring transitions.
  return parts(seconds, utc).every((n,i) => n === fields[i]) ? seconds : NaN;
}

export function setupCalendar(seed, reset) {
  const $ = id => document.getElementById(id);
  const dialog = document.querySelector('dialog');
  const month = $('month'), year = $('year'), clock = $('clock');
  const utc = () => $('zone').value === 'utc';
  let day, savedZone = 'local';
  const two = n => String(n).padStart(2,'0');
  const names = Array.from({length:12}, (_,i) =>
    new Date(2000,i,1).toLocaleString('en',{month:'long'}));
  names.forEach((name,i) => month.add(new Option(name,i)));

  function display() {
    const valid = seed.validity.valid;
    const date = new Date(Number(seed.value)*1000);
    const timeZone = savedZone === 'utc' ? 'UTC' : undefined;
    $('dateLabel').textContent = valid ? date.toLocaleDateString('en-US',
      {month:'short',day:'numeric',year:'numeric',timeZone}) : 'Choose date';
    $('timeLabel').textContent = valid ? date.toLocaleTimeString('en-GB',
      {hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone,timeZoneName:'short'}) : '';
  }
  function draw() {
    $('problem').textContent = '';
    if (!year.validity.valid) return;
    const y = +year.value, m = +month.value;
    const count = new Date(Date.UTC(y,m+1,0)).getUTCDate();
    day = Math.min(day,count);
    const today = parts(Date.now()/1000,utc());
    $('prev').disabled = y===1000 && m===0;
    $('next').disabled = y===9999 && m===11;
    $('days').replaceChildren();
    for (let d=1; d<=count; d++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = d;
      b.setAttribute('aria-label',names[m]+' '+d+', '+y);
      b.setAttribute('aria-pressed',String(day===d));
      if (d===1) b.style.gridColumnStart = new Date(Date.UTC(y,m,1)).getUTCDay()+1;
      if (y===today[0] && m===today[1] && d===today[2]) b.setAttribute('aria-current','date');
      b.onclick = () => {
        $('days').querySelector('[aria-pressed=true]').setAttribute('aria-pressed','false');
        b.setAttribute('aria-pressed','true');
        day = d;
        $('problem').textContent = '';
      };
      $('days').append(b);
    }
  }
  function shift(delta) {
    if (!year.reportValidity()) return;
    const date = new Date(Date.UTC(+year.value,+month.value+delta,1));
    year.value = date.getUTCFullYear();
    month.value = date.getUTCMonth();
    draw();
  }
  $('prev').onclick = () => shift(-1);
  $('next').onclick = () => shift(1);
  month.onchange = year.oninput = $('zone').onchange = draw;
  clock.oninput = () => $('problem').textContent = '';
  $('moment').onclick = () => {
    $('zone').value = savedZone;
    const [y,m,d,...time] = parts(seed.validity.valid ? +seed.value : Date.now()/1000, utc());
    year.value = y;
    month.value = m;
    day = d;
    clock.value = time.map(two).join(':');
    draw();
    dialog.showModal();
  };
  $('cancel').onclick = () => dialog.close();
  $('picker').onsubmit = event => {
    event.preventDefault();
    const [h,min,s=0] = clock.value.split(':').map(Number);
    const fields = [+year.value,+month.value,day,h,min,s];
    // Preserve a seed in the second occurrence of a repeated local hour.
    const unchanged = seed.validity.valid && parts(+seed.value,utc()).every((n,i)=>n===fields[i]);
    const seconds = unchanged ? +seed.value : timestamp(fields,utc());
    if (!Number.isFinite(seconds) || seconds < +seed.min || seconds > +seed.max) {
      $('problem').textContent = 'This time is unavailable. Try another time or select UTC.';
      return;
    }
    savedZone = $('zone').value;
    seed.value = seconds;
    dialog.close();
    reset();
  };
  return display;
}
