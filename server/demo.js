// Dummy endpoints for the network practice pages. Nothing is stored.
const router = require('express').Router();
const users = [{ id: 1, name: 'Ram' }, { id: 2, name: 'Priya' }];

router.use(require('express').json({ limit: '1kb' }));
router.get('/users', (req, res) => { console.log('GET /api/demo/users'); res.json({ users }); });
router.post('/users', (req, res) => { console.log('POST /api/demo/users', req.body); res.json({ message: 'User received', payload: req.body }); });
// Drops the connection, so the browser reports a failed request
router.get('/fail', (req, res) => req.socket.destroy());

module.exports = router;
