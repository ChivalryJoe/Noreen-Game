// 守護家園的場景、塔、害蟲、圖示:和補給箱卡片同一種畫法(art_kit.js),要改圖就改 tools/guard_art/ 裡的檔再重跑。
//   node tools/guard_art.js [類別 或 類別/代號 …]     產生 img/guard/<類別>/<代號>.webp;沒寫 = 全部
//   node tools/guard_art.js towers --sheet out.png    另外排成一張總表(右下角是 48 像素的縮圖,看縮小後認不認得出來)
// 類別:towers 塔和合體塔、pests 害蟲、heroes 朋友英雄、icons 圖示和機關、zones 地上區域、props 場景的小東西、grounds 地面和路的紙紋(1000×560,滿版)。
// 要有 playwright(畫圖)和 python3 的 Pillow(轉 WebP)。遊戲裡怎麼用看 guard_art.js(根目錄)。
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), { svgOf } = require('./art_kit.js'), OUT = path.join(__dirname, '../img/guard');
const CAT = { towers: [240, 12, 80], pests: [224, 11, 80], heroes: [224, 11, 82], icons: [96, 18, 80], zones: [256, 7, 68], props: [200, 11, 78], grounds: [0, 0, 66] };      // [最長邊像素, 線寬, WebP 品質]
const jobs = {}; for (const c of Object.keys(CAT)) { const f = path.join(__dirname, 'guard_art', c + '.js'); if (fs.existsSync(f)) Object.entries(require(f)).forEach(([id, draw]) => { jobs[c + '/' + id] = { c, id, draw }; }); }
(async () => {
  const a = process.argv.slice(2), si = a.indexOf('--sheet'), sheet = si >= 0 ? a.splice(si, 2)[1] : null, ids = Object.keys(jobs).filter(k => !a.length || a.includes(k) || a.includes(jobs[k].c)), bad = a.filter(x => !CAT[x] && !jobs[x]); if (bad.length || !ids.length) throw new Error('沒有這張圖:' + bad);
  const br = await require('playwright').chromium.launch(), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gart-')), q = ids.slice(), list = [];
  await Promise.all([1, 2, 3, 4].map(async () => {
    const p = await br.newPage({ deviceScaleFactor: 1 });
    for (let k; (k = q.shift());) { const { c, id, draw } = jobs[k], full = c === 'grounds', f = path.join(tmp, c + '_' + id + '.png'); await p.setViewportSize(full ? { width: 1000, height: 560 } : { width: 720, height: 720 }); await p.setContent(`<body style="margin:0">${full ? draw() : svgOf(id, draw, 720, CAT[c][1])}`); await p.screenshot({ path: f, omitBackground: !full }); }
  }));
  await br.close(); ids.forEach(k => { const { c, id } = jobs[k]; fs.mkdirSync(path.join(OUT, c), { recursive: true }); list.push([path.join(tmp, c + '_' + id + '.png'), path.join(OUT, c, id + '.webp'), CAT[c][0], CAT[c][2], c === 'zones']); }); fs.writeFileSync(path.join(tmp, 'l.json'), JSON.stringify(list));
  cp.execFileSync('python3', ['-c', `
import sys,json
from PIL import Image
L=[]
for src,out,mx,q,keep in json.load(open(sys.argv[1])):
    m=Image.open(src)
    if mx:
        m=m.convert('RGBA'); b=(0,0)+m.size if keep else m.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox(); m=m.crop((max(0,b[0]-3),max(0,b[1]-3),min(m.width,b[2]+3),min(m.height,b[3]+3))); k=mx/max(m.size); m=m.resize((max(1,round(m.width*k)),max(1,round(m.height*k))),Image.LANCZOS)
    else: m=m.convert('RGB')
    m.save(out,quality=q,method=6); L.append(m.convert('RGBA'))
if sys.argv[2]:
    n=7 if len(L)>8 else 4; w=230; r=(len(L)+n-1)//n; s=Image.new('RGB',(n*w,r*w),'#cfe3a8')
    for i,m in enumerate(L):
        for box,x,y in ((180,8,8),(48,w-52,w-52)):
            t=m.copy(); t.thumbnail((box,box),Image.LANCZOS); s.paste(t,(i%n*w+x+(box-t.width)//2,i//n*w+y+(box-t.height)//2),t)
    s.save(sys.argv[2])
`, path.join(tmp, 'l.json'), sheet || '']); fs.rmSync(tmp, { recursive: true });
  console.log(ids.length + ' 張,共 ' + Math.round(list.reduce((n, l) => n + fs.statSync(l[1]).size, 0) / 1024) + ' KB');
})().catch(e => { console.error(e); process.exit(1); });
