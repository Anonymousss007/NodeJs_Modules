/**
 * Builds the standalone HTML/CSS/JS document loaded inside the right-hand
 * sandboxed <iframe>. Runs real interactive simulations of fs, path, os,
 * http, and events and exchanges messages with the parent window via postMessage.
 */
window.buildIframeRuntimeDoc = function buildIframeRuntimeDoc(initialTheme) {
  const themeClass = initialTheme === 'light' ? 'light' : 'dark';
  return `<!DOCTYPE html>
<html lang="en" class="${themeClass}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Node.js Sandbox Output</title>
<style>
  :root {
    --bg: #0f172a;
    --panel: #111827;
    --surface: #1e293b;
    --border: #263246;
    --text: #e2e8f0;
    --muted: #94a3b8;
    --accent: #38bdf8;
    --ok: #34d399;
    --warn: #fbbf24;
    --err: #fb7185;
    --http: #a78bfa;
    --mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
    --sans: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  }
  html.light {
    --bg: #f8fafc;
    --panel: #ffffff;
    --surface: #f1f5f9;
    --border: #dbe3ee;
    --text: #0f172a;
    --muted: #475569;
    --accent: #0284c7;
    --ok: #059669;
    --warn: #d97706;
    --err: #e11d48;
    --http: #7c3aed;
  }
  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    height: 100%;
    background: var(--bg);
    color: var(--text);
    font-family: var(--sans);
    font-size: 13px;
    overflow: hidden;
  }
  .shell {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  .tabs {
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 6px 8px;
    background: var(--panel);
    border-bottom: 1px solid var(--border);
    flex-shrink: 0;
    overflow-x: auto;
  }
  .tab {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    border-radius: 6px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--muted);
    font: 600 12px var(--sans);
    cursor: pointer;
    white-space: nowrap;
  }
  .tab:hover { color: var(--text); background: var(--surface); }
  .tab.active {
    color: var(--text);
    background: var(--surface);
    border-color: var(--border);
  }
  .badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 18px;
    height: 16px;
    padding: 0 5px;
    border-radius: 999px;
    font: 700 10px var(--mono);
    background: rgba(56, 189, 248, 0.16);
    color: var(--accent);
  }
  .badge.ok { background: rgba(52, 211, 153, 0.18); color: var(--ok); }
  .badge.http { background: rgba(167, 139, 250, 0.2); color: var(--http); }
  .badge.err { background: rgba(251, 113, 133, 0.2); color: var(--err); }
  .meta {
    margin-left: auto;
    font: 500 11px var(--mono);
    color: var(--muted);
    white-space: nowrap;
    padding-left: 8px;
  }
  .views {
    flex: 1;
    min-height: 0;
    position: relative;
  }
  .view {
    display: none;
    height: 100%;
    overflow: auto;
    padding: 12px;
  }
  .view.active { display: block; }
  .view.flex-active.active { display: flex; flex-direction: column; gap: 10px; }

  /* Console entries */
  .entry {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    padding: 7px 10px;
    margin-bottom: 6px;
    border-radius: 8px;
    background: var(--panel);
    border: 1px solid var(--border);
    font-family: var(--mono);
    font-size: 12.5px;
    line-height: 1.5;
    word-break: break-word;
  }
  .entry .tag {
    flex-shrink: 0;
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    padding: 2px 6px;
    border-radius: 4px;
    margin-top: 1px;
    background: var(--surface);
    color: var(--muted);
  }
  .entry.return { border-left: 3px solid var(--accent); }
  .entry.return .tag { color: var(--accent); background: rgba(56, 189, 248, 0.14); }
  .entry.log { border-left: 3px solid var(--ok); }
  .entry.log .tag { color: var(--ok); background: rgba(52, 211, 153, 0.14); }
  .entry.warn { border-left: 3px solid var(--warn); }
  .entry.warn .tag { color: var(--warn); background: rgba(251, 191, 36, 0.14); }
  .entry.error { border-left: 3px solid var(--err); }
  .entry.error .tag { color: var(--err); background: rgba(251, 113, 133, 0.14); }
  .entry.info { border-left: 3px solid var(--http); }
  .entry.info .tag { color: var(--http); background: rgba(167, 139, 250, 0.14); }
  .entry pre {
    margin: 0;
    white-space: pre-wrap;
    font-family: var(--mono);
    flex: 1;
    min-width: 0;
  }
  .entry table {
    border-collapse: collapse;
    width: 100%;
    font-size: 11.5px;
  }
  .entry th, .entry td {
    border: 1px solid var(--border);
    padding: 4px 8px;
    text-align: left;
  }
  .entry th { background: var(--surface); color: var(--accent); }

  .empty {
    color: var(--muted);
    padding: 26px 16px;
    text-align: center;
    border: 1px dashed var(--border);
    border-radius: 10px;
    line-height: 1.6;
  }
  .empty strong { color: var(--text); }

  /* HTTP tester */
  .http-bar {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    background: var(--panel);
    padding: 8px;
    border: 1px solid var(--border);
    border-radius: 8px;
    flex-shrink: 0;
  }
  .http-bar select, .http-bar input {
    background: var(--surface);
    color: var(--text);
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 6px 8px;
    font: 500 12px var(--mono);
  }
  .http-bar input { flex: 1; min-width: 140px; }
  .http-btn {
    background: #7c3aed;
    color: #fff;
    border: none;
    border-radius: 6px;
    padding: 6px 12px;
    font: 600 12px var(--sans);
    cursor: pointer;
  }
  .http-btn:hover { filter: brightness(1.1); }
  .quick-routes {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    align-items: center;
    font-size: 11px;
    color: var(--muted);
  }
  .route-chip {
    background: var(--surface);
    border: 1px solid var(--border);
    color: var(--text);
    border-radius: 999px;
    padding: 3px 9px;
    font: 500 11px var(--mono);
    cursor: pointer;
  }
  .route-chip:hover { border-color: var(--http); color: var(--http); }
  .http-resp-card {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--panel);
    overflow: hidden;
  }
  .http-resp-head {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 7px 10px;
    border-bottom: 1px solid var(--border);
    background: var(--surface);
    font: 600 12px var(--mono);
  }
  .status-pill {
    padding: 2px 7px;
    border-radius: 5px;
    font-size: 11px;
    font-weight: 700;
  }
  .status-2xx { background: rgba(52,211,153,0.18); color: var(--ok); }
  .status-4xx, .status-5xx { background: rgba(251,113,133,0.2); color: var(--err); }
  .status-other { background: rgba(251,191,36,0.2); color: var(--warn); }
  .preview-frame {
    width: 100%;
    flex: 1;
    min-height: 150px;
    border: none;
    background: #ffffff;
  }
  .raw-body {
    margin: 0;
    padding: 10px;
    font: 12px/1.5 var(--mono);
    overflow: auto;
    white-space: pre-wrap;
    flex: 1;
  }
  .headers-box {
    padding: 6px 10px;
    border-bottom: 1px solid var(--border);
    font: 11px/1.5 var(--mono);
    color: var(--muted);
    max-height: 80px;
    overflow: auto;
  }
  .mode-switch {
    margin-left: auto;
    display: inline-flex;
    gap: 4px;
  }
  .mode-btn {
    padding: 2px 7px;
    border-radius: 4px;
    border: 1px solid var(--border);
    background: transparent;
    color: var(--muted);
    font: 600 10.5px var(--sans);
    cursor: pointer;
  }
  .mode-btn.active { background: var(--panel); color: var(--text); border-color: var(--accent); }

  /* Virtual FS */
  .fs-layout {
    display: grid;
    grid-template-columns: minmax(150px, 42%) 1fr;
    gap: 10px;
    height: 100%;
    min-height: 0;
  }
  .fs-list, .fs-viewer {
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--panel);
    overflow: auto;
    min-height: 0;
  }
  .fs-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 5px 9px;
    border-bottom: 1px solid var(--border);
    font: 12px var(--mono);
    cursor: pointer;
    gap: 6px;
  }
  .fs-item:hover { background: var(--surface); }
  .fs-item.active { background: rgba(56,189,248,0.14); color: var(--accent); }
  .fs-item.dir { color: var(--warn); }
  .fs-item.dir.active { color: var(--accent); }
  .fs-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .fs-size { font-size: 10.5px; color: var(--muted); flex-shrink: 0; }
  .fs-viewer pre {
    margin: 0;
    padding: 10px;
    font: 12px/1.55 var(--mono);
    white-space: pre-wrap;
    word-break: break-word;
  }
  .fs-viewer-head {
    padding: 7px 10px;
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    font: 600 11.5px var(--mono);
    color: var(--ok);
  }
  .fs-reset-btn {
    padding: 3px 8px;
    font: 600 11px var(--sans);
    border-radius: 5px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
    cursor: pointer;
  }
  .fs-reset-btn:hover { border-color: var(--ok); color: var(--ok); }

  /* Events timeline */
  .ev-item {
    display: grid;
    grid-template-columns: 70px auto 1fr;
    gap: 8px;
    align-items: center;
    padding: 7px 10px;
    margin-bottom: 6px;
    background: var(--panel);
    border: 1px solid var(--border);
    border-left: 3px solid var(--err);
    border-radius: 8px;
    font: 12px var(--mono);
  }
  .ev-time { color: var(--muted); font-size: 10.5px; }
  .ev-kind {
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 10px;
    font-weight: 700;
    text-transform: uppercase;
    background: rgba(251,113,133,0.16);
    color: var(--err);
  }
  .ev-kind.on, .ev-kind.once { background: rgba(56,189,248,0.16); color: var(--accent); }
  .ev-kind.off { background: rgba(251,191,36,0.16); color: var(--warn); }

  @media (max-width: 520px) {
    .fs-layout { grid-template-columns: 1fr; grid-template-rows: 140px 1fr; }
  }
</style>
</head>
<body>
<div class="shell">
  <div class="tabs">
    <button class="tab active" data-tab="console">Output <span class="badge ok" id="count-console">0</span></button>
    <button class="tab" data-tab="http">HTTP Tester <span class="badge http" id="badge-http">idle</span></button>
    <button class="tab" data-tab="fs">Virtual FS <span class="badge" id="count-fs">0</span></button>
    <button class="tab" data-tab="events">Events <span class="badge err" id="count-events">0</span></button>
    <span class="meta" id="exec-meta">Ready</span>
  </div>

  <div class="views">
    <div class="view active" id="view-console">
      <div class="empty">
        <strong>Sandbox iframe ready</strong><br/>
        Enter a command on the left and click <strong>Run</strong> (or press <code>Ctrl+Enter</code>).<br/>
        Try <code>fs.readdirSync('/')</code>, <code>path.join('a', 'b.js')</code>, <code>os.platform()</code>, or click any method's <strong>Try it</strong> button.
      </div>
    </div>

    <div class="view flex-active" id="view-http">
      <div class="http-bar">
        <select id="http-method">
          <option>GET</option>
          <option>POST</option>
          <option>PUT</option>
          <option>DELETE</option>
        </select>
        <input id="http-url" type="text" value="/" placeholder="/path?query=1" />
        <button class="http-btn" id="http-send">Send Request</button>
      </div>
      <div class="quick-routes">
        <span>Quick:</span>
        <button class="route-chip" data-route="/">/</button>
        <button class="route-chip" data-route="/about">/about</button>
        <button class="route-chip" data-route="/api/users">/api/users</button>
        <button class="route-chip" data-route="/missing">/missing</button>
      </div>
      <div id="http-response-area" class="http-resp-card">
        <div class="empty" style="margin:auto;border:none;">
          No HTTP response yet.<br/>
          Run an <code>http.createServer(...).listen(3000)</code> snippet, then click <strong>Send Request</strong>.
        </div>
      </div>
    </div>

    <div class="view" id="view-fs">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <span style="color:var(--muted);font-size:12px;">In-memory virtual filesystem (persists across runs)</span>
        <button class="fs-reset-btn" id="btn-reset-fs">Reset FS</button>
      </div>
      <div class="fs-layout" style="height:calc(100% - 32px);">
        <div class="fs-list" id="fs-list"></div>
        <div class="fs-viewer" id="fs-viewer">
          <div class="fs-viewer-head">Select a file to inspect</div>
          <pre style="color:var(--muted);">Files created with fs.writeFileSync() or fs.appendFileSync() appear here immediately.</pre>
        </div>
      </div>
    </div>

    <div class="view" id="view-events">
      <div id="events-list">
        <div class="empty">
          No events recorded yet.<br/>
          Try creating an <code>new EventEmitter()</code> and calling <code>.on()</code> and <code>.emit()</code>.
        </div>
      </div>
    </div>
  </div>
</div>

<script>
(function () {
  // ---------- Utilities ----------
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function formatValue(val, depth = 0) {
    if (val === undefined) return 'undefined';
    if (val === null) return 'null';
    if (typeof val === 'string') return depth === 0 ? val : JSON.stringify(val);
    if (typeof val === 'number' || typeof val === 'boolean' || typeof val === 'bigint') return String(val);
    if (typeof val === 'symbol') return val.toString();
    if (typeof val === 'function') return '[Function: ' + (val.name || 'anonymous') + ']';
    if (val instanceof Error) return val.name + ': ' + val.message;
    if (val && val._isBuffer) return '<Buffer ' + Array.from(val.data.slice(0, 24)).map(b => b.toString(16).padStart(2, '0')).join(' ') + (val.data.length > 24 ? ' ...' : '') + '>';
    try {
      return JSON.stringify(val, (k, v) => {
        if (typeof v === 'function') return '[Function: ' + (v.name || 'anonymous') + ']';
        if (v && v._isBuffer) return '<Buffer length=' + v.data.length + '>';
        return v;
      }, 2);
    } catch {
      return String(val);
    }
  }

  function makeMiniBuffer(input) {
    const str = String(input ?? '');
    const bytes = new TextEncoder().encode(str);
    return {
      _isBuffer: true,
      data: bytes,
      length: bytes.length,
      toString(enc) {
        if (enc === 'hex') return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
        if (enc === 'base64') return btoa(str);
        return new TextDecoder().decode(bytes);
      }
    };
  }

  const BufferSim = {
    from(input) { return makeMiniBuffer(input); },
    isBuffer(obj) { return Boolean(obj && obj._isBuffer); },
    byteLength(str) { return new TextEncoder().encode(String(str)).length; }
  };

  // ---------- Path module ----------
  function createPathModule(sep) {
    const isWin = sep === '\\\\';
    const splitRe = isWin ? /[\\\\/]+/ : /\\/+/;

    function normalizeArray(parts, allowAboveRoot) {
      const res = [];
      for (const p of parts) {
        if (!p || p === '.') continue;
        if (p === '..') {
          if (res.length && res[res.length - 1] !== '..') res.pop();
          else if (allowAboveRoot) res.push('..');
        } else {
          res.push(p);
        }
      }
      return res;
    }

    function isAbsolute(p) {
      p = String(p);
      if (isWin) return /^[a-zA-Z]:[\\\\/]/.test(p) || p.startsWith('\\\\') || p.startsWith('/');
      return p.startsWith('/');
    }

    function normalize(p) {
      p = String(p);
      if (!p) return '.';
      let prefix = '';
      if (isWin) {
        const m = p.match(/^([a-zA-Z]:)/);
        if (m) { prefix = m[1]; p = p.slice(2); }
      }
      const abs = p.startsWith('/') || (isWin && p.startsWith('\\\\'));
      const trailing = p.endsWith('/') || (isWin && p.endsWith('\\\\'));
      const segs = normalizeArray(p.split(splitRe), !abs);
      let out = segs.join(sep);
      if (!out && !abs) out = '.';
      if (out && trailing) out += sep;
      return prefix + (abs ? sep : '') + out;
    }

    function join(...paths) {
      const filtered = paths.filter((p) => p !== '' && p != null).map(String);
      if (!filtered.length) return '.';
      return normalize(filtered.join(sep));
    }

    function resolve(...paths) {
      let resolvedPath = '';
      let resolvedAbs = false;
      for (let i = paths.length - 1; i >= -1 && !resolvedAbs; i--) {
        const pathPart = i >= 0 ? String(paths[i]) : '/';
        if (!pathPart) continue;
        resolvedPath = pathPart + sep + resolvedPath;
        resolvedAbs = isAbsolute(pathPart);
      }
      const norm = normalize(resolvedPath).replace(isWin ? /[\\\\/]+$/ : /\\/+$/, '');
      return norm || sep;
    }

    function basename(p, suffix) {
      p = String(p).replace(isWin ? /[\\\\/]+$/ : /\\/+$/, '');
      if (!p) return '';
      const idx = Math.max(p.lastIndexOf('/'), isWin ? p.lastIndexOf('\\\\') : -1);
      let base = idx === -1 ? p : p.slice(idx + 1);
      if (suffix && base.endsWith(suffix) && base !== suffix) {
        base = base.slice(0, base.length - suffix.length);
      }
      return base;
    }

    function dirname(p) {
      p = String(p).replace(isWin ? /[\\\\/]+$/ : /\\/+$/, '');
      if (!p) return '.';
      const idx = Math.max(p.lastIndexOf('/'), isWin ? p.lastIndexOf('\\\\') : -1);
      if (idx === -1) return '.';
      if (idx === 0) return sep;
      return p.slice(0, idx);
    }

    function extname(p) {
      const base = basename(p);
      const dot = base.lastIndexOf('.');
      if (dot <= 0) return '';
      return base.slice(dot);
    }

    function parse(p) {
      p = String(p);
      const root = isAbsolute(p) ? (isWin && /^[a-zA-Z]:/.test(p) ? p.slice(0, 3) : sep) : '';
      const dir = dirname(p) === '.' && !p.includes('/') && !(isWin && p.includes('\\\\')) ? '' : dirname(p);
      const base = basename(p);
      const ext = extname(p);
      const name = ext ? base.slice(0, base.length - ext.length) : base;
      return { root, dir, base, ext, name };
    }

    function format(obj) {
      if (!obj || typeof obj !== 'object') throw new TypeError('pathObject must be an object');
      const dir = obj.dir || obj.root || '';
      const base = obj.base || ((obj.name || '') + (obj.ext || ''));
      if (!dir) return base;
      return dir === obj.root ? dir + base : dir + sep + base;
    }

    function relative(from, to) {
      const fromParts = resolve(from).split(splitRe).filter(Boolean);
      const toParts = resolve(to).split(splitRe).filter(Boolean);
      let i = 0;
      while (i < fromParts.length && i < toParts.length && fromParts[i] === toParts[i]) i++;
      const up = Array(fromParts.length - i).fill('..');
      return up.concat(toParts.slice(i)).join(sep);
    }

    return { sep, delimiter: isWin ? ';' : ':', join, resolve, normalize, basename, dirname, extname, parse, format, isAbsolute, relative };
  }

  const pathPosix = createPathModule('/');
  const pathWin32 = createPathModule('\\\\');
  const pathModule = Object.assign({}, pathPosix, { posix: pathPosix, win32: pathWin32 });

  // ---------- Virtual FS ----------
  let vFiles = {};
  let vDirs = new Set();
  let selectedFile = '/hello.txt';

  function resetVirtualFs() {
    const now = Date.now();
    vDirs = new Set([
      '/',
      '/a', '/a/b',
      '/app', '/app/public', '/app/public/images', '/app/src', '/app/src/components', '/app/src/utils',
      '/data', '/data/a', '/data/a/b',
      '/docs', '/docs/v1', '/docs/v2',
      '/etc', '/etc/nginx', '/etc/nginx/sites-enabled',
      '/folder',
      '/home', '/home/dev', '/home/dev/project', '/home/user', '/home/user/docs',
      '/logs',
      '/override',
      '/projects', '/projects/web', '/projects/web/src',
      '/src', '/src/utils',
      '/users', '/users/alex', '/users/alex/projects', '/users/alex/notes', '/users/dev', '/users/dev/app',
      '/usr', '/usr/bin',
      '/var', '/var/log'
    ]);
    vFiles = {
      // Root files (fs & path examples)
      '/README': { content: 'Virtual Node.js workspace containing sample files for all path and fs examples.\\n', mtime: now },
      '/.gitignore': { content: 'node_modules/\\n*.log\\n.env\\n', mtime: now },
      '/app.js': { content: "const os = require('os');\\nconsole.log('Platform:', os.platform());\\n", mtime: now },
      '/archive.tar.gz': { content: '(simulated compressed archive)\\n', mtime: now },
      '/hello.txt': { content: 'Hello from Node.js virtual filesystem!\\nEdit or overwrite me using fs.writeFileSync().\\n', mtime: now },
      '/notes.txt': { content: 'Tip: Use path.join() to combine folders safely.\\n', mtime: now },
      '/package.json': { content: JSON.stringify({ name: 'nodejs-modules-playground', version: '1.0.0', private: true }, null, 2) + '\\n', mtime: now },

      // /a & /override (path.resolve example)
      '/override/c.txt': { content: 'Resolved from /override/c.txt\\n', mtime: now },

      // /app (path.join & path.relative examples)
      '/app/public/images/logo.png': { content: '(simulated PNG image data)\\n', mtime: now },
      '/app/src/components/Button.js': { content: 'export const Button = () => "<button>Click</button>";\\n', mtime: now },
      '/app/src/utils/format.js': { content: 'export const formatName = (s) => s.trim().toUpperCase();\\n', mtime: now },

      // /data (fs & path.relative examples)
      '/data/users.json': { content: JSON.stringify([
        { id: 1, name: 'Alice', role: 'Backend' },
        { id: 2, name: 'Bob', role: 'Frontend' },
        { id: 3, name: 'Priya', role: 'DevOps' }
      ], null, 2) + '\\n', mtime: now },
      '/data/a/b/c.txt': { content: 'Relative target file inside /data/a/b/c.txt\\n', mtime: now },

      // /docs (fs & path.join examples)
      '/docs/guide.md': { content: '# Node.js Core Modules\\n\\nCovers fs, path, os, http, and events.\\n', mtime: now },
      '/docs/v2/index.md': { content: '# Docs v2\\n\\nUpdated documentation.\\n', mtime: now },

      // /folder (path.dirname example)
      '/folder/file.json': { content: JSON.stringify({ example: 'path.dirname("folder/file.json")' }, null, 2) + '\\n', mtime: now },

      // /home (path.parse & path.basename examples)
      '/home/user/docs/report.pdf': { content: '(simulated PDF document: Q4 report)\\n', mtime: now },

      // /projects (path.format example)
      '/projects/web/src/server.mjs': { content: "import http from 'node:http';\\nconsole.log('ESM server ready');\\n", mtime: now },

      // /src (path.join, path.resolve & path.isAbsolute examples)
      '/src/app.js': { content: "console.log('Main app entry');\\n", mtime: now },
      '/src/index.js': { content: "console.log('Index entry');\\n", mtime: now },
      '/src/utils/helper.js': { content: 'module.exports = { greet: (name) => "Hi " + name };\\n', mtime: now },

      // /users (path starter & path.dirname examples)
      '/users/alex/notes/todo.md': { content: '- Explore path.join()\\n- Try path.relative()\\n- Build status API\\n', mtime: now },
      '/users/dev/app/index.js': { content: "console.log('Developer app');\\n", mtime: now },

      // /var (path.basename example)
      '/var/log/server.log': { content: '[INFO] Server started on port 3000\\n', mtime: now }
    };
    selectedFile = '/hello.txt';
    renderFs();
  }

  function normFsPath(p) {
    return pathPosix.resolve('/', String(p));
  }

  function enoent(op, p) {
    const err = new Error("ENOENT: no such file or directory, " + op + " '" + p + "'");
    err.code = 'ENOENT';
    return err;
  }

  const fsModule = {
    readFileSync(p, options) {
      const fp = normFsPath(p);
      if (!Object.prototype.hasOwnProperty.call(vFiles, fp)) throw enoent('open', fp);
      const enc = typeof options === 'string' ? options : options && options.encoding;
      return enc ? vFiles[fp].content : makeMiniBuffer(vFiles[fp].content);
    },
    writeFileSync(p, data) {
      const fp = normFsPath(p);
      const dir = pathPosix.dirname(fp);
      if (!vDirs.has(dir)) throw enoent('open', fp);
      vFiles[fp] = { content: String(data), mtime: Date.now() };
      selectedFile = fp;
      renderFs();
    },
    appendFileSync(p, data) {
      const fp = normFsPath(p);
      if (!Object.prototype.hasOwnProperty.call(vFiles, fp)) {
        fsModule.writeFileSync(fp, data);
      } else {
        vFiles[fp].content += String(data);
        vFiles[fp].mtime = Date.now();
        selectedFile = fp;
        renderFs();
      }
    },
    existsSync(p) {
      const fp = normFsPath(p);
      return Object.prototype.hasOwnProperty.call(vFiles, fp) || vDirs.has(fp);
    },
    readdirSync(p) {
      const dp = normFsPath(p);
      if (!vDirs.has(dp)) throw enoent('scandir', dp);
      const out = new Set();
      const prefix = dp === '/' ? '/' : dp + '/';
      for (const f of Object.keys(vFiles)) {
        if (f.startsWith(prefix)) {
          const rest = f.slice(prefix.length);
          out.add(rest.split('/')[0]);
        }
      }
      for (const d of vDirs) {
        if (d !== dp && d.startsWith(prefix)) {
          const rest = d.slice(prefix.length);
          out.add(rest.split('/')[0]);
        }
      }
      return Array.from(out).sort();
    },
    mkdirSync(p, options) {
      const dp = normFsPath(p);
      if (vDirs.has(dp)) {
        if (options && options.recursive) return;
        const e = new Error("EEXIST: file already exists, mkdir '" + dp + "'");
        e.code = 'EEXIST';
        throw e;
      }
      if (options && options.recursive) {
        const parts = dp.split('/').filter(Boolean);
        let cur = '';
        for (const part of parts) {
          cur += '/' + part;
          vDirs.add(cur);
        }
      } else {
        const parent = pathPosix.dirname(dp);
        if (!vDirs.has(parent)) throw enoent('mkdir', dp);
        vDirs.add(dp);
      }
      renderFs();
    },
    unlinkSync(p) {
      const fp = normFsPath(p);
      if (!Object.prototype.hasOwnProperty.call(vFiles, fp)) throw enoent('unlink', fp);
      delete vFiles[fp];
      if (selectedFile === fp) selectedFile = Object.keys(vFiles)[0] || '';
      renderFs();
    },
    renameSync(oldP, newP) {
      const src = normFsPath(oldP);
      const dst = normFsPath(newP);
      if (!Object.prototype.hasOwnProperty.call(vFiles, src)) throw enoent('rename', src);
      vFiles[dst] = vFiles[src];
      delete vFiles[src];
      selectedFile = dst;
      renderFs();
    },
    copyFileSync(srcP, dstP) {
      const data = fsModule.readFileSync(srcP, 'utf8');
      fsModule.writeFileSync(dstP, data);
    },
    statSync(p) {
      const fp = normFsPath(p);
      if (Object.prototype.hasOwnProperty.call(vFiles, fp)) {
        const bytes = new TextEncoder().encode(vFiles[fp].content).length;
        return {
          size: bytes,
          mtime: new Date(vFiles[fp].mtime),
          mtimeMs: vFiles[fp].mtime,
          isFile: () => true,
          isDirectory: () => false
        };
      }
      if (vDirs.has(fp)) {
        return {
          size: 0,
          mtime: new Date(),
          mtimeMs: Date.now(),
          isFile: () => false,
          isDirectory: () => true
        };
      }
      throw enoent('stat', fp);
    },
    // Async callback wrappers
    readFile(p, options, cb) {
      if (typeof options === 'function') { cb = options; options = undefined; }
      setTimeout(() => {
        try { cb(null, fsModule.readFileSync(p, options)); } catch (e) { cb(e); }
      }, 25);
    },
    writeFile(p, data, cb) {
      setTimeout(() => {
        try { fsModule.writeFileSync(p, data); if (cb) cb(null); } catch (e) { if (cb) cb(e); }
      }, 25);
    },
    readdir(p, cb) {
      setTimeout(() => {
        try { cb(null, fsModule.readdirSync(p)); } catch (e) { cb(e); }
      }, 25);
    },
    stat(p, cb) {
      setTimeout(() => {
        try { cb(null, fsModule.statSync(p)); } catch (e) { cb(e); }
      }, 25);
    },
    promises: {
      readFile: (p, opt) => Promise.resolve().then(() => fsModule.readFileSync(p, opt)),
      writeFile: (p, d) => Promise.resolve().then(() => fsModule.writeFileSync(p, d)),
      readdir: (p) => Promise.resolve().then(() => fsModule.readdirSync(p)),
      stat: (p) => Promise.resolve().then(() => fsModule.statSync(p)),
      mkdir: (p, opt) => Promise.resolve().then(() => fsModule.mkdirSync(p, opt)),
      unlink: (p) => Promise.resolve().then(() => fsModule.unlinkSync(p))
    }
  };

  // ---------- OS module (browser-derived simulation) ----------
  const ua = navigator.userAgent || '';
  const detectedPlatform = /Win/i.test(ua) ? 'win32' : /Mac/i.test(ua) ? 'darwin' : /Linux/i.test(ua) ? 'linux' : 'linux';
  const detectedType = detectedPlatform === 'win32' ? 'Windows_NT' : detectedPlatform === 'darwin' ? 'Darwin' : 'Linux';
  const coreCount = navigator.hardwareConcurrency || 4;
  const totalBytes = (navigator.deviceMemory || 8) * 1024 ** 3;
  const startTime = Date.now() - 42 * 60 * 1000 - 17 * 1000;

  const osModule = {
    EOL: detectedPlatform === 'win32' ? '\\r\\n' : '\\n',
    platform: () => detectedPlatform,
    type: () => detectedType,
    release: () => detectedPlatform === 'win32' ? '10.0.22631 (sim)' : detectedPlatform === 'darwin' ? '23.4.0 (sim)' : '6.8.0 (sim)',
    arch: () => /arm64|aarch64/i.test(ua) ? 'arm64' : 'x64',
    endianness: () => 'LE',
    cpus: () => Array.from({ length: coreCount }, (_, i) => ({
      model: 'Simulated Core ' + (i + 1) + ' @ 3.2GHz',
      speed: 3200,
      times: { user: 12000 + i * 310, nice: 0, sys: 4200, idle: 98000, irq: 0 }
    })),
    totalmem: () => totalBytes,
    freemem: () => Math.round(totalBytes * (0.42 + (Math.sin(Date.now() / 5000) * 0.03))),
    homedir: () => detectedPlatform === 'win32' ? 'C:\\\\Users\\\\developer' : '/home/developer',
    tmpdir: () => detectedPlatform === 'win32' ? 'C:\\\\Users\\\\developer\\\\AppData\\\\Local\\\\Temp' : '/tmp',
    hostname: () => 'nodejs-sandbox',
    uptime: () => (Date.now() - startTime) / 1000,
    userInfo: () => ({ uid: 1000, gid: 1000, username: 'developer', homedir: osModule.homedir(), shell: detectedPlatform === 'win32' ? null : '/bin/bash' }),
    networkInterfaces: () => ({
      lo: [{ address: '127.0.0.1', netmask: '255.0.0.0', family: 'IPv4', mac: '00:00:00:00:00:00', internal: true }],
      eth0: [{ address: '192.168.1.42', netmask: '255.255.255.0', family: 'IPv4', mac: '02:42:ac:11:00:02', internal: false }]
    })
  };

  // ---------- Events module ----------
  const eventLog = [];
  function recordEvent(kind, name, detail) {
    const t = new Date();
    const ts = t.toTimeString().slice(0, 8);
    eventLog.unshift({ ts, kind, name, detail });
    if (eventLog.length > 60) eventLog.pop();
    renderEvents();
  }

  class EventEmitter {
    constructor() {
      this._events = new Map();
      this._maxListeners = 10;
    }
    on(event, fn) {
      if (typeof fn !== 'function') throw new TypeError('listener must be a function');
      if (!this._events.has(event)) this._events.set(event, []);
      this._events.get(event).push({ fn, once: false });
      recordEvent('on', String(event), 'listener registered (total: ' + this._events.get(event).length + ')');
      return this;
    }
    addListener(event, fn) { return this.on(event, fn); }
    once(event, fn) {
      if (typeof fn !== 'function') throw new TypeError('listener must be a function');
      if (!this._events.has(event)) this._events.set(event, []);
      this._events.get(event).push({ fn, once: true });
      recordEvent('once', String(event), 'one-time listener registered');
      return this;
    }
    prependListener(event, fn) {
      if (!this._events.has(event)) this._events.set(event, []);
      this._events.get(event).unshift({ fn, once: false });
      return this;
    }
    off(event, fn) {
      const list = this._events.get(event);
      if (!list) return this;
      const next = list.filter((e) => e.fn !== fn);
      if (next.length) this._events.set(event, next);
      else this._events.delete(event);
      recordEvent('off', String(event), 'listener removed (left: ' + next.length + ')');
      return this;
    }
    removeListener(event, fn) { return this.off(event, fn); }
    removeAllListeners(event) {
      if (event === undefined) {
        this._events.clear();
        recordEvent('off', '*', 'removed all listeners');
      } else {
        this._events.delete(event);
        recordEvent('off', String(event), 'removed all listeners');
      }
      return this;
    }
    emit(event, ...args) {
      const list = this._events.get(event);
      const count = list ? list.length : 0;
      recordEvent('emit', String(event), 'args=' + JSON.stringify(args) + ' -> ' + count + ' listener(s)');
      if (!list || !list.length) return false;
      const snapshot = list.slice();
      for (const entry of snapshot) {
        if (entry.once) {
          const cur = this._events.get(event);
          if (cur) {
            const idx = cur.indexOf(entry);
            if (idx !== -1) cur.splice(idx, 1);
            if (!cur.length) this._events.delete(event);
          }
        }
        entry.fn.apply(this, args);
      }
      return true;
    }
    listenerCount(event) { return (this._events.get(event) || []).length; }
    listeners(event) { return (this._events.get(event) || []).map((e) => e.fn); }
    eventNames() { return Array.from(this._events.keys()); }
    setMaxListeners(n) { this._maxListeners = n; return this; }
    getMaxListeners() { return this._maxListeners; }
  }

  const eventsModule = { EventEmitter, default: EventEmitter };

  // ---------- HTTP module ----------
  const STATUS_CODES = {
    200: 'OK', 201: 'Created', 204: 'No Content',
    301: 'Moved Permanently', 302: 'Found', 304: 'Not Modified',
    400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden',
    404: 'Not Found', 405: 'Method Not Allowed', 500: 'Internal Server Error', 503: 'Service Unavailable'
  };

  let activeServer = null;
  let lastHttpResponse = null;
  let httpViewMode = 'auto';

  function dispatchHttpRequest(method, urlStr, bodyText, clientCb) {
    if (!activeServer || !activeServer._handler) {
      addEntry('warn', 'No active HTTP server listening. Call http.createServer(...).listen(3000) first.');
      return null;
    }
    let parsedPath = urlStr || '/';
    if (/^https?:\\/\\//i.test(parsedPath)) {
      try {
        const u = new URL(parsedPath);
        parsedPath = u.pathname + u.search;
      } catch {}
    }

    const req = new EventEmitter();
    req.method = String(method || 'GET').toUpperCase();
    req.url = parsedPath;
    req.httpVersion = '1.1';
    req.headers = { host: 'localhost:' + (activeServer._port || 3000), 'user-agent': 'NodeJs-Modules-Tester/1.0' };

    const chunks = [];
    const resHeaders = {};
    let finalized = false;

    const res = new EventEmitter();
    res.statusCode = 200;
    res.statusMessage = 'OK';
    res.headersSent = false;
    res.setHeader = (k, v) => { resHeaders[String(k).toLowerCase()] = v; };
    res.getHeader = (k) => resHeaders[String(k).toLowerCase()];
    res.removeHeader = (k) => { delete resHeaders[String(k).toLowerCase()]; };
    res.writeHead = (code, msgOrHeaders, maybeHeaders) => {
      res.statusCode = code;
      if (typeof msgOrHeaders === 'string') {
        res.statusMessage = msgOrHeaders;
        if (maybeHeaders && typeof maybeHeaders === 'object') {
          for (const [k, v] of Object.entries(maybeHeaders)) res.setHeader(k, v);
        }
      } else if (msgOrHeaders && typeof msgOrHeaders === 'object') {
        res.statusMessage = STATUS_CODES[code] || '';
        for (const [k, v] of Object.entries(msgOrHeaders)) res.setHeader(k, v);
      }
      res.headersSent = true;
      return res;
    };
    res.write = (chunk) => {
      if (chunk !== undefined) chunks.push(String(chunk));
      res.headersSent = true;
      return true;
    };
    res.end = (chunk) => {
      if (finalized) return res;
      finalized = true;
      if (chunk !== undefined) chunks.push(String(chunk));
      res.headersSent = true;
      const body = chunks.join('');
      const respObj = {
        method: req.method,
        url: req.url,
        statusCode: res.statusCode,
        statusMessage: STATUS_CODES[res.statusCode] || res.statusMessage || '',
        headers: resHeaders,
        body
      };
      lastHttpResponse = respObj;
      httpViewMode = 'auto';
      renderHttpResponse();

      if (typeof clientCb === 'function') {
        const clientRes = new EventEmitter();
        clientRes.statusCode = respObj.statusCode;
        clientRes.statusMessage = respObj.statusMessage;
        clientRes.headers = respObj.headers;
        clientCb(clientRes);
        if (body) {
          for (const ch of (chunks.length ? chunks : [body])) {
            clientRes.emit('data', ch);
          }
        }
        clientRes.emit('end');
      }
      return res;
    };

    try {
      activeServer._handler(req, res);
      if (bodyText) req.emit('data', bodyText);
      req.emit('end');
    } catch (e) {
      addEntry('error', 'HTTP Handler Error: ' + e.message);
    }
    return res;
  }

  class SimServer extends EventEmitter {
    constructor(handler) {
      super();
      this._handler = handler;
      this._port = 3000;
      this.listening = false;
    }
    listen(port, host, cb) {
      if (typeof host === 'function') { cb = host; host = 'localhost'; }
      if (typeof port === 'function') { cb = port; port = 3000; }
      this._port = port || 3000;
      this.listening = true;
      activeServer = this;
      updateHttpBadge();
      if (cb) cb();
      this.emit('listening');
      return this;
    }
    close(cb) {
      this.listening = false;
      if (activeServer === this) activeServer = null;
      updateHttpBadge();
      if (cb) cb();
      this.emit('close');
      return this;
    }
    address() { return { port: this._port, address: '127.0.0.1', family: 'IPv4' }; }
  }

  const httpModule = {
    STATUS_CODES,
    METHODS: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'],
    createServer: (handler) => new SimServer(handler),
    get: (url, cb) => {
      const req = new EventEmitter();
      req.end = () => req;
      dispatchHttpRequest('GET', url, '', cb);
      return req;
    },
    request: (url, opts, cb) => {
      if (typeof opts === 'function') { cb = opts; opts = {}; }
      const method = (opts && opts.method) || 'GET';
      const chunks = [];
      return {
        write: (c) => chunks.push(String(c)),
        end: (c) => {
          if (c) chunks.push(String(c));
          dispatchHttpRequest(method, url, chunks.join(''), cb);
        },
        on: () => {}
      };
    }
  };

  // ---------- Require & globals ----------
  const modMap = {
    fs: fsModule,
    path: pathModule,
    os: osModule,
    http: httpModule,
    events: eventsModule
  };

  function requireSim(id) {
    const clean = String(id).replace(/^node:/, '');
    if (modMap[clean]) return modMap[clean];
    throw new Error("Module '" + id + "' is not available in this sandbox. Supported: fs, path, os, http, events.");
  }

  window.fs = fsModule;
  window.path = pathModule;
  window.os = osModule;
  window.http = httpModule;
  window.events = eventsModule;
  window.EventEmitter = EventEmitter;
  window.Buffer = BufferSim;
  window.require = requireSim;
  window.process = {
    cwd: () => '/',
    platform: osModule.platform(),
    arch: osModule.arch(),
    version: 'v22.0.0-browser-sim',
    env: { NODE_ENV: 'playground' },
    uptime: () => osModule.uptime()
  };

  // ---------- Console capture ----------
  let entries = [];
  const consoleBox = document.getElementById('view-console');

  function addEntry(type, content, isHtml) {
    entries.push({ type, content, isHtml: Boolean(isHtml) });
    document.getElementById('count-console').textContent = String(entries.length);
    renderConsole();
  }

  function renderConsole() {
    if (!entries.length) {
      consoleBox.innerHTML = '<div class="empty"><strong>Output cleared</strong><br/>Run a command on the left to see results here.</div>';
      return;
    }
    const labels = { log: 'log', warn: 'warn', error: 'err', info: 'info', return: 'out' };
    consoleBox.innerHTML = entries.map((e) => {
      const body = e.isHtml ? e.content : '<pre>' + esc(e.content) + '</pre>';
      return '<div class="entry ' + e.type + '"><span class="tag">' + (labels[e.type] || e.type) + '</span>' + body + '</div>';
    }).join('');
    consoleBox.scrollTop = consoleBox.scrollHeight;
  }

  const sandboxConsole = {
    log: (...args) => addEntry('log', args.map((a) => formatValue(a, 0)).join(' ')),
    info: (...args) => addEntry('info', args.map((a) => formatValue(a, 0)).join(' ')),
    warn: (...args) => addEntry('warn', args.map((a) => formatValue(a, 0)).join(' ')),
    error: (...args) => addEntry('error', args.map((a) => formatValue(a, 0)).join(' ')),
    clear: () => { entries = []; renderConsole(); },
    table: (data) => {
      if (!Array.isArray(data) || !data.length || typeof data[0] !== 'object') {
        addEntry('log', formatValue(data, 0));
        return;
      }
      const cols = Array.from(new Set(data.flatMap((r) => Object.keys(r || {}))));
      let html = '<table><thead><tr><th>(index)</th>' + cols.map((c) => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>';
      data.forEach((row, i) => {
        html += '<tr><td>' + i + '</td>' + cols.map((c) => '<td>' + esc(formatValue(row[c], 0)) + '</td>').join('') + '</tr>';
      });
      html += '</tbody></table>';
      addEntry('log', html, true);
    }
  };
  window.console = sandboxConsole;

  // ---------- Render helpers ----------
  function updateHttpBadge() {
    const b = document.getElementById('badge-http');
    if (activeServer && activeServer.listening) {
      b.textContent = ':' + activeServer._port;
      b.className = 'badge ok';
    } else {
      b.textContent = 'idle';
      b.className = 'badge http';
    }
  }

  function renderHttpResponse() {
    const area = document.getElementById('http-response-area');
    if (!lastHttpResponse) return;
    const r = lastHttpResponse;
    const ct = String(r.headers['content-type'] || '');
    const looksHtml = ct.includes('html') || /^\\s*</.test(r.body);
    const showPreview = httpViewMode === 'preview' || (httpViewMode === 'auto' && looksHtml);
    const stClass = r.statusCode >= 200 && r.statusCode < 300 ? 'status-2xx' : r.statusCode >= 400 ? 'status-4xx' : 'status-other';
    const headerLines = Object.entries(r.headers).map(([k, v]) => esc(k + ': ' + v)).join('<br/>') || '<em>(no custom headers)</em>';

    area.innerHTML =
      '<div class="http-resp-head">' +
        '<span class="status-pill ' + stClass + '">' + r.statusCode + ' ' + esc(r.statusMessage) + '</span>' +
        '<span>' + esc(r.method + ' ' + r.url) + '</span>' +
        '<div class="mode-switch">' +
          '<button class="mode-btn ' + (showPreview ? 'active' : '') + '" id="mode-preview">Preview</button>' +
          '<button class="mode-btn ' + (!showPreview ? 'active' : '') + '" id="mode-raw">Raw</button>' +
        '</div>' +
      '</div>' +
      '<div class="headers-box">' + headerLines + '</div>' +
      (showPreview
        ? '<iframe class="preview-frame" sandbox="" id="html-preview-frame"></iframe>'
        : '<pre class="raw-body">' + esc(r.body) + '</pre>');

    if (showPreview) {
      document.getElementById('html-preview-frame').srcdoc = r.body;
    }
    document.getElementById('mode-preview').onclick = () => { httpViewMode = 'preview'; renderHttpResponse(); };
    document.getElementById('mode-raw').onclick = () => { httpViewMode = 'raw'; renderHttpResponse(); };
  }

  function renderFs() {
    const listEl = document.getElementById('fs-list');
    const viewerEl = document.getElementById('fs-viewer');
    const fileKeys = Object.keys(vFiles);
    document.getElementById('count-fs').textContent = String(fileKeys.length);

    // Build full hierarchical list of directories and files
    const entries = [];
    function walk(dir, depth) {
      const children = fsModule.readdirSync(dir);
      const dirs = [];
      const files = [];
      for (const name of children) {
        const full = dir === '/' ? '/' + name : dir + '/' + name;
        if (Object.prototype.hasOwnProperty.call(vFiles, full)) files.push({ name, full });
        else if (vDirs.has(full)) dirs.push({ name, full });
      }
      for (const d of dirs) {
        entries.push({ type: 'dir', name: d.name, full: d.full, depth });
        walk(d.full, depth + 1);
      }
      for (const f of files) {
        entries.push({ type: 'file', name: f.name, full: f.full, depth });
      }
    }
    entries.push({ type: 'dir', name: '/', full: '/', depth: 0 });
    walk('/', 1);

    listEl.innerHTML = entries.map((item) => {
      const pad = 8 + item.depth * 14;
      const isActive = item.full === selectedFile;
      if (item.type === 'dir') {
        const childCount = fsModule.readdirSync(item.full).length;
        return '<div class="fs-item dir ' + (isActive ? 'active' : '') + '" style="padding-left:' + pad + 'px" data-file="' + esc(item.full) + '" data-kind="dir">' +
          '<span class="fs-name">📁 ' + esc(item.name === '/' ? '/' : item.name + '/') + '</span>' +
          '<span class="fs-size">' + childCount + ' item' + (childCount === 1 ? '' : 's') + '</span></div>';
      }
      const sz = new TextEncoder().encode(vFiles[item.full].content).length;
      return '<div class="fs-item ' + (isActive ? 'active' : '') + '" style="padding-left:' + pad + 'px" data-file="' + esc(item.full) + '" data-kind="file">' +
        '<span class="fs-name">📄 ' + esc(item.name) + '</span>' +
        '<span class="fs-size">' + sz + ' B</span></div>';
    }).join('');

    listEl.querySelectorAll('.fs-item').forEach((el) => {
      el.onclick = () => { selectedFile = el.dataset.file; renderFs(); };
    });

    if (selectedFile && Object.prototype.hasOwnProperty.call(vFiles, selectedFile)) {
      viewerEl.innerHTML = '<div class="fs-viewer-head">' + esc(selectedFile) + '</div><pre>' + esc(vFiles[selectedFile].content) + '</pre>';
    } else if (selectedFile && vDirs.has(selectedFile)) {
      const kids = fsModule.readdirSync(selectedFile);
      const body = kids.length ? kids.map((k) => {
        const full = selectedFile === '/' ? '/' + k : selectedFile + '/' + k;
        return (vDirs.has(full) ? '📁 ' + k + '/' : '📄 ' + k);
      }).join('\\n') : '(empty directory)';
      viewerEl.innerHTML = '<div class="fs-viewer-head">' + esc(selectedFile) + ' (directory)</div><pre>' + esc(body) + '</pre>';
    } else {
      viewerEl.innerHTML = '<div class="fs-viewer-head">No file selected</div><pre style="color:var(--muted);">Click any folder or file to inspect it.</pre>';
    }
  }

  function renderEvents() {
    const box = document.getElementById('events-list');
    document.getElementById('count-events').textContent = String(eventLog.length);
    if (!eventLog.length) {
      box.innerHTML = '<div class="empty">No events recorded yet.<br/>Try creating a <code>new EventEmitter()</code> and calling <code>.on()</code> and <code>.emit()</code>.</div>';
      return;
    }
    box.innerHTML = eventLog.map((ev) =>
      '<div class="ev-item">' +
        '<span class="ev-time">' + esc(ev.ts) + '</span>' +
        '<span class="ev-kind ' + ev.kind + '">' + esc(ev.kind) + '</span>' +
        '<span><strong>' + esc(ev.name) + '</strong> <span style="color:var(--muted)">' + esc(ev.detail) + '</span></span>' +
      '</div>'
    ).join('');
  }

  // ---------- Tabs ----------
  function switchTab(name) {
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === name));
    document.querySelectorAll('.view').forEach((v) => v.classList.toggle('active', v.id === 'view-' + name));
  }
  document.querySelectorAll('.tab').forEach((t) => {
    t.onclick = () => switchTab(t.dataset.tab);
  });

  // HTTP tester UI events
  document.getElementById('http-send').onclick = () => {
    const method = document.getElementById('http-method').value;
    const url = document.getElementById('http-url').value || '/';
    dispatchHttpRequest(method, url, '');
  };
  document.querySelectorAll('.route-chip').forEach((chip) => {
    chip.onclick = () => {
      document.getElementById('http-url').value = chip.dataset.route;
      document.getElementById('http-method').value = 'GET';
      dispatchHttpRequest('GET', chip.dataset.route, '');
    };
  });
  document.getElementById('btn-reset-fs').onclick = () => {
    resetVirtualFs();
    addEntry('info', 'Virtual filesystem reset to starter files.');
  };

  // ---------- Code transform & execution ----------
  function transformSimpleEsmImports(code) {
    return code
      .replace(/^\\s*import\\s+(\\w+)\\s+from\\s+['"](node:)?(fs|path|os|http|events)['"]\\s*;?\\s*$/gm, "const $1 = require('$3');")
      .replace(/^\\s*import\\s*\\{([^}]+)\\}\\s*from\\s+['"](node:)?(fs|path|os|http|events)['"]\\s*;?\\s*$/gm, "const {$1} = require('$3');");
  }

  function compileCode(source) {
    const trimmed = source.trim();
    if (!trimmed) return null;
    const noSemi = trimmed.replace(/;+\\s*$/, '');
    // 1) Try pure expression REPL mode
    try {
      const fn = new Function('return (async () => (\\n' + noSemi + '\\n))()');
      return { fn, isExpr: true };
    } catch {}
    // 2) Try multi-line script with implicit return on final bare line
    const lines = trimmed.split('\\n');
    const lastIdx = lines.length - 1;
    const last = lines[lastIdx].trim().replace(/;+\\s*$/, '');
    if (last && !/^(const|let|var|if|for|while|switch|try|catch|finally|class|function|return|throw|\\/\\/)/.test(last) && !/[{}]$/.test(last)) {
      const attempt = lines.slice(0, lastIdx).join('\\n') + '\\nreturn (' + last + ');';
      try {
        const fn = new Function('return (async () => {\\n' + attempt + '\\n})()');
        return { fn, isExpr: true };
      } catch {}
    }
    // 3) Standard statement block
    const fn = new Function('return (async () => {\\n' + trimmed + '\\n})()');
    return { fn, isExpr: false };
  }

  async function executeCode(rawCode, moduleHint) {
    entries = [];
    const code = transformSimpleEsmImports(rawCode || '');
    const t0 = performance.now();
    const meta = document.getElementById('exec-meta');
    try {
      const compiled = compileCode(code);
      if (!compiled) {
        renderConsole();
        meta.textContent = 'Empty';
        return;
      }
      const result = await compiled.fn();
      if (compiled.isExpr && result !== undefined) {
        addEntry('return', formatValue(result, 0));
      } else if (!entries.length) {
        addEntry('info', 'Executed with no console output (undefined).');
      }
      const ms = (performance.now() - t0).toFixed(1);
      meta.textContent = 'Done in ' + ms + ' ms';
      if (moduleHint === 'http' && activeServer && lastHttpResponse) {
        switchTab('console');
      } else {
        switchTab('console');
      }
      window.parent.postMessage({ type: 'run-done', ok: true, ms, fileCount: Object.keys(vFiles).length, hasServer: Boolean(activeServer) }, '*');
    } catch (err) {
      addEntry('error', (err && err.stack) ? err.message : String(err));
      meta.textContent = 'Error';
      switchTab('console');
      window.parent.postMessage({ type: 'run-done', ok: false, error: String(err) }, '*');
    }
  }

  // ---------- Parent messaging ----------
  window.addEventListener('message', (ev) => {
    const msg = ev.data;
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'run') {
      executeCode(msg.code, msg.moduleId);
    } else if (msg.type === 'clear') {
      entries = [];
      renderConsole();
      document.getElementById('exec-meta').textContent = 'Cleared';
    } else if (msg.type === 'reset-fs') {
      resetVirtualFs();
      addEntry('info', 'Virtual filesystem restored to default files.');
    } else if (msg.type === 'theme') {
      document.documentElement.classList.toggle('light', msg.theme === 'light');
    } else if (msg.type === 'switch-tab') {
      switchTab(msg.tab);
    }
  });

  // Init
  resetVirtualFs();
  window.parent.postMessage({ type: 'iframe-ready' }, '*');
})();
</script>
</body>
</html>`;
};
