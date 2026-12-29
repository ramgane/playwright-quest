// Builds one "get by ..." practice page. Header and footer come from the practice hub.
// `method` is set for the pages other than GetByRole.
import { closed } from './shadow';
import { esc, shell, definition, ARROW } from './detail';
// data-* attributes only drive the demo, so they are left out of the HTML shown to learners.
// data-testid and data-test stay, because they are what the test id pages teach.
const shown = (html) => esc(html.replace(/\sdata-(?!testid=|test=)[\w-]+(="[^"]*")?/g, ''));
const paint = (code) => esc(code).replace(/'[^'\n]*'|\b(await|const)\b|\.(getBy\w+|\w+(?=\())/g, (m, kw, fn) =>
  kw ? `<b class="kw">${m}</b>` : fn ? `.<b class="fn">${fn}</b>` : `<b class="str">${m}</b>`);

const codeBox = (ex, i) => `
  <div class="code-box">
    <div class="code-head">
      <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span>example-${i + 1}.spec.ts</span>
      <button type="button" class="copy-btn" data-copy-code="${esc(ex.code)}" aria-label="Copy ${esc(ex.title)} code">
        <span class="material-symbols-outlined" aria-hidden="true">content_copy</span> Copy</button>
    </div>
${ex.noHtml ? '' : `    <pre class="html">&lt;!-- HTML --&gt;\n${shown(ex.html)}</pre>`}
    <pre>${paint(ex.code)}</pre>
  </div>`;

// On the newer pages the code box sits in a closed shadow root: it repeats the demo's texts,
// which would otherwise give getByText() and friends a second match.
const card = (ex, role, i, method) => `
<article id="example-${i + 1}" class="dl-card">
  <div class="ex-head">
    <div class="flex items-center gap-2 flex-wrap">
      <span class="font-title text-title-md">${esc(ex.title)}</span>
      <span class="px-2.5 py-0.5 rounded-full bg-surface-variant text-primary font-mono text-mono-sm">${esc(ex.badge)}</span>
    </div>
    <span class="ex-role px-2.5 py-0.5 rounded-full bg-surface-container border border-outline-variant font-mono text-mono-sm">${method ? ex.fn || (method.fn === 'action' ? ex.badge : `${method.fn}()`) : `role="${ex.role || role.aria}"`}</span>
  </div>
  <div class="ex-body">
    <section class="demo"${method ? '' : ` aria-label="${esc(ex.title)}"`}>${ex.html}</section>
    <div class="ex-side">${method ? '<div class="code-host"></div>' : codeBox(ex, i)}</div>
  </div>
</article>`;

export function mountCode(root, entry) {
  root.querySelectorAll('.code-host').forEach((host, i) => closed(host, codeBox(entry.examples[i], i)));
}

const pick = (href, name, hint, current) => `
<a class="pick" href="${href}"${current ? ' aria-current="true"' : ''}><span><b>${esc(name)}</b><small>${esc(hint)}</small></span>${ARROW}</a>`;

// The list shows one example at a time, starting with the first
export function mountPicks(root) {
  const picks = [...root.querySelectorAll('.pick[href^="#"]')];
  if (!picks.length) return;
  const cards = root.querySelector('.cards');
  const show = (href) => {
    [...cards.children].forEach((card) => { card.hidden = `#${card.id}` !== href; });
    picks.forEach((p) => p.toggleAttribute('aria-current', p.getAttribute('href') === href));
  };
  // The address is left alone, so URL assertions stay clean
  picks.forEach((p) => p.addEventListener('click', (e) => { e.preventDefault(); show(p.getAttribute('href')); }));
  show(picks.some((p) => p.getAttribute('href') === location.hash) ? location.hash : picks[0].getAttribute('href'));
}

export function rolePage(hub, slug, role, method, entries) {
  const doc = new DOMParser().parseFromString(hub.html, 'text/html');
  const icon = role.icon || doc.querySelector(`.role-card[data-name="${role.title}"] svg[width="24"]`)?.outerHTML || '';
  const home = method ? `/practice-ui/${method.slug}` : '/practice-ui';
  const label = method ? method.name : 'GetByRole';
  const heading = method ? `${label} Pages` : role.typesTitle || `Types of ${role.title}`;
  // The newer pages have one example each, so their list links to the other pages of the method
  const list = method
    ? Object.entries(entries).map(([id, e]) => pick(`/practice/ui-testing/${method.slug}/${id}`, e.title, e.examples[0].badge, id === slug)).join('')
    : role.examples.map((ex, i) => pick(`#example-${i + 1}`, ex.title, ex.badge, i === 0)).join('');
  const main = doc.querySelector('main');
  main.className = 'flex-1';
  main.innerHTML = shell({
    crumbs: [['Home', '/'], ['Practice UI', '/practice-ui'], ...(method ? [[label, home]] : [])],
    back: [`All ${label} ${method ? 'Pages' : 'Elements'}`, home],
    icon,
    title: role.title,
    list: `<div class="dl-card picks"><h2>${esc(heading)}</h2>${list}</div>`,
    main: `<div class="cards">${role.examples.map((ex, i) => card(ex, role, i, method)).join('')}</div>`,
    about: definition({
      heading: method ? `About ${role.title}` : `What is ${/^[AEIOU]/.test(role.title) ? 'an' : 'a'} ${role.title}?`,
      what: role.what,
      locator: method ? `${method.fn}()` : `getByRole('${role.aria}')`,
      readsLabel: method ? 'What it reads' : 'Accessible name',
      reads: role.name,
      note: role.note,
      action: role.syntax && role,
    }),
  });
  // Icons in the header and footer keep working; the sidebar and hub cards are gone with <main>
  return { ...hub, html: doc.body.innerHTML };
}
