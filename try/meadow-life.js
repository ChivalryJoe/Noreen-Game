'use strict';
// 立體場景的模型與反應。農牧規則與存檔由原有頁面維護。
const MeadowLife = (() => {
  const G = THREE;
  function shapes() {
    const round = new G.SphereGeometry(1, 10, 7);
    const stem = new G.CylinderGeometry(.65, 1, 1, 7);
    const box = new G.BoxGeometry(1, 1, 1);
    const palette = new Map();
    function part(parent, color, x, y, z, w, h, d, kind = round) {
      if (!palette.has(color)) palette.set(color, new G.MeshLambertMaterial({ color }));
      const o = new G.Mesh(kind, palette.get(color));
      o.position.set(x, y, z); o.scale.set(w, h, d); parent.add(o);
      return o;
    }
    return { part, stem, box, resources: () => [round, stem, box, ...palette.values()] };
  }

  function field(scene, x, y, z, art) {
    const { part, box, stem } = art;
    const root = new G.Group(), plants = new G.Group(), weeds = new G.Group(), marks = new G.Group();
    root.position.set(x, y, z); root.add(plants, weeds, marks); scene.add(root);
    part(root, 0x956344, 0, .048, 0, 1.46, .15, 1.46, box);
    const rows = [-.44, 0, .44].map(u => part(root, 0xb88760, u, .127, 0, .35, .062, 1.36, box));
    const wet = part(root, 0x81c5ca, .31, .158, .36, .16, .011, .11);
    const effect = Array.from({ length: 7 }, (_, j) =>
      part(root, 0x80c5e3, 0, 0, 0, .04, .085, .04));
    effect.forEach(o => { o.visible = false; });
    let key = '', acted = '', since = 0;
    function plant(p, stage, u, v, j) {
      const tall = { apple: 1.15, corn: .82, wheat: .64, scallion: .55, tomato: .62 };
      const h = (tall[p.crop] || .36) * [.12, .37, .73, 1][stage];
      const g = new G.Group(); g.position.set(u, .153, v); g.rotation.y = j * 2.4; plants.add(g);
      if (!stage) {
        part(g, 0xd3ac78, 0, .023, 0, .058, .034, .043);
        return;
      }
      part(g, p.crop === 'apple' ? 0x99714c : 0x689b4e, 0, h / 2, 0, .032, h, .031, stem);
      for (const side of [-1, 1]) {
        const spread = (p.crop === 'scallion' ? .055 : .12) * (1 + stage * .18);
        const leaf = part(g, side < 0 ? 0x78a659 : 0x95b96b, side * spread * .66, h * .61, 0, spread, .049, .077);
        leaf.rotation.z = side * .54;
      }
      if (p.crop === 'apple') {
        for (const a of [-.17, 0, .17]) part(g, 0x82ab60, a, h, 0, .23, .22, .21);
      }
      if (stage < 3) return;
      const fruit = {
        apple: [0xd96657, h, .085, .083],
        tomato: [0xe37358, h * .71, .109, .095],
        pumpkin: [0xeaa64b, .13, .21, .13],
        radish: [0xf1e7cd, .054, .085, .075],
        sweet: [0xa66580, .052, .125, .075],
        wheat: [0xe3bc69, h, .05, .144],
        scallion: [0xdce4bf, .08, .04, .085],
        corn: [{ y: 0xe7be56, p: 0xb284b0, w: 0xf1e4bb }[(p.gene || 'y')[j % (p.gene || 'y').length]], h * .78, .061, .16],
        myst: [0xb599d6, h, .114, .17]
      }[p.crop];
      const [color, fy, w, fh] = fruit;
      part(g, color, p.crop === 'scallion' ? 0 : .077, fy, .037, w, fh, w * .85);
      if (p.crop === 'apple' || p.crop === 'tomato') part(g, color, -.14, fy - .035, .095, w, fh, w);
    }
    function sync(p) {
      const stage = PAGE.farm.rules.stageOf(p);
      const next = JSON.stringify([p.crop, stage, p.gene, p.water, p.weed, p.comp, p.tr, p.sc,
        p.heaps, p.weeds?.map(w => w.g)]);
      if (key === next) return;
      key = next; plants.clear(); weeds.clear(); marks.clear();
      wet.visible = !!p.water;
      rows.forEach(o => o.visible = !p.water);
      if (p.water) part(marks, 0x79543d, 0, .12, 0, 1.38, .07, 1.38, box);
      if (p.crop) {
        const points = p.crop === 'apple' ? [[0, 0]] : [[-.35, -.39], [.35, -.39], [-.35, .3], [.35, .3]];
        points.forEach(([u, v], j) => plant(p, stage, u, v, j));
        if (!p.weed) p.weeds.forEach((w, j) => {
          if (w.g) return;
          const u = (w.x - 512) / 800, v = .19 - (j % 2) * .45;
          for (const side of [-1, 1]) part(weeds, 0x91a950, u + side * .045, .22, v, .035, .105, .042).rotation.z = side * .54;
        });
        p.heaps.forEach(([u, v]) => part(marks, p.hc || 0x6d4c37, (u - 512) / 730, .18, (v - 485) / 280, .115, .064, .077));
        if (p.tr) part(marks, 0xf4c776, .57, .38, .54, .064, .064, .064);
      }
      if (p.sc) {
        part(marks, 0xb89666, -.46, .41, -.53, .04, .57, .04, box);
        part(marks, 0xb9916b, -.46, .56, -.53, .27, .055, .05, box);
        part(marks, 0xd3a96c, -.46, .72, -.53, .1, .088, .092);
      }
    }
    function animate(t) {
      const elapsed = t - since;
      plants.rotation.z = .021 * Math.sin(t * 1.8 + x);
      if (acted === 'harvest' && elapsed < .42) {
        plants.position.y = elapsed * 1.2;
        plants.scale.setScalar(1 - elapsed * 1.7);
      } else {
        plants.position.y = 0;
        plants.scale.setScalar(1);
      }
      effect.forEach((o, j) => {
        o.visible = acted === 'water' && elapsed < .68;
        if (!o.visible) return;
        const fall = (elapsed * 2.8 + j / 7) % 1;
        o.position.set(Math.sin(j * 2.4) * .49, .17 + (1 - fall * fall) * .86, Math.cos(j * 2.4) * .49);
      });
    }
    return { bed: root, sync, animate, act(k, t) { acted = k; since = t; } };
  }
  function animalModel(a, art) {
    const {part}=art, root=new G.Group(), head=new G.Group(), feet=[new G.Group(),new G.Group()];
    root.add(head,...feet);
    const shades={
      chicken:[0xd9a16b,0xf8e9cc,0x766663,0xc4774c],
      turkey:[0x9a7c64,0xf0dcc6,0x8b7385],
      pig:[0xeab1ac,0xf2cfba,0xa77b68,0xe99a9d],
      dairy:[0x554b45,0x946849,0x797581,0xc28e59],
      beef:[0xc08a55,0x946745,0xe1c391,0x655955]
    };
    const sp=a.sp, color=shades[sp][a.skin]||shades[sp][0];
    const bird=sp==='chicken'||sp==='turkey', pig=sp==='pig', dairy=sp==='dairy';
    const body=dairy?0xf3e9d8:color;
    const w=bird?.24:pig?.35:.34, h=bird?.38:pig?.37:.57, d=bird?.32:pig?.47:.57;
    const footY=bird?.16:pig?.22:.36;
    part(root,body,0,h,0,w,bird?.25:.32,d);
    if(dairy)for(const side of [-1,1]){
      part(root,color,side*.296,.64,.08,.056,.167,.19).rotation.z=side*.3;
      part(root,color,side*.25,.46,-.31,.082,.13,.13);
    }
    head.position.set(0,h+.16,d*.79);
    part(head,body,0,.064,bird?.035:.15,bird?.135:.205,bird?.17:.225,bird?.14:.245);
    for(const side of [-1,1]){
      part(head,0x352b28,side*(bird?.095:.145),.123,bird?.127:.30,.033,.039,.033);
      part(head,0xfff8ea,side*(bird?.107:.155),.138,bird?.149:.319,.010,.012,.010);
      if(!bird){
        const ear=part(head,body,side*.188,.227,.108,.065,.108,.062);
        ear.rotation.z=-side*.55;
        if(!pig&&(sp==='beef'||a.m))part(head,0xe4c9a1,side*.192,.311,.126,.043,.103,.051).rotation.z=-side*.49;
      }
    }
    if(bird){
      part(head,0xe6ae62,0,.05,.177,.07,.043,.081);
      part(head,0xc97366,0,sp==='chicken'?.229:-.041,.04,.057,.09,.09);
      const fan=sp==='turkey'?7:3;
      for(let i=0;i<fan;i++){
        const angle=(i-(fan-1)/2)*(fan===7?.32:.22);
        const plume=part(root,i%2?0xba9a79:color,Math.sin(angle)*.34,h+.14+Math.cos(angle)*.19,-d*.89,.106,.30,.068);
        plume.rotation.set(-.45,0,-angle);
      }
    }else{
      const muzzle=pig?0xe49c97:0xd2ad94;
      part(head,muzzle,0,.014,.345,.156,.10,.098);
      for(const side of [-1,1])part(head,0x88605b,side*.056,.028,.428,.027,.021,.014);
      part(root,body,0,h+.098,-d*.97,.047,.051,.14).rotation.x=-.46;
    }
    feet.forEach((foot,i)=>{
      foot.position.set(0,footY,0);
      const side=i?1:-1;
      for(const z of bird?[.03]:[-d*.56,d*.57]){
        part(foot,bird?0xd9a065:body,side*w*.64,-footY*.44,z,.054,footY*.56,.057);
        part(foot,bird?0xd9a065:0x796557,side*w*.64,.039-footY,z+.036,.063,.041,.086);
      }
    });
    return {a:root,head,feet,footY};
  }
  return { shapes, field, animalModel };
})();
