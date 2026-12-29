// Small behaviours for the practice examples. Everything is plain HTML in the page, no iframes.
const $ = (id) => document.getElementById(id);

function click(e) {
  const t = e.target;
  const on = (sel) => t.closest(sel);
  let el;
  if ((el = on('[data-say]'))) $(el.dataset.say.split('|')[0]).textContent = el.dataset.say.split('|')[1];
  if ((el = on('[data-modal]'))) $(el.dataset.modal).showModal();
  if ((el = on('[data-open]'))) $(el.dataset.open).show();
  if (on('[data-close]')) t.closest('dialog').close();
  if ((el = on('[data-show]'))) $(el.dataset.show).hidden = false;
  if (on('[data-dismiss]')) t.closest('[role=alert]').hidden = true;
  if ((el = on('[data-step]'))) { const p = $(el.dataset.step); p.value = p.value >= 100 ? 0 : p.value + 20; }
  if ((el = on('button[role=switch]'))) el.setAttribute('aria-checked', el.getAttribute('aria-checked') !== 'true');
  if ((el = on('[aria-pressed]'))) el.setAttribute('aria-pressed', el.getAttribute('aria-pressed') !== 'true');
  if ((el = on('[role=option]'))) [...el.parentNode.children].forEach((o) => o.setAttribute('aria-selected', o === el));
  if ((el = on('[role=tab]'))) {
    el.parentNode.querySelectorAll('[role=tab]').forEach((tab) => {
      tab.setAttribute('aria-selected', tab === el);
      const panel = $(tab.getAttribute('aria-controls'));
      if (panel) panel.hidden = tab !== el;
    });
  }
  if ((el = on('[data-menu]'))) {
    const menu = $(el.dataset.menu);
    menu.hidden = !menu.hidden;
    el.setAttribute('aria-expanded', !menu.hidden);
  } else if ((el = on('[role=menu][id] [role=menuitem]'))) el.closest('[role=menu]').hidden = true;
  if ((el = on('[role=treeitem]'))) {
    if (el.hasAttribute('aria-expanded')) el.setAttribute('aria-expanded', el.getAttribute('aria-expanded') !== 'true');
    if (el.hasAttribute('aria-selected')) el.closest('[role=tree]').querySelectorAll('[aria-selected]').forEach((i) => i.setAttribute('aria-selected', i === el));
  }
  if ((el = on('[data-sort]'))) {
    const th = el.closest('th');
    const up = th.getAttribute('aria-sort') !== 'ascending';
    th.setAttribute('aria-sort', up ? 'ascending' : 'descending');
    const body = el.closest('table').tBodies[0];
    [...body.rows].sort((a, b) => (up ? 1 : -1) * (a.cells[0].textContent - b.cells[0].textContent)).forEach((r) => body.appendChild(r));
  }
  if ((el = on('nav[aria-label=Pagination] a'))) [...el.parentNode.children].forEach((a) => (a === el ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
}

function key(e) {
  const el = e.target;
  const role = el.getAttribute('role');
  if (role === 'slider') {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const v = Math.min(+el.ariaValueMax, Math.max(+el.ariaValueMin, +el.ariaValueNow + step));
    el.setAttribute('aria-valuenow', v);
    el.style.setProperty('--v', `${v * 10}%`);
  } else if (role === 'treeitem' && el.hasAttribute('aria-expanded') && /Arrow(Left|Right)/.test(e.key)) {
    e.preventDefault();
    el.setAttribute('aria-expanded', e.key === 'ArrowRight');
  } else if ((e.key === 'Enter' || e.key === ' ') && el.tagName !== 'BUTTON' && ['option', 'menuitem', 'treeitem'].includes(role)) {
    e.preventDefault();
    el.click();
  }
}

// The Shadow DOM page: <my-component> holds its button inside an OPEN shadow root
customElements.define('my-component', class extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;
    this.attachShadow({ mode: 'open' }).innerHTML = '<style>button{background:#00652C;color:#fff;border:0;border-radius:12px;padding:8px 18px;font:600 16px "Instrument Sans",sans-serif;cursor:pointer}</style><button type="button">Submit</button>';
  }
});

// Action pages: data-on="event" writes data-msg to #out; {v} is the key, state, files or value
function report(el, e) {
  const v = e.type === 'keydown' ? e.key
    : el.type === 'checkbox' ? el.checked
    : el.type === 'file' ? [...el.files].map((f) => f.name).join(', ')
    : el.multiple ? [...el.selectedOptions].map((o) => o.value).join(', ')
    : el.value;
  const out = el.closest('.demo').querySelector('#out');
  if (out) out.textContent = el.dataset.msg.replace('{v}', v);
}

// Buttons with data-run trigger browser events; API calls go to the dummy endpoints and log the payload
const show = (out, value) => { out.textContent = value; };
const api = (out, path, options) => fetch(`/api/demo/${path}`, options).then((r) => r.json())
  .then((body) => { console.log('API payload:', body); show(out, JSON.stringify(body)); })
  .catch(() => show(out, 'Request failed'));
<<<<<<< HEAD
const RUN = {
=======
// Storage buttons. "Clear" removes everything of that kind for this site.
const cookies = () => Object.fromEntries(document.cookie.split('; ').filter(Boolean).map((c) => c.split('=')));
const forget = (name) => { document.cookie = `${name}=; Max-Age=0; path=/`; };
function store(out, kind, op) {
  const demo = out.parentNode;
  const key = demo.querySelector('#k').value.trim();
  const value = demo.querySelector('#v').value;
  const box = kind === 'local' ? localStorage : sessionStorage;
  const all = () => (kind === 'cookie' ? cookies() : { ...box });
  if (!key && ['add', 'one', 'del'].includes(op)) return show(out, 'Enter a key');
  if (op === 'add') { if (kind === 'cookie') document.cookie = `${key}=${encodeURIComponent(value)}; path=/`; else box.setItem(key, value); }
  if (op === 'del') { if (kind === 'cookie') forget(key); else box.removeItem(key); }
  if (op === 'clear') { if (kind === 'cookie') Object.keys(cookies()).forEach(forget); else box.clear(); }
  return show(out, op === 'one' ? `${key}: ${all()[key] ?? 'not found'}` : JSON.stringify(all()));
}
const RUN = {
  ...Object.fromEntries(['cookie', 'local', 'session'].flatMap((kind) => ['add', 'one', 'all', 'del', 'clear'].map((op) => [`${kind}-${op}`, (out) => store(out, kind, op)]))),
  'perm-check': (out, el) => navigator.permissions.query(el.dataset.name === 'midi-sysex' ? { name: 'midi', sysex: true } : { name: el.dataset.name })
    .then((s) => show(out, `${el.dataset.name}: ${s.state}`)).catch(() => show(out, 'This browser cannot report it')),
  'perm-ask': (out, el) => {
    const media = (constraints) => navigator.mediaDevices.getUserMedia(constraints).then((s) => s.getTracks().forEach((track) => track.stop()));
    const ask = {
      geolocation: () => new Promise((ok, no) => navigator.geolocation.getCurrentPosition(ok, no)),
      notifications: () => Notification.requestPermission().then((r) => { if (r !== 'granted') throw new Error(r); }),
      camera: () => media({ video: true }),
      microphone: () => media({ audio: true }),
      'clipboard-read': () => navigator.clipboard.readText(),
      midi: () => navigator.requestMIDIAccess(),
      'midi-sysex': () => navigator.requestMIDIAccess({ sysex: true }),
      'local-fonts': () => window.queryLocalFonts(),
    }[el.dataset.name];
    show(out, 'Answer the browser prompt…');
    Promise.resolve().then(ask).then(() => show(out, 'Allowed'), (e) => show(out, `Not allowed: ${e.message || e.name}`));
  },
  locate: (out) => navigator.geolocation.getCurrentPosition((p) => show(out, `${p.coords.latitude}, ${p.coords.longitude}`), (e) => show(out, e.message)),
>>>>>>> 7d1a616 (Phase 3)
  push: (out) => { history.pushState(null, '', '?done=1'); show(out, 'URL changed'); },
  log: (out) => { console.log('Quest log'); show(out, 'Logged to the console'); },
  confirm: (out) => show(out, String(window.confirm('Delete this item?'))),
  prompt: (out) => show(out, window.prompt('Your name?') ?? 'Cancelled'),
  error: () => { setTimeout(() => { throw new Error('Quest error'); }); },
  get: (out) => api(out, 'users'),
  post: (out) => api(out, 'users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Ram' }) }),
  fail: (out) => api(out, 'fail'),
  download: () => Object.assign(document.createElement('a'), { href: 'data:text/plain,Quest%20report', download: 'report.txt' }).click(),
  choose: (out) => { const input = Object.assign(document.createElement('input'), { type: 'file' }); input.onchange = () => show(out, input.files[0].name); input.click(); },
  popup: () => window.open('/about'),
  frame: (out) => { const old = out.parentNode.querySelector('iframe'); if (old) old.remove(); else out.after(Object.assign(document.createElement('iframe'), { src: '/img/logo.svg', title: 'Demo frame' })); },
  socket: (out) => { new WebSocket(`ws://${location.host}/api/demo/socket`); show(out, 'Socket opened by the page'); },
  worker: (out) => { new Worker(URL.createObjectURL(new Blob(['self.close()'], { type: 'text/javascript' }))); show(out, 'Worker started'); },
};

<<<<<<< HEAD
export function mountDemos(root) {
  root.querySelectorAll('.demo [data-run]').forEach((el) => {
    el.addEventListener('click', () => RUN[el.dataset.run](el.closest('.demo').querySelector('#out')));
=======
// Practice API pages: send the real request and show the status, headers and body
async function send(button) {
  const out = button.closest('.demo').querySelector('#out');
  const [method, url] = button.dataset.api.split(' ');
  let body = button.dataset.body;
  let type = body && 'application/json';
  if (body && 'form' in button.dataset) { body = new URLSearchParams(JSON.parse(body)); type = undefined; }
  if (url.endsWith('/upload')) { body = new FormData(); body.append('file', new Blob(['Quest']), 'a.txt'); }
  const headers = { ...(type && { 'Content-Type': type }), ...(url.endsWith('/me') && { Authorization: 'Bearer quest-token' }) };
  try {
    const res = await fetch(url, { method, headers, body });
    const text = await res.text();
    let shown = text;
    try { shown = JSON.stringify(JSON.parse(text), null, 2); } catch { /* not JSON */ }
    console.log(method, url, res.status, shown);
    out.textContent = `${res.status} ${res.statusText}\ncontent-type: ${res.headers.get('content-type') || 'none'}\n\n${shown}`;
  } catch { out.textContent = 'Request failed'; }
}

export function mountDemos(root) {
  root.querySelectorAll('.demo [data-api]').forEach((el) => el.addEventListener('click', () => send(el)));
  root.querySelectorAll('.demo [data-run]').forEach((el) => {
    el.addEventListener('click', () => RUN[el.dataset.run](el.closest('.demo').querySelector('#out'), el));
>>>>>>> 7d1a616 (Phase 3)
  });
  root.querySelectorAll('.demo [data-on]').forEach((el) => {
    el.addEventListener(el.dataset.on, (e) => {
      if (e.type === 'contextmenu' || e.type === 'drop') e.preventDefault();
      if (e.type === 'drop') { const item = el.closest('.demo').querySelector(`#${e.dataTransfer.getData('text')}`); if (item) el.appendChild(item); }
      report(el, e);
    });
    if (el.dataset.on === 'drop') el.addEventListener('dragover', (e) => e.preventDefault());
  });
  root.querySelectorAll('.demo [draggable]').forEach((el) => el.addEventListener('dragstart', (e) => e.dataTransfer.setData('text', el.id)));
  root.querySelectorAll('.demo').forEach((demo) => {
    demo.addEventListener('click', click);
    demo.addEventListener('keydown', key);
    demo.addEventListener('contextmenu', (e) => {
      const zone = e.target.closest('[data-context]');
      if (zone) { e.preventDefault(); $(zone.dataset.context).hidden = false; }
    });
    demo.addEventListener('submit', (e) => {
      const form = e.target;
      if (form.method === 'dialog') return;
      e.preventDefault();
      if (form.dataset.required) $(form.dataset.required).hidden = !!form.querySelector('input[type=text]').value;
      const result = form.querySelector('[data-result]');
      if (result) result.textContent = `Results for: ${form.querySelector('input').value}`;
    });
  });
}
