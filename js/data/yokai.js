/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/yokai.js": "20261228214233" });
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
    "win": "隊伍回到了神社前。見越入道低頭看著你，伸長的脖子慢慢縮了回去：「走完全程了啊……好吧，今晚就當你是我們的一員。」妖怪們把一盞提燈塞到你手裡。"
  },
  "// oeyama": "#OE09900 酒吞童子的大江山：比酒量（數值暫定；台詞 Claude 寫的）",
  "oeyama": {
    "invite": "喔？人類的客人啊。來得正好，一個人喝酒正無聊呢。坐下來，跟我比酒量——你贏了，我就乖乖認輸；你輸了嘛……哈哈，就陪我打一場！",
    "start": "好！第一杯！別灑出來啊！",
    "good": [
      "不錯嘛！再來！",
      "喔喔，喝得挺爽快的！",
      "哈哈，這一杯我也乾了！"
    ],
    "perfect": [
      "漂亮！這才叫喝酒！",
      "……你這傢伙，是不是偷偷練過？",
      "好酒量！我的臉都熱起來了！"
    ],
    "miss": [
      "哈哈哈！嗆到了吧！",
      "喂喂，酒都灑到衣服上了！",
      "這樣就不行了？人類真是弱啊！"
    ],
    "lose": "哈哈哈哈！倒了倒了！說好的——輸了就陪我打一場！拿起武器吧，讓我醒醒酒！",
    "winDrink": "……嗝。不、不行了……天花板在轉……好吧，我認輸。人類，你是第一個在酒量上贏過我的傢伙。這個葫蘆給你，以後想喝酒就來大江山吧。",
    "winFight": "呼……哈哈哈！好久沒打得這麼痛快了！酒也醒了，架也打夠了——今晚算你贏。這個葫蘆給你，下次再來陪我喝！",
    "done": "嗝……再、再來一杯……（酒吞童子已經醉得站不起來了）"
  },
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
    }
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
      "help": "大太刀：直線砍過來（往旁邊躲）；鬼的酒宴：一圈酒瓶砸在你周圍；醉拳：身邊一大圈；鬼火：一根一根跟著你落下；叫赤鬼、青鬼；生命剩一半「大江山的鬼神」清掉半個場地",
      "keep": 220,
      "moves": [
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
          "sound": "sounds/ilshu-slash-strong.mp3",
          "words": [
            "（酒吞童子把酒葫蘆一甩，拔出了大太刀）"
          ]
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
    }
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
    }
  }
});
