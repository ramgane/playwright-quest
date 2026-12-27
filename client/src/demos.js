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

export function mountDemos(root) {
  // Jump to an example without changing the address, so URL assertions stay clean
  root.querySelectorAll('.type-row').forEach((row) => row.addEventListener('click', (e) => {
    e.preventDefault();
    const card = root.querySelector(row.getAttribute('href'));
    card.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    card.classList.add('flash');
    setTimeout(() => card.classList.remove('flash'), 1500);
  }));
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
