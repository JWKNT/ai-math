import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { arithmeticFigures, primeGroups } from '../lib/arithmetic-figures.mjs';

const page = slug => readFileSync(new URL(`../content/${slug}.html`, import.meta.url), 'utf8');
const quotes = (text, ...parts) => {
  for (const part of parts) assert.ok(text.includes(part), `Missing ${part}`);
};
const rows = text => Array.from(text.matchAll(/<tr>(<td>.*?)<\/tr>/g), row =>
  Array.from(row[1].matchAll(/<td>(.*?)<\/td>/g), cell => cell[1].replace(/\\[()]/g, '')));

// Reduce small exact fractions to the notation used in the tables.
function fraction(n, d) {
  let a = n, b = d;
  while (b) [a, b] = [b, a % b];
  return d === a ? String(n / a) : `${n / a}/${d / a}`;
}

test('abc: radicals count primes once, and the power comparison can reverse', () => {
  const text = page('abc-conjecture');
  const sums = [[1, 2], [1, 8], [1, 5], [3, 125]];
  assert.deepEqual(rows(text), sums.map(([a, b]) => {
    const c = a + b;
    const primes = primeGroups(a * b * c).map(([p]) => p);
    assert.ok(primes.every(p => a % p || b % p));
    return [`${a}+${b}=${c}`, primes.join(','), String(primes.reduce((r, p) => r * p, 1))];
  }));
  assert.deepEqual([5 ** 3, 2 ** 7, 2 * 2 * 3, 6 + 10], [125, 128, 12, 16]);
  assert.ok(6 % 2 === 0 && 10 % 2 === 0);
  for (const n of [2, 3]) {
    const left = 128 ** n, right = 30 ** (n + 1);
    assert.equal(left > right, n === 3);
    for (const value of [left, right]) quotes(text, value.toLocaleString('en-US').replaceAll(',', '{,}'));
  }
  quotes(text, '128^2', '30^3', '128^3', '30^4');
});

test('Beal: each sum and its common prime, including the smaller exponents', () => {
  const text = page('beals-conjecture');
  for (const [eq, shared] of rows(text)) {
    const [x, i, y, j, z, k] = eq.split(/[+^=]/).map(Number);
    assert.equal(x ** i + y ** j, z ** k);
    const common = primeGroups(x).find(([p]) => y % p === 0 && z % p === 0);
    assert.equal(shared, common ? String(common[0]) : 'None');
    assert.equal(Boolean(common), Math.min(i, j, k) >= 3);
  }
  assert.deepEqual([3 ** 3, 6 ** 3, 3 ** 5], [27, 216, 243]);
  assert.deepEqual([(3 / 3) ** 3 + (6 / 3) ** 3, (3 / 3) ** 5], [9, 1]);
  quotes(text, '27', '216', '243', '1^3 + 2^3', '1^5');
});

test('Powerful neighbors: the prime groups in the picture and the three gaps', () => {
  const text = page('erdos-mollin-walsh');
  const svg = arithmeticFigures['arith-powerful']();
  const powerful = n => primeGroups(n).every(([, count]) => count >= 2);
  const examples = [[7], [2, 2, 2], [3, 3], [2, 5], [7, 41], [2, 2, 2, 2, 2, 3, 3], [17, 17], [2, 5, 29]];
  for (const factors of examples) {
    const n = factors.reduce((acc, p) => acc * p, 1);
    assert.deepEqual(primeGroups(n).flatMap(([p, count]) => Array(count).fill(p)), factors);
    quotes(svg, `${n} is ${factors.join(' times ')}.`);
    assert.equal(powerful(n), [8, 9, 288, 289].includes(n));
  }
  assert.deepEqual([72 / 2, 72 / 4, 72 / 8, 72 / 3, 2 ** 5], [36, 18, 9, 24, 32]);
  assert.deepEqual([72, 24, 4, 6, 8].map(powerful), [true, false, true, false, true]);
  const squares = [1, 5, 7].map(n => n ** 2);
  assert.ok(squares.every(powerful));
  assert.deepEqual(squares, [1, 1 + 24, 1 + 2 * 24]);
  quotes(text, '{{fig:arith-powerful}}', '36', '18', '9', '24', '32', '288', '289', '25', '49');
});

test('Schanuel: a linear relation and the first five terms and totals for e', () => {
  const text = page('schanuels-conjecture');
  assert.equal(3 * 2 + (-2) * 3, 0);
  // x = 1, y = sqrt(2). Use y squared directly to avoid rounding.
  const x = 1, ySquared = 2;
  assert.equal(ySquared - 2 * x, 0);
  let numerator = 1, denominator = 1;
  const expected = [['1', '1']];
  for (let step = 1; step <= 4; step++) {
    numerator = numerator * step + 1;
    denominator *= step;
    expected.push([fraction(1, denominator), fraction(numerator, denominator)]);
  }
  assert.deepEqual(rows(text), expected);
  quotes(text, '3 \\times 2 + (-2) \\times 3 = 0', 'y^2 - 2x', 'x^2 - 2 = 0');
});

test('Odd zeta values: finite partial sums for squares, cubes and fifth powers', () => {
  const text = page('odd-zeta-values');
  assert.deepEqual(rows(text), [2, 3, 5].map(power => {
    const a = 2 ** power, b = 3 ** power;
    return [String(power), fraction(a + 1, a), fraction(a * b + b + a, a * b)];
  }));
  assert.deepEqual([1, 2, 3, 4].map(n => n ** 3), [1, 8, 27, 64]);
  quotes(text, '9/8', '1/27', '251/216', '1/64', '6x - y^2 = 0');
});

test('Nagell–Ljunggren: each place, length and power in the three solutions', () => {
  const text = page('nagell-ljunggren-equation');
  const repunit = (x, n) => Array.from({ length: n }, (_, i) => x ** i).reduce((a, b) => a + b, 0);
  assert.deepEqual(rows(text), [[18, 3, 7, 3], [7, 4, 20, 2], [3, 5, 11, 2]].map(([x, n, y, q]) => {
    const total = repunit(x, n);
    assert.equal(total, y ** q);
    return [String(x), '1'.repeat(n), `${total} = ${y}^${q}`];
  }));
  assert.deepEqual([repunit(10, 3), repunit(2, 3), repunit(7, 3)], [111, 7, 57]);
  assert.deepEqual([repunit(8, 2), repunit(15, 2)], [9, 16]);
  assert.deepEqual([8 ** 2, 4 ** 3, 2 ** 6], [64, 64, 64]);
  assert.deepEqual([18 ** 2, 7 ** 2, 7 ** 3, 3 ** 2, 3 ** 3, 3 ** 4], [324, 49, 343, 9, 27, 81]);
  quotes(text, '324', '343', '57', '49', '81', '8^2 = 4^3 = 2^6 = 64');
});

test('Signed Catalan: two square examples and the unique pair of signed values', () => {
  const text = page('signed-catalan-equation');
  assert.deepEqual([13 ** 2, 5 ** 2, 12 ** 2], [169, 25, 144]);
  assert.equal(13 ** 2 - 5 ** 2, 12 ** 2);
  assert.equal(13 - 5, 8);
  assert.equal(3 ** 2 + 4 ** 2, 5 ** 2);
  assert.equal(3 ** 2 - 2 ** 3, 1);
  assert.equal((-2) ** 3 + (-3) ** 2, 1);
  assert.deepEqual([(-3) ** 2, -(3 ** 2), (-2) ** 3], [9, -9, -8]);
  assert.deepEqual([fraction(2 ** 3 - 1, 2 ** 3), fraction(2 ** 3 + 1, 2 ** 3)], ['7/8', '9/8']);
  assert.deepEqual(rows(text).map(([, allowed]) => allowed), ['No', 'No', 'Yes', 'Yes']);
  quotes(text, '169/144', '25/144', '144/144', '8/12', '9/25', '16/25', '25/25', '7/8', '9/8', '3^2 + (-2)^3 = 1');
});

test('Version 23: size of the largest multiplier and degree of the test', () => {
  const text = page('z-diophantine-in-q');
  // Largest magnitude in the linked expanded138.txt. The file lists x1 through x138.
  const largest = 15785049088495064422768967906342939646228505968354125323089381330407524934315434475149265635414983344448525199988170768159494n;
  assert.equal(largest.toString(2).length, 413);
  assert.equal(largest.toString().length, 125);
  assert.equal(137 + 1, 138);
  assert.equal(2 + 2, 4);
  assert.equal((2 - 2) ** 2 + (3 - 3) ** 2, 0);
  assert.equal(6 / 2, 9 / 3);
  quotes(text, '138 variables', '137 extra variables', '2,252 terms', '116 squares', '125 digits', 'degree four');
  for (const slug of ['z-diophantine-in-q', 'hilberts-tenth-problem']) quotes(page(slug), 'x^2y^2', 'scripts/lean/results.txt');
});
