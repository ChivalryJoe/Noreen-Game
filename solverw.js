'use strict';
/* ===== 求解器 Worker:把純資料物件(PK…)的函式原始碼組成 Blob Worker,求解器只需要保留一份 =====
   通訊 {id, args} → {id, r} 或 {id, err};只傳純資料。一次只算一個:新的要求進來或 cancel() 就把舊的 Worker 關掉。
   沒有 Worker、建立失敗、出錯、太久沒回覆:無聲退回主執行緒同步算,這次遊玩不再開 Worker。 */
let SOLVERW_OFF = false, SOLVERW_OK = false;      // OK:這次遊玩真的收到過 Worker 的答案
const SOLVERW_WAIT = 3000;
const solverState = () => SOLVERW_OFF ? 'Fallback(退回主執行緒)' : SOLVERW_OK ? 'Worker' : '尚未使用(停車場走一步,或寄居蟹走偏後按提示)';      // ?debug 顯示用
// wait:等多久算沒回覆;fallback:退回主執行緒時改用的算法(例如上限小一點,才不會卡太久)
function solverWorker(name, obj, skip = [], { wait = SOLVERW_WAIT, fallback } = {}) {
  const part = (k, v) => typeof v !== 'function' ? k + ':' + JSON.stringify(v) : String(v).startsWith(k + '(') ? String(v) : k + ':' + String(v);      // startsWith:solve(…) {…} 這種簡寫寫法
  const src = 'const ' + name + '={' + Object.entries(obj).filter(([k]) => !skip.includes(k)).map(([k, v]) => part(k, v)).join(',\n') +
    '};onmessage=e=>{const{id,args}=e.data;try{postMessage({id,r:' + name + '.solve(...args)})}catch(x){postMessage({id,err:String(x)})}}';
  let w = null, url = '', job = null, seq = 0;
  const kill = () => { if (w) w.terminate(); w = null; if (url) URL.revokeObjectURL(url); url = ''; };
  const done = (j, r) => { if (job !== j) return; job = null; clearTimeout(j.t); j.ok(r); };
  const local = j => Promise.resolve().then(() => { if (job === j) done(j, fallback ? fallback(...j.args) : obj.solve(...j.args)); });
  const fail = () => { SOLVERW_OFF = true; kill(); if (job) { clearTimeout(job.t); local(job); } };
  const cancel = () => { if (!job) return; clearTimeout(job.t); job = null; kill(); };      // 正在算的直接關掉,不排隊
  return {
    // 回傳 obj.solve(...args) 的結果;被取消或被下一次 ask 取代的,永遠不會有回覆
    ask(...args) {
      cancel();
      return new Promise(ok => {
        const j = job = { id: ++seq, args, ok, t: 0 };
        if (SOLVERW_OFF) return local(j);
        try {
          if (!w) {
            url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
            w = new Worker(url);
            w.onmessage = e => { if (!job || e.data.id !== job.id) return; if (e.data.err) return fail(); SOLVERW_OK = true; done(job, e.data.r); };
            w.onerror = e => { e.preventDefault(); fail(); };
            w.onmessageerror = () => fail();
          }
          j.t = setTimeout(fail, wait);
          w.postMessage({ id: j.id, args });
        } catch (e) { fail(); }
      });
    },
    cancel,
    stop() { cancel(); kill(); }
  };
}
