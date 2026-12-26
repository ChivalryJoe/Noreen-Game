// 等額度重置:撞到 Claude 的使用上限時,等到重置後才結束,結束就會叫醒 Claude。不是 AI,不花額度。
//   node limit-wait.mjs            在背景跑;沒撞到上限就一直等
//   node limit-wait.mjs selftest   用假紀錄測,不等
// 只用 Node 內建功能;Windows、Mac、雲端都一樣。用法看同一個資料夾的 SKILL.md。
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import assert from 'node:assert';

const SID = process.env.CLAUDE_CODE_SESSION_ID, AFTER = 2 * 6e4, EVERY = 6e4;

/** 這次工作的紀錄檔(檔名就是對話編號);找不到回傳 null */
function logFile(sid) {
  const root = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'projects');
  for (const d of fs.existsSync(root) ? fs.readdirSync(root) : []) { const f = path.join(root, d, sid + '.jsonl'); if (fs.existsSync(f)) return f; }
  return null;
}

/** 從紀錄算出現在的狀況。
 * @param {string} text 紀錄(一行一筆) @param {number} since 只看這個時間以後的
 * @returns {?{reset: number, kind: string}} 停在上限時回傳重置時間;沒撞到、或撞到以後已經接著做了,回傳 null */
export function stuck(text, since = 0) {
  let r = null;
  for (const l of text.split('\n')) {
    if (!l.includes('"assistant"')) continue;
    let o; try { o = JSON.parse(l); } catch { continue; }      // 最後一行可能還沒寫完
    if (o.type !== 'assistant' || Date.parse(o.timestamp) < since) continue;
    const q = o.quotaLimits;
    if (q && q.status === 'rejected' && q.resetsAt) r = { reset: q.resetsAt * 1000, kind: q.rateLimitType };
    else if (!o.isApiErrorMessage) r = null;                    // 之後有正常的回覆:已經接著做了
  }
  return r;
}

function selftest() {
  const T = Date.parse('2030-01-01T00:00:00Z'), at = m => new Date(T + m * 6e4).toISOString();
  const ok = m => JSON.stringify({ type: 'assistant', timestamp: at(m), message: {} });
  const hit = (m, reset, kind = 'five_hour') => JSON.stringify({ type: 'assistant', timestamp: at(m), isApiErrorMessage: true, quotaLimits: { status: 'rejected', resetsAt: (T + reset * 6e4) / 1000, rateLimitType: kind } });
  const err = m => JSON.stringify({ type: 'assistant', timestamp: at(m), isApiErrorMessage: true });
  const S = (...a) => stuck(a.join('\n'));
  assert.equal(S(ok(0), ok(1)), null, '沒撞到');
  assert.equal(S(ok(0), hit(1, 90)).reset, T + 90 * 6e4, '撞到');
  assert.equal(S(hit(1, 90), err(2)).reset, T + 90 * 6e4, '別的錯誤不算接著做');
  assert.equal(S(hit(1, 90), ok(95)), null, '已經接著做');
  assert.equal(S(hit(1, 90, 'seven_day')).kind, 'seven_day', '每週上限');
  assert.equal(S(hit(1, 90), hit(100, 390)).reset, T + 390 * 6e4, '又撞到一次,用新的時間');
  assert.equal(S(hit(1, 90), '{"type":"assistant","timest').reset, T + 90 * 6e4, '最後一行沒寫完');
  assert.equal(stuck(hit(1, 90), T + 5 * 6e4), null, '開工以前的不算');
  console.log('✓ limit-wait 8 項都通過');
}

if (process.argv[2] === 'selftest') selftest();
else if (process.argv[2] === 'at') { const r = stuck(fs.readFileSync(process.argv[3], 'utf8').split('\n').filter(l => { try { return Date.parse(JSON.parse(l).timestamp) <= Date.parse(process.argv[4]); } catch { return false; } }).join('\n')); console.log(r ? new Date(r.reset + AFTER).toString() : '沒有停在上限'); }   // 用舊紀錄重跑:at <紀錄檔> <時間>
else {
  const f = SID && logFile(SID); if (!f) { console.log('找不到這次工作的紀錄,沒辦法等額度重置。'); process.exit(1); }
  const t0 = Date.now(); let size = -1, r = null;
  for (;;) {
    const n = fs.statSync(f).size; if (n !== size) { size = n; r = stuck(fs.readFileSync(f, 'utf8'), t0); }      // 紀錄沒變就不重讀
    if (r && Date.now() >= r.reset + AFTER) break;
    await new Promise(z => setTimeout(z, EVERY));
  }
  console.log(`額度已經重置(${r.kind === 'seven_day' ? '每週' : '5 小時'}上限)。先看進度檔,從沒做完的地方接著做,停掉的子代理重新開,再重新執行 limit-wait.mjs。`);
}
