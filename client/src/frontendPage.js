// Practice Frontend Projects, inside the same header and tab bar as the other practice pages
const CODE = `import { test, expect } from '@playwright/test';\ntest('login', async ({ page }) => {\n  await page.goto('/mart/index.html');\n  await page.getByLabel('Username').fill('standard_user');\n  await page.getByLabel('Password').fill('mart123');\n  await page.getByRole('button', { name: 'Login' }).click();\n  await expect(page.getByRole('heading', { name: 'Fruits' })).toBeVisible();\n});`;

export function frontendPage(hub) {
  const doc = new DOMParser().parseFromString(hub.html, 'text/html');
  const main = doc.querySelector('main');
  main.className = 'flex-1';
  main.innerHTML = `<style>#fp{max-width:860px;margin:auto;padding:32px 24px;font-size:15px;line-height:1.6}#fp h1{font-size:30px;font-weight:700;margin-bottom:18px}#fp h2{font-size:20px;font-weight:700}#fp .card{background:#fff;color:#121c28;border:1px solid #becabc;border-radius:16px;padding:22px}#fp pre{background:#0b1220;color:#d7e3ff;padding:18px;border-radius:12px;min-height:14em;white-space:pre-wrap;margin:14px 0;text-decoration:none}#fp a{text-decoration:none}#fp .btn{display:inline-block;padding:10px 18px;border-radius:8px;background:#00652c;color:#fff;font-weight:600;margin-right:8px}#fp details{border:1px solid #becabc;border-radius:10px;padding:10px 14px;margin-top:12px}#fp summary{font-weight:700;cursor:pointer}#fp ol{list-style:decimal;padding-left:22px}</style><div id="fp"><h1>Practice Frontend Projects</h1><section class="card"><h2>1. E-commerce Project</h2><p>A mock store to automate end to end: login, 54 products, search, filters, wishlist, cart, checkout, payment and invoice download.</p>
<a href="/mart/index.html" target="_blank" rel="noopener" aria-label="Open the e-commerce site from the code sample"><pre id="code"></pre></a>
<p><a class="btn" id="open-site" href="/mart/index.html" target="_blank" rel="noopener">Open site ↗</a><a class="btn" id="proceed" href="#cases">Proceed to testing</a></p>
<details id="cases"><summary>Test cases</summary><ol><li>Each valid user can log in.</li><li>Wrong password shows an error.</li><li>locked_user is blocked.</li><li>Search, category and price filters update the count.</li><li>Sort by price orders the products.</li><li>A wishlisted item shows a red heart and can be added to the cart.</li><li>Quantity changes update the total.</li><li>Cash on Delivery places an order.</li><li>fail@mockupi declines the GPay payment.</li><li>A successful payment allows invoice download.</li></ol></details>
<details><summary>Questionnaire</summary><ol><li>Which locator would you use for the Login button, and why?</li><li>How do you wait for the product list without a fixed timeout?</li><li>How would you verify a downloaded invoice?</li><li>How do you reuse a logged-in state across tests?</li><li>How would you write the checkout as a Given, When, Then scenario?</li></ol></details></section></div>`;
  return { ...hub, html: doc.body.innerHTML };
}

export function mountFrontend(root) {
  const el = root.querySelector('#code');
  let i = matchMedia('(prefers-reduced-motion: reduce)').matches ? CODE.length : 0;
  (function type() { el.textContent = CODE.slice(0, i); if (i++ < CODE.length) setTimeout(type, 18); })();
  root.querySelector('#proceed').addEventListener('click', (e) => { e.preventDefault(); const c = root.querySelector('#cases'); c.open = true; c.scrollIntoView({ block: 'center' }); });
}
