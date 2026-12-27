/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/lq98741.js": "20261228031203" });
// #LQ98741 碎水（過渡時空・liminal space；使用者 12/28）的資料：數值、文字。程式在 js/lq98741.js（敵人、戰鬥、畫法）、js/maps/lq98741.js、js/worlds/lq98741.js
RPG.Data.add("lq98741", {
  "// note": "使用者 12/28：規律整齊擺著大量浴缸的 liminal space。數值、場景文字是 Claude 定的（暫定）",
  "pool": { "heal": 0.04, "every": 0.6, "// heal": "泡在水池裡：每 every 秒回復最大生命的 heal" },
  "coins": { "tubs": 5, "gold": [8, 26] },
  "drops": { "n": 14, "r": 22, "speed": 46, "respawn": 6, "stain": 9, "// stain": "大水珠沿路留下的水漬幾秒後乾掉" },
  "sinkAt": 20,
  "// sinkAt": "撞散幾顆大水珠之後，黑色浴缸會把你拖進「一攤死水」",
  "dead": { "hurt": 0.05, "every": 0.8, "puddles": 26, "group": 5, "better": ["A", "S", "SS", "SSS"],
    "// dead": "一攤死水：踩到黑水每 every 秒扣最大生命的 hurt；一場戰鬥最多 group 隻溺亡者；出口通往 better 等級的時空" },
  "enemy": {
    "lqDrowned": { "name": "溺亡者", "hp": 96, "atk": 19, "df": 3, "spd": 7, "ap": 3, "r": 30, "color": "#2a2a30",
      "ram": { "ap": 1, "length": 120, "width": 66, "base": 10, "reaction": 0.95 },
      "slam": { "ap": 2, "range": 560, "radius": 105, "base": 15, "cooldown": 1 },
      "drops": [{ "item": "lqHair", "chance": 0.5 }] }
  },
  "xpEach": 10, "goldEach": [1, 3],
  "text": {
    "arrive": "到處都是浴缸。一模一樣的浴缸，一排一排，一直排到看不見的地方。",
    "coin": "浴缸底下沉著幾枚硬幣",
    "empty": "只是一缸冷掉的水",
    "pool": "泡進水池裡，身體慢慢暖起來了",
    "black": "一個黑色的浴缸。水黑得看不見底。",
    "blackGo": "把手伸進黑色的水裡——",
    "gurgle": "身後的浴缸傳來咕嘟咕嘟的聲音……",
    "sink": "黑色的水抓住了你的腳踝，把你往下拉——",
    "deadArrive": "結構一模一樣。可是燈光不對，水也不對。",
    "deadTub": "浴缸裡的水是黑的。手不想伸進去。",
    "deadHurt": "黑水滲進鞋子裡，冷得發痛",
    "deadNeed": "黑色的浴缸紋絲不動。還有 {n} 個溺亡者在這裡遊蕩。",
    "deadOpen": "最後一個溺亡者沉下去了。黑色浴缸的水，第一次起了漣漪。",
    "deadGo": "沉進黑色的浴缸——"
  }
});
