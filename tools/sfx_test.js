// 真實音效(uikit.js 的 sfx):有檔案就放錄音,載不到放合成音,關聲音就安靜,中途關掉會停。用法:node tools/sfx_test.js
const { run } = require('./trip_test/lib');
run('sfx', async ({ open, ok }) => {
  const [pg, er] = await open(); await pg.mouse.click(2, 2); await pg.evaluate(() => setMute(false));
  const go = f => pg.evaluate(f);
  const line = '測試配音';
  const key = await pg.evaluate(t => vkey('guide', cleanSpeech(t)), line);
  await pg.route('**/audio/' + key + '.mp3', route => route.fulfill({ path: 'audio/sfx/flush.mp3', contentType: 'audio/mpeg' }));
  await pg.waitForFunction(() => AUDIO_SET !== null);
  await pg.evaluate(t => {
    AUDIO_SET.add(vkey('guide', cleanSpeech(t)));
    say(t);
  }, line);
  await pg.waitForFunction(() => curAudio && curAudio.currentTime > .15);
  const pausedAt = await go(() => {
    curAudio.pause();
    window.dispatchEvent(new Event('pageshow'));
    return curAudio.currentTime;
  });
  ok(await pg.waitForFunction(t => curAudio && curAudio.currentTime > t + .1, pausedAt, { timeout: 4000 }).then(() => true, () => false), '回到遊戲後接著播放中斷的配音');
  await go(() => stopVoice());
  const segment = await pg.evaluateHandle(t => {
    const box = document.createElement('div');
    box.textContent = t[0];
    document.body.appendChild(box);
    RA.read(box, () => say(t), { full: t, page: t[0], replay: false });
    return { audio: curAudio, box };
  }, line);
  await pg.waitForFunction(({ audio }) => audio.paused && audio.currentTime > 0, segment);
  ok(await segment.evaluate(({ audio, box }) => {
    window.dispatchEvent(new Event('pageshow'));
    box.remove();
    return audio.paused && !audio.ended && !vBusy;
  }), '伴讀到本頁結尾後，回到遊戲也保持停止');
  await segment.dispose();
  await go(() => SND.pop());
  await pg.waitForFunction(() => AC.currentTime > .2);
  ok(await go(async () => {
    await AC.suspend();
    const start = AC.currentTime;
    const meter = AC.createAnalyser();
    meter.fftSize = 32768;
    TONE_OUT.connect(meter);
    const samples = new Float32Array(meter.fftSize);
    try {
      SND.eel();
      const deadline = performance.now() + 8000;
      while (performance.now() < deadline && AC.currentTime - start < .6) {
        await new Promise(r => setTimeout(r, 30));
        meter.getFloatTimeDomainData(samples);
        if (AC.currentTime > start && samples.some(x => Math.abs(x) > .01)) return true;
      }
      return false;
    } finally {
      TONE_OUT.disconnect(meter);
      if (AC.state !== 'running') AC.resume().catch(() => {});
    }
  }), '音訊中斷後不用再點螢幕，下一個音效就有聲音');
  await go(() => { window.synth = 0; window.nap = ms => new Promise(r => setTimeout(r, ms)); window.play = async k => { synth = 0; sfx(k, [[0, .1], [3, 0]], () => synth++); await nap(900); return [SFX_ON.size, synth]; }; });
  for (const k of ['flush', 'fireworks', 'fireworks-far']) ok(await go(`(async () => { sfxLoad('${k}'); await nap(300); const r = await play('${k}'), b = await SFX_BUF['${k}']; sfxStop(); await nap(50); return r.join() === '1,0' && b.duration > 3 && b.duration < 12 && !SFX_ON.size; })()`), k + ':放錄音,停得掉');
  ok(await go(async () => { const r = await play('nope'); return r.join() === '0,1' && !SFX_GET.nope && !SFX_BUF.nope; }), '載不到:只放一次合成音,下次會再試');
  ok(await go(async () => { sfx('flush', [[0, .1], [3, 0]]); await nap(200); const a = SFX_ON.size; setMute(true); await nap(50); const b = SFX_ON.size, c = await play('flush'); setMute(false); return a === 1 && !b && c.join() === '0,0'; }), '關聲音:正在放的停掉,之後不放');
  ok(await go(async () => { sfxStop(); SND.flush(); SND.flush(); await nap(200); return SFX_ON.size === 2; }), '連按兩次沖水不出錯');
  ok(await go(async () => { sfxStop(); townData(); townMap(); await nap(400); const quiet = !SFX_ON.size; tmFireworks(true); await nap(300); const big = SFX_ON.size; home(); await nap(100); return quiet && big === 2 && !SFX_ON.size; }), '小鎮慶典:近的和遠的煙火一起放,離開就停');
  ok(!er.length, '沒有錯誤訊息 ' + er.slice(0, 3).join(' | '));
});
