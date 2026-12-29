// Quest Shop: the practice site for the BDD (Cucumber.js) examples. The cart lives in localStorage.
const BASE = '/practice/ui-testing/bdd';
const ITEMS = [['Quest Backpack', 29.99], ['Quest Bike Light', 9.99], ['Quest T-Shirt', 15.99], ['Quest Jacket', 49.99], ['Quest Onesie', 7.99], ['Quest Cap', 12.5]];
const cart = () => { try { return JSON.parse(localStorage.getItem('quest-cart')) || []; } catch { return []; } };
const save = (list) => localStorage.setItem('quest-cart', JSON.stringify(list));
const go = (page) => { location.href = `${BASE}/${page}`; };
const field = (id, label, type = 'text') => `<p><label for="${id}">${label}</label><br><input id="${id}" type="${type}" autocomplete="off"></p>`;
const row = (name, price, cls, extra = '') => `<li class="${cls}"><span class="inventory_item_name">${name}</span> <span class="inventory_item_price">$${price}</span> ${extra}</li>`;
const bar = () => `<nav><a href="${BASE}/products">Products</a> <a class="shopping_cart_link" href="${BASE}/cart">Cart <span class="shopping_cart_badge">${cart().length || ''}</span></a></nav>`;

const PAGES = {
  login: ['Quest Shop', () => `<form>${field('username', 'Username')}${field('password', 'Password', 'password')}<button id="login-button">Login</button></form><p data-test="error" role="alert" hidden></p><p>Users: quest_user, locked_user. Password: quest123.</p>`],
  products: ['Products', () => `${bar()}<select class="product_sort_container" aria-label="Sort"><option value="az">Name</option><option value="lohi">Price low to high</option><option value="hilo">Price high to low</option></select><ul></ul>`],
  cart: ['Your Cart', () => `${bar()}<ul>${cart().map((n) => row(n, ITEMS.find((i) => i[0] === n)?.[1], 'cart_item')).join('')}</ul><button id="checkout">Checkout</button>`],
  checkout: ['Checkout', () => `${bar()}<form>${field('first-name', 'First name')}${field('last-name', 'Last name')}${field('postal-code', 'Postal code')}<button id="continue">Continue</button></form><p data-test="error" role="alert" hidden></p><button id="finish" hidden>Finish</button><h2 class="complete-header" hidden>Thank you for your order</h2>`],
};

export function mountBddShop(root, slug) {
  const hub = !PAGES[slug];
  const [title, body] = hub ? ['BDD with Cucumber.js', () => `<h2>Installation</h2><pre>npm install\nnpx playwright install chromium</pre><p><a href="/downloads/quest-bdd.zip" download>Download the quest-bdd project</a></p><h2>15 concepts</h2><ol>${['Step Definitions', 'Parameters', 'Background', 'Scenario Outline', 'Data Tables', 'Hooks', 'Tags', 'World Object', 'Playwright Integration', 'Page Object Model', 'Assertions', 'Reports and Screenshots', 'Environment Configuration', 'Parallel Execution', 'CI/CD'].map((n, i) => `<li>${n}: <code>npm run c${String(i + 1).padStart(2, '0')}</code></li>`).join('')}</ol><h2>Practice pages</h2>${Object.keys(PAGES).map((p) => `<p><a href="${BASE}/${p}">${p}</a></p>`).join('')}`] : PAGES[slug];
  document.title = `${title} · Playwright Quest`;
  root.innerHTML = `<style>.bdd{box-sizing:border-box;max-width:52rem;margin:0 auto;padding:24px 16px;font-family:system-ui,sans-serif;line-height:1.5;color:#121C28}.bdd *{box-sizing:border-box}.bdd>a{display:inline-block;margin-bottom:12px;color:#00652C;font-weight:600}.bdd h1{font-size:28px;font-weight:700;margin:0 0 16px}.bdd h2{font-size:22px;font-weight:700;margin-top:16px}.bdd nav{display:flex;gap:12px;margin-bottom:16px}.bdd nav a{padding:8px 16px;border:1px solid #BECABC;border-radius:99px;color:#00652C;font-weight:600}.bdd form{display:grid;gap:4px;max-width:24rem;padding:24px;border:1px solid #BECABC;border-radius:16px;background:#fff;box-shadow:0 8px 24px rgba(18,28,40,.08)}.bdd form[hidden],.bdd [hidden]{display:none}.bdd form p{margin:0 0 12px}.bdd label{font-weight:600;font-size:14px}.bdd input,.bdd select{width:100%;font:inherit;padding:10px 12px;border:1px solid #6F7A6E;border-radius:8px;background:#fff}.bdd select{max-width:16rem;margin-bottom:12px}.bdd button{font:600 15px system-ui,sans-serif;padding:10px 20px;border:0;border-radius:8px;background:#00652C;color:#fff;cursor:pointer}.bdd button:hover{background:#004d21}.bdd button:focus-visible,.bdd input:focus-visible,.bdd select:focus-visible{outline:3px solid #A95B00;outline-offset:2px}.bdd ul{list-style:none;padding:0;display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));margin-bottom:16px}.bdd li.inventory_item,.bdd li.cart_item{display:flex;flex-direction:column;gap:8px;padding:16px;border:1px solid #BECABC;border-radius:12px;background:#fff}.bdd .inventory_item_name{font-weight:700}.bdd [role=alert]{color:#b00020;background:#fdecee;padding:10px 12px;border-radius:8px;margin-top:12px;max-width:24rem}.bdd>p{margin-top:12px}</style><main class="bdd"><a href="/practice-ui/bdd">BDD menu</a><h1 class="title">${title}</h1>${body()}</main>`;
  const $ = (s) => root.querySelector(s);
  const fail = (text) => { $('[data-test=error]').textContent = text; $('[data-test=error]').hidden = false; };
  const submit = (check) => $('form').addEventListener('submit', (e) => { e.preventDefault(); check($); });
  if (slug === 'login') submit(() => {
    const user = $('#username').value; const pass = $('#password').value;
    if (!user) return fail('Username is required');
    if (!pass) return fail('Password is required');
    if (pass !== 'quest123' || !['quest_user', 'locked_user'].includes(user)) return fail('Username and password do not match any user');
    if (user === 'locked_user') return fail('Sorry, this user has been locked out');
    save([]); return go('products');
  });
  if (slug === 'products') {
    const draw = () => {
      const by = $('select').value;
      const list = [...ITEMS].sort((a, b) => (by === 'az' ? a[0].localeCompare(b[0]) : by === 'lohi' ? a[1] - b[1] : b[1] - a[1]));
      $('ul').innerHTML = list.map(([n, p]) => row(n, p, 'inventory_item', `<button data-name="${n}">${cart().includes(n) ? 'Remove' : 'Add to cart'}</button>`)).join('');
    };
    $('select').addEventListener('change', draw);
    $('ul').addEventListener('click', (e) => {
      const name = e.target.dataset.name; if (!name) return;
      save(cart().includes(name) ? cart().filter((n) => n !== name) : [...cart(), name]);
      $('.shopping_cart_badge').textContent = cart().length || ''; draw();
    });
    draw();
  }
  if (slug === 'cart') $('#checkout').addEventListener('click', () => go('checkout'));
  if (slug === 'checkout') {
    submit(() => {
      if (['#first-name', '#last-name', '#postal-code'].some((s) => !$(s).value)) return fail('All fields are required');
      $('form').hidden = true; $('[data-test=error]').hidden = true; $('#finish').hidden = false;
    });
    $('#finish').addEventListener('click', () => { save([]); $('#finish').hidden = true; $('.complete-header').hidden = false; });
  }
}
