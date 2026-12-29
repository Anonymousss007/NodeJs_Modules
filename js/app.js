(function () {
  const modules = window.NODE_MODULES_DATA || [];
  let activeModuleId = modules[0]?.id || 'fs';
  let activeMethodName = null;
  let iframeReady = false;
  let pendingRun = null;
  let theme = localStorage.getItem('node-mods-theme') || 'dark';
  let history = [];
  let historyIndex = -1;

  // DOM refs
  const navEl = document.getElementById('module-nav');
  const overviewEl = document.getElementById('module-overview');
  const editorEl = document.getElementById('code-editor');
  const editorStatusEl = document.getElementById('editor-status');
  const methodsHeadingEl = document.getElementById('methods-heading');
  const methodsGridEl = document.getElementById('methods-grid');
  const iframeEl = document.getElementById('output-frame');
  const splitPaneEl = document.getElementById('split-pane');
  const paneLeftEl = document.getElementById('pane-left');
  const dividerEl = document.getElementById('split-divider');
  const themeToggleEl = document.getElementById('theme-toggle');
  const themeIconEl = document.getElementById('theme-icon');
  const themeLabelEl = document.getElementById('theme-label');
  const btnPrev = document.getElementById('btn-hist-prev');
  const btnNext = document.getElementById('btn-hist-next');

  function getActiveModule() {
    return modules.find((m) => m.id === activeModuleId) || modules[0];
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function applyTheme(nextTheme) {
    theme = nextTheme === 'light' ? 'light' : 'dark';
    document.documentElement.classList.toggle('light', theme === 'light');
    document.documentElement.classList.toggle('dark', theme === 'dark');
    themeIconEl.textContent = theme === 'light' ? '🌙' : '☀️';
    themeLabelEl.textContent = theme === 'light' ? 'Dark' : 'Light';
    localStorage.setItem('node-mods-theme', theme);
    if (iframeReady && iframeEl.contentWindow) {
      iframeEl.contentWindow.postMessage({ type: 'theme', theme }, '*');
    }
  }

  function sendToIframe(payload) {
    if (!iframeReady || !iframeEl.contentWindow) {
      if (payload.type === 'run') pendingRun = payload;
      return;
    }
    iframeEl.contentWindow.postMessage(payload, '*');
  }

  function recordHistory(code) {
    if (!code.trim()) return;
    if (history[history.length - 1] !== code) {
      history.push(code);
      if (history.length > 30) history.shift();
    }
    historyIndex = history.length - 1;
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    btnPrev.disabled = historyIndex <= 0;
    btnNext.disabled = historyIndex < 0 || historyIndex >= history.length - 1;
  }

  function runCode(overrideCode) {
    const code = overrideCode !== undefined ? overrideCode : editorEl.value;
    if (overrideCode !== undefined) editorEl.value = overrideCode;
    recordHistory(code);
    editorStatusEl.textContent = 'Running...';
    sendToIframe({ type: 'run', code, moduleId: activeModuleId });
  }

  function renderNav() {
    navEl.innerHTML = modules.map((m) => `
      <button
        type="button"
        class="mod-tab ${m.id === activeModuleId ? 'active' : ''}"
        style="--mod-color: ${m.color}"
        data-mod="${m.id}"
      >
        <code>${escapeHtml(m.name)}</code>
        <span>${escapeHtml(m.title)}</span>
      </button>
    `).join('');

    navEl.querySelectorAll('.mod-tab').forEach((btn) => {
      btn.addEventListener('click', () => selectModule(btn.dataset.mod, true));
    });
  }

  function renderOverview(mod) {
    document.documentElement.style.setProperty('--mod-color', mod.color);
    overviewEl.innerHTML = `
      <div class="intro-text">
        <h1>${escapeHtml(mod.title)}</h1>
        <p>${escapeHtml(mod.tagline)}</p>
      </div>
      <div class="import-snippet">${escapeHtml(mod.cjsImport)}</div>
    `;
  }

  function renderMethods(mod) {
    methodsHeadingEl.textContent = `${mod.name} methods`;
    methodsGridEl.innerHTML = mod.methods.map((m, i) => {
      const displayName = m.name.split('(')[0].trim();
      const isActive = activeMethodName === m.name;
      return `
        <button
          type="button"
          class="method-item ${isActive ? 'active' : ''}"
          style="--mod-color: ${mod.color}"
          data-idx="${i}"
          title="${escapeHtml(m.description)}"
        >
          <span class="method-name">${escapeHtml(displayName)}</span>
          <span class="method-short">${escapeHtml(m.short)}</span>
        </button>
      `;
    }).join('');

    methodsGridEl.querySelectorAll('.method-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const m = mod.methods[Number(btn.dataset.idx)];
        if (!m) return;
        activeMethodName = m.name;
        renderMethods(mod);
        runCode(m.example);
        editorEl.focus();
      });
    });
  }

  function selectModule(modId, autoRunStarter) {
    activeModuleId = modId;
    activeMethodName = null;
    const mod = getActiveModule();
    renderNav();
    renderOverview(mod);
    renderMethods(mod);
    editorEl.value = mod.starterCode;
    if (autoRunStarter) {
      runCode(mod.starterCode);
    }
  }

  // Receive messages from the sandboxed iframe
  window.addEventListener('message', (ev) => {
    const msg = ev.data;
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'iframe-ready') {
      iframeReady = true;
      sendToIframe({ type: 'theme', theme });
      if (pendingRun) {
        const p = pendingRun;
        pendingRun = null;
        sendToIframe(p);
      } else {
        runCode(getActiveModule().starterCode);
      }
    } else if (msg.type === 'run-done') {
      if (msg.ok) {
        editorStatusEl.textContent = msg.hasServer
          ? `Done in ${msg.ms} ms · Server active in HTTP Tester`
          : `Done in ${msg.ms} ms`;
      } else {
        editorStatusEl.textContent = 'Error in code — see output';
      }
    }
  });

  // Controls
  document.getElementById('btn-run').addEventListener('click', () => runCode());
  document.getElementById('btn-clear').addEventListener('click', () => {
    sendToIframe({ type: 'clear' });
    editorStatusEl.textContent = 'Output cleared';
  });
  document.getElementById('btn-load-starter').addEventListener('click', () => {
    activeMethodName = null;
    const mod = getActiveModule();
    renderMethods(mod);
    runCode(mod.starterCode);
  });
  document.getElementById('btn-copy-code').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(editorEl.value);
      editorStatusEl.textContent = 'Copied';
    } catch {
      editorStatusEl.textContent = 'Press Ctrl+C to copy';
    }
  });

  btnPrev.addEventListener('click', () => {
    if (historyIndex > 0) {
      historyIndex--;
      editorEl.value = history[historyIndex];
      updateHistoryButtons();
    }
  });
  btnNext.addEventListener('click', () => {
    if (historyIndex < history.length - 1) {
      historyIndex++;
      editorEl.value = history[historyIndex];
      updateHistoryButtons();
    }
  });

  themeToggleEl.addEventListener('click', () => {
    applyTheme(theme === 'dark' ? 'light' : 'dark');
  });

  // Editor keyboard shortcuts
  editorEl.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      runCode();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = editorEl.selectionStart;
      const end = editorEl.selectionEnd;
      editorEl.value = editorEl.value.slice(0, start) + '  ' + editorEl.value.slice(end);
      editorEl.selectionStart = editorEl.selectionEnd = start + 2;
    }
  });

  // Draggable split-pane divider
  let isDragging = false;
  function stopDrag() {
    if (!isDragging) return;
    isDragging = false;
    dividerEl.classList.remove('dragging');
    iframeEl.style.pointerEvents = '';
  }
  dividerEl.addEventListener('pointerdown', (e) => {
    isDragging = true;
    dividerEl.classList.add('dragging');
    iframeEl.style.pointerEvents = 'none';
    dividerEl.setPointerCapture(e.pointerId);
  });
  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const rect = splitPaneEl.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    paneLeftEl.style.width = Math.max(25, Math.min(75, pct)) + '%';
  });
  window.addEventListener('pointerup', stopDrag);
  window.addEventListener('pointercancel', stopDrag);

  // Initialize
  applyTheme(theme);
  selectModule(activeModuleId, false);
  iframeEl.srcdoc = window.buildIframeRuntimeDoc(theme);
})();
