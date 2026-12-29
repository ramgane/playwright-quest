// Project Practices API: four end-to-end journeys behind token login.
// Each login gets its own data, kept for one hour (MongoDB, or memory when MONGODB_URI is not set).
const express = require('express');
const crypto = require('crypto');
const getDb = require('./db');

const router = express.Router();
router.use(express.json({ limit: '5kb' }));

const memory = new Map();
let indexed;
async function col() {
  const c = (await getDb()).collection('practice_sessions');
  indexed ||= c.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }).catch((e) => { indexed = undefined; throw e; });
  await indexed;
  return c;
}
const db = process.env.MONGODB_URI ? {
  get: async (id) => (await col()).findOne({ _id: id }),
  put: async (doc) => (await col()).replaceOne({ _id: doc._id }, doc, { upsert: true }),
} : { get: async (id) => memory.get(id), put: async (doc) => memory.set(doc._id, doc) };

const ACCOUNTS = { admin: ['admin123', 'admin'], viewer: ['viewer123', 'viewer'], shopper: ['shop123', 'customer'], member: ['member123', 'member'], devops: ['devops123', 'devops'] };
const hash = (value) => crypto.createHash('sha256').update(value).digest('hex');
const str = (v, max = 60) => (typeof v === 'string' && v.trim().length <= max ? v.trim() : '');
const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const need = (ok, status, message) => ok || fail(status, message);
const handle = (fn) => async (req, res) => {
  try { await fn(req, res); } catch (e) {
    if (!e.status) console.error(e.message);
    res.status(e.status || 503).json({ message: e.status ? e.message : 'Could not reach the database. Please try again.' });
  }
};

router.post('/shop/register', handle(async (req, res) => {
  const username = str(req.body?.username, 30);
  const password = str(req.body?.password);
  need(username && password.length >= 6, 400, 'username and a password of 6 or more characters are required');
  need(!ACCOUNTS[username] && !(await db.get(`user:${username}`)), 409, 'username is taken');
  await db.put({ _id: `user:${username}`, password: hash(password), expiresAt: new Date(Date.now() + 36e5) });
  res.status(201).json({ username });
}));

router.post('/auth/login', handle(async (req, res) => {
  const username = str(req.body?.username, 30);
  const password = str(req.body?.password);
  let role = Object.hasOwn(ACCOUNTS, username) && ACCOUNTS[username][0] === password ? ACCOUNTS[username][1] : null;
  if (!role) {
    const user = await db.get(`user:${username}`);
    if (user && user.expiresAt > new Date() && user.password === hash(password)) role = 'customer';
  }
  need(role, 401, 'Wrong username or password');
  const expiresIn = Math.min(3600, Math.max(1, Number(req.body.expiresIn) || 3600));
  const token = crypto.randomBytes(24).toString('hex');
  await db.put({ _id: token, username, role, expiresAt: new Date(Date.now() + expiresIn * 1000), next: 100, users: [], cart: [], orders: [], projects: [], tasks: [], envs: [] });
  res.json({ token, tokenType: 'Bearer', expiresIn, role });
}));

// A protected route: checks the token and role, runs the action on this login's data, saves changes
const secure = (roles, fn) => handle(async (req, res) => {
  const token = (req.get('authorization') || '').replace(/^Bearer /, '');
  const s = /^[0-9a-f]{48}$/.test(token) ? await db.get(token) : null;
  need(s && s.expiresAt > new Date(), 401, 'Missing, invalid or expired token');
  need(!roles || roles.includes(s.role), 403, `Your role (${s.role}) cannot do this`);
  const [status, body] = fn(s, req.body || {}, req);
  if (req.method !== 'GET') await db.put(s);
  res.status(status);
  if (status === 204) res.end(); else res.json(body);
});
const add = (s, list, item) => { need(list.length < 50, 429, 'Limit of 50 items reached'); const saved = { id: ++s.next, ...item }; list.push(saved); return saved; };
const one = (list, id, what) => list.find((x) => x.id === Number(id)) || fail(404, `${what} not found`);
const drop = (list, item) => list.splice(list.indexOf(item), 1);

// 1. User management
const USER_ROLES = ['user', 'editor', 'admin'];
router.get('/users', secure(null, (s, b, req) => {
  const q = str(req.query.search).toLowerCase();
  const users = s.users.filter((u) => (!q || u.name.toLowerCase().includes(q)) && (!req.query.role || u.role === req.query.role));
  return [200, { total: users.length, users }];
}));
router.post('/users', secure(['admin'], (s, b) => {
  const name = str(b.name); const email = str(b.email).toLowerCase(); const role = b.role || 'user';
  need(name && /^\S+@\S+\.\S+$/.test(email) && USER_ROLES.includes(role), 400, 'name, a valid email and a role of user, editor or admin are required');
  need(!s.users.some((u) => u.email === email), 409, 'email already exists');
  return [201, add(s, s.users, { name, email, role })];
}));
router.get('/users/:id', secure(null, (s, b, req) => [200, one(s.users, req.params.id, 'User')]));
router.patch('/users/:id', secure(['admin'], (s, b, req) => {
  const user = one(s.users, req.params.id, 'User');
  need(!b.role || USER_ROLES.includes(b.role), 400, 'Unknown role');
  if (str(b.name)) user.name = str(b.name);
  if (b.role) user.role = b.role;
  return [200, user];
}));
router.delete('/users/:id', secure(['admin'], (s, b, req) => { drop(s.users, one(s.users, req.params.id, 'User')); return [204]; }));

// 2. E-shopping
const PRODUCTS = [
  { id: 1, name: 'Headphones', category: 'audio', price: 1999, stock: 5 }, { id: 2, name: 'Speaker', category: 'audio', price: 2999, stock: 3 },
  { id: 3, name: 'Keyboard', category: 'computer', price: 1499, stock: 10 }, { id: 4, name: 'Mouse', category: 'computer', price: 599, stock: 20 },
  { id: 5, name: 'Webcam', category: 'computer', price: 2499, stock: 0 },
];
const cartView = (s) => {
  const items = s.cart.map((c) => { const p = PRODUCTS.find((x) => x.id === c.productId); return { ...c, name: p.name, price: p.price, lineTotal: p.price * c.quantity }; });
  return { items, total: items.reduce((sum, i) => sum + i.lineTotal, 0) };
};
const quantity = (value, product) => {
  need(Number.isInteger(value) && value > 0, 400, 'quantity must be a whole number above 0');
  need(value <= product.stock, 409, 'Not enough stock');
  return value;
};
router.get('/shop/products', secure(null, (s, b, req) => {
  const max = Number(req.query.maxPrice) || Infinity;
  return [200, { products: PRODUCTS.filter((p) => (!req.query.category || p.category === req.query.category) && p.price <= max) }];
}));
router.get('/shop/cart', secure(['customer'], (s) => [200, cartView(s)]));
router.post('/shop/cart', secure(['customer'], (s, b) => {
  const product = one(PRODUCTS, b.productId, 'Product');
  const item = s.cart.find((c) => c.productId === product.id);
  const total = quantity((item?.quantity || 0) + b.quantity, product);
  if (item) item.quantity = total; else s.cart.push({ productId: product.id, quantity: total });
  return [201, cartView(s)];
}));
const inCart = (s, id) => s.cart.find((c) => c.productId === Number(id)) || fail(404, 'Item is not in the cart');
router.patch('/shop/cart/:id', secure(['customer'], (s, b, req) => {
  const item = inCart(s, req.params.id);
  item.quantity = quantity(b.quantity, one(PRODUCTS, item.productId, 'Product'));
  return [200, cartView(s)];
}));
router.delete('/shop/cart/:id', secure(['customer'], (s, b, req) => { drop(s.cart, inCart(s, req.params.id)); return [204]; }));
router.post('/shop/orders', secure(['customer'], (s) => {
  need(s.cart.length, 400, 'The cart is empty');
  const order = add(s, s.orders, { ...cartView(s), status: 'placed' });
  s.cart = [];
  return [201, order];
}));
router.get('/shop/orders', secure(['customer'], (s) => [200, { orders: s.orders }]));
router.delete('/shop/orders/:id', secure(['customer'], (s, b, req) => {
  const order = one(s.orders, req.params.id, 'Order');
  need(order.status === 'placed', 409, 'Order is already cancelled');
  order.status = 'cancelled';
  return [200, order];
}));

// 3. Project task board
const MEMBER = ['member'];
const NEXT = { todo: 'in-progress', 'in-progress': 'done' };
router.post('/board/projects', secure(MEMBER, (s, b) => { need(str(b.name), 400, 'name is required'); return [201, add(s, s.projects, { name: str(b.name) })]; }));
router.get('/board/projects', secure(MEMBER, (s) => [200, { projects: s.projects }]));
router.delete('/board/projects/:id', secure(MEMBER, (s, b, req) => {
  const project = one(s.projects, req.params.id, 'Project');
  drop(s.projects, project);
  s.tasks = s.tasks.filter((t) => t.projectId !== project.id);
  return [204];
}));
router.post('/board/projects/:id/tasks', secure(MEMBER, (s, b, req) => {
  const project = one(s.projects, req.params.id, 'Project');
  need(str(b.title), 400, 'title is required');
  return [201, add(s, s.tasks, { projectId: project.id, title: str(b.title), status: 'todo' })];
}));
router.get('/board/projects/:id/tasks', secure(MEMBER, (s, b, req) => {
  const project = one(s.projects, req.params.id, 'Project');
  const all = s.tasks.filter((t) => t.projectId === project.id && (!req.query.status || t.status === req.query.status));
  if (req.query.sort === 'title') all.sort((x, y) => x.title.localeCompare(y.title));
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 10));
  return [200, { page, limit, total: all.length, tasks: all.slice((page - 1) * limit, page * limit) }];
}));
router.patch('/board/tasks/:id', secure(MEMBER, (s, b, req) => {
  const task = one(s.tasks, req.params.id, 'Task');
  need(b.status === NEXT[task.status], 422, `A ${task.status} task can only move to ${NEXT[task.status] || 'nothing'}`);
  task.status = b.status;
  return [200, task];
}));

// 4. Environment journey. An environment is ready 3 seconds after it is created.
const envView = (e) => ({ ...e, status: Date.now() - e.createdAt > 3000 ? 'ready' : 'provisioning' });
router.post('/env/environments', secure(['devops'], (s, b) => {
  need(str(b.name, 30) && ['ap-south', 'eu-west', 'us-east'].includes(b.region), 400, 'name and a region of ap-south, eu-west or us-east are required');
  return [202, envView(add(s, s.envs, { name: str(b.name, 30), region: b.region, size: 'small', version: null, createdAt: Date.now() }))];
}));
router.get('/env/environments', secure(['devops', 'viewer'], (s) => [200, { environments: s.envs.map(envView) }]));
router.get('/env/environments/:id', secure(['devops', 'viewer'], (s, b, req) => [200, envView(one(s.envs, req.params.id, 'Environment'))]));
router.post('/env/environments/:id/deployments', secure(['devops'], (s, b, req) => {
  const env = one(s.envs, req.params.id, 'Environment');
  need(envView(env).status === 'ready', 409, 'Environment is still provisioning');
  need(str(b.version, 20), 400, 'version is required');
  env.version = str(b.version, 20);
  return [201, envView(env)];
}));
router.patch('/env/environments/:id', secure(['devops'], (s, b, req) => {
  const env = one(s.envs, req.params.id, 'Environment');
  need(['small', 'medium', 'large'].includes(b.size), 400, 'size must be small, medium or large');
  env.size = b.size;
  return [200, envView(env)];
}));
router.delete('/env/environments/:id', secure(['devops'], (s, b, req) => { drop(s.envs, one(s.envs, req.params.id, 'Environment')); return [204]; }));

module.exports = router;
