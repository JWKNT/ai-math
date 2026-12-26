import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { computingFigures } from '../lib/computing-figures.mjs';

const body = slug => readFileSync(new URL(`../content/${slug}.html`, import.meta.url), 'utf8');
function quotes(slug, ...values) {
  const source = body(slug);
  for (const value of values) assert.ok(source.includes(value), `${slug} quotes ${value}`);
}
const drawing = key => computingFigures[`comp-${key}`]();
const labels = key => [...drawing(key).matchAll(/<text [^>]*>([^<>]*)<\/text>/g)].map(m => m[1]);
const dots = key => [...drawing(key).matchAll(/<circle [^>]*cx="([^"]*)" cy="([^"]*)"/g)].map(m => [+m[1], +m[2]]);

test('matrix multiplication counts every pencil and distinguishes the power from the per-size limit', () => {
  const orders = [[3, 2], [4, 1]], contents = [[5, 1], [2, 3]];
  const totals = orders.map(([large, small]) => contents[0].map((c, i) => large * c + small * contents[1][i]));
  assert.deepEqual(totals, [[19, 9], [22, 7]]);
  assert.deepEqual([3 * 5, 2 * 2], [15, 4]);
  assert.deepEqual(labels('orders').filter(s => /^\d+$/.test(s)).map(Number), [...contents, ...orders, ...totals].flat());
  const n = 16n;
  assert.equal(n ** 2n, 256n);
  assert.equal(n ** 3n, 4096n);
  assert.equal(2n ** 4n, n);
  assert.equal(512n ** 4n, n ** 9n);
  assert.equal(512n / 2n, 256n);
  assert.equal(9 / 4, 2.25);
  assert.ok(226 * 4 > 9 * 100);
  quotes('matrix-multiplication', '19 red', '22 red', '7 blue', '4,096', '256 entries', '9/4', '256 \\times 2 = 512', 'at least 256', '2.25', '2.26');
});

test('linear programming uses exactly the available ink at the best mixture', () => {
  const corners = [[0, 0], [3, 0], [2, 3], [0, 4]];
  const yellow = (x, y) => x + 2 * y, blue = (x, y) => 3 * x + y;
  const sales = corners.map(([x, y]) => {
    assert.ok(x >= 0 && y >= 0 && yellow(x, y) <= 8 && blue(x, y) <= 9);
    assert.equal(4 * x + 3 * y, yellow(x, y) + blue(x, y));
    return 4 * x + 3 * y;
  });
  assert.deepEqual(sales, [0, 12, 17, 12]);
  assert.deepEqual([yellow(2, 3), blue(2, 3)], [8, 9]);
  assert.deepEqual(dots('ink'), corners.map(([x, y]) => [42 + 56 * x, 233 - 48 * y]));
  assert.equal(10 ** 6, 1_000_000);
  assert.equal((4n ** 50n).toString().length, 31);
  quotes('strongly-polynomial-linear-programming', '2 variables and 4 constraints', '£12', '4x + 3y \\le 17', '4^{50}', '31 digits');
});

test('the menu gives the same count grouped by choices or by courses', () => {
  const rows = [...body('vp-and-vnp').matchAll(/<tr><td>([01]{2})<\/td><td>[^<]+<\/td><td>(\d+)<\/td>/g)];
  assert.deepEqual(rows.map(m => m[1]), ['00', '01', '10', '11']);
  const menu = [[2, 3], [3, 4]];
  const sums = menu.map(([a, b]) => a + b);
  assert.deepEqual(sums, [5, 7]);
  const counts = rows.map(([, bits, count]) => {
    assert.equal(menu[0][bits[0]] * menu[1][bits[1]], +count);
    return +count;
  });
  assert.equal(counts.reduce((s, c) => s + c, 0), 35);
  assert.equal(sums[0] * sums[1], 35);
  assert.equal(2 ** 10, 1024);
  assert.equal(10 + (10 - 1), 19);
  quotes('vp-and-vnp', '5 \\times 7 = 35', '1{,}024', '19 steps', 'n-1');
});

test('the park readings, all four signed sums, their inverse and the step counts agree', () => {
  const counts = [2, 5, 3, 8];
  const signs = [[1, 1, 1, 1], [1, -1, 1, -1], [1, 1, -1, -1], [1, -1, -1, 1]];
  const sums = a => signs.map(row => row.reduce((s, sign, j) => s + sign * a[j], 0));
  const output = sums(counts);
  assert.deepEqual(output, [18, -8, -4, 2]);
  assert.deepEqual(sums(output), counts.map(n => 4 * n));
  assert.deepEqual([output[0] - output[1], output[2] - output[3]], [26, -6]);
  assert.equal((26 - 6) / 4, 5);
  const values = labels('gates').filter(s => /^[+−]?\d+$/.test(s)).map(s => Number(s.replace('−', '-')));
  assert.deepEqual(values, signs.flatMap((row, i) => [...row.map((sign, j) => sign * counts[j]), output[i]]));
  const pair = (a, b) => [a + b, a - b];
  const [s, d] = pair(2, 5), [t, e] = pair(3, 8);
  assert.deepEqual([s, d, t, e], [7, -3, 11, -5]);
  assert.deepEqual([s + t, d + e, s - t, d - e], output);
  assert.equal(4 * 3, 12);
  assert.equal(4 + 4, 8);
  assert.equal(2 ** 16, 65536);
  assert.equal(4 ** 2, 16);
  quotes('finite-fourier-transforms', '18,-8,-4,2', '12 steps', '8 in all', '65{,}536', 'square root of 16 is 4');
});

test('swapping and doubling preserves the diagonal, and shifting preserves the length', () => {
  const step = ([x, y]) => [2 * y, 2 * x];
  const orbit = p => [p, step(p), step(step(p))];
  const points = [...orbit([1, 0]), ...orbit([1, 1])];
  assert.deepEqual(points, [[1, 0], [0, 2], [4, 0], [1, 1], [2, 2], [4, 4]]);
  assert.deepEqual(dots('line'), points.map(([x, y]) => [58 + 57 * x, 254 - 57 * y]));
  for (const row of [[3, 4, 0, 0], [0, 3, 4, 0, 0]]) {
    assert.equal(row.reduce((s, x) => s + x * x, 0), 5 ** 2);
  }
  quotes('invariant-subspace-problem', '(4,0)', '(4,4)', '\\sqrt{9+16}=5');
});

test('the two list problems distinguish the original results from the later estimates', () => {
  quotes('subquadratic-3sum', '1.9992', '1.921', 'random choices');
  quotes('all-pairs-shortest-paths', '2.9995', '2.99942', '2.9945', 'approaches zero');
  assert.ok(19210 < 19992);
  assert.ok(299450 < 299942 && 299942 < 299950);
});

test('tape multiplication rounds the two published fractions and their reciprocals independently', () => {
  const nearest = (a, b) => (2n * a + b) / (2n * b);
  const pairs = [[4223103985n, 2n ** 46n, 5n, 6n, 16663n], [363005817n, 100000000000n, 4n, 36n, 275n]];
  for (const [a, b, digits, fraction, reciprocal] of pairs) {
    assert.equal(nearest(a * 10n ** digits, b), fraction);
    assert.equal(nearest(b, a), reciprocal);
  }
  quotes('multiplication-below-n-log-n', '0.00006', '2^{16{,}663}', '0.0036', '2^{275}', 'n\\sqrt{\\log n}', '1/2');
});
