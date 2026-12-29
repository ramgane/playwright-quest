const express = require('express');
const app = express();
// Reads .env locally; hosts such as Vercel set the variables themselves
try { process.loadEnvFile(require('path').join(__dirname, '../.env')); } catch { /* no .env file */ }
const content = { home: require('./content/home.json'), practice: require('./content/practice.json'), pages: require('./content/pages.json'), roles: require('./content/roles.json') };
// One file per locator method
['get-by-text', 'get-by-label', 'get-by-placeholder', 'get-by-alt-text', 'get-by-title', 'get-by-test-id', 'css-selector', 'css-target', 'xpath', 'filtering-frames',
  'mouse-actions', 'keyboard-input', 'checkbox-actions', 'dropdown-actions', 'file-upload', 'focus-actions', 'scroll-actions', 'screenshot-action', 'touch-actions', 'common-options',
<<<<<<< HEAD
=======
  'api-http-methods', 'api-request-options', 'api-url-parameters', 'api-response-information', 'api-response-body', 'api-response-headers', 'api-response-extra', 'api-response-assertions', 'api-value-assertions', 'api-object-assertions', 'api-array-assertions', 'api-string-assertions', 'api-numeric-assertions', 'api-asymmetric-matchers', 'api-negating-assertions',
  'cookies', 'local-storage', 'session-storage', 'storage-state', 'permissions', 'geolocation',
>>>>>>> 7d1a616 (Phase 3)
  'navigation', 'page-information', 'screenshot-video', 'javascript-execution', 'wait-events', 'data-retrieval', 'state-checks',
  'expect-intro', 'visibility-assertions', 'state-assertions', 'text-assertions', 'value-assertions', 'attribute-assertions', 'count-assertions', 'page-assertions', 'accessibility-assertions', 'visual-assertions', 'value-matchers', 'numeric-assertions', 'asymmetric-matchers', 'negating-assertions', 'assertion-options']
  .forEach((name) => { content[name] = require(`./content/${name}.json`); });
app.get('/api/content/:name', (req, res) =>
  Object.hasOwn(content, req.params.name) ? res.json(content[req.params.name]) : res.status(404).json({ message: 'Content not found' }));
<<<<<<< HEAD
=======
app.use('/api/practice', require('./practice-api'));
app.use('/api/projects', require('./projects'));
>>>>>>> 7d1a616 (Phase 3)
app.use('/api/demo', require('./demo'));
app.use('/api', require('./forms'));
module.exports = app;
