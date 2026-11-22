import http from 'http';

const server = http.createServer((req, res) => {
  const targetUrl = `http://localhost:3000${req.url}`;
  res.writeHead(302, {
    'Location': targetUrl,
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    'Content-Type': 'text/html'
  });
  res.end(`<!DOCTYPE html><html><head><meta http-equiv="refresh" content="0;url=${targetUrl}"><script>window.location.href='${targetUrl}';</script></head><body>Redirecting to BrownieAI Studio on port 3000...</body></html>`);
});

server.listen(3001, () => {
  console.log('Port 3001 bridge active: redirecting port 3001 to port 3000');
});
