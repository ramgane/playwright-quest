const path = require('path');
const express = require('express');
const app = require('./app');
const dist = path.join(__dirname, '../client/dist');
app.use(express.static(dist));
// Every page route returns index.html, so deep links and refreshes work
app.get(/^(?!\/api\/).*/, (req, res) => res.sendFile(path.join(dist, 'index.html')));
app.listen(process.env.PORT || 5055, () => console.log(`http://localhost:${process.env.PORT || 5055}`));
