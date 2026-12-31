'use strict';
/* ===== 史萊姆、人造雪的畫面和手勢(規則在 goo.js)。從「動手做」的目錄打開 ===== */
(() => {
  const { FLOOR, CUP, TRAY } = GOO, Y0 = 64, CH = 584, K = '#4a3826', DECO_LIFT = 40;
  const C3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  /* ---------- 史萊姆的光澤:先把粒子疊成一張厚度圖,再算亮面和陰影 ---------- */
  let GLC = null;      // 整頁共用一個 WebGL 環境,不要每次重建(看 hole3d.js 的 glCanvas)
  const VS = 'attribute vec4 a;attribute vec4 c;uniform vec2 z;varying vec4 v;void main(){gl_Position=vec4(a.x/512.-1.,1.-(a.y-64.)/292.,0,1);gl_PointSize=a.z*2.*z.x;v=c;}';
  const F1 = 'precision mediump float;varying vec4 v;uniform float w;void main(){vec2 p=gl_PointCoord*2.-1.;float k=max(0.,1.-dot(p,p));k*=k*w;gl_FragColor=vec4(v.rgb*k,k);}';
  const V2 = 'attribute vec4 a;varying vec2 u;void main(){u=a.xy*.5+.5;gl_Position=vec4(a.xy,0,1);}';
  const F2 = `precision highp float;varying vec2 u;uniform sampler2D t;uniform float w;
float f(vec2 p){return texture2D(t,p).a/w;}float h(vec2 p){return sqrt(min(f(p),5.));}
void main(){vec2 e=vec2(1./1024.,1./584.);vec4 q=texture2D(t,u);float d=q.a/w,m=smoothstep(.42,.6,d);
float sh=smoothstep(.3,1.2,f(u+vec2(-7.,11.)*e))*.2;
vec3 c=q.rgb/max(q.a,.0001);vec2 g=vec2(h(u+vec2(4.,0)*e)-h(u-vec2(4.,0)*e),h(u+vec2(0,4.)*e)-h(u-vec2(0,4.)*e));
vec3 n=normalize(vec3(-g*1.5,.55));vec3 l=normalize(vec3(-.45,.75,.6));float df=max(0.,dot(n,l)),sp=pow(max(0.,dot(reflect(-l,n),vec3(0,0,1))),34.),s2=pow(max(0.,dot(reflect(-normalize(vec3(.6,.35,.6)),n),vec3(0,0,1))),20.);
float rim=1.-smoothstep(.5,1.7,d);vec3 o=c*(.62+.5*df)*(1.-.34*rim)+c*c*.12+vec3(1.)*(sp*.85+s2*.22);
float A=mix(sh,1.,m);gl_FragColor=vec4(mix(vec3(.2,.13,.08)*sh,o,m),A);}`;
  const F3 = `precision mediump float;varying vec4 v;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);
if(v.a>1.5){float k=max(0.,1.-r)*.4+max(0.,1.-9.*min(abs(p.x),abs(p.y))-r*.9);k=min(1.,k*(v.a-1.));gl_FragColor=vec4(mix(v.rgb,vec3(1.),.5)*k,k*.6);return;}
float m=1.-smoothstep(.86,1.,r);float s=max(0.,1.-length(p-vec2(-.3,-.35))*2.2);gl_FragColor=vec4((v.rgb*(1.05-.35*r)+s*.8)*m,m)*v.a;}`;
  function slimeView() {
    if (!GLC || GLC.getContext('webgl').isContextLost()) { GLC = document.createElement('canvas'); GLC.className = 'gu-c'; }
    const gl = GLC.getContext('webgl', { alpha: true, premultipliedAlpha: true }); if (!gl) { GLC = null; return null; }
    if (GLC.V) return GLC.V;
    const prog = (v, f) => { const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); }); gl.bindAttribLocation(p, 0, 'a'); gl.bindAttribLocation(p, 1, 'c'); gl.linkProgram(p); return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null; };
    const p1 = prog(VS, F1), p2 = prog(V2, F2), p3 = prog(VS, F3); if (!p1 || !p2 || !p3) return null;
    const q = Math.min(2, (window.devicePixelRatio || 1) * SC), W = GLC.width = Math.round(1024 * q), Hh = GLC.height = Math.round(CH * q), hf = gl.getExtension('OES_texture_half_float'); gl.getExtension('OES_texture_half_float_linear'); gl.getExtension('EXT_color_buffer_half_float');
    const tex = gl.createTexture(), fb = gl.createFramebuffer(), tw = 768, th = 438; let w = .16;
    const make = ty => { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, tw, th, 0, gl.RGBA, ty, null); [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)); [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); return gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; };
    if (hf && gl.getExtension('OES_texture_half_float_linear') && make(hf.HALF_FLOAT_OES)) w = 1; else make(gl.UNSIGNED_BYTE);
    const buf = gl.createBuffer(), quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 0, 3, -1, 0, 0, -1, 3, 0, 0]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0);
    const pts = (p, a, z) => { gl.useProgram(p); gl.uniform2f(gl.getUniformLocation(p, 'z'), z, 0); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16); gl.drawArrays(gl.POINTS, 0, a.length / 8); };
    return GLC.V = { cv: GLC, draw(s, t) {
      if (gl.isContextLost()) return; const a = [], b = [];
      for (const p of s.P) a.push(p.x, p.y, 25, 0, ...p.c, 1);
      for (const { a: p, b: r } of s.S.values()) { const d = Math.hypot(p.x - r.x, p.y - r.y); if (d > 24) { const n = Math.ceil(d / 9), rad = Math.max(9, 24 - (d - 24) * .3); for (let i = 1; i < n; i++) a.push(p.x + (r.x - p.x) * i / n, p.y + (r.y - p.y) * i / n, rad, 0, ...p.c, 1); } }      // 細絲
      s.P.forEach((p, i) => { if (p.deco === 1) b.push(p.x, p.y, 8 + 3 * Math.sin(t * 5 + i), 0, ...p.dc, 1.35 + .65 * Math.sin(t * 7 + i * 2.4)); else if (p.deco === 2) b.push(p.x, p.y, 8, 0, ...p.dc, 1); });
      s.drops.forEach(d => b.push(d.x, d.y, d.k === 'glit' ? 6 : 7, 0, ...d.c, 1));
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, tw, th); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(p1); gl.uniform1f(gl.getUniformLocation(p1, 'w'), w); if (a.length) pts(p1, a, tw / 1024);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, Hh); gl.clear(gl.COLOR_BUFFER_BIT); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(p2); gl.uniform1f(gl.getUniformLocation(p2, 'w'), w); gl.bindTexture(gl.TEXTURE_2D, tex); gl.disableVertexAttribArray(1); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); if (b.length) pts(p3, b, W / 1024);
    } };
  }
  const flat = () => { const cv = document.createElement('canvas'); cv.className = 'gu-c'; cv.width = 1024; cv.height = CH; const g = cv.getContext('2d'); return { cv, g }; };
  function slimeFlat() {
    const { cv, g } = flat();
    const dot = (x, y, r, c) => {
      g.fillStyle = `rgb(${c.map(v => v * 255 | 0)})`;
      g.beginPath(); g.arc(x, y - Y0, r, 0, 7); g.fill();
    };
    return { cv, draw(s) {
      g.clearRect(0, 0, 1024, CH);
      for (const p of s.P) dot(p.x, p.y, 13, p.c);
      for (const p of s.P) if (p.deco) dot(p.x, p.y, 6, p.dc);
      for (const d of s.drops) dot(d.x, d.y, 5, d.c);
    } };
  }

  /* ---------- 雪 ---------- */
  const DECO = {
    eye: g => { g.fillStyle = '#2c2420'; [-15, 15].forEach(x => { g.beginPath(); g.arc(x, 0, 7, 0, 7); g.fill(); }); g.fillStyle = '#fff'; [-17, 13].forEach(x => { g.beginPath(); g.arc(x, -2, 2.4, 0, 7); g.fill(); }); },
    carrot: g => { g.beginPath(); g.moveTo(-6, -8); g.quadraticCurveTo(20, -8, 40, 4); g.quadraticCurveTo(18, 12, -6, 8); g.quadraticCurveTo(-12, 0, -6, -8); g.fillStyle = '#f58b34'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(8, -6); g.lineTo(10, 1); g.moveTo(20, 9); g.lineTo(19, 3); g.lineWidth = 2; g.stroke(); },
    hat: g => { g.fillStyle = '#4b5da8'; g.beginPath(); g.roundRect ? g.roundRect(-26, -46, 52, 46, 8) : g.rect(-26, -46, 52, 46); g.fill(); g.stroke(); g.fillStyle = '#ffd35c'; g.fillRect(-25, -16, 50, 10); g.fillStyle = '#4b5da8'; g.beginPath(); g.ellipse(0, 0, 44, 8, 0, 0, 7); g.fill(); g.stroke(); },
    scarf: g => { g.fillStyle = '#e2574c'; g.beginPath(); g.ellipse(0, 0, 46, 11, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(20, 4); g.lineTo(38, 44); g.lineTo(20, 48); g.lineTo(8, 8); g.closePath(); g.fill(); g.stroke(); },
    arm: g => { g.lineWidth = 7; g.beginPath(); g.moveTo(-34, 6); g.lineTo(34, -8); g.moveTo(14, -4); g.lineTo(28, -26); g.moveTo(-14, 2); g.lineTo(-28, -18); g.strokeStyle = '#7a5230'; g.stroke(); }
  };
  const hatScale = b => Math.max(.44, Math.min(1.5, b.R / 40));
  const deco = (g, k, x, y, scale = 1) => { g.save(); g.translate(x, y); g.scale(scale, scale); g.strokeStyle = K; g.lineWidth = 3; g.lineJoin = g.lineCap = 'round'; DECO[k](g); g.restore(); };
  function snowView() {
    const { cv, g } = flat(), q = Math.min(2, (window.devicePixelRatio || 1) * SC); cv.width = 1024 * q; cv.height = CH * q;
    const spr = [0, 1, 2, 3].map(v => { const c = document.createElement('canvas'); c.width = c.height = 48; const k = c.getContext('2d'); for (let i = 0; i < 7; i++) { const a = i * .9 + v, d = i ? 9 : 0, r = k.createRadialGradient(24 + Math.cos(a) * d - 3, 24 + Math.sin(a) * d - 4, 1, 24 + Math.cos(a) * d, 24 + Math.sin(a) * d, 13); r.addColorStop(0, '#fff'); r.addColorStop(.7, '#f6fbff'); r.addColorStop(1, 'rgba(226,240,252,0)'); k.fillStyle = r; k.fillRect(0, 0, 48, 48); } return c; });
    const eel = new Image(), eel2 = new Image(); eel.src = eelSrc('eel_' + (T.eel || 'a')); eel2.src = eelSrc('eel_' + (T.eel || 'a') + '_happy');
    return { cv, draw(s, t, hop) {
      g.setTransform(q, 0, 0, q, 0, -Y0 * q); g.clearRect(0, Y0, 1024, CH); const im = hop > 0 && eel2.naturalWidth ? eel2 : eel; if (im.naturalWidth) { const h = 150, w = h * im.naturalWidth / im.naturalHeight; g.drawImage(im, 950 - w / 2, FLOOR - h + 6 - Math.abs(Math.sin(hop * 9)) * 26 * (hop > 0), w, h); }
      if (s.cup) { g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(CUP.x - CUP.w / 2, CUP.y, CUP.w, FLOOR - CUP.y); }
      if (s.wet > 6) { const h = Math.min(46, s.wet / 7); g.fillStyle = 'rgba(120,190,232,.6)'; g.fillRect(14, FLOOR - h, 996, h); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(14, FLOOR - h, 996, 3); }
      g.fillStyle = '#b9d4ea'; g.beginPath(); for (const p of s.P) if (p.w > .15) { const r = p.r * 1.32; g.moveTo(p.x + 1 + r, p.y + 3); g.arc(p.x + 1, p.y + 3, r, 0, 7); } g.fill();      // 底下的陰影讓雪堆有層次
      for (const p of s.P) { if (p.w <= .15) { g.fillStyle = p.z > .5 ? '#efe9dc' : '#ddd5c4'; g.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2); } else { const r = p.r * 1.75; g.globalAlpha = p.s ? .35 : 1; g.drawImage(spr[p.z * 4 | 0], p.x - r, p.y - r, r * 2, r * 2); g.globalAlpha = 1; } }
      for (const b of s.B) { const r = b.R; g.fillStyle = '#a9c8e2'; g.beginPath(); g.arc(b.x + 1, b.y + 2, r + 1.5, 0, 7); g.fill(); const k = g.createRadialGradient(b.x - r * .35, b.y - r * .4, r * .1, b.x, b.y, r); k.addColorStop(0, '#fff'); k.addColorStop(.65, '#f3f9ff'); k.addColorStop(1, '#c9e0f3'); g.fillStyle = k; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fill();
        g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.globalAlpha = .8; const n = Math.min(26, b.n / 4 | 0); for (let i = 0; i < n; i++) { const a = i * 2.4, d = Math.sqrt(i / n) * (r - 6), z = 9 + i % 3 * 3; g.drawImage(spr[i % 4], Math.cos(a) * d - z, Math.sin(a) * d - z, z * 2, z * 2); } g.globalAlpha = 1; g.restore(); }
      for (const b of s.B) b.deco.forEach(d => {
        if (d.k === 'hat') deco(g, d.k, b.x, b.y - b.R, hatScale(b));
        else deco(g, d.k, b.x + d.dx, b.y + d.dy);
      });
      s.D.forEach(d => deco(g, d.k, d.x, d.y));
      for (const d of s.W) { g.fillStyle = d.k === 's' ? '#fff' : '#6db8e4'; if (d.k === 's') { g.fillRect(d.x - 3, d.y - 3, 6, 6); g.strokeStyle = '#b0a898'; g.lineWidth = 1; g.strokeRect(d.x - 3, d.y - 3, 6, 6); } else { g.beginPath(); g.ellipse(d.x, d.y, 4.5, 8, 0, 0, 7); g.fill(); } }
      if (s.cup) { const a = CUP.x - CUP.w / 2, b = CUP.x + CUP.w / 2; g.strokeStyle = K; g.lineWidth = 5; g.lineJoin = 'round'; g.beginPath(); g.moveTo(a, CUP.y); g.lineTo(a + 4, FLOOR - 3); g.lineTo(b - 4, FLOOR - 3); g.lineTo(b, CUP.y); g.stroke(); g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 7; g.beginPath(); g.moveTo(a + 16, CUP.y + 16); g.lineTo(a + 18, FLOOR - 40); g.stroke(); }
    } };
  }

  /* ---------- 兩個玩具 ---------- */
  const TINT = ['#ff5a7a', '#ffd23f', '#54d1a0', '#5aa8ff', '#c58bff'].map(C3), any = () => TINT[Math.random() * 5 | 0];
  const TOY = {
    slime: {
      n: '史萊姆', safe: '真的要做，請找大人一起。硼砂不能吃、別碰眼睛，做完洗手。', tip: '滴一點硼砂水揉一揉。試試紅色加白色，能揉出粉紅色！',
      make: () => { const s = new GOO.Slime(); for (let i = 0; i < 240; i++) s.add(TRAY.a + 20 + Math.random() * (TRAY.b - TRAY.a - 40), FLOOR - 80 + Math.random() * 70); for (let i = 0; i < 40; i++) s.step(); s.ev = []; return s; }, view: () => slimeView() || slimeFlat(),
      items: [
        { k: 'glue', n: '膠水', shape: 'glue', c: '#ffffff', every: 1, pour: (s, x, y) => s.add(x, y) },
        { k: 'act', n: '硼砂水', shape: 'pipette', c: '#bde0f0', every: 6, pour: (s, x, y) => s.drop('act', x, y, C3('#bde0f0')) },
        ...[['red', '紅色', '#f0385a'], ['yel', '黃色', '#ffc81e'], ['blu', '藍色', '#2f7fe8'], ['white', '白色', '#ffffff']].map(([k, n, c], i) => ({ k, n, shape: 'dropper', c, every: 8, pour: (s, x, y) => s.drop('ink', x, y, C3(c), i) })),
        { k: 'glit', n: '亮粉', shape: 'shaker', c: '#ffe58a', solid: 1, every: 3, pour: (s, x, y) => s.drop('glit', x + Math.random() * 40 - 20, y, any()) },
        { k: 'bead', n: '珠珠', shape: 'beads', c: '#ff9fc0', solid: 1, every: 7, pour: (s, x, y) => s.drop('bead', x + Math.random() * 30 - 15, y, any()) }],
      notes: { net: '硼砂水把膠水裡長長的分子接起來，變成一張網子，水水的膠水就變成一團了。', long: '慢慢拉，它會一邊流動一邊變長。', snap: '拉太快，它來不及流動，一下就斷了。', hard: '硼砂水太多，變得硬硬的，一拉就斷。再加膠水揉一揉，可以救回來。', mix: '顏色要揉一揉，才會慢慢混在一起。' },
      see(s, ev, say) { const r = s.ratio, held = [...s.F.values()].some(f => f.g.length); if (r > .5) say('net'); if (r > 1.9) say('hard'); if (r > .3 && r < 1.7 && ev.has('snap') && held) say('snap'); if (s.len >= 20 && r > .3) say('long'); if (ev.has('mix')) say('mix'); }
    },
    snow: {
      n: '人造雪', safe: '真的要做，請找大人一起。人造雪不能吃，粉別碰到眼睛。', tip: '杯子裡有吸水粉。抓起水壺，倒下去看看！',
      make: () => { const s = new GOO.Snow(); for (let i = 0; i < 230; i++) { s.add(CUP.x + Math.random() * 120 - 60, FLOOR - 14 - Math.random() * 70); } for (let i = 0; i < 60; i++) s.step(); s.ev = []; return s; }, view: snowView,
      items: [
        { k: 'p', n: '吸水粉', shape: 'jar', c: '#f4efe2', solid: 1, every: 1, pour: (s, x, y) => s.add(x, y) },
        { k: 'w', n: '水', shape: 'jug', c: '#bfe3f7', every: 1, pour: (s, x, y) => s.water(x, y) },
        { k: 's', n: '鹽', shape: 'shaker', c: '#ffffff', solid: 1, every: 3, pour: (s, x, y) => s.salt(x, y) },
        ...[['eye', '眼睛'], ['carrot', '紅蘿蔔'], ['hat', '帽子'], ['scarf', '圍巾'], ['arm', '樹枝']].map(([k, n]) => ({ k, n, deco: 1 }))],
      notes: { grow: '這種粉很會吸水。一顆小小的粉吸飽水，會脹成一大朵。', dry: '太乾了，還是一顆一顆的粉，捏不起來。加點水。', ball: '抓一把可以捏成雪球，拿著滾過雪會越滾越大。', burst: '用力丟，雪球就炸開了。', salt: '撒鹽，雪會把水吐出來，縮回去變成一灘水。', wet: '水太多，粉吸不下了，雪變得水水的。' },
      see(s, ev, say) { if (ev.has('grow')) say('grow'); if (ev.has('dry')) say('dry'); if (ev.has('roll')) say('ball'); if (ev.has('burst') && !ev.has('mush')) say('burst'); if (ev.has('melt') && s.wet > 4) say('salt'); if (s.wet > 60 && !ev.has('melt') && !s.salted) say('wet'); if (ev.has('melt')) s.salted = 1; }
    }
  };
  const HEAR = { squish: () => noise(.07, 0, .05, 260 + Math.random() * 260), snap: () => { tone(260, .09, 'triangle', 0, .16, 80); noise(.05, 0, .1, 1800); }, grow: () => noise(.05, 0, .05, 4200 + Math.random() * 2500), burst: () => { noise(.28, 0, .2, 900); tone(140, .15, 'sine', 0, .14, 60); }, roll: () => noise(.07, 0, .06, 2300), stick: () => tone(200, .1, 'sine', 0, .16, 120), land: () => tone(120, .12, 'sine', 0, .16, 70), melt: () => noise(.12, 0, .05, 6000) }, GAP = { squish: .1, snap: .18, grow: .045, roll: .09, melt: .12 };
  const decoArt = {};
  const decoOrigin = k => [k === 'carrot' ? 34 : 50, k === 'hat' ? 72 : k === 'scarf' ? 32 : 50];
  const decoImg = k => {
    if (!decoArt[k]) {
      const c = document.createElement('canvas'); c.width = 200; c.height = 200;
      const g = c.getContext('2d'); g.scale(2, 2); deco(g, k, ...decoOrigin(k));
      decoArt[k] = `<img src="${c.toDataURL()}" width="100" height="100" alt="" draggable="false">`;
    }
    return decoArt[k];
  };

  let U = null;
  function open(sc, id) {
    const D = TOY[id], view = D.view(), me = U = { id, sim: D.make(), view, best: 0, hop: 0, held: null, t: 0 }; sc.classList.add('gu'); T.make.goo = T.make.goo || {};
    sc.innerHTML = `<div class="lb-head"><button class="lb-b lb-list">${zh('目錄')}</button><b>${zh(D.n)}</b><div class="lb-extra">${id === 'snow' ? `<button class="lb-b gu-cup">${zh('拿走杯子')}</button>` : ''}<button class="lb-b lb-again">${zh('重新來')}</button><button class="lb-b lb-book">${zh('發現')}</button></div></div>
      <div class="gu-play"></div>${id === 'slime' ? `<svg class="gu-tray" viewBox="0 0 1024 768"><path d="M${TRAY.a - 14} ${FLOOR - TRAY.h - 6} Q${TRAY.a - 4} ${FLOOR - TRAY.h - 8} ${TRAY.a} ${FLOOR - TRAY.h + 8} L${TRAY.a + 4} ${FLOOR} H${TRAY.b - 4} L${TRAY.b} ${FLOOR - TRAY.h + 8} Q${TRAY.b + 4} ${FLOOR - TRAY.h - 8} ${TRAY.b + 14} ${FLOOR - TRAY.h - 6}" fill="none" stroke="${K}" stroke-width="11" stroke-linecap="round"/><path d="M${TRAY.a - 14} ${FLOOR - TRAY.h - 6} Q${TRAY.a - 4} ${FLOOR - TRAY.h - 8} ${TRAY.a} ${FLOOR - TRAY.h + 8} L${TRAY.a + 4} ${FLOOR} H${TRAY.b - 4} L${TRAY.b} ${FLOOR - TRAY.h + 8} Q${TRAY.b + 4} ${FLOOR - TRAY.h - 8} ${TRAY.b + 14} ${FLOOR - TRAY.h - 6}" fill="none" stroke="#8fc4e0" stroke-width="5" stroke-linecap="round"/></svg>` : ''}<div class="gu-len"></div><div class="gu-tip">${zh(D.tip)}</div><div class="gu-shelf">${D.items.map(g => `<button class="gu-it" data-k="${g.k}"><span>${g.deco ? decoImg(g.k) : LABART.itemSvg(g, {}, 76, 95)}</span><b>${zh(g.n)}</b></button>`).join('')}</div><div class="gu-hold"></div><div class="lb-safe">${zh(D.safe)}</div>`;
    const play = $('.gu-play', sc), hold = $('.gu-hold', sc), len = $('.gu-len', sc), tip = $('.gu-tip', sc); play.appendChild(view.cv);
    tap($('.lb-list', sc), () => { SND.pop(); go('make'); }); tap($('.lb-again', sc), () => { SND.soft(); me.sim = D.make(); me.best = 0; me.full = 0; me.tipT = 0; tip.classList.remove('new'); tip.innerHTML = zh(D.tip); const c = $('.gu-cup', sc); if (c) c.style.display = ''; });
    const cup = $('.gu-cup', sc); if (cup) tap(cup, () => { SND.pull(); me.sim.cup = false; cup.style.display = 'none'; });
    tap($('.lb-book', sc), () => { SND.pop(); win({ t: D.n + '的發現', w: 860, h: 600, cls: 'lb-note', html: `<div class="scroll">${Object.entries(D.notes).map(([k, t]) => `<div class="lb-found ${T.make.goo[id + k] ? '' : 'no'}">${zh(T.make.goo[id + k] ? t : '？？？')}</div>`).join('')}</div>` }); });
    const say = k => { const key = id + k; if (T.make.goo[key]) return; T.make.goo[key] = 1; T.make.done[id] = 1; save(); SND.bell(); tip.innerHTML = zh(D.notes[k]); tip.classList.add('new'); me.tipT = 7; };
    // 手指直接玩,每根手指各抓各的
    const F = play; F.style.touchAction = 'none'; const [dn, mv, up] = ['down', 'move', 'up'];
    F.addEventListener('pointerdown', e => { e.preventDefault(); const [x, y] = xy(e); try { F.setPointerCapture(e.pointerId); } catch (_) { } const r = me.sim[dn](e.pointerId, x, y); if (r) { SND.rub(); if (r === 'dry') me.sim.ev.push('dry'); } });
    F.addEventListener('pointermove', e => { const [x, y] = xy(e); me.sim[mv](e.pointerId, x, y); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => F.addEventListener(n, e => me.sim[up](e.pointerId)));
    // 架子上的東西:拿到桌面上方就開始倒,拿開就停;點一下倒一小份
    const over = (x, y) => x > 10 && x < 1014 && y > 90 && y < FLOOR + 26;
    $$('.gu-it', sc).forEach((b, i) => { const g = D.items[i]; drag(b, {
      down(x, y) {
        if (me.held) return false;
        SND.pop(); b.classList.add('gone');
        hold.innerHTML = g.deco ? decoImg(g.k) : LABART.itemSvg(g, {}, 88, 110);
        me.held = { g, x, y, n: 0, t: 0, art: hold.firstElementChild };
      },
      move(x, y) { Object.assign(me.held, { x, y }); },
      up(x, y, moved, ev) {
        const h = me.held;
        me.held = null; b.classList.remove('gone'); hold.replaceChildren();
        if (ev.type !== 'pointerup') return;
        if (over(x, y)) {
          if (g.deco) me.sim.deco(g.k, x, y - DECO_LIFT);
          else if (!h.n) g.pour(me.sim, x, y - 48);
        } else if (moved < 14 && !g.deco) {
          const tx = id === 'snow' ? CUP.x : 512;
          for (let k = 0; k < (g.every === 1 ? 14 : 3); k++) g.pour(me.sim, tx + Math.random() * 30 - 15, 330 - k * 14);
        }
      }
    }); });
    const last = {}; let acc = 0;
    const frame = dt => {
      if (U !== me) return; me.t += dt; acc = Math.min(acc + dt * 60, 3); const s = me.sim, h = me.held;
      const pouring = h && !h.g.deco && over(h.x, h.y);
      while (acc >= 1) {
        acc--;
        if (pouring && ++h.t > 6 && h.t % h.g.every === 0) {
          h.n++;
          if (h.g.pour(s, h.x, h.y - 48) === false && !me.full) { me.full = 1; toast('桌上滿滿的，放不下了。先玩一玩，或按「重新來」。', 2200); }
        }
        s.step();
      }
      const ev = new Set(s.ev.splice(0)); ev.forEach(e => { if (HEAR[e] && me.t - (last[e] || -9) > (GAP[e] || .1)) { last[e] = me.t; HEAR[e](); } }); if (pouring && h.t > 6 && me.t - (last.p || 0) > .12) { last.p = me.t; h.g.solid ? noise(.08, 0, .04, 4600) : noise(.14, 0, .05, 1400); }
      if (ev.has('burst') || ev.has('grow') || s.len > 18) me.hop = .7; me.hop -= dt; D.see(s, ev, say); if (me.tipT > 0 && (me.tipT -= dt) <= 0) { tip.classList.remove('new'); tip.innerHTML = ''; }
      if (id === 'slime') { const f = [...s.F.values()].find(f => f.g.length), n = Math.round(s.len || 0); if (f && n > 5) { if (n > me.best) me.best = n; len.innerHTML = zh(`${n} 公分`) + (me.best > n ? `<small>${zh(`最長 ${me.best}`)}</small>` : ''); len.style.left = Math.min(850, f.x + 60) + 'px'; len.style.top = Math.max(150, f.y - 40) + 'px'; len.style.display = 'block'; } else len.style.display = 'none'; }
      if (h && h.g.deco) {
        const [ax, ay] = decoOrigin(h.g.k), y = h.y - DECO_LIFT;
        const b = h.g.k === 'hat' && over(h.x, h.y) && s.hatAt(h.x, y);
        h.art.style.transform = `translate(${b ? b.x : h.x}px,${b ? b.y - b.R : y}px) scale(${b ? hatScale(b) : 1}) translate(${-ax}px,${-ay}px)`;
      } else if (h) {
        const angle = pouring ? -128 + Math.sin(me.t * 14) * 4 : 0;
        h.art.style.transform = `translate(${h.x}px,${h.y - 48}px) rotate(${angle}deg) translate(-44px,-7px)`;
      }
      view.draw(s, me.t, me.hop);
    };
    me.frame = frame; loop(frame, sc); KIT.stops.push(() => { if (U === me) U = null; });
  }
  window.GOOUI = { open, get u() { return U; }, TOY };
})();
