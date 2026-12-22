// Vietinis peržiūros serveris (į hostingą nekeliamas). send.php čia tik imituojamas.
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', 'svetaine');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };

http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (req.method === 'POST' && url === '/send.php') {
    let n = 0;
    req.on('data', d => { n += d.length; });
    req.on('end', () => {
      console.log('POST /send.php (imitacija), baitų:', n);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end('{"ok":true}');
    });
    return;
  }
  let file = path.join(root, url.endsWith('/') ? url + 'index.html' : url);
  const hidden = path.basename(file).startsWith('.') || file.endsWith('.php');
  if (!file.startsWith(root + path.sep) || hidden) file = path.join(root, '404.html');
  fs.readFile(file, (err, data) => {
    if (err) {
      console.log('404', url);
      res.writeHead(404, { 'Content-Type': types['.html'] });
      return res.end(fs.readFileSync(path.join(root, '404.html')));
    }
    res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
}).listen(process.env.PORT || 4317, '127.0.0.1', () => console.log('http://127.0.0.1:' + (process.env.PORT || 4317)));
