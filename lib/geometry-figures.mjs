// All the drawings inherit the article's light and dark theme tokens.
const svg = (height, label, content) =>
  `<svg viewBox="0 0 340 ${height}" role="img" aria-label="${label}" preserveAspectRatio="xMinYMin meet">${content}</svg>`;
const circle = ([x,y], r, cls) => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
const stroke = (points, cls = 'fig-line') => `<polyline class="${cls}" points="${points.join(' ')}"/>`;
const label = (x,y,text,cls = 'fig-label') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="middle">${text}</text>`;
const nodes = (points, r = 4) => points.map(p => circle(p, r, 'fig-dot')).join('');

function turns() {
  const routes = [1,-1].map(direction => {
    const x = 170 - 84 * direction;
    return circle([x,78], 57, 'fig-accent') + circle([x,78], 4, 'fig-dot')
      + circle([x+57,78], 4, 'fig-open')
      + stroke([[x-5*direction,15],[x+5*direction,21],[x-5*direction,27]], 'fig-accent')
      + label(x,161,direction === 1 ? 'One turn' : 'One reverse turn');
  });
  return svg(172, 'A clockwise route and its reverse, both starting on the right of a point.', routes.join(''));
}

function sunflower() {
  // Place the petals 120 degrees apart. Both items on each petal lie along its long axis.
  const petals = [-150,-30,90].map((angle,i) => {
    const rad = angle * Math.PI / 180;
    const text = [64,96].map((r,j) =>
      label(Math.round(170 + r * Math.cos(rad)), Math.round(102 + r * Math.sin(rad)) + 5, 3 + 2*i + j));
    return `<ellipse class="fig-ball" cx="236" cy="102" rx="61" ry="34" transform="rotate(${angle} 170 102)"/>` + text.join('');
  });
  return svg(238, 'Three sets share 1 and 2. Their separate petals hold 3 and 4, 5 and 6, and 7 and 8.',
    petals.join('') + circle([170,102], 33, 'fig-node') + label(158,107,1) + label(182,107,2));
}

// Right, back and up correspond to the three bits, from most to least significant.
export const cubeRoute = [0,4,5,7];
export const cubeEdges = Array.from({length:8}, (_,i) =>
  [4,2,1].filter(bit => !(i & bit)).map(bit => [i,i | bit])).flat();
function cube() {
  const corners = Array.from({length:8}, (_,i) =>
    [74 + (i >> 2) * 127 + ((i >> 1) & 1) * 65, 195 - (i & 1) * 127 - ((i >> 1) & 1) * 49]);
  const edges = cubeEdges.map(([i,j]) => stroke([corners[i],corners[j]], i === 2 || j === 2 ? 'fig-dash' : 'fig-line'));
  const path = cubeRoute.map(i => corners[i]);
  const labels = [[48,217],[231,217],[232,85],[297,18]]
    .map(([x,y],i) => label(x,y,`(${cubeRoute[i].toString(2).padStart(3,'0').split('').join(', ')})`, 'fig-note-accent'));
  return svg(228, 'A route along three edges of the cube goes from the lower front left to the upper back right.',
    edges.join('') + nodes(corners,3) + stroke(path,'fig-accent')
    + path.map(p => circle(p,4.5,'fig-dot-accent')).join('') + labels.join(''));
}

export const deckOriginals = [
  [[0,1],[0,2],[0,3]],
  [[0,1],[0,2],[1,2]]
];
function deck() {
  const drawings = [
    [[87,57],[36,88],[138,88],[87,10]],
    [[253,12],[202,88],[304,88],[253,65]]
  ];
  const originals = drawings.map((points,i) => deckOriginals[i].map(([a,b],j) =>
    stroke([points[a],points[b]], j === 2 ? 'fig-dash' : 'fig-line')).join('') + nodes(points)).join('');
  const card = [[103,196],[153,151],[203,196],[243,151]];
  return svg(231, 'Two originals, a three-edge star and a triangle with a lone dot, yield identical cards.',
    originals + label(87,113,'Star') + label(253,113,'Triangle and dot')
    + '<rect x="72" y="132" width="196" height="83" rx="5" class="fig-ball"/>'
    + stroke(card.slice(0,3)) + nodes(card));
}

function path() {
  const ring = Array.from({length:5}, (_,i) => {
    const angle = (i - 1.25) * 2 * Math.PI / 5;
    return [Math.round(170 + 63 * Math.cos(angle)),Math.round(89 + 63 * Math.sin(angle))];
  });
  const row = ring.map((_,i) => [46 + i * 62,188]);
  const draw = points => stroke(points) + nodes(points,5)
    + points.map(([x,y],i) => label(x, y + (y < 89 ? -11 : 21), i+1)).join('');
  return svg(224, 'The ring and row both join 1 to 2 to 3 to 4 to 5. The ring also joins 5 and 1.',
    stroke([ring[4],ring[0]],'fig-accent') + draw(ring) + draw(row));
}

export const geometryFigures = {
  'geom-turns': turns,
  'geom-sunflower': sunflower,
  'geom-cube': cube,
  'geom-deck': deck,
  'geom-path': path
};
