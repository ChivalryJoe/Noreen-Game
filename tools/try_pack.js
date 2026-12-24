/* 把試玩頁包成一個 HTML(程式、樣式、圖、字型都放進去),可以直接傳給別人打開。
   用法:node tools/try_pack.js [輸出檔,預設 try-pack.html]。直接打開檔案、不能存檔時,進度改存在記憶體(try-safe.js)。 */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), dir = path.join(root, 'try'), out = process.argv[2] || path.join(root, 'try-pack.html');
const rd = f => fs.readFileSync(f), b64 = f => rd(f).toString('base64'), TYPE = { '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.webp': 'image/webp', '.png': 'image/png' }, uri = f => `data:${TYPE[path.extname(f)]};base64,${b64(f)}`;
let html = rd(path.join(dir, 'index.html')).toString();
html = html.replace(/<link rel="icon"[^>]*>\n?/, '').replace(/<link rel="stylesheet" href="([^"?]+)[^"]*">/g, (m, f) => `<style>\n${rd(path.join(dir, f)).toString().replace(/url\("([^")]+)"\)/g, (m, u) => u.startsWith('data:') ? m : `url("${uri(path.join(dir, u))}")`)}\n</style>`);
html = html.replace(/<script src="([^"?]+)[^"]*"><\/script>/g, (m, f) => `<script>\n${rd(path.join(dir, f)).toString().replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--')}\n</script>`);
const img = Object.fromEntries(fs.readdirSync(path.join(dir, 'img')).filter(f => /\.(webp|png)$/.test(f)).map(f => [f.replace(/\.\w+$/, ''), uri(path.join(dir, 'img', f))]));
html = html.replace('<script>boot()</script>', () => `<script>Object.assign(TRY_IMG, ${JSON.stringify(img)}); boot()</script>`);
const left = html.replace(/<script>[\s\S]*?<\/script>|<style>[\s\S]*?<\/style>/g, '').match(/(src|href)="[^"]+"/g); if (left) throw new Error('還有外面的檔案:' + left);
fs.writeFileSync(out, html); console.log(out, (html.length / 1e6).toFixed(1) + ' MB');
