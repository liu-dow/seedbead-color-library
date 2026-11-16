/*
 * build-index.js
 * ---------------------------------------------------------------------------
 * Rebuilds the "Colour index" section of README.md from the data and the
 * generated palette sheet, so the three things a colour owns — code, page,
 * CSS value — always sit on one line.
 *
 *   node scripts/build-colors-css.js && node scripts/build-index.js
 */
'use strict';

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const data = JSON.parse(fs.readFileSync(path.join(root, 'data/bead-colors.json'), 'utf8'));
const css = fs.readFileSync(path.join(root, 'assets/bead-colors.css'), 'utf8');

const beadValue = new Map();
for (const m of css.matchAll(/\[data-code="([^"]+)"\][^{]*\{ --bead: ([^;]+); --bead-hi: ([^;]+); \}/g)) {
  beadValue.set(m[1], m[2]);
}

const missing = data.colors.filter((c) => !beadValue.has(c.code));
if (missing.length) {
  throw new Error('no css for: ' + missing.map((c) => c.code).join(', '));
}

const blocks = data.finishes.map((finish) => {
  const rows = data.colors.filter((c) => c.finish === finish.id);
  const lines = [
    '### ' + finish.label + ' (' + rows.length + ')',
    '',
    '| Code | Name | CSS `--bead` |',
    '| --- | --- | --- |',
  ];
  rows.forEach((c) => {
    lines.push('| [' + c.code + '](' + c.url + ') | ' + c.name + ' | `' + beadValue.get(c.code) + '` |');
  });
  return lines.join('\n');
});

const section = blocks.join('\n\n');

const readmePath = path.join(root, 'README.md');
const readme = fs.readFileSync(readmePath, 'utf8');

const startMatch = readme.match(/^## Colour index$/m);
if (!startMatch) throw new Error('Colour index heading not found');

const start = startMatch.index;
const afterHeading = readme.indexOf('\n## ', start + 1);
if (afterHeading === -1) throw new Error('closing heading not found');

// Keep the prose between the heading and the first table, replace the tables.
const head = readme.slice(0, start);
const body = readme.slice(start, afterHeading);
const tail = readme.slice(afterHeading);

const introEnd = body.indexOf('\n### ');
if (introEnd === -1) throw new Error('no tables to replace');
const intro = body.slice(0, introEnd + 1);

fs.writeFileSync(readmePath, head + intro + section + '\n' + tail);

console.log('rebuild: ' + blocks.length + ' tables, ' + data.colors.length + ' rows');
