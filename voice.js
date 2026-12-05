'use strict';
/* ===== 語音:挑最自然的人聲、每個角色不同口氣、只念文字 ===== */
let MUTE = false;

// 每個角色的聲音設定:g=女聲 f / 男聲 m,pitch=音調,rate=語速
const VOICE_PROFILES = {
  guide:   { g: 'f', pitch: 1.12, rate: .90 },  // 旁白、提示
  eelA:    { g: 'f', pitch: 1.30, rate: .98 },  // 橘白條紋鰻:活潑
  eelB:    { g: 'f', pitch: .95,  rate: .86 },  // 白底黑斑鰻:溫柔慢慢說
  bad:     { g: 'm', pitch: .55,  rate: .92 },  // 壞壞:低沉搞笑
  mochi:   { g: 'f', pitch: 1.90, rate: 1.20 }, // 麻糬(麻雀):尖尖快快
  biscuit: { g: 'f', pitch: 1.45, rate: .82 },  // 餅乾(蠑螈):軟軟慢慢
  dot:     { g: 'f', pitch: 1.25, rate: 1.12 }, // 點點(三點蟹):俏皮
  tide:    { g: 'm', pitch: .85,  rate: 1.00 }, // 招潮蟹:大聲爽朗
  pen:     { g: 'm', pitch: .70,  rate: .80 },  // 水筆仔:沉穩的老樹
  mud:     { g: 'f', pitch: 1.60, rate: 1.30 }, // 彈塗魚:跳跳的急性子
  captain: { g: 'm', pitch: .60,  rate: .88 }   // 船長
};
const VOICE_OF_NAME = { 壞壞: 'bad', 麻糬: 'mochi', 餅乾: 'biscuit', 點點: 'dot', 招潮蟹: 'tide', 水筆仔: 'pen', 彈塗魚: 'mud', 船長: 'captain' };
const FRIEND_BY_NAME = { 麻糬: 'mochi', 餅乾: 'biscuit', 點點: 'dot', 招潮蟹: 'tide', 水筆仔: 'pen', 彈塗魚: 'mud' };

let VOICES = [];
function refreshVoices() {
  try { VOICES = speechSynthesis.getVoices().filter(v => /^(zh|cmn|yue)/i.test(v.lang)); } catch (e) { }
}
if ('speechSynthesis' in window) { refreshVoices(); speechSynthesis.onvoiceschanged = refreshVoices; }

const MALE_RE = /yunjhe|yunxi|yunyang|yunfeng|zhiwei|kangkang|wanlung|danny|aaron|\bmale\b/i;
const FEMALE_RE = /hsiaochen|hsiaoyu|xiaoxiao|xiaoyi|mei-?jia|ting-?ting|sin-?ji|female|huihui|yaoyao/i;
function voiceScore(v) {
  const n = (v.name || '') + ' ' + (v.lang || ''); let s = 0;
  if (/zh[-_]TW/i.test(v.lang)) s += 100; else if (/zh[-_]CN/i.test(v.lang)) s += 40; else if (/zh[-_]HK/i.test(v.lang)) s += 30; else s += 10;
  if (/natural|neural|online|premium|enhanced|高品質|優質|進階|增強/i.test(n)) s += 60;
  if (/hsiaochen|hsiaoyu|yunjhe|mei-?jia|google/i.test(n)) s += 20;
  if (/compact|espeak|robot/i.test(n)) s -= 50;
  return s;
}
function pickVoice(g) {
  if (!VOICES.length) refreshVoices();
  const chosen = typeof S !== 'undefined' && S && S.settings ? (g === 'm' ? S.settings.voiceM : S.settings.voiceF) : null;
  if (chosen) { const v = VOICES.find(x => x.name === chosen); if (v) return v; }
  const gender = VOICES.filter(v => g === 'm' ? MALE_RE.test(v.name) : !MALE_RE.test(v.name) && (FEMALE_RE.test(v.name) || true));
  const pool = (g === 'm' ? gender : VOICES.filter(v => !MALE_RE.test(v.name)));
  const list = (pool.length ? pool : VOICES).slice().sort((a, b) => voiceScore(b) - voiceScore(a));
  return list[0] || null;
}

// 只念文字:去掉注音標記、表情符號、箭頭等符號
function cleanSpeech(t) {
  return String(t).replace(/\[[^\]]+\]/g, '')
    .replace(/\p{Extended_Pictographic}/gu, '').replace(/[️‍▲▼▶◀➡⬆⬇⬅●⬤·↩]/g, '')
    .replace(/\s+/g, ' ').trim();
}

function say(text, who) {
  if (MUTE) return;
  const t = cleanSpeech(text); if (!t) return;
  try {
    speechSynthesis.cancel();
    const P = VOICE_PROFILES[who] || VOICE_PROFILES.guide, v = pickVoice(P.g);
    // 依標點切成短句,每句稍微有起伏和停頓,聽起來比較不平板
    const parts = t.match(/[^,。!?!?、;;:]+[,。!?!?、;;:]*/g) || [t];
    parts.forEach((seg, i) => {
      const u = new SpeechSynthesisUtterance(seg.trim());
      u.lang = (v && v.lang) || 'zh-TW'; if (v) u.voice = v;
      let pitch = P.pitch, rate = P.rate;
      if (/[!!]$/.test(seg)) { pitch += .12; rate += .04; } else if (/[??]$/.test(seg)) { pitch += .1; }
      pitch += (i % 2 ? .05 : -.03);
      u.pitch = Math.max(.1, Math.min(2, pitch)); u.rate = Math.max(.5, Math.min(1.6, rate)); u.volume = 1;
      speechSynthesis.speak(u);
    });
  } catch (e) { }
}
function setMute(on) { MUTE = !!on; if (MUTE) { try { speechSynthesis.cancel(); } catch (e) { } } }
// 對話中的說話者 → 聲音代號(鰻的名字由玩家取,依目前存檔判斷)
function voiceKeyFor(name) {
  const n = cleanSpeech(name);
  if (VOICE_OF_NAME[n]) return VOICE_OF_NAME[n];
  if (typeof S !== 'undefined' && S && S.eels) { if (S.eels.a.name === n) return 'eelA'; if (S.eels.b.name === n) return 'eelB'; }
  return 'guide';
}
