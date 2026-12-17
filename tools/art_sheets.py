"""B 扁平貼紙風:朋友角色和景點徽章的生成清單與提示詞。

用法:
  tools/.venv/bin/python tools/art_sheets.py list              列出所有圖表(名稱、格數、內容)
  tools/.venv/bin/python tools/art_sheets.py prompt <圖表名>    印出那一張的提示詞
  tools/.venv/bin/python tools/art_sheets.py ids <圖表名>       印出那一張的 id(逗號分隔,切圖用)
  tools/.venv/bin/python tools/art_sheets.py grid <圖表名>      印出欄數和列數

生成:codex exec --skip-git-repo-check -m gpt-6-sol --sandbox workspace-write -C <資料夾>
      -i docs/ui-proposal/styles/style_B.jpg -i <同類參考圖> "<提示詞>"
切圖:朋友用 tools/cutout.mjs --split(去背、分開的角色各存一張,再改名)+ trace_icons.py + svg_clean.mjs --keep(→ img/friends/*.svg;
      --keep 一定要加,不然白色的毛會被當成背景拿掉);兩隻黏在一起被切成一張時,要從最窄處手動切開。
      景點和節慶用 tools/badge_crop.py(→ img/places/*.webp、img/fest/*.webp)。畫風規則見 docs/ui-proposal/art-style-B.md。
放進遊戲:新增或刪除圖片之後跑 tools/art_index.py,重新產生 artindex.js。
要重畫單一角色:像下面的 fr1、pr1 一樣,寫成一張只有 1、2 格的圖表。
"""
import sys

STYLE = ('STYLE (must match the attached references exactly, but do not copy their characters or landmarks): '
         'flat vector sticker style. Solid flat colour fills only: no gradients, no texture, no airbrush shading. '
         'One uniform dark-brown outline (#4a3826) of constant weight with round joins, around every shape and for inner details. '
         'A thick white sticker border around each object\'s outer silhouette.')

# ---------- 朋友(每張 12 位,4 欄 × 3 列) ----------
F = {}
F['f02'] = [
    ('panda', 'giant panda: white body, black ears, black eye patches, black legs and a black band over the shoulders, hugging a green bamboo stalk'),
    ('civet', 'masked palm civet: grey-brown body, dark face with ONE clear white stripe from the forehead down the nose and white patches under the eyes, long dark tail, holding a small fruit'),
    ('egret', 'little egret: all snow-white feathers, slim S-shaped neck, YELLOW beak, long thin black legs'),
    ('heron', 'Malayan night heron: chunky heron with rich rufous-brown body finely barred with dark lines, a small BLACK crown cap on the head, short thick beak, standing on grass'),
    ('firefly', 'firefly: small black beetle body with an orange-red head shield, little wings, and a glowing yellow-green light on its tail end'),
    ('hermit', 'hermit crab: orange-red crab with eyes on stalks and one bigger claw, living inside a spiral sea-snail shell (cream with brown bands)'),
    ('muntjac', "Reeves's muntjac: very small reddish-brown deer, short simple antlers, dark V lines on the forehead, big ears, thin legs"),
    ('kingfisher', 'common kingfisher: bright turquoise-blue head and back, ORANGE belly and orange cheek patch, white throat, long dagger beak, tiny red feet'),
    ('owl', 'collared scops owl: small grey-brown streaked owl with two ear tufts and a pale buff collar around the neck'),
    ('butterfly', 'a cheerful generic butterfly with pink and yellow wings decorated with round spots, two curled antennae'),
    ('turtle', 'green sea turtle: olive-brown shell with a neat plate pattern, paddle-like flippers, small rounded head, pale yellow underside, swimming'),
    ('cat', 'grey house cat with a white muzzle, white chest and white paws, pointy ears, long whiskers'),
]
F['f03'] = [
    ('duck', 'white farm duck: all white feathers, orange bill, orange webbed feet'),
    ('gull', 'seagull gliding with wings spread: white head and body, pale grey back and wings with black wingtips, yellow beak with a red spot'),
    ('catOrange', 'orange tabby cat: orange fur with darker orange stripes, round tummy'),
    ('catCalico', 'calico cat: white cat with separate patches of orange and black (three colours)'),
    ('catBlack', 'black cat: all glossy black fur, big yellow eyes'),
    ('catWhite', 'white cat: snow-white fur, odd eyes (one blue, one yellow)'),
    ('catTabby', 'brown tabby cat: brown fur with dark stripes and a clear M-shaped mark on the forehead'),
    ('catTortie', 'tortoiseshell cat: black and orange fur mottled together, no white'),
    ('catBlue', 'British shorthair: plush blue-grey fur, very round face with chubby cheeks, round copper-orange eyes'),
    ('catSiamese', 'Siamese cat: cream body with dark seal-brown ears, face mask, paws and tail, blue eyes, slim'),
    ('catRagdoll', 'Ragdoll cat: long soft fluffy fur, cream body with brown ears, face mask and tail, white mitten paws, blue eyes'),
    ('catPersian', 'Persian cat: very long fluffy cream-white fur, flat round face, small ears'),
]
F['f04'] = [
    ('catMaine', 'Maine Coon: big long-haired brown tabby cat with lynx-like tufts on the ear tips, a ruff around the neck and a bushy tail'),
    ('catSphynx', 'Sphynx cat: hairless pinkish-beige wrinkly skin, very big ears, slim body'),
    ('catFold', 'Scottish Fold: ears folded forward flat on the head, very round face and round eyes, grey and white fur'),
    ('catBengal', 'Bengal cat: golden coat covered with leopard-like dark rosette spots'),
    ('catNorwegian', 'Norwegian Forest cat: thick double long coat, brown-and-white, fluffy mane and very bushy tail, tufted ears'),
    ('catCow', 'black-and-white cat with cow-like patches'),
    ('catSilver', 'silver shaded cat: white fur with silver-grey tips that look sparkly, green eyes'),
    ('dogShiba', 'Shiba Inu: red-orange fur with cream cheeks, chest and belly, upright triangular ears, tail curled over the back'),
    ('dogAkita', 'Akita Inu: big heavy fluffy dog, red-fawn fur with white on the muzzle, cheeks and chest, small upright ears, thick tail curled over the back'),
    ('dogBulldog', 'English bulldog: stocky wide body, very wrinkled face, underbite jaw, droopy jowls, white with fawn patches, small folded ears'),
    ('dogFrenchie', 'French bulldog: big upright bat-like ears, flat face, compact body, black brindle coat with a white chest patch'),
    ('dogGolden', 'golden retriever: golden long feathery coat, floppy ears, friendly'),
]
F['f05'] = [
    ('dogLab', 'Labrador retriever: short smooth pale-yellow coat, floppy ears, thick otter tail, wearing a simple guide-dog harness'),
    ('dogHusky', 'Siberian husky: grey-and-white wolf-like coat with a face mask pattern, ice-blue eyes, upright ears, curled tail'),
    ('dogCorgi', 'Pembroke corgi: red-and-white, very short legs, big upright ears, fluffy round bottom'),
    ('dogDachshund', 'dachshund: very long body, very short legs, long floppy ears, smooth red-brown coat'),
    ('dogPoodle', 'toy poodle: curly fluffy apricot coat like cotton candy'),
    ('dogChihuahua', 'Chihuahua: tiny dog, huge upright ears, round apple head, short fawn coat'),
    ('dogPomeranian', 'Pomeranian: tiny orange fluffy ball of fur, small pointed ears, fox-like face, plumed tail curled on the back'),
    ('dogBeagle', 'beagle: tricolour coat (black saddle, tan, white), long droopy ears, white-tipped tail'),
    ('dogTaiwan', 'Formosan mountain dog: lean athletic dog, fawn coat with a BLACK muzzle, upright pointed ears, sickle tail'),
    ('dogMaltese', 'Maltese: small dog with long silky pure-white coat, black button nose'),
    ('dogYorkie', 'Yorkshire terrier: small dog, silky coat that is steel blue-grey on the back and golden-tan on the face and legs, small upright ears'),
    ('dogSchnauzer', 'miniature schnauzer: salt-and-pepper grey, bushy eyebrows and a long beard and moustache, folded ears'),
]
F['f06'] = [
    ('dogBorder', 'border collie: black-and-white coat with a white blaze on the face, semi-upright ears'),
    ('dogGsd', 'German shepherd: black saddle and tan coat, big upright ears, long muzzle'),
    ('dogDalmatian', 'Dalmatian: white coat with many black spots, floppy ears'),
    ('dogSamoyed', 'Samoyed: fluffy pure-white coat, smiling upturned mouth corners, upright ears, curled tail'),
    ('dogBichon', 'Bichon Frise: white curly fluffy coat, round cloud-like head'),
    ('dogPug', 'pug: fawn coat with a black face mask, wrinkled forehead, flat face, curled tail'),
    ('dogShihTzu', 'Shih Tzu: long silky white-and-gold coat, hair on top tied with a small bow'),
    ('dogStBernard', 'Saint Bernard: huge dog, white with red-brown patches and a dark face mask, a small wooden barrel on the collar'),
    ('bfSwallowtail', 'black swallowtail butterfly: black wings, hindwings with swallow-tail projections and small red spots near the lower edge'),
    ('bfCabbage', 'cabbage white butterfly: white wings with grey-black wing tips and one or two black spots on each forewing'),
    ('bfYellow', 'common grass yellow butterfly: bright lemon-yellow wings with a thin black edge on the forewings'),
    ('bfPurpleEmperor', 'great purple emperor butterfly: dark wings with a violet-blue sheen and white spots'),
]
F['f07'] = [
    ('bfBlueTiger', 'blue tiger butterfly: pale sky-blue wings with bold black veins and black borders'),
    ('bfPurpleCrow', 'purple crow butterfly: dark brown wings with a purple-blue shimmer and small white spots along the edges'),
    ('bfBirdwing', 'golden birdwing butterfly: large black forewings, bright golden-yellow hindwings with black edge spots'),
    ('bfLeaf', 'dead-leaf butterfly perched with wings closed: wings look exactly like a brown dry leaf with a midrib line and a pointed tip'),
    ('bfPaperkite', 'paper kite butterfly: large white semi-transparent wings with black veins and black spots'),
    ('bfPeacock', 'peacock pansy butterfly: orange wings with big round peacock-feather eyespots'),
    ('bfBlue', 'tiny blue butterfly: bright sky-blue wings with a thin black border and white fringe'),
    ('bfGlassy', 'common bluebottle butterfly: black wings with a band of turquoise-green patches across both wings'),
    ('bfZebra', 'common Mormon butterfly: black wings with a white band of spots across the hindwings, small red spots near the edge, short tails'),
    ('bfMonarchStyle', 'plain tiger butterfly: orange wings, black forewing tips with a band of white spots'),
    ('bfGreen', 'tailed jay butterfly: black wings covered with many pale-green spots, short tails'),
    ('blackBear', 'Formosan black bear: black fur, a white V-shaped mark on the chest, tan muzzle'),
]
F['f08'] = [
    ('cloudLeopard', 'clouded leopard: tawny-grey coat with large dark cloud-shaped blotches outlined in black, very long thick tail'),
    ('macaque', 'Formosan rock macaque: grey-brown fur, pinkish-red face, sitting on a branch'),
    ('sikaDeer', 'Formosan sika deer: chestnut coat with rows of white spots, male with small antlers'),
    ('sambarDeer', 'Formosan sambar deer: large dark-brown shaggy deer, big thick antlers with three points each'),
    ('pangolin', 'Chinese pangolin: covered in overlapping brown scales like a pine cone, small pointed head, long tail'),
    ('leopardCat', 'leopard cat: slim tawny wild cat with black spots, white stripes on the forehead, a white spot on the back of each ear'),
    ('goat', 'Formosan serow: dark-brown sturdy goat-like animal with short backward-curving horns and a pale throat patch, standing on a rock'),
    ('marten', 'yellow-throated marten: long slender body, dark brown-black head and tail, bright yellow throat and chest'),
    ('otter', 'Eurasian otter: long brown body, pale throat, webbed feet, thick tapering tail, whiskers'),
    ('rabbit', 'Formosan hare: brownish-grey hare, long ears with black tips, long hind legs'),
    ('salmon', 'Formosan landlocked salmon: trout-like fish, olive back, a row of dark oval marks along the side, pinkish band, small black spots'),
    ('flyingFish', 'flying fish gliding above a small wave: very large wing-like pectoral fins spread open, blue back, silver belly'),
]
F['f09'] = [
    ('whiteDolphin', 'Indo-Pacific humpback dolphin: pink-white body with small grey speckles, a hump under the dorsal fin, long beak'),
    ('spinnerDolphin', 'spinner dolphin leaping: slender, dark grey back, lighter grey sides, white belly, long thin beak'),
    ('sperm', 'sperm whale: huge square box-shaped head, dark grey wrinkly body, narrow lower jaw with small teeth'),
    ('hawksbill', 'hawksbill sea turtle: shell with overlapping amber-and-brown tortoiseshell pattern, pointed bird-like beak'),
    ('horseshoeCrab', 'horseshoe crab: horseshoe-shaped olive-brown shell, long spike tail, small eyes on top of the shell'),
    ('coconutCrab', 'coconut crab: big purple-blue and orange crab with huge strong claws, holding a coconut'),
    ('treeFrog', "Moltrecht's green tree frog: bright green back, yellow belly, orange-red inner legs with black spots, round toe pads"),
    ('treeFrog2', 'Pacific tree frog: light brown frog with a black stripe through the eye, round toe pads'),
    ('salamander', 'Formosan salamander: small brown salamander with darker spots, smooth skin, short legs, long tail'),
    ('mikado', 'Mikado pheasant: male with glossy dark blue-black plumage, red face skin, long black tail with thin white bars, white wing bars'),
    ('swinhoe', "Swinhoe's pheasant: dark blue body, red face, white crest, white patch on the upper back, white central tail feathers, red legs"),
    ('spoonbill', 'black-faced spoonbill: white body, black spoon-shaped bill and a black bare face'),
]
F['f10'] = [
    ('oriole', 'maroon oriole: crimson-red body, black head and black wings, pale bluish beak'),
    ('buzzard', 'grey-faced buzzard: brown hawk with a grey face, white throat with one dark stripe down the middle, barred chest, hooked beak, yellow eyes'),
    ('whistlingThrush', 'Taiwan whistling thrush: deep blue-black bird covered with shiny blue spangles, black beak'),
    ('tit', 'Taiwan yuhina: small bird with a tall pointed brown crest edged black, white face with black moustache lines, olive back, white belly'),
    ('tern', 'Chinese crested tern: white body, pale grey wings, shaggy black crest, yellow bill with a black tip'),
    ('beeEater', 'blue-tailed bee-eater: green body, chestnut throat, black eye stripe, blue tail, long curved beak, holding a bee'),
    ('owlLanyu', 'Lanyu scops owl: small rufous-brown owl with short ear tufts and big yellow eyes'),
    ('owlBarn', 'eastern grass owl: white heart-shaped face, brown-buff back, long legs'),
    ('egretYellow', 'cattle egret in breeding plumage: white body with golden-buff orange head and chest, yellow beak'),
    ('kingBird', 'black-naped monarch: bright azure-blue bird with a small black patch on the back of the head'),
    ('cedar', 'Taiwania tree: very tall straight conifer with a slim cone-shaped crown; the cute face is on the trunk'),
    ('cypress', 'Formosan red cypress: very old thick reddish-brown trunk with fibrous bark and green scale-like foliage; the cute face is on the trunk'),
]
F['f11'] = [
    ('maple', 'Formosan sweetgum tree: three-lobed leaves in red and yellow autumn colours; the cute face is on the trunk'),
    ('golden', 'Taiwan golden rain tree: clusters of tiny yellow flowers and pink-red lantern-shaped papery seed pods; the cute face is on the trunk'),
    ('cherry', 'Taiwan cherry tree: bell-shaped deep pink flowers hanging down from bare branches; the cute face is on the trunk'),
    ('palm', 'coconut palm: tall curved trunk, long feathery fronds, green coconuts; the cute face is on the trunk'),
    ('cactus', 'prickly pear cactus: flat paddle-shaped pads with tiny spines and a yellow flower; the cute face is on the main pad'),
    ('lily', 'Formosa lily: tall green stem with white trumpet-shaped flowers; the cute face is on the biggest flower'),
    ('azalea', 'Yushan rhododendron: round shrub with clusters of pale pink flowers and leathery dark green leaves; the cute face is on a flower cluster'),
    ('orchid', 'moth orchid: arching stem of white-pink butterfly-like flowers in a small pot; the cute face is on the pot'),
    ('gaillardia', 'blanket flower: daisy-like flower with red petals tipped yellow and a reddish-brown centre; the cute face is on the centre'),
    ('reed', 'common reed: tall grass stems with fluffy silvery-white flower plumes; the cute face is on a stem'),
    ('bamboo', 'moso bamboo: thick green segmented culms with nodes, small leaves, a brown bamboo shoot at the base; the cute face is on the culm'),
    ('cowYellow', 'Taiwan yellow cattle: golden-brown coat, short horns, small hump on the shoulders'),
]
F['f12'] = [
    ('cowWater', 'water buffalo: dark grey-black body, large backward-curving crescent horns, standing in a little mud puddle'),
    ('cowHolstein', 'Holstein dairy cow: black-and-white patches, pink nose, pink udder'),
    ('cowJersey', 'Jersey cow: light fawn-brown coat, big dark eyes, dark muzzle with a pale ring around it'),
    ('cowWagyu', 'Japanese Black wagyu: glossy solid black cattle, short horns'),
    ('milkfish', 'milkfish: silver streamlined body, large deeply forked tail like scissors, small mouth'),
    ('tilapia', 'tilapia: deep flat body, grey-olive with dark vertical bars, long spiny dorsal fin'),
    ('mackerel', 'chub mackerel: blue-green back with dark wavy stripes, silver belly, small finlets near the tail'),
    ('tuna', 'Pacific bluefin tuna: torpedo body, dark navy back, silver belly, yellow finlets, crescent tail'),
    ('marlin', 'sailfish: long sword-like bill, tall sail-like blue dorsal fin with dots, navy back, silver belly'),
    ('mullet', 'grey mullet: silver-grey round body with faint dark lengthwise stripes, blunt head'),
    ('cutlass', 'largehead hairtail: very long ribbon-like shiny silver body tapering to a thread tail, no tail fin, sharp little teeth'),
    ('bass', 'Japanese sea bass: silver body with small black spots on the back and dorsal fin, large mouth'),
]
F['f13'] = [
    ('carp', 'common carp: golden-olive bronze scales, two pairs of whiskers at the mouth'),
    ('koi', 'koi: white body with big red patches and a few black spots, long whiskers, flowing fins'),
    ('clown', 'clownfish: orange with three white bands edged in thin black, nestled in a purple sea anemone'),
    ('fighter', 'paradise fish: body with alternating blue and red vertical stripes, long flowing fins'),
    ('chub', 'Taiwan shoveljaw carp: slim olive-silver stream fish with dark-edged scales and a flat straight lower jaw'),
    ('seabream', 'red seabream jumping: bright pink-red body with small blue dots on the back'),
    ('grouper', 'orange-spotted grouper: stocky tan-brown fish covered with orange-brown spots, large mouth'),
    ('oyster', 'oyster: rough grey-white craggy shell, slightly open, sitting on a rock'),
    ('clam', 'hard clam: smooth glossy rounded-triangle shell with zigzag brown patterns on cream'),
    ('shijimi', 'freshwater clam: small round shiny dark brown-black shell with concentric ridges'),
    ('venus', 'small melon-seed-shaped clam shell, pinkish-cream with fine lines'),
    ('abalone', 'small abalone: flat ear-shaped greenish-brown shell with a row of small holes along one edge'),
]
F['f14'] = [
    ('mussel', 'mussel: dark blue-black elongated shell with a tuft of thin threads'),
    ('scallop', 'scallop: fan-shaped orange-pink shell with radiating ribs and two small ear-like wings at the hinge'),
    ('fieldsnail', 'river snail: round olive-brown spiral shell, snail body peeking out with two tentacles'),
    ('conch', 'conch: trumpet-like spiral shell, cream with brown bands, flared pink opening'),
    ('giantclam', 'giant clam: wavy scalloped shell lips with a bright blue-green patterned mantle showing between them'),
    ('turban', 'turban snail: thick round green-brown shell with rows of knobby spikes and a round lid'),
    ('whiteeye', 'Japanese white-eye: yellow-green bird with a clear white ring around each eye, yellow throat, on a flower'),
    ('blackbulbul', 'black bulbul: black body, bright red beak and red legs, shaggy black crest'),
    ('dove', 'spotted dove: pinkish-brown dove with a black collar on the neck covered in white dots like a pearl necklace'),
    ('pigeon', 'rock pigeon: blue-grey, shiny green-purple neck, two black wing bars, red feet'),
    ('myna', 'Javan myna: all black with a white wing patch, yellow beak and yellow legs, a small tuft on the forehead, white tail tip'),
    ('drongo', 'black drongo: glossy black bird with a long deeply forked tail'),
]
F['f15'] = [
    ('nightHeron', 'black-crowned night heron: black crown and back, grey wings, white face and belly, red eyes, two long white head plumes, short neck'),
    ('moorhen', 'common moorhen: dark slate body, red forehead shield with a yellow bill tip, white stripe on the side, white under the tail'),
    ('mandarin', 'male mandarin duck: orange sail feathers on the back, orange whiskers, white eye stripe, red bill, purple chest'),
    ('kite', 'black kite soaring: dark brown raptor with long wings and a notched (forked) tail'),
    ('serpentEagle', 'crested serpent eagle: dark brown eagle with a black-and-white crest, yellow skin around the eyes and beak base, white spots on the body'),
    ('cormorant', 'great cormorant: black body, long neck, hooked beak, white cheek, wings spread to dry'),
    ('bambooPartridge', 'Chinese bamboo partridge: blue-grey face and chest, rufous-brown back with spots, chestnut throat'),
    ('chicken', 'farm rooster: red comb and wattles, golden-red neck feathers, dark green tail'),
    ('goose', 'Chinese goose: white goose with a long neck and an orange bill with an orange knob at its base'),
    ('turkey', 'male turkey: bare blue-and-red head with a red wattle, dark bronze body, tail spread like a big fan'),
    ('woodpecker', 'grey-capped pygmy woodpecker: small, black-and-white barred back, grey cap, clinging to a tree trunk'),
    ('mallard', 'male mallard: glossy green head, white neck ring, chestnut chest, grey body, yellow bill'),
]
F['f16'] = [
    ('jpMacaque', 'Japanese macaque: thick grey-brown fur, bright red face, sitting in a small hot-spring pool with snow on its head'),
    ('jpDeer', 'Nara sika deer bowing politely: fawn coat with white spots, small antlers'),
    ('jpSerow', 'Japanese serow: shaggy dark grey coat, short backward horns, pale throat, standing on a rock'),
    ('jpBlackBear', 'Asian black bear: black fur with a white crescent-moon shape on the chest'),
    ('jpBrownBear', 'Hokkaido brown bear: big brown bear with a shoulder hump'),
    ('jpFox', 'Hokkaido red fox in snow: orange-red coat, white chest, black legs, bushy tail with a white tip'),
    ('jpTanuki', 'Japanese raccoon dog (tanuki): fluffy brown-grey coat, black eye mask, black legs, a green leaf on its head'),
    ('jpMarten', 'Japanese marten: bright yellow-orange fur, dark legs, pale face'),
    ('jpWeasel', 'Japanese weasel: slender long orange-brown body, short legs, dark patch around the nose'),
    ('jpHare', 'Japanese hare: brown hare with long ears with black tips'),
    ('jpAmamiRabbit', 'Amami rabbit: dark black-brown fur, very short ears, short legs'),
    ('jpFlyingSquirrel', 'Japanese giant flying squirrel gliding: gliding membrane spread between the legs, brown fur, white cheek stripe'),
]
F['f17'] = [
    ('jpSquirrel', 'Japanese squirrel: red-brown fur, bushy tail, ear tufts, holding a walnut'),
    ('jpDormouse', 'Japanese dormouse: tiny pale-brown mouse with one black stripe down its back, fluffy tail, sleepy'),
    ('jpBoar', 'Japanese wild boar: stout dark-brown boar with a big snout and small tusks'),
    ('jpMisakiHorse', 'Misaki horse: small sturdy bay-brown pony with a black mane'),
    ('jpIriomote', 'Iriomote cat: grey-brown wild cat with rows of dark spots, rounded ears with a white spot on the back, thick tail'),
    ('jpSeaOtter', 'sea otter floating on its back, cracking a shell on its tummy with a stone; brown fur with a pale head'),
    ('jpSeal', 'spotted seal lying on a small ice floe: grey-silver body covered with small dark spots'),
    ('jpOrca', 'orca: black body with a white eye patch and white belly, tall dorsal fin'),
    ('jpHumpback', 'humpback whale: dark grey, very long white-edged flippers, knobby head, throat grooves'),
    ('jpDugong', 'dugong: plump grey body, whale-like fluke tail, downturned snout, eating seagrass'),
    ('jpCrane', 'red-crowned crane dancing: white body, red crown patch, black neck and black tail feathers'),
    ('jpIbis', 'crested ibis: white plumage with salmon-pink wings, red face, long curved black bill with a red tip, shaggy crest'),
]
F['f18'] = [
    ('jpPheasant', 'green pheasant: male with dark green body, red face, long pointed tail'),
    ('jpFishOwl', "Blakiston's fish owl: very large brown owl with broad ear tufts and yellow eyes, holding a fish"),
    ('jpRail', 'Okinawa rail: dark olive-brown body, black-and-white barred belly, bright red beak and red legs, white stripe below the eye'),
    ('jpWoodpecker', 'Okinawa woodpecker: dark reddish-brown body, red crown, pale beak, on a tree trunk'),
    ('jpLongTailed', 'long-tailed tit (snow fairy): round fluffy white snowball body, black-and-pink wings, very long thin tail, tiny beak'),
    ('jpCrow', 'large-billed crow: glossy black with a thick heavy beak'),
    ('jpSeaEagle', "Steller's sea eagle: dark brown with white shoulders and white tail, huge yellow-orange beak"),
    ('jpSwan', 'whooper swan: pure white, long neck, black bill with a yellow base'),
    ('jpHeron', 'grey heron: grey back, white neck, black stripe from the eye to a head plume, yellow beak, long legs'),
    ('jpPuffin', 'rhinoceros auklet: dark back, white belly, orange beak with a small horn at its base, two white face plumes'),
    ('jpAlbatross', 'short-tailed albatross: white body with a golden-yellow head, pink beak, very long black-and-white wings'),
    ('jpWarbler', 'Japanese bush warbler singing: plain olive-brown small bird with a pale eyebrow stripe'),
]
F['f19'] = [
    ('jpGiantSalamander', 'Japanese giant salamander: big flat brown wrinkly body with dark blotches, tiny eyes, wide mouth, short legs'),
    ('jpNewt', 'Japanese fire-bellied newt: dark brown back, bright red-orange belly shown as it curls, long tail'),
    ('jpTreeFrog', 'Japanese tree frog: small bright green frog with a dark stripe through the eye, toe pads, sitting on a leaf'),
    ('jpStoneTurtle', 'Japanese pond turtle: small turtle with a brown shell with a jagged back edge'),
    ('jpLoggerhead', 'loggerhead sea turtle: very big head, reddish-brown shell, flippers'),
    ('jpEel', 'Japanese eel: long snake-like olive-brown slippery body, small side fins'),
    ('jpPufferfish', 'tiger pufferfish puffed up into a ball with small spines, a black spot ringed with white on its side'),
    ('jpSeaBream', 'red seabream swimming with a small cherry-blossom petal nearby: pink body with small blue dots'),
    ('jpYellowtail', 'Japanese amberjack: streamlined fish, blue-green back, one yellow stripe along the side, yellow tail'),
    ('jpBonito', 'skipjack tuna: dark blue back, silver belly with dark lengthwise stripes'),
    ('jpSaury', 'Pacific saury: long thin knife-like fish, blue back and silver belly, pointed jaws'),
    ('jpMasu', 'cherry salmon: silver-pink body with a rosy band along the side and dark spots on the back'),
]
F['f20'] = [
    ('jpSalmon', 'chum salmon leaping upstream: silver body with a greenish back, hooked jaw'),
    ('jpBiwaCatfish', 'Lake Biwa catfish: dark grey-brown, big flat head, wide mouth, long whiskers'),
    ('jpMedaka', 'medaka: tiny pale golden-brown fish with big eyes on top of its head'),
    ('jpGoldfish', 'fancy goldfish: red-and-white round body with a flowing double tail'),
    ('jpAyu', 'ayu sweetfish: slim olive-silver fish with a yellow spot behind the gill cover'),
    ('jpOcto', 'octopus: red-orange, round head, eight arms with suckers'),
    ('jpSquid', 'firefly squid: small dark-blue squid covered with glowing blue light dots'),
    ('jpUrchin', 'sea urchin: round dark purple body covered with long spines'),
    ('jpKingCrab', 'red king crab: spiky red-orange shell, long thick spiny legs'),
    ('jpSnowCrab', 'snow crab: smooth orange-tan round shell, long slender flat legs'),
    ('jpSpiderCrab', 'Japanese spider crab: small body with extremely long thin orange-and-white legs'),
    ('jpBeetle', 'Japanese rhinoceros beetle: glossy dark reddish-brown, male with a long forked antler-like horn on the head'),
]
F['f21'] = [
    ('jpStagBeetle', 'stag beetle: glossy black with huge pincer-like jaws'),
    ('jpFirefly', 'Genji firefly: black body, pink-red head shield with a black cross mark, glowing yellow-green tail'),
    ('jpDragonfly', 'red dragonfly: bright red body, four clear wings'),
    ('jpCicada', 'cicada on a tree trunk: brown body with brown opaque wings'),
    ('jpSakura', 'Somei-yoshino cherry tree: covered in pale pink-white five-petal blossoms; the cute face is on the trunk'),
    ('jpFujiSakura', 'Fuji cherry: small low tree with small nodding pale pink-white flowers facing downward; the cute face is on the trunk'),
    ('jpUme', 'plum blossom: dark gnarled branch with round five-petal pink-red blossoms and one green plum; the cute face is on the plum'),
    ('jpMaple', 'Japanese maple tree: deeply cut star-shaped red and gold leaves; the cute face is on the trunk'),
    ('jpGinkgo', 'ginkgo tree: golden fan-shaped leaves; the cute face is on the trunk'),
    ('jpSugi', 'Japanese cedar: tall straight conifer with reddish fibrous bark and a dense cone-shaped crown; the cute face is on the trunk'),
    ('jpHinoki', 'hinoki cypress: conifer with flat fan-like sprays of scale leaves and reddish-brown bark; the cute face is on the trunk'),
    ('jpYakusugi', 'ancient Yakushima cedar: huge gnarly thick twisted trunk covered with green moss; the cute face is on the trunk'),
]
F['f22'] = [
    ('jpPine', 'Japanese black pine: twisted trunk with dark cracked bark and cloud-like pads of needles; the cute face is on the trunk'),
    ('jpBeech', 'Siebold beech tree: smooth grey-white trunk with pale lichen patches, oval toothed green leaves; the cute face is on the trunk'),
    ('jpWisteria', 'wisteria: long hanging clusters of purple flowers from a small trellis; the cute face is on a flower cluster'),
    ('jpHydrangea', 'hydrangea: big round ball of small blue and purple flowers with green leaves; the cute face is on the flower ball'),
    ('jpIris', 'Japanese iris: large purple flower with a yellow spot on each drooping petal, sword-shaped leaves; the cute face is on the flower'),
    ('jpLavender', 'lavender: a bunch of slender purple flower spikes; the cute face is on the bunch'),
    ('jpNemophila', 'nemophila (baby blue eyes): small sky-blue five-petal flowers with white centres; the cute face is on the biggest flower'),
    ('jpCamellia', 'camellia: red flower with yellow stamens and glossy dark green leaves; the cute face is on the flower'),
    ('jpChrysanthemum', 'yellow chrysanthemum with many layered petals; the cute face is on the flower centre'),
    ('jpSpiderLily', 'red spider lily: red flower with long curled stamens like spider legs on a leafless stem; the cute face is on the flower'),
    ('jpSusuki', 'Japanese pampas grass: tall grass with silvery feathery plumes; the cute face is on a stem'),
    ('jpMoss', 'moss: a soft round green moss cushion with tiny sprouts, on a small stone; the cute face is on the moss'),
]
F['f23'] = [
    ('jpTea', 'tea bush: round bush with glossy green leaves, light-green new tips and a small white flower; the cute face is on the bush'),
    ('jpMikan', 'satsuma mandarin: branch with bright orange fruits and green leaves; the cute face is on the biggest fruit'),
    ('jpYuzu', 'yuzu: bumpy yellow citrus fruit with a leaf; the cute face is on the fruit'),
    ('jpPersimmon', 'persimmon: bare branch with orange persimmons with green tops; the cute face is on the biggest persimmon'),
    ('jpRice', 'rice plant: golden drooping rice ears and green leaves; the cute face is on the stem'),
    ('jpRapeseed', 'rapeseed flowers: clusters of small bright yellow four-petal flowers on green stems; the cute face is on a flower cluster'),
]

# ---------- 景點徽章(每張 12 個,4 欄 × 3 列) ----------
P = {}
P['p01'] = [
    ('oldst', 'Tamsui Old Street: riverside old two-storey shophouses with red lanterns, a wide river with a small ferry boat at sunset, a big mountain across the river'),
    ('mangrove', 'Tamsui mangroves: kandelia mangrove trees with hanging pen-shaped seedlings in muddy tidal water, a wooden boardwalk, a white egret'),
    ('bali', 'Bali ferry pier: a small blue-and-white river ferry boat crossing a wide river towards a riverside town'),
    ('chiang', 'Chiang Kai-shek Memorial Hall: white square hall with an octagonal BLUE tiled roof, wide white stairs in front'),
    ('longshan', 'Longshan Temple: traditional temple with sweeping swallowtail roof ridges decorated with colourful dragons, red pillars, incense smoke'),
    ('npm', 'National Palace Museum: long cream-white palace building with green tiled Chinese roofs and wide stairs, on a green hillside'),
    ('shilin', 'Shilin Night Market at night: rows of glowing food stalls (plain, no signs), a big fried chicken cutlet'),
    ('beitou', 'Beitou Thermal Valley: steaming pale-green hot spring pond with white steam, rocks and trees'),
    ('zoo', 'Taipei Zoo: a giant panda eating bamboo, a giraffe head peeking in, a penguin'),
    ('maokong', 'Maokong: terraced tea fields on green hills with a cable-car gondola passing above'),
    ('dadaocheng', 'Dadaocheng: old red-brick baroque shophouse facades with arched windows, red festive lanterns, New Year goods'),
    ('yangming', 'Qingtiangang on Yangmingshan: rolling green grassland on volcanic hills with a grazing cow, light mist'),
]
P['p02'] = [
    ('jiufen', 'Jiufen: steep stone staircase lined with old teahouses and many red lanterns, mountain town above the sea at dusk'),
    ('pingxi', 'Pingxi sky lanterns: glowing paper sky lanterns (plain, no writing) rising into a night sky above a small railway in a valley'),
    ('wulai', 'Wulai: tall white waterfall down a green cliff, a little push-cart trolley on rails'),
    ('bitan', 'Bitan: green river with a white suspension bridge and swan-shaped paddle boats'),
    ('yingge', 'Yingge ceramics: rows of pottery vases and a potter\'s wheel with a clay pot, a brick kiln chimney'),
    ('sanxia', 'Sanxia Old Street: red-brick arcade arches along an old street, a golden horn-shaped croissant in front'),
    ('fulong', 'Fulong Beach: long golden sandy beach, blue sea, a small curved footbridge over a river mouth'),
    ('houtong', 'Houtong cat village: cats lounging on the roofs of old mining-town houses by a railway'),
    ('jinshan', 'Jinshan: a plate of roast duck and roasted sweet potatoes, with two rocky candlestick islets in the sea behind'),
    ('keelung', 'Keelung Miaokou Night Market: rows of glowing yellow lanterns over a food street at night, a temple roof'),
    ('shimen', 'Shimen Reservoir: big blue lake with a dam and spillway among green mountains'),
    ('lalashan', 'Lalashan: giant ancient cypress trees in a misty forest, juicy pink peaches'),
]
P['p03'] = [
    ('daxi', 'Daxi Old Street: shophouses with ornate carved baroque-style gables, a plate of dried tofu'),
    ('beipu', 'Beipu: old Hakka town houses, a lei-cha bowl being ground with a wooden pestle'),
    ('neiwan', 'Neiwan: small old train on a mountain railway at a little station, white wild ginger flowers'),
    ('nanliao', 'Nanliao fishing harbour: windy blue sky full of colourful kites, fishing boats'),
    ('shitoushan', 'Shitoushan: a mountain shaped like a lion\'s head with small old temples built into the cliff'),
    ('nanzhuang', 'Nanzhuang: mountain old street beside a clear stream, butterflies, little yellow osmanthus flowers'),
    ('sanyi', 'Sanyi wood carving: carved wooden animal statues, wood shavings and a chisel'),
    ('gaomei', 'Gaomei Wetland at sunset: a row of white wind turbines, a wooden boardwalk, tiny crabs on the mud'),
    ('fengchia', 'Fengchia Night Market: a huge fried chicken cutlet and glowing stall lights at night'),
    ('rainbow', 'Rainbow Village: small houses with walls painted in bright cartoon birds, animals and patterns'),
    ('wuling', 'Wuling Farm: valley with pink cherry blossom trees and a mountain stream with a small salmon'),
    ('guguan', 'Guguan hot springs: steamy hot spring in a mountain gorge with a suspension bridge'),
]
P['p04'] = [
    ('lukang', 'Lukang: narrow winding red-brick lane with old brick houses and a red lantern'),
    ('baguashan', 'Baguashan: giant seated dark-grey Buddha statue on a hill with a lotus base, a hawk soaring'),
    ('qingjing', 'Qingjing Farm: green mountain pasture with fluffy white sheep and a farmhouse'),
    ('xitou', 'Xitou: very tall bamboo forest, a giant old cypress, an arched bamboo bridge over a pond'),
    ('hehuan', 'Hehuanshan: high mountain grassland with snow patches, pink rhododendrons and a winding road'),
    ('yushan', 'Yushan (Jade Mountain): majestic rocky peak with snow above a sea of clouds, a Formosan black bear'),
    ('beigang', 'Beigang Chaotian Temple: grand temple with an ornate roof covered in colourful figurines, red doors, peanut candy'),
    ('gukeng', 'Gukeng coffee: coffee plants with white flowers and red coffee cherries on a hillside, a coffee cup'),
    ('fenqihu', 'Fenqihu: small mountain station with a little red forest train, a round metal railway lunch box'),
    ('chiayi', 'Chiayi night market: a bowl of turkey rice (shredded turkey on rice) and night stall lights'),
    ('dongshi', 'Dongshi fishermen\'s wharf: bamboo oyster rafts in the sea, grilled oysters, sunset'),
    ('anping', 'Anping Old Fort: old red-brick fort wall with a white lookout tower with a red roof, a banyan tree'),
]
P['p05'] = [
    ('chikan', 'Chihkan Tower: two traditional Chinese pavilions with red walls and upturned eaves on a raised base, stone turtles'),
    ('qigu', 'Qigu Salt Mountain: a big white salt mound with stairs, black-faced spoonbills in the wetland'),
    ('sicao', 'Sicao green tunnel: narrow waterway under dense mangrove branches arching overhead, a small raft boat'),
    ('guanziling', 'Guanziling: grey mud hot spring with steam and white-pink moth orchids'),
    ('lotus', 'Lotus Pond Dragon and Tiger Pagodas: two seven-storey pagodas with yellow walls and red roofs on a lake, a dragon-mouth entrance and a tiger-mouth entrance, zigzag bridge'),
    ('cijin', 'Cijin: island beach with a white lighthouse on a hill, a small ferry'),
    ('foguang', 'Fo Guang Shan: giant golden-bronze seated Buddha with rows of pagodas in front'),
    ('pier2', 'Pier-2 Art Center: old warehouses with giant colourful art sculptures and a little colourful train'),
    ('maolin', 'Maolin purple butterfly valley: a forest valley full of shimmering dark-purple butterflies'),
    ('shoushan', 'Shoushan: forested hill with Formosan macaques on the branches'),
    ('kenting', 'Kenting: tropical beach with coconut palms, turquoise sea, a big sail-shaped rock, a sika deer'),
    ('eluanbi', 'Eluanbi Lighthouse: white round lighthouse on a green cape by the sea, a coconut crab'),
]
P['p06'] = [
    ('xiaoliuqiu', 'Xiaoliuqiu: mushroom-shaped coral rock (Vase Rock) in turquoise water, a sea turtle swimming'),
    ('sandimen', 'Sandimen: Paiwan slate stone houses in the mountains, a string of colourful glass beads'),
    ('nmmba', 'National Museum of Marine Biology: big aquarium tank with fish, a shark and a sea turtle'),
    ('jiaoxi', 'Jiaoxi hot springs: steamy hot spring foot bath and fresh water spinach'),
    ('taipingshan', 'Taipingshan: misty cypress forest above a sea of clouds with a tiny open-carriage forest train'),
    ('guishan', 'Guishan Island: an island shaped like a turtle floating in the sea, spinner dolphins leaping'),
    ('luodong', 'Luodong Night Market: night stall lights, fried pork pieces and golden fried pudding cubes'),
    ('suao', 'Su\'ao cold spring: clear blue cold spring pool with rising bubbles'),
    ('taroko', 'Taroko Gorge: deep gorge with sheer grey-white marble cliffs, a turquoise river, a tunnel in the cliff, a serow on a ledge'),
    ('qixingtan', 'Qixingtan: crescent beach of round grey pebbles, deep blue Pacific, an orange butterfly'),
    ('liyu', 'Liyu Lake: calm lake surrounded by green mountains with a small rowboat'),
    ('qingshui', 'Qingshui Cliff: towering sheer sea cliffs dropping into the deep blue Pacific, a winding coastal road with a tunnel'),
]
P['p07'] = [
    ('yuli', 'Yuli: a bowl of noodles in front of a green forest with a red maroon oriole'),
    ('hualienport', 'Hualien whale watching: a small boat on the deep blue sea, a sperm whale tail and dolphins'),
    ('chishang', 'Chishang Mr. Brown Avenue: a straight road through endless rice paddies with one tree and mountains'),
    ('zhiben', 'Zhiben hot springs: steamy hot spring in the forest with a golden birdwing butterfly and a sugar-apple fruit'),
    ('sanxiantai', 'Sanxiantai: long wavy multi-arch footbridge linking the coast to a small rocky island at sunrise'),
    ('ludao', 'Green Island: volcanic island with coral reef, a white lighthouse and a seaside hot spring pool'),
    ('lanyu', 'Lanyu: a carved wooden Tao canoe with red, white and black patterns on the beach, flying fish'),
    ('luye', 'Luye Highland: colourful hot-air balloons (plain) floating over a green plateau'),
    ('penghu_qimei', 'Qimei Twin Hearts Stone Weir: two heart-shaped stone fish traps in turquoise water seen from above, green coast'),
    ('jibei', 'Jibei: long white sand spit beach, cactus and red-yellow blanket flowers, a small boat'),
    ('penghubridge', 'Penghu Great Bridge: long low sea-crossing bridge with many arches over a turquoise sea'),
    ('mazu', 'Penghu Tianhou Temple: old Mazu temple with an elegant swallowtail roof, carved wooden doors, red lanterns'),
]
P['p08'] = [
    ('juguang', 'Juguang Tower in Kinmen: three-storey traditional Chinese tower with cream walls and red-orange tiled roofs by a pond, a bee-eater bird'),
    ('zhaishan', 'Zhaishan Tunnel: an arched waterway tunnel carved into granite with a small boat, a horseshoe crab on the sand'),
    ('shuitou', 'Shuitou Village: Minnan-style old houses with red bricks and swallowtail roofs, an otter'),
    ('beigan', 'Qinbi Village in Matsu: granite stone houses on a seaside hillside with stones on the roofs, a small turtle-shaped islet in the bay'),
    ('nangan', 'Nangan blue tears: night beach with glowing blue sparkles along the waves under a starry sky'),
    ('dongyin', 'Dongyin Lighthouse: white lighthouse on top of a dramatic sea cliff, terns flying'),
    ('wangan', 'Wang-an turtle reserve: quiet beach at night under the moon, a green sea turtle crawling up the sand'),
    ('sapporo', 'Sapporo Odori Park in winter: a giant snow sculpture, a red lattice TV tower, falling snow'),
    ('otaru', 'Otaru Canal at dusk: canal lined with old stone warehouses and glowing gas lamps, snow'),
    ('furano', 'Furano: striped fields of purple lavender and colourful flowers below mountains, a melon'),
    ('hakodate', 'Hakodate night view: city lights on a narrow strip of land between two curving bays, dark blue night'),
    ('shiretoko', 'Shiretoko: wild coast with a waterfall into the sea, a brown bear on the shore and a sea eagle'),
]
P['p09'] = [
    ('kushiro', 'Kushiro Marsh: snowy wetland with two red-crowned cranes dancing'),
    ('noboribetsu', 'Noboribetsu Hell Valley: barren volcanic valley with steaming vents, yellowish rocks and a wooden walkway'),
    ('aomori', 'Aomori: apple tree with red apples in front of beech-forest mountains'),
    ('sendai', 'Sendai Tanabata: long colourful paper streamers hanging in a street, green edamame rice-cake dumplings'),
    ('zao', 'Zao snow monsters: trees encased in thick snow and ice like snow monsters, a fox'),
    ('akita', 'Akita: a big fluffy Akita dog in snow next to grilled rice balls'),
    ('nikko', 'Nikko Toshogu: ornate white-and-gold shrine gate with colourful carvings in a cedar forest'),
    ('tsukiji', 'Tsukiji Market: fish market stall with a fresh tuna and a plate of sushi'),
    ('kamakura', 'Great Buddha of Kamakura: large seated bronze Buddha with green patina, hydrangeas'),
    ('hakone', 'Hakone Owakudani: volcanic valley with steam, black boiled eggs, Mount Fuji in the distance'),
    ('jigokudani', 'Jigokudani Monkey Park: snow monkeys bathing in a steaming hot spring in the snow'),
    ('kanazawa', 'Kanazawa Kenrokuen: pine tree with a cone of snow-protection ropes, a two-legged stone lantern by a pond'),
]
P['p10'] = [
    ('nagoya', 'Nagoya Castle: white castle keep with green roofs and golden fish-tiger ornaments on the roof ridge'),
    ('fushimi', 'Fushimi Inari: tunnel of many vermilion torii gates in a row, a fox statue'),
    ('arashiyama', 'Arashiyama bamboo grove: path between very tall green bamboo, a cup of matcha'),
    ('osaka', 'Osaka: white Osaka Castle with green-and-gold roofs, and a plate of takoyaki'),
    ('kobe', 'Kobe: red hourglass-shaped lattice port tower by the harbour, a western-style house with a rooster weathervane on the hill'),
    ('kumano', 'Kumano Kodo: stone-paved path through tall cedar trees, a red three-storey pagoda with a tall waterfall behind'),
    ('tottori', 'Tottori Sand Dunes: huge sand dunes with wind ripples, a camel, blue sea'),
    ('izumo', 'Izumo Taisha: wooden shrine with a giant thick twisted straw rope hanging over the entrance'),
    ('okayama', 'Okayama Korakuen: green lawn garden with a black castle behind, red-crowned cranes, peaches'),
    ('dogo', 'Dogo Onsen: old multi-storey wooden bathhouse with layered tiled roofs and a small white heron on top, mikan oranges'),
    ('kochi', 'Kochi Katsurahama: beach with pine trees, a bonito being seared over a straw fire'),
    ('fukuoka', 'Fukuoka yatai: riverside food stall carts at night, a bowl of creamy white pork-bone ramen'),
]
P['p11'] = [
    ('kumamoto', 'Kumamoto Castle: black castle with curved stone walls, Mount Aso volcano smoking behind, green grassland'),
    ('kagoshima', 'Kagoshima: Sakurajima volcano smoking across the bay, a sweet potato'),
    ('yakushima', 'Yakushima: mossy green ancient forest with a giant old cedar, moss everywhere'),
    ('churaumi', 'Okinawa Churaumi Aquarium: huge tank with a whale shark and manta rays'),
    ('iriomote', 'Iriomote Island: mangrove river jungle with an Iriomote wild cat'),
    ('amami', 'Amami Oshima: subtropical night forest with tree ferns and an Amami black rabbit'),
    ('biwako', 'Lake Biwa: huge calm lake with a vermilion torii gate standing in the water, mountains'),
    ('shimonoseki', 'Shimonoseki Kanmon Strait: big white suspension bridge across a narrow strait, a puffed-up pufferfish'),
]

# ---------- 重畫(第一次畫錯的,單獨再畫) ----------
F['fr1'] = [
    ('bfSwallowtail', 'spangle-free black swallowtail butterfly (Papilio protenor) of Taiwan: ALL-BLACK velvety wings with NO yellow bands or yellow spots at all, long swallow tails on the hindwings, and only a few small red crescent spots along the hindwing edge'),
    ('marten', 'yellow-throated marten: long slender body, dark brown-black head, legs and long tail; bright golden-yellow ONLY on the throat and upper chest (a yellow bib under the chin), the back and belly stay brown'),
]
F['fr2'] = [
    ('maple', 'Formosan sweetgum tree (Liquidambar formosana): every leaf has exactly THREE pointed lobes like a trident (NOT five lobes, NOT a maple leaf), leaves in red, orange and yellow autumn colours, a few spiky round brown seed balls hanging on stalks; the cute face is on the trunk'),
    ('jpPheasant', 'Japanese green pheasant (Phasianus versicolor) male: deep glossy dark-GREEN neck, chest and belly, blue-purple sheen on the head, bright red face wattle, small ear tufts, grey-green back and wings, long pointed barred tail; absolutely NO white neck ring'),
    ('jpSeaEagle', "Steller's sea eagle: DARK BROWN head and body (the head is dark, NOT white: this is not a bald eagle), bright WHITE patches on the shoulders at the front edge of the wings, white thighs, a white wedge-shaped tail, and a HUGE arched bright yellow-orange beak"),
    ('jpPufferfish', 'tiger pufferfish puffed up into a round ball with tiny spines, dark grey-blue back and white belly; its two big friendly eyes are at the front of the face; one round black spot with a thin white ring sits low on the side BEHIND the small side fin near the tail half, so it cannot be mistaken for an eye'),
]
P['pr1'] = [
    ('shilin', 'Shilin Night Market at night: glowing food stalls with plain awnings, a big round golden flatbread wrapped around a smaller crispy pastry roll in front, and a small cute bat flying in the starry night sky'),
]

# ---------- 節慶徽章(9 個,3 欄 × 3 列;id 和 festival.js 的 FESTIVALS 一樣,切好放 img/fest) ----------
E = {}
E['e01'] = [
    ('newyear', "New Year's Day: a tall slim skyscraper made of stacked segments (like Taipei 101) at night with colourful fireworks bursting from its sides and in the dark-blue sky"),
    ('cny', 'Lunar New Year: a red envelope with a plain gold flower pattern (no characters), two plain round red lanterns with gold tassels, a pair of mandarin oranges with leaves and a string of small red firecrackers'),
    ('peace', 'Peace Memorial Day: a white dove carrying a green olive branch flying in a soft blue sky over a few white lily flowers; calm and gentle'),
    ('children', "Children's Day: a bunch of colourful balloons on strings, a wrapped gift box with a big ribbon bow and a small cupcake with a cherry"),
    ('qingming', 'Tomb Sweeping Day in spring: a Taiwanese spring roll (thin white wrapper rolled up, showing green vegetables and yellow egg inside) and a round green rice cake on a leaf, with fresh green willow branches and spring grass with small flowers'),
    ('labor', 'Labour Day, a day to rest: a yellow hard hat, a wrench and a hammer laid down on green grass next to a cup of tea, under a sunny sky'),
    ('dragon', 'Dragon Boat Festival: a colourful dragon boat with a friendly dragon head and a round drum on a blue river, two pyramid-shaped zongzi rice dumplings wrapped in green bamboo leaves tied with string, and a small bundle of mugwort leaves'),
    ('moon', 'Mid-Autumn Festival: a big glowing yellow full moon in the night sky with a small white rabbit, a round golden mooncake with a plain flower pattern (no characters), a green pomelo, and barbecue skewers on a little grill'),
    ('national', 'National Day: golden and red fireworks at night over a grand red-brick government building with white stone bands and a tall central tower (like the Presidential Office Building in Taipei), no flags'),
]

GRID = {12: (4, 3), 9: (3, 3), 8: (4, 2), 6: (3, 2), 4: (2, 2), 2: (2, 1), 1: (1, 1)}


def sheet(name):
    items = F.get(name) or P.get(name) or E.get(name)
    if items is None:
        sys.exit('沒有這張圖表:' + name)
    return items


def prompt(name):
    items = sheet(name)
    cols, rows = GRID[len(items)]
    lines = []
    for r in range(rows):
        cells = items[r * cols:(r + 1) * cols]
        lines.append(f'Row {r + 1}: ' + ' '.join(f'{r * cols + i + 1}) {d}.' for i, (_, d) in enumerate(cells)))
    body = '\n'.join(lines)
    shape = 'square 1:1' if cols == rows else 'landscape 4:3'
    if name in F:
        head = (f'Use your image generation tool to create ONE character sheet, {shape}, {cols} columns x {rows} rows = {len(items)} cute friend characters, '
                'evenly spaced on a plain warm-cream background (#fbf3e4) with generous gaps; every character fully separate from its neighbours, nothing touching or overlapping. '
                'NO circles, frames or tiles behind them: each character stands alone with its thick white sticker border and a small flat oval ground shadow.\n'
                + STYLE + ' Big round friendly eyes with one or two white highlights, pink oval cheeks, small smile. Chunky rounded proportions, facing slightly right. '
                'Keep each real species\' key identifying features exactly as described, so a child can recognise it. Plants and fruits get their cute face where described.')
    elif name in E:
        head = (f'Use your image generation tool to create ONE sheet of {len(items)} festival badges for a children\'s game set in Taiwan, {shape}, {cols} columns x {rows} rows, '
                'evenly spaced on a plain warm-cream background (#fbf3e4) with generous gaps; badges must not touch. '
                'Each badge is a round sticker (a circle with a thick dark-brown outline and a thick white sticker border outside it) containing a simple, cheerful, recognisable scene of how the festival is celebrated.\n'
                + STYLE + ' Animals may have cute big-eyed faces; no people needed.')
    else:
        head = (f'Use your image generation tool to create ONE sheet of {len(items)} travel landmark badges, {shape}, {cols} columns x {rows} rows, '
                'evenly spaced on a plain warm-cream background (#fbf3e4) with generous gaps; badges must not touch. '
                'Each badge is a round sticker (a circle with a thick dark-brown outline and a thick white sticker border outside it) containing a simple, recognisable, cute illustration of the place under a small sky.\n'
                + STYLE + ' Accurate architecture and scenery matter: draw what each place really looks like, simplified. Animals may have cute big-eyed faces; no people needed.')
    tail = ('NO text, letters, numbers, flags or logos anywhere (signs, lanterns and shop fronts stay plain). '
            f'Save the final PNG into the current directory as {name}.png.')
    return f'{head}\n{body}\n{tail}'


if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'list'
    if cmd == 'list':
        for k, v in list(F.items()) + list(P.items()) + list(E.items()):
            print(k, len(v), ','.join(i for i, _ in v))
    elif cmd == 'prompt':
        print(prompt(sys.argv[2]))
    elif cmd == 'ids':
        print(','.join(i for i, _ in sheet(sys.argv[2])))
    elif cmd == 'grid':
        print(*GRID[len(sheet(sys.argv[2]))])
