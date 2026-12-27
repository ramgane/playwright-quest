// Builds one "get by role" practice page. Header and footer come from the practice hub.
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// data-* attributes only drive the demo, so they are left out of the HTML shown to learners
const shown = (html) => esc(html.replace(/\sdata-[\w-]+(="[^"]*")?/g, ''));
const paint = (code) => esc(code).replace(/'[^'\n]*'|\b(await|const)\b|\.(getBy\w+)/g, (m, kw, fn) =>
  kw ? `<b class="kw">${m}</b>` : fn ? `.<b class="fn">${fn}</b>` : `<b class="str">${m}</b>`);

const card = (ex, role, i) => `
<article id="example-${i + 1}" class="scroll-mt-24 rounded-xl bg-surface-container-lowest border border-outline-variant p-5 shadow-sm">
  <div class="flex items-center justify-between gap-2 flex-wrap mb-4">
    <div class="flex items-center gap-2 flex-wrap">
      <span class="font-title text-title-md">${esc(ex.title)}</span>
      <span class="px-2.5 py-0.5 rounded-full bg-surface-variant text-primary font-mono text-mono-sm">${esc(ex.badge)}</span>
    </div>
    <span class="px-2.5 py-0.5 rounded-full bg-surface-container border border-outline-variant font-mono text-mono-sm">role="${ex.role || role.aria}"</span>
  </div>
  <section class="demo" aria-label="${esc(ex.title)}">${ex.html}</section>
  <div class="code-box">
    <div class="code-head">
      <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span><span>example-${i + 1}.spec.ts</span>
      <button type="button" class="copy-btn" data-copy-code="${esc(ex.code)}" aria-label="Copy ${esc(ex.title)} code">
        <span class="material-symbols-outlined" aria-hidden="true">content_copy</span> Copy</button>
    </div>
    <pre class="html">&lt;!-- HTML --&gt;\n${shown(ex.html)}</pre>
    <pre>${paint(ex.code)}</pre>
  </div>
</article>`;

const panel = 'rounded-xl bg-surface-container-lowest border border-outline-variant p-5 shadow-sm';
const head = (icon, text) => `<h2 class="flex items-center gap-2 font-title text-title-md mb-3"><span class="material-symbols-outlined text-primary" aria-hidden="true">${icon}</span>${esc(text)}</h2>`;

// One row per type; choosing it jumps to that example
const types = (role) => role.examples.map((ex, i) => `
<a class="type-row" href="#example-${i + 1}">
  <span class="num" aria-hidden="true">${i + 1}</span>
  <span class="name">${esc(ex.title)}<small>${esc(ex.badge)}</small></span>
  <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
</a>`).join('');

// A note reads "actions → assertions"; commas inside brackets do not split
const chips = (label, kind, text) => `
<p class="chip-label">${label}</p>
<div class="chips ${kind}">${text.split(/, (?![^()]*\))/).map((t) => `<code>${esc(t)}</code>`).join('')}</div>`;

export function rolePage(hub, slug, role) {
  const doc = new DOMParser().parseFromString(hub.html, 'text/html');
  const icon = doc.querySelector(`.role-card[data-name="${role.title}"] svg[width="24"]`)?.outerHTML || '';
  const main = doc.querySelector('main');
  // Some roles have nothing to act on, so their note is assertions only
  const parts = role.note.split(' → ');
  const [actions, asserts] = parts.length > 1 ? parts : ['', parts[0]];
  main.className = 'flex-1';
  main.innerHTML = `
<div class="max-w-7xl mx-auto px-gutter-lg py-8 flex flex-col gap-6">
  <div class="flex items-center justify-between flex-wrap gap-2 font-label text-label-md">
    <p class="flex items-center gap-2"><a href="/">Home</a> › <a href="/practice-ui">Practice UI</a> › <span class="text-primary">${role.title}</span></p>
    <a class="text-primary" href="/practice-ui">← All GetByRole Elements</a>
  </div>
  <div class="role-title rounded-xl bg-surface-container-low border border-outline-variant p-5 flex items-center gap-4 flex-wrap">
    ${icon}<h1 class="font-headline text-headline-lg">${role.title}</h1>
    <span class="px-3 py-1 rounded-full bg-surface-container-lowest border border-outline-variant text-primary font-mono text-mono-sm">role="${role.aria}"</span>
    <span class="ml-auto px-3 py-1 rounded-full bg-surface-variant font-mono text-mono-sm">getByRole('${role.aria}')</span>
  </div>
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
    <div class="lg:col-span-7 flex flex-col gap-4 min-w-0">${role.examples.map((ex, i) => card(ex, role, i)).join('')}</div>
    <aside class="lg:col-span-5 flex flex-col gap-4">
      <div class="rounded-xl bg-surface-container-low border border-outline-variant p-5">
        <div class="stage"><span class="stage-hint">Drag to rotate</span></div>
        <h2 class="font-title text-title-lg mt-4 mb-1">What is ${/^[AEIOU]/.test(role.title) ? 'an' : 'a'} ${role.title}?</h2>
        <p class="font-body text-body-md text-on-surface-variant">${esc(role.what)}</p>
      </div>
      <div class="${panel}">
        ${head('category', role.typesTitle || `Types of ${role.title}`)}
        ${types(role)}
      </div>
      <div class="${panel}">
        ${head('edit_note', 'Testing Notes')}
        ${actions ? chips('Actions', 'act', actions) : ''}
        ${chips('Assertions', 'assert', asserts)}
        <p class="name-tip"><b>Accessible name:</b> ${esc(role.name)}</p>
      </div>
    </aside>
  </div>
</div>`;
  // Icons in the header and footer keep working; the sidebar and hub cards are gone with <main>
  return { ...hub, html: doc.body.innerHTML };
}
