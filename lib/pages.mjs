import { subjects, bySlug, readingGroups } from './subjects.mjs';
import temml from 'temml';
import { figures } from './figures.mjs';

// One plain page for each AI mathematics result, with no proof. data/results.json holds the
// titles and metadata. content/<slug>.html holds each body: plain paragraphs, TeX between \( \)
// and \[ \], one margin figure. The build writes the pages to the repository root.
export const ROOT = 'https://jehlp.net/ai-math/';
const THEME = 'https://jehlp.net/site-theme/v2/';
const THEME_VERSION = '20261009-reading-folio';
const COMPONENT_VERSION = '20261105-math3';
const ASSET_VERSION = '20261226-companions';
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RESULT_LINK = /^\.\.\/([^/]+)\/$/;

const escapeHtml = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

// Bodies are HTML, so TeX in them escapes <, > and &. Temml needs the plain characters.
const plainTex = tex => tex.trim().replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&');
const inlineMath = tex => temml.renderToString(plainTex(tex), { displayMode: false, throwOnError: true, annotate: false });
const displayMath = tex => `<div class="ui-equation" data-scroll-region data-scroll-noun="of the formula" aria-label="Formula">${temml.renderToString(plainTex(tex), { displayMode: true, throwOnError: true, annotate: false })}</div>`;
// Browsers can break a line between a formula and the punctuation after it, so hold them together.
export const typesetMath = html => String(html)
  .replace(/\\\[([\s\S]+?)\\\]/g, (_, tex) => displayMath(tex))
  .replace(/\\\(([\s\S]+?)\\\)/g, (_, tex) => inlineMath(tex))
  .replace(/(<math>(?:(?!<\/math>)[\s\S])*<\/math>)([,.:)]+)/g, '<span class="ai-math-nobreak">$1$2</span>');

// Wrenfold Text and the interface fonts have no double-struck letters.
export const mathChars = text => escapeHtml(text).replace(/[ℤℚℝℂ]/g, char => `<span class="ui-math-char">${char}</span>`);

export function validateAiMath(results, bodies) {
  if (!Array.isArray(results) || !results.length) throw new Error('Add at least one result');
  const slugs = new Set();
  for (const result of results) {
    if (!SLUG.test(result?.slug ?? '') || slugs.has(result.slug)) throw new Error(`Invalid or repeated slug: ${result?.slug}`);
    slugs.add(result.slug);
    for (const key of ['title', 'description']) if (typeof result[key] !== 'string' || !result[key].trim()) throw new Error(`Invalid ${key}: ${result.slug}`);
    const body = bodies[result.slug];
    if (typeof body !== 'string') throw new Error(`Missing body: ${result.slug}`);
    if (/<h[1-6][ >]/.test(body)) throw new Error(`${result.slug} has a heading. An explainer is plain paragraphs under its title.`);
    if ((body.match(/class="ai-math-side"/g) || []).length !== 1) throw new Error(`${result.slug} needs exactly one margin figure`);
    for (const [, name] of body.matchAll(/\{\{fig:([\w-]+)\}\}/g)) if (!Object.hasOwn(figures, name)) throw new Error(`Unknown figure in ${result.slug}: ${name}`);
    const leftover = body.replace(/\{\{fig:[\w-]+\}\}/g, '').match(/\{\{[^}]*\}\}/);
    if (leftover) throw new Error(`Unknown directive in ${result.slug}: ${leftover[0]}`);
    for (const [, href] of body.matchAll(/href="(\.[^"]*)"/g)) {
      const target = href.match(RESULT_LINK)?.[1];
      if (!results.some(other => other.slug === target)) throw new Error(`Broken link in ${result.slug}: ${href}`);
    }
  }
}

function frame({ canonical, title, ogTitle, description, assets, body }) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="${escapeHtml(description)}">
    <meta property="og:type" content="article">
    <meta property="og:title" content="${escapeHtml(ogTitle)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:site_name" content="jehlp.net">
    <meta property="og:image" content="https://jehlp.net/site-theme/v2/cards/ai-math.png">
    <meta property="og:image:width" content="600">
    <meta property="og:image:height" content="600">
    <meta property="og:image:alt" content="The AI Math Results symbol">
    <meta name="twitter:card" content="summary">
    <meta name="theme-color" content="#fbfaf7">
    <link rel="canonical" href="${canonical}">
    <title>${escapeHtml(title)} · jehlp.net</title>
    <link rel="icon" href="${THEME}favicons/ai-math.png" type="image/png">
    <script src="${THEME}theme.js?v=${THEME_VERSION}"></script>
    <link rel="stylesheet" href="${THEME}base.css?v=${THEME_VERSION}">
    <link rel="stylesheet" href="${THEME}components.css?v=${COMPONENT_VERSION}">
    <link rel="stylesheet" href="${assets}styles.css?v=${ASSET_VERSION}">
    <script src="${THEME}components.js?v=${COMPONENT_VERSION}" defer></script>
  </head>
  <body data-site-tone="blue">
${body}
  </body>
</html>
`;
}

const UTILITIES = '<span class="site-utility-pair"><a class="site-home" href="https://jehlp.net/" aria-label="Home — jehlp.net" title="Home — jehlp.net"><span aria-hidden="true">✳</span></a><button class="theme-toggle" type="button" data-theme-toggle aria-label="Use dark theme" aria-pressed="false">◐</button></span>';
const MARK = `<img class="site-mark" src="${THEME}marks/ai-math.png" width="32" height="32" alt="">`;

function expandFigures(body) {
  return body.trim().replace(/\{\{fig:([\w-]+)\}\}/g, (_, name) => figures[name]());
}

// A subject view uses the same drawing or table as its explanation. No second
// collection of diagrams, labels or mathematical values to keep in sync.
function preview(body) {
  const source = body.match(/<figure class="ai-math-side">([\s\S]*?)<\/figure>/)[1];
  const example = source.split('<figcaption>')[0].replace(' data-scroll-region', '');
  return `<div class="result-example" aria-hidden="true">${typesetMath(expandFigures(example))}</div>`;
}

export function renderLanding(results, bodies) {
  // Read down each column. Keep the source order for the build and search corpus.
  const byTitle = new Intl.Collator('en', { sensitivity: 'base' });
  const ordered = [...results].sort((a, b) => byTitle.compare(a.title, b.title));
  const filters = subjects.map(([name, path]) => `        <label><input class="sr-only" type="radio" name="subject" value="${name}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>${name}<span class="sr-only"> (${ordered.filter(r => bySlug[r.slug]?.includes(name)).length})</span></label>`).join('\n');
  const symbols = new Map(subjects);
  const rows = ordered.map(result => {
    const topics = bySlug[result.slug] ?? [];
    const symbol = symbols.get(topics[0]);
    const mark = symbol ? `<svg class="result-mark" viewBox="0 0 24 24" aria-hidden="true"><path d="${symbol}"/></svg>` : '';
    return `        <li data-subjects="${topics.join('|')}"><a class="ai-math-result" href="${result.slug}/">${mark}<span>${mathChars(result.title)}<span class="result-summary">${mathChars(result.description)}</span></span><span class="ui-link-arrow" aria-hidden="true"></span></a>${preview(bodies[result.slug])}</li>`;
  }).join('\n');
  return frame({
    canonical: ROOT,
    title: 'AI Math Results',
    ogTitle: 'AI Math Results',
    description: 'What each AI mathematics result means, in plain language, without the proof.',
    assets: 'assets/',
    body: `    <a class="skip-link" href="#results">Skip to the results</a>
    <header class="site-header site-header--identity">
      <div class="site-brand">${MARK}<h1 class="site-title">AI Math Results</h1></div>
      <nav aria-label="Site links">${UTILITIES}</nav>
    </header>
    <main id="results" class="ai-math-shell" tabindex="-1">
      <fieldset class="subject-filter"><legend class="sr-only">Filter by subject</legend>
        <label><input class="sr-only" type="radio" name="subject" value="" checked>All ${ordered.length}</label>
${filters}
        <label class="show-summaries"><input type="checkbox">Show summaries</label>
      </fieldset>
      <ul class="ai-math-list">
${rows}
      </ul>
    </main>`,
  });
}

// Prefer results about the same problem or family of examples. Fill any
// open places in index order, wrapping at the last title.
function moreInSubject(result, results) {
  const subject = bySlug[result.slug]?.[0];
  if (!subject) return '';
  const peers = results.filter(r => bySlug[r.slug]?.includes(subject))
    .sort((a, b) => a.title.localeCompare(b.title, 'en', { sensitivity: 'base' }));
  const index = peers.findIndex(r => r.slug === result.slug);
  const related = new Set(readingGroups.filter(group => group.includes(result.slug)).flat());
  const next = [...peers.slice(index + 1), ...peers.slice(0, index)]
    .sort((a, b) => Number(related.has(b.slug)) - Number(related.has(a.slug)))
    .slice(0, 3);
  if (!next.length) return '';
  const [, path] = subjects.find(([name]) => name === subject);
  const title = `More in ${subject.toLowerCase()}`;
  const links = next.map(r => `<a href="../${r.slug}/"><span><span class="companion-title">${mathChars(r.title)}</span><span class="companion-summary">${mathChars(r.description)}</span></span><span class="ui-link-arrow" aria-hidden="true"></span></a>`).join('\n');
  return `<nav class="ai-math-more" data-pagefind-ignore aria-label="${title}">
    <strong><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>${title}</strong>
    ${links}
  </nav>`;
}

export function renderExplainer(result, body, results = []) {
  const expanded = expandFigures(body).replace(/<figure class="ai-math-side">[\s\S]*?<\/figure>/,
    figure => `<div class="ai-math-margin">${figure}\n${moreInSubject(result, results)}</div>`);
  return frame({
    canonical: `${ROOT}${result.slug}/`,
    title: `${result.title} · AI Math Results`,
    ogTitle: result.title,
    description: result.description,
    assets: '../assets/',
    body: `    <a class="skip-link" href="#explainer">Skip to the explanation</a>
    <header class="site-header site-header--identity">
      <div class="site-brand">${MARK}<span class="site-title">AI Math Results</span></div>
      <nav aria-label="Site links"><a href="../">All results</a>${UTILITIES}</nav>
    </header>
    <main id="explainer" class="ai-math-shell" tabindex="-1">
      <article class="prose ai-math-article">
        <h1>${mathChars(result.title)}</h1>
${typesetMath(expanded)}
      </article>
    </main>`,
  });
}

// Returns [relative path, html] for every page, in reading order.
export function renderAiMath(results, bodies) {
  validateAiMath(results, bodies);
  return [['index.html', renderLanding(results, bodies)], ...results.map(result => [`${result.slug}/index.html`, renderExplainer(result, bodies[result.slug], results)])];
}
