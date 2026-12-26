/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/entropy.js": "20261226192231" });
// #ET11789 熵的妥善處理方法（C 級；使用者 12/26）的數值、文字
//   程式：js/entropy.js（敵人、戰鬥房間、敵人的樣子）、js/maps/et11789.js（地圖）、js/worlds/et11789.js（清理的玩法）
//   一整個 JSON：只改引號裡的字、數字；「// 開頭的 key」是說明
RPG.Data.add("entropy", {
  "// need": "清理進度到多少算正規化（0～1）；到了出口才會出現",
  "need": 0.8,
  "// cell": "地上的熵切成一格一格（邊長，像素）；每格的髒污 100＝滿、0＝乾淨",
  "cell": 40,
  "// dirt": "熵的種類：每種工具對它的效果（1＝全速，0＝沒用）。crust 被溶解噴霧泡軟（soften）之後變成 glyph",
  "dirt": {
    "glyph": { "name": "亂碼污漬", "desc": "地上爬滿看不懂的字。水一沖就散。", "water": 1, "scraper": 0.45, "solvent": 0.35, "spawn": 0.025 },
    "noise": { "name": "雜訊斑", "desc": "一粒一粒五顏六色的雜訊，像沒對準頻道的畫面。", "water": 0.8, "scraper": 0.25, "solvent": 0.75, "spawn": 0.03 },
    "goo": { "name": "黏稠的錯誤", "desc": "紅紫色、黏答答的錯誤碼（ERR、NaN）。水沖不掉，得用刮刀刮。", "water": 0.1, "scraper": 1, "solvent": 0.45, "spawn": 0.05 },
    "crust": { "name": "結塊的壞軌", "desc": "硬掉的黑色方塊。水沖不動，刮刀也只刮得掉一點點；先用溶解噴霧泡軟。", "water": 0, "scraper": 0.12, "solvent": 0, "soften": 70, "spawn": 0.06 }
  },
  "// tools": "清理工具：range 距離、half 扇形的半角（度）、rate 每秒清掉多少（再乘上對那種熵的效果）、tank 溶解劑的量（每秒用掉 use）",
  "tools": {
    "water": { "name": "高壓水槍", "key": "1", "range": 250, "half": 16, "rate": 95, "desc": "要先把水管接到水泵上。水管最長 hose；離水泵太遠就噴不出來。" },
    "scraper": { "name": "刮刀", "key": "2", "range": 85, "half": 50, "rate": 80, "desc": "貼著地面刮。什麼都刮得動一點，黏稠的錯誤最好刮。" },
    "solvent": { "name": "溶解噴霧", "key": "3", "range": 160, "half": 24, "rate": 45, "tank": 100, "use": 9, "desc": "把結塊的壞軌泡軟（之後用水沖掉）。用完了去補給車裝。" }
  },
  "hose": 720,
  "// spawn": "清乾淨一格時冒出怪物的機率＝那種熵的 spawn；同時最多 max 隻、兩隻之間至少隔 gap 秒。pileFrom＝整體清理到多少之後開始冒出堆積廢料（pileMax 是最多的比例）",
  "spawn": { "max": 3, "gap": 9, "pileFrom": 0.3, "pileMax": 0.55 },
  "// boss": "整體清理到 at 之後，錯化熵從中央的熵源冒出來；打倒之後中央區域全部清乾淨、其他區域各清掉 rest",
  "boss": { "at": 0.6, "rest": 0.12 },
  "// winClean": "打贏一場：怪物冒出來的那一區清掉幾格（打倒怪物也能推進清理進度）",
  "winClean": { "waste": 10, "pile": 16 },
  "// zones": "熵增區域：mix＝各種熵的比例",
  "zones": [
    { "id": "plaza", "name": "南側廣場", "mix": { "glyph": 0.6, "noise": 0.4 } },
    { "id": "west", "name": "西側倉庫區", "mix": { "glyph": 0.35, "goo": 0.45, "noise": 0.2 } },
    { "id": "east", "name": "東側管線區", "mix": { "noise": 0.5, "goo": 0.3, "glyph": 0.2 } },
    { "id": "north", "name": "北側壞軌堆", "mix": { "crust": 0.6, "glyph": 0.25, "goo": 0.15 } },
    { "id": "core", "name": "中央・熵源", "mix": { "glyph": 0.25, "noise": 0.25, "goo": 0.25, "crust": 0.25 } }
  ],
  "glyphs": ["縺", "繧", "譁", "蜍", "▓", "▒", "░", "�", "ｦ", "ｧ", "#", "%", "&", "@", "0", "1", "Ø", "¿", "¤", "§"],
  "errs": ["ERR", "NaN", "null", "0x0", "404", "???", "!!", "undef"],
  "// enemies": "敵人（行為：廢料、堆積廢料＝史萊姆；錯化熵＝會順移、會分身的 Boss；分身打倒錯化熵就一起消失）",
  "enemies": {
    "etWaste": { "name": "廢料", "hp": 58, "atk": 15, "df": 2, "spd": 6, "ap": 3, "r": 30, "color": "#e86a2a", "fill": "rgba(232,106,42,.18)" },
    "etPile": { "name": "堆積廢料", "hp": 92, "atk": 17, "df": 4, "spd": 7, "ap": 3, "r": 36, "color": "#a89ad8", "fill": "rgba(196,188,228,.22)" },
    "etBoss": { "name": "錯化熵", "hp": 270, "atk": 16, "df": 5, "spd": 11, "ap": 4, "r": 42, "color": "#ff2030", "bigBar": true },
    "etEcho": { "name": "錯化熵", "hp": 34, "atk": 12, "df": 1, "spd": 9, "ap": 3, "r": 42, "color": "#ff2030" }
  },
  "bossKit": {
    "help": "會順移到你背後揮一下（離開扇形）；會分裂出長得一模一樣的分身，還會跟分身換位置——血條最上面那隻才是真的，打倒牠分身就一起消失",
    "keep": 200,
    "moves": [
      { "use": "etSplit", "name": "分身", "kind": "etEcho", "max": 2, "ap": 2, "cd": 2, "first": 0, "words": ["哪、一、個？", "我、我、我"] },
      { "use": "blink", "name": "錯位順移", "ap": 2, "cd": 1, "behind": 90, "half": 60, "radius": 140, "base": 14, "reaction": 0.95, "words": ["這裡。", "不、在、那、裡"] },
      { "use": "rain", "name": "亂碼雨", "pattern": "around", "n": 3, "radius": 70, "spread": 220, "stagger": 0.12, "ap": 2, "cd": 0, "base": 12, "reaction": 1.0, "words": ["縺繧譁", "▓▓▓"] }
    ],
    "phase2": { "line": "熵、不、會、減、少。", "ap": 1 }
  },
  "echoKit": {
    "help": "錯化熵的分身：只會往你衝一下；很脆",
    "keep": 160,
    "moves": [
      { "use": "line", "name": "錯位衝撞", "dash": true, "ap": 2, "cd": 1, "range": 420, "length": 300, "width": 70, "base": 10, "reaction": 1.0 }
    ]
  },
  "groups": {
    "waste": { "name": "廢料", "xp": 55, "list": [["etWaste", 520, 180], ["etWaste", 760, 180]] },
    "pile": { "name": "堆積廢料", "xp": 85, "list": [["etPile", 640, 170], ["etWaste", 420, 220]] },
    "etBoss": { "name": "錯化熵", "xp": 240, "boss": true, "list": [["etBoss", 640, 200]] }
  },
  "lines": {
    "pumpOn": "水管接上了。水泵轟轟地響了起來。",
    "unhook": "鬆開了水管。水泵安靜下來。（要用高壓水槍再去接一台水泵）",
    "noPump": "高壓水槍要先接上水泵（地圖上藍色的水泵，點它）",
    "tooFar": "水管拉到底了——離水泵太遠，水噴不出來",
    "empty": "溶解噴霧用完了。去補給車裝",
    "refill": "溶解噴霧裝滿了",
    "spawnWaste": "髒污裡冒出了什麼——一團廢料！",
    "spawnPile": "髒污堆起來，長出了觸角和腳——堆積廢料！",
    "boss": "中央的熵源抖了一下。地上的亂碼全部往那裡流過去——有什麼東西站了起來。",
    "bossDown": "錯化熵碎成一地的亂碼，然後被水沖走了。中央的熵源安靜下來。",
    "zoneDone": "「{zone}」清乾淨了！",
    "norm": "整片處理場的熵降下來了——空氣裡的雜訊聲消失了。"
  },
  "hint": "1 高壓水槍・2 刮刀・3 溶解噴霧・0 收起・H 鬆開水管（或點接著的水泵）；拿著工具時按住左鍵往滑鼠的方向清（點一下還是走路）"
});
