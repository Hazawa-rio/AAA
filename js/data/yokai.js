/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/yokai.js": "20270102104618" });
// 資料：日式妖怪主題（大正日本的妖怪；使用者 12/28）——數值、名字、台詞
//   畫法、戰鬥場地在 js/yokai.js；花街據點 #UY04150 浮世瀧月坂 在 js/maps/uy04150.js、js/worlds/uy04150.js
//   NPC 的台詞、店的商品是 Claude 寫的（暫定）
RPG.Data.add("yokai", {
  "// hub": "主題過渡時空 #UY04150 浮世瀧月坂（使用者 12/28：花街的形式，功能和驛站相似但有差異；比較大，會待比較久，要做精緻）",
  "hub": {
    "name": "浮世瀧月坂",
    "// night": "夜限（使用者 12/28）：花街只在夜裡開，街上的提燈一盞一盞熄滅；全熄＝天亮，被趕到隨機出口。seconds＝整個夜晚有幾秒（暫定 15 分鐘）",
    "night": { "seconds": 900, "warnAt": 6 },
    "dawn": "東方的天空泛白了。最後一盞提燈熄滅的同時，整條坂道像退潮一樣變得透明——回過神來，你已經站在別的地方。",
    "dawnWarn": "提燈只剩下幾盞了。天一亮，花街就會消失。",
    "board": { "name": "瀧前的繪馬掛", "face": "繪", "color": "#a8302a", "greet": "瀧前掛滿了繪馬，每一塊都寫著某個時空的委託。" },
    "bounty": { "name": "討伐的高札", "face": "札", "color": "#5a3a1e", "greet": "奉行所立的高札：寫著作亂的大妖怪和懸賞金。" },
    "quest": { "name": "妖怪的手習帖", "face": "帖", "color": "#2a5a6a", "greet": "妖怪們寫下的心願帖，寫得歪歪扭扭的。" },
    "bartender": { "name": "茶屋的女將・月乃", "face": "月", "color": "#7a2a4a",
      "greet": "歡迎光臨月見茶屋。夜還長著呢，喝杯茶再走吧。",
      "lines": ["這條坂道只在夜裡出現。天一亮，大家就各回各的地方去了。", "坐在那邊的客人們，好像都有事想拜託人呢。", "瀧上面那輪月亮，從來沒有缺過。", "提燈熄了也不用慌，天亮以前，總會有路的。"] },
    "drinks": [
      { "id": "ukMatcha", "name": "抹茶與月見糰子", "price": 30, "base": { "hp": 15 }, "adds": [], "desc": "下一場戰鬥：生命上限 +15" },
      { "id": "ukAmazake", "name": "熱甘酒", "price": 40, "base": { "atk": 3 }, "adds": [], "desc": "下一場戰鬥：攻擊 +3" },
      { "id": "ukHojicha", "name": "焙茶與羊羹", "price": 40, "base": { "df": 2, "spd": 1 }, "adds": [], "desc": "下一場戰鬥：防禦 +2、速度 +1" }
    ],
    "travelers": ["花街的提燈，是用狐火點的喔。", "聽說百鬼夜行的隊伍，今晚又要經過帝都了。", "大江山的鬼大人最喜歡比酒量了。", "在這裡戴著面具的，不一定是妖怪；沒戴的，也不一定是人。", "看瀑布看得太久，會忘記自己是從哪裡來的。"],
    "// patrons": "月見茶屋裡的妖怪客人（請託）：kind＝boss（在某個時空打倒某隻 Boss）／game（陪他玩：完成那個時空的正規化後離開）／wins（在妖怪的時空打贏幾場）。reward＝金幣＋茶屋的花札（換專屬寶物）",
    "patrons": [
      { "id": "kasa", "name": "唐傘小僧", "face": "傘", "color": "#c84a3a", "ask": "雨一直不下，好無聊喔。你可以去陪那邊的妖怪玩一玩嗎？", "thanks": "嘿嘿，聽說你玩得很開心！這個給你。" },
      { "id": "chochin", "name": "提燈小僧", "face": "燈", "color": "#e8902a", "ask": "我的火快熄了……幫我教訓一下那些到處作亂的傢伙吧。", "thanks": "火又旺起來了！謝謝你！" },
      { "id": "kitsune", "name": "狐面的客人", "face": "狐", "color": "#e8e0d0", "ask": "我在找願意陪我們狐狸玩遊戲的人。去了，你就知道是什麼遊戲了。", "thanks": "呵呵，你比我想的有趣多了。" },
      { "id": "hitotsume", "name": "一目小僧", "face": "目", "color": "#4a6aa8", "ask": "我只有一隻眼睛，看不清楚遠方的事。你可以替我去看看嗎？", "thanks": "原來是那樣啊！謝謝你告訴我。" },
      { "id": "kappa", "name": "河童", "face": "童", "color": "#3a8a5a", "ask": "要是你能在那邊打贏幾場，我就把我的寶貝小黃瓜分你一根。", "thanks": "說好的！……不過小黃瓜還是不給你了，給你這個。" }
    ],
    "patronReward": { "gold": [60, 120], "fuda": 1 },
    "// fuda": "花札（茶屋的請託給的；在小間物屋換專屬寶物）",
    "shop": { "name": "小間物屋・鈴音", "keeper": "店主・鈴音", "color": "#5a3a6a", "greet": "叮鈴——歡迎。這裡的東西，外面可買不到喔。" },
    "goods": ["ukOmamori", "ukOfuda", "ukKitsunebi", "ukDango", "potionHp", "potionMp"],
    "fudaShop": [
      { "id": "ukMask", "cost": 2 },
      { "id": "ukBell", "cost": 3 },
      { "id": "ukUmbrella", "cost": 3 },
      { "id": "ukFan", "cost": 4 }
    ],
    "quests": {
      "post": 3,
      "list": [
        { "type": "ykWins", "need": [3, 5], "gold": 18, "text": "在妖怪的時空打贏 {n} 場戰鬥" },
        { "type": "ykBoss", "need": [1, 1], "gold": 130, "text": "打倒妖怪的時空的大妖怪 {n} 隻" },
        { "type": "ykWorlds", "need": [1, 2], "gold": 70, "text": "完成 {n} 個妖怪的時空的正規化後離開（多半要陪妖怪玩遊戲）" },
        { "type": "perfect", "need": [4, 7], "gold": 16, "text": "完美閃避 {n} 次" }
      ],
      "extra": { "potion": 0.3, "treasure": 0.4 }
    },
    "bountyPost": 3,
    "npcs": {
      "gate": { "name": "大門的番頭", "face": "番", "color": "#3a3a4a", "lines": ["歡迎來到浮世瀧月坂。只有夜裡才開門喔。", "往上走就是瀧。繪馬掛在瀧前，想去哪裡，就看繪馬吧。", "天亮前記得離開——不然，花街會自己把你送走。"] },
      "oiran": { "name": "花魁・朧", "face": "朧", "color": "#a8302a", "lines": ["這條坂道上的燈，每一盞都是一個客人的心願。", "你從很遠的地方來吧？身上有別的時空的味道。", "月亮看著瀑布，瀑布映著月亮。這裡的夜晚，就是這樣過的。"] },
      "tengu": { "name": "鼻高天狗", "face": "天", "color": "#c83a2a", "lines": ["哼，人類也敢走到這種地方來。", "大江山的那群鬼，最近太囂張了。"] },
      "neko": { "name": "貓又", "face": "貓", "color": "#5a5a5a", "lines": ["喵——兩條尾巴有什麼好看的。", "茶屋的糰子，是整條坂道最好吃的。"] },
      "rokuro": { "name": "轆轤首", "face": "首", "color": "#7a4a8a", "lines": ["（脖子慢慢伸長，從屋簷上探下頭來）晚安呀。", "從這麼高的地方，看得到整條坂道的燈呢。"] }
    }
  },
  "// teito": "#DT19200 百鬼夜行的帝都：百鬼夜行的遊戲（數值暫定；台詞 Claude 寫的）",
  "teito": {
    "speed": 62,
    "warn": 1300,
    "look": 2200,
    "slotR": 110,
    "strayMax": 2.5,
    "foxGive": "喲，人類的孩子。想看百鬼夜行？那就戴上這個吧——只要不被見越入道大人發現，大家都會把你當成自己人。記住：跟緊你的位置，見越入道大人回頭的時候，一動也不要動。",
    "foxAgain": "再試一次？狐面還戴著吧。記住，跟緊位置，回頭的時候不要動。",
    "foxDone": "走完全程的人類，你是這一百年來的第一個呢。",
    "caught": "「……那張狐面底下，是人類的味道。」",
    "caughtMove": "見越入道回頭的時候，你動了。",
    "caughtStray": "你離開了自己的位置，隊伍裡空了一格。",
    "afterCaught": "見越入道慢慢縮回了脖子：「……身手不錯。下次，就讓你走到最後吧。」隊伍已經回到神社前重新集合了。",
    "// winFight": "使用者 12/29：打敗見越入道也算正規化，但獎勵比走完全程少（沒有提燈，只有 fightGold 金幣和 fightItems）",
    "winFight": "見越入道的脖子咚地一聲垂到地上，好一會兒才慢慢縮回去：「……打不過，就只好認了。今晚的夜行，你算是走過了。」妖怪們面面相覷，提燈卻沒有塞到你手裡。",
    "fightGold": 60, "fightItems": [["ykLanternPaper", 2]],
    "win": "隊伍回到了神社前。見越入道低頭看著你，伸長的脖子慢慢縮了回去：「走完全程了啊……好吧，今晚就當你是我們的一員。」妖怪們把一盞提燈塞到你手裡。"
  },
  "// oeyama": "#OE09900 酒吞童子的大江山：比酒量在戰鬥裡（使用者 12/28；數值在 sake）",
  "sake": { "need": 8, "cups": 4, "r": 26, "heal": 0.06, "bossHeal": 0.04, "rage": 1.3 },
  "oeyama": {
    "invite": "酒吞童子：「喔？人類的客人！坐下來——跟我比酒量！」",
    "winDrink": "……嗝。不、不行了……天花板在轉……好吧，我認輸。人類，你是第一個在酒量上贏過我的傢伙。這個葫蘆給你，以後想喝酒就來大江山吧。",
    "winFight": "呼……哈哈哈！好久沒打得這麼痛快了！酒也醒了，架也打夠了——今晚算你贏。這個葫蘆給你，下次再來陪我喝！",
    "done": "嗝……再、再來一杯……（酒吞童子已經醉得站不起來了）"
  },
  "// kappa": "#KP07070 河童的相撲沼（使用者 12/29：多做妖怪主題的地圖）：陪河童相撲（數值暫定；台詞 Claude 寫的）。sumo＝土俵的半徑、推一下推多遠、出界時河童回多少生命",
  "sumo": { "ring": 250, "shove": 80, "reach": 70, "outHeal": 0.12, "bowAtk": 0.75, "bowDf": 0.7 },
  "kappa": {
    "invite": "河童橫綱・川太郎：「喔？人類！敢不敢跟我比一場相撲？把我推出土俵，就算你贏！」",
    "bowAsk": "（川太郎挺著胸，頭頂的盤子裝滿了水，閃閃發亮）",
    "bow": "你恭恭敬敬地行了一個禮。川太郎愣了一下，也趕緊彎下腰回禮——嘩啦。頭頂盤子裡的水灑了一地。「啊、啊啊！我的水……！」",
    "noBow": "川太郎拍了拍肚子：「好，上土俵吧！」",
    "winPush": "川太郎一屁股坐在土俵外面，眨了眨眼睛：「……被推出去了。哈哈，你這傢伙力氣真大！這個盤子給你——是我年輕時候用的，裝的水可不會灑喔。」",
    "winFight": "川太郎躺在土俵上喘氣：「呼、呼……相撲的規矩都忘光了，打成這樣……算你贏啦。這個盤子給你。」",
    "done": "川太郎在河邊一邊吃小黃瓜一邊做四股。「下次再來比！」"
  },
  "// kitsune": "#KT03300 狐之嫁入的鄉里：找出混在村民裡的狐狸（數值暫定；台詞 Claude 寫的）。foxes＝要找幾隻、miss＝認錯幾次九尾會生氣、tail＝露出尾巴的間隔（毫秒）",
  "kitsune": {
    "foxes": 5, "miss": 3, "tailEvery": [4500, 8500], "tailShow": 900,
    "intro": "神社的九尾大人靠在鳥居上，瞇著眼睛看著你：「今天是我們狐狸的嫁入之日。可是有五個調皮的孩子變成人混進村子裡，不肯回來參加婚禮。你能把他們找出來嗎？——提醒你，認錯人可是很失禮的喔。」",
    "again": "「還有 {n} 個孩子沒找到。仔細看，狐狸的尾巴是藏不住的。」",
    "accuse": "你是狐狸吧！",
    "right": ["「……嘿嘿，被發現了！」砰的一聲，村民變回了一隻小狐狸，蹦蹦跳跳地往神社跑去。", "「哎呀呀，尾巴露出來了嗎？」小狐狸吐了吐舌頭，往神社跑去了。", "「好啦好啦，我去參加婚禮就是了。」"],
    "wrong": ["「啊？我是人啊……你在說什麼？」村民一臉莫名其妙。", "「狐、狐狸？你是不是被狐狸騙了？」", "「……我只是在晒太陽而已。」"],
    "angry": "神社那邊颳來一陣冷風。九尾大人的聲音從四面八方傳來：「認錯人認了三次……你是故意來搗亂的吧？」",
    "win": "五隻小狐狸都回到了神社。太陽還亮著，天上卻下起了細細的雨——狐之嫁入的隊伍從鳥居後面走了出來，提燈一盞接一盞。九尾大人笑著把一顆珠子放在你手裡：「謝謝你，客人。這是給婚禮的客人的回禮。」",
    "winFight": "九尾大人收起了尾巴，輕輕嘆了口氣：「……好吧，是我太急了。看在你這麼有精神的份上，婚禮也請你來吧。」",
    "done": "細細的太陽雨還在下。九尾大人和新娘坐在神社前，對你點了點頭。",
    "lines": ["今天的太陽雨下得真好啊。", "田裡的稻子快要收了。", "神社那邊好像很熱鬧，是不是有人要辦婚禮？", "你是從外地來的嗎？這個村子很小，一下就逛完了。", "雨停之前，最好不要一個人走進竹林。", "我家的油豆腐，昨天又少了一塊。"]
  },
  "// tengu": "#KR05500 鞍馬山的天狗：和小天狗玩捉鬼（數值暫定；台詞 Claude 寫的）。need＝要抓到幾次、seconds＝時間、run＝小天狗跑多快（玩家速度的倍數）、gustEvery＝多久颳一次風（瞬間移動）",
  "tengu": {
    "need": 3, "seconds": 120, "run": 0.86, "catchR": 48, "gustEvery": [6, 10],
    "intro": "大天狗・僧正坊盤腿坐在杉樹上：「人類，想在鞍馬山修行？那就先陪我的徒弟玩一場捉鬼吧。兩分鐘內抓到他三次，我就承認你。——當然，你也可以直接跟我過兩招。」",
    "start": "小天狗：「嘿嘿，來抓我呀！」",
    "caught": "抓到了！小天狗「哇」地一聲，一陣風把他吹到了別的地方。",
    "fail": "時間到了。小天狗坐在樹枝上晃著腳：「太慢啦太慢啦！再來一次？」",
    "win": "第三次被抓到，小天狗終於坐倒在地上：「……不玩了不玩了，你好快。」僧正坊從樹上跳下來，哈哈大笑：「好！這雙下駄送你。穿上它，你也能像天狗一樣在山裡跑。」",
    "winFight": "僧正坊收起羽團扇，拍了拍身上的灰：「好身手！好久沒遇到能讓我認真的人類了。這雙下駄送你。」",
    "done": "小天狗在杉樹之間跳來跳去，僧正坊在樹上打瞌睡。"
  },
  "// melee": "近戰（ai: wolf）妖怪的攻擊：撕咬（bite）、飛撲（pounce）、攻擊方式（style）、特有被動（trait）——使用者 12/29 回報赤鬼的回合被跳過（之前沒有這些）",
  "melee": {
    "ykKasa": {"bite": {"name": "舌頭舔", "ap": 1, "length": 90, "width": 64, "base": 13, "reaction": 0.85, "sound": "sounds/slime-move.mp3"}, "pounce": {"name": "傘跳過來", "ap": 2, "length": 280, "width": 64, "base": 16, "reaction": 1.0, "cooldown": 2, "sound": "sounds/wolf-pounce.mp3"}, "style": "hitRun", "trait": "evasive"},
    "ykHitotsume": {"bite": {"name": "念珠揮打", "ap": 1, "length": 90, "width": 64, "base": 14, "reaction": 0.85, "sound": "sounds/ilshu-slash.mp3"}, "pounce": {"name": "撲過來", "ap": 2, "length": 280, "width": 64, "base": 17, "reaction": 1.0, "cooldown": 2, "sound": "sounds/wolf-pounce.mp3"}, "style": "sweep"},
    "ykOni": {"bite": {"name": "鐵棒", "ap": 1, "length": 90, "width": 64, "base": 19, "reaction": 0.85, "sound": "sounds/ilshu-slash.mp3"}, "pounce": {"name": "鐵棒砸下", "ap": 2, "length": 280, "width": 64, "base": 22, "reaction": 1.0, "cooldown": 2, "sound": "sounds/wolf-pounce.mp3"}, "style": "sweep", "trait": "thickHide"},
    "ykAoOni": {"bite": {"name": "鐵棒", "ap": 1, "length": 90, "width": 64, "base": 17, "reaction": 0.85, "sound": "sounds/ilshu-slash.mp3"}, "pounce": {"name": "衝撞", "ap": 2, "length": 280, "width": 64, "base": 21, "reaction": 1.0, "cooldown": 2, "sound": "sounds/wolf-pounce.mp3"}, "style": "charge", "trait": "armor"},
    "ykKappa": {"bite": {"name": "張手", "ap": 1, "length": 90, "width": 64, "base": 11, "reaction": 0.85, "sound": "sounds/wolf-bite.mp3"}, "pounce": {"name": "撲過來", "ap": 2, "length": 280, "width": 64, "base": 14, "reaction": 1.0, "cooldown": 2, "sound": "sounds/wolf-pounce.mp3"}, "style": "charge"},
    "ykFox": {"bite": {"name": "咬", "ap": 1, "length": 90, "width": 64, "base": 14, "reaction": 0.85, "sound": "sounds/wolf-bite.mp3"}, "pounce": {"name": "飛撲", "ap": 2, "length": 280, "width": 64, "base": 17, "reaction": 1.0, "cooldown": 2, "sound": "sounds/wolf-pounce.mp3"}, "style": "hitRun", "trait": "evasive"},
    "ykKarasu": {"bite": {"name": "錫杖", "ap": 1, "length": 90, "width": 64, "base": 17, "reaction": 0.85, "sound": "sounds/ilshu-slash.mp3"}, "pounce": {"name": "從空中撲下", "ap": 2, "length": 280, "width": 64, "base": 21, "reaction": 1.0, "cooldown": 2, "sound": "sounds/wolf-pounce.mp3"}, "style": "frenzy"},
    "ykHannya": {"bite": {"name": "般若的爪", "ap": 1, "length": 90, "width": 64, "base": 12, "reaction": 0.85, "sound": "sounds/ilshu-slash.mp3"}, "pounce": {"name": "撲咬", "ap": 2, "length": 280, "width": 64, "base": 15, "reaction": 1.0, "cooldown": 2, "sound": "sounds/wolf-pounce.mp3"}, "style": "frenzy", "trait": "enrage"},
    "ykBoneWarrior": {"bite": {"name": "斷刀", "ap": 1, "length": 90, "width": 64, "base": 12, "reaction": 0.85, "sound": "sounds/ilshu-slash.mp3"}, "pounce": {"name": "跌撞過來", "ap": 2, "length": 260, "width": 64, "base": 14, "reaction": 1.1, "cooldown": 2, "sound": "sounds/wolf-pounce.mp3"}, "style": "sweep", "trait": "armor"},
    "ykAkaname": {"bite": {"name": "長舌頭", "ap": 1, "length": 110, "width": 56, "base": 14, "reaction": 0.85, "sound": "sounds/slime-move.mp3"}, "pounce": {"name": "黏過來", "ap": 2, "length": 280, "width": 64, "base": 17, "reaction": 1.0, "cooldown": 2, "sound": "sounds/wolf-pounce.mp3"}, "style": "hitRun", "trait": "lifesteal"},
    "ykKamaitachi": {"bite": {"name": "鐮刀", "ap": 1, "length": 90, "width": 56, "base": 7, "reaction": 0.9, "sound": "sounds/ilshu-slash.mp3"}, "pounce": {"name": "旋風", "ap": 2, "length": 320, "width": 60, "base": 9, "reaction": 1.1, "cooldown": 2, "sound": "sounds/wolf-pounce.mp3"}, "style": "hitRun", "trait": "evasive"},
    "ykRainOni": {"bite": {"name": "鬼爪", "ap": 1, "length": 90, "width": 64, "base": 15, "reaction": 0.85, "sound": "sounds/ilshu-slash.mp3"}, "pounce": {"name": "踏著水撲過來", "ap": 2, "length": 290, "width": 64, "base": 18, "reaction": 1.0, "cooldown": 2, "sound": "sounds/wolf-pounce.mp3"}, "style": "hitRun"}
  },
  "// noumen": "#MN06606 太多的面具（面靈氣；使用者 12/29：用能面，但先讓玩家知道每張代表什麼；面靈氣情緒失控一點）。數值暫定、台詞 Claude 寫的",
  "noumen": {
    "masks": {
      "okina": { "name": "翁", "mean": "喜悅、祝福", "tell": "眼睛笑成兩條線的老爺爺，下巴掛著白鬍子" },
      "koomote": { "name": "小面", "mean": "害羞、溫柔", "tell": "白白的少女臉，嘴角微微地笑" },
      "hannya": { "name": "般若", "mean": "嫉妒、憤怒", "tell": "頭上長角、嘴巴裂到耳邊的女鬼" },
      "beshimi": { "name": "癋見", "mean": "硬撐、忍著不說", "tell": "緊緊咬著牙、眼睛瞪得圓圓的鬼" },
      "yase": { "name": "痩男", "mean": "悲傷、後悔", "tell": "臉頰凹下去、眼神空空的亡者" },
      "tobide": { "name": "大飛出", "mean": "驚訝、嚇一跳", "tell": "眼睛和嘴巴都張得大大的神" }
    },
    "rounds": 5, "miss": 3, "runners": 2,
    "scenes": [
      ["okina", "今天、今天大家都來看我的舞了！好多好多人在拍手！我、我要怎麼表達這個——快給我面具！"],
      ["okina", "新年了！祝大家長命百歲、五穀豐收……哈哈哈哈！給我那張笑著的！"],
      ["koomote", "剛剛……有個客人說我的舞很美。……不、不要看我！臉好燙……"],
      ["koomote", "我想對那孩子溫柔一點……可是我不知道該用什麼臉……"],
      ["hannya", "為什麼大家都去看隔壁的戲班！明明我比較——我比較——啊啊啊啊！！"],
      ["hannya", "那張面具是我的！是誰把它戴走了！不可原諒、不可原諒！"],
      ["beshimi", "……沒事。我沒事。被踩到了也沒事。我、才、沒、有、生、氣。"],
      ["beshimi", "不能哭……主人說過，能面師的面具不能在人前哭……我忍、我忍……"],
      ["yase", "主人走了以後，就再也沒有人來這個舞台了……再也沒有了……"],
      ["yase", "那時候如果我好好道別就好了……現在說什麼都來不及了……"],
      ["tobide", "哇！？你、你什麼時候站在那裡的！？嚇死我了！"],
      ["tobide", "天、天上掉下來一顆星星！就掉在舞台上！快、快給我那張——"]
    ],
    "intro": "（舞台上，一團由面具拼成的影子正在打轉。它一下大笑、一下尖叫、一下又嗚嗚地哭起來）面靈氣：「沒有了！我的臉全部掉光了！笑不出來、哭不出來、生氣也生不起來！人類！去幫我把面具撿回來——快一點！！」",
    "board": "能面的札：面靈氣的面具，每一張代表一種心情——翁＝喜悅、祝福；小面＝害羞、溫柔；般若＝嫉妒、憤怒；癋見＝硬撐、忍著不說；痩男＝悲傷、後悔；大飛出＝驚訝、嚇一跳。",
    "need": "面靈氣：「還不夠！還差 {n} 張！我現在、現在連自己是什麼心情都不知道了！！」",
    "ready": "面靈氣：「都、都撿回來了！？那、那來演戲吧——我說，你幫我戴上對的臉！」",
    "right": ["面靈氣：「對、對、就是這個！！」（它戴著面具轉了一圈，終於安靜了一下）", "面靈氣：「……嗯。就是這種心情。」", "面靈氣：「哈！就是這樣！你懂我！」"],
    "wrong": ["面靈氣：「不是這張！！不是這種心情！！你根本不懂我！！」", "面靈氣：「錯、錯了錯了錯了——！臉在打架了！！」", "面靈氣：「……這不是我。這不是我的臉。」"],
    "riot": "掉在迴廊上的面具全部飛了起來——面靈氣尖叫著：「都不懂！都不懂！那我就自己戴全部的臉！！」",
    "win": "第五張面具戴上之後，面靈氣慢慢停止了打轉。它把面具一張一張排在舞台上：「……謝謝你。原來我還記得怎麼笑、怎麼哭。這張翁的面具送你——它會替你笑的。」",
    "winFight": "面具一張一張掉回舞台上。面靈氣縮成一小團，抽抽噎噎地說：「……打夠了。哭夠了。……你走吧，面具我自己撿。」",
    "done": "面靈氣在舞台上安安靜靜地練習換臉：笑、哭、生氣、嚇一跳……",
    "fightGold": 50, "fightItems": [["ykMaskShard", 2]],
    "pick": "撿回了【{m}】——{mean}"
  },
  "// itsumade": "#IT05050 夜裡的「要到何時」（以津真天；使用者 12/29：聲音和畫面兩種提示都做；哀傷安靜一點）",
  "itsumade": {
    "spots": 5, "light": 270, "cryEvery": 6.5,
    "cries": ["要到何時……", "要到何時……要到何時……", "還要……多久……", "要到何時……"],
    "kinds": {
      "grave": { "name": "沒有名字的墳", "act": "點一炷香", "text": "小小的土堆上插著一根樹枝。沒有名字。你點了一炷香，煙直直地往上飄。" },
      "jizo": { "name": "倒下的地藏", "act": "把地藏扶起來，擺一朵花", "text": "地藏倒在草叢裡，臉上長了青苔。你把它扶起來，擦乾淨，在它腳邊擺了一朵野花。" },
      "banner": { "name": "斷掉的旗", "act": "把旗子折好", "text": "一面燒焦的旗子，上面的家紋已經認不出來了。你把它折好，壓在石頭底下。" },
      "armor": { "name": "生鏽的鎧甲", "act": "蓋上一塊布", "text": "鎧甲裡已經什麼都沒有了，只剩一把生鏽的刀還握在手甲裡。你替它蓋上一塊布。" },
      "letter": { "name": "沒寄出去的信", "act": "念出信上的名字", "text": "一封被雨淋濕的信，收件人的名字還看得清楚。你小聲地念了一遍那個名字。" },
      "umbrella": { "name": "破傘下的骨頭", "act": "雙手合十", "text": "一把破傘底下，有一小堆白骨。你蹲下來，雙手合十，閉上眼睛。" }
    },
    "after": ["以津真天的叫聲停了一下，又響起來，好像遠了一點。", "天上的叫聲變得很輕。", "風停了。叫聲在很遠的地方。", "以津真天在你頭上繞了一圈。"],
    "intro": "這片荒原沒有月亮。天上有什麼東西在盤旋，一聲一聲地叫著「要到何時……」。路邊的老人說：那是以津真天，牠在替沒有人弔祭的人問——還要被丟在這裡多久。",
    "win": "最後一炷香點完，天上的叫聲停了。以津真天第一次降落下來——人的臉、蛇的身體、刀一樣的爪子。牠看了你很久，輕輕地說：「……謝謝。終於，有人來了。」牠留下一根長長的尾羽，飛進了雲裡。",
    "done": "荒原很安靜。偶爾有一根羽毛，從很高的地方飄下來。"
  },
  "// enenra": "#EN08080 煙煙羅的惡作劇（使用者 12/29：照輪廓在濃煙裡找東西，視野有限，會碰到陷阱和假的東西）",
  "enenra": {
    "rounds": 4, "view": 190, "fakes": [2, 3], "traps": [3, 4], "others": 3,
    "things": {
      "oke": "木桶", "neko": "招財貓", "geta": "木屐", "fan": "扇子", "lamp": "提燈", "tanuki": "狸貓擺飾", "furin": "風鈴", "duck": "洗澡鴨鴨"
    },
    "intro": "錢湯的大煙囪上坐著一團煙——煙煙羅。牠一看到你，就噗地吐出一個圈：「嘿嘿，來玩嘛！我把東西藏進煙裡了。我畫給你看是什麼形狀，你去找出來。……不過煙裡面，什麼都有可能喔？」",
    "show": "煙煙羅在天上畫出一個形狀：「找這個！」",
    "fake": ["噗——！那是煙做的啦！嘿嘿嘿！", "抓到了——是空氣！", "騙到你了！再找找！"],
    "found": ["哎呀，被你找到了。下一個！", "嘖，眼睛真尖。", "好吧好吧，算你厲害。"],
    "trapSoap": "腳下一滑——是一塊肥皂！你滑到了別的地方。",
    "trapHot": "嘩啦！一桶熱水從煙裡潑過來。",
    "trapRing": "一個煙圈套住了你，轉得你頭昏眼花。",
    "win": "煙煙羅嘟著嘴，從煙囪上飄下來：「不好玩，你全部都找到了！……好啦，這支煙管給你。拿著它，煙就不會擋住你的眼睛。」整條街的煙慢慢散開，露出滿天的星星。",
    "done": "煙散開了。煙煙羅在煙囪上吐著小小的煙圈，鬧脾氣。"
  },
  "// kamaitachi": "#KM03003 過境的旋風（鐮鼬；使用者 12/29：分段的難度，最後有一場輕鬆的戰鬥）",
  "kamaitachi": {
    "stages": [
      { "until": 1500, "speed": 520, "gap": [5.5, 7], "warn": 2.2 },
      { "until": 2900, "speed": 700, "gap": [4.2, 5.5], "warn": 1.8 },
      { "until": 99999, "speed": 880, "gap": [3.2, 4.4], "warn": 1.5, "double": 0.35 }
    ],
    "safeR": 64,
    "intro": "山間的田埂上，風一陣一陣地從山的那頭吹過來，稻子全部倒向同一邊。路口的老農夫說：「風來之前，草會先倒、葉子會先飛——看到了就趕快躲到稻草堆、地藏後面。被旋風捲到的話……嗯，你自己試試就知道了。」",
    "gag": ["咻——！第一隻鐮鼬把你撞倒在地上。", "嗖——！第二隻鐮鼬在你手臂上劃了一刀。……一點都不痛？", "啪嗒。第三隻鐮鼬幫你擦了藥，傷口一下子就好了。三隻一起鞠了個躬，咻地跑回風裡。"],
    "back": "回到了上一個躲風的地方。",
    "end": "風突然停了。三隻鼬從稻草堆裡探出頭來：「欸——你居然走到底了！」「我們是鐮鼬三兄弟！」「陪我們玩一下嘛，不會真的砍你啦！」",
    "win": "三兄弟累得躺在田埂上：「……好玩！」「好久沒人陪我們玩了！」「這把小鐮刀送你，還有這罐藥——擦了就不痛喔！」",
    "lose": "三兄弟圍著你轉：「哈哈，輸了輸了！」「再來再來！」「別擔心，有擦藥！」",
    "done": "田埂上的風變得溫柔了。三兄弟在稻草堆上打滾。"
  },
  "// rashomon": "#RS01100 羅生門之鬼（使用者 12/29：Boss 時空＝啟動幾個簡單的裝置、走到 Boss 面前開戰；茨木童子用女性形象）",
  "// ibarakiArm": "茨木的斷臂：heal＝接回去時茨木回多少生命、atk＝接回去後攻擊倍率、crawl＝一回合爬多遠",
  "ibarakiArm": { "heal": 0.2, "atk": 1.2, "crawl": 110 },
  "rashomon": {
    "intro": "雨一直下。羅生門的方向傳來女人的笑聲。渡邊綱的老家丁說：「大人砍下的那隻鬼的手臂，封在後院的箱子裡。每到下雨的夜裡，她就在門那邊等……三道封印的札，撕一道，她就近一步。」",
    "devices": {
      "s1": { "name": "第一道札", "act": "撕下封印", "text": "札一撕下，雨聲變大了。遠遠地，羅生門上好像有個影子站了起來。", "face": "封" },
      "s2": { "name": "第二道札", "act": "撕下封印", "text": "箱子裡傳來指甲刮木頭的聲音。羅生門那邊的笑聲近了一點。", "face": "封" },
      "s3": { "name": "第三道札", "act": "撕下封印", "text": "最後一道札落下，箱蓋自己彈開——一隻蒼白的手臂爬了出來，往羅生門的方向爬走了。", "face": "封" }
    },
    "allText": "羅生門的門扉嘎吱地打開了。雨幕裡，一個紅衣的女人站在門下，用僅剩的一隻手撫著斷臂的地方。",
    "lockedText": "羅生門關得緊緊的。後院的箱子上還貼著封印的札。",
    "warn": "茨木童子：「……是你放出了我的手臂？呵呵——那就陪我玩到天亮吧。這隻手，我自己拿回來。」",
    "win": "茨木童子跪在積水裡，把好不容易接回去的手臂按在胸前：「……下次下雨，我還會來。」她的身影融進了雨裡。地上留下一片紅色的指甲，像是鬼爪。",
    "done": "雨停了。羅生門下只剩一灘積水。",
    "goal": "撕下渡邊綱家封著鬼手臂的三道札，到羅生門打倒茨木童子"
  },
  "// goShuten": "#GO09901 豪飲後的妖王（酒吞二戰；使用者 12/29：在大江山贏過酒吞童子之後才會有）",
  "goShuten": {
    "intro": "鬼之館的地下傳來雷一樣的笑聲。看門的小鬼發著抖：「老大……老大那天輸給你之後，就把自己關進酒窖，一直喝、一直喝……三個供酒的大甕是他的命根子……甕是打不破的，可是如果裡面全是水……南邊有口井。」",
    "devices": {
      "j1": { "name": "東邊的大酒甕", "act": "倒水", "hint": "一口比人還高的酒甕，管子一路通往酒窖深處。甕身硬得像鐵。", "text": "嘩啦——一桶井水倒進甕裡。酒窖深處的笑聲停了一下：「……嗯？今天的酒怎麼淡了？」", "face": "甕" },
      "j2": { "name": "西邊的大酒甕", "act": "倒水", "hint": "甕上貼著「妖王專用」的紙條。", "text": "第二口甕也兌成了水。深處傳來一聲怒吼：「誰！？誰在糟蹋我的酒！？」", "face": "甕" },
      "j3": { "name": "北邊的大酒甕", "act": "倒水", "hint": "最大的一口甕，酒香濃得讓人頭暈。", "text": "最後一口甕也淡得像水，酒窖的大門被一腳踹開——裡面坐著一個比之前大了一圈的鬼。", "face": "甕" }
    },
    "allText": "酒窖的大門開了。",
    "lockedText": "酒窖的門被酒甕的管子撐得死死的。先把三口大酒甕兌成水吧。",
    "needWater": "甕打不破。去南邊的井打一桶水（點井），提著水桶走回來倒進去——路上被醉鬼撞到，水會灑掉。",
    "gotWater": "打了滿滿一桶井水。小心別被醉鬼撞到。",
    "spilled": "醉鬼撞了過來——水桶翻了，水灑了一地！",
    "warn": "妖王・酒吞童子：「是你啊……贏了我一次的人類。這次我可是喝足了！來吧——這次換我把你喝下去！」",
    "win": "妖王坐倒在一地的碎酒盅裡，哈哈大笑，笑到咳嗽：「痛快！痛快！……輸了兩次，我認了。」他把腰上的大酒杯丟給你：「拿去！以後誰再說人類不會喝酒，我第一個不答應！」",
    "done": "酒窖裡只剩打鼾的聲音。",
    "goal": "從井裡打水，避開醉鬼，把三口大酒甕兌成水，在酒窖裡打倒喝開了的妖王",
    "fight": "「快把酒盅打翻！」——走到酒盅上就能把它打翻；被妖王喝到，他會更強"
  },
  "// suzuka": "#SU07700 鈴鹿山上的惡鬼（大嶽丸）",
  "suzuka": {
    "intro": "鈴鹿山上雷雨不停。山腳的旅人說：大嶽丸有三把會自己飛的刀——大通連、小通連、顯明連，刀在，誰都碰不到他。山路上有三座供奉鈴鹿御前的小祠，向她祈求的話……",
    "devices": {
      "p1": { "name": "山路的小祠（一）", "act": "向鈴鹿御前祈求", "hint": "小祠裡供著一面小鏡子，鏡面映著雷光。", "text": "雨小了一點。鏡子裡，一個佩刀的女子對你點了點頭。", "face": "祠" },
      "p2": { "name": "山路的小祠（二）", "act": "向鈴鹿御前祈求", "hint": "祠前插著一把生鏽的小刀。", "text": "遠處傳來刀刃互撞的聲音——像是有人替你擋下了什麼。", "face": "祠" },
      "p3": { "name": "山路的小祠（三）", "act": "向鈴鹿御前祈求", "hint": "最高處的小祠，鈴鐺被風吹得叮噹響。", "text": "鈴聲停了。山頂的雷雲裡，三道刀光裂開了一點縫——鈴鹿御前的加護削弱了那三把刀。", "face": "祠" }
    },
    "allText": "通往山頂的岩門被雷劈開了。",
    "lockedText": "山頂被雷雲和落石封住了。先去三座小祠祈求鈴鹿御前的加護吧。——小心落雷：地上出現黃圈就快跑，被劈中會被沖回最近一座祈求過的小祠。",
    "warn": "大嶽丸：「哈！又一個想要我項上人頭的？——大通連、小通連、顯明連！給我把他剁碎！」",
    "win": "三把刀落在地上，大嶽丸跪倒在雨裡：「……沒有刀，我也就只是個鬼而已。」他把顯明連的刀鍔扯下來丟給你：「拿去吧。記住，是鈴鹿那個女人幫了你。」",
    "done": "雨停了。山頂只剩被雷劈開的岩石。",
    "goal": "冒著落雷往上爬，向三座小祠的鈴鹿御前祈求，到山頂打倒大嶽丸",
    "fight": "大嶽丸的三把刀在場上飛——刀還在的時候，打大嶽丸只有兩成傷害；先把刀打斷"
  },
  "// tamamo": "#TA09009 鎮世的魅狐（玉藻前；使用者 12/29：和狐之嫁入的九尾狐不是同一隻）",
  "tamamo": {
    "intro": "宮中的夜宴從來不散。所有人都在看那個坐在帝王身邊的女人——玉藻前。陰陽師的弟子偷偷告訴你：「師父說，只有月光照得出她的真身。庭院裡有三面鏡子，把月光一面接一面地反射到宴席上……」",
    "devices": {
      "m1": { "name": "池邊的鏡子", "act": "轉動鏡子，接住月光", "hint": "一面立在池邊的銅鏡，鏡框刻著星宿。", "text": "月光落進鏡子，被反射到另一面鏡子上。宴席上的笑聲停了一瞬。", "face": "鏡" },
      "m2": { "name": "迴廊的鏡子", "act": "轉動鏡子，對準下一面", "hint": "掛在迴廊柱子上的鏡子，有點歪。", "text": "第二道月光穿過迴廊。宴席上有人打翻了酒杯——帝王身邊的女人，影子多了好幾條尾巴。", "face": "鏡" },
      "m3": { "name": "宴席前的鏡子", "act": "把月光照向宴席", "hint": "最後一面鏡子，正對著宴席的主座。", "text": "月光照在玉藻前身上。她的笑容凍住了——然後慢慢地，笑得更深了。", "face": "鏡" }
    },
    "allText": "宴席的簾子被風吹開了。玉藻前站了起來，看著你。",
    "lockedText": "宴席被重重的簾子擋住了。先把庭院裡的三面鏡子對準月光吧。",
    "noLight": "這面鏡子還沒照到月光——先把前一面鏡子對準它。",
    "turned": "鏡子轉了一格（45°）。看看月光往哪裡去了。",
    "warn": "玉藻前：「哎呀……是誰，這麼不解風情？好不容易這個國家就要是我的了呢。——過來吧，讓我好好疼你。」",
    "win": "白色的狐狸倒在宴席的碎片裡，九條尾巴一條一條化成了石頭。她最後看了你一眼：「……下次，我會選一個更好的國家。」石頭裡滾出一顆冰冷的寶珠。",
    "done": "宴席散了。庭院裡只剩一塊冒著淡淡毒氣的石頭。",
    "goal": "轉動庭院裡的三面鏡子（點一下轉 45°），把月光一面接一面送到宴席，照出玉藻前的真身，打倒她",
    "fight": "魅惑：被打中的話，下一回合你的移動方向會反過來（點哪裡就往反方向走）"
  },
  "// orochi": "#YM08888 八岐大蛇之亂（物哀響：被大蛇吃掉的女兒的化身；和紅蓮流的物哀是不同時空的同一個個體，但因為時空分隔，關聯不高——使用者 12/29）",
  "orochi": {
    "need": 2,
    "intro": "斐伊川的水是紅的。河邊的老夫婦哭著說：八個女兒，已經被大蛇吃掉了七個。河的八個岔口可以擺上「八塩折之酒」——酒樽擺得越多，大蛇喝醉的頭就越多。至少要擺兩個，大蛇才會被酒香引出來。",
    "devices": {
      "b1": { "name": "第一個岔口", "act": "擺上八塩折之酒", "text": "酒香飄向上游。", "face": "樽" },
      "b2": { "name": "第二個岔口", "act": "擺上八塩折之酒", "text": "河面起了一陣漣漪，像是有什麼巨大的東西翻了個身。", "face": "樽" },
      "b3": { "name": "第三個岔口", "act": "擺上八塩折之酒", "text": "上游的霧裡，亮起了一對紅色的眼睛。", "face": "樽" },
      "b4": { "name": "第四個岔口", "act": "擺上八塩折之酒", "text": "又一對眼睛亮了起來。", "face": "樽" },
      "b5": { "name": "第五個岔口", "act": "擺上八塩折之酒", "text": "地面在震動。", "face": "樽" },
      "b6": { "name": "第六個岔口", "act": "擺上八塩折之酒", "text": "霧裡傳來咕嘟咕嘟喝酒的聲音。", "face": "樽" }
    },
    "allText": "上游的霧散開了——八個頭、八條尾巴，盤踞在八座山谷之間。",
    "lockedText": "上游被濃霧籠罩，什麼都看不見。至少在兩個岔口擺上八塩折之酒，把大蛇引出來。",
    "warn": "八岐大蛇的八個頭同時轉了過來。最中間的頭張開嘴，吐出一句沙啞的人話：「……還有一個女兒……交出來……」",
    "win": "八個頭一個接一個垂進了紅色的河裡。大蛇的尾巴裂開，一把泛著紫光的長劍插在泥裡。——河邊站著一個少女，安安靜靜地看著那把劍。",
    "done": "斐伊川的水，慢慢變回了透明的顏色。",
    "goal": "在斐伊川的岔口擺上八塩折之酒（至少兩個，越多越好），打倒八岐大蛇",
    "fight": "八岐大蛇：八個頭還在的時候，身體只吃一成傷害；砍倒的頭過三回合會再長出來一次。擺的酒樽越多，一開始喝醉（前兩回合不動）的頭越多",
    "hibiki": {
      "name": "物哀響", "face": "響", "color": "#8a5ab8",
      "lines": ["……你是外面來的人吧。", "我是被吃掉的那幾個女兒之一……大概吧。我已經不太記得自己的名字了。", "那把劍……以前好像有人告訴過我，它會選人。可是它從來沒有選過我。", "謝謝你。河水的聲音，終於不那麼吵了。"]
    }
  },
  "// drops": "一般妖怪的掉落物（使用者 12/29：據點可以賣、之後拿來合成）",
  "drops": {"ykChochin": [{"item": "ykLanternPaper", "chance": 0.5}], "ykKasa": [{"item": "ykUmbrellaRib", "chance": 0.5}], "ykHitotsume": [{"item": "ykBeads", "chance": 0.4}], "ykOnibi": [{"item": "ykEmber", "chance": 0.5}], "ykOni": [{"item": "ykOniHorn", "chance": 0.45}], "ykAoOni": [{"item": "ykOniHorn", "chance": 0.45}], "ykKappa": [{"item": "ykCucumber", "chance": 0.5}], "ykKawauso": [{"item": "ykRiverStone", "chance": 0.5}], "ykFox": [{"item": "ykFoxFur", "chance": 0.5}], "ykKuda": [{"item": "ykEmber", "chance": 0.45}], "ykKarasu": [{"item": "ykCrowFeather", "chance": 0.5}], "ykKodama": [{"item": "ykCedarBark", "chance": 0.5}], "ykMaskFly": [{"item": "ykMaskShard", "chance": 0.5}], "ykHannya": [{"item": "ykMaskShard", "chance": 0.5}], "ykBoneWarrior": [{"item": "ykOldArrow", "chance": 0.5}], "ykAkaname": [{"item": "ykSoap", "chance": 0.5}], "ykSmokeImp": [{"item": "ykSoot", "chance": 0.5}], "ykRainOni": [{"item": "ykOniHorn", "chance": 0.4}], "ykMikoshi": [{"item": "ykScrollScrap", "chance": 0.5, "// ": "Boss 的隨機獎勵素材：合成刻印用（使用者 12/29）"}], "ykShuten": [{"item": "ykScrollScrap", "chance": 0.5, "// ": "Boss 的隨機獎勵素材：合成刻印用（使用者 12/29）"}], "ykKappaBoss": [{"item": "ykScrollScrap", "chance": 0.5, "// ": "Boss 的隨機獎勵素材：合成刻印用（使用者 12/29）"}], "ykKyubi": [{"item": "ykScrollScrap", "chance": 0.5, "// ": "Boss 的隨機獎勵素材：合成刻印用（使用者 12/29）"}], "ykDaitengu": [{"item": "ykScrollScrap", "chance": 0.5, "// ": "Boss 的隨機獎勵素材：合成刻印用（使用者 12/29）"}], "ykMenreiki": [{"item": "ykScrollScrap", "chance": 0.5, "// ": "Boss 的隨機獎勵素材：合成刻印用（使用者 12/29）"}], "ykIbaraki": [{"item": "ykScrollScrap", "chance": 0.5, "// ": "Boss 的隨機獎勵素材：合成刻印用（使用者 12/29）"}], "ykShutenKing": [{"item": "ykScrollScrap", "chance": 0.5, "// ": "Boss 的隨機獎勵素材：合成刻印用（使用者 12/29）"}], "ykOtakemaru": [{"item": "ykScrollScrap", "chance": 0.5, "// ": "Boss 的隨機獎勵素材：合成刻印用（使用者 12/29）"}], "ykTamamo": [{"item": "ykScrollScrap", "chance": 0.5, "// ": "Boss 的隨機獎勵素材：合成刻印用（使用者 12/29）"}], "ykOrochi": [{"item": "ykScrollScrap", "chance": 0.5, "// ": "Boss 的隨機獎勵素材：合成刻印用（使用者 12/29）"}]},
  "enemies": {
    "ykChochin": {
      "name": "提燈小鬼",
      "ai": "slime",
      "color": "#e8902a",
      "hp": 120,
      "atk": 20,
      "df": 5,
      "spd": 10,
      "ap": 3,
      "r": 26
    },
    "ykKasa": {
      "name": "唐傘妖怪",
      "ai": "wolf",
      "color": "#c84a3a",
      "hp": 100,
      "atk": 21,
      "df": 4,
      "spd": 16,
      "ap": 3,
      "r": 24
    },
    "ykHitotsume": {
      "name": "一目小僧",
      "ai": "wolf",
      "color": "#4a6aa8",
      "hp": 130,
      "atk": 22,
      "df": 6,
      "spd": 12,
      "ap": 3,
      "r": 26
    },
    "ykOnibi": {
      "name": "鬼火",
      "ai": "slime",
      "color": "#7ad8f0",
      "hp": 90,
      "atk": 24,
      "df": 2,
      "spd": 14,
      "ap": 3,
      "r": 20,
      "fly": true
    },
    "ykMikoshi": {
      "name": "見越入道",
      "ai": "bossKit",
      "color": "#5a4a3a",
      "hp": 1800,
      "atk": 30,
      "df": 10,
      "spd": 10,
      "ap": 4,
      "r": 40,
      "bigBar": true
    },
    "ykOni": {
      "name": "大江山的赤鬼",
      "ai": "wolf",
      "color": "#c83a2a",
      "hp": 220,
      "atk": 28,
      "df": 10,
      "spd": 11,
      "ap": 3,
      "r": 30
    },
    "ykAoOni": {
      "name": "大江山的青鬼",
      "ai": "wolf",
      "color": "#3a5ac8",
      "hp": 200,
      "atk": 26,
      "df": 12,
      "spd": 12,
      "ap": 3,
      "r": 30
    },
    "ykShuten": {
      "name": "酒吞童子",
      "ai": "bossKit",
      "color": "#a8202a",
      "hp": 3200,
      "atk": 36,
      "df": 12,
      "spd": 12,
      "ap": 5,
      "r": 40,
      "bigBar": true
    },
    "ykKappa": {"name": "小河童", "ai": "wolf", "color": "#3a8a5a", "hp": 90, "atk": 16, "df": 4, "spd": 13, "ap": 3, "r": 22},
    "ykKawauso": {"name": "川獺", "ai": "slime", "color": "#8a6a4a", "hp": 80, "atk": 15, "df": 3, "spd": 14, "ap": 3, "r": 20},
    "ykKappaBoss": {"name": "河童橫綱・川太郎", "ai": "bossKit", "color": "#2a7a4a", "hp": 1400, "atk": 24, "df": 8, "spd": 11, "ap": 4, "r": 40, "bigBar": true},
    "ykFox": {"name": "化狐", "ai": "wolf", "color": "#e8902a", "hp": 120, "atk": 21, "df": 5, "spd": 16, "ap": 3, "r": 24},
    "ykKuda": {"name": "管狐", "ai": "slime", "color": "#f4d070", "hp": 80, "atk": 22, "df": 2, "spd": 15, "ap": 3, "r": 18, "fly": true},
    "ykKyubi": {"name": "九尾狐", "ai": "bossKit", "color": "#f4c860", "hp": 2400, "atk": 30, "df": 10, "spd": 14, "ap": 5, "r": 42, "bigBar": true},
    "ykKarasu": {"name": "烏天狗", "ai": "wolf", "color": "#2a2a3a", "hp": 200, "atk": 27, "df": 9, "spd": 15, "ap": 3, "r": 26, "fly": true},
    "ykKodama": {"name": "木靈", "ai": "slime", "color": "#c8e0b0", "hp": 160, "atk": 24, "df": 8, "spd": 12, "ap": 3, "r": 22},
    "ykDaitengu": {"name": "大天狗・僧正坊", "ai": "bossKit", "color": "#c83a2a", "hp": 3000, "atk": 34, "df": 12, "spd": 13, "ap": 5, "r": 42, "bigBar": true},
    "ykMaskFly": {"name": "飛舞的能面", "ai": "slime", "color": "#f4ecd8", "hp": 70, "atk": 15, "df": 3, "spd": 13, "ap": 3, "r": 20, "fly": true},
    "ykHannya": {"name": "般若", "ai": "wolf", "color": "#c8302a", "hp": 110, "atk": 18, "df": 5, "spd": 12, "ap": 3, "r": 26},
    "ykMenreiki": {"name": "面靈氣", "ai": "bossKit", "color": "#8a5ab8", "hp": 1300, "atk": 22, "df": 6, "spd": 13, "ap": 4, "r": 38, "bigBar": true},
    "ykBoneWarrior": {"name": "骸骨武者", "ai": "wolf", "color": "#e8e0d0", "hp": 100, "atk": 17, "df": 6, "spd": 10, "ap": 3, "r": 26},
    "ykAkaname": {"name": "垢嘗", "ai": "wolf", "color": "#c86a8a", "hp": 150, "atk": 20, "df": 5, "spd": 13, "ap": 3, "r": 24},
    "ykSmokeImp": {"name": "煙小鬼", "ai": "slime", "color": "#9a9aa8", "hp": 110, "atk": 19, "df": 3, "spd": 12, "ap": 3, "r": 20, "fly": true},
    "ykKamaitachi": {"name": "鐮鼬", "ai": "wolf", "color": "#c8a060", "hp": 240, "atk": 14, "df": 4, "spd": 17, "ap": 3, "r": 20},
    "ykIbaraki": {"name": "茨木童子", "ai": "bossKit", "color": "#c8302a", "hp": 2200, "atk": 30, "df": 9, "spd": 15, "ap": 5, "r": 40, "bigBar": true},
    "ykIbarakiArm": {"name": "茨木的斷臂", "ai": "ykArm", "color": "#e8dcd0", "hp": 240, "atk": 10, "df": 6, "spd": 9, "ap": 3, "r": 18},
    "ykRainOni": {"name": "雨夜的小鬼", "ai": "wolf", "color": "#5a6a8a", "hp": 180, "atk": 24, "df": 7, "spd": 13, "ap": 3, "r": 24},
    "ykShutenKing": {"name": "妖王・酒吞童子", "ai": "bossKit", "color": "#c8302a", "hp": 4200, "atk": 40, "df": 13, "spd": 15, "ap": 6, "r": 46, "bigBar": true},
    "ykOtakemaru": {"name": "大嶽丸", "ai": "bossKit", "color": "#3a4a6a", "hp": 3800, "atk": 38, "df": 12, "spd": 13, "ap": 5, "r": 46, "bigBar": true},
    "ykSwordDai": {"name": "大通連", "ai": "bossKit", "color": "#c8d8f0", "hp": 520, "atk": 30, "df": 8, "spd": 18, "ap": 3, "r": 20, "fly": true},
    "ykSwordSho": {"name": "小通連", "ai": "bossKit", "color": "#d8e8f8", "hp": 420, "atk": 26, "df": 6, "spd": 20, "ap": 3, "r": 18, "fly": true},
    "ykSwordKen": {"name": "顯明連", "ai": "bossKit", "color": "#f4e8a0", "hp": 460, "atk": 28, "df": 7, "spd": 18, "ap": 3, "r": 19, "fly": true},
    "ykTamamo": {"name": "玉藻前", "ai": "bossKit", "color": "#e8c870", "hp": 4000, "atk": 38, "df": 11, "spd": 16, "ap": 5, "r": 42, "bigBar": true},
    "ykOrochi": {"name": "八岐大蛇", "ai": "ykOrochi", "color": "#5a3a3a", "hp": 5200, "atk": 42, "df": 14, "spd": 6, "ap": 4, "r": 62, "bigBar": true},
    "ykHeadFire": {"name": "火之頭", "ai": "ykHead", "color": "#e8602a", "hp": 600, "atk": 30, "df": 8, "spd": 0, "ap": 2, "r": 26, "kitOf": "ykHeadFire"},
    "ykHeadWater": {"name": "水之頭", "ai": "ykHead", "color": "#3a7ac8", "hp": 600, "atk": 30, "df": 8, "spd": 0, "ap": 2, "r": 26, "kitOf": "ykHeadWater"},
    "ykHeadThunder": {"name": "雷之頭", "ai": "ykHead", "color": "#e8d040", "hp": 600, "atk": 30, "df": 8, "spd": 0, "ap": 2, "r": 26, "kitOf": "ykHeadThunder"},
    "ykHeadPoison": {"name": "毒之頭", "ai": "ykHead", "color": "#8a4ab8", "hp": 600, "atk": 30, "df": 8, "spd": 0, "ap": 2, "r": 26, "kitOf": "ykHeadPoison"},
    "ykHeadWind": {"name": "風之頭", "ai": "ykHead", "color": "#7ac8a0", "hp": 600, "atk": 30, "df": 8, "spd": 0, "ap": 2, "r": 26, "kitOf": "ykHeadWind"},
    "ykHeadRock": {"name": "岩之頭", "ai": "ykHead", "color": "#8a7a5a", "hp": 600, "atk": 30, "df": 8, "spd": 0, "ap": 2, "r": 26, "kitOf": "ykHeadRock"},
    "ykHeadIce": {"name": "冰之頭", "ai": "ykHead", "color": "#a8e0f0", "hp": 600, "atk": 30, "df": 8, "spd": 0, "ap": 2, "r": 26, "kitOf": "ykHeadIce"},
    "ykHeadDark": {"name": "闇之頭", "ai": "ykHead", "color": "#3a2a4a", "hp": 600, "atk": 30, "df": 8, "spd": 0, "ap": 2, "r": 26, "kitOf": "ykHeadDark"}
  },
  "kits": {
    "ykMikoshi": {
      "help": "伸長的脖子：身邊一大圈（跑出去）；俯視：一根一根跟著你落下的影子；百鬼的隊伍：橫跨全場的平行長條（站縫隙）；叫提燈小鬼；生命剩一半「見越した！」清掉半個場地",
      "keep": 260,
      "moves": [
        {
          "use": "spin",
          "name": "伸長的脖子",
          "radius": 240,
          "ap": 2,
          "cd": 1,
          "base": 20,
          "reaction": 1.0
        },
        {
          "use": "follow",
          "name": "俯視",
          "n": 5,
          "gap": 0.42,
          "radius": 70,
          "ap": 2,
          "cd": 0,
          "base": 11,
          "reaction": 0.8
        },
        {
          "use": "lanes",
          "name": "百鬼的隊伍",
          "width": 46,
          "gap": 125,
          "ap": 2,
          "cd": 1,
          "base": 18,
          "reaction": 1.1
        },
        {
          "use": "half",
          "name": "見越した！",
          "p2": true,
          "margin": 90,
          "ap": 2,
          "cd": 2,
          "base": 24,
          "reaction": 1.3
        },
        {
          "use": "call",
          "kind": "ykChochin",
          "ap": 2,
          "max": 3,
          "n": 2,
          "line": "（隊伍裡的提燈一個一個轉過頭來）"
        }
      ],
      "phase2": {
        "line": "……你不是我們的人。",
        "ap": 1
      }
    },
    "ykShuten": {
      "help": "比酒量：場上有酒盅，走到酒盅上就喝掉；酒吞童子也會去喝。先喝滿 8 杯的人贏——你先喝滿＝勝利；酒吞先喝滿＝他喝開了（攻擊上升），只能把他打倒。大太刀：直線砍過來（往旁邊躲）；鬼的酒宴：一圈酒瓶砸在你周圍；醉拳：身邊一大圈；鬼火：一根一根跟著你落下；叫赤鬼、青鬼；生命剩一半「大江山的鬼神」清掉半個場地",
      "keep": 220,
      "moves": [
        {"use": "barrage", "name": "酒盃連投", "pattern": "fan", "kind": "ykSakeCup", "n": 5, "spread": 56, "waves": 3, "interval": 0.5, "speed": 230, "r": 12, "base": 11, "ap": 2, "cd": 1, "// barrage": "使用者 12/29：妖怪 Boss 的特色彈幕（js/yokai-barrage.js）"},
        {
          "use": "drink",
          "name": "乾杯",
          "// drink": "使用者 12/28：比酒量變成像酒神那樣的戰鬥——酒吞童子也會走去場上的酒盅喝酒（js/yokai.js 的 MOVES.drink）",
          "ap": 1,
          "w": 3
        },
        {
          "use": "line",
          "name": "大太刀",
          "dash": true,
          "ap": 2,
          "cd": 0,
          "range": 620,
          "length": 560,
          "width": 110,
          "base": 26,
          "reaction": 0.95,
          "sound": "sounds/ilshu-slash-strong.mp3"
        },
        {
          "use": "rain",
          "name": "鬼的酒宴",
          "pattern": "around",
          "n": 7,
          "radius": 70,
          "spread": 230,
          "stagger": 0.1,
          "ap": 2,
          "cd": 1,
          "base": 14,
          "reaction": 1.0
        },
        {
          "use": "spin",
          "name": "醉拳",
          "radius": 230,
          "ap": 2,
          "cd": 1,
          "base": 24,
          "reaction": 1.0
        },
        {
          "use": "follow",
          "name": "鬼火",
          "n": 5,
          "gap": 0.42,
          "radius": 70,
          "ap": 2,
          "cd": 1,
          "base": 13,
          "reaction": 0.8
        },
        {
          "use": "half",
          "name": "大江山的鬼神",
          "p2": true,
          "margin": 90,
          "ap": 2,
          "cd": 2,
          "base": 30,
          "reaction": 1.3
        },
        {
          "use": "call",
          "kind": "ykOni",
          "ap": 2,
          "max": 2,
          "n": 1,
          "line": "「喂——再拿酒來！順便來兩個陪他玩玩！」"
        },
        {
          "use": "call",
          "kind": "ykAoOni",
          "ap": 2,
          "max": 2,
          "n": 1,
          "p2": true,
          "line": "（青鬼也提著狼牙棒走出來了）"
        }
      ],
      "phase2": {
        "line": "哈哈哈！好久沒有這麼痛快了——酒醒了，認真打吧！",
        "ap": 1
      }
    },
    "ykKappaBoss": {"help": "相撲：場中央的土俵（白色的圓）。<b>站在川太郎身邊用技能</b>＝順勢推他一把；把他推出土俵＝勝利。你被推出土俵＝他回一點生命（不算輸）。突張：身邊一圈（被打中會被推開）；撞擊：直線衝過來；水砲：幾團水落在你身邊；四股：生命剩一半，跺腳震一大圈", "keep": 160, "moves": [{"use": "shove", "name": "突張", "radius": 170, "push": 170, "ap": 2, "cd": 0, "base": 14, "reaction": 0.9, "w": 3}, {"use": "line", "name": "撞擊", "dash": true, "ap": 2, "cd": 1, "range": 520, "length": 460, "width": 100, "base": 18, "reaction": 0.95}, {"use": "rain", "name": "水砲", "pattern": "around", "n": 4, "radius": 70, "spread": 200, "stagger": 0.12, "ap": 2, "cd": 1, "base": 11, "reaction": 1}, {"use": "spin", "name": "四股", "p2": true, "radius": 260, "ap": 2, "cd": 2, "base": 20, "reaction": 1.2}, {"use": "call", "kind": "ykKappa", "ap": 2, "max": 2, "n": 1, "p2": true, "line": "「小的們！來幫我加油！」"}], "phase2": {"line": "「嘿咻——！認真起來了！」", "ap": 1}},
    "ykKyubi": {"help": "狐火扇：扇形的幾道火（站在縫隙）；狐火：一團一團跟著你落下；化術：瞬間出現在你背後咬一口；狐之嫁入：太陽雨（一圈雨點落在你周圍）；叫化狐；生命剩一半「殺生石」清掉半個場地", "keep": 240, "moves": [{"use": "fan", "name": "狐火扇", "n": 5, "spread": 70, "length": 560, "width": 46, "ap": 2, "cd": 0, "base": 15, "reaction": 0.9}, {"use": "follow", "name": "狐火", "n": 5, "gap": 0.42, "radius": 70, "ap": 2, "cd": 1, "base": 12, "reaction": 0.8}, {"use": "blink", "name": "化術", "behind": 90, "radius": 150, "half": 60, "ap": 2, "cd": 1, "base": 18, "reaction": 0.85}, {"use": "rain", "name": "狐之嫁入", "pattern": "around", "n": 7, "radius": 64, "spread": 240, "stagger": 0.1, "ap": 2, "cd": 1, "base": 12, "reaction": 1}, {"use": "half", "name": "殺生石", "p2": true, "margin": 90, "ap": 2, "cd": 2, "base": 26, "reaction": 1.3}, {"use": "call", "kind": "ykFox", "ap": 2, "max": 2, "n": 2, "line": "「孩子們，來陪客人玩玩。」"}], "phase2": {"line": "「……九條尾巴，你只看過一條呢。」", "ap": 1}},
    "ykDaitengu": {"help": "天狗風：橫跨全場的平行長條（站縫隙）；羽團扇：一道很長的直線風；天狗礫：小石頭一顆一顆跟著你落下；神隱：瞬間出現在你背後；叫烏天狗；生命剩一半「鞍馬的大風」清掉半個場地", "keep": 260, "moves": [{"use": "lanes", "name": "天狗風", "width": 46, "gap": 125, "ap": 2, "cd": 1, "base": 18, "reaction": 1.1}, {"use": "line", "name": "羽團扇", "ap": 2, "cd": 0, "range": 700, "length": 700, "width": 90, "base": 24, "reaction": 0.9}, {"use": "follow", "name": "天狗礫", "n": 6, "gap": 0.38, "radius": 60, "ap": 2, "cd": 1, "base": 12, "reaction": 0.75}, {"use": "blink", "name": "神隱", "behind": 90, "radius": 150, "half": 60, "ap": 2, "cd": 1, "base": 20, "reaction": 0.85}, {"use": "half", "name": "鞍馬的大風", "p2": true, "margin": 90, "ap": 2, "cd": 2, "base": 30, "reaction": 1.3}, {"use": "call", "kind": "ykKarasu", "ap": 2, "max": 2, "n": 1, "line": "「烏天狗們，下來！」"}], "phase2": {"line": "「哈哈哈！好，拿出真本事吧！」", "ap": 1}},
    "ykMenreiki": {"help": "面靈氣：情緒一直在換——笑（一圈一圈往外擴的圓）、怒（般若的直線衝撞）、哀（眼淚一滴一滴落在你身邊）、驚（瞬間出現在你背後）；生命剩一半時把全部的臉一起戴上（清掉半個場地）", "keep": 200, "moves": [{"use": "spin", "name": "翁之笑", "radius": 200, "ap": 2, "cd": 0, "base": 12, "reaction": 1.0}, {"use": "line", "name": "般若之怒", "dash": true, "ap": 2, "cd": 1, "range": 520, "length": 460, "width": 96, "base": 15, "reaction": 0.95}, {"use": "follow", "name": "痩男之淚", "n": 5, "gap": 0.42, "radius": 64, "ap": 2, "cd": 1, "base": 10, "reaction": 0.85}, {"use": "blink", "name": "大飛出", "behind": 90, "radius": 140, "half": 60, "ap": 2, "cd": 1, "base": 13, "reaction": 0.85}, {"use": "half", "name": "百面", "p2": true, "margin": 90, "ap": 2, "cd": 2, "base": 18, "reaction": 1.3}, {"use": "call", "kind": "ykMaskFly", "ap": 2, "max": 3, "n": 2, "line": "「面具們！來陪我！！」"}], "phase2": {"line": "「全部的臉……全部一起戴上！！」", "ap": 1}},
    "ykIbaraki": {"help": "茨木童子：被砍下的手臂（茨木的斷臂）是另一個單位，會慢慢爬回她身邊——爬回去接上＝她回 20% 生命、攻擊上升；先把手臂打碎！鬼爪：前方扇形三道；雨夜突進：直線衝過來；羅生門的雨：一圈雨點落在你身邊；鬼火：一團一團跟著你落下；生命剩一半「斷臂再擲」：把手臂扯下來丢到場邊，再爬回去", "keep": 220, "moves": [{"use": "fan", "name": "鬼爪", "n": 3, "spread": 40, "length": 420, "width": 56, "ap": 2, "cd": 0, "base": 18, "reaction": 0.9}, {"use": "line", "name": "雨夜突進", "dash": true, "ap": 2, "cd": 1, "range": 560, "length": 500, "width": 96, "base": 22, "reaction": 0.95}, {"use": "rain", "name": "羅生門的雨", "pattern": "around", "n": 6, "radius": 66, "spread": 230, "stagger": 0.1, "ap": 2, "cd": 1, "base": 14, "reaction": 1.0}, {"use": "follow", "name": "鬼火", "n": 5, "gap": 0.42, "radius": 64, "ap": 2, "cd": 1, "base": 12, "reaction": 0.8}, {"use": "throwArm", "name": "斷臂再擲", "p2": true, "ap": 2, "cd": 3}, {"use": "barrage", "name": "雨夜紅傘", "pattern": "ring", "kind": "ykUmbrella", "n": 12, "waves": 3, "twist": 15, "interval": 0.5, "speed": 190, "r": 12, "base": 12, "ap": 2, "cd": 1}, {"use": "barrage", "name": "紅傘迴旋", "p2": true, "pattern": "spiral", "kind": "ykUmbrella", "arms": 3, "ticks": 14, "step": 17, "interval": 0.16, "speed": 210, "r": 11, "base": 11, "ap": 2, "cd": 2}], "phase2": {"line": "「這隻手……我不要了！去吧！」", "ap": 1}},
    "ykShutenKing": {"help": "妖王・酒吞童子：場上的酒盅被他喝到＝攻擊 +8%（一直疊）、回一點生命——搶先走到酒盅上把它打翻！大太刀・天地：很長的直線衝刺；鬼神的酒宴：一大圈落點；醉拳・旋：身邊一大圈；酒氣：一團一團跟著你；生命剩一半「大江山崩」清掉半個場地", "keep": 180, "moves": [{"use": "drinkUp", "name": "豪飲", "ap": 1, "w": 3}, {"use": "line", "name": "大太刀・天地", "dash": true, "ap": 2, "cd": 0, "range": 700, "length": 640, "width": 120, "base": 28, "reaction": 0.95}, {"use": "rain", "name": "鬼神的酒宴", "pattern": "around", "n": 9, "radius": 72, "spread": 260, "stagger": 0.08, "ap": 2, "cd": 1, "base": 16, "reaction": 1.0}, {"use": "spin", "name": "醉拳・旋", "radius": 260, "ap": 2, "cd": 1, "base": 24, "reaction": 1.1}, {"use": "follow", "name": "酒氣", "n": 6, "gap": 0.38, "radius": 66, "ap": 2, "cd": 1, "base": 14, "reaction": 0.8}, {"use": "half", "name": "大江山崩", "p2": true, "margin": 90, "ap": 2, "cd": 2, "base": 32, "reaction": 1.3}, {"use": "call", "kind": "ykOni", "ap": 2, "max": 2, "n": 1, "p2": true, "line": "「小的們！給我倒酒！」"}, {"use": "barrage", "name": "百盃亂舞", "pattern": "spiral", "kind": "ykSakeCup", "arms": 4, "ticks": 12, "step": 15, "interval": 0.18, "speed": 220, "r": 12, "base": 12, "ap": 2, "cd": 1}, {"use": "barrage", "name": "醉亂杯雨", "p2": true, "pattern": "ring", "kind": "ykSakeCup", "n": 14, "waves": 3, "twist": 13, "interval": 0.55, "speed": 200, "r": 12, "base": 13, "bounce": 1, "ap": 2, "cd": 2}], "phase2": {"line": "「哈哈哈哈！酒還沒醒呢！」", "say": "遠處傳來一個女人的聲音：「……主人，別喝死了。」（茨木童子的聲音）", "ap": 1}},
    "ykOtakemaru": {"help": "大嶽丸：三把刀（大通連、小通連、顯明連）在場上飛，刀還在的時候打大嶽丸只有兩成傷害——先把刀打斷！鬼雷：一排落雷；暴風：橫跨全場的平行長條；鬼神一擊：前方很寬的直線；三把刀都斷了之後「三明的怒」", "keep": 240, "moves": [{"use": "rain", "name": "鬼雷", "pattern": "line", "n": 5, "radius": 72, "stagger": 0.14, "ap": 2, "cd": 0, "base": 20, "reaction": 1.0}, {"use": "lanes", "name": "暴風", "width": 48, "gap": 130, "ap": 2, "cd": 1, "base": 20, "reaction": 1.1}, {"use": "line", "name": "鬼神一擊", "ap": 2, "cd": 1, "range": 520, "length": 500, "width": 150, "base": 30, "reaction": 1.0}, {"use": "half", "name": "三明的怒", "p2": true, "margin": 90, "ap": 2, "cd": 2, "base": 32, "reaction": 1.3}, {"use": "barrage", "name": "雷雨", "pattern": "rainTop", "kind": "ykThunder", "n": 16, "waves": 3, "gap": 130, "interval": 0.7, "speed": 260, "r": 11, "base": 13, "ap": 2, "cd": 1}], "phase2": {"line": "「刀斷了……那就用這雙手！」", "ap": 1}},
    "ykSwordDai": {"help": "大通連：飛過來砍（直線）、在身邊轉一圈", "keep": 200, "moves": [{"use": "line", "name": "飛刃", "dash": true, "ap": 2, "cd": 0, "range": 620, "length": 560, "width": 60, "base": 18, "reaction": 0.9}, {"use": "spin", "name": "迴旋", "radius": 150, "ap": 2, "cd": 1, "base": 16, "reaction": 0.9}, {"use": "barrage", "name": "飛刃・大通連", "pattern": "ring", "kind": "ykBlade", "n": 8, "waves": 2, "twist": 22, "interval": 0.4, "speed": 240, "r": 9, "base": 9, "ap": 2, "cd": 2}]},
    "ykSwordSho": {"help": "小通連：很快的飛刃", "keep": 200, "moves": [{"use": "line", "name": "疾刃", "dash": true, "ap": 1, "cd": 0, "range": 600, "length": 520, "width": 50, "base": 12, "reaction": 0.8}, {"use": "barrage", "name": "飛刃・小通連", "pattern": "aimed", "kind": "ykBlade", "n": 6, "interval": 0.18, "speed": 320, "r": 8, "base": 7, "ap": 2, "cd": 2}]},
    "ykSwordKen": {"help": "顯明連：照出你的位置，一排光刃落下", "keep": 260, "moves": [{"use": "follow", "name": "顯明", "n": 4, "gap": 0.42, "radius": 60, "ap": 2, "cd": 0, "base": 14, "reaction": 0.85}, {"use": "line", "name": "飛刃", "dash": true, "ap": 2, "cd": 1, "range": 600, "length": 520, "width": 56, "base": 16, "reaction": 0.9}, {"use": "barrage", "name": "飛刃・顯明連", "pattern": "bloom", "kind": "ykBlade", "n": 8, "bloomR": 120, "speed": 230, "r": 9, "base": 9, "ap": 2, "cd": 2}]},
    "ykTamamo": {"help": "玉藻前：魅惑（她身邊的大圓；被打中的話，下一回合你的移動方向會反過來）；扇風：扇形的風；狐火：一團一團跟著你；宮中的舞：身邊一圈；生命剩一半現出真身「白面金毛九尾」：殺生石（一大片落點）、九尾（平行長條）", "keep": 230, "moves": [{"use": "charm", "name": "魅惑", "radius": 240, "ap": 2, "cd": 2, "base": 10, "reaction": 1.1}, {"use": "fan", "name": "扇風", "n": 5, "spread": 60, "length": 520, "width": 46, "ap": 2, "cd": 0, "base": 16, "reaction": 0.9}, {"use": "follow", "name": "狐火", "n": 6, "gap": 0.38, "radius": 64, "ap": 2, "cd": 1, "base": 14, "reaction": 0.8}, {"use": "spin", "name": "宮中的舞", "radius": 200, "ap": 2, "cd": 1, "base": 18, "reaction": 1.0}, {"use": "rain", "name": "殺生石", "p2": true, "pattern": "around", "n": 10, "radius": 70, "spread": 280, "stagger": 0.07, "ap": 2, "cd": 1, "base": 20, "reaction": 1.0}, {"use": "lanes", "name": "九尾", "p2": true, "width": 46, "gap": 120, "ap": 2, "cd": 1, "base": 22, "reaction": 1.1}, {"use": "half", "name": "傾國", "p2": true, "margin": 90, "ap": 2, "cd": 2, "base": 30, "reaction": 1.3}, {"use": "barrage", "name": "狐火之環", "pattern": "bloom", "kind": "ykFoxFire", "n": 10, "bloomR": 150, "speed": 220, "r": 11, "base": 12, "ap": 2, "cd": 1}, {"use": "barrage", "name": "九尾掃射", "p2": true, "pattern": "sweep", "kind": "ykStone", "spread": 140, "ticks": 16, "lanes": [-18, 18], "interval": 0.1, "speed": 250, "r": 11, "base": 13, "ap": 2, "cd": 1}], "phase2": {"line": "「……既然看見了，就別想活著回去。」", "name": "白面金毛九尾", "heal": 0.15, "ap": 1}},
    "ykOrochi": {"help": "八岐大蛇：八個頭還在的時候，身體只吃一成傷害；砍倒的頭過三回合會再長出來一次。尾擊：身邊一大圈；洪水：橫跨全場的平行長條；毒霧：一大片落點", "keep": 9999, "moves": [{"use": "spin", "name": "尾擊", "radius": 300, "ap": 2, "cd": 0, "base": 26, "reaction": 1.1}, {"use": "lanes", "name": "洪水", "width": 56, "gap": 130, "ap": 2, "cd": 1, "base": 24, "reaction": 1.1}, {"use": "rain", "name": "毒霧", "pattern": "around", "n": 8, "radius": 76, "spread": 260, "stagger": 0.08, "ap": 2, "cd": 1, "base": 18, "reaction": 1.0}, {"use": "barrage", "name": "八岐濁流", "pattern": "ring", "kind": "ykEl_dark", "n": 16, "waves": 3, "twist": 11, "interval": 0.55, "speed": 180, "r": 12, "base": 13, "ap": 2, "cd": 1}]},
    "ykHeadFire": {"help": "火之頭：在你周圍落下火球", "keep": 9999, "moves": [{"use": "rain", "name": "火球", "pattern": "around", "n": 3, "radius": 70, "spread": 160, "stagger": 0.12, "ap": 2, "cd": 0, "base": 16, "reaction": 1.0}, {"use": "barrage", "name": "吐息", "pattern": "fan", "kind": "ykEl_fire", "n": 3, "spread": 24, "waves": 2, "interval": 0.45, "speed": 230, "r": 10, "base": 8, "ap": 2, "cd": 2}]},
    "ykHeadWater": {"help": "水之頭：一道長長的水柱", "keep": 9999, "moves": [{"use": "line", "name": "水柱", "ap": 2, "cd": 0, "range": 900, "length": 900, "width": 70, "base": 16, "reaction": 1.0}, {"use": "barrage", "name": "吐息", "pattern": "fan", "kind": "ykEl_water", "n": 3, "spread": 24, "waves": 2, "interval": 0.45, "speed": 230, "r": 10, "base": 8, "ap": 2, "cd": 2}]},
    "ykHeadThunder": {"help": "雷之頭：一排落雷", "keep": 9999, "moves": [{"use": "rain", "name": "落雷", "pattern": "line", "n": 4, "radius": 64, "stagger": 0.14, "ap": 2, "cd": 0, "base": 16, "reaction": 1.0}, {"use": "barrage", "name": "吐息", "pattern": "fan", "kind": "ykEl_thunder", "n": 3, "spread": 24, "waves": 2, "interval": 0.45, "speed": 230, "r": 10, "base": 8, "ap": 2, "cd": 2}]},
    "ykHeadPoison": {"help": "毒之頭：一團一團跟著你的毒霧", "keep": 9999, "moves": [{"use": "follow", "name": "毒霧", "n": 3, "gap": 0.45, "radius": 62, "ap": 2, "cd": 0, "base": 13, "reaction": 0.85}, {"use": "barrage", "name": "吐息", "pattern": "fan", "kind": "ykEl_poison", "n": 3, "spread": 24, "waves": 2, "interval": 0.45, "speed": 230, "r": 10, "base": 8, "ap": 2, "cd": 2}]},
    "ykHeadWind": {"help": "風之頭：扇形的風刃", "keep": 9999, "moves": [{"use": "fan", "name": "風刃", "n": 3, "spread": 36, "length": 700, "width": 44, "ap": 2, "cd": 0, "base": 14, "reaction": 0.9}, {"use": "barrage", "name": "吐息", "pattern": "fan", "kind": "ykEl_wind", "n": 3, "spread": 24, "waves": 2, "interval": 0.45, "speed": 230, "r": 10, "base": 8, "ap": 2, "cd": 2}]},
    "ykHeadRock": {"help": "岩之頭：下次輪到牠時落下的大岩石", "keep": 9999, "moves": [{"use": "rain", "name": "落岩", "pattern": "around", "n": 2, "radius": 100, "spread": 140, "stagger": 0.2, "ap": 2, "cd": 0, "base": 20, "reaction": 1.2}, {"use": "barrage", "name": "吐息", "pattern": "fan", "kind": "ykEl_rock", "n": 3, "spread": 24, "waves": 2, "interval": 0.45, "speed": 230, "r": 10, "base": 8, "ap": 2, "cd": 2}]},
    "ykHeadIce": {"help": "冰之頭：冰霜吐息（長直線）", "keep": 9999, "moves": [{"use": "line", "name": "冰霜吐息", "ap": 2, "cd": 0, "range": 800, "length": 800, "width": 90, "base": 15, "reaction": 1.0}, {"use": "barrage", "name": "吐息", "pattern": "fan", "kind": "ykEl_ice", "n": 3, "spread": 24, "waves": 2, "interval": 0.45, "speed": 230, "r": 10, "base": 8, "ap": 2, "cd": 2}]},
    "ykHeadDark": {"help": "闇之頭：瞬間出現在你背後的影子（不會移動，影子撲過去）", "keep": 9999, "moves": [{"use": "follow", "name": "闇影", "n": 4, "gap": 0.4, "radius": 58, "ap": 2, "cd": 0, "base": 14, "reaction": 0.8}, {"use": "barrage", "name": "吐息", "pattern": "fan", "kind": "ykEl_dark", "n": 3, "spread": 24, "waves": 2, "interval": 0.45, "speed": 230, "r": 10, "base": 8, "ap": 2, "cd": 2}]}
  },
  "groups": {
    "dtChochin": {
      "name": "帝都的提燈小鬼",
      "ground": "teito",
      "xp": 260,
      "list": [
        [
          "ykChochin",
          470,
          170
        ],
        [
          "ykChochin",
          810,
          170
        ],
        [
          "ykOnibi",
          640,
          120
        ]
      ]
    },
    "dtKasa": {
      "name": "帝都的唐傘妖怪",
      "ground": "teito",
      "xp": 260,
      "list": [
        [
          "ykKasa",
          440,
          170
        ],
        [
          "ykKasa",
          840,
          170
        ],
        [
          "ykHitotsume",
          640,
          140
        ]
      ]
    },
    "dtCaught": {
      "name": "被識破了——見越入道",
      "ground": "teito",
      "xp": 1400,
      "boss": true,
      "list": [
        [
          "ykMikoshi",
          640,
          170
        ],
        [
          "ykChochin",
          440,
          200
        ],
        [
          "ykChochin",
          840,
          200
        ]
      ]
    },
    "oeOni": {
      "name": "大江山的鬼",
      "ground": "oeyama",
      "xp": 460,
      "list": [
        [
          "ykOni",
          470,
          170
        ],
        [
          "ykAoOni",
          810,
          170
        ]
      ]
    },
    "oeOni3": {
      "name": "大江山的鬼群",
      "ground": "oeyama",
      "xp": 620,
      "list": [
        [
          "ykOni",
          420,
          170
        ],
        [
          "ykAoOni",
          640,
          130
        ],
        [
          "ykOni",
          860,
          170
        ]
      ]
    },
    "oeShuten": {
      "name": "酒吞童子",
      "ground": "oeyamaHall",
      "xp": 3200,
      "boss": true,
      "list": [
        [
          "ykShuten",
          640,
          170
        ]
      ]
    },
    "kpKappa": {"name": "河邊的小河童", "ground": "river", "xp": 120, "list": [["ykKappa", 470, 170], ["ykKappa", 810, 170]]},
    "kpOtter": {"name": "川獺與河童", "ground": "river", "xp": 130, "list": [["ykKawauso", 440, 170], ["ykKappa", 640, 130], ["ykKawauso", 840, 170]]},
    "kpSumo": {"name": "相撲——河童橫綱", "ground": "dohyo", "xp": 900, "boss": true, "list": [["ykKappaBoss", 640, 230]]},
    "kpSumoBow": {"name": "相撲——河童橫綱（盤子的水灑了）", "ground": "dohyo", "xp": 900, "boss": true, "list": [["ykKappaBoss", 640, 230]]},
    "ktFox": {"name": "竹林的化狐", "ground": "bamboo", "xp": 260, "list": [["ykFox", 470, 170], ["ykFox", 810, 170], ["ykKuda", 640, 120]]},
    "ktKuda": {"name": "管狐群", "ground": "bamboo", "xp": 250, "list": [["ykKuda", 440, 150], ["ykKuda", 640, 110], ["ykKuda", 840, 150]]},
    "ktKyubi": {"name": "九尾狐", "ground": "shrine", "xp": 1800, "boss": true, "list": [["ykKyubi", 640, 170]]},
    "krKarasu": {"name": "鞍馬山的烏天狗", "ground": "cedar", "xp": 620, "list": [["ykKarasu", 420, 170], ["ykKarasu", 860, 170], ["ykKodama", 640, 130]]},
    "krKodama": {"name": "杉林的木靈", "ground": "cedar", "xp": 580, "list": [["ykKodama", 440, 170], ["ykKodama", 840, 170], ["ykKarasu", 640, 120]]},
    "krTengu": {"name": "大天狗・僧正坊", "ground": "cedar", "xp": 3000, "boss": true, "list": [["ykDaitengu", 640, 170]]},
    "mnMasks": {"name": "飛舞的能面", "ground": "noh", "xp": 110, "list": [["ykMaskFly", 460, 150], ["ykMaskFly", 820, 150], ["ykMaskFly", 640, 110]]},
    "mnHannya": {"name": "迴廊的般若", "ground": "noh", "xp": 130, "list": [["ykHannya", 500, 170], ["ykMaskFly", 780, 140]]},
    "mnRiot": {"name": "面具們鬧起來了——面靈氣", "ground": "nohStage", "xp": 800, "boss": true, "list": [["ykMenreiki", 640, 180], ["ykMaskFly", 440, 160], ["ykMaskFly", 840, 160]]},
    "itBones": {"name": "古戰場的骸骨武者", "ground": "waste", "xp": 120, "list": [["ykBoneWarrior", 480, 170], ["ykBoneWarrior", 800, 170]]},
    "itWisps": {"name": "荒原的鬼火", "ground": "waste", "xp": 110, "list": [["ykOnibi", 460, 150], ["ykOnibi", 820, 150], ["ykBoneWarrior", 640, 140]]},
    "enAkaname": {"name": "澡堂的垢嘗", "ground": "bath", "xp": 260, "list": [["ykAkaname", 480, 170], ["ykAkaname", 800, 170]]},
    "enImps": {"name": "煙小鬼", "ground": "bath", "xp": 250, "list": [["ykSmokeImp", 440, 150], ["ykSmokeImp", 840, 150], ["ykAkaname", 640, 130]]},
    "kmTrio": {"name": "鐮鼬三兄弟（陪玩）", "ground": "paddy", "xp": 300, "spar": true, "list": [["ykKamaitachi", 460, 170], ["ykKamaitachi", 640, 130], ["ykKamaitachi", 820, 170]]},
    "rsRainOni": {"name": "雨夜的小鬼", "ground": "rashomon", "xp": 420, "list": [["ykRainOni", 480, 170], ["ykRainOni", 800, 170]]},
    "rsWisps": {"name": "羅生門的鬼火", "ground": "rashomon", "xp": 400, "list": [["ykOnibi", 440, 150], ["ykRainOni", 640, 130], ["ykOnibi", 840, 150]]},
    "rsIbaraki": {"name": "羅生門之鬼——茨木童子", "ground": "rashomon", "xp": 2200, "boss": true, "list": [["ykIbaraki", 640, 170], ["ykIbarakiArm", 160, 600]]},
    "goShuten": {"name": "豪飲後的妖王——妖王・酒吞童子", "ground": "oeyamaHall", "xp": 4200, "boss": true, "list": [["ykShutenKing", 640, 170]]},
    "suOtakemaru": {"name": "鈴鹿山上的惡鬼——大嶽丸", "ground": "suzuka", "xp": 4000, "boss": true, "list": [["ykOtakemaru", 640, 160], ["ykSwordDai", 360, 300], ["ykSwordSho", 920, 300], ["ykSwordKen", 640, 360]]},
    "taTamamo": {"name": "鎮世的魅狐——玉藻前", "ground": "palace", "xp": 4300, "boss": true, "list": [["ykTamamo", 640, 170]]},
    "ymOrochi": {"name": "八岐大蛇之亂——八岐大蛇", "ground": "orochi", "xp": 5600, "boss": true, "list": [["ykOrochi",640,130],["ykHeadFire",150,330],["ykHeadWater",300,270],["ykHeadThunder",450,240],["ykHeadPoison",560,300],["ykHeadWind",720,300],["ykHeadRock",830,240],["ykHeadIce",980,270],["ykHeadDark",1130,330]]},
    "goOni": {"name": "酒窖的鬼", "ground": "oeyamaHall", "xp": 420, "list": [["ykOni", 500, 200], ["ykAoOni", 780, 220], ["ykOni", 640, 140]]},
    "suOni": {"name": "鈴鹿山的雨鬼", "ground": "suzuka", "xp": 440, "list": [["ykRainOni", 520, 200], ["ykAoOni", 760, 200], ["ykRainOni", 640, 130]]},
    "taFox": {"name": "宮中的狐狸侍女", "ground": "palace", "xp": 430, "list": [["ykFox", 520, 200], ["ykKuda", 640, 140], ["ykFox", 760, 200]]},
    "ymWisps": {"name": "斐伊川的鬼火", "ground": "orochi", "xp": 430, "list": [["ykOnibi", 520, 200], ["ykKappa", 640, 160], ["ykOnibi", 760, 200]]}
  }
});
