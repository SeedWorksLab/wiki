// Optional real-browser checks, isolated from existing profiles and accounts.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const tempRoot = process.env.OPENCODE_SESSION_ID ? '/tmp/opencode' : tmpdir();
const profile = await mkdtemp(path.join(tempRoot, 'seedworks-wiki-browser-'));
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    const file = path.resolve(root, `.${pathname}${pathname.endsWith('/') ? 'index.html' : ''}`);
    if (!file.startsWith(root)) throw new Error('Invalid path');
    response.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
    response.end(await readFile(file));
  } catch {
    response.statusCode = 404;
    response.end(await readFile(path.join(root, '404.html')));
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}`;
const chrome = spawn(process.env.CHROME_BIN || 'google-chrome', [
  '--headless=new', '--no-sandbox', '--no-first-run', '--no-default-browser-check',
  '--disable-extensions', '--disable-background-networking', '--remote-debugging-port=0',
  `--user-data-dir=${profile}`, 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
let socket;
try {
  const endpoint = await new Promise((resolve, reject) => {
    let output = '';
    const timeout = setTimeout(() => reject(new Error('Chrome startup timed out')), 20000);
    chrome.on('error', error => { clearTimeout(timeout); reject(error); });
    chrome.on('exit', code => { clearTimeout(timeout); reject(new Error(`Chrome exited ${code}: ${output.slice(-1000)}`)); });
    chrome.stderr.on('data', chunk => {
      output += chunk.toString();
      const match = output.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) { clearTimeout(timeout); resolve(match[1]); }
    });
  });
  socket = new WebSocket(endpoint);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let nextId = 1;
  const pending = new Map();
  const listeners = new Map();
  const errors = [];
  const requests = [];
  socket.addEventListener('message', event => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const waiter = pending.get(message.id);
      if (!waiter) return;
      clearTimeout(waiter.timeout);
      pending.delete(message.id);
      if (message.error) waiter.reject(new Error(message.error.message));
      else waiter.resolve(message.result);
    } else {
      if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
      if (message.method === 'Network.requestWillBeSent') requests.push(message.params.request.url);
      listeners.get(message.method)?.forEach(callback => callback(message.params));
    }
  });
  function send(method, params = {}, sessionId) {
    return new Promise((resolve, reject) => {
      const id = nextId++;
      const timeout = setTimeout(() => { pending.delete(id); reject(new Error(`CDP timeout: ${method}`)); }, 20000);
      pending.set(id, { resolve, reject, timeout });
      socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }
  const target = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId: target.targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  await call('Page.enable');
  await call('Runtime.enable');
  await call('Network.enable');
  async function evaluate(expression) {
    const result = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  }
  async function navigate(route) {
    const loaded = new Promise(resolve => {
      const callback = () => { listeners.get('Page.loadEventFired').delete(callback); resolve(); };
      if (!listeners.has('Page.loadEventFired')) listeners.set('Page.loadEventFired', new Set());
      listeners.get('Page.loadEventFired').add(callback);
    });
    await call('Page.navigate', { url: `${base}${route}` });
    await loaded;
  }
  await call('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] });
  await navigate('/');
  assert.equal(await evaluate('document.querySelector("h1").textContent'), 'Engineering handbook');
  assert.equal(await evaluate('getComputedStyle(document.body).backgroundColor'), 'rgb(251, 249, 244)');
  assert.equal(await evaluate('document.querySelector(".brand img").getAttribute("src")'), '/assets/seedworks.svg');
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true);
  const screenshot = path.join(profile, 'desktop.png');
  await writeFile(screenshot, Buffer.from((await call('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
  await navigate('/auth/oauth/');
  assert.equal(await evaluate('document.querySelector("h1").textContent'), 'OAuth SSO, end to end');
  await navigate('/auth/oauth/');
  assert.equal(await evaluate('document.querySelector("h1").textContent'), 'OAuth SSO, end to end');
  await navigate('/search/');
  const matches = await evaluate(`new Promise(resolve => {
    const input = document.querySelector('#search-input');
    const status = document.querySelector('#search-status');
    const observer = new MutationObserver(() => {
      if (status.textContent.includes('matching')) { observer.disconnect(); resolve(document.querySelectorAll('.search-result').length); }
    });
    observer.observe(status, {childList:true,subtree:true});
    input.value = 'planWeek'; input.dispatchEvent(new Event('input'));
  })`);
  assert.ok(matches > 0);
  assert.equal(await evaluate('document.querySelector(".search-result a").getAttribute("href").startsWith("/")'), true);
  await evaluate(`document.querySelector('#search-input').value = 'no-such-wiki-term-92837'; document.querySelector('#search-input').dispatchEvent(new Event('input'))`);
  assert.equal(await evaluate('document.querySelectorAll(".search-result").length'), 0);
  assert.equal(await evaluate('document.querySelector("#search-status").textContent'), '0 matching pages.');
  await call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
  assert.equal(await evaluate('matchMedia("(prefers-color-scheme: dark)").matches'), true);
  assert.equal(await evaluate('getComputedStyle(document.body).backgroundColor'), 'rgb(19, 20, 18)');
  await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await navigate('/banana/');
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true);
  assert.equal(await evaluate('getComputedStyle(document.querySelector("#sidebar")).display'), 'none');
  await evaluate('document.querySelector("#menu-toggle").click()');
  assert.equal(await evaluate('document.querySelector("#menu-toggle").getAttribute("aria-expanded")'), 'true');
  await call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' });
  assert.equal(await evaluate('document.querySelector("#menu-toggle").getAttribute("aria-expanded")'), 'false');
  await navigate('/coconut/files/');
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true);
  await call('Emulation.setDeviceMetricsOverride', { width: 320, height: 740, deviceScaleFactor: 1, mobile: true });
  assert.equal(await evaluate('document.documentElement.scrollWidth <= innerWidth'), true);
  await call('Emulation.setScriptExecutionDisabled', { value: true });
  await navigate('/coconut/');
  assert.equal(await evaluate('getComputedStyle(document.querySelector("#sidebar")).display !== "none"'), true);
  await call('Emulation.setScriptExecutionDisabled', { value: false });
  assert.deepEqual(errors, []);
  assert.ok(requests.every(url => url.startsWith(base) || url === 'about:blank'), 'Unexpected external runtime request');
  console.log('Browser checks passed: desktop/mobile, nested routes, search, menu/Escape, no-JS navigation, no external requests or uncaught errors.');
  // Copy only the generated screenshot; never expose/use an existing browser profile.
  const preview = path.join(tempRoot, 'seedworks-wiki-desktop.png');
  await writeFile(preview, await readFile(screenshot));
  console.log(`Desktop screenshot: ${preview}`);
} finally {
  socket?.close();
  const exited = new Promise(resolve => chrome.once('exit', resolve));
  if (chrome.exitCode === null && chrome.signalCode === null) { chrome.kill('SIGTERM'); await exited; }
  await new Promise(resolve => server.close(resolve));
  await rm(profile, { recursive: true, force: true });
}
