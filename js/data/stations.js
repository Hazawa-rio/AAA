/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/stations.js": "20261227231048" });
// 過渡時空：#ST00001 時空驛站、#YR00001 永® 休息站（使用者 12/26）——NPC 台詞、特調、懸賞和任務的數值、廣告文案
//   懸賞、任務的程式在 js/bounty.js（這一輪冒險共用，存在 R.Adventure 的 bounty）；地圖在 js/maps/st00001.js、yr00001.js，玩法在 js/worlds/
//   一整個 JSON：只改引號裡的字、數字；「// 開頭的 key」是說明；數值都暫定
RPG.Data.add("stations", {
  "// bounty": "懸賞：boss＝打倒某個時空的 Boss；item＝帶來某個時空的物品。max＝同時能接幾張；post＝每次來驛站貼出幾張",
  "bounty": {
    "max": 3, "post": 3,
    "bossGold": [60, 100], "itemGold": [35, 60], "rankGold": 0.6,
    "itemNeed": [1, 2],
    "// rankGold": "時空越高級，賞金越多：× (1 ＋ rankGold × 等級，C＝0、B＝1、A＝2…)",
    "extra": { "potion": 0.45, "treasure": 0.3 },
    "// extra": "額外獎勵的機率：potion 消耗品（兩瓶藥水）、treasure 寶物（還沒有的）；都沒抽到就多給一點金幣",
    "fee": 0.1,
    "// fee": "在永® 休息站代收懸賞的手續費（金幣獎勵 × 10%）"
  },
  "// quests": "任務：wins 打贏幾場戰鬥、perfect 完美閃避幾次、worlds 完成幾個時空的正規化後離開（都從接下任務的那一刻開始算）",
  "quests": {
    "max": 3, "post": 3,
    "list": [
      { "type": "wins", "need": [3, 5], "gold": 12, "text": "打贏 {n} 場戰鬥" },
      { "type": "perfect", "need": [3, 6], "gold": 14, "text": "完美閃避 {n} 次" },
      { "type": "worlds", "need": [1, 2], "gold": 45, "text": "完成 {n} 個時空的正規化後離開" }
    ],
    "// gold": "每一個需要的次數給多少金幣",
    "extra": { "potion": 0.5 }
  },
  "potions": ["potionHp", "potionMp"],

  "// station": "#ST00001 時空驛站",
  "station": {
    "board": { "name": "委託欄", "face": "委", "color": "#8a5a2a", "greet": "酒館的委託單被搬到這裡來了。今天這三個時空在找人——選一張，那扇門就會通往那裡。" },
    "bounty": { "name": "懸賞板", "face": "賞", "color": "#a82a1a", "greet": "釘在板子上的懸賞單。打倒指定的 Boss、帶回指定的東西，回到驛站就能領賞。" },
    "quest": { "name": "任務欄", "face": "任", "color": "#3a6a4a", "greet": "跑腿的小任務。接下之後才開始算。" },
    "bartender": { "name": "酒保・桑恩", "face": "桑", "color": "#7a4a2a",
      "greet": "喲，在這裡也碰得到你。驛站的吧檯小了點，調酒的手藝可沒變。",
      "lines": ["驛站是時空和時空中間的空檔。大家都只是路過。", "委託欄上的三張單子，每次來都不一樣。看運氣吧。", "懸賞要回到驛站才能領——當然，前提是你回得來。", "聽說有一間很新的休息站，招牌上有個奇怪的符號。我是不太喜歡那種地方。"] },
    "// drinks": "驛站的特調（用金幣買，取代手上那杯；下一場戰鬥就生效）：adds＝調料（js/profile.js 的 INGREDIENTS）",
    "drinks": [
      { "id": "red", "name": "驛站特調・燈火", "base": "琴酒", "adds": ["cherry", "cherry", "cherry"], "price": 30 },
      { "id": "blue", "name": "驛站特調・夜車", "base": "伏特加", "adds": ["chili", "chili", "herb"], "price": 40 },
      { "id": "green", "name": "驛站特調・歸途", "base": "清酒", "adds": ["fig", "fig", "ice"], "price": 35 }
    ],
    "travelers": ["……下一站去哪裡？我也不知道。", "我在這裡等了三個時空了。", "懸賞板上那隻 Boss，我差一點就打贏了。", "這裡的咖啡很淡，但很熱。"]
  },

  "// guild": "#AG00001 冒險者協會（使用者 12/27：RPG 主題的過渡時空，只連 RPG 主題的時空；功能和驛站一樣，加上專屬任務、專屬的寶物和道具）。台詞是 Claude 寫的（NPC）",
  "guild": {
    "board": { "name": "委託告示板", "face": "委", "color": "#8a5a2a", "greet": "從各個劍與魔法的國度送來的委託書。選一國，對面的傳送陣就會通往那裡。" },
    "bounty": { "name": "討伐懸賞", "face": "討", "color": "#a82a1a", "greet": "協會發出的討伐令和收集令——只收劍與魔法的國度的魔物。完成之後回到協會領賞。" },
    "quest": { "name": "協會任務", "face": "任", "color": "#2a6a8a", "greet": "冒險者協會的專屬任務。只有協會能交付，報酬也比較好。" },
    "bartender": { "name": "酒場的老闆・巴茲", "face": "巴", "color": "#8a4a1a",
      "greet": "喔！新面孔？在冒險者協會的酒場，第一杯照規矩要自己付錢。",
      "lines": ["打倒魔王的勇者？這張桌子坐過五個自稱的。", "傳送陣那邊每天亮的三個國度都不一樣，別問我為什麼。", "喝完再去，死在外面的人可沒辦法回來結帳。", "協會的任務比外面的懸賞划算——前提是你回得來交。", "櫃台的莉莉安？她記得每一個冒險者的名字，包括回不來的那些。"] },
    "drinks": [
      { "id": "ale", "name": "冒險者的麥酒", "base": "麥酒", "adds": ["cherry", "cherry", "chili"], "price": 30 },
      { "id": "mead", "name": "精靈的蜂蜜酒", "base": "蜂蜜酒", "adds": ["ice", "ice", "herb"], "price": 35 },
      { "id": "fire", "name": "矮人的火酒", "base": "火酒", "adds": ["chili", "chili", "fig"], "price": 45 }
    ],
    "receptionist": { "name": "櫃台小姐・莉莉安", "face": "莉", "color": "#c8506a",
      "greet": "歡迎來到冒險者協會！您是從劍與魔法的國度回來的吧？委託在左邊的告示板，討伐懸賞和協會任務在右邊，道具屋在最裡面。",
      "lines": ["協會只連著劍與魔法的國度——其他時空的人，偶爾也會迷路走進來就是了。", "在劍與魔法的國度完成正規化的冒險者，協會的門一定會為他開一次。", "協會任務只能在這裡交付喔。外面的驛站不收的。", "道具屋的婆婆賣的東西，只有協會買得到。", "受傷了就去酒場坐坐吧，巴茲先生嘴巴壞，人不壞。"] },
    "shop": { "name": "協會的道具屋", "keeper": "道具屋的婆婆", "color": "#6a4a8a", "greet": "嘿嘿……這些可是只有協會才買得到的好東西。冒險者，看看吧。" },
    "travelers": ["我在找組隊的人。補師、補師，有沒有補師？", "上次那條龍……不，我不想再說了。", "劍士的等級又被那個新來的超過了。", "聽說天空神殿的鐘被人敲響了。", "地下城第十層以下，沒有人回來過。"],
    "// bounty": "討伐懸賞只貼劍與魔法的國度（RPG 主題）的 Boss、掉落物；post＝每次貼出幾張",
    "bountyPost": 3,
    "// quests": "協會任務（guild：只能在協會交）：rpgWins 在劍與魔法的國度打贏、rpgBoss 打倒那裡的 Boss、rpgWorlds 完成那裡的正規化後離開、perfect 完美閃避",
    "quests": {
      "guild": true, "post": 3,
      "list": [
        { "type": "rpgWins", "need": [3, 5], "gold": 18, "text": "在劍與魔法的國度打贏 {n} 場戰鬥" },
        { "type": "rpgBoss", "need": [1, 1], "gold": 130, "text": "打倒劍與魔法的國度的 Boss {n} 隻" },
        { "type": "rpgWorlds", "need": [1, 2], "gold": 70, "text": "完成 {n} 個劍與魔法的國度的正規化後離開" },
        { "type": "perfect", "need": [4, 7], "gold": 16, "text": "完美閃避 {n} 次" }
      ],
      "extra": { "potion": 0.3, "treasure": 0.4 }
    },
    "// goods": "道具屋賣的專屬道具（js/data/items.js 的 ag 開頭）＋一般藥水",
    "goods": ["agElixir", "agEther", "agBomb", "agHolyWater", "agScroll", "agHaste", "potionHp", "potionMp"]
  },

  "// rest": "#YR00001 永® 休息站（永駐投資建立）",
  "rest": {
    "terminal": { "name": "永® 查詢終端", "face": "永", "color": "#2ab8c8", "greet": "歡迎使用永® 查詢終端。請輸入您想查詢的魔物或物品名稱，本系統將為您連接最近的時空。" },
    "quest": { "name": "永® 任務看板", "face": "任", "color": "#3a8ab8", "greet": "永® 誠摯邀請您參與以下委任工作。完成後請回到任一永® 據點或時空驛站領取報酬。" },
    "counter": { "name": "代收服務機器人", "face": "代", "color": "#8a8ab8", "greet": "您好。永® 代收服務可以替您交付時空驛站的懸賞。手續費為報酬的百分之十。" },
    "connectFee": 20,
    "// connectFee": "連接查到的時空要付的金幣；每一輪冒險第一次免費",
    "ads": [
      "永駐投資・永生計畫｜您的時間，值得被永久保存。",
      "永生計畫第三期招募中｜名額有限・條件請洽永® 服務窗口",
      "「我們不是延長生命，而是讓生命不再需要延長。」——永駐",
      "永® 休息站｜每一個時空的轉角，都有永® 在等您。",
      "永生計畫・進度報告：第二階段已完成 ███%",
      "您的記憶備份是否已更新？永® 提醒您：定期備份，永不遺忘。",
      "永生計畫參與者守則第 1 條：███████████"
    ],
    "robot": ["本站由永駐投資興建，二十四小時營業。", "關於永生計畫的詳細內容，目前不對外公開。謝謝您的關心。", "永® 不收集您的個人資料。只是暫時保管。", "請不要在休息站內嘗試打開員工專用門。"],
    "vending": { "name": "永® 自動販賣機", "keeper": "自動販賣機", "greet": "（螢幕亮起）永® 精選補給，每一瓶都經過永生計畫實驗室認證。" }
  }
});
