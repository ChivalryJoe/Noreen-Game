'use strict';
/* 老工廠開張以後(gearworks.js 的 opened()):工廠裡面、傳送洞、發條玩具、小機器人。
   - 頁面:gwin 工廠裡面、gwtoy 玩具工作台。設計房間在 gearroom.js(gwroom),連鎖反應台在 gearchain.js(gwchain)。
   - 存檔 T.gw:holes 傳送洞 { b:[x,z], o:[x,z] }、toys 玩具 [{ n 名字, b 身體, g 齒輪, p 動力, c 顏色 }]、rooms 自己的房間、chains 連鎖反應、seen 看過的說明。
   - 小鎮裡的 3D 東西只在這裡做,由 gearworks.js 的 add / animate / news 轉過來;meadow.js 只給位置和「跳過去」 */
const GearPlay = (() => {
  const INK = '#4a3826', sv = (w, h, s, o = '') => `<svg viewBox="0 0 ${w} ${h}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" ${o}>${s}</svg>`, gear = (...a) => HART.gear(...a), D = Math.hypot;
  const st = () => { const o = T.gw = T.gw || {}; for (const [k, v] of [['toys', []], ['rooms', []], ['chains', []], ['seen', {}]]) if (!o[k]) o[k] = v; return o; };
  const saved = () => { HUI.init('hole3d'); return HUI.chDone(PAGE.hole3d.G, 5); }, walking = () => saved() && T.day % 3 === 0;      // 小機器人:救回來以後住在工廠,三天有一天到小鎮散步

  /* ===== 1. 發條玩具:零件怎麼影響動作(純函式,畫面和小鎮共用) ===== */
  const TOY = {
    b: { car: ['小車', '#e8604c'], duck: ['鴨子', '#ffd24d'], crab: ['螃蟹', '#f08a5c'], whale: ['鯨魚', '#6fb0d8'] },
    g: { small: ['小齒輪', '走得快，步子小'], big: ['大齒輪', '走得慢，步子大'], egg: ['蛋形齒輪', '一下快、一下慢'] },
    p: { spring: ['發條', '跑一段，停下來，再跑'], prop: ['螺旋槳', '飄起來，慢慢往前滑'], hop: ['彈簧', '一直往前跳'] }
  };
  // 第 t 秒:v 往前多快(格/秒)、y 離地多高、r 左右搖多少
  function move(q, t) {
    const G = { small: [1.7, 9, .06], big: [.95, 3.4, .13], egg: [1.25, 5.2, .1] }[q.g], w = t * G[1]; let v = G[0], y = Math.abs(Math.sin(w)) * G[2], r = Math.sin(w) * G[2]; if (q.g === 'egg') { v *= 1 + .75 * Math.sin(w); r *= 1.8; }
    if (q.p === 'spring') { const u = t % 5; if (u > 3.4) return { v: 0, y: 0, r: 0 }; v *= 1.7 * (1 - u / 3.6); } else if (q.p === 'prop') { v *= .8; y = .3 + .06 * Math.sin(t * 2.3); r = Math.sin(t * 1.7) * .07; }
    else { const T1 = { small: .42, big: .95, egg: .65 }[q.g], n = Math.floor(t / T1), u = t / T1 - n, h = { small: .22, big: .75, egg: n % 2 ? .62 : .18 }[q.g]; y = 4 * u * (1 - u) * h; v = G[0] * 1.15; r = (u - .5) * -.3; }
    return { v, y, r };
  }

  /* ===== 2. 畫玩具(200×170,腳底在 y=150) ===== */
  function toyG(q, a = 0) {
    const c = TOY.b[q.b][1], W = { small: 17, big: 27, egg: 22 }[q.g], egg = q.g === 'egg' ? 'scale(1 .68)' : '', wheel = x => `<g transform="translate(${x} ${150 - W}) rotate(${a}) ${egg}">${gear(0, 0, W, '#c9d7de', 10)}</g>`, eye = (x, y) => `<circle cx="${x}" cy="${y}" r="8" fill="#fff"/><circle cx="${x + 2}" cy="${y}" r="3.4" fill="${INK}" stroke="none"/>`;
    const B = { car: `<path d="M36 128 V100 Q36 88 48 88 H66 L80 58 H128 L142 88 H156 Q166 88 166 100 V128Z" fill="${c}"/><path d="M86 86 L94 68 H120 L128 86Z" fill="#d9f0fa"/><circle cx="160" cy="104" r="6" fill="#ffe26a"/>`, duck: `<path d="M34 92 Q22 74 30 66 Q46 86 78 84 Q92 84 98 66 Q92 34 122 30 Q152 32 150 62 Q148 76 138 84 Q148 128 96 130 Q44 130 34 92Z" fill="${c}"/><path d="M148 52 Q172 50 174 60 Q164 70 147 68Z" fill="#f08a1d"/><path d="M66 98 Q86 116 110 98" />${eye(130, 52)}`, crab: `<path d="M34 104 Q36 66 100 66 Q164 66 166 104 Q160 132 100 132 Q40 132 34 104Z" fill="${c}"/><path d="M40 92 Q14 84 20 58 M160 92 Q186 84 180 58" /><path d="M8 62 Q4 38 20 36 L20 50 L30 40 Q38 56 22 64Z M192 62 Q196 38 180 36 L180 50 L170 40 Q162 56 178 64Z" fill="${c}"/><path d="M84 68 V52 M116 68 V52"/>${eye(84, 46)}${eye(116, 46)}<path d="M86 104 Q100 114 114 104"/>`, whale: `<path d="M30 60 Q18 36 6 40 Q8 58 24 72 Q26 128 100 130 Q176 128 172 88 Q166 54 118 56 Q78 58 58 88 Q40 84 30 60Z" fill="${c}"/><path d="M92 126 Q146 126 168 104 Q132 100 92 126Z" fill="#eaf6fb"/>${eye(142, 84)}` }[q.b];
    const P = { spring: `<g transform="translate(30 104) scale(${Math.max(.25, Math.abs(Math.cos(a / 40)))} 1)"><path d="M0 0 H-10" /><path d="M-10 0 Q-34 -26 -34 -4 Q-34 0 -34 4 Q-34 26 -10 0Z" fill="#ffd24d"/></g>`, prop: `<path d="M100 58 V20"/><ellipse cx="100" cy="18" rx="${10 + 34 * Math.abs(Math.cos(a / 14))}" ry="7" fill="#7fd0c0"/>`, hop: `<path d="M62 132 L86 138 L62 144 L86 150 M116 132 L140 138 L116 144 L140 150" stroke-width="5"/>` }[q.p];
    return `${q.p === 'spring' || q.p === 'prop' ? P : ''}${B}${wheel(66)}${wheel(136)}${q.p === 'hop' ? P : ''}`;
  }
  const toy = (q, a, o) => sv(200, 170, toyG(q, a), o);

  /* ===== 3. 小鎮裡:傳送洞、玩具、小機器人 ===== */
  const COL = { b: 0x2f8fe8, o: 0xf08a1d }; let live = null, placing = null, out = false;
  const far = (p, q) => D(p[0] - q[0], p[1] - q[1]);
  function add(K) {      // K = gearworks.js 收到的那一份,多一個 y(x,z) 地面高度
    const X = K.G, S = st(), sph = new X.SphereGeometry(1, 12, 9), cube = new X.BoxGeometry(1, 1, 1), cyl = new X.CylinderGeometry(1, 1, 1, 12), mats = {}, mat = c => mats[c] = mats[c] || new X.MeshLambertMaterial({ color: c });
    const part = (g, c, x, y, z, w, h, d, k = cube) => { const o = new X.Mesh(k, mat(c)); o.position.set(x, y, z); o.scale.set(w, h, d); g.add(o); return o; }, group = n => { const g = new X.Group(); g.name = n; K.scene.add(g); return g; };
    live = { K, holes: {}, walkers: [] }; if (!Gearworks.opened()) return;
    for (const c of ['b', 'o']) { const g = group('hole-' + c), r = new X.Mesh(new X.TorusGeometry(.72, .13, 10, 28), new X.MeshLambertMaterial({ color: COL[c], emissive: COL[c], emissiveIntensity: .35 })), d = new X.Mesh(new X.CircleGeometry(.68, 28), new X.MeshBasicMaterial({ color: 0x2b2440, side: X.DoubleSide })), s = new X.Mesh(new X.TorusGeometry(.42, .035, 6, 24), new X.MeshBasicMaterial({ color: c === 'b' ? 0xbfe2ff : 0xffe0b8 })); r.position.y = d.position.y = s.position.y = .84; s.position.z = .02; g.add(r, d, s); g.visible = false; live.holes[c] = { g, s, t: { k: 'gw-hole-' + c, a: g, entry: [0, 0] } }; }
    if (S.holes && !['b', 'o'].every(c => K.nav.ok(...S.holes[c]))) { S.holes = null; live.lost = true; save(); }      // 整過地,洞的位置站不了
    sync();
    const near = (x, z) => { for (let r = 0; r < 12; r += .5) for (let a = 0; a < 12; a++) { const p = [x + Math.cos(a * .5236) * r, z + Math.sin(a * .5236) * r]; if (K.nav.ok(...p)) return p; } return K.spawn.slice(); };
    const walker = (k, g, home, r, o) => { const p = near(...home); K.targets.push({ k, a: g, entry: p }); live.walkers.push(Object.assign({ k, g, x: p[0], z: p[1], home: p.slice(), r, yaw: 0, t: live.walkers.length * 1.7, entry: p, goal: null, rest: 1 }, o)); };
    S.toys.forEach((q, i) => { const g = group('toy'), b = new X.Group(), c = +('0x' + TOY.b[q.b][1].slice(1)), W = { small: .1, big: .17, egg: .14 }[q.g]; g.add(b);
      if (q.b === 'car') { part(b, c, 0, .3, 0, .42, .2, .74); part(b, c, 0, .47, -.04, .36, .18, .38); part(b, 0xd9f0fa, 0, .48, .16, .3, .13, .04); } else if (q.b === 'duck') { part(b, c, 0, .32, 0, .25, .2, .36, sph); part(b, c, 0, .6, .2, .18, .18, .18, sph); part(b, 0xf08a1d, 0, .57, .4, .1, .045, .1, sph); for (const s of [-1, 1]) part(b, 0x3a2c22, s * .13, .65, .3, .03, .03, .03, sph); } else if (q.b === 'crab') { part(b, c, 0, .32, 0, .36, .19, .27, sph); for (const s of [-1, 1]) { part(b, c, s * .46, .46, .16, .13, .11, .1, sph); part(b, 0xffffff, s * .12, .58, .14, .06, .06, .06, sph); part(b, 0x3a2c22, s * .12, .58, .19, .03, .03, .03, sph); } } else { part(b, c, 0, .36, .04, .3, .25, .45, sph); part(b, 0xeaf6fb, 0, .26, .12, .24, .16, .36, sph); part(b, c, 0, .56, -.44, .24, .05, .12, sph); for (const s of [-1, 1]) part(b, 0x3a2c22, s * .24, .4, .3, .035, .035, .035, sph); }
      const wheels = [[-1, .22], [1, .22], [-1, -.2], [1, -.2]].map(([s, z]) => { const w = part(b, 0xc9d7de, s * .25, W, z, W, .07, q.g === 'egg' ? W * .68 : W, cyl); w.rotation.z = Math.PI / 2; return w; }), prop = q.p === 'prop' ? part(b, 0x7fd0c0, 0, .86, 0, .62, .03, .1) : null; if (prop) part(b, 0x4a3826, 0, .74, 0, .03, .24, .03); if (q.p === 'spring') { const k = part(b, 0xffd24d, 0, .38, -.5, .24, .16, .04); wheels.push(k); }
      walker('gw-toy', g, [K.spawn[0] + Math.sin(i * 2.4) * 3, K.spawn[1] + Math.cos(i * 2.4) * 3], 6.5, { toy: q, body: b, wheels, prop }); });
    if (walking()) { const P = HART.bots(), g = group('gw-bot'), met = 0x8fcbd3, wood = 0xc79a63; part(g, met, 0, .42, 0, .5, .4, .36); part(g, met, 0, .82, 0, .6, .4, .44); part(g, 0x2f4a63, 0, .82, .21, .46, .26, .04); for (const s of [-1, 1]) { part(g, 0xd9f7ff, s * .11, .84, .235, .045, .055, .02, sph); if (P[0]) { const w = part(g, 0x5b5470, s * .2, .12, 0, .12, .1, .12, cyl); w.rotation.z = Math.PI / 2; } else part(g, wood, s * .15, .1, 0, .17, .2, .24); part(g, P[3] ? 0xf08a1d : wood, s * .34, P[3] ? .62 : .44, .04, .09, .26, .1); }
      part(g, 0x4a3826, 0, 1.12, 0, .03, .22, .03); live.lamp = part(g, P[2] ? 0xffd23f : 0xffd9c7, 0, 1.27, 0, .1, .1, .1, sph); if (P[1]) part(g, 0xf2b33d, -.18, 1.08, 0, .34, .03, .09); if (P[4]) part(g, 0xe8604c, 0, .32, 0, .34, .1, .27, cyl); if (P[5]) part(g, 0xff7d86, 0, .48, .19, .08, .08, .03, sph); g.scale.setScalar(1.15);
      walker('gw-bot', g, K.entry || K.spawn, 9, { bot: 1 }); }
  }
  function sync() { if (!live || !live.holes.b) return; const S = st(), on = S.holes; for (const c of ['b', 'o']) { const h = live.holes[c], p = on ? on[c] : placing && placing.got && c === 'b' ? placing.got : null, L = live.K.targets, i = L.indexOf(h.t); h.g.visible = !!p; if (p) { h.g.position.set(p[0], live.K.y(...p), p[1]); h.t.entry = p; } if (on && i < 0) L.push(h.t); else if (!on && i >= 0) L.splice(i, 1); } }
  // 每一格畫面。W = { leader, yaw 鏡頭方向, free 不是自動走路, jump(x,z) }
  function animate(t, W) {
    if (!live || !W) return; const S = st(), dt = Math.min(.18, Math.max(0, t - (live.t || t))); live.t = t; for (const c in live.holes) { const h = live.holes[c]; h.g.rotation.y = W.yaw; h.s.scale.setScalar(.9 + .22 * Math.sin(t * 3)); }
    if (S.holes) { const p = [W.leader.x, W.leader.z], c = ['b', 'o'].find(c => far(S.holes[c], p) < .75); if (!c) out = false; else if (!out && W.free) through(c, W); }
    for (const w of live.walkers) {
      w.t += dt; const m = w.toy ? move(w.toy, w.t) : { v: w.rest > 0 ? 0 : 1.05, y: 0, r: w.rest > 0 ? 0 : Math.sin(w.t * 6) * .04 }; if (w.rest > 0) w.rest -= dt; else if (!w.goal) { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * w.r; w.goal = [w.home[0] + Math.cos(a) * r, w.home[1] + Math.sin(a) * r]; w.due = w.t + 9; }
      let gone = 0; if (w.goal && w.rest <= 0) { const dx = w.goal[0] - w.x, dz = w.goal[1] - w.z, d = D(dx, dz), s = Math.min(d, m.v * dt), x = w.x + dx / (d || 1) * s, z = w.z + dz / (d || 1) * s; if (d < .15 || w.t > w.due || !live.K.nav.ok(x, z)) { w.goal = null; w.rest = w.bot ? 1.5 + Math.random() * 3 : .2; } else { w.x = x; w.z = z; gone = s; w.yaw = Math.atan2(dx, dz) + (w.toy && w.toy.b === 'crab' ? Math.PI / 2 : 0); } }      // 螃蟹橫著走
      w.entry[0] = w.x; w.entry[1] = w.z; w.g.position.set(w.x, live.K.y(w.x, w.z) + m.y + (w.up > 0 ? (w.up -= dt, .3 * Math.abs(Math.sin(w.up * 9))) : 0), w.z); const q = w.yaw - w.g.rotation.y; w.g.rotation.y += Math.atan2(Math.sin(q), Math.cos(q)) * Math.min(1, dt * 8); w.g.rotation.z = m.r; if (w.wheels) w.wheels.forEach(o => { o.rotation.x += gone * 6; }); if (w.prop) w.prop.rotation.y = t * 14;
    }
    if (live.lamp) live.lamp.scale.setScalar(.1 + .025 * Math.max(0, Math.sin(t * 4)));
  }
  function through(c, W) { const p = st().holes[c === 'b' ? 'o' : 'b']; out = true; tone(520, .16, 'sine', 0, .1, 900); W.jump(...p); }
  // 開啟小鎮時:W 同上,多 sc 畫面、ok(x,z)
  function open(W) {
    if (!live) return; live.W = W; out = true; if (live.lost) { live.lost = false; toast('傳送洞的地方變了，先收起來了。到老工廠可以再放一次。', 4200); } if (!placing) return;
    const bar = el('<div class="gp-place"></div>', W.sc), show = () => { const c = placing.got ? 'o' : 'b'; bar.innerHTML = `<div>${zh(c === 'b' ? '走到想放藍洞的地方，再按「放在這裡」。' : '再走遠一點，把橘洞也放好。')}</div>${btn('放在這裡', c === 'b' ? 's hb' : 's ho')}${btn('不放了', 'w s')}`; const B = $$('.bt', bar);
      tap(B[0], () => { const p = [W.leader.x, W.leader.z]; if (!W.ok(...p)) { SND.no(); toast('這裡站不穩，換個地方。'); return; } if (!placing.got) { placing.got = p; SND.ok(); sync(); out = true; show(); return; } if (far(p, placing.got) < 4) { SND.no(); toast('兩個洞太近了，再走遠一點。'); return; } st().holes = { b: placing.got, o: p }; placing = null; out = true; sync(); W.refresh(); save(); SND.bell(); bar.remove(); toast('傳送洞放好了！走進去試試看。', 3600); });
      tap(B[1], () => { SND.pop(); placing = null; sync(); bar.remove(); }); };
    show();
  }
  const has = k => /^gw-/.test(k);
  async function visit(k) {
    if (k.startsWith('gw-hole-')) { if (live && live.W && st().holes) through(k.slice(-1), live.W); return; } const w = live && live.walkers.find(w => w.k === k && live.W && far([w.x, w.z], [live.W.leader.x, live.W.leader.z]) < 3);
    if (k === 'gw-toy') { if (w) { w.up = 1.2; w.rest = 1.2; SND.pull(); toast(w.toy.n, 1800); } return; } if (w) w.rest = 5; chat();
  }

  /* ===== 4. 小機器人說話 ===== */
  const FIXED = ['輪子裝好以後，我跑起來咕嚕咕嚕的，好舒服！', '螺旋槳轉得[˙ㄉㄜ]很快，可是我太重了，還是飛不起來。', '我的燈亮亮的，晚上走路也看得[˙ㄉㄜ]見。', '有了這雙手，我可以幫忙搬箱子了！', '戴著游泳圈，掉進水裡也不怕。', '心裝回去以後，我總是暖暖的。'], WHERE = ['走進工廠', '高塔', '黑暗的房間', '小人國', '淹水的房間', '工廠的心臟'];
  function chat() {
    const P = HART.bots(), no = P.map((v, i) => v ? -1 : i).filter(i => i >= 0), yes = FIXED.filter((_, i) => P[i]), L = [['謝謝你們帶我回來。這裡好熱鬧！', '我把每一台機器都擦乾淨了。', '玩具在小鎮裡跑，我好喜歡看。', ...yes, ...yes][rnd(3 + yes.length * 2)]]; if (no.length) L.push(`「${WHERE[pick1(no)]}」那邊，還有我的零件。有空再幫我找找看。`); return talk({ n: '小機器人', pic: HART.bot() }, L);
  }

  /* ===== 5. 工廠裡面 ===== */
  const ART = {
    hole: () => sv(200, 150, `<rect x="22" y="26" width="156" height="104" rx="12" fill="#dfeaf0"/><path d="M100 26 V130" stroke="#8fcbe0" stroke-width="8"/><ellipse cx="40" cy="98" rx="9" ry="24" fill="#2f8fe8"/><ellipse cx="160" cy="98" rx="9" ry="24" fill="#f08a1d"/>${HART.eel('a', 72, 128, 62)}${HART.eel('b', 128, 128, 60)}`),
    gwroom: () => sv(200, 150, `<rect x="18" y="18" width="164" height="116" rx="8" fill="#5f86a8"/>${[50, 82, 114, 146].map(x => `<path d="M${x} 18 V134" stroke="#8fb4d0" stroke-width="2"/>`).join('')}${[47, 76, 105].map(y => `<path d="M18 ${y} H182" stroke="#8fb4d0" stroke-width="2"/>`).join('')}<path d="M34 118 H98 V90 H130 V118 H166" stroke="#fff" stroke-width="7"/><rect x="44" y="92" width="24" height="24" rx="4" fill="#e2ab66"/><path d="M132 74 L172 34 L184 46 L144 86 L128 90Z" fill="#ffd24d"/>`),
    gwchain: () => sv(200, 150, `<path d="M20 40 L92 72" stroke-width="10"/><circle cx="40" cy="34" r="13" fill="#e8604c"/><path d="M84 132 H190" stroke-width="8"/>${[[100, 0], [122, 8], [146, 20]].map(([x, a]) => `<rect x="${x}" y="92" width="10" height="36" rx="3" fill="#fff" transform="rotate(${a} ${x + 5} 128)"/>`).join('')}<path d="M160 74 Q160 44 176 44 Q192 44 192 74Z" fill="#ffd24d"/><circle cx="176" cy="80" r="6" fill="#ffd24d"/><path d="M150 40 l-8 -8 M154 28 l-4 -10"/>`),
    gwtoy: () => toy({ b: 'duck', g: 'big', p: 'spring' }),
    port: () => sv(200, 150, `<path d="M0 126 Q60 104 120 118 T200 112 V150 H0Z" fill="#bfdc9c"/><ellipse cx="50" cy="82" rx="26" ry="42" fill="#2b2440" stroke="#2f8fe8" stroke-width="11"/><ellipse cx="152" cy="78" rx="26" ry="42" fill="#2b2440" stroke="#f08a1d" stroke-width="11"/><path d="M84 40 Q102 22 120 38 M112 28 L121 39 L107 43"/>`),
    door: () => sv(200, 150, `<path d="M36 138 V70 Q36 16 100 16 Q164 16 164 70 V138Z" fill="#7a87a4"/><circle cx="100" cy="82" r="30" fill="#9aa8c4"/><path d="M100 52 V112 M70 82 H130" stroke-width="6"/><circle cx="100" cy="82" r="9" fill="#ffd24d"/>${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${62 + i * 15}" cy="34" r="5" fill="#ffdf6b" stroke-width="2.5"/>`).join('')}`)
  };
  const SPOT = () => [['hole', '機關工廠', 28, 84], ['gwroom', '自己設計房間', 274, 84], ['gwchain', '連鎖反應台', 520, 84], ['gwtoy', '發條玩具', 766, 84], ['port', '傳送洞', 28, 394], ['door', '地下室', 766, 394]].filter(s => PAGE[s[0]] || !/^gw/.test(s[0]));
  function hall(sc) {
    const S = st(), here = saved() && !walking(); sc.innerHTML = `<div class="gp-wall">${sv(1024, 704, `<rect width="1024" height="704" fill="#f3dfb6" stroke="none"/><path d="M0 0 H1024 V40 H0Z" fill="#b98253"/><path d="M0 560 H1024 V704 H0Z" fill="#c79a63"/><path d="M0 600 H1024 M0 650 H1024 M170 560 V600 M470 560 V600 M770 560 V600 M320 600 V650 M620 600 V650 M900 600 V650" stroke-width="3" opacity=".45"/><path d="M400 330 Q400 250 512 250 Q624 250 624 330 V480 H400Z" fill="#bfe3f2"/><path d="M512 250 V480 M400 380 H624"/>`)}<i class="gp-g a">${sv(240, 240, gear(120, 120, 104, '#e2b766', 14))}</i><i class="gp-g b">${sv(160, 160, gear(80, 80, 66, '#c9d7de', 12))}</i></div>
      ${SPOT().map(([k, n, x, y]) => `<button class="gp-b" data-k="${k}" style="left:${x}px;top:${y}px"><span class="pp">${ART[k]()}</span><span class="n">${zh(n)}</span></button>`).join('')}
      <div class="gp-m"><div class="e">${eelPic('a')}</div><div class="e">${eelPic('b')}</div></div>${here ? `<button class="gp-r" aria-label="小機器人">${HART.bot()}</button>` : ''}`;
    $$('.gp-b', sc).forEach(b => tap(b, () => { const k = b.dataset.k; SND.pop(); if (k === 'port') return port(); if (k === 'door') return Gearworks.visit('gearworks-door'); if (k === 'hole') T.hole.from = 'gwin'; go(k); })); if (here) tap($('.gp-r', sc), () => { SND.eel(); chat(); });
    if (!S.seen.hall) { S.seen.hall = 1; save(); talk({ n: '老工廠' }, ['機器全部修好了，老工廠開張了！', '這裡可以做發條玩具、設計自己的房間，還可以排連鎖反應。', '也可以把一對洞放到小鎮裡。想先玩哪一個呢？']); } else if (saved() && !here) toast('小機器人今天到小鎮散步了。', 3000);
  }
  function port() {
    const on = !!st().holes, w = win({ t: '傳送洞', w: 700, h: on ? 440 : 400, html: `<div class="gp-n">${ART.port()}<div>${zh('在小鎮放一個藍洞、一個橘洞。散步走進去，就會從另一個洞出來。')}</div><div class="row c">${btn(on ? '換地方' : '去小鎮放洞')}${on ? btn('收起來', 'w') : ''}</div></div>` }), B = $$('.bt', w.el);
    tap(B[0], () => { SND.ok(); w.close(); st().holes = null; placing = {}; save(); go('home'); }); if (B[1]) tap(B[1], () => { SND.soft(); st().holes = null; save(); w.close(); toast('傳送洞收起來了。'); });
  }

  /* ===== 6. 玩具工作台 ===== */
  const NAMES = ['小滾滾', '咕嚕', '噗噗', '小飛', '跳跳', '小紅豆', '阿轉', '叮咚']; let make = null;
  function bench(sc) {
    const S = st(); make = make || { b: 'car', g: 'small', p: 'spring' }; let t = 0, x = 200, f = 1, a = 0;
    sc.innerHTML = `<div class="gp-road">${sv(1024, 270, '<rect width="1024" height="270" fill="#cfeaf5" stroke="none"/><path d="M0 214 H1024 V270 H0Z" fill="#bfdc9c"/><path d="M0 214 H1024"/>')}<div class="gp-t"></div></div><div class="gp-o">${[['b', '身體'], ['g', '齒輪'], ['p', '動力']].map(([k, n]) => `<div class="r"><b>${zh(n)}</b>${Object.keys(TOY[k]).map(v => `<button data-k="${k}" data-v="${v}">${sv(...ICO(k, v))}<span>${zh(TOY[k][v][0])}</span></button>`).join('')}</div>`).join('')}</div><div class="gp-x"><div></div>${btn('做好了', 'g')}${btn(`我的玩具 ${S.toys.length}`, 'w')}</div>`;
    const box = $('.gp-t', sc), say1 = $('.gp-x>div', sc), mark = () => { $$('.gp-o button', sc).forEach(b => b.classList.toggle('on', make[b.dataset.k] === b.dataset.v)); say1.innerHTML = zh(`${TOY.g[make.g][1]}。\n${TOY.p[make.p][1]}。`); t = 0; };
    $$('.gp-o button', sc).forEach(b => tap(b, () => { make[b.dataset.k] = b.dataset.v; SND.pop(); mark(); })); mark();
    loop(dt => { if ($('.mask')) return; t += dt; const m = move(make, t), v = m.v * dt * 105; x += v * f; a += v * f * 1.9; if (x > 860 || x < 40) { f = -f; x = Math.max(40, Math.min(860, x)); } box.style.transform = `translate(${x}px,${-m.y * 95}px) rotate(${m.r * f}rad)`; box.innerHTML = `<div style="transform:scaleX(${make.b === 'crab' ? 1 : f})">${toy(make, a * f)}</div>`; }, box);
    const B = $$('.gp-x .bt', sc); tap(B[0], async () => {
      if (S.toys.length >= 5) { SND.no(); toast('小鎮裡已經有 5 個玩具了。先收起一個，再放新的。', 3200); return; } SND.ok(); const n = await askName('幫玩具取個名字', pick1(NAMES), NAMES); S.toys.push({ n, b: make.b, g: make.g, p: make.p }); save(); go('gwtoy'); toast(`「${n}」跑到小鎮去玩了！`, 3200); });
    tap(B[1], () => { SND.pop(); mine(); });
  }
  const ICO = (k, v) => k === 'b' ? [200, 170, toyG({ b: v, g: 'small', p: '' })] : k === 'g' ? [100, 86, `<g transform="translate(50 43) ${v === 'egg' ? 'scale(1 .68)' : ''}">${gear(0, 0, { small: 20, big: 34, egg: 32 }[v], '#c9d7de', 10)}</g>`] : [100, 86, { spring: '<path d="M50 78 V46"/><path d="M50 46 Q14 10 14 40 Q14 62 50 46 Q86 62 86 40 Q86 10 50 46Z" fill="#ffd24d"/>', prop: '<path d="M50 80 V40"/><ellipse cx="26" cy="38" rx="24" ry="9" fill="#7fd0c0"/><ellipse cx="74" cy="38" rx="24" ry="9" fill="#7fd0c0"/><circle cx="50" cy="38" r="6" fill="#fff"/>', hop: '<path d="M26 76 L74 66 L26 54 L74 42 L26 30 L74 18" stroke-width="7"/>' }[v]];
  function mine() {
    const S = st(), w = win({ t: '我的玩具', w: 860, h: 520, html: S.toys.length ? `<div class="gp-l">${S.toys.map((q, i) => `<div>${toy(q)}<b>${zh(q.n)}</b>${btn('收起來', 'w s')}</div>`).join('')}</div>` : `<p class="c gp-0">${zh('還沒有玩具。做好一個，它就會到小鎮裡跑來跑去。')}</p>` });
    $$('.gp-l .bt', w.el).forEach((b, i) => tap(b, () => { SND.soft(); S.toys.splice(i, 1); save(); w.close(); go('gwtoy'); mine(); }));
  }

  PAGE.gwtoy = { t: '發條玩具', back: 'gwin', open(sc) { sc.classList.add('gm'); bench(sc); } };
  PAGE.gwin = { t: '老工廠', init: st, open(sc) { sc.classList.add('gm'); if (!Gearworks.opened()) { go('home'); return; } hall(sc); } };
  return { st, TOY, move, toy, toyG, add, animate, open, sync, has, visit, chat, saved, walking, see: () => live, placing: () => placing };
})();
