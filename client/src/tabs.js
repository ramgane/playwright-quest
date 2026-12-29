// The second fixed header on practice pages: one tab per kind of method, each with its own side menu
export function mountNav(root, group) {
  const header = root.querySelector('header');
  if (!header) return;
  // The tabs live inside the sticky header, so the two can never drift apart or cover each other
  const tabs = [['locator', '/practice-ui', 'my_location', 'Locator Methods'], ['action', '/practice-ui/mouse-actions', 'touch_app', 'Action Methods'],
<<<<<<< HEAD
    ['expect', '/practice-ui/expect-intro', 'fact_check', 'Expectation Methods'], ['page', '/practice-ui/navigation', 'web', 'Page Methods'], ['other', '/practice-ui/data-retrieval', 'widgets', 'Other Methods']];
  header.insertAdjacentHTML('beforeend', `<nav class="method-tabs" aria-label="Method type"><div>${tabs.map(([name, href, icon, label]) =>
    `<a href="${href}"${name === group ? ' aria-current="page"' : ''}><span class="material-symbols-outlined" aria-hidden="true">${icon}</span>${label}</a>`).join('')}</div></nav>`);
=======
    ['expect', '/practice-ui/expect-intro', 'fact_check', 'Expectation Methods'], ['page', '/practice-ui/navigation', 'web', 'Page Methods'], ['other', '/practice-ui/data-retrieval', 'widgets', 'Other Methods'],
    ['storage', '/practice-ui/cookies', 'database', 'Storage'], ['permissions', '/practice-ui/permissions', 'verified_user', 'Permissions']];
  const api = group.startsWith('api-');
  const shown = api ? [['api-request', '/practice-api', 'upload', 'Request Methods'], ['api-response', '/practice-api/api-response-information', 'download', 'Response Methods'],
    ['api-assertion', '/practice-api/api-response-assertions', 'task_alt', 'Assertion Methods'], ['api-projects', '/practice-api/projects', 'rocket_launch', 'Project Practices']] : tabs;
  header.insertAdjacentHTML('beforeend', `<nav class="method-tabs" aria-label="Method type"><div>${shown.map(([name, href, icon, label]) =>
    `<a href="${href}"${name === group ? ' aria-current="page"' : ''}><span class="material-symbols-outlined" aria-hidden="true">${icon}</span>${label}</a>`).join('')}</div></nav>`);
  if (api) toApi(root);
>>>>>>> 7d1a616 (Phase 3)
  // The header's height changes when the page styles arrive, so keep watching it for the sidebar
  new ResizeObserver(() => document.body.style.setProperty('--below-tabs', `${header.offsetHeight + 16}px`)).observe(header);

  const aside = root.querySelector('aside[aria-label="Playwright Locator Methods"]');
  if (!aside) return;
  aside.querySelectorAll('.lm').forEach((box) => {
<<<<<<< HEAD
    const name = ['actions', 'expect', 'page', 'other'].find((n) => box.classList.contains(`lm-${n}`));
=======
    const name = [...box.classList].find((c) => c.startsWith('lm-'))?.slice(3);
>>>>>>> 7d1a616 (Phase 3)
    if ((name === 'actions' ? 'action' : name || 'locator') !== group) box.style.display = 'none';
  });
  root.querySelector('nav[aria-label=Breadcrumb]')?.remove();

  // A filter with only one category filters nothing
  const filters = root.querySelector('#category-filters');
  if (filters && filters.children.length <= 2) filters.style.display = 'none';

  // The heading's code sample wraps, with its own copy button
  const sample = root.querySelector('#get-by-role-panel pre');
  if (sample) {
    sample.classList.add('hero-code');
    sample.insertAdjacentHTML('afterend', '<button type="button" class="hero-copy" aria-label="Copy sample code"><span class="material-symbols-outlined" aria-hidden="true">content_copy</span> Copy</button>');
    const button = sample.nextElementSibling;
    button.dataset.copyCode = sample.textContent;
  }
}
<<<<<<< HEAD
=======

// The shared layout is written for Practice UI, so point its links and labels at Practice API
function toApi(root) {
  root.querySelectorAll('a[href*="/api-"]').forEach((a) => a.setAttribute('href', a.getAttribute('href').replace('/practice-ui/', '/practice-api/').replace('/ui-testing/', '/api-testing/')));
  root.querySelectorAll('main a[href="/practice-ui"]').forEach((a) => { a.href = '/practice-api'; a.textContent = 'Practice API'; });
  const walker = document.createTreeWalker(root.querySelector('main') || root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) if (walker.currentNode.textContent.includes('UI Testing Practice')) walker.currentNode.textContent = 'API Testing Practice';
  const header = root.querySelector('header');
  const link = (name) => [...header.querySelectorAll('a')].filter((a) => a.textContent.trim() === name);
  link('Practice API').forEach((a, i) => { const ui = link('Practice UI')[i]; if (ui) [ui.className, a.className] = [a.className, ui.className]; });
}
>>>>>>> 7d1a616 (Phase 3)
