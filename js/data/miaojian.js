/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/miaojian.js": "20261231093811" });
// 妙見物語（S；使用者 12/31；liminal space 系列）的數值、文字
//   進逸世奇旅（#RT40217）的時候大約 5% 其實是這裡：入口、剛進來的樣子和逸世奇旅一模一樣（名字也是）
//   直到坐上休旅車、發現車子沒油——名字變成「妙見物語」，天色開始一點一點變暗
//   沿著公路走到旁邊有幾間小屋的大空地找汽油；空地上有兩種呢喃肉塊（不會發出呢喃）
//     A 型：很多眼睛、速度快、攻擊力低（看得到你：躲在小屋後面）
//     B 型：沒有眼睛、殺傷力大、會擬人（平常是一個「人」；聽聲音找你：站著不動最安靜）
//   程式：js/maps/rt40217-mj.js（擲 5%）、js/worlds/rt40217-mj.js（包住逸世奇旅的掛鉤）、js/miaojian.js（肉塊的畫法、戰鬥）
RPG.Data.add("miaojian", {
  "chance": 0.05, "// chance": "進逸世奇旅時其實是妙見物語的機率（測試：localStorage rpg.mjChance = 1）",
  "name": "妙見物語", "code": "#MJ00000", "rank": "S",
  "dark": 420, "// dark": "發現沒油之後，天色從夕陽變成全黑要幾秒（真實時間，打仗的時候也在走）",
  "area": {
    "road": [40, 356, 6900, 70], "shoulder": [1960, 356, 2700, 224], "field": [4600, 430, 2300, 1700],
    "h": 2200,
    "cabins": [[4900, 700], [5600, 620], [6350, 760], [5000, 1350], [5800, 1250], [6450, 1600]],
    "cabin": [220, 160],
    "// ": "road＝公路（往東延伸）、shoulder＝路肩、field＝大空地；cabins＝小屋（左上角），門在南邊正中間"
  },
  "fuel": { "need": 3, "cans": 4, "search": 3, "pour": 2, "carry": 0.7, "snack": 0.35, "snackHeal": 0.2, "// ": "要倒 need 桶；6 間小屋裡有 cans 間藏著汽油桶；搜一間要 search 秒（要站著不動），倒一桶 pour 秒；搬著的時候速度 ×carry；沒油的小屋 snack 機率有零食（回 20%）" },
  "noise": { "move": 300, "carry": 480, "search": 700, "pour": 600, "// ": "聲音（B 型聽得到的距離）：走路 move、搬汽油 carry、搜小屋 search、倒汽油 pour；站著不動＝0" },
  "a": { "n0": 3, "max": 7, "every": 80, "speed": 1.12, "sight": 460, "lose": 5, "// ": "A 型：一開始 n0 隻、每 every 秒多一隻（最多 max）；速度＝玩家的 1.12 倍；看得到 sight 內（被小屋擋住看不到）；跟丟 lose 秒後放棄" },
  "b": { "from": 0.3, "max": 4, "every": 90, "speed": 0.78, "idle": 0.25, "show": 180, "// ": "B 型：天色暗到 from 才出現、每 every 秒多一隻（最多 max）；循著聲音走過去（玩家的 0.78 倍），平常 idle 倍慢慢晃；靠近 show 以內才露出原形" },
  "text": {
    "noFuel": "你轉動鑰匙。引擎咳了兩聲就停了——油表的指針貼在最底下。\n抬頭的時候，夕陽好像比剛才低了一點。",
    "reveal": "便利商店的燈熄了。店員不見了。公路的另一頭，好像有幾間小屋。",
    "carFuel": "休旅車。油表：{n} / {need}。",
    "carPour": "倒進油箱",
    "carGo": "坐上車",
    "carEmpty": "還差 {left} 桶汽油。公路往東走，有一片空地和幾間小屋。",
    "pouring": "你把汽油倒進油箱……",
    "poured": "油表的指針往上跳了一格。（{n} / {need}）",
    "full": "油加滿了。引擎發出很普通、很令人安心的聲音。",
    "searching": "你在小屋裡翻找……（不要走開）",
    "searchStop": "你離開了小屋，沒有找完。",
    "foundCan": "櫃子底下有一桶汽油。很重。",
    "foundSnack": "沒有汽油，只有半包沒過期的餅乾。（生命 +{hp}）",
    "foundNone": "沒有汽油。",
    "searched": "這間已經找過了。",
    "carry": "搬著汽油（走得比較慢，聲音比較大）",
    "aSeen": "很多顆眼睛同時轉向你。",
    "bShow": "那個「人」的臉從中間裂開了。",
    "dusk": ["太陽碰到山頭了。", "天色暗下來了。影子越拉越長。", "只剩下天邊一點點紅色。", "天黑了。"],
    "goal": "找 {need} 桶汽油倒進休旅車（{n} / {need}）",
    "goalDone": "油加滿了，坐上休旅車離開"
  },
  "enemies": {
    "mjA": { "name": "呢喃肉塊・A", "ai": "bossKit", "color": "#e0b8b8", "hp": 300, "atk": 26, "df": 10, "spd": 18, "ap": 4, "r": 26 },
    "mjB": { "name": "呢喃肉塊・B", "ai": "bossKit", "color": "#e0b8b8", "hp": 1100, "atk": 62, "df": 16, "spd": 10, "ap": 3, "r": 36 }
  },
  "kits": {
    "mjA": { "help": "A 型：很多眼睛、速度快、攻擊力低。撲抓（短短的直線衝刺）、亂踢（身邊一圈）", "keep": 70, "moves": [{ "use": "line", "name": "撲抓", "dash": true, "ap": 2, "cd": 0, "range": 520, "length": 480, "width": 60, "base": 14, "reaction": 0.85 }, { "use": "spin", "name": "亂踢", "radius": 100, "ap": 2, "cd": 0, "base": 12, "reaction": 0.9 }] },
    "mjB": { "help": "B 型：沒有眼睛、殺傷力很大。咬合（身邊一大口）、觸手（整排的長條）、撲咬（很長的直線）", "keep": 90, "moves": [{ "use": "spin", "name": "咬合", "radius": 110, "ap": 2, "cd": 0, "base": 46, "reaction": 1.1 }, { "use": "lanes", "name": "觸手", "width": 60, "gap": 140, "ap": 2, "cd": 1, "base": 30, "reaction": 1.05 }, { "use": "line", "name": "撲咬", "dash": true, "ap": 3, "cd": 1, "range": 800, "length": 760, "width": 90, "base": 40, "reaction": 1.0 }] }
  },
  "groups": {
    "mjA": { "name": "多眼的肉塊追上來了", "xp": 420, "list": [["mjA", 520, 170], ["mjA", 760, 170]] },
    "mjB": { "name": "那不是人", "xp": 900, "list": [["mjB", 640, 160]] },
    "mjBA": { "name": "天黑之後", "xp": 1300, "list": [["mjB", 640, 150], ["mjA", 420, 220], ["mjA", 860, 220]] }
  },
  "drops": { "mjA": [{ "item": "mjEye", "chance": 0.5 }], "mjB": [{ "item": "mjTooth", "chance": 0.7 }] }
});
