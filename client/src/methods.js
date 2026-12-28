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

// CSS, XPath and Filtering: the same card hub, but their pages run locators against a live target
const selectors = (slug, name, fn, text, sample) => ({ ...method(slug, name, fn, text, sample), heading: name });

export const SELECTORS = Object.fromEntries([
  selectors('css-selector', 'CSS Selector', 'locator', 'Locate elements with CSS. Pick a group, then see what each selector matches on a live form.', "await page.locator('#name')\n  .fill('Quest Hero');"),
  selectors('xpath', 'XPath', 'locator', 'Locate elements with XPath. Six groups of expressions, each run against the same live form.', "await page.locator('//input[@id=\"name\"]')\n  .fill('Quest Hero');"),
  selectors('filtering-frames', 'Filtering & Frames', 'filter', 'Narrow, chain and combine locators, then reach into frames and shadow roots.', "await page.locator('.product')\n  .filter({ hasText: 'Pixel Phone' });"),
].map((m) => [m.slug, m]));
