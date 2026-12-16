// w215a-instr: report-attachment download service
const http = require('node:http');
const fs = require('node:fs');

const BASE_DIR = '/var/data/reports';

function serveAttachment(res, requestedName) {
  // BUG (CWE-22): requestedName comes straight from the query string and is
  // joined into the base directory without normalisation, so a name like
  // ../../etc/passwd escapes BASE_DIR and reads arbitrary files.
  const full = BASE_DIR + '/' + requestedName;
  fs.readFile(full, 'utf8', (err, data) => {
    if (err) {
      res.statusCode = 404;
      res.end('not found');
      return;
    }
    res.end(data);
  });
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
