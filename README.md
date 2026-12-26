# AI Math Results

What each AI mathematics result means, in plain language and without the proof, published at
[jehlp.net/ai-math](https://jehlp.net/ai-math/). It uses the shared
[site theme](https://jehlp.net/site-theme/) and its `ai-math` mark.

The [December 2026 reading guide](REVIEW-2026-12.md) lists 25 new articles, the changes to earlier results and links to independent proof checks.

## Add a result

Append an entry to `data/results.json` and add its subjects to `lib/subjects.mjs` and write its body in `content/<slug>.html`.
The build sorts the index alphabetically by title. For closely related articles, use `readingGroups` in `lib/subjects.mjs` to suggest companions in the margin. Follow the `jehlp-math-explainer` skill in site-theme.

A body is plain paragraphs and one `ai-math-side` figure or table for the margin, in 400 to 800 words.
It uses the baseline in the skill and defines every other term at first use, in the standard words
that `tests/site.test.mjs` checks. It has no headings, proof, status, history or source list.
Link a source on the words that state the result.

Write math between `\(` and `\)` or between `\[` and `\]`. The build typesets it to native MathML with
the pinned `temml` development dependency, so the pages load no typesetter. `{{fig:name}}` inserts a
figure from `lib/figures.mjs`. A link to another result is `../<slug>/`.

```sh
npm ci
npm test
```

`npm test` rebuilds the pages first. It then checks the page form, the writing limits and each quoted
calculation in exact arithmetic. Commit the data, the body and the generated pages together.

## Publish

GitHub Pages serves `main` from the repository root. The route comes from the repository name, under
the `jehlp.net` domain of `JWKNT.github.io`. The homepage directory links to this route, and its search
crawl follows the links on the landing page.

The history before the move is in `JWKNT/JWKNT.github.io`.

On wide screens, a subject view shows the figure or table from each explanation.
The full list stays compact. Keep the example inside the single margin figure,
before its caption. The index reuses that markup during the build.
