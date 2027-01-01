'use strict';
// 手寫的補充病例。由一般候診、病例本和原有治療流程共同讀取。
CLINIC_CASES.push(
  {
    id: 'migraine', cat: '全身', n: '偏頭痛', er: false,
    say: ['頭一陣一陣地痛，開燈就更難受。', '頭在跳著痛，還有點想吐。', '我想找個安靜的地方，現在聲音聽起來好大。'],
    ask: {start:'今天早上開始的，上個月也有一次很像。', where:'頭的兩邊一下一下地痛。', fever:'沒有發燒。', did:'沒有撞到頭。', other:'有點想吐，亮光和聲音讓我難受。', worse:'走動和遇到亮光的時候。'},
    clue: ['start','other','did'],
    exam: {eye:'兩眼瞳孔對光的反應一樣。病人說怕亮光。', temp:'體溫正常。'},
    key: ['eye','temp'],
    ddx: [['concuss','這次沒有撞到頭，而且以前也有過類似的頭痛。'], ['flu','這次沒有發燒或咳嗽，反而很怕光和聲音。']],
    treat: [['rest','先到安靜、光線柔和的地方休息。'], ['water','平常記得喝水，別等很口渴才喝。']],
    no: [['antibio','偏頭痛要由醫師評估，抗生素不是治偏頭痛的藥。']],
    tips: [['把頭痛的時間和當時在做什麼記下來。',1], ['盡量準時睡覺、按時吃飯。',1], ['很不舒服也要留在吵鬧的地方。',0,'怕吵時，可以先找個安靜的地方休息。']],
    warn: '如果突然出現從來沒有過的劇烈頭痛，或頭痛合併發燒、脖子很硬，要立刻就醫。',
    know: '小朋友偏頭痛時，可能頭的兩邊都痛，也可能怕光或想吐。',
    src: [{t:'Alder Hey 兒童醫院',u:'https://www.alderhey.nhs.uk/conditions/patient-information-leaflets/migraine/'}, {t:'University Hospitals Sussex',u:'https://www.uhsussex.nhs.uk/resources/paediatric-headache-information-about-headaches-in-children-and-when-to-get-help/'}]
  },
  {
    id: 'motion', cat: '全身', n: '暈車', er: false,
    say: ['坐車看書看到一半，我開始頭暈想吐。', '剛才車一直轉彎，我直冒汗。', '下車吹吹風，我就舒服多了。'],
    ask: {start:'車子開到彎彎的路上才開始。', did:'我一直低頭看書。', other:'頭暈、有點想吐，還冒冷汗。', fever:'沒有發燒。', worse:'一邊坐車一邊看書最不舒服。', where:'頭暈，胃裡有點不舒服。'},
    clue: ['start','did','worse'],
    exam: {balance:'下車休息後，現在可以站穩和走直線。', temp:'體溫正常。', belly:'肚子沒有固定一個地方痛。'},
    key: ['balance','temp'],
    ddx: [['gastro','這次不舒服和坐車轉彎有關，下車就漸漸好轉。'], ['migraine','這次主要是乘車時頭暈、想吐，沒有反覆的跳痛。']],
    treat: [['rest','請大人找安全的地方停下來，休息一下。'], ['water','停下休息時可以喝點水。']],
    no: [['antibio','這次的不舒服和坐車有關，抗生素不能治暈車。']],
    tips: [['坐車時先把書和螢幕收起來。',1], ['坐車時可以望向前方遠處。',1], ['想吐時繼續低頭看書。',0,'坐車時低頭看書可能讓暈車更明顯。']],
    warn: '如果沒在坐車時也一直頭暈，或下車後仍很不舒服，告訴大人並請醫師檢查。',
    know: '車子在動時，內耳感到移動，眼睛卻盯著沒動的書，就可能不舒服。',
    src: [{t:'NHS 暈車',u:'https://www.nhs.uk/conditions/motion-sickness/'}, {t:'CDC Yellow Book',u:'https://www.cdc.gov/yellow-book/hcp/travel-air-sea/motion-sickness.html'}]
  },
  {
    id: 'mouthsore', cat: '肚子、牙', n: '嘴破', er: false,
    say: ['嘴巴裡有一個小破洞，喝果汁就刺刺的。', '我吃東西碰到臉頰裡面就會痛。', '我的嘴裡有一個白白的小點。'],
    ask: {start:'兩天前開始的。', where:'臉頰裡面的一個小點。', other:'手和腳都沒有長疹子。', fever:'沒有發燒。', worse:'吃酸的時最刺。'},
    clue: ['where','other','worse'],
    exam: {throat:'臉頰內側有一個白色的小破洞，邊緣紅紅的。', skin:'手掌和腳底沒有疹子。'},
    key: ['throat','skin'],
    ddx: [['entero','這次只有一個嘴破，手腳沒有疹子，也沒有發燒。醫師會一起看其他症狀。'], ['tooth','碰到臉頰內側就痛，牙齒沒有這樣的痛。']],
    treat: [['food','先選柔軟的食物，避開太辣、太鹹或太酸的東西。']],
    no: [['surgery','這個小破洞多半會慢慢癒合，這次不用手術。']],
    tips: [['可以用軟毛牙刷輕輕刷牙。',1], ['喝水和吃東西時，盡量避開刺痛的位置。',1], ['用力刷破洞，快點讓它好。',0,'用力刷可能會讓嘴破更痛。']],
    warn: '嘴破超過幾週還沒好、時常出現，或痛到喝不了水，請告訴大人並看醫師。',
    know: '嘴破可能出現在嘴唇或臉頰的內側，碰到酸的食物會刺痛。',
    src: [{t:'NHS 嘴破',u:'https://www.nhs.uk/conditions/mouth-ulcers/'}, {t:'Stanford 兒童醫院',u:'https://www.stanfordchildrens.org/en/topic/default?id=canker-sores-aphthous-ulcers-in-children-90-P01843'}]
  },
  {
    id: 'dryeye', cat: '眼耳', n: '乾眼', er: false,
    say: ['眼睛乾乾的，像裡面有沙子。', '看螢幕久了，我的眼睛就刺刺的。', '眨幾下眼睛後，才覺得舒服一點。'],
    ask: {start:'這幾天常發生。', where:'兩隻眼睛都乾乾的。', did:'一直盯著螢幕做功課。', other:'眼皮沒有黏在一起。', worse:'風往臉上吹，或盯著螢幕太久。'},
    clue: ['where','did','worse'],
    exam: {eye:'眼睛有點乾，眨眼後比較舒服。', vision:'眨眼後，視力檢查結果正常。'},
    key: ['eye','vision'],
    ddx: [['myopia','這次主要是刺和乾，眨眼後看到的字比較清楚。'], ['conj','這次看不到黏稠的眼睛分泌物，盯著螢幕一段時間才特別不舒服。']],
    treat: [['rest','讓眼睛離開螢幕，定時休息。'], ['drops','醫師確認適合後，可以用人工淚液幫眼睛保持濕潤。']],
    no: [['antibio','抗生素不是讓眼睛保持濕潤的藥。']],
    tips: [['長時間看螢幕時，記得停一下。',1], ['避免讓風扇一直對著臉吹。',1], ['一直揉眼睛就能改善。',0,'揉眼睛不能補充淚水，還可能讓眼睛更不舒服。']],
    warn: '眼睛又紅又痛，或視力突然改變，要趕快告訴大人並就醫。',
    know: '淚水太少，或眼睛表面的水分太快乾掉，都可能讓眼睛覺得乾。',
    src: [{t:'NHS 乾眼',u:'https://www.nhs.uk/symptoms/dry-eyes/'}, {t:'美國國家眼科研究所',u:'https://www.nei.nih.gov/learn-about-eye-health/eye-conditions-and-diseases/dry-eye'}]
  }
);
