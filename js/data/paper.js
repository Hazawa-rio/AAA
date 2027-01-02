/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/paper.js": "20270102121932" });
// #PF04080 紙的城鎮（S；使用者 12/30）的數值、文字。程式：js/maps/pf04080.js（固定設計的紙）、js/worlds/pf04080.js（摺紙）、js/paper.js（戰鬥）
//   整座城畫在一張紙上（3×2 塊）；背面就是紙的背面，兩面的居民不知道彼此
//   一開始紙被亂序摺過：摺線（V1、V2、H）＝把那條線兩邊的兩排／兩列對調並翻面。把亂序的紙摺回去（每一塊都回到原位、正面朝上），打倒兩面的 Boss，再攤平＝正規化
//   沒有故事（使用者：玩家就是單純解決問題的，沒有特別需要去理解的）
RPG.Data.add("paper", {
  "scramble": ["V1", "H", "V2"],
  "// scramble": "一開始的亂序：從攤平的紙照這個順序摺（每一摺都是自己的反操作，所以照相反的順序摺回去就好；玩家要自己看路接不接得起來）",
  "text": {
    "intro": "這座城整個畫在一張紙上——房子、路、河、住在裡面的紙人。可是紙被亂摺過了：路走到一半就斷在摺痕上，正面的房子旁邊接著背面灰灰的屋頂。紙的邊緣，摺線的端點微微翹起來，好像在等人去摺它。",
    "tab": "摺線{line}的端點。紙角翹起來了——要沿著這條線摺嗎？",
    "tabHint": "沿著這條線摺：兩邊的那兩{what}對調、翻面。站在上面的會一起被摺過去。",
    "folded": "啪——紙沿著{line}摺了過去。",
    "solved": "最後一摺落下的時候，所有的路都接上了。紙的正反兩面同時抖了一下——摺痕的正中間，有什麼東西從紙裡站了起來。",
    "bossWarn": "報紙摺成的巨龍從紙面上撐起身子，一身的鉛字沙沙作響。紙的背面，同一個位置，一個被剪壞的影子也站了起來——牠們在紙的兩面，盯著同一個你。",
    "bossWon": "巨龍的報紙一張一張攤開、飄落；背面的影子剪紙也跟著散成了碎屑。紙面上只剩下一道道淺淺的摺痕。",
    "flatten": "把紙攤平嗎？",
    "flatOk": "你把紙一寸一寸地壓平。摺痕還在，可是路接上了、河流回了河道，紙人們從各自的屋子裡探出頭來——他們什麼都沒發現。",
    "notSolved": "紙還沒有摺回去：還有 {n} 塊不在原稿上的位置、或翻錯了面（看畫面下方的「現在的紙」和「原稿」）。",
    "needBoss": "摺痕的正中間站著兩面的 Boss。先打倒牠們，才能把紙攤平。",
    "goal": "沿著摺線把亂序的紙摺回原稿的樣子（ㄅㄆㄇ／ㄈㄉㄊ、正面朝上），打倒紙的正反兩面的 Boss，把紙攤平",
    "goalWon": "紙攤平了",
    "front": "正面", "back": "背面"
  },
  "npcs": {
    "f1": { "name": "剪得很整齊的紙人", "lines": ["今天的路好奇怪，走到一半就沒了。", "也許是我記錯了吧。我常常記錯。"] },
    "f2": { "name": "在曬太陽的紙人", "lines": ["太陽今天好像在別的地方。……不對，是我被翻到別的地方了嗎？"] },
    "b1": { "name": "背面的紙人", "lines": ["這裡一直都是灰色的。", "你說另一邊有顏色？……另一邊是什麼？"] },
    "b2": { "name": "背面的紙人", "lines": ["有時候頭頂上會傳來腳步聲。", "我們都假裝沒聽到。"] }
  },
  "enemies": {
    "ppInk": { "name": "墨水", "ai": "bossKit", "color": "#1a1a2a", "hp": 190, "atk": 24, "df": 7, "spd": 14, "ap": 3, "r": 22 },
    "ppCrab": { "name": "剪刀蟹", "ai": "bossKit", "color": "#c8c8d0", "hp": 240, "atk": 28, "df": 11, "spd": 13, "ap": 3, "r": 24 },
    "ppShade": { "name": "影子紙人", "ai": "bossKit", "color": "#2a2a30", "hp": 210, "atk": 25, "df": 8, "spd": 14, "ap": 3, "r": 23 },
    "ppDuo": { "name": "紙的兩面", "ai": "bossKit", "color": "#e8e4d8", "hp": 5600, "atk": 40, "df": 13, "spd": 13, "ap": 6, "r": 60, "bigBar": true, "moveCost": 99, "// ": "一個單位、兩個生命池：正面＝報紙巨龍、背面＝影子剪紙（js/paper.js）" }
  },
  "kits": {
    "ppInk": { "help": "墨水：墨滴（一下一下跟著你落下）、暈開（會變大的墨漬）", "keep": 260, "moves": [{ "use": "follow", "name": "墨滴", "n": 3, "gap": 0.45, "radius": 70, "ap": 2, "cd": 0, "base": 12, "reaction": 0.85 }, { "use": "cloud", "name": "暈開", "radius": 70, "grow": 20, "maxRadius": 130, "life": 4, "max": 2, "ap": 2, "cd": 1, "base": 12 }] },
    "ppCrab": { "help": "剪刀蟹：一刀剪開（長直線衝刺）、亂剪（身邊一圈）", "keep": 90, "moves": [{ "use": "line", "name": "一刀剪開", "dash": true, "ap": 2, "cd": 0, "range": 620, "length": 520, "width": 60, "base": 24, "reaction": 0.95, "sound": "sounds/ilshu-slash.mp3" }, { "use": "spin", "name": "亂剪", "radius": 130, "ap": 2, "cd": 1, "base": 18, "reaction": 1.0 }] },
    "ppShade": { "help": "影子紙人：剪影（整排的平行長條）、背面的手（一片落點）", "keep": 300, "moves": [{ "use": "lanes", "name": "剪影", "width": 50, "gap": 130, "ap": 2, "cd": 1, "base": 15, "reaction": 1.0 }, { "use": "rain", "name": "背面的手", "pattern": "around", "n": 5, "radius": 70, "spread": 240, "stagger": 0.12, "ap": 2, "cd": 0, "base": 14, "reaction": 1.05 }] },
    "ppDuo": {
      "help": "紙的兩面（不會移動）：同一時間只打得到你看得到的那一面——正面＝報紙巨龍、背面＝影子剪紙，各有一條生命。回合結束時站在場地中間的摺痕上＝把紙翻面；每三回合牠會自己把紙翻過去。一面被打掉一半以上，另一面受到的傷害 ×1.3。一面撕破了就只能打另一面；兩面都撕破才算贏",
      "keep": 0,
      "moves": [
        { "use": "barrage", "name": "鉛字", "p1": true, "pattern": "fan", "kind": "ppType", "n": 7, "waves": 3, "spread": 70, "interval": 0.4, "speed": 250, "r": 10, "base": 13, "ap": 2, "cd": 0 },
        { "use": "line", "name": "頭條", "p1": true, "ap": 2, "cd": 1, "range": 900, "length": 900, "width": 110, "base": 26, "reaction": 1.05 },
        { "use": "barrage", "name": "號外", "p1": true, "pattern": "spiral", "kind": "ppType", "arms": 5, "ticks": 12, "step": 15, "interval": 0.16, "speed": 230, "r": 10, "base": 12, "ap": 2, "cd": 1 },
        { "use": "call", "p1": true, "kind": "ppInk", "ap": 2, "max": 2, "n": 2, "line": "（報紙上的墨水流了下來）" },
        { "use": "barrage", "name": "剪紙花", "p2": true, "pattern": "bloom", "kind": "ppCut", "n": 14, "bloomR": 150, "speed": 240, "r": 10, "base": 12, "ap": 2, "cd": 0 },
        { "use": "lanes", "name": "鏤空", "p2": true, "width": 60, "gap": 140, "ap": 2, "cd": 1, "base": 18, "reaction": 1.0 },
        { "use": "barrage", "name": "碎紙", "p2": true, "pattern": "ring", "kind": "ppCut", "n": 16, "waves": 3, "twist": 11, "interval": 0.5, "speed": 220, "r": 10, "base": 13, "ap": 2, "cd": 1 },
        { "use": "call", "p2": true, "kind": "ppShade", "ap": 2, "max": 2, "n": 2, "line": "（背面伸出了好幾隻手）" }
      ]
    }
  },
  "groups": {
    "ppInks": { "name": "墨水", "xp": 430, "list": [["ppInk", 480, 140], ["ppInk", 800, 140], ["ppCrab", 640, 230]] },
    "ppCrabs": { "name": "剪刀蟹", "xp": 460, "list": [["ppCrab", 440, 170], ["ppCrab", 840, 170], ["ppInk", 640, 110]] },
    "ppShades": { "name": "影子紙人", "xp": 450, "list": [["ppShade", 480, 140], ["ppShade", 800, 140], ["ppShade", 640, 230]] },
    "ppDuo": { "name": "紙的城鎮——紙的兩面", "xp": 4800, "boss": true, "list": [["ppDuo", 640, 170]] }
  },
  "drops": { "ppInk": [{ "item": "ppScrap", "chance": 0.4 }], "ppCrab": [{ "item": "ppScrap", "chance": 0.45 }], "ppShade": [{ "item": "ppScrap", "chance": 0.45 }] },
  "loot": ["ppCrease"]
});
