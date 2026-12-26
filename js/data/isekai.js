/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/isekai.js": "20261226234707" });
// 「劍與魔法的異世界」風格（使用者 12/26）：日式異世界 RPG 冒險的共用數值、敵人、文字
//   一個風格多張地圖；每張地圖各自獨立（不串成線性的流程、劇情不互相引用），正規化的方式都不同
//   程式：js/isekai.js（共用的畫法、敵人的樣子、戰鬥場地）；各地圖：js/maps/<代號>.js、js/worlds/<代號>.js
//   一整個 JSON：只改引號裡的字、數字；「// 開頭的 key」是說明
RPG.Data.add("isekai", {
  "// enemies": "敵人：數值照所在時空的等級（B＝妖精之泉、A＝地下城、S＝龍的巢穴）；ai：wolf 近戰、gunner 遠程、slime 史萊姆、bossKit 有招式表",
  "enemies": {
    "isGoblin": { "name": "哥布林", "ai": "wolf", "color": "#5a9a3a", "hp": 76, "atk": 19, "df": 5, "spd": 12, "ap": 3, "r": 24, "flank": 0.8, "style": "frenzy", "trait": "pack",
      "bite": { "name": "生鏽的短刀", "ap": 1, "length": 90, "width": 64, "base": 15, "reaction": 0.85, "sound": "sounds/ilshu-slash.mp3" },
      "pounce": { "name": "跳過來砍", "ap": 2, "length": 280, "width": 64, "base": 17, "reaction": 1.0, "cooldown": 2, "sound": "sounds/wolf-pounce.mp3" } },
    "isGoblinArcher": { "name": "哥布林弓手", "ai": "gunner", "color": "#4a8a3a", "hp": 60, "atk": 18, "df": 4, "spd": 11, "ap": 3, "r": 22, "keep": 260, "style": "snipe", "trait": "evasive",
      "shot": { "name": "歪歪的箭", "ranged": true, "ap": 2, "length": 560, "width": 26, "base": 14, "reaction": 1.0, "sound": "sounds/pirate-gun.mp3" } },
    "isMimicB": { "name": "寶箱怪", "ai": "wolf", "color": "#b8822a", "hp": 110, "atk": 21, "df": 8, "spd": 9, "ap": 3, "r": 28, "flank": 0.3, "style": "charge", "trait": "ambush",
      "bite": { "name": "蓋子一咬", "ap": 1, "length": 100, "width": 80, "base": 18, "reaction": 0.8, "sound": "sounds/wolf-bite.mp3" },
      "pounce": { "name": "跳過來", "ap": 2, "length": 260, "width": 80, "base": 19, "reaction": 0.95, "cooldown": 2, "sound": "sounds/slime-ram.mp3" } },
    "isSkeleton": { "name": "骷髏兵", "ai": "wolf", "color": "#e8e2d0", "hp": 104, "atk": 25, "df": 7, "spd": 10, "ap": 3, "r": 25, "flank": 0.6, "style": "sweep", "trait": "armor",
      "bite": { "name": "骨劍", "ap": 1, "length": 110, "width": 70, "base": 19, "reaction": 0.85, "sound": "sounds/ilshu-slash.mp3" },
      "pounce": { "name": "喀啦喀啦衝過來", "ap": 2, "length": 300, "width": 70, "base": 21, "reaction": 1.0, "cooldown": 2, "sound": "sounds/robot-move.mp3" } },
    "isSkelArcher": { "name": "骷髏弓手", "ai": "gunner", "color": "#d8d2c0", "hp": 84, "atk": 24, "df": 5, "spd": 10, "ap": 3, "r": 24, "keep": 280, "style": "burst", "trait": "evasive",
      "shot": { "name": "骨箭", "ranged": true, "ap": 2, "length": 600, "width": 26, "base": 18, "reaction": 1.0, "sound": "sounds/pirate-gun.mp3" } },
    "isGolem": { "name": "石魔像", "ai": "slime", "color": "#8a8478", "fill": "rgba(138,132,120,.2)", "hp": 170, "atk": 27, "df": 14, "spd": 6, "ap": 3, "r": 36, "block": true, "trait": "thickHide",
      "ram": { "name": "石拳", "ap": 1, "length": 110, "width": 90, "base": 22, "reaction": 0.9, "sound": "sounds/slime-ram.mp3" },
      "slam": { "name": "踏地", "ap": 2, "radius": 130, "range": 360, "base": 24, "cooldown": 2, "sound": "sounds/slime-slam.mp3" } },
    "isMimicA": { "name": "寶箱怪", "ai": "wolf", "color": "#c8922a", "hp": 150, "atk": 27, "df": 10, "spd": 10, "ap": 3, "r": 28, "flank": 0.3, "style": "charge", "trait": "ambush",
      "bite": { "name": "蓋子一咬", "ap": 1, "length": 100, "width": 80, "base": 22, "reaction": 0.8, "sound": "sounds/wolf-bite.mp3" },
      "pounce": { "name": "跳過來", "ap": 2, "length": 280, "width": 80, "base": 24, "reaction": 0.95, "cooldown": 2, "sound": "sounds/slime-ram.mp3" } },
    "isLich": { "name": "地下城之主・巫妖", "ai": "bossKit", "color": "#7a4ab8", "hp": 980, "atk": 27, "df": 9, "spd": 11, "ap": 4, "r": 44, "bigBar": true, "meltOnDeath": ["isSkeleton", "isSkelArcher"] },
    "isWyrm": { "name": "幼龍", "ai": "wolf", "fly": true, "color": "#c8402a", "hp": 190, "atk": 31, "df": 10, "spd": 13, "ap": 3, "r": 28, "flank": 0.7, "style": "hitRun", "trait": "enrage",
      "bite": { "name": "咬", "ap": 1, "length": 110, "width": 70, "base": 24, "reaction": 0.85, "sound": "sounds/wolf-bite.mp3" },
      "pounce": { "name": "俯衝", "ap": 2, "length": 340, "width": 70, "base": 26, "reaction": 0.95, "cooldown": 2, "sound": "sounds/dragon-flap.mp3" },
      "sounds": { "move": "sounds/dragon-flap.mp3" } },
    "isSalamander": { "name": "火蜥蜴", "ai": "gunner", "color": "#e8702a", "hp": 160, "atk": 30, "df": 8, "spd": 11, "ap": 3, "r": 26, "keep": 240, "style": "lob", "trait": "thorns",
      "shot": { "name": "吐火", "ranged": true, "ap": 2, "length": 480, "width": 40, "base": 23, "reaction": 1.0, "sound": "sounds/boss-laser.mp3" } },
    "isWraith": { "name": "怨靈", "ai": "wolf", "fly": true, "color": "#8ab8d8", "hp": 150, "atk": 30, "df": 6, "spd": 14, "ap": 3, "r": 26, "flank": 0.9, "style": "hitRun", "trait": "evasive",
      "bite": { "name": "冰冷的手", "ap": 1, "length": 110, "width": 70, "base": 23, "reaction": 0.85, "sound": "sounds/breath.mp3" },
      "pounce": { "name": "穿過來", "ap": 2, "length": 360, "width": 60, "base": 25, "reaction": 0.95, "cooldown": 2, "sound": "sounds/breath.mp3" } },
    "isBoneS": { "name": "白骨兵", "ai": "wolf", "color": "#e8e2d0", "hp": 170, "atk": 30, "df": 10, "spd": 10, "ap": 3, "r": 25, "flank": 0.6, "style": "sweep", "trait": "armor",
      "bite": { "name": "骨劍", "ap": 1, "length": 110, "width": 70, "base": 24, "reaction": 0.85, "sound": "sounds/ilshu-slash.mp3" },
      "pounce": { "name": "喀啦喀啦衝過來", "ap": 2, "length": 300, "width": 70, "base": 26, "reaction": 1.0, "cooldown": 2, "sound": "sounds/robot-move.mp3" } },
    "isDeathKnight": { "name": "死靈騎士", "ai": "wolf", "color": "#3a3448", "hp": 270, "atk": 34, "df": 14, "spd": 10, "ap": 3, "r": 30, "flank": 0.4, "style": "charge", "trait": "armor",
      "bite": { "name": "黑劍", "ap": 1, "length": 130, "width": 90, "base": 27, "reaction": 0.9, "sound": "sounds/ilshu-slash.mp3" },
      "pounce": { "name": "衝鋒", "ap": 2, "length": 380, "width": 80, "base": 29, "reaction": 1.0, "cooldown": 2, "sound": "sounds/robot-move.mp3" } },
    "isGhoul": { "name": "食屍鬼", "ai": "wolf", "color": "#6a8a6a", "hp": 180, "atk": 31, "df": 6, "spd": 13, "ap": 3, "r": 25, "flank": 0.9, "style": "frenzy", "trait": "pack",
      "bite": { "name": "爪子", "ap": 1, "length": 100, "width": 70, "base": 24, "reaction": 0.8, "sound": "sounds/wolf-bite.mp3" },
      "pounce": { "name": "撲上來", "ap": 2, "length": 300, "width": 70, "base": 26, "reaction": 0.95, "cooldown": 2, "sound": "sounds/cough-2.mp3" } },
    "isNecro": { "name": "死靈法師", "ai": "gunner", "color": "#5a3a7a", "hp": 150, "atk": 31, "df": 6, "spd": 11, "ap": 3, "r": 25, "keep": 280, "style": "burst", "trait": "evasive",
      "shot": { "name": "死靈之箭", "ranged": true, "ap": 2, "length": 580, "width": 30, "base": 24, "reaction": 1.0, "sound": "sounds/boss-electric.mp3" } },
    "isMimicS": { "name": "寶箱怪", "ai": "wolf", "color": "#c8922a", "hp": 220, "atk": 33, "df": 12, "spd": 10, "ap": 3, "r": 28, "flank": 0.3, "style": "charge", "trait": "ambush",
      "bite": { "name": "蓋子一咬", "ap": 1, "length": 100, "width": 80, "base": 26, "reaction": 0.8, "sound": "sounds/wolf-bite.mp3" },
      "pounce": { "name": "跳過來", "ap": 2, "length": 280, "width": 80, "base": 28, "reaction": 0.95, "cooldown": 2, "sound": "sounds/slime-ram.mp3" } },
    "isUndeadKing": { "name": "骷髏王", "ai": "bossKit", "color": "#4a6ab8", "hp": 3000, "atk": 34, "df": 13, "spd": 11, "ap": 4, "r": 50, "bigBar": true, "meltOnDeath": ["isDeathKnight", "isBoneS"] },
    "isDemonPalm": { "name": "魔皇的手掌", "ai": "bossKit", "fly": true, "color": "#3ab8f0", "hp": 4400, "atk": 37, "df": 14, "spd": 13, "ap": 4, "r": 56, "bigBar": true },
    "isOrc": { "name": "魔王軍的獸人兵", "ai": "wolf", "color": "#6a8a4a", "hp": 140, "atk": 26, "df": 9, "spd": 10, "ap": 3, "r": 28, "flank": 0.5, "style": "charge", "trait": "armor",
      "bite": { "name": "大斧", "ap": 1, "length": 120, "width": 90, "base": 21, "reaction": 0.9, "sound": "sounds/ilshu-slash.mp3" },
      "pounce": { "name": "衝撞", "ap": 2, "length": 320, "width": 80, "base": 23, "reaction": 1.0, "cooldown": 2, "sound": "sounds/robot-move.mp3" } },
    "isDarkArcher": { "name": "魔王軍的暗精靈弓手", "ai": "gunner", "color": "#5a3a7a", "hp": 96, "atk": 25, "df": 5, "spd": 12, "ap": 3, "r": 24, "keep": 300, "style": "snipe", "trait": "evasive",
      "shot": { "name": "黑羽箭", "ranged": true, "ap": 2, "length": 640, "width": 26, "base": 19, "reaction": 1.0, "sound": "sounds/pirate-gun.mp3" } },
    "isDragon": { "name": "古龍", "ai": "bossKit", "color": "#b8282a", "hp": 2600, "atk": 33, "df": 12, "spd": 11, "ap": 4, "r": 60, "bigBar": true, "sounds": { "move": "sounds/dragon-flap.mp3" } }
  },
  "kits": {
    "isLich": {
      "help": "死者的十字：穿過你的十字長條（往斜的方向躲）；靈魂之雨：一排落點從牠排向你；會叫出骷髏兵；生命剩一半時開始在場上蓋「詛咒的法陣」（下次輪到牠時引爆，先離開）",
      "keep": 260,
      "moves": [
        { "use": "cross", "name": "死者的十字", "ap": 2, "cd": 1, "length": 900, "width": 80, "base": 20, "reaction": 1.1, "sound": "sounds/boss-electric.mp3", "words": ["跪下。", "這裡是我的地下城。"] },
        { "use": "rain", "name": "靈魂之雨", "pattern": "line", "n": 4, "radius": 72, "stagger": 0.2, "ap": 2, "cd": 0, "base": 18, "reaction": 1.0, "words": ["再多一個也好。"] },
        { "use": "stamp", "name": "詛咒的法陣", "p2": true, "n": 2, "radius": 100, "ap": 2, "cd": 1, "base": 22, "sound": "sounds/slime-slam.mp3", "words": ["永遠留在這裡吧。"] },
        { "use": "call", "kind": "isSkeleton", "ap": 2, "max": 2, "line": "起來吧，我的兵。" }
      ],
      "phase2": { "line": "……一千年了。終於有人走到這裡。", "ap": 1 }
    },
    "isUndeadKing": {
      "help": "亡者的嘆息：扇形散開的冷氣；王的影子：順移到你背後揮一刀（離開扇形）；墓碑落下：一排落點從牠排向你；會叫出死靈騎士；生命剩一半時開始打開「冥府之門」（下次輪到牠時引爆，先離開）",
      "keep": 260,
      "moves": [
        { "use": "fan", "name": "亡者的嘆息", "n": 5, "spread": 70, "length": 620, "width": 42, "ap": 2, "cd": 1, "base": 26, "reaction": 1.1, "sound": "sounds/breath.mp3", "words": ["安息吧。", "跪下。"] },
        { "use": "blink", "name": "王的影子", "ap": 2, "cd": 1, "behind": 90, "half": 60, "radius": 150, "base": 28, "reaction": 0.95, "words": ["朕在這裡。"] },
        { "use": "rain", "name": "墓碑落下", "pattern": "line", "n": 5, "radius": 74, "stagger": 0.18, "ap": 2, "cd": 0, "base": 24, "reaction": 1.0, "sound": "sounds/slime-slam.mp3" },
        { "use": "stamp", "name": "冥府之門", "p2": true, "n": 2, "radius": 110, "ap": 2, "cd": 1, "base": 28, "sound": "sounds/slime-slam.mp3", "words": ["朕的國民，都在下面等你。"] },
        { "use": "call", "kind": "isDeathKnight", "ap": 2, "max": 1, "line": "起來吧，朕的騎士。" }
      ],
      "phase2": { "line": "……朕的國家，早就沒有活人了。朕只是不肯承認而已。", "ap": 1 }
    },
    "isDemonPalm": {
      "help": "鬼火斬：鬼火劍揮出的扇形；鬼火劍・突：沿著一條直線衝過來；三月之雨：紅色的新月一排排落下；順移到你背後；第二階段「永夜的凝視」：場上打開好幾個紅色的眼（下次輪到牠時引爆，先離開）",
      "keep": 220,
      "moves": [
        { "use": "fan", "name": "鬼火斬", "n": 5, "spread": 80, "length": 600, "width": 46, "ap": 2, "cd": 1, "base": 29, "reaction": 1.05, "sound": "sounds/boss-laser.mp3" },
        { "use": "line", "name": "鬼火劍・突", "dash": true, "ap": 2, "cd": 1, "range": 520, "length": 460, "width": 90, "base": 31, "reaction": 1.1, "sound": "sounds/dragon-flap.mp3" },
        { "use": "rain", "name": "三月之雨", "pattern": "around", "n": 6, "radius": 76, "spread": 300, "stagger": 0.1, "ap": 2, "cd": 0, "base": 26, "reaction": 1.0, "sound": "sounds/boss-electric.mp3" },
        { "use": "blink", "name": "手掌的影子", "ap": 2, "cd": 1, "behind": 90, "half": 60, "radius": 160, "base": 30, "reaction": 0.95 },
        { "use": "stamp", "name": "永夜的凝視", "p2": true, "n": 3, "radius": 110, "ap": 2, "cd": 1, "base": 32, "sound": "sounds/slime-slam.mp3" }
      ],
      "phase2": { "line": "（手掌沒有聲音。天上的三月凶面，在笑。）", "ap": 1 }
    },
    "isDragon": {
      "help": "龍息：扇形散開的火焰；甩尾：自己周圍的大圓；落石：圍著你落下好幾塊石頭；第二階段會先報出一條衝撞的路線再沿著衝過去",
      "keep": 240,
      "moves": [
        { "use": "fan", "name": "龍息", "n": 5, "spread": 70, "length": 640, "width": 44, "ap": 2, "cd": 1, "base": 26, "reaction": 1.1, "sound": "sounds/boss-laser.mp3", "words": ["燒成灰吧。", "小偷。"] },
        { "use": "spin", "name": "甩尾", "ap": 2, "cd": 1, "range": 170, "radius": 170, "base": 27, "reaction": 1.0, "sound": "sounds/slime-slam.mp3" },
        { "use": "rain", "name": "落石", "pattern": "around", "n": 5, "radius": 75, "spread": 280, "stagger": 0.1, "ap": 2, "cd": 0, "base": 22, "reaction": 1.0, "sound": "sounds/slime-slam.mp3" },
        { "use": "route", "name": "衝撞", "p2": true, "n": 3, "width": 100, "ap": 2, "cd": 1, "base": 26, "reaction": 1.3, "words": ["滾出我的巢穴！"] },
        { "use": "call", "kind": "isWyrm", "ap": 2, "max": 2, "from": 3, "line": "（古龍吼了一聲——幼龍從洞頂飛了下來）" }
      ],
      "phase2": { "line": "……你，是第一個讓我站起來的人類。", "ap": 1 }
    }
  },
  "// groups": "戰鬥的變體（地圖上的一群敵人）：ground＝戰鬥場地的地面（forest 森林、dungeon 地下城、lair 龍的巢穴）",
  "groups": {
    "goblins": { "name": "哥布林", "ground": "forest", "xp": 160, "list": [["isGoblin", 470, 180], ["isGoblin", 810, 180]] },
    "goblins3": { "name": "哥布林的小隊", "ground": "forest", "xp": 230, "list": [["isGoblin", 360, 190], ["isGoblinArcher", 640, 120], ["isGoblin", 920, 190]] },
    "greed": { "name": "貪心的代價", "ground": "forest", "xp": 260, "list": [["isMimicB", 640, 170], ["isGoblin", 420, 210], ["isGoblin", 860, 210]] },
    "skeletons": { "name": "骷髏兵", "ground": "dungeon", "xp": 300, "list": [["isSkeleton", 470, 180], ["isSkeleton", 810, 180]] },
    "skelMix": { "name": "骷髏兵的巡邏隊", "ground": "dungeon", "xp": 360, "list": [["isSkeleton", 380, 190], ["isSkelArcher", 640, 120], ["isSkeleton", 900, 190]] },
    "golem": { "name": "石魔像", "ground": "dungeon", "xp": 340, "list": [["isGolem", 640, 170]] },
    "mimicA": { "name": "寶箱怪", "ground": "dungeon", "xp": 300, "list": [["isMimicA", 640, 180]] },
    "lich": { "name": "地下城之主・巫妖", "ground": "dungeon", "xp": 1200, "boss": true, "list": [["isLich", 640, 200]] },
    "wyrms": { "name": "幼龍", "ground": "lair", "xp": 520, "list": [["isWyrm", 470, 170], ["isWyrm", 810, 170]] },
    "salamanders": { "name": "火蜥蜴", "ground": "lair", "xp": 540, "list": [["isSalamander", 480, 160], ["isSalamander", 800, 160]] },
    "lairMix": { "name": "巢穴的守衛", "ground": "lair", "xp": 620, "list": [["isWyrm", 400, 190], ["isSalamander", 640, 130], ["isWyrm", 880, 190]] },
    "wraiths": { "name": "怨靈", "ground": "palace", "xp": 520, "list": [["isWraith", 470, 170], ["isWraith", 810, 170]] },
    "graveRise": { "name": "從墳墓爬出來的白骨兵", "ground": "grave", "xp": 560, "list": [["isBoneS", 380, 190], ["isBoneS", 640, 150], ["isBoneS", 900, 190]] },
    "knights": { "name": "死靈騎士", "ground": "palace", "xp": 600, "list": [["isDeathKnight", 640, 170], ["isBoneS", 420, 210]] },
    "ghouls": { "name": "食屍鬼", "ground": "grave", "xp": 560, "list": [["isGhoul", 400, 190], ["isGhoul", 880, 190], ["isWraith", 640, 120]] },
    "necros": { "name": "死靈法師的儀式", "ground": "palace", "xp": 620, "list": [["isNecro", 640, 120], ["isBoneS", 420, 210], ["isBoneS", 860, 210]] },
    "mimicS": { "name": "寶箱怪", "ground": "palace", "xp": 560, "list": [["isMimicS", 640, 180]] },
    "undeadKing": { "name": "骷髏王", "ground": "palace", "xp": 2800, "boss": true, "list": [["isUndeadKing", 640, 210]] },
    "demonPalm": { "name": "魔皇的手掌", "ground": "ruin", "xp": 4200, "boss": true, "list": [["isDemonPalm", 640, 200]] },
    "farmSlimes": { "name": "偷吃作物的大史萊姆", "ground": "farm", "xp": 120, "list": [["slime", 480, 180], ["slime", 800, 180]] },
    "farmSlimes3": { "name": "史萊姆的大家族", "ground": "farm", "xp": 170, "list": [["slime", 380, 190], ["slime", 640, 140], ["slime", 900, 190]] },
    "orcs": { "name": "巡邏的獸人兵", "ground": "camp", "xp": 330, "list": [["isOrc", 470, 180], ["isOrc", 810, 180]] },
    "alarm": { "name": "警鐘響了！", "ground": "camp", "xp": 420, "list": [["isOrc", 380, 190], ["isDarkArcher", 640, 120], ["isOrc", 900, 190]] },
    "dragon": { "name": "古龍", "ground": "lair", "xp": 2600, "boss": true, "list": [["isDragon", 640, 210]] }
  },
  "// fairy": "妖精之泉（#FY00721）：三件失物；妖精拿出來的兩樣假的（fakes）＋你丟下去的那一樣（real）",
  "fairy": {
    "items": [
      { "id": "axe", "name": "鐵斧頭", "owner": "woodcutter", "fakes": ["金斧頭", "銀斧頭"], "icon": "斧" },
      { "id": "comb", "name": "木梳子", "owner": "girl", "fakes": ["珍珠梳子", "象牙梳子"], "icon": "梳" },
      { "id": "sword", "name": "生鏽的劍", "owner": "knight", "fakes": ["閃亮的聖劍", "黃金的魔劍"], "icon": "劍" }
    ],
    "ask": "泉水亮了起來。一位妖精從水面浮了上來，手上拿著三樣東西。<br>「旅人啊——你掉進泉水裡的，是這{a}、這{b}，還是這{c}呢？」",
    "honest": "妖精笑了。「誠實的人。三樣都給你吧——不過，你要的只有那一樣，對不對？」<br>（{real}回到了你手上。妖精還多塞了一點金幣給你。）",
    "liar": "妖精的笑容不見了。「說謊的人，什麼都拿不回去。」<br>泉水猛地翻起來——{real}沉了下去，水裡爬出了貪心的東西！",
    "lost": "（{real}被泉水沖到森林的某個地方去了。再去找一次吧。）",
    "returned": "「{real}！就是這個！謝謝你——」",
    "gold": [30, 50]
  },
  "// dungeon": "地下城（#DN10010）：floors 層（最後一層是巫妖）；每層 rooms 個房間；寶箱 chests 個，其中 mimic 的機率是寶箱怪；trap 每層的陷阱數、傷害（最大生命的比例）",
  "// mech": "地下城的古代遺跡機關（使用者 12/26：機關不夠豐富，像古代遺跡一樣）：spikes 每層定時尖刺地板幾格（spikeCycle 秒一輪、升起 spikeUp 秒）；石像噴火（fireCycle 秒一輪、先 fireWarn 秒眼睛發紅、噴 fireDur 秒）；滾石（boulderSpeed）；崩塌的地板 cracks 格（踩上去 crackTime 秒後塌，掉到下一層）；符文石門（按錯扣 runeDmg）；dmg 都是最大生命的比例",
  "mech": { "spikes": 4, "spikeCycle": 2.4, "spikeUp": 0.9, "spikeDmg": 0.08, "fireCycle": 3.4, "fireWarn": 0.9, "fireDur": 0.6, "fireDmg": 0.1, "boulderSpeed": 380, "boulderDmg": 0.16, "cracks": 3, "crackTime": 0.7, "fallDmg": 0.08, "runeDmg": 0.05, "symbols": ["☀", "☾", "★", "◆", "♆", "☥"] },
  "dungeon": { "floors": 4, "rooms": [6, 8], "chests": 3, "mimic": 0.3, "traps": 5, "trapDmg": 0.12, "enemies": [2, 4], "gold": [40, 80] },
  "// palace": "不死者的宮殿（#UP00404）：palace＝宮殿裡面（地牢模式）的房間數、寶箱、陷阱、敵人數、金幣；braziers＝外面三座聖火盆（點燃時周圍的亡者會醒來：guard＝那一場戰鬥）；graveR＝靠近會爬出白骨兵的墳墓的距離；light＝黑夜裡看得見的半徑",
  "// ritual": "骷髏王的儀式（使用者 12/26）：宮殿裡有發光的祭壇（儀式機關）；主動去碰（點祭壇、把手放上去）會回復生命 heal，但儀式會因此完成——骷髏王溝通天外之神（財團永的永夜），被煉化成「魔皇的手掌」，城堡崩塌，變成更強的 Boss",
  "ritual": {
    "heal": 0.35,
    "altar": "一座散發著藍光的祭壇，刻著王的紋章。溫暖的光從祭壇裡流出來——把手放上去，好像就能恢復力氣。",
    "touch": "你把手放上祭壇。藍光流進身體，傷口一下子不痛了。<br>……王座廳的方向，傳來一聲低沉的笑。",
    "drained": "祭壇的光熄了。上面的紋章變成了紅色。",
    "king": ["……儀式完成了。", "朕的國民，朕的騎士，朕的三百年——全都獻給你！", "天外之神啊！聽見朕的聲音了嗎！給朕力量——比魔王更強的力量！"],
    "god": "有意思……那麼我來試試看，作為手掌你夠不夠格吧！",
    "refine": "骷髏王的身體被看不見的手捏碎、揉合——王座廳的天花板裂開，城堡一層一層崩塌。<br>崩開的缺口外面，月亮變成了三道紅色的新月：三月凶面。",
    "palm": "從瓦礫裡站起來的東西，已經不是骷髏王了。牠是「魔皇的手掌」。<br>手掌把手伸進地面，拔出了一把燃著鬼火的劍。",
    "down": "魔皇的手掌碎成了藍色的火星。天上的三月凶面慢慢闔上——最後只剩一個「夜」字，然後也散掉了。"
  },
  "palace": { "rooms": [6, 8], "chests": 3, "mimic": 0.3, "traps": 5, "trapDmg": 0.12, "enemies": [3, 5], "gold": [90, 150] },
  "undeadLand": { "graveR": 150, "light": 360, "braziers": [{ "id": "town", "name": "鐘樓廣場的聖火盆", "guard": "wraiths" }, { "id": "grave", "name": "墓園禮拜堂的聖火盆", "guard": "graveRise" }, { "id": "garden", "name": "枯萎庭園的聖火盆", "guard": "ghouls" }] },
  "// farm": "勇者大人的鄉下老家（#HM00321）：waves 波數；每波 dur 秒、小史萊姆每 every 秒冒一隻（每波快一點：everyDec）、speed 速度（每波 +speedInc）；eat 吃一顆作物要幾秒；休息 rest 秒；big＝每波的大史萊姆（戰鬥）",
  "farm": { "waves": 3, "dur": 50, "every": 1.7, "everyDec": 0.35, "speed": 46, "speedInc": 10, "eat": 2.2, "rest": 10, "big": ["farmSlimes", "farmSlimes3", "farmSlimes3"], "goldPerCrop": 2 },
  "// mist": "精靈的迷霧森林（#EL07070）：steps 要走對幾次才到精靈之村；wrongBack 走錯退回幾步；decoyFrom 從第幾步開始出現假的鬼火；bellFrom 從第幾步開始蝴蝶不見、只剩鈴聲；fight 每個空地冒出哥布林的機率",
  "mist": { "steps": 6, "wrongBack": 2, "decoyFrom": 2, "bellFrom": 4, "fight": 0.35 },
  "// fort": "魔王軍的前線要塞（#MF06666）：守衛的視線 range（小步走時 sneakRange；站著不動 stillRange）、half 半角（度）；被看到時警戒值每秒 +see（走動時 ×moveMul），沒被看到每秒 -calm；滿了＝警鐘（戰鬥）；破壞投石機 sabotage 秒、會讓警戒 +noise",
  "fort": { "range": 340, "sneakRange": 200, "stillRange": 150, "half": 32, "see": 0.6, "moveMul": 1.8, "calm": 0.25, "sabotage": 2.6, "noise": 0.18, "guardSpeed": 70 },
  "// lair": "龍的巢穴（#DR66666）：noise 聲音（走在金幣上 coin（石板上不會）、一般 walk；小步走（點近的地方）sneak 的倍率、sneakSpeed 的速度；抱著龍蛋時連石板上也有 eggBase 的聲音；chase＝偷走龍蛋之後（使用者 12/26：偷完蛋還是得被龍追，但龍要花時間起來）：古龍花 rise 秒爬起來（打完仗回來還抱著蛋的話 riseAgain 秒），然後飛著追你（speed，不管岩壁和熔岩），每 breathEvery 秒噴一次龍息，直到龍蛋放上祭壇；geyser＝路上的熔岩泉（每 cycle 秒一次：先 warn 秒地面發紅，再噴 burst 秒；噴的時候站在半徑 r 以內扣最大生命 dmg 的比例）；peek＝淺眠：每隔 every 秒偷睜一隻眼（先 warn 秒半睜、再 dur 秒全睜），睜眼時在 near 以內移動，每秒 noise 的聲音（站著不動就沒事）；抱著龍蛋 egg 的倍率；每秒消退 decay）；到 wake 龍就醒；awake 醒著的秒數；breath 龍息（間隔、傷害＝最大生命的比例）",
  "lair": { "coin": 30, "walk": 2, "sneak": 0.4, "egg": 1.6, "eggBase": 5, "decay": 4, "peek": { "every": [8, 14], "warn": 0.9, "dur": 2.4, "noise": 80, "near": 750 }, "wake": 100, "awake": 22, "breath": { "every": 4.2, "warn": 1.2, "dmg": 0.18, "range": 520, "half": 26 }, "eggSpeed": 0.7, "sneakSpeed": 0.55,
    "geyser": { "cycle": 3.6, "warn": 1.1, "burst": 0.5, "r": 70, "dmg": 0.1 },
    "chase": { "rise": 7, "riseAgain": 3, "speed": 140, "breathEvery": 5 } }
});
