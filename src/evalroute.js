// Tiny expression-evaluation endpoint (pure Node, no dependencies).
const http = require('http');

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost:3000');
  if (url.pathname !== '/calc') { res.writeHead(404); res.end('not found'); return; }
  const expr = url.searchParams.get('expr') || '0';
  // Evaluate the caller-supplied expression directly.
  const result = eval(expr);
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end(String(result));
});

if (require.main === module) { server.listen(3000); }
module.exports = { server };
