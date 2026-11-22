import http from 'http';
import { spawn } from 'child_process';
import fs from 'fs';

const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--headless=new',
  '--remote-debugging-port=9246',
  '--window-size=1920,1080',
  '--disable-gpu',
  '--no-first-run'
]);

setTimeout(async () => {
  try {
    let ver = null;
    for (let i = 0; i < 10; i++) {
      try {
        ver = await new Promise((res, rej) => {
          http.get('http://127.0.0.1:9246/json/version', r => {
            let d = '';
            r.on('data', c => d += c);
            r.on('end', () => res(JSON.parse(d)));
          }).on('error', rej);
        });
        if (ver) break;
      } catch(e) {
        await new Promise(r => setTimeout(r, 300));
      }
    }

    const ws = new globalThis.WebSocket(ver.webSocketDebuggerUrl);
    await new Promise(r => ws.onopen = r);

    let id = 1;
    const send = (m, p = {}) => new Promise(r => {
      const i = id++;
      const handler = (e) => {
        const d = JSON.parse(e.data);
        if (d.id === i) {
          ws.removeEventListener('message', handler);
          r(d.result);
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({ id: i, method: m, params: p }));
    });

    const target = await send('Target.createTarget', { url: 'about:blank' });
    const pageWs = new globalThis.WebSocket('ws://127.0.0.1:9246/devtools/page/' + target.targetId);
    await new Promise(r => pageWs.onopen = r);

    let pid = 1;
    const sendPage = (m, p = {}) => new Promise(r => {
      const i = pid++;
      const handler = (e) => {
        const d = JSON.parse(e.data);
        if (d.id === i) {
          pageWs.removeEventListener('message', handler);
          r(d.result);
        }
      };
      pageWs.addEventListener('message', handler);
      pageWs.send(JSON.stringify({ id: i, method: m, params: p }));
    });

    const errors = [];
    pageWs.addEventListener('message', (e) => {
      const d = JSON.parse(e.data);
      if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') {
        errors.push(d.params.args.map(a => a.value || a.description).join(' '));
      }
      if (d.method === 'Runtime.exceptionThrown') {
        errors.push(d.params.exceptionDetails.text + ' ' + (d.params.exceptionDetails.exception?.description || ''));
      }
    });

    await sendPage('Page.enable');
    await sendPage('Runtime.enable');

    console.log('Navigating to http://localhost:3000/?v=2 ...');
    await sendPage('Page.navigate', { url: 'http://localhost:3000/?v=2' });
    await new Promise(r => setTimeout(r, 4000));

    const shot = await sendPage('Page.captureScreenshot', { format: 'png' });
    const outPath = 'C:\\Users\\Vivek Medepalli\\.gemini\\antigravity\\brain\\6ae517eb-7529-4109-a07d-aca36a114ad4\\chrome_cache_busted_test.png';
    fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));

    const title = await sendPage('Runtime.evaluate', { expression: 'document.title' });
    const heading = await sendPage('Runtime.evaluate', { expression: 'document.querySelector("h1")?.innerText' });
    const rootNodes = await sendPage('Runtime.evaluate', { expression: 'document.getElementById("root")?.children.length' });

    console.log('TEST_VERIFICATION:', JSON.stringify({
      title: title.result.value,
      heading: heading.result.value,
      rootChildren: rootNodes.result.value,
      errors
    }, null, 2));

    pageWs.close();
    ws.close();
  } catch(err) {
    console.error('Error during test:', err);
  } finally {
    chrome.kill();
    process.exit(0);
  }
}, 1000);
