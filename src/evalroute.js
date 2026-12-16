// Tiny expression-evaluation endpoint (pure Node, no dependencies).
const http = require('http');

// Parse decimal numbers and arithmetic operators without executing JavaScript.
function calculate(expr) {
  const number = /(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/y;
  const whitespace = /\s*/y;
  let pos = 0;

  function invalid() {
    throw new SyntaxError('invalid expression');
  }

  function peek() {
    whitespace.lastIndex = pos;
    whitespace.exec(expr);
    pos = whitespace.lastIndex;
    return expr[pos];
  }

  function sum(depth) {
    let value = product(depth);
    for (let op = peek(); op === '+' || op === '-'; op = peek()) {
      if (expr[++pos] === op) invalid();
      const right = product(depth);
      value = op === '+' ? value + right : value - right;
    }
    return value;
  }

  function product(depth) {
    let value = factor(depth);
    for (let op = peek(); op === '*' || op === '/' || op === '%'; op = peek()) {
      pos++;
      const right = factor(depth);
      if (op === '*') value *= right;
      else if (op === '/') value /= right;
      else value %= right;
    }
    return value;
  }

  function factor(depth, allowPower = true) {
    if (depth > 64) invalid(); // Bound recursion for groups, signs and powers.
    const op = peek();
    if (op === '+' || op === '-') {
      if (expr[++pos] === op) invalid();
      // An ungrouped unary expression cannot be the left operand of **.
      const value = factor(depth + 1, false);
      return op === '-' ? -value : value;
    }

    let value;
    if (op === '(') {
      pos++;
      value = sum(depth + 1);
      if (peek() !== ')') invalid();
      pos++;
    } else {
      number.lastIndex = pos;
      const match = number.exec(expr);
      if (!match) invalid();
      value = Number(match[0]);
      pos = number.lastIndex;
    }

    if (peek() === '*' && expr[pos + 1] === '*') {
      if (!allowPower) invalid();
      pos += 2;
      value **= factor(depth + 1);
    }
    return value;
  }

  const result = sum(0);
  if (pos !== expr.length) invalid();
  return result;
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost:3000');
  if (url.pathname !== '/calc') { res.writeHead(404); res.end('not found'); return; }
  const expr = url.searchParams.get('expr') || '0';
  let result;
  try {
    result = calculate(expr);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end('invalid expression');
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end(String(result));
});

if (require.main === module) { server.listen(3000); }
module.exports = { server };
