// 電腦端小工具共用的零件:找 Chrome / Edge、本機靜態伺服器(selftest.mjs 和 ingest.mjs 都用)。
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

export function chrome() {
  const W = ['PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA'].flatMap(v => process.env[v] ? [path.join(process.env[v], 'Google', 'Chrome', 'Application', 'chrome.exe'), path.join(process.env[v], 'Microsoft', 'Edge', 'Application', 'msedge.exe')] : []);
  return [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ...W].find(p => p && fs.existsSync(p));
}
export const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
// handler(q, s, urlPath) 回傳 true = 它處理掉了;沒處理就當靜態檔案(只給 root 底下、不給點開頭的路徑)
export function serve(root, handler) {
  return http.createServer((q, s) => {
    const end = (code, body = '', type) => { s.writeHead(code, Object.assign({ 'Cache-Control': 'no-store' }, type ? { 'Content-Type': type } : {})); s.end(body); };
    let u; try { u = decodeURIComponent(new URL(q.url, 'http://x').pathname); } catch { return end(400); }
    if (handler && handler(q, s, u, end)) return;
    const f = path.resolve(root, '.' + u);
    if (!(f.startsWith(root + path.sep) && !/(^|[\/])\./.test(path.relative(root, f))) || !fs.existsSync(f) || !fs.statSync(f).isFile()) return end(404);
    end(200, fs.readFileSync(f), TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream');
  });
}
