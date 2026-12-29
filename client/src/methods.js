// The locator methods that have their own hub and detail pages (GetByRole keeps its own)
const method = (slug, name, fn, text, sample) => ({ slug, name, fn, text, sample });

export const METHODS = Object.fromEntries([
  method('get-by-text', 'GetByText', 'getByText', 'Locate elements by the text a user can read. Practice full, exact, partial and pattern matching.', "await page.getByText('Welcome back!')\n  .click();"),
  method('get-by-label', 'GetByLabel', 'getByLabel', 'Locate form controls by their label. Practice connected labels, wrapping labels and aria-label.', "await page.getByLabel('Username')\n  .fill('quest_hero');"),
  method('get-by-placeholder', 'GetByPlaceholder', 'getByPlaceholder', 'Locate fields by the hint shown inside them. Practice inputs, search boxes and textareas.', "await page.getByPlaceholder('Enter username')\n  .fill('quest_hero');"),
  method('get-by-alt-text', 'GetByAltText', 'getByAltText', 'Locate images by their alternative text. Practice pictures, avatars and image links.', "await page.getByAltText('Quest map')\n  .click();"),
  method('get-by-title', 'GetByTitle', 'getByTitle', 'Locate elements by their title attribute. Practice symbol buttons, help marks and tooltips.', "await page.getByTitle('Close')\n  .click();"),
  method('get-by-test-id', 'GetByTestId', 'getByTestId', 'Locate elements by an id added for testing. Practice the default attribute and a custom one.', "await page.getByTestId('login-button')\n  .click();"),
].map((m) => [m.slug, m]));

// Action methods use the same hub and detail pages
[
  { slug: "mouse-actions", name: "Mouse Actions", heading: "Mouse Actions", text: "Click, double-click, hover and drag like a real user.", sample: "await page.getByRole('button', { name: 'Login' })\n  .click();", fn: 'action' },
  { slug: "keyboard-input", name: "Keyboard & Text Input", heading: "Keyboard & Text Input", text: "Enter, clear and control text with the keyboard.", sample: "await page.getByLabel('Name')\n  .fill('Quest Hero');", fn: 'action' },
  { slug: "checkbox-actions", name: "Checkbox & Radio", heading: "Checkbox & Radio", text: "Select and deselect checkboxes safely.", sample: "await page.getByLabel('I agree')\n  .check();", fn: 'action' },
  { slug: "dropdown-actions", name: "Dropdown Actions", heading: "Dropdown Actions", text: "Pick options in native select elements.", sample: "await page.getByLabel('Country')\n  .selectOption('in');", fn: 'action' },
  { slug: "file-upload", name: "File Upload", heading: "File Upload", text: "Attach files to file inputs without the system dialog.", sample: "await page.getByLabel('Upload')\n  .setInputFiles('resume.pdf');", fn: 'action' },
  { slug: "focus-actions", name: "Focus Actions", heading: "Focus Actions", text: "Give an element focus or take it away.", sample: "await page.getByLabel('Name')\n  .focus();", fn: 'action' },
  { slug: "scroll-actions", name: "Scroll Actions", heading: "Scroll Actions", text: "Bring elements into view.", sample: "await page.getByText('Terms end')\n  .scrollIntoViewIfNeeded();", fn: 'action' },
  { slug: "screenshot-action", name: "Screenshot", heading: "Screenshot", text: "Capture elements and pages as images.", sample: "await page.locator('#card')\n  .screenshot();", fn: 'action' },
  { slug: "touch-actions", name: "Touch Actions", heading: "Touch Actions", text: "Tap elements the way a touchscreen user does.", sample: "await page.getByRole('button', { name: 'Submit' })\n  .tap();", fn: 'action' },
  { slug: "common-options", name: "Common Options", heading: "Common Options", text: "Options shared by many actions. Not every method supports all of them.", sample: "await page.getByRole('button')\n  .click({ timeout: 5000 });", fn: 'action' },
].forEach((m) => { METHODS[m.slug] = m; });

// Expectation methods, the third tab
[
  { slug: "expect-intro", name: "Introduction to Expect", heading: "Introduction to Expect", text: "What expect() is and how assertions work.", sample: "await expect(page.locator('#msg')).toHaveText('Saved');", fn: 'action', group: 'expect' },
  { slug: "visibility-assertions", name: "Visibility Assertions", heading: "Visibility Assertions", text: "Check whether elements are shown.", sample: "await expect(page.locator('#msg')).toBeVisible();", fn: 'action', group: 'expect' },
  { slug: "state-assertions", name: "Element State Assertions", heading: "Element State Assertions", text: "Check the state of controls.", sample: "await expect(page.locator('#btn')).toBeEnabled();", fn: 'action', group: 'expect' },
  { slug: "text-assertions", name: "Text Assertions", heading: "Text Assertions", text: "Check the text of elements.", sample: "await expect(page.locator('.row')).toHaveText(['Apple', 'Mango']);\nawait expect(page.locator('.row').first()).toHaveText(/app/i);", fn: 'action', group: 'expect' },
  { slug: "value-assertions", name: "Input Value Assertions", heading: "Input Value Assertions", text: "Check what form fields hold.", sample: "await expect(page.locator('#f')).toHaveValue('Quest');", fn: 'action', group: 'expect' },
  { slug: "attribute-assertions", name: "Attribute & Property Assertions", heading: "Attribute & Property Assertions", text: "Check attributes, classes, styles and properties.", sample: "await expect(page.locator('#a')).toHaveAttribute('href', '/about');", fn: 'action', group: 'expect' },
  { slug: "count-assertions", name: "Count Assertions", heading: "Count Assertions", text: "Check how many elements match.", sample: "await expect(page.locator('.row')).toHaveCount(2);", fn: 'action', group: 'expect' },
  { slug: "page-assertions", name: "Page Assertions", heading: "Page Assertions", text: "Check the page address and title.", sample: "await expect(page).toHaveURL(/to-have-url/);", fn: 'action', group: 'expect' },
  { slug: "accessibility-assertions", name: "Accessibility Assertions", heading: "Accessibility Assertions", text: "Check what assistive technology is told.", sample: "await expect(page.locator('#btn')).toHaveAccessibleName('Close dialog');", fn: 'action', group: 'expect' },
  { slug: "visual-assertions", name: "Visual Assertions", heading: "Visual Assertions", text: "Compare screenshots with a saved baseline.", sample: "await expect(page.locator('#box'))\n  .toHaveScreenshot('box.png', { maxDiffPixels: 20 });", fn: 'action', group: 'expect' },
  { slug: "value-matchers", name: "JavaScript Value Assertions", heading: "JavaScript Value Assertions", text: "Check variables, strings, arrays and objects.", sample: "const code = 200;\nexpect(code).toBe(200);", fn: 'action', group: 'expect' },
  { slug: "numeric-assertions", name: "Numeric Assertions", heading: "Numeric Assertions", text: "Compare numbers.", sample: "const score = 75;\nexpect(score).toBeGreaterThan(40);", fn: 'action', group: 'expect' },
  { slug: "asymmetric-matchers", name: "Asymmetric Matchers", heading: "Asymmetric Matchers", text: "Flexible placeholders inside other assertions.", sample: "const data = { id: 7, name: 'Ram Ganesh', tags: ['ui', 'api'], price: 9.999 };\nexpect(data.id).toEqual(expect.any(Number));", fn: 'action', group: 'expect' },
  { slug: "negating-assertions", name: "Negating Assertions", heading: "Negating Assertions", text: "Put .not before a matcher to reverse it.", sample: "await expect(page.locator('#msg')).not.toBeVisible();", fn: 'action', group: 'expect' },
  { slug: "assertion-options", name: "Common Assertion Options", heading: "Common Assertion Options", text: "Options that adjust how web assertions compare and wait.", sample: "await expect(page.locator('#msg'))\n  .toBeVisible({ timeout: 10000 });", fn: 'action', group: 'expect' },
].forEach((m) => { METHODS[m.slug] = m; });

// Page methods and other locator methods
[
  { slug: "navigation", name: "Navigation Methods", heading: "Navigation Methods", text: "Move between pages.", sample: "await page.goto('/practice-ui');\nawait expect(page).toHaveURL(/practice-ui/);", fn: 'action', group: 'page' },
  { slug: "page-information", name: "Page Information Methods", heading: "Page Information Methods", text: "Read facts about the page.", sample: "expect(page.url()).toContain('/url');", fn: 'action', group: 'page' },
  { slug: "screenshot-video", name: "Screenshot & Video Methods", heading: "Screenshot & Video Methods", text: "Capture pictures and recordings.", sample: "await page.screenshot({\n  path: 'page.png',\n  fullPage: true,\n  animations: 'disabled',\n});", fn: 'action', group: 'page' },
  { slug: "javascript-execution", name: "JavaScript Execution", heading: "JavaScript Execution", text: "Run JavaScript inside the browser.", sample: "const text = await page.evaluate(() => {\n  const el = document.querySelector('#msg');\n  el.style.color = 'green';\n  return el.textContent;\n});\nexpect(text).toBe('Hello Quest');", fn: 'action', group: 'page' },
  { slug: "wait-events", name: "Wait Methods & Events", heading: "Wait Methods & Events", text: "Wait for the right moment and react to browser events.", sample: "await page.locator('#go').click();\nawait page.waitForURL(/done=1/);", fn: 'action', group: 'page' },
  { slug: "data-retrieval", name: "Read / Data Methods", heading: "Read / Data Methods", text: "Retrieve information from elements.", sample: "const text = await page.locator('#box').innerText();\nexpect(text).toBe('Quest');", fn: 'action', group: 'other' },
  { slug: "state-checks", name: "State Check Methods", heading: "State Check Methods", text: "Get true or false about an element. Use expect() for assertions.", sample: "const result = await page.locator('#msg').isVisible();\nexpect(result).toBe(true);", fn: 'action', group: 'other' },
].forEach((m) => { METHODS[m.slug] = m; });

// Storage and permissions
[
  { slug: "cookies", name: "Cookies", heading: "Cookies", text: "Add, read and clear cookies with the context.", sample: "await context.addCookies([\n  { name: 'token', value: 'abc123', url: page.url() },\n]);\nexpect(await context.cookies()).toContainEqual(\n  expect.objectContaining({ name: 'token' }));", fn: 'action', group: 'storage' },
  { slug: "local-storage", name: "Local Storage", heading: "Local Storage", text: "Work with localStorage through page.evaluate(). It is shared by same-origin pages in a context.", sample: "await page.evaluate(() => localStorage.setItem('token', 'abc123'));\nexpect(await page.evaluate(() => localStorage.getItem('token'))).toBe('abc123');", fn: 'action', group: 'storage' },
  { slug: "session-storage", name: "Session Storage", heading: "Session Storage", text: "Work with sessionStorage through page.evaluate(). It belongs to one tab.", sample: "await page.evaluate(() => sessionStorage.setItem('token', 'abc123'));\nexpect(await page.evaluate(() => sessionStorage.getItem('token'))).toBe('abc123');", fn: 'action', group: 'storage' },
  { slug: "storage-state", name: "Storage State", heading: "Storage State", text: "Save a signed-in state and reuse it.", sample: "await context.addCookies([\n  { name: 'token', value: 'abc123', url: page.url() },\n]);\nconst state = await context.storageState({ path: 'auth.json' });\nexpect(state.cookies.length).toBeGreaterThan(0);", fn: 'action', group: 'storage' },
  { slug: "permissions", name: "Permissions", heading: "Permissions", text: "Grant and clear every permission Playwright can set.", sample: "await context.grantPermissions(['geolocation'], {\n  origin: new URL(page.url()).origin,\n});\nconst state = await page.evaluate(async () =>\n  (await navigator.permissions.query({ name: 'geolocation' })).state);\nexpect(state).toBe('granted');", fn: 'action', group: 'permissions' },
  { slug: "geolocation", name: "Geolocation", heading: "Geolocation", text: "Simulate where the user is.", sample: "await context.grantPermissions(['geolocation']);\nawait context.setGeolocation({ latitude: 13.0827, longitude: 80.2707 });\nawait page.getByRole('button', { name: 'Get my location' }).click();\nawait expect(page.locator('#out')).toContainText('13.0827');", fn: 'action', group: 'permissions' },
].forEach((m) => { METHODS[m.slug] = m; });

// BDD
METHODS.bdd = { slug: 'bdd', name: 'BDD', heading: 'BDD with Cucumber.js', text: 'Write behaviour in plain Given, When, Then steps and automate them with Playwright. Download the project from any concept page.', sample: 'Feature: Login\n  Scenario: Valid user\n    When user logs in as "quest_user"\n    Then the cart badge should show 0', fn: 'action', group: 'bdd' };

// API testing
[
  { slug: "api-http-methods", name: "HTTP Request Methods", heading: "HTTP Request Methods", text: "Send every kind of HTTP request with the request fixture.", sample: "const response = await request.get('/api/practice/users');\nexpect(response.status()).toBe(200);\nconst body = await response.json();\nexpect(body.users.length).toBeGreaterThan(0);", fn: 'action', group: 'api-request' },
  { slug: "api-request-options", name: "Request Options", heading: "Request Options", text: "Configure headers, bodies, timeouts and redirects.", sample: "const response = await request.get('/api/practice/me', {\n  headers: { Authorization: 'Bearer quest-token' },\n});\nexpect(response.status()).toBe(200);", fn: 'action', group: 'api-request' },
  { slug: "api-url-parameters", name: "URL Parameters", heading: "URL Parameters", text: "Query parameters, path parameters and dynamic URLs.", sample: "const response = await request.get('/api/practice/users', { params: { role: 'admin' } });\nconst body = await response.json();\nexpect(body.users[0].role).toBe('admin');", fn: 'action', group: 'api-request' },
  { slug: "api-response-information", name: "Response Information", heading: "Response Information", text: "Status, status text, success flag and URL.", sample: "const response = await request.get('/api/practice/status/404');\nexpect(response.status()).toBe(404);", fn: 'action', group: 'api-response' },
  { slug: "api-response-body", name: "Response Body", heading: "Response Body", text: "Read the body as JSON, text or bytes.", sample: "const response = await request.get('/api/practice/users/1');\nconst body = await response.json();\nexpect(body.name).toBe('Ram');", fn: 'action', group: 'api-response' },
  { slug: "api-response-headers", name: "Response Headers", heading: "Response Headers", text: "Read one header or all of them.", sample: "const response = await request.get('/api/practice/users/1');\nexpect(response.headers()['content-type']).toContain('application/json');", fn: 'action', group: 'api-response' },
  { slug: "api-response-extra", name: "Additional Information", heading: "Additional Information", text: "Dispose, timing and security details.", sample: "const response = await request.get('/api/practice/binary');\nawait response.dispose();\nawait expect(response.body()).rejects.toThrow();", fn: 'action', group: 'api-response' },
  { slug: "api-response-assertions", name: "Response Assertions", heading: "Response Assertions", text: "Check that the call succeeded or failed.", sample: "const response = await request.get('/api/practice/users/1');\nawait expect(response).toBeOK();", fn: 'action', group: 'api-assertion' },
  { slug: "api-value-assertions", name: "Value Assertions", heading: "Value Assertions", text: "Check single values from the body.", sample: "const response = await request.get('/api/practice/users/1');\nconst body = await response.json();\nexpect(body.name).toBe('Ram');", fn: 'action', group: 'api-assertion' },
  { slug: "api-object-assertions", name: "Object Assertions", heading: "Object Assertions", text: "Check parts of an object.", sample: "const response = await request.get('/api/practice/users/1');\nconst body = await response.json();\nexpect(body).toMatchObject({ name: 'Ram', role: 'admin' });", fn: 'action', group: 'api-assertion' },
  { slug: "api-array-assertions", name: "Array & Collection Assertions", heading: "Array & Collection Assertions", text: "Check lists returned by the API.", sample: "const response = await request.get('/api/practice/users?limit=3');\nconst body = await response.json();\nconst names = body.users.map((u) => u.name);\nexpect(names).toContain('Priya');", fn: 'action', group: 'api-assertion' },
  { slug: "api-string-assertions", name: "String Assertions", heading: "String Assertions", text: "Check text values.", sample: "const response = await request.get('/api/practice/users/1');\nconst body = await response.json();\nexpect(body.email).toMatch(/@example\\.com$/);", fn: 'action', group: 'api-assertion' },
  { slug: "api-numeric-assertions", name: "Numeric Assertions", heading: "Numeric Assertions", text: "Check numbers.", sample: "const response = await request.get('/api/practice/users');\nconst body = await response.json();\nexpect(body.total).toBeGreaterThan(2);", fn: 'action', group: 'api-assertion' },
  { slug: "api-asymmetric-matchers", name: "Asymmetric Matchers", heading: "Asymmetric Matchers", text: "Match values that change between runs.", sample: "const response = await request.get('/api/practice/users/1');\nconst body = await response.json();\nexpect(body.id).toEqual(expect.any(Number));", fn: 'action', group: 'api-assertion' },
  { slug: "api-negating-assertions", name: "Negating Assertions", heading: "Negating Assertions", text: "Put .not before a matcher.", sample: "const response = await request.get('/api/practice/users/1');\nconst body = await response.json();\nexpect(body.role).not.toBe('user');", fn: 'action', group: 'api-assertion' },
].forEach((m) => { METHODS[m.slug] = m; });

// CSS, XPath and Filtering: the same card hub, but their pages run locators against a live target
const selectors = (slug, name, fn, text, sample) => ({ ...method(slug, name, fn, text, sample), heading: name });

export const SELECTORS = Object.fromEntries([
  selectors('css-selector', 'CSS Selector', 'locator', 'Locate elements with CSS. Pick a group, then see what each selector matches on a live form.', "await page.locator('#name')\n  .fill('Quest Hero');"),
  selectors('xpath', 'XPath', 'locator', 'Locate elements with XPath. Six groups of expressions, each run against the same live form.', "await page.locator('//input[@id=\"name\"]')\n  .fill('Quest Hero');"),
  selectors('filtering-frames', 'Filtering & Frames', 'filter', 'Narrow, chain and combine locators, then reach into frames and shadow roots.', "await page.locator('.product')\n  .filter({ hasText: 'Pixel Phone' });"),
].map((m) => [m.slug, m]));
