/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/wildland.js": "20261228035206" });
// #WL35471 狂野之地（使用者 12/26，S 級）：亡命之徒、藏身處、調查方法、鎮上的人、敵人。程式在 js/wildland.js（敵人、戰鬥、畫法）和 js/worlds/wl35471.js（玩法）
//   玩法：酒館的通緝令選一個搜查對象 → 調查（方法很多、沒有固定順序，每一條情報會排除一些藏身處）→ 去藏身處追捕 → 戰鬥
//   一整個 JSON：只改引號裡的字、數字；「// 開頭的 key」是說明；數值都暫定
RPG.Data.add("wildland", {
  "// need": "正規化：打倒的亡命徒的 norm 加起來 ≥ 1 就完成（傑德不算在內也一定湊得到）",
  "rosterSize": 5,
  "// rosterSize": "每次進來，酒館貼出幾張一般的通緝令（從 outlaws 裡隨機抽；傑德一定在）",
  "horse": { "price": 20, "speed": 1.5 },
  "rest": { "price": 15, "heal": 0.5 },
  "// train": "正規化完成後，火車進站：跟站務員說話就能搭車離開（隨機到附近的時空）",
  "train": { "arrive": "嗚——！汽笛聲從遠方傳來，一列火車慢慢停進了鏽水站。", "board": "上車吧，賞金獵人。這班車開往哪裡？……誰知道呢，火車想去哪就去哪。", "leave": "火車噴著白煙駛離鏽水鎮——窗外的荒野越來越模糊。" },

  "// hideouts": "藏身處：dir 方位、land 地形、roof 有屋頂、water 有水、rail 靠鐵路；x、y 是地圖上的位置（js/maps/wl35471.js 也用這個）",
  "hideouts": {
    "hunter":   { "name": "獵人小屋",     "x": 5300, "y": 620,  "dir": "北", "land": "林", "roof": true,  "water": false, "rail": false },
    "logging":  { "name": "伐木營地",     "x": 3800, "y": 470,  "dir": "北", "land": "林", "roof": true,  "water": true,  "rail": false },
    "campfire": { "name": "林間的營火",   "x": 2900, "y": 1120, "dir": "北", "land": "林", "roof": false, "water": false, "rail": false },
    "mine":     { "name": "廢棄礦坑",     "x": 1200, "y": 560,  "dir": "西", "land": "石", "roof": true,  "water": false, "rail": false },
    "canyon":   { "name": "紅岩峽谷",     "x": 760,  "y": 1560, "dir": "西", "land": "石", "roof": false, "water": false, "rail": false },
    "vulture":  { "name": "禿鷹岩",       "x": 560,  "y": 2700, "dir": "西", "land": "石", "roof": false, "water": false, "rail": false },
    "oasis":    { "name": "沙漠綠洲",     "x": 2400, "y": 2000, "dir": "西", "land": "沙", "roof": false, "water": true,  "rail": false },
    "bones":    { "name": "骨頭谷",       "x": 3000, "y": 2780, "dir": "西", "land": "沙", "roof": false, "water": false, "rail": false },
    "shack":    { "name": "荒地小屋",     "x": 2200, "y": 3900, "dir": "南", "land": "荒", "roof": true,  "water": false, "rail": false },
    "ranch":    { "name": "廢棄牧場",     "x": 4300, "y": 3920, "dir": "南", "land": "荒", "roof": true,  "water": true,  "rail": false },
    "riverbed": { "name": "鐵路橋下的乾河床", "x": 3300, "y": 3560, "dir": "南", "land": "荒", "roof": false, "water": true, "rail": true },
    "tank":     { "name": "鐵路水塔站",   "x": 1300, "y": 3450, "dir": "南", "land": "荒", "roof": true,  "water": true,  "rail": true },
    "boothill": { "name": "山丘墓地",     "x": 5900, "y": 3020, "dir": "東", "land": "荒", "roof": false, "water": false, "rail": false }
  },

  "// clues": "情報的說法：每一種情報對應藏身處的一個特徵（true／false 或方位、地形）",
  "clues": {
    "dir": { "北": "往北邊的林子去了", "西": "往西邊、太陽下山的方向騎走了", "南": "沿著鐵路往南邊的荒地去了", "東": "根本沒走遠——就在鎮子東邊一帶晃" },
    "land": { "林": "靴子上黏著松針和樹脂", "石": "馬蹄鐵的縫裡卡著紅色的岩屑", "沙": "帽簷積滿了細沙，像是在沙丘裡睡過", "荒": "褲管沾著白白的鹼土" },
    "roof": { "true": "買了油燈和兩條毯子——落腳的地方有屋頂", "false": "買了帳篷布和一大盒火柴——在野外露宿" },
    "water": { "true": "只帶了一個空水壺——落腳的地方有水", "false": "買走了三大桶水——那地方一滴水都沒有" },
    "rail": { "true": "問過好幾次火車經過的時刻——就躲在鐵路旁邊", "false": "說他受不了火車的汽笛聲——躲得離鐵路遠遠的" }
  },
  "dirWord": { "北": "北", "西": "西", "南": "南", "東": "東" },

  "// methods": "調查方法：where＝在哪裡（建築的 id，或 field 野外）；gives＝會給哪幾種情報（exclude＝直接排除幾個錯的藏身處，near＝足跡附近）；cost＝金幣；mult＝成功率倍率；morgan＝對傑德有沒有用（數字＝成功率倍率）",
  "methods": {
    "bartender": { "rumor": true, "where": "saloon",   "name": "請酒保喝一杯",       "cost": 5,  "gives": ["dir", "land"],  "mult": 1.0, "morgan": false },
    "poker":     { "rumor": true, "where": "saloon",   "name": "上賭桌賭一把",       "cost": 10, "gives": ["dir", "land", "roof", "water", "rail"], "mult": 9, "morgan": false },
    "townhall":  { "rumor": true, "where": "townhall", "name": "調閱巡邏隊的報告",   "cost": 0,  "gives": ["dir"],          "mult": 0.9, "morgan": false },
    "sheriff":   { "where": "sheriff",  "name": "翻警長的舊案卷宗",   "cost": 0,  "gives": ["exclude2"],     "mult": 1.0, "morgan": false },
    "bank":      { "where": "bank",     "name": "查銀行的兌換帳本",   "cost": 0,  "gives": ["land", "rail"], "mult": 0.9, "morgan": false },
    "general":   { "where": "general",  "name": "問雜貨店他買了什麼", "cost": 10, "gives": ["roof", "water"], "mult": 1.0, "morgan": false },
    "telegraph": { "where": "telegraph","name": "攔截他的電報",       "cost": 25, "gives": ["excludeHalf"],  "mult": 1.0, "morgan": 2 },
    "stable":    { "where": "stable",   "name": "比對蹄印",           "cost": 0,  "gives": ["dir"],          "mult": 1.1, "morgan": false, "horse": true },
    "smith":     { "rumor": true, "where": "smith",    "name": "問鐵匠誰來修過東西", "cost": 0,  "gives": ["land", "dir"],  "mult": 0.8, "morgan": false },
    "hotel":     { "rumor": true, "where": "hotel",    "name": "偷看旅館的住客登記簿", "cost": 5, "gives": ["roof", "rail"], "mult": 0.9, "morgan": false },
    "station":   { "rumor": true, "where": "station",  "name": "問站務員有沒有見過他", "cost": 0, "gives": ["rail", "dir"],  "mult": 0.9, "morgan": false },
    "undertaker":{ "where": "undertaker","name": "驗看他留下的屍體",  "cost": 0,  "gives": ["land", "dir"],  "mult": 0.8, "morgan": 4 },
    "folk":      { "rumor": true, "where": "field",    "name": "跟路人打聽",         "cost": 0,  "gives": ["dir", "land", "roof", "water", "rail"], "mult": 0.5, "morgan": false },
    "cabin":     { "rumor": true, "where": "field",    "name": "搜查荒野的空屋",     "cost": 0,  "gives": ["dir", "land", "roof", "water", "rail"], "mult": 1.2, "morgan": 1.5 },
    "tracks":    { "where": "field",    "name": "追蹤足跡",           "cost": 0,  "gives": ["near"],         "mult": 9, "morgan": 9 },
    "gang":      { "where": "field",    "name": "逼問他的手下",       "cost": 0,  "gives": ["excludeMost"],  "mult": 9, "morgan": false }
  },

  "// rumor": "傳聞是假的機率（使用者 12/26：越危險的亡命徒，情報裡越多假的傳聞）。只有 methods 裡標 rumor 的方法（聽來的話）會是假的；足跡、帳本、電報、驗屍這類一定是真的",
  "// outlaws": "亡命之徒：danger 危險度（★）、norm 正規化進度、bounty 賞金、info 情報多寡（調查的成功率）、start 開始就知道幾條情報、horse 有馬（看到你會騎馬逃）、stand 不逃（在藏身處等你）、boss 戰鬥（kit＝js/ai-bosses.js 的招式積木）",
  "outlaws": {
    "snakeBill": {
      "rumor": 0.1, "name": "「響尾蛇」比爾・克萊", "short": "比爾", "danger": 1, "norm": 0.15, "bounty": 60, "info": 0.85, "start": 2, "horse": true,
      "face": "蛇", "color": "#7a8a3a", "hat": "#4a4a2a",
      "poster": "偷馬賊、拿響尾蛇嚇唬人的混混。腰上掛著一整圈蛇牙。活捉或死亡皆可。",
      "spot": "「嘶——又是賞金獵人？我的小寶貝們最喜歡你這種人了。」",
      "lose": "「別、別過來！蛇給你、馬也給你！」",
      "boss": { "hp": 480, "atk": 30, "df": 9, "spd": 12, "ap": 4, "r": 32,
        "kit": { "keep": 200, "help": "響尾蛇比爾：響尾蛇一條接一條從你腳下竄出來（一直移動）；扇形飛刀；會把箱子裡的蛇放出來", "moves": [
          { "use": "follow", "name": "響尾蛇竄出", "n": 3, "gap": 0.55, "radius": 75, "ap": 2, "cd": 0, "base": 20, "reaction": 0.9, "sound": "sounds/wolf-bite.mp3", "words": ["咬他，寶貝！", "嘶——"] },
          { "use": "fan", "name": "飛刀", "n": 3, "spread": 34, "length": 560, "width": 30, "ap": 2, "cd": 0, "base": 24, "reaction": 1.0 },
          { "use": "call", "kind": "wlRattler", "ap": 2, "max": 2, "line": "（踢翻了腳邊的木箱——兩條響尾蛇爬了出來）" } ] } }
    },
    "drunkTom": {
      "rumor": 0.1, "name": "「醉鬼」湯米・布朗", "short": "湯米", "danger": 1, "norm": 0.15, "bounty": 55, "info": 0.85, "start": 2, "horse": false,
      "face": "醉", "color": "#a86a3a", "hat": "#6a4a2a",
      "poster": "砸了三間酒館、欠了七間酒館的錢。喝醉的時候槍法特別準，沒喝醉的時候從來沒人見過。",
      "spot": "「嗝——你、你是來請我喝酒的嗎？不是？那……那就去死吧！」",
      "lose": "「好、好……我跟你走……先讓我喝完這一口……」",
      "boss": { "hp": 460, "atk": 30, "df": 8, "spd": 10, "ap": 4, "r": 32,
        "kit": { "keep": 160, "help": "醉鬼湯米：酒瓶亂丟（一次好幾個落點）；打翻的威士忌會燒起來，越燒越大；靠太近會被醉拳掃到", "moves": [
          { "use": "rain", "name": "酒瓶亂丟", "pattern": "around", "n": 4, "radius": 70, "spread": 260, "stagger": 0.12, "ap": 2, "cd": 0, "base": 22, "reaction": 1.0, "words": ["接、接好！", "嗝！"] },
          { "use": "cloud", "name": "著火的威士忌", "radius": 70, "grow": 25, "maxRadius": 140, "life": 4, "max": 2, "ap": 2, "cd": 1, "base": 20 },
          { "use": "spin", "name": "醉拳", "ap": 2, "cd": 1, "range": 140, "radius": 140, "base": 26, "reaction": 1.0 } ] } }
    },
    "mcTwins": {
      "rumor": 0.2, "name": "麥寇提家的雙胞胎", "short": "雙胞胎", "danger": 2, "norm": 0.25, "bounty": 110, "info": 0.7, "start": 1, "horse": false, "stand": true,
      "face": "雙", "color": "#8a4a3a", "hat": "#3a2a1a",
      "poster": "艾克和歐比・麥寇提。哥哥拿霰彈槍，弟弟玩炸藥。兩個人從來不分開，也從來不逃。",
      "spot": "艾克：「歐比，有客人。」　歐比：「嘿嘿，我最喜歡客人了。」",
      "lose": "艾克：「……歐比，別哭。」",
      "pair": [
        { "name": "艾克・麥寇提", "face": "艾", "color": "#8a4a3a", "hp": 340, "atk": 30, "df": 10, "spd": 10, "ap": 4, "r": 30, "x": 520, "y": 190,
          "kit": { "keep": 180, "help": "艾克（哥哥）：霰彈槍——近距離的寬扇形，離遠一點就好", "moves": [
            { "use": "fan", "name": "霰彈槍", "n": 5, "spread": 56, "length": 360, "width": 40, "ap": 2, "cd": 0, "range": 420, "base": 22, "reaction": 0.95, "sound": "sounds/pirate-gun.mp3" },
            { "use": "line", "name": "補一槍", "ap": 2, "cd": 1, "range": 600, "length": 600, "width": 34, "base": 24, "reaction": 1.0, "sound": "sounds/pirate-gun.mp3" } ] } },
        { "name": "歐比・麥寇提", "face": "歐", "color": "#a85a2a", "hp": 300, "atk": 30, "df": 8, "spd": 11, "ap": 4, "r": 30, "x": 760, "y": 190,
          "kit": { "keep": 260, "help": "歐比（弟弟）：在你腳下埋炸藥，下次輪到他時引爆（先離開）；一排炸藥從他那邊滾過來（斜著跑開）", "moves": [
            { "use": "stamp", "name": "埋炸藥", "n": 2, "radius": 95, "ap": 2, "cd": 1, "base": 28, "sound": "sounds/explosion.mp3" },
            { "use": "rain", "name": "滾過來的炸藥", "pattern": "line", "n": 4, "radius": 75, "stagger": 0.2, "ap": 2, "cd": 0, "base": 22, "reaction": 1.0, "sound": "sounds/explosion.mp3", "words": ["嘿嘿嘿！", "砰！"] } ] } }
      ]
    },
    "widowMartha": {
      "rumor": 0.2, "name": "「鐵路寡婦」瑪莎・格雷", "short": "瑪莎", "pron": "她", "danger": 2, "norm": 0.25, "bounty": 120, "info": 0.7, "start": 1, "horse": true,
      "face": "寡", "color": "#4a3a5a", "hat": "#1a1a22",
      "poster": "專搶火車的女人，一身黑衣。據說她的丈夫是被鐵路公司害死的。長槍射程極遠。",
      "spot": "「又一個鐵路公司的走狗？……不是？那你更該死了。」",
      "lose": "「……替我把這封信寄給我的孩子。拜託了。」",
      "boss": { "hp": 560, "atk": 31, "df": 10, "spd": 11, "ap": 4, "r": 32,
        "kit": { "keep": 280, "help": "鐵路寡婦瑪莎：一列列「火車」橫越全場（站在兩條鐵軌之間的縫隙）；長槍射得很遠——別跟她站成一直線", "moves": [
          { "use": "lanes", "name": "火車來了", "width": 60, "gap": 130, "ap": 2, "cd": 1, "base": 26, "reaction": 1.1, "words": ["聽見汽笛了嗎？"] },
          { "use": "line", "name": "長槍", "ap": 2, "cd": 0, "range": 780, "length": 780, "width": 30, "base": 26, "reaction": 1.1, "sound": "sounds/pirate-gun.mp3" },
          { "use": "half", "name": "炸掉鐵軌", "p2": true, "margin": 90, "ap": 2, "cd": 2, "base": 24, "reaction": 1.3, "words": ["一起下地獄吧。"] } ],
          "phase2": { "line": "「他們也是這樣對我丈夫的……」", "ap": 1 } } }
    },
    "hawk": {
      "rumor": 0.3, "name": "「禿鷹」以西結・霍克", "short": "霍克", "danger": 3, "norm": 0.35, "bounty": 200, "info": 0.55, "start": 1, "horse": true,
      "face": "鷹", "color": "#5a4a3a", "hat": "#2a2018",
      "poster": "狙擊手。在一英里外打下過驛馬車的車夫。他走過的地方，天上總有禿鷹在繞。",
      "spot": "「……我在三英里外就看見你了。」",
      "lose": "「禿鷹……總算輪到我了啊。」",
      "boss": { "hp": 600, "atk": 32, "df": 10, "spd": 12, "ap": 4, "r": 32,
        "kit": { "keep": 340, "help": "禿鷹霍克：瞄很久的狙擊（又長又重，最後一刻閃＝完美閃避）；從高處連射追著你打；叫禿鷹下來啄", "moves": [
          { "use": "line", "name": "狙擊", "ap": 2, "cd": 0, "range": 900, "length": 900, "width": 28, "base": 34, "reaction": 1.3, "sound": "sounds/pirate-gun.mp3", "words": ["別動。", "……"] },
          { "use": "follow", "name": "高處連射", "n": 3, "gap": 0.5, "radius": 65, "ap": 2, "cd": 1, "base": 18, "reaction": 0.85, "sound": "sounds/pirate-gun.mp3" },
          { "use": "call", "kind": "wlVulture", "ap": 2, "max": 2, "line": "（吹了一聲口哨——禿鷹從天上俯衝下來）" } ] } }
    },
    "dynoDan": {
      "rumor": 0.3, "name": "「炸藥」丹・歐萊利", "short": "丹", "danger": 3, "norm": 0.35, "bounty": 210, "info": 0.55, "start": 1, "horse": true,
      "face": "炸", "color": "#c85a2a", "hat": "#5a2a1a",
      "poster": "前礦工。炸過兩座銀行、一座橋、一列火車。眉毛已經沒了。",
      "spot": "「哈！我剛好還剩一整箱！」",
      "lose": "「……引信……還沒點完呢……」",
      "boss": { "hp": 640, "atk": 32, "df": 11, "spd": 10, "ap": 4, "r": 34,
        "kit": { "keep": 240, "help": "炸藥丹：到處埋炸藥，下次輪到他時一起引爆（先離開標記）；煙霧會留在場上越變越大；把整排炸藥甩過來", "moves": [
          { "use": "stamp", "name": "埋炸藥", "n": 3, "radius": 95, "ap": 2, "cd": 1, "base": 30, "sound": "sounds/explosion.mp3", "words": ["猜猜哪一根是真的？", "哈哈哈！"] },
          { "use": "cloud", "name": "黑火藥的煙", "radius": 75, "grow": 25, "maxRadius": 150, "life": 4, "max": 2, "ap": 2, "cd": 1, "base": 20 },
          { "use": "rain", "name": "甩一整排", "pattern": "line", "n": 5, "radius": 75, "stagger": 0.16, "ap": 2, "cd": 0, "base": 24, "reaction": 1.0, "sound": "sounds/explosion.mp3" } ] } }
    },
    "preacher": {
      "rumor": 0.4, "name": "「牧師」以利亞・凱恩", "short": "凱恩", "danger": 4, "norm": 0.5, "bounty": 320, "info": 0.4, "start": 0, "horse": false, "stand": true,
      "face": "牧", "color": "#2a2a30", "hat": "#101014",
      "poster": "穿著牧師袍的神槍手，殺人之前會先替對方禱告。沒有人知道他是不是真的牧師。",
      "spot": "「孩子，跪下吧。我替你禱告。」",
      "lose": "「主啊……原來祢的答案是這樣。」",
      "boss": { "hp": 780, "atk": 33, "df": 12, "spd": 12, "ap": 4, "r": 32,
        "kit": { "keep": 200, "help": "牧師凱恩：禱告時被打到會立刻拔槍反擊（等他的回合過了再打）；十字審判穿過你的位置；瞬間出現在你背後開槍", "moves": [
          { "use": "stance", "name": "禱告", "ap": 1, "cd": 3, "first": 1, "w": 0.7, "counter": { "name": "拔槍", "length": 760, "width": 200, "base": 30, "reaction": 0.6 } },
          { "use": "cross", "name": "十字審判", "width": 70, "ap": 2, "cd": 0, "base": 28, "reaction": 1.1, "words": ["阿們。", "願主寬恕你。"] },
          { "use": "blink", "name": "背後的一槍", "ap": 2, "cd": 1, "behind": 85, "half": 60, "radius": 150, "base": 28, "heal": 0, "reaction": 0.9, "sound": "sounds/pirate-gun.mp3" } ] } }
    },
    "redRosa": {
      "rumor": 0.4, "name": "「紅手」羅莎・維加", "short": "羅莎", "pron": "她", "danger": 4, "norm": 0.5, "bounty": 340, "info": 0.4, "start": 0, "horse": true,
      "face": "紅", "color": "#b81e2a", "hat": "#3a0a10",
      "poster": "雙槍、長鞭、一隻染紅的手套。帶著一群手下橫行邊境，搶的錢一半都分給了窮人。",
      "spot": "「賞金獵人？好啊——讓我看看你值多少錢。」",
      "lose": "「呵……替我跟孩子們說，今年冬天的錢……放在老地方。」",
      "boss": { "hp": 760, "atk": 33, "df": 11, "spd": 13, "ap": 4, "r": 32,
        "kit": { "keep": 220, "help": "紅手羅莎：長鞭把你拉過去再踢開；雙槍連續衝刺換位；扇形連射；指揮手下一起衝", "moves": [
          { "use": "pull", "name": "長鞭", "dist": 160, "radius": 140, "ap": 2, "cd": 1, "range": 520, "base": 26, "reaction": 1.0, "sound": "sounds/marika-whip.mp3", "words": ["過來！", "跳支舞吧。"] },
          { "use": "chain", "name": "雙槍突進", "n": 2, "ap": 2, "cd": 1, "range": 380, "length": 320, "width": 60, "base": 22, "reaction": 0.85 },
          { "use": "fan", "name": "雙槍連射", "n": 4, "spread": 44, "length": 600, "width": 30, "ap": 2, "cd": 0, "base": 22, "reaction": 1.0, "sound": "sounds/pirate-gun.mp3" },
          { "use": "command", "name": "上啊！", "kind": "wlGunman", "length": 440, "width": 70, "max": 3, "p2": true, "ap": 2, "cd": 1, "base": 20, "reaction": 1.1 } ],
          "phase2": { "line": "「弟兄們，該你們上場了！」", "ap": 1 } } }
    }
  },

  "// morgan": "傑德・「獠牙」・摩根：最危險、情報最少（使用者 12/26 設定）。Boss 戰由使用者親自設計——ready 是 false 時，追到他只會看到他留下的痕跡，不會開戰、不給進度",
  "morgan": {
    "id": "morgan", "rumor": 0.5, "name": "傑德・「獠牙」・摩根", "short": "摩根", "danger": 5, "norm": 1.0, "bounty": 1000, "info": 0.12, "start": 0, "horse": false,
    "face": "牙", "color": "#3a3a44", "hat": "#141418",
    "// poster": "傑德的通緝令上只有名字和一個牙印（使用者 12/26；畫在 js/worlds/wl35471.js 的 board）——設定（給你看的，遊戲裡不顯示）：適格體質的狼形獸人，神槍手",
    "poster": "",
    "ready": true,
    "stand": true,
    "spot": "……",
    "// boss": "Boss 戰（使用者 12/26 設計；程式在 js/morgan.js）。數值暫定",
    "boss": {
      "hp": 1500, "atk": 34, "df": 12, "spd": 14, "ap": 6, "r": 34,
      "dodge": 0.22, "dodgeSmoke": 0.5, "dodgeStep": 70,
      "mag": 6, "fangChance": 0.4,
      "bullet": { "speed": 1050, "r": 8, "base": 26, "ap": 1 },
      "fang": { "speed": 210, "r": 9, "base": 9, "ap": 2, "n": 22 },
      "reload": { "ap": 1 },
      "dynamite": { "ap": 1, "max": 3, "radius": 120, "base": 30, "reaction": 0.6, "cd": 1 },
      "smoke": { "ap": 1, "radius": 170, "rounds": 3, "cd": 3, "speed": 1.7 },
      "knife": {
        "feint": { "ap": 2, "radius": 160, "half": 52, "base": 30, "reaction": 0.7, "real": 0.55, "fast": 0.35 },
        "claw": { "ap": 1, "radius": 130, "half": 46, "base": 22, "reaction": 0.45 },
        "slash": { "ap": 1, "length": 180, "width": 64, "base": 24, "reaction": 0.4 },
        "pounce": { "ap": 2, "length": 340, "width": 72, "base": 28, "reaction": 0.55 },
        "sharpen": 1.5, "back": 240
      },
      "phase2": { "at": 0.5, "heal": 0.15, "ap": 2 }
    },
    "tauntGap": 3.5,
    "// taunts": "傑德的垃圾話（tauntGap＝同一個時機幾秒內不重複）；（使用者 12/26：他很愛噴垃圾話；台詞是使用者寫的）。每個時機一個 key，lines 留空的時機不會說話；說的機率是 chance",
    "taunts": {
      "start":     { "時機": "開戰（決鬥開始）", "chance": 1, "lines": ["追到這來了？ 行行好吧！"] },
      "reload":    { "時機": "換彈，亮出這一輪的子彈（牙彈／一般子彈）", "chance": 0.5, "lines": ["看好，我可不是甚麼狼心狗肺的傢伙"] },
      "hit":       { "時機": "一般子彈打中你", "chance": 0.4, "lines": ["夥計，這點本事？", "不過如此！"] },
      "perfect":   { "時機": "你完美閃避了他的攻擊", "chance": 0.7, "lines": ["有點東西啊？", "你這狗運確實能在這活"] },
      "dodge":     { "時機": "他閃開了你的技能", "chance": 0.6, "lines": ["我這牙可不是白斷的！", "狗急了也會跳牆！"] },
      "smoke":     { "時機": "丟出狼煙（煙霧彈）", "chance": 0.7, "lines": [] },
      "dynamite":  { "時機": "用狼爪丟出炸藥", "chance": 0.5, "lines": [] },
      "boom":      { "時機": "開槍引爆地上的炸藥", "chance": 0.5, "lines": [] },
      "knife":     { "時機": "拿出短刀、轉成近身戰", "chance": 0.8, "lines": [] },
      "feint":     { "時機": "假動作（作勢攻擊卻沒砍下去）", "chance": 0.7, "lines": ["冷靜點，夥計。", "我也得休息下吧？"] },
      "sharpen":   { "時機": "摩爪（強化下一次攻擊）", "chance": 0.6, "lines": ["例行的保養罷了。"] },
      "backstep":  { "時機": "突然後撤", "chance": 0.6, "lines": [] },
      "gun":       { "時機": "後撤後直接拔槍、轉回遠距離", "chance": 0.8, "lines": [] },
      "cigar":     { "時機": "第二階段：用槍點燃雪茄、抽一口（回血）", "chance": 1, "lines": ["沒帶火在身上，可真頭疼阿。"] },
      "twoGuns":   { "時機": "第二階段：拿出第二把槍", "chance": 1, "lines": ["捨不得孩子就套不著狼，是該活動活動了！"] },
      "low":       { "時機": "他的生命低於 25%", "chance": 1, "lines": [] },
      "playerLow": { "時機": "你的生命低於 30%", "chance": 1, "lines": ["你的狗命看來要交代在我身上了！"] },
      "miss":      { "時機": "你連續兩回合沒打中他", "chance": 0.8, "lines": [] }
    },
    "// defeat": "打贏之後：他不會被逮捕；他自己說這兩句（使用者 12/26 原文；12/27：對話框的說話人是他，不描述動作）；{you}＝你／你們",
    "defeat": [
      "呼...技術了得...我認輸了...不過，{you}和鎮上的人不同，似乎不是為了取我狗命來的...",
      "我知道你們上哪來的，我和你們是一類人，戴上這個交差吧，我一回去取回來，往後的路我罩著你們。"
    ],
    "// dlg": "傑德的對話框（使用者 12/27：顏色照 Boss 的樣子、字是「獠」）",
    "dlg": { "face": "獠", "color": "#7a5a42" },
    "// promise": "獠牙的承諾（使用者 12/27）：打贏傑德之後偷偷拿到（玩家不知道）。之後的 Boss 戰裡，生命低於 low 時再被打到，他丟狼煙擋下那一下、變成這場戰鬥的助戰（每場 Boss 戰一次）。hp＝玩家最大生命的幾倍、atk／df＝玩家的幾倍、base＝助戰時每一招的基礎傷害（鐵丸比他當 Boss 時重，不然打 Boss 只有 1 點）；掉到 lock（最大生命的比例）就鎖血撤退；助戰時一直用第二階段的招式（雙槍、牙彈、炸藥）打 Boss。台詞是 Claude 寫的（NPC）；{you}＝你／你們",
    "promise": { "low": 0.25, "hp": 0.6, "atk": 0.9, "df": 0.8, "lock": 0.01, "smokeRounds": 2, "base": { "bullet": 26, "fang": 20, "dynamite": 34 },
      "join": "說好的，往後的路我罩著{you}。", "retreat": "……就到這了，夥計。剩下的交給{you}。" },
    "// defeatSheriff": "傑德說完之後，警長那邊（項鍊只是拿去交差的，不是寶物；使用者 12/27）；{bounty}＝賞金",
    "defeatSheriff": "……這是「獠牙」的項鍊？好吧，交差就交差。賞金 {bounty} 金幣，拿去。",
    "gone": "這裡有人待過。地上有一圈被踩熄的營火、幾枚空彈殼……還有一道深深的爪痕，刻在最顯眼的地方。他比你先到——也比你先走。",
    "nobody": "沒有人敢提「獠牙」。"
  },
  "// morganLeak": "打倒其他亡命徒之後，他們吐露的、關於傑德的情報（隨機一句＋一條真的情報）",
  "morganLeak": [
    "「……你在找『獠牙』？哈，那你最好祈禱他沒在找你。」",
    "「我只知道一件事——他從不在同一個地方睡兩晚。」",
    "「我看過他一次。只有一次。他開槍的時候，連聲音都比子彈慢。」",
    "「告訴你也無妨，反正你活不過他。」"
  ],

  "// npcs": "鎮上的人（建築裡的 NPC，台詞可以改）：greet 招呼、fail 調查失敗時的回答",
  "npcs": {
    "saloon":    { "name": "酒保・老喬",     "face": "喬", "color": "#8a5a2a", "greet": "要喝什麼？牆上的通緝令自己看，選好了再跟我說。", "fail": ["那傢伙？沒聽說過。再來一杯？", "這種事你得問更醉的人。"] },
    "poker":     { "name": "賭徒・獨眼山姆", "face": "賭", "color": "#3a5a3a", "greet": "坐下吧，陌生人。贏了我，我就告訴你我知道的。輸了……錢就是我的。" },
    "townhall":  { "name": "鎮長・溫斯頓",   "face": "鎮", "color": "#6a4a6a", "greet": "賞金獵人？太好了。鏽水鎮的治安就拜託你了——鎮公所什麼都能幫，除了出錢。", "fail": ["巡邏隊的報告上沒寫到他。巡邏隊大概也不敢靠近。"] },
    "sheriff":   { "name": "警長・哈蘭",     "face": "警", "color": "#4a4a5a", "greet": "我老了，抓不動了。卷宗都在這裡，你自己翻。", "fail": ["這傢伙的卷宗是空的。"] },
    "bank":      { "name": "銀行經理・彭斯", "face": "銀", "color": "#3a5a6a", "greet": "請小聲一點。銀行最近被搶了兩次，大家都很緊張。", "fail": ["帳本上沒有可疑的紀錄。"] },
    "general":   { "name": "雜貨店的瑪蒂",   "face": "雜", "color": "#a86a4a", "greet": "罐頭、子彈、毯子、藥水，要什麼有什麼。", "fail": ["他沒來過我這裡。至少我沒看到。"] },
    "telegraph": { "name": "電報員・小佛瑞德", "face": "電", "color": "#5a6a3a", "greet": "嗒、嗒嗒、嗒——啊，抱歉，職業病。要發電報嗎？", "fail": ["線路上沒有他的消息。"] },
    "stable":    { "name": "馬夫・柯迪",     "face": "馬", "color": "#7a5a3a", "greet": "要租馬嗎？在這片荒野上，沒有馬的人走不到天黑。", "fail": ["蹄印太亂了，認不出來。"], "noHorse": "那傢伙沒騎馬——馬廄這裡查不到他。" },
    "smith":     { "name": "鐵匠・大個子奧圖", "face": "鐵", "color": "#5a3a2a", "greet": "（噹！噹！）……啊？有話快說。", "fail": ["沒見過。（噹！）"] },
    "hotel":     { "name": "旅館老闆娘・珍", "face": "旅", "color": "#a85a6a", "greet": "要住宿嗎？熱水澡另外算。", "fail": ["登記簿上沒有他的名字……當然，他們也不會用真名。"] },
    "station":   { "name": "站務員・老派特", "face": "站", "color": "#3a4a6a", "greet": "下一班車？誰知道呢。火車想來的時候就會來。", "fail": ["月台上沒見過這號人物。"] },
    "undertaker":{ "name": "殯儀館的莫提默", "face": "殯", "color": "#2a2a2a", "greet": "……要量尺寸嗎？不是？那你是來看他們的吧。", "fail": ["這幾具屍體看不出什麼。"] },
    "church":    { "name": "神父・奧馬利",   "face": "神", "color": "#e8e0d0", "greet": "願主保佑你，孩子。在這片土地上，你會需要祂的。" }
  },
  "// folk": "路上的鎮民打聽不到東西時說的話",
  "folkIdle": ["今天又是好天氣——熱死人的那種。", "聽說銀行又被搶了？", "別在中午出門，會被曬成肉乾。", "我家的牛昨天少了一頭。", "你是外地人吧？看你的靴子就知道。", "火車已經三天沒來了。"],
  "// cabinIdle": "荒野的空屋裡沒找到東西時",
  "cabinIdle": ["屋子裡只有灰塵和一隻受驚的蜥蜴。", "桌上有一副沒打完的牌，牌面上全是灰。", "牆上刻著好幾道計日的刻痕。", "灶裡的灰是冷的。"],
  "trackText": { "hit": "足跡還很新——他就躲在這附近，不會太遠", "wolf": "不是人的腳印。是狼的——可是步伐像人一樣，一直線往前走" },

  "// enemies": "一般敵人（手下、荒野的動物）",
  "enemies": {
    "wlGunman":  { "name": "亡命徒的槍手", "ai": "gunner", "color": "#6a5a4a", "face": "槍", "hp": 170, "atk": 28, "df": 7, "spd": 11, "ap": 3, "r": 26, "keep": 260, "style": "burst", "trait": "pack",
      "shot": { "name": "左輪", "ranged": true, "ap": 2, "length": 600, "width": 26, "base": 22, "reaction": 1.0, "sound": "sounds/pirate-gun.mp3" } },
    "wlBrawler": { "name": "亡命徒的打手", "ai": "wolf", "color": "#7a4a3a", "face": "打", "hp": 230, "atk": 30, "df": 10, "spd": 10, "ap": 3, "r": 30, "flank": 0.6, "style": "charge", "trait": "thickHide",
      "bite": { "name": "老拳", "ap": 1, "length": 110, "width": 70, "base": 24, "reaction": 0.85, "sound": "sounds/wolf-bite.mp3" },
      "pounce": { "name": "撲上來", "ap": 2, "length": 320, "width": 70, "base": 26, "reaction": 0.95, "cooldown": 2, "sound": "sounds/wolf-pounce.mp3" } },
    "wlCoyote":  { "name": "荒野郊狼", "ai": "wolf", "color": "#b8945a", "wolf": { "body": "#b8945a", "dark": "#7a5a32", "light": "#e0c896", "eye": "#e8b030" }, "hp": 120, "atk": 26, "df": 5, "spd": 14, "ap": 3, "r": 26, "flank": 0.9, "style": "hitRun", "trait": "pack",
      "bite": { "name": "撕咬", "ap": 1, "length": 110, "width": 60, "base": 20, "reaction": 0.85, "sound": "sounds/wolf-bite.mp3" },
      "pounce": { "name": "飛撲", "ap": 2, "length": 340, "width": 60, "base": 22, "reaction": 0.95, "cooldown": 2, "sound": "sounds/wolf-pounce.mp3" } },
    "wlRattler": { "name": "響尾蛇", "ai": "wolf", "color": "#a8884a", "hp": 100, "atk": 30, "df": 4, "spd": 12, "ap": 3, "r": 22, "flank": 0.5, "style": "frenzy", "trait": "ambush",
      "bite": { "name": "毒牙", "ap": 1, "length": 110, "width": 60, "base": 22, "reaction": 0.8, "sound": "sounds/wolf-bite.mp3" },
      "pounce": { "name": "彈射", "ap": 2, "length": 300, "width": 50, "base": 24, "reaction": 0.9, "cooldown": 2, "sound": "sounds/snake-hiss.mp3" } },
    "wlVulture": { "name": "禿鷹", "ai": "wolf", "fly": true, "color": "#3a2a2a", "hp": 100, "atk": 24, "df": 4, "spd": 14, "ap": 3, "r": 24, "flank": 0.9, "style": "hitRun", "trait": "evasive",
      "bite": { "name": "啄", "ap": 1, "length": 110, "width": 60, "base": 18, "reaction": 0.85, "sound": "sounds/wolf-bite.mp3" },
      "pounce": { "name": "俯衝", "ap": 2, "length": 360, "width": 60, "base": 22, "reaction": 0.95, "cooldown": 2, "sound": "sounds/eagle-2.mp3" },
      "sounds": { "move": "sounds/bird-wings.mp3" } }
  },
  "// groups": "地圖上的一群敵人＝戰鬥的變體",
  "groups": {
    "gang":     { "name": "亡命徒的手下", "xp": 560, "list": [["wlGunman", 460, 170], ["wlBrawler", 640, 220], ["wlGunman", 820, 170]] },
    "gang2":    { "name": "亡命徒的手下", "xp": 600, "list": [["wlBrawler", 520, 210], ["wlBrawler", 760, 210], ["wlGunman", 640, 140]] },
    "coyotes":  { "name": "荒野郊狼", "xp": 480, "list": [["wlCoyote", 440, 200], ["wlCoyote", 640, 160], ["wlCoyote", 840, 200]] },
    "rattlers": { "name": "響尾蛇", "xp": 420, "list": [["wlRattler", 520, 200], ["wlRattler", 760, 200]] },
    "vultures": { "name": "禿鷹", "xp": 440, "list": [["wlVulture", 460, 160], ["wlVulture", 640, 120], ["wlVulture", 820, 160]] }
  }
});
