/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/tide.js": "20270102133251" });
// #MT29530 退潮後的城市（S；使用者 12/29～12/30）的數值、文字。程式：js/maps/mt29530.js（城市每一場都不一樣）、js/worlds/mt29530.js（玩法）、js/tide.js（戰鬥）
//   月亮信徒：透過儀式改變月相，月相改變水位，不同水位能到不同地方（有些地塊跟著水面漂浮）
//   信徒獨佔滿月——教堂還在的時候，月亮過一陣子就會被他們的禱告拉回滿月；所以要先打倒教堂
//   正規化＝打倒教堂＋找到折衷的月相（每一場的城市結構不同，折衷的月相也不同）
RPG.Data.add("tide", {
  "// phases": "月相：water＝水位（高度比它低的地塊會被淹）。順序＝新月到滿月",
  "phases": [
    { "id": "new", "name": "新月", "water": 4, "glyph": "●" },
    { "id": "crescent", "name": "眉月", "water": 3, "glyph": "☾" },
    { "id": "quarter", "name": "上弦月", "water": 2, "glyph": "◐" },
    { "id": "gibbous", "name": "盈凸月", "water": 1, "glyph": "◔" },
    { "id": "full", "name": "滿月", "water": 0, "glyph": "○" }
  ],
  "grid": { "cols": 20, "rows": 15, "cell": 200, "// ": "城市是 cols×rows 格、每格 cell；高度 0～4（4＝鐘樓頂，新月也不會淹）；−1＝教堂外圍的深溝（永遠是水，只有木筏過得去）。使用者 1/2：地圖大一點（原本 14×11）" },
  "tide": { "speed": 0.45, "// ": "漲潮、退潮的速度（每秒幾層）：水位慢慢漲退，淹到的格子跟著水面走（使用者 1/2：漲潮退潮要有動畫）" },
  "revert": { "sec": 90, "warn": 15, "// ": "教堂還在的時候：改成別的月相之後 sec 秒，信徒的禱告會把月亮拉回滿月（最後 warn 秒會警告）" },
  "wash": { "hp": 0.05, "// ": "站的地方被淹掉：被沖到最近的乾地，扣最大生命 5%（最少留 1）" },
  "ritual": { "n": 4, "// ": "儀式：照順序點亮 n 盞月燈（順序顯示在祭壇上）" },
  "text": {
    "intro": "潮水退去的聲音，像有人在很遠的地方吸氣。被海水泡得發白的街道從浪底下浮起來——屋頂、拱橋、掛滿貝殼的窗。戴著白面紗的人們從高處走下來，額頭上畫著月相。他們對著天上那輪又大又圓的月亮跪下：「是月亮讓出了路。」",
    "altar": "{phase}的祭壇。石台上刻著月亮的形狀，四周的月燈等著被點亮。",
    "altarFull": "滿月的祭壇在教堂裡——信徒們圍著它，不讓任何人靠近。",
    "altarDone": "月亮慢慢轉向了{phase}。潮水{dir}了。",
    "already": "現在已經是{phase}了。",
    "ritualBad": "月燈一盞一盞熄滅了。順序錯了。",
    "revertWarn": "教堂傳來低沉的祈禱聲……月亮開始往滿月轉回去了（{sec} 秒）。",
    "revert": "信徒們的禱告把月亮拉回了滿月。潮水退得乾乾淨淨。",
    "wash": "潮水漫過你站的地方，把你沖到了別處。（生命 −{hp}）",
    "stranded": "四周都是水，哪裡也去不了——潮水把你沖回了鐘樓。",
    "churchLocked": "教堂的門關著。裡面傳來幾百個人一起禱告的聲音。",
    "churchWarn": "教堂在月光底下動了起來。尖塔彎下身子，彩繪玻璃上的月亮一起轉過來看著你；大門像一張嘴，慢慢張開。整座城的信徒都在唱：「月亮是我們的。」",
    "churchWon": "教堂的尖塔斷成了兩截，倒進退潮後的泥灘裡。信徒們的面紗一片一片被風吹走——面紗底下，是一張張長著鱗片和鰓的臉。他們看著你，沒有生氣，也沒有哭。只是問：「那月亮……現在是誰的？」",
    "fixAsk": "就讓月亮停在{phase}嗎？",
    "fixHouse": "有 {n} 戶人家的窗被海淹沒了。信徒們還活不下去——這不是折衷。",
    "fixShrine": "有 {n} 座海的祭壇還露在外面，海還在哭——這不是折衷。",
    "fixBoth": "有 {h} 戶人家被淹、{s} 座海的祭壇還露在外面——這不是折衷。",
    "fixNeedChurch": "信徒的禱告還在。只要教堂還在，月亮就停不下來。",
    "fixOk": "月亮停在了{phase}。潮水停在半路：信徒們的窗還亮著，海的祭壇沉在水底，安安靜靜的。城和海都睡著了。",
    "goal": "改變月相走遍城市，打倒教堂，找到折衷的月相（信徒的家都不淹、海的祭壇都沉在水裡）",
    "goalWon": "月亮停在了折衷的月相",
    "hudHouse": "淹掉的家",
    "hudShrine": "露出的海祭壇"
  },
  "npcs": {
    "veil": { "name": "戴面紗的信徒", "lines": ["滿月的時候，路最長。月亮最愛我們的時候。", "其他的月相？那是月亮在生氣。我們會用禱告讓她回心轉意。"] },
    "child": { "name": "額頭畫著新月的孩子", "lines": ["媽媽說，海以前也住在這裡。", "海的祭壇露出來的時候，晚上會聽到哭聲。……媽媽叫我不要聽。"] },
    "keeper": { "name": "看潮的老人", "lines": ["我看潮看了一輩子。窗戶亮著的，是人住的家；長滿珊瑚的石台，是海的祭壇。", "月亮轉得越圓，水就退得越遠——家都露出來了，可是海的祭壇也露出來了。轉得越缺，海是安心了，家就一戶一戶沉下去。", "要讓兩邊都活，就得找到剛剛好的那個月相。每一年的城，長得都不一樣啊。"] }
  },
  "enemies": {
    "mtVeiled": { "name": "月之信徒", "ai": "bossKit", "color": "#e8e8f0", "hp": 200, "atk": 24, "df": 8, "spd": 13, "ap": 3, "r": 23 },
    "mtFish": { "name": "半魚信徒", "ai": "bossKit", "color": "#4a7a8a", "hp": 240, "atk": 28, "df": 9, "spd": 15, "ap": 3, "r": 24 },
    "mtShell": { "name": "貝殼守衛", "ai": "bossKit", "color": "#d8c0a8", "hp": 300, "atk": 22, "df": 16, "spd": 10, "ap": 3, "r": 26 },
    "mtChurch": { "name": "月之教堂", "ai": "bossKit", "color": "#c8d0e8", "hp": 5200, "atk": 40, "df": 14, "spd": 12, "ap": 6, "r": 64, "bigBar": true, "moveCost": 99, "// ": "moveCost 99＝不會移動（教堂）" }
  },
  "kits": {
    "mtVeiled": { "help": "月之信徒：月光（一下一下跟著你落下）、潮聲（整排的平行長條）。被打到一半，面紗底下會露出鱗片和鰓", "keep": 320, "moves": [{ "use": "follow", "name": "月光", "n": 3, "gap": 0.45, "radius": 70, "ap": 2, "cd": 0, "base": 12, "reaction": 0.85 }, { "use": "lanes", "name": "潮聲", "width": 46, "gap": 130, "ap": 2, "cd": 2, "base": 14, "reaction": 1.0 }] },
    "mtFish": { "help": "半魚信徒：撲擊（長直線衝刺）、甩尾（身邊一圈）", "keep": 90, "moves": [{ "use": "line", "name": "撲擊", "dash": true, "ap": 2, "cd": 0, "range": 620, "length": 500, "width": 70, "base": 24, "reaction": 0.95 }, { "use": "spin", "name": "甩尾", "radius": 130, "ap": 2, "cd": 1, "base": 18, "reaction": 1.0 }] },
    "mtShell": { "help": "貝殼守衛：貝殼雨（一片落點）、閉殼（身邊一圈）", "keep": 180, "moves": [{ "use": "rain", "name": "貝殼雨", "pattern": "around", "n": 5, "radius": 70, "spread": 240, "stagger": 0.12, "ap": 2, "cd": 1, "base": 16, "reaction": 1.05 }, { "use": "spin", "name": "閉殼", "radius": 120, "ap": 2, "cd": 0, "base": 15, "reaction": 1.0 }] },
    "mtChurch": {
      "help": "月之教堂：不會移動。月相每回合轉一格——滿月時地基露出來（受到的傷害 ×1.5），新月時沉進水裡（受到的傷害 ×0.5），水位越高場地上能站的地方越少。彩繪玻璃碎片（彈幕）、鐘聲（一圈一圈的聲波）、月光柱（一排長條）、大門（咬住身邊）、叫信徒",
      "keep": 0,
      "moves": [
        { "use": "barrage", "name": "彩繪玻璃", "pattern": "fan", "kind": "mtGlass", "n": 7, "waves": 3, "spread": 70, "interval": 0.4, "speed": 250, "r": 10, "base": 13, "ap": 2, "cd": 0 },
        { "use": "barrage", "name": "鐘聲", "pattern": "ring", "kind": "mtBell", "n": 18, "waves": 3, "twist": 10, "interval": 0.55, "speed": 210, "r": 11, "base": 13, "ap": 2, "cd": 1 },
        { "use": "lanes", "name": "月光柱", "width": 70, "gap": 150, "ap": 2, "cd": 1, "base": 20, "reaction": 1.05 },
        { "use": "spin", "name": "大門", "radius": 200, "ap": 2, "cd": 1, "base": 26, "reaction": 1.1 },
        { "use": "call", "kind": "mtVeiled", "ap": 2, "max": 2, "n": 2, "line": "月亮是我們的！" },
        { "use": "barrage", "name": "月蝕", "p2": true, "pattern": "spiral", "kind": "mtGlass", "arms": 5, "ticks": 14, "step": 15, "interval": 0.15, "speed": 230, "r": 10, "base": 12, "ap": 2, "cd": 1 },
        { "use": "barrage", "name": "潮汐之環", "p2": true, "pattern": "bloom", "kind": "mtBell", "n": 14, "bloomR": 160, "speed": 240, "r": 10, "base": 12, "ap": 2, "cd": 1 },
        { "use": "rain", "name": "落月", "p2": true, "pattern": "around", "n": 8, "radius": 90, "spread": 320, "stagger": 0.1, "ap": 2, "cd": 2, "base": 22, "reaction": 1.1 }
      ],
      "phase2": { "line": "月亮……是我們的……", "say": "教堂的尖塔裂開了，彩繪玻璃一片一片碎進水裡。地基底下傳來像心跳一樣的聲音。", "name": "月之教堂・裂開的地基", "banner": "裂開的地基", "heal": 0.1, "ap": 1 }
    }
  },
  "groups": {
    "mtVeils": { "name": "月之信徒", "xp": 440, "list": [["mtVeiled", 480, 140], ["mtVeiled", 800, 140], ["mtFish", 640, 230]] },
    "mtFishes": { "name": "半魚信徒", "xp": 460, "list": [["mtFish", 440, 170], ["mtFish", 840, 170], ["mtVeiled", 640, 110]] },
    "mtShells": { "name": "貝殼守衛", "xp": 480, "list": [["mtShell", 520, 160], ["mtShell", 760, 160], ["mtVeiled", 640, 100]] },
    "mtChurch": { "name": "退潮後的城市——月之教堂", "xp": 4800, "boss": true, "list": [["mtChurch", 640, 150]] }
  },
  "drops": { "mtVeiled": [{ "item": "mtScale", "chance": 0.4 }], "mtFish": [{ "item": "mtScale", "chance": 0.5 }], "mtShell": [{ "item": "mtScale", "chance": 0.4 }] },
  "loot": ["mtMoonVeil"]
});
