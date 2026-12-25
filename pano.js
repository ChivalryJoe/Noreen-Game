'use strict';
/* ===== 360 度環顧(野柳樣板)=====
   像站在現場一樣:手指拖曳看四周,點地上的箭頭走到下一站,點發亮的圈圈看介紹。
   全景圖是 tools/pano/yehliu.py 用 Blender 自己建模算的(沒有用任何街景照片),放在 img/pano/,用到才下載。
   兩種畫風(book 繪本感、real 真實感)是給使用者比較的樣板,之後會選一種,切換鈕到時候拿掉。
   原生 WebGL,沒有加套件:一個蓋滿畫面的三角形,在片段著色器裡把每個點換成方向,再去全景圖取顏色。
   裝置不支援 WebGL、圖載不到或顯示卡中斷:換成原本的景點風景圖,介紹照樣點得到。
   座標和算圖程式同一套(公尺):+Y 是全景圖正中央(看海)、+X 在右邊;st.p 是站的位置(x, y, 眼睛高度)。 */
const PANO = {
  yehliu: {
    name: '野柳', start: 1, pics: s => `img/pano/yehliu_${s.k}_${s.st}.webp`,
    st: {
      1: { t: '女王頭', p: [-9, -3.2, 3.93], look: [22, -7], go: [2], eel: [[-6.1, -.2, 2.45], [-5.2, -.9, 2.45]] },
      2: { t: '燭台石和薑石', p: [3.5, -1, 3.78], look: [22, -12], go: [1, 3], eel: [[3.75, 3, 2.25], [2.8, 3.1, 2.25]] },
      3: { t: '潮池', p: [13, 7.6, 3.16], look: [30, -17], go: [2], eel: [[13.75, 10.7, 1.45], [15.25, 11.9, 1.3]] }
    },
    // s 在哪一站、at 位置、t 標題、d 說明;f 用哪位朋友的圖當招牌(沒有就是發亮的圈圈)
    hot: [
      { id: 'queen', s: 1, at: [-7.3, 1.5, 5.15], t: '女王頭', d: '女王頭是一種蕈狀岩。上面的石頭比較硬,下面比較軟,風浪和雨水先把下面磨細,就變成大頭細脖子。你看她的臉朝哪一邊?' },
      { id: 'touch', s: 1, at: [-7.3, 1.5, 2.75], t: '為什麼不能摸', d: '1994 年,女王頭的脖子一圈約 220 公分,2024 年只剩約 117 公分。用手摸會讓石頭壞得更快,所以只用眼睛看。比比看,117 公分有多長?' },
      { id: 'bird', s: 1, at: [-30, 6, 14], t: '候鳥休息站', d: '候鳥飛過大海,會在野柳停下來休息、找東西吃。三、四月和十、十一月最容易看到。安靜看,不要追牠們。' },
      { id: 'candle', s: 2, at: [5.6, 3.6, 3.25], t: '燭台石', d: '石頭中間有一顆硬硬的圓球,像蠟燭的燭心。海水繞著它流,把旁邊比較軟的岩石磨出一圈溝。找找看,哪裡是燭心?' },
      { id: 'ginger', s: 2, at: [7.4, -2.4, 2.75], t: '薑石', d: '薑石是岩層裡比較硬的結塊。旁邊軟的岩石被海水磨掉,它就凸出來,凹凹凸凸的,像一塊老薑。你覺得像不像?' },
      { id: 'fossil', s: 2, at: [4.3, .75, 2.6], t: '海膽化石', d: '這個圓圓扁扁的東西,是約兩千萬年前的海膽變成的化石。那時候,這裡是淺淺的海底。找找看,牠身上有沒有像花瓣的花紋?' },
      { id: 'hermit', s: 3, at: [14.2, 9.6, 1.35], f: 'hermit', t: '潮池小房客', d: '退潮後,留在石頭凹洞裡的海水就是潮池。寄居蟹的肚子軟軟的,要住進空螺殼。貝殼留在海邊,牠才找得到新家。' },
      { id: 'barnacle', s: 3, at: [15.9, 8.05, 1.55], f: 'barnacle', t: '石頭上的藤壺', d: '藤壺像小火山,其實是螃蟹和蝦子的親戚。漲潮時,牠伸出像羽毛的腳抓東西吃,退潮時就把殼關緊。北海岸的石頭上常常看得到。' },
      { id: 'wave', s: 3, at: [12.2, 13.3, 1.25], t: '紅線和瘋狗浪', d: '海浪有時候會突然變得很大,衝到岸上,叫做瘋狗浪,好天氣也會出現。所以在野柳看風景,不可以跨過地上的紅線。你找到紅線了嗎?' },
      { id: 'tofu', s: 3, at: [22, 7, 2.0], t: '豆腐岩', d: '岩層裂出兩組交叉的裂縫,海水沿著裂縫慢慢沖,就把石頭切成一塊一塊,像切好的豆腐。數數看,你看到幾塊?' }
    ],
    eelSay: ['哇,海風好舒服!', '我們不跨過紅線,在這裡看就好。', '石頭好像會說故事!', '拖拖看畫面,後面還有山喔!']
  }
};
const PANO_STYLE = { book: '繪本感', real: '真實感' };
const panoStyle = () => S.panoStyle === 'real' ? 'real' : 'book';
const panoSeen = id => ((S.pano = S.pano || {})[id] = S.pano[id] || []);
/** 從站 p 看位置 q:回傳 [左右角, 上下角](度) */
const panoDir = (p, q) => { const x = q[0] - p[0], y = q[1] - p[1], z = q[2] - p[2]; return [Math.atan2(x, y) * 180 / Math.PI, Math.atan2(z, Math.hypot(x, y)) * 180 / Math.PI]; };

/** 景點頁的按鈕(adv2.js advBook 呼叫):有全景的景點才有 */
function panoBtn(bar, loc) {
  if (!PANO[loc.id]) return;
  bar.appendChild(btn('👀 環顧四周', 0, 0, () => panoView(loc), 'go')).dataset.k = 'pano';
  const b = bar.appendChild(btn(panoLab(), 0, 0, () => { panoSwap(); b.innerHTML = iconLabel(panoLab()); }, 'ok')); b.dataset.k = 'panostyle';
}
const panoLab = () => '🎨 樣板畫風:' + PANO_STYLE[panoStyle()];
function panoSwap() { S.panoStyle = panoStyle() === 'book' ? 'real' : 'book'; save(); }

/* ---------- WebGL ---------- */
const PANO_VS = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
const PANO_FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v;uniform vec2 rot,tan_;uniform float k;uniform sampler2D a,b;
void main(){vec3 d=vec3(v.x*tan_.x,1.,v.y*tan_.y);float c=cos(rot.y),s=sin(rot.y);d=vec3(d.x,d.y*c-d.z*s,d.y*s+d.z*c);
float u=atan(d.x,d.y)+rot.x;vec2 t=vec2(fract(u/6.2831853+.5),.5-atan(d.z,length(d.xy))/3.14159265);
gl_FragColor=vec4(mix(texture2D(a,t).rgb,texture2D(b,t).rgb,k),1.);}`;
/** 建好 WebGL;不行就回傳 null */
function panoGL(cv) {
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' }); if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, PANO_VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, PANO_FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), u = { rot: U('rot'), tan: U('tan_'), k: U('k') }; gl.uniform1i(U('a'), 0); gl.uniform1i(U('b'), 1);
  const max = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  return {
    gl,
    tex(im) {      // 圖比顯示卡能放的大:先縮小
      if (im.naturalWidth > max) { const c = document.createElement('canvas'); c.width = max; c.height = max / 2; c.getContext('2d').drawImage(im, 0, 0, max, max / 2); im = c; }
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
      for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
      return t;
    },
    draw(a, b, k, yaw, pitch, tx, ty) {
      gl.viewport(0, 0, cv.width, cv.height);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, a); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, b || a);
      gl.uniform2f(u.rot, yaw * Math.PI / 180, pitch * Math.PI / 180); gl.uniform2f(u.tan, tx, ty); gl.uniform1f(u.k, k); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  };
}

/* ---------- 畫面 ---------- */
let PANO_V = null;      // 現在開著的全景(測試用:tools/adv_test.js)
function panoView(loc) {
  const P = PANO[loc.id], W = 1024, H = 768; let s = P.start, st = panoStyle();
  const sc = screen('bg-game', `<div id="pv" style="position:absolute;inset:0;overflow:hidden;background:#bfe3f2;touch-action:none;cursor:grab">
      <canvas id="pcv" style="position:absolute;left:0;top:0;width:100%;height:100%"></canvas><div id="psp" style="position:absolute;inset:0"></div></div>
    <style>@keyframes pnr{0%,100%{transform:scale(1)}50%{transform:scale(1.14)}}
      #psp .ph{position:absolute;left:0;top:0;padding:0;border:0;background:none;cursor:pointer;will-change:transform;touch-action:none;font-family:inherit}
      #psp .ph>i{display:block;margin:auto;animation:pnr 2s ease-in-out infinite;font-style:normal}
      #psp .rg>i{width:46px;height:46px;border-radius:50%;box-sizing:border-box;border:6px solid #fff;background:rgba(255,196,60,.85);box-shadow:0 0 0 3px rgba(90,60,30,.55),0 2px 10px rgba(0,0,0,.35)}
      #psp .ph.ok>i{animation:none}#psp .rg.ok>i{background:rgba(120,190,110,.9)}
      #psp .lb{display:inline-block;margin-top:4px;padding:1px 12px;border-radius:14px;background:rgba(255,253,243,.92);color:#5a3f20;font-size:20px;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,.25)}
      #psp .sd{position:absolute;left:-25%;width:150%;bottom:3%}#psp .sh{position:absolute;left:-30%;right:-38%;bottom:2%;height:12%;border-radius:50%;background:rgba(60,40,20,.32);filter:blur(3px)}</style>
    <div class="say" id="ptt" style="left:50%;transform:translateX(-50%);top:12px;font-size:26px;padding:2px 24px;white-space:nowrap;z-index:6"></div>
    <div class="say" id="pct" style="right:16px;top:12px;font-size:22px;padding:2px 16px;white-space:nowrap;z-index:6"></div>`);
  const pv = sc.querySelector('#pv'), cv = sc.querySelector('#pcv'), sp = sc.querySelector('#psp'), seen = panoSeen(loc.id);
  let G = null; try { G = panoGL(cv); } catch (e) { G = null; }
  const V = PANO_V = { yaw: P.st[s].look[0], pitch: P.st[s].look[1], fov: 62, tex: {}, a: null, b: null, k: 0, flat: false, frames: 0, get s() { return s; }, get st() { return st; }, ready: false };
  let raf = 0, dirty = true, vx = 0, vy = 0, tw = null, dead = false, load = 0, slow = 0;
  const ty = () => Math.tan(V.fov * Math.PI / 360), tx = () => ty() * W / H;

  /* 場景裡的東西:箭頭、圈圈、朋友、兩隻鰻;每一格算一次在畫面上的位置 */
  let items = [];
  const add = (at, el, size) => { const [yw, pt] = panoDir(P.st[s].p, at); el.classList.add('ph'); sp.appendChild(el); items.push({ yw, pt, el, size }); return el; };
  const tap = (el, fn) => { el.onclick = e => { e.stopPropagation(); if (!moved) fn(); }; };
  function build() {
    sp.innerHTML = ''; items = [];
    const me = P.st[s].p, mk = h => { const b = document.createElement('button'); b.innerHTML = h; return b; };
    P.st[s].eel.forEach((q, i) => {
      const k = ['a', 'b'][i], d = Math.hypot(q[0] - me[0], q[1] - me[1]), e = S.eels && S.eels[k]; if (!e) return;
      const b = add(q, mk(`<span class="sh"></span><span style="position:relative;display:block;clip-path:inset(-20% -40% 21% -40%)">${eelSVG(k, e.outfit, 200)}</span><svg class="sd" viewBox="0 0 300 96"><path d="M8 78 Q40 20 104 14 Q150 4 200 16 Q262 26 292 78 Q240 94 150 94 Q56 94 8 78Z" fill="#e9cf9c" stroke="#a5814f" stroke-width="4"/><path d="M96 26 Q150 46 206 27 Q150 8 96 26Z" fill="#c9a870"/><path d="M40 72 Q90 58 130 70 M176 74 Q220 60 262 72" fill="none" stroke="#cfae78" stroke-width="4" stroke-linecap="round"/></svg>`), { w: 200, h: 360, m: .95 / d }); b.dataset.eel = k; b.setAttribute('aria-label', e.name);
      tap(b, () => { SND.pop(); const t = rand(P.eelSay); toast(e.name + ':' + t); say(t, voiceKeyFor(e.name)); });
    });
    P.st[s].go.forEach(n => {
      const q = P.st[n].p, dx = q[0] - me[0], dy = q[1] - me[1], L = Math.hypot(dx, dy), r = 2.7, z = me[2] - 1.45;
      const b = add([me[0] + dx / L * r, me[1] + dy / L * r, z], mk(`<i><svg width="120" height="84" viewBox="0 0 120 84"><path d="M60 6 L112 50 L82 50 L88 78 L32 78 L38 50 L8 50 Z" fill="#fffdf3" stroke="#8a5a1a" stroke-width="6" stroke-linejoin="round"/></svg></i><span class="lb">${zh('去看' + P.st[n].t)}</span>`)); b.dataset.go = n;
      tap(b, () => walk(n));
    });
    P.hot.filter(h => h.s === s).forEach(h => {
      const pic = h.f && FRIENDS[h.f] ? `<i>${face(h.f, 84)}</i>` : '<i></i>', b = add(h.at, mk(pic + `<span class="lb">${zh(h.t)}</span>`)); b.dataset.hot = h.id;
      if (!h.f || !FRIENDS[h.f]) b.classList.add('rg'); if (seen.includes(h.id)) b.classList.add('ok');
      tap(b, () => info(h, b));
    });
    sc.querySelector('#ptt').innerHTML = zh(P.name + '·' + P.st[s].t); count(); dirty = true;
  }
  const count = () => { sc.querySelector('#pct').innerHTML = zh('找到 ' + seen.length + ' / ' + P.hot.length); };
  function info(h, b) {
    SND.ok(); const nw = !seen.includes(h.id); if (nw) { seen.push(h.id); save(); }
    b.classList.add('ok'); count();
    overlay(h.t, `<div style="font-size:28px;line-height:1.7">${h.f && FRIENDS[h.f] ? `<div style="float:left;margin:0 18px 6px 0">${face(h.f, 130)}</div>` : ''}${zh(h.d)}</div>`, () => { stopVoice(); if (nw && seen.length === P.hot.length) { toast('太厲害了!野柳的小秘密全部找到了!', 3200); say('太厲害了!野柳的小秘密全部找到了!', 'guide'); } });
    say(h.d, 'guide');
  }

  /* 換圖:先載好再淡入,載不到就換成平面風景圖 */
  function show(then) {
    const key = s + st, id = ++load, use = () => {
      clearTimeout(slow); if (dead || id !== load) return;
      const t = V.tex[key]; delete V.tex[key]; V.tex[key] = t;      // 排到最後面:最近用過
      then && then();      // 淡入到一半又按回來:倒著淡回去
      if (!V.a) { V.a = V.tex[key]; V.k = 0; } else if (V.a === V.tex[key]) { if (V.b) { V.a = V.b; V.b = V.tex[key]; V.k = 1 - V.k; } } else if (V.b !== V.tex[key]) { V.b = V.tex[key]; V.k = .001; }
      V.ready = true; dirty = true; wake();
    };
    clearTimeout(slow); if (V.tex[key]) return use();
    slow = setTimeout(() => { if (!dead && !V.flat && id === load) toast('風景正在下載,等一下下喔!', 1800); }, 700);
    const im = new Image(); im.decoding = 'async';
    im.onload = () => { if (dead || V.flat) return; try { V.tex[key] = G.tex(im); } catch (e) { return flat(); } use(); };
    im.onerror = () => { if (!dead && id === load) flat(); };
    im.src = P.pics({ k: s, st });
  }
  function walk(n) {
    if (!P.st[n] || n === s) return; SND.pop(); const from = P.st[s].p; s = n;
    const [yw] = panoDir(from, P.st[n].p);
    show(() => { V.yaw = Math.abs(((yw - P.st[n].look[0] + 540) % 360) - 180) < 75 ? yw : P.st[n].look[0]; V.pitch = P.st[n].look[1]; vx = vy = 0; build(); });
    say('走,去看' + P.st[n].t + '!', 'guide');
  }
  function flat() {      // 備案:平面的景點風景圖,介紹排成一列按鈕
    if (V.flat || dead) return; V.flat = true; V.ready = true; clearTimeout(slow); items = []; cancelAnimationFrame(raf); raf = 0; cv.remove(); sty.remove();
    pv.style.cursor = 'default'; pv.style.touchAction = 'auto';
    pv.innerHTML = `<div style="position:absolute;left:0;right:0;top:84px;text-align:center;font-size:200px;line-height:1.2">${cardPic(loc, 360)}</div><div id="pfl" style="position:absolute;left:30px;right:30px;top:470px;display:flex;flex-wrap:wrap;gap:12px;justify-content:center"></div>`;
    P.hot.forEach(h => { const b = btn(h.t, 0, 0, () => info(h, b)); b.style.position = 'static'; b.dataset.hot = h.id; pv.querySelector('#pfl').appendChild(b); });
    sc.querySelector('#ptt').innerHTML = zh(loc.n); count();
  }

  /* 畫:有動才畫,停下來就不耗電 */
  function place() {
    const y0 = V.pitch * Math.PI / 180, c = Math.cos(y0), n = Math.sin(y0), f = H / 2 / ty();
    for (const it of items) {
      const a = (it.yw - V.yaw) * Math.PI / 180, p = it.pt * Math.PI / 180, X = Math.sin(a) * Math.cos(p), Y = Math.cos(a) * Math.cos(p), Z = Math.sin(p), d = Y * c + Z * n, u = Z * c - Y * n;
      if (d < .12 || Math.abs(X / d) > tx() * 1.5) { if (it.on !== 0) { it.el.style.visibility = 'hidden'; it.on = 0; } continue; }
      const x = W / 2 + X / d * f, y = H / 2 - u / d * f;
      if (it.size) { const k = it.size.m * f / it.size.h / Math.max(.6, d); it.el.style.transformOrigin = '0 0'; it.el.style.transform = `translate(${(x - it.size.w * k / 2).toFixed(1)}px,${(y - it.size.h * .9 * k).toFixed(1)}px) scale(${k.toFixed(3)})`; }
      else it.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;
      if (it.on !== 1) { it.el.style.visibility = 'visible'; it.on = 1; }
    }
  }
  function size() { const r = cv.getBoundingClientRect(), k = Math.min(window.devicePixelRatio || 1, 2) , w = Math.min(1600, Math.round(r.width * k)) || W, h = Math.round(w * H / W); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; dirty = true; } }
  let last = 0;
  function frame(t) {
    raf = 0; if (dead || V.flat || !sc.isConnected) return; const dt = Math.min(50, t - (last || t)); last = t;
    if (!drag.size && (Math.abs(vx) > .002 || Math.abs(vy) > .002)) { turn(vx * dt, vy * dt); const q = Math.pow(.994, dt); vx *= q; vy *= q; }
    if (V.spin) turn(V.spin * dt, 0);
    if (V.b) { V.k = Math.min(1, V.k + dt / 450); dirty = true; if (V.k >= 1) { V.a = V.b; V.b = null; V.k = 0; tidy(); } }
    if (dirty && V.a) { dirty = false; size(); G.draw(V.a, V.b, V.k, V.yaw, V.pitch, tx(), ty()); place(); V.frames++; }
    if (dirty || V.b || V.spin || drag.size || Math.abs(vx) > .002 || Math.abs(vy) > .002) wake(); else last = 0;
  }
  /** 顯示卡最多留 3 張圖(一張約 18 MB),再多就丟掉最久沒用的 */
  function tidy() { const k = Object.keys(V.tex).filter(k => V.tex[k] !== V.a); while (k.length > 2) { const x = k.shift(); G.gl.deleteTexture(V.tex[x]); delete V.tex[x]; } }
  function wake() { if (!raf && !dead && !V.flat) raf = requestAnimationFrame(frame); }
  function turn(a, b) { V.yaw = ((V.yaw + a + 540) % 360 + 360) % 360 - 180; V.pitch = Math.max(-70, Math.min(70, V.pitch + b)); dirty = true; }
  function zoom(k) { V.fov = Math.max(38, Math.min(80, V.fov * k)); dirty = true; wake(); }
  V.turn = (a, b) => { turn(a, b); wake(); }; V.wake = wake; V.items = () => items;

  /* 手指:一指拖曳、兩指縮放;移動超過 8 像素就不算點 */
  const drag = new Map(); let moved = false, sx = 0, sy = 0, lt = 0;
  pv.addEventListener('pointerdown', e => { if (V.flat) return; if (!drag.size) { moved = false; sx = e.clientX; sy = e.clientY; } drag.set(e.pointerId, [e.clientX, e.clientY]); vx = vy = 0; lt = e.timeStamp; pv.style.cursor = 'grabbing'; wake(); });
  const mv = e => {
    const p = drag.get(e.pointerId); if (!p || V.flat) return; const k = V.fov / pv.getBoundingClientRect().height, dx = e.clientX - p[0], dy = e.clientY - p[1];
    if (drag.size === 2) { const o = [...drag.entries()].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(p[0] - o[0], p[1] - o[1]), d1 = Math.hypot(e.clientX - o[0], e.clientY - o[1]); moved = true; if (d0 > 20 && d1 > 20) zoom(d0 / d1); }
    else { if (Math.hypot(e.clientX - sx, e.clientY - sy) > 8) moved = true; if (moved) { turn(-dx * k, dy * k); const dt = Math.max(8, e.timeStamp - lt); vx = .7 * -dx * k / dt + .3 * vx; vy = .7 * dy * k / dt + .3 * vy; hide(); } }
    lt = e.timeStamp; p[0] = e.clientX; p[1] = e.clientY; wake();
  };
  const up = e => { if (!drag.delete(e.pointerId)) return; if (e.timeStamp - lt > 80 || drag.size) vx = vy = 0; if (!drag.size) setTimeout(() => { if (!drag.size) moved = false; }, 350); pv.style.cursor = 'grab'; wake(); };
  const key = e => { const k = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key]; if (k && !V.flat && !stage.querySelector('.overlay')) { V.turn(...k); e.preventDefault(); } };
  const rs = () => { dirty = true; wake(); };
  window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up); window.addEventListener('keydown', key); window.addEventListener('resize', rs);
  pv.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.06 : .94); }, { passive: false });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!dead) flat(); });

  const tip = document.createElement('div'); tip.className = 'say'; tip.style.cssText = 'left:50%;transform:translateX(-50%);top:600px;font-size:24px;padding:4px 24px;white-space:nowrap;z-index:6;pointer-events:none;transition:opacity .5s'; tip.innerHTML = zh('用手指拖一拖,看看四周'); sc.appendChild(tip);
  const hide = () => { tip.style.opacity = 0; };
  const bar = document.createElement('div'); bar.className = 'advbar'; bar.style.justifyContent = 'space-between'; sc.appendChild(bar);
  bar.appendChild(btn('🧭 回景點', 0, 0, () => advMenu(loc), 'go'));
  const sty = bar.appendChild(btn(panoLab(), 0, 0, () => { panoSwap(); st = panoStyle(); sty.innerHTML = iconLabel(panoLab()); show(); }, 'ok')); sty.dataset.k = 'panostyle';
  cleanup = () => {      // 離開:停下來、還記憶體
    if (dead) return; dead = true; clearTimeout(slow); cancelAnimationFrame(raf); if (PANO_V === V) PANO_V = null;
    window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); window.removeEventListener('keydown', key); window.removeEventListener('resize', rs);
    if (G) { Object.values(V.tex).forEach(t => G.gl.deleteTexture(t)); const x = G.gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); }
  };
  if (!G) flat(); else { build(); show(); }
  say('用手指拖一拖,看看四周。發亮的圈圈,點一下有小知識喔!', 'guide');
  setTimeout(hide, 6000);
}
