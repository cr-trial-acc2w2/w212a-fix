// Tiny expression-evaluation endpoint (pure Node, no dependencies).
const http = require('http');

const precedence = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2, '**': 3 };

function calculate(expr) {
  const invalid = () => { throw new SyntaxError('invalid expression'); };
  // Bound the work and recursion spent parsing each request.
  if (expr.length > 4096) invalid();
  const whitespace = /\s*/y;
  const number = /(?:0[xX][\da-fA-F]+|0[bB][01]+|0[oO][0-7]+|(?:(?:0|[1-9]\d*)(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)/y;
  let pos = 0;

  function peek() {
    whitespace.lastIndex = pos;
    whitespace.exec(expr);
    pos = whitespace.lastIndex;
    const pair = expr.slice(pos, pos + 2);
    if (pair === '++' || pair === '--') invalid();
    return pair === '**' ? pair : expr[pos];
  }

  function parse(minPrecedence = 1, depth = 0) {
    if (depth > 128) invalid();
    const token = peek();
    let value;
    if (token === '(') {
      pos++;
      value = parse(1, depth + 1);
      if (peek() !== ')') invalid();
      pos++;
    } else if (token === '+' || token === '-') {
      pos++;
      value = parse(4, depth + 1);
      // As in JavaScript arithmetic, an exponent's signed base needs parentheses.
      if (peek() === '**') invalid();
      if (token === '-') value = -value;
    } else {
      number.lastIndex = pos;
      const match = number.exec(expr);
      if (!match) invalid();
      value = Number(match[0]);
      pos = number.lastIndex;
    }

    for (let op = peek(); precedence[op] >= minPrecedence; op = peek()) {
      pos += op.length;
      // Exponentiation groups from the right; the other operators group from the left.
      const right = parse(precedence[op] + (op === '**' ? 0 : 1), depth + 1);
      switch (op) {
        case '+': value += right; break;
        case '-': value -= right; break;
        case '*': value *= right; break;
        case '/': value /= right; break;
        case '%': value %= right; break;
        case '**': value **= right; break;
      }
    }
    return value;
  }

  const result = parse();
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
