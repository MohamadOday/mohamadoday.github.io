(function () {
  'use strict';

  /* ========================================================================
     Artifact Inspector Data (strictly factual, grounded in real repos/code)
     ======================================================================== */
  var ARTIFACTS = {
    iris: {
      kind: 'Public · Android',
      defaultNote: 'Zero network permissions declared in the manifest — all media stays local',
      lines: [
        { addr: '0x00', key: 'package', val: 'com.iris.gallery', note: 'Published on F-Droid, IzzyOnDroid, Obtainium, and GitHub Releases' },
        { addr: '0x04', key: 'version', val: 'v0.9.9 (API 26+)', note: 'Supports Android 8.0 and newer with signed reproducible releases' },
        { addr: '0x08', key: 'ui_stack', val: 'Kotlin · Compose · M3', note: 'Built with Jetpack Compose and Material You 3 dynamic theming' },
        { addr: '0x0c', key: 'uses_perm', val: 'INTERNET: none', highlight: true, note: 'Zero network permissions — 100% offline by architecture, not policy' },
        { addr: '0x10', key: 'modules', val: 'timeline · editor · lock', note: 'Local media timeline, album grids, built-in photo editor, and app lock' },
        { addr: '0x14', key: 'license', val: 'Apache-2.0 · 179 stars', note: 'Open-source repository maintained at github.com/MohamadOday/iris-gallery' }
      ],
      specs: [
        { label: 'Network', value: '0 permissions' },
        { label: 'Release', value: 'v0.9.9' },
        { label: 'Distribution', value: 'F-Droid' }
      ]
    },
    cyber: {
      kind: 'Private · Windows',
      defaultNote: 'Five desktop widgets hosted inside one low-priority Win32/WPF process',
      lines: [
        { addr: '0x00', key: 'host_proc', val: 'CyberSuiteUnifiedHost', note: 'Single-instance mutex host running at BelowNormal process priority' },
        { addr: '0x04', key: 'shell_bind', val: 'SHELLDLL_DefView', highlight: true, note: 'Binds directly behind desktop icons via User32 EnumWindows and SetWindowPos' },
        { addr: '0x08', key: 'render', val: 'RenderMode.SoftwareOnly', note: 'Software rendering avoids GPU VRAM overhead alongside full-screen apps' },
        { addr: '0x0c', key: 'widgets', val: 'clock · music · weather', note: 'Unified modules for Clock, Music, Weather, Hardware Stats, and Welcome' },
        { addr: '0x10', key: 'memory', val: 'SetProcessWorkingSetSize', note: 'Trims unused WPF startup pages after 5s and every 15m when covered' },
        { addr: '0x14', key: 'stack', val: 'C# · WPF · Win32 P/Invoke', note: 'Private local desktop build installed on Windows with tray controls' }
      ],
      specs: [
        { label: 'Processes', value: '1 unified host' },
        { label: 'Modules', value: '5 widgets' },
        { label: 'Status', value: 'Private local' }
      ]
    },
    audit: {
      kind: 'Private · Security',
      defaultNote: 'Defensive Dart AOT inspection locating client-side branch gates in arm64',
      lines: [
        { addr: '0x00', key: 'target', val: 'lib/arm64-v8a/libapp.so', note: 'Compiled Flutter Dart AOT snapshot extracted from audited Android builds' },
        { addr: '0x04', key: 'pipeline', val: 'blutter -> gate_sites.json', note: 'Matches exact Dart SDK version and generates symbol-mapped disassembly' },
        { addr: '0x08', key: 'opcodes', val: 'cbz / cbnz / tbz / tbnz', highlight: true, note: 'Locates conditional branch instructions guarding client-side checks' },
        { addr: '0x0c', key: 'scope', val: 'web · mobile · systems', note: 'Pre-release pentesting across web apps, APIs, and Android binaries' },
        { addr: '0x10', key: 'tooling', val: 'Smali · Frida · Python', note: 'Bytecode inspection, SSL pinning audits, and root-detection analysis' },
        { addr: '0x14', key: 'mode', val: 'Pre-release validation', note: 'Findings verified before public launch so issues are fixed at the source' }
      ],
      specs: [
        { label: 'Arch', value: 'arm64-v8a' },
        { label: 'Focus', value: 'Pre-release' },
        { label: 'Tooling', value: 'Blutter · Frida' }
      ]
    }
  };

  /* ========================================================================
     Theme Toggle
     ======================================================================== */
  var root = document.documentElement;
  var themeToggle = document.getElementById('themeToggle');

  function setTheme(next) {
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('bn3di-theme', next); } catch (e) {}
  }

  function toggleTheme() {
    var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    setTheme(current === 'dark' ? 'light' : 'dark');
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }

  /* ========================================================================
     Mobile Menu
     ======================================================================== */
  var menuToggle = document.getElementById('menuToggle');
  var mobileMenu = document.getElementById('mobileMenu');

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      var expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mobileMenu.hidden = expanded;
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileMenu.hidden = true;
      });
    });
  }

  /* ========================================================================
     Artifact Inspector Rendering & Interaction
     ======================================================================== */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.inspector-tab'));
  var linesHost = document.getElementById('inspectorLines');
  var specsHost = document.getElementById('inspectorSpecs');
  var kindEl = document.getElementById('inspectorKind');
  var noteTextEl = document.getElementById('inspectorNoteText');
  var panelEl = document.getElementById('inspectorPanel');

  function renderArtifact(key) {
    var data = ARTIFACTS[key];
    if (!data || !linesHost || !specsHost) return;

    tabs.forEach(function (tab) {
      var active = tab.getAttribute('data-artifact') === key;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      if (active && panelEl) {
        panelEl.setAttribute('aria-labelledby', tab.id);
      }
    });

    if (kindEl) kindEl.textContent = data.kind;
    if (noteTextEl) noteTextEl.textContent = data.defaultNote;

    linesHost.innerHTML = '';
    data.lines.forEach(function (item, idx) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'insp-line' + (item.highlight ? ' is-highlight' : '') + (item.highlight ? ' is-selected' : '');
      btn.setAttribute('data-index', String(idx));

      var addr = document.createElement('span');
      addr.className = 'insp-addr';
      addr.textContent = item.addr;

      var keySpan = document.createElement('span');
      keySpan.className = 'insp-key';
      keySpan.textContent = item.key;

      var valSpan = document.createElement('span');
      valSpan.className = 'insp-val';
      valSpan.textContent = item.val;

      btn.appendChild(addr);
      btn.appendChild(keySpan);
      btn.appendChild(valSpan);

      btn.addEventListener('click', function () {
        linesHost.querySelectorAll('.insp-line').forEach(function (el) {
          el.classList.remove('is-selected');
        });
        btn.classList.add('is-selected');
        if (noteTextEl) noteTextEl.textContent = item.note;
      });

      linesHost.appendChild(btn);
    });

    specsHost.innerHTML = '';
    data.specs.forEach(function (spec) {
      var cell = document.createElement('div');
      cell.className = 'spec-cell';

      var label = document.createElement('span');
      label.className = 'spec-cell-label';
      label.textContent = spec.label;

      var val = document.createElement('span');
      val.className = 'spec-cell-value';
      val.textContent = spec.value;

      cell.appendChild(label);
      cell.appendChild(val);
      specsHost.appendChild(cell);
    });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      renderArtifact(tab.getAttribute('data-artifact'));
    });
  });

  renderArtifact('iris');

  /* ========================================================================
     Keyboard Shortcuts: T (theme), 1/2/3 (inspector artifacts)
     ======================================================================== */
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable)) {
      return;
    }

    var k = e.key.toLowerCase();
    if (k === 't') {
      toggleTheme();
    } else if (k === '1') {
      renderArtifact('iris');
    } else if (k === '2') {
      renderArtifact('cyber');
    } else if (k === '3') {
      renderArtifact('audit');
    }
  });

  /* ========================================================================
     Work Ledger Filtering & Row Accordion
     ======================================================================== */
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.seg-btn'));
  var ledgerItems = Array.prototype.slice.call(document.querySelectorAll('.ledger-item'));

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
      });

      ledgerItems.forEach(function (item) {
        var cats = (item.getAttribute('data-categories') || '').split(/\s+/);
        var match = filter === 'all' || cats.indexOf(filter) !== -1;
        item.classList.toggle('is-hidden', !match);
      });
    });
  });

  ledgerItems.forEach(function (item) {
    var row = item.querySelector('.ledger-row');
    var detail = item.querySelector('.ledger-detail');
    if (!row || !detail) return;

    row.addEventListener('click', function () {
      var expanded = row.getAttribute('aria-expanded') === 'true';
      row.setAttribute('aria-expanded', String(!expanded));
      detail.hidden = expanded;
    });
  });

  /* ========================================================================
     Copy Telegram Handle
     ======================================================================== */
  var copyBtn = document.getElementById('copyHandle');
  var copyLabel = document.getElementById('copyLabel');

  if (copyBtn && copyLabel) {
    var resetTimer = null;
    copyBtn.addEventListener('click', function () {
      var value = copyBtn.getAttribute('data-copy') || '@bn3di';
      var done = function () {
        copyLabel.textContent = 'Copied @bn3di';
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          copyLabel.textContent = 'Copy handle';
        }, 1800);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done).catch(done);
      } else {
        done();
      }
    });
  }
})();
