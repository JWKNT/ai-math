import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {cubeEdges, cubeRoute, deckOriginals, geometryFigures} from '../lib/geometry-figures.mjs';

const quotes = (slug, ...phrases) => {
  const html = readFileSync(new URL('../content/' + slug + '.html', import.meta.url), 'utf8');
  for (const phrase of phrases) assert.ok(html.includes(phrase), slug + ' quotes ' + phrase);
};
const range = n => Array.from({length:n}, (_,i) => i);
const pairs = items => items.flatMap((a,i) => items.slice(i+1).map(b => [a,b]));
const subsets = items => items.reduce((sets, x) => sets.concat(sets.map(s => [...s,x])), [[]]);

test('new margin sketches have labels and do not duplicate IDs on the index', () => {
  for (const draw of Object.values(geometryFigures)) {
    const figure = draw();
    assert.match(figure, /^<svg [^>]*role="img" aria-label="[^"]+"/);
    assert.doesNotMatch(figure, /<script|<defs| id=/i);
  }
});

test('spherical coordinates and the stretch on the way back from cubing', () => {
  const slug = 'smooth-four-spheres';
  quotes(slug, '(3/5,4/5,0)', '9/25+16/25=1', '(0,0,0,0,1)', 'factor of 4');
  assert.equal(3 ** 2 + 4 ** 2, 5 ** 2);
  const pole = [0,0,0,0,1];
  assert.equal(pole.reduce((sum,x) => sum + x*x, 0), 1);
  assert.equal(pole.length - 1, 4);
  const reciprocal = n => n === 1 ? '1' : '1/' + n;
  for (const d of [1,2,4,8]) {
    const cubed = d ** 3, stretch = cubed / d;
    quotes(slug, '<tr><td>' + reciprocal(d) + '</td><td>' + reciprocal(cubed) + '</td><td>' + stretch + '</td></tr>');
    assert.equal((2*d) ** 2, 4*stretch);
  }
});

test('a small transverse circle and signed turns in the knot complement', () => {
  quotes('knotted-two-spheres', '3-2=1', 'two reverse turns give zero', 'five numbers', 'last two numbers to zero');
  const turns = (forward, reverse) => [...Array(forward).fill(1), ...Array(reverse).fill(-1)].reduce((a,b) => a+b);
  assert.equal(turns(3,2), 1);
  assert.equal(turns(2,2), 0);
  const sphereDimension = 5 - 1;
  const equatorDimension = (5 - 2) - 1;
  assert.equal(equatorDimension, 2);
  assert.equal(sphereDimension - equatorDimension, 2);
});

test('sunflower cores and all triples of the binary-choice families', () => {
  quotes('sunflower-conjecture', '1, 2, 3 and 4', '1, 2, 5 and 6', '1, 2, 7 and 8', 'Replace 7 with 3',
    '\\{1,2\\}', '\\{3,4\\}', '\\{5,6\\}', '2\\times2\\times2=8', '16 cards', '2^k');
  const cores = triple => pairs(triple).map(([a,b]) => a.filter(x => b.includes(x)).join(','));
  const cards = [[1,2,3,4], [1,2,5,6], [1,2,7,8]];
  assert.deepEqual(cores(cards), ['1,2','1,2','1,2']);
  cards[2][2] = 3;
  assert.deepEqual(cores(cards), ['1,2','1,2,3','1,2']);
  assert.deepEqual(cores([[1,2],[3,4],[5,6]]), ['','','']);
  for (const k of [3,4]) {
    const choices = range(k).reduce((sets,i) => sets.flatMap(s => [[...s,2*i+1],[...s,2*i+2]]), [[]]);
    assert.equal(new Set(choices.map(card => card.join(','))).size, 2 ** k);
    for (let i=0; i<choices.length; ++i) {
      for (const [b,c] of pairs(choices.slice(i+1))) assert.ok(new Set(cores([choices[i],b,c])).size > 1);
    }
  }
});

test('cube diameter by shortest paths, with and without face diagonals', () => {
  quotes('polytope-diameter', 'eight corners', 'twelve edges', 'diameter 3', '36 and 216', 'diameter to 2');
  const corners = range(8);
  const bits = v => v.toString(2).padStart(3,'0').split('');
  for (const corner of cubeRoute) quotes('polytope-diameter', '(' + bits(corner).join(',') + ')');
  const differences = (i,j) => bits(i).filter((value,k) => value !== bits(j)[k]).length;
  assert.equal(cubeEdges.length, 12);
  assert.deepEqual(cubeEdges.toSorted(), pairs(corners).filter(([i,j]) => differences(i,j) === 1).toSorted());
  for (let i=1; i<cubeRoute.length; ++i) assert.equal(differences(cubeRoute[i-1],cubeRoute[i]), 1);
  const facets = range(3).flatMap(k => ['0','1'].map(v => corners.filter(i => bits(i)[k] === v)));
  assert.equal(facets.length, 6);
  assert.equal(facets.length ** 2, 36);
  assert.equal(facets.length ** 3, 216);
  function diameter(edges) {
    const d = corners.map(i => corners.map(j => i === j ? 0 : Infinity));
    for (const [i,j] of edges) d[i][j] = d[j][i] = 1;
    for (const k of corners) for (const i of corners) for (const j of corners) {
      d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
    }
    return Math.max(...d.flat());
  }
  assert.equal(diameter(cubeEdges), 3);
  assert.equal(diameter(facets.flatMap(pairs)), 2);
});

test('two different originals give the same deck, counting isolated dots and repeated cards', () => {
  quotes('edge-reconstruction', 'three cards', '1,000 times', '3,000 vertices', '3,000,000 edges',
    '2,999 neighbors', '4,498,500 edges', '1,498,500 edges', '3,000 dots has just 3,000 edges');
  const degrees = edges => range(4).map(i => edges.filter(edge => edge.includes(i)).length).sort().join('');
  const deck = edges => edges.map((_,i) => degrees(edges.filter((_,j) => j !== i))).sort();
  assert.deepEqual(deckOriginals.map(degrees), ['1113','0222']);
  // On four dots, the two-edge graph with degrees 0,1,1,2 has just one shape.
  for (const graph of deckOriginals) assert.deepEqual(deck(graph), ['0112','0112','0112']);
  const graphs = subsets(pairs(range(4))).filter(edges => edges.length === 3);
  const matches = graphs.filter(g => deck(g).every(card => card === '0112'));
  assert.deepEqual([...new Set(matches.map(degrees))].sort(), ['0222','1113']);
  const n = 3000, required = n * 1000, complete = n * (n-1) / 2;
  assert.equal(required, 3000000);
  assert.equal(n-1, 2999);
  assert.equal(complete, 4498500);
  assert.equal(complete-required, 1498500);
  assert.equal(n * 2 / 2, 3000); // Ring with two neighbors per vertex.
});

test('the five-cycle excludes an induced five-dot path and has no uniform triple', () => {
  quotes('erdos-hajnal-paths', 'remaining four', 's=2', '2^2=4', '2^3=8');
  const vertices = range(5);
  const adjacent = ([i,j]) => [1,4].includes(Math.abs(i-j));
  const edges = group => pairs(group).filter(adjacent).length;
  const isInducedPath = row => row.slice(1).every((v,i) => adjacent([v,row[i]])) && edges(row) === row.length-1;
  assert.equal(edges(vertices), 5);
  assert.ok(!isInducedPath(vertices));
  assert.ok(isInducedPath(vertices.slice(1)));
  const groups = subsets(vertices);
  const largest = qualifies => Math.max(...groups.filter(qualifies).map(group => group.length));
  const s = largest(group => edges(group) === 0);
  assert.equal(s, 2);
  assert.equal(largest(group => edges(group) === pairs(group).length), 2);
  assert.equal(s ** 2, 4);
  assert.equal(s ** 3, 8);
  assert.ok(s ** 2 < vertices.length && s ** 3 >= vertices.length);
});

test('updated orders, graph thresholds and unit-distance exponents', () => {
  quotes('hadamard-matrices', '2396', '2572', '1286', '2676', '3,579,150', '1338', '3452');
  assert.deepEqual([599,643,669,863].map(k => 4*k), [2396,2572,2676,3452]);
  assert.equal(2572/2, 1286);
  assert.equal(2676*(2676-1)/2, 3579150);
  assert.equal(2676/2, 1338);
  quotes('multicolor-triangle-ramsey', '50 points', '51 through 60');
  assert.equal(50+1, 51);
  quotes('erdos-sos', '2t - 4', 'above 6', 'exceeds 3');
  const t = 5;
  assert.equal(t-2, 3);
  assert.equal(2*(t-2), 6);
  quotes('borsuk-dimension-63', '9 dimensions', '10 pieces');
  assert.equal(9+1, 10);
  quotes('unit-distance-problem', '1.048048', '0.048048', '100 decimal places');
  assert.equal(1048048n-1000000n,48048n);
  // Chen and Wang, Corollary 1.5. The saving is 2^(-2^664)/514560000000.
  // The old exponent 4/3 exceeds its 100-place truncation by 1/(3*10^100).
  assert.equal(4n * 10n**100n % 3n, 1n);
  assert.ok(2n ** 664n > 400n);
  assert.ok(2n ** 400n * 514560000000n > 3n * 10n ** 100n);
});
