// AJV Testing: the list of test APIs, each with its rule and a button to send the request
import { highlight } from './highlight';
import './projects.css';
import { withLoader } from './sending';

// [group, icon, [[api, keyword, passing response, what ?broken=true returns]]]
const GROUPS = [
  ['AJV methods', 'function', [
    ['new-ajv', 'new Ajv()', 'id is a number, name is a string', 'id is a string'],
    ['add-formats', 'addFormats()', 'email is a valid email', 'A badly formed email'],
    ['compile', 'compile()', 'users all have one shape, so one validator can be reused', 'One user has the wrong shape'],
    ['validate', 'validate()', 'active is a boolean', 'active is "yes"'],
    ['errors', 'validate.errors', 'username (3+ characters), age (18+) and email are valid', 'All three are wrong. Use allErrors: true to see them all']]],
  ['Data types', 'data_object', [
    ['type', 'type', 'string, number, integer, boolean, object, array and nothing (null) fields', 'Every field has the wrong type']]],
  ['Strings', 'text_fields', [
    ['min-length', 'minLength', 'username has 3 or more characters', '2 characters'],
    ['max-length', 'maxLength', 'username has 20 or fewer characters', '25 characters'],
    ['pattern', 'pattern', 'phone is exactly 10 digits', 'phone contains letters'],
    ['enum', 'enum', 'status is active, inactive or blocked', 'status is "deleted"']]],
  ['Numbers', 'pin', [
    ['minimum', 'minimum', 'age is at least 18', '17'],
    ['maximum', 'maximum', 'rating is at most 5', '6'],
    ['exclusive-minimum', 'exclusiveMinimum', 'price is above 0', '0'],
    ['exclusive-maximum', 'exclusiveMaximum', 'discount is below 100', '100'],
    ['multiple-of', 'multipleOf', 'quantity is a multiple of 5', '12']]],
  ['Arrays', 'data_array', [
    ['items', 'items', 'tags are all strings', 'One tag is a number'],
    ['min-items', 'minItems', 'items has at least 1 entry', 'An empty array'],
    ['max-items', 'maxItems', 'items has at most 5 entries', '6 entries'],
    ['unique-items', 'uniqueItems', 'ids are all different', 'A repeated id'],
    ['contains', 'contains', 'roles includes "admin"', 'No "admin"']]],
  ['Objects', 'category', [
    ['properties', 'properties', 'id is a number, name is a string', 'name is a number'],
    ['required', 'required', 'id and email are present', 'email is missing'],
    ['additional-properties', 'additionalProperties', 'Only id and name', 'An extra password field'],
    ['min-properties', 'minProperties', '2 or more properties', '1 property'],
    ['max-properties', 'maxProperties', '3 or fewer properties', '4 properties']]],
  ['Combinations', 'join', [
    ['one-of', 'oneOf', 'Payment by card or upi, exactly one', 'Both card and upi'],
    ['any-of', 'anyOf', 'Has an email, a phone or both', 'Neither'],
    ['all-of', 'allOf', 'Has an id and also a createdAt', 'createdAt is missing']]],
  ['Formats', 'rule', ['email', 'date', 'date-time', 'uri', 'uuid', 'ipv4', 'ipv6'].map((f) => [`format-${f}`, `format: ${f}`, `A valid ${f} value`, `An invalid ${f} value`])],
];
const TOTAL = GROUPS.reduce((sum, g) => sum + g[2].length, 0);
const icon = (name) => `<span class="material-symbols-outlined" aria-hidden="true">${name}</span>`;
const slug = (name) => `ajv-${name.toLowerCase().replace(/\W+/g, '-')}`;

const card = ([api, keyword, pass, broken]) => `<details class="pp-end GET" id="${api}">
  <summary><span class="pp-m">GET</span><code>/api/ajv/${api}</code><span class="pp-what">${keyword}</span>${icon('expand_more')}</summary>
  <div class="pp-body-doc">
    <p class="ajv-rule">${icon('check_circle')}<b>Passing response:</b> ${pass}</p>
    <p class="ajv-rule bad">${icon('cancel')}<b>With <code>?broken=true</code>:</b> ${broken}</p>
    <div class="ajv-actions">
      <button type="button" class="pp-send" data-url="/api/ajv/${api}">Send request</button>
      <button type="button" class="pp-send ajv-broken" data-url="/api/ajv/${api}?broken=true">Send broken request</button>
      <button type="button" class="ajv-link" data-copy-code="${location.origin}/api/ajv/${api}">${icon('content_copy')} Copy URL</button>
    </div>
    <div class="pp-code"><pre class="pp-out" role="status"></pre></div>
  </div></details>`;

export function ajvPage(home) {
  const doc = new DOMParser().parseFromString(home.html, 'text/html');
  const main = doc.querySelector('main');
  main.className = 'pp';
  main.innerHTML = `<div class="pp-wrap">
    <aside aria-label="AJV keyword groups" class="ajv-side">
      <div class="lm">
        <div class="lm-head"><div class="flex items-center gap-3"><span class="lm-badge">${icon('fact_check')}</span><div><p class="lm-eyebrow">Playwright API</p><h2>AJV Testing</h2></div></div>
          <button id="sidebar-mobile-toggle" type="button" aria-expanded="false" aria-controls="locator-sidebar-nav" class="lg:hidden"><span id="sidebar-mobile-label">Groups</span> ${icon('expand_more')}</button></div>
        <nav id="locator-sidebar-nav" aria-label="Keyword groups" class="hidden lg:block">${GROUPS.map(([name, glyph], n) => `<a href="#${slug(name)}" class="locator-nav-btn"${n ? '' : ' aria-current="page"'}><span class="lm-icon">${icon(glyph)}</span><span>${name}</span></a>`).join('')}</nav>
      </div></aside>
    <div class="pp-main">
      <section class="pp-card"><h1>AJV Testing</h1><p>${TOTAL} test APIs, one for each AJV method, keyword and format. Write your schema in your own test project and check it against these responses.</p>
        <p>Every API is a <code>GET</code> with no login. Add <code>?broken=true</code> to get data that your schema should reject.</p></section>
      ${GROUPS.map(([name, , apis]) => `<section class="pp-card ajv-group" id="${slug(name)}"><h2>${name}</h2>${apis.map(card).join('')}</section>`).join('')}
    </div></div>`;
  return { ...home, html: doc.body.innerHTML };
}

export function mountAjv(root) {
  root.addEventListener('click', async (e) => {
    const link = e.target.closest('.ajv-side .locator-nav-btn');
    if (link) {
      root.querySelectorAll('.ajv-side .locator-nav-btn').forEach((a) => a.removeAttribute('aria-current'));
      link.setAttribute('aria-current', 'page');
    }
    const button = e.target.closest('.pp-send');
    if (!button) return;
    const out = button.closest('.pp-end').querySelector('.pp-out');
    await withLoader(button, out, async () => {
      try {
        const res = await fetch(button.dataset.url);
        const body = JSON.stringify(await res.json(), null, 2);
        out.innerHTML = highlight(`// GET ${button.dataset.url}\n// ${res.status} ${res.statusText}\n${body}`);
      } catch { out.textContent = 'Request failed'; }
    });
  });
}
