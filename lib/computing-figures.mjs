// Each drawing appears both in the subject index and beside its article.
const canvas = (height, title, parts) =>
  `<svg viewBox="0 0 352 ${height}" role="img" aria-label="${title}" preserveAspectRatio="xMinYMin meet">${parts.join('')}</svg>`;
const line = (x1, y1, x2, y2, style = 'fig-guide') =>
  `<line class="${style}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
const label = (x, y, value, style = 'fig-label', align = 'middle') =>
  `<text class="${style}" x="${x}" y="${y}" text-anchor="${align}">${value}</text>`;
const box = (x, y, width, height, style) =>
  `<rect class="${style}" x="${x}" y="${y}" width="${width}" height="${height}"/>`;
const dot = (x, y, style = 'fig-dot') => `<circle class="${style}" cx="${x}" cy="${y}" r="4"/>`;

function orders() {
  const orders = [[3, 2], [4, 1]];
  const contents = [[5, 1], [2, 3]];
  const totals = orders.map(row => [0, 1].map(c => row.reduce((s, n, i) => s + n * contents[i][c], 0)));
  const parts = [];
  function grid(x, y, data, columns, rows, highlight) {
    const w = 58, h = 32;
    columns.forEach((name, c) => parts.push(label(x + w * (c + .5), y - 9, name)));
    rows.forEach((name, r) => parts.push(label(x - 10, y + h * (r + .5) + 4, name, 'fig-label', 'end')));
    data.forEach((row, r) => row.forEach((count, c) => {
      const left = x + w * c, top = y + h * r;
      if (highlight(r, c)) parts.push(box(left, top, w, h, 'fig-band'));
      parts.push(label(left + w / 2, top + h / 2 + 5, count, highlight(r, c) ? 'fig-note-accent' : 'fig-label'));
    }));
    parts.push(box(x, y, 2 * w, 2 * h, 'fig-guide-strong'));
    parts.push(line(x + w, y, x + w, y + 2 * h), line(x, y + h, x + 2 * w, y + h));
  }
  grid(228, 28, contents, ['Red', 'Blue'], ['Large', 'Small'], (_, c) => c === 0);
  grid(58, 130, orders, ['Large', 'Small'], ['Order 1', 'Order 2'], r => r === 0);
  grid(228, 130, totals, [], [], (r, c) => r === 0 && c === 0);
  parts.push(line(178, 146, 224, 146, 'fig-accent'), line(257, 96, 257, 126, 'fig-accent'));
  return canvas(202, 'Large and small box counts by order, pencils per box by colour and total pencils by order. Order 1 has 19 red and 9 blue. Order 2 has 22 red and 7 blue.', parts);
}

function ink() {
  const x = n => 42 + 56 * n, y = n => 233 - 48 * n;
  const corners = [[0, 0], [3, 0], [2, 3], [0, 4]];
  const points = corners.map(([a, b]) => `${x(a)},${y(b)}`).join(' ');
  const parts = [`<polygon class="fig-band" points="${points}"/>`];
  for (let i = 0; i <= 5; i++) {
    parts.push(line(x(i), y(0), x(i), y(4), i ? 'fig-guide' : 'fig-line'));
    parts.push(label(x(i), y(0) + 17, i));
    if (i < 5) parts.push(line(x(0), y(i), x(5), y(i), i ? 'fig-guide' : 'fig-line'));
    if (i && i < 5) parts.push(label(x(0) - 12, y(i) + 5, i));
  }
  parts.push(label(x(0), 17, 'Light batches', 'fig-label', 'start'), label(x(5), 270, 'Dark batches', 'fig-label', 'end'));
  // Draw the ink limits to the edge of the visible grid.
  parts.push(line(x(0), y(4), x(5), y(1.5), 'fig-line'), line(x(5 / 3), y(4), x(3), y(0), 'fig-line'));
  for (const [a, b] of corners) parts.push(dot(x(a), y(b), a && b ? 'fig-dot-accent' : 'fig-dot'));
  parts.push(label(x(2) + 12, y(3) - 10, '2 dark, 3 light', 'fig-note-accent', 'start'));
  return canvas(278, 'A grid of dark and light batches. The shaded region has corners at zero, 3 dark, 4 light, and the best mixture of 2 dark and 3 light.', parts);
}

function gates() {
  const values = [2, 5, 3, 8];
  const signs = [[1, 1, 1, 1], [1, -1, 1, -1], [1, 1, -1, -1], [1, -1, -1, 1]];
  const names = ['Total', 'West minus east', 'North minus south', 'Diagonals'];
  const parts = [];
  signs.forEach((pattern, i) => {
    const cx = 88 + 176 * (i % 2), y = 27 + 134 * Math.floor(i / 2);
    parts.push(label(cx, y - 12, names[i]));
    pattern.forEach((sign, j) => {
      const x = cx - 54 + 54 * (j % 2), top = y + 34 * Math.floor(j / 2);
      if (sign > 0) parts.push(box(x, top, 54, 34, 'fig-band'));
      parts.push(label(x + 27, top + 21, (sign > 0 ? '+' : '−') + values[j], sign > 0 ? 'fig-note-accent' : 'fig-label'));
    });
    parts.push(box(cx - 54, y, 108, 68, 'fig-guide-strong'), line(cx - 54, y + 34, cx + 54, y + 34), line(cx, y, cx, y + 68));
    const output = pattern.reduce((value, sign, j) => value + sign * values[j], 0);
    parts.push(label(cx, y + 88, String(output).replace('-', '−')));
  });
  return canvas(257, 'Four combinations of the same readings. The total is 18, west minus east is minus 8, north minus south is minus 4 and the difference of the diagonals is 2.', parts);
}

function diagonal() {
  const x = a => 58 + 57 * a, y = b => 254 - 57 * b;
  const parts = [];
  for (let i = 0; i <= 4; i++) {
    parts.push(line(x(i), y(0), x(i), y(4), i ? 'fig-guide' : 'fig-line'));
    parts.push(line(x(0), y(i), x(4), y(i), i ? 'fig-guide' : 'fig-line'));
    parts.push(label(x(i), y(0) + 19, i));
    if (i) parts.push(label(x(0) - 14, y(i) + 5, i));
  }
  parts.push(line(x(0), y(0), x(4), y(4), 'fig-accent'));
  for (const start of [[1, 0], [1, 1]]) {
    let [a, b] = start;
    for (let i = 0; i < 3; i++) {
      parts.push(dot(x(a), y(b), a === b ? 'fig-dot-accent' : 'fig-dot'));
      [a, b] = [2 * b, 2 * a];
    }
  }
  return canvas(282, 'The points 1,1 and 2,2 and 4,4 all lie on the diagonal. The points 1,0 and 0,2 and 4,0 lie on alternating axes.', parts);
}

export const computingFigures = {
  'comp-orders': orders,
  'comp-ink': ink,
  'comp-gates': gates,
  'comp-line': diagonal,
};
