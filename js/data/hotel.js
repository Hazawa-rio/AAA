/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/hotel.js": "20270101011917" });
// #RS12344 客房服務（A；使用者 12/30；liminal space 系列）的數值、文字
//   程式：js/maps/rs12344.js、js/worlds/rs12344.js（探索）、js/hotel.js（戰鬥）
//   固定地圖（使用者畫的結構）：上下兩條橫的走廊、四條直的走廊，直走廊中間是電梯間
//   住戶：彼此相食的實體，會突然用斧頭劈開房門追人；餐車可以推去擋住房門（只能擋門）
//   電梯：按鈕要等很久；門開了走進去＝隨機直接離開（正規化），或到會議室（經理 Boss，很好的寶物，可以按關門不進去）
RPG.Data.add("hotel", {
  "map": {
    "w": 6200, "h": 4600, "cw": 240,
    "vx": [900, 2400, 3900, 5300], "vy": [200, 4400],
    "hy": [800, 3800], "hx": [[300, 5800], [60, 6000]],
    "lobbyY": 2300, "lobby": [600, 440],
    "doorGap": 300, "doorW": 70,
    "arrive": { "x": 1650, "y": 800 },
    "carts": [[1250, 800], [2000, 800], [3150, 800], [4600, 800], [5600, 800], [700, 3800], [1600, 3800], [3100, 3800], [4500, 3800], [5700, 3800], [900, 400], [900, 1500], [900, 3100], [2400, 1400], [2400, 3200], [3900, 1600], [3900, 3000], [3900, 4200], [5300, 1500], [5300, 3100]],
    "// ": "vx＝直走廊的中心 x、vy＝直走廊的上下端；hy＝橫走廊的中心 y、hx＝各自的左右端；cw＝走廊寬；電梯間在每條直走廊的 lobbyY；carts＝餐車的位置"
  },
  "guest": { "speed": 0.86, "growSpeed": 0.06, "eatTime": 2.5, "eatDist": 56, "giveUp": 1900, "max": 5, "hurt": 0.15, "// ": "住戶：速度＝玩家的 0.86 倍；每吃掉一隻 +6%；吃的時候停 eatTime 秒；離你 giveUp 以上而且不在畫面裡就放棄；最多同時 max 隻在走廊上；劈門的時候站在門前＝生命 −15%" },
  "burst": { "every": [14, 22], "feastEvery": [3, 5], "near": [450, 1100], "warn": 1.4, "liftMul": 2, "// ": "劈門：每 every 秒挑一扇離你 near 範圍內的門（用餐時間 feastEvery 秒）；warn 秒前斧刃先劈穿門板；電梯在等的時候，電梯間附近的門 ×liftMul 容易被劈" },
  "feast": { "first": 120, "every": 160, "dur": 30, "warn": 8, "speed": 1.12, "// ": "用餐時間（週期事件）：走廊的燈變紅、到處都在劈門、住戶變快" },
  "stalk": { "noise": { "walk": 360, "sneak": 70 }, "think": { "aware": 0.25, "memory": 1.5, "search": 7, "searchR": 320 }, "sight": 560, "fov": 1.15, "sniff": 0.3, "// ": "共用追逐系統（js/stalk.js）在客房服務的數值（使用者 12/31：深入逃脫）：住戶耳朵很好（一般走路 360 外都聽得到、小步走 70）；看得到 sight 遠、左右各 fov 弧度；跟丟之後還記得 1.5 秒、在附近搜索 7 秒；搜索的住戶走到你躲的布草櫃前面，sniff 的機率會把櫃門拉開。用餐時間照舊：住戶知道你在哪（全知）" },
  "fire": { "y": [1710, 2910], "chop": 4, "feastChop": 2.5, "// ": "防火門：每條直走廊在電梯間上下各一道（y）；預設開著，點一下關上／打開（有人站在門口關不起來）。關上的門擋路、擋視線；住戶走不過去就繞路，繞不過去就用斧頭劈，劈 chop 秒（用餐時間 feastChop 秒）門就壞了、永遠開著" },
  "closets": { "name": "布草櫃", "// ": "布草櫃（藏身處）：走廊的盡頭、電梯間的角落；位置由 js/worlds/rs12344.js 照走廊算出來" },
  "bottle": 0.5,
  "lift": { "wait": [70, 100], "open": 20, "leave": 0.55, "// ": "電梯：按下去要等 wait 秒；門開 open 秒；走進去 leave 的機率直接離開，其他是會議室" },
  "cart": { "supply": 0.45, "heal": 0.35, "tip": [15, 40], "tipChance": 0.35, "push": 0.72, "// ": "餐車：supply 的機率有東西（客房服務餐回生命 35%；tipChance 還附小費）；推著走速度 ×0.72" },
  "text": {
    "intro": "地毯是暗紅色的，長得看不到盡頭。兩邊的門一扇接著一扇，門牌號碼一路往下數。走廊盡頭的電梯間亮著燈。\n不知道哪一扇門後面，傳來像是在吃東西的聲音——很多張嘴，一起在吃。",
    "introNet": "（走出電梯的時候你們明明在一起——門一關，其他人都不見了。）",
    "burstWarn": "{room} 號房的門板裂開了——斧刃從裡面劈了出來。",
    "burst": "{room} 號房的門被劈開了。",
    "blocked": "斧頭劈在餐車上。{room} 號房的門板晃了一下，沒有開。",
    "axeHit": "門一劈開，斧頭就砍在你身上。（生命 −{hp}）",
    "eat": "兩個住戶撞在一起——其中一個張開嘴，把另一個吃了下去。",
    "feastWarn": "叮——「親愛的住客您好，客房服務的晚餐時間即將開始。」",
    "feastOn": "走廊的燈一盞一盞變紅。整條走廊的門後面，同時響起磨斧頭的聲音。",
    "feastOff": "燈變回暖黃色。走廊安靜下來，只剩下咀嚼的聲音。",
    "cartLook": "一台客房服務的餐車，銀色的餐蓋擦得很亮。",
    "cartFood": "餐蓋底下是一份還溫熱的客房服務餐。你吃了。（生命 +{hp}）",
    "cartTip": "餐盤底下壓著一個小費信封。（+{n} 金幣）",
    "cartEmpty": "餐蓋底下什麼都沒有。只有一張帳單，上面的房號被劃掉了。",
    "push": "你推著餐車。點一扇門＝把餐車擋在門口；點餐車＝放開。",
    "pushBlock": "你把餐車卡在 {room} 號房的門口。",
    "release": "你放開了餐車。",
    "unblock": "你把餐車從 {room} 號房門口拉開了。",
    "liftPress": "你按下了電梯按鈕。樓層燈停在很高很高的地方，慢慢地、慢慢地往下數。",
    "liftWaiting": "電梯還在路上。（還要 {s} 秒）",
    "liftOpen": "叮。電梯到了——門開著，{s} 秒後會關上。",
    "liftClosed": "電梯門關上了，往上走了。",
    "liftEnter": "你走進電梯。按鈕上沒有樓層，只有「開」和「關」。門自己關上了。",
    "liftLeave": "電梯一直往下、往下……門打開的時候，外面是一個很普通的大廳。有人在櫃台後面抬起頭：「退房嗎？」",
    "liftMeeting": "門打開了。外面是一間會議室——長桌旁擠滿了住戶，正在互相撕咬。最裡面站著一個很大很大的東西，身上嵌著好幾張住戶的臉。它轉過頭來：「您好，我是這裡的經理。」",
    "meetingGo": "走進會議室",
    "meetingBack": "按「關」",
    "meetingBackSay": "你一直按「關」。門慢慢合上，經理的臉卡在門縫裡看著你，直到最後。電梯回到了走廊這一層。",
    "bossWon": "經理倒在長桌上，吐出了一堆還沒消化完的住戶。它的口袋裡掉出一張房卡。\n電梯門還開著。",
    "bossLeave": "搭電梯離開",
    "won": "逃出去了",
    "goal": "叫電梯，走進去（電梯可能直接離開，也可能停在會議室）",
    "dead": "斧頭落下來的時候，你聽到走廊另一頭也在吃東西的聲音。",
    "lobby": "電梯間",
    "fireClose": "你把防火門拉上了。",
    "fireOpen": "你推開了防火門。",
    "fireBusy": "門口有東西擋著，關不起來。",
    "fireChop": "防火門的另一邊傳來斧頭劈門的聲音——",
    "fireBroke": "防火門被劈開了。",
    "fireBroken": "這道防火門已經被劈壞了，關不起來。",
    "hideIn": "你躲進了布草櫃，從門縫往外看。（點一下出來）",
    "hideOut": "你從布草櫃裡出來。",
    "sniffed": "櫃門被拉開了——一張白色的臉貼在門縫外面。",
    "bottle": "餐車下層滾出一個空酒瓶，你撿了起來。（行囊：可以丟出去引開住戶）"
  },
  "enemies": {
    "rsGuest": { "name": "住戶", "ai": "bossKit", "color": "#1a1a1a", "hp": 380, "atk": 34, "df": 12, "spd": 13, "ap": 3, "r": 28 },
    "rsGorged": { "name": "吃飽的住戶", "ai": "bossKit", "color": "#1a1a1a", "hp": 640, "atk": 40, "df": 14, "spd": 12, "ap": 3, "r": 36 },
    "rsManager": { "name": "經理", "ai": "bossKit", "color": "#0a0a0a", "hp": 5600, "atk": 44, "df": 16, "spd": 12, "ap": 5, "r": 70, "bigBar": true }
  },
  "kits": {
    "rsGuest": { "help": "住戶：劈門（很長的直線衝刺）、亂砍（身邊一圈）。牠們會吃掉倒下的同類", "keep": 90, "moves": [{ "use": "line", "name": "劈門", "dash": true, "ap": 2, "cd": 0, "range": 700, "length": 620, "width": 70, "base": 26, "reaction": 0.9 }, { "use": "spin", "name": "亂砍", "radius": 110, "ap": 2, "cd": 1, "base": 22, "reaction": 0.95 }] },
    "rsGorged": { "help": "吃飽的住戶：劈門、亂砍、丟斧頭（一扇彈幕）", "keep": 120, "moves": [{ "use": "line", "name": "劈門", "dash": true, "ap": 2, "cd": 0, "range": 700, "length": 620, "width": 90, "base": 30, "reaction": 0.9 }, { "use": "barrage", "name": "丟斧頭", "pattern": "fan", "kind": "rsAxe", "n": 5, "waves": 2, "spread": 50, "interval": 0.45, "speed": 260, "r": 12, "base": 16, "ap": 2, "cd": 1 }, { "use": "spin", "name": "亂砍", "radius": 110, "ap": 2, "cd": 1, "base": 24, "reaction": 0.95 }] },
    "rsManager": {
      "help": "經理：吞了很多住戶的東西。回合開始時會吃掉身邊的住戶回血（別讓牠們靠近經理）。斧頭風暴（彈幕）、吐出住戶（叫住戶）、臉（一圈一圈的臉）、會議桌（整排的長條）",
      "keep": 260,
      "moves": [
        { "use": "barrage", "name": "斧頭風暴", "pattern": "fan", "kind": "rsAxe", "n": 7, "waves": 3, "spread": 70, "interval": 0.4, "speed": 250, "r": 12, "base": 14, "ap": 2, "cd": 0 },
        { "use": "call", "kind": "rsGuest", "ap": 2, "max": 3, "n": 2, "line": "「請兩位住客到前面來。」" },
        { "use": "barrage", "name": "臉", "pattern": "ring", "kind": "rsFace", "n": 16, "waves": 3, "twist": 11, "interval": 0.55, "speed": 210, "r": 12, "base": 13, "ap": 2, "cd": 1 },
        { "use": "lanes", "name": "會議桌", "width": 70, "gap": 150, "ap": 2, "cd": 1, "base": 20, "reaction": 1.05 },
        { "use": "spin", "name": "吞嚥", "radius": 110, "ap": 2, "cd": 1, "base": 28, "reaction": 1.1 },
        { "use": "barrage", "name": "滿嘴的臉", "p2": true, "pattern": "spiral", "kind": "rsFace", "arms": 5, "ticks": 14, "step": 15, "interval": 0.15, "speed": 230, "r": 11, "base": 12, "ap": 2, "cd": 1 },
        { "use": "rain", "name": "退房通知", "p2": true, "pattern": "around", "n": 8, "radius": 90, "spread": 320, "stagger": 0.1, "ap": 2, "cd": 2, "base": 22, "reaction": 1.1 }
      ],
      "phase2": { "line": "「本店……二十四小時……為您服務……」", "say": "經理身上的臉一起張開了嘴。", "name": "經理・營業中", "banner": "營業中", "heal": 0.08, "ap": 1 }
    }
  },
  "devour": { "dist": 170, "heal": 0.06, "// ": "經理：自己的回合開始時，吃掉 dist 內的一個住戶，回 heal 的最大生命" },
  "groups": {
    "rsOne": { "name": "住戶追上來了", "xp": 480, "list": [["rsGuest", 640, 170]] },
    "rsGorged": { "name": "吃飽的住戶追上來了", "xp": 760, "list": [["rsGorged", 640, 160]] },
    "rsFeast": { "name": "用餐時間", "xp": 1100, "list": [["rsGorged", 640, 140], ["rsGuest", 430, 200], ["rsGuest", 850, 200]] },
    "rsMeeting": { "name": "會議室——經理", "xp": 6000, "boss": true, "list": [["rsManager", 640, 150], ["rsGuest", 400, 260], ["rsGuest", 880, 260]] }
  },
  "drops": { "rsGuest": [{ "item": "rsKey", "chance": 0.35 }], "rsGorged": [{ "item": "rsKey", "chance": 0.6 }, { "item": "rsWatch", "chance": 0.35 }], "rsManager": [{ "item": "rsWatch", "chance": 1 }] },
  "risk": { "time": 30, "timeCap": 20, "feast": 4, "shake": 1, "fled": 1, "win": { "rsOne": 2, "rsGorged": 4, "rsFeast": 7, "rsMeeting": 15 }, "// ": "險境值（使用者 1/1：高風險時空要有高報酬）：在裡面每撐 time 秒 +1（最多 timeCap）、撐過一次用餐時間 +feast、甩開一隻在追你的住戶 +shake、撤退成功 +fled、打贏（照那一場的 variant）+win" },
  "escape": { "coins": 250, "xp": 500, "license": 600, "per": { "coins": 45, "xp": 90, "license": 70 }, "cap": 80, "// ": "逃出獎勵：搭電梯離開（不論是不是打倒經理之後）就拿＝底 + 險境值 × per（險境值最多算 cap）；死在裡面什麼都沒有" },
  "treasure": "rsMasterKey"
});
