/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/engravings.js": "20261229083624" });
// 刻印的資料（使用者 12/29：刻印算是角色技能，使用者自己設計；這裡只放框架和範本）
// 一整個 JSON：只改引號裡的字、數字；「// 開頭的 key」是說明，不會被讀進遊戲。
// 刻印＝探索時隨機得到、綁定角色的技能機制升級；只在這一輪冒險有效；除非衝突，不然都可以疊加（README「刻印」一節）。
RPG.Data.add("engravings", {
  "// 怎麼加一個刻印": "在 list 裡加一個 key（刻印 id，英文），照下面『// 範本』的欄位填；把 key 前面的 // 拿掉就會出現在遊戲裡。效果寫在角色檔：R.markHas(u, \"刻印 id\") 會回傳疊了幾層（沒有＝0）",
  "rarity": {
    "common": { "name": "一般", "color": "#8a9aaa" },
    "rare": { "name": "稀有", "color": "#3d7fe0" },
    "epic": { "name": "史詩", "color": "#9a4ad0" },
    "legendary": { "name": "傳說", "color": "#e0a21a" }
  },
  "list": {
    "// 範本": {
      "char": "角色 id（例如 ilshu）；any＝每個角色都能拿",
      "skill": "刻在哪個技能上：技能的 key（例如 thrust、trial、karma、ult）或 passive（被動）；不填＝刻在角色本身",
      "name": "刻印的名字",
      "glyph": "刻印盤上顯示的一個字（不填＝名字的第一個字）",
      "rarity": "common / rare / epic / legendary",
      "desc": "效果說明（顯示在角色狀態的刻印頁）",
      "max": 1,
      "// max": "最多疊幾層（同一個刻印拿到第二個＝疊一層）",
      "conflicts": [],
      "// conflicts": "和哪些刻印衝突（填刻印 id）：有其中一個就拿不到這個",
      "stats": {},
      "// stats": "（可以不填）直接加數值，每層都加一次，例如 { \"atk\": 2 }",
      "maps": [],
      "// maps": "（之後探索掉落用）比較容易拿到的時空代號，例如 [\"SP10101\"]"
    }
  }
});
