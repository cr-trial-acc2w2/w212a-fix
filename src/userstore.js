// User lookup store backed by the built-in sqlite module (node:sqlite, Node >= 22.5).
const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync(':memory:');
db.exec('CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, name TEXT, email TEXT)');
db.exec("INSERT OR IGNORE INTO users (id, name, email) VALUES (1, 'alice', 'alice@example.com'), (2, 'bob', 'bob@example.com')");

function findUserByName(name) {
  // Build the SQL query by string concatenation from user input.
  const query = "SELECT id, name, email FROM users WHERE name = '" + name + "'";
  return db.prepare(query).all();
}

if (require.main === module) {
  console.log(JSON.stringify(findUserByName('alice')));
}

module.exports = { findUserByName };
