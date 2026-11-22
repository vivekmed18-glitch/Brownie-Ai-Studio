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

const wsUrl = await getWsUrl();
const ws = new globalThis.WebSocket(wsUrl);

let msgId = 1;
const pending = new Map();

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.id && pending.has(data.id)) {
    pending.get(data.id)(data);
    pending.delete(data.id);
  }
};

await new Promise(res => ws.onopen = res);

function sendCmd(method, params = {}) {
  const id = msgId++;
  return new Promise(resolve => {
    pending.set(id, resolve);
    ws.send(JSON.stringify({ id, method, params }));
  });
}

// Create a new target page
const newPage = await sendCmd('Target.createTarget', { url: 'about:blank' });
const targetId = newPage.result.targetId;
const pageWsUrl = `ws://127.0.0.1:9222/devtools/page/${targetId}`;
const pageWs = new globalThis.WebSocket(pageWsUrl);

let pageMsgId = 1;
const pagePending = new Map();
const consoleErrors = [];
const consoleWarnings = [];
const failedRequests = [];

pageWs.onmessage = (event) => {
  const data = JSON.parse(event.data);
  if (data.id && pagePending.has(data.id)) {
    pagePending.get(data.id)(data);
    pagePending.delete(data.id);
  }
  if (data.method === 'Runtime.consoleAPICalled') {
    if (data.params.type === 'error') {
      consoleErrors.push(data.params.args.map(a => a.value || a.description).join(' '));
    }
  }
  if (data.method === 'Runtime.exceptionThrown') {
    consoleErrors.push(data.params.exceptionDetails.text + ' ' + (data.params.exceptionDetails.exception?.description || ''));
  }
  if (data.method === 'Network.responseReceived') {
    if (data.params.response.status >= 400) {
      failedRequests.push(`${data.params.response.status} ${data.params.response.url}`);
    }
  }
};

await new Promise(res => pageWs.onopen = res);

function sendPageCmd(method, params = {}) {
  const id = pageMsgId++;
  return new Promise(resolve => {
    pagePending.set(id, resolve);
    pageWs.send(JSON.stringify({ id, method, params }));
  });
}

await sendPageCmd('Page.enable');
await sendPageCmd('Runtime.enable');
await sendPageCmd('Network.enable');

const testRoutes = [
  'http://localhost:3001/',
  'http://localhost:3001/styles',
  'http://localhost:3001/features',
  'http://localhost:3001/pricing'
];

const results = [];

for (const url of testRoutes) {
  consoleErrors.length = 0;
  failedRequests.length = 0;

  await sendPageCmd('Page.navigate', { url });
  await new Promise(r => setTimeout(r, 2000));

  const titleRes = await sendPageCmd('Runtime.evaluate', {
    expression: 'document.title'
  });
  const h1Res = await sendPageCmd('Runtime.evaluate', {
    expression: 'Array.from(document.querySelectorAll("h1")).map(h => h.innerText)'
  });
  const canonicalRes = await sendPageCmd('Runtime.evaluate', {
    expression: 'document.querySelector("link[rel=\'canonical\']")?.href'
  });

  results.push({
    url,
    title: titleRes.result.result.value,
    h1s: h1Res.result.result.value,
    canonical: canonicalRes.result.result.value,
    errors: [...consoleErrors],
    failedReqs: [...failedRequests]
  });
}

pageWs.close();
ws.close();
chromeProcess.kill();

console.log('BROWSER_VERIFICATION_RESULTS:', JSON.stringify(results, null, 2));
