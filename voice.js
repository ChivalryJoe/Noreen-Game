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
  return String(t).replace(/<[^>]*>/g, '').replace(/[\uE000-\uEFFF]/g, '').replace(/\[[^\]]+\]/g, '')
    .replace(/\p{Extended_Pictographic}/gu, '').replace(/[️‍▲▼▶◀➡⬆⬇⬅●⬤·↩]/g, '')
    .replace(/\s+/g, ' ').trim();
}

/* 每個動植物角色獨特的說話方式:
   pre / suf = 口頭禪(會加在每句話的前面、後面,畫面上也看得到)
   chunk     = 一口氣最多念幾個字(小鳥一小段一小段、啾啾跳著說;大樹和牛一長句、慢慢說)
   cont      = 每一小段的音調高低起伏(像唱歌一樣)
   rate      = 這個角色再快慢多少 */
const VSTYLE = {
  bad: { pre: '嘿嘿嘿!', suf: '哼!', chunk: 6, cont: [0, -.1, .06, -.14], rate: .95 },
  captain: { pre: '嘿呦!', suf: '出發!', chunk: 8, cont: [0, .06, -.04] },
  mochi: { pre: '啾啾啾!', suf: '啾!', chunk: 4, cont: [0, .28, .1, .34], rate: 1.1 },
  biscuit: { pre: '噗嚕~', chunk: 9, cont: [0, .1, -.06, .06], rate: .92 },
  dot: { pre: '咕嚕嚕~', suf: '', chunk: 5, cont: [0, .18, .04], rate: 1.05 },
  tide: { pre: '哈囉哈囉!', chunk: 7, cont: [0, .12, -.06] },
  pen: { pre: '嗯哼,', chunk: 14, cont: [-.05, 0, -.1], rate: .9 },
  mud: { pre: '跳跳跳!', chunk: 4, cont: [.05, .32, 0, .28], rate: 1.15 },
  lanque: { pre: '啾啾!', suf: '啾~', chunk: 4, cont: [0, .3, .12, .36] },
  bulbul: { pre: '嘰嘰喳喳~', chunk: 4, cont: [.1, .34, .0, .3, .16] },
  swallow: { pre: '喳喳!', suf: '嗖~', chunk: 4, cont: [.1, .4, .0, .3], rate: 1.15 },
  cabbage: { pre: '嗯~', suf: '', chunk: 14, cont: [-.06, 0, -.1], rate: .88 },
  bat: { pre: '吱吱!', suf: '吱!', chunk: 3, cont: [.2, .5, .1, .45], rate: 1.25 },
  barbet: { pre: '叩叩叩!', chunk: 4, cont: [0, .2, 0, .2], rate: 1.0 },
  panda: { pre: '嗯~', suf: '嚼嚼~', chunk: 12, cont: [-.04, 0, -.08], rate: .85 },
  civet: { pre: '嗯嗯,', chunk: 8, cont: [0, -.06, .04], rate: .95 },
  egret: { pre: '噓~', chunk: 12, cont: [0, .06, -.04], rate: .88 },
  cow: { pre: '哞~', suf: '哞~', chunk: 16, cont: [-.1, -.04, -.12], rate: .78 },
  heron: { pre: '咕。', chunk: 9, cont: [0, -.06, 0], rate: .9 },
  firefly: { pre: '閃閃~', chunk: 5, cont: [0, .2, .08], rate: .95 },
  hermit: { pre: '喀喀!', suf: '喀!', chunk: 5, cont: [0, .16, .0], rate: 1.1 },
  muntjac: { pre: '那、那個…', chunk: 6, cont: [.1, .2, .05, .18], rate: 1.0 },
  kingfisher: { pre: '咻!', suf: '咻咻!', chunk: 4, cont: [0, .34, .1], rate: 1.25 },
  owl: { pre: '呼~呼~', suf: '呼~', chunk: 12, cont: [-.08, 0, -.12], rate: .8 },
  butterfly: { pre: '呼啦~', chunk: 8, cont: [0, .14, .04, .18], rate: .95 },
  turtle: { pre: '慢慢來~', suf: '慢~慢~', chunk: 14, cont: [-.1, -.04, -.12], rate: .72 },
  cat: { pre: '喵~', suf: '喵!', chunk: 7, cont: [.05, .2, .0, .15], rate: 1.0 },
  duck: { pre: '呱呱!', suf: '呱!', chunk: 6, cont: [0, .14, -.08], rate: 1.05 },
  gull: { pre: '嘎~', suf: '嘎嘎!', chunk: 6, cont: [0, .2, .06], rate: 1.05 }
};
// 把口頭禪加在話的前面和後面(對話畫面顯示的字和唸出來的聲音要一樣)
function flavor(whoName, text) {
  const id = VOICE_OF_NAME[cleanSpeech(whoName)], st = VSTYLE[id];
  if (!st) return text;
  return (st.pre || '') + text + (st.suf || '');
}
/* ===== 配音檔(神經網路語音,事先用 tools/gen_voice.py 做好,放在 audio/)=====
   有配音檔就播放配音檔(每個角色聲音不同,離線也能用);
   沒有配音檔的句子(例如有小朋友名字、數字的句子)才用裝置內建的語音。 */
let AUDIO_SET = null, curAudio = null;
function h32(s, seed) { let h = seed; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
function vkey(who, t) { const s = who + '|' + t; return h32(s, 0x811c9dc5).toString(16).padStart(8, '0') + h32(s, 0x1234567).toString(16).padStart(8, '0'); }
try { fetch('audio/index.json').then(r => r.json()).then(a => { AUDIO_SET = new Set(a); }).catch(() => { }); } catch (e) { }
// 音量平衡:配音檔量起來響度約 0.12(RMS),比遊戲音效大很多;語音調低一點,音效在 game.js tone() 調高
const VOICE_VOL = .75;
// 語音念完的通知(小遊戲「說明中」要等念完才開始):只算最新的那一句,被新的一句蓋掉時繼續等新的
let vSeq = 0, vBusy = false, vWait = [];
function vDone(id) { if (id !== vSeq || !vBusy) return; vBusy = false; const w = vWait; vWait = []; w.forEach(f => f()); }
function whenVoiceDone(cb) { if (vBusy) vWait.push(cb); else cb(); }
function haltVoice() { try { speechSynthesis.cancel(); } catch (e) { } if (curAudio) { try { curAudio.pause(); } catch (e) { } curAudio = null; } }
function stopVoice() { haltVoice(); vDone(vSeq); }      // 從外面停掉也算念完
// 回到前景時接著念。若瀏覽器仍要求使用者操作，下次點擊再試。
function wakeVoice() {
  const audio = curAudio;
  if (MUTE || document.hidden || !vBusy || !audio || !audio.paused || audio.ended || audio.error) return;
  audio.play().catch(() => { });
}
document.addEventListener('visibilitychange', wakeVoice);
['pageshow', 'click'].forEach(event => addEventListener(event, wakeVoice, true));
function say(text, who) {
  if (typeof MG_QUIET !== 'undefined' && MG_QUIET) return;      // 小遊戲第二關起:開場不自動念說明
  if (typeof explainCaption === 'function') explainCaption(text);      // 說明中:同時顯示字幕(關聲音也顯示)
  if (MUTE) return;
  const t = cleanSpeech(text); if (!t) return;
  haltVoice(); const id = ++vSeq; vBusy = true;
  const k = vkey(who || 'guide', t);
  if (AUDIO_SET && AUDIO_SET.has(k)) {
    const a = new Audio('audio/' + k + '.mp3'); curAudio = a; a.volume = VOICE_VOL;
    a.onended = () => vDone(id);
    a.onerror = () => { if (curAudio === a) speakDevice(t, who, id); };
    const pr = a.play(); if (pr && pr.catch) pr.catch(() => { if (curAudio === a) speakDevice(t, who, id); });
    return;
  }
  speakDevice(t, who, id);
}
// 裝置內建語音(備用):整句念,不亂切,只依角色調整音調和語速
// 破音詞整詞替換(只改「念給裝置語音的字」:畫面文字、預錄 mp3 的檔名都不變)。必須是兩字以上的詞,才不會誤傷別的字
const TTS_FIX = [['長了藤壺', '掌了藤壺'], ['撒出', '灑出'], ['撒堆肥', '灑堆肥'], ['撒好', '灑好'], ['撒進', '灑進'], ['長大', '掌大'], ['長高', '掌高'], ['長出', '掌出'], ['長得', '掌得'], ['長成', '掌成'], ['長滿', '掌滿'], ['長胖', '掌胖'], ['長細菌', '掌細菌'], ['成長', '成掌'], ['生長', '生掌'], ['船長', '船掌'], ['家長', '家掌'], ['長輩', '掌輩'], ['鄉長', '鄉掌'], ['族長', '族掌'], ['長老', '掌老'], ['重疊', '蟲疊'], ['重新', '蟲新'], ['重複', '蟲複'], ['重來', '蟲來'], ['重建', '蟲建'], ['露水', '路水'], ['露出', '路出'], ['露天', '路天'], ['好奇', '號奇'], ['發覺', '發決'], ['背包', '揹包'], ['背著', '揹著'], ['還給', '環給'], ['歸還', '歸環'], ['數一數', '署一署'], ['數不清', '署不清'], ['分量', '份量'], ['長蟲', '掌蟲'], ['散裝', '傘裝'], ['再長新', '再掌新'], ['擅長在', '擅常在'], ['長在', '掌在']];
const ttsFix = t => TTS_FIX.reduce((s, [a, b]) => s.split(a).join(b), t).replace(/(^|[^\d.第])2\s?(?=[個隻條顆張份片塊杯件位本])/g, '$1兩');
function speakDevice(t, who, id = vSeq) {
  t = ttsFix(t);
  try {
    const P = VOICE_PROFILES[who] || VOICE_PROFILES.guide, ST = VSTYLE[who] || {}, v = pickVoice(P.g);
    const sentences = t.match(/[^,。!?!?;;:]+[,。!?!?;;:]*/g) || [t];
    sentences.forEach(sen => {
      sen = sen.trim(); if (!sen) return;
      const u = new SpeechSynthesisUtterance(sen);
      u.lang = (v && v.lang) || 'zh-TW'; if (v) u.voice = v;
      let pitch = P.pitch, rate = P.rate * (ST.rate || 1);
      if (/[!!]$/.test(sen)) pitch += .08; else if (/[??]$/.test(sen)) pitch += .1;
      u.pitch = Math.max(.1, Math.min(2, pitch)); u.rate = Math.max(.6, Math.min(1.5, rate)); u.volume = VOICE_VOL;
      u.onend = u.onerror = () => { if (!speechSynthesis.speaking && !speechSynthesis.pending) vDone(id); };      // 最後一句念完
      speechSynthesis.speak(u);
    });
  } catch (e) { vDone(id); }
}
// 下載全部配音檔到這個裝置,之後沒有網路也有好聽的配音
async function downloadVoices(onProgress) {
  const idx = await (await fetch('audio/index.json')).json(); let n = 0;
  for (let i = 0; i < idx.length; i += 6) {
    await Promise.all(idx.slice(i, i + 6).map(k => fetch('audio/' + k + '.mp3').catch(() => { })));
    n = Math.min(idx.length, i + 6); onProgress && onProgress(n, idx.length);
  }
}
function setMute(on) { MUTE = !!on; if (MUTE) { stopVoice(); if (typeof sfxStop === 'function') sfxStop(); } }
// 對話中的說話者 → 聲音代號(鰻的名字由玩家取,依目前存檔判斷)
function voiceKeyFor(name) {
  const n = cleanSpeech(name);
  if (VOICE_OF_NAME[n]) return VOICE_OF_NAME[n];
  if (typeof S !== 'undefined' && S && S.eels) { if (S.eels.a.name === n) return 'eelA'; if (S.eels.b.name === n) return 'eelB'; }
  return 'guide';
}
