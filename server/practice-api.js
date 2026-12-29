// Dummy API for the Practice API pages.
// Users 1-3 are fixed seeds, so samples always get the same data. Users that learners create
// are kept in MongoDB for one hour (in memory when MONGODB_URI is not set).
const express = require('express');
const getDb = require('./db');

const router = express.Router();
router.use(express.json({ limit: '10kb' }));
router.use(express.urlencoded({ extended: false, limit: '10kb' }));

const SEEDS = [
  { id: 1, name: 'Ram', email: 'ram@example.com', role: 'admin' },
  { id: 2, name: 'Priya', email: 'priya@example.com', role: 'user' },
  { id: 3, name: 'John', email: 'john@example.com', role: 'user' },
];
const memory = new Map();
let indexed;
async function collection() {
  const col = (await getDb()).collection('practice_users');
  if (!indexed) indexed = col.createIndex({ createdAt: 1 }, { expireAfterSeconds: 3600 });
  await indexed;
  return col;
}
const HIDE = { projection: { _id: 0, createdAt: 0 } };
const store = process.env.MONGODB_URI ? {
  list: async () => (await collection()).find({}, HIDE).limit(100).toArray(),
  get: async (id) => (await collection()).findOne({ id }, HIDE),
  count: async () => (await collection()).countDocuments(),
  save: async (user) => (await collection()).updateOne({ id: user.id }, { $set: user, $setOnInsert: { createdAt: new Date() } }, { upsert: true }),
  remove: async (id) => (await collection()).deleteOne({ id }),
} : {
  list: async () => [...memory.values()],
  get: async (id) => memory.get(id),
  count: async () => memory.size,
  save: async (user) => memory.set(user.id, user),
  remove: async (id) => memory.delete(id),
};

const handle = (fn) => (req, res) => fn(req, res).catch((err) => {
  console.error(err.message);
  res.status(503).json({ message: 'Could not reach the database. Please try again.' });
});
// Only known fields, only short strings, so nothing else reaches the database
const fields = (body = {}) => Object.fromEntries(['name', 'email', 'role']
  .filter((k) => typeof body[k] === 'string' && body[k].trim() && body[k].length <= 80)
  .map((k) => [k, body[k].trim()]));
const find = async (id) => SEEDS.find((u) => u.id === id) || store.get(id);
const missing = (res) => res.status(404).json({ message: 'User not found' });

router.get('/users', handle(async (req, res) => {
  const all = [...SEEDS, ...(await store.list())].filter((u) => !req.query.role || u.role === req.query.role);
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
  res.json({ page, limit, total: all.length, users: all.slice((page - 1) * limit, page * limit) });
}));
router.get('/users/:id', handle(async (req, res) => {
  const user = await find(Number(req.params.id));
  return user ? res.json(user) : missing(res);
}));
router.post('/users', handle(async (req, res) => {
  const user = fields(req.body);
  if (!user.name) return res.status(400).json({ message: 'name is required' });
  if (SEEDS.some((u) => u.email === user.email)) return res.status(409).json({ message: 'email already exists' });
  if (await store.count() >= 500) return res.status(429).json({ message: 'Practice data is full. Try again later.' });
  const saved = { id: Date.now() * 100 + Math.floor(Math.random() * 100), role: 'user', ...user };
  await store.save({ ...saved });
  res.status(201).location(`${req.baseUrl}/users/${saved.id}`).json(saved);
}));
// PUT replaces the user, PATCH changes only what was sent. Seed users are answered but not stored.
const update = (replace) => handle(async (req, res) => {
  const id = Number(req.params.id);
  const old = await find(id);
  if (!old) return missing(res);
  const next = fields(req.body);
  if (replace && !next.name) return res.status(400).json({ message: 'name is required' });
  const user = replace ? { id, ...next } : { ...old, ...next };
  if (!SEEDS.some((u) => u.id === id)) await store.save({ ...user });
  res.json(user);
});
router.put('/users/:id', update(true));
router.patch('/users/:id', update(false));
router.delete('/users/:id', handle(async (req, res) => {
  const id = Number(req.params.id);
  if (!(await find(id))) return missing(res);
  if (!SEEDS.some((u) => u.id === id)) await store.remove(id);
  res.status(204).end();
}));

router.all('/echo', (req, res) => {
  const { cookie, ...headers } = req.headers;
  res.json({ method: req.method, query: req.query, headers, body: req.body || {} });
});
router.post('/login', (req, res) => (req.body?.username === 'ram' && req.body?.password === 'quest123'
  ? res.json({ token: 'quest-token' }) : res.status(401).json({ message: 'Wrong username or password' })));
router.get('/me', (req, res) => (req.get('authorization') === 'Bearer quest-token'
  ? res.json(SEEDS[0]) : res.status(401).json({ message: 'Missing or invalid token' })));
// Reports what arrived without storing the file
router.post('/upload', express.raw({ type: 'multipart/form-data', limit: '200kb' }), (req, res) => {
  if (!Buffer.isBuffer(req.body)) return res.status(400).json({ message: 'Send multipart data' });
  const names = [...req.body.toString('latin1').matchAll(/filename="([^"]{0,80})"/g)].map((m) => m[1]);
  res.status(201).json({ files: names, bytes: req.body.length });
});
router.get('/status/:code', (req, res) => {
  const code = Number(req.params.code);
  if (![200, 201, 400, 401, 403, 404, 409, 422, 500, 503].includes(code)) return res.status(400).json({ message: 'Unsupported code' });
  res.status(code).json({ status: code });
});
router.get('/delay/:ms', (req, res) => setTimeout(() => res.json({ waited: true }), Math.min(5000, Number(req.params.ms) || 0)));
router.get('/redirect/:times', (req, res) => {
  const left = Math.min(10, Number(req.params.times) || 0);
  res.redirect(302, left > 1 ? `${req.baseUrl}/redirect/${left - 1}` : `${req.baseUrl}/users/1`);
});
router.get('/text', (req, res) => res.type('text/plain').send('Hello Quest'));
router.get('/binary', (req, res) => res.type('application/octet-stream').send(Buffer.from('QUEST')));
router.get('/headers', (req, res) => {
  res.append('Set-Cookie', 'a=1; Path=/api/practice; SameSite=Lax');
  res.append('Set-Cookie', 'b=2; Path=/api/practice; SameSite=Lax');
  res.set('X-Quest', 'practice').json({ ok: true });
});

module.exports = router;
