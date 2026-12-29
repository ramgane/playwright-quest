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
const RUN = {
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

export function mountDemos(root) {
  root.querySelectorAll('.demo [data-run]').forEach((el) => {
    el.addEventListener('click', () => RUN[el.dataset.run](el.closest('.demo').querySelector('#out')));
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
