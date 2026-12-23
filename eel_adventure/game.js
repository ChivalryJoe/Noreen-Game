'use strict';
/* ===== 花園鰻大冒險・闖關篇・遊戲引擎 =====
   畫面 1024×768;每秒固定更新 60 次(iPad 120Hz 也一樣快);canvas 依 devicePixelRatio × 舞台縮放放大(最多 2 倍,Retina 清楚)。
   攻擊只在 spec.json 的 hit_frames 那幾格觸發;受傷播 hurt F1~F3,倒下播 F4~F6 停在 F6。 */
(function () {
  const EA = window.EA, T = EA.T, ROWS = EA.ROWS, W = 1024, H = 768, PH = EA.PHYS;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b) => a + Math.random() * (b - a);
  const hit = (a, b) => Math.abs(a.x - b.x) * 2 < a.w + b.w && Math.abs(a.y - (a.lift || 0) - a.h / 2 - (b.y - (b.lift || 0) - b.h / 2)) * 2 < a.h + b.h;   // 方框:x 是中心、y 是腳底
  const hsh = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const FLY = { fly: 1, flyer: 1 };
  const ST_T = { freeze: 120, burn: 180, paralyze: 180 }, ST_IMM = 180;      // 持續幾格(60 格 = 1 秒);結束後 3 秒免疫,才不會一直被定住
  const DEF_PH = [{ at: 1, name: '第一階段', speed: 1, cd: 1, moves: ['melee', 'magic'] }, { at: .66, name: '第二階段', speed: 1.25, cd: .8, moves: ['melee', 'magic', 'ultimate'] }, { at: .33, name: '最終階段', speed: 1.5, cd: .6, moves: ['melee', 'magic', 'ultimate'], spread: 3 }];

  /* ---------- 聲音:assets/audio 有檔案就播檔案,沒有就用 Web Audio 合成 ---------- */
  const SYN = {
    jump: a => a.tone(380, 760, .12, 'square', .05), jump2: a => a.tone(520, 1040, .12, 'square', .045),
    melee: a => a.noise(.1, .13, 2200), hit: a => { a.noise(.06, .16, 900); a.tone(220, 90, .08, 'square', .06); },
    thunder: a => { a.noise(.26, .14, 3200); a.tone(900, 110, .24, 'sawtooth', .05); },
    heal: a => [523, 659, 784, 1047].forEach((f, i) => a.tone(f, f, .14, 'sine', .08, i * .07)),
    ultimate: a => { [262, 330, 392, 523].forEach((f, i) => a.tone(f, f * 2, .5, 'sawtooth', .035, i * .05)); a.noise(.6, .1, 1500); },
    hurt: a => a.tone(420, 120, .22, 'square', .08), coin: a => { a.tone(988, 988, .06, 'square', .045); a.tone(1319, 1319, .12, 'square', .045, .06); },
    defeat: a => a.tone(640, 80, .32, 'triangle', .13), checkpoint: a => [392, 523, 659, 784].forEach((f, i) => a.tone(f, f, .12, 'triangle', .08, i * .08)),
    spring: a => a.tone(200, 900, .25, 'sine', .12), break: a => a.noise(.2, .18, 700), orb: a => a.tone(300, 620, .14, 'sine', .05),
    boss: a => [110, 98, 82].forEach((f, i) => a.tone(f, f, .4, 'sawtooth', .07, i * .32)),
    clear: a => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => a.tone(f, f, .18, 'square', .055, i * .13)),
    select: a => a.tone(660, 880, .06, 'square', .035), nomp: a => a.tone(260, 200, .14, 'triangle', .06)
  };
  const SONG = {      // 每關 16 拍的小旋律(0 = C4,-1 休息),低音每 2 拍一個
    coast: { bpm: 112, mel: [7, 9, 12, 9, 7, 4, 2, 4, 7, 9, 12, 14, 12, 9, 7, -1], bass: [0, 0, 5, 5, 7, 7, 5, 5] },
    forest: { bpm: 96, mel: [4, 7, 9, 7, 4, 2, 0, 2, 4, 7, 9, 12, 9, 7, 4, -1], bass: [9, 9, 5, 5, 0, 0, 7, 7] },
    volcano: { bpm: 126, mel: [0, 3, 5, 7, 5, 3, 0, -1, 0, 3, 5, 10, 7, 5, 3, -1], bass: [0, 0, 8, 8, 10, 10, 7, 7] },
    snow: { bpm: 100, mel: [12, 11, 7, 4, 7, 11, 12, 14, 12, 11, 7, 4, 2, 4, 7, -1], bass: [0, 0, 4, 4, 9, 9, 7, 7] },
    sky: { bpm: 120, mel: [7, 10, 12, 14, 12, 10, 7, 5, 7, 10, 12, 15, 14, 12, 10, -1], bass: [0, 0, 3, 3, 5, 5, 7, 7] },
    boss: { bpm: 140, mel: [0, 0, 3, 0, 6, 5, 3, 0, 0, 0, 3, 0, 7, 6, 5, 3], bass: [0, 0, 0, 0, 1, 1, 1, 1] }
  };
  const AU = EA.Audio = {
    on: { sfx: true, bgm: true }, buf: {}, ctx: null, loaded: false, timer: 0, cur: null,
    ac() {
      if (!this.ctx) { const C = window.AudioContext || window.webkitAudioContext; if (C) try { this.ctx = new C(); } catch (e) { } }
      if (this.ctx && this.ctx.state !== 'running') this.ctx.resume().catch(() => { });
      return this.ctx;
    },
    async load(man, base) {      // 第一次碰螢幕時呼叫(iPad 規定要使用者操作後才能出聲)
      const c = this.ac(); if (!c || this.loaded) return; this.loaded = true;
      await EA.purgeAudio404();
      await Promise.all(((man.assets || {}).audio || []).map(async a => { try { const r = await fetch(base + a.file); if (r.ok) this.buf[a.id] = await c.decodeAudioData(await r.arrayBuffer()); } catch (e) { } }));
    },
    src(b, loop, v) { const c = this.ctx, s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = loop; g.gain.value = v; s.connect(g).connect(c.destination); s.start(); return s; },
    tone(f0, f1, d, type, v, at = 0) {
      const c = this.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d);
      g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .02);
    },
    noise(d, v, f, at = 0) {
      const c = this.ctx, n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0);
      for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n);
      const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; fl.type = 'lowpass'; fl.frequency.value = f; g.gain.value = v;
      s.connect(fl).connect(g).connect(c.destination); s.start(c.currentTime + at);
    },
    sfx(k) { if (!this.on.sfx || !this.ac()) return; try { const b = this.buf['sfx_' + k]; if (b) this.src(b, false, .8); else if (SYN[k]) SYN[k](this); } catch (e) { } },
    bgm(id, theme) {
      this.stopBgm(); if (!this.on.bgm) return; const c = this.ac(); if (!c) return;
      if (this.buf[id]) { this.cur = this.src(this.buf[id], true, .5); return; }
      const S = SONG[theme] || SONG.coast, step = 60 / S.bpm / 2; let n = 0, next = c.currentTime + .1;
      const note = (f, d, type, v, t) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(c.destination); o.start(t); o.stop(t + d + .02); };
      this.timer = setInterval(() => {
        if (next < c.currentTime) next = c.currentTime + .05;      // 分頁切回來時不要一次補播一大串音符
        while (next < c.currentTime + .3) {
          const m = S.mel[n % 16], b = S.bass[(n >> 1) % 8];
          if (m >= 0) note(262 * 2 ** (m / 12), step * .9, 'triangle', .03, next);
          if (n % 2 === 0) note(131 * 2 ** (b / 12), step * 1.8, 'sine', .045, next);
          next += step; n++;
        }
      }, 60);
    },
    stopBgm() { clearInterval(this.timer); this.timer = 0; if (this.cur) { try { this.cur.stop(); } catch (e) { } this.cur = null; } }
  };

  // 切到別的 App 再回來,iOS 會把聲音停住:回來時叫醒,叫不醒就等下一次碰螢幕(還沒建立就不建立)
  const wake = () => { if (AU.ctx && !document.hidden) AU.ac(); };
  document.addEventListener('visibilitychange', wake);
  ['pageshow', 'pointerdown', 'pointerup'].forEach(k => addEventListener(k, wake, true));

  /* ---------- 操作:鍵盤 + 觸控按鈕(preview.html 呼叫 EA.press) ---------- */
  const IN = EA.input = { held: {}, hit: new Set() };       // held 按住中;hit 這一格剛按下
  EA.press = (k, on) => { if (on && !IN.held[k]) IN.hit.add(k); IN.held[k] = !!on; };
  const KEYS = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'jump', w: 'jump', W: 'jump', ' ': 'jump', z: 'jump', Z: 'jump',
    x: 'melee', X: 'melee', j: 'melee', J: 'melee', c: 'magic', C: 'magic', k: 'magic', K: 'magic', q: 'switch', Q: 'switch', e: 'ult', E: 'ult', l: 'ult', L: 'ult', Escape: 'pause', p: 'pause', P: 'pause' };
  addEventListener('keydown', e => { const k = KEYS[e.key]; if (k && !/INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '')) { EA.press(k, true); e.preventDefault(); } });
  addEventListener('keyup', e => { const k = KEYS[e.key]; if (k) EA.press(k, false); });
  addEventListener('blur', () => { for (const k in IN.held) IN.held[k] = false; });

  /* ---------- 主角魔法:以後加新屬性魔法就在這裡加一個,再寫進 manifest.json 的 magics ---------- */
  const MAGIC = EA.MAGIC = {
    thunder: { name: '⚡ 雷魔法', icon: '⚡', cost: 20, cast(G, h) { G.shots.push({ from: 'hero', k: 'star', x: h.x + h.facing * 34, y: h.y - h.h * .62, vx: h.facing * 9.5, vy: 0, r: 16, dmg: Math.round(h.spec.stats.atk + 2), life: 60, t: 0, status: EA.attackOf(h.spec, 'magic').status, c: (EA.ELEM[EA.attackOf(h.spec, 'magic').element] || {}).c }); AU.sfx('thunder'); } },
    heal: { name: '💚 醫療魔法', icon: '💚', cost: 30, cast(G, h) { const add = Math.min(h.spec.magic_element === 'heal' ? 4 : 3, h.spec.stats.hp - h.hp); h.hp += add; G.fx.push({ k: 'heal', x: h.x, y: h.y - h.h / 2, t: 40, m: 40 }); G.say(h, add > 0 ? '+' + add + ' 體力' : '體力已經是滿的', '#2fbf63'); AU.sfx('heal'); } }
  };

  class Game {
    constructor(cv, D, hooks = {}) { Object.assign(this, { cv, D, h: hooks, g: cv.getContext('2d'), labels: true, running: false }); this.resize(); }
    resize() { const k = clamp((window.devicePixelRatio || 1) * (EA.scale || 1), 1, 2); this.k = k; this.cv.width = Math.round(W * k); this.cv.height = Math.round(H * k); if (this.B && !this.running) this.draw(); }
    start(sid, o = {}) {
      const D = this.D, S = D.stages[sid], hs = D.specs[o.hero] && !D.specs[o.hero]._err ? D.specs[o.hero] : D.specs.Hero_Xiaoju, st = hs.stats, B = EA.buildStage(S);
      for (const m of D.man.magics || []) if (MAGIC[m.id]) MAGIC[m.id].cost = m.cost;
      Object.assign(this, { sid, stage: S, B, acc: o.acc || '', labels: o.labels !== false, shots: [], fx: [], texts: [], warn: [], score: 0, coins: 0, kills: { minion: 0, miniboss: 0, boss: 0 },
        chest: false, deaths: 0, time: 0, shake: 0, stop: 0, flash: 0, lock: null, intro: null, state: 'play', cp: -1, killed: new Set(), look: 0 });
      this.magics = (o.magics || ['thunder', 'heal']).filter(m => MAGIC[m]); if (!this.magics.length) this.magics = ['thunder'];
      this.magic = this.magics.includes(o.magic) ? o.magic : this.magics[0];
      this.bento = o.bento && o.bento.length && EA.Bento ? EA.Bento.make(o.bento, { tier: o.tier, hero: hs.id }) : null;      // 便當(D-9):沒帶就跟以前完全一樣
      this.bb = []; this.bf = { atk: 1, guard: 0, sp: 1, jp: 1 };
      const hsB = this.bento && this.bento.hearts ? { ...hs, stats: { ...hs.stats, hp: hs.stats.hp + this.bento.hearts } } : hs;      // 愛心加成:最大體力多幾顆
      this.hero = { spec: hsB, x: (B.start.x + .5) * T, y: B.start.y * T, vx: 0, vy: 0, w: hs.box[0], h: hs.box[1], facing: 1, ground: true, jumps: 0, coyote: 0, buf: 0, cut: true,
        hp: hsB.stats.hp, mp: st.mp || 100, ult: 0, inv: 0, stun: 0, dead: 0, anim: new EA.Anim(hs) };
      this.items = B.items.map(it => ({ ...it, got: false }));
      this.foes = B.foes.map(f => this.mkFoe(f.id, (f.x + .5) * T, f.y * T, f.uid)).filter(Boolean);
      this.movers = B.movers.map(m => ({ ...m, t: 0, x: m.ax === 'x' ? m.x0 : m.x, y: m.ax === 'x' ? m.y : m.y0, dx: 0, dy: 0 }));
      this.arenas = B.arenas.map(a => ({ ...a, state: 'wait', foe: null }));
      this.bossRoom = B.boss ? { ...B.boss, state: 'wait', foe: null } : null;
      this.portal = B.portal ? { ...B.portal, open: false } : null;
      this.cps = B.cps.map(c => ({ ...c, on: false }));
      this.propIds = ((D.man.assets || {}).props || []).filter(a => a.id.indexOf('prop_' + B.theme + '_') === 0).map(a => a.id);
      this.safe = { x: this.hero.x, y: this.hero.y };
      this.banner = { t: 170, text: `第 ${sid} 關・${S.name}`, sub: S.intro || '' };
      if (o.resume) this.restore(o.resume);
      this.camX = clamp(this.hero.x - W * .45, 0, B.cols * T - W);
      this.music(); IN.hit.clear();
      this.running = true; this.last = 0; this.lag = 0;
      cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(t => this.loop(t));
    }
    halt() { this.running = false; cancelAnimationFrame(this.raf); AU.stopBgm(); }
    music() { const b = this.bossRoom && this.bossRoom.state === 'fight'; AU.bgm(b ? 'bgm_boss' : this.stage.bgm, b ? 'boss' : this.stage.theme); }
    loop(now) {
      if (!this.running) return;
      this.raf = requestAnimationFrame(t => this.loop(t));
      this.lag += Math.min(100, now - (this.last || now)); this.last = now;
      for (let n = 0; this.lag >= 1000 / 60 && n < 6; n++) { this.lag -= 1000 / 60; this.tick(); }
      this.draw(); if (this.h.frame) this.h.frame(this);
    }
    step(n = 1) { for (let k = 0; k < n; k++) this.tick(); }     // 測試用:直接快轉 n 格
    tick() {
      const I = EA.input;
      if (I.hit.has('pause') && this.state === 'play') { I.hit.clear(); if (this.h.pause) this.h.pause(); return; }
      if (this.state !== 'play') { I.hit.clear(); return; }
      if (this.stop > 0) { this.stop--; return; }                        // 打中的瞬間頓一下
      if (this.intro) { if (--this.intro.t <= 0) this.intro = null; I.hit.clear(); this.updFx(); this.updCamera(); return; }   // 登場卡:暫停一下(鏡頭照樣移過去,看得到魔王)
      if (this.banner && --this.banner.t <= 0) this.banner = null;
      this.time++; if (this.bb.length) this.tickBento();
      this.updMovers(); this.updHero(I); this.updFoes(); this.updShots(); this.updItems(); this.updArenas(); this.updFx(); this.updCamera();
      I.hit.clear();
    }

    /* ---------- 主角 ---------- */
    updHero(I) {
      const h = this.hero, st = h.spec.stats, an = h.anim;
      if (h.dead) { an.step(); h.vy = Math.min(PH.MAXFALL, h.vy + PH.G); this.move(h); if (--h.dead <= 0) this.respawn(); return; }
      if (h.inv > 0) h.inv--; if (h.stun > 0) h.stun--;
      this.tickStatus(h);
      if (this.held(h)) {      // 定住:動畫停在那一格,只剩重力;結冰時每按一下少 0.25 秒
        if (h.st.k === 'freeze' && ['left', 'right', 'jump', 'melee', 'magic', 'ult', 'switch'].some(k => I.hit.has(k))) { h.st.t -= 15; this.shake = Math.max(this.shake, 3); if (h.st.t <= 0) this.cure(h); }
        h.vx = 0; h.buf = 0; h.vy = Math.min(PH.MAXFALL, h.vy + PH.G); this.move(h); if (h.y > ROWS * T + 60) this.fall(); return;
      }
      h.mp = Math.min(st.mp || 100, h.mp + .06);
      const busy = EA.HIT_ACTS.includes(an.act) && !an.done && !an.manual;
      const dir = h.stun ? 0 : (I.held.right ? 1 : 0) - (I.held.left ? 1 : 0), ice = this.B.slippery && h.ground, top = st.speed * this.bf.sp * (busy && h.ground ? .55 : 1);
      if (dir) { h.vx = clamp(h.vx + dir * (h.ground ? (ice ? .25 : .9) : .55), -top, top); if (!busy) h.facing = dir; }
      else h.vx *= h.ground ? (ice ? .965 : .72) : .96;
      if (I.hit.has('jump')) h.buf = 8;                                   // 先按跳也算(落地前 8 格內)
      if (h.buf > 0 && !h.stun) {
        if (h.ground || h.coyote > 0) { h.vy = -st.jump * this.bf.jp; h.jumps = 1; this.jumped(h, 'jump'); }
        else if (h.jumps < 2) { h.vy = -st.jump * this.bf.jp * PH.JUMP2; h.jumps = 2; this.jumped(h, 'jump2'); this.fx.push({ k: 'ring', x: h.x, y: h.y - 6, t: 14, m: 14, c2: '#fff' }); }
      }
      if (h.buf > 0) h.buf--;
      if (!I.held.jump && !h.cut && h.vy < -4) { h.vy *= .5; h.cut = true; }   // 放開跳鍵:跳低一點
      if (!h.stun && !busy) {
        if (I.hit.has('melee')) this.heroAct('melee');
        else if (I.hit.has('magic')) { if (h.mp >= MAGIC[this.magic].cost) this.heroAct('magic'); else { AU.sfx('nomp'); this.say(h, '魔力不夠了', '#4a90e2'); } }
        else if (I.hit.has('ult')) { if (h.ult >= 100) this.heroAct('ultimate'); else this.say(h, '絕招能量還差 ' + Math.ceil(100 - h.ult) + '%', '#e0a000'); }
      }
      if (I.hit.has('switch') && this.magics.length > 1) { this.magic = this.magics[(this.magics.indexOf(this.magic) + 1) % this.magics.length]; AU.sfx('select'); this.say(h, MAGIC[this.magic].name, '#7a4fd6'); if (this.h.magic) this.h.magic(this.magic); }
      h.vy = Math.min(PH.MAXFALL, h.vy + PH.G);
      this.move(h);
      if (h.ground) { h.jumps = 0; h.coyote = 7; if (!h.onMover) this.safe = { x: h.x, y: h.y }; } else if (h.coyote > 0) h.coyote--;
      if (h.y > ROWS * T + 60) this.fall();
      if (!(EA.HIT_ACTS.includes(an.act) && !an.done && !an.manual) && (an.act !== 'hurt' || an.done) && !h.dead) {     // 重新判斷:這一格剛出招也不能被待機蓋掉
        if (!h.ground) an.setFrame('jump', clamp(Math.round((h.vy + 13) / 26 * 5), 0, 5));   // 跳躍格依上升/下降速度
        else an.loopAct(Math.abs(h.vx) > .7 ? 'walk' : 'idle');
      }
      an.step();
    }
    jumped(h, snd) { h.ground = false; h.coyote = 0; h.buf = 0; h.cut = false; h.onMover = null; AU.sfx(snd); }
    heroAct(act) {
      const h = this.hero;
      if (act === 'ultimate') { h.ult = 0; h.inv = Math.max(h.inv, 100); AU.sfx('ultimate'); this.shake = 10; } else AU.sfx(act === 'melee' ? 'melee' : 'select');
      h.anim.play(act, { onHit: fr => this.heroHit(act, fr), onEnd: () => h.anim.play('idle') });
    }
    heroHit(act, fr) {          // 只有 hit_frames 那幾格會進來
      const h = this.hero, st = h.spec.stats;
      if (act === 'melee') {
        const AT = EA.attackOf(h.spec, 'melee'), box = { x: h.x + h.facing * (h.w / 2 + AT.range), y: h.y + 4, w: AT.hitbox[0], h: AT.hitbox[1] };
        this.fx.push({ k: 'swipe', x: h.x + h.facing * 26, y: h.y - h.h * .55, f: h.facing, t: 10, m: 10, c: (EA.ELEM[AT.element] || {}).c || '#fff' });
        if (AT.element) this.fx.push({ k: 'ring', x: h.x + h.facing * (h.w / 2 + AT.range), y: h.y - h.h * .55, t: 14, m: 14, c2: EA.ELEM[AT.element].c });
        let n = 0;
        for (const f of this.foes) if (!f.dead && hit(box, f)) { this.dmgFoe(f, AT.damage, h.facing, false, AT.status); n++; }
        n += this.breakAt(box);
        for (const s of this.shots) if (s.from === 'foe' && s.k === 'orb' && Math.abs(s.x - box.x) < 56 && Math.abs(s.y - (h.y - h.h / 2)) < 64) { s.life = 0; n++; this.fx.push({ k: 'spark', x: s.x, y: s.y, t: 10, m: 10 }); }   // 近戰可以打掉魔法彈
        if (n) { this.stop = 3; AU.sfx('hit'); }
      } else if (act === 'magic') { const M = MAGIC[this.magic]; h.mp -= M.cost; M.cast(this, h); }
      else if (act === 'ultimate') {
        const heal = h.spec.magic_element === 'heal', E = EA.elemFor(h.spec, 'ultimate');
        this.flash = 8; this.shake = 12;
        for (const f of this.foes) if (!f.dead && f.x > this.camX - 60 && f.x < this.camX + W + 60) { this.dmgFoe(f, EA.attackOf(h.spec, 'ultimate').damage != null ? EA.attackOf(h.spec, 'ultimate').damage : 6 + st.atk * 2, Math.sign(f.x - h.x) || 1, true, EA.attackOf(h.spec, 'ultimate').status); this.fx.push({ k: heal ? 'ring' : 'bolt', x: f.x, y: f.y - f.h / 2, t: 18, m: 18, c: E.c, c2: E.c2 }); }
        this.shots = this.shots.filter(s => s.from !== 'foe');           // 絕招把敵人的魔法彈全部清掉
        if (heal && fr === h.spec.animations.ultimate.hit_frames[0]) { h.hp = st.hp; this.say(h, '體力全滿!', '#2fbf63'); this.fx.push({ k: 'ring', big: 1, x: h.x, y: h.y - h.h / 2, t: 30, m: 30, c2: E.c2 }); }
        AU.sfx(heal ? 'heal' : 'thunder');
      }
    }
    hurtHero(d, dir, status) {
      const h = this.hero; if (h.dead || h.inv > 0 || (h.anim.act === 'ultimate' && !h.anim.done)) return;
      if (this.bf.guard) d = Math.max(1, Math.ceil(d / 2));      // 便當:受傷減半
      h.hp = Math.max(0, h.hp - d); h.inv = 75; h.vx = dir * 5; h.vy = -5.5; h.ground = false; this.shake = 8;
      AU.sfx('hurt'); this.num(h.x, h.y - h.h - 8, '-' + d, '#ff2d55');
      if (h.hp <= 0) return this.die();
      this.afflict(h, status);
      if (this.held(h)) { h.vx = 0; h.vy = 0; } else { h.stun = 14; h.anim.play('hurt', EA.hurtRange(h.spec, 'stun')); }    // 受傷硬直 F1~F3;被定住時停在原本那一格
    }
    /* ---------- 異常狀態:結冰、灼傷、麻痺(主角和敵人共用) ---------- */
    afflict(e, k) {
      if (!ST_T[k] || e.dead || e.st || e.stImm > 0) return;
      if (k !== 'burn' && e !== this.hero && e.anim.act === 'ultimate' && !e.anim.done) return;      // 放大絕招中定不住(不然預告消失後才打下來)
      e.st = { k, t: ST_T[k], age: 0 };
      if (k !== 'burn') { e.vx = 0; e.stun = 0; }
      this.say(e, { freeze: e === this.hero ? '❄️ 結冰了!連按按鍵破冰' : '❄️ 結冰', burn: '🔥 灼傷', paralyze: '⚡ 麻痺' }[k], { freeze: '#2a8fd0', burn: '#e8590c', paralyze: '#b08900' }[k]);
    }
    held(e) { const s = e.st; return !!s && (s.k === 'freeze' || (s.k === 'paralyze' && s.age % 60 < 18)); }      // 麻痺:每秒定住 0.3 秒
    cure(e) {
      if (e.st && e.st.k === 'freeze') for (let k = 0; k < 8; k++) this.fx.push({ k: 'chip', c: '#bfe8ff', x: e.x, y: e.y - (e.lift || 0) - e.h / 2, vx: rnd(-4, 4), vy: rnd(-6, -1), g: .4, t: 30, m: 30 });
      e.st = null; e.stImm = ST_IMM;
    }
    tickStatus(e) {
      if (e.stImm > 0) e.stImm--;
      const s = e.st; if (!s) return;
      s.age++; s.t--;
      if (s.k === 'burn') {
        if (s.age % 6 === 0) this.fx.push({ k: 'flame', x: e.x + rnd(-e.w * .4, e.w * .4), y: e.y - (e.lift || 0) - rnd(e.h * .2, e.h * .9), vx: rnd(-.4, .4), vy: rnd(-1.8, -.8), t: 24, m: 24 });
        if (e === this.hero) { if (s.age % 90 === 0 && e.hp > 1) { e.hp--; this.num(e.x, e.y - e.h - 8, '-1', '#e8590c'); } }      // 灼傷不會讓主角倒下
        else if (s.age % 60 === 0) { e.hp--; this.num(e.x, e.y - e.h - 8, '-1', '#e8590c'); if (e.hp <= 0) return this.kill(e); if (e.role === 'boss') this.bossPhase(e); }
      }
      if (s.t <= 0) this.cure(e);
    }
    die() { const h = this.hero; h.st = null; h.dead = 110; h.vx = 0; this.deaths++; h.anim.play('hurt', { ...EA.hurtRange(h.spec, 'down'), loop: false }); AU.sfx('defeat'); }   // 倒下 F4~F6 停在 F6
    fall() {        // 掉進坑:扣 2 點體力,回到剛剛站穩的地方
      const h = this.hero; h.hp = Math.max(0, h.hp - 2); Object.assign(h, { x: this.safe.x, y: this.safe.y, vx: 0, vy: 0 }); AU.sfx('hurt');
      if (h.hp <= 0) return this.die();
      h.inv = 90; this.say(h, '掉下去了!體力 -2', '#ff2d55');
    }
    respawn() {
      const h = this.hero, st = h.spec.stats, c = this.cps[this.cp], p = c || this.B.start;
      Object.assign(h, { x: (p.x + .5) * T, y: p.y * T, vx: 0, vy: 0, hp: st.hp, mp: st.mp || 100, inv: 120, dead: 0, stun: 0, st: null, stImm: 0 });
      h.anim.play('idle');
      for (const a of [...this.arenas, this.bossRoom]) if (a && a.state === 'fight') { a.state = 'wait'; const f = a.foe; if (f && !f.dead) Object.assign(f, { x: (a.spawn + .5) * T, y: a.y * T, vx: 0, vy: 0, ult: null, cd: 90, stun: 0, wind: 0, rest: 0, big: false, mark: null, dive: null, lift: 0 }); }
      this.lock = null; this.warn = []; this.shots = []; this.safe = { x: h.x, y: h.y };
      this.music(); this.say(h, '再試一次,加油!', '#ff7043');
    }

    /* ---------- 敵人 ---------- */
    mkFoe(id, x, y, uid) {
      const s = this.D.specs[id]; if (!s || s._err || !s.animations || !s.stats) return null;
      return { uid, id, spec: s, role: s.role, ai: s.ai || 'walk', x, y, y0: y, vx: 0, vy: 0, w: s.box[0], h: s.box[1], facing: -1, hp: s.stats.hp, max: s.stats.hp, anim: new EA.Anim(s),
        cd: rnd(50, 100), ucd: s.role === 'boss' ? 300 : 360, jcd: 120, inv: 0, stun: 0, stunCd: 0, dead: 0, t: rnd(0, 200), phase: 0, spd: 1, ground: false, hover: s.hover_height || 0, lift: 0, hinit: false, wind: 0, rest: 0, big: false, mark: null, dive: null, hopCd: 30 };
    }
    updFoes() {
      const h = this.hero;
      for (const f of this.foes) {
        if (f.hover && !FLY[f.ai] && !this.held(f) && !f.dive) f.lift += ((f.dead ? 0 : this.hoverTarget(f)) - f.lift) * (f.dead ? .08 : .2);      // 走路的怪獸飄起來:近戰時俯衝到地面,倒下時慢慢降回地面
        if (f.hover && FLY[f.ai] && !f.hinit) { f.hinit = true; const g0 = this.groundY(f.x, f.y); if (g0 != null && !f.arena) f.y0 = g0 - f.hover; }      // 飛行小兵:從出生點正下方的地面算高度
        if (f.dead) { f.dead++; f.anim.step(); if (!f.hover) f.lift *= .8; f.vx *= .9; f.vy = Math.min(PH.MAXFALL, f.vy + PH.G); this.move(f); if (f.y > ROWS * T + 80) f.y = ROWS * T + 80; continue; }
        if (f.role === 'minion' && Math.abs(f.x - (this.camX + W / 2)) > W) continue;     // 畫面外的小兵先休息
        if (f.arena && f.arena.state !== 'fight') continue;                               // 小魔王等主角走進來
        f.t++; if (f.inv > 0) f.inv--; if (f.stunCd > 0) f.stunCd--; if (f.ucd > 0) f.ucd--; if (f.jcd > 0) f.jcd--;
        this.tickStatus(f);
        if (f.dead) continue;
        if (this.held(f)) { f.vx = 0; if (!FLY[f.ai]) { f.vy = Math.min(PH.MAXFALL, f.vy + PH.G); this.move(f); } continue; }      // 定住的敵人:不動、不出招、碰到不會痛
        const an = f.anim;
        if (f.stun > 0) { f.stun--; f.vx *= .8; } else if (f.dive) this.diveStep(f); else this.ai(f);
        if (FLY[f.ai]) { f.x += f.vx; f.y += f.vy; } else { f.vy = Math.min(PH.MAXFALL, f.vy + PH.G); this.move(f); }
        if (f.big && f.ground) this.pounceLand(f);
        if (f.arena) f.x = clamp(f.x, f.arena.x0 * T + f.w / 2, f.arena.x1 * T - f.w / 2);
        if (!f.dive && !(EA.HIT_ACTS.includes(an.act) && !an.done && !an.manual) && !(an.act === 'hurt' && !an.done)) {
          if (f.ai === 'pouncer') this.pounceAnim(f);
          else if (!FLY[f.ai] && !f.ground) an.setFrame('jump', clamp(Math.round((f.vy + 13) / 26 * 5), 0, 5));
          else an.loopAct(Math.abs(f.vx) > .3 ? 'walk' : 'idle');
        }
        an.step();
        const open = f.ai === 'pouncer' && (f.stun > 0 || f.rest > 0 || (an.act === 'hurt' && !an.done) || (f.dive && f.dive.p > 3));      // 反擊的時機:碰到不會痛
        if (!h.dead && h.inv <= 0 && !open && hit(h, f)) this.hurtHero(f.spec.stats.atk, Math.sign(h.x - f.x) || 1);   // 碰到會痛
        if (f.y > ROWS * T + 80) { f.dead = 999; f.gone = true; }
      }
      for (const f of this.foes) if (f.dead && !f.gone && f.dead > (f.role === 'minion' ? 45 : 110)) { f.gone = true; this.gone(f); }
      this.foes = this.foes.filter(f => !f.gone);
    }
    hoverTarget(f) { return EA.HIT_ACTS.includes(f.anim.act) && f.anim.act === 'melee' && !f.anim.done ? 0 : f.hover + Math.sin(f.t * Math.PI / 60) * 5; }      // 約 2 秒上下 ±5 像素
    groundY(x, y) { for (let r = Math.max(0, Math.floor(y / T)); r < ROWS; r++) { const v = this.tile(Math.floor(x / T), r); if (v === 1 || v === 2 || v === 3 || v === 4) return r * T; } return null; }      // 腳下最近的地面(坑上面是 null,不畫影子)
    ai(f) {
      const h = this.hero, dx = h.x - f.x, adx = Math.abs(dx), sp = f.spec.stats.speed * f.spd, an = f.anim;
      if (f.cd > 0) f.cd--;
      if (EA.HIT_ACTS.includes(an.act) && !an.done) { f.vx *= .9; if (FLY[f.ai]) f.vy *= .9; return; }
      if (f.role !== 'minion') return this.bossAI(f, dx, adx, sp);
      if (f.ai === 'walk') {
        if (f.ground) { f.vx = f.facing * sp; if (this.edge(f) || this.wall(f)) { f.facing *= -1; f.vx = 0; } }
        if (adx < 80 && Math.abs(h.y - f.y) < 70 && f.cd <= 0) { f.facing = Math.sign(dx) || f.facing; this.foeAct(f, 'melee'); f.cd = 100; }
      } else if (f.ai === 'hop') {
        if (f.ground) { f.vx *= .7; if (f.cd <= 0 && adx < 520) { f.facing = Math.sign(dx) || f.facing; f.vy = -10; f.vx = f.facing * sp * 1.8; f.ground = false; f.cd = 80; } }
      } else if (f.ai === 'fly') {
        if (adx < 460) f.facing = Math.sign(dx) || f.facing;
        f.vx = adx < 460 ? f.facing * sp * .7 : Math.sin(f.t / 90) * sp * .5;
        f.vy = (f.y0 + Math.sin(f.t / 28) * (f.hover ? 5 : 34) - f.y) * .1;
      } else if (f.ai === 'shoot') {
        f.vx = 0; f.facing = Math.sign(dx) || f.facing;
        if (adx < 600 && f.cd <= 0) { this.foeAct(f, 'magic'); f.cd = 160; }
      }
    }
    bossAI(f, dx, adx, sp) {      // 小魔王與大魔王:靠近、近戰、魔法、蓄力大絕招(大魔王依階段換招)
      const h = this.hero, P = f.role === 'boss' ? this.phaseOf(f) : null, moves = P ? P.moves : ['melee', 'magic', 'ultimate'], ck = P ? P.cd : 1, A = f.arena;
      if (f.ai === 'pouncer') return this.pounceAI(f, dx, adx, sp, moves, ck);
      f.facing = Math.sign(dx) || f.facing;
      const want = f.ai === 'caster' ? 320 : f.ai === 'flyer' ? 160 : 80;
      if (FLY[f.ai]) { const ty = f.hover ? (A ? A.y : this.B.start.y) * T - f.hover + Math.sin(f.t / 45) * 5 : ((A ? A.y : this.B.start.y) - 3.4) * T + Math.sin(f.t / 45) * 40; f.vy = (ty - f.y) * .04; f.vx = adx > want + 40 ? Math.sign(dx) * sp : adx < want - 40 ? -Math.sign(dx) * sp * .6 : f.vx * .9; }
      else if (f.ground) {
        f.vx = adx > want + 30 ? Math.sign(dx) * sp : (f.ai === 'caster' && adx < want - 60) ? -Math.sign(dx) * sp * .8 : f.vx * .8;
        if (f.ai === 'jumper' && f.jcd <= 0 && adx > 140) { f.vy = -12.5; f.vx = Math.sign(dx) * sp * 2.2; f.ground = false; f.jcd = 170; }
      }
      if (f.cd > 0) return;
      const close = adx < f.w / 2 + 90 && Math.abs(h.y - f.y) < 140, magic = moves.includes('magic') && adx < 700;
      if (moves.includes('ultimate') && f.ucd <= 0) { this.foeAct(f, 'ultimate'); f.ucd = (f.role === 'boss' ? 460 : 560) * ck; f.cd = 90 * ck; }
      else if (close && moves.includes('melee') && (!magic || Math.random() < .65)) { this.foeAct(f, 'melee'); f.cd = 80 * ck; }     // 貼身時偶爾也放魔法,招式才有變化
      else if (magic) { this.foeAct(f, 'magic'); f.cd = (f.ai === 'caster' ? 90 : 130) * ck; }
      else f.cd = 20;
    }
    /* pouncer(跳躍突襲):小跳步靠近;撲之前蹲一下、地上畫出落點;落地後壓扁不動,是反擊的時機。
       跳躍圖的格子:F1 起跳、F2 最高點、F3 往下撲、F4 壓扁、F5~F6 恢復;走路圖:F3 蹲下、F4 往上、F5 往下 */
    pounceAI(f, dx, adx, sp, moves, ck) {
      if (!f.ground) return;
      if (f.rest > 0) { f.rest--; f.vx = 0; return; }
      if (f.wind > 0) {
        f.vx = 0; if (--f.wind > 0) return;
        f.vy = -13; f.vx = (f.mark.x - f.x) / 34; f.ground = false; f.big = true; AU.sfx('jump'); return;      // 34:這個起跳速度剛好 34 格落地
      }
      f.facing = Math.sign(dx) || f.facing; f.vx *= .6;
      const h = this.hero, close = adx < f.w / 2 + 90 && Math.abs(h.y - f.y) < 140;
      if (f.cd <= 0) {
        if (moves.includes('ultimate') && f.ucd <= 0 && (f.role === 'boss' || f.hp <= f.max * .6)) { this.foeAct(f, 'ultimate'); f.ucd = 660 * ck; f.cd = 90 * ck; return; }      // 小魔王剩六成體力才放絕招,先讓玩家學會其他招
        if (f.jcd <= 0) {      // 招牌招式優先;貼身時也會跳起來壓在主角站的地方
          const A = f.arena, x = f.x + clamp(dx, -420, 420);
          f.mark = { x: A ? clamp(x, A.x0 * T + f.w / 2, A.x1 * T - f.w / 2) : x, y: f.y, t: 999, c: EA.elemOf(f.spec).c, kind: 'land', r: 84, f };
          this.warn.push(f.mark); f.wind = 32; f.jcd = 240 * ck; return;
        }
        if (close && moves.includes('melee') && Math.random() < .7) { this.foeAct(f, 'melee'); f.cd = 130 * ck; return; }
        if (moves.includes('magic') && adx < 700) { this.foeAct(f, 'magic'); f.cd = 150 * ck; return; }
        f.cd = 20;
      }
      const gap = adx - (f.w + h.w) / 2 - 40;      // 小跳步停在主角前面,不直接撞上去
      if (--f.hopCd <= 0 && gap > 0) { f.vy = -6.5; f.vx = f.facing * Math.min(sp * 1.7, gap / 17); f.ground = false; f.hopCd = 32; }
    }
    pounceLand(f) {
      f.big = false; f.vx = 0; f.rest = 50; f.cd = Math.max(f.cd, 70); this.unmark(f); this.shake = Math.max(this.shake, 8); AU.sfx('hit'); this.dust(f.x, f.y);
      this.sheetPop(f, 'fx', 2, 1, 3, f.x, f.y - 30, 230, 24);
      const h = this.hero; if (!h.dead && Math.abs(h.x - f.x) < 84 && h.y > f.y - 40) this.hurtHero(EA.attackOf(f.spec, 'melee').damage, Math.sign(h.x - f.x) || 1);
    }
    pounceAnim(f) {
      const an = f.anim;
      if (!f.ground) { if (f.big) an.setFrame('jump', f.vy < -4 ? 0 : f.vy < 4 ? 1 : 2); else an.setFrame('walk', f.vy < 0 ? 3 : 4); }
      else if (f.wind > 0) an.setFrame('walk', 2);
      else if (f.rest > 0) an.setFrame('jump', f.rest > 16 ? 3 : 4);
      else an.loopAct('idle');
    }
    unmark(f) { this.warn = this.warn.filter(w => w !== f.mark); f.mark = null; }
    // dive(天降落擊・本體):F1 蓄力 → F2 捲上天空 → F3 在天上跟著主角、最後 36 格落點鎖住 → F4 砸下 → F5 炸開 → F6 喘氣 1.5 秒
    diveStart(f) { f.dive = { p: 0, t: 0 }; f.vx = 0; f.anim.setFrame('ultimate', 0); }
    diveStep(f) {
      const D = f.dive, h = this.hero, A = f.arena, R = 130, go = p => { D.p = p; D.t = 0; f.anim.setFrame('ultimate', p); };
      D.t++; f.vx = 0;
      if (D.p === 0) { if (D.t >= 40) go(1); }
      else if (D.p === 1) {
        f.lift = 330 * Math.min(1, D.t / 40);
        if (D.t >= 40) { go(2); f.mark = { x: f.x, y: f.y, t: 999, c: EA.elemFor(f.spec, 'ultimate').c, kind: 'land', r: R, f }; this.warn.push(f.mark); }
      } else if (D.p === 2) {
        if (D.t <= 54) { f.vx = clamp((h.x - f.x) * .12, -7, 7); f.facing = Math.sign(h.x - f.x) || f.facing; } else f.mark.lock = true;
        f.mark.x = f.x + f.vx; if (A) f.mark.x = clamp(f.mark.x, A.x0 * T + f.w / 2, A.x1 * T - f.w / 2);
        if (D.t >= 90) go(3);
      } else if (D.p === 3) {
        f.lift = Math.max(0, f.lift - 28); if (f.lift > 0) return;
        go(4); this.unmark(f); this.shake = 18; AU.sfx('ultimate');
        for (const d of [-1, 1]) this.sheetPop(f, 'ultimate_fx', 0, 4, 5, f.x + d * 80, f.y - 62, 190, 34, d);
        const AT = EA.attackOf(f.spec, 'ultimate');
        if (!h.dead && Math.abs(h.x - f.x) < R && h.y > f.y - 90) this.hurtHero(AT.damage != null ? AT.damage : f.spec.stats.atk, Math.sign(h.x - f.x) || 1, AT.status);
      } else if (D.p === 4) { if (D.t >= 24) go(5); }
      else if (D.t >= 90) { f.dive = null; f.anim.play('idle'); f.cd = Math.max(f.cd, 50); }
    }
    // 播一段怪獸自己的特效圖(fx / ultimate_fx 的第 row 列、第 a~b 格);沒有圖就畫一圈水花
    sheetPop(f, slot, row, a, b, x, y, size, t, flip = 1) { this.fx.push({ k: 'sheet', id: f.spec.id, S: f.spec[slot], slot, row, a, b, x, y, size, flip, t, m: t, c2: EA.elemOf(f.spec).c2 }); }
    sheetDraw(g, id, S, slot, row, col, size) {      // 以 (0,0) 為中心畫一格;沒有圖回傳 false
      const rec = (EA.sheet[id] || {})[slot]; if (!S || !rec || !rec.ok) return false;
      g.drawImage(rec.im, col * S.frame_w, row * S.frame_h, S.frame_w, S.frame_h, -size / 2, -size / 2, size, size); return true;
    }
    foeAct(f, act) {
      if (act === 'ultimate' && f.spec.ultimate_kind === 'dive') { AU.sfx('boss'); return this.diveStart(f); }
      const sp = f.spec.stats.speed * f.spd;
      if (act === 'melee' && f.role !== 'minion') { f.vx = f.facing * sp * 2.3; if (FLY[f.ai]) f.vy = 5; }
      if (act === 'ultimate') { this.ultWarn(f); AU.sfx('boss'); }
      f.anim.play(act, { pause: act === 'ultimate' ? [2, 45] : null, onHit: fr => this.foeHit(f, act, fr), onEnd: () => { if (!f.dead) f.anim.play('idle'); } });   // 大絕招在 F3 蓄力,讓玩家看預告記號
    }
    foeHit(f, act, fr) {          // 只有 hit_frames 那幾格會進來
      if (f.dead) return;
      const h = this.hero, s = f.spec, E = EA.elemFor(s, act), atk = s.stats.atk;
      if (act === 'melee') {
        const AT = EA.attackOf(s, 'melee'), box = { x: f.x + f.facing * (f.w / 2 + AT.range), y: f.y - f.lift + 4, w: AT.hitbox[0], h: AT.hitbox[1] };
        this.fx.push({ k: 'swipe', x: f.x + f.facing * f.w * .4, y: f.y - f.h * .5, f: f.facing, t: 10, m: 10, c: E.c2, r: f.h * .5 });
        if (!h.dead && hit(box, h)) this.hurtHero(AT.damage, f.facing, AT.status);
      } else if (act === 'magic') {
        const AT = EA.attackOf(s, 'magic'), n = f.role === 'boss' ? (this.phaseOf(f).spread || 1) : 1, v = AT.speed, ox = f.x + f.facing * f.w * .45, oy = f.y - f.lift - f.h * .6, a0 = Math.atan2(h.y - h.h / 2 - oy, h.x - ox);
        for (let k = 0; k < n; k++) { const a = a0 + (k - (n - 1) / 2) * .3; this.shots.push({ from: 'foe', k: 'orb', x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: AT.radius, dmg: AT.damage, life: AT.life, c: E.c, c2: E.c2, status: AT.status, ...(s.fx ? { by: f } : {}) }); }
        AU.sfx('orb');
      } else if (act === 'ultimate') this.ultFire(f, fr);
    }
    ultWarn(f) {        // 大絕招預告:落點畫出 ⚠ 記號
      const h = this.hero, E = EA.elemFor(f.spec, 'ultimate'), A = f.arena, x0 = A ? A.x0 * T + 40 : this.camX + 40, x1 = A ? A.x1 * T - 40 : this.camX + W - 40;
      const kind = f.spec.ultimate_kind || E.ult || 'strikes', xs = [];
      if (kind === 'strikes') { const n = f.role === 'boss' ? 4 : 3; for (let k = 0; k < n; k++) xs.push(clamp(h.x + (k - (n - 1) / 2) * 170 + rnd(-30, 30), x0, x1)); } else xs.push(f.x);
      f.ult = { kind, xs };
      if (kind === 'cone') {      // 扇形光束:方向和落點在預告時就固定;中線斜向地面,飄在空中的怪獸也打得到站著的主角
        const AT = EA.attackOf(f.spec, 'ultimate'), [near, far] = AT.cone, oy = f.y - f.lift - f.h * .55, gy = A ? A.y * T : this.groundY(f.x, f.y);
        Object.assign(f.ult, { dir: f.facing, ox: f.x + f.facing * f.w * .45, oy, ey: Math.max(oy, (gy == null ? f.y : gy) - far / 2), range: AT.range, near, far });
        f.vx = 0; if (f.ai === 'flyer') f.vy = 0;
      }
      for (const x of xs) this.warn.push({ x, y: (A ? A.y : ROWS) * T, t: 80, c: E.c, kind, f, cone: f.ult });
    }
    ultFire(f, fr) {
      const U = f.ult, E = EA.elemFor(f.spec, 'ultimate'), h = this.hero, atk = f.spec.stats.atk, status = EA.attackOf(f.spec, 'ultimate').status; if (!U) return;
      this.shake = 10; AU.sfx('thunder');
      if (U.kind === 'strikes') for (const x of U.xs) { this.fx.push({ k: 'strike', x, y: (f.arena ? f.arena.y : ROWS) * T, t: 16, m: 16, c: E.c, c2: E.c2 }); if (!h.dead && Math.abs(h.x - x) < 46 + h.w / 2) this.hurtHero(atk, Math.sign(h.x - x) || 1, status); }
      else if (U.kind === 'wave') for (const d of [-1, 1]) this.shots.push({ from: 'foe', k: 'wave', x: f.x + d * f.w * .5, y: f.y - 26, vx: d * 5.5, vy: 0, r: 26, dmg: atk, life: 150, c: E.c, c2: E.c2, ghost: true, status });
      else if (U.kind === 'cone') {
        const d = (h.x - U.ox) * U.dir, p = clamp(d / U.range, 0, 1), cy = U.oy + (U.ey - U.oy) * p, half = (U.near + (U.far - U.near) * p) / 2, AT = EA.attackOf(f.spec, 'ultimate');
        if (!h.dead && d > -h.w / 2 && d < U.range + h.w / 2 && h.y > cy - half && h.y - h.h < cy + half) this.hurtHero(AT.damage != null ? AT.damage : atk, U.dir, status);
        if (fr === f.spec.animations.ultimate.hit_frames[0]) this.fx.push({ k: 'cone', U, id: f.spec.id, sheet: f.spec.ultimate_fx, t: 36, m: 36, c: E.c, c2: E.c2 });
      }
      else for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + (fr === 'F5' ? Math.PI / 8 : 0); this.shots.push({ from: 'foe', k: 'orb', x: f.x, y: f.y - f.h * .55, vx: Math.cos(a) * 3.8, vy: Math.sin(a) * 3.8, r: 13, dmg: atk, life: 160, c: E.c, c2: E.c2, ghost: true, status }); }
      if (fr === f.spec.animations.ultimate.hit_frames.slice(-1)[0]) { this.warn = this.warn.filter(w => w.f !== f); f.ult = null; }
    }
    phaseOf(f) {
      const P = f.spec.phases && f.spec.phases.length ? f.spec.phases : DEF_PH; let k = 0;
      P.forEach((p, i) => { if (f.hp / f.max <= p.at) k = i; });
      return Object.assign({ moves: ['melee', 'magic', 'ultimate'], cd: 1, speed: 1 }, P[k], { k });
    }
    bossPhase(f) {
      const P = this.phaseOf(f); if (P.k === f.phase) return;
      Object.assign(f, { phase: P.k, spd: P.speed || 1, inv: 50, cd: 50 }); this.shake = 20; this.flash = 8; AU.sfx('boss');
      this.intro = { t: 70, role: f.spec.name, name: P.name || ('第 ' + (P.k + 1) + ' 階段'), sub: '', c: EA.elemOf(f.spec).c };
    }
    /* ---------- 便當(D-9):點了才吃,每道一次 ---------- */
    tickBento() {
      const h = this.hero;
      for (const b of this.bb) { b.t--; if (b.k === 'regen' && b.t % 120 === 0 && !h.dead) h.hp = Math.min(h.spec.stats.hp, h.hp + 1); }
      this.bb = this.bb.filter(b => b.t > 0); this.bf = EA.Bento.sum(this.bb);
    }
    eatBento(i) {
      const B = this.bento, h = this.hero; if (!B || this.state !== 'play' || h.dead) return false;
      const it = B.items[i]; if (!it || it.used) return false;
      const E = EA.Bento.effectOf(B, i); it.used = true;
      if (E.instant.heal) h.hp = Math.min(h.spec.stats.hp, h.hp + E.instant.heal);
      if (E.instant.ult) h.ult = Math.min(100, h.ult + E.instant.ult);
      for (const b of E.buffs) this.bb.push({ k: b.k, v: b.v, jv: b.jv, t: b.sec * 60, ic: it.ic });
      if (E.special) this.bentoSpecial(E.special, it);
      this.bf = EA.Bento.sum(this.bb);
      AU.sfx('heal'); this.say(h, it.ic + ' ' + E.lines[0], '#2fbf63'); this.fx.push({ k: 'ring', x: h.x, y: h.y - h.h / 2, t: 24, m: 24, c2: '#ffd23a' });
      if (this.h.eat) this.h.eat(it);
      return true;
    }
    bentoSpecial(s, it) {
      const h = this.hero, st = h.spec.stats, on = f => !f.dead && f.x > this.camX - 60 && f.x < this.camX + W + 60;
      const all = k => { for (const f of this.foes) if (on(f)) this.afflict(f, k); };
      switch (s.id) {
        case 'stunAll': all('paralyze'); break;
        case 'freezeAll': all('freeze'); break;
        case 'burnAll': all('burn'); break;
        case 'mpFull': h.mp = st.mp || 100; break;
        case 'fullHeal': h.hp = st.hp; break;
        case 'inv': h.inv = Math.max(h.inv, 240); break;
        case 'speedJump': this.bb.push({ k: 'speed', v: .4, jv: .15, t: s.sec * 60, ic: it.ic }); break;
        case 'regen': this.bb.push({ k: 'regen', v: 0, t: s.sec * 60, ic: it.ic }); break;
        case 'atkBig': this.bb.push({ k: 'atk', v: .5, t: Math.round(s.sec * 60 * .7), ic: it.ic }); break;
        case 'ultPlus': h.ult = Math.min(100, h.ult + 50); break;
        case 'ultFull': h.ult = 100; break;
        case 'coins': this.coins += 20; break;
      }
    }
    dmgFoe(f, d, dir, big, status) {
      if (f.dead || (f.inv > 0 && !big)) return;
      if (this.bf.atk !== 1) d = Math.max(1, Math.round(d * this.bf.atk));      // 便當:攻擊變強
      f.hp -= d; f.inv = 6; this.hero.ult = Math.min(100, this.hero.ult + 4);
      this.num(f.x, f.y - f.h - 8, '-' + d, '#ff4d4d'); this.fx.push({ k: 'spark', x: f.x - dir * f.w * .25, y: f.y - f.h / 2, t: 12, m: 12 });
      if (f.hp <= 0) return this.kill(f);
      this.afflict(f, status);
      if (this.held(f)) { if (f.role === 'boss') this.bossPhase(f); return; }      // 定住的敵人不會被打退、不換受傷動作
      if (f.role === 'minion') { f.vx = dir * 4; if (!FLY[f.ai]) { f.vy = -4; f.ground = false; } }
      if (f.role === 'boss') this.bossPhase(f);
      if (f.stunCd <= 0 && !f.big && !f.dive && !(f.anim.act === 'ultimate' && !f.anim.done)) { f.stun = f.role === 'minion' ? 20 : 16; f.stunCd = f.role === 'minion' ? 0 : 100; f.anim.play('hurt', EA.hurtRange(f.spec, 'stun')); }   // 放大絕招時不會被打斷
    }
    kill(f) {
      f.dead = 1; f.hp = 0; f.stun = 0; f.st = null; f.dive = null; f.big = false; this.unmark(f); f.anim.play('hurt', { ...EA.hurtRange(f.spec, 'down'), loop: false });     // 倒下 F4~F6,停在 F6
      AU.sfx('defeat'); this.hero.ult = Math.min(100, this.hero.ult + (f.role === 'minion' ? 12 : 35));
      this.score += { minion: 20, miniboss: 150, boss: 500 }[f.role] || 0; this.kills[f.role] = (this.kills[f.role] || 0) + 1;
      if (f.role !== 'minion') { this.shake = 18; this.flash = 6; this.warn = this.warn.filter(w => w.f !== f); this.shots = this.shots.filter(s => s.from !== 'foe'); if (this.h.defeat) this.h.defeat(f.id, f.role); }
    }
    gone(f) {
      this.fx.push({ k: 'pop', x: f.x, y: f.y - f.h / 2, t: 20, m: 20, r: f.w * .6 });
      if (f.role === 'minion' && f.uid != null) this.killed.add(f.uid);
    }
    edge(f) { const t = this.tile(Math.floor((f.x + f.facing * (f.w / 2 + 6)) / T), Math.floor((f.y + 6) / T)); return !t; }      // 前面沒地板
    wall(f) { const t = this.tile(Math.floor((f.x + f.facing * (f.w / 2 + 3)) / T), Math.floor((f.y - 10) / T)); return t === 1 || t === 3; }

    /* ---------- 魔法彈 ---------- */
    updShots() {
      const h = this.hero;
      for (const s of this.shots) {
        s.x += s.vx; s.y += s.vy; s.life--; s.t = (s.t || 0) + 1;
        if (s.from === 'hero') {
          const tgt = this.foes.find(f => !f.dead && Math.abs(f.x - s.x) < f.w / 2 + s.r && Math.abs(f.y - f.lift - f.h / 2 - s.y) < f.h / 2 + s.r);
          if (tgt || s.life <= 0 || this.solidAt(s.x, s.y)) this.explode(s, tgt);
        } else if (!h.dead && h.inv <= 0 && Math.abs(h.x - s.x) < h.w / 2 + s.r - 4 && Math.abs(h.y - h.h / 2 - s.y) < h.h / 2 + s.r - 4) { this.hurtHero(s.dmg, Math.sign(s.vx) || 1, s.status); s.life = 0; }
        else if (!s.ghost && this.solidAt(s.x, s.y)) s.life = 0;
        if (s.x < this.camX - 300 || s.x > this.camX + W + 300) s.life = 0;
      }
      for (const s of this.shots) if (s.life <= 0 && s.by) this.sheetPop(s.by, 'fx', 1, 0, 5, s.x, s.y, 150, 22);      // 有特效圖的魔法彈:消失時播「命中爆開」
      this.shots = this.shots.filter(s => s.life > 0);
    }
    explode(s, tgt) {          // 星雷彈:打中目標,再炸開一圈電擊(範圍傷害、打破石塊)
      s.life = 0; AU.sfx('hit'); this.shake = Math.max(this.shake, 4);
      this.fx.push({ k: 'zap', x: s.x, y: s.y, t: 22, m: 22, r: 90 });
      if (tgt) this.dmgFoe(tgt, s.dmg, Math.sign(s.vx) || 1, false, s.status);
      for (const f of this.foes) if (f !== tgt && !f.dead && Math.hypot(f.x - s.x, f.y - f.lift - f.h / 2 - s.y) < 90 + f.w / 2) this.dmgFoe(f, Math.max(1, Math.round(s.dmg / 2)), Math.sign(f.x - s.x) || 1, false, s.status);
      this.breakAt({ x: s.x, y: s.y + 70, w: 150, h: 140 });
    }

    /* ---------- 地形 ---------- */
    tile(c, r) { return c < 0 || c >= this.B.cols ? 1 : r < 0 || r >= ROWS ? 0 : this.B.g[r * this.B.cols + c]; }
    solidAt(x, y) { const t = this.tile(Math.floor(x / T), Math.floor(y / T)); return t === 1 || t === 3; }
    breakAt(b) {
      let n = 0; const c0 = Math.floor((b.x - b.w / 2) / T), c1 = Math.floor((b.x + b.w / 2) / T), r0 = Math.floor((b.y - b.h) / T), r1 = Math.floor(b.y / T);
      for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) if (this.tile(c, r) === 3) {
        this.B.g[r * this.B.cols + c] = 0; n++;
        for (let k = 0; k < 5; k++) this.fx.push({ k: 'chip', x: (c + .5) * T, y: (r + .5) * T, vx: rnd(-4, 4), vy: rnd(-7, -2), g: .4, t: 40, m: 40 });
      }
      if (n) AU.sfx('break');
      return n;
    }
    move(e) {
      e.x += e.vx;
      if (e === this.hero && this.lock) e.x = clamp(e.x, this.lock[0] + e.w / 2, this.lock[1] - e.w / 2);
      const r0 = Math.floor((e.y - e.h + 4) / T), r1 = Math.floor((e.y - 4) / T);
      for (const sd of [-1, 1]) {
        const c = Math.floor((e.x + sd * e.w / 2) / T);
        for (let r = r0; r <= r1; r++) { const t = this.tile(c, r); if (t === 1 || t === 3) { e.x = sd > 0 ? c * T - e.w / 2 - .01 : (c + 1) * T + e.w / 2 + .01; if (Math.sign(e.vx) === sd) e.vx = 0; break; } }
      }
      const py = e.y, was = e.ground; e.y += e.vy; e.ground = false; e.onMover = null;
      const c0 = Math.floor((e.x - e.w / 2 + 3) / T), c1 = Math.floor((e.x + e.w / 2 - 3) / T);
      if (e.vy >= 0) {
        const r = Math.floor(e.y / T); let land = null, spring = false;
        for (let c = c0; c <= c1; c++) { const t = this.tile(c, r); if (t === 1 || t === 3 || ((t === 2 || t === 4) && py <= r * T + 1)) { land = r * T; if (t === 4) spring = true; } }
        for (const m of this.movers) if (e.x + e.w / 2 > m.x + 4 && e.x - e.w / 2 < m.x + m.w - 4 && py <= m.y + 2 && e.y >= m.y && (land == null || m.y < land)) { land = m.y; e.onMover = m; spring = false; }
        if (land != null) {
          e.y = land; e.vy = 0; e.ground = true;
          if (spring && e === this.hero) { e.vy = -PH.SPRING; e.ground = false; e.cut = true; e.jumps = 1; AU.sfx('spring'); this.fx.push({ k: 'ring', x: e.x, y: e.y, t: 14, m: 14, c2: '#ffd23a' }); }
          else if (!was && e === this.hero && py < e.y - 6) this.dust(e.x, e.y);
        }
      } else {
        const r = Math.floor((e.y - e.h) / T);
        for (let c = c0; c <= c1; c++) { const t = this.tile(c, r); if (t === 1 || t === 3) { e.y = (r + 1) * T + e.h; e.vy = 0; break; } }
      }
    }
    updMovers() {
      for (const m of this.movers) {
        m.t++; const p = (1 - Math.cos(m.t / 130 * Math.PI)) / 2, ox = m.x, oy = m.y;     // 來回移動,兩端會減速
        if (m.ax === 'x') m.x = m.x0 + (m.x1 - m.x0) * p; else m.y = m.y0 + (m.y1 - m.y0) * p;
        m.dx = m.x - ox; m.dy = m.y - oy;
      }
      const h = this.hero; if (h.onMover && h.ground) { h.x += h.onMover.dx; h.y += h.onMover.dy; }
    }

    /* ---------- 道具、檢查點、菁英戰、終點 ---------- */
    updItems() {
      const h = this.hero; if (h.dead) return;
      const hy = h.y - h.h / 2;
      for (const it of this.items) if (!it.got && Math.abs((it.x + .5) * T - h.x) < h.w / 2 + 22 && Math.abs((it.y + .5) * T - hy) < h.h / 2 + 22) this.take(it);
      this.cps.forEach((c, i) => { if (i > this.cp && Math.abs((c.x + .5) * T - h.x) < 48 && Math.abs(c.y * T - h.y) < 130) this.touchCp(i); });
      const p = this.portal; if (p && p.open && Math.abs((p.x + .5) * T - h.x) < 56 && Math.abs((p.y - 1) * T - hy) < 110) this.clearStage();
    }
    take(it) {
      it.got = true; const h = this.hero, st = h.spec.stats, x = (it.x + .5) * T, y = (it.y + .5) * T;
      if (it.k === 'coin') { this.coins++; this.score += 10; AU.sfx('coin'); }
      else if (it.k === 'heal') { h.hp = Math.min(st.hp, h.hp + 3); AU.sfx('heal'); this.num(x, y - 30, '+3 體力', '#2fbf63'); }
      else if (it.k === 'mana') { h.mp = Math.min(st.mp || 100, h.mp + 40); h.ult = Math.min(100, h.ult + 15); AU.sfx('heal'); this.num(x, y - 30, '+40 魔力', '#4a90e2'); }
      else if (it.k === 'chest') {
        this.chest = true; this.score += 200; AU.sfx('clear'); const r = this.stage.reward && this.stage.reward.chest;
        this.say(h, r ? `🎁 得到飾品「${r}」!` : '🎁 隱藏寶箱 +200 分', '#e0a000'); if (r && this.h.reward) this.h.reward(r);
      }
      this.fx.push({ k: 'pop', x, y, t: 14, m: 14, r: 26 });
    }
    touchCp(i) {
      this.cp = i; this.cps.forEach((c, k) => { c.on = k <= i; });
      const h = this.hero; h.hp = Math.max(h.hp, Math.ceil(h.spec.stats.hp / 2));       // 檢查點:體力至少回到一半
      AU.sfx('checkpoint'); this.say(h, '✔ 檢查點!進度自動存好了', '#2e7d32');
      if (this.h.checkpoint) this.h.checkpoint(this.snapshot());
    }
    snapshot() {
      const h = this.hero, killed = [...this.killed, ...this.foes.filter(f => f.dead && f.role === 'minion' && f.uid != null).map(f => f.uid)];
      return { stage: this.sid, cp: this.cp, hero: h.spec.id, hp: h.hp, mp: Math.round(h.mp), ult: Math.round(h.ult), score: this.score, coins: this.coins, time: this.time, deaths: this.deaths,
        chest: this.chest, kills: { ...this.kills }, taken: this.items.filter(i => i.got && i.id >= 0).map(i => i.id), killed, arenas: this.arenas.map(a => a.state === 'done'), magic: this.magic, t: Date.now() };
    }
    restore(s) {        // 從檢查點繼續(存檔格式不對的部分就略過)
      const h = this.hero, c = this.cps[s.cp]; if (!c) return;
      this.cp = s.cp; this.cps.forEach((x, k) => { x.on = k <= s.cp; });
      Object.assign(h, { x: (c.x + .5) * T, y: c.y * T, hp: clamp(+s.hp || h.hp, 1, h.spec.stats.hp), mp: clamp(+s.mp || 0, 0, h.spec.stats.mp || 100), ult: clamp(+s.ult || 0, 0, 100) });
      Object.assign(this, { score: +s.score || 0, coins: +s.coins || 0, time: +s.time || 0, deaths: +s.deaths || 0, chest: !!s.chest, kills: { minion: 0, miniboss: 0, boss: 0, ...(s.kills || {}) } });
      const taken = new Set(s.taken || []), killed = new Set(s.killed || []);
      this.items.forEach(i => { if (taken.has(i.id)) i.got = true; });
      this.foes = this.foes.filter(f => !killed.has(f.uid)); this.killed = killed;
      (s.arenas || []).forEach((d, k) => { if (d && this.arenas[k]) this.arenas[k].state = 'done'; });
      this.safe = { x: h.x, y: h.y }; this.banner = { t: 120, text: `第 ${this.sid} 關・${this.stage.name}`, sub: `從第 ${s.cp + 1} 個檢查點繼續` };
    }
    updArenas() {
      const h = this.hero;
      for (const a of [...this.arenas, this.bossRoom]) {
        if (!a) continue;
        if (a.state === 'wait' && !h.dead && h.x > (a.trig + .5) * T && h.x < a.x1 * T) this.fight(a);
        else if (a.state === 'fight' && a.foe && a.foe.gone) this.endFight(a);
      }
    }
    fight(a) {
      const boss = a === this.bossRoom;
      let f = a.foe;
      if (!f) { f = a.foe = this.mkFoe(a.id, (a.spawn + .5) * T, a.y * T); if (!f) { a.state = 'done'; return; } f.arena = a; this.foes.push(f); }
      a.state = 'fight'; this.lock = [a.x0 * T, a.x1 * T]; f.cd = 70;      // 畫面鎖在這一場
      if (!a.seen) { a.seen = true; this.intro = { t: 110, role: boss ? '👑 大魔王出現!' : '😈 小魔王出現!', name: f.spec.name, sub: `近戰「${f.spec.melee_name}」・魔法「${f.spec.magic_name}」・絕招「${f.spec.ultimate_name}」`, c: EA.elemOf(f.spec).c }; }
      AU.sfx('boss'); if (boss) this.music();
    }
    endFight(a) {
      a.state = 'done'; this.lock = null;
      if (a === this.bossRoom) { if (this.portal) this.portal.open = true; this.say(this.hero, '終點傳送門打開了!', '#7a4fd6'); this.music(); }
      else this.items.push({ id: -1, k: 'heal', x: clamp(Math.floor(a.foe.x / T), a.x0 + 1, a.x1 - 2), y: a.y - 1, got: false });      // 小魔王掉下補血點心
    }
    updCamera() {
      const h = this.hero, max = this.B.cols * T - W;
      this.look += (h.facing * 90 - this.look) * .04;
      const tx = this.lock ? this.lock[0] : h.x - W * .45 + this.look;
      this.camX += (clamp(tx, 0, max) - this.camX) * (this.lock ? .14 : .12);
      if (this.shake > 0) this.shake--;
    }
    clearStage() {
      if (this.state !== 'play') return;
      this.state = 'clear'; AU.stopBgm(); AU.sfx('clear');
      const r = this.result(); if (this.h.clear) this.h.clear(r);
    }
    result() {      // 評級:S ≥ 90%、A ≥ 70%、B ≥ 45%(和主遊戲一樣)
      const B = this.B, coinsAll = B.items.filter(i => i.k === 'coin').length, chests = B.items.filter(i => i.k === 'chest').length;
      const max = coinsAll * 10 + B.foes.length * 20 + B.arenas.length * 150 + (B.boss ? 500 : 0) + chests * 200 + 300;
      const score = Math.max(0, this.score - this.deaths * 100 + (this.deaths ? 0 : 300)), ratio = score / max;
      return { stage: this.sid, name: this.stage.name, score, max, ratio, grade: ratio >= .9 ? 'S' : ratio >= .7 ? 'A' : ratio >= .45 ? 'B' : 'C', coins: this.coins, coinsAll,
        deaths: this.deaths, time: Math.round(this.time / 60), kills: { ...this.kills }, minions: B.foes.length, minibosses: B.arenas.length, chest: this.chest, chests };
    }
    updFx() {
      for (const e of this.fx) { e.t--; if (e.vx != null) { e.x += e.vx; e.y += e.vy; e.vy += e.g || 0; } }
      this.fx = this.fx.filter(e => e.t > 0);
      for (const t of this.texts) { t.t--; t.y -= .7; } this.texts = this.texts.filter(t => t.t > 0);
      for (const w of this.warn) w.t--; this.warn = this.warn.filter(w => w.t > 0);
      if (this.flash > 0) this.flash--;
    }
    num(x, y, s, c) { this.texts.push({ x, y, s, c, t: 50 }); }
    say(h, s, c) { this.texts.push({ x: h.x, y: h.y - h.h - 34, s, c, t: 90, big: 1 }); }
    dust(x, y) { for (let k = 0; k < 6; k++) this.fx.push({ k: 'dust', x: x + rnd(-14, 14), y, vx: rnd(-1.5, 1.5), vy: rnd(-1.5, -.3), t: 22, m: 22 }); }

    /* ---------- 畫面 ---------- */
    draw() {
      if (!this.B) return;
      const g = this.g, TH = EA.THEME[this.B.theme], cam = Math.round(this.camX), sh = this.shake * .5;
      g.setTransform(this.k, 0, 0, this.k, 0, 0);
      this.drawBg(g, cam, TH);
      g.save(); g.translate(-cam + (sh ? rnd(-sh, sh) : 0), sh ? rnd(-sh, sh) * .7 : 0);
      this.drawWorld(g, cam, TH);
      g.restore();
      this.drawHud(g);
      if (this.flash) { g.fillStyle = `rgba(255,255,255,${this.flash / 16})`; g.fillRect(0, 0, W, H); }
      if (this.intro) this.drawBanner(g, this.intro.name, this.intro.sub, Math.min(1, this.intro.t / 20), this.intro.c || '#7b3fbf', this.intro.role);
      else if (this.banner) this.drawBanner(g, this.banner.text, this.banner.sub, Math.min(1, this.banner.t / 30), '#ff8a3d');
    }
    img(id) { const a = EA.asset[id]; return a && a.ok ? a.im : null; }
    drawBg(g, cam, TH) {
      const n = this.sid, far = this.img(`stage${n}_far`), mid = this.img(`stage${n}_mid`), near = this.img(`stage${n}_near`);
      if (far) this.tileImg(g, far, cam * .15); else {
        const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, TH.sky[0]); gr.addColorStop(1, TH.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
        if (TH.stars) { g.fillStyle = '#fff'; for (let k = 0; k < 60; k++) { g.globalAlpha = .4 + hsh(k + 7) * .6; g.fillRect(((hsh(k) * 2400 - cam * .05) % 1100 + 1100) % 1100, hsh(k + 99) * 380, 2, 2); } g.globalAlpha = 1; }
        g.fillStyle = TH.stars ? '#fff7d6' : 'rgba(255,250,220,.9)'; g.beginPath(); g.arc(830, 130, 54, 0, 7); g.fill();
        this.hills(g, cam * .15, 430, 46, 260, 20, 90, TH.far);
      }
      if (mid) this.tileImg(g, mid, cam * .4); else { this.hills(g, cam * .4, 520, 34, 190, 16, 70, TH.mid); this.deco(g, cam * .4); }
      if (near) this.tileImg(g, near, cam * .7); else { g.globalAlpha = .55; this.hills(g, cam * .7, 610, 22, 120, 10, 47, TH.near); g.globalAlpha = 1; }
    }
    tileImg(g, im, off) { const w = im.naturalWidth * (H / im.naturalHeight); let x = -(off % w); if (x > 0) x -= w; for (; x < W; x += w) g.drawImage(im, x, 0, w, H); }
    hills(g, off, base, a1, f1, a2, f2, c) { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 16) g.lineTo(x, base + Math.sin((x + off) / f1) * a1 + Math.sin((x + off) / f2) * a2); g.lineTo(W, H); g.fill(); }
    deco(g, off) {      // 中景:樹、雲、岩柱
      const step = 230, i0 = Math.floor(off / step) - 1, th = this.B.theme;
      for (let i = i0; i < i0 + 7; i++) {
        const x = i * step - off + hsh(i) * 80, y = 520 + Math.sin((x + off) / 190) * 34 + Math.sin((x + off) / 70) * 16, s = .7 + hsh(i + 3) * .6;
        if (th === 'forest' || th === 'snow') {
          g.fillStyle = th === 'snow' ? '#5f8fa8' : '#3f7f4f';
          for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(x - (40 - k * 8) * s, y - k * 34 * s); g.lineTo(x, y - (k + 1.6) * 34 * s); g.lineTo(x + (40 - k * 8) * s, y - k * 34 * s); g.fill(); }
          if (th === 'snow') { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 12 * s, y - 88 * s); g.lineTo(x, y - 122 * s); g.lineTo(x + 12 * s, y - 88 * s); g.fill(); }
        } else if (th === 'sky' || th === 'coast') {
          g.fillStyle = 'rgba(255,255,255,.75)'; const cy = 200 + hsh(i + 5) * 140;
          for (const [dx, dy, r] of [[0, 0, 50], [40, 8, 38], [-40, 10, 34]]) { g.beginPath(); g.arc(x + dx * s, cy + dy * s, r * s, 0, 7); g.fill(); }
        } else {
          g.fillStyle = '#6a3e30'; g.beginPath(); g.moveTo(x - 30 * s, y + 10); g.lineTo(x - 8 * s, y - 120 * s); g.lineTo(x + 12 * s, y - 100 * s); g.lineTo(x + 30 * s, y + 10); g.fill();
          g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(x, y - 150 * s - (this.time % 120) * .3, 16 * s, 0, 7); g.fill();
        }
      }
    }
    drawWorld(g, cam, TH) {
      const B = this.B, c0 = Math.max(0, Math.floor(cam / T) - 1), c1 = Math.min(B.cols - 1, Math.floor((cam + W) / T) + 1), th = B.theme;
      const iG = this.img(`tile_${th}_ground`), iP = this.img(`tile_${th}_platform`), iB = this.img('tile_break'), iS = this.img('tile_spring'), iM = this.img('tile_mover');
      g.fillStyle = TH.pit; g.globalAlpha = .9;                     // 坑底(海水、熔岩……)
      for (let c = c0; c <= c1; c++) if (B.top[c] >= ROWS) g.fillRect(c * T, H - 46 + Math.sin(this.time / 12 + c) * 4, T + 1, 60);
      g.globalAlpha = 1;
      for (let c = c0; c <= c1; c++) {                                // 地面
        const top = B.top[c]; if (top >= ROWS) continue;
        if (iG) { for (let r = top; r < ROWS; r++) g.drawImage(iG, c * T, r * T, T, T); continue; }
        g.fillStyle = TH.ground; g.fillRect(c * T, top * T, T + .5, H - top * T);
        g.fillStyle = TH.edge; for (let r = top + 1; r < ROWS; r++) if ((c * 7 + r * 3) % 5 === 0) { g.beginPath(); g.arc(c * T + 20 + (r % 3) * 10, r * T + 30, 5, 0, 7); g.fill(); }
        const L = (B.top[c - 1] || 0) > top, R = (B.top[c + 1] || 0) > top;
        if (L) g.fillRect(c * T, top * T + 12, 5, H); if (R) g.fillRect(c * T + T - 5, top * T + 12, 5, H);
        g.fillStyle = TH.top; g.beginPath(); g.roundRect(c * T - (L ? 0 : 1), top * T - 4, T + (L || R ? 1 : 2), 18, L || R ? 8 : 0); g.fill();
      }
      for (let c = c0; c <= c1; c++) for (let r = 0; r < ROWS; r++) {      // 浮台、石塊、彈簧
        const t = B.g[r * B.cols + c], x = c * T, y = r * T;
        if (t === 2) { if (iP) g.drawImage(iP, x, y, T, T * .4); else { g.fillStyle = TH.plat; g.beginPath(); g.roundRect(x, y, T, 20, 8); g.fill(); g.fillStyle = TH.top; g.fillRect(x + 4, y + 2, T - 8, 5); } }
        else if (t === 3) { if (iB) g.drawImage(iB, x, y, T, T); else this.crate(g, x, y); }
        else if (t === 4) { if (iS) g.drawImage(iS, x, y, T, T); else this.spring(g, x, y); }
      }
      for (const m of this.movers) {                                    // 移動平台
        if (iM) { g.drawImage(iM, m.x, m.y, m.w, 26); continue; }
        g.fillStyle = '#8d6e63'; g.beginPath(); g.roundRect(m.x, m.y, m.w, 24, 10); g.fill(); g.fillStyle = '#ffd23a'; g.fillRect(m.x + 8, m.y + 4, m.w - 16, 5);
        g.fillStyle = '#5d4037'; for (const dx of [12, m.w - 12]) { g.beginPath(); g.arc(m.x + dx, m.y + 15, 4, 0, 7); g.fill(); }
      }
      g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = '44px sans-serif';
      for (const p of B.props) if (p.x * T > cam - 80 && p.x * T < cam + W + 80) {      // 背景配件
        const id = this.propIds[p.k % Math.max(1, this.propIds.length)], im = id && this.img(id);
        if (im) g.drawImage(im, p.x * T - 40, p.y * T - 80, 80, 80); else g.fillText(TH.props[p.k % TH.props.length], p.x * T, p.y * T - 2);
      }
      for (const c of this.cps) this.flag(g, (c.x + .5) * T, c.y * T, c.on);
      if (this.portal && this.portal.open) this.portalDraw(g, (this.portal.x + .5) * T, (this.portal.y - 1.3) * T);
      for (const it of this.items) if (!it.got) this.itemDraw(g, it);
      for (const w of this.warn) {                                      // 大絕招預告
        const a = .55 + .35 * Math.sin(w.t / 3); g.save(); g.globalAlpha = a; g.strokeStyle = w.c; g.fillStyle = w.c; g.lineWidth = 5;
        if (w.kind === 'land') { const q = w.r * (w.lock ? 1 : .94 + .06 * Math.sin(this.time / 5)); g.globalAlpha = w.lock ? .55 : .3; g.beginPath(); g.ellipse(w.x, w.y - 3, q, q * .2, 0, 0, 7); g.fill(); g.globalAlpha = .95; g.strokeStyle = w.lock ? '#ff5a3c' : w.c; g.stroke(); }      // 落點影子;絕招鎖定後變紅
        else if (w.kind === 'strikes') { g.globalAlpha = a * .3; g.fillRect(w.x - 40, 0, 80, w.y); g.globalAlpha = a; g.beginPath(); g.ellipse(w.x, w.y - 4, 44, 12, 0, 0, 7); g.stroke(); }
        else if (w.kind === 'cone') { const C = w.cone; this.conePath(g, C); g.globalAlpha = a * .25; g.fill(); g.globalAlpha = a; g.stroke(); }
        else { g.beginPath(); g.arc(w.x, w.y - 70, 90 + Math.sin(w.t / 4) * 8, 0, 7); g.stroke(); }
        g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.setTransform(this.k, 0, 0, this.k, 0, 0); g.translate(-cam, 0); g.fillText('⚠', w.x, w.kind === 'strikes' || w.kind === 'land' ? w.y - 24 : w.y - 170); g.restore();
      }
      for (const f of this.foes) this.actor(g, f, f.dead ? clamp(1 - (f.dead - (f.role === 'minion' ? 25 : 80)) / 30, 0, 1) : f.inv > 0 && f.inv % 4 < 2 ? .6 : 1);
      const h = this.hero; this.actor(g, h, h.inv > 0 && !h.dead && Math.floor(h.inv / 5) % 2 ? .35 : 1, this.acc);
      for (const s of this.shots) this.shotDraw(g, s);
      for (const e of this.fx) this.fxDraw(g, e);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const t of this.texts) { g.globalAlpha = Math.min(1, t.t / 20); g.font = `bold ${t.big ? 24 : 22}px sans-serif`; g.lineWidth = 5; g.strokeStyle = '#fff'; g.strokeText(t.s, t.x, t.y); g.fillStyle = t.c; g.fillText(t.s, t.x, t.y); }
      g.globalAlpha = 1;
    }
    conePath(g, C) {      // 移到扇形的尖端、轉向中線,畫出梯形;回傳中線長度
      const L = Math.hypot(C.range, C.ey - C.oy);
      g.translate(C.ox, C.oy); g.scale(C.dir, 1); g.rotate(Math.atan2(C.ey - C.oy, C.range));
      g.beginPath(); g.moveTo(0, -C.near / 2); g.lineTo(L, -C.far / 2); g.lineTo(L, C.far / 2); g.lineTo(0, C.near / 2); g.closePath();
      return L;
    }
    actor(g, e, alpha, acc) {
      if (!(e.x > this.camX - 300 && e.x < this.camX + W + 300)) return;
      const air = e.hover || FLY[e.ai], gy = air && !e.dead ? this.groundY(e.x, e.y) : null;      // 飄著或飛著的怪獸:正下方有地面才畫影子
      EA.drawActor(g, { spec: e.spec, act: e.anim.act, i: e.anim.i, x: e.x, y: e.y - (e.lift || 0), row: e.anim.row, facing: e.facing, alpha, acc, label: this.labels, shadowY: gy });
      if (e.st) this.drawStatus(g, e, acc);
    }
    drawStatus(g, e, acc) {      // 不用另外畫圖:把角色剪影染色疊上去(iPad 的 canvas 沒有 filter),再加冰塊或電弧
      const k = e.st.k, y = e.y - (e.lift || 0), blink = Math.floor(this.time / 6) % 2;
      const c = this.tint || (this.tint = Object.assign(document.createElement('canvas'), { width: 640, height: 640 })), q = c.getContext('2d');
      q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, 640, 640);
      EA.drawActor(q, { spec: e.spec, act: e.anim.act, i: e.anim.i, row: e.anim.row, x: 320, y: 480, facing: e.facing, acc });
      q.globalCompositeOperation = 'source-in'; q.fillStyle = { freeze: '#7fd4ff', burn: '#ff5a1f', paralyze: '#ffe14d' }[k]; q.fillRect(0, 0, 640, 640);
      g.save(); g.globalAlpha = k === 'freeze' ? .55 : blink ? .5 : .1; g.drawImage(c, e.x - 320, y - 480); g.globalAlpha = 1;
      if (k === 'freeze') {
        const w = e.w + 28, h = e.h + 24;
        g.fillStyle = 'rgba(180,230,255,.38)'; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 3; g.beginPath(); g.roundRect(e.x - w / 2, y - h + 6, w, h, 14); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(e.x - w * .32, y - h * .55); g.lineTo(e.x - w * .12, y - h * .82); g.moveTo(e.x - w * .34, y - h * .34); g.lineTo(e.x - w * .26, y - h * .44); g.stroke();
      } else if (k === 'paralyze' && (this.held(e) || blink)) {
        g.strokeStyle = '#fff36b'; g.lineWidth = 3; g.beginPath();
        for (let n = 0; n < 4; n++) { let px = e.x + rnd(-e.w * .6, e.w * .6), py = y - rnd(e.h * .2, e.h); g.moveTo(px, py); for (let j = 0; j < 3; j++) { px += rnd(-14, 14); py += rnd(4, 16); g.lineTo(px, py); } }
        g.stroke();
      }
      g.restore();
    }
    strip(g, im, x, y, size, t) { const fw = im.naturalWidth / 6, col = EA.frameCol(this.D.man.order_default, Math.floor(t / 4) % 6); g.drawImage(im, col * fw, 0, fw, im.naturalHeight, x - size / 2, y - size / 2, size, size); }
    star(g, x, y, r, c, ink) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * .48 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fillStyle = c; g.fill(); g.lineWidth = 3; g.strokeStyle = ink; g.stroke(); }
    crate(g, x, y) { g.fillStyle = '#b58a5a'; g.fillRect(x + 1, y + 1, T - 2, T - 2); g.strokeStyle = '#6d4c2f'; g.lineWidth = 3; g.strokeRect(x + 3, y + 3, T - 6, T - 6); g.beginPath(); g.moveTo(x + 14, y + 10); g.lineTo(x + 30, y + 30); g.lineTo(x + 22, y + 46); g.moveTo(x + 30, y + 30); g.lineTo(x + 48, y + 24); g.stroke(); }
    spring(g, x, y) { g.strokeStyle = '#8a8a8a'; g.lineWidth = 5; g.beginPath(); for (let k = 0; k < 5; k++) g.lineTo(x + (k % 2 ? 46 : 18), y + 58 - k * 8); g.stroke(); g.fillStyle = '#ff5a5a'; g.beginPath(); g.roundRect(x + 6, y + 18, T - 12, 12, 6); g.fill(); g.fillStyle = '#ffd23a'; g.fillRect(x + 6, y + 58, T - 12, 6); }
    flag(g, x, y, on) {
      const im = this.img('item_checkpoint'); if (im) return this.strip(g, im, x, y - 60, 120, on ? this.time : 0);
      g.fillStyle = '#8d8d8d'; g.fillRect(x - 3, y - 110, 6, 110); g.fillStyle = on ? '#43c463' : '#c9c9c9';
      g.beginPath(); g.moveTo(x + 3, y - 108); g.lineTo(x + 54, y - 92 + Math.sin(this.time / 8) * 3); g.lineTo(x + 3, y - 76); g.fill();
      g.font = '20px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(on ? '⭐' : '🐟', x + 22, y - 92);
    }
    portalDraw(g, x, y) {
      const im = this.img('item_portal'); if (im) return this.strip(g, im, x, y, 170, this.time);
      for (let k = 0; k < 4; k++) { g.strokeStyle = ['#b388ff', '#7c4dff', '#ffd23a', '#fff'][k]; g.lineWidth = 6; g.beginPath(); g.ellipse(x, y, 44 - k * 9, 70 - k * 14, 0, this.time / 10 + k, this.time / 10 + k + 4.5); g.stroke(); }
      g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.fillStyle = '#5e35b1'; g.fillText('終點', x, y - 92);
    }
    itemDraw(g, it) {
      const x = (it.x + .5) * T, y = (it.y + .5) * T + Math.sin(this.time / 15 + it.x) * 4, im = this.img({ coin: 'item_coin', heal: 'item_heal', mana: 'item_mana', chest: 'item_chest' }[it.k]);
      if (im) return this.strip(g, im, x, y, it.k === 'chest' ? 72 : 52, this.time);
      if (it.k === 'coin') { g.save(); g.translate(x, y); g.scale(Math.max(.15, Math.abs(Math.cos(this.time / 14 + it.x))), 1); this.star(g, 0, 0, 20, '#ffd23a', '#c98a00'); g.restore(); }
      else if (it.k === 'chest') { g.fillStyle = '#a0622d'; g.beginPath(); g.roundRect(x - 24, y - 10, 48, 34, 6); g.fill(); g.fillStyle = '#c47a3a'; g.beginPath(); g.roundRect(x - 24, y - 22, 48, 16, 8); g.fill(); g.fillStyle = '#ffd23a'; g.fillRect(x - 24, y - 8, 48, 5); g.fillRect(x - 4, y - 12, 8, 14); }
      else { g.font = '40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(it.k === 'heal' ? '🍙' : '💎', x, y); }
    }
    shotDraw(g, s) {
      if (s.k === 'star' && s.c) { g.save(); g.globalAlpha = .45; g.fillStyle = s.c; g.beginPath(); g.arc(s.x, s.y, s.r * 1.9, 0, 7); g.fill(); g.restore(); }      // 附魔的星雷彈:外面一圈屬性顏色
      if (s.k === 'star') {        // 星雷彈
        const im = this.img('fx_star_bolt'); if (im) return this.strip(g, im, s.x, s.y, 64, s.t);
        g.save(); g.translate(s.x, s.y); g.rotate(s.t * .3); this.star(g, 0, 0, 18, '#ffe14d', '#9b6bff'); g.restore();
        g.strokeStyle = '#b388ff'; g.lineWidth = 3; g.beginPath(); for (let k = 0; k < 4; k++) { const a = rnd(0, 6.28), r = rnd(22, 32); g.moveTo(s.x, s.y); g.lineTo(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r); } g.stroke();
      } else if (s.k === 'wave') { const d = Math.sign(s.vx) || 1; g.fillStyle = s.c; g.globalAlpha = .85; g.beginPath(); g.moveTo(s.x - 34 * d, s.y + 26); g.quadraticCurveTo(s.x, s.y - 44, s.x + 30 * d, s.y + 26); g.fill(); g.globalAlpha = 1; }
      else {
        if (s.by) { g.save(); g.translate(s.x, s.y); g.rotate(Math.atan2(s.vy, s.vx)); g.translate(-22, 0); const ok = this.sheetDraw(g, s.by.spec.id, s.by.spec.fx, 'fx', 0, Math.floor(s.t / 5) % 4, 130); g.restore(); if (ok) return; }      // 怪獸自己的魔法彈圖(畫的時候朝右)
        const gr = g.createRadialGradient(s.x - 4, s.y - 4, 2, s.x, s.y, s.r); gr.addColorStop(0, '#fff'); gr.addColorStop(.45, s.c2); gr.addColorStop(1, s.c); g.fillStyle = gr; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill(); }
    }
    fxDraw(g, e) {
      const p = e.t / e.m, I = id => this.img(id), age = e.m - e.t;
      g.save(); g.globalAlpha = Math.min(1, p * 1.5);
      if (e.k === 'swipe') { g.strokeStyle = e.c || '#fff'; g.lineWidth = 10 * p + 2; const a = e.f > 0 ? 0 : Math.PI; g.beginPath(); g.arc(e.x, e.y, e.r || 46, a - 1.1, a + 1.1); g.stroke(); }
      else if (e.k === 'spark') { const im = I('fx_hit_spark'); if (im) this.strip(g, im, e.x, e.y, 70, age); else { g.strokeStyle = '#fff6a0'; g.lineWidth = 4; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k * .785, r1 = 8 + (1 - p) * 20; g.moveTo(e.x + Math.cos(a) * r1, e.y + Math.sin(a) * r1); g.lineTo(e.x + Math.cos(a) * (r1 + 12), e.y + Math.sin(a) * (r1 + 12)); } g.stroke(); } }
      else if (e.k === 'zap') { const im = I('fx_thunder'); if (im) this.strip(g, im, e.x, e.y, e.r * 2, age); else { g.strokeStyle = '#ffe14d'; g.lineWidth = 4; g.beginPath(); g.arc(e.x, e.y, e.r * (1 - p * .5), 0, 7); g.stroke(); g.strokeStyle = '#b388ff'; g.beginPath(); for (let k = 0; k < 7; k++) { const a = k * .9 + e.t; g.moveTo(e.x, e.y); for (let j = 1; j <= 3; j++) g.lineTo(e.x + Math.cos(a) * e.r * j / 3 + rnd(-8, 8), e.y + Math.sin(a) * e.r * j / 3 + rnd(-8, 8)); } g.stroke(); } }
      else if (e.k === 'heal') { const im = I('fx_heal'); if (im) this.strip(g, im, e.x, e.y, 120, age); else { g.strokeStyle = '#2fbf63'; g.lineWidth = 4; g.beginPath(); g.arc(e.x, e.y, 30 + (1 - p) * 40, 0, 7); g.stroke(); g.fillStyle = '#2fbf63'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; for (let k = 0; k < 4; k++) g.fillText('+', e.x + Math.cos(k * 1.57 + e.t / 6) * 34, e.y - (1 - p) * 60 + Math.sin(k * 1.57) * 20); } }
      else if (e.k === 'bolt') { const im = I('fx_ultimate_thunder'); if (im) this.strip(g, im, e.x, e.y - 100, 200, age); else { g.strokeStyle = e.c2; g.lineWidth = 8; g.beginPath(); g.moveTo(e.x, e.y - 700); for (let y = e.y - 700; y < e.y; y += 60) g.lineTo(e.x + rnd(-26, 26), y); g.lineTo(e.x, e.y); g.stroke(); g.strokeStyle = e.c; g.lineWidth = 3; g.stroke(); } }
      else if (e.k === 'ring') { const im = e.big ? I('fx_ultimate_heal') : null; if (im) this.strip(g, im, e.x, e.y, 260, age); else { g.strokeStyle = e.c2 || '#fff'; g.lineWidth = 6; g.beginPath(); g.arc(e.x, e.y, (e.big ? 160 : 34) * (1.2 - p), 0, 7); g.stroke(); } }
      else if (e.k === 'cone') {
        const C = e.U, L = this.conePath(g, C), rec = (EA.sheet[e.id] || {}).ultimate_fx, S = e.sheet, B = rec && rec.ok && S ? EA.frameBoxes(rec, S.frame_w, S.frame_h) : null;
        if (B && B.some(b => b)) {      // 六格用同一個比例(最大的那格剛好填滿扇形),每格都從左邊中點長出去
          const k = Math.min(5, Math.floor(age / 6)), b = B[k], sx = L / Math.max(...B.map(v => v ? v[2] : 0)), sy = C.far / Math.max(...B.map(v => v ? v[3] : 0));
          if (b) g.drawImage(rec.im, k * S.frame_w + b[0], b[1], b[2], b[3], 0, -b[3] * sy / 2, b[2] * sx, b[3] * sy);
        } else { const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, e.c2); gr.addColorStop(1, e.c); g.fillStyle = gr; g.fill(); }
      }
      else if (e.k === 'sheet') {
        g.globalAlpha = Math.min(1, p * 3); g.translate(e.x, e.y); g.scale(e.flip, 1);
        if (!this.sheetDraw(g, e.id, e.S, e.slot, e.row, Math.min(e.b, e.a + Math.floor(age / e.m * (e.b - e.a + 1))), e.size)) { g.strokeStyle = e.c2; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, e.size * .4 * (1.2 - p), 0, 7); g.stroke(); }
      }
      else if (e.k === 'strike') { g.globalAlpha = p; g.fillStyle = e.c; g.fillRect(e.x - 34, 0, 68, e.y); g.fillStyle = e.c2; g.fillRect(e.x - 12, 0, 24, e.y); }
      else if (e.k === 'dust') { g.fillStyle = '#e8e0d0'; g.beginPath(); g.arc(e.x, e.y, 6 * p + 2, 0, 7); g.fill(); }
      else if (e.k === 'flame') { g.fillStyle = '#ff6a1f'; g.beginPath(); g.arc(e.x, e.y, 7 * p + 2, 0, 7); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(e.x, e.y + 2, 3.5 * p + 1, 0, 7); g.fill(); }
      else if (e.k === 'chip') { g.fillStyle = e.c || '#8d6e63'; g.fillRect(e.x - 5, e.y - 5, 10, 10); }
      else if (e.k === 'pop') { g.strokeStyle = '#fff'; g.lineWidth = 5; g.beginPath(); g.arc(e.x, e.y, (e.r || 30) * (1.3 - p), 0, 7); g.stroke(); }
      g.restore();
    }
    panel(g, x, y, w, h) { g.fillStyle = 'rgba(255,250,238,.9)'; g.strokeStyle = '#e8c27a'; g.lineWidth = 3; g.beginPath(); g.roundRect(x, y, w, h, 16); g.fill(); g.stroke(); }
    bar(g, x, y, w, h, p, c, txt) {
      g.fillStyle = 'rgba(90,61,30,.18)'; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill();
      if (p > 0) { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, Math.max(h, w * clamp(p, 0, 1)), h, h / 2); g.fill(); }
      if (txt) { g.fillStyle = '#3a2a14'; g.font = `bold ${Math.min(15, h)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, x + w / 2, y + h / 2 + 1); }
    }
    drawHud(g) {
      const h = this.hero, st = h.spec.stats, M = MAGIC[this.magic], full = h.ult >= 100;
      this.panel(g, 12, 10, 396, 104);
      g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#5a3d1e'; g.font = 'bold 22px sans-serif'; g.fillText(h.spec.name, 26, 34);
      g.font = 'bold 17px sans-serif'; g.fillText(M.name, 26, 66); g.font = '14px sans-serif'; g.fillStyle = '#8a6a4a'; g.fillText(`每次 ${M.cost} 魔力・🔄 換`, 26, 92);
      this.bar(g, 158, 20, 236, 20, h.hp / st.hp, '#ff5a7a', `❤ 體力 ${Math.ceil(h.hp)}/${st.hp}`);
      this.bar(g, 158, 50, 236, 16, h.mp / (st.mp || 100), '#4aa8ff', `魔力 ${Math.floor(h.mp)}`);
      this.bar(g, 158, 76, 236, 16, h.ult / 100, full ? (this.time % 20 < 10 ? '#ffd23a' : '#ff9f1a') : '#ffc61a', full ? '✨ 絕招 OK!按「絕招」' : `絕招能量 ${Math.floor(h.ult)}%`);
      if (this.bb.length) {      // 便當加成還剩幾秒
        const seen = {}; let bx = 14; g.textAlign = 'left'; g.font = 'bold 15px sans-serif';
        for (const b of this.bb) { const k = b.k + b.ic; if (seen[k]) continue; seen[k] = 1; const L = { atk: '攻擊↑', guard: '減傷', speed: '快跑', regen: '回復' }[b.k] || ''; const sec = Math.ceil(Math.max(...this.bb.filter(x => x.k === b.k && x.ic === b.ic).map(x => x.t)) / 60); g.fillStyle = 'rgba(255,253,246,.92)'; g.fillRect(bx, 118, 92, 26); g.fillStyle = '#5a3d1e'; g.fillText(`${b.ic} ${L} ${sec}s`, bx + 5, 132); bx += 98; }
      }
      this.panel(g, 820, 10, 192, 72);
      g.textAlign = 'left'; g.fillStyle = '#5a3d1e'; g.font = 'bold 20px sans-serif'; g.fillText(`⭐ ${this.coins}`, 836, 34); g.fillText(`🏆 ${this.score}`, 920, 34);
      g.font = '15px sans-serif'; g.fillText(`第 ${this.sid} 關・${this.stage.name}`, 836, 62);
      const A = [...this.arenas, this.bossRoom].find(a => a && a.state === 'fight'), f = A && A.foe;
      if (f && !f.gone) {          // 小魔王 / 大魔王血條(大魔王有階段刻度)
        this.panel(g, 418, 10, 392, 66);
        const pic = EA.pic[f.spec.id], nx = pic && pic.ok ? 462 : 432;      // 有主圖就放在名字前面當圖示
        if (nx > 432) g.drawImage(pic.im, 432, 11, 26, 26);
        g.textAlign = 'left'; g.fillStyle = '#5a3d1e'; g.font = 'bold 18px sans-serif'; g.fillText(`${EA.ROLE_ZH[f.role]}・${f.spec.name}`, nx, 30);
        this.bar(g, 432, 46, 364, 18, f.hp / f.max, f.role === 'boss' ? '#e53935' : '#ab47bc', `${Math.max(0, Math.ceil(f.hp))} / ${f.max}`);
        if (f.role === 'boss') { g.fillStyle = '#5a3d1e'; for (const p of (f.spec.phases || DEF_PH).slice(1)) g.fillRect(432 + 364 * p.at - 1, 43, 3, 24); }
      }
    }
    drawBanner(g, title, sub, a, c, role) {
      g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(30,20,50,.55)'; g.fillRect(0, 290, W, 170);
      g.textAlign = 'center'; g.textBaseline = 'middle';
      if (role) { g.font = 'bold 26px sans-serif'; g.fillStyle = '#ffd23a'; g.fillText(role, W / 2, 318); }
      g.font = 'bold 54px sans-serif'; g.lineWidth = 8; g.strokeStyle = c; g.strokeText(title, W / 2, 372); g.fillStyle = '#fff'; g.fillText(title, W / 2, 372);
      if (sub) { g.font = 'bold 20px sans-serif'; g.fillStyle = '#fff'; g.fillText(sub, W / 2, 428); }
      g.restore();
    }
  }
  EA.Game = Game;
})();
