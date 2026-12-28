const express = require('express');
const app = express();
// Reads .env locally; hosts such as Vercel set the variables themselves
try { process.loadEnvFile(require('path').join(__dirname, '../.env')); } catch { /* no .env file */ }
const content = { home: require('./content/home.json'), practice: require('./content/practice.json'), pages: require('./content/pages.json'), roles: require('./content/roles.json') };
// One file per locator method
['get-by-text', 'get-by-label', 'get-by-placeholder', 'get-by-alt-text', 'get-by-title', 'get-by-test-id', 'css-selector', 'css-target', 'xpath', 'filtering-frames']
  .forEach((name) => { content[name] = require(`./content/${name}.json`); });
app.get('/api/content/:name', (req, res) =>
  Object.hasOwn(content, req.params.name) ? res.json(content[req.params.name]) : res.status(404).json({ message: 'Content not found' }));
app.use('/api', require('./forms'));
module.exports = app;
