'use strict';
/* 小鎮海邊的老工廠:位置、外觀、怎麼開啟異洞雙鰻的兩款遊戲。
   - 建在岸邊的淺海(海的格子玩家改不了),用一小段棧道接到走得到的岸上,所以整過地的地圖也找得到;不寫進地圖存檔,發現以後才列在「選地點」。
   - T.hole.open:0 還沒發現 / 1 走進去、看過「發現新建築」 / 2 已經說過「遊戲廳也有了」。T.hole.fixed:小鎮已經說過修好幾章。T.hole3d.open:碰過地下室的門。
   - 修好的部分是 gearworks.glb.js 裡一個一個的網格,第幾章過關就多放哪些看 FIX。模型由 tools/gearworks_model.py 產生 */
const Gearworks = (() => {
  const FIX = [['窗戶亮起來了！'], ['煙囪又冒出白白的蒸氣了！'], ['吊車又會動了！'], ['屋頂換成新的了！'], ['掛上旗子了！'], ['大齒輪轉起來了！燈塔也亮了！']], SC = .62, D = Math.hypot;
  const st = () => { HUI.init('hole'); return T.hole; }, G = () => PAGE.hole.G;
  // 過了幾章:照順序算,還沒做好的章不算過
  const ok = c => { const C = G().CH[c]; return !!C && !C.wip && HUI.chDone(G(), c); }, fixed = () => { st(); return FIX.map((_, c) => ok(c)); }, opened = () => fixed().every(Boolean);

  // 找位置:四周都是水的海格,離走得到的岸 3～5 個單位;優先靠近預設地圖的南邊海岸
  function spot(m, nav, spawn, route) {
    const N = TOWN_N, end = N * 2 - 1.5, sea = [], wet = (a, b) => a < 0 || b < 0 || a >= N || b >= N || m.cells[a + b * N][0] < 0 && m.cells[a + b * N][1] !== 'bridge', want = [54, 68], all = [];
    for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) if (m.cells[a + b * N][1] === 'sea') { let dry = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) if (!wet(a + i, b + j)) dry++; sea.push([b * 2, a * 2, dry]); }
    if (!sea.length) return null; const shore = []; for (let x = 1; x < end; x++) for (let z = 1; z < end; z++) if (sea.some(s => D(s[0] - x, s[1] - z) < 5) && nav.ok(x, z)) shore.push([x, z]);
    for (const [x, z, dry] of sea) { const far = Math.min(9, ...nav.sites.map(s => D(s.x - x, s.z - z))); for (const p of shore) { const d = D(p[0] - x, p[1] - z); if (d > 2.4 && d < 5) all.push([x, z, p, dry * 9 + Math.max(0, 5 - far) * 9 + Math.abs(d - 3.3) * 3 + (p[0] === x || p[1] === z ? 0 : 2) + D(x - want[0], z - want[1]) * .45]); } }
    all.sort((p, q) => p[3] - q[3]); for (const [x, z, e] of all.slice(0, 24)) if (route(spawn, e, nav.ok).len < .3) return { x, z, entry: e };
    const s = all[0] || sea[0], r = route(spawn, [s[0], s[1]], nav.ok).path; return { x: s[0], z: s[1], entry: r[r.length - 1] || spawn };      // 岸邊都走不到:走到最近的地方就算
  }

  let live = null;
  // meadow.js 建場景時呼叫。K = { G: THREE, scene, mesh, m, nav, spawn, route, targets, tile, shadow }
  function add(K) {
    const { G: X, mesh } = K, s = spot(K.m, K.nav, K.spawn, K.route); live = null; if (!s) return; const root = new X.Group(), mat = new X.MeshLambertMaterial({ vertexColors: true }), glow = new X.MeshBasicMaterial({ vertexColors: true }), F = fixed(), n = F.filter(Boolean).length;
    const put = (k, x = 0, y = 0, z = 0, q = 1, mt = mat) => { const a = new X.Mesh(mesh[k], mt); a.position.set(x, y, z); a.scale.setScalar(q); root.add(a); return a; };
    root.name = 'gearworks'; root.position.set(s.x, .02, s.z); root.scale.setScalar(SC); K.scene.add(root); put('gw_base'); const big = put('gw_gear', -.55, 1.8, 1.7), hatch = put('gw_hatch', -1.25, -.02, 2.06); big.rotation.z = .2; live = { root, big, hatch, s };
    for (let i = 0; i < 6; i++) { const a = put('gw_dot', -1.25 + (i - 2.5) * .15, .5, 2.28, 1, new X.MeshBasicMaterial({ color: F[i] ? 0xffdf6b : 0x46575e })); a.name = 'lamp'; }      // 門上的六盞燈
    if (F[0]) { put('gw_lit', 0, 0, 0, 1, glow); live.small = put('gw_gear', -1.4, 1.02, 1.7, .5); } if (!F[3]) put('gw_broken'); else put('gw_roof'); if (F[0] && F[3]) put('gw_frames');
    if (F[1]) live.puffs = [0, 1, 2, 3].map(i => put('gw_puff', 1.5, 5.2, -.9, .2, new X.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .7, depthWrite: false })));
    if (F[2]) { put('gw_mast', 2.75, 2.9, -.9); live.crane = put('gw_crane', 2.75, 3, -.9); } if (F[4]) put('gw_flags'); if (F[5]) { put('gw_tower', -1.4, 3.62, -.2, 1, n === 6 ? glow : mat); live.on = 1; }
    // 棧道:從岸上一塊一塊鋪到平台
    const [ex, ez] = s.entry, dx = s.x - ex, dz = s.z - ez, d = D(dx, dz), L = Math.max(0, d - 1.35), ang = Math.atan2(dx, dz); for (let i = 0; i * .36 < L; i++) { const u = (.25 + i * .36) / d; if (u < 1) K.tile(i % 2 ? 0xbd8053 : 0xd49a62, ex + dx * u, .06 + .16 * u, ez + dz * u, 1, .09, .33, ang); }
    K.targets.push({ k: 'gearworks', a: root, entry: s.entry }, { k: 'gearworks-door', a: hatch, entry: s.entry }); GearPlay.add(Object.assign({ entry: s.entry }, K));
  }
  function animate(t, W) {
    GearPlay.animate(t, W); if (!live) return; const l = live; if (l.on) l.big.rotation.z = t * .5; if (l.small) l.small.rotation.z = l.on ? -t : -t * .4; if (l.crane) l.crane.rotation.y = Math.sin(t * .35) * 1.1 + .2;
    if (l.puffs) l.puffs.forEach((p, i) => { const u = (t * .22 + i / 4) % 1; p.position.set(1.5 + u * .7, 5.2 + u * 1.9, -.9); p.scale.setScalar(.14 + u * .36); p.material.opacity = .75 * (1 - u); });
  }
  // 回到小鎮時,說一次「遊戲廳也有了」和剛修好的地方
  function news(W) {
    GearPlay.open(W); const s = st(); if (!s.open || GearPlay.placing()) return; const n = fixed().filter(Boolean).length; if (s.open < 2 && s.told.open) { s.open = 2; saveNow(); toast('老工廠的「機關工廠」，在學校的實驗教室也玩得到了。', 4200); return; }
    if (n > (s.fixed || 0)) { s.fixed = n; saveNow(); toast(opened() ? '機器全部修好，老工廠開張了！進去看看吧。' : '老工廠的' + FIX[fixed().lastIndexOf(true)][0], 4200); SND.bell(); }
  }
  const play = p => { T[p].from = 'home'; saveNow(); go(p); };
  async function enter() {
    const s = st(); if (opened()) return go('gwin'); if (s.open) return play('hole');
    if (await talk({ n: '老工廠' }, '海邊有一座老工廠，機器都停了。門沒有鎖，推一下就開了。', ['進去看看', '下次再來']) !== 0) return; play('hole'); found('機關工廠', () => { s.open = 1; saveNow(); });
  }
  // 第一次走進去:說「發現新建築」。看完才算發現,門牌、選地點、遊戲廳才列出來
  function found(name, done) {
    const e = el(`<button class="gw-found" type="button"><i></i><span>${zh('發現新建築！')}</span><b>${zh(name)}</b><small>${zh('以後「選地點」裡也找得到它。')}</small></button>`, stage); SND.bell();
    tap(e, () => { SND.ok(); done(); e.remove(); });
  }
  async function door() {
    const s = st(); if (!s.open) return enter(); HUI.init('hole3d'); if (T.hole3d.open) return play('hole3d'); const n = fixed().filter(Boolean).length;
    if (!opened()) { SND.no(); toast(`一扇圓圓的鐵門，關得很緊。門上有六盞燈，亮了 ${n} 盞。`, 4200); return; }
    if (await talk({ n: '地下室的門' }, '六盞燈都亮了，門慢慢打開。門後面的樓梯一直往下，深處有一點光，一閃一閃的。', ['走下去看看', '下次再來']) !== 0) return; T.hole3d.open = 1; play('hole3d');
  }
  const has = k => k === 'gearworks' || k === 'gearworks-door' || GearPlay.has(k);
  return { has, label: () => opened() ? '老工廠' : st().open ? '機關工廠' : null, visit: k => GearPlay.has(k) ? GearPlay.visit(k) : k === 'gearworks' ? enter() : door(), add, animate, news, spot, fixed, opened, see: () => live };
})();
