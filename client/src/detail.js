// The layout every practice page shares: a list on the left; on the right the chosen example,
// then its definition beside the 3D illustration.
export const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

export const ARROW = '<span class="material-symbols-outlined go" aria-hidden="true">arrow_circle_right</span>';

export const shell = ({ crumbs, back, icon, title, list, main, about }) => `
<div class="max-w-7xl mx-auto px-gutter-lg py-6 flex flex-col gap-4">
  <div class="flex items-center justify-between flex-wrap gap-2 font-label text-label-md">
    <p class="flex items-center gap-2 flex-wrap">${crumbs.map(([name, href]) => `<a href="${href}">${esc(name)}</a> › `).join('')}<span class="text-primary">${esc(title)}</span></p>
    <a class="text-primary" href="${back[1]}">← ${esc(back[0])}</a>
  </div>
  <div class="role-title flex items-center gap-3">${icon}<h1 class="font-headline text-headline-lg-mobile md:text-headline-lg">${esc(title)}</h1></div>
  <div class="dl">
    <div class="dl-list">${list}</div>
    <div class="dl-right">
      ${main}
      <div class="dl-low">
        ${about}
        <div class="dl-card dl-art"><div class="stage"></div></div>
      </div>
    </div>
  </div>
</div>`;

const fact = (icon, label, body) => `
<div class="fact"><span class="material-symbols-outlined" aria-hidden="true">${icon}</span><div><b>${label}</b>${body}</div></div>`;
// Commas inside brackets do not split
const chips = (kind, text) => `<div class="chips ${kind}">${text.split(/, (?![^()]*\))/).map((t) => `<code>${esc(t)}</code>`).join('')}</div>`;

// The definition card. A note reads "actions → checks"; some pages only have checks.
export function definition({ heading, what, locator, readsLabel, reads, note, action }) {
  const parts = (note || '').split(' → ');
  const [first, checks] = parts.length > 1 ? parts : ['', parts[0]];
  const actions = first.startsWith('getBy') ? '' : first;
  return `
<div class="dl-card dl-about">
  <div class="about-head"><span class="about-icon"><span class="material-symbols-outlined" aria-hidden="true">menu_book</span></span><h2>${esc(heading)}</h2></div>
  <p>${esc(what)}</p>
  <div class="facts">
    ${action ? `${fact('code', 'Syntax', `<div class="chips act"><code>${esc(action.syntax)}</code></div>`)}
    ${fact('tune', 'Options', `<span>${esc(action.options)}</span>`)}
    ${fact('work', 'Real-world use', `<span>${esc(action.use)}</span>`)}` : `    ${fact('my_location', 'Locator', `<div class="chips act"><code>${esc(locator)}</code></div>`)}
    ${fact('badge', readsLabel, `<span>${esc(reads)}</span>`)}
    ${actions ? fact('touch_app', 'Actions', chips('act', actions)) : ''}
    ${fact('verified', 'Checks', chips('assert', checks))}`}
  </div>
</div>`;
}
