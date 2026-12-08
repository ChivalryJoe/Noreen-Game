// 一次性遷移(跑幾次結果都一樣):格子排列和臉的方向改成「由左至右、面向右」,manifest 加 slots 定義。
//   node eel_adventure/tools/migrate_v2.mjs          (實際改檔)
//   node eel_adventure/tools/migrate_v2.mjs --dry    (只列出會改什麼)
// 1. manifest:order_default → left_to_right、加 slots(每種圖幾列幾格、底色、哪些角色必要)
// 2. 33 份 spec:animations.order / 每個動作的 direction → left_to_right、face → right
// 3. 已經有真圖的角色(Monster_1_1):整張左右鏡像,key_timings 的「第N格」改成鏡像後的格號(7-N)
//    F1~F6 是播放順序,不變,所以 hit_frames、hurt.split 都不用動。
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const EEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), DRY = process.argv.includes('--dry');
const rd = f => JSON.parse(fs.readFileSync(f, 'utf8')), wr = (f, o) => { if (!DRY) fs.writeFileSync(f, JSON.stringify(o, null, 2) + '\n'); };
const ALL = ['hero', 'minion', 'miniboss', 'boss'], BIG = ['hero', 'miniboss', 'boss'], BOSSES = ['miniboss', 'boss'];
const one = (zh, extra) => Object.assign({ zh, rows: [{ name: extra.action || '', frames: 6 }], bg: 'white', cell_scale: 1, roles: ALL }, extra);

const SLOTS = {
  portrait: { zh: '主圖(正面或微側身正面,外觀標竿)', action: null, rows: [{ name: 'portrait', frames: 1 }], bg: 'white', cell_scale: 1, roles: ALL },
  idle: one('待機', { action: 'idle', rows: [{ name: 'idle', frames: 6 }] }),
  walk: one('走路', { action: 'walk', rows: [{ name: 'walk', frames: 6 }] }),
  jump: one('跳躍', { action: 'jump', rows: [{ name: 'jump', frames: 6 }], optional_ai: ['fly', 'flyer'] }),
  melee: one('近戰', { action: 'melee', rows: [{ name: 'melee', frames: 6 }] }),
  magic_cast: one('施法姿勢(只畫姿勢,不畫魔法)', { action: 'magic', rows: [{ name: 'magic', frames: 6 }] }),
  fx: { zh: '特效(魔法彈 4 格循環、命中爆開 6 格、近戰命中 4 格)', action: null, rows: [{ name: 'magic_projectile', frames: 4 }, { name: 'magic_impact', frames: 6 }, { name: 'melee_hit', frames: 4 }], bg: 'black', cell_scale: 1, roles: BOSSES },
  ultimate: { zh: '大絕招(怪獸本體,蓄力→爆發→收招)', action: 'ultimate', rows: [{ name: 'ultimate', frames: 6 }], bg: 'white', cell_scale: 2, roles: BIG },
  ultimate_fx: { zh: '大絕招特效(大範圍,不畫怪獸)', action: null, rows: [{ name: 'ultimate_fx', frames: 6 }], bg: 'black', cell_scale: 2, roles: BIG },
  hurt: { zh: '受擊(3 格)+ 擊敗(6 格),共 2 列', action: 'hurt', rows: [{ name: 'hurt', frames: 3 }, { name: 'death', frames: 6 }], bg: 'white', cell_scale: 1, roles: ALL }
};

const log = [];
/* 1. manifest */
const mf = path.join(EEL, 'manifest.json'), man = rd(mf);
if (man.order_default !== 'left_to_right' || !man.slots) { man.order_default = 'left_to_right'; man.slots = SLOTS; wr(mf, man); log.push('manifest:order_default → left_to_right,加 slots'); }

/* 2. spec */
const flip = f => execFileSync('powershell', ['-NoProfile', '-Command', `Add-Type -AssemblyName System.Drawing; $f=${JSON.stringify(f).replace(/"/g, "'")}; $i=[System.Drawing.Image]::FromFile($f); $i.RotateFlip([System.Drawing.RotateFlipType]::RotateNoneFlipX); $t=$f+'.tmp'; $i.Save($t,[System.Drawing.Imaging.ImageFormat]::Png); $i.Dispose(); Move-Item -Force $t $f`]);
const remap = t => t.replace(/第([1-6])格/g, (_, n) => `第${7 - +n}格`).replace(/由右至左/g, '由左至右').replace(/由右向左/g, '由左向右');
let nSpec = 0;
for (const e of [...man.heroes, ...man.minions, ...man.minibosses, ...man.bosses]) {
  const sf = path.join(EEL, e.spec), s = rd(sf), A = s.animations || {};
  if (A.order === 'left_to_right' && A.face === 'right') continue;
  const real = [...new Set(Object.values(A).filter(x => x && x.file).map(x => x.file).concat(s.portrait ? [s.portrait] : []))].map(n => path.join(path.dirname(sf), n)).filter(f => fs.existsSync(f));
  const wasLeft = A.face === 'left';      // 臉朝左的圖才需要鏡像(主角本來就朝右,沒有真圖)
  if (real.length && wasLeft) {
    for (const f of real) { if (!DRY) flip(f); log.push(`${e.id}:鏡像 ${path.basename(f)}`); }
    for (const x of Object.values(A)) if (x && typeof x === 'object' && x.key_timings) x.key_timings = remap(x.key_timings);
  }
  A.order = 'left_to_right'; A.face = 'right';
  for (const x of Object.values(A)) if (x && typeof x === 'object' && x.direction) x.direction = 'left_to_right';
  wr(sf, s); nSpec++;
}
log.push(`spec:${nSpec} 份改成 left_to_right / face right`);
console.log((DRY ? '【只看不改】\n' : '') + log.join('\n'));
