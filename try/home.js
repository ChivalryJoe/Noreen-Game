'use strict';
/* 試玩入口:四個大按鈕,加上遊戲廳新作 */
PAGE.home = {
  t: '小鎮試玩', open(sc) {
    const an = (sp, x, w, skin, wear) => `<div class="pp" style="left:${x}px;width:${w}px">${animal({ sp, skin }, { wear })}</div>`, np = (id, x, w, o) => `<div class="pp" style="left:${x}px;width:${w}px;height:${w * 1.375}px">${npc(id, o)}</div>`, ic = (id, x, y, w) => `<div class="pp" style="left:${x}px;bottom:${y}px;width:${w}px;height:${w}px">${ITEM[id].ic}</div>`;
    const B = [['ranch', '牧場', '照顧動物，猜猜牠們喜歡什麼。', '#d4edb4', an('sheep', 236, 120, 1) + an('chicken', 350, 78, 1)], ['farm', '農場', '選想做的菜，種食材，做手工。', '#ffe2a8', ic('pumpkin', 262, 12, 92) + ic('corn', 342, 26, 88) + ic('tomato', 200, 14, 60)], ['town', '小鎮打工', '幫鄰居的忙，每一次結局都不同。', '#cfe6f5', np('bear', 262, 92, { arm: 'hold' }) + np('bun', 348, 78, { mood: 'happy', arm: 'wave' })], ['clinic', '小鎮診所', '你是醫生，找出哪裡不舒服。', '#f9d9d4', np('squirrel', 296, 112, { mood: 'sick', arm: 'belly' })]];
    sc.innerHTML = `<div class="hm-t">${zh('小鎮試玩')}</div><div class="hm-s">${zh('這裡是試玩版，不會動到原本遊戲的存檔。')}</div><div class="hm-g">${B.map(b => `<button class="hm-b" data-p="${b[0]}" style="background:${b[3]}"><b>${zh(b[1])}</b><span class="d">${zh(b[2])}</span>${b[4]}</button>`).join('')}</div><button class="hm-w"><b>${zh('遊戲廳新作')}</b><span>${zh('五個都試試看，選出最想再玩的。')}</span></button>
      <div class="hm-r"><button class="bt w s zyt">ㄅ<span>${zh(T.zy ? '注音：開' : '注音：關')}</span></button><button class="bt w s eelt">${zh(`花園鰻：${EEL_N[T.eel]}`)}</button><button class="bt w s dayt">${zh(`第 ${T.day} 天，過一天`)}</button><button class="bt w s rst">${zh('重新開始')}</button></div><div class="ver">${TRY_VER}</div>`;
    tap($('.hm-w', sc), () => { SND.ok(); go('hall'); }); $$('.hm-b', sc).forEach(b => tap(b, () => { SND.ok(); go(b.dataset.p); }));
    tap($('.zyt', sc), () => { SND.pop(); T.zy = T.zy ? 0 : 1; ZY_ON = !!T.zy; go('home'); }); tap($('.eelt', sc), () => { SND.eel(); T.eel = T.eel === 'a' ? 'b' : 'a'; go('home'); }); tap($('.dayt', sc), () => nextDay());
    tap($('.rst', sc), async () => { SND.pop(); if (await talk({ n: '小鎮試玩' }, '要把試玩的進度全部清掉，重新開始嗎？原本遊戲的存檔不會動到。', ['先不要', '重新開始']) === 1) resetAll(); });
  }
};
