// 斷網開啟單一 HTML，確認 3D 手作棚、風車、圍巾與展示作品實際載入。
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

module.exports = async (page, ok, H) => {
  const root = path.resolve(__dirname, '../..');
  const scratch = path.join(root, '.scratch');
  fs.mkdirSync(scratch, { recursive: true });
  const dir = fs.mkdtempSync(path.join(scratch, 'try-pack-test-'));
  const file = path.join(dir, 'try.html');
  try {
    execFileSync(process.execPath, [path.join(root, 'tools/try_pack.js'), file, '--workshop']);
    const url = pathToFileURL(file).href;
    const external = [];
    await H.cx.setOffline(true);
    await page.route('**/*', route => {
      const source = route.request().url();
      if (source.split('#')[0].toLowerCase() === url.toLowerCase() || source.startsWith('data:')) return route.continue();
      external.push(source);
      return route.abort();
    });
    await page.goto(url);
    await page.waitForSelector('.pg-workshop .ws-bench');
    ok(await page.locator('.ws-bench').count() === 8, '檔案離線開啟全部工作臺');
    await page.evaluate(() => {
      const { WebGLRenderer } = THREE;
      THREE.WebGLRenderer = class extends WebGLRenderer {
        constructor(options) {
          super(options);
          const render = this.render.bind(this);
          this.render = (scene, camera) => {
            window.packScene = scene;
            window.packCamera = camera;
            render(scene, camera);
          };
        }
      };
      const scarf = { id: 'pack-scarf', n: '小圍巾', type: 'scarf', c: ['#e2839c'] };
      T.craft.push(scarf);
      const sheep = T.ranch.A.find(a => a.sp === 'sheep');
      wearOn(sheep.id, scarf);
      T.workshop.works.push({ id: 'pack-mill', n: '小風車', kind: 'windmill', style: 0, steps: [
        { x: 100, y: 84, c: '#eaa64d', from: [100, 182] },
        { x: 100, y: 25, c: '#37a266', from: [100, 84] },
        { x: 160, y: 84, c: '#426dd2', from: [100, 84] }
      ], finish: { version: 1, fill: null, marks: [{ t: 'pen', w: .09, c: '#00ffff', p: [[.5, .4], [.5, .7]] }] } });
      T.workshop.placed = { field: 'pack-mill', sheep: 'pack-scarf', display: 'pack-mill' };
      go('home');
    });
    await page.waitForSelector('canvas.meadow');
    await page.waitForFunction(() => window.packScene?.getObjectByName('workshop_display')?.children.some(child => child.material?.map?.image?.complete));
    const models = await page.evaluate(() => {
      const scene = window.packScene, shed = scene.getObjectByName('workshop');
      const mill = scene.getObjectByName('craft_windmill');
      const rotor = scene.getObjectByName('craft_windmill_rotor');
      const scarf = scene.getObjectByName('craft_scarf');
      const bladeColors = rotor?.geometry.attributes.color;
      let green = false, blue = false;
      for (let i = 0; i < (bladeColors?.count ?? 0); i++) {
        const r = bladeColors.getX(i), g = bladeColors.getY(i), b = bladeColors.getZ(i);
        green ||= g > r + .08 && g > b + .08;
        blue ||= b > r + .08 && b > g + .08;
      }
      return {
        shed: shed?.geometry.attributes.position.count,
        mill: mill?.userData.workName,
        millColor: mill?.material.color.getHexString(),
        rotor: rotor?.parent === mill && green && blue,
        scarf: scarf?.userData.workName,
        scarfColor: scarf?.material.color.getHexString(),
        display: scene.getObjectByName('workshop_display').parent === shed
      };
    });
    ok(models.shed > 100 && models.display, '離線載入手作棚模型和展示作品貼圖');
    ok(await page.evaluate(() => Workshop.placement('display').svg.includes('stroke="#00ffff"')), '離線展示圖保留作品筆跡');
    ok(models.mill === '小風車' && models.millColor === 'eaa64d' && models.rotor, '玩家所選的三個顏色套用在風車的柱子和葉片');
    ok(models.scarf === '小圍巾' && models.scarfColor === 'e2839c', '離線場景顯示玩家的小羊圍巾');
    const angle = await page.evaluate(() => window.packScene.getObjectByName('craft_windmill_rotor').rotation.z);
    await page.waitForFunction(start => Math.abs(window.packScene.getObjectByName('craft_windmill_rotor').rotation.z - start) > .01, angle);
    ok(true, '玩家的風車葉片會旋轉');
    // 全景包含合併後位置離起點較遠的手作棚，仍用實際點擊走進建築。
    await page.locator('.fit').click();
    const target = await page.evaluate(() => {
      const shed = window.packScene.getObjectByName('workshop');
      const world = new THREE.Box3().setFromObject(shed).getCenter(new THREE.Vector3());
      const ndc = world.project(window.packCamera);
      const canvas = document.querySelector('canvas.meadow');
      const box = canvas.getBoundingClientRect();
      return [box.left + (ndc.x + 1) * box.width / 2, box.top + (1 - ndc.y) * box.height / 2];
    });
    ok(await page.evaluate(([x,y]) => document.elementFromPoint(x,y)?.matches('canvas.meadow'), target), '全景的建築落在可點擊的畫布內');
    await page.mouse.click(...target);
    await page.waitForSelector('.pg-workshop');
    ok(true, '點 3D 建築可走進手作棚');
    const variants = await page.evaluate(() => [1, 2].map(style => {
      T.workshop.works.find(item => item.id === 'pack-mill').style = style;
      go('home');
      const rotor = window.packScene.getObjectByName('craft_windmill_rotor');
      return rotor?.children[0]?.geometry.attributes.position.count;
    }));
    ok(variants.every(count => count > 0) && variants[0] !== variants[1], '花瓣與木片造型使用不同立體葉片');
    ok(external.length === 0, `離線無外部資源請求 ${external.join(', ')}`);
  } finally {
    await page.goto('about:blank');
    if (fs.existsSync(file)) fs.unlinkSync(file);
    fs.rmdirSync(dir);
  }
};
