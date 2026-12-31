/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/mall.js": "20270101011917" });
// #SH23590 打烊後的商場（A，但比同級難；使用者 12/30：liminal space、高難險境、逃脫為主）的數值、文字
//   程式：js/maps/sh23590.js、js/worlds/sh23590.js（探索）、js/mall.js（戰鬥）
//   孤立無援（多人也會被打散）、沒有營地；不能堵門，只能藏（賭不會被檢查到）；店員＝只會走直線、原地轉向的機器人；被抓到很難打，能撤退就撤退
//   物資壓力小：現成的食物到處都有；清醒度一直掉，歸零＝死；找到真正的出口走出去＝正規化
RPG.Data.add("mall", {
  "chunk": 10, "cell": 100, "size": 16000, "exitDist": [5000, 6500],
  "sanity": { "max": 100, "drain": 5, "sweepDrain": 2, "drink": 25, "// ": "清醒度：每 drain 秒 −1（清場時每 sweepDrain 秒 −1）；飲料 +drink；歸零＝死" },
  "food": { "heal": 0.3, "// ": "現成的食物：回最大生命的 30%" },
  "coin": { "min": 4, "max": 14, "// ": "地上撿得到的錢（一塊大約一半的機率有 1～2 枚）" },
  "vend": {
    "// ": "販賣機（使用者 12/30：要投幣）：每台照 seed 決定賣哪些（chance），n＝那台有幾個；treasure＝寶物（直接放進寶物欄）",
    "items": [
      { "id": "slCoffee", "name": "罐裝咖啡", "label": "咖", "color": "#6a4a2a", "price": 18, "n": 3, "chance": 1, "desc": "回清醒度（放進行囊，在商場裡喝）" },
      { "id": "slEnergy", "name": "極限電流", "label": "電", "color": "#3ac8e8", "price": 30, "n": 2, "chance": 0.6, "desc": "45 秒內跑得比較快（放進行囊）" },
      { "id": "slWater", "name": "高級礦泉水", "label": "水", "color": "#a8d8f0", "price": 160, "n": 1, "chance": 0.15, "treasure": true, "desc": "寶物" },
      { "id": "slCocktail", "name": "一份調酒（不如桑恩）", "label": "酒", "color": "#e85a8a", "price": 220, "n": 1, "chance": 0.08, "treasure": true, "desc": "寶物" }
    ],
    "hello": "（螢幕亮著：「歡迎光臨」。投幣口旁邊貼著「本機不找零」。）",
    "got": "喀咚。{name}掉了下來。",
    "gotTreasure": "喀咚。{name}掉了下來——你把它收好了。",
    "sold": "（那一格的燈熄了：售完。）",
    "poor": "（錢不夠。投幣口把硬幣吐了出來。）",
    "full": "（行囊滿了，拿不下。販賣機把錢吐了回來。）",
    "fail": "（拿不下。）",
    "empty": "（什麼都沒有賣。）"
  },
  "marks": {
    "// ": "刻印擺在哪裡（只擺現在這個角色拿得到的那一個）：chance＝每一塊符合的地方擺出來的機率；撿起來再照 js/data/engravings.js 的 sources 擲一次",
    "slPizza": { "variant": "pizza", "chance": 0.18, "where": "美食區" },
    "slSpatula": { "variant": "spatula", "chance": 0.3, "where": "展示間的廚房" },
    "slChips": { "variant": "chips", "chance": 0.12, "where": "倉儲貨架、收銀台" },
    "slCart": { "variant": "cart", "chance": 0.25, "where": "收銀台旁邊" }
  },
  "sweep": { "first": 150, "every": 180, "min": 90, "step": 15, "dur": 40, "warn": 8, "// ": "清場：第一次 first 秒後，之後每 every 秒（每次縮短 step，最短 min），一次 dur 秒；warn 秒前廣播" },
  "staff": { "n": 6, "sweepN": 10, "speed": 70, "sweepSpeed": 115, "sight": 380, "sweepSight": 540, "fov": 0.36, "turn": 0.7, "near": 500, "far": 2600, "// ": "店員（機器人）：附近維持 n 個（清場 sweepN 個）；速度；視線長度、半角（弧度）；原地轉向要 turn 秒" },
  "stalk": { "noise": { "walk": 220, "sneak": 40 }, "think": { "aware": 0.7, "memory": 0.8, "search": 5, "searchR": 200 }, "// ": "共用追逐系統（js/stalk.js）在商場的數值（使用者 12/31：深入逃脫）：店員聽得到你一般走路的腳步聲（220 內，小步走 40）、空罐落地的聲音，會走過去看；看到你要 0.7 秒才反應（越近越快）；跟丟之後在最後看到的地方附近搜索 5 秒。躲進去的時候被店員看到＝牠會走過來把你拉出來。喝完罐裝咖啡會留下空罐" },
  "mannequin": { "speed": 95, "range": 1500, "hurt": 0.12, "sanity": 15, "// ": "假人：你看不到它（不在畫面裡）的時候才會動；碰到＝生命 −12%、清醒度 −15，然後它消失" },
  "hide": {
    "// ": "藏身處：被檢查的機率（越好躲進去的地方越容易被翻）；剛被翻過的附近（near 以內）這次 ×recent",
    "kinds": {
      "wardrobe": { "name": "衣櫃", "check": 0.45 },
      "bed": { "name": "床底", "check": 0.3 },
      "counter": { "name": "收銀台下面", "check": 0.35 },
      "boxes": { "name": "紙箱堆", "check": 0.2 },
      "window": { "name": "櫥窗後面", "check": 0.15 }
    },
    "near": 700, "recent": 0.4
  },
  "retreat": { "min": 0.35, "max": 0.95, "near": 100, "far": 520, "// ": "撤退成功率（比一般小怪戰高：能撤退就撤退）" },
  "clue": { "broadcastEvery": [45, 70], "broadcastTrue": 0.6, "greenSign": 0.06, "note": 0.25 },
  "dirs": ["東", "東南", "南", "西南", "西", "西北", "北", "東北"],
  "text": {
    "intro": "燈只剩下一半還亮著。背景音樂還在放，手扶梯空轉，購物車停在走道正中間。四周一個人也沒有——而你不記得自己是怎麼走進來的。遠遠的貨架之間，有什麼東西轉了一個直角，又繼續往前走。",
    "introNet": "（你們走進來的時候明明在一起——一轉身，其他人都不見了。）",
    "sweepWarn": "叮咚——「各位顧客您好，本店已經打烊。清場作業即將開始，請尚未離開的顧客……」",
    "sweepOn": "燈一區一區地熄滅了。遠處傳來整齊的、輪子滾過地板的聲音。清場開始。",
    "sweepOff": "燈一盞一盞亮回來。背景音樂又開始放了，好像什麼事都沒發生過。",
    "found": "「找到了。」{spot}的門被拉開——一張沒有臉的臉，正對著你。",
    "safe": "腳步聲在{spot}外面停了一下……又走遠了。",
    "hideIn": "你躲進了{spot}。（被檢查的機率：{p}%）",
    "hideOut": "你從{spot}出來了。",
    "seen": "店員停了下來，原地轉向你。",
    "food": "你吃了{name}。（生命 +{hp}）",
    "drink": "你喝了{name}。（清醒度 +{s}）",
    "canLeft": "（剩下一個空罐。丟出去可以把店員引開。）",
    "coin": "撿到 {n} 金幣。",
    "markGot": "你撿起了「{name}」。——得到刻印「{name}」。",
    "markMiss": "你撿起了「{name}」……仔細一看，只是個普通的東西。",
    "empty": "已經空了。",
    "mannequin": "你一轉頭，假人就在你身後。它的手指碰到了你的脖子。（生命 −{hp}、清醒度 −{s}）",
    "exit": "「員工專用」的門後面，是一條很普通的走廊。走廊盡頭，有風吹進來——是外面的風。",
    "exitAsk": "要從這裡出去嗎？",
    "exitDone": "門在你身後關上了。……背景音樂停了。",
    "dead": "你倒在兩排貨架之間。背景音樂還在放，購物車還停在原地。過了一會兒，輪子滾過地板的聲音停在你旁邊。",
    "deadSanity": "你忘了自己要去哪裡。忘了自己為什麼在這裡。你在展示間的沙發上坐下來，看著假人們，覺得很安心。",
    "goal": "找到真正的出口，離開這間店（廣播會說謊；綠色的緊急出口標示……？）",
    "goalWon": "逃出去了",
    "mini": "樓層圖：無法使用"
  },
  "broadcasts": {
    "true": ["「親愛的顧客，出口在本店的{dir}側。」", "「請往{dir}方向前進，感謝您的光臨。」", "「{dir}側的員工通道……今天沒有上鎖。」"],
    "false": ["「親愛的顧客，出口在本店的{dir}側。」", "「請往{dir}方向前進，感謝您的光臨。」", "「{dir}側的員工通道……今天沒有上鎖。」"],
    "other": ["「本週特價：沙發組八折。」", "「請小心腳步，地板剛打過蠟。」", "「走失的孩子請到服務台。……服務台在哪裡？」", "「感謝您的耐心等候。」"]
  },
  "notes": [
    { "t": "廣播會說謊。可是不是每一次。", "kind": "收據背面" },
    { "t": "綠色的緊急出口標示不會騙人。其他的指標都是亂指的。", "kind": "價目牌背面" },
    { "t": "店員只會走直線、轉直角。站在牠們的側面就看不到你。", "kind": "收據背面" },
    { "t": "衣櫃最好躲，所以牠們最常翻衣櫃。", "kind": "便利貼" },
    { "t": "櫥窗後面很難擠進去。可是牠們幾乎不看那裡。", "kind": "價目牌背面" },
    { "t": "不要背對假人。不要。", "kind": "收據背面" },
    { "t": "出口一定在南邊。我很確定。", "kind": "便利貼", "lie": true },
    { "t": "跟著音樂走，音樂會帶你出去。", "kind": "便利貼", "lie": true },
    { "t": "被翻過的衣櫃門會開著。那附近，下一次比較不會再翻。", "kind": "收據背面" },
    { "t": "我在這裡第 3 天了。食物不缺。缺的是……我忘了。", "kind": "價目牌背面" }
  ],
  "foods": ["展示用的蛋糕（是真的）", "美食區的肉丸", "冷藏櫃的三明治", "試吃的熱狗", "整盒的餅乾", "沒拆的泡麵", "麵包"],
  "drinks": ["販賣機的咖啡", "瓶裝水", "果汁", "汽水"],
  "enemies": {
    "slStaff": { "name": "店員", "ai": "bossKit", "color": "#d8d8e0", "hp": 420, "atk": 34, "df": 16, "spd": 12, "ap": 3, "r": 26 },
    "slManager": { "name": "店長", "ai": "bossKit", "color": "#c8c8d8", "hp": 720, "atk": 38, "df": 18, "spd": 11, "ap": 4, "r": 30 }
  },
  "kits": {
    "slStaff": { "help": "店員（機器人）：只走直線、原地轉向——直線衝撞（很長的直線）、掃描（整排的平行長條）、整理貨架（身邊一圈）。很難打，能撤退就撤退", "keep": 200, "moves": [{ "use": "line", "name": "直線衝撞", "dash": true, "ap": 2, "cd": 0, "range": 900, "length": 900, "width": 80, "base": 26, "reaction": 0.9 }, { "use": "lanes", "name": "掃描", "width": 50, "gap": 130, "ap": 2, "cd": 1, "base": 18, "reaction": 1.0 }, { "use": "spin", "name": "整理貨架", "radius": 110, "ap": 2, "cd": 1, "base": 22, "reaction": 1.0 }] },
    "slManager": { "help": "店長：清場廣播（一片落點）、直線衝撞、叫店員", "keep": 260, "moves": [{ "use": "rain", "name": "清場廣播", "pattern": "around", "n": 6, "radius": 80, "spread": 260, "stagger": 0.12, "ap": 2, "cd": 0, "base": 22, "reaction": 1.05 }, { "use": "line", "name": "直線衝撞", "dash": true, "ap": 2, "cd": 1, "range": 900, "length": 900, "width": 90, "base": 30, "reaction": 0.95 }, { "use": "call", "kind": "slStaff", "ap": 2, "max": 2, "n": 1, "line": "「請協助清場。」" }] }
  },
  "groups": {
    "slStaff": { "name": "被店員發現了", "xp": 520, "list": [["slStaff", 520, 170], ["slStaff", 760, 170]] },
    "slSweep": { "name": "清場中被翻出來", "xp": 700, "list": [["slStaff", 440, 170], ["slManager", 640, 130], ["slStaff", 840, 170]] }
  },
  "drops": { "slStaff": [{ "item": "slTag", "chance": 0.4 }], "slManager": [{ "item": "slTag", "chance": 0.7 }, { "item": "slKeys", "chance": 0.5 }] },
  "risk": { "time": 30, "timeCap": 20, "sweep": 4, "sweepOpen": 3, "shake": 1, "fled": 1, "win": { "slStaff": 3, "slSweep": 6 }, "// ": "險境值（使用者 1/1：高風險時空要有高報酬）：每撐 time 秒 +1（最多 timeCap）、撐過一次清場 +sweep（沒躲、在外面撐過再 +sweepOpen）、甩開一個在追你的店員 +shake、撤退成功 +fled、打贏 +win" },
  "escape": { "coins": 250, "xp": 500, "license": 600, "per": { "coins": 45, "xp": 90, "license": 70 }, "cap": 80, "// ": "逃出獎勵：從員工通道出去就拿＝底 + 險境值 × per（最多算 cap）；死在裡面什麼都沒有" }
});
