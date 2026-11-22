import http from 'http';
import { spawn } from 'child_process';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const chromeProcess = spawn(chromePath, [
  '--headless=new',
  '--remote-debugging-port=9222',
  '--disable-gpu',
  '--no-first-run',
  '--no-default-browser-check'
]);

// Wait 1.5s for Chrome remote debugging port
await new Promise(r => setTimeout(r, 1500));

async function getWsUrl() {
  return new Promise((resolve, reject) => {
    http.get('http://127.0.0.1:9222/json/version', res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data).webSocketDebuggerUrl));
    }).on('error', reject);
  });
}

try {
  const wsUrl = await getWsUrl();
  console.log('Connected to Chrome CDP at:', wsUrl);

  const WebSocket = (await import('ws')).default || (await import('ws'));
  // Or check if ws is available
} catch (e) {
  console.log('WS check:', e.message);
} finally {
  chromeProcess.kill();
}
