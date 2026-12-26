// Group repeated copies of each prime. A singleton has a separate outline.
// The groups supply both the visible diagram and its spoken description.
export function primeGroups(value) {
  const groups = [];
  for (let p = 2; p <= value; p++) {
    let count = 0;
    while (value % p === 0) {
      value /= p;
      count++;
    }
    if (count) groups.push([p, count]);
  }
  return groups;
}

function powerfulFigure() {
  const label = (x, y, text, anchor = 'middle') =>
    `<text class="fig-label" x="${x}" y="${y}" text-anchor="${anchor}">${text}</text>`;
  let body = label(37, 16, 'Number') + label(81, 16, 'Prime factors', 'start');
  body += '<line class="fig-guide" x1="0" x2="346" y1="25" y2="25"/>';
  const rows = [7, 8, 9, 10, 287, 288, 289, 290];
  const spoken = rows.map((n, index) => {
    const y = 45 + 31 * index + (index >= 4 ? 14 : 0);
    if (index === 4) body += '<line class="fig-guide" x1="0" x2="346" y1="161" y2="161"/>';
    body += label(37, y + 4, n);
    let x = 81;
    const factors = primeGroups(n).map(([p, count]) => {
      const width = 32 * count + 4;
      const cls = count > 1 ? 'fig-ball' : 'fig-guide-strong';
      body += `<rect class="${cls}" x="${x}" y="${y - 12}" width="${width}" height="24" rx="12"/>`;
      for (let i = 0; i < count; i++) body += label(x + 18 + 32 * i, y + 4, p);
      x += width + 10;
      return Array(count).fill(p).join(' times ');
    });
    return `${n} is ${factors.join(' times ')}`;
  });
  return `<svg viewBox="0 0 348 294" role="img" aria-label="Prime factors. ${spoken.join('. ')}." preserveAspectRatio="xMinYMin meet">${body}</svg>`;
}

export const arithmeticFigures = { 'arith-powerful': powerfulFigure };
