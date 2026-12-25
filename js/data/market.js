/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/market.js": "20261226065302" });
// #SM90142 大採購的地方（A 級；使用者 12/26）的數值、商品、雜物、廣播
//   程式：js/maps/sm90142.js（地圖）、js/worlds/sm90142.js（玩法）
//   一整個 JSON：只改引號裡的字、數字；「// 開頭的 key」是說明；數值都暫定
RPG.Data.add("market", {
  "// cart": "購物車：cap＝幾格（要剛好裝滿才能結帳）；商品的 slots＝佔幾格",
  "cart": { "cap": 12 },
  "// price": "每次來的價格都不一樣：基本價 × 0.75～1.3；sale 的機率打 5 折（特價）、hike 的機率 × 1.7（漲價）；untag＝沒有標價的機率（結帳刷條碼才知道多少錢；雜物不會）",
  "price": { "min": 0.75, "max": 1.3, "sale": 0.15, "hike": 0.15, "untag": 0.15 },

  "// goods": "一般商品（行囊道具）：item＝道具代號、price＝基本價、slots＝佔幾格；cat＝放在哪一類貨架",
  "goods": [
    { "item": "potionHp", "price": 40, "slots": 1, "cat": "drug" },
    { "item": "potionMp", "price": 45, "slots": 1, "cat": "drug" },
    { "item": "herb", "price": 30, "slots": 1, "cat": "drug" },
    { "item": "lactoDrink", "price": 35, "slots": 1, "cat": "drink" },
    { "item": "colaCan", "price": 30, "slots": 1, "cat": "drink" },
    { "item": "hotCocoa", "price": 18, "slots": 1, "cat": "drink" },
    { "item": "icedCoffee", "price": 50, "slots": 1, "cat": "drink" },
    { "item": "ghostSoda", "price": 40, "slots": 1, "cat": "drink" },
    { "item": "steakMeal", "price": 60, "slots": 2, "cat": "deli" },
    { "item": "platsMeatballs", "price": 50, "slots": 2, "cat": "deli" },
    { "item": "platsHotdog", "price": 20, "slots": 1, "cat": "deli" },
    { "item": "pumpkinPie", "price": 40, "slots": 2, "cat": "deli" },
    { "item": "roastMeat", "price": 55, "slots": 2, "cat": "fresh" },
    { "item": "chickenEgg", "price": 12, "slots": 1, "cat": "fresh" },
    { "item": "grapes", "price": 22, "slots": 1, "cat": "fresh" },
    { "item": "wpIceCream", "price": 30, "slots": 1, "cat": "fresh" },
    { "item": "escapeRope", "price": 40, "slots": 2, "cat": "tool" },
    { "item": "exitStick", "price": 40, "slots": 1, "cat": "tool" },
    { "item": "exitLantern", "price": 70, "slots": 1, "cat": "tool" }
  ],
  "// boosts": "角色增幅（使用者 12/26 說這裡買得到）：吃掉＝這一輪冒險這個角色永久加能力（行囊道具 use.perm，和「呼喊」一樣）",
  "boosts": [
    { "item": "smProtein", "price": 230, "slots": 2 },
    { "item": "smVitamin", "price": 210, "slots": 1 },
    { "item": "smEnergy", "price": 240, "slots": 1 },
    { "item": "smCalcium", "price": 200, "slots": 1 }
  ],
  "// keys": "通往高等時空的鑰匙：S 級時空的入場道具（時空做好了才賣；在時空驛站的委託欄出示）、夜市的出口道具（狐狸面具、金魚提燈）",
  "keys": [
    { "item": "lbTicket", "price": 150, "slots": 1 },
    { "item": "swLetter", "price": 180, "slots": 1 },
    { "item": "wwDraft", "price": 180, "slots": 1 },
    { "item": "pdForm", "price": 180, "slots": 1 },
    { "item": "exitMask", "price": 160, "slots": 1 },
    { "item": "exitGoldfish", "price": 320, "slots": 1 }
  ],
  "// treasures": "精品玻璃櫃：每次來隨機擺 count 件寶物（還沒有的、不是專武／紀念品／手炮；exclude＝Boss 親手給的、不賣）；價格照稀有度",
  "treasures": { "count": 5, "exclude": ["wlFangNecklace", "noRadio"], "price": { "common": 90, "rare": 170, "epic": 290, "legendary": 480 } },

  "// junk": "沒用的低價雜物（使用者 12/26：為了把控價格，要去找這些東西把購物車塞滿）。結帳之後丟進出口的回收箱，不會放進行囊。每次來隨機挑 junkPerVisit 個地點，每個地點放 1 個（兩成機會 2 個）——要滿賣場找",
  "junk": [
    { "id": "jSock", "name": "單隻襪子", "price": 3, "slots": 1, "glyph": "pelt", "color": "#e8e0d0", "desc": "另一隻不知道在哪裡。" },
    { "id": "jCoupon", "name": "過期的折價券", "price": 2, "slots": 1, "glyph": "ticket", "color": "#f4d860", "desc": "「本券限 1998 年使用」。" },
    { "id": "jBox", "name": "壓扁的紙箱", "price": 4, "slots": 2, "glyph": "crate", "color": "#c8a070", "desc": "很佔位置，很便宜。" },
    { "id": "jStraw", "name": "一根吸管", "price": 2, "slots": 1, "glyph": "stick", "color": "#e85a8a", "desc": "單獨包裝的。" },
    { "id": "jBag", "name": "塑膠袋", "price": 2, "slots": 1, "glyph": "pouch", "color": "#e8eef4", "desc": "一個塑膠袋，要收費。" },
    { "id": "jRubber", "name": "一包橡皮筋（只剩一條）", "price": 3, "slots": 1, "glyph": "rope", "color": "#d8a040", "desc": "包裝寫著 100 條入。" },
    { "id": "jToothpick", "name": "試吃的牙籤", "price": 2, "slots": 1, "glyph": "stick", "color": "#d8c090", "desc": "上面還插著一小塊看不出是什麼的東西。" },
    { "id": "jReceipt", "name": "別人的收據", "price": 2, "slots": 1, "glyph": "recipe", "color": "#f4f2ee", "desc": "買了 48 罐鯖魚罐頭。" },
    { "id": "jHanger", "name": "斷掉的衣架", "price": 3, "slots": 2, "glyph": "stick", "color": "#8a9aa8", "desc": "勉強能掛一半。" },
    { "id": "jPillow", "name": "賣不掉的抱枕", "price": 7, "slots": 3, "glyph": "cloud", "color": "#c89ad8", "desc": "印著一張沒人認得的臉。" },
    { "id": "jBattery", "name": "沒電的電池", "price": 3, "slots": 1, "glyph": "vial", "color": "#5a6a7a", "desc": "測過了，真的沒電。" },
    { "id": "jSpoon", "name": "塑膠湯匙", "price": 2, "slots": 1, "glyph": "stick", "color": "#f4f4f4", "desc": "免洗的。" },
    { "id": "jCan", "name": "凹掉的空罐", "price": 3, "slots": 1, "glyph": "can2", "color": "#b8bec4", "desc": "裡面什麼都沒有。" },
    { "id": "jMitten", "name": "左手的手套", "price": 4, "slots": 1, "glyph": "pelt", "color": "#c84a3a", "desc": "右手那隻在失物招領。……不，失物招領那隻也是左手。" }
  ],
  "// fillers": "一般貨架上的便宜東西（比雜物貴一點，但很好找）：結帳之後一樣丟進回收箱",
  "fillers": [
    { "id": "fTissue", "name": "整串衛生紙", "price": 28, "slots": 3, "glyph": "cloud", "color": "#f4f4f8", "desc": "十二捲。", "cat": "home" },
    { "id": "fDetergent", "name": "大桶洗衣精", "price": 24, "slots": 2, "glyph": "jar", "color": "#3a8ad8", "desc": "很重。", "cat": "home" },
    { "id": "fSponge", "name": "菜瓜布", "price": 9, "slots": 1, "glyph": "pixel", "color": "#e8c040", "desc": "三入。", "cat": "home" },
    { "id": "fChips", "name": "洋芋片（空氣比較多）", "price": 12, "slots": 2, "glyph": "pouch", "color": "#e8a020", "desc": "搖起來沙沙響。", "cat": "snack" },
    { "id": "fGum", "name": "口香糖", "price": 6, "slots": 1, "glyph": "pixel", "color": "#5ad8a8", "desc": "薄荷的。", "cat": "snack" },
    { "id": "fWater", "name": "整箱礦泉水", "price": 30, "slots": 3, "glyph": "crate", "color": "#7ac8e8", "desc": "二十四瓶。", "cat": "drink" },
    { "id": "fNoodle", "name": "泡麵（五入）", "price": 15, "slots": 2, "glyph": "crate", "color": "#d84a2a", "desc": "沒有熱水。", "cat": "snack" },
    { "id": "fRice", "name": "一大包米", "price": 26, "slots": 3, "glyph": "grain", "color": "#f4ecd8", "desc": "十公斤。", "cat": "fresh" }
  ],
  "// junkPerVisit": "雜物可能出現的地方在 js/maps/sm90142.js 的 junkSpots；每次來挑幾個放雜物",
  "junkPerVisit": 11,

  "// cats": "貨架的種類（招牌上的字）",
  "cats": { "drug": "藥品・保健", "drink": "飲料", "deli": "熟食", "fresh": "生鮮", "tool": "旅行用品", "home": "日用品", "snack": "零食" },

  "// lines": "廣播、收銀機、門口的字（NPC 的台詞）",
  "lines": {
    "arrive": "自動門打開了。冷氣很強。賣場的廣播正在放輕快的音樂。",
    "pa": [
      "親愛的顧客您好，本賣場的購物車，請裝滿之後再結帳。",
      "親愛的顧客您好，提醒您：沒有裝滿的購物車，收銀機不會受理。",
      "親愛的顧客您好，今日特價商品，以貨架上的標價為準——沒有標價的，以收銀機為準。",
      "親愛的顧客您好，本賣場的三滾閘只進不出。祝您購物愉快。",
      "親愛的顧客您好，失物招領處有一隻左手的手套，請失主前往認領。",
      "親愛的顧客您好，倉庫的後門僅供員工使用。……員工？",
      "親愛的顧客您好，請勿在賣場內奔跑、躺下、哭泣。"
    ],
    "gateNo": "三滾閘一動也不動。上面的小螢幕寫著：「您的錢包，裝不滿一台購物車。」",
    "gateOk": "三滾閘喀啦一聲轉了一格。只能往裡面走。",
    "noCart": "先去推一台購物車。",
    "takeCart": "你推了一台購物車。輪子有一個不太聽話。",
    "full": "購物車裝不下了。",
    "notFull": "收銀機：「購物車還沒有裝滿。本賣場的購物車，請裝滿之後再結帳。」",
    "poor": "收銀機：「金額不足。請把部分商品放回貨架。」",
    "paid": "收銀機：「謝謝光臨。」——雜物被丟進了出口旁邊的回收箱。",
    "back": "從倉庫的後門出去，推車和裡面的東西都得留在這裡。外面是哪裡，誰也不知道。",
    "front": "自動門外面不是停車場。",
    "frontLocked": "前門在三滾閘外面。進來了，就只能結帳出去——或從倉庫的後門。"
  }
});
