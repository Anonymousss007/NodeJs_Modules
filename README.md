# Node.js Modules Playground

A simple, zero-dependency interactive frontend website that explains five essential Node.js core modules with a live split-pane playground (`command editor` on the left, real sandboxed `<iframe>` response viewer on the right).

Repository: [github.com/Anonymousss007/NodeJs_Modules](https://github.com/Anonymousss007/NodeJs_Modules)

## Modules Covered

- **`fs`** (File System) — `readFileSync`, `writeFileSync`, `appendFileSync`, `readdirSync`, `existsSync`, `mkdirSync`, `statSync`, `unlinkSync`, and async `readFile` backed by an interactive in-memory virtual filesystem.
- **`path`** (Path Utilities) — `join`, `resolve`, `basename`, `dirname`, `extname`, `parse`, `format`, `isAbsolute`, `relative` (plus `path.posix` and `path.win32`).
- **`os`** (Operating System) — `platform`, `arch`, `cpus`, `totalmem`, `freemem`, `homedir`, `hostname`, `uptime`, `networkInterfaces` (browser-derived simulation).
- **`http`** (HTTP Server & Client) — `createServer`, `res.writeHead`, `res.write`, `res.end`, `req.method` / `req.url`, `http.get`, and `http.STATUS_CODES` with an interactive **HTTP Tester** and live HTML/raw response preview.
- **`events`** (EventEmitter) — `on`, `once`, `emit`, `off`, `listenerCount`, `eventNames`, and `removeAllListeners` with a live **Events Timeline**.
- **`all-5`** (Combined) — One small status API program combining `http`, `os`, `path`, `fs`, and `events` together.

## How It Works

1. Choose a module tab at the top (`fs`, `path`, `os`, `http`, or `events`).
2. Enter any command or click a method in the list below to paste its example into the Code editor and run it.
3. Click **Run** (or press `Ctrl+Enter` / `Cmd+Enter`) to execute the code inside the right-hand sandboxed `<iframe sandbox="allow-scripts">`.
4. Drag the vertical divider to resize the panes, toggle Light/Dark mode, or inspect the **Output**, **HTTP Tester**, **Virtual FS**, and **Events** tabs inside the right iframe.

## Run Locally

Because it is a pure frontend site (HTML, CSS, JS), you can either open `index.html` directly in your browser or run the included zero-dependency Node.js server:

```bash
node server.js
```

Then open [http://127.0.0.1:3000/](http://127.0.0.1:3000/).
