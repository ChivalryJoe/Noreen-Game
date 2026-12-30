import assert from 'node:assert/strict';
import test from 'node:test';
import { followJob, manualReset, openServer, quotaReset } from './codex-long-job.mjs';

const epoch = Date.parse('2030-01-01T00:00:00Z');
const window = (minutes, usedPercent = 100) => ({ resetsAt: epoch / 1000 + minutes * 60, usedPercent });
const limit = (primary, secondary) => ({
  status: 'failed', error: { codexErrorInfo: 'usageLimitExceeded' },
  account: { rateLimits: { primary, secondary } }
});
const done = { status: 'completed' };

function harness(results, record = {}) {
  const snapshots = [], waits = [];
  let now = epoch, turns = 0;
  return {
    snapshots, waits, turns: () => turns,
    run: () => followJob({
      record, now: () => now,
      turn: async () => { turns++; return results.shift(); },
      persist: async data => snapshots.push({ ...data }),
      waitUntil: async until => { waits.push(until); now = until; }
    })
  };
}

test('只等待已滿的時段，兩個同時滿額時採較晚的重置時間', () => {
  assert.equal(quotaReset(limit(window(10), window(60, 99)).account, epoch), epoch + 600_000);
  assert.equal(quotaReset(limit(window(10), window(60)).account, epoch), epoch + 3_600_000);
  assert.equal(quotaReset(limit(window(10), { usedPercent: 100 }).account, epoch), null);
  assert.equal(quotaReset(limit(window(-10)).account, epoch), null);
});

test('記錄重置時間後才等待，重置兩分鐘後自動接續', async () => {
  const h = harness([limit(window(10)), done]);
  assert.equal((await h.run()).status, 'completed');
  assert.deepEqual(h.waits, [epoch + 720_000]);
  assert.deepEqual(h.snapshots.map(x => x.status), ['running', 'waiting', 'running', 'completed']);
  assert.equal(h.snapshots[1].resetAt, epoch + 600_000);
});

test('重啟後沿用進度檔的重置時間', async () => {
  const h = harness([done], { status: 'waiting', resetAt: epoch + 600_000 });
  await h.run();
  assert.deepEqual(h.waits, [epoch + 720_000]);
  assert.equal(h.turns(), 1);
});

test('沒有新重置時間時保留狀態，避免無限重試', async () => {
  const h = harness([limit(window(10)), limit(window(10))]);
  await assert.rejects(h.run(), /無法取得新的重置時間/);
  assert.equal(h.snapshots.at(-1).status, 'needs-reset-time');
  assert.equal(h.waits.length, 1);
});

test('一般錯誤直接停止，成功則無需等待', async () => {
  const failed = harness([{ status: 'failed', error: { codexErrorInfo: 'rateLimitExceeded', message: 'Too many requests' } }]);
  await assert.rejects(failed.run(), /Too many requests/);
  assert.equal(failed.snapshots.at(-1).status, 'stopped');
  assert.deepEqual(failed.waits, []);
  const ok = harness([done]);
  assert.equal((await ok.run()).status, 'completed');
  assert.deepEqual(ok.waits, []);
});

test('手動指定時間需要明確時區', () => {
  assert.equal(manualReset('2030-01-01T08:00:00+08:00'), epoch);
  assert.throws(() => manualReset('2030-01-01T08:00:00'), /時區/);
});

test('用 stdio 對接工作階段、結束事件和額度查詢', async () => {
  const mock = `
    const rl = require('node:readline').createInterface({input:process.stdin});
    const send = m => console.log(JSON.stringify(m));
    rl.on('line', l => {
      const m=JSON.parse(l);
      if(m.method==='initialize') send({id:m.id,result:{}});
      if(m.method==='thread/resume') send({id:m.id,result:{thread:{id:m.params.threadId}}});
      if(m.method==='turn/start'){
        if(m.params.threadId!=='original') process.exit(3);
        send({method:'error',params:{turnId:'turn-1',willRetry:false,error:{codexErrorInfo:'usageLimitExceeded'}}});
        send({method:'turn/completed',params:{turn:{id:'turn-1',status:'failed',error:null}}});
        send({id:m.id,result:{turn:{id:'turn-1'}}});
      }
      if(m.method==='account/rateLimits/read') send({id:m.id,result:{rateLimits:{primary:{usedPercent:100,resetsAt:1893456600}}}});
    });
  `;
  const client = openServer(process.cwd(), [process.execPath, '-e', mock]);
  try {
    await client.init();
    const { thread } = await client.call('thread/resume', { threadId: 'original' });
    assert.equal((await client.turn(thread.id, '繼續')).error.codexErrorInfo, 'usageLimitExceeded');
    assert.equal(quotaReset(await client.call('account/rateLimits/read'), epoch), epoch + 600_000);
  } finally {
    client.close();
  }
});
