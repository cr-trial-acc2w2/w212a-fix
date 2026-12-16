const assert = require('node:assert/strict');
const { once } = require('node:events');
const { test } = require('node:test');
const { server } = require('../src/evalroute');

test('GET /calc evaluates only arithmetic and survives rejected requests', async t => {
  server.listen(0, '127.0.0.1');
  t.after(() => new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  }));
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;

  async function expect(path, status, body) {
    const response = await fetch(base + path);
    assert.equal(response.status, status, path);
    assert.equal(await response.text(), body, path);
    if (status !== 404) assert.equal(response.headers.get('content-type'), 'text/plain');
  }

  const calc = expr => '/calc?' + new URLSearchParams({ expr });
  await t.test('preserves routing, defaults, and arithmetic precedence', async () => {
    await expect('/other', 404, 'not found');
    await expect('/calc', 200, '0');
    for (const [expr, answer] of [
      ['', '0'],
      ['2 + 3 * (4 - 1)', '11'],
      ['20 / 5 / 2 + 7 % 4', '5'],
      ['2 ** 3 ** 2 + 2 ** -2', '512.25'],
      ['(-2) ** 2 + .5e1 + 0x10', '25'],
      ['1 / 0', 'Infinity'],
    ]) {
      await expect(calc(expr), 200, answer);
    }
  });

  await t.test('rejects malformed or unsupported syntax and excessive input', async () => {
    for (const expr of [
      '1+', '(1+2', '1 2', 'word', 'word(1)', 'word.value', '1;2',
      '1++2', '-2 ** 2', '2 ** -3 ** 2',
      '('.repeat(129) + '1' + ')'.repeat(129),
      '1' + ' '.repeat(4096),
    ]) {
      await expect(calc(expr), 400, 'invalid expression');
    }
    await expect(calc('3 + 4'), 200, '7');
  });
});
