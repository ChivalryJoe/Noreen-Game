// 試玩頁文字(拿掉註解)用到的每個字,字型裡都要有。畫兩次比對:有字型和只用系統字,長得一樣就是缺字
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '../../try');
module.exports = async (page, ok, H) => {
  const s = fs.readdirSync(dir).filter(f => /\.js$/.test(f)).map(f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[;,{})\]\s])\/\/.*$/gm, '$1')).join('');
  const C = [...new Set(s.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g))].join('');
  await page.goto(H.url + 'try/');
  const miss = await page.evaluate(async C => {
    await document.fonts.load('40px NoreenRound', C); await document.fonts.ready; const c = document.createElement('canvas'); c.width = c.height = 48; const x = c.getContext('2d', { willReadFrequently: true });
    const px = (f, t) => { x.clearRect(0, 0, 48, 48); x.font = `40px ${f}`; x.textBaseline = 'alphabetic'; x.fillText(t, 2, 40); return x.getImageData(0, 0, 48, 48).data.join(); };
    return [...C].filter(t => px('NoreenRound, serif', t) === px('serif', t)).join('');
  }, C);
  ok(!miss, `字型缺 ${[...miss].length} 個字:${miss}`); console.log(`  查了 ${[...C].length} 個字`);
};
