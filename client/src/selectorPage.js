// The CSS / XPath / Filtering layout: a list of locators, the live target and the code.
// Only the target is in the page itself; everything that names it sits in closed shadow roots.
import { closed } from './shadow';
import { esc, shell } from './detail';
import './target.css';

const quote = (s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const paint = (code) => esc(code).replace(/'(?:\\.|[^'\\\n])*'|\b(await|const)\b|\.(getBy\w+|locator|frameLocator|filter|and|or|nth|first|last|contentFrame)\b/g, (m, kw, fn) =>
  kw ? `<b class="kw">${m}</b>` : fn ? `.<b class="fn">${fn}</b>` : `<b class="str">${m}</b>`);

// The CSS playground shows every group, so it borrows the first group's icon
export function selectorPage(hub, info, data, slug) {
  const doc = new DOMParser().parseFromString(hub.html, 'text/html');
  const main = doc.querySelector('main');
  const home = `/practice-ui/${info.slug}`;
  const entry = slug ? data[slug] : Object.values(data)[0];
  main.className = 'flex-1';
  main.innerHTML = shell({
    crumbs: [['Home', '/'], ['Practice UI', '/practice-ui'], [info.name, home]],
    back: [`All ${info.name} Pages`, home],
    icon: entry.icon,
    title: slug ? entry.title : `All ${info.name}s`,
    list: '<div id="list-host"></div>',
    main: `<div class="dl-card"><div class="ex-body">
      <div class="min-w-0"><div id="count-host" class="mb-4"></div><div id="stage"></div></div>
      <div id="code-host" class="min-w-0"></div>
    </div></div>`,
    about: '<div id="about-host" class="min-w-0"></div>',
  });
  return { ...hub, html: doc.body.innerHTML };
}

// True when `match` is `el` or sits inside it, also through a shadow root or a frame
const holds = (el, match) => {
  for (let n = match; n; n = n.parentNode || n.host || n.defaultView?.frameElement) if (n === el) return true;
  return false;
};

// Shows only the matches, plus a matched field's label. The rest stays in the page, just not drawn.
function focusOn(target, matches, how) {
  target.querySelectorAll('[data-pq-off]').forEach((el) => el.removeAttribute('data-pq-off'));
  if (!matches.length || matches.includes(target)) return;
  const walk = (parent) => [...parent.children].forEach((el) => {
    if (matches.includes(el) || matches.includes(el.control)) return;
    if (matches.some((m) => holds(el, m))) walk(el);
    else el.setAttribute('data-pq-off', how);
  });
  walk(target);
}

// A short name such as input#password.form-control
const tag = (el) => el.localName + (el.id ? `#${el.id}` : '') + [...el.classList].map((c) => `.${c}`).join('');

// Runs one entry of the list and returns the elements it matches
function find(kind, item) {
  const target = document.getElementById('target');
  const xpath = (expression, context) => {
    const result = document.evaluate(expression.startsWith('/') ? `.${expression}` : expression, context, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE);
    return Array.from({ length: result.snapshotLength }, (_, i) => result.snapshotItem(i));
  };
  if (kind === 'css-selector') return [...document.querySelectorAll(item.selector)].filter((el) => el !== target && target.contains(el));
  if (kind === 'xpath') return xpath(item.selector, target);
  const text = (el) => el.textContent.replace(/\s+/g, ' ').trim().toLowerCase();
  return item.find.reduce((found, [step, value, extra]) => {
    if (step === 'css') return [...new Set(found.flatMap((el) => [...el.querySelectorAll(value)]))];
    if (step === 'xpath') return found.flatMap((el) => xpath(value, el));
    if (step === 'hasText') return found.filter((el) => text(el).includes(value.toLowerCase()));
    if (step === 'hasNotText') return found.filter((el) => !text(el).includes(value.toLowerCase()));
    if (step === 'has') return found.filter((el) => [...el.querySelectorAll(value)].some((c) => text(c) === extra.toLowerCase()));
    if (step === 'nth') return [found.at(value)].filter(Boolean);
    if (step === 'frame') return found.map((el) => el.querySelector(value)?.contentDocument?.body).filter(Boolean);
    return found.map((el) => el.shadowRoot).filter(Boolean);
  }, [target]);
}

const codeFor = (kind, item, n) => {
  const locator = kind === 'filtering-frames' ? item.code
    : kind === 'css-selector' ? `page.locator('#target')\n  .locator(${quote(item.selector)})`
    : item.selector.startsWith('(') ? `page.locator(${quote(`xpath=${item.selector}`)})`
    : `page.locator('#target')\n  .locator(${quote(`xpath=${item.selector}`)})`;
  return `const match = ${locator};\nawait expect(match).toHaveCount(${n});`;
};

const CARD = `
.card{border:1px solid #BECABC;border-radius:16px;background:#fff;padding:20px;font-family:'Instrument Sans',sans-serif;color:#121C28;box-shadow:0 1px 2px rgba(18,28,40,.06)}
.card h2{font:700 20px 'Bricolage Grotesque',sans-serif;margin-bottom:10px}`;
const LIST = CARD + `
.card{padding:10px;max-height:40vh;overflow-y:auto}
@media(min-width:1024px){.card{max-height:calc(100vh - 130px)}}
h3{font:600 11px 'Instrument Sans',sans-serif;text-transform:uppercase;letter-spacing:.6px;color:#6F7A6E;margin:14px 10px 4px}
.item,.main{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;text-align:left;border:0;border-radius:12px;background:none;padding:10px 12px;margin-top:2px;cursor:pointer;font:600 14px 'Instrument Sans',sans-serif;color:#121C28}
.material-symbols-outlined{font-size:22px;color:#00652C;transition:transform .15s}
.item:hover,.item:focus-visible,.main:hover,.main:focus-visible{background:#EEF4FF}
.main[aria-expanded=true]{background:#DAE6D7;color:#00652C}
.main[aria-expanded=true] .material-symbols-outlined{transform:rotate(90deg)}
.sub{margin:2px 0 6px 14px;padding-left:8px;border-left:2px solid #BECABC}
.sub[hidden]{display:none}
.sub .item{font-weight:500;padding:8px 10px}
.sub .material-symbols-outlined{font-size:18px}
.item[aria-pressed=true]{background:#00652C;color:#fff}
.item[aria-pressed=true] .material-symbols-outlined{color:#fff}`;
const ABOUT = CARD + `
.card{height:100%;display:flex;flex-direction:column;gap:14px}
.head{display:flex;align-items:center;gap:12px}
.head h2{margin:0}
.icon{width:40px;height:40px;border-radius:12px;background:#DAE6D7;color:#00652C;display:grid;place-items:center;flex-shrink:0}
p{font-size:15px;line-height:1.6;color:#3F493F}
.fact{display:flex;gap:12px;padding:10px 12px;border-radius:12px;background:#F4F7FF}
.fact>.material-symbols-outlined{font-size:20px;color:#00652C}
.fact>div{min-width:0;font-size:14px}
.fact b{display:block;font-size:11px;text-transform:uppercase;letter-spacing:.6px;color:#6F7A6E;margin-bottom:4px}
.fact code{font:500 13px 'IBM Plex Mono',monospace;color:#00652C;overflow-wrap:anywhere}`;

const fact = (icon, label, body) => `<div class="fact"><span class="material-symbols-outlined" aria-hidden="true">${icon}</span><div><b>${label}</b>${body}</div></div>`;
const COUNT = `
p{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font:600 14px 'Instrument Sans',sans-serif;color:#3F493F}
b{background:#FFF1E9;color:#854600;border:2px solid #A95B00;border-radius:99px;padding:2px 14px;font:500 14px 'IBM Plex Mono',monospace}
code{margin-left:auto;font:500 13px 'IBM Plex Mono',monospace;color:#854600;overflow-wrap:anywhere}`;

export function mountSelectors(root, kind, data, slug, html) {
  const stage = root.querySelector('#stage');
  const groups = Object.entries(data).filter(([id]) => !slug || id === slug);
  const items = groups.flatMap(([id, group]) => group.examples.map((item) => ({ ...item, group: id })));

  // Items that share a menu name sit under one main entry; a menu of one is just a plain entry
  const arrow = '<span class="material-symbols-outlined" aria-hidden="true">arrow_circle_right</span>';
  const button = (item, i, name = item.title) => `<button type="button" class="item" data-i="${i}" aria-pressed="false"><span>${esc(name)}</span>${arrow}</button>`;
  let n = 0;
  const menu = (group) => {
    const menus = new Map();
    group.examples.forEach((item) => {
      const name = item.menu || item.title;
      menus.set(name, [...(menus.get(name) || []), [item, n++]]);
    });
    return [...menus].map(([name, list]) => list.length === 1
      ? button(list[0][0], list[0][1], name === list[0][0].menu ? name : list[0][0].title)
      : `<div class="menu"><button type="button" class="main" aria-expanded="false"><span>${esc(name)}</span>${arrow}</button><div class="sub" hidden>${list.map(([item, i]) => button(item, i)).join('')}</div></div>`).join('');
  };
  const list = closed(root.querySelector('#list-host'), `<div class="card">${groups.map(([, group]) =>
    `${slug ? '' : `<h3>${esc(group.title)}</h3>`}${menu(group)}`).join('')}</div>`, LIST);
  const open = (box, on) => {
    box.querySelector('.main').setAttribute('aria-expanded', String(on));
    box.querySelector('.sub').hidden = !on;
  };
  const count = closed(root.querySelector('#count-host'), '<p role="status"></p>', COUNT).querySelector('p');
  const about = closed(root.querySelector('#about-host'), '<div></div>', ABOUT).querySelector('div');
  const code = closed(root.querySelector('#code-host'), '<div></div>', '.code-box{height:100%}').querySelector('div');

  let marked = [];
  const draw = (item) => {
    const target = document.getElementById('target');
    marked = find(kind, item);
    // nth() counts what is on the page, so those entries keep the others in place, only see-through
    focusOn(target, marked, item.find?.some(([step]) => step === 'nth') ? 'faded' : 'gone');
    const unseen = marked.filter((el) => !el.getClientRects().length).length;
    count.innerHTML = `<b>${marked.length}</b> ${marked.length === 1 ? 'match' : 'matches'}${unseen ? ` (${unseen} in the page but not visible)` : ''}${marked.length && marked.length <= 3 ? `<code>${marked.map((el) => esc(tag(el))).join(', ')}</code>` : ''}`;
    const text = codeFor(kind, item, marked.length);
    code.innerHTML = `
<div class="code-box">
  <div class="code-head">
    <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span>locator.spec.ts</span>
    <button type="button" class="copy-btn" data-copy-code="${esc(text)}" aria-label="Copy code"><span class="material-symbols-outlined" aria-hidden="true">content_copy</span> Copy</button>
  </div>
  <pre>${paint(text)}</pre>
</div>`;
    about.innerHTML = `
<div class="card">
  <div class="head"><span class="icon"><span class="material-symbols-outlined" aria-hidden="true">menu_book</span></span><h2>${esc(item.title)}</h2></div>
  <p>${esc(item.note)}</p>
  ${item.selector ? fact('my_location', 'Selector', `<code>${esc(item.selector)}</code>`) : ''}
  ${fact('verified', 'Matches', `${marked.length} ${marked.length === 1 ? 'element' : 'elements'}`)}
</div>`;
  };

  let shown = items[0];
  const select = (i) => {
    shown = items[i];
    list.querySelectorAll('.item').forEach((b) => b.setAttribute('aria-pressed', b.dataset.i === String(i)));
    const home = list.querySelector(`.item[data-i="${i}"]`).closest('.menu');
    if (home) open(home, true);
    draw(shown);
  };

  stage.innerHTML = kind === 'filtering-frames'
    ? `<section id="target" aria-label="Practice target">${data[items[0].group].html}</section>` : html;
  stage.addEventListener('submit', (e) => e.preventDefault());
  list.addEventListener('click', (e) => {
    const b = e.target.closest('.item');
    if (b) return select(+b.dataset.i);
    const main = e.target.closest('.main');
    if (!main) return;
    // Opening a main entry also shows its first sub entry; pressing it again closes it
    const box = main.parentElement;
    const opening = box.querySelector('.sub').hidden;
    list.querySelectorAll('.menu').forEach((other) => open(other, false));
    if (opening) select(+box.querySelector('.item').dataset.i);
  });
  select(0);
  // A frame fills in a moment later, so draw again once it has loaded
  stage.querySelector('iframe')?.addEventListener('load', () => draw(shown));
}
