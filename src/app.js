/*
 * app.js
 * ---------------------------------------------------------------------------
 * Loads data/bead-colors.json, applies search and filters, and renders one
 * section per finish. No framework, no build step, no dependencies.
 */
(function () {
  'use strict';

  var DATA_URL = 'data/bead-colors.json';

  var els = {
    chart: document.getElementById('chart'),
    count: document.getElementById('count'),
    query: document.getElementById('query'),
    catalogue: document.getElementById('catalogue'),
    finish: document.getElementById('finish')
  };

  var data = null;
  var state = { query: '', catalogue: '', finish: '' };

  // Codes are typed by humans: "DB 200", "db-0200" and "DB-0200" are the same
  // bead. Strip every separator and lowercase before comparing.
  function normalise(value) {
    return String(value === null || value === undefined ? '' : value)
      .toLowerCase()
      .replace(/[\s\u00a0\-_]+/g, '');
  }

  // Zero padding is display, not identity: DB-0200 and DB-200 name one bead.
  // Build a second key with every numeric run stripped of leading zeros, so a
  // half-remembered "db200" still lands.
  function looseCode(code) {
    return normalise(code).replace(/\d+/g, function (digits) {
      var trimmed = digits.replace(/^0+/, '');
      return trimmed === '' ? '0' : trimmed;
    });
  }

  function matches(record, finishId) {
    if (record.finish !== finishId) return false;
    if (state.catalogue && record.catalogue !== state.catalogue) return false;
    if (!state.query) return true;

    return normalise(record.code).indexOf(state.query) !== -1 ||
      looseCode(record.code).indexOf(state.query) !== -1 ||
      normalise(record.name).indexOf(state.query) !== -1;
  }

  function makeCard(record) {
    var card = document.createElement('article');
    card.className = 'card';
    card.setAttribute('data-finish', record.finish);

    var swatch = document.createElement('div');
    swatch.className = 'swatch';
    swatch.setAttribute('aria-hidden', 'true');
    // The code goes on the swatch itself, not the card: the palette rule sets
    // the custom properties on the matched element, and a declaration on an
    // element always beats a value inherited from its parent.
    swatch.setAttribute('data-code', record.code);
    card.appendChild(swatch);

    // The name is the link to the colour's own page; the code stays plain so
    // the card can be read and copied without leaving the page.
    var name = document.createElement('h3');
    name.className = 'name';
    var link = document.createElement('a');
    link.href = record.url;
    link.rel = 'noopener';
    link.textContent = record.name;
    name.appendChild(link);
    card.appendChild(name);

    var meta = document.createElement('p');
    meta.className = 'meta';
    meta.textContent = record.brand + ' \u00b7 ' + record.code;
    card.appendChild(meta);

    if (record.photo) {
      var badge = document.createElement('span');
      badge.className = 'badge';
      badge.textContent = 'Photo \u00b7 ' + (record.photoCredit || record.brand);
      card.appendChild(badge);
    }

    return card;
  }

  function makeSection(finish, records) {
    var section = document.createElement('section');
    section.className = 'finish-section';

    var heading = document.createElement('h2');
    heading.textContent = finish.label;
    section.appendChild(heading);

    var description = document.createElement('p');
    description.className = 'desc';
    description.textContent = finish.description;
    section.appendChild(description);

    var grid = document.createElement('div');
    grid.className = 'grid';
    for (var i = 0; i < records.length; i++) {
      grid.appendChild(makeCard(records[i]));
    }
    section.appendChild(grid);

    return section;
  }

  function render() {
    var fragment = document.createDocumentFragment();
    var shown = 0;

    for (var i = 0; i < data.finishes.length; i++) {
      var finish = data.finishes[i];
      if (state.finish && state.finish !== finish.id) continue;

      var records = data.colors.filter(function (record) {
        return matches(record, finish.id);
      });

      if (!records.length) continue;
      shown += records.length;
      fragment.appendChild(makeSection(finish, records));
    }

    els.chart.textContent = '';

    if (shown === 0) {
      var empty = document.createElement('p');
      empty.className = 'empty';
      empty.textContent = 'No colours match this combination. Widen the search or reset the filters.';
      els.chart.appendChild(empty);
    } else {
      els.chart.appendChild(fragment);
    }

    els.count.textContent = shown + ' of ' + data.meta.total + ' colours';
  }

  function fillSelects() {
    data.meta.catalogues.forEach(function (entry) {
      var option = document.createElement('option');
      option.value = entry.id;
      option.textContent = entry.id + ' (' + entry.count + ')';
      els.catalogue.appendChild(option);
    });

    data.finishes.forEach(function (entry) {
      var option = document.createElement('option');
      option.value = entry.id;
      option.textContent = entry.label + ' (' + entry.count + ')';
      els.finish.appendChild(option);
    });
  }

  function bind() {
    els.query.addEventListener('input', function () {
      state.query = normalise(els.query.value);
      render();
    });

    els.catalogue.addEventListener('change', function () {
      state.catalogue = els.catalogue.value;
      render();
    });

    els.finish.addEventListener('change', function () {
      state.finish = els.finish.value;
      render();
    });
  }

  function fail(message) {
    els.chart.textContent = '';
    var notice = document.createElement('p');
    notice.className = 'empty';
    notice.textContent = message;
    els.chart.appendChild(notice);
    els.count.textContent = '';
  }

  fetch(DATA_URL, { cache: 'no-cache' })
    .then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then(function (payload) {
      data = payload;
      fillSelects();
      bind();
      render();
    })
    .catch(function (error) {
      fail(
        'Could not load ' + DATA_URL + ' (' + error.message + '). ' +
        'Serve this folder over HTTP, for example "python3 -m http.server 8000", ' +
        'then open http://localhost:8000/.'
      );
    });
})();
