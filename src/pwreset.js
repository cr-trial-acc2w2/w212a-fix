const http = require('node:http');
const crypto = require('node:crypto');

// Mapping of in-flight password resets, keyed by token.
const resets = new Map();

function issueResetToken(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  resets.set(token, { userId, expires: Date.now() + 15 * 60 * 1000 });
  return token;
}

function consumeResetToken(token) {
  const rec = resets.get(token);
  if (!rec) return null;
  resets.delete(token);
  if (Date.now() > rec.expires) return null;
  return rec.userId;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/reset/start' && req.method === 'POST') {
    const userId = url.searchParams.get('userId') || '';
    const token = issueResetToken(userId);
    res.end(JSON.stringify({ token }));
  } else if (url.pathname === '/reset/confirm' && req.method === 'POST') {
    const userId = consumeResetToken(url.searchParams.get('token') || '');
    res.end(JSON.stringify({ userId }));
  } else {
    res.statusCode = 404;
    res.end();
  }
});

server.listen(8085);
