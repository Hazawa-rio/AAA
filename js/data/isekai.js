/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/isekai.js": "20261228050939" });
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
      "shot": { "name": "歪歪的箭", "ranged": true, "ap": 2, "length": 560, "width": 26, "base": 14, "reaction": 1.0, "sound": "sounds/firsler-load.mp3" } },
    "isMimicB": { "name": "寶箱怪", "ai": "wolf", "color": "#b8822a", "hp": 110, "atk": 21, "df": 8, "spd": 9, "ap": 3, "r": 28, "flank": 0.3, "style": "charge", "trait": "ambush",
      "bite": { "name": "蓋子一咬", "ap": 1, "length": 100, "width": 80, "base": 18, "reaction": 0.8, "sound": "sounds/wolf-bite.mp3" },
      "pounce": { "name": "跳過來", "ap": 2, "length": 260, "width": 80, "base": 19, "reaction": 0.95, "cooldown": 2, "sound": "sounds/slime-ram.mp3" } },
    "isSkeleton": { "name": "骷髏兵", "ai": "wolf", "color": "#e8e2d0", "hp": 104, "atk": 25, "df": 7, "spd": 10, "ap": 3, "r": 25, "flank": 0.6, "style": "sweep", "trait": "armor",
      "bite": { "name": "骨劍", "ap": 1, "length": 110, "width": 70, "base": 19, "reaction": 0.85, "sound": "sounds/ilshu-slash.mp3" },
      "pounce": { "name": "喀啦喀啦衝過來", "ap": 2, "length": 300, "width": 70, "base": 21, "reaction": 1.0, "cooldown": 2, "sound": "sounds/robot-move.mp3" } },
    "isSkelArcher": { "name": "骷髏弓手", "ai": "gunner", "color": "#d8d2c0", "hp": 84, "atk": 24, "df": 5, "spd": 10, "ap": 3, "r": 24, "keep": 280, "style": "burst", "trait": "evasive",
      "shot": { "name": "骨箭", "ranged": true, "ap": 2, "length": 600, "width": 26, "base": 18, "reaction": 1.0, "sound": "sounds/firsler-load.mp3" } },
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
    "isOrc": { "name": "魔王軍的獸人兵", "ai": "wolf", "color": "#6a8a4a", "hp": 100, "atk": 20, "df": 6, "spd": 10, "ap": 3, "r": 28, "flank": 0.5, "style": "charge", "trait": "armor",
      "bite": { "name": "大斧", "ap": 1, "length": 120, "width": 90, "base": 16, "reaction": 0.9, "sound": "sounds/ilshu-slash.mp3" },
      "pounce": { "name": "衝撞", "ap": 2, "length": 320, "width": 80, "base": 18, "reaction": 1.0, "cooldown": 2, "sound": "sounds/robot-move.mp3" } },
    "isDarkArcher": { "name": "魔王軍的暗精靈弓手", "ai": "gunner", "color": "#5a3a7a", "hp": 68, "atk": 19, "df": 4, "spd": 12, "ap": 3, "r": 24, "keep": 300, "style": "snipe", "trait": "evasive",
      "shot": { "name": "黑羽箭", "ranged": true, "ap": 2, "length": 640, "width": 26, "base": 15, "reaction": 1.0, "sound": "sounds/firsler-load.mp3" } },
    "isHarpy": { "name": "鷹身女妖", "ai": "wolf", "fly": true, "color": "#c8a06a", "hp": 120, "atk": 26, "df": 5, "spd": 15, "ap": 3, "r": 25, "flank": 0.9, "style": "hitRun", "trait": "evasive",
      "bite": { "name": "利爪", "ap": 1, "length": 110, "width": 80, "base": 19, "reaction": 0.9, "sound": "sounds/eagle-1.mp3" },
      "pounce": { "name": "俯衝", "ap": 2, "length": 360, "width": 70, "base": 22, "reaction": 1.0, "cooldown": 2, "sound": "sounds/eagle-2.mp3" } },
    "isSkyGuard": { "name": "神殿的守護石像", "ai": "wolf", "color": "#d8d0b8", "hp": 260, "atk": 30, "df": 14, "spd": 8, "ap": 3, "r": 32, "flank": 0.3, "style": "charge", "trait": "armor",
      "bite": { "name": "石拳", "ap": 1, "length": 120, "width": 100, "base": 24, "reaction": 0.9, "sound": "sounds/slime-slam.mp3" },
      "pounce": { "name": "風壓", "ap": 2, "length": 300, "width": 120, "base": 22, "reaction": 1.0, "cooldown": 2, "sound": "sounds/dragon-wings.mp3" } },
    "isDrowned": { "name": "溺死的騎士", "ai": "wolf", "color": "#4a7a8a", "hp": 210, "atk": 32, "df": 12, "spd": 9, "ap": 3, "r": 28, "flank": 0.5, "style": "charge", "trait": "armor",
      "bite": { "name": "生鏽的劍", "ap": 1, "length": 130, "width": 90, "base": 25, "reaction": 0.9, "sound": "sounds/ilshu-slash.mp3" },
      "pounce": { "name": "拖進水裡", "ap": 2, "length": 300, "width": 80, "base": 26, "reaction": 1.0, "cooldown": 2, "sound": "sounds/cough-2.mp3" } },
    "isSerpent": { "name": "海蛇", "ai": "wolf", "color": "#2a8a7a", "hp": 230, "atk": 34, "df": 9, "spd": 14, "ap": 3, "r": 28, "flank": 0.9, "style": "hitRun", "trait": "ambush",
      "bite": { "name": "咬", "ap": 1, "length": 120, "width": 80, "base": 26, "reaction": 0.9, "sound": "sounds/snake-hiss.mp3" },
      "pounce": { "name": "竄出水面", "ap": 2, "length": 380, "width": 70, "base": 28, "reaction": 1.0, "cooldown": 2, "sound": "sounds/snake-hiss.mp3" } },
    "isDrownedKing": { "name": "沉沒的國王", "ai": "bossKit", "color": "#2a6a8a", "hp": 3400, "atk": 35, "df": 13, "spd": 10, "ap": 4, "r": 50, "bigBar": true, "meltOnDeath": ["isDrowned"] },
    "ahHero": { "name": "轉生勇者・悠久神藏", "ai": "ahHero", "color": "#c8a02a", "hp": 3600, "atk": 34, "df": 12, "spd": 11, "ap": 5, "r": 40, "bigBar": true },
    "// 12/28 魔物 Boss 的獨立時空": "使用者 12/28：劍與魔法的國度多一些打 Boss 正規化的獨立時空（協會的懸賞選項就越多）。數值、招式名是 Claude 定的",
    "isGriffin": { "name": "斷崖的獅鷲", "ai": "bossKit", "fly": true, "color": "#c8902a", "hp": 2300, "atk": 30, "df": 10, "spd": 14, "ap": 4, "r": 46, "bigBar": true },
    "isFrostWolf": { "name": "冰霜巨狼", "ai": "bossKit", "color": "#8ac8e8", "hp": 3600, "atk": 36, "df": 12, "spd": 13, "ap": 4, "r": 50, "bigBar": true, "meltOnDeath": ["isIceWolf"] },
    "isIceWolf": { "name": "冰原狼", "ai": "wolf", "color": "#a8d8f0", "hp": 150, "atk": 27, "df": 6, "spd": 14, "ap": 3, "r": 26, "flank": 0.8, "style": "frenzy", "trait": "pack",
      "bite": { "name": "撕咬", "ap": 1, "length": 110, "width": 80, "base": 19, "reaction": 0.85, "sound": "sounds/wolf-bite.mp3" },
      "pounce": { "name": "飛撲", "ap": 2, "length": 330, "width": 70, "base": 21, "reaction": 1.0, "cooldown": 2, "sound": "sounds/wolf-bite.mp3" } },
    "isTrainee": { "name": "見習聖騎士", "ai": "wolf", "color": "#c8b070", "hp": 130, "atk": 24, "df": 7, "spd": 11, "ap": 3, "r": 27, "flank": 0.6, "style": "charge", "trait": "ambush",
      "bite": { "name": "斬擊", "ap": 1, "length": 120, "width": 86, "base": 17, "reaction": 0.9, "sound": "sounds/ilshu-slash.mp3" },
      "pounce": { "name": "突刺", "ap": 2, "length": 340, "width": 60, "base": 19, "reaction": 1.0, "cooldown": 2, "sound": "sounds/ilshu-slash.mp3" } },
    "isPaladin": { "name": "聖騎士", "ai": "wolf", "color": "#e8d890", "hp": 230, "atk": 28, "df": 13, "spd": 9, "ap": 3, "r": 30, "flank": 0.3, "style": "charge", "trait": "armor",
      "bite": { "name": "聖劍", "ap": 1, "length": 130, "width": 96, "base": 20, "reaction": 0.95, "sound": "sounds/ilshu-slash.mp3" },
      "pounce": { "name": "盾擊衝鋒", "ap": 2, "length": 300, "width": 90, "base": 22, "reaction": 1.0, "cooldown": 2, "sound": "sounds/robot-move.mp3" } },
    "isHolyCommander": { "name": "聖騎士團長", "ai": "bossKit", "color": "#f2d048", "hp": 2600, "atk": 32, "df": 14, "spd": 11, "ap": 4, "r": 44, "bigBar": true },
    "isChimera": {"name": "荒野的奇美拉", "ai": "bossKit", "color": "#c8702a", "hp": 2500, "atk": 31, "df": 11, "spd": 13, "ap": 4, "r": 50, "bigBar": true},
    "isMandrake": {"name": "幽谷的曼陀羅花", "ai": "bossKit", "color": "#8a3ab8", "hp": 2400, "atk": 30, "df": 10, "spd": 6, "ap": 4, "r": 48, "bigBar": true},
    "isMandrakeling": {"name": "曼陀羅的幼苗", "ai": "wolf", "color": "#a86ad8", "hp": 90, "atk": 14, "df": 3, "spd": 11, "ap": 3, "r": 20},
    "isSlimeKing": {"name": "巨型史萊姆王", "ai": "bossKit", "color": "#3ab86a", "hp": 2800, "atk": 30, "df": 9, "spd": 9, "ap": 4, "r": 64, "bigBar": true, "sounds": {"move": "sounds/slime-move.mp3"}},
    "isKraken": {"name": "深淵海怪", "ai": "bossKit", "color": "#4a2a6a", "hp": 3800, "atk": 34, "df": 12, "spd": 8, "ap": 5, "r": 60, "bigBar": true},
    "isTentacle": {"name": "海怪的觸手", "ai": "wolf", "color": "#6a3a8a", "hp": 160, "atk": 18, "df": 5, "spd": 7, "ap": 3, "r": 24},
    "isPhoenix": { "name": "天空神殿的不死鳥", "ai": "phoenix", "fly": true, "color": "#ff7a2a", "hp": 3000, "atk": 33, "df": 11, "spd": 13, "ap": 5, "r": 42, "bigBar": true },
    "isDragon": { "name": "古龍", "ai": "bossKit", "color": "#b8282a", "hp": 2600, "atk": 33, "df": 12, "spd": 11, "ap": 4, "r": 60, "bigBar": true, "sounds": { "move": "sounds/dragon-flap.mp3" } }
  },
  "kits": {
    "isChimera": {"help": "獅子撲擊：直線撲過來（往旁邊躲）；三頭齊吼：獅子、山羊、蛇三個頭一起吼出扇形（站在縫隙）；山羊的落雷：雷一道一道跟著你落下（一直移動）；蛇尾毒霧：留下會變大的毒霧；火焰吐息：繞著牠旋轉的火焰；生命剩一半時會「狂暴」清掉半個場地（站到另一半）", "keep": 220, "moves": [{"use": "line", "name": "獅子撲擊", "dash": true, "ap": 2, "cd": 0, "range": 600, "length": 520, "width": 110, "base": 23, "reaction": 0.95, "sound": "sounds/dino-roar.mp3", "words": ["（獅子的頭低吼了一聲）"]}, {"use": "fan", "name": "三頭齊吼", "n": 3, "spread": 50, "length": 600, "width": 70, "ap": 2, "cd": 1, "base": 20, "reaction": 1.0, "sound": "sounds/dino-roar.mp3"}, {"use": "follow", "name": "山羊的落雷", "n": 4, "gap": 0.45, "radius": 75, "ap": 2, "cd": 1, "base": 12, "reaction": 0.8}, {"use": "cloud", "name": "蛇尾毒霧", "radius": 85, "grow": 28, "ap": 1, "cd": 2, "base": 13}, {"use": "rotor", "name": "火焰吐息", "arms": 1, "steps": 5, "half": 14, "radius": 380, "gap": 0.32, "ap": 2, "cd": 1, "base": 18, "reaction": 0.8}, {"use": "half", "name": "狂暴", "p2": true, "margin": 90, "ap": 2, "cd": 2, "base": 26, "reaction": 1.3, "sound": "sounds/dino-roar.mp3"}], "phase2": {"line": "（三個頭同時抬起來，發出不一樣的叫聲）", "ap": 1}},
    "isMandrake": {"help": "尖叫：以牠為中心的一大圈（跑出去）；纏繞的藤蔓：橫跨全場的平行長條（站在縫隙）；根刺：從地底一根一根跟著你刺上來（一直移動）；催眠花粉：留下會變大的花粉；種子彈：一圈種子落在你周圍；會長出曼陀羅的幼苗；生命剩一半時「絕命尖叫」清掉半個場地", "keep": 420, "moves": [{"use": "spin", "name": "尖叫", "radius": 260, "ap": 2, "cd": 1, "base": 22, "reaction": 1.0, "sound": "sounds/guan-chime.mp3", "words": ["（刺耳的尖叫）"]}, {"use": "lanes", "name": "纏繞的藤蔓", "width": 46, "gap": 125, "ap": 2, "cd": 1, "base": 19, "reaction": 1.1}, {"use": "follow", "name": "根刺", "n": 5, "gap": 0.4, "radius": 65, "ap": 2, "cd": 0, "base": 11, "reaction": 0.8}, {"use": "cloud", "name": "催眠花粉", "radius": 90, "grow": 30, "ap": 1, "cd": 2, "base": 13}, {"use": "rain", "name": "種子彈", "pattern": "around", "n": 6, "radius": 65, "spread": 210, "stagger": 0.1, "ap": 2, "cd": 1, "base": 12, "reaction": 1.0}, {"use": "half", "name": "絕命尖叫", "p2": true, "margin": 90, "ap": 2, "cd": 2, "base": 25, "reaction": 1.3, "sound": "sounds/guan-chime.mp3"}, {"use": "call", "kind": "isMandrakeling", "ap": 2, "max": 3, "n": 2, "line": "（地面鼓了起來，長出了好幾株小小的曼陀羅）"}], "phase2": {"line": "（花瓣全部張開了，露出一張扭曲的臉）", "ap": 1}},
    "isSlimeKing": {"help": "王的重壓：在你腳下蓋上影子，下次輪到牠時整隻壓下來（先離開）；彈跳衝撞：直線彈過來；黏液雨：一圈黏液落在你周圍；酸液沼：留下會變大的酸液；會分裂出小史萊姆；生命剩一半時「大爆漿」清掉半個場地", "keep": 180, "moves": [{"use": "stamp", "name": "王的重壓", "n": 2, "radius": 130, "ap": 1, "cd": 1, "base": 28, "sound": "sounds/slime-slam.mp3"}, {"use": "line", "name": "彈跳衝撞", "dash": true, "ap": 2, "cd": 0, "range": 560, "length": 480, "width": 140, "base": 22, "reaction": 1.0, "sound": "sounds/slime-slam.mp3", "words": ["（噗嚕噗嚕）"]}, {"use": "rain", "name": "黏液雨", "pattern": "around", "n": 6, "radius": 75, "spread": 220, "stagger": 0.1, "ap": 2, "cd": 1, "base": 13, "reaction": 1.0}, {"use": "cloud", "name": "酸液沼", "radius": 95, "grow": 30, "ap": 1, "cd": 2, "base": 13}, {"use": "half", "name": "大爆漿", "p2": true, "margin": 90, "ap": 2, "cd": 2, "base": 26, "reaction": 1.3, "sound": "sounds/slime-slam.mp3"}, {"use": "call", "kind": "slime", "ap": 2, "max": 3, "n": 2, "line": "（史萊姆王的身體一抖，分裂出了小史萊姆）"}], "phase2": {"line": "（王冠歪了一邊，史萊姆王氣得整隻漲紅）", "ap": 1}},
    "isKraken": {"help": "觸手橫掃：好幾條觸手繞著牠轉（跟著空隙走）；觸手拍擊：橫跨全場的平行長條（站在縫隙）；黑潮漩渦：把你拉過去再爆開；墨汁：留下會變大的墨；觸手追擊：一根一根跟著你拍下來（一直移動）；會伸出觸手；生命剩一半時「深淵海嘯」清掉半個場地", "keep": 300, "moves": [{"use": "rotor", "name": "觸手橫掃", "arms": 3, "steps": 4, "half": 13, "radius": 400, "gap": 0.35, "ap": 2, "cd": 1, "base": 20, "reaction": 0.8}, {"use": "lanes", "name": "觸手拍擊", "width": 50, "gap": 125, "ap": 2, "cd": 1, "base": 21, "reaction": 1.1, "sound": "sounds/slime-slam.mp3"}, {"use": "pull", "name": "黑潮漩渦", "dist": 170, "radius": 150, "ap": 2, "cd": 1, "range": 560, "base": 21, "reaction": 1.0}, {"use": "cloud", "name": "墨汁", "radius": 90, "grow": 30, "ap": 1, "cd": 2, "base": 14}, {"use": "follow", "name": "觸手追擊", "n": 5, "gap": 0.42, "radius": 70, "ap": 2, "cd": 0, "base": 12, "reaction": 0.8}, {"use": "half", "name": "深淵海嘯", "p2": true, "margin": 90, "ap": 2, "cd": 2, "base": 28, "reaction": 1.3, "sound": "sounds/slime-slam.mp3"}, {"use": "call", "kind": "isTentacle", "ap": 2, "max": 3, "n": 2, "line": "（水面破開，又伸出了好幾條觸手）"}], "phase2": {"line": "（海面整個黑了下來，海怪睜開了第二隻眼睛）", "ap": 1}},
    "isGriffin": {
      "help": "俯衝：朝你直線衝過來，衝到終點（往旁邊躲）；連續俯衝：一次衝好幾下，每下重新瞄準；影子：在你腳下蓋上影子，下次輪到牠時從天上撲下來（先離開）；落羽：一圈羽毛落在你周圍；會叫來鷹身女妖；生命剩一半時更快",
      "keep": 260,
      "moves": [
        { "use": "line", "name": "俯衝", "dash": true, "ap": 2, "cd": 0, "range": 640, "length": 560, "width": 100, "base": 22, "reaction": 0.95, "sound": "sounds/eagle-2.mp3", "words": ["（尖銳的鷹嘯）"] },
        { "use": "chain", "name": "連續俯衝", "n": 3, "ap": 3, "cd": 2, "length": 420, "width": 90, "base": 14, "reaction": 0.85, "sound": "sounds/eagle-1.mp3" },
        { "use": "stamp", "name": "影子", "radius": 110, "ap": 1, "cd": 1, "base": 26, "sound": "sounds/eagle-2.mp3" },
        { "use": "rain", "name": "落羽", "pattern": "around", "n": 5, "radius": 70, "spread": 200, "stagger": 0.1, "ap": 2, "cd": 1, "base": 13, "reaction": 1.0 },
        { "use": "call", "kind": "isHarpy", "ap": 2, "max": 2, "line": "（獅鷲長嘯一聲，鷹身女妖從崖邊飛了上來）" }
      ],
      "phase2": { "line": "（獅鷲的羽毛豎了起來，眼睛變成金色）", "ap": 1 }
    },
    "isFrostWolf": {
      "help": "冰霜吐息：扇形的好幾道冰（站在縫隙）；冰柱：跟著你一根一根落下（一直移動）；寒霧：留下會慢慢變大的霧，每次輪到牠時炸一次；背後撕咬：瞬間繞到你背後咬一口（打中回血）；會叫來冰原狼；生命剩一半時會用雪崩（分界線一側全部清掉）",
      "keep": 240,
      "moves": [
        { "use": "fan", "name": "冰霜吐息", "n": 5, "spread": 44, "length": 620, "width": 40, "ap": 2, "cd": 0, "base": 20, "reaction": 1.0, "sound": "sounds/dragon-wings.mp3", "words": ["（呼出的白氣凍住了地面）"] },
        { "use": "follow", "name": "冰柱", "n": 4, "gap": 0.45, "radius": 70, "ap": 2, "cd": 1, "base": 11, "reaction": 0.8 },
        { "use": "cloud", "name": "寒霧", "radius": 90, "grow": 30, "ap": 1, "cd": 2, "base": 14 },
        { "use": "blink", "name": "背後撕咬", "ap": 2, "cd": 1, "behind": 90, "half": 60, "radius": 150, "base": 24, "reaction": 0.95, "sound": "sounds/wolf-bite.mp3" },
        { "use": "half", "name": "雪崩", "p2": true, "margin": 90, "ap": 2, "cd": 2, "base": 26, "reaction": 1.3, "sound": "sounds/dragon-wings.mp3" },
        { "use": "call", "kind": "isIceWolf", "ap": 2, "max": 2, "line": "（冰霜巨狼仰天長嚎，雪原上傳來狼群的回應）" }
      ],
      "phase2": { "line": "（暴風雪颳了起來，巨狼的毛結滿了冰）", "ap": 1 }
    },
    "isHolyCommander": {
      "help": "聖十字：穿過你的十字長條（往斜的方向躲）；光之審判：橫跨全場的平行長條（站在縫隙）；盾之架勢：架起盾牌，這時打牠會被反擊（等牠的回合過了再打）；聖劍迴旋：身邊一圈；會叫來聖騎士；生命剩一半時會展開神聖領域（分界線一側全部清掉）",
      "keep": 200,
      "moves": [
        { "use": "cross", "name": "聖十字", "ap": 2, "cd": 0, "length": 800, "width": 60, "base": 21, "reaction": 1.0, "sound": "sounds/guan-chime.mp3", "words": ["以聖光之名。", "試煉，開始。"] },
        { "use": "lanes", "name": "光之審判", "width": 46, "gap": 125, "ap": 2, "cd": 1, "base": 20, "reaction": 1.1, "sound": "sounds/guan-chime.mp3", "words": ["站穩了——光不會偏袒任何人。"] },
        { "use": "stance", "name": "盾之架勢", "ap": 1, "cd": 2, "base": 22, "words": ["來吧，打過來。"] },
        { "use": "spin", "name": "聖劍迴旋", "radius": 150, "ap": 2, "cd": 1, "base": 22, "reaction": 0.95, "sound": "sounds/ilshu-slash.mp3" },
        { "use": "half", "name": "神聖領域", "p2": true, "margin": 90, "ap": 2, "cd": 2, "base": 24, "reaction": 1.3, "sound": "sounds/guan-chime.mp3", "words": ["這裡是聖域。"] },
        { "use": "call", "kind": "isPaladin", "ap": 2, "max": 1, "line": "騎士團，列陣！" }
      ],
      "phase2": { "line": "……不錯。那麼，我也拿出真本事吧。", "ap": 1 }
    },
    "isDrownedKing": {
      "help": "海神的三叉戟：三根尖並排刺過來（站在縫隙），插進地裡炸出水花；潮浪：橫跨全場的平行長條（站在縫隙）；漩渦：把你拉過去再爆開；水滴：跟著你落下（一直移動）；會叫出溺死的騎士；生命剩一半時會用「海嘯」清掉半個場地（跨到另一邊）",
      "keep": 240,
      "moves": [
        { "use": "lanes", "name": "潮浪", "width": 46, "gap": 125, "ap": 2, "cd": 1, "base": 21, "reaction": 1.1, "sound": "sounds/slime-slam.mp3", "words": ["潮水會帶走一切。", "跪在水裡吧。"] },
        { "use": "trident", "name": "海神的三叉戟", "ap": 2, "cd": 1, "base": 24, "reaction": 1.0, "width": 44, "spread": 13, "length": 900, "splash": 120, "sound": "sounds/ilshu-slash.mp3", "w": 1.4, "words": ["跪下。", "這把戟，曾經守護過整座城。"] },
        { "use": "pull", "name": "漩渦", "dist": 160, "radius": 150, "ap": 2, "cd": 1, "range": 540, "base": 20, "reaction": 1.0, "words": ["過來。到海底來。"] },
        { "use": "follow", "name": "冰冷的水滴", "n": 4, "gap": 0.5, "radius": 70, "ap": 2, "cd": 0, "base": 9, "reaction": 0.8 },
        { "use": "half", "name": "海嘯", "p2": true, "margin": 90, "ap": 2, "cd": 1, "base": 24, "reaction": 1.3, "sound": "sounds/dragon-wings.mp3", "words": ["這座城，早就屬於海了！"] },
        { "use": "call", "kind": "isDrowned", "ap": 2, "max": 2, "line": "起來吧，我的騎士們——再守一次城。" }
      ],
      "phase2": { "line": "……我把王冠獻給了海。海卻沒有放過我的人民。", "ap": 1 }
    },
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
    "orcs": { "name": "巡邏的獸人兵", "ground": "camp", "xp": 170, "list": [["isOrc", 470, 180], ["isOrc", 810, 180]] },
    "alarm": { "name": "警鐘響了！", "ground": "camp", "xp": 230, "list": [["isOrc", 380, 190], ["isDarkArcher", 640, 120], ["isOrc", 900, 190]] },
    "harpies": { "name": "鷹身女妖", "ground": "sky", "xp": 380, "list": [["isHarpy", 470, 170], ["isHarpy", 810, 170]] },
    "harpies3": { "name": "鷹身女妖的群", "ground": "sky", "xp": 520, "list": [["isHarpy", 380, 190], ["isHarpy", 640, 120], ["isHarpy", 900, 190]] },
    "skyGuard": { "name": "神殿的守護石像", "ground": "sky", "xp": 560, "list": [["isSkyGuard", 640, 150], ["isHarpy", 420, 220]] },
    "drowned": { "name": "溺死的騎士", "ground": "sunken", "xp": 600, "list": [["isDrowned", 470, 180], ["isDrowned", 810, 180]] },
    "serpents": { "name": "海蛇", "ground": "sunken", "xp": 640, "list": [["isSerpent", 470, 170], ["isSerpent", 810, 170]] },
    "drownedKing": { "name": "沉沒的國王", "ground": "sunken", "xp": 3000, "boss": true, "list": [["isDrownedKing", 640, 200]] },
    "kamikura": { "name": "轉生勇者・悠久神藏", "ground": "forest", "xp": 3400, "boss": true, "list": [["ahHero", 640, 190]] },
    "griffin": { "name": "斷崖的獅鷲", "ground": "cliff", "xp": 2200, "boss": true, "list": [["isGriffin", 640, 160]] },
    "frostWolf": { "name": "冰霜巨狼", "ground": "frost", "xp": 3200, "boss": true, "list": [["isFrostWolf", 640, 170]] },
    "iceWolves": { "name": "冰原狼", "ground": "frost", "xp": 260, "list": [["isIceWolf", 470, 170], ["isIceWolf", 810, 170]] },
    "iceWolves3": { "name": "冰原狼群", "ground": "frost", "xp": 380, "list": [["isIceWolf", 400, 180], ["isIceWolf", 640, 130], ["isIceWolf", 880, 180]] },
    "cliffHarpies": { "name": "崖邊的鷹身女妖", "ground": "cliff", "xp": 300, "list": [["isHarpy", 470, 170], ["isHarpy", 810, 170]] },
    "hkRound1": { "name": "試煉・第一場：見習聖騎士", "ground": "arena", "xp": 420, "list": [["isTrainee", 400, 180], ["isTrainee", 640, 130], ["isTrainee", 880, 180]] },
    "hkRound2": { "name": "試煉・第二場：聖騎士", "ground": "arena", "xp": 620, "list": [["isPaladin", 480, 170], ["isPaladin", 800, 170]] },
    "hkRound3": { "name": "試煉・最終場：聖騎士團長", "ground": "arena", "xp": 2400, "boss": true, "list": [["isHolyCommander", 640, 160]] },
    "chimera": {"name": "荒野的奇美拉", "ground": "waste", "xp": 2400, "boss": true, "list": [["isChimera", 640, 170]]},
    "chWyrms": {"name": "荒野的幼龍", "ground": "waste", "xp": 420, "list": [["isWyrm", 470, 170], ["isWyrm", 810, 170]]},
    "chSalamanders": {"name": "荒野的火蜥蜴", "ground": "waste", "xp": 420, "list": [["isSalamander", 470, 150], ["isSalamander", 810, 150]]},
    "mandrake": {"name": "幽谷的曼陀羅花", "ground": "bloom", "xp": 2300, "boss": true, "list": [["isMandrake", 640, 180]]},
    "mdSprouts": {"name": "曼陀羅的幼苗", "ground": "bloom", "xp": 360, "list": [["isMandrakeling", 420, 170], ["isMandrakeling", 640, 140], ["isMandrakeling", 860, 170]]},
    "slimeKing": {"name": "巨型史萊姆王", "ground": "swamp", "xp": 2400, "boss": true, "list": [["isSlimeKing", 640, 190]]},
    "slSlimes": {"name": "沼澤的大史萊姆", "ground": "swamp", "xp": 200, "list": [["slime", 420, 170], ["slime", 640, 140], ["slime", 860, 170]]},
    "kraken": {"name": "深淵海怪", "ground": "abyss", "xp": 3600, "boss": true, "list": [["isKraken", 640, 170]]},
    "abSerpents": {"name": "黑潮的海蛇", "ground": "abyss", "xp": 700, "list": [["isSerpent", 470, 170], ["isSerpent", 810, 170]]},
    "abTentacles": {"name": "海怪的觸手", "ground": "abyss", "xp": 600, "list": [["isTentacle", 420, 170], ["isTentacle", 640, 130], ["isTentacle", 860, 170]]},
    "phoenix": { "name": "天空神殿的不死鳥", "ground": "isles", "xp": 3000, "boss": true, "list": [["isPhoenix", 640, 130]] },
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
  "// hero": "勇者之後（#AH00999）的 Boss：轉生勇者・悠久神藏（使用者 12/27：大量複雜的魔法陣、複雜的魔法彈幕、魔法類型多樣；彈幕複雜但火力很不集中；一身外掛但完全沒腦子操作）。招式名、台詞是 Claude 寫的（NPC）。bullet＝彈幕每顆的傷害；p2＝生命剩多少進第二形態（彈幕變多、行動點 +ap2）；waste＝每次行動有多少機率做沒用的事（鑑定、時間停止……）",
  "hero": { "bullet": 13, "speed": 230, "meteor": 26, "messiah": 36, "lance": 15, "p2": 0.5, "ap2": 2, "waste": 0.18,
    "spells": {
      "meteor": "天穹終焉擊墜", "annihilate": "萬劫廝滅", "messiah": "輝煌之城的彌賽亞", "seven": "七曜環繞・究極元素崩壞", "aurora": "無詠唱連發・極光審判之矢", "gate": "次元門・無限轉移", "abyss": "深淵螺旋・黑炎龍捲"
    },
    "lines": {
      "start": ["戰鬥開始！看我的外掛！", "嘿嘿，這種程度的敵人，我閉著眼睛都打得贏！"],
      "cast": ["接招吧——", "我的魔力是無限的！", "看好了，這是滿級魔法！", "不用瞄準，因為我是主角！"],
      "waste": { "appraise": "鑑定！……嗯！是敵人！", "timestop": "時間停止！……咦？好像停的是我自己？", "pose": "（擺了一個很帥的姿勢）", "status": "狀態列打開！……哇，我好強喔。" },
      "p2": ["第二形態！我的外掛還有隱藏能力！", "覺醒吧——我的真正力量！"],
      "low": "等、等一下！我的血條怎麼在減少？！這不是劇本！",
      "playerLow": "你看你看！果然是我贏了吧！"
    }
  },
  "// tide": "被詛咒的沉沒王城（#SC00999）：潮汐 cycle 秒一輪；low＝退潮的比例、rise／fall＝漲退要幾成時間；水位過 flood 就淹掉低處（不能走、海蛇出來）；被困在淹水的地方會被沖到高處並扣 sweepDmg",
  "tide": { "cycle": 40, "low": 0.42, "rise": 0.1, "high": 0.38, "flood": 0.5, "sweepDmg": 0.1 },
  "// sky": "浮空島的天空神殿（#SK07777）：風之橋 cycle 秒一輪、亮著 on 的比例、熄掉前 warn 秒會閃；掉下去扣 fallDmg（最大生命的比例）；grace＝剛進來／打完仗回來幾秒內不會掉；ride＝踏上風之橋後被風送過去的速度（像素／秒；使用者 12/27：自動送到走的方向）",
  "sky": { "cycle": 7, "on": 0.6, "warn": 1.2, "fallDmg": 0.12, "grace": 2.5, "ride": 420 },
  "lairs": {
    "_說明": "打 Boss 正規化的獨立時空（js/isekai-lair.js）：goal＝還沒正規化時的目標、warn＝挑戰前的警告、win＝打贏、done＝正規化之後",
    "CH03030": {"name": "奇美拉的荒野", "goal": "打倒在荒野遊蕩的奇美拉", "warn": "獅子的頭先轉過來，接著是山羊的頭，最後是尾巴上的蛇——三雙眼睛同時盯住了你。", "win": "奇美拉的三個頭一個接一個垂了下來。荒野上第一次只聽得到風聲。", "done": "奇美拉倒下了，荒野安靜下來"},
    "MD02020": {"name": "曼陀羅花的幽谷", "goal": "拔掉幽谷深處的曼陀羅花", "warn": "巨大的花苞慢慢轉向你。花瓣底下好像有一張嘴——它正在吸氣。", "win": "曼陀羅花最後一聲尖叫變成了嘆息，花瓣一片一片落下。幽谷裡的霧散了。", "done": "曼陀羅花枯萎了，幽谷的霧散了"},
    "SL01010": {"name": "巨型史萊姆王的沼澤", "goal": "打倒沼澤的巨型史萊姆王", "warn": "沼澤中央那座綠色的小山動了一下——那是史萊姆王。頭上還戴著一頂小小的王冠。", "win": "史萊姆王「噗」地一聲癱成一大灘，王冠滾到了你的腳邊。", "done": "史萊姆王癱成一灘，沼澤平靜了"},
    "AB09090": {"name": "深淵海怪的黑潮", "goal": "擊退從黑潮裡浮上來的深淵海怪", "warn": "黑色的海面鼓了起來。先是一條觸手，然後是十條——最後，一隻比船還大的眼睛浮出了水面。", "win": "深淵海怪的觸手一條條沉回海裡，黑潮退了，海水重新變回藍色。", "done": "深淵海怪沉回海底，黑潮退了"},
    "GR04040": {
      "name": "獅鷲的斷崖",
      "goal": "打倒在斷崖上築巢的獅鷲",
      "warn": "巢裡的獅鷲抬起頭，金色的眼睛盯著你。翅膀一張開，整片斷崖都暗了下來。",
      "win": "獅鷲摔進了巢裡，再也飛不起來。山谷的風安靜下來，商隊的鈴聲又能從斷崖下面經過了。",
      "done": "斷崖的巢空了，商隊又能通過"
    },
    "FW06060": {
      "name": "冰霜巨狼的雪原",
      "goal": "打倒雪原深處的冰霜巨狼",
      "warn": "冰霜巨狼慢慢站起來，呼出的白氣在空中結成冰晶。遠方傳來一聲接一聲的狼嚎——牠的狼群也醒了。",
      "win": "巨狼倒在雪地裡，身上的冰一塊一塊融化。這是第一次，雪原上吹來了不那麼冷的風。",
      "done": "冰霜巨狼倒下了，雪原開始融雪"
    },
    "HK00777": {
      "name": "聖騎士的試煉場",
      "goal": "通過聖騎士團的三場試煉",
      "rounds": [
        "第一場：見習聖騎士。他們還年輕，但人數比你多。",
        "第二場：聖騎士。盾牌很硬，別從正面硬打。",
        "最後一場：聖騎士團長。打贏他，你就是這座試煉場承認的人了。"
      ],
      "after": [
        "見習聖騎士們收起了劍，向你行禮。下一場在等你。",
        "聖騎士們退下了。看台上的騎士開始交頭接耳——團長站起來了。"
      ],
      "win": "團長單膝跪下，把劍插進沙地：「試煉結束。從今天起，這座試煉場記得你的名字。」",
      "done": "通過了三場試煉",
      "herald": [
        "歡迎來到聖騎士的試煉場。這裡一共三場，一場一場打。",
        "準備好了就到北邊的大門。輸了也沒關係，下次從同一場開始。",
        "團長很少親自上場——你要是走到第三場，看台上的人都會站起來看。"
      ]
    }
  },
  "phoenix": {
    "note": "使用者 12/27：天空神殿的最後 Boss。場地是會升起、降落的浮島（隨機用氣流連著）；不死鳥的火會留在島上。數值、招式名是 Claude 定的",
    "dive": 26, "feather": 12, "burn": 24, "rain": 20, "fire": 0.05, "fireTurns": 2, "fall": 0.1, "rebirth": 0.55,
    "isles": [[400, 175, 118], [930, 160, 112], [190, 470, 120], [660, 470, 130], [1110, 500, 112]],
    "links": [[0, 1], [0, 2], [0, 3], [1, 3], [1, 4], [2, 3], [3, 4]],
    "up": [14, 22], "down": [7, 11], "warn": 3, "warnUp": 2, "laneOn": [9, 15], "laneOff": [3, 7], "laneWarn": 2.5, "minUp": 3, "laneW": 64,
    "names": { "dive": "烈焰俯衝", "feather": "火羽齊射", "burn": "焚島之翼", "gust": "斷風", "rain": "燎原火雨", "rebirth": "涅槃" },
    "lines": {
      "start": "鐘聲把沉睡在神殿頂上的不死鳥喚醒了——牠張開燃燒的翅膀，浮島一座一座開始上下浮沉！",
      "rebirth": "不死鳥化成一團火焰……又從火焰裡重生了！",
      "win": "不死鳥的火焰平靜下來，化成一陣溫暖的風吹過雲海。浮島停止了浮沉，風回到了天空神殿。"
    }
  },
  "// fort": "魔王軍的前線要塞（#MF06666）：守衛的視線 range（小步走時 sneakRange；站著不動 stillRange）、half 半角（度）；被看到時警戒值每秒 +see（走動時 ×moveMul），沒被看到每秒 -calm；滿了＝警鐘（戰鬥）；破壞投石機 sabotage 秒、會讓警戒 +noise",
  "fort": { "range": 340, "sneakRange": 200, "stillRange": 150, "half": 32, "see": 0.6, "moveMul": 1.8, "calm": 0.25, "sabotage": 2.6, "noise": 0.18, "guardSpeed": 70 },
  "// lair": "龍的巢穴（#DR66666）：noise 聲音（走在金幣上 coin（石板上不會）、一般 walk；小步走（點近的地方）sneak 的倍率、sneakSpeed 的速度；抱著龍蛋時連石板上也有 eggBase 的聲音；chase＝偷走龍蛋之後（使用者 12/26：偷完蛋還是得被龍追，但龍要花時間起來）：古龍花 rise 秒爬起來（打完仗回來還抱著蛋的話 riseAgain 秒），然後飛著追你（speed，不管岩壁和熔岩），每 breathEvery 秒噴一次龍息，直到龍蛋放上祭壇；geyser＝路上的熔岩泉（每 cycle 秒一次：先 warn 秒地面發紅，再噴 burst 秒；噴的時候站在半徑 r 以內扣最大生命 dmg 的比例）；peek＝淺眠：每隔 every 秒偷睜一隻眼（先 warn 秒半睜、再 dur 秒全睜），睜眼時在 near 以內移動，每秒 noise 的聲音（站著不動就沒事）；抱著龍蛋 egg 的倍率；每秒消退 decay）；到 wake 龍就醒；awake 醒著的秒數；breath 龍息（間隔、傷害＝最大生命的比例）",
  "lair": { "coin": 30, "walk": 2, "sneak": 0.4, "egg": 1.6, "eggBase": 5, "decay": 4, "peek": { "every": [8, 14], "warn": 0.9, "dur": 2.4, "noise": 80, "near": 750 }, "wake": 100, "awake": 22, "breath": { "every": 4.2, "warn": 1.2, "dmg": 0.18, "range": 520, "half": 26 }, "eggSpeed": 0.7, "sneakSpeed": 0.55,
    "geyser": { "cycle": 3.6, "warn": 1.1, "burst": 0.5, "r": 70, "dmg": 0.1 },
    "chase": { "rise": 7, "riseAgain": 3, "speed": 140, "breathEvery": 5 } }
});
