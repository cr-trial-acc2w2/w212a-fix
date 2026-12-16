const assert = require('node:assert/strict');
const { once } = require('node:events');
const { test } = require('node:test');
const { server } = require('../src/evalroute');

test('the calculation endpoint accepts arithmetic and safely rejects other input', async (t) => {
  server.listen(0, '127.0.0.1');
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  }));
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;
  const calc = (expr) => '/calc?' + new URLSearchParams({ expr });

  async function expect(path, status, body) {
    const response = await fetch(base + path);
    assert.equal(response.status, status, path.slice(0, 80));
    if (status !== 404) assert.equal(response.headers.get('content-type'), 'text/plain');
    assert.equal(await response.text(), body, path.slice(0, 80));
  }

  await expect('/missing', 404, 'not found');
  await expect('/calc', 200, '0');
  await expect(calc(''), 200, '0');

  for (const [expr, result] of [
    ['2+3*4', '14'],
    [' (2 + 3) * -4 ', '-20'],
    ['8 / 2 / 2 + 7 % 4', '5'],
    ['10-3-2', '5'],
    ['+.5 + 2.5e+1', '25.5'],
    ['2**3**2 + (-2)**2 + 2**-1', '516.5'],
    ['1/0', 'Infinity'],
  ]) {
    await expect(calc(expr), 200, result);
  }

  for (const expr of [
    'value', 'value.field', 'value(2)', '1;2', '1 +', '(1+2', '1 2',
    '2++3', '-2**2', '1/* 2 */+3', ' ', '1e',
    '('.repeat(1000) + '1' + ')'.repeat(1000),
    '- '.repeat(1000) + '1',
    '1**'.repeat(1000) + '1',
  ]) {
    await expect(calc(expr), 400, 'invalid expression');
  }
  await expect(calc('6*7'), 200, '42');
});
