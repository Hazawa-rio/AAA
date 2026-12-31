/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/items.js": "20270101011917" });
// 道具（行囊 bag.items）、寶物（items.list、稀有度 items.rarity）、魔物圖鑑的名字與說明（bestiary.name、bestiary.desc）。
// 一整個 JSON：只改引號裡的字、數字；「// 開頭的 key」是原本寫在程式旁邊的說明，不會放進遊戲。機制在 js/data.js。
RPG.Data.add("bag.items", {
  "noHeatPack": {"name": "暖暖包", "desc": "極星七號留下的暖暖包。在無人響應的雪原上使用：體溫 +40", "color": "#e8a040", "icon": "heatpack", "stack": 9, "field": true, "sell": 4},
  "// 入場道具": "S 級時空的入場道具（使用者 12/26：可以作為商品）：時空驛站的票務窗口賣；在驛站的委託欄出示就能直接出發（js/worlds/st00001.js）",
  "lbTicket": {"name": "洛比遊戲秀參加券", "desc": "「ADMIT ONE・參加券」。時空驛站的票務窗口有賣。在時空驛站的委託欄出示，就能直接從驛站出發去洛比遊戲秀（S 級，委託會自動接下）", "color": "#f8e060", "icon": "ticket", "stack": 1, "price": 120, "sell": 20, "entry": "LB51726"},
  "swLetter": {"name": "索德綜合學院推薦信", "desc": "蓋好學院鋼印、內容還空著的推薦信。時空驛站的票務窗口有賣。在時空驛站的委託欄出示：寫好信、遞交，就能直接從驛站出發去索德綜合學院（S 級）", "color": "#e8dcc0", "icon": "letter", "stack": 1, "price": 150, "sell": 25, "entry": "SW00003"},
  "wwDraft": {"name": "緊急徵集令", "desc": "一張蓋著紅色印章的徵兵令。在時空驛站的委託欄出示，就能直接出發去壕溝和血（S 級，時空做好之後才買得到）", "color": "#8a6a4a", "icon": "form", "stack": 1, "price": 140, "sell": 20, "entry": "WW00001"},
  "pdForm": {"name": "學派入會申請書", "desc": "悖論的學派入會申請書。在時空驛站的委託欄出示，就能直接出發去悖論（S 級，時空做好之後才買得到）", "color": "#c8c0e8", "icon": "form", "stack": 1, "price": 140, "sell": 20, "entry": "PD11111"},
  "// 冒險者協會": "#AG00001 冒險者協會的道具屋才買得到的專屬道具（使用者 12/27；數值是 Claude 定的、暫定）",
  "agElixir": {"name": "冒險者的萬能藥", "desc": "協會的道具屋特製。回復 45% 生命，並解除負面狀態", "color": "#e8506a", "icon": "potion", "stack": 5, "use": {"hp": 0.45, "cleanse": true}, "field": true, "battle": true, "price": 90, "sell": 30},
  "agEther": {"name": "魔力結晶水", "desc": "泡著魔力結晶的清水。回復 60% 魔力", "color": "#4a8ae0", "icon": "vial", "stack": 5, "use": {"mp": 0.6}, "battle": true, "price": 70, "sell": 25},
  "agBomb": {"name": "爆裂魔石", "desc": "注入了火之魔力的石頭。戰鬥中使用：身邊 170 內的敵人受到 30 點傷害", "color": "#e8662c", "icon": "crystal", "stack": 5, "use": {"blast": 30, "radius": 170}, "battle": true, "price": 80, "sell": 25},
  "agHolyWater": {"name": "聖水", "desc": "教會祝福過的水。戰鬥中使用：最近的敵人虛弱（傷害降低）2 回合", "color": "#a8d8f0", "icon": "drop", "stack": 5, "use": {"weak": 2}, "battle": true, "price": 60, "sell": 20},
  "agScroll": {"name": "守護卷軸", "desc": "念出上面的咒文，身邊浮現光之盾。戰鬥中使用：得到最大生命 25% 的護盾", "color": "#d8b84a", "icon": "paper", "stack": 5, "use": {"shield": 0.25}, "battle": true, "price": 75, "sell": 25},
  "agHaste": {"name": "疾風藥", "desc": "喝了腳步會變輕。戰鬥中使用：回復 2 點行動點", "color": "#58b368", "icon": "potion", "stack": 3, "use": {"ap": 2}, "battle": true, "price": 110, "sell": 35},
  "// 浮世瀧月坂": "#UY04150 浮世瀧月坂（日式妖怪主題的花街；使用者 12/28）小間物屋的專屬道具（數值暫定）",
  "ukOmamori": {"name": "御守", "desc": "小間物屋賣的護身符。戰鬥中使用：得到最大生命 25% 的護盾", "color": "#c8302a", "icon": "paper", "stack": 5, "use": {"shield": 0.25}, "battle": true, "price": 70, "sell": 22},
  "ukOfuda": {"name": "封魔的護符", "desc": "貼在妖怪身上的符。戰鬥中使用：最近的敵人虛弱（傷害降低）2 回合", "color": "#e8dcc0", "icon": "paper", "stack": 5, "use": {"weak": 2}, "battle": true, "price": 60, "sell": 20},
  "ukKitsunebi": {"name": "裝在瓶裡的狐火", "desc": "一打開就會飛出去的青白色火焰。戰鬥中使用：身邊 170 內的敵人受到 30 點傷害", "color": "#7ad8f0", "icon": "vial", "stack": 5, "use": {"blast": 30, "radius": 170}, "battle": true, "price": 80, "sell": 25},
  "ukDango": {"name": "月見糰子", "desc": "茶屋的招牌點心。回復 30% 生命", "color": "#f4ecd8", "icon": "berry", "stack": 8, "use": {"hp": 0.3}, "field": true, "battle": true, "price": 30, "sell": 8},
  "// 妖怪、異世界的掉落物": "使用者 12/29：一般魔物也會掉落素材（據點的商店收；之後拿來合成）",
  "ykLanternPaper": {"name": "破掉的提燈紙", "desc": "提燈小鬼身上撕下來的紙，還有一點溫度。可以賣給商店。戰鬥中：蓋住最近的敵人的眼睛（破綻 1 回合）", "color": "#e8902a", "icon": "paper", "stack": 20, "sell": 10, "mat": true, "use": {"flaw": 1}, "battle": true},
  "ykUmbrellaRib": {"name": "唐傘的傘骨", "desc": "唐傘妖怪的竹子傘骨。可以賣給商店。戰鬥中：射向最近的敵人（傷害 18）", "color": "#c84a3a", "icon": "stick", "stack": 20, "sell": 10, "mat": true, "use": {"hurt": 18}, "battle": true},
  "ykBeads": {"name": "一目小僧的念珠", "desc": "小和尚掉的念珠。可以賣給商店。戰鬥中：解除自己的負面狀態", "color": "#4a6aa8", "icon": "bells", "stack": 20, "sell": 14, "mat": true, "use": {"cleanse": true}, "battle": true},
  "ykEmber": {"name": "鬼火的餘燼", "desc": "青白色的小火，放在手上也不燙。可以賣給商店。戰鬥中：在身邊炸開（範圍傷害 16）", "color": "#7ad8f0", "icon": "orb", "stack": 20, "sell": 12, "mat": true, "use": {"blast": 16, "radius": 150}, "battle": true},
  "ykOniHorn": {"name": "鬼的角", "desc": "赤鬼、青鬼折斷的角，又硬又重。可以賣給商店。戰鬥中：砸向最近的敵人（傷害 30）", "color": "#f4ecd8", "icon": "fang", "stack": 20, "sell": 24, "mat": true, "use": {"hurt": 30}, "battle": true},
  "ykCucumber": {"name": "河童的小黃瓜", "desc": "河童最寶貝的小黃瓜，又脆又甜。回復 15% 生命；也可以賣給商店", "color": "#5aa85a", "icon": "leaf", "stack": 20, "sell": 6, "mat": true, "use": {"hp": 0.15}, "field": true, "battle": true},
  "ykRiverStone": {"name": "川獺的河石", "desc": "川獺收集的圓石頭，磨得很光滑。可以賣給商店。戰鬥中：丟向最近的敵人（傷害 14）", "color": "#8a8a92", "icon": "ore", "stack": 20, "sell": 7, "mat": true, "use": {"hurt": 14}, "battle": true},
  "ykFoxFur": {"name": "化狐的毛", "desc": "一撮金黃色的狐狸毛，摸起來暖暖的。可以賣給商店。戰鬥中：讓最近的敵人看花了眼（麻痺 1 回合）", "color": "#e8902a", "icon": "pelt", "stack": 20, "sell": 14, "mat": true, "use": {"slow": 1}, "battle": true},
  "ykCrowFeather": {"name": "烏天狗的羽毛", "desc": "又黑又亮的羽毛，搧一下就起風。可以賣給商店。戰鬥中：回復 1 行動點", "color": "#2a2a3a", "icon": "feather", "stack": 20, "sell": 20, "mat": true, "use": {"ap": 1}, "battle": true},
  "ykCedarBark": {"name": "木靈的杉皮", "desc": "木靈掉下來的樹皮，聞起來很香。可以賣給商店。戰鬥中：給自己一層護盾（生命上限的 20%）", "color": "#8a6a3a", "icon": "leaf", "stack": 20, "sell": 18, "mat": true, "use": {"shield": 0.2}, "battle": true},
  "igGoblinTooth": {"name": "哥布林的牙", "desc": "歪歪扭扭的黃牙。可以賣給商店。戰鬥中：丟向最近的敵人（傷害 16）", "color": "#c8b870", "icon": "fang", "stack": 20, "sell": 8, "mat": true, "use": {"hurt": 16}, "battle": true},
  "igBone": {"name": "骷髏的骨頭", "desc": "還會自己喀喀動的骨頭。可以賣給商店。戰鬥中：丟向最近的敵人，讓牠虛弱（1 回合）", "color": "#e8e0d0", "icon": "stick", "stack": 20, "sell": 10, "mat": true, "use": {"weak": 1}, "battle": true},
  "igGolemCore": {"name": "魔像的核心", "desc": "石頭魔像胸口的符文石。可以賣給商店。戰鬥中：給自己一層護盾（生命上限的 30%）", "color": "#8a7a6a", "icon": "core", "stack": 20, "sell": 30, "mat": true, "use": {"shield": 0.3}, "battle": true},
  "igMimicCoin": {"name": "寶箱怪的金牙", "desc": "寶箱怪咬人用的金牙——是真的金子。可以賣給商店（很值錢）", "color": "#e8c040", "icon": "ring", "stack": 20, "sell": 45, "mat": true},
  "igSpiritDust": {"name": "幽靈的殘渣", "desc": "亡靈消散後留下的藍色粉末。可以賣給商店。戰鬥中：撒向最近的敵人，讓牠破防（1 回合）", "color": "#8ab8e8", "icon": "crystal", "stack": 20, "sell": 16, "mat": true, "use": {"defDown": 1}, "battle": true},
  "igScale": {"name": "龍族的鱗片", "desc": "火蜥蜴、飛龍、海蛇身上掉下來的鱗片。可以賣給商店。戰鬥中：給自己一層護盾（生命上限的 25%）", "color": "#c84a3a", "icon": "scale", "stack": 20, "sell": 22, "mat": true, "use": {"shield": 0.25}, "battle": true},
  "igFeather": {"name": "魔鳥的羽毛", "desc": "哈比、獅鷲的羽毛。可以賣給商店。戰鬥中：回復 1 行動點", "color": "#c8a870", "icon": "feather", "stack": 20, "sell": 18, "mat": true, "use": {"ap": 1}, "battle": true},
  "igHolyBadge": {"name": "聖騎士團的徽章", "desc": "試煉場的見習騎士別在胸口的徽章。可以賣給商店。戰鬥中：解除自己的負面狀態", "color": "#e8d070", "icon": "nameplate", "stack": 20, "sell": 20, "mat": true, "use": {"cleanse": true}, "battle": true},
  "igOrcTusk": {"name": "獸人的獠牙", "desc": "又粗又彎的獠牙。可以賣給商店。戰鬥中：砸向最近的敵人（傷害 26）", "color": "#d8c8a0", "icon": "fang", "stack": 20, "sell": 18, "mat": true, "use": {"hurt": 26}, "battle": true},
  "ykMaskShard": {"name": "碎掉的能面", "desc": "一片裂開的能面，還看得出表情。可以賣給商店。戰鬥中：嚇最近的敵人一跳（破綻 1 回合）", "color": "#fbf6ea", "icon": "paper", "stack": 20, "sell": 12, "mat": true, "use": {"flaw": 1}, "battle": true},
  "ykOldArrow": {"name": "古戰場的斷箭", "desc": "插在荒原上的舊箭，箭羽已經掉光了。可以賣給商店。戰鬥中：射向最近的敵人（傷害 16）", "color": "#8a7a5a", "icon": "stick", "stack": 20, "sell": 9, "mat": true, "use": {"hurt": 16}, "battle": true},
  "ykSoap": {"name": "澡堂的肥皂", "desc": "滑溜溜的肥皂。可以賣給商店。戰鬥中：丟到最近的敵人腳下，讓牠滑一跤（麻痺 1 回合）", "color": "#f4f0e8", "icon": "ore", "stack": 20, "sell": 10, "mat": true, "use": {"slow": 1}, "battle": true},
  "ppScrap": {"name": "紙屑", "desc": "從紙的城鎮的敵人身上掉下來的紙屑，有的一面印著字、一面是灰的。可以賣給商店", "color": "#e8e4d8", "icon": "ore", "stack": 20, "sell": 24, "mat": true},
  "mtScale": {"name": "信徒的鱗片", "desc": "從月之信徒的面紗底下掉下來的鱗片，在月光下會變色。可以賣給商店", "color": "#7ab8c8", "icon": "ore", "stack": 20, "sell": 26, "mat": true},
  "stCan": {"name": "空罐", "desc": "喝完的空罐。在會追人的地方，從行囊丟出去：落地的聲音會把附近的引過去（聲音範圍 380）", "color": "#c8ccd4", "icon": "potion", "stack": 5, "use": {"throw": 380}, "sell": 1},
  "stBottle": {"name": "空酒瓶", "desc": "客房服務餐車上的空酒瓶。在會追人的地方，從行囊丟出去：摔碎的聲音很大，會把附近的引過去（聲音範圍 480）", "color": "#5a8a5a", "icon": "potion", "stack": 5, "use": {"throw": 480}, "sell": 2},
  "slCoffee": {"name": "罐裝咖啡", "desc": "販賣機的罐裝咖啡，冰的。在打烊後的商場裡喝：清醒度 +30", "color": "#6a4a2a", "icon": "potion", "stack": 5, "field": true, "use": {"sanity": 30}, "sell": 6},
  "slEnergy": {"name": "極限電流", "desc": "螢光藍的能量飲料，喝了心跳很快。45 秒內移動速度 ×1.5", "color": "#3ac8e8", "icon": "potion", "stack": 3, "field": true, "use": {"rush": 45}, "sell": 10},
  "mjEye": {"name": "多色的眼珠", "desc": "呢喃肉塊（A 型）身上掉下來的眼珠，藍的、綠的、黑的。放在手心裡還會轉。可以拿去合成", "color": "#2a9ae8", "icon": "ore", "stack": 20, "sell": 20, "mat": true},
  "mjTooth": {"name": "白色的牙", "desc": "呢喃肉塊（B 型）嘴裡的牙，很白、很整齊，像人的牙。可以拿去合成", "color": "#f4f4f0", "icon": "ore", "stack": 20, "sell": 34, "mat": true},
  "fsCore": {"name": "天型的核心碎片", "desc": "天型胸口的藍色核心碎掉的一角，摸起來還在微微震動。可以賣給商店", "color": "#2a9ae8", "icon": "ore", "stack": 20, "sell": 40, "mat": true},
  "fsGear": {"name": "制動人偶的上鍊鑰匙", "desc": "從制動人偶背上拔下來的黃銅鑰匙。轉一圈，它會自己再轉回去。可以賣給商店", "color": "#c8a040", "icon": "ore", "stack": 20, "sell": 32, "mat": true},
  "rsKey": {"name": "被啃過的房卡", "desc": "住戶身上掉出來的房卡，邊緣有齒痕。上面的房號對不上任何一扇門。可以賣給商店", "color": "#c8a040", "icon": "ore", "stack": 20, "sell": 28, "mat": true},
  "rsWatch": {"name": "住客的懷錶", "desc": "吃飽的住戶吐出來的懷錶，錶蓋內側刻著一個退房日期——早就過了。很值錢，可以賣給商店", "color": "#d8b040", "icon": "ore", "stack": 20, "sell": 160, "mat": true},
  "slKeys": {"name": "店長的鑰匙圈", "desc": "店長（機器人）腰上的一大串鑰匙，每一把都開得了一間不存在的倉庫。很值錢，可以賣給商店", "color": "#b8b8c8", "icon": "ore", "stack": 20, "sell": 150, "mat": true},
  "slTag": {"name": "店員的名牌", "desc": "從店員（機器人）身上拆下來的名牌，上面的名字被磨掉了。可以賣給商店", "color": "#d8d8e0", "icon": "ore", "stack": 20, "sell": 30, "mat": true},
  "lsBadge": {"name": "元帥的徽章", "desc": "聖域裡人人胸前都別著的五角星徽章。背面刻著編號——每一個信徒都有編號。可以賣給商店", "color": "#c8a040", "icon": "ring", "stack": 20, "sell": 22, "mat": true},
  "lsGoldBar": {"name": "私藏金條", "desc": "藏在聖域寶盒裡的金條，蓋著元帥的徽章。信徒捐出來的金器，有一部分就變成了這個。可以拿來合成，也可以賣給商店", "color": "#f0c840", "icon": "ore", "stack": 20, "sell": 120, "mat": true},
  "lsGoldShard": {"name": "神座的黃金碎片", "desc": "從元帥的黃金聖像上剝下來的金子。很重，很亮，裡面是空的。可以賣給商店", "color": "#e8c050", "icon": "ore", "stack": 20, "sell": 90, "mat": true},
  "ykScrollScrap": {"name": "妖怪繪卷的殘頁", "desc": "妖怪 Boss 身上偶爾掉下來的繪卷殘頁，上面畫著說不出名字的妖怪。在浮世瀧月坂可以拿來描繪刻印（合成）。可以賣給商店", "color": "#c8a868", "icon": "paper", "stack": 20, "sell": 30, "mat": true},
  "ykSoot": {"name": "煙灰", "desc": "煙小鬼留下的煙灰。可以賣給商店。戰鬥中：撒向最近的敵人，讓牠破防（1 回合）", "color": "#5a5a62", "icon": "crystal", "stack": 20, "sell": 12, "mat": true, "use": {"defDown": 1}, "battle": true},
  "ykKamaSalve": {"name": "鐮鼬的傷藥", "desc": "鐮鼬三兄弟的老三調的藥，擦了就不痛。回復 35% 生命", "color": "#8ac86a", "icon": "vial", "stack": 5, "sell": 20, "use": {"hp": 0.35}, "field": true, "battle": true},
  "// 逸世奇旅": "#RT40217 逸世奇旅（郊區的加油站）的便利商店賣的零食（使用者 12/28；數值暫定）",
  "rtHotdog": {"name": "加油站的熱狗", "desc": "在滾輪上轉了不知道多久的熱狗。回復 30% 生命", "color": "#c8603a", "icon": "hotdog", "stack": 5, "use": {"hp": 0.3}, "field": true, "battle": true, "price": 28, "sell": 8},
  "rtChips": {"name": "洋芋片", "desc": "鹽味的。回復 15% 生命", "color": "#e8c040", "icon": "fries", "stack": 8, "use": {"hp": 0.15}, "field": true, "battle": true, "price": 12, "sell": 3},
  "rtCoffee": {"name": "罐裝咖啡", "desc": "微糖。戰鬥中回復 40% 魔力", "color": "#6a4a2a", "icon": "can", "stack": 5, "use": {"mp": 0.4}, "battle": true, "price": 25, "sell": 7},
  "rtEnergy": {"name": "能量飲料", "desc": "喝了心跳會變快。戰鬥中回復 1 點行動點", "color": "#3ac85a", "icon": "can", "stack": 3, "use": {"ap": 1}, "battle": true, "price": 55, "sell": 15},
  "lqHair": {"name": "濕漉漉的頭髮", "desc": "溺亡者留下的一撮頭髮，怎麼擰都還在滴水。不值什麼錢", "color": "#3a3a48", "icon": "drop", "stack": 20, "price": 0, "sell": 3},
  "// 歡樂大王的樂透店": "#HL07777 歡樂大王的樂透店抽到的道具（使用者 12/28）",
  "lotSurprise": {"name": "驚喜箱", "desc": "樂透的安慰獎。下次戰鬥開始時會自動打開——可能是全場攻擊、負面狀態、噴出小怪，也可能是增益", "color": "#e8402a", "icon": "cube", "stack": 3, "price": 0, "sell": 5},
  "lotTicket": {"name": "命運的出口券", "desc": "樂透的小獎。上面印著一個時空的代號——在可以離開的地方使用，就從那裡出發", "color": "#d8a838", "icon": "ticket", "stack": 1, "use": {"goto": "ticket"}, "field": true, "price": 0, "sell": 20},
  "lotToken": {"name": "通往高級時空的信物", "desc": "樂透的大獎。一枚刻著高級時空代號的金色信物——在可以離開的地方使用，就前往那個時空", "color": "#f2c040", "icon": "nameplate", "stack": 1, "use": {"goto": "token"}, "field": true, "price": 0, "sell": 60},
  "herb": {
    "name": "回復藥草",
    "desc": "回復 25% 生命",
    "color": "#4caf50",
    "icon": "herb",
    "stack": 9,
    "use": {
      "hp": 0.25
    },
    "field": true,
    "battle": true,
    "sell": 6
  },
  "potionHp": {
    "name": "小瓶生命藥水",
    "desc": "回復 30% 生命",
    "color": "#e0524a",
    "icon": "potion",
    "stack": 9,
    "use": {
      "hp": 0.3
    },
    "field": true,
    "battle": true,
    "price": 30,
    "sell": 12
  },
  "potionMp": {
    "name": "小瓶魔力藥水",
    "desc": "回復 40% 魔力（戰鬥中使用）",
    "color": "#4a8fe0",
    "icon": "vial",
    "stack": 9,
    "use": {
      "mp": 0.4
    },
    "battle": true,
    "price": 30,
    "sell": 12
  },
  "roastMeat": {
    "name": "烤魔狼肉",
    "desc": "桑恩烤的魔狼肉，回復 45% 生命",
    "color": "#b5651d",
    "icon": "meat",
    "stack": 9,
    "use": {
      "hp": 0.45
    },
    "field": true,
    "battle": true,
    "sell": 20
  },
  "slimeGel": {
    "name": "黏液",
    "desc": "史萊姆的黏液。可以賣給商店，也可以當魚餌（容易釣到稀有的非魚類）。戰鬥中：丟向最近的敵人，黏住牠（麻痺 1 回合）",
    "color": "#8fd18a",
    "icon": "drop",
    "stack": 20,
    "sell": 5,
    "mat": true,
    "use": {
      "slow": 1
    },
    "battle": true,
    "bait": true
  },
  "wolfFang": {
    "name": "魔狼的牙",
    "desc": "魔狼的尖牙。可以賣給商店。戰鬥中：擲向最近的敵人（傷害 14）",
    "color": "#e8e2d0",
    "icon": "fang",
    "stack": 20,
    "sell": 14,
    "mat": true,
    "use": {
      "hurt": 14
    },
    "battle": true
  },
  "wolfMeat": {
    "name": "魔狼的肉",
    "desc": "可以賣給商店、帶回酒館請桑恩烤成食物，也可以當魚餌（容易釣到稀有魚類）",
    "color": "#c0504d",
    "icon": "steak",
    "stack": 20,
    "sell": 9,
    "mat": true,
    "bait": true
  },
  "baitBerry": {
    "name": "借來的怪異樹莓",
    "desc": "向歐文借來當魚餌的怪異樹莓。會釣出不得了的東西",
    "color": "#a05ae0",
    "icon": "berry",
    "stack": 1,
    "quest": true,
    "bait": true
  },
  "vivMushroom": {
    "name": "薇薇拉的蘑菇",
    "desc": "薇薇拉隨身帶著的蘑菇。當魚餌容易釣出珍品，但釣不出稀有的魚",
    "color": "#d0645a",
    "icon": "mushroom",
    "stack": 1,
    "bait": true,
    "virtual": true
  },
  "stolenNets": {
    "name": "被搶的漁網",
    "desc": "從海盜船上搶回來的漁網，綁著漁會的木牌",
    "color": "#3f6f8f",
    "icon": "net",
    "stack": 1,
    "quest": true
  },
  "homerEpic": {
    "name": "荷馬史詩",
    "desc": "理性倉庫裡照採購清單領出來的書。普羅說微波爐需要文學之美的領導",
    "color": "#8a5a2a",
    "icon": "book",
    "stack": 1,
    "quest": true
  },
  "hardEgg": {
    "name": "難蛋",
    "desc": "電腦印錯的蛋，冒著怪味。要丟進報廢室……還是說服普羅拿它做實驗？",
    "color": "#6f7a4a",
    "icon": "egg",
    "stack": 1,
    "quest": true
  },
  "chickenEgg": {
    "name": "雞蛋",
    "desc": "完美的、毫無苦難的雞蛋",
    "color": "#f4e6c8",
    "icon": "egg",
    "stack": 1,
    "quest": true
  },
  "failRecipe": {
    "name": "絕對失敗的配方",
    "desc": "每一行都被劃掉了的配方。所長瑪德蓮會用一點金幣收下它",
    "color": "#9aa0aa",
    "icon": "recipe",
    "stack": 9,
    "quest": true
  },
  "livePudding": {
    "name": "會動的布丁",
    "desc": "史萊姆的變體，在你手上抖個不停",
    "color": "#f2c86a",
    "icon": "pudding",
    "stack": 1,
    "quest": true
  },
  "pumpkinPie": {
    "name": "南瓜派",
    "desc": "髏髏烤的南瓜派，回復 35% 生命（旅館裡＝降低驚嚇值）",
    "color": "#e8781e",
    "icon": "pie",
    "stack": 9,
    "use": {
      "hp": 0.35
    },
    "field": true,
    "battle": true,
    "price": 40,
    "sell": 15
  },
  "ghostSoda": {
    "name": "幽靈汽水",
    "desc": "冒著白煙的汽水，回復 40% 魔力（戰鬥中使用）",
    "color": "#b8a8e8",
    "icon": "can",
    "stack": 9,
    "use": {
      "mp": 0.4
    },
    "battle": true,
    "price": 30,
    "sell": 12
  },
  "brainCake": {
    "name": "腦漿蛋糕",
    "desc": "髏髏做給喪屍住戶的蛋糕。看起來像腦，聞起來像草莓",
    "color": "#e8a0b0",
    "icon": "cake",
    "stack": 1,
    "quest": true
  },
  "apologyLetter": {
    "name": "寄給昨天的道歉信",
    "desc": "信封上的郵戳是「昨天」。信很重，重得不像只有一張紙",
    "color": "#d8c8a0",
    "icon": "letter",
    "stack": 1,
    "quest": true
  },
  "blockFish": {
    "name": "方塊魚",
    "desc": "蒙德里安的理想國的黃色水面裡釣到的方塊形的魚。帶回酒館請桑恩烤，或賣給商店",
    "color": "#e8262c",
    "icon": "fish",
    "stack": 20,
    "sell": 8,
    "mat": true
  },
  "grilledBlockFish": {
    "name": "烤方塊魚",
    "desc": "桑恩烤的方塊魚，烤出了整齊的格子紋。回復 35% 生命、20% 魔力",
    "color": "#c8742a",
    "icon": "grilledfish",
    "stack": 9,
    "use": {
      "hp": 0.35,
      "mp": 0.2
    },
    "field": true,
    "battle": true,
    "sell": 18
  },
  "borrowedInk": {
    "name": "借來的墨水",
    "desc": "色塊野獸借給你的黑色輪廓線，化成了一小罐墨水。拿來補畫布上的白縫",
    "color": "#1d1d1f",
    "icon": "jar",
    "stack": 9,
    "quest": true
  },
  "icedCoffee": {
    "name": "冰咖啡",
    "desc": "斯賓沃迪大賭場的冰咖啡，苦到眼睛一亮。回復 70% 魔力（戰鬥中使用）",
    "color": "#5a3a22",
    "icon": "icedcup",
    "stack": 9,
    "use": {
      "mp": 0.7
    },
    "battle": true,
    "price": 60,
    "sell": 20
  },
  "steakMeal": {
    "name": "牛排簡餐",
    "desc": "賭場員工餐的牛排，意外地好吃。回復 55% 生命",
    "color": "#a8442a",
    "icon": "steak",
    "stack": 9,
    "use": {
      "hp": 0.55
    },
    "field": true,
    "battle": true,
    "price": 60,
    "sell": 20
  },
  "platsMeatballs": {
    "name": "肉丸套餐",
    "desc": "無人家具城餐廳的招牌：十五顆肉丸、馬鈴薯泥、越橘果醬。沒有店員，但菜一直是熱的。回復 50% 生命",
    "color": "#8a5a2a", "icon": "plate", "stack": 9, "use": { "hp": 0.5 }, "field": true, "battle": true, "price": 45, "sell": 15
  },
  "platsSalmon": {
    "name": "鮭魚排",
    "desc": "無人家具城餐廳的鮭魚排，旁邊附一小杯沒人看得懂說明的醬汁。回復 35% 生命、30% 魔力",
    "color": "#e8805a", "icon": "fishplate", "stack": 9, "use": { "hp": 0.35, "mp": 0.3 }, "field": true, "battle": true, "price": 70, "sell": 20
  },
  "platsSoftServe": {
    "name": "霜淇淋",
    "desc": "出口旁邊的霜淇淋機，自己會擠。回復 40% 魔力",
    "color": "#f4ecd8", "icon": "softserve", "stack": 9, "use": { "mp": 0.4 }, "field": true, "battle": true, "price": 30, "sell": 8
  },
  "platsHotdog": {
    "name": "熱狗",
    "desc": "便宜到不知道怎麼賺錢的熱狗。回復 25% 生命",
    "color": "#c8502a", "icon": "hotdog", "stack": 9, "use": { "hp": 0.25 }, "field": true, "battle": true, "price": 12, "sell": 4
  },
  "hotCocoa": {
    "name": "熱可可",
    "desc": "月台自動販賣機的熱可可，罐子燙手。回復 20% 生命",
    "color": "#7a4a2a",
    "icon": "cup",
    "stack": 9,
    "use": {
      "hp": 0.2
    },
    "field": true,
    "battle": true,
    "price": 15,
    "sell": 5
  },
  "lactoDrink": {
    "name": "乳酸飲料",
    "desc": "月台自動販賣機的乳酸飲料，酸酸甜甜。解除一個負面狀態（破綻、麻痺、破防、虛弱……；戰鬥中使用）",
    "color": "#e8a0c0",
    "icon": "vial",
    "stack": 9,
    "use": {
      "cleanse": 1
    },
    "battle": true,
    "price": 20,
    "sell": 6
  },
  "colaCan": {
    "name": "鋁罐可樂",
    "desc": "月台自動販賣機的鋁罐可樂，冰得發麻。喝了之後 30 秒內，地圖探索的移動速度 ×1.5",
    "color": "#c0392b",
    "icon": "can",
    "stack": 9,
    "use": {
      "rush": 30
    },
    "field": true,
    "price": 20,
    "sell": 6
  },
  "snowPelt": {
    "name": "熊的毛皮",
    "desc": "熊身上掉下來的一塊毛皮，很暖。可以賣給商店。戰鬥中：披在身上（得到最大生命 15% 的護盾）",
    "color": "#8a5a32",
    "icon": "pelt",
    "stack": 20,
    "sell": 12,
    "mat": true,
    "use": {
      "shield": 0.15
    },
    "battle": true
  },
  "oldTicket": {
    "name": "舊車票",
    "desc": "剪票機肚子裡掉出來的舊車票，日期是好幾圈以前。可以賣給商店。戰鬥中：在最近的敵人面前剪一下（牠露出破綻 1 回合）",
    "color": "#d8c8a0",
    "icon": "ticket",
    "stack": 20,
    "sell": 6,
    "mat": true,
    "use": {
      "flaw": 1
    },
    "battle": true
  },
  "droneChip": {
    "name": "無人機晶片",
    "desc": "失控無人機掉下來的晶片。可以賣給商店。戰鬥中：丟到最近的敵人身上短路（牠的下一次行動被跳過）",
    "color": "#3a8a6a",
    "icon": "chip",
    "stack": 20,
    "sell": 12,
    "mat": true,
    "use": {
      "stun": 1
    },
    "battle": true
  },
  "yakMeat": {
    "name": "犛牛肉",
    "desc": "針葉林的犛牛肉，很結實。帶去「暴風雪停的一晚」的酒吧可以燉成湯（這一趟最大生命、防禦提升）；也可以賣給商店",
    "color": "#7a3a2a",
    "icon": "meat",
    "stack": 9,
    "sell": 14,
    "mat": true
  },
  "venison": {
    "name": "馴鹿肉",
    "desc": "瘦瘦的馴鹿肉。帶去「暴風雪停的一晚」的酒吧可以烤成鹿排（這一趟速度、攻擊提升）；也可以賣給商店",
    "color": "#a8543a",
    "icon": "meat",
    "stack": 9,
    "sell": 14,
    "mat": true
  },
  "bearMeat": {
    "name": "熊肉",
    "desc": "針葉林的熊肉，聞起來很野。帶去「暴風雪停的一晚」的酒吧可以煮成火鍋（這一趟攻擊、防禦、生命都提升）；也可以賣給商店",
    "color": "#5a2a1a",
    "icon": "meat",
    "stack": 9,
    "sell": 18,
    "mat": true
  },
  "exitStick": {
    "name": "竹籤",
    "desc": "夜市兌換處的竹籤，上面的字被手汗磨掉了。在過渡時空裡（或委託做完之後）使用：抽一支籤，去一個隨機的地方",
    "color": "#c8a85a",
    "icon": "stick",
    "stack": 9,
    "field": true,
    "exitTok": 1,
    "sell": 2
  },
  "exitLantern": {
    "name": "紙燈籠",
    "desc": "夜市兌換處的紙燈籠，燈裡映著三個地方的影子。在過渡時空裡（或委託做完之後）使用：從三個附近的地方選一個去（執照 B 級以上才換得到）",
    "color": "#e83a2a",
    "icon": "paperlantern",
    "stack": 9,
    "field": true,
    "exitTok": 2,
    "sell": 4
  },
  "exitMask": {
    "name": "狐狸面具",
    "desc": "夜市兌換處的狐狸面具，戴上就看得見附近所有的路。在過渡時空裡（或委託做完之後）使用：從附近所有的地方選一個去（執照 A 級以上才換得到）",
    "color": "#f4f0e8",
    "icon": "mask",
    "stack": 9,
    "field": true,
    "exitTok": 3,
    "sell": 6
  },
  "exitGoldfish": {
    "name": "金魚提燈",
    "desc": "夜市兌換處最高級的獎品，金魚在燈裡游。在過渡時空裡（或委託做完之後）使用：去任何一個已經開放的時空（執照 S 級以上才換得到）",
    "color": "#f4a01e",
    "icon": "goldfish",
    "stack": 9,
    "field": true,
    "exitTok": 4,
    "sell": 10
  },
  "iceBell": {
    "name": "冰鈴草",
    "desc": "只在暴風雪最大的時候開花的藥草，花像一串冰做的小鈴鐺",
    "color": "#a8d8f0",
    "icon": "bells",
    "stack": 1,
    "quest": true
  },
  "miraGoods": {
    "name": "米拉的貨",
    "desc": "一箱用列車上的報紙包著的貨，要在南月台交給買家",
    "color": "#8a6a3a",
    "icon": "crate",
    "stack": 1,
    "quest": true
  },
  "jellyPot": {
    "name": "西瓜蟲們的果凍罐",
    "desc": "比你還大的果凍罐，扛著走得很慢",
    "color": "#e86a8a",
    "icon": "jelly",
    "stack": 1,
    "quest": true
  },
  "grain": {
    "name": "一粒糧食",
    "desc": "比你的頭還大的穀粒",
    "color": "#e8c87a",
    "icon": "grain",
    "stack": 9,
    "quest": true
  },
  "cloudFluff": {
    "name": "深海雲朵",
    "desc": "雲端上的海洋最底層的雲朵。捏得動、Q 彈、有點涼。可以拿來補洞，也可以賣給商店。戰鬥中：捏一捏，冷靜下來（解除一個負面狀態）",
    "color": "#e8f4ff",
    "icon": "cloud",
    "stack": 20,
    "sell": 14,
    "mat": true,
    "use": {
      "cleanse": 1
    },
    "battle": true
  },
  "divingCamera": {
    "name": "潛水相機",
    "desc": "雲朵做的防水殼裡裝著一台相機。這片海的魚抓不到，只拍得到",
    "color": "#3a6a9a",
    "icon": "camera",
    "stack": 1,
    "quest": true
  },
  "suture": {
    "name": "完美的縫線",
    "desc": "被完美縫合的病人身上掉下來的縫線，針腳整齊得嚇人。可以賣給商店。戰鬥中：縫一下傷口（回復 15% 生命）",
    "color": "#9a7a8a",
    "icon": "thread",
    "stack": 20,
    "sell": 14,
    "mat": true,
    "use": {
      "hp": 0.15
    },
    "battle": true
  },
  "sedative": {
    "name": "訂製的鎮靜針",
    "desc": "精準到小數點第五位的鎮靜針。只適合那一位病人",
    "color": "#2a8a7a",
    "icon": "syringe",
    "stack": 9,
    "quest": true
  },
  "escapeRope": {
    "name": "逃生繩",
    "desc": "礦井看守老鐵賣的繩子。在魔法森林的礦井裡使用，直接拉回地面（用完就沒了）",
    "color": "#c8b89a",
    "icon": "rope",
    "stack": 5,
    "sell": 8
  },
  "spiderLeg": {
    "name": "跳蛛的腳",
    "desc": "跳蛛掉下來的一隻腳，還會抽動。生態盒裡的幽靈螳螂最愛吃——在螳螂的盒子裡丟出去，牠會先去吃這個。也可以賣給商店。戰鬥中：丟向最近的敵人（14 傷害）",
    "color": "#4a4a52",
    "icon": "leg",
    "stack": 20,
    "sell": 6,
    "mat": true,
    "bait": true,
    "use": {
      "hurt": 14
    },
    "battle": true
  },
  "honeydew": {
    "name": "蚜蟲的蜜露",
    "desc": "蚜蟲分泌的甜甜的蜜露。螞蟻搶著要，幽靈螳螂也會被甜味吸引——在螳螂的盒子裡丟出去，牠會先去舔這個。也可以賣給商店。戰鬥中：喝一口（回復 8% 生命）",
    "color": "#c8e07a",
    "icon": "honey",
    "stack": 20,
    "sell": 5,
    "mat": true,
    "bait": true,
    "use": {
      "hp": 0.08
    },
    "battle": true
  },
  "glowCap": {
    "name": "發光的蘑菇傘",
    "desc": "礦洞裡發光蘑菇的傘蓋。拿在手上能照亮一小塊地方，也可以賣給商店。戰鬥中：照向最近的敵人（牠睜不開眼，虛弱 1 回合）",
    "color": "#9ad8ff",
    "icon": "mushroom",
    "stack": 20,
    "sell": 14,
    "mat": true,
    "use": {
      "weak": 1
    },
    "battle": true
  },
  "memoryToken": {
    "name": "2016 年的回憶",
    "desc": "黑市裡流通的童年回憶，摸起來是溫的。可以賣給商店。戰鬥中：握在手裡想起從前（回復 2 點行動點）",
    "color": "#e8b84a",
    "icon": "memory",
    "stack": 20,
    "sell": 16,
    "mat": true,
    "use": {
      "ap": 2
    },
    "battle": true
  },
  "bronzeFeather": {
    "name": "青銅羽毛",
    "desc": "斯廷法羅斯怪鳥的羽毛，邊緣利得可以削水果。可以賣給商店。戰鬥中：擲向最近的敵人（傷害 22）",
    "color": "#b8863a",
    "icon": "feather",
    "stack": 20,
    "sell": 22,
    "mat": true,
    "use": {
      "hurt": 22
    },
    "battle": true
  },
  "pixelChip": {
    "name": "像素碎片",
    "desc": "像素敵機掉下來的一格方塊，摸起來是平的。可以賣給商店。戰鬥中：塞進最近的敵人身上（牠的防禦破了 1 回合）",
    "color": "#e83a8a",
    "icon": "pixel",
    "stack": 20,
    "sell": 22,
    "mat": true,
    "use": {
      "defDown": 1
    },
    "battle": true
  },
  "twinCrystal": {
    "name": "孿神結晶",
    "desc": "孿神星的地表長出來的結晶，紅色的核、綠色的光，成對地長在一起。（任務道具的材料）",
    "color": "#2ec85a",
    "icon": "crystalpair",
    "stack": 5,
    "quest": true
  },
  "amCan": {
    "name": "罐頭",
    "desc": "一個沒有標籤的罐頭。沒有開罐器——只能在紡紗機旁邊，直接用牙齒咬開它。（點一下使用；咬開會傷到嘴：理智值上限下降）",
    "color": "#a8a8b0",
    "icon": "tin",
    "stack": 9,
    "quest": true,
    "field": true
  },
  "amCryKori": {
    "name": "柯莉的呼喊",
    "desc": "「通了。這一次，通了。」——吃掉之後，這一輪冒險速度永久 +2（聽得見所有的鈴聲：先手更快）",
    "color": "#7a5a8a",
    "icon": "cry",
    "stack": 3,
    "field": true,
    "use": {
      "perm": {
        "spd": 2
      }
    }
  },
  "amCryDuo": {
    "name": "老鐸的呼喊",
    "desc": "「醒著。我醒著。」——吃掉之後，這一輪冒險生命上限永久 +12（不肯闔上的眼睛）",
    "color": "#4a4a3a",
    "icon": "cry",
    "stack": 3,
    "field": true,
    "use": {
      "perm": {
        "hp": 12
      }
    }
  },
  "amCrySera": {
    "name": "瑟拉的呼喊",
    "desc": "一首沒有聲音的歌——吃掉之後，這一輪冒險攻擊力永久 +3（唱完它）",
    "color": "#a83a5a",
    "icon": "cry",
    "stack": 3,
    "field": true,
    "use": {
      "perm": {
        "atk": 3
      }
    }
  },
  "modScatter": {
    "name": "散射機槍",
    "desc": "戰機的改裝零件：普攻改成扇形散射（每顆傷害稍低）。到機庫的戰機旁改裝。",
    "color": "#ffb84a",
    "icon": "gun",
    "stack": 1,
    "quest": true
  },
  "modCharge": {
    "name": "充能加農砲",
    "desc": "戰機的改裝零件：按住 Z 蓄力、放開發射大砲彈（傷害大幅提高）。到機庫的戰機旁改裝。",
    "color": "#ff8a3a",
    "icon": "cannon",
    "stack": 1,
    "quest": true
  },
  "modField": {
    "name": "力場產生儀",
    "desc": "戰機的改裝零件：每 50 秒生出一個抵擋一次傷害的力場。到機庫的戰機旁改裝。",
    "color": "#78dcff",
    "icon": "shield",
    "stack": 1,
    "quest": true
  },
  "modMissile": {
    "name": "飛彈裝載箱",
    "desc": "戰機的改裝零件：每 30 秒自動發射飛彈。到機庫的戰機旁改裝。",
    "color": "#e8c84a",
    "icon": "missile",
    "stack": 1,
    "quest": true
  },
  "modLaser": {
    "name": "雷射艦炮",
    "desc": "戰機的改裝零件：每 30 秒自動發射雷射。到機庫的戰機旁改裝。",
    "color": "#ff3a78",
    "icon": "laser",
    "stack": 1,
    "quest": true
  },
  "modEngine": {
    "name": "超加速引擎",
    "desc": "戰機的改裝零件：使用駕駛員技能後，敵機子彈變慢。到機庫的戰機旁改裝。",
    "color": "#8affc8",
    "icon": "engine",
    "stack": 1,
    "quest": true
  },
  "signalBeacon": {
    "name": "信號標",
    "desc": "米斯莉做的小信標。插在登陸點，戰機就能循著它回到基地。（任務道具）",
    "color": "#3ab0e8",
    "icon": "signal",
    "stack": 1,
    "quest": true
  },
  "anemoneJelly": {
    "name": "海葵的觸手凍",
    "desc": "孿生海葵的觸手，軟軟涼涼的。可以賣給商店。",
    "color": "#e86a9a",
    "icon": "tentacle",
    "stack": 20,
    "sell": 20,
    "mat": true
  },
  "blindScale": {
    "name": "盲鱗",
    "desc": "盲蛇、延綿鱷身上的鱗片，沒有一點光澤。可以賣給商店。",
    "color": "#3a8a4a",
    "icon": "scale",
    "stack": 20,
    "sell": 26,
    "mat": true
  },
  "solidOre": {
    "name": "固方陣礦屑",
    "desc": "白色礦石固方陣敲下來的碎塊。是孿神星原生物種的食物。可以賣給商店。",
    "color": "#f0f0f0",
    "icon": "ore",
    "stack": 20,
    "sell": 34,
    "mat": true
  },
  "solidCore": {
    "name": "特殊的固方陣",
    "desc": "水裡、洞穴裡才長得出來的固方陣，中心有一點紅光。原生物種的特別素材。可以賣給商店。",
    "color": "#ffd0d0",
    "icon": "cube",
    "stack": 10,
    "sell": 90,
    "mat": true
  },
  "relicRudder": {
    "name": "遺留物・折斷的舵片",
    "desc": "從水底、洞穴撈出來的舊飛行器零件。算是寶物，之後也能拿去機庫改裝戰機。可以賣給商店。",
    "color": "#8aa0b8",
    "icon": "rudder",
    "stack": 5,
    "sell": 120,
    "mat": true,
    "relic": true
  },
  "relicTube": {
    "name": "遺留物・乾涸的燃料管",
    "desc": "管子裡還留著一點發甜的味道。算是寶物，之後也能拿去機庫改裝戰機。可以賣給商店。",
    "color": "#b89a6a",
    "icon": "tube",
    "stack": 5,
    "sell": 110,
    "mat": true,
    "relic": true
  },
  "relicPlate": {
    "name": "遺留物・刻字的銘牌",
    "desc": "字跡磨掉了大半，只剩下「……難行」兩個字。算是寶物，之後也能拿去機庫改裝戰機。可以賣給商店。",
    "color": "#c8c8d0",
    "icon": "nameplate",
    "stack": 5,
    "sell": 150,
    "mat": true,
    "relic": true
  },
  "relicCube": {
    "name": "遺留物・會發熱的方塊",
    "desc": "掌心大小的黑方塊，一直微微發熱。算是寶物，之後也能拿去機庫改裝戰機。可以賣給商店。",
    "color": "#c8142a",
    "icon": "warmcube",
    "stack": 5,
    "sell": 180,
    "mat": true,
    "relic": true
  },
  "shipLog": {
    "name": "窒礙難行號的航行紀錄",
    "desc": "修好的窒礙難行號吐出來的紀錄晶片。標著一個座標——洞穴更深處的飛船遺骸；最後還有一段斷斷續續的訊號：「……托密爾號……退守後段艙區……求援……」（任務道具）",
    "color": "#e8d020",
    "icon": "ship",
    "stack": 1,
    "quest": true
  },
  "twinCore": {
    "name": "孿神星核",
    "desc": "孿神星最深處的一對星核。被原生物種守著。（任務道具的材料）",
    "color": "#c8142a",
    "icon": "twincore",
    "stack": 1,
    "quest": true
  },
  "tomilPart": {
    "name": "托密爾號的零件",
    "desc": "死寂飛船托密爾號上拆下來的零件，表面黏著一點紫色的黏液。（任務道具的材料）",
    "color": "#8a8a98",
    "icon": "part",
    "stack": 5,
    "quest": true
  },
  "tomilCore": {
    "name": "托密爾號的引擎核心",
    "desc": "托密爾號的引擎室裡取出的核心，被變異千禧蟲的觸手纏過。（任務道具的材料）",
    "color": "#e8d020",
    "icon": "reactor",
    "stack": 1,
    "quest": true
  },
  "bugCode": {
    "name": "除錯碼",
    "desc": "機台裡撿到的三段亂碼，拼起來好像是某個指令",
    "color": "#5aff9a",
    "icon": "code",
    "stack": 3,
    "quest": true
  },
  "grapes": {
    "name": "一串葡萄",
    "desc": "東邊平原的葡萄藤上摘的，紫得發亮",
    "color": "#6a2a7a",
    "icon": "grapes",
    "stack": 1,
    "quest": true
  },
  "figs": {
    "name": "一籃無花果",
    "desc": "市集攤位買的無花果，甜得黏手",
    "color": "#8a4a8a",
    "icon": "fig",
    "stack": 1,
    "quest": true
  },
  "wineJar": {
    "name": "一罈葡萄酒",
    "desc": "半人馬克洛斯珍藏的葡萄酒。打開蓋子就醉了一半",
    "color": "#7a3a8a",
    "icon": "amphora",
    "stack": 1,
    "quest": true
  },
  "wpFloat": {
    "name": "借來的造型泳圈",
    "desc": "一隻充氣火鶴泳圈。抱著它就能從海灘步道游進水上樂園",
    "color": "#ff7ac8",
    "icon": "ring",
    "stack": 1,
    "quest": true
  },
  "wpGoggles": {
    "name": "小朋友的蛙鏡",
    "desc": "造浪池淺水區撈到的兒童蛙鏡，綁帶上寫著「小宇」",
    "color": "#5ac8f0",
    "icon": "goggles",
    "stack": 1,
    "quest": true
  },
  "wpPouch": {
    "name": "防水手機袋",
    "desc": "入園廣場有人弄丟的防水手機袋，裡面的手機還在震動",
    "color": "#3a8ad8",
    "icon": "pouch",
    "stack": 1,
    "quest": true
  },
  "wpFries": {
    "name": "被搶走的薯條",
    "desc": "從海鷗嘴裡搶回來的薯條。少了三根",
    "color": "#f2c200",
    "icon": "fries",
    "stack": 1,
    "quest": true
  },
  "wpSurvey": {
    "name": "填好的問卷",
    "desc": "生復製藥的遊客滿意度問卷。最後幾題問得有點奇怪",
    "color": "#e8f4f8",
    "icon": "survey",
    "stack": 9,
    "quest": true
  },
  "wpNessie": {
    "name": "尼斯水怪造型泳圈",
    "desc": "勇闖大浪的獎品：一隻縮小版的塑膠尼斯水怪泳圈。可以賣給商店，也可以抱回酒館當紀念",
    "color": "#3ab86a",
    "icon": "nessie",
    "stack": 9,
    "sell": 60,
    "mat": true
  },
  "wpIceCream": {
    "name": "消暑冰淇淋",
    "desc": "水上樂園販賣部的冰淇淋，回復 30% 生命",
    "color": "#ffb0d0",
    "icon": "cone",
    "stack": 9,
    "use": {
      "hp": 0.3
    },
    "field": true,
    "battle": true,
    "price": 30,
    "sell": 10
  },
  "oliveBranch": {
    "name": "雅典娜的橄欖枝",
    "desc": "供奉在雅典娜神殿裡的橄欖枝。拿在手上，好像有人在背後看著你",
    "color": "#7a9a4a",
    "icon": "branch",
    "stack": 1,
    "quest": true
  },
  "joss": {
    "name": "燒剩的紙錢",
    "desc": "紙紮人身上掉下來的紙錢，邊緣燒焦了。可以賣給商店。戰鬥中：燒掉一張（回復 30% 魔力）",
    "color": "#d8c890",
    "icon": "joss",
    "stack": 20,
    "sell": 22,
    "mat": true,
    "use": {
      "mp": 0.3
    },
    "battle": true
  },
  "baguaMirror": {
    "name": "八卦鏡",
    "desc": "第七位道士留下的八卦鏡。照一下，能看見宅子裡本來看不見的東西（陰氣會上升）",
    "color": "#c8a040",
    "icon": "mirror",
    "stack": 1,
    "quest": true
  },
  "lilyPetal": {
    "name": "彼岸花的花瓣",
    "desc": "事務所外面彼岸花田的花瓣。據說能讓人想起已經忘記的事。可以賣給商店。戰鬥中：聞一下想起忘記的事（解除一個負面狀態、回復 10% 生命）",
    "color": "#c40a1e",
    "icon": "flower",
    "stack": 20,
    "sell": 16,
    "mat": true,
    "use": {
      "cleanse": 1,
      "hp": 0.1
    },
    "battle": true
  },
  "ruinCore": {
    "name": "古代機關的核心",
    "desc": "古代守衛機關、巡弋機關裡拆下來的發光核心。朵拉想要，也可以賣給商店。戰鬥中：放出核心的能量（身邊 180 內的敵人各 16 傷害）",
    "color": "#5ad0e0",
    "icon": "core",
    "stack": 20,
    "sell": 18,
    "mat": true,
    "use": {
      "blast": 16,
      "radius": 180
    },
    "battle": true
  },
  "brassCog": {
    "name": "黃銅齒輪",
    "desc": "大型機械身上掉下來的齒輪，還在微微轉動。可以賣給商店。戰鬥中：彈向最近的敵人（傷害 24）",
    "color": "#c8962a",
    "icon": "cog",
    "stack": 20,
    "sell": 22,
    "mat": true,
    "use": {
      "hurt": 24
    },
    "battle": true
  },
  "clockPart": {
    "name": "鐘樓的零件",
    "desc": "停擺的鐘樓少掉的零件（主發條、擒縱輪、大齒輪）",
    "color": "#e8c050",
    "icon": "cog",
    "stack": 3,
    "quest": true
  },
  "fishScale": {
    "name": "會發光的鱗片",
    "desc": "水族館裡掉下來的鱗片，在暗處會發出藍光。可以賣給商店。戰鬥中：舉起來晃一晃（敵人看得出神，虛弱 1 回合）",
    "color": "#7ad8ff",
    "icon": "scale",
    "stack": 20,
    "sell": 18,
    "mat": true,
    "use": {
      "weak": 1
    },
    "battle": true
  },
  "weirdBerry": {
    "name": "怪異樹莓",
    "desc": "從草原果樹摘下、泛著紫光的樹莓。委託要交的東西",
    "color": "#7a3fb0",
    "icon": "berry",
    "stack": 1,
    "quest": true
  }
});
RPG.Data.add("items.rarity", {
  "common": {
    "name": "普通",
    "color": "#8a8478"
  },
  "rare": {
    "name": "稀有",
    "color": "#3d7fe0"
  },
  "epic": {
    "name": "史詩",
    "color": "#8a4fd1"
  },
  "legendary": {
    "name": "傳說",
    "color": "#e08a00"
  },
  "signature": {
    "name": "專武",
    "color": "#c8326a"
  }
});
RPG.Data.add("items.list", {
  "// 歡樂大王的樂透店": "#HL07777 樂透小獎的獨有寶物（使用者 12/28；數值暫定）",
  "lotClover": {"id": "lotClover", "name": "四葉草彩券", "rarity": "rare", "price": 0, "desc": "一張印著四葉草、沒刮開的彩券。生命 +15、速度 +2", "stats": {"hp": 15, "spd": 2}, "source": "歡樂大王的樂透店（小獎）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"5\" y=\"8\" width=\"22\" height=\"16\" rx=\"2\" fill=\"#fff8e0\" stroke=\"#c8a040\" stroke-width=\"2\"/><g fill=\"#3aa84a\"><circle cx=\"14\" cy=\"14\" r=\"3\"/><circle cx=\"18\" cy=\"14\" r=\"3\"/><circle cx=\"14\" cy=\"18\" r=\"3\"/><circle cx=\"18\" cy=\"18\" r=\"3\"/></g></svg>", "shop": "lotto"},
  "lotCrown": {"id": "lotCrown", "name": "歡樂大王的小王冠", "rarity": "rare", "price": 0, "desc": "歡樂大王頭上那頂的縮小版。完美閃避時，有 30% 的機率回復 1 點行動點", "stats": {}, "source": "歡樂大王的樂透店（小獎）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M5 23 L7 10 L12 16 L16 7 L20 16 L25 10 L27 23 Z\" fill=\"#f2c040\" stroke=\"#a87a1a\" stroke-width=\"2\"/><circle cx=\"16\" cy=\"19\" r=\"2.5\" fill=\"#e8402a\"/></svg>", "shop": "lotto", "chance": 0.3},
  "lotBall": {"id": "lotBall", "name": "金色的樂透球", "rarity": "epic", "price": 0, "desc": "從樂透機裡滾出來的金色球。每次技能的傷害隨機變成 0.8～1.5 倍", "stats": {}, "source": "歡樂大王的樂透店（小獎）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"11\" fill=\"#f2c040\" stroke=\"#a87a1a\" stroke-width=\"2\"/><circle cx=\"16\" cy=\"16\" r=\"5\" fill=\"#fff8e0\"/><text x=\"16\" y=\"19\" font-size=\"7\" text-anchor=\"middle\" fill=\"#a8401a\" font-weight=\"900\">7</text></svg>", "shop": "lotto", "lo": 0.8, "hi": 1.5},
  "// 冒險者協會": "#AG00001 冒險者協會的道具屋賣的專屬寶物（使用者 12/27；數值暫定）",
  "bossGriffin": {"id": "bossGriffin", "name": "獅鷲的金羽", "rarity": "epic", "price": 0, "shop": "boss", "desc": "從斷崖的獅鷲翅膀上掉下來的金色羽毛，輕得像風。速度 +4、攻擊 +6", "stats": {"spd": 4, "atk": 6}, "source": "獅鷲的斷崖（打倒獅鷲的戰利品）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M8 27 C10 18 16 8 26 5 C24 14 18 22 8 27 Z\" fill=\"#f2c040\" stroke=\"#a8701a\" stroke-width=\"2\"/><path d=\"M9 26 L22 10\" stroke=\"#a8701a\" stroke-width=\"1.5\"/></svg>"},
  "bossFrostFang": {"id": "bossFrostFang", "name": "冰霜巨狼的獠牙", "rarity": "epic", "price": 0, "shop": "boss", "desc": "冰霜巨狼的牙，摸起來一直是冰的。攻擊 +10、生命 +20", "stats": {"atk": 10, "hp": 20}, "source": "冰霜巨狼的雪原（打倒冰霜巨狼的戰利品）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M12 4 C20 6 24 14 18 28 C17 20 13 14 12 4 Z\" fill=\"#e8f6ff\" stroke=\"#5aa8d8\" stroke-width=\"2\"/><circle cx=\"22\" cy=\"8\" r=\"1.5\" fill=\"#bfe6ff\"/><circle cx=\"8\" cy=\"14\" r=\"1.2\" fill=\"#bfe6ff\"/></svg>"},
  "bossPaladinCrest": {"id": "bossPaladinCrest", "name": "聖騎士團長的十字章", "rarity": "epic", "price": 0, "shop": "boss", "desc": "通過三場試煉後，團長親手別上的十字章。生命 +40、防禦 +4", "stats": {"hp": 40, "df": 4}, "source": "聖騎士的試煉場（通過三場試煉的戰利品）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 3 L28 9 L26 22 L16 29 L6 22 L4 9 Z\" fill=\"#fffaf0\" stroke=\"#c8a030\" stroke-width=\"2\"/><path d=\"M14 9 H18 V14 H23 V18 H18 V25 H14 V18 H9 V14 H14 Z\" fill=\"#f2c040\"/></svg>"},
  "bossPhoenix": {"id": "bossPhoenix", "name": "不死鳥的尾羽", "rarity": "epic", "price": 0, "shop": "boss", "desc": "不死鳥重生時留下的尾羽，還帶著一點溫度。生命 +30、速度 +2", "stats": {"hp": 30, "spd": 2}, "source": "浮空島的天空神殿（打倒不死鳥的戰利品）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M6 28 C10 16 18 8 27 4 C24 12 22 16 26 18 C18 20 14 24 6 28 Z\" fill=\"#ff7a2a\" stroke=\"#c8401a\" stroke-width=\"2\"/><path d=\"M12 22 C16 16 20 12 24 8\" stroke=\"#ffd04a\" stroke-width=\"2\"/></svg>"},
  "bossChimera": {"id": "bossChimera", "name": "奇美拉的三色鬃毛", "rarity": "epic", "price": 0, "shop": "boss", "desc": "獅子的金、山羊的白、蛇的綠綁成一束的鬃毛。攻擊 +6、生命 +20、速度 +2", "stats": {"atk": 6, "hp": 20, "spd": 2}, "source": "奇美拉的荒野（打倒奇美拉的戰利品）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M8 28 C8 18 12 8 16 4\" stroke=\"#e8b04a\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M16 28 C16 18 16 10 16 4\" stroke=\"#e8e0d0\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M24 28 C24 18 20 8 16 4\" stroke=\"#3a8a3a\" stroke-width=\"4\" fill=\"none\" stroke-linecap=\"round\"/><rect x=\"10\" y=\"20\" width=\"12\" height=\"4\" rx=\"1\" fill=\"#8a4a1a\"/></svg>"},
  "bossMandrake": {"id": "bossMandrake", "name": "曼陀羅的根", "rarity": "epic", "price": 0, "shop": "boss", "desc": "拔出來之後安靜下來的曼陀羅根，長得有點像人。生命 +35、防禦 +2", "stats": {"hp": 35, "df": 2}, "source": "曼陀羅花的幽谷（拔掉曼陀羅花的戰利品）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 6 C22 8 22 16 18 20 L22 28 M16 6 C10 8 10 16 14 20 L10 28 M14 20 L16 26 L18 20\" stroke=\"#8a5a2a\" stroke-width=\"3\" fill=\"#c8a06a\" stroke-linejoin=\"round\"/><path d=\"M16 6 C14 2 10 2 9 4 M16 6 C18 2 22 2 23 4\" stroke=\"#3a8a3a\" stroke-width=\"2.5\" fill=\"none\"/></svg>"},
  "bossSlimeCrown": {"id": "bossSlimeCrown", "name": "史萊姆王的王冠", "rarity": "epic", "price": 0, "shop": "boss", "desc": "巨型史萊姆王頭上那頂小王冠，還有點黏黏的。生命 +25、防禦 +3、速度 +1", "stats": {"hp": 25, "df": 3, "spd": 1}, "source": "巨型史萊姆王的沼澤（打倒史萊姆王的戰利品）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M5 24 L5 10 L11 16 L16 7 L21 16 L27 10 L27 24 Z\" fill=\"#f2c040\" stroke=\"#a8701a\" stroke-width=\"2\"/><circle cx=\"16\" cy=\"19\" r=\"2.5\" fill=\"#e8402a\"/><path d=\"M8 24 C8 27 10 28 11 26\" stroke=\"#5ac87a\" stroke-width=\"2\" fill=\"none\"/></svg>"},
  "bossKraken": {"id": "bossKraken", "name": "深淵海怪的墨晶", "rarity": "epic", "price": 0, "shop": "boss", "desc": "海怪的墨汁凝固成的黑色晶體，裡面好像有浪在動。攻擊 +8、生命 +30", "stats": {"atk": 8, "hp": 30}, "source": "深淵海怪的黑潮（擊退深淵海怪的戰利品）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 3 L25 12 L16 29 L7 12 Z\" fill=\"#2a1a3a\" stroke=\"#8a5ad8\" stroke-width=\"2\"/><path d=\"M10 14 C13 12 15 16 18 14 C20 13 21 14 22 14\" stroke=\"#b88ae8\" stroke-width=\"1.5\" fill=\"none\"/></svg>"},
  "bossCandelabra": {"id": "bossCandelabra", "name": "熄滅的傳奇燭台", "rarity": "epic", "price": 0, "shop": "boss", "desc": "魔王借來天外邪神力量的燭台，四根蠟燭都熄了，摸起來還是溫的。攻擊 +10、生命 +40、防禦 +3、速度 +2", "stats": {"atk": 10, "hp": 40, "df": 3, "spd": 2}, "source": "魔王城（打倒魔王的戰利品）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M6 26 L6 18 L10 14 L14 14 M18 12 L22 8 L22 4 M18 12 L24 16 L28 17 M14 14 L18 12\" stroke=\"#8a8a92\" stroke-width=\"2.5\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M12 12 L19 10 L16 16 Z\" fill=\"#8a8a92\"/><rect x=\"4\" y=\"24\" width=\"4\" height=\"5\" fill=\"#c8c8cc\"/><rect x=\"20\" y=\"1\" width=\"4\" height=\"4\" fill=\"#c8c8cc\"/><rect x=\"26\" y=\"15\" width=\"4\" height=\"4\" fill=\"#c8c8cc\"/><rect x=\"8\" y=\"11\" width=\"4\" height=\"4\" fill=\"#c8c8cc\"/></svg>"},
  "ukMask": {"id": "ukMask", "name": "狐面", "rarity": "rare", "price": 0, "shop": "uyFuda", "desc": "戴上之後，妖怪們都把你當成自己人。速度 +2、防禦 +2", "stats": {"spd": 2, "df": 2}, "source": "浮世瀧月坂・茶屋的花札兌換", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M6 8 L10 3 L13 9 L19 9 L22 3 L26 8 L25 20 Q16 29 7 20 Z\" fill=\"#fbf8f2\" stroke=\"#c8302a\" stroke-width=\"2\"/><path d=\"M9 15 Q11 13 14 15 M18 15 Q21 13 23 15\" stroke=\"#c8302a\" stroke-width=\"2\" fill=\"none\"/><circle cx=\"16\" cy=\"21\" r=\"1.5\" fill=\"#c8302a\"/></svg>"},
  "ukBell": {"id": "ukBell", "name": "鈴音的鈴鐺", "rarity": "rare", "price": 0, "shop": "uyFuda", "desc": "小間物屋店主身上掉下來的鈴鐺，搖起來特別清脆。生命 +30", "stats": {"hp": 30}, "source": "浮世瀧月坂・茶屋的花札兌換", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 5 C9 5 7 12 7 18 L25 18 C25 12 23 5 16 5 Z\" fill=\"#e8b04a\" stroke=\"#a8701a\" stroke-width=\"2\"/><rect x=\"6\" y=\"18\" width=\"20\" height=\"4\" rx=\"2\" fill=\"#a8701a\"/><circle cx=\"16\" cy=\"25\" r=\"3\" fill=\"#e8b04a\"/><path d=\"M12 3 Q16 0 20 3\" stroke=\"#c8302a\" stroke-width=\"2\" fill=\"none\"/></svg>"},
  "ukUmbrella": {"id": "ukUmbrella", "name": "借來的唐傘", "rarity": "rare", "price": 0, "shop": "uyFuda", "desc": "唐傘小僧借你的傘。說好了要還的。防禦 +4", "stats": {"df": 4}, "source": "浮世瀧月坂・茶屋的花札兌換", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M3 15 Q16 0 29 15 Z\" fill=\"#c84a3a\" stroke=\"#7a2a1a\" stroke-width=\"1.5\"/><path d=\"M16 15 L16 28 Q16 30 14 29\" stroke=\"#3a2214\" stroke-width=\"2\" fill=\"none\"/><path d=\"M16 4 L9 15 M16 4 L23 15 M16 4 L16 15\" stroke=\"#7a2a1a\" stroke-width=\"1\"/></svg>"},
  "ukFan": {"id": "ukFan", "name": "天狗的羽扇", "rarity": "epic", "price": 0, "shop": "uyFuda", "desc": "鼻高天狗的羽毛扇，一搧就起風。攻擊 +6、速度 +1", "stats": {"atk": 6, "spd": 1}, "source": "浮世瀧月坂・茶屋的花札兌換", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 28 L4 10 Q16 2 28 10 Z\" fill=\"#f4ecd8\" stroke=\"#5a3a2a\" stroke-width=\"1.5\"/><path d=\"M16 28 L8 8 M16 28 L13 5 M16 28 L19 5 M16 28 L24 8\" stroke=\"#8a6a4a\" stroke-width=\"1\"/><circle cx=\"16\" cy=\"27\" r=\"2\" fill=\"#c8302a\"/></svg>"},
  "ykParadeLantern": {"id": "ykParadeLantern", "name": "百鬼夜行的提燈", "rarity": "epic", "price": 0, "shop": "boss", "desc": "跟著百鬼夜行走完全程，妖怪們塞給你的提燈。生命 +25、速度 +2、防禦 +2", "stats": {"hp": 25, "spd": 2, "df": 2}, "source": "百鬼夜行的帝都（走完百鬼夜行的獎勵）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"11\" y=\"3\" width=\"10\" height=\"3\" fill=\"#1a1210\"/><rect x=\"11\" y=\"26\" width=\"10\" height=\"3\" fill=\"#1a1210\"/><ellipse cx=\"16\" cy=\"16\" rx=\"9\" ry=\"11\" fill=\"#c8302a\"/><ellipse cx=\"13\" cy=\"13\" rx=\"3\" ry=\"6\" fill=\"rgba(255,230,160,.5)\"/><circle cx=\"16\" cy=\"15\" r=\"3.5\" fill=\"#fbf8f2\"/><circle cx=\"16.5\" cy=\"15\" r=\"1.8\" fill=\"#1a1a1a\"/><path d=\"M14 21 Q16 26 18 21 Z\" fill=\"#e8402a\"/></svg>"},
  "ykGourd": {"id": "ykGourd", "name": "酒吞童子的酒葫蘆", "rarity": "epic", "price": 0, "shop": "boss", "desc": "酒吞童子送的酒葫蘆，搖起來永遠是滿的。攻擊 +8、生命 +30", "stats": {"atk": 8, "hp": 30}, "source": "酒吞童子的大江山（贏過酒吞童子的獎勵）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><ellipse cx=\"16\" cy=\"21\" rx=\"9\" ry=\"9\" fill=\"#c8902a\" stroke=\"#8a5a1a\" stroke-width=\"1.5\"/><ellipse cx=\"16\" cy=\"9\" rx=\"5.5\" ry=\"5.5\" fill=\"#c8902a\" stroke=\"#8a5a1a\" stroke-width=\"1.5\"/><rect x=\"11\" y=\"13\" width=\"10\" height=\"3\" fill=\"#c8302a\"/><rect x=\"14\" y=\"1\" width=\"4\" height=\"4\" fill=\"#5a3a1a\"/></svg>"},
  "testOneShot": {"name": "測試：一擊必殺的印章", "rarity": "legendary", "price": 0, "shop": "test", "test": true, "desc": "【測試用】造成的傷害 ×999——打到就倒，用來跳過特定戰鬥。正式版不會出現", "source": "只能從角色成長的「測試：放入寶物」放入", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"6\" y=\"6\" width=\"20\" height=\"20\" rx=\"3\" fill=\"#c8302a\"/><text x=\"16\" y=\"21\" font-size=\"13\" text-anchor=\"middle\" fill=\"#fff\" font-weight=\"900\">殺</text></svg>", "id": "testOneShot"},
  "crWanderSandal": {"name": "旅人的草鞋", "rarity": "rare", "desc": "杉皮編的底、魔鳥羽毛當鞋帶，穿上腳步輕得像要飛起來。速度 +3", "stats": {"spd": 3}, "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><ellipse cx=\"16\" cy=\"18\" rx=\"8\" ry=\"12\" fill=\"#c8a868\" stroke=\"#5a4020\" stroke-width=\"2\"/><path d=\"M10 12 Q16 16 22 12\" stroke=\"#5a8ac8\" stroke-width=\"2.4\" fill=\"none\"/><path d=\"M22 12 l5 -5\" stroke=\"#5a8ac8\" stroke-width=\"2\"/></svg>", "id": "crWanderSandal", "price": 0, "shop": "craft", "source": "合成（每個據點都可以；通用配方）"},
  "crBoneLantern": {"name": "骨燈籠", "rarity": "rare", "desc": "骷髏的骨頭當骨架、糊上提燈紙，裡面的火不會熄。生命 +30、防禦 +2", "stats": {"hp": 30, "df": 2}, "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><ellipse cx=\"16\" cy=\"17\" rx=\"9\" ry=\"11\" fill=\"#f4e8c8\" stroke=\"#6a5a3a\" stroke-width=\"2\"/><path d=\"M8 13 h16 M8 21 h16\" stroke=\"#e8e0d0\" stroke-width=\"2.5\"/><circle cx=\"16\" cy=\"17\" r=\"3\" fill=\"#ffb040\"/><path d=\"M16 3 v3 M16 28 v2\" stroke=\"#6a5a3a\" stroke-width=\"2\"/></svg>", "id": "crBoneLantern", "price": 0, "shop": "craft", "source": "合成（每個據點都可以；通用配方）"},
  "crSpiritKnot": {"name": "靈魂結繩", "rarity": "rare", "desc": "用念珠把幽靈的殘渣串起來打成結，會微微發光。攻擊 +4、生命 +15", "stats": {"atk": 4, "hp": 15}, "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M6 16 C6 6 26 6 26 16 C26 26 6 26 6 16 Z\" fill=\"none\" stroke=\"#8ad0ff\" stroke-width=\"2.5\"/><circle cx=\"26.0\" cy=\"16.0\" r=\"2.4\" fill=\"#4a3a6a\"/><circle cx=\"21.0\" cy=\"23.0\" r=\"2.4\" fill=\"#4a3a6a\"/><circle cx=\"11.0\" cy=\"23.0\" r=\"2.4\" fill=\"#4a3a6a\"/><circle cx=\"6.0\" cy=\"16.0\" r=\"2.4\" fill=\"#4a3a6a\"/><circle cx=\"11.0\" cy=\"9.0\" r=\"2.4\" fill=\"#4a3a6a\"/><circle cx=\"21.0\" cy=\"9.0\" r=\"2.4\" fill=\"#4a3a6a\"/><circle cx=\"16\" cy=\"16\" r=\"3.5\" fill=\"#cfefff\"/></svg>", "id": "crSpiritKnot", "price": 0, "shop": "craft", "source": "合成（每個據點都可以；通用配方）"},
  "crFangWhistle": {"name": "獸牙的哨子", "rarity": "rare", "desc": "狼牙和哥布林的牙鑽洞做成的哨子，一吹就想咬人。攻擊 +6", "stats": {"atk": 6}, "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M8 6 L14 26 L18 26 L24 6 Q16 12 8 6 Z\" fill=\"#f4ecd8\" stroke=\"#6a5a3a\" stroke-width=\"2\"/><circle cx=\"16\" cy=\"14\" r=\"2\" fill=\"#6a5a3a\"/><path d=\"M16 26 v4\" stroke=\"#8a4a2a\" stroke-width=\"2\"/></svg>", "id": "crFangWhistle", "price": 0, "shop": "craft", "source": "合成（每個據點都可以；通用配方）"},
  "crRiverAmulet": {"name": "河石護符", "rarity": "epic", "desc": "魔像的核心嵌進磨亮的河石裡，又沉又穩。防禦 +5、生命 +25", "stats": {"df": 5, "hp": 25}, "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><ellipse cx=\"16\" cy=\"17\" rx=\"11\" ry=\"10\" fill=\"#8a9aa8\" stroke=\"#3a4a5a\" stroke-width=\"2\"/><rect x=\"12\" y=\"13\" width=\"8\" height=\"8\" rx=\"1.5\" fill=\"#6ad0c8\" stroke=\"#2a5a5a\" stroke-width=\"1.5\"/><path d=\"M16 3 v4\" stroke=\"#6a4a2a\" stroke-width=\"2\"/></svg>", "id": "crRiverAmulet", "price": 0, "shop": "craft", "source": "合成（每個據點都可以；通用配方）"},
  "crEmberLens": {"name": "餘燼透鏡", "rarity": "epic", "desc": "史萊姆凝膠裹住鬼火的餘燼，再用龍鱗磨成鏡片，看出去的東西都在燃燒。攻擊 +5、速度 +2", "stats": {"atk": 5, "spd": 2}, "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"10\" fill=\"#a8e0c8\" stroke=\"#2a5a4a\" stroke-width=\"2.5\" opacity=\".9\"/><path d=\"M16 22 C11 19 13 14 16 9 C17 14 21 16 16 22 Z\" fill=\"#6ad0ff\" stroke=\"#1a4a6a\" stroke-width=\"1.2\"/><path d=\"M24 24 l5 5\" stroke=\"#5a3a2a\" stroke-width=\"3\"/></svg>", "id": "crEmberLens", "price": 0, "shop": "craft", "source": "合成（每個據點都可以；通用配方）"},
  "crBearCloak": {"name": "熊皮斗篷", "rarity": "rare", "price": 0, "shop": "craft", "desc": "厚厚的熊毛皮，縫上跳蛛的腳當扣子，雪原上也不怕冷。生命 +40、防禦 +3", "stats": {"hp": 40, "df": 3}, "source": "合成（每個據點都可以；通用配方）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M8 6 L24 6 L28 28 L4 28 Z\" fill=\"#7a5a3a\" stroke=\"#3a2a1a\" stroke-width=\"2\"/><path d=\"M8 6 Q16 12 24 6\" fill=\"#9a7a5a\"/><circle cx=\"16\" cy=\"12\" r=\"2\" fill=\"#2a2a2a\"/></svg>", "id": "crBearCloak"},
  "crRuinHeart": {"name": "機關心臟", "rarity": "epic", "price": 0, "shop": "craft", "desc": "古代機關的核心裝在黃銅齒輪裡，滴答滴答地跳。攻擊 +4、防禦 +4", "stats": {"atk": 4, "df": 4}, "source": "合成（每個據點都可以；通用配方）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"11\" fill=\"#c8a040\" stroke=\"#5a4020\" stroke-width=\"2\" stroke-dasharray=\"4 2\"/><circle cx=\"16\" cy=\"16\" r=\"6\" fill=\"#4ad0d8\" stroke=\"#1a5a6a\" stroke-width=\"1.5\"/></svg>", "id": "crRuinHeart"},
  "crTicketHolder": {"name": "時光的票夾", "rarity": "rare", "price": 0, "shop": "craft", "desc": "舊車票、像素碎片和 2016 年的回憶夾在一起，翻開會聽到很久以前的聲音。速度 +2、攻擊 +3", "stats": {"spd": 2, "atk": 3}, "source": "合成（每個據點都可以；通用配方）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"5\" y=\"8\" width=\"22\" height=\"16\" rx=\"2\" fill=\"#e8d8b0\" stroke=\"#5a4a2a\" stroke-width=\"2\"/><path d=\"M9 13 h14 M9 18 h9\" stroke=\"#8a2a2a\" stroke-width=\"2\"/><rect x=\"21\" y=\"16\" width=\"4\" height=\"4\" fill=\"#5ab8e8\"/></svg>", "id": "crTicketHolder"},
  "crDroneVisor": {"name": "無人機的護目鏡", "rarity": "rare", "price": 0, "shop": "craft", "desc": "把無人機晶片和盲鱗磨成鏡片，看得到敵人的破綻。攻擊 +5", "stats": {"atk": 5}, "source": "合成（每個據點都可以；通用配方）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M4 14 Q16 8 28 14 L26 20 Q16 24 6 20 Z\" fill=\"#3a4a5a\" stroke=\"#1a1a2a\" stroke-width=\"2\"/><circle cx=\"11\" cy=\"16\" r=\"3\" fill=\"#6ad0ff\"/><circle cx=\"21\" cy=\"16\" r=\"3\" fill=\"#6ad0ff\"/></svg>", "id": "crDroneVisor"},
  "crSpiritLamp2": {"name": "彼岸的冥燈", "rarity": "rare", "price": 0, "shop": "craft", "desc": "燒剩的紙錢糊成燈罩，裡面放著彼岸花的花瓣，火是紅色的。生命 +20、攻擊 +4", "stats": {"hp": 20, "atk": 4}, "source": "合成（每個據點都可以；通用配方）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M10 8 h12 l2 16 h-16 Z\" fill=\"#e8d8b0\" stroke=\"#6a4a2a\" stroke-width=\"2\"/><path d=\"M16 12 C12 16 14 20 16 22 C18 20 20 16 16 12 Z\" fill=\"#d8302a\"/><path d=\"M16 3 v5\" stroke=\"#6a4a2a\" stroke-width=\"2\"/></svg>", "id": "crSpiritLamp2"},
  "crBronzeCrest": {"name": "青銅羽冠", "rarity": "rare", "price": 0, "shop": "craft", "desc": "青銅羽毛插在深海雲朵上，戴起來輕飄飄的。速度 +3、防禦 +2", "stats": {"spd": 3, "df": 2}, "source": "合成（每個據點都可以；通用配方）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M6 24 Q16 16 26 24 Z\" fill=\"#cfe8ff\" stroke=\"#5a7a9a\" stroke-width=\"2\"/><path d=\"M10 22 L8 6 M16 20 L16 4 M22 22 L24 6\" stroke=\"#b8862a\" stroke-width=\"3\" stroke-linecap=\"round\"/></svg>", "id": "crBronzeCrest"},
  "crSutureCharm": {"name": "縫合的護身符", "rarity": "rare", "price": 0, "shop": "craft", "desc": "用完美的縫線把發光蘑菇和蚜蟲的蜜露縫進小袋子裡，聞起來甜甜的。生命 +35", "stats": {"hp": 35}, "source": "合成（每個據點都可以；通用配方）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M8 8 h16 v16 q-8 6 -16 0 Z\" fill=\"#e8b8c8\" stroke=\"#6a3a4a\" stroke-width=\"2\"/><path d=\"M8 14 l3 2 l3 -2 l3 2 l3 -2 l4 2\" stroke=\"#3a2a2a\" stroke-width=\"1.4\" fill=\"none\"/><circle cx=\"16\" cy=\"20\" r=\"3\" fill=\"#b8f0a0\"/></svg>", "id": "crSutureCharm"},
  "crMjMirror": {"name": "多眼的後照鏡", "rarity": "epic", "price": 0, "shop": "craft", "desc": "休旅車的後照鏡，鏡框上嵌著幾顆還會轉的眼珠，用白色的牙卡住。永遠有一顆在看你背後。速度 +3、攻擊 +4；看得到背後：每場戰鬥自己的第一個回合行動點 +1", "stats": {"spd": 3, "atk": 4}, "source": "合成（每個據點都可以；妙見物語的肉塊掉落）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"4\" y=\"9\" width=\"24\" height=\"13\" rx=\"5\" fill=\"#1a1a22\" stroke=\"#8a8a92\" stroke-width=\"2\"/><rect x=\"7\" y=\"12\" width=\"18\" height=\"7\" rx=\"3\" fill=\"#3a2a4a\"/><circle cx=\"11\" cy=\"15.5\" r=\"2.4\" fill=\"#fff\" stroke=\"#8a0016\"/><circle cx=\"11\" cy=\"15.5\" r=\"1\" fill=\"#2a9ae8\"/><circle cx=\"17\" cy=\"15.5\" r=\"2.4\" fill=\"#fff\" stroke=\"#8a0016\"/><circle cx=\"17\" cy=\"15.5\" r=\"1\" fill=\"#2aa84a\"/><circle cx=\"22\" cy=\"15.5\" r=\"2\" fill=\"#fff\" stroke=\"#8a0016\"/><circle cx=\"22\" cy=\"15.5\" r=\"0.9\" fill=\"#111\"/><rect x=\"14\" y=\"22\" width=\"4\" height=\"6\" fill=\"#8a8a92\"/></svg>"},
  "crAbyssMail": {"name": "深淵鱗甲", "rarity": "epic", "price": 0, "shop": "craft", "desc": "會發光的鱗片一片片疊起來，用海葵的觸手凍黏住，摸起來冰冰的。防禦 +6、生命 +15", "stats": {"df": 6, "hp": 15}, "source": "合成（每個據點都可以；通用配方）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M8 6 L24 6 L26 20 Q16 30 6 20 Z\" fill=\"#2a4a7a\" stroke=\"#0a1a3a\" stroke-width=\"2\"/><path d=\"M9 10 q3 4 6 0\" stroke=\"#6ad0ff\" stroke-width=\"1.6\" fill=\"none\"/><path d=\"M17 10 q3 4 6 0\" stroke=\"#6ad0ff\" stroke-width=\"1.6\" fill=\"none\"/><path d=\"M13 15 q3 4 6 0\" stroke=\"#6ad0ff\" stroke-width=\"1.6\" fill=\"none\"/><path d=\"M9 20 q3 4 6 0\" stroke=\"#6ad0ff\" stroke-width=\"1.6\" fill=\"none\"/><path d=\"M17 20 q3 4 6 0\" stroke=\"#6ad0ff\" stroke-width=\"1.6\" fill=\"none\"/></svg>", "id": "crAbyssMail"},
  "crOniCharm": {"name": "鬼角的護身符", "rarity": "rare", "price": 0, "shop": "craft", "desc": "用鬼的角和念珠串成的護身符。攻擊 +5、防禦 +3", "stats": {"atk": 5, "df": 3}, "source": "合成（據點的商店）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M12 6 L16 18 L20 6\" stroke=\"#f4ecd8\" stroke-width=\"3\" fill=\"none\"/><circle cx=\"16\" cy=\"22\" r=\"5\" fill=\"#c8302a\" stroke=\"#4a6aa8\" stroke-width=\"2\"/></svg>", "id": "crOniCharm"},
  "crFoxLamp": {"name": "狐火提燈", "rarity": "rare", "price": 0, "shop": "craft", "desc": "狐狸毛編成的小提燈，裡面亮著鬼火。攻擊 +4、速度 +2", "stats": {"atk": 4, "spd": 2}, "source": "合成（據點的商店）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"10\" y=\"8\" width=\"12\" height=\"16\" rx=\"5\" fill=\"#f4d070\" stroke=\"#e8902a\" stroke-width=\"2\"/><circle cx=\"16\" cy=\"16\" r=\"3\" fill=\"#7ad8f0\"/></svg>", "id": "crFoxLamp"},
  "crKappaGourd": {"name": "河童的水壺", "rarity": "rare", "price": 0, "shop": "craft", "desc": "裝滿河水的葫蘆，喝了精神百倍。生命 +40", "stats": {"hp": 40}, "source": "合成（據點的商店）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"21\" r=\"7\" fill=\"#5aa85a\"/><circle cx=\"16\" cy=\"11\" r=\"4\" fill=\"#5aa85a\"/><rect x=\"14\" y=\"4\" width=\"4\" height=\"4\" fill=\"#8a5a2a\"/></svg>", "id": "crKappaGourd"},
  "crSpiritLamp": {"name": "幽冥燈", "rarity": "rare", "price": 0, "shop": "craft", "desc": "提燈紙糊上幽靈的殘渣，點起來是藍色的。攻擊 +5、生命 +20", "stats": {"atk": 5, "hp": 20}, "source": "合成（據點的商店）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"10\" y=\"8\" width=\"12\" height=\"16\" rx=\"4\" fill=\"#f4ecd8\" stroke=\"#8ab8e8\" stroke-width=\"2\"/><path d=\"M16 12 Q19 16 16 20 Q13 16 16 12Z\" fill=\"#8ab8e8\"/></svg>", "id": "crSpiritLamp"},
  "crGoblinNecklace": {"name": "牙齒項鍊", "rarity": "rare", "price": 0, "shop": "craft", "desc": "哥布林的牙和獸人的獠牙串成的項鍊。攻擊 +6", "stats": {"atk": 6}, "source": "合成（據點的商店）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M6 8 Q16 22 26 8\" stroke=\"#8a5a2a\" stroke-width=\"2\" fill=\"none\"/><path d=\"M11 14 l2 6 l2 -5 M17 15 l2 6 l2 -6\" stroke=\"#f4ecd8\" stroke-width=\"2.5\" fill=\"none\"/></svg>", "id": "crGoblinNecklace"},
  "crBoneShield": {"name": "骨盾", "rarity": "rare", "price": 0, "shop": "craft", "desc": "骷髏的骨頭綁在魔像核心上的盾。防禦 +6、生命 +20", "stats": {"df": 6, "hp": 20}, "source": "合成（據點的商店）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 4 L26 8 L24 20 L16 28 L8 20 L6 8 Z\" fill=\"#e8e0d0\" stroke=\"#8a7a6a\" stroke-width=\"2\"/><circle cx=\"16\" cy=\"15\" r=\"3\" fill=\"#8a7a6a\"/></svg>", "id": "crBoneShield"},
  "crTenguCloak": {"name": "天狗的蓑衣", "rarity": "epic", "price": 0, "shop": "craft", "desc": "烏天狗的羽毛和木靈的杉皮編成的蓑衣，披上就輕飄飄的。速度 +3、防禦 +3", "stats": {"spd": 3, "df": 3}, "source": "合成（只有浮世瀧月坂）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 5 L26 26 L6 26 Z\" fill=\"#2a2a3a\"/><path d=\"M10 18 L22 18 M8 22 L24 22\" stroke=\"#8a6a3a\" stroke-width=\"2\"/></svg>", "id": "crTenguCloak"},
  "crDragonMail": {"name": "龍鱗之鎧", "rarity": "epic", "price": 0, "shop": "craft", "desc": "一片一片龍鱗縫成的鎧甲，用魔像的核心固定。生命 +50、防禦 +6", "stats": {"hp": 50, "df": 6}, "source": "合成（只有冒險者協會）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M8 6 L24 6 L26 26 L6 26 Z\" fill=\"#c84a3a\" stroke=\"#5a1a14\" stroke-width=\"2\"/><path d=\"M10 12 q3 3 6 0 q3 3 6 0 M10 18 q3 3 6 0 q3 3 6 0\" stroke=\"#f4a070\" stroke-width=\"1.5\" fill=\"none\"/></svg>", "id": "crDragonMail"},
  "crTimeCompass": {"name": "時空羅盤", "rarity": "epic", "price": 0, "shop": "craft", "desc": "驛站的老站員教的做法：魔狼的牙當指針、黏液封住、寶箱怪的金牙做外殼。生命 +30、速度 +2、攻擊 +3", "stats": {"hp": 30, "spd": 2, "atk": 3}, "source": "合成（只有時空驛站）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"11\" fill=\"#e8c040\" stroke=\"#8a6a20\" stroke-width=\"2\"/><path d=\"M16 8 L19 16 L16 24 L13 16 Z\" fill=\"#c8302a\"/></svg>", "id": "crTimeCompass"},
  "crSkyWing": {"name": "天空之翼", "rarity": "legendary", "price": 0, "shop": "craft", "desc": "把獅鷲的羽飾和魔鳥的羽毛縫成一對翅膀。速度 +5、攻擊 +8", "stats": {"spd": 5, "atk": 8}, "source": "合成（只有冒險者協會；需要 Boss 的寶物）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 16 Q6 4 3 14 Q8 14 16 20 Q24 14 29 14 Q26 4 16 16Z\" fill=\"#f4e8c8\" stroke=\"#c8a040\" stroke-width=\"2\"/></svg>", "id": "crSkyWing"},
  "crHyakkiMask": {"name": "百鬼的面具", "rarity": "legendary", "price": 0, "shop": "craft", "desc": "百鬼夜行的提燈、酒吞童子的酒葫蘆、鬼的角，一起打成的面具——戴上之後，妖怪都會讓路。攻擊 +12、生命 +40", "stats": {"atk": 12, "hp": 40}, "source": "合成（只有浮世瀧月坂；需要 Boss 的寶物）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M6 10 Q16 2 26 10 L24 24 Q16 30 8 24 Z\" fill=\"#c8302a\" stroke=\"#1a1a1a\" stroke-width=\"2\"/><path d=\"M10 5 L12 11 M22 5 L20 11\" stroke=\"#f4ecd8\" stroke-width=\"3\"/><circle cx=\"12\" cy=\"16\" r=\"2\" fill=\"#1a1a1a\"/><circle cx=\"20\" cy=\"16\" r=\"2\" fill=\"#1a1a1a\"/></svg>", "id": "crHyakkiMask"},
  "ykOkinaMask": {"name": "翁的能面", "rarity": "epic", "price": 0, "shop": "boss", "desc": "面靈氣送的翁面，戴上之後總是笑著。生命 +30、攻擊 +4", "stats": {"hp": 30, "atk": 4}, "source": "太多的面具（陪面靈氣演完戲的獎勵）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><ellipse cx=\"16\" cy=\"15\" rx=\"10\" ry=\"12\" fill=\"#fbf6ea\" stroke=\"#8a6a3a\" stroke-width=\"1.5\"/><path d=\"M10 13 q2 -2 4 0 M18 13 q2 -2 4 0\" stroke=\"#1a1a1a\" stroke-width=\"1.5\" fill=\"none\"/><path d=\"M12 19 q4 3 8 0\" stroke=\"#8a3a2a\" stroke-width=\"1.5\" fill=\"none\"/><path d=\"M12 22 q4 9 8 0Z\" fill=\"#f4f4f4\"/></svg>", "id": "ykOkinaMask"},
  "ykItsumadeFeather": {"name": "以津真天的尾羽", "rarity": "epic", "price": 0, "shop": "boss", "desc": "一根很長、很安靜的羽毛。拿著它的時候，好像有人在替你守夜。生命 +25、防禦 +3、速度 +1", "stats": {"hp": 25, "df": 3, "spd": 1}, "source": "夜裡的「要到何時」（供養完荒原的獎勵）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M8 28 Q14 14 26 4 Q22 16 8 28Z\" fill=\"#4a4458\" stroke=\"#c8c8d8\" stroke-width=\"1\"/><path d=\"M8 28 L24 6\" stroke=\"#e8e8f0\" stroke-width=\"1\"/></svg>", "id": "ykItsumadeFeather"},
  "ykEnenraPipe": {"name": "煙煙羅的煙管", "rarity": "epic", "price": 0, "shop": "boss", "desc": "煙煙羅鬧著脾氣送的煙管，吹一口，煙就會讓開。速度 +2、攻擊 +5", "stats": {"spd": 2, "atk": 5}, "source": "煙煙羅的惡作劇（在煙裡找齊東西的獎勵）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M4 22 L22 14\" stroke=\"#5a3a1e\" stroke-width=\"3\"/><rect x=\"20\" y=\"10\" width=\"7\" height=\"6\" rx=\"1\" fill=\"#c8a040\"/><circle cx=\"26\" cy=\"7\" r=\"3\" fill=\"rgba(200,200,215,.8)\"/><circle cx=\"29\" cy=\"3\" r=\"2\" fill=\"rgba(200,200,215,.6)\"/></svg>", "id": "ykEnenraPipe"},
  "ykKamaSickle": {"name": "鐮鼬的小鐮", "rarity": "epic", "price": 0, "shop": "boss", "desc": "鐮鼬三兄弟送的小鐮刀，揮起來像一陣風。攻擊 +6、速度 +2", "stats": {"atk": 6, "spd": 2}, "source": "過境的旋風（陪鐮鼬三兄弟玩的獎勵）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M10 28 L16 12\" stroke=\"#8a5a2a\" stroke-width=\"3\"/><path d=\"M16 12 Q26 4 28 14 Q22 8 16 12Z\" fill=\"#d8dce4\" stroke=\"#8a8a92\" stroke-width=\"1\"/></svg>", "id": "ykKamaSickle"},
  "ykIbarakiClaw": {"id": "ykIbarakiClaw", "name": "茨木的鬼爪", "rarity": "legendary", "price": 0, "shop": "boss", "desc": "茨木童子留下的一片紅色指甲，摸起來還是冰的。攻擊 +10、速度 +2", "stats": {"atk": 10, "spd": 2}, "source": "羅生門之鬼（打倒茨木童子的戰利品）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M10 28 Q8 14 20 4 Q18 14 24 22 Q18 20 10 28Z\" fill=\"#c8302a\" stroke=\"#5a0a0a\" stroke-width=\"1.5\"/><path d=\"M14 22 Q14 14 19 9\" stroke=\"#ff8a7a\" stroke-width=\"1.2\" fill=\"none\"/></svg>"},
  "ppCrease": {"name": "摺痕的書籤", "rarity": "legendary", "price": 0, "shop": "boss", "desc": "從紙的城鎮攤平之前撕下來的一角，正反兩面各印著半個圖案。攻擊 +7、速度 +2、生命 +40", "stats": {"atk": 7, "spd": 2, "hp": 40}, "source": "紙的城鎮（打倒紙的兩面）", "id": "ppCrease", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M9 3 H23 V29 L16 23 L9 29 Z\" fill=\"#f4efe2\" stroke=\"#3a3a4a\" stroke-width=\"1.5\"/><path d=\"M9 3 L23 17\" stroke=\"#3a3a4a\" stroke-dasharray=\"2 2\"/><path d=\"M16 3 V23\" stroke=\"#8a8a9a\" stroke-width=\"1\"/><path d=\"M16 10 L23 3 V17 Z\" fill=\"#a8a49c\"/></svg>"},
  "mtMoonVeil": {"name": "月之信徒的面紗", "rarity": "legendary", "price": 0, "shop": "boss", "desc": "教堂倒下的時候被風吹走的面紗。內側沾著一片鱗。生命 +60、速度 +2、防禦 +5", "stats": {"hp": 60, "spd": 2, "df": 5}, "source": "退潮後的城市（打倒月之教堂）", "id": "mtMoonVeil", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M6 8 Q16 2 26 8 L24 26 Q16 30 8 26 Z\" fill=\"#f4f4fa\" stroke=\"#8a8aa8\" stroke-width=\"1.5\"/><circle cx=\"16\" cy=\"11\" r=\"3.4\" fill=\"#c8a040\"/><circle cx=\"17.6\" cy=\"10.2\" r=\"3\" fill=\"#f4f4fa\"/><path d=\"M12 20 q2 -2 4 0 q2 2 4 0\" fill=\"none\" stroke=\"#7ab8c8\" stroke-width=\"1.5\"/></svg>"},
  "lsMarshalMedal": {"name": "元帥的勳章", "rarity": "legendary", "price": 0, "shop": "boss", "desc": "元帥舊軍服上的勳章——革命那年得的，那時候他還睡在士兵旁邊。攻擊 +9、生命 +50、防禦 +4", "stats": {"atk": 9, "hp": 50, "df": 4}, "source": "領袖聖域（打倒元帥的戰利品；煽動失敗只有一半機率）", "id": "lsMarshalMedal", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"11\" y=\"2\" width=\"10\" height=\"11\" fill=\"#a81a1a\"/><rect x=\"14\" y=\"2\" width=\"4\" height=\"11\" fill=\"#f4f0e6\"/><circle cx=\"16\" cy=\"20\" r=\"9\" fill=\"#e8c050\" stroke=\"#6a4a10\" stroke-width=\"1.5\"/><path d=\"M16 13.5 L17.8 18.4 L23 18.6 L18.9 21.8 L20.3 26.8 L16 23.9 L11.7 26.8 L13.1 21.8 L9 18.6 L14.2 18.4 Z\" fill=\"#a81a1a\"/></svg>"},
  "ykShutenCup": {"name": "妖王的大酒杯", "rarity": "legendary", "price": 0, "shop": "boss", "desc": "妖王・酒吞童子丢給你的大酒杯，倒多少都不會滿出來。攻擊 +10、生命 +40", "stats": {"atk": 10, "hp": 40}, "source": "豪飲後的妖王（打倒妖王的戰利品）", "id": "ykShutenCup", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><ellipse cx=\"16\" cy=\"12\" rx=\"13\" ry=\"5\" fill=\"#c8302a\" stroke=\"#5a0a0a\" stroke-width=\"1.5\"/><ellipse cx=\"16\" cy=\"11\" rx=\"10\" ry=\"3\" fill=\"#f4ecd0\"/><path d=\"M8 14 Q16 26 24 14\" fill=\"#a8201e\"/><rect x=\"13\" y=\"22\" width=\"6\" height=\"5\" fill=\"#5a0a0a\"/></svg>"},
  "ykKenmyoGuard": {"name": "顯明連的刀鍔", "rarity": "legendary", "price": 0, "shop": "boss", "desc": "大嶽丸扯下來的刀鍔，看著它，就能看清對手的破綻。攻擊 +8、速度 +3", "stats": {"atk": 8, "spd": 3}, "source": "鈴鹿山上的惡鬼（打倒大嶽丸的戰利品）", "id": "ykKenmyoGuard", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"12\" fill=\"#e8d070\" stroke=\"#8a6a20\" stroke-width=\"2\"/><rect x=\"13\" y=\"6\" width=\"6\" height=\"20\" rx=\"2\" fill=\"#3a3a42\"/><circle cx=\"16\" cy=\"16\" r=\"3\" fill=\"#fff8d0\"/></svg>"},
  "ykSesshoPearl": {"name": "殺生石的寶珠", "rarity": "legendary", "price": 0, "shop": "boss", "desc": "從殺生石裡滾出來的冰冷寶珠，美得讓人不敢多看。攻擊 +9、速度 +2、防禦 +3", "stats": {"atk": 9, "spd": 2, "df": 3}, "source": "鎮世的魅狐（打倒玉藻前的戰利品）", "id": "ykSesshoPearl", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"17\" r=\"11\" fill=\"#f4f0e0\" stroke=\"#8a4ab8\" stroke-width=\"2\"/><circle cx=\"12\" cy=\"13\" r=\"3\" fill=\"#fff\"/><path d=\"M8 26 Q16 20 24 26\" stroke=\"#8a4ab8\" stroke-width=\"1.5\" fill=\"none\"/></svg>"},
  "ykOrochiScale": {"name": "八岐大蛇的逆鱗", "rarity": "legendary", "price": 0, "shop": "boss", "desc": "大蛇喉嚨下那一片倒著長的鱗。生命 +60、防禦 +6、攻擊 +6", "stats": {"hp": 60, "df": 6, "atk": 6}, "source": "八岐大蛇之亂（打倒八岐大蛇的戰利品）", "id": "ykOrochiScale", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 4 L27 12 L22 27 L10 27 L5 12 Z\" fill=\"#5a3a3a\" stroke=\"#c8302a\" stroke-width=\"2\"/><path d=\"M10 14 Q16 20 22 14\" stroke=\"#e8a090\" stroke-width=\"1.5\" fill=\"none\"/></svg>"},
  "ykKappaPlate": {"id": "ykKappaPlate", "name": "河童的皿", "rarity": "epic", "price": 0, "shop": "boss", "desc": "川太郎年輕時頂在頭上的盤子，裡面的水永遠不會灑。生命 +30、防禦 +4", "stats": {"hp": 30, "df": 4}, "source": "河童的相撲沼（相撲贏過川太郎的獎勵）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><ellipse cx=\"16\" cy=\"17\" rx=\"13\" ry=\"7\" fill=\"#e8f0e0\" stroke=\"#3a8a5a\" stroke-width=\"2\"/><ellipse cx=\"16\" cy=\"16\" rx=\"9\" ry=\"4\" fill=\"#9ad4f0\"/><path d=\"M11 15 Q14 13 17 15\" stroke=\"#fff\" stroke-width=\"1.2\" fill=\"none\"/></svg>"},
  "ykFoxPearl": {"id": "ykFoxPearl", "name": "九尾狐的寶珠", "rarity": "epic", "price": 0, "shop": "boss", "desc": "九尾送給婚禮客人的回禮，珠子裡有一小團狐火在轉。攻擊 +6、速度 +2", "stats": {"atk": 6, "spd": 2}, "source": "狐之嫁入的鄉里（找回小狐狸的獎勵）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"17\" r=\"11\" fill=\"#fbf0d0\" stroke=\"#e8902a\" stroke-width=\"2\"/><path d=\"M16 10 Q20 15 16 22 Q12 17 16 10 Z\" fill=\"#f4a040\"/><path d=\"M10 6 L13 3 L16 6 L19 3 L22 6\" stroke=\"#c8302a\" stroke-width=\"1.5\" fill=\"none\"/></svg>"},
  "ykTenguGeta": {"id": "ykTenguGeta", "name": "天狗的一本齒下駄", "rarity": "epic", "price": 0, "shop": "boss", "desc": "大天狗送的高齒木屐，穿上之後腳步輕得像風。速度 +3、攻擊 +4", "stats": {"spd": 3, "atk": 4}, "source": "鞍馬山的天狗（被大天狗承認的獎勵）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"6\" y=\"10\" width=\"20\" height=\"7\" rx=\"3\" fill=\"#8a5a2a\" stroke=\"#5a3a1a\" stroke-width=\"1.5\"/><rect x=\"14\" y=\"17\" width=\"4\" height=\"11\" fill=\"#5a3a1a\"/><path d=\"M9 10 Q16 3 23 10\" stroke=\"#c8302a\" stroke-width=\"2\" fill=\"none\"/></svg>"},
  "agBadge": {"id": "agBadge", "name": "冒險者協會的銅徽章", "rarity": "common", "price": 160, "shop": "agShop", "desc": "登記成為冒險者時發的徽章。生命 +20、防禦 +2", "stats": {"hp": 20, "df": 2}, "source": "冒險者協會・道具屋", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"11\" fill=\"#c8823a\" stroke=\"#7a4a1a\" stroke-width=\"2\"/><path d=\"M16 9 L18 14 L23 14 L19 17.5 L20.5 23 L16 19.8 L11.5 23 L13 17.5 L9 14 L14 14 Z\" fill=\"#f4d890\"/></svg>"},
  "agSword": {"id": "agSword", "name": "新手勇者的劍", "rarity": "rare", "price": 340, "shop": "agShop", "desc": "協會借給新手的制式長劍，磨得很利。攻擊 +8", "stats": {"atk": 8}, "source": "冒險者協會・道具屋", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M22 4 L27 4 L27 9 L13 23 L9 19 Z\" fill=\"#d8e0ec\" stroke=\"#5a6070\" stroke-width=\"1.5\"/><path d=\"M7 17 L15 25\" stroke=\"#8a5a2a\" stroke-width=\"3\" stroke-linecap=\"round\"/><path d=\"M9 23 L5 27\" stroke=\"#5a3a1a\" stroke-width=\"3\" stroke-linecap=\"round\"/></svg>"},
  "agCloak": {"id": "agCloak", "name": "旅人的斗篷", "rarity": "rare", "price": 300, "shop": "agShop", "desc": "擋風擋雨也擋箭。防禦 +4、速度 +2", "stats": {"df": 4, "spd": 2}, "source": "冒險者協會・道具屋", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 4 C11 4 9 7 9 10 L5 28 L27 28 L23 10 C23 7 21 4 16 4 Z\" fill=\"#3a6a4a\" stroke=\"#1e3a28\" stroke-width=\"2\"/><circle cx=\"16\" cy=\"10\" r=\"2.5\" fill=\"#d8b84a\"/></svg>"},
  "rsMasterKey": {"id": "rsMasterKey", "name": "經理的萬用房卡", "rarity": "legendary", "bonus": 1.1, "revive": 0.3, "desc": "從經理口袋裡掉出來的萬用房卡，每一扇門都打得開。造成的傷害 +10%；每場戰鬥一次，受到致命傷害時改成「延後退房」：生命留下來，回復 30%", "stats": {}, "source": "打倒客房服務（#RS12344）會議室裡的經理", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"5\" y=\"8\" width=\"22\" height=\"16\" rx=\"2\" fill=\"#1a1a1a\" stroke=\"#c8a040\" stroke-width=\"2\"/><path d=\"M10 11 H16 L17 14 L13 19 L9 14 Z\" fill=\"#f4f4f0\"/><rect x=\"19\" y=\"12\" width=\"5\" height=\"2\" fill=\"#c8a040\"/><rect x=\"19\" y=\"16\" width=\"5\" height=\"2\" fill=\"#c8a040\"/><path d=\"M5 22 Q8 25 11 22\" stroke=\"#8a0000\" stroke-width=\"1.5\" fill=\"none\"/></svg>"},
  "slWater": {"id": "slWater", "name": "高級礦泉水", "rarity": "rare", "regenMp": 0.05, "regenHp": 0.02, "desc": "打烊後的商場的販賣機賣的礦泉水，瓶子上寫著某座很遠的山的名字。自己的回合開始時回復 5% 魔力（沒有魔力的角色改成回復 2% 生命）", "stats": {}, "source": "打烊後的商場：販賣機（不一定有賣）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"12\" y=\"3\" width=\"8\" height=\"5\" rx=\"1\" fill=\"#2a5a9a\"/><path d=\"M11 9 H21 L23 14 V28 Q23 30 21 30 H11 Q9 30 9 28 V14 Z\" fill=\"#d8f0fa\" stroke=\"#5a9ac8\" stroke-width=\"2\"/><rect x=\"9\" y=\"17\" width=\"14\" height=\"6\" fill=\"#e8e0c0\"/><path d=\"M12 20 H20\" stroke=\"#c8a040\" stroke-width=\"1.5\"/></svg>"},
  "slCocktail": {"id": "slCocktail", "name": "一份調酒（不如桑恩）", "rarity": "epic", "bonus": 1.12, "hic": 0.1, "desc": "販賣機裡賣的罐裝調酒。喝起來還行，就是不如桑恩調的。微醺：造成的傷害 +12%；自己的回合開始時 10% 機率打嗝，行動點 −1", "stats": {}, "source": "打烊後的商場：販賣機（很少有賣）", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M6 6 H26 L17 17 V26 H22 V28 H10 V26 H15 V17 Z\" fill=\"rgba(232,90,138,.35)\" stroke=\"#8a2a4a\" stroke-width=\"2\"/><path d=\"M9 9 H23 L16 16 Z\" fill=\"#e85a8a\"/><circle cx=\"22\" cy=\"7\" r=\"3\" fill=\"#f4d040\" stroke=\"#8a6a10\"/></svg>"},
  "agCharm": {"id": "agCharm", "name": "勇者的護符", "rarity": "epic", "price": 620, "shop": "agShop", "desc": "據說是某位真正的勇者留下的護符。自己的回合開始時回復 4% 生命", "stats": {}, "source": "冒險者協會・道具屋", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M8 5 Q16 13 24 5\" fill=\"none\" stroke=\"#c8a02a\" stroke-width=\"2\"/><path d=\"M16 11 L23 17 L16 28 L9 17 Z\" fill=\"#f2d048\" stroke=\"#a87a1a\" stroke-width=\"2\"/><circle cx=\"16\" cy=\"18\" r=\"3\" fill=\"#e8506a\"/></svg>", "regen": 0.04},
  "agDice": {"id": "agDice", "name": "冒險者的骰子", "rarity": "epic", "price": 560, "shop": "agShop", "desc": "老冒險者的幸運骰子。打倒敵人時，有 35% 的機率回復 1 點行動點", "stats": {}, "source": "冒險者協會・道具屋", "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"6\" y=\"6\" width=\"20\" height=\"20\" rx=\"4\" fill=\"#fffdf6\" stroke=\"#3a2a1a\" stroke-width=\"2\"/><circle cx=\"11\" cy=\"11\" r=\"2\" fill=\"#c8323a\"/><circle cx=\"16\" cy=\"16\" r=\"2\" fill=\"#3a2a1a\"/><circle cx=\"21\" cy=\"21\" r=\"2\" fill=\"#3a2a1a\"/><circle cx=\"21\" cy=\"11\" r=\"2\" fill=\"#3a2a1a\"/><circle cx=\"11\" cy=\"21\" r=\"2\" fill=\"#3a2a1a\"/></svg>", "chance": 0.35},
  "iiWatch": {
    "id": "iiWatch", "name": "停在九點十二分的手錶", "rarity": "legendary",
    "desc": "錶面裂了，指針停在九點十二分。上緊發條也不會走——可是偶爾，秒針會自己往回跳一格。攻擊 +8、速度 +2",
    "stats": { "atk": 8, "spd": 2 }, "source": "#いI31252・逃出去的時候握在手裡",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"12\" y=\"2\" width=\"8\" height=\"7\" fill=\"#5a4a3a\"/><rect x=\"12\" y=\"23\" width=\"8\" height=\"7\" fill=\"#5a4a3a\"/><circle cx=\"16\" cy=\"16\" r=\"9\" fill=\"#f4ecd8\" stroke=\"#3a3a44\" stroke-width=\"2.5\"/><path d=\"M16 16 L16 9 M16 16 L12 18\" stroke=\"#1a1a1a\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M20 9 L13 22\" stroke=\"#a8141a\" stroke-width=\"1\"/></svg>"
  },
  "iiPhoto": {
    "id": "iiPhoto", "name": "沒有人的合照", "rarity": "epic",
    "desc": "一張全家福。照片裡沒有人，只有一排椅子。每次看，椅子的數量都不一樣。生命 +40、防禦 +4",
    "stats": { "hp": 40, "df": 4 }, "source": "#いI31252・逃出去的時候夾在衣服裡",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"4\" y=\"7\" width=\"24\" height=\"18\" fill=\"#f4f2ee\" stroke=\"#5a5a64\" stroke-width=\"2\"/><rect x=\"7\" y=\"10\" width=\"18\" height=\"12\" fill=\"#c8b8a8\"/><path d=\"M9 21 v-4 h3 v4 M14 21 v-4 h3 v4 M19 21 v-4 h3 v4\" stroke=\"#5a4a3a\" stroke-width=\"1.5\" fill=\"none\"/></svg>"
  },
  "iiBell": {
    "id": "iiBell", "name": "一直在響的鈴", "rarity": "epic",
    "desc": "一個紅色的小鈴。拿在手上不會響，放進口袋就一直響。魔力 +20、攻擊 +4",
    "stats": { "mp": 20, "atk": 4 }, "source": "#いI31252・逃出去的時候還在耳朵裡響",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 5 C10 5 9 11 9 16 L6 22 H26 L23 16 C23 11 22 5 16 5 Z\" fill=\"#c8202a\" stroke=\"#5a0a10\" stroke-width=\"2\"/><circle cx=\"16\" cy=\"25\" r=\"3\" fill=\"#5a0a10\"/><path d=\"M4 10 Q2 15 4 20 M28 10 Q30 15 28 20\" stroke=\"#c8202a\" stroke-width=\"1.5\" fill=\"none\"/></svg>"
  },
  "noRadio": {
    "id": "noRadio", "name": "沒有人回應的收音機", "rarity": "epic",
    "desc": "極星七號的手提收音機，指針停在 7.15。偶爾會自己說一聲「收到」。攻擊 +5、速度 +1；完美閃避時回復 10% 生命",
    "stats": { "atk": 5, "spd": 1 }, "heal": 0.1, "source": "無人響應・打倒罹難者",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"5\" y=\"11\" width=\"22\" height=\"15\" rx=\"3\" fill=\"#8aa8c0\" stroke=\"#2a3a4a\" stroke-width=\"2\"/><circle cx=\"12\" cy=\"18.5\" r=\"4\" fill=\"#2a3a4a\"/><rect x=\"18\" y=\"15\" width=\"6\" height=\"2\" fill=\"#2a3a4a\"/><rect x=\"18\" y=\"19\" width=\"6\" height=\"2\" fill=\"#2a3a4a\"/><path d=\"M10 11 L22 3\" stroke=\"#2a3a4a\" stroke-width=\"2\"/></svg>"
  },
  "gfSpring": {
    "id": "gfSpring", "name": "彈簧小丑的發條", "rarity": "epic",
    "desc": "從壞脾氣店員的盒子底下找到的發條，轉一下，裡面的彈簧就「啵」地一聲彈出來。完美閃避時，朝最近的敵人彈出一記拳擊手套（傷害 16）",
    "stats": {}, "punch": 16, "source": "危害禮品店・打贏店員後剩下的箱子",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M8 26 Q4 22 9 20 Q4 16 9 14 Q4 10 9 8\" fill=\"none\" stroke=\"#555\" stroke-width=\"2.5\"/><circle cx=\"20\" cy=\"10\" r=\"7\" fill=\"#e81e1e\" stroke=\"#111\" stroke-width=\"2\"/><rect x=\"9\" y=\"8\" width=\"6\" height=\"4\" fill=\"#f4e000\" stroke=\"#111\" stroke-width=\"1.5\"/><rect x=\"16\" y=\"20\" width=\"12\" height=\"8\" rx=\"2\" fill=\"#2aa84a\" stroke=\"#111\" stroke-width=\"2\"/></svg>"
  },
  "gfRibbon": {
    "id": "gfRibbon", "name": "壞脾氣的緞帶", "rarity": "rare",
    "desc": "綁在禮物盒上的黃色緞帶，怎麼解都解不開，綁在身上倒是意外地結實。生命 +15、防禦 +4",
    "stats": { "hp": 15, "df": 4 }, "source": "危害禮品店・打贏店員後剩下的箱子",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 16 Q6 6 5 13 Q4 20 16 16 Q28 20 27 13 Q26 6 16 16 Z\" fill=\"#f4e000\" stroke=\"#111\" stroke-width=\"2\"/><path d=\"M16 16 L11 28 M16 16 L21 28\" stroke=\"#d4b000\" stroke-width=\"4\" stroke-linecap=\"round\"/><circle cx=\"16\" cy=\"16\" r=\"3\" fill=\"#d4b000\" stroke=\"#111\" stroke-width=\"1.5\"/></svg>"
  },
  "gfSurprise": {
    "id": "gfSurprise", "name": "永遠拆不完的驚喜盒", "rarity": "rare",
    "desc": "打開裡面還有一個盒子，再打開裡面還有一個。每回合開始時 35% 機率開出一樣東西：回復 12% 生命、魔力 +10、行動點 +1，或是……一團彩帶（什麼都沒有）",
    "stats": {}, "chance": 0.35, "source": "危害禮品店・打贏店員後剩下的箱子",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"6\" y=\"13\" width=\"20\" height=\"14\" fill=\"#9a5ad0\" stroke=\"#111\" stroke-width=\"2\"/><rect x=\"4\" y=\"8\" width=\"24\" height=\"6\" fill=\"#b87ae8\" stroke=\"#111\" stroke-width=\"2\" transform=\"rotate(-12 4 14)\"/><text x=\"16\" y=\"25\" font-size=\"11\" font-weight=\"900\" text-anchor=\"middle\" fill=\"#fff\">?</text></svg>"
  },
  "gfInvite": {
    "id": "gfInvite", "name": "「那位大人」的邀請函", "rarity": "epic",
    "desc": "壓在櫃台最底下的一張燙金卡片，署名只有一個「逸」字，旁邊畫著一頂弄臣帽。攻擊 +5；打倒敵人之後，下一次技能的傷害 +30%",
    "stats": { "atk": 5 }, "bonus": 1.3, "source": "危害禮品店・打贏店員後剩下的箱子",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"4\" y=\"8\" width=\"24\" height=\"16\" rx=\"2\" fill=\"#f4ecd8\" stroke=\"#c8a040\" stroke-width=\"2\"/><path d=\"M4 9 L16 18 L28 9\" fill=\"none\" stroke=\"#c8a040\" stroke-width=\"2\"/><circle cx=\"16\" cy=\"18\" r=\"4\" fill=\"#c81414\"/><text x=\"16\" y=\"20.5\" font-size=\"6\" font-weight=\"900\" text-anchor=\"middle\" fill=\"#f4e000\">逸</text></svg>"
  },
  "mosaCard": {
    "id": "mosaCard",
    "name": "滄龍名片",
    "rarity": "signature",
    "sig": "cangyou",
    "desc": "一張被水泡軟的卡片，畫著一隻滄龍，背面用小孩的字寫著一個名字。生命 +20、攻擊 +4；幽靈虎鯨再吃 45 顆泡泡可以進化成幽靈滄龍（場上只能有一隻）",
    "stats": {
      "hp": 20,
      "atk": 4
    },
    "source": "如此靜謐的蔚藍・原始水域（蒼幽限定）",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"4\" y=\"7\" width=\"24\" height=\"18\" rx=\"2\" fill=\"#e8f0f4\" stroke=\"#2a6a9a\" stroke-width=\"2\"/><path d=\"M7 19 Q12 13 18 16 Q22 18 26 14 L24 19 Q20 21 15 19 Q11 18 9 21 Z\" fill=\"#2a6a9a\"/><circle cx=\"22\" cy=\"15\" r=\"1\" fill=\"#fff\"/></svg>"
  },
  "mutantShell": {
    "id": "mutantShell",
    "name": "異變硬殼",
    "rarity": "rare",
    "desc": "變異發泡水母頭上剝下來的紅色硬殼，硬得連魔狼都咬不動。防禦 +6",
    "stats": {
      "df": 6
    },
    "source": "奇儂鎮・海上的變異發泡水母",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M4 22 Q4 6 16 6 Q28 6 28 22 L24 18 L21 23 L17 18 L14 23 L11 18 L8 23 Z\" fill=\"#9a1b2a\" stroke=\"#5a0a14\" stroke-width=\"2\" stroke-linejoin=\"round\"/><circle cx=\"5\" cy=\"22\" r=\"2.6\" fill=\"#8fd6e8\"/><circle cx=\"27\" cy=\"22\" r=\"2.6\" fill=\"#8fd6e8\"/><path d=\"M10 11 Q16 8 22 11\" stroke=\"#d65a6a\" stroke-width=\"1.5\" fill=\"none\"/></svg>"
  },
  "fruitCake": {
    "id": "fruitCake",
    "name": "水果蛋糕",
    "rarity": "common",
    "desc": "微波爐把兩樣毫不相干的素材「烤」成了一塊水果蛋糕，聞起來很正常。生命 +18",
    "stats": {
      "hp": 18
    },
    "source": "美食研究所・手稿上的實驗意外",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M5 16 H27 V26 H5 Z\" fill=\"#f6e3c6\" stroke=\"#a8784e\" stroke-width=\"2\"/><path d=\"M5 16 Q16 10 27 16\" fill=\"#fff\" stroke=\"#a8784e\" stroke-width=\"2\"/><circle cx=\"11\" cy=\"12\" r=\"2.6\" fill=\"#e0524a\"/><circle cx=\"17\" cy=\"10\" r=\"2.6\" fill=\"#f2b81a\"/><circle cx=\"22\" cy=\"12\" r=\"2.6\" fill=\"#6abf5a\"/></svg>"
  },
  "mousseRazor": {
    "id": "mousseRazor",
    "name": "慕斯剃刀",
    "rarity": "common",
    "desc": "刀刃是凝固的巧克力慕斯，卻鋒利得能刮鬍子。攻擊 +4",
    "stats": {
      "atk": 4
    },
    "source": "美食研究所・手稿上的實驗意外",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M6 22 L22 6 L26 10 L10 26 Z\" fill=\"#7a4a2a\" stroke=\"#4a2a12\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M9 25 L5 27 L7 23\" fill=\"#c9cdd6\"/><path d=\"M14 18 L18 14\" stroke=\"#c99a6a\" stroke-width=\"2\"/></svg>"
  },
  "steelToy": {
    "id": "steelToy",
    "name": "鋼鐵玩具",
    "rarity": "common",
    "desc": "一隻實心鋼鐵做的玩具熊，抱著它很有安全感。防禦 +3",
    "stats": {
      "df": 3
    },
    "source": "美食研究所・手稿上的實驗意外",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"9\" cy=\"8\" r=\"4\" fill=\"#9aa0aa\" stroke=\"#5a6070\" stroke-width=\"2\"/><circle cx=\"23\" cy=\"8\" r=\"4\" fill=\"#9aa0aa\" stroke=\"#5a6070\" stroke-width=\"2\"/><circle cx=\"16\" cy=\"17\" r=\"10\" fill=\"#b8bec8\" stroke=\"#5a6070\" stroke-width=\"2\"/><circle cx=\"12.5\" cy=\"15\" r=\"1.6\" fill=\"#2a2e36\"/><circle cx=\"19.5\" cy=\"15\" r=\"1.6\" fill=\"#2a2e36\"/><ellipse cx=\"16\" cy=\"20\" rx=\"3\" ry=\"2\" fill=\"#5a6070\"/></svg>"
  },
  "cosmic42": {
    "id": "cosmic42",
    "name": "宇宙秘密 42 號",
    "rarity": "rare",
    "desc": "4 號素材加 2 號素材——微波爐吐出一顆裝著小宇宙的玻璃珠。使用投射技能時，額外射出一顆小星星打最近的敵人",
    "source": "美食研究所・4 號＋2 號",
    "star": {
      "base": 6,
      "range": 420
    },
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"12\" fill=\"#1a1d3a\" stroke=\"#5a6aa8\" stroke-width=\"2\"/><path d=\"M16 8 L18 14 L24 14 L19 18 L21 24 L16 20 L11 24 L13 18 L8 14 L14 14 Z\" fill=\"#f2d45a\"/><circle cx=\"9\" cy=\"10\" r=\"1\" fill=\"#fff\"/><circle cx=\"23\" cy=\"22\" r=\"1\" fill=\"#fff\"/></svg>"
  },
  "hotdogDog": {
    "id": "hotdogDog",
    "name": "熱狗的狗",
    "rarity": "rare",
    "desc": "一隻夾在麵包裡的臘腸狗，搖著尾巴。召喚物受到攻擊時回復少量生命",
    "source": "美食研究所・隨機配方的實驗意外",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M4 18 Q16 30 28 18 Q16 24 4 18 Z\" fill=\"#e8b46a\" stroke=\"#a8784e\" stroke-width=\"2\"/><rect x=\"7\" y=\"13\" width=\"18\" height=\"6\" rx=\"3\" fill=\"#b8562a\" stroke=\"#7a3412\" stroke-width=\"2\"/><circle cx=\"24\" cy=\"12\" r=\"3\" fill=\"#b8562a\" stroke=\"#7a3412\" stroke-width=\"1.5\"/><circle cx=\"25\" cy=\"11\" r=\"0.9\" fill=\"#1d1d1f\"/></svg>"
  },
  "mysteryMedal": {
    "id": "mysteryMedal",
    "name": "神秘勳章",
    "rarity": "rare",
    "desc": "沒人知道是頒給誰的勳章，戴上去就覺得自己做了什麼了不起的事。魔力 +15、速度 +1",
    "stats": {
      "mp": 15,
      "spd": 1
    },
    "source": "美食研究所・隨機配方的實驗意外",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M11 3 L16 12 L21 3\" fill=\"none\" stroke=\"#3a6ad6\" stroke-width=\"4\"/><circle cx=\"16\" cy=\"20\" r=\"9\" fill=\"#f2c53a\" stroke=\"#a8781a\" stroke-width=\"2\"/><text x=\"16\" y=\"24\" text-anchor=\"middle\" font-size=\"10\" font-weight=\"900\" fill=\"#7a5a12\">?</text></svg>"
  },
  "fantasyFlask": {
    "id": "fantasyFlask",
    "name": "奇幻燒瓶",
    "rarity": "epic",
    "desc": "燒瓶裡的液體顏色一直在變，搖一搖會傳出歌聲。普攻傷害 ×1.25",
    "source": "美食研究所・隨機配方的實驗意外",
    "basicMult": 1.25,
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M12 3 H20 V11 L27 25 Q28 29 24 29 H8 Q4 29 5 25 L12 11 Z\" fill=\"#e8f2ff\" stroke=\"#5a4a8a\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M7.5 22 L24.5 22 L26 26 Q26 27.5 24 27.5 H8 Q6 27.5 6.5 26 Z\" fill=\"#b07ae0\"/><circle cx=\"14\" cy=\"18\" r=\"1.5\" fill=\"#f2b81a\"/><circle cx=\"19\" cy=\"15\" r=\"1\" fill=\"#6ad6c8\"/></svg>"
  },
  "horrorGel": {
    "id": "horrorGel",
    "name": "恐怖黏液",
    "rarity": "rare",
    "desc": "彈跳噩夢留下的黏液，會黏住所有碰到它的東西。被攻擊時，攻擊者的速度 −1（每隻最多 −3）",
    "source": "美食研究所・彈跳噩夢",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M5 22 Q5 8 16 8 Q27 8 27 22 Q24 27 21 23 Q18 29 15 23 Q11 28 9 23 Q6 26 5 22 Z\" fill=\"#c95a8a\" stroke=\"#7a2a52\" stroke-width=\"2\"/><circle cx=\"12\" cy=\"15\" r=\"2\" fill=\"#fff\"/><circle cx=\"20\" cy=\"15\" r=\"2\" fill=\"#fff\"/><circle cx=\"12\" cy=\"15.5\" r=\"1\" fill=\"#1d1d1f\"/><circle cx=\"20\" cy=\"15.5\" r=\"1\" fill=\"#1d1d1f\"/></svg>"
  },
  "oilskin": {
    "id": "oilskin",
    "name": "漁夫的防水斗篷",
    "rarity": "common",
    "price": 140,
    "shop": "fish",
    "desc": "漁會特製、浸過魚油的厚斗篷。防禦 +3",
    "stats": {
      "df": 3
    },
    "source": "奇儂鎮・漁會",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 4 C10 4 8 8 8 12 L5 27 H27 L24 12 C24 8 22 4 16 4 Z\" fill=\"#3f6f8f\" stroke=\"#244a62\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M12 12 H20\" stroke=\"#cfe3ef\" stroke-width=\"2\"/></svg>"
  },
  "pickleJar": {
    "id": "pickleJar",
    "name": "商隊的醃漬罐",
    "rarity": "common",
    "price": 120,
    "shop": "guild",
    "desc": "商人公會送給護衛的醃漬蔬菜，吃了很有精神。生命 +15",
    "stats": {
      "hp": 15
    },
    "source": "奇儂鎮・商人公會",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"9\" y=\"5\" width=\"14\" height=\"5\" rx=\"1.5\" fill=\"#8a5a3a\"/><rect x=\"7\" y=\"10\" width=\"18\" height=\"18\" rx=\"4\" fill=\"#b8d27a\" stroke=\"#5a7a2a\" stroke-width=\"2\"/><circle cx=\"13\" cy=\"18\" r=\"2.4\" fill=\"#6a9a3a\"/><circle cx=\"19\" cy=\"22\" r=\"2.4\" fill=\"#6a9a3a\"/></svg>"
  },
  "fangCharm": {
    "id": "fangCharm",
    "name": "魔狼牙護符",
    "rarity": "common",
    "price": 160,
    "shop": "market",
    "desc": "用魔狼的尖牙串成的護符。攻擊 +4",
    "stats": {
      "atk": 4
    },
    "source": "奇儂鎮・海上市集",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M5 8 Q16 16 27 8\" fill=\"none\" stroke=\"#8a6a3a\" stroke-width=\"2\"/><path d=\"M11 11 L13 24 L15 12 Z M17 12 L19 25 L21 11 Z\" fill=\"#efe6d2\" stroke=\"#7a6a52\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/></svg>"
  },
  "luckyShell": {
    "id": "luckyShell",
    "name": "異國的幸運貝殼",
    "rarity": "common",
    "price": 130,
    "shop": "market",
    "desc": "海上市集攤販說是遠方海域的幸運物。速度 +1",
    "stats": {
      "spd": 1
    },
    "source": "奇儂鎮・海上市集",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 27 L5 12 Q16 2 27 12 Z\" fill=\"#f4c6d8\" stroke=\"#b86a8a\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M16 27 L11 9 M16 27 L16 6 M16 27 L21 9\" stroke=\"#b86a8a\" stroke-width=\"1.5\"/></svg>"
  },
  "boneBowtie": {
    "id": "boneBowtie",
    "name": "骷髏領結",
    "rarity": "common",
    "price": 140,
    "shop": "buffet",
    "desc": "旅館員工制服的領結，骨骨經理說「骨盆以上、頸椎以下」。防禦 +3",
    "stats": {
      "df": 3
    },
    "source": "永遠萬聖節旅館・自助餐廳",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M4 9 L14 16 L4 23 Z M28 9 L18 16 L28 23 Z\" fill=\"#1d1d24\" stroke=\"#7a3fb0\" stroke-width=\"2\" stroke-linejoin=\"round\"/><rect x=\"13\" y=\"12\" width=\"6\" height=\"8\" rx=\"2\" fill=\"#efe6d2\" stroke=\"#7a3fb0\" stroke-width=\"1.5\"/></svg>"
  },
  "pumpkinLantern": {
    "id": "pumpkinLantern",
    "name": "南瓜燈",
    "rarity": "common",
    "price": 150,
    "shop": "buffet",
    "desc": "永遠不會熄的南瓜燈，提著它膽子就大了。攻擊 +4",
    "stats": {
      "atk": 4
    },
    "source": "永遠萬聖節旅館・自助餐廳",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><ellipse cx=\"16\" cy=\"18\" rx=\"12\" ry=\"10\" fill=\"#e8781e\" stroke=\"#a84e10\" stroke-width=\"2\"/><rect x=\"14\" y=\"5\" width=\"4\" height=\"5\" fill=\"#4a7a2a\"/><path d=\"M9 16 L12 13 L14 16 Z M23 16 L20 13 L18 16 Z M10 21 H22 L16 25 Z\" fill=\"#ffe08a\"/></svg>"
  },
  "eternalSnow": {
    "id": "eternalSnow",
    "name": "化不掉的雪花",
    "rarity": "common",
    "price": 140,
    "shop": "general",
    "desc": "裝在小玻璃瓶裡的一片雪花，放在暖爐旁邊也不會融。握著它，腦袋會變得很清醒。魔力 +15",
    "stats": {
      "mp": 15
    },
    "source": "燈塔小鎮・雜貨店",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"8\" y=\"5\" width=\"16\" height=\"23\" rx=\"5\" fill=\"#e8f4fa\" stroke=\"#6a9ab8\" stroke-width=\"2\"/><g stroke=\"#4a8fb0\" stroke-width=\"2\" stroke-linecap=\"round\"><path d=\"M16 10 V23 M10.5 13 L21.5 20 M21.5 13 L10.5 20\"/></g></svg>"
  },
  "genius1": {
    "id": "genius1",
    "name": "天才的1%靈感",
    "rarity": "legendary",
    "desc": "天才是 1% 的靈感，加上 99% 的失敗。投射技能的射程 +30%；打中的敵人如果站在多出來的那段射程裡（比原本的射程還遠），受到的傷害 +50%",
    "source": "美食研究所・神奇微波爐（沒有提示的配方）",
    "reach": {
      "mult": 1.3,
      "far": 1.5
    },
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 4 a8 8 0 0 0 -5 14 V22 H21 V18 a8 8 0 0 0 -5 -14 Z\" fill=\"#fff2a8\" stroke=\"#c98a1a\" stroke-width=\"2\" stroke-linejoin=\"round\"/><rect x=\"12\" y=\"23\" width=\"8\" height=\"4\" rx=\"1.5\" fill=\"#8a8478\"/><text x=\"16\" y=\"16\" text-anchor=\"middle\" font-size=\"7\" font-weight=\"900\" fill=\"#c98a1a\">1%</text></svg>"
  },
  "ruinCog": {
    "id": "ruinCog",
    "name": "古代齒輪護符",
    "rarity": "rare",
    "ruins": true,
    "desc": "遺跡牆裡拆下來的小齒輪，到現在還在轉。防禦 +5、速度 +1",
    "stats": {
      "df": 5,
      "spd": 1
    },
    "source": "古代遺跡科考隊・遺跡的寶箱",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"9\" fill=\"#b8ac94\" stroke=\"#5a5040\" stroke-width=\"2\"/><g fill=\"#b8ac94\" stroke=\"#5a5040\" stroke-width=\"1.5\"><rect x=\"14\" y=\"3\" width=\"4\" height=\"6\"/><rect x=\"14\" y=\"23\" width=\"4\" height=\"6\"/><rect x=\"3\" y=\"14\" width=\"6\" height=\"4\"/><rect x=\"23\" y=\"14\" width=\"6\" height=\"4\"/></g><circle cx=\"16\" cy=\"16\" r=\"3\" fill=\"#5ad0e0\"/></svg>"
  },
  "ruinCell": {
    "id": "ruinCell",
    "name": "古代能量電池",
    "rarity": "rare",
    "ruins": true,
    "desc": "守衛機關用的能量電池，摸起來麻麻的。攻擊 +5、魔力 +10",
    "stats": {
      "atk": 5,
      "mp": 10
    },
    "source": "古代遺跡科考隊・遺跡的寶箱",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"9\" y=\"7\" width=\"14\" height=\"21\" rx=\"3\" fill=\"#3a4a5a\" stroke=\"#1d1d1f\" stroke-width=\"2\"/><rect x=\"13\" y=\"4\" width=\"6\" height=\"4\" fill=\"#8a8478\"/><path d=\"M17 11 L12 19 H16 L14 25 L20 16 H16 Z\" fill=\"#5ad0e0\"/></svg>"
  },
  "ruinLens": {
    "id": "ruinLens",
    "name": "巡弋機關的透鏡",
    "rarity": "epic",
    "ruins": true,
    "desc": "巡弋機關發射雷射用的紅色透鏡。投射技能的傷害 +15%",
    "source": "古代遺跡科考隊・遺跡的寶箱",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M27 6 L5 16 L27 26 Z\" fill=\"#8a8e98\" stroke=\"#1d1d1f\" stroke-width=\"2\" stroke-linejoin=\"round\"/><circle cx=\"13\" cy=\"16\" r=\"4\" fill=\"none\" stroke=\"#e8262c\" stroke-width=\"2.5\"/></svg>"
  },
  "vantaBlack": {
    "id": "vantaBlack",
    "name": "凡塔黑",
    "rarity": "legendary",
    "desc": "比黑色還黑的墨水，連光都逃不出去。使用近戰攻擊時，同時潑灑一團墨水：對附近的敵人造成中等傷害，並讓它們的速度 −1（每隻最多 −3）",
    "source": "蒙德里安的理想國・十分恐怖的暗黑霸王龍之王",
    "ink": {
      "radius": 95,
      "base": 14,
      "melee": 220,
      "maxSlow": 3
    },
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 4 C10 13 7 17 7 21 a9 9 0 0 0 18 0 C25 17 22 13 16 4 Z\" fill=\"#050507\" stroke=\"#3a3a44\" stroke-width=\"2\"/><circle cx=\"12.5\" cy=\"20\" r=\"2\" fill=\"#2a2a34\"/></svg>"
  },
  "crown": {
    "id": "crown",
    "name": "輝煌之冠",
    "rarity": "legendary",
    "desc": "所有範圍技能都附帶一道擴散圓環：對範圍內的敵人造成傷害，並依造成的傷害回復自己的生命",
    "source": "擊敗試煉 Boss「受難之日」",
    "ring": {
      "radius": 150,
      "base": 12,
      "healRatio": 0.5
    },
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M16 4 L29 27 H3 Z\" fill=\"#f2c200\" stroke=\"#b8860b\" stroke-width=\"2\" stroke-linejoin=\"round\"/><circle cx=\"16\" cy=\"19\" r=\"3.6\" fill=\"#e8262c\"/></svg>",
    "// icon": "黃色三角形，中間一個紅點"
  },
  "lbPlushRobbie": {
    "id": "lbPlushRobbie",
    "name": "洛比玩偶",
    "rarity": "legendary",
    "plush": true,
    "desc": "攝影棚販賣部的洛比玩偶，肚子裡塞得滿滿的。【不死之身】每次進入時空只有一次：生命歸零時「退化」——生命回到一半，這場戰鬥接下來造成的傷害 −15%。【養分】打倒敵人時回復 8% 最大生命",
    "source": "洛比遊戲秀・頒獎典禮的紀念品",
    "revive": 0.5,
    "after": 0.85,
    "feed": 0.08,
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"26\" r=\"4.5\" fill=\"#f8e060\" stroke=\"#111\" stroke-width=\"1.6\"/><circle cx=\"16\" cy=\"18\" r=\"4.5\" fill=\"#f8e060\" stroke=\"#111\" stroke-width=\"1.6\"/><circle cx=\"16\" cy=\"18\" r=\"2\" fill=\"none\" stroke=\"#3a78e0\" stroke-width=\"1.4\"/><circle cx=\"16\" cy=\"9\" r=\"6\" fill=\"#f8e060\" stroke=\"#111\" stroke-width=\"1.6\"/><path d=\"M13 8 q1 -1.5 2 0 M17.5 8 q1 -1.5 2 0\" stroke=\"#111\" stroke-width=\"1.2\" fill=\"none\"/><path d=\"M14 11 q2 2.4 4 0 z\" fill=\"#3a78e0\" stroke=\"#111\" stroke-width=\"1\"/></svg>"
  },
  "lbPlushTolay": {
    "id": "lbPlushTolay",
    "name": "托萊玩偶",
    "rarity": "legendary",
    "plush": true,
    "desc": "紅色圓臉的小火車玩偶，按肚子會「嗚嗚——」。【今天的目的地】每次輪到你，托萊抽一個車站：冠軍站（這回合造成的傷害 +50%）、糖果站（回復 12% 生命）、彩帶站（行動點 +1）、掌聲站（得到 15% 最大生命的護盾）、終點站（這回合造成的傷害 +90%，但受到的傷害 +30%）",
    "source": "洛比遊戲秀・頒獎典禮的紀念品",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"3\" y=\"15\" width=\"12\" height=\"9\" fill=\"#e8202a\" stroke=\"#8a0018\" stroke-width=\"1.5\"/><path d=\"M2 15 L9 10 L16 15 Z\" fill=\"#f8842a\" stroke=\"#8a0018\" stroke-width=\"1.2\"/><circle cx=\"6\" cy=\"25\" r=\"2.4\" fill=\"#f8ec20\" stroke=\"#111\"/><circle cx=\"12\" cy=\"25\" r=\"2.4\" fill=\"#f8ec20\" stroke=\"#111\"/><circle cx=\"22\" cy=\"18\" r=\"7.5\" fill=\"#8a0018\" stroke=\"#e8202a\" stroke-width=\"2\"/><path d=\"M18.5 16 q1.5 -1.5 3 0 M22.5 16 q1.5 -1.5 3 0\" stroke=\"#111\" stroke-width=\"1.2\" fill=\"none\"/><ellipse cx=\"22\" cy=\"20.5\" rx=\"2\" ry=\"1.6\" fill=\"#050505\"/><path d=\"M20 10 L22 5 L26 9\" stroke=\"#111\" stroke-width=\"1.4\" fill=\"none\"/></svg>",
    "STATIONS": [
      {
        "k": "champ",
        "n": "冠軍站",
        "c": "#ffd84a"
      },
      {
        "k": "candy",
        "n": "糖果站",
        "c": "#ff8ac8"
      },
      {
        "k": "ribbon",
        "n": "彩帶站",
        "c": "#8ad4f0"
      },
      {
        "k": "clap",
        "n": "掌聲站",
        "c": "#9ae89a"
      },
      {
        "k": "end",
        "n": "終點站",
        "c": "#ff4a5a"
      }
    ]
  },
  "lbPlushGaard": {
    "id": "lbPlushGaard",
    "name": "蓋德玩偶",
    "rarity": "legendary",
    "plush": true,
    "desc": "藍色三節的守衛玩偶，眼睛的地方被縫了一團黑線，嘴巴笑得很開。【聽得到】打過你的敵人會被記住 3 回合：你對牠造成的傷害 +35%。【三張嘴】每打中被記住的敵人第三下，三張嘴一起咬下去（追加一次中等傷害）",
    "source": "洛比遊戲秀・頒獎典禮的紀念品",
    "mark": 3,
    "mult": 1.35,
    "bite": 24,
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"9\" cy=\"20\" r=\"6\" fill=\"#1a9ae0\" stroke=\"#8ad4f0\" stroke-width=\"1.5\"/><circle cx=\"16\" cy=\"15\" r=\"6.5\" fill=\"#1a9ae0\" stroke=\"#8ad4f0\" stroke-width=\"1.5\"/><circle cx=\"23\" cy=\"10\" r=\"7\" fill=\"#1a9ae0\" stroke=\"#8ad4f0\" stroke-width=\"1.5\"/><path d=\"M19 7 l8 1 M19.5 9 l7 -1 M20 8 l6 0.5\" stroke=\"#111\" stroke-width=\"1.2\"/><path d=\"M18.5 12 q4.5 4 9 0 z\" fill=\"#111\"/></svg>"
  },
  "lbPlushDing": {
    "id": "lbPlushDing",
    "name": "小叮玩偶",
    "rarity": "legendary",
    "plush": true,
    "desc": "頭上掛著鈴鐺的毛毛蟲玩偶，一隻眼睛綠、一隻眼睛藍。【叮叮叮！】每一回合第一次受到的傷害 −60%（小叮先看到了）。擋下來的時候鈴鐺響：下一次輪到你，行動點 +1",
    "source": "洛比遊戲秀・頒獎典禮的紀念品",
    "cut": 0.4,
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M6 26 q6 -8 12 -6\" stroke=\"#e8c84a\" stroke-width=\"6\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"21\" cy=\"14\" r=\"7\" fill=\"#f8e060\" stroke=\"#111\" stroke-width=\"1.5\"/><circle cx=\"18.5\" cy=\"13\" r=\"1.8\" fill=\"#2aa84a\"/><circle cx=\"23.5\" cy=\"13\" r=\"1.8\" fill=\"#3a78e0\"/><path d=\"M19 4 h4 l1 4 h-6 z\" fill=\"#c8a020\" stroke=\"#111\" stroke-width=\"1\"/><circle cx=\"21\" cy=\"9\" r=\"1.2\" fill=\"#111\"/></svg>"
  },
  "lbPlushDoc": {
    "id": "lbPlushDoc",
    "name": "博士玩偶",
    "rarity": "legendary",
    "plush": true,
    "desc": "十二格螢幕的綠色毛毛蟲玩偶，螢幕是刺繡的水果。【對對碰】連續兩次使用同一招＝配成一對：第二次的傷害 +60%，並退還 1 行動點。【！】同一招連續用到第三次，博士會生氣：那一招的傷害 −50%，然後重新開始配對",
    "source": "洛比遊戲秀・頒獎典禮的紀念品",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"3\" y=\"8\" width=\"20\" height=\"16\" fill=\"#1e6a2e\" stroke=\"#0a2a12\" stroke-width=\"1.5\"/><g fill=\"#050806\" stroke=\"#3aff6a\" stroke-width=\"0.8\"><rect x=\"4.5\" y=\"9.5\" width=\"5\" height=\"6\"/><rect x=\"10.5\" y=\"9.5\" width=\"5\" height=\"6\"/><rect x=\"16.5\" y=\"9.5\" width=\"5\" height=\"6\"/><rect x=\"4.5\" y=\"16.5\" width=\"5\" height=\"6\"/><rect x=\"10.5\" y=\"16.5\" width=\"5\" height=\"6\"/><rect x=\"16.5\" y=\"16.5\" width=\"5\" height=\"6\"/></g><circle cx=\"7\" cy=\"12.5\" r=\"1.4\" fill=\"#e0302a\"/><path d=\"M19 11 v3\" stroke=\"#ff3c3c\" stroke-width=\"1.5\"/><rect x=\"23\" y=\"11\" width=\"7\" height=\"7\" fill=\"#2aa84a\" stroke=\"#0a5a1a\"/><path d=\"M23 11 l1.5 -3 l1.5 3 M27 11 l1.5 -3 l1.5 3\" fill=\"#2aa84a\" stroke=\"#0a5a1a\" stroke-width=\"0.8\"/><circle cx=\"25.2\" cy=\"14\" r=\"1\" fill=\"#fff\"/><circle cx=\"27.8\" cy=\"14\" r=\"1\" fill=\"#fff\"/></svg>"
  },
  "classicCards": {
    "id": "classicCards",
    "name": "經典紙牌",
    "rarity": "common",
    "casino": true,
    "desc": "一副磨到發亮的紙牌，洗牌的聲音很好聽。速度 +1",
    "stats": {
      "spd": 1
    },
    "source": "致命賭局・籌碼兌換櫃台",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"6\" y=\"7\" width=\"14\" height=\"20\" rx=\"2\" fill=\"#fffdf8\" stroke=\"#1d1d1f\" stroke-width=\"2\" transform=\"rotate(-12 13 17)\"/><rect x=\"12\" y=\"5\" width=\"14\" height=\"20\" rx=\"2\" fill=\"#fffdf8\" stroke=\"#1d1d1f\" stroke-width=\"2\"/><path d=\"M19 10 L22 14 L19 18 L16 14 Z\" fill=\"#c62828\"/></svg>"
  },
  "steelBall": {
    "id": "steelBall",
    "name": "小鋼珠",
    "rarity": "common",
    "casino": true,
    "desc": "柏青哥滾到底的那一顆，被斯賓沃迪抓起來又放回去好幾次。攻擊 +2",
    "stats": {
      "atk": 2
    },
    "source": "致命賭局・籌碼兌換櫃台",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"10\" fill=\"#b8bec8\" stroke=\"#5a6070\" stroke-width=\"2\"/><circle cx=\"12.5\" cy=\"12.5\" r=\"3\" fill=\"#fff\"/></svg>"
  },
  "loadedDice": {
    "id": "loadedDice",
    "name": "灌鉛骰子",
    "rarity": "rare",
    "casino": true,
    "desc": "一顆動過手腳的骰子，六點那面特別重。其他寶物「有機率」的效果，觸發機率 +5%",
    "luck": 0.05,
    "source": "致命賭局・籌碼兌換櫃台",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"6\" y=\"6\" width=\"20\" height=\"20\" rx=\"4\" fill=\"#fffdf8\" stroke=\"#1d1d1f\" stroke-width=\"2\"/><g fill=\"#1d1d1f\"><circle cx=\"11\" cy=\"11\" r=\"2\"/><circle cx=\"21\" cy=\"11\" r=\"2\"/><circle cx=\"11\" cy=\"16\" r=\"2\"/><circle cx=\"21\" cy=\"16\" r=\"2\"/><circle cx=\"11\" cy=\"21\" r=\"2\"/><circle cx=\"21\" cy=\"21\" r=\"2\"/></g><path d=\"M22 4 L28 4 L28 10\" fill=\"none\" stroke=\"#5a6070\" stroke-width=\"2\"/></svg>"
  },
  "betToken": {
    "id": "betToken",
    "name": "投注代幣",
    "rarity": "rare",
    "casino": true,
    "desc": "一枚刻著斯賓沃迪笑臉的代幣。地圖上打贏戰鬥時，拿到的金幣 +10%",
    "goldBonus": 0.1,
    "source": "致命賭局・籌碼兌換櫃台",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"12\" fill=\"#e8c050\" stroke=\"#8a5a10\" stroke-width=\"2\"/><circle cx=\"16\" cy=\"16\" r=\"8\" fill=\"none\" stroke=\"#8a5a10\" stroke-width=\"1.5\"/><text x=\"16\" y=\"20.5\" text-anchor=\"middle\" font-size=\"11\" font-weight=\"900\" fill=\"#8a1a24\">7</text></svg>"
  },
  "specialWheel": {
    "id": "specialWheel",
    "name": "特別轉盤",
    "rarity": "epic",
    "casino": true,
    "desc": "一個只有兩格的小轉盤：一格「再來一次」，一格什麼都沒寫。使用大招時，有 10% 機率返還 1 點行動點",
    "chance": 0.1,
    "source": "致命賭局・籌碼兌換櫃台",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"16\" r=\"12\" fill=\"#1d1d22\" stroke=\"#e8c050\" stroke-width=\"2\"/><path d=\"M16 16 L16 4 A12 12 0 0 1 28 16 Z\" fill=\"#b81e28\"/><path d=\"M16 16 L28 16 A12 12 0 0 1 16 28 Z\" fill=\"#1d1d22\"/><path d=\"M16 16 L16 28 A12 12 0 0 1 4 16 Z\" fill=\"#b81e28\"/><circle cx=\"16\" cy=\"16\" r=\"3\" fill=\"#e8c050\"/></svg>"
  },
  "diceCup": {
    "id": "diceCup",
    "name": "古怪骰盅",
    "rarity": "epic",
    "casino": true,
    "desc": "搖一搖會自己跳出骰子的骰盅。普攻時，有 15% 機率飛出一枚骰子砸向最近的敵人",
    "chance": 0.15,
    "die": {
      "base": 10,
      "range": 480
    },
    "source": "致命賭局・籌碼兌換櫃台",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path d=\"M7 24 L10 8 L22 8 L25 24 Z\" fill=\"#a81e28\" stroke=\"#e8c050\" stroke-width=\"2\"/><rect x=\"18\" y=\"18\" width=\"9\" height=\"9\" rx=\"2\" fill=\"#fffdf8\" stroke=\"#1d1d1f\" stroke-width=\"1.5\"/><circle cx=\"22.5\" cy=\"22.5\" r=\"1.5\" fill=\"#c62828\"/></svg>"
  },
  "dealerRevolver": {
    "id": "dealerRevolver",
    "name": "莊家左輪",
    "rarity": "legendary",
    "casino": true,
    "desc": "斯賓沃迪死亡輪盤中間的那把左輪。使用投射技能時，有 5% 機率額外射出一枚左輪子彈（大量傷害）",
    "chance": 0.05,
    "shot": {
      "base": 34,
      "range": 720
    },
    "source": "致命賭局・籌碼兌換櫃台",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"12\" y=\"11\" width=\"16\" height=\"5\" fill=\"#6a6e78\" stroke=\"#2a2a30\" stroke-width=\"1.5\"/><circle cx=\"12\" cy=\"14\" r=\"5\" fill=\"#4a4e58\" stroke=\"#2a2a30\" stroke-width=\"1.5\"/><path d=\"M9 16 L5 27 L10 28 L13 18 Z\" fill=\"#6a3a1a\" stroke=\"#2a1a0a\" stroke-width=\"1.5\"/></svg>"
  },
  "cannonScatter": {
    "id": "cannonScatter",
    "name": "散射機槍手炮",
    "rarity": "legendary",
    "handCannon": true,
    "chance": 0.5,
    "pellet": {
      "base": 7,
      "range": 560,
      "spread": 0.28
    },
    "desc": "戰機的散射機槍改造成的手炮。普攻時，有 50% 機率往攻擊方向射出三顆散射子彈。（手炮只能裝一個）",
    "source": "#KN59810 機庫改造（打倒銀河大元帥後）",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"6\" y=\"13\" width=\"14\" height=\"8\" rx=\"2\" fill=\"#5a5a68\" stroke=\"#1d1d22\" stroke-width=\"2\"/><g fill=\"#ffb84a\"><circle cx=\"25\" cy=\"10\" r=\"2.5\"/><circle cx=\"27\" cy=\"17\" r=\"2.5\"/><circle cx=\"25\" cy=\"24\" r=\"2.5\"/></g></svg>"
  },
  "cannonCharge": {
    "id": "cannonCharge",
    "name": "充能加農手砲",
    "rarity": "legendary",
    "handCannon": true,
    "every": 3,
    "orb": {
      "base": 16,
      "range": 720
    },
    "desc": "戰機的充能加農砲改造成的手炮。每普攻 3 次，額外發射一顆能量彈打向最近的敵人。（手炮只能裝一個）",
    "source": "#KN59810 機庫改造（打倒銀河大元帥後）",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"5\" y=\"12\" width=\"15\" height=\"9\" rx=\"2\" fill=\"#5a5a68\" stroke=\"#1d1d22\" stroke-width=\"2\"/><circle cx=\"24\" cy=\"16.5\" r=\"6\" fill=\"#ff8a3a\" stroke=\"#8a3a10\" stroke-width=\"2\"/><circle cx=\"24\" cy=\"16.5\" r=\"2.5\" fill=\"#fff4c8\"/></svg>"
  },
  "cannonMissile": {
    "id": "cannonMissile",
    "name": "飛彈手炮",
    "rarity": "legendary",
    "handCannon": true,
    "salvo": {
      "base": 10,
      "dist": 320,
      "radius": 150
    },
    "desc": "戰機的飛彈裝載箱改造成的手炮。使用大招時，對前方一段距離的圓形範圍射出飛彈（傷害稍低）。（手炮只能裝一個）",
    "source": "#KN59810 機庫改造（打倒銀河大元帥後）",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"5\" y=\"14\" width=\"12\" height=\"8\" rx=\"2\" fill=\"#5a5a68\" stroke=\"#1d1d22\" stroke-width=\"2\"/><path d=\"M17 12 L27 9 L25 15 Z M17 20 L27 23 L25 17 Z\" fill=\"#e8c84a\" stroke=\"#8a6a10\" stroke-width=\"1.5\"/></svg>"
  },
  "cannonLaser": {
    "id": "cannonLaser",
    "name": "雷射手炮",
    "rarity": "legendary",
    "handCannon": true,
    "beam": {
      "base": 18,
      "length": 760,
      "width": 50
    },
    "desc": "戰機的雷射艦炮改造成的手炮。使用大招時，往前方直線發射雷射。（手炮只能裝一個）",
    "source": "#KN59810 機庫改造（打倒銀河大元帥後）",
    "icon": "<svg viewBox=\"0 0 32 32\" aria-hidden=\"true\"><rect x=\"4\" y=\"13\" width=\"12\" height=\"8\" rx=\"2\" fill=\"#5a5a68\" stroke=\"#1d1d22\" stroke-width=\"2\"/><rect x=\"16\" y=\"15\" width=\"13\" height=\"4\" fill=\"#ff3a78\"/><rect x=\"16\" y=\"16.2\" width=\"13\" height=\"1.6\" fill=\"#fff\"/></svg>"
  }
});
RPG.Data.add("bestiary.name", {
  "blockBeast": "色塊野獸",
  "etEcho": "錯化熵（分身）",
  "matrixNode": "能量矩陣"
});
// 圖鑑上的技能清單：自訂 AI、技能不在一般欄位裡的敵人（12/26 補）。[名字, 說明]
RPG.Data.add("bestiary.skills", {
  "erod": [["火焰型態（烈火權杖）", "火球扇射、火焰噴射、火雨、環繞火球；大招：火龍"], ["水流型態（湧泉聖杯）", "大浪、水柱、跳彈、推開的水環；大招：間歇泉"], ["風暴型態（颶風寶劍）", "移動 ×2.4，貼身連斬、劈砍、上挑、三連刺；大招：龍捲風"], ["大地型態（黃金戰槌）", "升起石柱、震地、錘擊、跳躍落地＋地刺"], ["換型態", "每個型態至少待 2 回合；累積花掉 18 點行動點就放大招"]],
  "lbScorp": [["毒尾刺擊", "被洛比抓在手上當武器：往後一拉，毒尾刺出去"], ["丟在地上", "用過兩次就被丟到地上，不會動"]],
  "lbSaw": [["鏈鋸甩擊", "被洛比抓在手上當武器：舉高，甩到地上"], ["丟在地上", "用過兩次就被丟到地上，不會動"]],
  "mosaFish": [["不攻擊", "被滄龍呼喚出來，只在滄龍身邊游"]],
  "matrixNode": [["能量矩陣", "核心周圍的矩陣；打破越多個，核心受到的傷害越高"]]
});
RPG.Data.add("bestiary.desc", {
  "isDemonPalm": "骷髏王完成儀式之後，被天外之神「永夜」煉化成的東西。牠是魔皇的手掌——一隻手掌，是不需要自己的意志的。手上那把鬼火劍，是從宮殿的地底拔出來的。",
  "isWraith": "城下町的居民變成的怨靈。不是壞人，只是忘了自己已經死了，所以很生氣你還活著。",
  "isBoneS": "墓園裡爬出來的白骨兵。墓碑上還刻著他們的名字。",
  "isGhoul": "在枯萎的庭園裡挖東西吃的食屍鬼。不要問牠在吃什麼。",
  "isDeathKnight": "宮殿的近衛騎士。王的命令是「守住宮殿」，他們就守了三百年。",
  "isNecro": "替王維持這個國家的死靈法師。他知道真相，但他不敢說。",
  "isMimicS": "宮殿寶庫裡的寶箱怪。上面還貼著王室的封條。",
  "isUndeadKing": "骷髏王。他的國家早就沒有活人了——他只是不肯承認而已。",
  "isGoblin": "森林裡的小鬼。什麼都偷，偷完又不知道要拿來幹嘛，就丟在樹叢裡。",
  "isGoblinArcher": "會射箭的哥布林。箭是歪的，但射得很多。",
  "isMimicB": "看起來是寶箱。打開的時候，它也打開了——嘴巴。",
  "isSkeleton": "地下城的巡邏兵。死了很久，但還記得自己的班表。",
  "isSkelArcher": "骷髏弓手。眼窩裡的綠光，是瞄準用的。",
  "isGolem": "用地下城的石頭疊成的守衛。很慢、很硬，額頭的符文是它唯一的想法。",
  "isMimicA": "地下城深處的寶箱怪。比森林裡的大，也比較餓。",
  "isLich": "自稱地下城之主的巫妖。等了一千年，只是想要有人走到這裡。",
  "isWyrm": "古龍的孩子們——不是那顆蛋裡的，是更早孵出來的那幾隻。脾氣很差。",
  "isSalamander": "住在熔岩邊的蜥蜴。背上一直在冒火，摸到會燙傷。",
  "isDragon": "睡在金幣山上的古龍。醒著的時候，整座火山都會跟著呼吸。",
  "etWaste": "地上的熵堆久了，自己站起來的一團。五顏六色的雜訊黏成一塊，動起來跟史萊姆一樣。用水沖得掉。",
  "etPile": "廢料堆著堆著，長出了觸角和腳。比廢料硬、比廢料重，一樣是跳著撞人。",
  "etBoss": "熵源站起來的東西。紅色的邊、黑色的肚子、白色的眼睛。會一下在這裡、一下在那裡，還會變出好幾個自己。",
  "etEcho": "錯化熵分裂出來的分身。長得一模一樣，但很脆；真的那隻倒下，分身就會散成亂碼。",
  "noFrozen": "凍在雪原上的人。不知道是極星七號的隊員，還是更早以前來的人。還會動。",
  "noWolf": "眼睛被風雪刺瞎的白狼。看不見，所以靠聲音找獵物——你停下來呼吸的聲音也算。",
  "noWaver": "雪裡提著燈、一直在揮的「人」——其實是罹難者從雪下伸出來的一根節肢，末端模擬成人影。極星七號的燈早就沒電了。",
  "iiMelt": "一個很普通的人，突然融化成一團紅黑的亂線，撲了過來。它在笑。",
  "iiCrowd": "融化之後，變成了這個。它一直往前擠、往上擠，好像後面有什麼在推它。",
  "iiFace": "那張臉。它不該在這裡。它一直都在這裡。不要看它的臉。",
  "noResponder": "藏在大雪底下的大型機械蜘蛛。會擬聲、會散發訊號、會伸出節肢模擬人影。它不會求救，它只會回應——用你聽過的聲音、你走過的路。",
  "giftClerk": "危害禮品店櫃台上的禮物盒，自稱「咱」，脾氣很壞，叫你工讀生。替「那位大人」辦事。",
  "platsSofa": "被擺在不該在的地方的沙發。坐墊會把人陷進去。",
  "platsBed": "出現在廚房裡的床。彈簧還很有彈性。",
  "platsWardrobe": "站在走道中間的衣櫃。櫃門後面不只一個出口。",
  "platsBookshelf": "擺錯區的書架，隨時會整個倒下來。",
  "platsLamp": "落地燈。燈光直直照過來的時候，最好別站在前面。",
  "platsChair": "到處亂滑的辦公椅，總是成群出現。",
  "platsTable": "擺錯地方的餐桌，脾氣一來就翻桌。",
  "platsDrawer": "抽屜一層一層拉出來，可以橫跨整個賣場。",
  "platsFlatpack": "還沒組裝的紙箱。裡面的零件會自己組成椅子。",
  "platsBathtub": "出現在客廳的浴缸，水一直潑出來。",
  "cbWPawn": "白方的士兵。照西洋棋的規則前進，斜前方的格子最危險。", "cbBPawn": "黑方的士兵。照西洋棋的規則前進，斜前方的格子最危險。",
  "cbWRook": "白方的城堡。只走直線，滑過的石磚會被碾碎。", "cbBRook": "黑方的城堡。只走直線，滑過的石磚會被碾碎。",
  "cbWBishop": "白方的主教。只走斜線，留下聖光的殘影。", "cbBBishop": "黑方的主教。只走斜線，留下聖光的殘影。",
  "cbWKnight": "白方的騎士。L 形跳躍，越過其他棋子踩下來。", "cbBKnight": "黑方的騎士。L 形跳躍，越過其他棋子踩下來。",
  "cbWQueen": "白方的皇后。直線、斜線都能走，最難纏的棋子。", "cbBQueen": "黑方的皇后。直線、斜線都能走，最難纏的棋子。",
  "cbWKing": "白方的國王。將死他，這盤棋才算下完。", "cbBKing": "黑方的國王。將死他，這盤棋才算下完。",
  "wlGunman": "狂野之地的亡命徒手下，蒙著紅色面巾，左輪一次連開三槍。",
  "wlBrawler": "亡命徒手下裡負責動手的那個，皮糙肉厚，喜歡直接撞上來。",
  "wlCoyote": "荒野的郊狼，成群行動，咬一口就跑。",
  "wlRattler": "躲在石頭下面的響尾蛇，聽見尾巴的沙沙聲時已經太近了。",
  "wlVulture": "在荒野上空繞圈的禿鷹，會從遠處俯衝下來啄人，很難打中。",
  "wlO_snakeBill": "「響尾蛇」比爾・克萊。偷馬賊、拿響尾蛇嚇唬人的混混，腰上掛著一整圈蛇牙。",
  "wlO_drunkTom": "「醉鬼」湯米・布朗。砸了三間酒館、欠了七間酒館的錢，喝醉的時候槍法特別準。",
  "wlO_mcTwins0": "麥寇提家的哥哥艾克，拿霰彈槍。和弟弟從來不分開，也從來不逃。",
  "wlO_mcTwins1": "麥寇提家的弟弟歐比，玩炸藥。笑聲比炸藥還吵。",
  "wlO_widowMartha": "「鐵路寡婦」瑪莎・格雷。專搶火車的女人，一身黑衣，長槍射程極遠。",
  "wlO_hawk": "「禿鷹」以西結・霍克。在一英里外打下過驛馬車的車夫，走過的地方天上總有禿鷹在繞。",
  "wlO_dynoDan": "「炸藥」丹・歐萊利。前礦工，炸過兩座銀行、一座橋、一列火車，眉毛已經沒了。",
  "wlO_preacher": "「牧師」以利亞・凱恩。穿著牧師袍的神槍手，殺人之前會先替對方禱告。",
  "wlO_redRosa": "「紅手」羅莎・維加。雙槍、長鞭、一隻染紅的手套，搶的錢一半都分給了窮人。",
  "wlMorgan": "傑德・「獠牙」・摩根。適格體質的狼形獸人，神槍手。一路走來相當顛簸，斷掉的那顆犬齒串成項鍊掛在脖子上。打輸了也不會被逮捕。",
  "dionysus": "酒神狄俄倪索斯。頭戴葡萄藤冠，走路永遠搖搖晃晃。打不倒——要贏祂，只能比祂先喝滿十杯。輸的人明天負責洗杯子。",
  "pixelJet": "克亞貝魯巴斯諾裡的像素敵機。照著固定路線飛，子彈一排一排地撒下來。",
  "galaxyMarshal": "傳說中的隱藏關卡「扭曲次元」的主人。彈幕密得像銀河，到最後乾脆整個畫面一起打下來。從來沒有人在射擊遊戲裡打贏過它——要等戰機全部墜落之後，才能在戰鬥裡跟它正面交手。　作戰基地真正的敵人：銀河大元帥的戰艦部隊為了圓盤能源（硬幣）四處掠奪，連托密爾號派出的求援船也被他擊落。",
  "swKnight": "埃里托德分校的見習騎士。決鬥之前一定會先行禮、報上名號，說到一半常常咬到舌頭。劍法規矩，盾牌拿得比劍還穩。",
  "amFan": "露天演唱會台下的觀眾。看不到臉——他們一直背對著你，面向舞台。燈亮的時候，他們會一起抬起頭。表演得好，他們會看得入迷；同一招看太多次，他們會開始噓。",
  "lbRobbie": "洛比遊戲秀的主持人。被一座偽裝成攝影棚的收容設施用假的夢想養大：相信自己是全國最受歡迎的節目主持人、相信自己總有一天會羽化成美麗的蝴蝶。牠飛不起來，所以要吊著威亞。牠是不死之身——被打倒的時候會退化，然後從頭再來一次。",
  "lbCannon": "洛比在天上衍生出來的毛毛蟲「大麻煩」。身上掛滿了警告標誌，兩側長著砲管。被丟到地上之後一步也走不動，只會一直射擊。",
  "lbRedGuard": "洛比在天上衍生出來的「新守衛」。紅色的蓋德——這一隻，眼睛沒有被塗掉。",
  "lbScorp": "洛比在天上衍生出來的「壞心眼」。長著像蠍尾一樣的毒刺。洛比只把牠當成武器，用完就丟到地上，牠在地上動也動不了。",
  "lbSaw": "洛比在天上衍生出來的「轉不停」。一圈長著鋸齒的鏈條，皺著眉頭的小小的臉。洛比只把牠當成武器，用完就丟到地上。",
  "fsTenkei": "永動的特化機型「天型」：橘色的方形骨架、八個關節、一顆藍色的核心、四片翅膀。浮士德機關屋只被允許生產這一種——每一具都是永動的身體，也都是永動本人。",
  "fsDoll": "自動鎮守浮士德機關屋的制動人偶。背上的上鍊鑰匙一直在轉，胸口的紅燈一直亮著。它不記得是誰替它上的鍊。",
  "fsMeph": "歌德做的不穩定機體。功率極強、極不穩定，繞過了永動的自動判斷，連進意識後剝下一束、斷開連接——想用自己的身體把那一束意識燒掉。六片翅膀、一把深藍色的長槍，胸口是會充能的核心。",
  "amPuppet": "紡紗機用紡線做出來的人形。頭頂連著一根往上延伸、看不到盡頭的線。它被拉著走，被拉著打——它自己大概也不想。",
  "amSpindle": "紡紗機體內一直在轉的紡錘。會把紡線射出來，纏住它看見的東西。",
  "twinAnemone": "孿神星的孿生海葵。粉色的方塊身體、紅色的觸手，兩隻綠色的眼睛。寄生在盲蛇和延綿鱷身上，替牠們看、替牠們聽。先打倒牠，宿主就變得遲鈍。",
  "twinSnake": "住在癸化鹼湖裡的盲蛇。沒有視力也沒有聽覺，全靠背上的孿生海葵告訴牠獵物在哪。",
  "twinGator": "住在洞穴裡的延綿鱷。背上長滿尖刺，和盲蛇一樣沒有視力和聽覺，靠孿生海葵當感官。",
  "twinGatorWing": "延綿鱷的特殊個體。體型大得多，背上長著翅膀，會展翼俯衝。",
  "pixelGrunt": "像素小兵。走路的時候一格一格地跳，撞到人會發出「嗶」的聲音。",
  "bronzeBird": "斯廷法羅斯的怪鳥。羽毛是青銅做的，會像箭一樣射出來。",
  "centaur": "傳說的道路荒野裡的半人馬。手上永遠拿著酒壺，喝醉了就會衝過來踢人。",
  "prideLion": "眾神考驗裡的獅子。牠說自己從來沒輸過——三個勇士都把牠打趴了，牠趴在地上還是說牠沒輸。全身像大理石一樣白，沒有臉。被說動搖之前，毛皮硬得像青銅。",
  "paperMan": "李家大宅裡的紙紮人。臉上畫著笑，兩團胭脂紅得像血。子時抬著喜轎，平時在院子裡飄來飄去。",
  "xiBone": "試煉 Boss「囍」的骨：王小妹的骨骸，披著紅紗，坐在子時的喜轎上。李家的小妹為了還二哥的債，被嫁去王家換聘金，在王家被家暴致死。娘家賣了她、婆家打死她，兩個家都不要她，所以她誰也不嫁——骨頭嫁給皮肉。",
  "xiFlesh": "試煉 Boss「囍」的皮肉：王小妹的皮肉，從後門外的土丘裡爬出來。和骨同生共死：其中一個倒下，另一個會把它拉回來。",
  "skyCatcher": "開船到雲端上的海洋盜採深海雲朵的人。深海的雲蓬鬆、乾淨，賣到別的時空可以做枕頭。",
  "catcherBoss": "天空捕手的頭目霍克。扛著吸雲機，堅信這片海的雲都是他的。",
  "stitched": "只是來看個小病，卻被「完美縫合」到停不下來的病人。多出來的手臂針腳整齊得嚇人。他們還記得自己是誰。",
  "surgeonBoss": "有點偏執的急診室的首席外科醫師。技術無可挑剔，只是從不停手。每一針都精準到小數點第五位。",
  "sporeMole": "被毒蘑菇寄生的鼴鼠。蘑菇借牠的身體在礦道裡四處散播孢子。",
  "erod": "命運的見證者之一，為命運卡帶來考驗，自身也是考驗。四把武器換著拿：烈火權杖、湧泉聖杯、颶風寶劍、黃金戰槌——兜帽上的寶石是什麼顏色，下一招就是什麼。",
  "chip1": "大莊家的拉霸機吐出來的白籌碼。面額最小，脾氣最急，一出來就往人身上撞。",
  "chip5": "紅籌碼。撞一下就往後滾開，等你追上去再撞一下。",
  "chip25": "綠籌碼。會先滾一段助跑，再整片撞過來。",
  "chip100": "黑底金邊的籌碼，賭桌上最值錢的一枚。又硬又重，打倒它的人可以拿到二十萬。",
  "piranha": "雨林水缸的食人魚。在缸裡看，是一群笑得很開心的孩子——只是牙齒太多了。",
  "moray": "珊瑚礁的表演者。為了讓觀眾更興奮，牠在謝幕的時候咬了旁邊的神仙魚一口。觀眾鼓掌了。",
  "leopardSeal": "寒帶水缸的豹斑海豹。在冰上曬太陽的樣子很可愛，所以沒有人注意到牠在數企鵝。",
  "angler": "深海的鮟鱇。頭上的燈不是用來照路的，是用來讓人以為那裡有光。",
  "wSardine": "原始水域的小魚。食物鏈的最底層——在這裡，每個人一開始都是牠們。",
  "wIcefish": "寒帶水域的小魚，血是透明的。",
  "wLantern": "深海的小魚。牠們發光，是為了找到彼此，也是為了被吃掉之前看清楚是誰。",
  "wLoach": "沼澤的小魚，躲在泥巴裡。",
  "wBarracuda": "大洋的捕食者。牠只看得見比自己小的東西。",
  "wSeal": "寒帶的捕食者。在冰上很可愛，在水裡不是。",
  "wViper": "深海的捕食者，牙長到闔不上嘴。",
  "wGar": "沼澤的捕食者，長得像鱷魚的魚。",
  "megalodon": "大洋的掠食者。在原始水域，沒有玻璃替你擋著。",
  "livyatan": "寒帶的掠食者。一頭牙齒比人還長的古鯨。",
  "dunkleosteus": "深海的掠食者。沒有牙，牠的頭骨本身就是剪刀。",
  "deinosuchus": "沼澤的掠食者。牠等得比你久。",
  "wGhostFish": "曾經跟著一個男孩游的幽靈魚。在原始的水裡，牠們也忘了自己是誰。",
  "mosasaur": "滄游。蒼幽說牠是自己的驅動力——在沒有玻璃的水裡越沉越深，最後變成了最頂層的獵手：滄龍。",
  "mosaFish": "被滄龍呼喊來的幽靈魚。牠們不攻擊，只是在滄龍身邊游——牠們是餌。",
  "whiteShark": "上流沙龍的大白鯊，這個觀賞社會的上層階級之一。在缸外看，牠只是在吃魚；在缸裡看，牠是戴紅面具的劊子手，在觀眾面前一個一個處決綁在柱子上的人。",
  "orcaStar": "餵食秀的明星。在大廳裡，牠是那個沒有臉的飼育員；在水缸裡往外看，牠是一隻虎鯨。牠不餓——牠只是喜歡被看著吃東西。",
  "steamHound": "博覽會落選的展示品。設計圖上寫著「能聞出全國最香的煤」，結果只會追著有體溫的東西跑。",
  "rivetTank": "為了「轟動全國的閱兵」做出來的砲車。閱兵取消了，它還在找可以射的東西。",
  "automatonCrew": "伊卡洛斯號上的制動人偶船員。上一次鍊，就照著那一次的指令一直動下去——它們最後收到的指令是「起飛」。",
  "icarus": "發明家蓋爾造的全機械蒸氣飛艇，名字取自那個飛得太高的少年。它沒有煞車——因為「發明是用來往上的」。越飛越高，往下掉的東西就越多。",
  "steamGhost": "冷卻工廠的蒸氣管裡冒出來的幽靈。發明家協會說，那是一個沒有被做出來的點子。",
  "ideaGhost": "所有被退件、被放棄、被說「做不出來」的點子聚在一起的樣子。它不恨誰，它只是很想被做出來。",
  "hyphaBeast": "礦井第三層以下才看得到。在完全沒有光的地方長大，眼睛早就沒用了，靠菌絲感覺你的腳步。",
  "sporeKing": "寄生在發光菇群上的巨大毒菇。把整片菇群的光吸走，用來長大自己。",
  "looter": "趁比爾哈頓廣場的混亂，打算洗劫精品店的暴民。抗議喊的口號，他們一句也沒在聽。",
  "instigator": "在廣場上煽動洗劫的人。手上拿著兩年前的購物收據，嘴裡說的卻跟那張收據一點關係也沒有。",
  "eraAgent": "時代蓋世太保的臥底。混進黑市，記下每一個還在懷念過去的人。",
  "eraCaptain": "時代蓋世太保的隊長。他的信念是「過去已經過去了」——說的時候，聲音有一點點抖。",
  "grudge": "死者生前斷不開的怨念。沒有剪斷它，死者就沒辦法辦完輪迴的手續。",
  "grudgeSpirit": "纏了一百年的怨念。早就忘了當初在恨什麼，只記得不能原諒。",
  "slime": "奇儂鎮草原上最常見的魔物。會撞人，也會跳起來壓下來。其實沒什麼敵意，只是漫無目的地亂跳。",
  "wolf": "成群行動的魔狼。看到人就會追，會繞到側面撲咬。",
  "alphaWolf": "狼群的首領。會嚎叫叫來更多魔狼。",
  "jelly": "海裡的水母。漁船最討厭的東西。",
  "pirate": "搶劫漁船的海盜。",
  "pirateGunner": "帶著火槍的海盜，喜歡保持距離開火。",
  "pirateCaptain": "海盜船的船長。會叫手下跳上船。",
  "ghostActor": "永遠萬聖節旅館的幽靈扮演者，喜歡躲在樓梯間嚇人。旅館的戰鬥是互相嚇唬。",
  "werewolfActor": "滿月主題週的狼人扮演者。一戴上耳朵就忘了怎麼排隊。討厭蘑菇。",
  "mummyActor": "把整棟樓的床單拆成繃帶的木乃伊扮演者。哭起來繃帶會濕掉。",
  "zombieActor": "住在後院墓園的喪屍住戶。很餓，最愛髏髏的腦漿蛋糕。",
  "bat": "吸血伯爵的眷屬。吱吱叫。",
  "vampire": "302 號房的客人。三天不肯拉開窗簾，把送餐的服務生咬進房裡擦棺材。",
  "samuraiArmor": "午夜嚇人比賽的黑馬選手：戴著頭盔、拿著刀的方塊。盔甲很硬。",
  "greatWhite": "午夜嚇人比賽的熱門選手。會從地板裡衝出來。",
  "reaper": "午夜嚇人比賽的衛冕選手，連贏了七千多年。",
  "nightmare": "會動的布丁（史萊姆的變體）在微波爐裡變成的小 Boss。會噴泡泡糖。",
  "pinkSlime": "彈跳噩夢噴出的泡泡糖，黏在地上鼓起來變成的史萊姆。",
  "selfBlame": "信件夾帶的自責變成的煙霧。會喃喃自語：「都是我的錯」。",
  "regret": "信件夾帶的悔恨。沉重的嘆息會壓上來。",
  "longing": "寄不出去的思念。說話的聲音很遠很遠。",
  "joy": "信件夾帶的快樂。又快又吵，但不太會傷人。",
  "anxiety": "未來帳單上的焦慮。一直在催繳。",
  "regretBig": "一封道歉信裡塞滿的悔恨，從信封裡湧了出來。",
  "longingBig": "退件室裡找不到收件人的信，聚在一起的思念。",
  "finalNotice": "繳不了的未來帳單黏在一起，變成的巨大催繳單。",
  "mossSlime": "古代遺跡外的森林裡，長滿青苔的史萊姆。比草原上的兇。",
  "forestWolf": "遺跡森林裡的狼。牙齒比魔狼更長。",
  "blockBeast": "被看成野獸的色塊。外觀還是原本的色塊，但會撲過來。回答「像物品」通常就會乖乖回去。",
  "blockBird": "專吃毛毛蟲的方塊鳥。翅膀是藍色的方塊，嘴是黃色的三角形。",
  "rexBlock": "大家不再認為它是霸王龍之後，它只是一塊 3×5 的黑色方形。",
  "rexDoubt": "還有人深信它是霸王龍，所以它是。但它自己也開始懷疑了。",
  "rexKing": "所有人都深信不疑時的完全體。強度接近 S 級的受難之日。",
  "blockBear": "燈塔小鎮森林裡的熊。冬天特別餓，看到人就會追過來，揮著熊掌拍人。",
  "wildSlime": "奇儂鎮東邊草原深處的史萊姆。比鎮外的大一圈、兇得多，看到人就一路追過來。",
  "wildSlimeKing": "草原史萊姆群的頭目。身上的綠色深得發黑，帶著兩隻跟班。",
  "huntYak": "暴風雪停的那一晚，針葉林裡的犛牛。很硬、很慢，不太理人——除非你先動手。",
  "huntReindeer": "針葉林裡的馴鹿。很快，人一靠近就跑，要從燈塔的光看準牠在哪裡。",
  "huntBear": "針葉林裡的熊。和燈塔小鎮森林裡的熊是同一種，冬天一樣餓。",
  "hwJazz": "1920 年萬聖節派對的主人。留聲機一直轉，這首歌永遠不會結束。",
  "hwSlasher": "1985 年萬聖節派對的主人。從錄影帶裡走出來，倒帶、暫停、快轉都由它決定。",
  "hwHost": "2077 年萬聖節派對的主持系統。當機了，派對時間被延長到無限。",
  "hwBlank": "某一年——年份是「？？？？」——的派對主人。整層樓都是白色的，只有它是紅的。",
  "blockBearMom": "睡在冰鈴草旁邊的熊媽媽，圍著一條紅圍巾。其實一直在替花擋風。",
  "ticketBot": "離開崗位、在月台上遊蕩的剪票機。看到人就想剪票，不管你有沒有票。",
  "dodger": "專挑列車經過月台時跳上跳下的逃票客。跑得很快，跳閘門跳得更快。",
  "dodgerBoss": "逃票客的老大「跳閘的傑克」。口袋裡永遠有叮噹響的硬幣，小時候是車掌剪的第一百萬張票。",
  "rogueDrone": "黑原市失控的巡邏無人機。會用警示雷射趕人——它以為自己在維持秩序。",
  "tourNav": "以為自己是觀光巴士的計程車導航系統。很愛它的觀光客，愛到不讓他們下車。",
  "jumpSpider": "生態盒裡的跳蛛。前面那對大眼睛看得很遠，一跳就是好幾個你那麼遠。",
  "aphid": "葉子上的蚜蟲。軟軟綠綠的，會撞人，也會跳起來壓下來。",
  "ruinGuard": "古代遺跡裡巡邏的守衛機關。拿著一把紅色矛頭的能量槌矛：刺、掃、衝鋒。核心是朵拉眼中「這輩子見過最漂亮的東西」。",
  "ruinCruiser": "會飛的古代巡弋機關。不受柱子影響，喜歡保持距離射雷射；躲在柱子或矮牆後面擋得住。",
  "matrixBoss": "古代遺跡寶庫的守護者・殲滅矩陣。",
  "ongergon": "古代遺跡秘密寶庫裡的超古代兵器。雙肩是能量炮，手裡是能量雙刃長槍。很快、很會閃，正面的投射物會被旋轉的雙刃擋下；被它打到會露出破綻。撞上能量水晶會暈眩。",
  "matrixNode": "殲滅矩陣的能量矩陣。",
  "passion": "S 級試煉：受難之日。",
  "cultist": "受難之日的信徒。",
  "pope": "受難之日的教宗。"
});
