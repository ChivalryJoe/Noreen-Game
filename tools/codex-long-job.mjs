import { spawn } from 'node:child_process';
import { EventEmitter } from 'node:events';
import { mkdir, open, readFile, rename, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createInterface } from 'node:readline';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const SESSION_ID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const BUFFER_MS = 120_000;
const CONTINUE = '繼續上一輪工作。先確認進度檔和工作區，從未完成處接著做，已完成的步驟不要重跑。';
const USAGE = 'node tools/codex-long-job.mjs start "工作內容" [--auto-review]\n'
  + 'node tools/codex-long-job.mjs start --prompt-file <檔案> [--auto-review] [--subagents]\n'
  + 'node tools/codex-long-job.mjs resume <工作階段 ID> [--reset-at <含時區的 ISO 時間>] [--auto-review]\n'
  + 'node tools/codex-long-job.mjs status <工作階段 ID>';

// App-server timestamps are Unix seconds. If two windows are exhausted, both
// must reset before the same turn can continue.
export function quotaReset(account, now) {
  const snapshots = [account?.rateLimits, ...Object.values(account?.rateLimitsByLimitId ?? {})];
  const exhausted = snapshots.flatMap(snapshot => {
    if (!snapshot || snapshot.spendControlReached) return [];
    if (snapshot.rateLimitReachedType && snapshot.rateLimitReachedType !== 'rate_limit_reached') return [];
    return [snapshot.primary, snapshot.secondary].filter(window => window?.usedPercent >= 100);
  });
  if (!exhausted.length || exhausted.some(window => !Number.isSafeInteger(window.resetsAt))) return null;
  const epoch = Math.max(...exhausted.map(window => window.resetsAt)) * 1000;
  return epoch > now && epoch <= 8.64e15 ? epoch : null;
}

export function manualReset(value) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d(?::\d\d)?(?:Z|[+-]\d\d:\d\d)$/.test(value)) {
    throw new Error('請輸入包含時區的 ISO 日期和時間');
  }
  const epoch = Date.parse(value);
  if (!Number.isFinite(epoch)) throw new Error('重置時間無效');
  return epoch;
}

// An injectable clock keeps the restart behavior testable without spending quota.
export async function followJob({ record, turn, persist, waitUntil, now = Date.now }) {
  while (true) {
    if (record.resetAt) {
      await waitUntil(record.resetAt + BUFFER_MS);
      record.lastResetAt = record.resetAt;
      record.resetAt = null;
    }
    record.status = 'running';
    await persist(record);
    let result;
    try {
      result = await turn();
    } catch (error) {
      record.status = 'stopped';
      await persist(record);
      throw error;
    }
    if (result.status === 'completed') {
      record.status = 'completed';
      await persist(record);
      return record;
    }
    if (result.error?.codexErrorInfo !== 'usageLimitExceeded') {
      record.status = 'stopped';
      await persist(record);
      throw new Error(result.error?.message ?? 'Codex 工作已中止');
    }
    const resetAt = quotaReset(result.account, now());
    if (!resetAt || resetAt <= (record.lastResetAt ?? 0)) {
      record.status = 'needs-reset-time';
      await persist(record);
      throw new Error('無法取得新的重置時間。請在介面確認時間後，用 resume 和 --reset-at 接續。');
    }
    record.status = 'waiting';
    record.resetAt = resetAt;
    await persist(record);
  }
}

// Local app-server stdio transport. Do not print raw protocol events, which can
// contain conversation text, command output, or private metadata.
export function openServer(cwd, command = ['codex', 'app-server', '--stdio']) {
  const [program, ...args] = command;
  const child = spawn(program, args, { cwd, stdio: ['pipe', 'pipe', 'inherit'], windowsHide: true });
  const lines = createInterface({ input: child.stdout });
  const events = new EventEmitter(), pending = new Map(), completed = new Map(), terminalErrors = new Map();
  let seq = 0, ended;
  const closed = new Promise(resolve => {
    const finish = error => {
      if (ended) return;
      ended = error;
      for (const request of pending.values()) request.reject(error);
      pending.clear();
      resolve(error);
    };
    child.once('error', finish);
    child.stdin.on('error', finish);
    child.once('close', code => finish(new Error(`Codex 程序已結束（代碼 ${code ?? '未知'}）`)));
  });
  function send(message) {
    if (ended) throw ended;
    child.stdin.write(JSON.stringify(message) + '\n');
  }
  lines.on('line', line => {
    let message;
    try { message = JSON.parse(line); } catch { return; }
    if (message.method && message.id != null) {
      // An unattended process cannot approve a tool or supply further input.
      if (!ended) send({ id: message.id, error: { code: -32601, message: 'Unattended client cannot approve or provide input.' } });
    } else if (message.id != null) {
      const request = pending.get(message.id);
      if (!request) return;
      pending.delete(message.id);
      if (message.error) request.reject(new Error(message.error.message));
      else request.resolve(message.result);
    } else if (message.method === 'turn/completed') {
      const { turn } = message.params;
      if (!turn.error?.codexErrorInfo && terminalErrors.has(turn.id)) turn.error = terminalErrors.get(turn.id);
      completed.set(turn.id, turn);
      events.emit(turn.id, turn);
    } else if (message.method === 'error' && !message.params.willRetry) {
      terminalErrors.set(message.params.turnId, message.params.error);
    } else if (message.method === 'item/agentMessage/delta') {
      process.stdout.write(message.params.delta);
    }
  });
  function call(method, params = {}) {
    if (ended) return Promise.reject(ended);
    const id = ++seq;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        reject(new Error(`Codex 沒有回應 ${method}`));
      }, 30_000);
      pending.set(id, {
        resolve: result => { clearTimeout(timer); resolve(result); },
        reject: error => { clearTimeout(timer); reject(error); }
      });
      send({ id, method, params });
    });
  }
  return {
    call,
    async init() {
      await call('initialize', { clientInfo: { name: 'project-long-job', version: '1.0.0' } });
      send({ method: 'initialized' });
    },
    async turn(threadId, prompt) {
      const result = await call('turn/start', { threadId, input: [{ type: 'text', text: prompt, text_elements: [] }] });
      const id = result.turn.id;
      return completed.get(id) ?? await Promise.race([
        new Promise(resolve => events.once(id, resolve)),
        closed.then(error => { throw error; })
      ]);
    },
    close() {
      lines.close();
      child.stdin.destroy();
      if (!ended) child.kill();
    }
  };
}

async function waitUntil(epoch, signal) {
  console.log(`\n預計於 ${new Date(epoch).toLocaleString()} 接續。`);
  while (Date.now() < epoch) {
    await delay(Math.max(0, Math.min(60_000, epoch - Date.now())), undefined, { signal });
  }
  signal.throwIfAborted();
}

async function main(args) {
  const [mode, ...input] = args;
  const requestedReview = input.includes('--auto-review');
  const requestedAgents = input.includes('--subagents');
  const rest = input.filter(arg => arg !== '--auto-review' && arg !== '--subagents');
  const cwd = process.cwd();
  const dir = path.join(cwd, '.scratch', 'codex-long-job');
  if (!mode || mode === '--help') { console.log(USAGE); return; }
  if (!['start', 'resume', 'status'].includes(mode)) throw new Error(USAGE);
  let threadId, server, lock, lockHandle, firstPrompt = CONTINUE;
  const abort = new AbortController();
  function stop() {
    abort.abort(new Error('已停止。進度檔仍可供 resume 使用。'));
    server?.close();
  }
  const threadOptions = autoReview => ({
    cwd, sandbox: 'workspace-write', approvalPolicy: autoReview ? 'on-request' : 'never',
    ...(autoReview ? { approvalsReviewer: 'auto_review' } : {})
  });
  const startServer = subagents => openServer(cwd, subagents
    ? ['codex', 'app-server', '--stdio', '--enable', 'multi_agent_v2']
    : undefined);
  await mkdir(dir, { recursive: true });
  try {
    if (mode === 'start') {
      if (rest.length === 2 && rest[0] === '--prompt-file') {
        firstPrompt = (await readFile(rest[1], 'utf8')).replace(/^\uFEFF/, '');
      } else if (rest.length === 1) firstPrompt = rest[0];
      else throw new Error(USAGE);
      if (!firstPrompt.trim()) throw new Error(USAGE);
      server = startServer(requestedAgents);
      await server.init();
      threadId = (await server.call('thread/start', threadOptions(requestedReview))).thread.id;
    } else {
      threadId = rest[0];
      if (rest.length !== 1 && !(mode === 'resume' && rest.length === 3 && rest[1] === '--reset-at')) {
        throw new Error(USAGE);
      }
    }
    if (!SESSION_ID.test(threadId ?? '')) throw new Error('需要指定有效的 Codex 工作階段 ID');
    threadId = threadId.toLowerCase();
    const file = path.join(dir, threadId + '.json');
    const record = await readFile(file, 'utf8').then(JSON.parse, error => {
      if (error.code !== 'ENOENT' || mode === 'status') throw error;
      return { threadId, status: 'new', resetAt: null, lastResetAt: null, autoReview: requestedReview, subagents: requestedAgents };
    });
    if (mode === 'status') { console.log(JSON.stringify(record, null, 2)); return; }
    if (requestedReview) record.autoReview = true;
    if (requestedAgents) record.subagents = true;
    lock = file + '.lock';
    try {
      lockHandle = await open(lock, 'wx');
      await lockHandle.writeFile(String(process.pid));
    } catch (error) {
      if (error.code === 'EEXIST') throw new Error(`此工作已有鎖定檔：${lock}`);
      throw error;
    }
    process.once('SIGINT', stop);
    process.once('SIGTERM', stop);
    if (rest[1] === '--reset-at') {
      record.resetAt = manualReset(rest[2]);
      record.status = 'waiting';
    } else if (record.status === 'needs-reset-time') {
      throw new Error('需要用 --reset-at 提供 Codex 顯示的重置時間。');
    }
    if (record.status === 'completed') { console.log('這項工作已完成。'); return; }
    console.log(`工作階段 ${threadId}\n進度 ${file}`);
    const persist = async data => {
      const temporary = file + '.tmp';
      const resetAtUtc = data.resetAt ? new Date(data.resetAt).toISOString() : null;
      await writeFile(temporary, JSON.stringify({ ...data, resetAtUtc }, null, 2) + '\n');
      await rename(temporary, file);
    };
    await persist(record);
    await followJob({
      record, persist, waitUntil: epoch => waitUntil(epoch, abort.signal),
      async turn() {
        abort.signal.throwIfAborted();
        if (!server) {
          server = startServer(record.subagents);
          await server.init();
          await server.call('thread/resume', { ...threadOptions(record.autoReview), threadId });
        }
        const result = await server.turn(threadId, firstPrompt);
        firstPrompt = CONTINUE;
        if (result.error?.codexErrorInfo === 'usageLimitExceeded') {
          result.account = await server.call('account/rateLimits/read').catch(() => null);
        }
        server.close();
        server = null;
        return result;
      }
    });
    console.log('\n本輪 Codex 已完成。');
  } finally {
    process.off('SIGINT', stop);
    process.off('SIGTERM', stop);
    server?.close();
    if (lockHandle) {
      await lockHandle.close();
      await unlink(lock);
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
}
