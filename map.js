// Floating idea map. Edit the `ideas` list to change the map.
// x, y = home position in % of the map. links = ids this idea is wired to.
const ideas = [
  {id:'core', label:'Breadboard Orchestra', x:50, y:42, core:1, c:'--red', links:[],
   text:'an ensemble where every instrument is a handmade circuit on a solderless breadboard.'},
  {id:'tiny', label:'electro acoustic', x:22, y:24, c:'--blue', links:['555',],
   text:'<3'},
  {id:'555', label:'electronic', x:30, y:62, c:'--green', links:[],
   text:'<3'},
  {id:'jam', label:'with mic in', x:76, y:22, c:'--green', links:[],
   text:'<3'},
  {id:'open', label:'compatible with other instruments', x:78, y:58, c:'--yellow', links:[],
   text:'<3'},
  {id:'noise', label:'polyphonic', x:12, y:52, c:'--red', links:[],
   text:'<3'},
  {id:'seq', label:'mono', x:54, y:74, c:'--blue', links:['led','nosolder'],
   text:'<3>'},
  {id:'led', label:'stereo', x:44, y:14, c:'--green', links:[],
   text:'<3'},
  {id:'nosolder', label:'multichannel', x:90, y:40, c:'--red', links:['seq'],
   text:'<3>'},
  {id:'people', label:'digital parameters', x:64, y:88, c:'--red', links:['people2'],
   text:'<3'},
   {id:'people2', label:'analog parameters', x:84, y:76, c:'--red', links:[],
   text:'<3'},
   {id:'seq2', label:'with micro computer', x:34, y:76, c:'--red', links:[],
   text:'<3'}
];

const map = document.getElementById('map');
const svg = document.getElementById('wires');
const note = document.getElementById('note');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const byId = {};

ideas.forEach((n, i) => {
  n.hx = n.x / 100; n.hy = n.y / 100;           // home (fraction of map)
  n.ph = Math.random() * 6.28; n.sp = .25 + Math.random() * .35; n.amp = 10 + Math.random() * 14;
  n.px = 0; n.py = 0;
  const b = document.createElement('button');
  b.className = 'node' + (n.core ? ' core' : '');
  b.textContent = n.label;
  b.setAttribute('aria-pressed', 'false');
  b.style.borderColor = 'var(--ink)';
  b.style.boxShadow = '0px 0px 0 ' + `var(${n.c})`;
  b.addEventListener('click', () => select(n));
  drag(b, n);
  map.appendChild(b); n.el = b; byId[n.id] = n;
});

const wires = [];
ideas.forEach(n => n.links.forEach(t => wires.push({a: n, b: byId[t]})));
wires.forEach(w => {
  w.path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  w.path.setAttribute('stroke', css(w.a.c));
  w.d1 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  w.d2 = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
  [w.d1, w.d2].forEach(d => { d.setAttribute('r', 6); d.setAttribute('fill', css(w.a.c)); });
  svg.append(w.path, w.d1, w.d2);
});

function select(n) {
  ideas.forEach(m => m.el.setAttribute('aria-pressed', String(m === n)));
  note.hidden = false;
  note.querySelector('h3').textContent = n.label;
  note.querySelector('p').textContent = n.text;
}

function drag(el, n) {
  let down = null, moved = false;
  el.addEventListener('pointerdown', e => {
    down = {x: e.clientX, y: e.clientY}; moved = false; el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', e => {
    if (!down) return;
    const r = map.getBoundingClientRect();
    if (Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) > 4) moved = true;
    if (moved) { n.hx = (e.clientX - r.left) / r.width; n.hy = (e.clientY - r.top) / r.height; n.px = n.py = 0; }
  });
  el.addEventListener('pointerup', () => { down = null; });
  el.addEventListener('click', e => { if (moved) { e.stopImmediatePropagation(); moved = false; } }, true);
}

function frame(t) {
  const W = map.clientWidth, H = map.clientHeight, s = t / 1000;
  ideas.forEach(n => {
    if (!still) { n.px = Math.cos(s * n.sp + n.ph) * n.amp; n.py = Math.sin(s * n.sp * 1.3 + n.ph) * n.amp; }
    n.X = Math.min(W - 40, Math.max(40, n.hx * W)) + n.px;
    n.Y = Math.min(H - 20, Math.max(20, n.hy * H)) + n.py;
    n.el.style.transform = `translate(${n.X}px,${n.Y}px) translate(-50%,-50%)`;
  });
  wires.forEach(w => {
    const {X: ax, Y: ay} = w.a, {X: bx, Y: by} = w.b;
    const mx = (ax + bx) / 2, my = (ay + by) / 2 + 40 + Math.abs(ax - bx) * .08; // wire sags
    w.path.setAttribute('d', `M${ax},${ay} Q${mx},${my} ${bx},${by}`);
    w.d1.setAttribute('cx', ax); w.d1.setAttribute('cy', ay);
    w.d2.setAttribute('cx', bx); w.d2.setAttribute('cy', by);
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
select(byId.core);
