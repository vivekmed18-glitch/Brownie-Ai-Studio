import http from 'http';
import { spawn } from 'child_process';
import fs from 'fs';

// Launch real visible Chrome
const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  '--remote-debugging-port=9255',
  '--user-data-dir=C:\\Users\\Vivek Medepalli\\.gemini\\antigravity\\scratch\\chrome_debug_profile',
  '--window-size=1920,1080',
  '--no-first-run',
  '--no-default-browser-check',
  'http://localhost:3000'
]);

setTimeout(async () => {
  try {
    let ver = null;
    for (let i = 0; i < 15; i++) {
      try {
        ver = await new Promise((res, rej) => {
          http.get('http://127.0.0.1:9255/json/version', r => {
            let d = '';
            r.on('data', c => d += c);
            r.on('end', () => res(JSON.parse(d)));
          }).on('error', rej);
        });
        if (ver) break;
      } catch(e) {
        await new Promise(r => setTimeout(r, 400));
      }
    }

    if (!ver) {
      console.error('Failed to connect to Chrome debug port');
      process.exit(1);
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

    // Find the localhost:3000 tab
    const targets = await new Promise((res, rej) => {
      http.get('http://127.0.0.1:9255/json/list', r => {
        let d = '';
        r.on('data', c => d += c);
        r.on('end', () => res(JSON.parse(d)));
      }).on('error', rej);
    });

    console.log('Open tabs:', targets.map(t => t.url));
    const studioTab = targets.find(t => t.url.includes('localhost:3000')) || targets[0];

    const pageWs = new globalThis.WebSocket(studioTab.webSocketDebuggerUrl);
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

    const consoleLogs = [];
    pageWs.addEventListener('message', (e) => {
      const d = JSON.parse(e.data);
      if (d.method === 'Runtime.consoleAPICalled') {
        consoleLogs.push({ type: d.params.type, text: d.params.args.map(a => a.value || a.description).join(' ') });
      }
      if (d.method === 'Runtime.exceptionThrown') {
        consoleLogs.push({ type: 'EXCEPTION', text: d.params.exceptionDetails.text + ' ' + (d.params.exceptionDetails.exception?.description || '') });
      }
    });

    await sendPage('Page.enable');
    await sendPage('Runtime.enable');

    await new Promise(r => setTimeout(r, 3000));

    // Capture screenshot of real Chrome
    const shot = await sendPage('Page.captureScreenshot', { format: 'png' });
    const shotPath = 'C:\\Users\\Vivek Medepalli\\.gemini\\antigravity\\brain\\6ae517eb-7529-4109-a07d-aca36a114ad4\\real_chrome_capture.png';
    fs.writeFileSync(shotPath, Buffer.from(shot.data, 'base64'));

    const evalRes = await sendPage('Runtime.evaluate', {
      expression: `(() => {
        const root = document.getElementById('root');
        const header = document.querySelector('header');
        const h1 = document.querySelector('h1');
        return {
          title: document.title,
          bodyClass: document.body.className,
          htmlClass: document.documentElement.className,
          rootExists: !!root,
          rootChildrenCount: root ? root.children.length : 0,
          rootHtmlPreview: root ? root.innerHTML.slice(0, 300) : null,
          rootRect: root ? root.getBoundingClientRect() : null,
          headerExists: !!header,
          headerRect: header ? header.getBoundingClientRect() : null,
          headerComputedDisplay: header ? window.getComputedStyle(header).display : null,
          headerComputedVisibility: header ? window.getComputedStyle(header).visibility : null,
          h1Text: h1 ? h1.innerText : null,
          windowScrollY: window.scrollY,
          windowHeight: window.innerHeight,
          windowWidth: window.innerWidth
        };
      })()`,
      returnByValue: true
    });

    console.log('INSPECT_RESULT:', JSON.stringify({
      eval: evalRes.result.value,
      logs: consoleLogs
    }, null, 2));

    pageWs.close();
    ws.close();
  } catch(err) {
    console.error('Inspection error:', err);
  } finally {
    // Keep Chrome open for the user to see!
    process.exit(0);
  }
}, 1000);
