// ingest 的 git 流程測試:node eel_adventure/tools/test_git.mjs
// 用暫存的「假 GitHub」(bare 倉庫)測:pull 失敗會停、commit 只包含冒險檔案(不夾帶你其他沒 commit 的檔案)、push、壓縮歷史。
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let fail = 0; const ok = (n, p, i = '') => { console.log(`${p ? '✅' : '❌'} ${n}${p ? '' : '  ← ' + i}`); if (!p) fail++; };
const git = (cwd, ...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'core.autocrlf=false', ...a], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'eel-git-test-'));
const mkRemote = n => { const bare = path.join(TMP, n + '.git'); git(TMP, 'init', '--bare', '-b', 'main', bare); return bare; };
const PB = mkRemote('proto'), RB = mkRemote('inboxrepo'), PROTO = path.join(TMP, 'prototype'), REPO = path.join(TMP, 'Noreen-Game-inbox');
fs.cpSync(SRC, path.join(PROTO, 'eel_adventure'), { recursive: true, filter: s => !/[\\/](inbox|node_modules|\.git)([\\/]|$)/.test(s) });
fs.mkdirSync(path.join(PROTO, 'tools'), { recursive: true }); fs.copyFileSync(path.join(SRC, '..', 'tools', 'cutout.js'), path.join(PROTO, 'tools', 'cutout.js'));      // 上傳工具的去背演算法在 prototype/tools/cutout.js
for (const [d, b] of [[PROTO, PB], [REPO, RB]]) { fs.mkdirSync(d, { recursive: true }); git(d, 'init', '-b', 'main'); git(d, 'remote', 'add', 'origin', b); }
fs.writeFileSync(path.join(PROTO, 'index.html'), 'main game'); fs.writeFileSync(path.join(REPO, 'README.md'), '# inbox');
for (const d of [PROTO, REPO]) { git(d, 'add', '-A'); git(d, 'commit', '-m', 'init'); git(d, 'push', '-u', 'origin', 'main'); }
// 一張測試圖(2x2 的小 PNG 不行,要像樣一點:借 test_ingest 的做法太長,這裡用 Monster_1_1 的待機圖當原圖)
const idleSrc = fs.readFileSync(path.join(SRC, 'assets/bosses/Monster_1_1/Monster_1_1_idle.png'));
fs.mkdirSync(path.join(REPO, 'inbox/Monster_1_1'), { recursive: true }); fs.writeFileSync(path.join(REPO, 'inbox/Monster_1_1/Monster_1_1_idle.20261209-120000.png'), idleSrc);
git(REPO, 'add', '-A'); git(REPO, 'commit', '-m', '手機上傳'); git(REPO, 'push');
fs.writeFileSync(path.join(PROTO, 'index.html'), 'main game 改到一半(沒 commit)');      // 你本機其他沒 commit 的檔案
const ID = { GIT_AUTHOR_NAME: 't', GIT_AUTHOR_EMAIL: 't@t', GIT_COMMITTER_NAME: 't', GIT_COMMITTER_EMAIL: 't@t' };
const run = (...x) => spawnSync(process.execPath, [path.join(PROTO, 'eel_adventure/tools/ingest.mjs'), '--inbox', REPO, ...x], { encoding: 'utf8', timeout: 600000, env: { ...process.env, ...ID } });

let r = run('--yes'); const o = r.stdout + r.stderr; console.log(o.split('\n').slice(-14).join('\n'));
ok('ingest 成功結束', r.status === 0, o.slice(-300));
ok('成品倉庫:有一個 ingest commit,而且只含冒險檔案', /ingest/.test(git(PROTO, 'log', '-1', '--format=%s')) && git(PROTO, 'show', '--name-only', '--format=', 'HEAD').split('\n').every(f => f.startsWith('eel_adventure/')));
ok('成品倉庫:你沒 commit 的檔案沒被夾帶', /M index.html/.test(git(PROTO, 'status', '--short')));
ok('成品倉庫:已 push 到遠端', git(PROTO, 'rev-parse', 'HEAD') === git(PB, 'rev-parse', 'main'));
ok('上傳倉庫:原圖搬進 raw/,inbox 清空,已 push', fs.existsSync(path.join(REPO, 'raw/Monster_1_1/Monster_1_1_idle.20261209-120000.png')) && !fs.existsSync(path.join(REPO, 'inbox/Monster_1_1')) && git(REPO, 'rev-parse', 'HEAD') === git(RB, 'rev-parse', 'main'));

// 手機在 ingest 之前又 push 了東西 → 本機落後,pull --ff-only 會拉下來;若有分岔就要停
const other = path.join(TMP, 'phone'); git(TMP, 'clone', RB, other); fs.mkdirSync(path.join(other, 'inbox/Monster_1_1'), { recursive: true }); fs.writeFileSync(path.join(other, 'inbox/Monster_1_1/note.txt'), 'x'); git(other, 'add', '-A'); git(other, 'commit', '-m', 'phone'); git(other, 'push');
fs.writeFileSync(path.join(REPO, 'local.txt'), 'y'); git(REPO, 'add', '-A'); git(REPO, 'commit', '-m', '本機另外 commit(分岔)');
r = run('--yes'); ok('分岔時 git pull 失敗 → 停下來,不處理', r.status === 1 && /git pull 失敗/.test(r.stdout + r.stderr), (r.stdout + r.stderr).slice(-200));
git(REPO, 'reset', '--hard', 'origin/main'); git(REPO, 'pull', '--ff-only');

// 壓縮歷史:inbox 空、--compact --compact-yes
fs.mkdirSync(path.join(REPO, 'raw'), { recursive: true });
fs.mkdirSync(path.join(REPO, 'raw'), { recursive: true });
for (let k = 0; k < 3; k++) { fs.writeFileSync(path.join(REPO, 'raw', `blob${k}.bin`), Buffer.alloc(200000, k)); git(REPO, 'add', '-A'); git(REPO, 'commit', '-m', 'blob' + k); fs.rmSync(path.join(REPO, 'raw', `blob${k}.bin`)); git(REPO, 'add', '-A'); git(REPO, 'commit', '-m', 'del' + k); }
git(REPO, 'push'); const n0 = +git(REPO, 'rev-list', '--count', 'HEAD');
git(REPO, 'rm', '-q', '-r', '--cached', 'inbox', '--ignore-unmatch'); fs.rmSync(path.join(REPO, 'inbox'), { recursive: true, force: true });
if (git(REPO, 'status', '--porcelain')) { git(REPO, 'add', '-A'); git(REPO, 'commit', '-m', '清 inbox'); git(REPO, 'push'); }
r = run('--yes', '--compact', '--compact-yes'); const o3 = r.stdout + r.stderr;
ok('壓縮歷史:剩 1 個 commit(原本 ' + n0 + ' 個)', +git(REPO, 'rev-list', '--count', 'HEAD') === 1 && +git(RB, 'rev-list', '--count', 'main') === 1, o3.slice(-300));
ok('壓縮歷史:檔案內容沒少', fs.existsSync(path.join(REPO, 'raw/Monster_1_1/Monster_1_1_idle.20261209-120000.png')) && fs.existsSync(path.join(REPO, 'README.md')));
ok('壓縮歷史:記下 last_compact', !!JSON.parse(fs.readFileSync(path.join(PROTO, 'eel_adventure/progress.json'), 'utf8')).storage.last_compact);
fs.rmSync(TMP, { recursive: true, force: true });
console.log(fail ? `\n❌ ${fail} 項失敗` : '\n✅ git 流程測試全部通過'); process.exit(fail ? 1 : 0);
