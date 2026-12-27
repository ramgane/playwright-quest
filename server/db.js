const { MongoClient } = require('mongodb');

let pending;

// One shared connection, opened on first use; a failed attempt is retried on the next request
function getDb() {
  if (!pending) {
    const uri = process.env.MONGODB_URI;
    if (!uri) return Promise.reject(new Error('MONGODB_URI is not set'));
    pending = Promise.resolve()
      .then(() => new MongoClient(uri, { serverSelectionTimeoutMS: 8000 }).connect())
      .then((client) => client.db(process.env.MONGODB_DB || 'playwright_quest'))
      .catch((err) => { pending = undefined; throw err; });
  }
  return pending;
}

module.exports = getDb;
