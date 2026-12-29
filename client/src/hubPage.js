// The hub for one locator method: the practice hub with its own heading, code sample and cards.
// It keeps the same ids and classes, so the hub script runs search and filters unchanged.
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const paint = (code) => esc(code).replace(/&#39;.*?&#39;|\/.+\/i?(?=\))|\bawait\b|\.(getBy\w+|locator|frameLocator|filter|and|click|fill|focus|check|selectOption|setInputFiles|scrollIntoViewIfNeeded|screenshot|to[A-Z]\w+)\b/g, (m, fn) =>
  fn ? `.<span class="text-inverse-primary">${fn}</span>` : `<span class="${m === 'await' ? 'text-secondary-container' : 'text-inverse-primary'}">${m}</span>`);

const PILL = 'filter-pill-btn px-3.5 py-2 rounded-md font-label text-label-md transition-colors duration-state-change';
const pill = (name, on) => `<button type="button" role="tab" aria-selected="${on}" data-filter="${esc(name)}" class="${PILL} ${on ? 'bg-primary text-on-primary' : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:text-on-surface hover:border-outline'}"><span>${esc(name)}</span></button>`;

const card = (method, [slug, e]) => `
<article data-category="${esc(e.category)}" data-name="${esc(e.title)}" class="role-card relative group h-full flex flex-col justify-between gap-3.5 p-5 rounded-xl bg-surface-container-lowest border border-outline-variant hover:border-primary shadow-[0_8px_24px_rgba(18,28,40,0.06)] hover:-translate-y-1 transition-[transform,border-color] duration-state-change ease-state-change">
  <div class="flex flex-col gap-3">
    <div class="flex items-center justify-between gap-2">
      <div class="flex items-center gap-2.5">
        ${e.icon}
        <span class="px-2.5 py-0.5 rounded-full bg-surface-container-low border border-outline-variant text-on-surface font-mono text-mono-sm">${esc(e.badge || e.examples[0].badge)}</span>
      </div>
      <span class="material-symbols-outlined text-[18px] text-primary group-hover:translate-x-0.5 transition-transform duration-state-change" aria-hidden="true">arrow_circle_right</span>
    </div>
    <div class="flex flex-col gap-1">
      <h3 class="font-title text-title-md text-on-surface group-hover:text-primary transition-colors duration-state-change">
        <a href="/practice/ui-testing/${method.slug}/${slug}" class="after:absolute after:inset-0 focus-visible:outline-none"><span>${esc(e.title)}</span></a>
      </h3>
      <p class="font-body text-body-sm text-on-surface-variant text-pretty">${esc(e.summary)}</p>
    </div>
  </div>
  <div class="relative z-10 rounded-md bg-inverse-surface text-inverse-on-surface px-3.5 py-3 flex items-start justify-between gap-2.5 border border-outline">
    <code class="font-mono text-mono-sm whitespace-pre-wrap break-words leading-relaxed min-w-0">${paint(e.locator)}</code>
    <button type="button" data-copy-code="${esc(e.locator)}" aria-label="Copy ${esc(e.title)} locator code" class="copy-code-btn shrink-0 p-1 rounded-sm text-inverse-on-surface opacity-80 hover:opacity-100 hover:bg-outline transition-colors duration-state-change">
      <span class="material-symbols-outlined text-[16px]" aria-hidden="true">content_copy</span>
    </button>
  </div>
</article>`;

export function hubPage(hub, method, entries) {
  const doc = new DOMParser().parseFromString(hub.html, 'text/html');
  const panel = doc.querySelector('#get-by-role-panel');
  const list = Object.entries(entries);

  // Move the highlight in the locator menu from GetByRole to this method
  doc.querySelector('.locator-nav-btn[aria-current]').removeAttribute('aria-current');
  doc.querySelector(`.locator-nav-btn[href="/practice-ui/${method.slug}"]`).setAttribute('aria-current', 'page');
  doc.querySelector('#sidebar-mobile-label').textContent = method.name;

  panel.querySelector('h1').textContent = method.heading || `${method.name}()`;
  panel.querySelector('h1 + p').textContent = method.text;
  const sample = panel.querySelector('pre');
  sample.innerHTML = `<code>${paint(method.sample)}</code>`;
  const bar = sample.previousElementSibling;
  bar.firstElementChild.lastElementChild.textContent = `${method.slug.replace(/-/g, '_')}.spec.ts`;
  bar.lastElementChild.textContent = method.group ? method.group : method.fn === 'action' ? 'actions' : method.fn;

  const search = panel.querySelector('#element-search');
  search.setAttribute('aria-label', 'Search pages by title');
  search.setAttribute('placeholder', 'Search pages by title...');
  panel.querySelector('#visible-count').textContent = `Showing ${list.length} of ${list.length} elements`;
  const categories = [...new Set(list.map(([, e]) => e.category))];
  panel.querySelector('#category-filters').innerHTML = pill('All', true) + categories.map((c) => pill(c, false)).join('');
  panel.querySelector('#elements-grid').innerHTML = list.map((item) => card(method, item)).join('');
  return { ...hub, html: doc.body.innerHTML };
}
