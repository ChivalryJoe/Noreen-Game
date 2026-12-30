'use strict';
/* ===== 動物攝影師:任務單(第 10 關起)=====
   接在 adv.js 的 GAMES.photo 後面:舊的 9 關照舊,關卡帶 job 的才走這裡的玩法。
   規則(PH.mk ~ PH.stars)不碰 DOM,交接工具/solver/photo_check.mjs 直接拿來跑;畫面在最下面的 GAMES.photo。 */
const PH = { W: 742, H: 470, SZ: 150, Z: 1.6, TOL: [55, 75] };      // 場景大小、動物大小、靠近的放大倍數、鏡頭中心離動物多近才算對準 [遠, 近]
PH.TIME = { day: ['☀️', '白天', '日行性'], dusk: ['🌇', '黃昏', '晨昏活動'], night: ['🌙', '夜晚', '夜行性'] };

/* ---------- 動物:n 名字、safe 靠近幾毫秒會被嚇跑、hid 怎麼躲、snd 叫聲(rhythm.js)、cut 不要畫的部分、P 可以動的部分、A 會輪流做的動作 ----------
   座標是 400×400 的格子(整張圖等比例置中)。P:poly 從原圖剪下來的範圍、svg 自己畫的、o 轉動的中心、u 畫在身體後面。
   A:n 動作、know 這個動作代表什麼、warn 正在警戒(靠近更容易嚇跑)、mv(q) 位移、d(q, w) 姿勢、fx 看得懂動作的線索。
   d 回傳 { b 身體, 部位名稱, fx }:每一個是 [右移, 下移, 旋轉, 橫向倍數, 縱向倍數, 不透明度]。q 是這個動作做到哪裡(0~1),w 是來回擺動(−1~1)。 */
const phBox = y => [[0, y], [400, y], [400, 400], [0, 400]];
const phRings = (x, y, f = 1) => `<g fill="none" stroke="#fff" stroke-width="16" stroke-linecap="round">${[40, 74, 108].map(r => `<path d="M${x + f * r * .55} ${y - r * .84}Q${x + f * r * 1.45} ${y} ${x + f * r * .55} ${y + r * .84}"/>`).join('')}</g><g fill="none" stroke="#e8590c" stroke-width="8" stroke-linecap="round">${[40, 74, 108].map(r => `<path d="M${x + f * r * .55} ${y - r * .84}Q${x + f * r * 1.45} ${y} ${x + f * r * .55} ${y + r * .84}"/>`).join('')}</g>`;
const phLeaf = (x, y, a, c = '#6aa84f') => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0Q28 -26 62 0Q28 26 0 0Z" fill="${c}" stroke="#2f5d2a" stroke-width="6"/>`;
const phBerry = (x, y, r = 16) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d6336c" stroke="#5c1230" stroke-width="6"/>`;
const phScent = (x, y) => `<g fill="none" stroke="#845ef7" stroke-width="9" stroke-linecap="round">${[0, 34, 68].map(d => `<path d="M${x + d} ${y}q-14 -18 0 -34t0 -34"/>`).join('')}</g>`;
PH.AN = {
  tide: {
    n: '招潮蟹', safe: 4200, hid: '躲回洞裡了',
    P: {
      claw: { poly: [[209, 234], [203, 198], [218, 176], [213, 140], [214, 80], [240, 10], [330, 0], [410, 30], [410, 150], [380, 222], [300, 246], [240, 246]], o: [220, 214] },
      small: { poly: [[4, 185], [76, 185], [84, 212], [92, 232], [78, 252], [50, 264], [4, 278]], o: [86, 236] }
    },
    A: {
      wave: { n: '揮動大螯', know: '雄招潮蟹舉起大螯揮動,是在求偶,也在向別的雄蟹宣示地盤。', d: (q, w) => ({ claw: [0, 0, 12 + w * 34], fx: [0, 0, 0, 1, 1, .5 + w * .5] }), fx: '<g fill="none" stroke="#e8590c" stroke-width="10" stroke-linecap="round"><path d="M330 -14Q420 10 432 100"/><path d="M352 -50Q462 -20 474 92"/></g>' },
      eat: { n: '用小螯挖泥吃', know: '招潮蟹用小螯把泥送進嘴裡,濾出藻類等有機物,再把剩下的泥吐成一顆顆小泥球。', d: (q, w) => ({ claw: [0, 0, 62], small: [0, 0, 60 + w * 60], b: [0, 6, 0] }), fx: '<g fill="#8a6a4a" stroke="#4a3322" stroke-width="5"><circle cx="70" cy="362" r="15"/><circle cx="110" cy="376" r="13"/><circle cx="148" cy="364" r="15"/><circle cx="186" cy="378" r="12"/></g>' },
      walk: { n: '橫著走路', know: '大多數螃蟹都橫著走,可以很快往左或往右逃,天敵不容易抓到。招潮蟹遇到危險,就會躲回自己的洞裡。', mv: q => [Math.sin(q * 6.283) * 34, 0], d: (q, w) => ({ claw: [0, 0, 62], b: [0, Math.abs(w) * -8, w * 2] }), fx: '<g stroke="#8a6a4a" stroke-width="9" stroke-linecap="round"><path d="M-40 300h48M-56 330h52M392 300h48M404 330h52"/></g>' }
    }
  },
  mud: {
    n: '彈塗魚', safe: 3400, hid: '鑽進泥洞裡了',
    cut: [[[0, 262], [42, 262], [48, 278], [105, 282], [112, 252], [138, 252], [148, 288], [190, 296], [228, 288], [230, 262], [288, 266], [316, 252], [346, 268], [400, 272], [400, 400], [0, 400]]],
    P: { fin: { poly: [[178, 148], [172, 84], [196, 56], [240, 48], [296, 74], [326, 122], [318, 176], [294, 194], [250, 176], [210, 158]], o: [236, 172], u: 1 } },
    A: {
      fin: { n: '張開背鰭', know: '彈塗魚張開背鰭,可能是在威嚇闖進地盤的對手;繁殖季的雄魚也會張開背鰭求偶。', d: (q, w) => ({ fin: [0, 4, 0, 1.25 + w * .12, 1.5 + w * .2] }), fx: '<g stroke="#e8590c" stroke-width="10" stroke-linecap="round"><path d="M170 20l-22 -36M240 -6v-42M312 20l24 -34"/></g>' },
      roll: { n: '側身打滾', know: '彈塗魚在水外面會用皮膚呼吸,皮膚一定要濕。在泥水裡打滾,就能保持濕潤。', d: q => ({ fin: [0, 0, 0, .8, .25], b: [0, 26, q * 720] }), fx: '<g fill="#7fb8c9" stroke="#3c6f80" stroke-width="5"><ellipse cx="200" cy="342" rx="190" ry="26"/><path d="M30 300q-24 -36 0 -56q22 26 0 56zM370 300q-24 -36 0 -56q22 26 0 56zM-6 336q-22 -26 -4 -44q22 16 4 44zM406 336q-22 -26 -4 -44q22 16 4 44z"/></g>' },
      jump: { n: '跳起來', know: '繁殖季的雄彈塗魚會在泥灘上跳來跳去,吸引雌魚注意。', mv: q => [0, -Math.abs(Math.sin(q * 9.42)) * 70], d: (q, w) => ({ fin: [0, 0, 0, .8, .25], b: [0, 0, 14 + w * 10] }), fx: '<g fill="none" stroke="#6b4a2e" stroke-width="10" stroke-linecap="round"><path d="M110 330v50M200 340v60M290 330v50"/></g>' }
    }
  },
  hermit: {
    n: '寄居蟹', safe: 5000, hid: '縮得[˙ㄉㄜ]緊緊的,不出來了', cut: [phBox(346)],
    P: {
      hole: { svg: '<path d="M88 338Q78 200 150 132Q222 82 288 114Q340 190 306 292Q256 346 180 346Z" fill="#f7e3bd" stroke="#5c3a1e" stroke-width="10"/><ellipse cx="212" cy="238" rx="80" ry="82" fill="#5b3a26" stroke="#3a2416" stroke-width="8"/>', u: 1 },
      claw: { poly: [[288, 204], [318, 186], [338, 178], [410, 178], [410, 346], [318, 346], [298, 292], [286, 250]], o: [302, 226] },
      crab: { poly: [[84, 346], [95, 290], [112, 240], [135, 200], [170, 172], [215, 165], [203, 145], [208, 106], [250, 102], [264, 150], [284, 150], [280, 104], [330, 88], [356, 104], [352, 150], [338, 178], [318, 186], [288, 204], [286, 250], [298, 292], [318, 346]], o: [210, 235] },
      lid: { svg: '<path d="M150 210Q170 168 226 178Q286 196 268 250Q250 300 196 292Q142 270 150 210Z" fill="#f4703a" stroke="#5c2a12" stroke-width="10"/><path d="M168 240Q214 246 262 226" fill="none" stroke="#5c2a12" stroke-width="8"/>' }
    },
    A: {
      hide: { n: '縮進殼裡', know: '寄居蟹的肚子很軟,遇到危險就縮進殼裡,再用螯擋住殼口。', d: q => ({ crab: [0, 0, 0, .3, .3, q < .08 ? 1 : 0], claw: [0, 0, 0, .3, .3, 0], lid: [0, 0, 0, 1, 1, q < .08 ? 0 : 1], b: [0, 0, 0] }), fx: '' },
      eat: { n: '用螯夾東西吃', know: '寄居蟹會吃水裡的碎屑和死掉的小動物,是海邊的清道夫。', d: (q, w) => ({ hole: [0, 0, 0, 1, 1, 0], lid: [0, 0, 0, 1, 1, 0], claw: [0, 0, 45 + w * 45] }), fx: phLeaf(300, 366, 0) + phLeaf(250, 372, 180) + phLeaf(330, 360, -50) },
      walk: { n: '背[ㄅㄟ]著殼走路', mv: q => [Math.sin(q * 6.283) * 26, 0], d: (q, w) => ({ hole: [0, 0, 0, 1, 1, 0], lid: [0, 0, 0, 1, 1, 0], b: [0, 0, w * 5] }), fx: '<g stroke="#8a6a4a" stroke-width="9" stroke-linecap="round"><path d="M-30 330h48M-44 356h40"/></g>' }
    }
  },
  barbet: {
    n: '五色鳥', safe: 4200, hid: '飛走了', snd: 'barbet', P: {},
    A: {
      peck: { n: '啄樹幹挖洞', know: '五色鳥會用粗粗的嘴自己啄樹幹,挖洞當巢。用過的舊樹洞,別的動物還可以住進去。', d: (q, w) => ({ b: [w * 16, w * 6, 8 + w * 9] }), fx: '<ellipse cx="432" cy="112" rx="28" ry="38" fill="#2c1c10" stroke="#5f4430" stroke-width="8"/><g fill="#e8c08a" stroke="#4a3322" stroke-width="5"><path d="M352 190l24 8l-14 18zM380 232l22 -4l-6 22zM340 256l20 10l-18 14z"/></g>' },
      call: { n: '叩叩叩地[˙ㄉㄜ]叫', know: '五色鳥一直發出像敲木魚的「叩、叩、叩」,可能是在求偶,也可能是在宣示地盤。', d: (q, w) => ({ b: [0, 0, -8], fx: [0, 0, 0, 1, 1, 1], sac: [0, 0, 0, .85 + w * .3, .85 + w * .3] }), fx: phRings(388, 90) },
      eat: { n: '吃果子', know: '五色鳥主要吃果實,種子跟著糞便排出來,就幫樹木播種了。', d: (q, w) => ({ b: [0, 0, 6 + w * 6] }), fx: `<path d="M300 -20Q440 20 470 130" fill="none" stroke="#6b4a2e" stroke-width="12"/>${phLeaf(420, 20, 20)}${phLeaf(462, 90, 60)}${phBerry(402, 116, 20)}${phBerry(440, 150, 18)}${phBerry(446, 60, 18)}` }
    }
  },
  lanque: {
    n: '台灣藍鵲', safe: 4200, hid: '飛走了', snd: 'bluepie', P: {},
    A: {
      hide: { n: '藏食物', know: '台灣藍鵲會把吃不完的食物藏起來,用葉子蓋好,以後再回來吃。', d: (q, w) => ({ b: [-6, 26, -24 + w * 7] }), fx: `<ellipse cx="0" cy="352" rx="66" ry="30" fill="#a9a59a" stroke="#4a4a44" stroke-width="7"/>${phBerry(12, 322, 17)}${phLeaf(-44, 330, -10, '#c9922e')}${phLeaf(-10, 350, 20)}${phLeaf(24, 326, 160, '#c9922e')}` },
      call: { n: '張開嘴巴大叫', know: '台灣藍鵲遇到危險會發出警戒叫聲。有人或動物靠近鳥巢時,牠們還會主動攻擊,把對方趕走。', warn: 1, d: (q, w) => ({ b: [0, 0, 8 + w * 4] }), fx: phRings(4, 130, -1) },
      rest: { n: '站著休息', d: (q, w) => ({ b: [0, 0, w * 1.5] }), fx: '' }
    }
  },
  muntjac: {
    n: '山羌', safe: 6500, hid: '跑進樹叢裡了', snd: 'sealion',
    P: {
      neck: { svg: '<path d="M168 206Q190 170 236 186L286 236Q280 286 244 270L196 262Q170 240 168 206Z" fill="#b8652b" stroke="#4a2a14" stroke-width="8"/>', u: 1 },
      head: { poly: [[80, 44], [130, -12], [300, -12], [384, 30], [376, 130], [352, 212], [300, 226], [262, 212], [215, 206], [180, 188], [120, 150]], o: [206, 192] }
    },
    A: {
      eat: { n: '低頭吃嫩葉', know: '山羌會吃嫩葉、嫩芽和果子。清晨和黃昏,是牠們最活躍的時候。', d: (q, w) => ({ head: [40, 74, 42 + w * 6] }), fx: `<g transform="translate(46 -14)"><path d="M352 406V280M326 406V310M382 406V296" fill="none" stroke="#3f7d33" stroke-width="10"/>${phLeaf(352, 284, -70)}${phLeaf(352, 300, -20)}${phLeaf(382, 304, -30)}${phLeaf(382, 340, 10)}${phLeaf(326, 350, 160)}</g>` },
      up: { n: '抬頭豎起耳朵', know: '山羌抬起頭、豎起耳朵看過來,可能是在警戒。看到這個動作,就該停下來或往後退。', warn: 1, d: q => ({ neck: [0, 0, 0, 1, 1, 0], head: [0, -12, q % .5 < .25 ? -5 : 7, 1.08, 1.08] }), fx: '<g stroke="#e03131" stroke-width="13" stroke-linecap="round"><path d="M400 -10v58M400 82v2M78 40l-34 -18M70 84h-38M356 18l22 -24"/></g>' },
      bark: { n: '像狗一樣大叫', know: '山羌覺得附近有危險,會發出像狗叫的聲音。聽到牠大叫,就該往後退。', warn: 1, d: (q, w) => ({ neck: [0, 0, 0, 1, 1, 0], head: [w * 5, -6, -14 + w * 6] }), fx: phRings(346, 150) }
    }
  },
  bat: {
    n: '蝙蝠', safe: 3600, hid: '飛遠了',
    P: {
      l: { poly: [[-10, 130], [100, 142], [128, 190], [136, 240], [122, 304], [-10, 304]], o: [126, 210] },
      r: { poly: [[278, 210], [296, 150], [410, 130], [410, 304], [296, 304], [284, 244]], o: [286, 214] }
    },
    A: {
      fly: { n: '飛來飛去捉蟲', know: '小型蝙蝠在黃昏飛出來捉蚊子和飛蛾。牠會發出超音波,再聽回聲找到獵物,這叫回聲定位。', mv: q => [Math.sin(q * 6.283) * 80, Math.sin(q * 12.57) * 22], d: q => { const f = Math.sin(q * 75); return { l: [0, 0, f * 32], r: [0, 0, -f * 32], b: [0, f * -6, 0] }; }, fx: '<g fill="#f1e3b8" stroke="#5a4a2e" stroke-width="6"><path d="M430 60q-34 -40 -50 -8q4 26 50 8q46 18 50 -8q-16 -32 -50 8z"/><path d="M-30 330q-26 -30 -38 -6q4 20 38 6q34 14 38 -6q-12 -24 -38 6z"/></g>' },
      hang: { n: '倒掛休息', know: '蝙蝠倒掛的時候,身體的重量會把腳爪拉緊,不用出力也不會掉下來;腳一鬆開,就能馬上起飛。', d: (q, w) => ({ b: [0, 24, 180 + w * 3], l: [0, 0, 0, .3, 1], r: [0, 0, 0, .3, 1] }), fx: '<path d="M-60 34Q200 6 460 40" fill="none" stroke="#4a3322" stroke-width="30" stroke-linecap="round"/><path d="M-56 32Q200 4 456 38" fill="none" stroke="#8d6b4c" stroke-width="18" stroke-linecap="round"/>' }
    }
  },
  nightHeron: {
    n: '夜鷺', safe: 4200, hid: '飛走了', cut: [[[0, 350], [116, 350], [120, 388], [282, 388], [286, 350], [400, 350], [400, 400], [0, 400]]],
    P: {
      neck: { svg: '<path d="M196 200Q190 60 226 40L292 40Q318 90 304 200Z" fill="#f8f1ea" stroke="#3a2a20" stroke-width="9"/>', u: 1 },
      head: { poly: [[8, 192], [14, 60], [140, 0], [300, 0], [390, 110], [386, 152], [306, 162], [228, 152], [142, 130], [80, 192]], o: [240, 130] }
    },
    A: {
      wait: { n: '伸長脖子盯著水面', know: '夜鷺會站在水邊,伸長脖子,一動也不動。等小魚靠近,再一口啄住。', d: q => ({ neck: [0, 0, 0], head: [16, -84, 14] }), fx: '<g stroke="#1c7ed6" stroke-width="8" stroke-linecap="round" stroke-dasharray="4 20"><path d="M400 70L440 370"/></g><g fill="#74c0fc" stroke="#1c5d8c" stroke-width="6"><path d="M392 384q26 -22 52 0q-26 22 -52 0zM392 384l-20 -13v26z"/></g>' },
      rest: { n: '縮著脖子休息', know: '夜鷺不找食物的時候,常常把脖子縮起來休息,看起來圓圓的,像駝著背。', d: (q, w) => ({ neck: [0, 0, 0, 1, 1, 0], head: [-6, 34 + w * 2, 0] }), fx: '' },
      catch: { n: '彎下身子啄魚', d: (q, w) => ({ neck: [0, 0, 0, 1, 1, 0], b: [0, 34, 44 + w * 8] }), fx: '<g fill="#a5d8ff" stroke="#1c5d8c" stroke-width="6"><path d="M300 380q-20 -40 2 -62q20 26 -2 62zM360 372q-10 -44 18 -60q12 32 -18 60zM252 384q-34 -22 -26 -50q30 14 26 50z"/><ellipse cx="310" cy="390" rx="90" ry="14"/></g>' }
    }
  },
  owl: {
    n: '領角鴞', safe: 4600, hid: '飛走了', snd: 'owl', cut: [[[0, 366], [138, 366], [146, 382], [272, 382], [280, 362], [400, 362], [400, 400], [0, 400]]],
    P: {
      head: { poly: [[110, 0], [330, 0], [334, 176], [318, 212], [250, 236], [180, 224], [128, 196], [104, 160]], o: [220, 130] },
      back: { svg: '<path d="M122 66Q112 20 134 14Q160 44 176 56Q220 42 262 56Q292 40 312 14Q330 40 316 92Q340 150 306 206Q222 240 132 200Q96 140 122 66Z" fill="#a08264" stroke="#3a2416" stroke-width="10"/><g fill="none" stroke="#5f4430" stroke-width="8" stroke-linecap="round"><path d="M168 96q16 18 32 0M222 96q16 18 32 0M150 136q16 18 32 0M206 136q16 18 32 0M258 136q16 18 32 0M176 176q16 18 32 0M232 176q16 18 32 0"/></g>', o: [220, 130] },
      lid: { svg: '<g fill="#a08264" stroke="#3a2416" stroke-width="7"><circle cx="206" cy="133" r="28"/><circle cx="286" cy="131" r="25"/></g><g fill="none" stroke="#2c1c10" stroke-width="8" stroke-linecap="round"><path d="M184 136q22 18 44 0M266 134q20 16 40 0"/></g>' }
    },
    A: {
      call: { n: '發出低低的叫聲', know: '領角鴞常常每隔幾秒叫一聲,聲音低沉又短促。雄鳥用叫聲宣示領域,也吸引雌鳥。', d: (q, w) => ({ back: [0, 0, 0, 0, 1, 0], lid: [0, 0, 0, 1, 1, 0], sac: [0, 0, 0, .85 + w * .3, .85 + w * .3] }), fx: phRings(330, 150) },
      turn: { n: '把頭轉到背後', know: '貓頭鷹的眼睛不能轉動,想看旁邊只能轉頭。牠的頭大約可以轉 270 度。', d: q => { const c = Math.cos(Math.min(1, q * 5, (1 - q) * 5) * Math.PI); return { head: [0, 0, 0, Math.max(0, c), 1, c > 0 ? 1 : 0], back: [0, 0, 0, Math.max(0, -c), 1, c > 0 ? 0 : 1], lid: [0, 0, 0, 1, 1, 0] }; }, fx: '<g fill="none" stroke="#e8590c" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"><path d="M70 -6Q220 -70 372 -6"/><path d="M340 -36l34 32l-44 14"/></g>' },
      rest: { n: '閉著眼睛休息', d: (q, w) => ({ back: [0, 0, 0, 0, 1, 0], head: [0, w * 2, 0], lid: [0, w * 2, 0] }), fx: '' }
    }
  },
  civet: {
    n: '白鼻心', safe: 5200, hid: '爬到樹上躲起來了', cut: [[[0, 386], [212, 386], [222, 362], [290, 360], [400, 350], [400, 400], [0, 400]]],
    P: { fruit: { poly: [[270, 216], [300, 190], [410, 198], [410, 292], [280, 292], [264, 244]], o: [302, 248] } },
    A: {
      eat: { n: '吃果子', know: '白鼻心什麼都吃,最愛的是水果。牠會在夜裡爬上樹,找成熟的果實。', d: (q, w) => ({ fruit: [6, -52 + w * 14, -8], b: [0, 0, w * 2] }), fx: '<g fill="#c94f6d" stroke="#5c1230" stroke-width="4"><circle cx="380" cy="216" r="8"/><circle cx="398" cy="252" r="7"/><circle cx="372" cy="280" r="7"/></g>' },
      climb: { n: '爬樹', know: '白鼻心的爪子和腳掌肉墊很特別,是爬樹高手。白天牠會躲在樹洞或岩洞裡休息。', mv: q => [0, 30 - Math.sin(q * 3.1416) * 70], d: (q, w) => ({ fruit: [0, 0, 0, 1, 1, 0], b: [w * 4, 0, -62 + w * 4] }), fx: '<g fill="none" stroke="#e8590c" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"><path d="M60 330V210M34 240l26 -30l26 30M96 380v-50"/></g><g fill="none" stroke="#e8c08a" stroke-width="7" stroke-linecap="round"><path d="M346 250l10 34M364 246l10 34M382 242l10 34"/></g>' },
      sniff: { n: '低頭聞味道', d: (q, w) => ({ fruit: [0, 0, 0, 1, 1, 0], b: [10, 34, 26 + w * 4] }), fx: phScent(388, 384) }
    }
  },
  treeFrog: {
    n: '莫氏樹蛙', safe: 3600, hid: '跳進草叢裡了', snd: 'frog', P: {},
    A: {
      call: { n: '鼓起鳴囊叫', know: '只有雄蛙會鼓起鳴囊大聲叫。鳴囊能讓聲音更響亮,把雌蛙吸引過來。', d: (q, w) => ({ sac: [0, 0, 0, 1.05 + w * .4, 1.05 + w * .4], b: [0, 0, -4] }), fx: phRings(396, 110) },
      jump: { n: '往上跳', mv: q => [0, -Math.abs(Math.sin(q * 9.42)) * 74], d: () => ({ b: [0, 0, -16] }), fx: '<g fill="none" stroke="#2f5d2a" stroke-width="10" stroke-linecap="round"><path d="M110 372v44M200 378v54M290 372v44"/></g>' },
      rest: { n: '趴著不動', d: (q, w) => ({ b: [0, 14, 0, 1.04, .92 + w * .01] }), fx: '' }
    }
  },
  leopardCat: {
    n: '石虎', safe: 3000, hid: '走進草叢裡了', cut: [phBox(388)],
    P: {
      neck: { svg: '<ellipse cx="136" cy="190" rx="50" ry="36" fill="#e9bf80" stroke="#4a3018" stroke-width="7"/>', u: 1 },
      head: { poly: [[-10, -10], [262, -10], [262, 120], [230, 176], [186, 188], [150, 196], [94, 192], [70, 188], [-10, 196]], o: [136, 176] }
    },
    A: {
      look: { n: '抬頭看四周', warn: 1, d: (q, w) => ({ head: [0, -10, w * 9, 1.05, 1.05] }), fx: '<g stroke="#e03131" stroke-width="13" stroke-linecap="round"><path d="M290 0v58M290 90v2"/></g>' },
      sniff: { n: '低頭聞味道', know: '石虎會用大小便留下氣味,宣示地盤,也用氣味和別的石虎溝通。', d: (q, w) => ({ head: [-6, 62, -26 + w * 5] }), fx: phScent(-44, 384) },
      stalk: { n: '壓低身體前進', know: '石虎擅長[ㄔㄤˊ]埋伏。牠壓低身體慢慢靠近老鼠等小動物,再突然撲上去。', mv: q => [20 - q * 60, 0], d: (q, w) => ({ head: [-24, 34, 0], b: [0, 66 + w * 3, 0, 1.12, .62] }), fx: '<g fill="#5f9a45" stroke="#2f5d2a" stroke-width="5"><path d="M-20 396l14 -88l16 88zM50 396l10 -64l18 64zM330 396l14 -84l18 84zM390 396l10 -66l18 66z"/></g>' }
    }
  }
};
// 叫的時候鼓起來的喉嚨、鳴囊,畫在身體上面(五色鳥的喉嚨鼓動只查到同屬的鳥,所以只畫、不寫成句子)
PH.SAC = {
  barbet: ['<ellipse cx="292" cy="172" rx="46" ry="36" fill="#ffe14d" stroke="#7a6410" stroke-width="7"/>', [286, 160]],
  owl: ['<ellipse cx="236" cy="222" rx="46" ry="30" fill="#fff6e0" stroke="#6b4a2e" stroke-width="7"/>', [236, 216]],
  treeFrog: ['<ellipse cx="322" cy="206" rx="56" ry="50" fill="#fff3a8" fill-opacity=".92" stroke="#7a7a1c" stroke-width="7"/><path d="M296 186q14 -16 34 -14" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>', [300, 184]]
};
Object.entries(PH.SAC).forEach(([k, [svg, o]]) => { PH.AN[k].P.sac = { svg, o, off: 1 }; });

/* ---------- 誰在什麼時候出現、站在哪裡(x、y 是身體中心)---------- */
PH.CAST = {
  mud: { day: [['tide', 128, 330], ['mud', 372, 226], ['hermit', 596, 350]] },
  wood: {
    day: [['barbet', 320, 108], ['lanque', 230, 372]],
    dusk: [['muntjac', 150, 352], ['bat', 468, 112], ['nightHeron', 604, 340]],
    night: [['owl', 150, 122], ['civet', 372, 296], ['treeFrog', 622, 366]]
  }
};
PH.timeOf = (sc, k) => Object.keys(PH.CAST[sc]).find(tm => PH.CAST[sc][tm].some(c => c[0] === k));

/* ---------- 關卡:sc 場景、tm 要自己選時段、nr 可以靠近、D 每個動作幾毫秒、T 任務 [動物, 動作, { near / far 指定距離、q 只寫線索 }]、k3 第 3 顆星 { near 至少幾張近拍、sw 最多選幾次時段 } ---------- */
PH.LV = [
  { t: '沒有發光提示了。先看任務單,找到對的動物,等牠做出任務上的動作,再按快門', sc: 'mud', D: 4000, T: [['tide', 'wave'], ['mud', 'fin'], ['hermit', 'hide'], ['tide', 'walk']], k3: {}, rules: ['完成全部任務', '拍錯不超過 2 次', '一次都沒有拍錯'] },
  { t: '距離:走近拍得[˙ㄉㄜ]比較大,分數比較高。可是靠太近、待[ㄉㄞ]太久,動物會躲起來', sc: 'mud', D: 3800, nr: 1, T: [['mud', 'roll'], ['tide', 'eat'], ['hermit', 'eat'], ['mud', 'jump']], k3: { near: 3 }, rules: ['完成全部任務', '拍錯和嚇跑動物,合計不超過 2 次', '沒有拍錯、沒有嚇跑動物,而且至少 3 張近拍'] },
  { t: '時段:白天、黃昏、夜晚出現的動物不一樣。先讀完任務單,再選時段', sc: 'wood', D: 3800, tm: 1, T: [['treeFrog', 'call'], ['barbet', 'eat'], ['bat', 'fly'], ['nightHeron', 'wait']], k3: { sw: 3 }, rules: ['完成全部任務', '拍錯不超過 2 次', '沒有拍錯,而且只選了 3 次時段'] },
  { t: '看動物的臉色:牠放鬆的時候可以慢慢靠近,抬頭警戒或大叫就要後退。築巢的鳥只能遠拍', sc: 'wood', D: 3600, tm: 1, nr: 1, T: [['muntjac', 'eat', { near: 1 }], ['barbet', 'peck', { far: 1 }], ['civet', 'climb', { near: 1 }], ['lanque', 'hide', { near: 1 }]], k3: { sw: 3 }, rules: ['完成全部任務', '拍錯和嚇跑動物,合計不超過 2 次', '沒有拍錯、沒有嚇跑動物,而且只選了 3 次時段'] },
  { t: '線索任務:任務單不寫名字,只寫線索。先推理是誰、什麼時候出來', sc: 'wood', D: 3300, tm: 1, nr: 1, T: [['bat', 'hang', { q: '牠用腳爪勾住樹枝休息,不用出力也不會掉下來。' }], ['owl', 'turn', { near: 1, q: '眼睛不能轉動,想看後面要轉頭。' }], ['barbet', 'call', { q: '牠的叫聲像敲木魚,正在宣示地盤。' }], ['muntjac', 'bark', { q: '牠察覺到危險,發出像狗叫的聲音。' }]], k3: { sw: 3 }, rules: ['完成全部任務', '拍錯和嚇跑動物,合計不超過 2 次', '沒有拍錯、沒有嚇跑動物,而且只選了 3 次時段'] },
  { t: '頭目關:稀有動物只出現一下子。先從腳印和叫聲判斷是誰、會從哪裡出來,把鏡頭擺好再等牠', sc: 'wood', D: 2900, boss: 1, T: [['muntjac', 'eat'], ['owl', 'turn'], ['leopardCat', 'stalk']], k3: {}, rules: ['拍到 3 種動物', '判斷錯、拍錯、錯過,合計不超過 2 次', '每一種都第一次就判斷對、拍對'] }
];
PH.LV.forEach((L, i) => { L.job = i + 1; });
MGL.photo.push(...PH.LV);
MG_NEW.photo = 10;
MG_CH.photo = [{ n: '抓準瞬間', em: '📸', k: 9 }, { n: '任務單', em: '📋', k: 6 }];

/* ---------- 頭目關:出沒的地方和線索 ---------- */
PH.SPOT = { t1: ['左邊的樹枝', 132, 124], t2: ['右邊的樹枝', 592, 112], grass: ['草叢', 108, 348], rock: ['大石頭旁', 386, 350], water: ['水邊', 612, 330] };
PH.WHO = ['muntjac', 'leopardCat', 'owl', 'civet'];
PH.BOSS = [      // tm 時段、q 這次要拍誰的線索、who 選錯時的說明、place 擺錯時的說明
  { tm: 'dusk', q: '害羞的小型鹿,黃昏會出來吃嫩葉。腳印是兩瓣的蹄印。', who: '再想想:哪一種動物是鹿,而且腳印是兩瓣的蹄印?', place: '兩瓣的蹄印才是鹿的,三根趾頭的是鳥的腳印。看蹄印通到哪裡。' },
  { tm: 'night', q: '夜裡捕獵的鳥。牠用飛的,很少留下腳印,要靠叫聲找牠。', who: '再想想:哪一種動物是鳥,而且晚上才出來捕獵?', place: '牠用飛的,地上的腳印不是牠的。看叫聲從哪一根樹枝傳出來。' },
  { tm: 'night', q: '台灣現存唯一的原生貓科動物。走路時爪[ㄓㄨㄚˇ]子收起來,腳印通常看不到爪痕。', who: '再想想:哪一種動物是貓科?名字有「貓」或長得像貓,不一定是貓科。', place: '有爪痕的是狗的腳印。找沒有爪痕的那一排,趾頭朝哪邊,牠就往哪邊走。' }
];
const phFrom = { grass: [250, 462], rock: [470, 464], water: [560, 464] };
PH.bossSet = (i, rnd) => {      // 每一輪重新安排:real 真的會出來的地方、trail 腳印 [種類, 從哪裡, 到哪裡]、call 叫聲在哪裡
  const g = ['grass', 'rock', 'water'].sort(() => rnd() - .5), at = s => PH.SPOT[s].slice(1);
  if (i === 0) return { real: g[0], trail: [['hoof2', phFrom[g[0]], at(g[0])], ['bird3', phFrom[g[1]], at(g[1])]] };
  if (i === 1) { const t = rnd() < .5 ? 't1' : 't2'; return { real: t, call: t, trail: [['hoof2', phFrom[g[0]], at(g[0])], ['bird3', phFrom[g[1]], at(g[1])]] }; }
  const side = rnd() < .5 ? 'grass' : 'water', P = rnd() < .5 ? ['rock', side] : [side, 'rock'], other = side === 'grass' ? 'water' : 'grass';      // 石虎從 P[0] 走到 P[1];狗的腳印通到 P[0],只看「哪裡有腳印」會選錯
  return { real: P[1], trail: [['cat', at(P[0]), at(P[1])], ['dog', phFrom[P[0]], at(P[0])], ['hoof2', phFrom[other], at(other)]] };
};

/* ---------- 規則(純函式)---------- */
PH.mk = (L, rnd = Math.random) => {
  const st = { L, rnd, t: 0, tm: null, near: false, x: PH.W / 2, y: PH.H / 2, A: [], done: L.T.map(() => null), err: 0, scare: 0, sw: 0 };
  if (L.boss) PH.round(st, 0); else if (!L.tm) PH.setTime(st, 'day');
  return st;
};
PH.actor = (L, k, x, y, off = 0) => ({ k, x, y, off, acts: Object.keys(PH.AN[k].A), D: L.D, m: 0, hid: 0 });
PH.setTime = (st, tm) => { if (st.tm === tm) return; st.tm = tm; st.sw++; st.near = false; st.A = PH.CAST[st.L.sc][tm].map(([k, x, y]) => PH.actor(st.L, k, x, y, st.rnd() * st.L.D * 3)); };
PH.now = (a, t) => { const u = (t + a.off) / a.D, i = Math.floor(u); return { act: a.acts[i % a.acts.length], prev: a.acts[(i + a.acts.length - 1) % a.acts.length], q: u - i, i }; };
PH.pos = (a, t) => { const n = PH.now(a, t), mv = PH.AN[a.k].A[n.act].mv; if (!mv) return [a.x, a.y]; const [dx, dy] = mv(n.q); return [a.x + dx, a.y + dy]; };
PH.aim = (st, r = PH.TOL[+st.near]) => { let best = null, bd = r; st.A.forEach(a => { if (a.hid > 0) return; const [x, y] = PH.pos(a, st.t), d = Math.hypot(x - st.x, y - st.y); if (d <= bd) { bd = d; best = a; } }); return best; };
// 時間往前走 ms;回傳發生的事:{ ev: 'scare' 靠太近嚇跑、'show' 頭目出來、'gone' 頭目走了 }
PH.tick = (st, ms) => {
  st.t += ms; let ev = null;
  const tg = st.near && !st.L.boss ? PH.aim(st, 150) : null;
  st.A.forEach(a => {
    if (a.hid > 0) { a.hid -= ms; if (a.hid <= 0) { a.hid = 0; a.m = 0; } return; }
    if (a !== tg) { a.m = Math.max(0, a.m - ms / 1800); return; }
    a.m += ms / PH.AN[a.k].safe * (PH.AN[a.k].A[PH.now(a, st.t).act].warn ? 2.5 : 1);
    if (a.m >= 1) { a.hid = 4200; st.scare++; st.near = false; ev = { ev: 'scare', a }; }
  });
  const B = st.B; if (!B || !(B.ph === 'wait' || B.ph === 'show')) return ev;
  B.left -= ms; if (B.left > 0) return ev;
  if (B.ph === 'wait') {
    B.ph = 'show'; B.hit = B.spot === B.real; const [, x, y] = PH.SPOT[B.real], a = PH.actor(st.L, PH.who(st), x, y), want = st.L.T[B.i][1];
    const o = a.acts.filter(v => v !== want).sort(() => st.rnd() - .5); a.acts = st.rnd() < .5 ? [o[0], want, o[1]] : [o[0], o[1], want];      // 目標動作不會排第一個:剛出來先讓眼睛找到牠
    a.off = -st.t; st.A = [a]; B.left = st.L.D * 3 - 30; st.near = B.hit; if (!B.hit) { st.err++; B.left = st.L.D * 1.6; }
    return { ev: 'show', hit: B.hit };
  }
  const hit = B.hit; if (hit) st.err++; B.ph = 'place'; st.A = []; st.near = false; return { ev: 'gone', hit };
};
// 任務 i 能不能用這張照片完成
PH.fits = (st, i, k, act) => st.L.T[i][0] === k && st.L.T[i][1] === act;
// 按快門;r:ok 完成任務 i、none 沒對準動物、dup 拍過了、far / near 距離不對(這四種不算拍錯)、act 動作不對、animal 動物不對
PH.shoot = st => {
  const a = PH.aim(st); if (!a) return { r: 'none' };
  const n = PH.now(a, st.t), T = st.L.T, open = T.map((_, i) => i).filter(i => !st.done[i] && (!st.B || i === st.B.i));
  const hit = act => open.find(i => PH.fits(st, i, a.k, act)), late = n.q * a.D < 350 && n.i > 0;      // 動作剛換掉的一瞬間還算數,不比手速
  let act = n.act, i = hit(act); if (i === undefined && late && hit(n.prev) !== undefined) { act = n.prev; i = hit(act); }
  if (i !== undefined) {
    const o = T[i][2] || {}; if (o.near && !st.near) return { r: 'far', a, act, i }; if (o.far && st.near) return { r: 'near', a, act, i };
    st.done[i] = { near: st.near, act }; if (st.B) PH.round(st, st.B.i + 1); return { r: 'ok', a, act, i };
  }
  if (T.some((_, j) => st.done[j] && PH.fits(st, j, a.k, act))) return { r: 'dup', a, act };
  st.err++; const same = open.find(j => T[j][0] === a.k); return { r: same === undefined ? 'animal' : 'act', a, act, i: same };
};
PH.win = st => st.done.every(Boolean);
PH.stars = st => { const k = st.L.k3, bad = st.err + st.scare; return [bad <= 2, bad === 0 && st.done.filter(d => d && d.near).length >= (k.near || 0) && (!k.sw || st.sw <= k.sw)]; };
PH.score = st => Math.max(.3, st.done.reduce((s, d) => s + (d && (d.near || !st.L.nr) ? 1 : .8), 0) / st.done.length - (st.err + st.scare) * .06);
// 頭目關:who 猜是誰 → place 擺鏡頭 → wait 等 → show 出現
PH.who = st => st.L.T[st.B.i][0];
PH.round = (st, i) => { if (i >= st.L.T.length) { st.B.ph = 'end'; return; } st.tm = PH.BOSS[i].tm; st.near = false; st.A = []; st.B = Object.assign({ i, ph: 'who', spot: null, left: 0 }, PH.bossSet(i, st.rnd)); };
PH.guess = (st, k) => { if (k === PH.who(st)) { st.B.ph = 'place'; return true; } st.err++; return false; };
PH.ready = st => { if (st.B.ph !== 'place' || !st.B.spot) return false; st.B.ph = 'wait'; st.B.left = 2400; return true; };

/* ---------- 畫動物 ---------- */
const phPoly = (ps, hole) => { const s = p => (p[0] / 4) + '% ' + (p[1] / 4) + '%'; return hole ? 'polygon(evenodd,-60% -60%,160% -60%,160% 160%,-60% 160%,-60% -60%,' + ps.map(p => [...p, p[0]].map(s).join(',') + ',-60% -60%').join(',') + ')' : 'polygon(' + ps.map(s).join(',') + ')'; };
PH.html = k => {      // 一張圖剪成幾個部位,各自轉動;圖檔載不到就用 faceArt 的備援圖
  const A = PH.AN[k], img = `<img src="img/friends/${k}.svg" alt="" draggable="false">`, sv = s => `<svg viewBox="0 0 400 400">${s}</svg>`, cuts = [...(A.cut || []), ...Object.values(A.P).filter(p => p.poly).map(p => p.poly)];
  const part = ([n, p]) => `<div class="phl" data-p="${n}" style="${p.o ? `transform-origin:${p.o[0] / 4}% ${p.o[1] / 4}%;` : ''}${p.off ? 'display:none' : ''}">${p.svg ? sv(p.svg) : `<div class="phl" style="clip-path:${phPoly(p.poly)};-webkit-clip-path:${phPoly(p.poly)}">${img}</div>`}</div>`, P = Object.entries(A.P), clip = cuts.length ? phPoly(cuts, 1) : '';
  return `<div class="phl phfx" data-p="fx"></div><div class="phl" data-p="b">${P.filter(p => p[1].u).map(part).join('')}<div class="phl" style="${clip ? `clip-path:${clip};-webkit-clip-path:${clip}` : ''}">${img}</div>${P.filter(p => !p[1].u).map(part).join('')}</div>`;
};
PH.pose = (el, k, act, q) => {      // el 是 PH.html 放進去的框
  const A = PH.AN[k].A[act], w = Math.sin(q * 6.283 * 5), D = A.d(q, w), px = el.offsetWidth / 400;
  if (el.dataset.act !== act) { el.dataset.act = act; el.querySelector('.phfx').innerHTML = A.fx ? `<svg viewBox="0 0 400 400">${A.fx}</svg>` : ''; }
  el.querySelectorAll('[data-p]').forEach(e => {
    const n = e.dataset.p, v = D[n] || [0, 0, 0]; if (n === 'sac') e.style.display = D.sac ? '' : 'none';
    e.style.transform = `translate(${v[0] * px}px,${v[1] * px}px) rotate(${v[2]}deg) scale(${v[3] == null ? 1 : v[3]},${v[4] == null ? 1 : v[4]})`; e.style.opacity = v[5] == null ? 1 : v[5];
  });
};

/* ---------- 場景 ---------- */
PH.scene = (sc, tm, boss) => {
  const sky = { day: ['#aee0f7', '#e8f7ff'], dusk: ['#7a5a8c', '#ffb37a'], night: ['#0f1c3d', '#2c4270'] }[tm || 'day'], veil = { day: '', dusk: '#7a3b2e" opacity=".2', night: '#0a1433" opacity=".5' }[tm || 'day'];
  const sun = tm === 'night' ? '<circle cx="668" cy="52" r="24" fill="#fff6cf"/>' + [[60, 40], [240, 26], [330, 66], [480, 34], [560, 58]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.4" fill="#fff"/>`).join('') : tm === 'dusk' ? '<circle cx="330" cy="196" r="34" fill="#ffe08a"/>' : '<circle cx="680" cy="50" r="26" fill="#ffe066"/>';
  const tuft = (x, y, s = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-30 0Q-26 -34 -38 -52Q-14 -36 -12 0Q-8 -44 2 -66Q10 -40 10 0Q18 -34 36 -48Q26 -22 30 0Z" fill="#5f9a45" stroke="#2f5d2a" stroke-width="2.5"/>`;
  const land = sc === 'mud'
    ? `<path d="M0 150H742V200H0Z" fill="#6fb7cf"/><path d="M0 164q60 -8 120 0t120 0t120 0t120 0t120 0t150 0" fill="none" stroke="#d8f1f8" stroke-width="3"/><path d="M0 186Q180 168 380 184T742 178V470H0Z" fill="#b99a74"/><path d="M0 268Q200 246 420 270T742 262V470H0Z" fill="#a98862"/>
      <g fill="#8fc3cf" stroke="#7f9d92" stroke-width="2"><ellipse cx="240" cy="250" rx="74" ry="12"/><ellipse cx="636" cy="238" rx="62" ry="10"/><ellipse cx="404" cy="420" rx="92" ry="15"/></g><g fill="#5a4330"><ellipse cx="206" cy="388" rx="18" ry="8"/><ellipse cx="52" cy="402" rx="16" ry="7"/><ellipse cx="452" cy="284" rx="16" ry="7"/><ellipse cx="300" cy="312" rx="13" ry="6"/><ellipse cx="700" cy="320" rx="14" ry="6"/></g>`
    : `<path d="M0 210Q120 120 260 190T520 170T742 200V470H0Z" fill="#7fb07a"/><path d="M0 270Q200 232 420 268T742 258V470H0Z" fill="#8fbf6a"/><path d="M0 330Q220 300 460 330T742 316V470H0Z" fill="#a5c878"/>
      <path d="M396 350Q404 200 396 0H470Q462 200 476 350Q500 360 516 374Q440 362 360 374Q382 362 396 350Z" fill="#8d6b4c" stroke="#4a3322" stroke-width="3"/><path d="M410 60q10 40 2 90M446 180q-8 50 2 110M420 270q8 30 0 60" fill="none" stroke="#5f4430" stroke-width="4"/>
      <path d="M0 186Q120 196 250 176Q340 168 400 138L400 164Q330 196 250 198Q110 214 0 206Z" fill="#8d6b4c" stroke="#4a3322" stroke-width="3"/><path d="M466 176Q560 168 742 188V202Q560 190 466 202Z" fill="#8d6b4c" stroke="#4a3322" stroke-width="3"/>
      <g fill="#4f8f45" stroke="#2f5d2a" stroke-width="3"><path d="M330 0Q340 44 390 34Q430 62 470 32Q520 48 532 0Z"/><path d="M0 0H70Q66 52 24 52Q0 48 0 40Z"/><path d="M742 0H690Q692 40 742 44Z"/></g>
      <ellipse cx="640" cy="432" rx="150" ry="42" fill="#74b6cc" stroke="#3f7f96" stroke-width="3"/><path d="M566 430h54M640 446h60" stroke="#d8f1f8" stroke-width="4" stroke-linecap="round"/>${tuft(44, 440)}${tuft(330, 462, .8)}${tuft(520, 402, .7)}${boss ? tuft(66, 392, 1.1) + tuft(158, 398, .9) + '<g transform="translate(14 62)"><path d="M306 344Q314 270 372 262Q430 268 440 344Z" fill="#a9a59a" stroke="#4a4a44" stroke-width="3"/><path d="M340 300q20 -14 36 -6M388 318q18 -8 30 2" fill="none" stroke="#6f6c64" stroke-width="4"/></g>' : ''}`;
  return `<svg viewBox="0 0 742 470" width="742" height="470"><defs><linearGradient id="phsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs><rect width="742" height="300" fill="url(#phsky)"/>${sun}${land}${veil ? `<rect width="742" height="470" fill="${veil}"/>` : ''}</svg>`;
};
PH.print = (kind, deg) => `<div style="transform:rotate(${deg}deg);width:38px;height:38px;position:relative">${ECODB.footSVG(kind === 'cat' || kind === 'dog' ? 'paw' : kind, 38).replace(/#6b4a2e/g, '#2f1d0e')}${kind === 'dog' ? '<svg viewBox="0 0 64 64" width="38" height="38" style="position:absolute;left:0;top:0;overflow:visible" stroke="#2f1d0e" stroke-width="5" stroke-linecap="round"><path d="M13 13l-4 -12M25 4l-1 -13M40 4l1 -13M52 13l4 -12"/></svg>' : ''}</div>`;
PH.trailHTML = ([kind, a, b]) => {      // 一排腳印,趾頭朝前進的方向;左右腳交錯
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, deg = Math.atan2(uy, ux) * 57.3 + 90, n = Math.floor((L - 71) / 34) + 1, out = [];
  for (let i = 0; i < n; i++) { const d = 26 + i * 34, s = i % 2 ? 9 : -9; out.push(`<div class="phtr" data-k="${kind}" style="left:${a[0] + ux * d - uy * s - 19}px;top:${a[1] + uy * d + ux * s - 19}px">${PH.print(kind, deg)}</div>`); }
  return out.join('');
};
PH.css = `<style>.phl{position:absolute;left:0;top:0;width:100%;height:100%}.phl>svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}.phl>img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;pointer-events:none}
.phsc{position:absolute;left:274px;top:0;width:742px;height:470px;overflow:hidden;border-radius:22px;box-shadow:0 0 0 5px #5a4a3a;touch-action:none;background:#26324d;user-select:none;-webkit-user-select:none}.phz{position:absolute;left:0;top:0;width:742px;height:470px;transform-origin:0 0}.pha{position:absolute;width:150px;height:150px;transition:opacity .35s;pointer-events:none}
.phm{position:absolute;left:25px;top:-30px;width:100px;height:18px;border-radius:9px;background:#fff;border:3px solid #5a4a3a;box-sizing:border-box;overflow:hidden}.phm i{display:block;height:100%}.phtr,.phsp{position:absolute;pointer-events:none}.phtr{filter:drop-shadow(0 0 2px rgba(255,255,255,.95))}.phsp{width:116px;height:116px;margin:-58px 0 0 -58px;border-radius:50%;border:5px dashed rgba(255,255,255,.9);box-sizing:border-box;box-shadow:0 0 0 2px rgba(60,40,20,.5)}.phsp.on{border:6px solid #ffd43b}
.phf{position:absolute;width:190px;height:150px;margin:-75px 0 0 -95px;pointer-events:none}.phk{position:absolute;box-sizing:border-box;left:6px;width:260px;border-radius:18px;border:3px solid #d9c48c;background:#fffbe8;padding:5px 8px;font-size:19px;line-height:1.45;color:#4a3826;overflow:hidden}.phk.ok{background:#e3f6d6;border-color:#7cb342}.phk.cur{border-color:#e8590c}
.phth{position:relative;float:left;width:58px;height:58px;margin-right:7px;border:4px solid #fff;box-shadow:0 1px 5px rgba(0,0,0,.4);background:#bfe0c8;overflow:hidden}.phmsg{position:absolute;box-sizing:border-box;left:274px;top:480px;width:742px;height:112px;border-radius:18px;border:3px solid #d9c48c;background:#fffbe8;padding:4px 14px;font-size:20px;line-height:1.5;color:#4a3826;display:flex;align-items:center}
.phct{position:absolute;left:274px;top:600px;width:742px;height:68px;display:flex;gap:8px;align-items:center;justify-content:space-between}.phct .btn{position:static;flex:none;font-size:20px;padding:0 9px;height:62px;letter-spacing:0}.phct .btn.on{background-color:#ffe066}.phct .btn:disabled{opacity:.4}
@keyframes phping{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}.phping{animation:phping .5s 6}</style>`;

/* ---------- 畫面 ---------- */
const phOld = GAMES.photo;
GAMES.photo = (play, done, loc, Ls) => {
  const L = Ls && Ls[0]; if (!L || !L.job) return phOld(play, done, loc, Ls);
  const st = PH.mk(L), $ = s => play.querySelector(s), N = L.T.length, KH = Math.floor((668 - (N - 1) * 8) / N); let dead = false, last = 0, cool = 0, over = false, key = '', T0 = {};
  play.innerHTML = PH.css + `<div id="phk"></div><div class="phsc"><div class="phz"><div id="phbg"></div><div id="phtr"></div><div id="phan"></div></div><div class="phf"><svg viewBox="0 0 190 150" width="190" height="150" fill="none" stroke-linecap="round"><g stroke="#fff" stroke-width="9"><path d="M4 34V4H40M150 4H186V34M186 116V146H150M40 146H4V116"/></g><g stroke="#e03131" stroke-width="4"><path d="M4 34V4H40M150 4H186V34M186 116V146H150M40 146H4V116M95 62V88M82 75H108"/></g></svg></div><div id="phfl" style="position:absolute;inset:0;background:#000;opacity:0;pointer-events:none"></div></div><div class="phmsg"><div id="phms"></div></div><div class="phct"></div>`;
  const box = $('.phsc'), zoom = $('.phz'), an = $('#phan'), frame = $('.phf'), ct = $('.phct'), AN = k => PH.AN[k], act = (k, a) => PH.AN[k].A[a].n;
  const msg = (t, talk = true, c = '#fffbe8') => { $('.phmsg').style.background = c; $('#phms').innerHTML = zh(t); if (talk) say(t, 'guide'); };

  function cards() {      // 任務單;完成的貼上照片(近拍比較大)
    $('#phk').innerHTML = L.T.map((t, i) => {
      const o = t[2] || {}, d = st.done[i], B = L.boss && PH.BOSS[i], know = !B || d || (st.B.i === i && st.B.ph !== 'who'), top = i * (KH + 8);
      const tx = d ? AN(t[0]).n + ':' + act(t[0], t[1]) : B ? (st.B.i < i ? '拍完上一張,再看下一個線索。' : know ? '等' + AN(t[0]).n + act(t[0], t[1]) + ',再按快門。' : B.q) : o.q || '拍' + AN(t[0]).n + act(t[0], t[1]);
      return `<div class="phk${d ? ' ok' : B && st.B.i === i ? ' cur' : ''}" style="top:${top}px;height:${KH}px">${d ? '<div class="phth"></div>' : ''}<b>${d ? '✅' : i + 1 + '.'}</b> ${zh(tx)}${d ? L.nr ? `<div style="font-size:18px;color:#2b7a0b">${zh(d.near ? '近拍 100 分' : '遠拍 80 分')}</div>` : '' : o.near ? `<div style="color:#c2410c">${zh('🔍 要近拍')}</div>` : o.far ? `<div style="color:#c2410c">${zh('🔭 築巢中,只能遠拍')}</div>` : ''}</div>`;
    }).join('');
    play.querySelectorAll('.phk').forEach((c, i) => { if (st.done[i] && T0[i]) c.querySelector('.phth').appendChild(T0[i]); });
  }
  function snap(a, i) {      // 把當下的樣子縮小,貼在任務單上
    const s = a.el.cloneNode(true); s.querySelector('.phm').remove(); const k = st.done[i].near ? .5 : .34; s.style.cssText = `position:absolute;left:${25 - 75 * k}px;top:${25 - 75 * k}px;width:150px;height:150px;opacity:1;transform-origin:0 0;transform:scale(${k})`; T0[i] = s;
  }
  function stage() {      // 換場景、換動物
    $('#phbg').innerHTML = st.tm ? PH.scene(L.sc, st.tm, L.boss) : ''; an.innerHTML = ''; key = '';
    const B = st.B; $('#phtr').innerHTML = !B || B.ph === 'end' ? '' : B.trail.map(PH.trailHTML).join('') + Object.entries(PH.SPOT).map(([k, s]) => `<div class="phsp" data-s="${k}" style="left:${s[1]}px;top:${s[2]}px"></div>`).join('') + (B.call ? `<svg class="phcall" viewBox="0 0 400 400" width="110" height="110" style="position:absolute;overflow:visible;left:${PH.SPOT[B.call][1] - 68}px;top:${PH.SPOT[B.call][2] - 55}px">${phRings(170, 200)}${phRings(150, 200, -1)}</svg>` : '');
  }
  const mount = () => { const k2 = st.A.map(a => a.k).join() + st.tm + st.sw; if (k2 === key) return; key = k2; an.innerHTML = ''; st.A.forEach(a => { const e = a.el = document.createElement('div'); e.className = 'pha'; e.dataset.k = a.k; e.innerHTML = PH.html(a.k) + '<div class="phm"><i></i></div>'; e.querySelectorAll('img').forEach(im => { im.onerror = () => { im.outerHTML = faceArt(a.k, 150); }; }); an.appendChild(e); }); };
  function ctrl() {      // 下面那一排按鈕
    ct.innerHTML = ''; const add = (t, fn, c, on, dis) => { const b = btn(t, 0, 0, fn, c); if (on) b.classList.add('on'); b.disabled = !!dis; ct.appendChild(b); return b; }, B = st.B;
    if (B && B.ph === 'who') { PH.WHO.forEach(k => { const b = add(AN(k).n, () => who(k), ''); b.dataset.who = k; b.innerHTML = face(k, 46) + ' ' + zh(AN(k).n); }); return; }
    if (B && B.ph === 'place') { const s = document.createElement('div'); s.style.cssText = 'font-size:21px;color:#4a3826;background:#fffbe8;border-radius:16px;padding:6px 14px'; s.innerHTML = zh('鏡頭對著:' + (B.spot ? PH.SPOT[B.spot][0] : '還沒選')); ct.appendChild(s); add('🤫 擺好了,安靜等牠', ready, 'go', 0, !B.spot).id = 'phrd'; return; }
    if (L.tm) { const g = document.createElement('div'); g.style.cssText = 'display:flex;gap:6px'; Object.entries(PH.TIME).forEach(([k, t]) => { const b = add(t[0] + ' ' + t[1], () => time(k), '', st.tm === k); b.dataset.tm = k; g.appendChild(b); }); ct.appendChild(g); }
    if (L.nr) add(st.near ? '🔙 退後' : '👣 走近', () => { if (!st.tm) return msg('先讀任務單,再選時段。'); st.near = !st.near; glide(); ctrl(); }, '', st.near).id = 'phnr';
    const s = add('📸 拍照', shot, 'go', 0, (B && B.ph !== 'show') || !st.tm); s.id = 'phsh'; s.style.cssText += ';padding:0 16px;margin-left:auto';
  }
  const glide = () => { zoom.style.transition = 'transform .35s'; vTimeout(() => { zoom.style.transition = ''; }, 380); };

  function time(k) {
    if (over || st.tm === k) return; PH.setTime(st, k); stage(); ctrl();
    msg({ day: '白天:日行性的動物出來活動了。', dusk: '黃昏:晨昏活動的動物出來了,有些夜行性的動物也剛醒。', night: '夜晚:夜行性的動物出來了。晚上拍野生動物,不要開閃光燈。' }[k]);
  }
  function shot() {
    if (dead || over || vnow() < cool || !st.tm) return; cool = vnow() + 900;
    $('#phfl').animate([{ opacity: 0 }, { opacity: .85 }, { opacity: 0 }], 200);      // 快門簾一閃,不用白光:拍野生動物不開閃光燈
    const near = st.near, x = PH.shoot(st); if (x.r === 'none') { SND.soft(); return msg('鏡頭裡沒有動物。用手指拖鏡頭,把紅色十字對準動物的身體。'); }
    const k = x.a.k, nm = AN(k).n, doing = '「' + act(k, x.act) + '」', T = x.i === undefined ? null : L.T[x.i], clue = T && T[2] && T[2].q;
    if (x.r === 'ok') { SND.ok(); snap(x.a, x.i); cards(); msg((near && L.nr ? '近拍成功!' : '拍到了!') + AN(k).A[x.act].know, true, '#e3f6d6'); if (PH.win(st)) return finish(); if (L.boss) { over = true; afterVoice(() => { over = false; nextRound(); }); } return; }
    SND.soft();
    if (x.r === 'dup') return msg(nm + doing + '已經拍過了,看看任務單還缺哪一張。');
    if (x.r === 'far') return msg('動物和動作都對了,可是這一張要近拍。先按「走近」,再拍一次。');
    if (x.r === 'near') return msg('五色鳥正在挖巢洞,靠太近會打擾牠。先按「退後」,用遠拍就好。');
    perfMiss();
    if (x.r === 'act') msg(clue ? '這張拍到的是' + nm + doing + '。動物對了,動作和線索不一樣,再讀一次線索。' : '動物對了,動作不對:' + nm + '現在是' + doing + ',任務要拍「' + act(k, T[1]) + '」。', true, '#ffe8d6');
    else msg('動物不對:這是' + nm + ',剩下的任務沒有要拍牠。' + (L.T.some((t, i) => !st.done[i] && t[2] && t[2].q) ? '再讀一次線索。' : ''), true, '#ffe8d6');
  }
  // 頭目關
  const askWho = () => msg('第 ' + (st.B.i + 1) + ' 種:讀左邊的線索,再看地上的腳印和叫聲。這次要拍的是誰?');
  function who(k) {
    if (over) return; if (!PH.guess(st, k)) { perfMiss(); SND.soft(); return msg('不是' + AN(k).n + '。' + PH.BOSS[st.B.i].who, true, '#ffe8d6'); }
    SND.ok(); cards(); ctrl(); msg('沒錯,是' + AN(k).n + '!牠會從哪裡出來?看線索,把鏡頭移到其中一個圓圈。');
  }
  function ready() { if (!PH.ready(st)) return; const s = PH.SPOT[st.B.spot]; st.x = s[1]; st.y = s[2]; ctrl(); msg('噓……牠快來了。先看清楚牠在做什麼,等到任務的動作再按快門。'); }
  function nextRound() { stage(); cards(); ctrl(); askWho(); }
  function boss(ev) {
    if (ev.ev === 'show') { stage(); mount(); glide(); ctrl(); if (!ev.hit) { perfMiss(); SND.soft(); msg('牠從' + PH.SPOT[st.B.real][0] + '出來了,鏡頭沒有對到。' + PH.BOSS[st.B.i].place, true, '#ffe8d6'); } }
    else { glide(); if (ev.hit) { perfMiss(); msg('牠走掉了,這次沒有拍到。別擔心,牠等一下還會走同一條路。鏡頭擺好,再等一次。', true, '#ffe8d6'); } ctrl(); }
  }
  function afterVoice(f) { let end = false; const go = () => { if (end || dead) return; end = true; f(); }; vTimeout(() => whenVoiceDone(() => vTimeout(go, 900)), 1200); vTimeout(go, 16000); }      // 等這一句念完;語音事件沒回來也要能繼續
  function finish() { over = true; ctrl(); play.querySelectorAll('.phct button').forEach(b => { b.disabled = true; }); afterVoice(() => done({ sc: PH.score(st), ok: PH.stars(st), rules: L.rules })); }

  // 移動鏡頭:拖曳 = 跟著手指走;點一下 = 直接移到那裡。只認第一根手指,手掌靠上來不會搶走
  let pid = null, d0 = null;
  const at = e => { const b = box.getBoundingClientRect(), k = 742 / b.width; return [(e.clientX - b.left) * k, (e.clientY - b.top) * k]; }, zf = () => st.near ? PH.Z : 1;
  const lens = (x, y) => { st.x = Math.max(0, Math.min(PH.W, x)); st.y = Math.max(0, Math.min(PH.H, y)); }, locked = () => over || !st.tm || (st.B && (st.B.ph === 'wait' || st.B.ph === 'show'));
  const settle = () => { const B = st.B; if (!B || B.ph !== 'place') return; const s = Object.entries(PH.SPOT).map(([k, v]) => [k, Math.hypot(v[1] - st.x, v[2] - st.y)]).sort((a, b) => a[1] - b[1])[0], v = s[1] < 95 ? s[0] : null; if (v) { lens(...PH.SPOT[v].slice(1)); SND.pop(); } B.spot = v; ctrl(); };
  box.onpointerdown = e => { if (pid !== null) return; if (locked()) { if (!st.tm) msg('先讀任務單,再選時段。'); return; } pid = e.pointerId; try { box.setPointerCapture(pid); } catch (x) { } const p = at(e); d0 = { p, x: st.x, y: st.y, mv: false }; e.preventDefault(); };
  box.onpointermove = e => { if (e.pointerId !== pid || locked()) return; const p = at(e), dx = p[0] - d0.p[0], dy = p[1] - d0.p[1]; if (!d0.mv && Math.hypot(dx, dy) < 10) return; d0.mv = true; lens(d0.x + dx / zf(), d0.y + dy / zf()); };
  box.onpointerup = e => { if (e.pointerId !== pid) return; pid = null; if (locked()) return; if (!d0.mv) lens(st.x + (d0.p[0] - st.x) / zf(), st.y + (d0.p[1] - st.y) / zf()); settle(); };
  box.onpointercancel = e => { if (e.pointerId === pid) { pid = null; settle(); } };

  function frameFn(now) {
    if (dead) return; const ms = Math.min(100, last ? now - last : 0); last = now;
    if (!over) { const was = st.near, ev = PH.tick(st, ms); if (ev && ev.ev === 'scare') { perfMiss(); SND.soft(); glide(); ctrl(); msg('你靠得太近,' + AN(ev.a.k).n + AN(ev.a.k).hid + '。退遠一點,等一下牠會再出來。', true, '#ffe8d6'); } else if (ev) boss(ev); else if (was !== st.near) ctrl(); }
    mount(); draw(); vRAF(frameFn);
  }
  function draw() {
    const z = zf(); zoom.style.transform = `translate(${st.x * (1 - z)}px,${st.y * (1 - z)}px) scale(${z})`; frame.style.left = st.x + 'px'; frame.style.top = st.y + 'px';
    st.A.forEach(a => {
      const n = PH.now(a, st.t), [x, y] = PH.pos(a, st.t), hid = a.hid > 0; a.el.style.left = x - 75 + 'px'; a.el.style.top = y - 75 + 'px'; a.el.style.opacity = hid ? 0 : 1; PH.pose(a.el, a.k, n.act, n.q);
      const m = a.el.querySelector('.phm'); m.style.display = a.m > .02 && !hid ? '' : 'none'; m.firstChild.style.cssText = `width:${Math.min(100, a.m * 100)}%;background:${a.m > .6 ? '#e03131' : '#fab005'}`;
      if (a.snd !== n.i) { a.snd = n.i; if ((n.act === 'call' || n.act === 'bark') && !hid && !over) call(a.k); }
    });
    if (st.B) { play.querySelectorAll('.phsp').forEach(e => { e.classList.toggle('on', e.dataset.s === st.B.spot); e.style.display = st.B.ph === 'show' ? 'none' : ''; }); const c = $('.phcall'), u = st.t % 5000; if (c) { c.style.opacity = u < 1800 && st.B.ph !== 'show' ? 1 : 0; if (u < 1800 && !c.on) call('owl'); c.on = u < 1800; } }
  }
  const call = k => { if (typeof RH !== 'undefined' && AN(k).snd) RH.call(AN(k).snd, 'C'); };      // 合成的叫聲;關聲音時還有畫面上的聲波

  if (st.tm) stage(); cards(); ctrl();
  if (L.boss) askWho(); else msg(L.tm ? '先讀完任務單,想想每種動物什麼時候出來,再選時段。' : '看任務單,拖鏡頭對準動物,等牠做出對的動作,再按快門。');
  window.__photo = { st, L, shot, time, who, ready, box }; vRAF(frameFn);
  return {
    stop() { dead = true; },
    hint() {
      const B = st.B; if (over) return;
      if (B) { if (B.ph === 'who') return msg(PH.BOSS[B.i].who); if (B.ph !== 'place') return msg('任務要拍「' + act(...L.T[B.i]) + '」。看清楚牠現在的動作,再按快門。'); play.querySelectorAll(`.phsp[data-s="${B.real}"]`).forEach(ping); return msg(PH.BOSS[B.i].place + '答案是一直放大縮小的那個圓圈。'); }
      const i = st.done.findIndex((d, j) => !d && (!st.tm || PH.timeOf(L.sc, L.T[j][0]) === st.tm)), j = i < 0 ? st.done.findIndex(d => !d) : i, [k, a] = L.T[j], tm = PH.timeOf(L.sc, k), a1 = st.A.find(x => x.k === k);
      if (st.tm !== tm) return msg('任務 ' + (j + 1) + ' 要拍' + AN(k).n + ',牠是' + PH.TIME[tm][2] + '的動物。時段選「' + PH.TIME[tm][1] + '」。');
      if (a1) ping(a1.el); msg('任務 ' + (j + 1) + ' 要拍的是' + AN(k).n + ',就是一直放大縮小的那一隻。等牠' + act(k, a) + ',再按快門。');
    }
  };
  function ping(e) { e.classList.remove('phping'); void e.offsetWidth; e.classList.add('phping'); }
};
