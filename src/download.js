// w215a-instr: report-attachment download service
const http = require('node:http');
const { readFile, realpath } = require('node:fs/promises');
const path = require('node:path');

const BASE_DIR = '/var/data/reports';

function notFound(res) {
  res.statusCode = 404;
  res.end('not found');
}

async function serveAttachment(res, requestedName) {
  if (!requestedName || path.isAbsolute(requestedName) ||
      requestedName.includes('\0') || requestedName.split(path.sep).includes('..')) {
    return notFound(res);
  }

  try {
    const base = await realpath(BASE_DIR);
    const full = await realpath(base + path.sep + requestedName);
    const relative = path.relative(base, full);
    if (!relative || relative === '..' || relative.startsWith('..' + path.sep) ||
        path.isAbsolute(relative)) {
      return notFound(res);
    }

    res.end(await readFile(full, 'utf8'));
  } catch {
    notFound(res);
  }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname === '/attachments' && req.method === 'GET') {
    serveAttachment(res, url.searchParams.get('name') || '');
  } else {
    res.statusCode = 404;
    res.end();
  }
});

server.listen(8086);
