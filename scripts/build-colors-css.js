/*
 * build-colors-css.js
 * ---------------------------------------------------------------------------
 * Generates assets/bead-colors.css from data/bead-colors.json.
 *
 * The palette comes from src/color-resolver.js, the same module the demo used to
 * call at runtime. Generating a stylesheet instead means the colour of a bead is
 * available in plain CSS, keyed by its code, with no JavaScript execution.
 *
 *   node scripts/build-colors-css.js          # write the stylesheet
 *   node scripts/build-colors-css.js --check   # fail if it is out of date
 */
'use strict';

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const dataPath = path.join(root, 'data/bead-colors.json');
const outPath = path.join(root, 'assets/bead-colors.css');

global.window = global;
require(path.join(root, 'src/color-resolver.js'));
const resolver = global.BeadColorResolver;

const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

function selectorFor(record) {
  // The attribute selector is what the renderer uses; the class is for people
  // dropping a bead into their own markup.
  return '[data-code="' + record.code + '"], .bead-' + record.code;
}

function rule(record) {
  const tone = resolver.resolve(record.name, record.finish);
  return (
    selectorFor(record) +
    ' { --bead: ' + tone.base + '; --bead-hi: ' + tone.light + '; }'
  );
}

const parts = [
  '/* ---------------------------------------------------------------------------',
  '   Bead Colour Library — palette sheet',
  '',
  '   Generated from data/bead-colors.json and src/color-resolver.js.',
  '   Do not edit by hand; run `node scripts/build-colors-css.js` instead.',
  '',
  '   ' + data.colors.length + ' colours. Each rule sets two custom properties:',
  '     --bead      base colour, carrying alpha for transparent glass',
  '     --bead-hi   highlight used by the radial gradient',
  '',
  '   Use by code, either on an element or as a class:',
  '     <span data-code="DB-0010"></span>',
  '     <span class="bead-DB-0010"></span>',
  '',
  '   These are approximations synthesised from colour names, not measurements.',
  '   --------------------------------------------------------------------------- */',
  '',
];

let expected = data.colors.length;
let written = 0;

data.finishes.forEach((finish) => {
  const rows = data.colors.filter((c) => c.finish === finish.id);
  parts.push('/* ' + finish.label + ' — ' + rows.length + ' */');
  rows.forEach((record) => {
    parts.push(rule(record));
    written++;
  });
  parts.push('');
});

if (written !== expected) {
  throw new Error('wrote ' + written + ' rules for ' + expected + ' records');
}

const css = parts.join('\n');

if (process.argv.includes('--check')) {
  const current = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8') : '';
  if (current !== css) {
    console.error('assets/bead-colors.css is out of date — regenerate it');
    process.exit(1);
  }
  console.log('in sync:', written, 'rules');
} else {
  fs.writeFileSync(outPath, css);
  console.log('wrote', written, 'rules to assets/bead-colors.css');
  console.log('size:', (css.length / 1024).toFixed(1) + ' KB');
}
