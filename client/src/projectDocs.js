// Documentation for the four Project Practices. Endpoint: [method, path, what, body, responses, needsToken]
const login = (u, p) => ['POST', '/auth/login', 'Log in and receive a token.', { username: u, password: p }, '200 token · 401 wrong password', false];
const START = (u, p) => `const api = '/api/projects';
const login = await request.post(\`\${api}/auth/login\`, {
  data: { username: '${u}', password: '${p}' },
});
expect(login.status()).toBe(200);
const { token } = await login.json();
const headers = { Authorization: \`Bearer \${token}\` };
`;

export const PROJECTS = {
  users: {
    title: 'User Management', level: 'Beginner', story: 'An admin adds a team member, finds them, changes their role and removes them.',
    accounts: 'admin / admin123 (full access) · viewer / viewer123 (read only)',
    tasks: ['Log in as admin and keep the token', 'Create a user and check 201', 'Create the same email again and expect 409', 'List and search users', 'Change the role to editor', 'Delete the user, then confirm 404', 'Call the list without a token and expect 401'],
    endpoints: [login('admin', 'admin123'),
      ['POST', '/users', 'Create a user (admin).', { name: 'Meena', email: 'meena@example.com', role: 'user' }, '201 user · 400 invalid · 403 not admin · 409 duplicate'],
      ['GET', '/users?search=mee&role=user', 'List and search users.', null, '200 { total, users }'],
      ['GET', '/users/{id}', 'Read one user.', null, '200 user · 404'],
      ['PATCH', '/users/{id}', 'Change name or role (admin).', { role: 'editor' }, '200 user · 400 · 403 · 404'],
      ['DELETE', '/users/{id}', 'Delete a user (admin).', null, '204 · 403 · 404']],
    solution: START('admin', 'admin123') + `const data = { name: 'Meena', email: 'meena@example.com', role: 'user' };
const created = await request.post(\`\${api}/users\`, { headers, data });
expect(created.status()).toBe(201);
const { id } = await created.json();
expect((await request.post(\`\${api}/users\`, { headers, data })).status()).toBe(409);

const list = await (await request.get(\`\${api}/users?search=mee\`, { headers })).json();
expect(list.total).toBe(1);

const updated = await request.patch(\`\${api}/users/\${id}\`, { headers, data: { role: 'editor' } });
expect(await updated.json()).toMatchObject({ id, role: 'editor' });

expect((await request.delete(\`\${api}/users/\${id}\`, { headers })).status()).toBe(204);
expect((await request.get(\`\${api}/users/\${id}\`, { headers })).status()).toBe(404);
expect((await request.get(\`\${api}/users\`)).status()).toBe(401);`,
  },
  shop: {
    title: 'E-Shopping', level: 'Intermediate', story: 'A new customer registers, shops, places an order and cancels it.',
    accounts: 'Register your own, or shopper / shop123',
    tasks: ['Register a customer and log in', 'List audio products under 2500', 'Add a product to the cart', 'Change the quantity and check the total', 'Try the out-of-stock product (id 5) and expect 409', 'Place the order and check the cart is empty', 'Cancel the order, then cancel again and expect 409'],
    endpoints: [['POST', '/shop/register', 'Create a customer account. It lasts one hour.', { username: 'asha', password: 'secret123' }, '201 · 400 · 409 taken', false], login('asha', 'secret123'),
      ['GET', '/shop/products?category=audio&maxPrice=2500', 'List and filter products.', null, '200 { products }'],
      ['POST', '/shop/cart', 'Add to the cart.', { productId: 1, quantity: 1 }, '201 cart · 404 · 409 stock'],
      ['GET', '/shop/cart', 'Read the cart with its total.', null, '200 { items, total }'],
      ['PATCH', '/shop/cart/{productId}', 'Change a quantity.', { quantity: 3 }, '200 cart · 404 · 409'],
      ['DELETE', '/shop/cart/{productId}', 'Remove an item.', null, '204 · 404'],
      ['POST', '/shop/orders', 'Place an order from the cart.', null, '201 order · 400 empty cart'],
      ['GET', '/shop/orders', 'List your orders.', null, '200 { orders }'],
      ['DELETE', '/shop/orders/{id}', 'Cancel an order.', null, '200 order · 404 · 409']],
    solution: `const username = \`asha\${Date.now()}\`;
const registered = await request.post('/api/projects/shop/register', { data: { username, password: 'secret123' } });
expect(registered.status()).toBe(201);
` + START('asha', 'secret123').replace("'asha', password", 'username, password') + `
const { products } = await (await request.get(\`\${api}/shop/products?category=audio&maxPrice=2500\`, { headers })).json();
const [product] = products;
await request.post(\`\${api}/shop/cart\`, { headers, data: { productId: product.id, quantity: 1 } });
const cart = await (await request.patch(\`\${api}/shop/cart/\${product.id}\`, { headers, data: { quantity: 3 } })).json();
expect(cart.total).toBe(product.price * 3);

const none = await request.post(\`\${api}/shop/cart\`, { headers, data: { productId: 5, quantity: 1 } });
expect(none.status()).toBe(409);

const order = await (await request.post(\`\${api}/shop/orders\`, { headers })).json();
expect(order.status).toBe('placed');
expect((await (await request.get(\`\${api}/shop/cart\`, { headers })).json()).items).toHaveLength(0);

const url = \`\${api}/shop/orders/\${order.id}\`;
expect((await (await request.delete(url, { headers })).json()).status).toBe('cancelled');
expect((await request.delete(url, { headers })).status()).toBe(409);`,
  },
  board: {
    title: 'Project Task Board', level: 'Intermediate', story: 'A team member plans a project, works through tasks and cleans up.',
    accounts: 'member / member123',
    tasks: ['Log in as member', 'Create a project', 'Add three tasks', 'List two per page, sorted by title', 'Move a task from todo to in-progress to done', 'Try to skip a step and expect 422', 'Delete the project and confirm its tasks are gone'],
    endpoints: [login('member', 'member123'),
      ['POST', '/board/projects', 'Create a project.', { name: 'Release 1' }, '201 project · 400'],
      ['GET', '/board/projects', 'List projects.', null, '200 { projects }'],
      ['POST', '/board/projects/{id}/tasks', 'Add a task.', { title: 'Write tests' }, '201 task · 400 · 404'],
      ['GET', '/board/projects/{id}/tasks?status=todo&sort=title&page=1&limit=2', 'List, filter, sort and page tasks.', null, '200 { page, limit, total, tasks } · 404'],
      ['PATCH', '/board/tasks/{id}', 'Move a task: todo → in-progress → done.', { status: 'in-progress' }, '200 task · 404 · 422 invalid move'],
      ['DELETE', '/board/projects/{id}', 'Delete a project and its tasks.', null, '204 · 404']],
    solution: START('member', 'member123') + `const project = await (await request.post(\`\${api}/board/projects\`, { headers, data: { name: 'Release 1' } })).json();
const tasksUrl = \`\${api}/board/projects/\${project.id}/tasks\`;
const tasks = [];
for (const title of ['Write tests', 'Design API', 'Ship']) {
  tasks.push(await (await request.post(tasksUrl, { headers, data: { title } })).json());
}

const page = await (await request.get(\`\${tasksUrl}?sort=title&page=1&limit=2\`, { headers })).json();
expect(page.total).toBe(3);
expect(page.tasks.map((t) => t.title)).toEqual(['Design API', 'Ship']);

const taskUrl = \`\${api}/board/tasks/\${tasks[0].id}\`;
expect((await request.patch(taskUrl, { headers, data: { status: 'done' } })).status()).toBe(422);
for (const status of ['in-progress', 'done']) {
  expect((await request.patch(taskUrl, { headers, data: { status } })).status()).toBe(200);
}

expect((await request.delete(\`\${api}/board/projects/\${project.id}\`, { headers })).status()).toBe(204);
expect((await request.get(tasksUrl, { headers })).status()).toBe(404);`,
  },
  environments: {
    title: 'Environment Journey', level: 'Advanced', story: 'A DevOps engineer creates an environment, waits for it, deploys, resizes and tears it down.',
    accounts: 'devops / devops123 · viewer / viewer123 (read only, sees only its own data)',
    tasks: ['Log in as devops', 'Create an environment and expect 202', 'Deploy at once and expect 409', 'Poll until the status is ready', 'Deploy a version', 'Change the size', 'Check that a viewer gets 403 on create', 'Check that an expired token gets 401', 'Tear the environment down'],
    endpoints: [['POST', '/auth/login', 'Log in. expiresIn (seconds) makes a short-lived token.', { username: 'devops', password: 'devops123', expiresIn: 3600 }, '200 token · 401', false],
      ['POST', '/env/environments', 'Create an environment. Ready after about 3 seconds.', { name: 'staging', region: 'ap-south' }, '202 environment · 400 · 403'],
      ['GET', '/env/environments', 'List environments.', null, '200 { environments }'],
      ['GET', '/env/environments/{id}', 'Read status.', null, '200 environment · 404'],
      ['POST', '/env/environments/{id}/deployments', 'Deploy a version.', { version: '1.0.0' }, '201 · 400 · 404 · 409 not ready'],
      ['PATCH', '/env/environments/{id}', 'Change the size.', { size: 'medium' }, '200 · 400 · 404'],
      ['DELETE', '/env/environments/{id}', 'Tear down.', null, '204 · 404']],
    solution: START('devops', 'devops123') + `const created = await request.post(\`\${api}/env/environments\`, { headers, data: { name: 'staging', region: 'ap-south' } });
expect(created.status()).toBe(202);
const url = \`\${api}/env/environments/\${(await created.json()).id}\`;
const deploy = () => request.post(\`\${url}/deployments\`, { headers, data: { version: '1.0.0' } });
expect((await deploy()).status()).toBe(409);

await expect.poll(async () => (await (await request.get(url, { headers })).json()).status, { timeout: 10000 })
  .toBe('ready');
expect((await deploy()).status()).toBe(201);
const resized = await request.patch(url, { headers, data: { size: 'medium' } });
expect((await resized.json()).size).toBe('medium');

const signIn = async (data) => (await (await request.post(\`\${api}/auth/login\`, { data })).json()).token;
const viewer = await signIn({ username: 'viewer', password: 'viewer123' });
const forbidden = await request.post(\`\${api}/env/environments\`, {
  headers: { Authorization: \`Bearer \${viewer}\` }, data: { name: 'x', region: 'ap-south' },
});
expect(forbidden.status()).toBe(403);

const short = await signIn({ username: 'devops', password: 'devops123', expiresIn: 1 });
await new Promise((resolve) => setTimeout(resolve, 1500));
const expired = await request.get(\`\${api}/env/environments\`, { headers: { Authorization: \`Bearer \${short}\` } });
expect(expired.status()).toBe(401);

expect((await request.delete(url, { headers })).status()).toBe(204);`,
  },
};
