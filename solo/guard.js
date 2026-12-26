'use strict';
/* 守護家園單獨打包:朋友改成「每拿到 4 顆新星星,認識一位」,隱藏獎勵和朋友英雄照樣開得到。名字和正式遊戲的 FRIENDS 一樣 */
SOLO.emoji = '🏡'; GAME_NAMES.guard = '守護家園'; GAME_NAMES.guardH = '守護家園·困難';
Object.entries({ mochi: ['麻糬', '🐦'], biscuit: ['餅乾', '🩷'], dot: ['點點', '🦀'], ladybug: ['七星瓢蟲', '🐞'], duck: ['鴨子', '🦆'], firefly: ['螢火蟲', '🪲'], owl: ['領角鴞', '🦉'], treeFrog: ['莫氏樹蛙', '🐸'], bat: ['蝙蝠', '🦇'], chicken: ['土雞', '🐓'], buzzard: ['灰面鵟鷹', '🦅'], jpOcto: ['章魚', '🐙'], polarBear: ['北極熊', '🐻'], hammerhead: ['雙髻鯊', '🦈'], lionfish: ['獅子魚', '🐠'], whistlingThrush: ['台灣紫嘯鶇', '🐦'], koala: ['無尾熊', '🐨'], asianElephant: ['亞洲象', '🐘'], mole: ['台灣鼴鼠', '🐾'], cactus: ['仙人掌', '🌵'], jpLavender: ['薰衣草', '🪻'], whiteDolphin: ['中華白海豚', '🐬'], cleanerShrimp: ['清潔蝦', '🦐'], seahorse: ['海馬', '🐠'], jpLoggerhead: ['赤蠵龜', '🐢'], bfPeacock: ['孔雀蛺蝶', '🦋'], bfPurpleCrow: ['端紫斑蝶', '🦋'], sperm: ['抹香鯨', '🐋'], jpHumpback: ['座頭鯨', '🐋'], jpCicada: ['蟬', '🦗'], leopardCat: ['石虎', '🐆'] }).forEach(([k, [n, e]]) => { FRIENDS[k] = { n, e }; });
SOLO.prize = (g, n, stars) => {
  S.star = (S.star || 0) + stars; invAdd('辣椒', stars ? 1 : 0);
  const want = Math.floor(S.star / 4), next = Object.keys(FRIENDS).filter(k => !S.friends.includes(k)).slice(0, Math.max(0, want - S.friends.length));
  next.forEach(k => S.friends.push(k)); if (next.length) setTimeout(() => toast('認識新朋友:' + next.map(k => FRIENDS[k].n).join('、'), 3200), 1500);
};
