// 遊戲裡看到的介紹、題目、條件,要和查證過的版本(31ed209)一樣;有改過的一定要列在 CHG,寫原因
const { execFileSync } = require('child_process'), vm = require('vm'), fs = require('fs'), path = require('path'), { run } = require('./lib');
const BASE = '31ed209', CHG = {
  'loc:izumo': '大草繩的重量:島根縣寫 4.4 公噸,國土交通省寫 5.2 公噸,改寫「好幾公噸」',
  'q:以前人們把釧路川的一段拉直': '研究說是泥沙讓赤楊林變大,不是草長不好',
  'loc:nmmba': '鯨魚模型「和真的一樣大」只有館方說,改「巨大的」',
  'loc:kumamoto': '「正在放回」改成修復工作還在進行',
  'loc:zhiben': '溫泉最熱超過九十度(原本寫九十多度)',
  'loc:shimonoseki': '「像河一樣快」和「各地的河豚都送來」說太滿,改成水流很快、很多河豚',
  'q:shimonoseki 下關人說': '同上,河豚集中地的說法',
  'q:maolin 冬天到處都冷': '茂林山谷冬天比較溫暖,不能說到處都冷',
  'q:maolin 紫斑蝶的翅膀會閃藍紫色': '是鱗片構造造成的顏色,不是單純反射',
  'q:maolin 紫斑蝶一生只來茂林一次': '「沒有長輩帶路」只有一個機構,改成兩個都支持的說法',
  'q:kushiro 走在釧路濕原的蘆葦叢裡': '「踩起來像海綿」找不到第二個來源,改問泥炭是什麼堆成的;選項跟著改',
};      // { 'loc:景點 id' | 'q:題目開頭' | 'feat:景點 id': '原因' }
run('text', async ({ open, ok, root }) => {
  const old = f => execFileSync('git', ['show', BASE + ':./' + f], { cwd: root, encoding: 'utf8', maxBuffer: 1e8 }).replace(/\r\n/g, '\n');
  const o = JSON.parse(vm.runInNewContext(old('triptext.js') + '\n;JSON.stringify({ L: TT_LOC, Q: TT_Q })'));
  const row = t => Object.fromEntries(t.split('\n').filter(l => /^\|.*\|.*\|/.test(l)).map(l => [l.split('|').slice(1, 3).map(x => x.trim()).join('/'), l]));
  const a = row(old('docs/trip-feats.md')), b = row(fs.readFileSync(path.join(root, 'docs/trip-feats.md'), 'utf8').replace(/\r\n/g, '\n'));
  const [pg, er] = await open({ live: '新北市淡水區' });
  const r = await pg.evaluate(o => {
    const by = id => LOCS.find(l => l.id === id), all = l => JSON.stringify(l.quiz);
    return { L: Object.keys(o.L).filter(id => by(id).blurb !== o.L[id]), Q: Object.entries(o.Q).flatMap(([id, qs]) => qs.filter(q => { const s = all(by(id)); return ![q[0], q[1], q[2], q[3], q[4]].every(x => s.includes(JSON.stringify(x).slice(1, -1))); }).map(q => id + ' ' + q[0].slice(0, 20))), nl: Object.keys(o.L).length, nq: Object.values(o.Q).flat().length, k: Object.keys(LOCS[0]).join() };
  }, o);
  const un = (k, l) => l.filter(x => !Object.keys(CHG).some(c => c.startsWith(k + ':') && x.startsWith(c.slice(k.length + 1))));
  ok(r.nl === 138 && !un('loc', r.L).length, '138 篇介紹一樣 ' + un('loc', r.L).slice(0, 5)); ok(r.nq === 828 && !un('q', r.Q).length, '828 題一樣 ' + un('q', r.Q).length + ' ' + un('q', r.Q).slice(0, 5));
  const d = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k]); ok(Object.keys(a).length >= 189 && !un('feat', d).length, `189 個條件一樣(${Object.keys(a).length} 列)` + un('feat', d).slice(0, 5)); ok(!er.length, '沒有錯誤 ' + er.slice(0, 3));
  if (process.argv.includes('-k')) console.log(r.k);
});
