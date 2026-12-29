/**
 * Reference data for the 5 Node.js core modules covered in this app:
 * fs, path, os, http, events.
 */
window.NODE_MODULES_DATA = [
  {
    id: 'fs',
    name: 'fs',
    title: 'File System',
    color: '#10b981',
    tagline: 'Read, write, inspect, and manage files and directories.',
    description:
      'The fs (File System) module lets Node.js interact with the operating system\'s files and directories. Almost every operation comes in three styles: synchronous (*Sync, blocks execution), callback-based (async), and Promise-based (fs.promises).',
    cjsImport: "const fs = require('fs');",
    esmImport: "import fs from 'node:fs';",
    note: 'In this browser playground, fs operates on an isolated in-memory virtual filesystem so you can safely create, edit, and delete files.',
    starterCode: `const fs = require('fs');

// Check what files exist right now
console.log('Files before:', fs.readdirSync('/'));

// Write a new file
fs.writeFileSync('/greeting.txt', 'Hello from the fs module!\\n');

// Append another line
fs.appendFileSync('/greeting.txt', 'Line 2 added dynamically.');

// Read it back as UTF-8 text
const content = fs.readFileSync('/greeting.txt', 'utf8');
console.log('\\n--- /greeting.txt ---');
console.log(content);

// Inspect file metadata
const stats = fs.statSync('/greeting.txt');
console.log('\\nSize (bytes):', stats.size, '| Is file:', stats.isFile());`,
    methods: [
      {
        name: 'fs.readFileSync(path, encoding)',
        short: 'Read file contents synchronously',
        description:
          'Reads the entire contents of a file and returns it. Pass "utf8" as the encoding to receive a string instead of a raw Buffer.',
        params: 'path: string, options?: "utf8" | { encoding }',
        returns: 'string | Buffer',
        example: `const text = fs.readFileSync('/hello.txt', 'utf8');
console.log('Content:', text);

const pkg = JSON.parse(fs.readFileSync('/package.json', 'utf8'));
console.log('Project:', pkg.name, 'v' + pkg.version);`
      },
      {
        name: 'fs.writeFileSync(path, data)',
        short: 'Create or overwrite a file',
        description:
          'Writes data to a file, replacing the file completely if it already exists or creating it if it does not.',
        params: 'path: string, data: string | Buffer',
        returns: 'undefined',
        example: `fs.writeFileSync('/demo.txt', 'Created with writeFileSync!');
console.log('Saved. Reading back:');
console.log(fs.readFileSync('/demo.txt', 'utf8'));`
      },
      {
        name: 'fs.appendFileSync(path, data)',
        short: 'Append text to the end of a file',
        description:
          'Adds data to the end of a file without erasing existing content. Creates the file if it does not exist yet.',
        params: 'path: string, data: string',
        returns: 'undefined',
        example: `fs.appendFileSync('/notes.txt', 'Appended line at ' + new Date().toLocaleTimeString() + '\\n');
console.log(fs.readFileSync('/notes.txt', 'utf8'));`
      },
      {
        name: 'fs.readdirSync(path)',
        short: 'List files inside a directory',
        description:
          'Reads the contents of a directory and returns an array of file and folder names inside it.',
        params: 'path: string',
        returns: 'string[]',
        example: `console.log('Root:', fs.readdirSync('/'));
console.log('Docs:', fs.readdirSync('/docs'));
console.log('Data:', fs.readdirSync('/data'));`
      },
      {
        name: 'fs.existsSync(path)',
        short: 'Check if a path exists',
        description:
          'Returns true if the file or directory exists in the filesystem, or false otherwise.',
        params: 'path: string',
        returns: 'boolean',
        example: `console.log('/hello.txt exists?', fs.existsSync('/hello.txt'));
console.log('/missing.txt exists?', fs.existsSync('/missing.txt'));`
      },
      {
        name: 'fs.mkdirSync(path, options)',
        short: 'Create a new directory',
        description:
          'Creates a directory. Pass { recursive: true } to also create any missing parent directories without throwing an error.',
        params: 'path: string, options?: { recursive?: boolean }',
        returns: 'undefined',
        example: `fs.mkdirSync('/logs/2026', { recursive: true });
fs.writeFileSync('/logs/2026/app.log', 'Server started\\n');
console.log('Logs folder:', fs.readdirSync('/logs/2026'));`
      },
      {
        name: 'fs.statSync(path)',
        short: 'Inspect file/folder metadata',
        description:
          'Returns a Stats object with size, timestamps, and helper methods like isFile() and isDirectory().',
        params: 'path: string',
        returns: 'fs.Stats',
        example: `const fileStat = fs.statSync('/data/users.json');
const dirStat = fs.statSync('/docs');
console.log('users.json -> size:', fileStat.size, 'isFile:', fileStat.isFile());
console.log('/docs -> isDirectory:', dirStat.isDirectory());`
      },
      {
        name: 'fs.unlinkSync(path)',
        short: 'Delete a file',
        description:
          'Removes a single file from the filesystem. Throws an ENOENT error if the file does not exist.',
        params: 'path: string',
        returns: 'undefined',
        example: `fs.writeFileSync('/temp.txt', 'temporary data');
console.log('Before delete:', fs.existsSync('/temp.txt'));
fs.unlinkSync('/temp.txt');
console.log('After delete:', fs.existsSync('/temp.txt'));`
      },
      {
        name: 'fs.readFile(path, enc, cb)',
        short: 'Read a file asynchronously',
        description:
          'Non-blocking version of readFileSync. Uses Node\'s error-first callback pattern (err, data) => { ... }.',
        params: 'path: string, encoding: string, callback: Function',
        returns: 'undefined',
        example: `fs.readFile('/data/users.json', 'utf8', (err, data) => {
  if (err) return console.error('Error:', err.message);
  console.log('Async users loaded:');
  console.table(JSON.parse(data));
});`
      }
    ]
  },
  {
    id: 'path',
    name: 'path',
    title: 'Path Utilities',
    color: '#38bdf8',
    tagline: 'Safely build, resolve, split, and normalize file paths.',
    description:
      'The path module provides utilities for working with file and directory paths without fragile string concatenation. It handles duplicate slashes, ".." parent segments, and differences between POSIX (/) and Windows (\\) paths.',
    cjsImport: "const path = require('path');",
    esmImport: "import path from 'node:path';",
    note: 'Uses POSIX separator (/) by default. You can also test path.win32.join(...) for Windows backslash paths.',
    starterCode: `const path = require('path');

const filePath = path.join('/users', 'alex', 'projects', '../notes', 'todo.md');
console.log('Joined & normalized:', filePath);
console.log('Directory:', path.dirname(filePath));
console.log('Base name:', path.basename(filePath));
console.log('Extension:', path.extname(filePath));
console.log('Parsed object:', path.parse(filePath));`,
    methods: [
      {
        name: 'path.join(...paths)',
        short: 'Join path segments safely',
        description:
          'Joins multiple path segments using the platform separator and normalizes away extra slashes and ".." segments.',
        params: '...paths: string[]',
        returns: 'string',
        example: `console.log(path.join('src', 'utils', 'helper.js'));
console.log(path.join('/app', 'public/', '//images', 'logo.png'));
console.log(path.join('/docs/v1', '../v2', 'index.md'));`
      },
      {
        name: 'path.resolve(...paths)',
        short: 'Resolve into an absolute path',
        description:
          'Processes segments from right to left until an absolute path is constructed, prepending the current working directory if needed.',
        params: '...paths: string[]',
        returns: 'string',
        example: `console.log(path.resolve('src', 'index.js'));
console.log(path.resolve('/etc', 'nginx', 'sites-enabled'));
console.log(path.resolve('a/b', '/override', 'c.txt'));`
      },
      {
        name: 'path.basename(p, ext)',
        short: 'Extract the file name',
        description:
          'Returns the last portion of a path. Optionally pass an extension suffix to strip it from the result.',
        params: 'p: string, suffix?: string',
        returns: 'string',
        example: `console.log(path.basename('/var/log/server.log'));
console.log(path.basename('/var/log/server.log', '.log'));
console.log(path.basename('/home/dev/project/'));`
      },
      {
        name: 'path.dirname(p)',
        short: 'Extract the directory path',
        description:
          'Returns everything before the final path segment (the parent directory of a file or folder).',
        params: 'p: string',
        returns: 'string',
        example: `console.log(path.dirname('/users/dev/app/index.js'));
console.log(path.dirname('/hello.txt'));
console.log(path.dirname('folder/file.json'));`
      },
      {
        name: 'path.extname(p)',
        short: 'Get the file extension',
        description:
          'Returns the extension from the last "." to the end of the base name (or an empty string if there is none).',
        params: 'p: string',
        returns: 'string',
        example: `console.log('app.js ->', path.extname('app.js'));
console.log('archive.tar.gz ->', path.extname('archive.tar.gz'));
console.log('.gitignore ->', path.extname('.gitignore'));
console.log('README ->', JSON.stringify(path.extname('README')));`
      },
      {
        name: 'path.parse(p)',
        short: 'Break a path into parts',
        description:
          'Returns an object with { root, dir, base, ext, name } describing every piece of the path.',
        params: 'p: string',
        returns: '{ root, dir, base, ext, name }',
        example: `path.parse('/home/user/docs/report.pdf')`
      },
      {
        name: 'path.format(pathObject)',
        short: 'Build a path from parts',
        description:
          'The opposite of path.parse(). Turns an object containing dir/root/base/name/ext back into a path string.',
        params: 'pathObject: { root?, dir?, base?, name?, ext? }',
        returns: 'string',
        example: `const built = path.format({
  dir: '/projects/web/src',
  name: 'server',
  ext: '.mjs'
});
console.log('Formatted:', built);`
      },
      {
        name: 'path.isAbsolute(p)',
        short: 'Check if a path is absolute',
        description:
          'Determines whether a path starts from the filesystem root rather than being relative to the current directory.',
        params: 'p: string',
        returns: 'boolean',
        example: `console.log('/usr/bin ->', path.isAbsolute('/usr/bin'));
console.log('./src/app.js ->', path.isAbsolute('./src/app.js'));
console.log('notes.txt ->', path.isAbsolute('notes.txt'));`
      },
      {
        name: 'path.relative(from, to)',
        short: 'Compute relative path between two locations',
        description:
          'Returns the relative path needed to navigate from the "from" path to the "to" path.',
        params: 'from: string, to: string',
        returns: 'string',
        example: `console.log(path.relative('/app/src/components', '/app/src/utils/format.js'));
console.log(path.relative('/data/a', '/data/a/b/c.txt'));`
      }
    ]
  },
  {
    id: 'os',
    name: 'os',
    title: 'Operating System',
    color: '#f59e0b',
    tagline: 'Inspect system hardware, memory, CPU, paths, and platform info.',
    description:
      'The os module exposes read-only information about the host operating system — CPU cores, total and free RAM, platform/architecture, home and temp directories, hostname, and uptime.',
    cjsImport: "const os = require('os');",
    esmImport: "import os from 'node:os';",
    note: 'Values shown here are derived/simulated from your browser environment since browsers cannot read full host OS metrics.',
    starterCode: `const os = require('os');

const gb = (bytes) => (bytes / 1024 ** 3).toFixed(2) + ' GB';

console.log('Platform:', os.platform(), '(' + os.type() + ')');
console.log('Architecture:', os.arch());
console.log('CPU Cores:', os.cpus().length);
console.log('Memory:', gb(os.freemem()), 'free /', gb(os.totalmem()), 'total');
console.log('Home dir:', os.homedir());
console.log('Temp dir:', os.tmpdir());
console.log('Hostname:', os.hostname());
console.log('Uptime:', Math.round(os.uptime()), 'seconds');`,
    methods: [
      {
        name: 'os.platform()',
        short: 'Get the OS platform identifier',
        description:
          'Returns a string identifying the operating system platform such as "win32", "darwin" (macOS), or "linux".',
        params: 'none',
        returns: 'string',
        example: `console.log('Platform:', os.platform());
console.log('OS Type:', os.type());
console.log('Release:', os.release());`
      },
      {
        name: 'os.arch()',
        short: 'Get CPU architecture',
        description:
          'Returns the CPU architecture for which Node.js was compiled (for example "x64" or "arm64").',
        params: 'none',
        returns: 'string',
        example: `console.log('Architecture:', os.arch());
console.log('Endianness:', os.endianness());`
      },
      {
        name: 'os.cpus()',
        short: 'List logical CPU cores',
        description:
          'Returns an array of objects containing information about each logical CPU core (model, speed in MHz, and timing stats).',
        params: 'none',
        returns: 'CpuInfo[]',
        example: `const cores = os.cpus();
console.log('Total logical cores:', cores.length);
console.log('First core:', cores[0]);`
      },
      {
        name: 'os.totalmem() / os.freemem()',
        short: 'Read system RAM in bytes',
        description:
          'totalmem() returns total installed system memory in bytes; freemem() returns available free memory in bytes.',
        params: 'none',
        returns: 'number (bytes)',
        example: `const total = os.totalmem();
const free = os.freemem();
const usedPct = (((total - free) / total) * 100).toFixed(1);
console.log('Total:', (total / 1024 ** 3).toFixed(2), 'GB');
console.log('Free:', (free / 1024 ** 3).toFixed(2), 'GB');
console.log('Used:', usedPct + '%');`
      },
      {
        name: 'os.homedir()',
        short: 'Get the user\'s home directory',
        description:
          'Returns the string path of the current user\'s home directory (useful for storing config files).',
        params: 'none',
        returns: 'string',
        example: `console.log('Home directory:', os.homedir());
console.log('Temp directory:', os.tmpdir());`
      },
      {
        name: 'os.hostname()',
        short: 'Get the machine hostname',
        description:
          'Returns the host name of the operating system as a string.',
        params: 'none',
        returns: 'string',
        example: `console.log('Hostname:', os.hostname());
console.log('User info:', os.userInfo());`
      },
      {
        name: 'os.uptime()',
        short: 'System uptime in seconds',
        description:
          'Returns how many seconds the system has been running since it last booted.',
        params: 'none',
        returns: 'number (seconds)',
        example: `const s = os.uptime();
const hrs = Math.floor(s / 3600);
const mins = Math.floor((s % 3600) / 60);
console.log(\`Uptime: \${hrs}h \${mins}m (\${Math.round(s)}s)\`);`
      },
      {
        name: 'os.networkInterfaces()',
        short: 'Inspect network addresses',
        description:
          'Returns an object containing network interfaces that have been assigned an IPv4 or IPv6 network address.',
        params: 'none',
        returns: 'Record<string, NetworkInterfaceInfo[]>',
        example: `console.log(os.networkInterfaces());`
      }
    ]
  },
  {
    id: 'http',
    name: 'http',
    title: 'HTTP Server & Client',
    color: '#a78bfa',
    tagline: 'Build web servers, handle routes, and send HTTP responses.',
    description:
      'The http module powers web servers and HTTP clients in Node.js. You create a server with http.createServer((req, res) => ...), inspect req.method and req.url, send headers with res.writeHead(), and finish responses with res.end().',
    cjsImport: "const http = require('http');",
    esmImport: "import http from 'node:http';",
    note: 'After running createServer() + listen(), use the interactive HTTP Tester tab in the right pane to send requests to your server and preview live HTML/JSON responses!',
    starterCode: `const http = require('http');

const server = http.createServer((req, res) => {
  console.log(\`[REQ] \${req.method} \${req.url}\`);

  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(\`
      <div style="font-family:system-ui;padding:20px">
        <h1 style="color:#6366f1;margin:0 0 8px">Hello from Node.js HTTP!</h1>
        <p>Try requesting <code>/api/users</code> or <code>/about</code> above.</p>
      </div>
    \`);
  } else if (req.url === '/api/users') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify([
      { id: 1, name: 'Alice' },
      { id: 2, name: 'Bob' }
    ], null, 2));
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found: ' + req.url);
  }
});

server.listen(3000, () => {
  console.log('Server running at http://localhost:3000/');
});

// Send a test request right away!
http.get('http://localhost:3000/', (res) => {
  console.log('Test GET / -> Status:', res.statusCode);
});`,
    methods: [
      {
        name: 'http.createServer(handler)',
        short: 'Create an HTTP web server',
        description:
          'Creates a new Server instance. The handler function receives (req, res) for every incoming HTTP request.',
        params: 'requestListener?: (req, res) => void',
        returns: 'http.Server',
        example: `const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end('<h2>It works!</h2><p>Requested path: <b>' + req.url + '</b></p>');
});
server.listen(3000, () => console.log('Listening on port 3000'));
http.get('http://localhost:3000/hello');`
      },
      {
        name: 'res.writeHead(status, headers)',
        short: 'Send status code & headers',
        description:
          'Writes the HTTP status code (200, 201, 404, 500...) and response headers such as Content-Type before sending the body.',
        params: 'statusCode: number, headers?: object',
        returns: 'ServerResponse',
        example: `const server = http.createServer((req, res) => {
  res.writeHead(201, {
    'Content-Type': 'application/json',
    'X-Powered-By': 'Node.js Sandbox'
  });
  res.end(JSON.stringify({ created: true, message: 'Resource ready' }, null, 2));
});
server.listen(3000);
http.get('http://localhost:3000/items');`
      },
      {
        name: 'res.write(chunk) & res.end(data)',
        short: 'Stream and finish response body',
        description:
          'res.write() sends a chunk of the response body (can be called multiple times). res.end() signals that the response is complete.',
        params: 'chunk: string',
        returns: 'void',
        example: `const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.write('Chunk 1: Starting response...\\n');
  res.write('Chunk 2: Sending more data...\\n');
  res.end('Chunk 3: Done!');
});
server.listen(3000);
http.get('http://localhost:3000/stream', (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => console.log('Received:\\n' + body));
});`
      },
      {
        name: 'req.method & req.url',
        short: 'Inspect request method and path',
        description:
          'req.method holds the HTTP verb (GET, POST, PUT, DELETE) and req.url holds the requested path and query string.',
        params: 'IncomingMessage properties',
        returns: 'string',
        example: `const server = http.createServer((req, res) => {
  const info = { method: req.method, url: req.url, headers: req.headers };
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(info, null, 2));
});
server.listen(3000);
http.get('http://localhost:3000/search?q=nodejs');`
      },
      {
        name: 'http.get(url, callback)',
        short: 'Send a simple GET request',
        description:
          'Convenience method that sends an HTTP GET request to a URL and automatically closes the request body.',
        params: 'url: string, callback?: (res) => void',
        returns: 'ClientRequest',
        example: `const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ status: 'ok', path: req.url }));
});
server.listen(3000);

http.get('http://localhost:3000/health', (res) => {
  let raw = '';
  res.on('data', (chunk) => raw += chunk);
  res.on('end', () => {
    console.log('Status:', res.statusCode);
    console.log('Body:', raw);
  });
});`
      },
      {
        name: 'http.STATUS_CODES',
        short: 'Dictionary of HTTP status messages',
        description:
          'Maps standard HTTP status codes (numbers) to their official reason phrase strings (e.g., 200 -> "OK", 404 -> "Not Found").',
        params: 'Constant object',
        returns: 'Record<string, string>',
        example: `console.log('200:', http.STATUS_CODES[200]);
console.log('201:', http.STATUS_CODES[201]);
console.log('304:', http.STATUS_CODES[304]);
console.log('404:', http.STATUS_CODES[404]);
console.log('500:', http.STATUS_CODES[500]);`
      }
    ]
  },
  {
    id: 'events',
    name: 'events',
    title: 'EventEmitter',
    color: '#fb7185',
    tagline: 'Coordinate async work using custom events and listeners.',
    description:
      'Much of Node.js\'s core architecture (streams, http servers, sockets) is built on the events module. EventEmitter lets objects emit named events and invoke any registered listener functions.',
    cjsImport: "const { EventEmitter } = require('events');",
    esmImport: "import { EventEmitter } from 'node:events';",
    note: 'Open the Events Timeline tab on the right to see every .emit(), .on(), and .once() call visualized in order.',
    starterCode: `const { EventEmitter } = require('events');

const bus = new EventEmitter();

// Register a recurring listener
bus.on('order', (item, price) => {
  console.log(\`Order received: \${item} ($\${price})\`);
});

// Register a one-time listener
bus.once('welcome', (user) => {
  console.log(\`Welcome aboard, \${user}! (fires only once)\`);
});

bus.emit('welcome', 'Maya');
bus.emit('welcome', 'Maya'); // ignored!
bus.emit('order', 'Mechanical Keyboard', 129);
bus.emit('order', 'USB-C Hub', 45);

console.log('Registered events:', bus.eventNames());
console.log('Order listeners:', bus.listenerCount('order'));`,
    methods: [
      {
        name: 'emitter.on(event, listener)',
        short: 'Attach a recurring listener',
        description:
          'Subscribes a callback function to run every time the named event is emitted. Alias for addListener().',
        params: 'event: string, listener: Function',
        returns: 'EventEmitter',
        example: `const emitter = new EventEmitter();
emitter.on('tick', (n) => console.log('Tick #' + n));
emitter.emit('tick', 1);
emitter.emit('tick', 2);
emitter.emit('tick', 3);`
      },
      {
        name: 'emitter.once(event, listener)',
        short: 'Listen for an event just once',
        description:
          'Registers a listener that runs the very next time the event is emitted, then automatically removes itself.',
        params: 'event: string, listener: Function',
        returns: 'EventEmitter',
        example: `const emitter = new EventEmitter();
emitter.once('connect', () => console.log('Database connected (first time only)'));
emitter.emit('connect');
emitter.emit('connect');
console.log('Listeners left:', emitter.listenerCount('connect'));`
      },
      {
        name: 'emitter.emit(event, ...args)',
        short: 'Trigger an event with arguments',
        description:
          'Synchronously invokes all listeners registered for the event, passing any extra arguments along. Returns true if listeners ran.',
        params: 'event: string, ...args: any[]',
        returns: 'boolean',
        example: `const emitter = new EventEmitter();
emitter.on('chat', (user, msg) => console.log(\`[\${user}]: \${msg}\`));

const hadListeners = emitter.emit('chat', 'Alex', 'Hello everyone!');
const hadGhost = emitter.emit('unknownEvent');
console.log('chat handled?', hadListeners, '| unknown handled?', hadGhost);`
      },
      {
        name: 'emitter.off(event, listener)',
        short: 'Remove a specific listener',
        description:
          'Unsubscribes a previously registered listener function (must be the same function reference). Alias for removeListener().',
        params: 'event: string, listener: Function',
        returns: 'EventEmitter',
        example: `const emitter = new EventEmitter();
const onPing = () => console.log('pong!');

emitter.on('ping', onPing);
emitter.emit('ping'); // fires

emitter.off('ping', onPing);
emitter.emit('ping'); // silent
console.log('Ping listeners left:', emitter.listenerCount('ping'));`
      },
      {
        name: 'emitter.listenerCount(event)',
        short: 'Count listeners on an event',
        description:
          'Returns the number of listener functions currently subscribed to the specified event name.',
        params: 'event: string',
        returns: 'number',
        example: `const emitter = new EventEmitter();
emitter.on('save', () => console.log('Save to disk'));
emitter.on('save', () => console.log('Log audit entry'));
console.log('Listeners on "save":', emitter.listenerCount('save'));
emitter.emit('save');`
      },
      {
        name: 'emitter.eventNames()',
        short: 'List active event names',
        description:
          'Returns an array listing every event name for which at least one listener is currently registered.',
        params: 'none',
        returns: 'string[]',
        example: `const emitter = new EventEmitter();
emitter.on('start', () => {});
emitter.on('data', () => {});
emitter.on('end', () => {});
console.log('Event names:', emitter.eventNames());`
      },
      {
        name: 'emitter.removeAllListeners(event)',
        short: 'Clear listeners for an event (or all)',
        description:
          'Removes all listeners for the specified event. If no event name is passed, clears all listeners on the emitter.',
        params: 'event?: string',
        returns: 'EventEmitter',
        example: `const emitter = new EventEmitter();
emitter.on('alert', () => console.log('Alert!'));
emitter.on('info', () => console.log('Info!'));
console.log('Before:', emitter.eventNames());
emitter.removeAllListeners('alert');
console.log('After removing alert:', emitter.eventNames());`
      }
    ]
  },
  {
    id: 'all',
    name: 'all-5',
    title: 'Combined',
    color: '#2dd4bf',
    tagline: 'One small program using http, os, path, fs, and events together.',
    description:
      'A tiny system-status API that combines all five core modules: http handles /api/status, os monitors the machine, path builds the log file path from os info, fs saves and reads the log, and events emits notifications for each step.',
    cjsImport: 'fs · path · os · http · events',
    esmImport: "import fs from 'node:fs'; // + path, os, http, events",
    note: 'Click any module below to see its part, or click Reset to run the full combined program.',
    starterCode: `const fs = require('fs');
const path = require('path');
const os = require('os');
const http = require('http');
const { EventEmitter } = require('events');

const bus = new EventEmitter();

// path + os: build a log file path using OS info
const logFile = path.join('/logs', os.platform() + '-' + os.hostname() + '.log');
fs.mkdirSync(path.dirname(logFile), { recursive: true });

// events: react when status is checked and saved
bus.on('status', (info) => {
  console.log('[EVENT] status checked ->', info.platform, info.freeMem);
});
bus.on('saved', (file) => {
  console.log('[EVENT] saved to', file);
});

// http: small API that ties everything together
const server = http.createServer((req, res) => {
  if (req.url === '/api/status') {
    const info = {
      platform: os.platform(),
      arch: os.arch(),
      freeMem: (os.freemem() / 1024 ** 3).toFixed(2) + ' GB',
      uptime: Math.round(os.uptime()) + 's'
    };

    bus.emit('status', info);
    fs.appendFileSync(logFile, JSON.stringify(info) + '\\n');
    bus.emit('saved', logFile);

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ...info, logFile }, null, 2));
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Try /api/status');
  }
});

server.listen(3000);

// Call the API right away
http.get('http://localhost:3000/api/status', (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => console.log('\\nAPI Response (' + res.statusCode + '):\\n' + body));
});`,
    methods: [
      {
        name: '1. os — Monitor',
        short: 'Read platform, arch, memory, and uptime',
        description: 'Collects basic machine health info from the os module.',
        params: 'none',
        returns: 'object',
        example: `const os = require('os');
const info = {
  platform: os.platform(),
  arch: os.arch(),
  freeMem: (os.freemem() / 1024 ** 3).toFixed(2) + ' GB',
  uptime: Math.round(os.uptime()) + 's'
};
console.log(info);`
      },
      {
        name: '2. path + os — Log path',
        short: 'Build a file path from OS values',
        description: 'Uses path.join() together with os.platform() and os.hostname().',
        params: '...paths: string[]',
        returns: 'string',
        example: `const path = require('path');
const os = require('os');
const logFile = path.join('/logs', os.platform() + '-' + os.hostname() + '.log');
console.log('Log path:', logFile);
console.log('Folder:', path.dirname(logFile));`
      },
      {
        name: '3. fs — Save & read',
        short: 'Create folder, write log, read it back',
        description: 'Uses fs to persist the status line and verify its contents.',
        params: 'path, data',
        returns: 'string',
        example: `const fs = require('fs');
const path = require('path');
const os = require('os');
const logFile = path.join('/logs', os.platform() + '-' + os.hostname() + '.log');
fs.mkdirSync(path.dirname(logFile), { recursive: true });
fs.appendFileSync(logFile, 'Checked at ' + new Date().toLocaleTimeString() + '\\n');
console.log(fs.readFileSync(logFile, 'utf8'));`
      },
      {
        name: '4. events — Notify',
        short: 'Emit status and saved events',
        description: 'Broadcasts simple events when steps finish.',
        params: 'event, ...args',
        returns: 'boolean',
        example: `const { EventEmitter } = require('events');
const bus = new EventEmitter();
bus.on('status', (msg) => console.log('[EVENT] status:', msg));
bus.on('saved', (file) => console.log('[EVENT] saved:', file));
bus.emit('status', 'OK');
bus.emit('saved', '/logs/status.log');`
      },
      {
        name: '5. http — API call',
        short: 'Create /api/status and call http.get()',
        description: 'Serves the JSON status endpoint and fetches it.',
        params: 'req, res',
        returns: 'http.Server',
        example: `const http = require('http');
const os = require('os');
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ platform: os.platform(), uptime: Math.round(os.uptime()) + 's' }));
});
server.listen(3000);
http.get('http://localhost:3000/api/status', (res) => {
  let body = '';
  res.on('data', (c) => body += c);
  res.on('end', () => console.log('Status', res.statusCode, '->', body));
});`
      }
    ]
  }
];
