'use strict';
/* ===== 鰻鰻實驗室:自由實驗桌、動手做、機關挑戰。規則在 lab_rule.js,這裡只管畫面和手勢 =====
   三頁共用一個「實驗台」:左邊材料(按住倒)、中間器材(SVG)、右邊結果。每個實驗只寫自己的資料。 */
(() => {
  const R = window.LAB, K = '#4a3826';
  const f1 = v => (Math.round(v * 10) / 10).toString(), int = v => Math.round(v);
  const rc = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" fill="${fill}" ${extra}/>`;
  const ci = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${Math.max(0, r)}" fill="${fill}" ${extra}/>`;
  const ln = (x1, y1, x2, y2, c = K, w = 3, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${extra}/>`;
  const tx = (x, y, s, size = 22, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${K}" text-anchor="middle" ${extra}>${s}</text>`;
  const PT = a => a.map(p => p.map(v => Math.round(v * 10) / 10).join(',')).join(' ');
  // 固定位置的小點(氣泡、顆粒、雪花);用 i 算位置,重畫時不會亂跳
  const dots = (n, x, y, w, h, r, fill, cls = '') => Array.from({ length: Math.max(0, Math.min(140, int(n))) }, (_, i) => ci(x + (i * 97.3 % 100) / 100 * w, y + (i * 61.7 % 100) / 100 * h, r * (.6 + (i % 5) / 8), fill, `class="${cls}"`)).join('');
  // 玻璃杯:level 0~1,液體一路填到杯底;maxMl 有給就畫刻度
  const cupTop = (y, h, level) => y + h + 14 - (h + 14) * Math.min(1, Math.max(0, level));
  function cup(x, y, w, h, level, fill, maxMl) {
    const top = cupTop(y, h, level), b = y + h + 14;
    let s = '';
    if (level > 0) s += top <= y + h ? `<path d="M${x} ${top} H${x + w} V${y + h} Q${x + w} ${b} ${x + w - 14} ${b} H${x + 14} Q${x} ${b} ${x} ${y + h}Z" fill="${fill}"/><ellipse cx="${x + w / 2}" cy="${top}" rx="${w / 2}" ry="7" fill="${fill}" stroke="#ffffff99" stroke-width="3"/>` : rc(x + 8, top, w - 16, b - top, fill);
    if (maxMl) for (let i = 1; i <= 4; i++) s += ln(x, cupTop(y, h, i / 5), x + 22, cupTop(y, h, i / 5), K, 2) + tx(x - 28, cupTop(y, h, i / 5) + 6, int(maxMl * i / 5), 17);
    return s + `<path d="M${x} ${y - 8} V${y + h} Q${x} ${b} ${x + 14} ${b} H${x + w - 14} Q${x + w} ${b} ${x + w} ${y + h} V${y - 8}" fill="none" stroke="${K}" stroke-width="4"/>`;
  }
  const balloon = (x, y, r, c = '#f6a5b5') => ci(x, y - r, r, c, `stroke="${K}" stroke-width="3"`) + `<path d="M${x - 6} ${y + 8} L${x} ${y} L${x + 6} ${y + 8}Z" fill="${c}" stroke="${K}" stroke-width="2"/>`;

  /* ---------- 分子圖 ---------- */
  const EC = { C: '#6b6b6b', O: '#e8635a', H: '#ffffff', Na: '#b39ddb', Cl: '#8fd07a' };
  function mol(name, atoms, bonds = []) {      // atoms: [元素,x,y];bonds: [i,j]
    const W = Math.max(...atoms.map(a => a[1])) + 22, H = Math.max(...atoms.map(a => a[2])) + 22;
    return `<figure class="lb-mol"><svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${bonds.map(([i, j]) => ln(atoms[i][1], atoms[i][2], atoms[j][1], atoms[j][2], K, 4)).join('')}${atoms.map(([e, x, y]) => ci(x, y, e === 'H' ? 11 : 17, EC[e], `stroke="${K}" stroke-width="2.5"`) + tx(x, y + 6, e, e === 'H' ? 14 : 16, e === 'C' ? 'style="fill:#fff"' : '')).join('')}</svg><figcaption>${zh(name)}</figcaption></figure>`;
  }
  const M = {
    co2: () => mol('二氧化碳', [['O', 22, 30], ['C', 68, 30], ['O', 114, 30]], [[0, 1], [1, 2]]),
    water: () => mol('水', [['H', 16, 56], ['O', 48, 28], ['H', 80, 56]], [[0, 1], [1, 2]]),
    acetic: () => mol('醋酸', [['H', 14, 62], ['C', 52, 62], ['H', 52, 100], ['H', 52, 22], ['C', 100, 62], ['O', 130, 24], ['O', 140, 92], ['H', 174, 80]], [[0, 1], [2, 1], [3, 1], [1, 4], [4, 5], [4, 6], [6, 7]]),
    soda: () => mol('小蘇打', [['Na', 22, 50], ['O', 72, 50], ['C', 116, 50], ['O', 140, 18], ['O', 140, 86], ['H', 174, 98]], [[1, 2], [2, 3], [2, 4], [4, 5]]),
    salt: () => mol('鹽的晶體', [0, 1, 2, 3].flatMap(i => [0, 1, 2].map(j => [(i + j) % 2 ? 'Cl' : 'Na', 22 + i * 36, 22 + j * 36]))),
    ethanol: () => mol('酒精', [['C', 36, 60], ['C', 82, 40], ['O', 128, 60], ['H', 162, 44], ['H', 14, 34], ['H', 14, 86], ['H', 50, 96], ['H', 70, 8], ['H', 102, 12]], [[0, 1], [1, 2], [2, 3], [0, 4], [0, 5], [0, 6], [1, 7], [1, 8]])
  };

  /* ---------- 會慢慢變的畫面 ---------- */
  function spill(x, y, W, t) {
    const drip = (px, len, w) => ln(px, y, px, y + len, K, w + 5) + ln(px, y, px, y + len, '#fffdf0', w);
    const pool = [x - 8, x + W + 8].map(px => `<ellipse cx="${px}" cy="506" rx="42" ry="9" fill="#fffdf0" stroke="${K}" stroke-width="2.5"/>`).join('');
    return pool + drip(x - 6, 250 + Math.sin(t * 2) * 30, 14) + drip(x + 16, 90 + Math.sin(t * 3) * 14, 11) + drip(x + W + 6, 200 + Math.cos(t * 2) * 30, 14) + drip(x + W - 18, 60, 10)
      + Array.from({ length: 9 }, (_, i) => ci(x - 4 + i * (W + 8) / 8, y - 6 + Math.sin(t * 6 + i * 2) * 6, 17 + i % 3 * 5, '#fffdf0', 'stroke="#d8c890" stroke-width="2"')).join('');
  }
  // 泡沫、氣球、晶體、顏色不是一下子換掉:ez() 讓畫出來的值慢慢追上真正的值(只影響畫面,不影響結果)
  function ez(key, to, speed = 3, start = to) {
    if (!V) return to; let c = V.show[key]; if (c === undefined) c = start;
    c += (to - c) * Math.min(1, V.dt * speed * KIT.fast); if (Math.abs(to - c) < Math.max(.004, Math.abs(to) * .004)) c = to; else V.moving = true;
    return V.show[key] = c;
  }
  const rgbOf = c => c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g).map(Number);
  const ezc = (key, color, start = color) => `rgb(${rgbOf(color).map((v, i) => int(ez(key + i, v, 1.6, rgbOf(start)[i])))})`;
  // 剛倒進去的顏料:一團一團往下沉、散開、變淡
  const blobs = () => (V ? V.blobs : []).map(b => [0, 1, 2].map(i => ci(b.x + (i - 1) * b.age * 50 + Math.sin(b.age * 6 + i) * 8, b.y + 14 + b.age * (60 + i * 34), 9 + b.age * (30 - i * 6), b.c, `opacity="${Math.max(0, .75 - b.age * .55).toFixed(2)}"`)).join('')).join('');

  /* ---------- 桌上的材料 ---------- */
  // 每一種容器的外形不同;瓶口固定在 (40,6),拿起來傾斜時水從這裡出來
  const tag = (s, y = 62) => `<rect x="22" y="${y - 16}" width="36" height="30" rx="6" fill="#fff" stroke="${K}" stroke-width="2"/><g transform="translate(40 ${y - 1})">${s}</g>`;
  const SIGN = {
    leaf: '<path d="M-10 6 Q-12 -10 2 -11 Q14 -6 8 8 Q-2 14 -10 6Z M-8 8 L6 -6" fill="#8e55b5" stroke="#5a2d80" stroke-width="2"/>',
    drop: c => `<path d="M0 -11 Q9 2 7 6 Q5 11 0 11 Q-5 11 -7 6 Q-9 2 0 -11Z" fill="${c}" stroke="${K}" stroke-width="2"/>`,
    lemon: `<ellipse rx="12" ry="9" fill="#ffe14d" stroke="${K}" stroke-width="2"/>`, bubble: `<circle r="10" fill="#d8f0ff" stroke="#8a6ac8" stroke-width="3"/><circle cx="-3" cy="-3" r="2.5" fill="#fff"/>`,
    dots: c => [[-8, 3], [0, -6], [8, 4], [0, 6], [-3, -1]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${c}" stroke="${K}" stroke-width="1.5"/>`).join(''),
    fizz: `<circle cx="-6" cy="4" r="6" fill="none" stroke="${K}" stroke-width="2"/><circle cx="6" cy="-3" r="4" fill="none" stroke="${K}" stroke-width="2"/><circle cx="5" cy="8" r="2.5" fill="${K}"/>`
  };
  const SHAPE = {
    bottle: (c, m) => `<path d="M33 6 H47 V26 Q60 34 60 46 V90 Q60 96 54 96 H26 Q20 96 20 90 V46 Q20 34 33 26Z" fill="${c}"/><path d="M27 48 V86" stroke="#fff" stroke-width="4" opacity=".7"/>${tag(m, 66)}`,
    jar: (c, m) => `<path d="M24 6 H56 V18 Q68 22 68 34 V90 Q68 96 60 96 H20 Q12 96 12 90 V34 Q12 22 24 18Z" fill="#eef7ff"/><path d="M15 46 H65 V90 Q65 93 60 93 H20 Q15 93 15 90Z" fill="${c}" stroke="none"/><path d="M22 6 H58 V16 H22Z" fill="#c89a62"/>${tag(m, 64)}`,
    jug: (c, m) => `<path d="M62 24 Q82 28 78 52 Q74 70 62 66" fill="none" stroke-width="8"/><path d="M28 6 L40 12 H62 V90 Q62 96 56 96 H24 Q18 96 18 90 V14Z" fill="#eef7ff"/><path d="M21 42 H59 V89 Q59 93 55 93 H25 Q21 93 21 89Z" fill="${c}" stroke="none"/><path d="M48 30 H59 M52 42 H59 M48 54 H59 M52 66 H59" stroke-width="2"/>${tag(m, 74)}`,
    dropper: (c, m) => `<path d="M36 6 H44 L46 30 H34Z" fill="#eef7ff"/><rect x="28" y="30" width="24" height="12" rx="4" fill="#666"/><path d="M26 42 H54 Q62 48 62 58 V90 Q62 96 54 96 H26 Q18 96 18 90 V58 Q18 48 26 42Z" fill="${c}"/>${tag(m, 72)}`,
    pack: (c, m) => `<path d="M26 6 L54 6 L52 18 L66 92 Q66 96 60 96 H20 Q14 96 14 92 L28 18Z" fill="${c}"/><path d="M27 18 H53" stroke-width="2"/>${tag(m, 60)}`,
    squeeze: (c, m) => `<path d="M36 6 H44 L46 20 H34Z" fill="#e8635a"/><path d="M28 20 H52 Q66 40 58 58 Q68 80 58 96 H22 Q12 80 22 58 Q14 40 28 20Z" fill="${c}"/>${tag(m, 68)}`,
    glue: (c, m) => `<path d="M37 6 H43 L52 30 H28Z" fill="#f4902c"/><rect x="18" y="30" width="44" height="66" rx="10" fill="${c}"/>${tag(m, 68)}`,
    cup: (c, m) => `<path d="M16 8 V88 Q16 96 26 96 H54 Q64 96 64 88 V8" fill="#ffffffaa"/><path d="M19 36 H61 V88 Q61 93 54 93 H26 Q19 93 19 88Z" fill="${c}" stroke="none"/>${m}`
  };
  const itemSvg = (g, st, w = 80, h = 100) => `<svg viewBox="0 0 80 100" width="${w}" height="${h}" style="overflow:visible"><g stroke="${K}" stroke-width="3" stroke-linejoin="round">${SHAPE[g.shape || 'bottle'](g.c, g.cup ? `<text x="40" y="70" font-size="18" fill="${K}" stroke="none" text-anchor="middle">${int(st[g.sk])} g</text>` : g.mark || SIGN.drop(g.c))}</g></svg>`;

  /* ---------- 實驗台 ---------- */
  let V = null;      // 目前打開的實驗:{ def, st, el… };測試用 LABUI 讀
  const VB = def => def.vb || [0, 0, 500, 560];
  const fitCv = () => { const b = boxOf($('.lb-cv', V.el)), [x0, y0, w, h] = VB(V.def), k = Math.min(b.w / w, b.h / h); return { k, x: b.x + (b.w - w * k) / 2 - x0 * k, y: b.y + (b.h - h * k) / 2 - y0 * k }; };
  // 中間器材上的手指座標換成 SVG 座標,和反過來
  const local = (x, y) => { const f = fitCv(); return [(x - f.x) / f.k, (y - f.y) / f.k]; };
  const toStage = (x, y) => { const f = fitCv(); return [f.x + x * f.k, f.y + y * f.k]; };
  // 這個材料要倒進哪裡(舞台座標):杯口中心 x、杯口高度 rim、液面高度 surf、杯口半寬 hw
  function mouthAt(g, fx = 0) {
    if (g.into) { const b = boxOf($(`.lb-ing[data-k="${g.into}"] .lb-art`, V.el)); return { x: b.x + b.w / 2, rim: b.y + 8, surf: b.y + 62, hw: 30 }; }      // 糖加進桌上的小杯子
    const m = V.def.mouth(V.st, g.k, local(fx, 0)[0]), [x, rim] = toStage(m.x, m.rim), [, surf] = toStage(m.x, m.surf);
    return { x, rim, surf, hw: m.hw * fitCv().k, sx: m.x, ssurf: m.surf };
  }
  // 加 d 的份量(g.int 的材料累積到整數才算一滴)
  function addAmt(g, d) {
    const st = V.st; let step = d; if (g.int) { V.acc += d; step = Math.floor(V.acc); V.acc -= step; }
    if (!step) return; const before = st[g.k]; st[g.k] = Math.max(0, Math.min(g.max, before + step)); if (g.on) g.on(st, step);
  }
  const addBlob = g => { if (!V.def.blob) return; const m = V.def.mouth(V.st, g.k, 250); V.blobs.push({ x: m.x + rnd(40) - 20, y: m.surf, c: g.c, age: 0 }); if (V.blobs.length > 14) V.blobs.shift(); };
  // 按住不放的材料(加熱、倒出):按越久越快
  function hold(b, g, redraw, done) {
    let stop = null, t = 0;
    const end = () => { if (!stop) return; stop(); stop = null; b.classList.remove('on'); V.holding = null; redraw(); done(); };
    drag(b, {
      down() {
        if (stop) return false; t = 0; V.acc = 0; b.classList.add('on'); V.holding = g; addAmt(g, g.q); SND.pop(); redraw(); let snd = 0;
        stop = loop(dt => { t += dt; if (t < .35) return; addAmt(g, (g.lo + (g.hi - g.lo) * Math.min(1, (t - .35) / 1.6)) * dt); if ((snd += dt) > .25) { snd = 0; SND.water(); } redraw(); }, b);
      }, up: end
    });
  }
  // 桌上的瓶罐:點一下加一小份;抓起來拖到杯口上方,越往下、越往中間就倒得越快,往回就變少
  function grab(b, g, redraw, done) {
    let c = null, stop = null;
    const feel = () => {      // 回傳傾斜程度 0~1
      const m = mouthAt(g, c.x), d = m.x + m.hw + 40 - c.x, e = c.y - (m.rim - 10), over = d > 0 && c.x > m.x - m.hw - 60 && e > -150 && e < 260;
      // 要從杯口上面進來才算,免得從桌上拿起來經過杯子就倒了
      if (!over) c.armed = false; else if (e < 0) c.armed = true;
      c.m = m; c.t = over && c.armed ? Math.max(0, Math.min(1, (d + e) / (m.hw + 150))) : 0;
    };
    const end = () => { if (!c) return; const tapped = !c.carry; stop && stop(); stop = null; c = null; V.carry = null; b.classList.remove('gone'); if (tapped) { if (g.cup) toast('抓起杯子，拖到高杯子上面倒。'); else { addAmt(g, g.int ? 1 : g.q); addBlob(g); g.solid ? SND.rub() : SND.water(); } } redraw(); done(); };
    drag(b, {
      down(x, y) {
        if (c) return false; c = { g, x, y, x0: x, y0: y, t: 0, carry: false, armed: false, age: 0 }; V.acc = 0;
        let snd = 0, drip = 0;
        stop = loop(dt => {
          if (!c || !c.carry) return; c.age += dt;
          if (c.t > 0) {
            if (g.cup) { if (c.t > .35 && !c.done) { c.done = 1; g.pour(V.st); addBlob(g); } }
            else addAmt(g, (g.lo * .3 + (g.hi - g.lo * .3) * c.t * c.t) * dt);
            if ((drip += dt) > .16) { drip = 0; addBlob(g); }
            if ((snd += dt) > .13) { snd = 0; g.solid ? noise(.1, 0, .03 + .07 * c.t, 4600) : noise(.18, 0, .03 + .1 * c.t, 800 + 2000 * (1 - c.t)); }
          }
          redraw();
        }, b);
      },
      move(x, y) { if (!c) return; c.x = x; c.y = y; if (!c.carry && Math.hypot(x - c.x0, y - c.y0) > 14) { c.carry = true; V.carry = c; b.classList.add('gone'); SND.pop(); } if (c.carry) { feel(); redraw(); } },
      up: end
    });
  }
  // 拿在手上的瓶子、倒下去的水柱或粉末、落點的水花(畫在整個舞台上面;瓶子在手指上方)
  function airSvg(c) {
    const g = c.g, cx = c.x, cy = c.y - 74, th = c.t > 0 ? -(38 + 80 * c.t) : 0, r = th * Math.PI / 180;
    let s = '';
    if (c.t > 0) {
      const m = c.m, mx = cx + 48 * Math.sin(r), my = cy - 48 * Math.cos(r), lx = Math.max(m.x - m.hw * .75, Math.min(m.x + m.hw * .75, mx - 16 - 30 * c.t)), ly = Math.max(m.surf, my + 24);
      const path = `M${mx} ${my} Q${lx} ${my - 6} ${lx} ${ly}`, col = g.cup ? g.c : g.c, at = u => [(1 - u) * (1 - u) * mx + 2 * u * (1 - u) * lx + u * u * lx, (1 - u) * (1 - u) * my + 2 * u * (1 - u) * (my - 6) + u * u * ly];
      if (g.solid) { const n = int(8 + 34 * c.t); for (let i = 0; i < n; i++) { const [x, y] = at((i / n + c.age * 1.7) % 1); s += ci(x + (i * 37 % 11 - 5) * (.4 + c.t), y, 2.5 + i % 3, col, `stroke="${K}" stroke-width="1"`); } }
      else if (g.int) { for (let i = 0; i < 3; i++) { const [x, y] = at((i / 3 + c.age * 1.6) % 1); s += `<path d="M${x} ${y - 10} Q${x + 7} ${y + 2} ${x} ${y + 6} Q${x - 7} ${y + 2} ${x} ${y - 10}Z" fill="${col}" stroke="${K}" stroke-width="1.5"/>`; } }
      else s += `<path class="lb-stream" d="${path}" fill="none" stroke="${K}" stroke-width="${6 + 13 * c.t}" stroke-linecap="round" opacity=".35"/><path d="${path}" fill="none" stroke="${col}" stroke-width="${3 + 13 * c.t}" stroke-linecap="round"/><path d="${path}" fill="none" stroke="#fff" stroke-width="${1 + 3 * c.t}" stroke-dasharray="16 20" stroke-dashoffset="${-c.age * 260}" opacity=".7"/>`;
      // 水花、漣漪
      for (let i = 0; i < 3; i++) { const u = (c.age * 2 + i / 3) % 1; s += `<ellipse cx="${lx}" cy="${ly}" rx="${6 + u * (24 + 34 * c.t)}" ry="${2 + u * (6 + 6 * c.t)}" fill="none" stroke="${g.solid ? '#b8a878' : '#5aa8d8'}" stroke-width="3" opacity="${(1 - u).toFixed(2)}"/>`; }
      for (let i = 0; i < int(3 + 7 * c.t); i++) { const u = (c.age * 2.6 + i * .37) % 1, a = -2.6 + (i % 5) * .5; s += ci(lx + Math.cos(a) * u * (20 + 30 * c.t), ly + Math.sin(a) * u * 34 + u * u * 26, 3, col, `stroke="${K}" stroke-width="1" opacity="${(1 - u).toFixed(2)}"`); }
    }
    return `<svg class="lb-airsvg" viewBox="0 0 1024 768" width="1024" height="768">${s}<g class="lb-held" data-t="${c.t.toFixed(2)}" transform="translate(${cx} ${cy}) rotate(${th}) translate(-44 -55)">${itemSvg(g, V.st, 88, 110)}</g></svg>`;
  }
  function slider(c, st, box, redraw, done) {
    const e = el(`<div class="lb-sl" data-k="${c.k}"><div class="lb-sn">${zh(c.n)} <b></b>${c.u ? zh(c.u) : ''}</div><div class="lb-tr"><i></i></div></div>`, box);
    const set = x => { const b = boxOf($('.lb-tr', e)); st[c.k] = Math.round((c.min + Math.max(0, Math.min(1, (x - b.x) / b.w)) * (c.max - c.min)) / (c.step || 1)) * (c.step || 1); c.on && c.on(st); redraw(); };
    drag(e, { down(x) { set(x); }, move(x) { set(x); }, up() { SND.pop(); done(); } });
    e.upd = () => { $('b', e).textContent = f1(st[c.k]); $('i', e).style.left = (st[c.k] - c.min) / (c.max - c.min) * 100 + '%'; };
  }

  function open(page, sc, id) {
    const P = PAGES[page]; sc.classList.add('gm', 'lb'); V = null;
    const def = P.list.find(d => d.id === id);
    if (!def) {
      sc.innerHTML = `<div class="lb-menu lb-m${P.list.length}">${P.list.map(d => `<button class="lb-card" data-id="${d.id}" style="background:${d.bg}"><svg viewBox="0 0 160 130" class="lb-pic"><g stroke="${K}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" fill="none">${ART[d.id]}</g></svg><b>${zh(d.n)}</b><span>${zh(P.sub(d))}</span></button>`).join('')}</div><div class="lb-safe">${zh('真的要做，請找大人一起。')}</div>`;
      $$('.lb-card', sc).forEach(b => tap(b, () => { SND.pop(); go(page, b.dataset.id); }));
      return;
    }
    const lv = def.levels ? Math.min(P.lv[def.id] || 0, 2) : 0;
    const st = def.init(lv), pots = (def.ings || []).filter(g => !g.hold), wide = def.wide ? 'wide' : '', tab = pots.length ? 'tab' : '';
    sc.innerHTML = `<div class="lb-head"><button class="lb-b lb-list">${zh('目錄')}</button><b>${zh(def.n)}</b><div class="lb-extra"></div></div>
      ${tab ? `<div class="lb-table ${wide}"></div>` : ''}<div class="lb-mid ${wide} ${tab}"><div class="lb-cv"></div></div><div class="lb-left ${tab}"></div><div class="lb-right ${wide}"><div class="lb-goal"></div><div class="lb-info"></div></div><div class="lb-air"></div>${CLIPS}<div class="lb-safe">${zh('真的要做，請找大人一起。' + (def.safe || ''))}</div>`;
    V = { def, st, lv, el: sc, page, res: null, trial: null, show: {}, blobs: [], t: 0, dt: 0, moving: false, carry: null, acc: 0 };
    const left = $('.lb-left', sc), extra = $('.lb-extra', sc), table = $('.lb-table', sc), me = V;
    tap($('.lb-list', sc), () => { SND.pop(); go(page); });
    const scene = () => { $('.lb-cv', sc).innerHTML = `<svg viewBox="${VB(def).join(' ')}" width="100%" height="100%">${def.draw(st, V)}</svg>`; };
    const redraw = () => {
      if (V !== me) return;
      scene();
      $('.lb-info', sc).innerHTML = def.info(st, V);
      $('.lb-goal', sc).innerHTML = def.goal ? zh(def.goal(st, V)) : '';
      $$('.lb-ing', sc).forEach(b => { const g = def.ings.find(g => g.k === b.dataset.k), a = $('.lb-amt', b); if (a) a.textContent = g.int ? int(st[g.k]) : f1(st[g.k]); if (g.cup) { $('.lb-art', b).innerHTML = itemSvg(g, st); b.classList.toggle('used', st.order.some(o => o.c === g.col)); } });
      $$('.lb-sl', sc).forEach(e => e.upd());
      $$('[data-c]', sc).forEach(b => { const [k, v] = b.dataset.c.split('='); b.classList.toggle('sel', String(st[k]) === v); });
      $('.lb-air', sc).innerHTML = V.carry ? airSvg(V.carry) : '';
    };
    V.redraw = redraw;
    // 放開手、按完按鈕之後:更新結果、記筆記
    const done = () => { if (V !== me) return; P.after && P.after(V); redraw(); };
    V.done = done;
    (def.ings || []).forEach(g => {
      const b = el(`<button class="lb-ing ${g.hold ? 'hold' : ''} ${g.cup ? 'cupitem' : ''}" data-k="${g.k}"><span class="lb-art">${g.hold ? '' : itemSvg(g, st)}</span><span class="lb-nm"><b>${zh(g.n)}</b>${g.u ? `<small><i class="lb-amt">0</i> ${zh(g.u)}</small>` : ''}</span></button>`, g.hold ? left : table);
      (g.hold ? hold : grab)(b, g, redraw, done);
    });
    (def.ctrls || []).forEach(c => {
      if (c.opts) { const row = el(`<div class="lb-opts">${c.opts.map(([v, t]) => `<button class="lb-b" data-c="${c.k}=${v}">${zh(t)}</button>`).join('')}</div>`, left); $$('button', row).forEach((b, i) => tap(b, () => { SND.pop(); st[c.k] = c.opts[i][0]; c.on && c.on(st); done(); })); }
      else slider(c, st, left, redraw, done);
    });
    (def.acts || []).forEach(a => tap(el(`<button class="lb-b lb-act" data-a="${a.k}">${zh(a.n)}</button>`, left), () => { SND.pop(); a.fn(st, V); done(); }));
    tap(el(`<button class="lb-b lb-again">${zh(def.again || '倒掉重來')}</button>`, extra), () => { SND.soft(); Object.assign(st, def.init(V.lv)); V.trial = null; V.res = null; V.won = 0; V.show = {}; V.blobs = []; redraw(); });
    P.head && P.head(V, extra);
    if (def.gesture) {
      let t0 = 0; const mid = $('.lb-mid', sc);
      const g = (phase, x, y, dx, dy) => { const [lx, ly] = local(x, y), [ox, oy] = local(x - dx, y - dy), now = performance.now(), dt = Math.max(.012, (now - t0) / 1000); t0 = now; def.gesture(st, phase, lx, ly, { dx: lx - ox, dy: ly - oy, speed: Math.hypot(lx - ox, ly - oy) / dt, V }); redraw(); };
      drag(mid, { down(x, y) { t0 = performance.now(); g('down', x, y, 0, 0); }, move(x, y, dx, dy) { g('move', x, y, dx, dy); }, up(x, y) { g('up', x, y, 0, 0); done(); } });
    }
    // 會動的東西(氣泡、泡沫、顏料散開)只重畫中間
    loop(dt => { if (V !== me) return; const moving = V.moving || V.blobs.length; if (!moving) return; V.t += dt; V.dt = dt; V.moving = false; V.blobs.forEach(b => b.age += dt * KIT.fast); V.blobs = V.blobs.filter(b => b.age < 1.4); scene(); V.dt = 0; }, sc);
    redraw();
  }
  const line = (t, cls = '') => t ? `<p class="${cls}">${zh(t)}</p>` : '';

  /* ================= 甲:自由實驗桌 ================= */
  const L = [
    {
      id: 'soda', n: '小蘇打加醋', bg: '#fde9c8', ic: '#f3d37a', sub: '氣泡有多少？',
      ings: [{ k: 'vin', n: '醋', u: '毫升', c: '#f3d37a', q: 2, lo: 6, hi: 60, max: 400 }, { k: 'soda', n: '小蘇打', u: '公克', c: '#ffffff', q: .5, lo: 1, hi: 7, max: 30, solid: 1 }],
      ctrls: [{ k: 'cap', opts: [[500, '小瓶子'], [1500, '大瓶子']] }],
      init: () => ({ vin: 0, soda: 0, cap: 500 }),
      read(s) { const r = R.soda(s.vin, s.soda, s.cap); return Object.assign(r, { ready: s.vin > 0 && s.soda > 0, x: s.soda, y: r.gas, extra: r.over ? 'over' : '' }); },
      draw(s, v) {
        const r = this.read(s), big = s.cap > 600, W = big ? 260 : 190, x = 180 - W / 2, H = big ? 400 : 360, y = 490 - H, level = s.vin / s.cap, top = cupTop(y, H, level);
        const full = Math.min(top - y + 50, H * r.foam / s.cap), foam = ez('foam', full, .5 + r.gas, 0), gas = ez('gas', r.gas, .45 + r.gas * .3, 0), busy = full - foam > 1;
        const up = (n, x0, y0, w, h, rr) => Array.from({ length: int(n) }, (_, i) => { const u = (i * .383 + v.t * (.35 + (i % 4) * .12) * (busy ? 2.4 : 1)) % 1; return ci(x0 + (i * 61.8 % 100) / 100 * w + Math.sin(v.t * 3 + i) * 4, y0 + h * (1 - u), rr * (.6 + (i % 5) / 7), '#ffffffdd', 'stroke="#d8c890" stroke-width="1.5"'); }).join('');
        if (gas > .01) v.moving = true;
        const ft = top - foam, lumps = foam > 2 ? Array.from({ length: 7 }, (_, i) => ci(x + 14 + i * (W - 28) / 6, ft + 4 + Math.sin(v.t * 5 + i * 2) * (busy ? 8 : 2), 15 + i % 3 * 4, '#fffdf0')).join('') : '';
        return cup(x, y, W, H, level, '#f3d37ab0', s.cap) + (foam > 2 ? rc(x + 2, ft, W - 4, foam, '#fffdf0') + lumps + up(Math.min(60, r.gas * 30), x + 8, ft, W - 16, foam + 30, 8) : '') + up(Math.min(34, gas * 18), x + 10, Math.max(top, y), W - 20, 490 - top, 5)
          + (r.over && ft < y + 6 ? spill(x, y, W, v.t) : '')
          + (r.left > .1 ? `<path d="M${x + 8} 502 Q180 ${500 - Math.min(100, r.left * 8)} ${x + W - 8} 502Z" fill="#fff" stroke="${K}" stroke-width="2"/>` : '')
          + `<path d="M${x + W} ${y + 30} Q400 ${y + 20} 410 410" fill="none" stroke="#b8a888" stroke-width="7"/>` + balloon(410, 405, 14 + Math.cbrt(gas) * 62) + tx(410, 470, f1(gas) + ' L', 30);
      },
      info(s) { const r = this.read(s); return !r.ready ? line('倒一點醋，再加小蘇打。') : line(`收集到的氣體：大約 ${f1(r.gas)} 公升`, 'big') + line({ low: '小蘇打用完了，杯子裡還是酸的。', ok: '兩邊剛好一起用完。', high: '醋用完了，多的小蘇打沉在底下。' }[r.kind]) + line(r.over ? '泡沫滿出瓶子了！' : ''); },
      xl: ['小蘇打（公克）', 0, 30], yl: ['氣體（公升）', 0, 4],
      notes: { low: '小蘇打少：氣泡少，杯子裡還有醋，還是酸的。', ok: '剛好：醋和小蘇打一起用完。', high: '小蘇打太多：氣體不會更多，多的沉在底下。', over: '瓶子太小，泡沫會滿出來。' },
      why: '醋裡有醋酸，小蘇打是碳酸氫鈉。兩個碰在一起，會變成醋酸鈉、水和二氧化碳氣體。氣體有多少，看比較早用完的那一樣。', mols: ['acetic', 'soda', 'co2', 'water']
    },
    {
      id: 'cab', n: '紫高麗菜汁', bg: '#e8d8f5', ic: '#8e55b5', sub: '變色偵探',
      ings: [{ k: 'juice', n: '紫菜汁', u: '毫升', c: '#8e55b5', q: 1, lo: 3, hi: 30, max: 100 }, { k: 'vin', n: '醋', u: '毫升', c: '#f3d37a', q: .5, lo: 1, hi: 15, max: 60 }, { k: 'sw', n: '小蘇打水', u: '毫升', c: '#dff1ff', q: .5, lo: 1, hi: 15, max: 100 }],
      init: () => ({ juice: 0, vin: 0, sw: 0 }),
      read(s) { const r = R.indicator(s.juice, s.vin, s.sw); return Object.assign(r, { ready: s.juice > 0, x: s.sw - s.vin, y: r.pH, extra: r.faint ? 'faint' : '' }); },
      draw(s) { const r = this.read(s), ml = 100 + s.juice + s.vin + s.sw; return cup(120, 110, 280, 380, ez('lv', ml / 400, 4), ezc('col', r.color, '#eef7ff'), 400) + blobs() + CABBAGE; },
      info(s) { const r = this.read(s); return line(`酸鹼值大約 ${f1(r.pH)}`, 'big') + line(!s.juice ? '杯子裡是清水，加紫菜汁才看得出來。' : r.faint ? '菜汁太少，顏色淡淡的，看不清楚。' : { low: '偏紅色：是酸性。', ok: '紫色：接近中性。', high: '藍綠色：是鹼性。' }[r.kind]) + line('7 是中性，比 7 小是酸性，比 7 大是鹼性。', 'small'); },
      xl: ['左邊加醋　右邊加鹼水', -60, 60], yl: ['酸鹼值', 2, 10],
      notes: { low: '加醋：紫高麗菜汁變紅。', ok: '清水：紫高麗菜汁是紫色。', high: '加小蘇打水：變藍。', faint: '菜汁太少，顏色很淡。' },
      why: '紫高麗菜裡的花青素，碰到酸會變紅，碰到鹼會變藍綠色，所以可以拿來分辨酸和鹼。'
    },
    {
      id: 'neu', n: '酸鹼中和', bg: '#dceefb', ic: '#9fc7ee', sub: '變回紫色',
      ings: [{ k: 'sw', n: '小蘇打水', u: '毫升', c: '#dff1ff', q: .5, lo: 1, hi: 8, max: 60 }, { k: 'vin', n: '再加醋', u: '毫升', c: '#f3d37a', q: .5, lo: 1, hi: 8, max: 40, on: (s, d) => { } }],
      init: () => ({ sw: 0, vin: 10 }),
      read(s) { const r = R.neutral(s.vin, s.sw); return Object.assign(r, { ready: s.sw > 0, x: s.sw, y: r.pH }); },
      goal: () => '杯子裡是醋和紫菜汁。讓它變成紫色！',
      draw(s) { return cup(120, 110, 280, 380, ez('lv', (90 + s.vin + s.sw) / 200, 4), ezc('col', this.read(s).color), 200) + blobs() + CABBAGE; },
      info(s) { const r = this.read(s); return line(`酸鹼值大約 ${f1(r.pH)}`, 'big') + line({ low: '還是酸的，偏紅。', ok: '紫色！中和得剛剛好。', high: '鹼水太多，變藍了。可以再加一點醋。' }[r.kind]); },
      xl: ['小蘇打水（毫升）', 0, 60], yl: ['酸鹼值', 2, 10],
      notes: { low: '鹼水太少：還是酸性（紅色）。', ok: '剛好：酸和鹼互相抵消，變成紫色。', high: '鹼水太多：變成鹼性（藍色）。' },
      why: '酸和鹼混在一起會互相抵消，叫做中和。小蘇打水是弱鹼，中和醋的時候還會冒出二氧化碳。', mols: ['acetic', 'soda', 'co2']
    },
    {
      id: 'layer', n: '彩虹分層', bg: '#ffe0e8', ic: '#f27a8a', sub: '糖水比重量',
      ings: [['r', '紅杯糖', '#f27a8a'], ['y', '黃杯糖', '#ffd24d'], ['b', '藍杯糖', '#6fa8e8']].map(([k, n, c]) => ({ k, n, into: 'p' + k, c: '#ffffff', mark: SIGN.dots(c), shape: 'jar', u: '克', q: 1, lo: 4, hi: 30, max: 100, solid: 1 })).concat([['r', '紅色水', '#f27a8a'], ['y', '黃色水', '#ffd24d'], ['b', '藍色水', '#6fa8e8']].map(([col, n, c]) => ({ k: 'p' + col, sk: col, col, n, c, shape: 'cup', cup: 1, u: '', pour: s => { if (s.order.some(o => o.c === col)) { toast('這一杯倒過了，倒掉重來才能再倒。'); return; } s.order.push({ c: col, g: s[col] }); SND.water(); } }))),
      init: () => ({ r: 0, y: 0, b: 0, order: [] }),
      read(s) { const r = R.layers(s.order), n = s.order.length; return Object.assign(r, { ready: n > 1, x: n > 1 ? Math.abs(s.order[n - 1].g - s.order[n - 2].g) : 0, y: r.layers.length }); },
      goal: () => '每杯水一樣多。加糖、挑順序，疊出 3 層。',
      draw(s, v) {
        const C = { r: [242, 122, 138], y: [255, 210, 77], b: [111, 168, 232] }, r = this.read(s); let h = 0, out = '';
        r.layers.forEach((l, i) => { const c = [0, 1, 2].map(j => int(l.cs.reduce((a, k) => a + C[k][j], 0) / l.cs.length)), hh = ez('layer' + i, 118 * l.cs.length, 2.2, 0); h += hh; out += rc(270, 474 - h, 230, hh, `rgb(${c})`) + (i ? '' : `<path d="M270 472 H500 V474 Q500 488 486 488 H284 Q270 488 270 474Z" fill="rgb(${c})"/>`) + `<ellipse cx="385" cy="${474 - h}" rx="115" ry="7" fill="rgb(${c})" stroke="#ffffffaa" stroke-width="3"/>`; });
        const ev = r.events[r.events.length - 1], last = s.order[s.order.length - 1];
        if (ev === 'high') out += [0, 1, 2].map(i => { const d = ez('sink' + s.order.length + i, 1, .7 + i * .2, 0); return `<path d="M${325 + i * 60} ${474 - h + 8} q14 ${h * .4 * d} 0 ${(h - 16) * d}" fill="none" stroke="rgb(${C[last.c]})" stroke-width="16" stroke-linecap="round"/>`; }).join('');
        return out + cup(270, 90, 230, 384, 0, 'none');
      },
      info(s) { const r = this.read(s), e = r.events[r.events.length - 1]; return !s.order.length ? line('先倒的在下面。') : !e ? line('第一層倒好了。') : line({ ok: '新的一層比較輕，浮在上面。', low: '兩杯的糖差太少，暈在一起了。', high: '上面的比下面重，沉下去混在一起了。' }[e], 'big') + line(`現在分成 ${r.layers.length} 層。`); },
      xl: ['兩杯糖差（公克）', 0, 60], yl: ['分出幾層', 0, 3],
      notes: { low: '兩杯糖差太少：顏色暈在一起。', ok: '下面的糖水比較重，一層一層疊得起來。', high: '重的糖水倒在上面：它會沉下去。' },
      why: '同樣多的水，糖加得越多，糖水就越重（密度越大）。重的在下面，輕的浮在上面。', mols: ['water']
    },
    {
      id: 'xtal', n: '鹽和明礬結晶', bg: '#e0f0ea', ic: '#bfe3d5', sub: '放涼長晶體',
      ings: [{ k: 'g', n: '加粉', u: '公克', c: '#ffffff', q: 1, lo: 3, hi: 20, max: 90, solid: 1 }],
      ctrls: [{ k: 'kind', opts: [['salt', '鹽'], ['alum', '明礬']], on: s => { s.cooled = 0; s.days = 0; } }, { k: 'hot', n: '熱水', u: '度', min: 20, max: 60, step: 5, on: s => { s.cooled = 0; s.days = 0; } }],
      acts: [{ k: 'cool', n: '放涼', fn: s => { s.cooled = 1; SND.bell(); } }, { k: 'day', n: '多放一天', fn: s => { if (!s.cooled) { toast('要先放涼。'); return; } s.days = Math.min(8, s.days + 1); SND.pop(); } }],
      init: () => ({ g: 0, kind: 'salt', hot: 60, cooled: 0, days: 0 }),
      read(s) { const r = R.crystal(s.kind, s.g, s.hot, s.days); return Object.assign(r, { ready: s.cooled && s.g > 0, x: s.g, y: r.grow }); },
      draw(s, v) {
        const r = this.read(s), und = s.cooled ? r.undis : Math.max(0, s.g - R.sol(s.kind, s.hot)), grow = ez('grow' + s.kind, s.cooled ? r.grow : 0, .7, 0), n = Math.min(14, Math.ceil(grow / 3)), sz = 8 + Math.min(34, grow * .8);
        const gem = (x, y, z) => z < 2 ? '' : s.kind === 'salt' ? rc(x - z / 2, y - z, z, z, '#eefaff', `stroke="${K}" stroke-width="2.5"`) + ln(x - z / 2, y - z, x + z / 2, y, '#b8d8ee', 2) : `<polygon points="${PT([[x, y - z * 1.7], [x + z * .8, y - z * .8], [x, y], [x - z * .8, y - z * .8]])}" fill="#d9ecff" stroke="${K}" stroke-width="2.5"/>` + ln(x, y - z * 1.7, x, y, '#a8c8ee', 2);
        let c = ''; for (let i = 0; i < n; i++) c += gem(175 + (i * 67 % 170), 482 - Math.floor(i / 5) * 26, sz * (1 - (i % 4) * .14)); c += gem(250, 320, sz * .7);
        return ln(150, 118, 350, 118, '#b08a5a', 10) + ln(250, 118, 250, 290, '#b08a5a', 3) + cup(130, 140, 240, 330, .62 * r.water / 100, s.cooled ? '#dff1ffb0' : '#ffd9c2b0') + c + (und > .2 ? `<path d="M138 482 Q250 ${482 - Math.min(150, und * 4)} 362 482Z" fill="#fff" stroke="${K}" stroke-width="2.5"/>` : '') + (s.cooled ? '' : [0, 1, 2].map(i => `<path d="M${200 + i * 50} 220 q-14 -20 0 -38 t0 -38" fill="none" stroke="#d8c8c0" stroke-width="5" stroke-linecap="round"/>`).join('')) + tx(445, 180, s.cooled ? '20°C' : s.hot + '°C', 38);
      },
      info(s) { const r = this.read(s); if (!s.cooled) { const u = s.g - R.sol(s.kind, s.hot); return line('100 公克熱水。加好粉，再放涼。') + line(u > .2 ? '有些粉溶不掉，沉在底下。' : s.g ? '粉都溶在熱水裡了。' : ''); } return line(r.grow < 1 ? '沒有長出晶體。' : r.grow < 10 ? '長出一點點晶體。' : r.grow < 30 ? '長出不少晶體！' : '長出好多晶體！', 'big') + line({ low: '太少了，水裡藏得下，沒有晶體。', ok: '漂亮的晶體長出來了！', high: '粉太多，杯底堆了一堆沒溶掉的。' }[r.kind]) + line(s.days ? `放了 ${s.days} 天，水少了一些。` : ''); },
      xl: ['加的粉（公克）', 0, 90], yl: ['晶體多少', 0, 60], ynum: ['少', '多'],
      notes: { low: '粉太少：放涼也沒有晶體。', ok: '熱水溶得多，放涼後裝不下的變成晶體。', high: '粉太多：熱水也溶不完，堆在杯底。' },
      why: '明礬在熱水裡能溶很多，放涼就裝不下，跑出來變成晶體。鹽在熱水和冷水能溶的差不多，要等水慢慢蒸發才長得出來。', mols: ['salt']
    },
    {
      id: 'ice', n: '冰加鹽', bg: '#d8ecff', ic: '#cfe8ff', sub: '能冷到幾度？', safe: '冰鹽別直接碰皮膚。',
      ings: [{ k: 'salt', n: '鹽', u: '公克', c: '#ffffff', q: 1, lo: 2, hi: 14, max: 60, solid: 1 }],
      init: () => ({ salt: 0 }),
      read(s) { const r = R.ice(s.salt); return Object.assign(r, { ready: s.salt > 0, x: s.salt, y: r.t }); },
      goal: () => '冰裡插一管果汁。讓它結成冰棒！',
      draw(s) {
        const r = this.read(s), t = ez('temp', r.t, 2), juice = ez('juice', r.juice, 1.2); let c = ''; for (let i = 0; i < 24; i++) { const x = 140 + (i * 67 % 170), y = 270 + (i % 6) * 32; c += rc(x, y, 36, 30, '#eaf6ffcc', `stroke="#7ab0d8" stroke-width="2" rx="6" transform="rotate(${i * 23 % 30 - 15} ${x} ${y})"`); }
        return cup(130, 250, 230, 230, 0, 'none') + c + rc(222, 140, 48, 270, '#fff', 'rx="22"') + rc(224, 190, 44, 218, '#ffb347', 'rx="20"') + rc(224, 408 - 218 * juice, 44, 218 * juice, '#ffdca8', 'rx="20"') + dots(juice * 40, 228, 408 - 218 * juice, 36, 218 * juice, 4, '#fff') + rc(222, 140, 48, 270, 'none', `rx="22" stroke="${K}" stroke-width="3"`)
          + (r.pile > 1 ? `<path d="M136 492 Q245 ${492 - r.pile * 3} 354 492Z" fill="#fff" stroke="${K}" stroke-width="2"/>` : '') + tx(430, 200, f1(t) + '°C', 36) + rc(418, 230, 24, 230, '#fff', `rx="12" stroke="${K}" stroke-width="3"`) + rc(423, 454 - (t + 25) * 7, 14, (t + 25) * 7, '#e8635a') + ci(430, 462, 20, '#e8635a', `stroke="${K}" stroke-width="3"`);
      },
      info(s) { const r = this.read(s); return line(`冰水溫度大約 ${f1(r.t)} 度`, 'big') + line(!s.salt ? '只有冰的時候是 0 度，果汁不太會結冰。' : { low: '有變冷，可是果汁只結了一點點。', ok: '夠冷了，果汁結成冰棒！', high: '鹽多到溶不掉，溫度不會再往下了。' }[r.kind]); },
      xl: ['鹽（公克）', 0, 60], yl: ['溫度（度）', -25, 5],
      notes: { low: '鹽太少：冷得不夠。', ok: '鹽夠多：冰水比 0 度冷很多。', high: '鹽太多：理論上最低大約零下 21 度，家裡通常到不了。' },
      why: '鹽水比清水難結冰。冰上撒鹽，冰會融化，融化時吸走熱，所以變得比 0 度更冷。', mols: ['salt', 'water']
    },
    {
      id: 'yeast', n: '酵母吹氣球', bg: '#fbe6d0', ic: '#d9b98a', sub: '讓氣球變大',
      ings: [{ k: 'sugar', n: '糖', u: '公克', c: '#ffffff', q: .5, lo: 1, hi: 8, max: 30, solid: 1 }, { k: 'y', n: '酵母', u: '公克', c: '#d9b98a', q: .5, lo: .8, hi: 4, max: 15, solid: 1 }],
      ctrls: [{ k: 't', n: '水溫', u: '度', min: 5, max: 70, step: 1, on: s => { s.done = 0; } }],
      acts: [{ k: 'wait', n: '等 30 分鐘', fn: s => { s.done = 1; SND.pop(); } }],
      init: () => ({ sugar: 0, y: 0, t: 20, done: 0 }),
      read(s) { const r = R.yeast(s.t, s.sugar, s.y); return Object.assign(r, { ready: s.done && s.y > 0, x: s.t, y: r.gas }); },
      draw(s, v) {
        const r = this.read(s), g = ez('gas', s.done ? r.gas : 0, .9, 0), rad = 16 + Math.cbrt(g) * 66, body = 'M215 250 H285 V300 Q350 330 350 390 V470 Q350 490 330 490 H170 Q150 490 150 470 V390 Q150 330 215 300Z';
        const busy = s.done && !r.dead && s.y > 0; if (busy) v.moving = true;
        return `<path d="${body}" fill="#fff8"/><g clip-path="url(#lbyc)">` + rc(140, 396, 220, 100, '#e8cfa0') + (busy ? Array.from({ length: int(Math.min(50, g * 40)) }, (_, i) => ci(160 + (i * 61.8 % 180), 480 - ((i * .383 + v.t * .4) % 1) * 110, 4 + i % 4 * 2, '#fffdf0', 'stroke="#c8a868" stroke-width="1.5"')).join('') : '') + `</g><path d="${body}" fill="none" stroke="${K}" stroke-width="4"/>` + (g > .05 ? balloon(250, 246, rad) : `<path d="M215 250 q10 -10 35 -4 q30 6 60 34 q-20 14 -34 -6 q-20 -20 -61 -24Z" fill="#f6a5b5" stroke="${K}" stroke-width="3"/>`) + tx(425, 440, s.t + '°C', 36);
      },
      info(s) { const r = this.read(s); return !s.done ? line('加糖、酵母，調水溫，再等一等。') : line(`氣球裡大約 ${f1(r.gas)} 公升`, 'big') + line(!s.y ? '沒有酵母，氣球不會動。' : r.dead ? '水太燙，酵母被燙壞了。' : r.kind === 'low' ? (s.t < 25 ? '水太涼，酵母動得很慢。' : s.sugar < 2 ? '糖太少，酵母沒東西吃。' : '酵母太少，氣只有一點點。') : '酵母很有精神，氣球鼓起來了！'); },
      xl: ['水溫（度）', 0, 70], yl: ['氣體（公升）', 0, 4],
      notes: { low: '水太涼或材料太少：氣球只鼓一點。', ok: '溫水：酵母吃糖，吹出很多氣。', high: '水太燙：酵母被燙壞，氣球扁扁的。' },
      why: '酵母是很小的生物。它吃糖，會產生二氧化碳和酒精。麵包鬆鬆的洞，就是這些氣撐出來的。', mols: ['co2', 'ethanol']
    },
    {
      id: 'color', n: '混色', bg: '#fff3c4', ic: '#f4902c', sub: '滴出新顏色',
      ings: [{ k: 'r', n: '紅色', u: '滴', c: '#e8433c' }, { k: 'y', n: '黃色', u: '滴', c: '#f7d51d' }, { k: 'b', n: '藍色', u: '滴', c: '#3b7ddd' }].map(g => Object.assign(g, { int: 1, lo: 3, hi: 14, max: 60 })).concat([{ k: 'w', n: '加水', u: '毫升', c: '#dff1ff', q: 5, lo: 15, hi: 80, max: 400 }]),
      init: () => ({ r: 0, y: 0, b: 0, w: 100 }),
      read(s) { const r = R.color(s.r, s.y, s.b, s.w); return Object.assign(r, { ready: r.total > 0, x: r.total, y: r.total ? Math.min(20, r.total) : 0, extra: r.kind === 'ok' ? 'c' + r.name : '' }); },
      draw(s) { return cup(120, 110, 280, 380, ez('lv', s.w / 400, 4), ezc('col', this.read(s).rgb), 400) + blobs(); },
      info(s) { const r = this.read(s); return line(r.total ? r.name : '清水', 'big') + line(!r.total ? '滴幾滴顏料看看。' : { low: '太淡了，看不太出顏色。加幾滴。', ok: '顏色清清楚楚。', high: '太濃了，看起來黑黑的。可以加水。' }[r.kind]); },
      xl: ['顏料多濃', 0, 30], yl: ['顏色多深', 0, 20],
      notes: { low: '顏料太少：淡到看不清楚。', ok: '剛好：看得清楚是什麼顏色。', high: '顏料太多：光幾乎透不過去，黑黑的。', c橘色: '紅加黃：橘色。', c綠色: '黃加藍：綠色。', c紫色: '紅加藍：紫色。', c咖啡色: '三色全加：咖啡色。' },
      why: '顏料會吸走一部分的光，我們看到的是剩下的光。混越多種顏料，被吸走的光越多，顏色就越暗。'
    },
    {
      id: 'scope', n: '顯微鏡看水滴', bg: '#e4f4d4', ic: '#8fd0a0', sub: '找水裡的小生物', safe: '看完池水要洗手。',
      ings: [{ k: 'drops', n: '滴水', u: '滴', c: '#8fd0f0', int: 1, lo: 1.5, hi: 3, max: 8 }],
      ctrls: [{ k: 'src', opts: [['tap', '自來水'], ['pond', '池塘水'], ['hay', '稻草水']] }, { k: 'zoom', opts: [[40, '40倍'], [100, '100倍'], [400, '400倍']] }, { k: 'focus', n: '調焦距', min: 0, max: 100, step: 1 }],
      init: () => ({ drops: 0, src: 'pond', zoom: 100, focus: 20 }),
      read(s) { const r = R.scope(s.drops, s.focus, s.src); return Object.assign(r, { ready: s.drops > 0, x: s.drops, y: Math.max(0, 10 - r.blur), extra: r.see.filter(k => k !== 'bubble').join(' ') }); },
      again: '換玻片',
      draw(s) {
        const r = this.read(s), z = s.zoom === 40 ? .55 : s.zoom === 100 ? 1 : 2.2, list = { tap: ['bubble'], pond: ['para', 'eugl', 'alga', 'rotifer'], hay: ['para', 'germ'] }[s.src];
        const pos = [[190, 210], [320, 300], [210, 370], [300, 180]];
        const body = list.map((k, i) => { const [x, y] = pos[i]; return `<g transform="translate(${250 + (x - 250) * z} ${270 + (y - 270) * z}) scale(${z})" class="lb-swim">${CRIT[k]}</g>`; }).join('');
        return ci(250, 270, 215, '#222') + `<clipPath id="lbsc"><circle cx="250" cy="270" r="200"/></clipPath><g clip-path="url(#lbsc)">` + ci(250, 270, 200, s.drops ? '#eaf7ee' : '#f6f6f2') + (s.drops ? `<g style="filter:blur(${Math.min(14, r.blur).toFixed(1)}px)">${body}</g>` : '') + (s.drops === 1 ? `<path d="M80 120 Q250 200 180 460 L40 460Z M440 140 Q300 260 420 420Z" fill="#fff" stroke="#bbb"/>` : '') + '</g>';
      },
      info(s) { const r = this.read(s), name = { para: '草履蟲', eugl: '眼蟲', alga: '綠藻', rotifer: '輪蟲', germ: '細菌', bubble: '氣泡' }; return !s.drops ? line('先在玻片上滴水。') : line(r.kind === 'low' ? '水太少，玻片快乾掉，看不清楚。' : r.kind === 'high' ? '水太多，蓋玻片浮起來，晃來晃去。' : r.see.length ? '看到了：' + r.see.map(k => name[k]).join('、') : '水量剛好。調焦距看看。', 'big') + line(r.see.includes('bubble') ? '自來水很乾淨，幾乎看不到生物。' : ''); },
      xl: ['水滴（滴）', 0, 8], yl: ['清楚程度', 0, 10],
      notes: { low: '只有一滴：很快乾掉，看不清楚。', ok: '兩三滴剛好：調準焦距就看得清楚。', high: '水太多：蓋玻片浮起來，怎麼調都糊。', para: '草履蟲：像拖鞋，全身有細毛幫牠游泳。', eugl: '眼蟲：有一根長鞭毛，身體裡有綠色的葉綠體。', alga: '綠藻：會行光合作用。', rotifer: '輪蟲：頭上的毛轉起來像輪子。', germ: '細菌：比草履蟲小很多，是一點一點的。' },
      why: '水裡有很多肉眼看不見的小生物。用池水泡稻草，放幾天，裡面的小生物會變得很多。'
    },
    {
      id: 'ink', n: '隱形墨水', bg: '#f3ead2', ic: '#f7e27a', sub: '寫祕密訊息', safe: '加熱小心燙。', again: '換一張紙',
      ings: [{ k: 'lemon', n: '檸檬汁', u: '滴', c: '#f7e27a', int: 1, lo: 3, hi: 12, max: 40 }, { k: 'w', n: '清水', u: '滴', c: '#dff1ff', int: 1, lo: 3, hi: 12, max: 40 }, { k: 'sec', n: '按住加熱', u: '秒', c: '#e8635a', q: .5, lo: 1, hi: 4, max: 30, hold: 1 }],
      init: () => ({ lemon: 0, w: 0, sec: 0, lines: [] }),
      read(s) { const r = R.ink(s.lemon, s.w, s.sec); return Object.assign(r, { ready: s.sec > 0 && s.lines.length && s.lemon + s.w > 0, x: s.sec, y: r.d }); },
      goal: () => '沾墨水，用手指在紙上寫字，再加熱。',
      gesture(s, phase, x, y) { if (phase === 'up' || x < 40 || x > 460 || y < 100 || y > 500 || !(s.lemon + s.w)) return; if (phase === 'down' || !s.lines.length) s.lines.push([[x, y]]); else s.lines[s.lines.length - 1].push([x, y]); if (s.sec) s.sec = 0; },
      draw(s) {
        const r = this.read(s), d = ez('dark', r.d, 2), burn = Math.min(1, Math.max(0, (d - 6) / 7)), paper = `rgb(${int(255 - burn * 90)},${int(252 - burn * 135)},${int(238 - burn * 170)})`;
        const a = s.sec ? Math.min(1, d / 5) : .35, col = s.sec ? `rgba(122,72,30,${a.toFixed(2)})` : 'rgba(120,170,220,.55)', mixc = s.lemon + s.w ? (s.lemon / (s.lemon + s.w) > .4 ? '#f7e27a' : '#dff1ff') : '#fff';
        return rc(40, 100, 420, 400, paper, `stroke="${K}" stroke-width="3" rx="8"`) + `<ellipse cx="400" cy="56" rx="62" ry="26" fill="#fff" stroke="${K}" stroke-width="4"/>` + (s.lemon + s.w ? `<ellipse cx="400" cy="57" rx="${Math.min(52, 14 + (s.lemon + s.w) * 2)}" ry="${Math.min(19, 6 + (s.lemon + s.w))}" fill="${mixc}"/>` : '') + s.lines.map(l => `<polyline points="${PT(l.length > 1 ? l : [l[0], l[0]])}" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`).join('') + (burn > .2 ? dots(burn * 14, 60, 120, 380, 360, 26, '#7a4a2088') : '') + (V && V.holding && V.holding.k === 'sec' ? [0, 1, 2, 3, 4].map(i => `<path d="M${90 + i * 80} 540 q-18 -18 0 -34 t0 -30" fill="none" stroke="#e8635a" stroke-width="8" stroke-linecap="round"/>`).join('') : '');
      },
      info(s) { const r = this.read(s); return !(s.lemon + s.w) ? line('先調墨水。') : !s.lines.length ? line('在紙上寫寫看。') : !s.sec ? line('字乾了就看不見。加熱看看。') : line({ low: '還看不清楚。墨水太淡或熱得不夠。', ok: '咖啡色的字出現了！', high: '熱太久，紙都焦黃了，字看不清。' }[r.kind], 'big'); },
      xl: ['加熱（秒）', 0, 30], yl: ['變多深', 0, 12],
      notes: { low: '太淡或熱太短：看不到字。', ok: '剛好：字變成咖啡色。', high: '熱太久：整張紙焦黃。' },
      why: '檸檬汁裡的酸，加熱時會和紙起作用，所以寫過字的地方先變成咖啡色。'
    }
  ];
  const CABBAGE = `<g transform="translate(462 446)">${ci(0, 0, 44, '#8e55b5', `stroke="${K}" stroke-width="3"`)}<path d="M-30 10 Q-6 -34 0 -40 M30 14 Q6 -20 0 -40 M-4 40 Q-14 0 0 -40" fill="none" stroke="#e8d8f5" stroke-width="3"/></g>`;
  const CRIT = {
    para: `<path d="M-44 0 Q-40 -22 -6 -18 Q44 -18 46 2 Q40 22 4 16 Q-38 22 -44 0Z" fill="#cfe9b0" stroke="${K}" stroke-width="2.5" stroke-dasharray="3 3"/>${ci(-12, -2, 7, '#8fbf6a')}${ci(18, 2, 4, '#8fbf6a')}`,
    eugl: `<path d="M-30 4 Q0 -20 34 0 Q0 18 -30 4Z" fill="#7ccf5a" stroke="${K}" stroke-width="2.5"/><path d="M34 0 q14 -16 24 -2 q8 12 18 0" fill="none" stroke="${K}" stroke-width="2"/>${ci(20, -3, 3.5, '#e8433c')}`,
    alga: [0, 1, 2, 3, 4].map(i => ci(-36 + i * 18, i % 2 * 7, 11, '#5fb872', `stroke="${K}" stroke-width="2"`)).join(''),
    rotifer: `<path d="M-14 -26 H14 L8 20 L12 46 L2 34 L-10 46 L-8 20Z" fill="#f0e6d0" stroke="${K}" stroke-width="2.5"/>${ci(-13, -30, 9, 'none', `stroke="${K}" stroke-width="2" stroke-dasharray="3 3"`)}${ci(13, -30, 9, 'none', `stroke="${K}" stroke-width="2" stroke-dasharray="3 3"`)}`,
    germ: dots(46, -110, -90, 220, 190, 4, '#5a6a50'),
    bubble: ci(0, 0, 26, '#fff', 'stroke="#789" stroke-width="3"')
  };
  // 份量和結果的圖:一次實驗一個點,照份量連成線,這一次的圈起來
  function graph(d, pts, now) {
    const [xn, x0, x1] = d.xl, [yn, y0, y1] = d.yl, [t0, t1] = d.ynum || [y0, y1], X = v => 34 + Math.max(0, Math.min(1, (v - x0) / (x1 - x0))) * 210, Y = v => 232 - Math.max(0, Math.min(1, (v - y0) / (y1 - y0))) * 208, C = { low: '#4c9be0', ok: '#3f9a5a', high: '#d9483b' };
    const sorted = pts.slice().sort((a, b) => a[0] - b[0]), cur = pts[now];
    let grid = ''; for (let i = 1; i <= 4; i++) grid += ln(34, 232 - i * 52, 244, 232 - i * 52, '#e2d8b8', 1.5) + ln(34 + i * 52.5, 24, 34 + i * 52.5, 232, '#e2d8b8', 1.5);
    return `<div class="lb-gy">${zh(yn)}</div><svg viewBox="0 0 254 256" width="254" height="256">${rc(34, 24, 210, 208, '#fff')}${grid}${ln(34, 14, 34, 232)}${ln(34, 232, 250, 232)}${tx(17, 30, t1, 15)}${tx(17, 232, t0, 15)}${tx(40, 250, x0, 15)}${tx(236, 250, x1, 15)}${sorted.length > 1 ? `<polyline class="lb-line" points="${PT(sorted.map(p => [X(p[0]), Y(p[1])]))}" fill="none" stroke="#8a7ac8" stroke-width="4" stroke-linejoin="round"/>` : ''}${pts.map(p => ci(X(p[0]), Y(p[1]), 7, C[p[2]], 'class="lb-pt" stroke="#4a3826" stroke-width="1.5"')).join('')}${cur ? ci(X(cur[0]), Y(cur[1]), 14, 'none', 'class="lb-now" stroke="#f4902c" stroke-width="4"') : ''}</svg><div class="lb-gx">${zh(xn)}</div>`;
  }
  L.forEach(d => {
    const info = d.info;
    d.info = function (s, v) { return info.call(this, s, v) + graph(this, T.lab.pts[this.id] || [], v.trial); };
  });
  function labAfter(v) {
    const d = v.def, r = d.read(v.st); if (!r.ready) return;
    const pts = T.lab.pts[d.id] = T.lab.pts[d.id] || [], p = [Math.round(r.x * 10) / 10, Math.round(r.y * 100) / 100, r.kind];
    if (v.trial === null || v.trial >= pts.length) { v.trial = pts.length; pts.push(p); } else pts[v.trial] = p;
    if (pts.length > 30) { pts.shift(); v.trial--; }
    const found = [r.kind, ...(r.extra ? r.extra.split(' ') : [])].filter(k => d.notes[k] && !T.lab.note[d.id + ':' + k]);
    found.forEach(k => { T.lab.note[d.id + ':' + k] = 1; });
    if (found.length) { toast('筆記多了新發現！', 1800, ICN.book); SND.bell(); }
    save();
  }
  function notes(d) {
    const keys = Object.keys(d.notes), n = keys.filter(k => T.lab.note[d.id + ':' + k]).length;
    win({ t: d.n + '的筆記', w: 900, h: 680, cls: 'lb-note', html: `<div class="scroll"><p>${zh(`發現了 ${n} 個，一共 ${keys.length} 個。`)}</p>${keys.map(k => T.lab.note[d.id + ':' + k] ? `<div class="lb-found">${zh(d.notes[k])}</div>` : `<div class="lb-found no">${zh('？？？')}</div>`).join('')}${n ? `<div class="lb-why"><b>${zh('為什麼會這樣')}</b><p>${zh(d.why)}</p><div class="lb-mols">${(d.mols || []).map(m => M[m]()).join('')}</div></div>` : ''}</div>` });
  }

  /* ================= 乙:動手做 ================= */
  // 攪拌:手指在碗裡畫圈,走越遠越均勻。加了新材料要再攪
  const stir = (s, phase, x, y, g) => { if (phase === 'move' && y > 250) { const before = s.mix; s.mix = Math.min(1, s.mix + Math.hypot(g.dx, g.dy) / 1600); s.spin += g.dx / 3; if (before < 1 && s.mix >= 1) { SND.ok(); } } };
  const unmix = (s, d) => { s.mix = Math.max(0, s.mix - d * .004); s.test = 0; };
  const mixBar = s => `<p>${zh(s.mix >= 1 ? '攪勻了！' : '在碗裡畫圈攪一攪。')}</p><div class="lb-bar"><i style="width:${s.mix * 100}%"></i></div>`;
  const BOWL = 'M80 340 Q90 520 250 520 Q410 520 420 340';
  // 裁切框只做一次放在外面,不要每次重畫都重建(重建太快瀏覽器會當掉)
  const CLIPS = '<svg width="0" height="0" style="position:absolute"><clipPath id="lbbc"><path d="M80 0 H420 V340 Q410 520 250 520 Q90 520 80 340Z"/></clipPath><clipPath id="lbyc"><path d="M215 250 H285 V300 Q350 330 350 390 V470 Q350 490 330 490 H170 Q150 490 150 470 V390 Q150 330 215 300Z"/></clipPath></svg>';
  const bowl = (fill, level, s, more = '') => { const y = 510 - Math.min(160, level); return `<path d="${BOWL}Z" fill="#fff"/><g clip-path="url(#lbbc)">` + (level ? rc(60, y, 380, 200, fill) + `<ellipse cx="250" cy="${y}" rx="170" ry="9" fill="${fill}" stroke="#ffffffcc" stroke-width="3"/>` : '') + more + `</g><path d="${BOWL}" fill="none" stroke="${K}" stroke-width="6"/><ellipse cx="250" cy="340" rx="170" ry="12" fill="none" stroke="${K}" stroke-width="4"/>` + (s ? `<g transform="rotate(${s.spin % 40 - 20} 250 460)">${ln(250, 290, 300, 470, '#b08a5a', 14)}</g>` : ''); };
  const MK = [
    {
      id: 'snow', n: '人造雪', bg: '#dcefff', ic: '#eef8ff', sub: '堆出 300 毫升的雪', safe: '人造雪不能吃。',
      ings: [{ k: 'p', n: '吸水粉', u: '公克', c: '#f4f4f4', q: .5, lo: 1, hi: 5, max: 30, solid: 1, on: unmix }, { k: 'w', n: '水', u: '毫升', c: '#bfe3f7', q: 2, lo: 8, hi: 60, max: 800, on: unmix }],
      init: () => ({ p: 0, w: 0, mix: 0, spin: 0 }), gesture: stir,
      made: s => s.mix >= 1 && R.snow(s.p, s.w).vol >= 250 && R.snow(s.p, s.w).kind === 'ok',
      goal: () => '做一堆鬆鬆的雪，至少 300 毫升。這種粉 1 公克大約配 40 毫升水，別的牌子不一定一樣。',
      draw(s) {
        const r = R.snow(s.p, s.w), h = Math.min(260, Math.sqrt(r.vol) * 10);
        let m = ''; if (r.kind === 'low' && s.p) m = dots(s.p * 8, 130, 440, 240, 60, 5, '#c9c4b8') + (s.w ? `<path d="M130 500 Q250 ${500 - h} 370 500Z" fill="#f4fbff" stroke="${K}" stroke-width="2"/>` + dots(30, 180, 500 - h * .5, 140, h * .4, 5, '#b9b4a8') : '');
        else if (r.kind === 'ok') m = `<path d="M110 500 Q150 ${500 - h} 250 ${490 - h} Q350 ${500 - h} 390 500Z" fill="#fff" stroke="#8ab8d8" stroke-width="3"/>` + dots(r.vol / 5, 170, 510 - h * .8, 160, h * .7, 5, '#d6ecfa');
        else if (s.w) m = rc(120, 450, 260, 55, '#bfe3f7') + (s.p ? `<path d="M130 490 Q180 440 250 475 Q310 440 370 490Z" fill="#eef8ff" stroke="#8ab8d8" stroke-width="3"/>` : '');
        return bowl('#eef8ff', 0, s, m);
      },
      info(s) { const r = R.snow(s.p, s.w); return mixBar(s) + (!s.p || !s.w ? line('要有吸水粉和水。') : line({ low: '太乾了，還有一顆一顆的粉。加水。', ok: `鬆鬆的雪，大約 ${int(r.vol)} 毫升。`, high: '太濕了，一攤水。再加粉。' }[r.kind], 'big') + line(r.kind === 'ok' && r.vol < 250 ? '雪很鬆，可是還不夠多。' : '')); },
      why: '人造雪的粉是很會吸水的聚合物，吸了水會脹得很大，看起來像雪。'
    },
    {
      id: 'slime', n: '史萊姆', bg: '#e2f7c8', ic: '#8fd860', sub: '拉到 30 公分', safe: '硼砂不能吃、別碰眼睛，做完洗手。',
      ings: [{ k: 'glue', n: 'PVA膠水', u: '毫升', c: '#ffffff', q: 2, lo: 10, hi: 60, max: 200, on: unmix }, { k: 'w', n: '水', u: '毫升', c: '#bfe3f7', q: 2, lo: 5, hi: 30, max: 250, on: unmix }, { k: 'act', n: '硼砂水', u: '毫升', c: '#c7a8f0', q: .5, lo: 1, hi: 6, max: 60, on: unmix }],
      init: () => ({ glue: 0, w: 0, act: 0, mix: 0, spin: 0, pull: 0, test: 0, drag: 0, best: 0 }),
      made: s => s.best >= 30,
      goal: () => '做能拉到 30 公分的史萊姆。大約 100 毫升膠水配 10 毫升硼砂水。攪好以後抓住往上拉。',
      gesture(s, phase, x, y, g) {
        const r = R.slime(s.glue, s.w, s.act, s.mix);
        if (phase === 'down') { s.drag = x > 130 && x < 370 && y > 410 && y < 500 && s.mix >= 1 && s.glue > 0 ? 1 : 0; if (s.drag) { s.pull = 0; s.test = 0; SND.pull(); } return; }
        if (!s.drag) return stir(s, phase, x, y, g);
        if (phase === 'move') { const cm = Math.max(0, (450 - y) / 9); if (s.test) return; s.pull = Math.min(cm, r.len); if (cm > r.len) { s.test = 1; r.kind === 'high' ? SND.snip() : SND.water(); } s.best = Math.max(s.best, int(s.pull)); }
        if (phase === 'up') s.drag = 0;
      },
      draw(s) {
        const r = R.slime(s.glue, s.w, s.act, s.mix), c = r.kind === 'high' ? '#5fae3c' : r.kind === 'low' && s.mix >= 1 ? '#b8ea98' : '#8fd860', lvl = ez('lv', (s.glue + s.w + s.act) * .6, 4), top = 450 - s.pull * 9, surf = 510 - Math.min(90, lvl);
        const runny = s.glue && r.kind === 'low' && s.mix >= 1, hi = s.pull > 1;
        let m = '';
        if (hi) {
          const waist = Math.max(3, 46 - s.pull * 1.15), mid = (top + surf) / 2;
          // 沒斷:手上那團和碗裡的是同一塊,中間拉細;斷了才分開
          m += s.test ? `<path d="M170 ${surf} Q235 ${surf - 12} 250 ${surf - Math.min(70, s.pull * 3)} Q265 ${surf - 12} 330 ${surf}Z M228 ${top + 8} Q248 ${top + 30} 250 ${mid} Q252 ${top + 30} 272 ${top + 8}Z" fill="${c}" stroke="${K}" stroke-width="3"/>`
            : `<path d="M165 ${surf + 4} C225 ${surf - 4} ${250 - waist / 2} ${surf - 30} ${250 - waist / 2} ${mid} C${250 - waist / 2} ${top + 30} 228 ${top + 24} 228 ${top} L272 ${top} C272 ${top + 24} ${250 + waist / 2} ${top + 30} ${250 + waist / 2} ${mid} C${250 + waist / 2} ${surf - 30} 275 ${surf - 4} 335 ${surf + 4}Z" fill="${c}" stroke="${K}" stroke-width="3"/>`;
          m += `<ellipse cx="250" cy="${top}" rx="30" ry="22" fill="${c}" stroke="${K}" stroke-width="3"/>` + rc(236, top - 62, 28, 56, '#f5c9a8', `rx="14" stroke="${K}" stroke-width="3"`);
          if (runny) m += dots(7, 225, mid, 50, surf - mid - 10, 7, c);
        }
        let ruler = ''; for (let i = 0; i <= 40; i += 10) ruler += ln(440, 450 - i * 9, 465, 450 - i * 9, i === 30 ? '#d9483b' : K, i === 30 ? 5 : 3) + tx(488, 457 - i * 9, i, 18);
        return bowl(c, s.glue ? (runny ? lvl * .8 : lvl) : lvl, hi ? null : s) + m + ln(440, 90, 440, 450) + ruler + (hi ? tx(120, 130, int(s.pull) + ' cm', 40) : '');
      },
      info(s) { const r = R.slime(s.glue, s.w, s.act, s.mix); return mixBar(s) + (!s.glue ? line('先倒 PVA 膠水。') : s.mix < 1 ? line('攪勻了才能拉。') : line({ low: '太稀了，黏黏地流掉。加一點硼砂水或膠水。', ok: s.test ? `拉到 ${r.len} 公分斷掉了。` : '軟軟的、有彈性！拉拉看。', high: s.test ? '一拉就斷！太硬了，加膠水救它。' : '摸起來硬硬的。' }[r.kind], 'big') + line(s.best ? `最長紀錄：${s.best} 公分` : '')); },
      why: '膠水裡的聚乙烯醇是長長的分子。硼砂水把它們一條一條接起來，變成網子，所以又黏又有彈性。接得太多就變硬。'
    },
    {
      id: 'oob', n: '玉米粉流體', bg: '#fff1c2', ic: '#ffe48a', sub: '快打硬、慢戳軟', safe: '玩完丟垃圾桶。',
      ings: [{ k: 's', n: '玉米粉', u: '公克', c: '#fff4c4', q: 3, lo: 10, hi: 60, max: 500, solid: 1, on: unmix }, { k: 'w', n: '水', u: '毫升', c: '#bfe3f7', q: 2, lo: 8, hi: 40, max: 400, on: unmix }],
      init: () => ({ s: 0, w: 0, mix: 0, spin: 0, depth: 0, hit: '', fast: 0, slow: 0, poke: 0 }),
      made: s => s.fast && s.slow,
      goal: () => '做出怪怪的流體：快快打它是硬的，慢慢戳會陷下去。兩種都要試。用至少 100 公克玉米粉。',
      gesture(s, phase, x, y, g) {
        if (phase === 'down') { s.poke = y < 360 && s.mix >= 1 ? 1 : 0; s.depth = 0; s.peak = 0; s.hit = ''; return; }
        if (!s.poke) return stir(s, phase, x, y, g);
        const o = R.oobleck(s.s, s.w);
        if (phase === 'move' && y > 400 && !s.hit) { s.hit = R.poke(o, Math.max(0, g.speed)); s.hit === 'hard' ? SND.dig() : SND.water(); if (o.done && s.hit === 'hard') s.fast = 1; }
        if (phase === 'move' && s.hit && s.hit !== 'hard') { s.depth = Math.max(0, Math.min(70, y - 400)); if (s.hit === 'sink' && o.done && s.depth > 40) s.slow = 1; }
      },
      draw(s) {
        const o = R.oobleck(s.s, s.w), c = o.kind === 'low' ? '#fdf6dc' : '#ffe48a', lvl = (s.s + s.w) * .3;
        let m = o.kind === 'high' ? dots(s.s / 6, 130, 500 - Math.min(150, lvl), 240, Math.min(140, lvl), 9, '#f3d37a') : '';
        const surf = 500 - Math.min(150, lvl);
        if (s.hit === 'splash') m += dots(24, 90, surf - 130, 320, 130, 8, '#fdf0c0');
        const fy = s.hit === 'hard' ? surf - 14 : surf + s.depth;
        if (s.poke || s.hit) m += `<g>${rc(232, fy - 70, 36, 76, '#f5c9a8', `rx="18" stroke="${K}" stroke-width="3"`)}</g>` + (s.hit === 'hard' ? ln(180, surf - 20, 210, surf - 6) + ln(320, surf - 20, 290, surf - 6) : '');
        return bowl(c, lvl, s.poke ? null : s, m);
      },
      info(s) { const o = R.oobleck(s.s, s.w); return mixBar(s) + (!s.s || !s.w ? line('要有玉米粉和水。') : s.mix < 1 ? '' : line(s.hit ? { splash: '像牛奶一樣濺開了。加玉米粉。', crumb: '乾乾的一塊，戳不下去。加水。', hard: '啪！表面變硬，把手指擋住了。', sink: '手指慢慢陷下去了。' }[s.hit] : '從碗的上面往下戳戳看。', 'big') + line((s.fast ? '✓ 快打：硬　' : '') + (s.slow ? '✓ 慢戳：陷下去' : '')) + line(o.done ? '' : o.kind === 'ok' ? '比例不錯，可是太少了。' : '')); },
      why: '玉米粉的小顆粒泡在水裡。慢慢推，顆粒滑得開；用力快打，顆粒擠成一團，就像固體。'
    },
    {
      id: 'bub', n: '泡泡水', bg: '#ffe4f3', ic: '#f7b8e0', sub: '吹出 20 公分大泡泡', safe: '泡泡水別噴到眼睛。',
      ings: [{ k: 'w', n: '水', u: '毫升', c: '#bfe3f7', q: 2, lo: 10, hi: 60, max: 500, on: unmix }, { k: 'soap', n: '洗碗精', u: '毫升', c: '#8fd860', q: .5, lo: 1, hi: 10, max: 80, on: unmix }, { k: 'g', n: '甘油', u: '毫升', c: '#f7d9a0', q: .5, lo: .5, hi: 4, max: 40, on: unmix }],
      init: () => ({ w: 0, soap: 0, g: 0, mix: 0, spin: 0, d: 0, pop: '', blow: 0, best: 0 }),
      made: s => s.best >= 20 && s.w >= 50,
      goal: () => '吹出直徑 20 公分的大泡泡。攪好以後，抓住圓圈慢慢往右拉。至少用 50 毫升水。',
      gesture(s, phase, x, y, g) {
        if (phase === 'down') { s.blow = x < 200 && y < 300 && s.mix >= 1 ? 1 : 0; if (s.blow) { s.d = 0; s.pop = ''; } return; }
        if (!s.blow) return stir(s, phase, x, y, g);
        const r = R.bubble(s.w, s.soap, s.g);
        if (phase === 'move' && !s.pop && g.dx > 0) { s.d += g.dx / 9; if (g.speed > 900) { s.pop = 'fast'; SND.pop(); } else if (s.d > r.max) { s.pop = 'big'; SND.pop(); } }
        if (phase === 'up') { s.blow = 0; if (!s.pop && s.d > 2) { s.best = Math.max(s.best, int(s.d)); SND.bell(); } }
      },
      draw(s) {
        const rad = s.d * 5.5;
        const b = s.d > 1 ? (s.pop ? dots(18, 120 + rad, 150 - rad / 2, 2 * rad, rad, 6, '#9fd0f0') : ci(110 + rad, 150, rad, '#d8f0ff99', `stroke="#c58ad8" stroke-width="4"`) + `<path d="M${110 + rad * .45} ${150 - rad * .55} q${rad * .3} 0 ${rad * .4} ${rad * .3}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` + tx(110 + rad, 160, int(s.d) + ' cm', 30)) : '';
        return bowl('#bfe3f7', (s.w + s.soap + s.g) * .4, s.blow ? null : s, dots(s.soap / Math.max(1, s.w) * 120, 100, 500 - Math.min(160, (s.w + s.soap + s.g) * .4), 300, 34, 11, '#ffffffdd')) + ln(110, 150, 66, 280, '#b08a5a', 12) + ci(110, 150, 46, s.mix >= 1 ? '#d8f0ff55' : 'none', `stroke="#e8635a" stroke-width="10"`) + b;
      },
      info(s) { const r = R.bubble(s.w, s.soap, s.g); return mixBar(s) + (!s.w || !s.soap ? line('要有水和洗碗精。') : line(s.pop === 'fast' ? '拉太快，泡泡破了。慢一點。' : s.pop === 'big' ? ({ low: '一吹就破，洗碗精太少。', ok: '泡泡撐到最大，破了。調整配方能更大。', high: '太濃了，泡泡又厚又重，長不大。加水。' }[r.kind]) : s.d > 2 ? `吹出 ${int(s.d)} 公分的泡泡！` : '抓住圓圈慢慢拉。', 'big') + line(s.best ? `最大紀錄：${s.best} 公分` : '')); },
      why: '泡泡的膜是一層水，夾在兩層洗碗精分子中間。加一點甘油，泡泡比較不容易破。'
    }
  ];
  function makeAfter(v) { const d = v.def; if (d.made(v.st) && !V.won) { V.won = 1; T.make.done[d.id] = 1; save(); SND.ok(); toast('成品完成！', 2400, ICN.star); puff(470, 330, ICN.star, 10, 140); } }

  /* ================= 丙:機關挑戰 ================= */
  const pass = v => { T.gear.done[v.def.id + v.lv] = 1; save(); SND.ok(); toast('過關了！', 2400, ICN.star); puff(470, 330, ICN.star, 10, 140); $$('.lb-lv', v.el).forEach((b, i) => b.classList.toggle('won', !!T.gear.done[v.def.id + i])); };
  const run = (s, v, say) => { const r = R.check(v.def.id, v.lv, s); s.res = r; if (r.pass) pass(v); else { SND.soft(); } return r; };
  const res = (s, t) => s.res ? line(t, 'big') : '';
  const GR = [
    {
      id: 'rocket', n: '氣瓶火箭', bg: '#ffe0cc', ic: '#f4902c', sub: '剛好碰到鈴', safe: '要戴護目鏡、到空曠處。', again: '重來', levels: 1,
      ings: [{ k: 'ml', n: '裝水', u: '毫升', c: '#bfe3f7', q: 10, lo: 30, hi: 220, max: 600, on: s => { s.res = null; } }],
      acts: [{ k: 'pour', n: '倒掉水和氣', fn: s => { s.ml = 0; s.n = 0; s.res = null; } }, { k: 'go', n: '發射！', fn: (s, v) => { noise(.5, 0, .1, 900); const r = run({ w: s.ml / 600, n: s.n }, v); s.res = r; if (r.hit === 'ding') SND.bell(); if (r.hit === 'hard') SND.dig(); } }],
      init: () => ({ ml: 0, n: 0, res: null, py: 0, stroke: 0 }),
      goal: (s, v) => `鈴在 ${R.GEAR.rocket[v.lv].bell} 公尺高。讓瓶塞剛好彈到鈴，不能太大力。${R.GEAR.rocket[v.lv].max < 20 ? `這關最多打 ${R.GEAR.rocket[v.lv].max} 下。` : ''}`,
      // 打氣:抓住把手往下壓一大段算一下
      gesture(s, phase, x, y, g) { if (x < 330) return; if (phase === 'down') { s.stroke = 0; s.armed = 1; return; } if (phase !== 'move') return; s.py = Math.max(0, Math.min(120, s.py + g.dy)); if (g.dy < 0) { s.stroke = 0; s.armed = 1; } else { s.stroke += g.dy; if (s.armed && s.stroke > 80) { s.armed = 0; const max = R.GEAR.rocket[V.lv].max; if (s.n < max) { s.n++; s.res = null; noise(.12, 0, .1, 700); } else toast('打不進去了。'); } } },
      draw(s, v) {
        const l = R.GEAR.rocket[v.lv], Y = m => 374 - m * 15, h = s.res ? Math.min(s.res.h, 22) : 0, top = s.res && s.res.hit !== 'short' ? Math.min(h, l.bell) : h;
        let t = ''; for (let m = 0; m <= 20; m += 5) t += ln(20, Y(m), 40, Y(m)) + tx(62, Y(m) + 6, m + 'm', 18);
        const rk = `<g transform="translate(180 ${Y(top) + 96})"><path d="M-24 -10 Q-26 -80 0 -96 Q26 -80 24 -10Z" fill="#fff8" stroke="${K}" stroke-width="3"/>${rc(-21, -10 - (s.res ? 0 : s.ml / 600 * 76), 42, s.res ? 0 : s.ml / 600 * 76, '#8fd0f0aa')}<path d="M-24 -20 L-40 8 H-14Z M24 -20 L40 8 H14Z" fill="#f4902c" stroke="${K}" stroke-width="2"/>${rc(-9, -10, 18, 16, '#b08a5a')}</g>`;
        const bell = `<g transform="translate(180 ${Y(l.bell)})"><g ${s.res && s.res.hit !== 'short' ? 'class="lb-shake"' : ''}><path d="M-22 0 Q-20 -30 0 -32 Q20 -30 22 0Z" fill="#ffd24d" stroke="${K}" stroke-width="3"/>${ci(0, 4, 6, '#b08a5a')}</g></g>` + ln(120, Y(l.bell) - 34, 240, Y(l.bell) - 34, K, 6);
        return t + ln(40, Y(20) - 10, 40, 480) + ln(20, 480, 480, 480, K, 5) + bell + rk + rc(384, 300, 50, 170, '#cfd8e0', `stroke="${K}" stroke-width="3" rx="8"`) + ln(409, 190 + s.py, 409, 300, K, 10) + rc(354, 180 + s.py, 110, 30, '#e8635a', `stroke="${K}" stroke-width="3" rx="12"`) + tx(409, 520, '×' + s.n, 34) + tx(180, 520, int(s.ml) + ' mL', 24);
      },
      info: s => line(`水：${int(s.ml)} 毫升（瓶子 600）`) + line(`打氣：${s.n} 下`) + res(s, s.res && (`飛了 ${f1(s.res.h)} 公尺。` + { short: '還沒碰到鈴。', ding: '叮！剛剛好。', hard: '太大力，撞歪了鈴。' }[s.res.hit])),
      hint: ['沒有水，空氣一下就跑光；水裝滿，空氣沒地方擠。', '水通常裝到大約四成。高度再用打氣次數調。', '看！'],
      demo: (s, l) => { s.ml = l.ref.w * 600; s.n = l.ref.n; }
    },
    {
      id: 'circuit', n: '電路', bg: '#fff3b0', ic: '#ffd24d', sub: '燈泡剛好亮', safe: '只能用乾電池，不可以碰插座。', again: '重來', levels: 1,
      ctrls: [{ k: 'par', opts: [[false, '燈泡串聯'], [true, '燈泡並聯']], on: s => { s.res = null; } }, { k: 'R', n: '可變電阻', u: '歐姆', min: 0, max: 10, step: .5, on: s => { s.res = null; } }],
      acts: [{ k: 'go', n: '接上開關', fn: (s, v) => { const r = run(s, v); if (r.look === 'burn') SND.no(); } }],
      init: () => ({ cells: [0, 0, 0, 0], par: false, R: 0, res: null }),
      goal: (s, v) => ['讓燈泡剛好亮（3 伏特）。', '讓兩顆燈泡都剛好亮，電池最多用 2 顆。', '兩顆燈泡都剛好亮，電流不能超過 0.35 安培（省電）。'][v.lv] + '點電池座：空的 → 裝上 → 反過來。',
      gesture(s, phase, x, y) { if (phase !== 'down' || y < 370 || y > 470) return; const i = Math.floor((x - 30) / 110); if (i < 0 || i > 3) return; s.cells = s.cells.slice(); s.cells[i] = s.cells[i] === 0 ? 1 : s.cells[i] === 1 ? -1 : 0; s.res = null; SND.pop(); },
      draw(s, v) {
        const n = R.GEAR.circuit[v.lv].bulbs, r = s.res, glow = r ? { off: 0, dim: .3, ok: 1, burn: 0 }[r.look] : 0;
        const bulb = (x, y) => (glow ? ci(x, y, 34 + glow * 34, `rgba(255,220,60,${glow * .6})`) : '') + ci(x, y, 34, glow ? '#ffe36b' : '#fff', `stroke="${K}" stroke-width="3"`) + rc(x - 14, y + 32, 28, 22, '#aaa', `stroke="${K}" stroke-width="3"`) + (r && r.look === 'burn' ? tx(x, y + 10, '!', 40, 'style="fill:#d9483b"') : `<path d="M${x - 12} ${y + 30} L${x - 8} ${y} l8 10 l8 -10 L${x + 12} ${y + 30}" fill="none" stroke="${K}" stroke-width="2"/>`);
        const wires = `<path d="M30 420 H16 V150 H${s.par && n > 1 ? 130 : 484} M${s.par && n > 1 ? 370 : 16} 150 H484 V420 H470" fill="none" stroke="${K}" stroke-width="5"/>` + (s.par && n > 1 ? `<path d="M130 70 V240 M370 70 V240 M130 70 H370 M130 240 H370" fill="none" stroke="${K}" stroke-width="5"/>` : '');
        const bulbs = n === 1 ? bulb(250, 140) : s.par ? bulb(250, 70) + bulb(250, 220) : bulb(160, 150) + bulb(340, 150);
        const cells = s.cells.map((c, i) => { const x = 30 + i * 110; return rc(x, 390, 102, 60, '#eee', `stroke="${K}" stroke-width="3" rx="6" stroke-dasharray="${c ? '' : '8 6'}"`) + (c ? rc(x + 8, 398, 86, 44, '#7ab8e8', 'rx="8"') + rc(c > 0 ? x + 80 : x + 8, 398, 14, 44, '#e8635a') + tx(x + 51, 428, c > 0 ? '− +' : '+ −', 24) : ''); }).join('');
        return wires + bulbs + cells;
      },
      info: s => line(s.R ? `電阻：${f1(s.R)} 歐姆` : '') + res(s, s.res && ({ off: '燈泡沒亮。', dim: '燈泡暗暗的。', ok: '燈泡剛好亮！', burn: '太亮了！保護開關跳開。' }[s.res.look])) + (s.res ? line(`每顆燈泡 ${f1(s.res.v)} 伏特，電池流出 ${s.res.I.toFixed(2)} 安培。`) : '') + (s.res && s.res.look === 'ok' && !s.res.pass ? line('燈是亮了，可是沒有照規定。') : ''),
      hint: ['一顆電池 1.5 伏特，一個接一個裝，電壓會加起來。反著裝會抵消。', '串聯：燈泡分掉電壓。並聯：每顆燈泡拿到一樣的電壓，電池流出的電比較多。', '看！'],
      demo: (s, l) => { s.cells = l.ref.cells.slice(); s.par = l.ref.par; s.R = l.ref.R; }
    },
    {
      id: 'magnet', n: '電磁鐵', bg: '#f9d9d4', ic: '#e8635a', sub: '吸起迴紋針', safe: '電線會燙，別接太久。', again: '重來', levels: 1,
      ctrls: [{ k: 'n', opts: [[1, '1顆'], [2, '2顆'], [3, '3顆'], [4, '4顆']], on: s => { s.res = null; } }, { k: 'core', opts: [['iron', '鐵釘'], ['wood', '木棒'], ['none', '空的']], on: s => { s.res = null; } }],
      acts: [{ k: 'less', n: '拆 10 圈', fn: s => { s.t = Math.max(0, s.t - 10); s.res = null; } }, { k: 'go', n: '通電', fn: (s, v) => { const r = run(s, v); if (r.clips) SND.dig(); if (r.hot) SND.no(); } }],
      init: () => ({ t: 0, n: 1, core: 'iron', res: null, a: 0, acc: 0 }),
      goal: (s, v) => { const l = R.GEAR.magnet[v.lv]; return (l.max < 999 ? `吸起 ${l.min} 到 ${l.max} 支迴紋針，不能多。` : `吸起至少 ${l.min} 支迴紋針。`) + (l.maxI ? '電流超過 1 安培會燙到跳開。' : '') + '手指繞著棒子畫圈，一圈繞 10 圈線。'; },
      gesture(s, phase, x, y) { const a = Math.atan2(y - 220, x - 250); if (phase === 'move') { let d = a - s.a; d = Math.atan2(Math.sin(d), Math.cos(d)); s.acc += Math.abs(d); while (s.acc >= Math.PI * 2 && s.t < 200) { s.acc -= Math.PI * 2; s.t += 10; s.res = null; SND.pop(); } } else if (phase === 'down') s.acc = 0; s.a = a; },
      draw(s) {
        const c = { iron: '#9aa4ad', wood: '#c89a62', none: 'none' }[s.core], clips = s.res && !s.res.hot ? Math.min(30, s.res.clips) : 0;
        let coil = ''; for (let i = 0; i < s.t / 5; i++) coil += `<ellipse cx="${250}" cy="${110 + i * 5.5}" rx="${36 + Math.floor(i / 36) * 6}" ry="9" fill="none" stroke="#d9772f" stroke-width="3"/>`;
        const clip = (x, y) => rc(x, y, 14, 30, 'none', `rx="7" stroke="#667" stroke-width="3"`);
        let cl = ''; for (let i = 0; i < clips; i++) cl += clip(215 + (i % 6) * 13, 350 + Math.floor(i / 6) * 24);
        for (let i = 0; i < 30 - clips; i++) cl += clip(100 + i * 10, 470 + (i % 3) * 8);
        return rc(232, 60, 36, 290, c, `stroke="${K}" stroke-width="3" rx="8" ${s.core === 'none' ? 'stroke-dasharray="8 8"' : ''}`) + coil + cl + Array.from({ length: s.n }, (_, i) => rc(380, 90 + i * 46, 90, 38, '#7ab8e8', `stroke="${K}" stroke-width="3" rx="8"`)).join('') + tx(90, 110, s.t, 44) + (s.res && s.res.hot ? tx(250, 50, '!!', 44, 'style="fill:#d9483b"') : '');
      },
      info: s => line(`線繞了 ${s.t} 圈，電池 ${s.n} 顆。`) + res(s, s.res && (s.res.hot ? '電線太燙，開關跳開了！' : `吸起 ${s.res.clips} 支。`)) + (s.res ? line(`電流 ${s.res.I.toFixed(1)} 安培`) : ''),
      hint: ['有鐵釘當中心，磁力強很多。', '磁力看圈數和電流。線越長電阻越大，電流會變小。', '看！'],
      demo: (s, l) => Object.assign(s, l.ref)
    },
    {
      id: 'mirror', n: '鏡子', bg: '#dceefb', ic: '#bfe3f7', sub: '讓光打中目標', safe: '別把太陽光照進眼睛。', again: '重來', levels: 1, wide: 1, vb: [40, 160, 890, 540],
      acts: [{ k: 'go', n: '打開光', fn: (s, v) => { s.on = 1; run(s, v); } }],
      init: lv => ({ a: R.GEAR.mirror[lv].start.slice(), sel: -1, on: 0, res: null }),
      goal: (s, v) => (R.GEAR.mirror[v.lv].targets.length > 1 ? '一道光要打中兩顆星星。' : '讓光打中星星。') + '拖鏡子可以轉它。',
      gesture(s, phase, x, y) { const m = R.GEAR.mirror[V.lv].mirrors; if (phase === 'down') { s.sel = m.findIndex(([mx, my]) => Math.hypot(mx - x, my - y) < 100); return; } if (phase === 'up') { s.sel = -1; return; } if (s.sel < 0) return; const [mx, my] = m[s.sel]; if (Math.hypot(x - mx, y - my) < 16) return; s.a = s.a.slice(); s.a[s.sel] = Math.round((Math.atan2(y - my, x - mx) * 180 / Math.PI + 180) % 180 * 2) / 2 % 180; s.on = 0; s.res = null; },
      draw(s, v) {
        const l = R.GEAR.mirror[v.lv], [sx, sy, dx, dy] = l.src, r = s.on ? R.trace(l, s.a) : null;
        return rc(0, 0, 960, 690, '#2f3a5c', 'rx="16"') + l.walls.map(w => ln(...w, '#b98a6a', 18)).join('') + l.targets.map(([x, y], i) => `<path d="M${x} ${y - 30} l9 20 22 2 -17 15 5 22 -19 -12 -19 12 5 -22 -17 -15 22 -2Z" fill="${r && r.hit.includes(i) ? '#ffe14d' : '#8890a8'}" stroke="${K}" stroke-width="3"/>`).join('')
          + rc(sx - 36, sy - 26, 52, 52, '#e8635a', `rx="10" stroke="#fff" stroke-width="3" transform="rotate(${Math.atan2(dy, dx) * 180 / Math.PI} ${sx} ${sy})"`) + (r ? `<polyline points="${PT(r.pts)}" fill="none" stroke="#fff27a" stroke-width="7" stroke-linejoin="round"/>` : ln(sx, sy, sx + dx * 50, sy + dy * 50, '#fff27a', 7))
          + l.mirrors.map((m, i) => { const g = R.seg(m, s.a[i]); return ci(m[0], m[1], 62, '#ffffff12', 'stroke="#ffffff55" stroke-width="2" stroke-dasharray="6 8"') + ln(...g, '#bfe9ff', 12) + ci(g[2], g[3], 11, '#ffd24d', `stroke="${K}" stroke-width="3"`); }).join('');
      },
      info: s => s.res ? line(s.res.pass ? '打中了！' : s.res.hit.length ? '打中一顆，還有一顆。' : '沒打中。看看光從哪裡彈歪的。', 'big') : '',
      hint: ['光打到鏡子，進來的角度和彈出去的角度一樣大。', '鏡子不是要對準目標，而是擺在「來的方向」和「要去的方向」正中間的角度。', '看！'],
      demo: (s, l) => { s.a = l.ref.a.slice(); s.on = 0; }
    },
    {
      id: 'prism', n: '稜鏡', bg: '#e8d8f5', ic: '#b39ddb', sub: '只讓一種顏色進去', safe: '別把太陽光照進眼睛。', again: '重來', levels: 1, wide: 1, vb: [30, 30, 840, 670],
      acts: [{ k: 'go', n: '打開感應器', fn: (s, v) => { const r = run(s, v); if (r.pass) SND.bell(); } }],
      init: () => ({ i: 55, d: 160, res: null, grab: '' }),
      goal: (s, v) => `只讓${R.HUE[R.GEAR.prism[v.lv].color][0]}色光進到感應器的小口。拖稜鏡轉它，拖牆壁改遠近。`,
      gesture(s, phase, x, y, g) { if (phase === 'down') { s.grab = x < 330 ? 'p' : 'w'; return; } if (phase !== 'move') return; if (s.grab === 'p') s.i = Math.max(40, Math.min(75, s.i + g.dx / 8)); else s.d = Math.max(150, Math.min(560, s.d + g.dx)); s.res = null; },
      draw(s, v) {
        const l = R.GEAR.prism[v.lv], p = R.prism(s.i, s.d, l.slot, l.width), px = 260, py = 220, wx = px + s.d, K2 = 2.4, Y = y => py + y * K2;
        const tri = [[0, -90], [78, 45], [-78, 45]].map(([x, y]) => { const a = (s.i - 55) * Math.PI / 180; return [px + x * Math.cos(a) - y * Math.sin(a), py + x * Math.sin(a) + y * Math.cos(a)]; });
        return rc(0, 0, 960, 690, '#232a44', 'rx="16"') + ln(40, py + 60, px - 10, py, '#fff', 9) + p.ys.map((y, k) => y === null ? '' : ln(px, py, wx, Y(y), R.HUE[k][2], 6)).join('') + `<polygon points="${PT(tri)}" fill="#dff1ff55" stroke="#fff" stroke-width="4"/>`
          + rc(wx, 40, 30, 610, '#ddd8c8', 'rx="6"') + rc(wx - 4, Y(l.slot - l.width / 2), 38, l.width * K2, '#111', `stroke="${R.HUE[l.color][2]}" stroke-width="5"`) + (p.ys.every(y => y === null) ? tx(px, py + 140, 'X', 60, 'style="fill:#fff"') : '') + tx(wx + 15, 680, '↔', 34, 'style="fill:#fff"') + tx(px, 340, '↻', 44, 'style="fill:#fff"');
      },
      info: s => s.res ? line(s.res.pass ? '感應器亮了！只有這個顏色。' : !s.res.lit.length ? '小口裡沒有光。' : '進去的是：' + s.res.lit.map(k => R.HUE[k][0]).join('、') + '色。', 'big') : '',
      hint: ['稜鏡把白光分開，每種顏色彎的角度不一樣，紫色彎最多。', '牆越遠，顏色分得越開。', '看！'],
      demo: (s, l) => { s.i = l.ref.i; s.d = l.ref.d; }
    },
    {
      id: 'glass', n: '水杯音階', bg: '#d8f3ec', ic: '#8fd0c0', sub: '調出音符', safe: '杯子要輕輕敲。', again: '重來', levels: 1, wide: 1, vb: [90, 70, 780, 580],
      ings: [{ k: 'add', n: '加水', u: '', c: '#8fd0f0', shape: 'jug', q: .005, lo: .02, hi: .25, max: 99, on: (s, d) => { s.h[s.sel] = Math.min(1, s.h[s.sel] + d); s.res = null; s.tune = []; } }, { k: 'sub', n: '按住倒出', u: '', c: '#ddd', q: .005, lo: .02, hi: .25, max: 99, hold: 1, on: (s, d) => { s.h[s.sel] = Math.max(0, s.h[s.sel] - d); s.res = null; s.tune = []; } }],
      acts: [{ k: 'ref', n: '聽目標音', fn: (s, v) => { const l = R.GEAR.glass[v.lv], seq = l.tune ? l.tune.map(i => l.notes[i]) : l.notes; seq.forEach((n, i) => tone(R.NOTE[n], .4, 'sine', i * .45, .14)); } }, { k: 'go', n: '檢查', fn: (s, v) => { const r = run(s, v); if (!r.pass && r.tuned) toast('音準了！照順序敲敲看。'); } }],
      init: lv => ({ h: R.GEAR.glass[lv].notes.map(() => .5), sel: 0, add: 0, sub: 0, tune: [], res: null }),
      goal: (s, v) => R.GEAR.glass[v.lv].tune ? `先調好音，再照順序敲：${R.GEAR.glass[v.lv].tune.map(i => R.GEAR.glass[v.lv].notes[i]).join(' ')}，然後按檢查。` : '點一下杯子選它、聽聲音，加水或倒水，調到杯子上寫的音。',
      gesture(s, phase, x) { if (phase !== 'down') return; const n = s.h.length, i = Math.floor((x - (480 - n * 110)) / 220); if (i < 0 || i >= n) return; s.sel = i; tone(R.freq(s.h[i]), .6, 'sine', 0, .16); s.tune = s.tune.concat(i).slice(-7); s.res = null; s.ring = i; },
      draw(s, v) {
        const l = R.GEAR.glass[v.lv], n = s.h.length;
        return s.h.map((h, i) => { const x = 480 - n * 110 + i * 220 + 40; return cup(x, 180, 140, 340, h, '#8fd0f0') + (s.sel === i ? rc(x - 16, 150, 172, 410, 'none', 'rx="20" stroke="#f4902c" stroke-width="6" stroke-dasharray="14 10"') : '') + tx(x + 70, 610, l.notes[i], 54) + tx(x + 70, 130, int(h * 100) + '%', 32); }).join('');
      },
      info(s) {
        const l = R.GEAR.glass[V.lv], c = R.cents(s.h[s.sel], l.notes[s.sel]);
        return line(`這一杯：${Math.abs(c) <= 30 ? '音準了！' : c > 0 ? '太高了' : '太低了'}`, 'big') + line(l.tune && s.tune.length ? '敲了：' + s.tune.map(i => l.notes[i]).join(' ') : '') + (s.res && s.res.pass ? line('好聽！過關了。', 'big') : s.res && s.res.tuned ? line('順序還不對。') : '');
      },
      hint: ['敲杯子的時候，是杯子在振動。水越多，杯子振得越慢。', '水越多，聲音越低。太高就加水。', '看！'],
      demo: (s, l) => { s.h = l.ref.h.slice(); s.tune = l.tune ? l.tune.slice() : []; }
    }
  ];
  function gearHead(v, box) {
    const d = v.def, P = PAGES.gear;
    for (let i = 2; i >= 0; i--) { const b = el(`<button class="lb-b lb-lv ${i === v.lv ? 'sel' : ''} ${T.gear.done[d.id + i] ? 'won' : ''}" data-lv="${i}">${i + 1}</button>`); box.prepend(b); tap(b, () => { SND.pop(); P.lv[d.id] = i; go('gear', d.id); }); }
    let step = 0;
    tap(el(`<button class="lb-b lb-hint">${zh('提示')}</button>`, box), () => {
      SND.pop(); const t = d.hint[step];
      if (step === 2) { d.demo(v.st, R.GEAR[d.id][v.lv]); v.st.res = null; v.redraw(); toast('照這樣擺好了，自己按按看。', 3000); } else win({ t: '提示', w: 640, h: 320, html: `<p class="c">${zh(t)}</p>` });
      step = Math.min(2, step + 1);
    });
  }


  /* ---------- 每個實驗的取景(vb)、倒進哪裡(mouth,SVG 座標)、桌上瓶罐的樣子 ---------- */
  const at = (x, rim, hw, surf) => ({ x, rim, hw, surf });
  const cupAt = (x, y, w, h, level) => at(x + w / 2, y, w / 2, cupTop(y, h, level));
  const bowlAt = lv => at(250, 340, 165, 510 - Math.min(160, lv));
  const sug = SIGN.dots('#fff');
  const BENCH = {
    soda: { vb: [30, 70, 480, 450], mouth: s => s.cap > 600 ? cupAt(50, 90, 260, 400, s.vin / s.cap) : cupAt(85, 130, 190, 360, s.vin / s.cap), ing: { vin: ['bottle', SIGN.fizz], soda: ['jar', SIGN.dots('#fff')] } },
    cab: { vb: [58, 76, 454, 430], blob: 1, mouth: s => cupAt(120, 110, 280, 380, (100 + s.juice + s.vin + s.sw) / 400), ing: { juice: ['jug', SIGN.leaf], vin: ['bottle', SIGN.fizz], sw: ['squeeze', sug] } },
    neu: { vb: [58, 76, 454, 430], blob: 1, mouth: s => cupAt(120, 110, 280, 380, (90 + s.vin + s.sw) / 200), ing: { sw: ['squeeze', sug], vin: ['bottle', SIGN.fizz] } },
    layer: { vb: [220, 60, 330, 470], mouth: s => at(385, 90, 110, 474 - 118 * s.order.length) },
    xtal: { vb: [100, 100, 410, 410], mouth: s => cupAt(130, 140, 240, 330, .62), ing: { g: ['jar', SIGN.dots('#d9ecff')] } },
    ice: { vb: [105, 120, 375, 380], mouth: () => at(245, 250, 115, 290), ing: { salt: ['jar', SIGN.dots('#fff')] } },
    yeast: { vb: [110, 40, 370, 460], mouth: () => at(250, 250, 30, 400), ing: { sugar: ['jar', SIGN.dots('#fff')], y: ['pack', SIGN.dots('#d9b98a')] } },
    color: { vb: [58, 76, 454, 430], blob: 1, mouth: s => cupAt(120, 110, 280, 380, s.w / 400), ing: { r: ['dropper', SIGN.drop('#e8433c')], y: ['dropper', SIGN.drop('#f7d51d')], b: ['dropper', SIGN.drop('#3b7ddd')], w: ['jug', SIGN.drop('#bfe3f7')] } },
    scope: { vb: [35, 55, 430, 430], mouth: () => at(250, 90, 100, 270), ing: { drops: ['dropper', SIGN.drop('#8fd0f0')] } },
    ink: { vb: [20, 0, 460, 545], mouth: () => at(400, 40, 55, 56), ing: { lemon: ['squeeze', SIGN.lemon], w: ['jug', SIGN.drop('#bfe3f7')] } },
    snow: { vb: [60, 210, 380, 320], mouth: s => bowlAt(s.w * .2), ing: { p: ['jar', SIGN.dots('#fff')], w: ['jug', SIGN.drop('#bfe3f7')] } },
    slime: { vb: [70, 60, 450, 470], mouth: s => bowlAt((s.glue + s.w + s.act) * .6), ing: { glue: ['glue', SIGN.drop('#fff')], w: ['jug', SIGN.drop('#bfe3f7')], act: ['bottle', SIGN.drop('#c7a8f0')] } },
    oob: { vb: [65, 190, 370, 345], mouth: s => bowlAt((s.s + s.w) * .3), ing: { s: ['pack', SIGN.dots('#ffe48a')], w: ['jug', SIGN.drop('#bfe3f7')] } },
    bub: { vb: [40, 0, 470, 530], mouth: s => bowlAt((s.w + s.soap + s.g) * .4), ing: { w: ['jug', SIGN.drop('#bfe3f7')], soap: ['squeeze', SIGN.bubble], g: ['bottle', SIGN.drop('#f7d9a0')] } },
    rocket: { vb: [0, 40, 500, 500], mouth: s => at(180, 374, 40, 470 - s.ml / 600 * 76), ing: { ml: ['jug', SIGN.drop('#bfe3f7')] } },
    glass: { mouth: (s, k, sx) => { const n = s.h.length, i = k === 'add' ? Math.max(0, Math.min(n - 1, Math.floor((sx - (480 - n * 110)) / 220))) : s.sel; s.sel = i; return cupAt(480 - n * 110 + i * 220 + 40, 180, 140, 340, s.h[i]); } }
  };
  [...L, ...MK, ...GR].forEach(d => { const b = BENCH[d.id]; if (!b) return; if (b.vb) d.vb = b.vb; d.mouth = b.mouth; d.blob = b.blob; (d.ings || []).forEach(g => { const a = b.ing && b.ing[g.k]; if (a) { g.shape = a[0]; g.mark = a[1]; } }); });

  /* ---------- 目錄卡片的圖(160×130;線條色和線寬由外面給) ---------- */
  const P_ = (d, f = 'none', x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
  const C_ = (x, y, r, f = 'none') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const R_ = (x, y, w, h, f, r = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
  const glassP = (x, f, top = 50) => R_(x, top, 30, 116 - top, f, 0) + P_(`M${x} 24 V110 Q${x} 118 ${x + 8} 118 H${x + 22} Q${x + 30} 118 ${x + 30} 110 V24`);
  const ART = {
    soda: P_('M62 52 H96 V118 Q96 124 90 124 H68 Q62 124 62 118Z', '#f3d37a') + C_(64, 46, 13, '#fffdf0') + C_(82, 36, 17, '#fffdf0') + C_(98, 48, 13, '#fffdf0') + C_(54, 62, 8, '#fffdf0') + C_(106, 66, 9, '#fffdf0') + C_(72, 16, 6, '#fff') + C_(100, 18, 4, '#fff') + C_(76, 90, 5, '#fff') + C_(86, 106, 4, '#fff') + P_('M62 40 V52 M96 40 V52'),
    cab: C_(66, 70, 46, '#8e55b5') + C_(66, 70, 34, '#e8d8f5') + P_('M66 104 Q58 70 66 40 M66 84 Q44 76 46 54 M66 80 Q90 70 84 50 M66 66 Q54 58 58 44', 'none', 'stroke="#8e55b5"') + P_('M118 44 Q136 70 134 80 Q132 92 120 92 Q108 92 106 80 Q106 70 118 44Z', '#d4509a') + P_('M140 90 Q152 106 150 112 Q148 120 140 120 Q132 120 130 112 Q130 106 140 90Z', '#4c6cc4'),
    neu: glassP(20, '#d9486f', 54) + glassP(110, '#4c9bd0', 54) + glassP(65, '#8e55b5', 40) + P_('M52 34 Q62 16 74 30 M70 18 L76 32 L62 32', 'none') + P_('M108 34 Q98 16 86 30 M90 18 L84 32 L98 32', 'none'),
    layer: R_(48, 82, 64, 34, '#f27a8a', 0) + R_(48, 52, 64, 30, '#ffd24d', 0) + R_(48, 24, 64, 28, '#6fa8e8', 0) + P_('M48 10 V110 Q48 120 58 120 H102 Q112 120 112 110 V10'),
    xtal: P_('M62 120 L44 78 L62 34 L80 78Z', '#d9ecff') + P_('M62 34 V120') + P_('M96 120 L80 92 L96 58 L114 92Z', '#eefaff') + P_('M96 58 V120') + P_('M122 120 L112 104 L124 82 L138 104Z', '#d9ecff') + R_(20, 96, 24, 24, '#fff', 3) + P_('M20 120 H142') + P_('M124 26 v20 M114 36 h20 M38 22 v14 M31 29 h14'),
    ice: R_(28, 74, 44, 42, '#eaf6ff', 8) + R_(86, 80, 40, 38, '#eaf6ff', 8) + R_(64, 16, 28, 92, '#fff', 13) + R_(67, 40, 22, 65, '#ffb347', 10) + P_('M128 20 v36 M112 29 l32 18 M144 29 l-32 18', 'none', 'stroke="#4c9be0"') + C_(34, 40, 4, '#fff') + C_(46, 26, 3, '#fff'),
    yeast: P_('M70 68 V78 Q100 88 100 102 V116 Q100 124 92 124 H68 Q60 124 60 116 V102 Q60 88 90 78 V68', '#fff') + R_(63, 104, 34, 18, '#e8cfa0', 4) + C_(80, 38, 32, '#f6a5b5') + P_('M72 74 L80 68 L88 74', '#f6a5b5') + P_('M62 30 Q66 18 78 16', 'none', 'stroke="#fff"') + C_(30, 108, 7, '#d9b98a') + C_(44, 92, 5, '#d9b98a') + C_(128, 100, 8, '#d9b98a'),
    color: C_(62, 52, 34, '#e8433c') + C_(100, 52, 34, '#f7d51d') + C_(81, 86, 34, '#3b7ddd') + P_('M81 25 A34 34 0 0 1 81 79 A34 34 0 0 1 81 25Z', '#f4902c') + P_('M66 66 Q81 56 96 66 Q92 82 81 84 Q70 82 66 66Z', '#6a4a3a'),
    scope: P_('M44 118 H122 M60 118 Q50 76 80 60', 'none', 'stroke-width="9"') + P_('M76 20 L102 34 L82 74 L58 62Z', '#8fd0a0') + P_('M80 10 L108 24 L100 38 L74 24Z', '#666') + R_(60, 88, 56, 10, '#cfd8e0') + C_(128, 46, 24, '#eaf7ee') + P_('M114 46 Q120 34 138 40 Q146 50 132 56 Q116 58 114 46Z', '#cfe9b0') + C_(126, 47, 3, '#5fb872'),
    ink: P_('M24 16 H122 L136 30 V118 H24Z', '#fffdf0') + P_('M42 60 q10 -20 18 0 t18 0 M42 84 h52 M92 52 l8 16 l8 -16', 'none', 'stroke="#8a5a2a" stroke-width="5"') + `<ellipse cx="128" cy="108" rx="18" ry="13" fill="#ffe14d"/>` + P_('M128 96 V120 M112 108 H144'),
    snow: P_('M30 108 Q44 36 80 30 Q116 36 130 108Z', '#fff') + C_(68, 66, 5, '#d6ecfa') + C_(94, 74, 6, '#d6ecfa') + C_(80, 92, 4, '#d6ecfa') + P_('M18 92 Q24 126 80 126 Q136 126 142 92', '#bfe3f7') + P_('M28 24 v24 M18 30 l20 12 M38 30 l-20 12 M132 20 v20 M124 25 l16 10 M140 25 l-16 10', 'none', 'stroke="#4c9be0"'),
    slime: P_('M22 92 Q28 126 80 126 Q132 126 138 92Z', '#fff') + P_('M30 94 Q66 96 74 60 Q76 40 66 28 H96 Q86 40 88 60 Q96 96 130 94 Q120 122 80 122 Q40 122 30 94Z', '#8fd860') + C_(81, 26, 17, '#8fd860') + R_(70, 2, 22, 22, '#f5c9a8', 10) + P_('M108 62 q6 8 0 12 q-6 -4 0 -12Z', '#8fd860'),
    oob: P_('M20 76 Q26 124 80 124 Q134 124 140 76Z', '#ffe48a') + R_(68, 8, 24, 62, '#f5c9a8', 12) + P_('M50 70 L32 56 M46 82 L24 80 M110 70 L128 56 M114 82 L136 80', 'none', 'stroke-width="5"') + P_('M44 76 Q80 66 116 76'),
    bub: C_(96, 50, 40, '#d8f0ff') + P_('M108 24 Q124 30 124 46', 'none', 'stroke="#fff" stroke-width="6"') + C_(40, 88, 20, '#ffe4f3') + C_(132, 100, 12, '#d8f0ff') + C_(36, 36, 9, '#fff4c4') + P_('M62 90 L40 122', 'none', 'stroke="#b08a5a" stroke-width="7"') + C_(72, 80, 14),
    rocket: P_('M60 96 Q56 34 80 8 Q104 34 100 96Z', '#fff') + R_(63, 62, 34, 32, '#8fd0f0', 2) + P_('M60 76 L40 108 H62Z M100 76 L120 108 H98Z', '#f4902c') + R_(72, 96, 16, 10, '#b08a5a', 2) + P_('M76 110 Q66 126 56 122 M82 110 V128 M88 110 Q98 126 108 122', 'none', 'stroke="#4c9be0"') + P_('M118 34 Q118 12 132 12 Q146 12 146 34Z', '#ffd24d'),
    circuit: P_('M40 100 H16 V46 H60 M100 46 H144 V100 H120') + C_(80, 44, 30, '#ffe36b') + R_(68, 72, 24, 18, '#aaa') + P_('M68 52 L73 36 L80 48 L87 36 L92 52') + R_(40, 88, 80, 30, '#7ab8e8', 6) + R_(120, 96, 8, 14, '#e8635a', 2) + P_('M80 4 V0 M40 20 l-8 -6 M120 20 l8 -6'),
    magnet: R_(68, 6, 24, 82, '#9aa4ad', 5) + P_('M60 20 q20 8 40 0 M60 32 q20 8 40 0 M60 44 q20 8 40 0 M60 56 q20 8 40 0 M60 68 q20 8 40 0', 'none', 'stroke="#d9772f" stroke-width="6"') + R_(56, 90, 10, 30, 'none', 5) + R_(72, 94, 10, 30, 'none', 5) + R_(88, 90, 10, 30, 'none', 5) + P_('M36 70 l-14 8 M124 70 l14 8 M38 96 l-16 2 M122 96 l16 2'),
    mirror: R_(8, 8, 144, 114, '#2f3a5c', 14) + P_('M24 100 H80 V34 H136', 'none', 'stroke="#fff27a" stroke-width="7"') + P_('M64 116 L96 84 M64 50 L96 18', 'none', 'stroke="#bfe9ff" stroke-width="10"') + P_('M128 20 l5 10 11 2 -8 8 2 11 -10 -6 -10 6 2 -11 -8 -8 11 -2Z', '#ffe14d'),
    prism: R_(6, 14, 148, 102, '#232a44', 14) + P_('M14 84 L62 66', 'none', 'stroke="#fff" stroke-width="7"') + ['#e8433c', '#f4902c', '#f7d51d', '#3fae55', '#3b7ddd', '#8a4fc4'].map((c, i) => P_(`M86 62 L146 ${42 + i * 13}`, 'none', `stroke="${c}" stroke-width="6"`)).join('') + P_('M74 26 L108 98 H40Z', 'rgba(223,241,255,.45)', 'style="stroke:#fff"'),
    glass: glassP(16, '#8fd0f0', 44) + glassP(62, '#8fd0f0', 66) + glassP(108, '#8fd0f0', 88) + P_('M36 20 V4 l14 -4 V16', 'none') + C_(32, 20, 5, '#4a3826') + C_(46, 16, 5, '#4a3826') + C_(116, 16, 5, '#4a3826') + P_('M121 16 V0')
  };
  const PAGES = {
    lab: { list: L, sub: d => d.sub, after: labAfter, head: (v, box) => { tap(el(`<button class="lb-b lb-book">${zh('筆記')}</button>`, box), () => { SND.pop(); notes(v.def); }); } },
    make: { list: MK, sub: d => (T.make.done[d.id] ? '✓ 做出來過' : d.sub), after: makeAfter, head: (v, box) => tap(el(`<button class="lb-b lb-book">${zh('為什麼')}</button>`, box), () => { SND.pop(); win({ t: '為什麼', w: 700, h: 360, html: `<p class="c">${zh(v.def.why)}</p>` }); }) },
    gear: { list: GR, sub: d => { const n = [0, 1, 2].filter(i => T.gear.done[d.id + i]).length; return n ? `過了 ${n} 關` : d.sub; }, head: gearHead, lv: {} }
  };
  PAGE.lab = { t: '自由實驗桌', back: 'hall', init() { T.lab = Object.assign({ note: {}, pts: {} }, T.lab); }, open(sc, id) { open('lab', sc, id); } };
  PAGE.make = { t: '動手做', back: 'hall', init() { T.make = Object.assign({ done: {} }, T.make); }, open(sc, id) { open('make', sc, id); } };
  PAGE.gear = { t: '機關挑戰', back: 'hall', init() { T.gear = Object.assign({ done: {} }, T.gear); }, open(sc, id) { open('gear', sc, id); } };
  window.LABUI = { get v() { return V; }, PAGES, mouth: (k, fx) => mouthAt(V.def.ings.find(g => g.k === k), fx) };      // 給測試看狀態用
})();
