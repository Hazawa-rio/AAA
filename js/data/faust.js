/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/faust.js": "20261231214332" });
// #SP10101 浮士德機關屋（S；使用者 12/31 整改）的數值、文字
//   蒸氣朋克風的大型工廠：自動鎮守的制動人偶；生產永動的特化機型「天型」（永動的軍團）
//   委託 SP10101-11「梅菲斯特」（歌德）：帶著核心做臨界測試（打天型軍團）→ 充能爐充能到臨界 → 裝上梅菲斯特 → Boss
//   永動的台詞是使用者寫的（原文）；歌德、工廠裡的文字是 Claude 寫的（NPC）
//   程式：js/maps/sp10101.js、js/worlds/sp10101.js（探索）、js/faust.js（造型、梅菲斯特的 AI、戰鬥場地）
RPG.Data.add("faust", {
  "test": { "need": 3, "// ": "臨界測試：帶著核心打贏幾場天型軍團" },
  "charge": { "need": 8, "green": [82, 95], "rate": 0.95, "surge": [6, 13], "surgeChance": 0.09, "vent": 15, "hurt": 0.15, "// ": "充能：指針在綠區（82～95%）累積 need 秒＝臨界；每 0.1 秒漲 rate，偶爾湧上 surge；洩壓閥 −vent；超過 100%＝過載（生命 −15%，掉回 55%）" },
  "text": {
    "arrive": "整座機關屋是一間看不到天花板的工廠。輸送帶上一排排橘色的骨架，正被裝上藍色的核心——每一具都長得一模一樣。",
    "coreFollow": "梅菲斯特的核心（臨界測試中）",
    "testWin": "核心記下了和天型交戰的數據。（臨界測試 {n} / {need}）",
    "testDone": "臨界測試完成！核心的光變得很不穩定——帶去北邊的充能爐。",
    "chargeTitle": "充能爐",
    "chargeText": "把核心插進充能爐。指針往上爬——讓它停在綠色的區域，太低充不滿，衝過紅線就會過載。",
    "chargeVent": "打開洩壓閥",
    "chargeStop": "先拔出來",
    "chargeOver": "過載了！蒸氣從爐口炸出來。（生命 −{hp}）",
    "chargeDone": "核心進入臨界狀態。整座工廠的燈閃了一下。帶去西北邊的機庫，裝上梅菲斯特。",
    "installTitle": "梅菲斯特",
    "install": "把臨界狀態的核心裝進梅菲斯特的胸口。六片翅膀一片一片張開——",
    "installBtn": "裝上核心",
    "frame": "一具橘色和黃色的高大機體，吊在機庫中央，六片翅膀收在背後。胸口空著一個核心的位置。",
    "frameNo": "胸口空著一個核心的位置。歌德說，要先做完臨界測試、充能到臨界，才能裝上去。",
    "reactor": "充能爐。爐心的藍光一明一暗，像在呼吸。",
    "reactorNo": "充能爐。現在還用不到。",
    "line": "產線上的天型骨架一具接一具被吊走。牆上的告示：「本廠僅受託生產天型。其餘機型，恕不代工。」",
    "patent": "一面牆的專利證書，每一張上面都蓋著同一個紅色的印章：「撤銷」。"
  },
  "yongdong": {
    "// ": "使用者 12/31 給的原文；對話框是財團永的特效（三個大小不一、相嵌的齒輪轉一段時間後，中軸冒出藍色、彼此相連）",
    "connect": "判斷為獨特的設計，存在作為特化行動機體的可能性，正在連接。",
    "split": "@%^ %1你斷開了意識連接，只保留了一束，意料之外的結果，開始實驗。",
    "defeat": "真是了不起，破壞我的思維網帶來了靈光一現的效果，歌德，我本想提拔你，然而，只要繼續保留你的反抗心，你有0.2%的機率帶來某個驚喜，我很期待你接下來的表現。",
    "hoffman": "老頑童，你的叛逆心態，我也一直等待你的驚喜。"
  },
  "enemies": {
    "fsTenkei": { "name": "天型", "ai": "bossKit", "color": "#e8862a", "hp": 320, "atk": 40, "df": 14, "spd": 18, "ap": 4, "r": 26, "fly": true },
    "fsDoll": { "name": "制動人偶", "ai": "bossKit", "color": "#b8862a", "hp": 760, "atk": 46, "df": 24, "spd": 10, "ap": 3, "r": 30 },
    "fsMeph": { "name": "梅菲斯特", "ai": "mephisto", "color": "#e8862a", "hp": 9600, "atk": 54, "df": 18, "spd": 16, "ap": 5, "r": 56, "fly": true, "immovable": true, "bigBar": true }
  },
  "kits": {
    "fsTenkei": { "help": "天型（永動的特化機型）：會飛。脈衝（瞄準你的扇形彈幕）、突進（直線衝刺）", "keep": 260, "moves": [{ "use": "barrage", "name": "脈衝", "pattern": "fan", "kind": "fsSpark", "n": 4, "waves": 2, "spread": 40, "interval": 0.4, "speed": 270, "r": 9, "base": 14, "ap": 2, "cd": 0 }, { "use": "line", "name": "突進", "dash": true, "ap": 2, "cd": 1, "range": 640, "length": 600, "width": 70, "base": 26, "reaction": 0.85 }] },
    "fsDoll": { "help": "制動人偶（自動鎮守）：煞車（身邊一圈）、鎖定（很長的直線）", "keep": 100, "moves": [{ "use": "spin", "name": "煞車", "radius": 110, "ap": 2, "cd": 0, "base": 32, "reaction": 1.0 }, { "use": "line", "name": "鎖定", "ap": 2, "cd": 1, "range": 760, "length": 740, "width": 60, "base": 28, "reaction": 1.0 }] }
  },
  "meph": {
    "// ": "梅菲斯特的招式（使用者 12/31）：隨機直線俯衝（有預覽，穿出地圖、從某個地方再穿回來）、長槍揮砍和穿刺（核心會充能長槍）、核心脈衝（掃射的雷射、三顆脈衝球）、大招超臨界爆發",
    "dive": { "ap": 2, "width": 120, "reaction": 1.0, "back": 0.9, "base": 38 },
    "spear": { "ap": 2, "near": 280, "slashR": 240, "slashHalf": 1.05, "thrustL": 560, "thrustW": 80, "reaction": 0.9, "base": 34, "charged": 1.6 },
    "charge": { "ap": 1, "uses": 2 },
    "laser": { "ap": 2, "n": 7, "step": 0.26, "width": 46, "length": 1500, "reaction": 0.75, "stagger": 0.16, "base": 22 },
    "orbs": { "ap": 3, "cd": 2, "dur": 3.4, "tick": 0.16, "turn": 0.42, "speed": 210, "r": 9, "base": 12, "spread": 300 },
    "ult": { "ap": 3, "cd": 3, "rings": [[130, 6], [250, 10], [370, 14]], "expand": 2.4, "reaction": 1.5, "ball": 26, "chainW": 22, "base": 44 },
    "// ult": "使用者 12/31：超臨界爆發不用等到血量降低（第 2 回合起，每 3 回合一次）",
    "p2": { "at": 0.5, "ap": 1, "line": "梅菲斯特身上的那一束意識醒過來了。", "name": "梅菲斯特・永動的一束意識" }
  },
  "groups": {
    "fsTenkei": { "name": "天型軍團", "xp": 900, "list": [["fsTenkei", 480, 170], ["fsTenkei", 640, 130], ["fsTenkei", 800, 170]] },
    "fsDoll": { "name": "制動人偶", "xp": 820, "list": [["fsDoll", 560, 160], ["fsDoll", 720, 160]] },
    "mephisto": { "name": "梅菲斯特", "xp": 9000, "boss": true, "list": [["fsMeph", 640, 250]] }
  },
  "drops": { "fsTenkei": [{ "item": "fsCore", "chance": 0.35 }], "fsDoll": [{ "item": "fsGear", "chance": 0.5 }] }
});
