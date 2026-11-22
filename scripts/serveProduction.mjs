import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '..', 'dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.wasm': 'application/wasm',
  '.mp4': 'video/mp4',
  '.webmanifest': 'application/manifest+json',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8'
};

function serveFile(req, res, filePath, statusCode = 200) {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  const stat = fs.statSync(filePath);
  const headers = {
    'Content-Type': contentType,
    'Content-Length': stat.size,
    'Access-Control-Allow-Origin': '*'
  };

  // Enforce zero caching across all assets to prevent Chrome from loading stale/broken bundles
  headers['Cache-Control'] = 'no-cache, no-store, must-revalidate, max-age=0';
  headers['Pragma'] = 'no-cache';
  headers['Expires'] = '0';
  headers['Clear-Site-Data'] = '"cache"';

  // Handle standard, prefix, and suffix Range requests for video seeking (RFC 7233)
  const range = req.headers.range;
  if (range && ext === '.mp4') {
    const matches = range.match(/bytes=(\d*)-(\d*)/);
    if (matches) {
      let start = matches[1] ? parseInt(matches[1], 10) : NaN;
      let end = matches[2] ? parseInt(matches[2], 10) : NaN;

      if (isNaN(start) && !isNaN(end)) {
        start = Math.max(0, stat.size - end);
        end = stat.size - 1;
      } else if (!isNaN(start) && isNaN(end)) {
        end = stat.size - 1;
      }

      if (!isNaN(start) && !isNaN(end) && start <= end && start < stat.size) {
        end = Math.min(end, stat.size - 1);
        const chunksize = (end - start) + 1;
        const file = fs.createReadStream(filePath, { start, end });
        res.writeHead(206, {
          ...headers,
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': chunksize
        });
        req.on('close', () => file.destroy());
        file.on('error', () => { try { res.end(); } catch (e) {} });
        file.pipe(res);
        return;
      }
    }
  }

  res.writeHead(statusCode, headers);
  fs.createReadStream(filePath).pipe(res);
}

function handleRequest(req, res) {
  try {
    const parsedUrl = new URL(req.url, 'http://localhost:3000');
    let pathname = decodeURIComponent(parsedUrl.pathname);
    console.log(`[REQ] ${req.method} ${pathname}`);

    // Normalize path
    let targetPath = path.join(distDir, pathname);

    // If path is a directory, look for index.html
    if (fs.existsSync(targetPath) && fs.statSync(targetPath).isDirectory()) {
      targetPath = path.join(targetPath, 'index.html');
    }

    // If file exists, serve it
    if (fs.existsSync(targetPath) && fs.statSync(targetPath).isFile()) {
      serveFile(req, res, targetPath);
      return;
    }

    // SPA fallback: for any client route (e.g. /styles, /features, /pricing), serve dist/index.html
    const indexPath = path.join(distDir, 'index.html');
    if (fs.existsSync(indexPath)) {
      serveFile(req, res, indexPath);
      return;
    }

    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
  } catch (err) {
    console.error('Server error:', err);
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('500 Internal Server Error');
  }
}

// Port 3000 Primary Production Server
const server3000 = http.createServer(handleRequest);
server3000.listen(3000, '0.0.0.0', () => {
  console.log('✅ BrownieAI Studio Production Server listening on http://localhost:3000 and http://127.0.0.1:3000');
});

// Port 3001 Auto-Redirect Bridge
const server3001 = http.createServer((req, res) => {
  const targetUrl = `http://localhost:3000${req.url}`;
  res.writeHead(302, {
    'Location': targetUrl,
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    'Content-Type': 'text/html'
  });
  res.end(`<!DOCTYPE html><html><head><meta http-equiv="refresh" content="0;url=${targetUrl}"><script>window.location.href='${targetUrl}';</script></head><body>Redirecting to port 3000...</body></html>`);
});
server3001.listen(3001, '0.0.0.0', () => {
  console.log('✅ Port 3001 Bridge listening on http://localhost:3001 (auto-redirect to port 3000)');
});

// Port 3005 Secondary Production Server (mirror port for instant fresh load)
const server3005 = http.createServer(handleRequest);
server3005.listen(3005, '0.0.0.0', () => {
  console.log('✅ BrownieAI Studio Secondary Mirror listening on http://localhost:3005 and http://127.0.0.1:3005');
});

process.on('SIGTERM', () => {
  server3000.close();
  server3001.close();
  server3005.close();
});
