// 真實音效(uikit.js 的 sfx):有檔案就放錄音,載不到放合成音,關聲音就安靜,中途關掉會停。用法:node tools/sfx_test.js
const { run } = require('./trip_test/lib');
run('sfx', async ({ open, ok }) => {
  const [pg, er] = await open(); await pg.mouse.click(2, 2); await pg.evaluate(() => setMute(false));
  const go = f => pg.evaluate(f);
  await go(() => { window.synth = 0; window.nap = ms => new Promise(r => setTimeout(r, ms)); window.play = async k => { synth = 0; sfx(k, [[0, .1], [3, 0]], () => synth++); await nap(900); return [SFX_ON.size, synth]; }; });
  for (const k of ['flush', 'fireworks', 'fireworks-far']) ok(await go(`(async () => { sfxLoad('${k}'); await nap(300); const r = await play('${k}'), b = await SFX_BUF['${k}']; sfxStop(); await nap(50); return r.join() === '1,0' && b.duration > 3 && b.duration < 12 && !SFX_ON.size; })()`), k + ':放錄音,停得掉');
  ok(await go(async () => { const r = await play('nope'); return r.join() === '0,1' && !SFX_GET.nope && !SFX_BUF.nope; }), '載不到:只放一次合成音,下次會再試');
  ok(await go(async () => { sfx('flush', [[0, .1], [3, 0]]); await nap(200); const a = SFX_ON.size; setMute(true); await nap(50); const b = SFX_ON.size, c = await play('flush'); setMute(false); return a === 1 && !b && c.join() === '0,0'; }), '關聲音:正在放的停掉,之後不放');
  ok(await go(async () => { sfxStop(); SND.flush(); SND.flush(); await nap(200); return SFX_ON.size === 2; }), '連按兩次沖水不出錯');
  ok(await go(async () => { sfxStop(); townData(); townMap(); await nap(400); const quiet = !SFX_ON.size; tmFireworks(true); await nap(300); const big = SFX_ON.size; home(); await nap(100); return quiet && big === 2 && !SFX_ON.size; }), '小鎮慶典:近的和遠的煙火一起放,離開就停');
  ok(!er.length, '沒有錯誤訊息 ' + er.slice(0, 3).join(' | '));
});
