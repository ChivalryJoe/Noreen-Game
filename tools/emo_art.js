// 全遊戲 Emoji 換的圖:和補給箱卡片同一種畫法(art_kit.js、emo_art/kit.js)。要改圖就改 tools/emo_art/ 裡的檔再重跑。
//   node tools/emo_art.js [代號 或 檔名(animals…) …]   產生 img/emo/<代號>.webp,並重做根目錄的 emolist.js;沒寫 = 全部
//   node tools/emo_art.js food --sheet out.png           另外排總表(右下角是 32 像素的縮圖,看縮小後認不認得出來)
//   node tools/emo_art.js --list                         只重做 emolist.js
// 每個檔的鍵是「Emoji 代號」,好幾個 Emoji 可以共用一張。reuse.js 是直接用守護家園、小鎮現成的圖;names.js 是「名字 → 圖」。
// 要有 playwright(畫圖)和 python3 的 Pillow(轉 WebP)。遊戲裡怎麼換看根目錄的 emoart.js。
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), { svgOf } = require('./art_kit.js'), ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'img/emo'), DIR = path.join(__dirname, 'emo_art');
const seg = new Intl.Segmenter('zh', { granularity: 'grapheme' }), jobs = {}, EMO = {}, put = (e, v) => { e = e.replace(/\uFE0F/g, ''); if (EMO[e] && EMO[e] !== v) throw new Error(e + ' 有兩張圖:' + EMO[e] + '、' + v); EMO[e] = v; };
for (const f of fs.readdirSync(DIR)) { if (/^(kit|reuse|names)\.js$/.test(f)) continue; Object.entries(require(path.join(DIR, f))).forEach(([k, draw]) => { const [em, id] = k.split(' '); if (!id || jobs[id]) throw new Error('代號重複或沒寫:' + k); jobs[id] = { g: f.slice(0, -3), draw }; if (em !== '-') for (const s of seg.segment(em)) put(s.segment, id); }); }
Object.entries(require(path.join(DIR, 'reuse.js'))).forEach(([e, p]) => { if (!fs.existsSync(path.join(ROOT, 'img', p + '.webp'))) throw new Error('沒有圖 ' + p); put(e, p); });
const NAME = require(path.join(DIR, 'names.js')); for (const [n, v] of Object.entries(NAME)) if (!jobs[v] && !['.webp', '.svg'].some(x => fs.existsSync(path.join(ROOT, 'img', v + x)))) throw new Error(n + ' 沒有圖 ' + v);
(async () => {
  const a = process.argv.slice(2), si = a.indexOf('--sheet'), sheet = si >= 0 ? a.splice(si, 2)[1] : null, only = a.includes('--list') && a.splice(a.indexOf('--list'), 1), ids = only ? [] : Object.keys(jobs).filter(k => !a.length || a.includes(k) || a.includes(jobs[k].g)), bad = a.filter(x => !jobs[x] && !Object.values(jobs).some(j => j.g === x)); if (bad.length) throw new Error('沒有這張圖:' + bad);
  if (ids.length) {
    const br = await require('playwright').chromium.launch(), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eart-')), q = ids.slice(); fs.mkdirSync(OUT, { recursive: true });
    await Promise.all([1, 2, 3, 4].map(async () => { const p = await br.newPage({ viewport: { width: 420, height: 420 }, deviceScaleFactor: 1 }); for (let k; (k = q.shift());) { await p.setContent(`<body style="margin:0">${svgOf(k, jobs[k].draw, 420, 14)}`); await p.screenshot({ path: path.join(tmp, k + '.png'), omitBackground: true }); } }));
    await br.close(); fs.writeFileSync(path.join(tmp, 'l.json'), JSON.stringify(ids.map(k => [path.join(tmp, k + '.png'), path.join(OUT, k + '.webp')])));
    cp.execFileSync('python3', ['-c', `
import sys,json,os
from PIL import Image,ImageDraw
L=[]
for src,out in json.load(open(sys.argv[1])):
    m=Image.open(src).convert('RGBA'); b=m.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox(); m=m.crop((max(0,b[0]-2),max(0,b[1]-2),min(m.width,b[2]+2),min(m.height,b[3]+2))); k=176/max(m.size); m=m.resize((max(1,round(m.width*k)),max(1,round(m.height*k))),Image.LANCZOS)
    m.save(out,quality=78,method=6); L.append((os.path.basename(out)[:-5],m))
if sys.argv[2]:
    n=14; w=120; r=(len(L)+n-1)//n; s=Image.new('RGB',(n*w,r*w),'#fffbe8'); d=ImageDraw.Draw(s)
    for i,(k,m) in enumerate(L):
        for box,x,y in ((92,2,2),(30,w-32,w-44)):
            t=m.copy(); t.thumbnail((box,box),Image.LANCZOS); s.paste(t,(i%n*w+x+(box-t.width)//2,i//n*w+y+(box-t.height)//2),t)
        d.text((i%n*w+3,i//n*w+w-14),k,fill='#333')
    s.save(sys.argv[2])
`, path.join(tmp, 'l.json'), sheet || '']); fs.rmSync(tmp, { recursive: true });
  }
  fs.writeFileSync(path.join(ROOT, 'emolist.js'), `'use strict';\n/* 自動產生(tools/emo_art.js),請勿手改。EMO:Emoji → img/emo/<代號>.webp(有斜線的是 img/ 底下的路徑);EMO_NAME:同一個 Emoji 代表不同東西時,名字 → 圖 */\nconst EMO = ${JSON.stringify(EMO)};\nconst EMO_NAME = ${JSON.stringify(NAME)};\n`);
  const all = fs.existsSync(OUT) ? fs.readdirSync(OUT) : []; const extra = all.filter(f => !jobs[f.slice(0, -5)]); if (extra.length) console.log('多出來的圖:' + extra);
  console.log(`畫了 ${ids.length} 張;一共 ${Object.keys(jobs).length} 張圖、${Object.keys(EMO).length} 種 Emoji,img/emo 共 ${Math.round(all.reduce((n, f) => n + fs.statSync(path.join(OUT, f)).size, 0) / 1024)} KB`);
})().catch(e => { console.error(e.message); process.exit(1); });
