/* =====================================================================
   Text Case Converter Pro — app.js
   Live conversion between camelCase, PascalCase, snake_case, kebab-case,
   CONSTANT_CASE, Title Case, Sentence case and a URL-safe slug, driven by
   a real word-boundary tokenizer. Plus a batch (one-per-line) mode.
   Classic script (no modules). Depends on window.WUS (core.js).
   ===================================================================== */
(function () {
  'use strict';

  var WUS = window.WUS;
  var STORE_KEY = 'tcc.state';

  /* =================================================================
     TOKENIZER
     Splits arbitrary input into an array of lowercase word tokens.
     Handles: camelCase/PascalCase boundaries (incl. acronym runs like
     "HTTPServer" -> ["http","server"]), snake_case, kebab-case,
     whitespace, punctuation, and letter/digit boundaries (adjacent
     digits are split into their own token, e.g. "page2Title" ->
     ["page","2","title"]).
     ================================================================= */
  function tokenize(str) {
    if (!str) return [];
    var s = String(str);

    // 1. camelCase / PascalCase boundary: lower-or-digit followed by upper.
    s = s.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
    // 2. Acronym run followed by a new capitalized word, e.g. "HTTPServer" -> "HTTP Server".
    s = s.replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2');
    // 3. Letter/digit boundaries in both directions.
    s = s.replace(/([A-Za-z])([0-9])/g, '$1 $2');
    s = s.replace(/([0-9])([A-Za-z])/g, '$1 $2');
    // 4. Explicit separators.
    s = s.replace(/[_\-]+/g, ' ');
    // 5. Any remaining punctuation (apostrophes kept, everything else becomes a boundary).
    s = s.replace(/[^A-Za-z0-9'\s]+/g, ' ');

    var parts = s.split(/\s+/).filter(Boolean);
    return parts.map(function (t) { return t.toLowerCase(); });
  }

  function capitalize(t) {
    if (!t) return t;
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  /* =================================================================
     CONVERTERS — pure functions over a token array.
     ================================================================= */
  var CONVERTERS = {
    camel: function (tokens) {
      return tokens.map(function (t, i) { return i === 0 ? t : capitalize(t); }).join('');
    },
    pascal: function (tokens) {
      return tokens.map(capitalize).join('');
    },
    snake: function (tokens) {
      return tokens.join('_');
    },
    kebab: function (tokens) {
      return tokens.join('-');
    },
    constant: function (tokens) {
      return tokens.map(function (t) { return t.toUpperCase(); }).join('_');
    },
    title: function (tokens) {
      return tokens.map(capitalize).join(' ');
    },
    sentence: function (tokens) {
      if (!tokens.length) return '';
      var s = tokens.join(' ');
      return s.charAt(0).toUpperCase() + s.slice(1);
    },
    slug: function (tokens) {
      var s = tokens.join('-').toLowerCase();
      s = s.replace(/[^a-z0-9-]/g, '');
      s = s.replace(/-+/g, '-').replace(/^-+|-+$/g, '');
      return s;
    }
  };

  var CASES = [
    { key: 'camel',    label: 'camelCase' },
    { key: 'pascal',   label: 'PascalCase' },
    { key: 'snake',    label: 'snake_case' },
    { key: 'kebab',    label: 'kebab-case' },
    { key: 'constant', label: 'CONSTANT_CASE' },
    { key: 'title',    label: 'Title Case' },
    { key: 'sentence', label: 'Sentence case' },
    { key: 'slug',     label: 'Slug' }
  ];

  /* ----------------------------- DOM refs ---------------------------- */
  var input        = document.getElementById('input');
  var inputStats    = document.getElementById('inputStats');
  var resultsGrid   = document.getElementById('resultsGrid');
  var statusBadge   = document.getElementById('statusBadge');
  var statusText    = document.getElementById('statusText');
  var btnClear      = document.getElementById('btnClear');
  var btnSample     = document.getElementById('btnSample');

  var batchToggle   = document.getElementById('batchToggle');
  var batchBody     = document.getElementById('batchBody');
  var batchCase     = document.getElementById('batchCase');
  var batchInput    = document.getElementById('batchInput');
  var batchOutput   = document.getElementById('batchOutput');
  var btnBatchCopy  = document.getElementById('btnBatchCopy');
  var btnBatchDownload = document.getElementById('btnBatchDownload');

  /* =================================================================
     RESULTS GRID
     ================================================================= */
  function buildResultsGrid() {
    var html = '';
    CASES.forEach(function (c) {
      html +=
        '<div class="panel result-card">' +
          '<div class="result-card-head">' +
            '<span class="result-card-label">' + WUS.escapeHtml(c.label) + '</span>' +
            '<button class="btn btn--icon btn--ghost" data-copy="' + c.key + '" title="Copy ' + WUS.escapeHtml(c.label) + '" aria-label="Copy ' + WUS.escapeHtml(c.label) + '">' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>' +
            '</button>' +
          '</div>' +
          '<p class="result-card-value mono" id="result-' + c.key + '"></p>' +
        '</div>';
    });
    resultsGrid.innerHTML = html;

    resultsGrid.querySelectorAll('[data-copy]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-copy');
        var value = lastResults[key] || '';
        if (!value) { WUS.toast('Nothing to copy yet', 'error'); return; }
        WUS.copy(value, CASES.filter(function (c) { return c.key === key; })[0].label + ' copied');
      });
    });
  }

  var lastResults = {};

  function updateResults() {
    var tokens = tokenize(input.value);
    var hasTokens = tokens.length > 0;
    CASES.forEach(function (c) {
      var value = hasTokens ? CONVERTERS[c.key](tokens) : '';
      lastResults[c.key] = value;
      var el = document.getElementById('result-' + c.key);
      if (el) el.textContent = value;
    });
    updateStatus(tokens);
  }

  function updateStatus(tokens) {
    var len = input.value.length;
    inputStats.textContent = len.toLocaleString() + (len === 1 ? ' char' : ' chars');
    if (!len) {
      statusBadge.classList.remove('is-valid');
      statusText.textContent = 'Ready';
    } else {
      statusBadge.classList.add('is-valid');
      statusText.textContent = tokens.length + (tokens.length === 1 ? ' word' : ' words');
    }
  }

  var updateResultsDebounced = WUS.debounce(updateResults, 120);

  /* =================================================================
     BATCH MODE
     ================================================================= */
  function updateBatch() {
    if (batchBody.hidden) return;
    var caseKey = batchCase.value;
    var lines = batchInput.value.split(/\r\n|\r|\n/);
    var out = lines.map(function (line) {
      if (!line.trim()) return '';
      var tokens = tokenize(line);
      return tokens.length ? CONVERTERS[caseKey](tokens) : '';
    });
    batchOutput.value = out.join('\n');
    persist();
  }
  var updateBatchDebounced = WUS.debounce(updateBatch, 120);

  function toggleBatch() {
    batchBody.hidden = !batchToggle.checked;
    if (!batchBody.hidden) updateBatch();
    persist();
  }

  function copyBatch() {
    if (!batchOutput.value) { WUS.toast('Nothing to copy yet', 'error'); return; }
    WUS.copy(batchOutput.value, 'Batch result copied');
  }

  function downloadBatch() {
    if (!batchOutput.value) { WUS.toast('Nothing to download', 'error'); return; }
    WUS.download('batch-case-output.txt', batchOutput.value, 'text/plain;charset=utf-8');
    WUS.toast('Downloaded batch-case-output.txt');
  }

  /* ----------------------------- Clear / sample ----------------------------- */
  function clearAll() {
    input.value = '';
    updateResults();
    persist();
    input.focus();
  }

  var SAMPLE = 'my_HTTPServer2 Config-Value already-kebab_mixedCase';

  function loadSample() {
    input.value = SAMPLE;
    updateResults();
    persist();
    WUS.toast('Sample loaded');
  }

  /* =================================================================
     PERSISTENCE
     ================================================================= */
  function persist() {
    WUS.store.set(STORE_KEY, {
      input: input.value,
      batchOn: batchToggle.checked,
      batchCase: batchCase.value,
      batchInput: batchInput.value
    });
  }

  function restore() {
    var saved = WUS.store.get(STORE_KEY, null);
    if (!saved) return;
    if (typeof saved.input === 'string') input.value = saved.input;
    if (typeof saved.batchInput === 'string') batchInput.value = saved.batchInput;
    if (saved.batchCase) batchCase.value = saved.batchCase;
    batchToggle.checked = !!saved.batchOn;
    batchBody.hidden = !batchToggle.checked;
  }

  /* =================================================================
     SHORTCUTS HELP MODAL
     ================================================================= */
  var helpBackdrop = document.getElementById('helpBackdrop');
  var helpClose    = document.getElementById('helpClose');
  var shortcutRows = document.getElementById('shortcutRows');

  var SHORTCUTS = [
    { keys: ['mod', 'K'], desc: 'Clear input' },
    { keys: ['?'], desc: 'Show this help' },
    { keys: ['Esc'], desc: 'Close dialog' }
  ];

  function buildShortcutTable() {
    var html = '';
    SHORTCUTS.forEach(function (s) {
      var kbds = s.keys.map(function (k) { return '<kbd>' + WUS.escapeHtml(k) + '</kbd>'; }).join('');
      html += '<tr><td>' + WUS.escapeHtml(s.desc) + '</td><td>' + kbds + '</td></tr>';
    });
    shortcutRows.innerHTML = html;
  }

  function openHelp() { helpBackdrop.hidden = false; helpClose.focus(); }
  function closeHelp() { helpBackdrop.hidden = true; }

  helpClose.addEventListener('click', closeHelp);
  helpBackdrop.addEventListener('click', function (e) {
    if (e.target === helpBackdrop) closeHelp();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !helpBackdrop.hidden) closeHelp();
  });

  var helpBtns = document.querySelectorAll('[data-shortcut-help]');
  for (var i = 0; i < helpBtns.length; i++) helpBtns[i].addEventListener('click', openHelp);

  /* =================================================================
     WIRING
     ================================================================= */
  buildResultsGrid();

  input.addEventListener('input', function () {
    updateResultsDebounced();
    persist();
  });

  btnClear.addEventListener('click', clearAll);
  btnSample.addEventListener('click', loadSample);

  batchToggle.addEventListener('change', toggleBatch);
  batchCase.addEventListener('change', function () { updateBatch(); });
  batchInput.addEventListener('input', function () { updateBatchDebounced(); });
  btnBatchCopy.addEventListener('click', copyBatch);
  btnBatchDownload.addEventListener('click', downloadBatch);

  WUS.registerShortcut('mod+k', function () { clearAll(); }, 'Clear input');
  WUS.registerShortcut('?', function () { openHelp(); }, 'Show shortcuts');

  /* =================================================================
     INIT
     ================================================================= */
  buildShortcutTable();
  restore();
  updateResults();
  if (!batchBody.hidden) updateBatch();
})();
