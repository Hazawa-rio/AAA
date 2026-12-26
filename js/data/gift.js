/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/gift.js": "20261226081356" });
// #GF01225 危害禮品店（使用者 12/25，B 級）：數值、台詞（NPC 的台詞可以寫）。程式在 js/gift-clerk.js、js/worlds/gf01225.js
//   一整個 JSON：只改引號裡的字、數字；「// 開頭的 key」是說明
RPG.Data.add("gift", {
  "colors": { "red": ["紅", "#e04a3a"], "blue": ["藍", "#3a6ae0"], "green": ["綠", "#3aa05a"], "yellow": ["黃", "#e8c030"], "purple": ["紫", "#9a5ad0"] },
  "patterns": { "stripe": "條紋", "dot": "圓點", "star": "星星", "plain": "素面" },
  "// job": "打工：time 秒內把單子上的禮物盒拿到櫃台；orders 同時幾張單；開箱（拿起架上的箱子）可能 explode 爆炸（扣 hurt 的生命比例）、surprise 掉出小東西",
  "job": { "time": 120, "orders": 3, "explode": 0.12, "hurt": 0.12, "surprise": 0.2, "gold": [5, 20], "items": ["herb", "potionHp", "potionMp"] },
  "// boss": "壞脾氣店員：每回合開 1 ＋ 交貨數 ÷ perBox 個箱子（最多 max）；weights＝店員的武器／打到店員自己／全場攻擊",
  "boss": { "hp": 900, "atk": 22, "df": 7, "spd": 11, "ap": 2, "r": 46, "perBox": 3, "max": 3, "weights": { "weapon": 5, "self": 2, "arena": 3 }, "selfHurt": 0.07 },
  "// loot": "打贏後剩下的箱子：gold 金幣；寶物機率＝treasure ＋ 打工時交的貨 × perBox（最多 max）；pool＝禮品店自己的寶物（先開這些，都有了才開其他寶物）",
  "loot": { "gold": [8, 25], "treasure": 0.06, "perBox": 0.05, "max": 0.6, "pool": ["gfSpring", "gfRibbon", "gfSurprise", "gfInvite"] },
  "lines": {
    "greet": ["哼，又來一個工讀生？咱可沒空招呼你。", "這批貨要給「那個大人」，一個都不能錯。", "單子上寫什麼顏色、什麼圖案，就拿什麼到櫃台給咱。限時——咱說限時就是限時。", "架上的箱子別亂搖。有些箱子的脾氣……比咱還差。"],
    "again": "還站在這裡幹嘛？單子在那裡，去！",
    "right": ["嗯。還算有眼光。", "這個可以。下一個。", "……哼，咱沒說你做得好。"],
    "wrong": "工讀生，你色盲嗎？這不是單子上的。拿回去。",
    "empty": "空著手來櫃台？咱這裡不收空氣。",
    "late": "時間到！全部給咱過來！",
    "phone": ["（櫃台底下的電話響了。）", "（禮物盒的蓋子「碰」地彈開，一個彈簧小丑跳了出來，慌慌張張地接起電話。）", "喂？喂！是、是的，大人！貨……貨都整理好了！", "工讀生？呃，有、有一個……就站在咱面前……", "是、是！咱明白！咱馬上——"],
    "yongyi": "那麼我交代的，處理掉他們呢？",
    "after": "……咱懂了。工讀生，你的班到此為止。",
    "lost": "（禮物盒的蓋子歪了一邊，彈簧小丑垂著頭不說話。）",
    "won": ["……咱、咱只是個店員啊。", "剩下的箱子，你要拿就拿吧。反正……那位大人也不會再要了。"]
  },
  "// bossBoxes": "Boss 戰的箱子：kind＝weapon（店員的技能）／self（打到店員自己）／arena（全場攻擊）；move＝js/ai-bosses.js 的招式積木",
  "bossBoxes": [
    { "kind": "weapon", "name": "彈簧拳擊手套", "move": { "use": "line", "length": 560, "width": 70, "base": 20, "reaction": 0.95 } },
    { "kind": "weapon", "name": "包裝用的大剪刀", "move": { "use": "blink", "behind": 85, "half": 60, "radius": 150, "base": 20, "reaction": 0.9 } },
    { "kind": "weapon", "name": "緞帶", "move": { "use": "pull", "dist": 150, "radius": 160, "base": 19, "reaction": 1.0 } },
    { "kind": "weapon", "name": "彩帶炮", "move": { "use": "fan", "n": 5, "spread": 70, "length": 560, "width": 30, "base": 17, "reaction": 1.0 } },
    { "kind": "weapon", "name": "驚喜盒", "move": { "use": "stamp", "n": 2, "radius": 95, "base": 20 } },
    { "kind": "self", "name": "會咬人的箱子", "text": "箱子一打開，反咬了店員一口！" },
    { "kind": "self", "name": "爆竹", "text": "爆竹在店員手裡炸開了！" },
    { "kind": "self", "name": "退貨單", "text": "箱子裡是一疊退貨單——店員氣得發抖，這回合什麼都做不了", "stun": true },
    { "kind": "arena", "name": "禮物雨", "move": { "use": "rain", "pattern": "around", "n": 6, "radius": 75, "spread": 320, "stagger": 0.08, "base": 18, "reaction": 1.0 } },
    { "kind": "arena", "name": "滿地的包裝紙", "move": { "use": "lanes", "width": 50, "gap": 120, "base": 18, "reaction": 1.1 } },
    { "kind": "arena", "name": "一群彈簧小丑", "move": { "use": "follow", "n": 4, "gap": 0.5, "radius": 75, "base": 10, "reaction": 0.85 } }
  ]
});
