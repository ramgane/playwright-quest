const express = require('express');
const getDb = require('./db');

const router = express.Router();
router.use(express.json({ limit: '10kb' }));

// Returns the trimmed string, or '' when it is missing, not a string, or too long
const text = (value, max) => (typeof value === 'string' && value.trim().length <= max ? value.trim() : '');

const handle = (fn) => (req, res) => fn(req, res).catch((err) => {
  console.error(err.message);
  res.status(503).json({ message: 'Could not reach the database. Please try again.' });
});

router.post('/contact', handle(async (req, res) => {
  const body = req.body || {};
  const doc = { name: text(body.name, 80), email: text(body.email, 120), message: text(body.message, 2000) };
  if (!doc.name || !doc.message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(doc.email))
    return res.status(400).json({ message: 'Enter your name, a valid email and a message.' });
  await (await getDb()).collection('contacts').insertOne({ ...doc, createdAt: new Date() });
  res.status(201).json({ ok: true });
}));

router.get('/reviews', handle(async (req, res) => {
  const reviews = await (await getDb()).collection('reviews')
    .find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).limit(50).toArray();
  res.json(reviews);
}));

router.post('/reviews', handle(async (req, res) => {
  const body = req.body || {};
  const review = { name: text(body.name, 80), rating: Number(body.rating), comment: text(body.comment, 1000), createdAt: new Date() };
  if (!review.name || !review.comment || !Number.isInteger(review.rating) || review.rating < 1 || review.rating > 5)
    return res.status(400).json({ message: 'Enter your name, a rating from 1 to 5 and a comment.' });
  await (await getDb()).collection('reviews').insertOne({ ...review });
  res.status(201).json(review);
}));

module.exports = router;
