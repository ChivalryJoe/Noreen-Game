// 同一個 Emoji 代表不同東西:名字 → 圖(img/emo 的代號,或 img/ 底下的路徑)。沒寫的先看有圖的朋友名字(emoart.js 的 emNamed)
module.exports = {
  ...require('./dishes.js').NAMES,      // 料理
  // 食物鏈、渡河、找不同、回家(有現成朋友圖的直接用)
  麻雀: 'friends/mochi', 鮪魚: 'friends/tuna', 石虎: 'friends/leopardCat', 海龜: 'friends/turtle', 小海龜: 'friends/turtle', 熱帶魚: 'clown', 稻子: 'riceear', 珊瑚: 'coral',
  藍鯨: 'bluewhale', 沙丁魚: 'sardine', 刺尾鯛: 'surgeonfish', 溪哥: 'minnow', 燈籠魚: 'lanternfish', 泥鰍: 'loach', 虎鯊: 'tigershark', 松雀鷹: 'besra', 鳳頭蒼鷹: 'crestedgoshawk',
  海星: 'seastar', 磷蝦: 'krill', 橈足類: 'copepod', 熱泉蝦: 'ventshrimp', 熱泉蟹: 'ventcrab', 蜉蝣幼蟲: 'mayflynymph', '水蠆(蜻蜓幼蟲)': 'dragonflynymph', 蝌蚪: 'tadpole',
  海草: 'seagrass', 海藻: 'seaweed', 礁岩上的藻類: 'algae', 藻類: 'algae', 水草: 'pondweed', 青草: 'grass', 蟋蟀: 'cricketbrown', 米蝦: 'riceshrimp', 田鼠: 'mouse', 陸蟹: 'redcrab', 魚和肉: 'fishmeat', 穀子: 'grains', 尤加利葉: 'leaves',
  // 市場
  鴨蛋: 'eggduck', 鹹鴨蛋: 'eggsalted', 乾香菇: 'shiitake', 千枚漬: 'senmaizuke', 昆布: 'kombu', 絲瓜種子: 'loofah', 抹茶粉: 'matcha', 玉子燒: 'tamagoyaki',
  // 合唱團、調色花園、佈置、食材
  日本的蟬: 'friends/jpCicada', 奈良的鹿: 'friends/jpDeer', 烏鴉: 'friends/jpCrow', 鳶尾花: 'iris', 金針花: 'daylily', 鳳凰木: 'flametree', 九重葛: 'bougainvillea', 貝殼: 'shell',
  鱒魚: 'friends/jpMasu', 裙帶菜: 'seaweed', 苦瓜: 'bittergourd', 菱角: 'waterchestnut',
  // 要小心的生物(守護家園已經畫過)
  小花蔓澤蘭: 'guard/pests/mikania', 紅火蟻: 'guard/pests/fireant', 福壽螺: 'guard/pests/applesnail', 埃及聖䴉: 'guard/pests/ibis', 非洲大蝸牛: 'guard/pests/giantsnail', 巴西龜: 'guard/pests/slider', 斜紋夜盜蟲: 'guard/pests/armyworm',
  瓜實蠅: 'guard/pests/melonfly', 荔枝椿象: 'guard/pests/litchibug', 虎頭蜂: 'guard/pests/hornet', 大口黑鱸: 'guard/pests/bass', 浣熊: 'guard/pests/raccoon', 赤背蜘蛛: 'guard/pests/redback',
  // 找不同、合唱團、農場
  北極狐: 'arcticfox', 陸龜: 'tortoise', 蟾蜍: 'toad', 海獅: 'sealion', 稻草人: 'scarecrow', 海帶繩: 'kombu'
};
