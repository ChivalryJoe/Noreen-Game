/* 把試玩頁包成一個 HTML(程式、樣式、圖、字型都放進去),可以直接傳給別人打開。
   用法:node tools/try_pack.js [輸出檔,預設 try-pack.html] [--workshop]。無法存檔時,進度改存在記憶體(try-safe.js)。 */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), dir = path.join(root, 'try');
const args = process.argv.slice(2);
const workshop = args.includes('--workshop');
const out = args.find(arg => arg !== '--workshop') || path.join(root, 'try-pack.html');
const rd = f => fs.readFileSync(f), b64 = f => rd(f).toString('base64'), TYPE = { '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.webp': 'image/webp', '.png': 'image/png' }, uri = f => `data:${TYPE[path.extname(f)]};base64,${b64(f)}`;
let html = rd(path.join(dir, 'index.html')).toString()
  .replace('<!-- TRY_PACK_MODEL -->', '<script src="meadow.glb.js"></script>');
html = html.replace(/<link rel="icon"[^>]*>\n?/, '').replace(/<link rel="stylesheet" href="([^"?]+)[^"]*">/g, (m, f) => `<style>\n${rd(path.join(dir, f)).toString().replace(/url\("([^")]+)"\)/g, (m, u) => u.startsWith('data:') ? m : `url("${uri(path.join(dir, u))}")`)}\n</style>`);
html = html.replace(/<script src="([^"?]+)[^"]*"><\/script>/g, (m, f) => `<script>\n${rd(path.join(dir, f)).toString().replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--')}\n</script>`);
const img = Object.fromEntries(fs.readdirSync(path.join(dir, 'img')).filter(f => /\.(webp|png)$/.test(f)).map(f => [f.replace(/\.\w+$/, ''), uri(path.join(dir, 'img', f))]));
for (const id of ['rabbit', 'otter', 'blackBear', 'pangolin', 'owl', 'leopardCat', 'goat', 'treeFrog', 'dogGolden']) {
  img[id] = uri(path.join(root, 'img', 'friends', id + '.webp'));
}
const slot = '/* TRY_PACK_IMAGES */';
if (!html.includes(slot)) throw new Error('找不到內嵌圖片的位置');
html = html.replace(slot, () => `Object.assign(TRY_IMG, ${JSON.stringify(img)});`);
if (workshop) html = html.replace('<title>小鎮試玩</title>', '<title>手作棚</title>')
  .replace('if (!embedded) { boot(); return; }', 'if (!embedded) { boot("workshop"); return; }');
const left = html.replace(/<script>[\s\S]*?<\/script>|<style>[\s\S]*?<\/style>/g, '').match(/(src|href)="[^"]+"/g); if (left) throw new Error('還有外面的檔案:' + left);
fs.writeFileSync(out, html); console.log(out, (html.length / 1e6).toFixed(1) + ' MB');
