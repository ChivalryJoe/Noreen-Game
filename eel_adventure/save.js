'use strict';
/* ===== 花園鰻大冒險・闖關篇・獨立存檔 =====
   存在 localStorage 的「eeladv.save.v1」:和主遊戲的「eel_名字」分開,兩邊不會互相蓋掉。
   每次有變化 0.3 秒後自動寫入;寫入前先把上一份好的存檔備份到 .bak;讀不出來就自動用備份,壞掉的原文留在 .corrupt。 */
(function () {
  const EA = window.EA = window.EA || {};
  const KEY = 'eeladv.save.v1', VER = 1;
  const MIG = {};      // 以後存檔格式改版:MIG[舊版號] = 舊資料 => 新一版資料
  const DEF = () => ({ ver: VER, created: Date.now(), updated: 0, hero: 'Hero_Xiaoju', accessory: '', magic: 'thunder', magics: ['thunder', 'heal'],
    accessories: ['蝴蝶結', '墨鏡'], unlocked: 1, stages: {}, bestiary: {}, checkpoint: null, settings: { sfx: true, bgm: true, labels: true }, main_link: null });
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  const strs = x => Array.isArray(x) ? x.filter(s => typeof s === 'string' && s) : null;

  // 檢查並補齊欄位(匯入的檔案也走這裡:外來資料一律當作不可信)
  function fix(d) {
    if (!d || typeof d !== 'object' || Array.isArray(d)) throw new Error('不是存檔資料');
    let v = Number.isInteger(d.ver) ? d.ver : 1;
    if (v > VER) { const e = new Error('這是比較新版本的存檔,請先更新遊戲再讀取'); e.newer = true; throw e; }
    while (v < VER && MIG[v]) d = MIG[v++](d);
    const o = DEF(), str = (x, dv) => typeof x === 'string' ? x : dv;
    o.created = +d.created || o.created; o.updated = +d.updated || 0;
    o.hero = str(d.hero, o.hero); o.accessory = str(d.accessory, ''); o.magic = str(d.magic, o.magic);
    o.magics = strs(d.magics) || o.magics; if (!o.magics.length) o.magics = ['thunder'];
    o.accessories = [...new Set([...o.accessories, ...(strs(d.accessories) || [])])];
    o.unlocked = Math.max(1, Math.floor(+d.unlocked) || 1);
    for (const [k, s] of Object.entries(obj(d.stages))) if (s && typeof s === 'object')
      o.stages[k] = { best: Math.max(0, +s.best || 0), grade: typeof s.grade === 'string' && s.grade.length === 1 && 'CBAS'.includes(s.grade) ? s.grade : '', clears: Math.max(0, Math.floor(+s.clears) || 0), coins: Math.max(0, +s.coins || 0) };
    for (const [k, b] of Object.entries(obj(d.bestiary))) if (b && typeof b === 'object') o.bestiary[k] = { role: str(b.role, ''), n: Math.max(1, Math.floor(+b.n) || 1), first: +b.first || 0 };
    const cp = d.checkpoint; o.checkpoint = cp && typeof cp === 'object' && Number.isInteger(cp.stage) && Number.isInteger(cp.cp) ? cp : null;
    const st = obj(d.settings); for (const k in o.settings) if (typeof st[k] === 'boolean') o.settings[k] = st[k];
    o.main_link = d.main_link && typeof d.main_link === 'object' ? d.main_link : null;
    return o;
  }
  let timer = 0;
  const Save = EA.Save = {
    KEY, VER, data: null, locked: '', recovered: false, onerror: null, fix,
    load() {
      const raw = get(KEY); this.recovered = false; this.locked = '';
      if (raw == null) return (this.data = DEF());
      try { return (this.data = fix(JSON.parse(raw))); }
      catch (e) {
        if (e.newer) { this.locked = e.message; return (this.data = DEF()); }     // 不覆蓋新版存檔
        try { localStorage.setItem(KEY + '.corrupt', raw); } catch (e2) { }
        this.recovered = true;
        try { const b = get(KEY + '.bak'); if (b) return (this.data = fix(JSON.parse(b))); } catch (e3) { }
        return (this.data = DEF());
      }
    },
    commit() { clearTimeout(timer); timer = setTimeout(() => this.flush(), 300); },
    flush() {
      clearTimeout(timer); timer = 0;
      if (this.locked || !this.data) return false;
      this.data.updated = Date.now();
      try {
        const prev = get(KEY);
        if (prev) try { fix(JSON.parse(prev)); localStorage.setItem(KEY + '.bak', prev); } catch (e) { }     // 只備份「讀得出來」的舊存檔
        localStorage.setItem(KEY, JSON.stringify(this.data));
        return true;
      } catch (e) { if (this.onerror) this.onerror(e); return false; }
    },
    stageClear(r, nStages) {
      const d = this.data, s = d.stages[r.stage] || (d.stages[r.stage] = { best: 0, grade: '', clears: 0, coins: 0 });
      const rank = g => g ? 'CBAS'.indexOf(g) : -1, info = { first: !s.clears, newBest: r.score > s.best, newGrade: rank(r.grade) > rank(s.grade), unlocked: 0 };
      s.best = Math.max(s.best, r.score); if (info.newGrade) s.grade = r.grade; s.clears++; s.coins = Math.max(s.coins, r.coins);
      if (r.stage >= d.unlocked && r.stage < nStages) { d.unlocked = r.stage + 1; info.unlocked = d.unlocked; }
      if (d.checkpoint && d.checkpoint.stage === r.stage) d.checkpoint = null;
      this.flush(); return info;
    },
    defeat(id, role) { const b = this.data.bestiary[id]; if (b) b.n++; else this.data.bestiary[id] = { role, n: 1, first: Date.now() }; this.commit(); return !b; },
    reward(acc) { if (this.data.accessories.includes(acc)) return false; this.data.accessories.push(acc); this.commit(); return true; },
    setCheckpoint(s) { this.data.checkpoint = s; this.flush(); },
    exportText() { return JSON.stringify({ app: 'eel_adventure', exported: new Date().toISOString(), ...this.data }, null, 1); },
    importText(t) {
      let d; try { d = JSON.parse(t); } catch (e) { throw new Error('這個檔案不是存檔(不是 JSON 格式)'); }
      if (!d || d.app !== 'eel_adventure') throw new Error('這不是「花園鰻大冒險・闖關篇」的存檔');
      const o = fix(d);
      const prev = get(KEY); if (prev) try { localStorage.setItem(KEY + '.pre_import', prev); } catch (e) { }    // 匯入前的存檔留一份
      this.data = o; this.locked = '';
      if (!this.flush()) throw new Error('存不進去(裝置空間可能滿了)');
      return o;
    },
    fileName() { const t = new Date(); return `花園鰻大冒險_闖關篇_存檔_${t.getFullYear()}${String(t.getMonth() + 1).padStart(2, '0')}${String(t.getDate()).padStart(2, '0')}.json`; }
  };
  Save.load();
})();
