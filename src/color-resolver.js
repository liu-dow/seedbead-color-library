/*
 * color-resolver.js
 * ---------------------------------------------------------------------------
 * Turns a bead name into a swatch colour.
 *
 * The source chart shows a credited product photograph for most colours and a
 * drawn preview for the rest. This module is the stand-in for that drawn
 * preview: it reads the colour words in a bead name, maps them onto a base hue,
 * and then lets the finish decide how the surface behaves.
 *
 * It is a heuristic, not a measurement. See docs/rendering.md.
 */
(function (global) {
  'use strict';

  // Base hue / saturation / lightness per colour word. Keys are matched as
  // substrings, longest first, so "sea green" wins over "green".
  var NAMED = {
    'chartreuse': [80, 65, 50],
    'cornflower': [220, 55, 65],
    'periwinkle': [240, 55, 68],
    'turquoise': [180, 60, 55],
    'watermelon': [350, 55, 55],
    'bubblegum': [335, 60, 72],
    'pistachio': [85, 40, 70],
    'aubergine': [300, 30, 25],
    'silver grey': [210, 6, 72],
    'pearl grey': [210, 8, 80],
    'dusty pink': [345, 35, 78],
    'dusty rose': [350, 28, 68],
    'steel blue': [210, 30, 52],
    'royal blue': [225, 70, 45],
    'sea green': [165, 35, 45],
    'sky blue': [200, 65, 62],
    'old rose': [350, 25, 55],
    'amethyst': [275, 45, 55],
    'mulberry': [320, 40, 42],
    'rosewood': [10, 35, 38],
    'lavender': [265, 50, 78],
    'wisteria': [270, 40, 68],
    'seafoam': [160, 40, 75],
    'charcoal': [210, 7, 28],
    'gunmetal': [210, 10, 35],
    'espresso': [22, 40, 22],
    'flamingo': [10, 65, 68],
    'mahogany': [10, 50, 30],
    'marigold': [40, 80, 55],
    'midnight': [220, 55, 18],
    'raspberry': [340, 55, 45],
    'scarlet': [5, 75, 48],
    'saffron': [35, 80, 55],
    'mustard': [45, 65, 45],
    'caramel': [32, 50, 50],
    'chocolate': [25, 45, 28],
    'cherry': [350, 65, 45],
    'crimson': [345, 65, 42],
    'crystal': [200, 25, 92],
    'emerald': [150, 55, 35],
    'garnet': [350, 50, 32],
    'heather': [290, 20, 65],
    'pewter': [210, 8, 52],
    'salmon': [15, 65, 62],
    'tangerine': [22, 80, 55],
    'topaz': [35, 70, 55],
    'beige': [40, 30, 82],
    'blush': [350, 35, 82],
    'bronze': [30, 45, 45],
    'butter': [48, 70, 72],
    'capri': [195, 65, 48],
    'citron': [70, 60, 55],
    'cobalt': [220, 75, 42],
    'copper': [22, 55, 45],
    'coral': [12, 65, 60],
    'cream': [45, 45, 90],
    'denim': [215, 35, 48],
    'forest': [140, 40, 28],
    'gold': [45, 70, 50],
    'grape': [285, 40, 40],
    'grass': [120, 40, 42],
    'green': [130, 45, 38],
    'honey': [40, 70, 55],
    'indigo': [235, 55, 30],
    'ivory': [45, 35, 94],
    'khaki': [65, 30, 55],
    'lemon': [55, 85, 65],
    'lime': [85, 70, 55],
    'mauve': [310, 25, 62],
    'mocha': [25, 25, 45],
    'moss': [95, 30, 40],
    'navy': [215, 55, 26],
    'ochre': [35, 60, 48],
    'ocean': [205, 60, 38],
    'olive': [80, 35, 40],
    'peach': [25, 60, 72],
    'plum': [320, 30, 32],
    'rust': [15, 60, 40],
    'sage': [100, 18, 62],
    'sand': [40, 45, 78],
    'slate': [210, 14, 45],
    'smoke': [210, 6, 42],
    'spruce': [160, 30, 32],
    'tan': [32, 38, 68],
    'taupe': [30, 15, 55],
    'teal': [182, 55, 38],
    'wine': [345, 55, 28],
    'aqua': [185, 55, 60],
    'amber': [38, 75, 52],
    'berry': [335, 50, 40],
    'black': [0, 0, 9],
    'blue': [215, 65, 50],
    'brown': [25, 40, 32],
    'cocoa': [22, 38, 32],
    'grey': [210, 6, 55],
    'leaf': [110, 45, 40],
    'pink': [340, 50, 80],
    'rose': [345, 40, 62],
    'sky': [200, 70, 72],
    'violet': [285, 45, 55],
    'white': [0, 0, 98],
    'yellow': [50, 80, 60],
    'orange': [28, 80, 55],
    'purple': [285, 40, 45],
    'red': [0, 70, 45]
  };

  // Surface behaviour per finish. Saturation and lightness are a multiplier and
  // an offset applied to the base colour; alpha is the body of the glass.
  var FINISH = {
    opaque: { s: 1.0, l: 0, a: 1 },
    matte: { s: 0.82, l: 7, a: 1 },
    metallic: { s: 1.05, l: -3, a: 1 },
    luster: { s: 1.08, l: 3, a: 1 },
    transparent: { s: 0.95, l: 10, a: 0.72 }
  };

  // Words that describe the coating, not the colour. Stripped before matching,
  // so "Duracoat opaque sea green" resolves on "sea green".
  var COATING_WORDS = [
    'duracoat', 'transparent', 'opaque', 'matte', 'metallic',
    'silver lined', 'gold luster', 'luster', '24kt', 'plated', 'ab'
  ];

  var KEYS = Object.keys(NAMED).sort(function (a, b) {
    return b.length - a.length;
  });

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function stripCoating(name) {
    var text = ' ' + String(name || '').toLowerCase() + ' ';
    for (var i = 0; i < COATING_WORDS.length; i++) {
      text = text.split(' ' + COATING_WORDS[i] + ' ').join(' ');
    }
    return text.replace(/\s+/g, ' ').trim();
  }

  function lookup(text) {
    for (var i = 0; i < KEYS.length; i++) {
      if (text.indexOf(KEYS[i]) !== -1) return NAMED[KEYS[i]];
    }
    return null;
  }

  // Deterministic fallback for names with no known colour word: the same name
  // always yields the same hue, so the grid never flickers between renders.
  function fallbackHue(text) {
    var hash = 0;
    for (var i = 0; i < text.length; i++) {
      hash = (hash * 31 + text.charCodeAt(i)) % 360;
    }
    return hash;
  }

  function css(h, s, l, a) {
    var core = Math.round(h) + ', ' + Math.round(s) + '%, ' + Math.round(l) + '%';
    return a >= 1 ? 'hsl(' + core + ')' : 'hsla(' + core + ', ' + a + ')';
  }

  function resolve(name, finish) {
    var text = stripCoating(name);
    var base = lookup(text) || [fallbackHue(String(name)), 45, 55];
    var tweak = FINISH[finish] || FINISH.opaque;

    var hue = base[0];
    var sat = clamp(base[1] * tweak.s, 0, 100);
    var light = clamp(base[2] + tweak.l, 4, 97);

    // Near-white colours cannot produce a lighter highlight, so the sphere is
    // built downward instead: a shaded rim rather than a bright core. Without
    // this, every white and ivory bead renders as a flat disc.
    var highlight = light + 22 > 97 ? light - 14 : light + 22;

    return {
      base: css(hue, sat, light, tweak.a),
      light: css(hue, sat, clamp(highlight, 2, 97), Math.min(1, tweak.a + 0.25)),
      hue: hue,
      finish: FINISH[finish] ? finish : 'opaque'
    };
  }

  global.BeadColorResolver = {
    resolve: resolve,
    vocabulary: KEYS.length
  };
})(typeof window !== 'undefined' ? window : this);
