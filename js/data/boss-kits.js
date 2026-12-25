/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/boss-kits.js": "20261225182553" });
// Boss 的招式表（使用者 12/25：讓 Boss 之間有差異）。程式在 js/ai-bosses.js（招式的說明也寫在那裡）
//   每隻 Boss：moves＝招式（use＝哪一種積木；ap 行動點、cd 冷卻、range 最遠距離、w 權重、p2＝第二階段才用、first＝開場先冷卻幾回合）
//   keep＝沒招可用時靠近到多近；phase2＝生命剩一半時（台詞、行動點 +ap）；replay＝每回合先重播上一回合的攻擊
//   一整個 JSON：只改引號裡的字、數字；「// 開頭的 key」是說明
RPG.Data.add("bossKits", {
  "// C 級": "——————————————————",
  "pirateCaptain": {
    "help": "船砲依序落點：一排砲彈從船長朝你砸過來（斜著跑開）；火槍仍是直線；第二階段齊射變多",
    "keep": 200,
    "moves": [
      { "use": "rain", "name": "船砲齊射", "pattern": "line", "n": 4, "radius": 75, "stagger": 0.22, "ap": 2, "cd": 1, "base": 14, "reaction": 1.0, "sound": "sounds/pirate-gun.mp3", "words": ["開砲！", "給我轟！"] },
      { "use": "line", "name": "火槍", "ap": 2, "cd": 0, "range": 620, "length": 620, "width": 34, "base": 15, "reaction": 1.0, "sound": "sounds/pirate-gun.mp3" },
      { "use": "spin", "name": "彎刀橫掃", "ap": 2, "cd": 1, "range": 120, "radius": 130, "base": 14, "reaction": 1.0 },
      { "use": "rain", "name": "全砲門齊射", "p2": true, "pattern": "around", "n": 6, "radius": 75, "spread": 300, "stagger": 0.08, "ap": 3, "cd": 2, "base": 14, "reaction": 1.1, "sound": "sounds/pirate-gun.mp3" },
      { "use": "call", "kind": "pirate", "ap": 2, "max": 2, "line": "上啊！把他們扔進海裡！" }
    ],
    "phase2": { "line": "把所有的砲都推出來！", "ap": 1 }
  },
  "vampire": {
    "help": "瞬間移動到你背後揮披風，打中就吸血回復——不要停在原地，或抓最後一刻閃（完美閃避）；蝙蝠群一隻接一隻撲向你站的地方",
    "keep": 160,
    "moves": [
      { "use": "blink", "name": "披風一甩", "ap": 2, "cd": 1, "behind": 85, "half": 70, "radius": 150, "base": 14, "heal": 0.08, "reaction": 0.9, "words": ["晚安。", "你的血聞起來不錯。"] },
      { "use": "follow", "name": "蝙蝠群", "n": 3, "gap": 0.6, "radius": 75, "ap": 2, "cd": 1, "base": 8, "reaction": 0.9, "sound": "sounds/wolf-bite.mp3" },
      { "use": "call", "kind": "bat", "ap": 2, "max": 2, "line": "孩子們，用餐時間到了" }
    ]
  },
  "regretBig": {
    "help": "每回合先把上一回合的攻擊在原地重播一次（「要是那時候……」）——記住牠上回合打在哪裡，別站回去",
    "keep": 160,
    "replay": { "name": "後悔的重播", "line": "要是那時候……", "base": 11, "reaction": 0.9 },
    "moves": [
      { "use": "spin", "name": "後悔的漩渦", "ap": 2, "cd": 1, "range": 140, "radius": 150, "base": 14, "reaction": 1.1 },
      { "use": "fan", "name": "沒說出口的話", "n": 3, "spread": 36, "length": 620, "width": 44, "ap": 2, "cd": 0, "base": 13, "reaction": 1.0, "words": ["對不起", "我不是故意的", "如果能重來"] },
      { "use": "call", "kind": "selfBlame", "ap": 2, "max": 2, "line": "都是你的錯……" }
    ]
  },
  "longingBig": {
    "help": "把你拉到身邊再爆開（思念的引力）——被拉過去後立刻往外閃；寄不到的信是一排從牠排向你的落點",
    "keep": 260,
    "moves": [
      { "use": "pull", "name": "沉積的回憶", "dist": 160, "radius": 160, "ap": 2, "cd": 1, "range": 520, "base": 14, "reaction": 1.0, "words": ["別走……", "再待一下就好"] },
      { "use": "rain", "name": "寄不到的信", "pattern": "line", "n": 4, "radius": 70, "stagger": 0.18, "ap": 2, "cd": 0, "base": 12, "reaction": 1.0 },
      { "use": "call", "kind": "longing", "ap": 2, "max": 2, "line": "大家都回來了……" }
    ]
  },
  "finalNotice": {
    "help": "蓋章：在你腳下蓋「逾期」章，下次輪到牠時引爆——自己的回合先離開章；章會越蓋越多，場地越來越小",
    "keep": 200,
    "moves": [
      { "use": "stamp", "name": "逾期章", "n": 2, "radius": 100, "ap": 2, "cd": 0, "base": 15, "sound": "sounds/slime-slam.mp3", "words": ["逾期未繳", "最後期限：昨天"] },
      { "use": "line", "name": "催繳單", "ap": 2, "cd": 1, "range": 640, "length": 640, "width": 44, "base": 13, "reaction": 1.0, "sound": "sounds/ilshu-demon.mp3", "words": ["最後通知", "金額：一顆小行星"] },
      { "use": "spin", "name": "滯納金", "ap": 2, "cd": 1, "range": 140, "radius": 150, "base": 14, "reaction": 1.1 },
      { "use": "call", "kind": "anxiety", "ap": 2, "max": 2, "line": "請立即繳納！" }
    ]
  },
  "dodgerBoss": {
    "help": "打了就跑：連續兩次衝撞（每次重新瞄準）、衝完往後跳開；硬幣是散落在你周圍的落點",
    "keep": 260,
    "moves": [
      { "use": "chain", "name": "跳閘衝刺", "n": 2, "back": 160, "ap": 2, "cd": 1, "range": 520, "length": 420, "width": 80, "base": 13, "reaction": 0.9, "words": ["抓得到我嗎？"] },
      { "use": "rain", "name": "彈硬幣", "pattern": "around", "n": 4, "radius": 65, "spread": 240, "stagger": 0.1, "ap": 2, "cd": 0, "base": 12, "reaction": 0.9, "sound": "sounds/coin-toss.mp3" },
      { "use": "call", "kind": "dodger", "ap": 2, "max": 2, "line": "兄弟們，跳閘啦！" }
    ]
  },
  "tourNav": {
    "help": "先報出一條折線路線（三段），再沿著路線一路撞過去——看清楚路線，站到路線外面；導覽廣播是扇形散開的直線",
    "keep": 220,
    "moves": [
      { "use": "route", "name": "重新規劃路線", "n": 3, "width": 90, "ap": 2, "cd": 1, "base": 13, "reaction": 1.3, "words": ["前方五百公尺請左轉", "您已偏離路線，正在重新規劃"] },
      { "use": "fan", "name": "導覽廣播", "n": 4, "spread": 60, "length": 600, "width": 36, "ap": 2, "cd": 0, "base": 12, "reaction": 1.0, "words": ["左手邊是本市最高的大樓", "請勿將手伸出窗外"] },
      { "use": "call", "kind": "rogueDrone", "ap": 2, "max": 2, "line": "導覽無人機，請引導遊客" }
    ]
  },
  "hwJazz": {
    "help": "跟著節奏：落點一拍一拍追著你（一直移動）；刮花的唱片是兩條旋轉的光束，往光束轉的反方向躲",
    "keep": 180,
    "moves": [
      { "use": "follow", "name": "搖擺舞步", "n": 4, "gap": 0.5, "radius": 70, "ap": 2, "cd": 0, "base": 7, "reaction": 0.8 },
      { "use": "rotor", "name": "刮花的唱片", "arms": 2, "steps": 4, "half": 13, "radius": 380, "gap": 0.35, "ap": 2, "cd": 1, "base": 13, "reaction": 0.8 },
      { "use": "call", "kind": "ghostActor", "ap": 2, "max": 2, "line": "樂團，來點節奏！" }
    ]
  },
  "// B 級": "——————————————————",
  "catcherBoss": {
    "help": "吸雲機把你吸過去再橫掃；雲朵炮是一大片落點；捕雲網是穿過你的十字",
    "keep": 220,
    "moves": [
      { "use": "pull", "name": "吸雲機橫掃", "dist": 170, "radius": 170, "ap": 2, "cd": 1, "range": 560, "base": 18, "reaction": 1.0, "sound": "sounds/boss-electric.mp3" },
      { "use": "rain", "name": "雲朵炮", "pattern": "around", "n": 5, "radius": 85, "spread": 300, "stagger": 0.1, "ap": 2, "cd": 1, "base": 18, "reaction": 1.0, "sound": "sounds/pirate-gun.mp3", "words": ["這片海的雲是我的！"] },
      { "use": "cross", "name": "捕雲網", "width": 70, "ap": 2, "cd": 1, "base": 11, "reaction": 1.1, "words": ["放網！"] },
      { "use": "call", "kind": "skyCatcher", "ap": 2, "max": 2, "line": "放網！把他也撈起來！" }
    ]
  },
  "surgeonBoss": {
    "help": "平行的手術線橫跨全場——站在縫隙裡；精準注射是追著你、一下接一下的細小落點",
    "keep": 220,
    "moves": [
      { "use": "lanes", "name": "完美的縫合線", "width": 46, "gap": 120, "ap": 2, "cd": 1, "base": 19, "reaction": 1.1, "words": ["請不要動。", "誤差：零。"] },
      { "use": "follow", "name": "精準到小數點第五位的注射", "n": 3, "gap": 0.45, "radius": 60, "ap": 2, "cd": 1, "base": 11, "reaction": 0.75 },
      { "use": "spin", "name": "手術刀的迴旋", "ap": 2, "cd": 1, "range": 140, "radius": 160, "base": 19, "reaction": 1.0 },
      { "use": "call", "kind": "stitched", "ap": 2, "max": 2, "line": "下一位病人，請進。" }
    ]
  },
  "sporeKing": {
    "help": "噴出孢子雲：留在原地、每次輪到牠就炸一次而且越來越大（最多三團）——別被逼進角落；菌絲鞭是長直線",
    "keep": 220,
    "moves": [
      { "use": "cloud", "name": "孢子雲", "radius": 75, "grow": 25, "maxRadius": 150, "life": 4, "max": 3, "ap": 2, "cd": 0, "base": 16 },
      { "use": "line", "name": "菌絲鞭", "ap": 2, "cd": 1, "range": 600, "length": 600, "width": 50, "base": 20, "reaction": 1.0 },
      { "use": "spin", "name": "孢子爆發", "ap": 2, "cd": 1, "range": 160, "radius": 170, "base": 18, "reaction": 1.1 },
      { "use": "call", "kind": "sporeMole", "ap": 2, "max": 2, "line": "孩子們，把光吃掉" }
    ]
  },
  "instigator": {
    "help": "自己不太出手，指揮場上的趁火打劫者一起衝向你——先清掉小兵，煽動者就沒招了；汽油彈是落點",
    "keep": 320,
    "moves": [
      { "use": "command", "name": "給我上！", "kind": "looter", "length": 440, "width": 70, "max": 4, "ap": 2, "cd": 0, "base": 17, "reaction": 1.1, "words": ["衝啊！", "他們拿走了我們的東西！"] },
      { "use": "rain", "name": "扔汽油彈", "pattern": "around", "n": 3, "radius": 85, "spread": 240, "stagger": 0.15, "ap": 2, "cd": 1, "base": 19, "reaction": 1.0 },
      { "use": "call", "kind": "looter", "ap": 2, "max": 3, "n": 2, "line": "大家一起來！" }
    ]
  },
  "eraCaptain": {
    "help": "全面取締：一條分界線把你那一側整片清掉——跨過分界線；「過去已經過去了」是穿過你的十字",
    "keep": 220,
    "moves": [
      { "use": "half", "name": "全面取締", "margin": 90, "ap": 2, "cd": 1, "base": 21, "reaction": 1.3, "words": ["這一區，全部取締！"] },
      { "use": "cross", "name": "「過去已經過去了」", "width": 70, "ap": 2, "cd": 1, "base": 12, "reaction": 1.1 },
      { "use": "line", "name": "警棍突刺", "dash": true, "ap": 2, "cd": 0, "range": 420, "length": 420, "width": 80, "base": 19, "reaction": 1.0 },
      { "use": "call", "kind": "eraAgent", "ap": 2, "max": 2, "line": "把舊東西都收走！" }
    ]
  },
  "grudgeSpirit": {
    "help": "怨恨之網（文字彈一波一波往四周飛）＋因果的漩渦把你拉過去；紅線是穿過你的十字",
    "keep": 200,
    "moves": [
      { "use": "web", "name": "怨恨之網", "first": 1, "cd": 2, "ap": 3, "kitWeb": true },
      { "use": "pull", "name": "因果的漩渦", "dist": 160, "radius": 170, "ap": 2, "cd": 1, "range": 520, "base": 19, "reaction": 1.0 },
      { "use": "cross", "name": "紅線", "width": 50, "ap": 2, "cd": 1, "base": 12, "reaction": 1.1 },
      { "use": "call", "kind": "grudge", "ap": 2, "max": 2, "line": "一百年了……" }
    ]
  }
});
