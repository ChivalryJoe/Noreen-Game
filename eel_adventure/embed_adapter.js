'use strict';
/* ===== 預留:以後鑲嵌進主遊戲用(現在關閉) =====
   主遊戲目前「沒有」載入這個檔案,sw.js 也沒有列進快取;打開步驟寫在 README.md「鑲嵌到主遊戲」。
   這裡只「讀」主遊戲的存檔 S,不會寫入主遊戲的存檔;冒險自己的進度一律存在 EA.Save。 */
(function () {
  const EA = window.EA = window.EA || {};
  const EMBED_ENABLED = false;
  // 主遊戲朋友的技能 → 冒險裡多一種魔法(以後加新屬性魔法:先在 game.js 的 EA.MAGIC 加,再在這裡對應)
  const SKILL_TO_MAGIC = { 再生護盾: 'heal', 光合豐收: 'heal', 靈敏節奏: 'thunder', 極速泳足: 'thunder' };
  EA.Embed = {
    enabled: EMBED_ENABLED, SKILL_TO_MAGIC,
    // 給主遊戲「存檔保險箱」打包:整份冒險存檔放進主遊戲的備份檔
    bundle() { if (!EA.Save) return null; EA.Save.load(); return { app: 'eel_adventure', key: EA.Save.KEY, data: JSON.parse(EA.Save.exportText()) }; },   // 先重讀:冒險是在 iframe 裡存的
    // 從主遊戲備份檔還原(格式檢查在 EA.Save.importText)
    restore(b) { if (!b || b.app !== 'eel_adventure' || !b.data) return false; EA.Save.importText(JSON.stringify(b.data)); return true; },
    // 唯讀:主遊戲收集到的衣服 → 冒險飾品;朋友技能 → 冒險魔法
    fromMain(S, FRIENDS, accNames) {
      const acc = ((S && S.outfits) || []).filter(o => (accNames || []).includes(o));
      const magics = [...new Set(((S && S.friends) || []).map(f => SKILL_TO_MAGIC[((FRIENDS || {})[f] || {}).skill]).filter(Boolean))];
      return { accessories: acc, magics };
    },
    // 打開冒險(全螢幕 iframe 蓋在主遊戲上);關閉時回到主遊戲
    mount(src = 'eel_adventure/preview.html') {
      if (!EMBED_ENABLED) return false;
      const f = document.createElement('iframe');
      f.src = src; f.title = '花園鰻大冒險・闖關篇'; f.allow = 'autoplay';
      f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9999;background:#000';
      document.body.appendChild(f);
      addEventListener('message', function on(e) { if (e.source === f.contentWindow && e.data === 'eel_adventure:close') { f.remove(); removeEventListener('message', on); } });
      return true;
    }
  };
})();
