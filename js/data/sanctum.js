/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/sanctum.js": "20261229220303" });
// #LS19170 領袖聖域（S；使用者 12/29）的數值、文字。程式在 js/sanctum.js（戰鬥）、js/maps/ls19170.js、js/worlds/ls19170.js（探索）
//   教義（rules）：鐘每響一次換一組；explore＝探索時怎麼算違反、battle＝戰鬥中怎麼算違反（不禁止，只加懲罰）
//   證據（evidence）：need＝純粹度要多少，守在那裡的修女才讓你進去
//   煽動（incite）：證據越多，煽動越成功（只有一次機會）
RPG.Data.add("sanctum", {
  "pure": { "start": 60, "max": 100, "violate": 5, "checkOk": 6, "checkBad": 12, "pray": 5, "prayCd": 30, "heretic": 0, "afterHeretic": 30, "// ": "純粹度：違反教義 −violate、確認信仰答對 +checkOk、答錯 −checkBad、跪墊禱告 +pray（每個跪墊 prayCd 秒一次）；降到 heretic＝被判為異端" },
  "bell": { "every": 70, "rules": 2, "flip": 0.6, "// ": "鐘：every 秒響一次，換 rules 條教義；flip＝新教義推翻上一條的機率" },
  "check": { "every": 22, "reach": 120, "kneel": 2.6, "turnSec": 3.2, "turnDist": 90, "// ": "修女的確認信仰：兩次之間至少 every 秒；kneel＝跪下（不動）幾秒；turn＝幾秒內往元帥（北邊）走多遠" },
  "battlePen": { "hp": 0.05, "// ": "戰鬥中違反教義：扣最大生命的 5%（不會扣到死）；每次也會讓純粹度 −pure.violate（回到地圖時算）" },
  "rules": {
    "rightHand": { "text": "右手是罪：不可揮動武器", "short": "不可揮動武器", "explore": "普攻（地圖上揮武器也算）", "battle": "普攻" },
    "miracle": { "text": "奇蹟只屬於元帥：不可施展技能", "short": "不可施展技能", "explore": "（地圖上不影響）", "battle": "技能、大招" },
    "noSouth": { "text": "不可背對元帥：不可往南走", "short": "不可往南走", "flip": "noNorth", "explore": "往南走", "battle": "往下（南）移動" },
    "noNorth": { "text": "直視元帥是僭越：不可往北走", "short": "不可往北走", "flip": "noSouth", "explore": "往北走", "battle": "往上（北）移動" },
    "blackTile": { "text": "黑磚是汙穢：不可停在黑磚上", "short": "不可停在黑磚上", "flip": "whiteTile", "explore": "站在黑磚上不動", "battle": "移動停在黑磚上" },
    "whiteTile": { "text": "白磚是汙穢：不可停在白磚上", "short": "不可停在白磚上", "flip": "blackTile", "explore": "站在白磚上不動", "battle": "移動停在白磚上" },
    "sloth": { "text": "怠惰是罪：不可停下太久", "short": "不可停下太久", "explore": "站著不動超過 6 秒", "battle": "整個回合都沒移動" },
    "haste": { "text": "元帥的子民不疾行：一步不可走太遠", "short": "一步不可走太遠", "explore": "（地圖上不影響）", "battle": "一次移動超過 220" }
  },
  "startRules": ["blackTile", "noSouth"],
  "// catechism": "確認信仰的問答：答案永遠是她們說的那一個（ok 是第幾個選項，從 0 算）",
  "catechism": [
    { "q": "誰把光帶給了這個國家？", "a": ["元帥。", "革命的人民。", "舊神。"], "ok": 0, "bad": "「人民？」修女的筆在本子上劃了一下。「人民只是元帥手裡的燈油。」" },
    { "q": "舊神去哪裡了？", "a": ["舊神從來不存在。", "被元帥推倒了。", "還在地下墓室裡。"], "ok": 0, "bad": "修女的臉白了一下，然後慢慢地說：「……從、來、不、存、在。跟著我唸一次。」" },
    { "q": "元帥會死嗎？", "a": ["元帥會老，但不會死。", "每個人都會死。", "元帥已經死過一次了。"], "ok": 0, "bad": "「這種話，」修女壓低聲音，「說出口的人，晚上都不會回家。」" },
    { "q": "你的鄰居昨天說了不敬的話。你該怎麼做？", "a": ["到告解室為他告解。", "什麼都不做。", "提醒他小心一點。"], "ok": 0, "bad": "「沉默也是一種褻瀆。」修女把你的名字寫進了本子。" },
    { "q": "什麼是純粹？", "a": ["我們說的就是純粹。", "誠實地活著。", "不傷害別人。"], "ok": 0, "bad": "修女笑了，像是在看一個不懂事的孩子：「純粹是不需要你自己去想的東西。」" },
    { "q": "飢荒的那一年，元帥吃了什麼？", "a": ["元帥和人民一起挨餓。", "我不知道。", "元帥吃得很好。"], "ok": 0, "bad": "修女抓住你的手腕，指甲陷進肉裡：「元帥，和人民，一起，挨餓。」" }
  ],
  "acts": {
    "kneel": { "text": "「跪下。」", "hint": "原地不動 {sec} 秒", "ok": "修女點了點頭，走開了。", "bad": "「連跪都跪不好。」修女在本子上記了一筆。" },
    "turn": { "text": "「轉過去，走向元帥的聖容。」", "hint": "{sec} 秒內往北走一段", "ok": "「很好。永遠面向他。」", "bad": "「你在猶豫什麼？」修女在本子上記了一筆。" }
  },
  "recite": { "q": "「背誦現在的教義。」", "bad": "「那是上一次鐘響之前的教義。」修女搖頭。「你連自己該信什麼都記不住。」", "badFake": "「那不是教義。」修女的眼神冷了下來。" },
  "evidence": {
    "ledger": { "name": "檔案室的帳冊", "need": 50, "where": "西側廊・檔案室", "guard": "檔案室的修女", "text": "什一稅的帳冊。三年來收進來的錢，有一半被記在同一個名目下：「聖容維護費」——買的是香檳、絲綢、一艘遊艇。", "deny": "「檔案只給最純粹的人看。」（需要純粹度 {need}）", "ok": "「……你很虔誠。進去吧。」" },
    "confess": { "name": "告解室的紀錄", "need": 55, "where": "西側廊・告解室", "guard": "抄寫的修女", "text": "告解的抄本。好幾頁寫著同一件事：被叫進聖所「侍奉元帥」的年輕修女，回來之後就不再說話。抄寫的人在頁緣寫了一行很小的字：「主啊，這也是純粹嗎？」", "deny": "「告解是神聖的。你還不夠格碰它。」（需要純粹度 {need}）", "ok": "「去吧，替他們把罪記好。」" },
    "cellar": { "name": "地下酒窖", "need": 65, "where": "東側廊・地下酒窖", "guard": "看守酒窖的修女", "text": "聖餐用的葡萄酒只有一小桶。其他幾百桶，桶身上都烙著元帥的徽章，最舊的一桶標著飢荒的那一年。", "deny": "「這裡是聖餐的倉庫。不純粹的手會讓酒變酸。」（需要純粹度 {need}）", "ok": "「小心別碰到元帥的……聖餐。」" },
    "gold": { "name": "金器的倉庫", "need": 75, "where": "東側廊・倉庫", "guard": "倉庫的修女", "text": "信徒捐出來熔掉「鑄造聖像」的婚戒、項鍊、金牙，大部分沒有被熔掉——被裝進了標著「元帥私用」的箱子。", "deny": "「捐獻是獻給元帥的，不是給你看的。」（需要純粹度 {need}）", "ok": "「你一定也捐了很多吧。進去吧。」" },
    "banquet": { "name": "宴會廳的賓客名單", "need": 85, "where": "北側・宴會廳", "guard": "宴會廳的修女長", "text": "每一晚的宴會名單、菜單、被「徵召」來跳舞的信徒的名字。日期和全國齋戒日一天都不差。", "deny": "「宴會廳？」修女長笑了一聲。「那裡是元帥與天使相會的地方。」（需要純粹度 {need}）", "ok": "「……你的眼睛很乾淨。進去吧，別說出去。」" },
    "diary": { "name": "元帥的日記", "need": 92, "where": "北側・元帥的書房", "guard": "書房的老修女", "text": "元帥親筆寫的日記。「今天他們又在外面替我禱告。我想起革命那年，我們也是這樣喊舊神的名字——然後把他推倒。人民需要一個神，那為什麼不是我？」", "deny": "「這扇門，只有比元帥更虔誠的人才能進去。」（需要純粹度 {need}）", "ok": "老修女看了你很久，把鑰匙交給你：「……我等這一天等很久了。」" }
  },
  "chest": {
    "// ": "證據房間裡的寶盒（每個只能開一次）：先擲刻印（js/data/engravings.js 的 sources：on＝lsChest），再照 loot 的權重開一樣東西",
    "loot": [
      { "item": "lsGoldBar", "w": 50, "text": "私藏金條" },
      { "item": "lsBadge", "w": 20 },
      { "gold": [30, 70], "w": 20 },
      { "item": "potionHp", "w": 10 }
    ],
    "open": "你撬開了寶盒。",
    "empty": "寶盒是空的。"
  },
  "door": { "deny": "{guard}擋在門口：{deny}", "enter": "{guard}讓開了：{ok}" },
  "incite": {
    "need": { "success": 5, "shaken": 3 },
    "confirm": "講壇正對著跪滿信徒的大殿。在這裡把證據攤開，就再也回不了頭——煽動只有一次機會。",
    "present": "你把「{name}」攤在講壇上。",
    "success": "大殿安靜了很久。然後，一個老人把胸前的元帥徽章扯了下來，丟在地上。一個、兩個、十個——徽章落地的聲音像下雨。修女長尖叫著要大家跪下，沒有人跪。聖所的門被人群推開了。",
    "shaken": "信徒們竊竊私語，有人哭了，有人低下頭繼續禱告。修女長喊著「異端！」，可是沒有人上前抓你。聖所的門被幾個年輕人推開了一條縫。",
    "fail": "「褻瀆！」修女長的聲音蓋過了你。信徒們站了起來——不是對著元帥，是對著你。你手上的證據太少了，少到他們寧願相信那是偽造的。聖所的門打開了：元帥要親自審判你。",
    "after": { "success": "倒戈的信徒擋在親衛前面——元帥得不到信仰的力量", "shaken": "一部分信徒還在禱告——元帥的信仰還沒散乾淨", "fail": "所有信徒都在替元帥禱告——打倒他之後，他們不會放過你" }
  },
  "text": {
    "intro": "教堂的鐘聲響起，廣場上的人一起跪下。彩繪玻璃上畫的不是聖人，是一個穿軍服的男人——推翻舊王的那一天、站在坦克上揮手的那一天、為人民挨餓的那一天。這裡的人叫他「元帥」。門口的修女遞給你一件信徒的袍子：「在聖域裡，要保持純粹。純粹的定義，由我們來說。」",
    "bell": "鐘響了。修女宣讀新的教義：",
    "bellFlip": "——上一條教義作廢了。昨天必須做的事，今天是褻瀆。",
    "heretic": "「異端！」修女的尖叫在大殿裡迴盪。審判修士的鐵鍊拖過地板，朝你圍了過來。",
    "hereticAfter": "審判修士倒下了。修女重新遞給你一件袍子，好像什麼都沒發生過：「……從頭開始，重新證明你的純粹。」",
    "pray": "你跪在跪墊上，對著元帥的肖像低下頭。",
    "prayCd": "這個跪墊剛禱告過了。",
    "pulpitLocked": "講壇已經用過了。",
    "pulpitNone": "你手上一份證據都沒有。現在上去，只會被當成瘋子。",
    "gateLocked": "聖所的門關著。門上刻著：「唯有信仰能開啟此門。」——也許，該讓信徒自己把它推開。",
    "warn": "神座坦克的履帶碾過紅毯，鍍金的砲塔轉了過來。元帥坐在王座上，低頭看著你：「我給了他們一個神。你給了他們什麼？」",
    "win": "坦克燃燒著。黃金雕像從胸口裂開，裡面是空的——只剩一個穿著舊軍服、很老很老的男人，坐在碎掉的金子裡。他看著你，好像想說什麼，最後什麼也沒說。",
    "winSuccess": "大殿的門打開了。信徒們把元帥的肖像一張一張摘下來，靠牆放好——沒有砸，只是放著。有人去地下墓室，把舊神像的碎片搬了上來。",
    "winShaken": "有一半的信徒走了。另一半跪在原地，對著空掉的神座繼續禱告。",
    "winFail": "大殿裡響起了一首你沒聽過的讚美詩——是元帥的名字。信徒們握著燭台、聖書、椅子腳，從四面八方朝你走過來。",
    "crowdAfter": "最後一個信徒倒下了。大殿裡只剩下燭火燒著的聲音。……沒有人會記得是誰推倒了元帥。只會記得那天，有個異端闖進了聖域。",
    "done": "聖域安靜了。神座的殘骸還倒在聖所裡。",
    "goal": "證明你的純粹，找到元帥荒淫度日的證據，在講壇上煽動信徒，打倒元帥",
    "goalWon": "元帥倒下了"
  },
  "npcs": {
    "vendor": { "name": "賣聖容的小販", "lines": ["元帥的聖容！十二歲的、二十歲的、革命那天的！掛在家裡，晚上睡得安穩！", "……你問我信不信？我信我的攤位明天還在。"] },
    "oldman": { "name": "跪在廣場上的老人", "lines": ["我年輕的時候跟著元帥打過仗。那時候他睡在我們旁邊，吃一樣的黑麵包。", "現在？現在我跪在這裡，他坐在裡面。……也算是，離得很近吧。"] },
    "girl": { "name": "抱著聖書的女孩", "lines": ["修女說，昨天的教義是錯的，今天的才是對的。", "那明天呢？……我不敢問。"] },
    "doorNun": { "name": "門口的修女", "lines": ["保持純粹。教義會隨著鐘聲更新，請隨時注意。", "跪墊在大殿兩側。純粹度不夠的話，就去禱告吧。"] },
    "afterNun": { "name": "門口的修女", "lines": ["……我不知道現在該說什麼了。", "教義？沒有人再敲鐘了。"] }
  },
  "loot": { "success": ["lsMarshalMedal", "lsGoldShard", "lsGoldShard"], "shaken": ["lsMarshalMedal"], "fail": [], "failChance": 0.5, "// ": "fail：failChance 的機率拿到勳章；沒找到證據（煽動失敗）獎勵變少" },
  "enemies": {
    "lsInquisitor": { "name": "審判修士", "ai": "bossKit", "color": "#3a2a2a", "hp": 240, "atk": 26, "df": 10, "spd": 12, "ap": 3, "r": 25 },
    "lsChoir": { "name": "唱詩班", "ai": "bossKit", "color": "#e8e0d0", "hp": 160, "atk": 22, "df": 6, "spd": 13, "ap": 3, "r": 22 },
    "lsZealot": { "name": "狂信者", "ai": "bossKit", "color": "#8a2a1a", "hp": 130, "atk": 30, "df": 5, "spd": 16, "ap": 3, "r": 22 },
    "lsCenser": { "name": "香爐僧", "ai": "bossKit", "color": "#6a5a3a", "hp": 210, "atk": 20, "df": 8, "spd": 11, "ap": 3, "r": 24 },
    "lsBeliever": { "name": "憤怒的信徒", "ai": "bossKit", "color": "#7a6a5a", "hp": 120, "atk": 22, "df": 5, "spd": 14, "ap": 3, "r": 21 },
    "lsMarshal": { "name": "元帥・神座坦克", "ai": "bossKit", "color": "#c8a040", "hp": 4800, "atk": 40, "df": 14, "spd": 13, "ap": 6, "r": 54, "bigBar": true }
  },
  "kits": {
    "lsInquisitor": { "help": "審判修士：審判之鍊（直線）、火刑（身邊一圈）", "keep": 120, "moves": [{ "use": "line", "name": "審判之鍊", "ap": 2, "cd": 0, "range": 460, "length": 400, "width": 60, "base": 18, "reaction": 0.9, "sound": "sounds/ilshu-slash.mp3" }, { "use": "spin", "name": "火刑", "radius": 140, "ap": 2, "cd": 1, "base": 17, "reaction": 1.0 }] },
    "lsChoir": { "help": "唱詩班：讚美詩（一下一下跟著你落下）、齊唱（橫跨全場的平行長條，站在縫隙）", "keep": 330, "moves": [{ "use": "follow", "name": "讚美詩", "n": 3, "gap": 0.45, "radius": 70, "ap": 2, "cd": 0, "base": 12, "reaction": 0.85 }, { "use": "lanes", "name": "齊唱", "width": 46, "gap": 130, "ap": 2, "cd": 2, "base": 14, "reaction": 1.0 }] },
    "lsZealot": { "help": "狂信者：殉道衝鋒（很長的直線衝刺）", "keep": 90, "moves": [{ "use": "line", "name": "殉道衝鋒", "dash": true, "ap": 2, "cd": 0, "range": 640, "length": 520, "width": 70, "base": 24, "reaction": 0.95 }] },
    "lsCenser": { "help": "香爐僧：聖香（留下會慢慢變大的煙，每次輪到他就炸一次）、香爐揮擊（身邊一圈）", "keep": 220, "moves": [{ "use": "cloud", "name": "聖香", "radius": 70, "grow": 20, "maxRadius": 130, "life": 4, "max": 2, "ap": 2, "cd": 1, "base": 12 }, { "use": "spin", "name": "香爐揮擊", "radius": 120, "ap": 2, "cd": 0, "base": 15, "reaction": 1.0 }] },
    "lsBeliever": { "help": "憤怒的信徒：拿著燭台、聖書、椅子腳衝過來", "keep": 80, "moves": [{ "use": "line", "name": "燭台", "dash": true, "ap": 2, "cd": 0, "range": 520, "length": 380, "width": 60, "base": 16, "reaction": 0.95 }, { "use": "spin", "name": "圍毆", "radius": 110, "ap": 2, "cd": 1, "base": 14, "reaction": 1.0 }] },
    "lsMarshal": {
      "help": "元帥・神座坦克：砲擊（一大片落點）、履帶衝撞（直線衝刺）、聖旗衝鋒（叫狂信者）、香爐（會變大的毒煙）。生命剩一半化成黃金雕像：每回合宣告一條新教義（違反就受罰），指揮身上的砲管發射砲彈",
      "keep": 260,
      "moves": [
        { "use": "rain", "name": "砲擊", "p1": true, "pattern": "around", "n": 7, "radius": 80, "spread": 280, "stagger": 0.12, "ap": 2, "cd": 0, "base": 20, "reaction": 1.05, "sound": "sounds/slime-slam.mp3" },
        { "use": "line", "name": "履帶衝撞", "p1": true, "dash": true, "ap": 2, "cd": 1, "range": 760, "length": 680, "width": 120, "base": 28, "reaction": 1.0 },
        { "use": "cloud", "name": "神座的香爐", "p1": true, "radius": 80, "grow": 22, "maxRadius": 140, "life": 4, "max": 2, "ap": 2, "cd": 2, "base": 14 },
        { "use": "call", "kind": "lsZealot", "ap": 2, "max": 2, "n": 2, "line": "為元帥而死的人，會在元帥的國度裡永生！" },
        { "use": "barrage", "name": "聖砲齊射", "p1": true, "pattern": "fan", "kind": "lsShell", "n": 5, "waves": 3, "spread": 50, "interval": 0.45, "speed": 260, "r": 11, "base": 13, "ap": 2, "cd": 1 },
        { "use": "barrage", "name": "砲管・環射", "p2": true, "pattern": "ring", "kind": "lsShell", "n": 16, "waves": 3, "twist": 11, "interval": 0.5, "speed": 220, "r": 11, "base": 14, "ap": 2, "cd": 0 },
        { "use": "barrage", "name": "砲管・旋射", "p2": true, "pattern": "spiral", "kind": "lsShell", "arms": 6, "ticks": 12, "step": 14, "interval": 0.16, "speed": 230, "r": 10, "base": 12, "ap": 2, "cd": 1 },
        { "use": "barrage", "name": "金砂", "p2": true, "pattern": "bloom", "kind": "lsGold", "n": 12, "bloomR": 140, "speed": 250, "r": 9, "base": 11, "ap": 2, "cd": 1 },
        { "use": "rain", "name": "神罰", "p2": true, "pattern": "around", "n": 9, "radius": 84, "spread": 320, "stagger": 0.08, "ap": 2, "cd": 2, "base": 22, "reaction": 1.1, "sound": "sounds/slime-slam.mp3" },
        { "use": "half", "name": "革命的那一天", "p2": true, "margin": 90, "ap": 2, "cd": 2, "base": 30, "reaction": 1.3 }
      ],
      "phase2": { "line": "人民需要一個神。那就讓我成為神。", "say": "坦克燃起火來。元帥從王座上站起——信徒的禱告聲湧進大殿，他的身體一寸一寸變成了金子。", "name": "元帥・黃金聖像", "banner": "黃金聖像", "heal": 0.15, "ap": 1 }
    }
  },
  "groups": {
    "lsPatrol": { "name": "巡邏的審判修士", "xp": 460, "list": [["lsInquisitor", 520, 180], ["lsInquisitor", 760, 180], ["lsCenser", 640, 110]] },
    "lsChoirs": { "name": "唱詩班", "xp": 440, "list": [["lsChoir", 480, 140], ["lsChoir", 800, 140], ["lsInquisitor", 640, 220]] },
    "lsZealots": { "name": "狂信者", "xp": 420, "list": [["lsZealot", 440, 170], ["lsZealot", 640, 130], ["lsZealot", 840, 170]] },
    "lsHeretic": { "name": "異端審判", "xp": 520, "list": [["lsInquisitor", 420, 170], ["lsInquisitor", 860, 170], ["lsChoir", 640, 110], ["lsCenser", 640, 230]] },
    "lsMarshal": { "name": "領袖聖域——元帥", "xp": 4600, "boss": true, "list": [["lsMarshal", 640, 170]] },
    "lsCrowd": { "name": "群起的信徒", "xp": 900, "list": [["lsBeliever", 300, 140], ["lsBeliever", 500, 110], ["lsBeliever", 780, 110], ["lsBeliever", 980, 140], ["lsZealot", 400, 240], ["lsZealot", 880, 240], ["lsInquisitor", 640, 200]] }
  },
  "drops": { "lsInquisitor": [{ "item": "lsBadge", "chance": 0.45 }], "lsChoir": [{ "item": "lsBadge", "chance": 0.4 }], "lsZealot": [{ "item": "lsBadge", "chance": 0.4 }], "lsCenser": [{ "item": "lsBadge", "chance": 0.45 }], "lsMarshal": [{ "item": "lsGoldShard", "chance": 0.5 }] }
});
