// AJV Testing: one GET API per AJV method, keyword and format.
// The plain URL returns data that passes the rule; ?broken=true returns data that breaks it.
const express = require('express');

const router = express.Router();
const user = (id, name) => ({ id, name });
const tags = (n) => Array.from({ length: n }, (_, i) => `tag${i + 1}`);

// name: [passing response, broken response]
const APIS = {
  'new-ajv': [user(1, 'Asha'), { id: '1', name: 'Asha' }],
  'add-formats': [{ email: 'asha@example.com' }, { email: 'asha@' }],
  compile: [{ users: [user(1, 'Asha'), user(2, 'Ravi'), user(3, 'Meena')] }, { users: [user(1, 'Asha'), { id: '2', name: 'Ravi' }, user(3, 'Meena')] }],
  validate: [{ active: true }, { active: 'yes' }],
  errors: [{ username: 'asha', age: 25, email: 'asha@example.com' }, { username: 'a', age: 12, email: 'asha' }],

  type: [
    { string: 'Asha', number: 10.5, integer: 10, boolean: true, object: { city: 'Chennai' }, array: [1, 2], nothing: null },
    { string: 10, number: '10.5', integer: 10.5, boolean: 'true', object: [], array: {}, nothing: 'null' },
  ],

  'min-length': [{ username: 'asha' }, { username: 'as' }],
  'max-length': [{ username: 'asha_kumar' }, { username: 'asha_kumar_from_chennai_1' }],
  pattern: [{ phone: '9876543210' }, { phone: '98765abcde' }],
  enum: [{ status: 'active' }, { status: 'deleted' }],

  minimum: [{ age: 18 }, { age: 17 }],
  maximum: [{ rating: 5 }, { rating: 6 }],
  'exclusive-minimum': [{ price: 499 }, { price: 0 }],
  'exclusive-maximum': [{ discount: 40 }, { discount: 100 }],
  'multiple-of': [{ quantity: 15 }, { quantity: 12 }],

  items: [{ tags: ['api', 'ui', 'smoke'] }, { tags: ['api', 7, 'smoke'] }],
  'min-items': [{ items: ['book'] }, { items: [] }],
  'max-items': [{ items: tags(5) }, { items: tags(6) }],
  'unique-items': [{ ids: [101, 102, 103] }, { ids: [101, 102, 101] }],
  contains: [{ roles: ['user', 'admin'] }, { roles: ['user', 'editor'] }],

  properties: [user(1, 'Asha'), { id: 1, name: 42 }],
  required: [{ id: 1, email: 'asha@example.com' }, { id: 1 }],
  'additional-properties': [user(1, 'Asha'), { ...user(1, 'Asha'), password: 'secret123' }],
  'min-properties': [user(1, 'Asha'), { id: 1 }],
  'max-properties': [{ ...user(1, 'Asha'), role: 'user' }, { ...user(1, 'Asha'), role: 'user', city: 'Chennai' }],

  'one-of': [{ card: '4111111111111111' }, { card: '4111111111111111', upi: 'asha@upi' }],
  'any-of': [{ email: 'asha@example.com' }, { name: 'Asha' }],
  'all-of': [{ id: 1, createdAt: '2026-12-29T09:30:00Z' }, { id: 1 }],

  'format-email': [{ email: 'asha@example.com' }, { email: 'asha@' }],
  'format-date': [{ date: '2026-12-29' }, { date: '29-12-2026' }],
  'format-date-time': [{ createdAt: '2026-12-29T09:30:00Z' }, { createdAt: '29 Dec 2026' }],
  'format-uri': [{ website: 'https://example.com/a' }, { website: 'example' }],
  'format-uuid': [{ id: '3f2b8c1a-9d4e-4f6a-8b2c-1a5e7d9c0b3f' }, { id: '12345' }],
  'format-ipv4': [{ ip: '192.168.1.10' }, { ip: '999.1.1.1' }],
  'format-ipv6': [{ ip: '2001:db8::1' }, { ip: '2001:::1' }],
};

router.get('/:name', (req, res) => {
  if (!Object.hasOwn(APIS, req.params.name)) return res.status(404).json({ message: 'No such AJV test API' });
  res.json(APIS[req.params.name][req.query.broken === 'true' ? 1 : 0]);
});

module.exports = router;
