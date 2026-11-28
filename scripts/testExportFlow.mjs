import http from 'http';
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';

const downloadDir = 'C:\\Users\\Vivek Medepalli\\.gemini\\antigravity\\scratch\\chrome_test_downloads';
if (!fs.existsSync(downloadDir)) {
  fs.mkdirSync(downloadDir, { recursive: true });
}

// Ensure local production server is running
async function checkServer() {
  return new Promise((resolve) => {
    http.get('http://127.0.0.1:3000/', (res) => {
      resolve(res.statusCode === 200);
    }).on('error', () => resolve(false));
  });
}

let serverProcess = null;
const isRunning = await checkServer();
if (!isRunning) {
  console.log('Starting local production server...');
  serverProcess = spawn('node', ['scripts/serveProduction.mjs'], {
    cwd: 'C:\\Users\\Vivek Medepalli\\.gemini\\antigravity\\scratch\\brownie-ai-studio',
    stdio: 'ignore'
  });
  await new Promise(r => setTimeout(r, 2000));
}

console.log('Production server verified.');

// Launch Chrome with remote debugging
const chromePort = 9277;
const chromeProfile = 'C:\\Users\\Vivek Medepalli\\.gemini\\antigravity\\scratch\\chrome_export_profile';

const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
  `--remote-debugging-port=${chromePort}`,
  `--user-data-dir=${chromeProfile}`,
  '--headless=new',
  '--autoplay-policy=no-user-gesture-required',
  '--disable-gpu',
  '--window-size=1920,1080',
  '--no-first-run',
  '--no-default-browser-check',
  'http://localhost:3000/'
]);

try {
  let ver = null;
  for (let i = 0; i < 20; i++) {
    try {
      ver = await new Promise((res, rej) => {
        http.get(`http://127.0.0.1:${chromePort}/json/version`, r => {
          let d = '';
          r.on('data', c => d += c);
          r.on('end', () => res(JSON.parse(d)));
        }).on('error', rej);
      });
      if (ver) break;
    } catch {
      await new Promise(r => setTimeout(r, 400));
    }
  }

  if (!ver) {
    throw new Error('Chrome failed to respond on debug port');
  }

  const browserWs = new globalThis.WebSocket(ver.webSocketDebuggerUrl);
  await new Promise(r => browserWs.onopen = r);

  // Get active tab
  const targets = await new Promise((res, rej) => {
    http.get(`http://127.0.0.1:${chromePort}/json/list`, r => {
      let d = '';
      r.on('data', c => d += c);
      r.on('end', () => res(JSON.parse(d)));
    }).on('error', rej);
  });

  const target = targets.find(t => t.url.includes('localhost:3000')) || targets[0];
  const pageWs = new globalThis.WebSocket(target.webSocketDebuggerUrl);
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

  await sendPage('Page.enable');
  await sendPage('Runtime.enable');
  await sendPage('Browser.setDownloadBehavior', {
    behavior: 'allow',
    downloadPath: downloadDir
  });

  console.log('Waiting for studio video player to load...');
  await new Promise(r => setTimeout(r, 4000));

  // Check player status
  const playerInfo = await sendPage('Runtime.evaluate', {
    expression: `(() => {
      const video = document.querySelector('video');
      const buttons = Array.from(document.querySelectorAll('button')).map(b => b.innerText.trim());
      return {
        videoFound: !!video,
        videoDuration: video ? video.duration : null,
        videoReadyState: video ? video.readyState : null,
        buttons: buttons.filter(b => b.includes('Export'))
      };
    })()`,
    returnByValue: true
  });

  console.log('Player Info:', playerInfo.result.value);

  // Click Export MP4
  console.log('Triggering "Export MP4" button click...');
  const clickRes = await sendPage('Runtime.evaluate', {
    expression: `(() => {
      const buttons = Array.from(document.querySelectorAll('button'));
      const exportBtn = buttons.find(b => b.innerText.includes('Export MP4'));
      if (exportBtn) {
        exportBtn.click();
        return { clicked: true, text: exportBtn.innerText };
      }
      return { clicked: false };
    })()`,
    returnByValue: true
  });

  console.log('Click Result:', clickRes.result.value);

  const artifactsDir = 'C:\\Users\\Vivek Medepalli\\.gemini\\antigravity\\brain\\6ae517eb-7529-4109-a07d-aca36a114ad4';
  let capturedProgressShot = false;
  let isDone = false;
  const startTime = Date.now();

  for (let i = 0; i < 80; i++) {
    await new Promise(r => setTimeout(r, 800));

    const modalState = await sendPage('Runtime.evaluate', {
      expression: `(() => {
        const dialog = document.querySelector('[role="dialog"]');
        if (!dialog) return { isOpen: false };
        const title = dialog.querySelector('#export-modal-title')?.innerText || '';
        const pctSpan = dialog.querySelector('.font-mono .text-white.font-bold')?.innerText || '';
        const statusSpan = dialog.querySelector('.text-amber-400.font-semibold')?.innerText || '';
        const text = dialog.innerText;
        return {
          isOpen: true,
          title,
          progress: pctSpan,
          statusMessage: statusSpan,
          isRendering: text.includes('Exporting Burned-in Video'),
          isCompleted: text.includes('Video Exported Successfully'),
          fullText: text.slice(0, 200)
        };
      })()`,
      returnByValue: true
    });

    const state = modalState.result.value;
    const elapsedSec = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`[${elapsedSec}s] Progress: ${state.progress || '0%'} | Status: ${state.statusMessage || ''} | ${state.isOpen ? (state.isCompleted ? 'COMPLETED 🎉' : state.title) : 'Not open'}`);

    if (state.isOpen && state.isRendering && !capturedProgressShot) {
      capturedProgressShot = true;
      const shot = await sendPage('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(artifactsDir, 'export_modal_progress.png'), Buffer.from(shot.data, 'base64'));
      console.log('📸 Captured export_modal_progress.png');
    }

    if (state.isOpen && state.isCompleted) {
      isDone = true;
      const shot = await sendPage('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(artifactsDir, 'export_modal_completed.png'), Buffer.from(shot.data, 'base64'));
      console.log('📸 Captured export_modal_completed.png');
      break;
    }
  }

  // Check downloaded files
  const downloadedFiles = fs.readdirSync(downloadDir);
  console.log('Downloaded Files in folder:', downloadedFiles);
  for (const f of downloadedFiles) {
    const fullPath = path.join(downloadDir, f);
    const stats = fs.statSync(fullPath);
    console.log(` -> File: ${f}, Size: ${stats.size} bytes`);
  }

  console.log('=== TEST RESULT ===');
  console.log(`Export Completed: ${isDone}`);
  console.log(`Total Time: ${((Date.now() - startTime) / 1000).toFixed(1)} seconds`);

  pageWs.close();
  browserWs.close();
} catch (err) {
  console.error('Test error:', err);
} finally {
  try { chrome.kill(); } catch {}
  if (serverProcess) {
    try { serverProcess.kill(); } catch {}
  }
}
