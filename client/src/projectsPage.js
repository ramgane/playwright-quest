import { withLoader } from './sending';
// Project Practices: a side menu of exercises, task steps and Swagger-style API documentation
import { PROJECTS } from './projectDocs';
import { RULES } from './apiRules';
import { highlight } from './highlight';
import './projects.css';

const esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const icon = (name) => `<span class="material-symbols-outlined" aria-hidden="true">${name}</span>`;
const ART = (shape) => `<svg class="pp-art" viewBox="0 0 220 150" aria-hidden="true"><circle cx="112" cy="76" r="70" fill="#BBF7D0"/><rect x="42" y="26" width="132" height="100" rx="14" fill="#fff" stroke="#00652C" stroke-width="3"/>${shape}<circle cx="180" cy="116" r="24" fill="#FACC15"/><path d="M169 116l8 8 15-16" stroke="#fff" stroke-width="6" fill="none"/></svg>`;
const META = {
  users: ['group', '<circle cx="78" cy="64" r="15" fill="#60A5FA"/><path d="M54 106q24-42 48 0z" fill="#2563EB"/><path d="M112 58h46M112 78h34M112 98h42" stroke="#94A3B8" stroke-width="8" stroke-linecap="round"/>'],
  shop: ['shopping_cart', '<path d="M66 50h14l10 46h54l9-32H84" stroke="#2563EB" stroke-width="7" fill="none" stroke-linejoin="round"/><circle cx="96" cy="110" r="7" fill="#121C28"/><circle cx="138" cy="110" r="7" fill="#121C28"/>'],
  board: ['view_kanban', '<rect x="56" y="42" width="30" height="68" rx="5" fill="#93C5FD"/><rect x="93" y="42" width="30" height="46" rx="5" fill="#FDBA74"/><rect x="130" y="42" width="30" height="58" rx="5" fill="#86EFAC"/>'],
  environments: ['rocket_launch', '<path d="M108 40q28 20 14 58h-28q-14-38 14-58z" fill="#8B5CF6"/><circle cx="108" cy="66" r="9" fill="#fff"/><path d="M94 86l-14 20 16-4M122 86l14 20-16-4" fill="#EF4444"/><path d="M100 102q8 22 16 0" fill="#F97316"/>'],
};
// One hint per task: which call to make and what to check
const HINTS = {
  users: ['POST /auth/login, then read token from the JSON.', 'POST /users with name, email and role.', 'Send the same email a second time.', 'GET /users?search=mee and check total.', 'PATCH /users/{id} with role.', 'DELETE /users/{id}, then GET it.', 'GET /users with no Authorization header.'],
  shop: ['POST /shop/register, then POST /auth/login.', 'GET /shop/products with category and maxPrice.', 'POST /shop/cart with productId and quantity.', 'PATCH /shop/cart/{productId}; total is price × quantity.', 'Add productId 5.', 'POST /shop/orders, then GET /shop/cart.', 'DELETE /shop/orders/{id} twice.'],
  board: ['POST /auth/login as member.', 'POST /board/projects.', 'POST /board/projects/{id}/tasks three times.', 'GET the tasks with sort=title and limit=2.', 'PATCH /board/tasks/{id} one status at a time.', 'PATCH from todo straight to done.', 'DELETE the project, then list its tasks.'],
  environments: ['POST /auth/login as devops.', 'POST /env/environments.', 'POST a deployment immediately.', 'Use expect.poll on GET /env/environments/{id}.', 'POST a deployment with a version.', 'PATCH the environment with size.', 'Log in as viewer and try to create.', 'Log in with expiresIn: 1 and wait.', 'DELETE the environment.'],
};
const table = (heads, rows, kind = '') => `<div class="pp-scroll"><table class="${kind}"><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>`;

const badge = (label, on) => `<span class="pp-badge${on ? ' on' : ''}">${label}</span>`;

function endpoint(key, [method, path, what, body, responses, auth = true]) {
  const [route, query] = path.split('?');
  const rule = RULES[key][`${method} ${route}`];
  const example = { ...Object.fromEntries([...new URLSearchParams(query || '')]), ...body };
  const location = (name) => (route.includes(`{${name}}`) ? 'path' : ['GET', 'DELETE'].includes(method) ? 'query' : 'body');
  const fields = Object.entries(rule.fields).map(([name, [need, text]]) => {
    const where = location(name);
    const type = where === 'path' || ['page', 'limit', 'maxPrice'].includes(name) || typeof example[name] === 'number' || name === 'productId' ? 'number' : 'string';
    return [`<code>${name}</code>`, where, type, badge(need, need === 'Required'), esc(text), name in example ? `<code>${esc(example[name])}</code>` : where === 'path' ? 'from a response' : '—'];
  });
  const listed = responses.split(' · ').map((r) => { const [code, ...text] = r.split(' '); return [code, text.join(' ') || 'Success']; });
  // Add any status the test cases use that the short summary leaves out
  const defaults = { 400: 'invalid input', 401: 'missing, invalid or expired token', 403: 'your role cannot do this', 404: 'not found' };
  rule.cases.forEach(([, , code]) => { if (!listed.some(([c]) => c === code)) listed.push([code, defaults[code] || 'see test cases']); });
  listed.sort((x, y) => x[0] - y[0]);
  const status = (code) => `<b class="pp-code-${code[0]}">${code}</b>`;
  const cases = [...rule.cases].sort((x, y) => x[0].localeCompare(y[0]));
  const data = body ? JSON.stringify(body) : '';
  const opts = [auth && 'headers: { Authorization: `Bearer ${token}` }', body && `data: ${data}`].filter(Boolean);
  const playwright = `const response = await request.${method.toLowerCase()}('/api/projects${path}'${opts.length ? `, {\n  ${opts.join(',\n  ')},\n}` : ''});\nexpect(response.status()).toBe(${parseInt(responses, 10)});`;
  const curl = [`curl -X ${method} "$BASE_URL/api/projects${path}"`, auth && '-H "Authorization: Bearer $TOKEN"', body && '-H "Content-Type: application/json"', body && `-d '${data}'`].filter(Boolean).join(' \\\n  ');
  return `<details class="pp-end ${method}" data-auth="${auth}">
    <summary><span class="pp-m">${method}</span><code>${esc(path)}</code><span class="pp-what">${what}</span>${icon(auth ? 'lock' : 'lock_open')}${icon('expand_more')}</summary>
    <div class="pp-body-doc">
      <p class="pp-who">${icon('person')}<b>Who can call it:</b> ${rule.who}</p>
      <h4>Request fields</h4>${fields.length ? table(['Field', 'In', 'Type', 'Required?', 'Rule', 'Example'], fields, 'pp-fields') : '<p class="pp-none">This request has no fields.</p>'}
      <h4>Responses</h4>${table(['Status', 'Meaning'], listed.map(([code, text]) => [status(code), text]), 'pp-responses')}
      <h4>Validate in the response</h4><ul class="pp-checks">${rule.checks.map((c) => `<li>${icon('check_circle')}<span>${esc(c)}</span></li>`).join('')}</ul>
      <h4>Test cases to cover</h4>${table(['Priority', 'Test case', 'Expected'], cases.map(([level, text, code]) => [badge(level === 'M' ? 'Mandatory' : 'Optional', level === 'M'), esc(text), status(code)]), 'pp-cases')}
      <h4>Code</h4><div class="pp-code">
        <div class="pp-bar">${[['pw', 'Playwright'], ['curl', 'cURL'], ['res', 'Response']].map(([id, name], i) => `<button type="button" class="pp-tab" data-tab="${id}" aria-selected="${!i}">${name}</button>`).join('')}<button type="button" class="pp-copy" data-copy-code="${esc(playwright)}">${icon('content_copy')} Copy</button></div>
        <pre data-tab="pw">${highlight(playwright)}</pre><pre data-tab="curl" hidden>${highlight(curl)}</pre><pre class="pp-out" data-tab="res" role="status" hidden></pre>
      </div>
      <h4>Try it out</h4><label>Path <input class="pp-path" value="${esc(path)}"></label>
      ${body ? `<label>Request body <textarea class="pp-body" rows="3">${esc(data)}</textarea></label>` : ''}
      <button type="button" class="pp-send" data-method="${method}">Send request</button>
    </div></details>`;
}

export function projectsPage(home, key) {
  const p = PROJECTS[key];
  const doc = new DOMParser().parseFromString(home.html, 'text/html');
  const main = doc.querySelector('main');
  main.className = 'pp';
  main.innerHTML = `<div class="pp-wrap">
    <aside class="pp-side"><h2>Project Practices</h2><nav aria-label="Exercises">${Object.entries(PROJECTS).map(([k, x]) => `<a href="/practice-api/projects/${k}"${k === key ? ' aria-current="page"' : ''}>${icon(META[k][0])}<span><b>${x.title}</b><small>${x.level} · ${x.endpoints.length} APIs</small></span></a>`).join('')}</nav></aside>
    <div class="pp-main">
      <section class="pp-card pp-hero"><div><span class="pp-level">${p.level}</span><h1>${p.title}</h1><p>${p.story}</p>
        <div class="pp-chips"><span>${p.endpoints.length} endpoints</span><span>${p.tasks.length} tasks</span><span>Bearer token</span></div></div>${ART(META[key][1])}</section>
      <aside class="pp-note">${icon('info')}<div><b>Note</b><p>Accounts: ${p.accounts}.</p><p>Base URL <code>/api/projects</code>. Protected calls send <code>Authorization: Bearer &lt;token&gt;</code>. Each login has its own data for up to one hour.</p></div></aside>
      <section class="pp-card"><h2>${icon('checklist')} Your tasks</h2><ol class="pp-flow">${p.tasks.map((task, i) => `<li><button type="button" class="pp-step" aria-pressed="${!i}" data-hint="${esc(HINTS[key][i])}"><b>${i + 1}</b><span>${task}</span></button></li>`).join('')}</ol>
        <p class="pp-hint" role="status"><strong>Hint:</strong> <span>${esc(HINTS[key][0])}</span></p></section>
      <section class="pp-card"><h2>${icon('api')} API documentation</h2>
        <label class="pp-token">Token <input id="pp-token" placeholder="Send the login request to fill this"></label>
        <p class="pp-legend">${badge('Mandatory', true)} your tests must cover it ${badge('Optional')} good to add for extra coverage. Fields are marked Required or Optional.</p>${p.endpoints.map((e) => endpoint(key, e)).join('')}</section>
      <section class="pp-card"><details class="pp-task"><summary>${icon('lightbulb')}<span>Show the full Playwright solution</span>${icon('expand_more')}</summary>
        <p>Set <code>use.baseURL</code> to this site in your Playwright config.</p><button type="button" class="pp-copy solid" data-copy-code="${esc(p.solution)}">Copy solution</button>
        <pre>${highlight(`test('${p.title}', async ({ request }) => {\n${p.solution.replace(/^/gm, '  ')}\n});`)}</pre></details></section>
    </div></div>`;
  return { ...home, html: doc.body.innerHTML };
}

export function mountProjects(root) {
  root.addEventListener('click', async (e) => {
    const step = e.target.closest('.pp-step');
    if (step) {
      root.querySelectorAll('.pp-step').forEach((b) => b.setAttribute('aria-pressed', b === step));
      root.querySelector('.pp-hint span').textContent = step.dataset.hint;
      return;
    }
    const tab = e.target.closest('.pp-tab');
    if (tab) {
      const panel = tab.closest('.pp-code');
      panel.querySelectorAll('.pp-tab').forEach((b) => b.setAttribute('aria-selected', b === tab));
      panel.querySelectorAll('pre').forEach((pre) => { pre.hidden = pre.dataset.tab !== tab.dataset.tab; });
      panel.querySelector('.pp-copy').dataset.copyCode = panel.querySelector(`pre[data-tab="${tab.dataset.tab}"]`).textContent;
      return;
    }
    const button = e.target.closest('.pp-send');
    if (!button) return;
    const box = button.closest('.pp-end');
    const out = box.querySelector('.pp-out');
    const path = box.querySelector('.pp-path').value;
    const token = root.querySelector('#pp-token');
    const body = box.querySelector('.pp-body')?.value;
    if (path.includes('{')) { out.textContent = 'Replace the value in { } with a real id first.'; return; }
    box.querySelector('.pp-tab[data-tab="res"]').click();
    await withLoader(button, out, async () => {
      try {
        const res = await fetch(`/api/projects${path}`, { method: button.dataset.method, body, headers: {
          ...(body && { 'Content-Type': 'application/json' }),
          ...(box.dataset.auth === 'true' && token.value && { Authorization: `Bearer ${token.value.trim()}` }),
        } });
        const text = await res.text();
        let shown = text;
        try { const json = JSON.parse(text); if (json.token) token.value = json.token; shown = JSON.stringify(json, null, 2); } catch { /* empty body */ }
        out.innerHTML = highlight(`${res.status} ${res.statusText}\n${shown}`);
        box.querySelector('.pp-tab[data-tab="res"]').click();
      } catch { out.textContent = 'Request failed'; }
    });
  });
}
