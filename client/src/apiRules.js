// Rules for each Project Practice API: who may call it, field rules, what to assert and which cases to test.
// Each case is [level, scenario, expected status]; level M = mandatory, O = optional. They follow server/projects.js.
const M = 'M';
const O = 'O';
const req = (rule) => ['Required', rule];
const opt = (rule) => ['Optional', rule];
const noToken = [M, 'Call without a token', '401'];
const badToken = [O, 'Call with an invalid token', '401'];

const login = (extra = {}, more = []) => ({
  who: 'Anyone. No token needed.',
  fields: { username: req('Text, up to 30 characters'), password: req('Must match the account'), ...extra },
  checks: ['token is a non-empty string', 'tokenType is "Bearer"', 'expiresIn is a number and role matches the account'],
  cases: [[M, 'Correct username and password', '200'], [M, 'Wrong password', '401'], [O, 'Empty body', '401'], ...more],
});

export const RULES = {
  users: {
    'POST /auth/login': login(),
    'POST /users': {
      who: 'admin only',
      fields: { name: req('Text, 1 to 60 characters'), email: req('Valid email, unique (case is ignored)'), role: opt('user, editor or admin. Default: user') },
      checks: ['id is a number', 'name and role match what you sent', 'email is returned in lower case'],
      cases: [[M, 'Valid user', '201'], [M, 'Same email again', '409'], [M, 'Missing name', '400'], [M, 'Badly formed email', '400'], [M, 'Logged in as viewer', '403'], noToken, [O, 'Role that does not exist', '400'], [O, 'No role sent (defaults to user)', '201']],
    },
    'GET /users': {
      who: 'Any logged-in user',
      fields: { search: opt('Part of a name, case is ignored'), role: opt('Exact role: user, editor or admin') },
      checks: ['users is an array', 'total equals users.length', 'Every result matches the search and role filters'],
      cases: [[M, 'Search for a user you created', '200'], noToken, [O, 'Search that matches nothing (total is 0)', '200'], badToken],
    },
    'GET /users/{id}': {
      who: 'Any logged-in user',
      fields: { id: req('id of a user you created') },
      checks: ['id equals the one requested', 'Body has id, name, email and role'],
      cases: [[M, 'Existing user', '200'], [M, 'Id that does not exist', '404'], noToken],
    },
    'PATCH /users/{id}': {
      who: 'admin only',
      fields: { id: req('id of an existing user'), name: opt('Text up to 60 characters. Blank is ignored'), role: opt('user, editor or admin') },
      checks: ['Changed fields have the new value', 'Fields you did not send are unchanged'],
      cases: [[M, 'Change the role to editor', '200'], [M, 'Role that does not exist', '400'], [M, 'Id that does not exist', '404'], [M, 'Logged in as viewer', '403'], noToken, [O, 'Change only the name', '200']],
    },
    'DELETE /users/{id}': {
      who: 'admin only',
      fields: { id: req('id of an existing user') },
      checks: ['Response body is empty', 'GET on the same id now returns 404'],
      cases: [[M, 'Delete an existing user', '204'], [M, 'Delete the same user again', '404'], [M, 'Logged in as viewer', '403'], noToken],
    },
  },
  shop: {
    'POST /shop/register': {
      who: 'Anyone. No token needed.',
      fields: { username: req('1 to 30 characters, not already taken'), password: req('6 to 60 characters') },
      checks: ['Body returns the username', 'The password is never returned'],
      cases: [[M, 'New username', '201'], [M, 'Username already taken', '409'], [M, 'Password shorter than 6 characters', '400'], [O, 'Missing username', '400']],
    },
    'POST /auth/login': login(),
    'GET /shop/products': {
      who: 'Any logged-in user',
      fields: { category: opt('audio or computer'), maxPrice: opt('Number. Products priced at or below it') },
      checks: ['products is an array', 'Every product matches the category and maxPrice', 'Each has id, name, category, price and stock'],
      cases: [[M, 'Filter by category and price', '200'], noToken, [O, 'Unknown category (empty list)', '200']],
    },
    'POST /shop/cart': {
      who: 'customer only',
      fields: { productId: req('id of a listed product'), quantity: req('Whole number above 0, within stock') },
      checks: ['items contains the product', 'lineTotal equals price × quantity', 'total equals the sum of lineTotal'],
      cases: [[M, 'Add a product in stock', '201'], [M, 'Out-of-stock product (id 5)', '409'], [M, 'Quantity 0 for a product not yet in the cart', '400'], [M, 'Product that does not exist', '404'], noToken, [O, 'Quantity above the stock', '409'], [O, 'Logged in as admin', '403']],
    },
    'GET /shop/cart': {
      who: 'customer only',
      fields: {},
      checks: ['items is an array', 'total equals the sum of lineTotal', 'An empty cart has total 0'],
      cases: [[M, 'Read your cart', '200'], noToken, [O, 'Logged in as admin', '403']],
    },
    'PATCH /shop/cart/{productId}': {
      who: 'customer only',
      fields: { productId: req('A product already in the cart'), quantity: req('Whole number above 0, within stock') },
      checks: ['quantity has the new value', 'lineTotal and total are recalculated'],
      cases: [[M, 'Change the quantity', '200'], [M, 'Quantity above the stock', '409'], [M, 'Product not in the cart', '404'], noToken, [O, 'Quantity 1.5', '400']],
    },
    'DELETE /shop/cart/{productId}': {
      who: 'customer only',
      fields: { productId: req('A product already in the cart') },
      checks: ['Response body is empty', 'GET /shop/cart no longer lists the product'],
      cases: [[M, 'Remove an item', '204'], [M, 'Remove it again', '404'], noToken],
    },
    'POST /shop/orders': {
      who: 'customer only',
      fields: {},
      checks: ['status is "placed"', 'items and total match the cart', 'The cart is empty afterwards'],
      cases: [[M, 'Order with items in the cart', '201'], [M, 'Order with an empty cart', '400'], noToken],
    },
    'GET /shop/orders': {
      who: 'customer only',
      fields: {},
      checks: ['orders is an array', 'It includes the order you placed'],
      cases: [[M, 'List your orders', '200'], noToken, [O, 'Logged in as admin', '403']],
    },
    'DELETE /shop/orders/{id}': {
      who: 'customer only',
      fields: { id: req('id of your order') },
      checks: ['status changes to "cancelled"', 'The order still appears in GET /shop/orders'],
      cases: [[M, 'Cancel a placed order', '200'], [M, 'Cancel it again', '409'], [M, 'Order that does not exist', '404'], noToken],
    },
  },
  board: {
    'POST /auth/login': login(),
    'POST /board/projects': {
      who: 'member only',
      fields: { name: req('Text, 1 to 60 characters') },
      checks: ['id is a number', 'name matches what you sent'],
      cases: [[M, 'Valid name', '201'], [M, 'Missing name', '400'], noToken, [O, 'Name longer than 60 characters', '400'], [O, 'Logged in as admin', '403']],
    },
    'GET /board/projects': {
      who: 'member only',
      fields: {},
      checks: ['projects is an array', 'It includes the project you created'],
      cases: [[M, 'List projects', '200'], noToken],
    },
    'POST /board/projects/{id}/tasks': {
      who: 'member only',
      fields: { id: req('id of an existing project'), title: req('Text, 1 to 60 characters') },
      checks: ['status starts as "todo"', 'projectId equals the project id', 'title matches what you sent'],
      cases: [[M, 'Valid task', '201'], [M, 'Missing title', '400'], [M, 'Project that does not exist', '404'], noToken],
    },
    'GET /board/projects/{id}/tasks': {
      who: 'member only',
      fields: { id: req('id of an existing project'), status: opt('todo, in-progress or done'), sort: opt('title'), page: opt('Starts at 1 (default)'), limit: opt('1 to 20. Default 10') },
      checks: ['tasks.length is not more than limit', 'total counts all matches, not only this page', 'Titles are in A to Z order with sort=title'],
      cases: [[M, 'Sorted first page of two', '200'], [M, 'Project that does not exist', '404'], noToken, [O, 'Page past the end (empty list)', '200']],
    },
    'PATCH /board/tasks/{id}': {
      who: 'member only',
      fields: { id: req('id of an existing task'), status: req('The next step: todo → in-progress → done') },
      checks: ['status has the new value', 'A rejected move leaves the status unchanged'],
      cases: [[M, 'Move todo to in-progress', '200'], [M, 'Skip from todo to done', '422'], [M, 'Task that does not exist', '404'], noToken, [O, 'Move backwards', '422']],
    },
    'DELETE /board/projects/{id}': {
      who: 'member only',
      fields: { id: req('id of an existing project') },
      checks: ['Response body is empty', 'Listing its tasks now returns 404'],
      cases: [[M, 'Delete a project', '204'], [M, 'Delete it again', '404'], noToken],
    },
  },
  environments: {
    'POST /auth/login': login({ expiresIn: opt('Token life in seconds, 1 to 3600. Default 3600') }, [[O, 'expiresIn of 1, then use the token after 2 seconds (the later call fails)', '401']]),
    'POST /env/environments': {
      who: 'devops only',
      fields: { name: req('Text, 1 to 30 characters'), region: req('ap-south, eu-west or us-east') },
      checks: ['status is "provisioning"', 'size is "small" and version is null', 'id is a number'],
      cases: [[M, 'Valid environment', '202'], [M, 'Region that is not allowed', '400'], [M, 'Logged in as viewer', '403'], noToken, [O, 'Missing name', '400']],
    },
    'GET /env/environments': {
      who: 'devops or viewer',
      fields: {},
      checks: ['environments is an array', 'Each login sees only its own environments'],
      cases: [[M, 'List environments', '200'], noToken, [M, 'Expired token', '401']],
    },
    'GET /env/environments/{id}': {
      who: 'devops or viewer',
      fields: { id: req('id of your environment') },
      checks: ['status becomes "ready" after about 3 seconds (use expect.poll)', 'name and region match what you sent'],
      cases: [[M, 'Existing environment', '200'], [M, 'Id that does not exist', '404'], noToken],
    },
    'POST /env/environments/{id}/deployments': {
      who: 'devops only',
      fields: { id: req('id of a ready environment'), version: req('Text, 1 to 20 characters') },
      checks: ['version matches what you sent', 'status is "ready"'],
      cases: [[M, 'Deploy before it is ready', '409'], [M, 'Deploy when ready', '201'], [M, 'Missing version', '400'], [M, 'Logged in as viewer', '403'], noToken, [O, 'Environment that does not exist', '404']],
    },
    'PATCH /env/environments/{id}': {
      who: 'devops only',
      fields: { id: req('id of your environment'), size: req('small, medium or large') },
      checks: ['size has the new value', 'name and region are unchanged'],
      cases: [[M, 'Change to medium', '200'], [M, 'Size that is not allowed', '400'], [M, 'Id that does not exist', '404'], noToken, [O, 'Logged in as viewer', '403']],
    },
    'DELETE /env/environments/{id}': {
      who: 'devops only',
      fields: { id: req('id of your environment') },
      checks: ['Response body is empty', 'GET on the same id now returns 404'],
      cases: [[M, 'Tear down', '204'], [M, 'Delete it again', '404'], noToken, [O, 'Logged in as viewer', '403']],
    },
  },
};
