/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/enemies.js": "20261229035722" });
// 敵人的數值與招式參數（生命 hp、攻擊 atk、防禦 df、速度 spd、各種攻擊的 base／範圍／反應時間…）。
// 用 Object.assign 從別的敵人改出來的（例如過渡時空的敵人）還寫在 js/config.js 的最後面。
// 一整個 JSON：只改引號裡的字、數字；「// 開頭的 key」是原本寫在程式旁邊的說明，不會放進遊戲。機制在 js/data.js。
RPG.Data.add("enemies", {
  "slime": {
    "name": "史萊姆",
    "ai": "slime",
    "lowIntel": true,
    "// lowIntel": "低智力：會被召喚物（例如巨大蘑菇）吸引",
    "hp": 60,
    "atk": 16,
    "df": 2,
    "spd": 6,
    "ap": 3,
    "// ap": "暫定",
    "moveCost": 1,
    "ram": {
      "ap": 1,
      "length": 110,
      "width": 64,
      "base": 8,
      "reaction": 1
    },
    "slam": {
      "ap": 2,
      "range": 340,
      "radius": 115,
      "base": 14,
      "cooldown": 2
    },
    "sounds": {
      "ram": "sounds/slime-ram.mp3",
      "slam": "sounds/slime-slam.mp3",
      "move": "sounds/slime-move.mp3"
    },
    "drops": [
      {
        "item": "slimeGel",
        "chance": 0.7
      }
    ],
    "// drops": "打倒後掉落（地圖戰鬥才有）"
  },
  "nightmare": {
    "name": "彈跳噩夢",
    "ai": "nightmare",
    "bigBar": true,
    "meltOnDeath": [
      "pinkSlime"
    ],
    "color": "#e87aa8",
    "fill": "rgba(244,160,192,.16)",
    "hp": 220,
    "atk": 17,
    "df": 4,
    "spd": 8,
    "ap": 4,
    "r": 40,
    "// r": "暫定（Lv 1～10 單人打得過）",
    "gum": {
      "ap": 2,
      "every": 3,
      "first": 2,
      "count": 5,
      "range": 330,
      "radius": 58,
      "base": 10,
      "reaction": 1.1,
      "spawn": 2,
      "max": 3
    },
    "moveCost": 1,
    "ram": {
      "ap": 1,
      "length": 130,
      "width": 80,
      "base": 9,
      "reaction": 1
    },
    "slam": {
      "ap": 2,
      "range": 420,
      "radius": 140,
      "base": 14,
      "cooldown": 1
    },
    "sounds": {
      "ram": "sounds/slime-ram.mp3",
      "slam": "sounds/slime-slam.mp3",
      "move": "sounds/slime-move.mp3"
    },
    "drops": [
      {
        "item": "slimeGel",
        "chance": 1,
        "n": 2
      }
    ]
  },
  "pinkSlime": {
    "name": "粉色史萊姆",
    "ai": "slime",
    "lowIntel": true,
    "color": "#e86aa0",
    "fill": "rgba(244,160,192,.25)",
    "hp": 26,
    "atk": 11,
    "df": 1,
    "spd": 6,
    "ap": 2,
    "moveCost": 1,
    "ram": {
      "ap": 1,
      "length": 100,
      "width": 60,
      "base": 7,
      "reaction": 1
    },
    "slam": {
      "ap": 2,
      "range": 300,
      "radius": 100,
      "base": 10,
      "cooldown": 3
    },
    "sounds": {
      "ram": "sounds/slime-ram.mp3",
      "slam": "sounds/slime-slam.mp3",
      "move": "sounds/slime-move.mp3"
    }
  },
  "pirate": {
    "name": "海盜",
    "ai": "wolf",
    "lowIntel": true,
    "hp": 45,
    "atk": 14,
    "df": 3,
    "spd": 9,
    "ap": 3,
    "moveCost": 1,
    "// moveCost": "暫定",
    "bite": {
      "name": "揮刀",
      "ap": 1,
      "length": 85,
      "width": 70,
      "base": 11,
      "reaction": 0.9,
      "sound": "sounds/pirate-slash.mp3"
    },
    "pounce": {
      "name": "跳幫",
      "ap": 2,
      "length": 240,
      "width": 60,
      "base": 13,
      "reaction": 1,
      "cooldown": 2,
      "sound": "sounds/wolf-pounce.mp3"
    },
    "flank": 0.8,
    "sounds": {
      "move": "sounds/slime-move.mp3"
    }
  },
  "ghostActor": {
    "name": "幽靈扮演者",
    "ai": "wolf",
    "lowIntel": true,
    "hp": 40,
    "atk": 12,
    "df": 2,
    "spd": 9,
    "ap": 3,
    "moveCost": 1,
    "r": 30,
    "// r": "暫定",
    "bite": {
      "name": "「哇！」",
      "ap": 1,
      "length": 90,
      "width": 80,
      "base": 10,
      "reaction": 0.9,
      "sound": "sounds/ilshu-demon.mp3"
    },
    "pounce": {
      "name": "飄過來",
      "ap": 2,
      "length": 260,
      "width": 70,
      "base": 12,
      "reaction": 1,
      "cooldown": 2,
      "sound": "sounds/wolf-move.mp3"
    },
    "flank": 0.9,
    "sounds": {
      "move": "sounds/slime-move.mp3"
    }
  },
  "werewolfActor": {
    "name": "狼人扮演者",
    "ai": "wolf",
    "lowIntel": true,
    "color": "#7a5a3a",
    "hp": 46,
    "atk": 13,
    "df": 2,
    "spd": 10,
    "ap": 3,
    "moveCost": 1,
    "r": 30,
    "// r": "暫定",
    "bite": {
      "name": "對著臉嚎叫",
      "ap": 1,
      "length": 95,
      "width": 80,
      "base": 11,
      "reaction": 0.9,
      "sound": "sounds/wolf-howl-short.mp3",
      "words": [
        "嗷嗚——！"
      ]
    },
    "pounce": {
      "name": "四腳著地撲過來",
      "ap": 2,
      "length": 270,
      "width": 70,
      "base": 13,
      "reaction": 1,
      "cooldown": 2,
      "sound": "sounds/wolf-pounce.mp3"
    },
    "flank": 0.9,
    "sounds": {
      "move": "sounds/wolf-move.mp3"
    }
  },
  "mummyActor": {
    "name": "木乃伊扮演者",
    "ai": "wolf",
    "lowIntel": true,
    "color": "#b89a5a",
    "hp": 56,
    "atk": 12,
    "df": 3,
    "spd": 6,
    "ap": 3,
    "moveCost": 1,
    "r": 30,
    "bite": {
      "name": "繃帶甩過來",
      "ap": 1,
      "length": 120,
      "width": 70,
      "base": 11,
      "reaction": 1,
      "sound": "sounds/ilshu-slash.mp3",
      "words": [
        "還——給——我——"
      ]
    },
    "pounce": {
      "name": "拖著腳逼近",
      "ap": 2,
      "length": 190,
      "width": 80,
      "base": 12,
      "reaction": 1.2,
      "cooldown": 2,
      "sound": "sounds/slime-move.mp3"
    },
    "flank": 0.6,
    "sounds": {
      "move": "sounds/slime-move.mp3"
    }
  },
  "zombieActor": {
    "name": "喪屍住戶",
    "ai": "wolf",
    "lowIntel": true,
    "color": "#5a8a4a",
    "hp": 40,
    "atk": 12,
    "df": 2,
    "spd": 6,
    "ap": 3,
    "moveCost": 1,
    "r": 28,
    "bite": {
      "name": "「蛋糕……」",
      "ap": 1,
      "length": 90,
      "width": 80,
      "base": 10,
      "reaction": 1,
      "sound": "sounds/wolf-bite.mp3",
      "words": [
        "蛋——糕——"
      ]
    },
    "pounce": {
      "name": "撲向蛋糕",
      "ap": 2,
      "length": 200,
      "width": 80,
      "base": 12,
      "reaction": 1.2,
      "cooldown": 3,
      "sound": "sounds/wolf-pounce.mp3"
    },
    "flank": 1.1,
    "sounds": {
      "move": "sounds/slime-move.mp3"
    }
  },
  "bat": {
    "name": "蝙蝠眷屬",
    "ai": "wolf",
    "lowIntel": true,
    "color": "#4a3a5a",
    "hp": 16,
    "atk": 9,
    "df": 1,
    "spd": 12,
    "ap": 3,
    "moveCost": 1,
    "r": 20,
    "bite": {
      "name": "吱吱亂叫",
      "ap": 1,
      "length": 80,
      "width": 60,
      "base": 7,
      "reaction": 0.8,
      "sound": "sounds/wolf-bite.mp3",
      "words": [
        "吱！"
      ]
    },
    "pounce": {
      "name": "俯衝",
      "ap": 2,
      "length": 260,
      "width": 50,
      "base": 9,
      "reaction": 0.9,
      "cooldown": 2,
      "sound": "sounds/wolf-pounce.mp3"
    },
    "flank": 1.2,
    "sounds": {
      "move": "sounds/wolf-move.mp3"
    }
  },
  "vampire": {
    "name": "吸血伯爵",
    "ai": "captain",
    "bigBar": true,
    "color": "#8a1a2a",
    "hp": 200,
    "atk": 16,
    "df": 5,
    "spd": 9,
    "ap": 4,
    "moveCost": 1,
    "r": 32,
    "// r": "暫定（C 級）",
    "sweep": {
      "name": "披風一甩",
      "ap": 2,
      "radius": 135,
      "base": 14,
      "reaction": 1,
      "cooldown": 1,
      "sound": "sounds/ilshu-slash-strong.mp3",
      "words": [
        "跪下吧！"
      ]
    },
    "shot": {
      "name": "放出蝙蝠群",
      "ranged": true,
      "ap": 2,
      "length": 600,
      "width": 46,
      "base": 13,
      "reaction": 1,
      "cooldown": 1,
      "sound": "sounds/wolf-pounce.mp3",
      "words": [
        "吾乃夜之伯爵！",
        "陽光？不存在的！"
      ]
    },
    "call": {
      "kind": "bat",
      "ap": 2,
      "every": 3,
      "max": 2,
      "line": "飛吧，我的孩子們！"
    },
    "sounds": {
      "move": "sounds/wolf-move.mp3"
    }
  },
  "samuraiArmor": {
    "name": "武士盔甲",
    "ai": "samurai",
    "bigBar": true,
    "color": "#3a3a48",
    "hp": 120,
    "atk": 15,
    "df": 7,
    "spd": 7,
    "ap": 4,
    "moveCost": 1,
    "r": 32,
    "// r": "暫定：黑馬選手，盔甲很硬、動作慢",
    "bite": {
      "name": "斬",
      "ap": 1,
      "length": 110,
      "width": 70,
      "base": 11,
      "reaction": 0.9,
      "sound": "sounds/ilshu-slash.mp3"
    },
    "spin": {
      "name": "迴旋斬",
      "ap": 2,
      "radius": 135,
      "base": 13,
      "reaction": 1.1,
      "cooldown": 1,
      "sound": "sounds/alpha-spin.mp3",
      "words": [
        "喝！"
      ]
    },
    "rend": {
      "name": "居合・一閃",
      "ap": 2,
      "length": 380,
      "width": 46,
      "base": 15,
      "reaction": 1,
      "cooldown": 2,
      "sound": "sounds/ilshu-slash-strong.mp3",
      "words": [
        "一閃。"
      ]
    },
    "stance": {
      "name": "收刀呼氣",
      "ap": 1,
      "every": 3,
      "range": 520,
      "sound": "sounds/firsler-smoke.mp3"
    },
    "counter": {
      "name": "鬼一文字",
      "length": 760,
      "width": 300,
      "base": 24,
      "reaction": 0.55,
      "sound": "sounds/ilshu-slash-strong.mp3"
    },
    "sounds": {
      "move": "sounds/robot-move.mp3"
    }
  },
  "greatWhite": {
    "name": "大白鯊",
    "ai": "shark",
    "bigBar": true,
    "color": "#5a7a98",
    "hp": 130,
    "atk": 16,
    "df": 3,
    "spd": 11,
    "ap": 4,
    "moveCost": 1,
    "r": 36,
    "// r": "暫定：熱門選手，又快又兇",
    "bite": {
      "name": "大口一咬",
      "ap": 1,
      "length": 110,
      "width": 90,
      "base": 12,
      "reaction": 0.9,
      "sound": "sounds/wolf-bite.mp3",
      "words": [
        "噹噹——噹噹——"
      ]
    },
    "spin": {
      "name": "甩尾",
      "ap": 2,
      "radius": 140,
      "base": 12,
      "reaction": 1,
      "cooldown": 1,
      "sound": "sounds/alpha-spin.mp3"
    },
    "rend": {
      "name": "破地衝出",
      "ap": 2,
      "length": 460,
      "width": 90,
      "base": 15,
      "reaction": 1.1,
      "cooldown": 2,
      "sound": "sounds/alpha-rend.mp3",
      "words": [
        "噹噹噹噹！"
      ]
    },
    "dive": {
      "name": "深海狂潛",
      "ap": 2,
      "every": 3,
      "radius": 120,
      "base": 18,
      "sound": "sounds/slime-slam.mp3"
    },
    "sounds": {
      "move": "sounds/slime-move.mp3"
    }
  },
  "reaper": {
    "name": "死神",
    "ai": "reaper",
    "bigBar": true,
    "color": "#9a4aa0",
    "hp": 170,
    "atk": 16,
    "df": 4,
    "spd": 9,
    "ap": 4,
    "moveCost": 1,
    "r": 36,
    "// r": "暫定：衛冕選手",
    "sweep": {
      "name": "揮動鐮刀",
      "ap": 2,
      "radius": 150,
      "base": 14,
      "reaction": 1.1,
      "cooldown": 1,
      "sound": "sounds/ilshu-slash-strong.mp3"
    },
    "shot": {
      "name": "地獄火",
      "ap": 2,
      "length": 620,
      "width": 44,
      "base": 13,
      "reaction": 1,
      "cooldown": 1,
      "sound": "sounds/firsler-burst.mp3"
    },
    "mark": {
      "name": "你是下一個！",
      "ap": 1,
      "every": 3,
      "last": 3,
      "sound": "sounds/ilshu-demon.mp3"
    },
    "ult": {
      "name": "你的靈魂歸我所有！",
      "warn": "哈哈哈哈哈哈！墮入地獄吧！！",
      "count": 12,
      "radius": 85,
      "base": 14,
      "reaction": 1.3,
      "sound": "sounds/ilshu-demon.mp3"
    },
    "call": {
      "kind": "ghostActor",
      "ap": 2,
      "every": 3,
      "max": 2,
      "line": "來吧，迷途的亡魂。"
    },
    "sounds": {
      "move": "sounds/wolf-move.mp3"
    }
  },
  "selfBlame": {
    "name": "自責",
    "ai": "gunner",
    "color": "#6a5a8a",
    "hp": 34,
    "atk": 12,
    "df": 2,
    "spd": 7,
    "ap": 3,
    "moveCost": 1,
    "r": 28,
    "keep": 190,
    "// keep": "暫定",
    "shot": {
      "name": "喃喃自語",
      "ranged": true,
      "ap": 2,
      "length": 520,
      "width": 34,
      "base": 11,
      "reaction": 1.1,
      "sound": "sounds/ilshu-demon.mp3",
      "words": [
        "都是我的錯",
        "我不夠好",
        "又搞砸了",
        "對不起"
      ]
    },
    "sounds": {
      "move": "sounds/slime-move.mp3"
    }
  },
  "regret": {
    "name": "悔恨",
    "ai": "wolf",
    "color": "#8a2a3a",
    "hp": 48,
    "atk": 15,
    "df": 3,
    "spd": 7,
    "ap": 3,
    "moveCost": 1,
    "r": 32,
    "bite": {
      "name": "沉重的嘆息",
      "ap": 1,
      "length": 100,
      "width": 90,
      "base": 13,
      "reaction": 1,
      "sound": "sounds/slime-ram.mp3",
      "words": [
        "要是那時候……",
        "為什麼沒說出口"
      ]
    },
    "pounce": {
      "name": "壓上來",
      "ap": 2,
      "length": 230,
      "width": 84,
      "base": 14,
      "reaction": 1.1,
      "cooldown": 2,
      "sound": "sounds/slime-slam.mp3",
      "words": [
        "早知道就……"
      ]
    },
    "flank": 0.7,
    "sounds": {
      "move": "sounds/slime-move.mp3"
    }
  },
  "longing": {
    "name": "思念",
    "ai": "gunner",
    "color": "#3a6ab0",
    "hp": 30,
    "atk": 12,
    "df": 2,
    "spd": 8,
    "ap": 3,
    "moveCost": 1,
    "r": 26,
    "keep": 260,
    "shot": {
      "name": "寄不出去的話",
      "ranged": true,
      "ap": 2,
      "length": 660,
      "width": 26,
      "base": 11,
      "reaction": 1,
      "sound": "sounds/guan-chime.mp3",
      "words": [
        "好想你",
        "你過得好嗎",
        "再見一面就好"
      ]
    },
    "sounds": {
      "move": "sounds/slime-move.mp3"
    }
  },
  "joy": {
    "name": "快樂",
    "ai": "wolf",
    "color": "#d9a01a",
    "hp": 28,
    "atk": 9,
    "df": 1,
    "spd": 11,
    "ap": 3,
    "moveCost": 1,
    "r": 24,
    "bite": {
      "name": "笑聲",
      "ap": 1,
      "length": 90,
      "width": 70,
      "base": 8,
      "reaction": 0.9,
      "sound": "sounds/slime-ram.mp3",
      "words": [
        "哈哈哈！"
      ]
    },
    "pounce": {
      "name": "蹦過來",
      "ap": 2,
      "length": 260,
      "width": 60,
      "base": 9,
      "reaction": 1,
      "cooldown": 2,
      "sound": "sounds/slime-slam.mp3",
      "words": [
        "好開心！",
        "今天真好！"
      ]
    },
    "flank": 1.2,
    "sounds": {
      "move": "sounds/slime-move.mp3"
    }
  },
  "regretBig": {
    "name": "信裡的悔恨",
    "ai": "captain",
    "bigBar": true,
    "color": "#8a2a3a",
    "hp": 210,
    "atk": 16,
    "df": 4,
    "spd": 8,
    "ap": 4,
    "moveCost": 1,
    "r": 44,
    "// r": "暫定（C 級 Boss）",
    "sweep": {
      "name": "後悔的漩渦",
      "ap": 2,
      "radius": 150,
      "base": 14,
      "reaction": 1.1,
      "cooldown": 1,
      "sound": "sounds/slime-slam.mp3",
      "words": [
        "對不起"
      ]
    },
    "shot": {
      "name": "沒說出口的話",
      "ranged": true,
      "ap": 2,
      "length": 620,
      "width": 44,
      "base": 13,
      "reaction": 1,
      "cooldown": 1,
      "sound": "sounds/ilshu-demon.mp3",
      "words": [
        "我不該那樣說",
        "原諒我",
        "那天我錯了"
      ]
    },
    "call": {
      "kind": "selfBlame",
      "ap": 2,
      "every": 3,
      "max": 2,
      "line": "……都是我的錯。"
    },
    "sounds": {
      "move": "sounds/slime-move.mp3"
    }
  },
  "longingBig": {
    "name": "堆積的思念",
    "ai": "captain",
    "bigBar": true,
    "color": "#3a6ab0",
    "hp": 190,
    "atk": 15,
    "df": 4,
    "spd": 8,
    "ap": 4,
    "moveCost": 1,
    "r": 44,
    "sweep": {
      "name": "沉積的回憶",
      "ap": 2,
      "radius": 150,
      "base": 13,
      "reaction": 1.1,
      "cooldown": 1,
      "sound": "sounds/slime-slam.mp3",
      "words": [
        "還記得嗎"
      ]
    },
    "shot": {
      "name": "寄不到的信",
      "ranged": true,
      "ap": 2,
      "length": 660,
      "width": 40,
      "base": 13,
      "reaction": 1,
      "cooldown": 1,
      "sound": "sounds/guan-chime.mp3",
      "words": [
        "收件人不詳",
        "查無此人",
        "請轉交給……"
      ]
    },
    "call": {
      "kind": "longing",
      "ap": 2,
      "every": 3,
      "max": 2,
      "line": "還有好多話沒說。"
    },
    "sounds": {
      "move": "sounds/slime-move.mp3"
    }
  },
  "pirateGunner": {
    "name": "海盜火槍手",
    "ai": "gunner",
    "hp": 35,
    "atk": 14,
    "df": 2,
    "spd": 8,
    "ap": 3,
    "moveCost": 1,
    "// moveCost": "暫定",
    "shot": {
      "name": "開火",
      "ranged": true,
      "ap": 2,
      "length": 620,
      "width": 30,
      "base": 12,
      "reaction": 1.1,
      "sound": "sounds/pirate-gun.mp3"
    },
    "keep": 200,
    "// keep": "太近就往後退",
    "sounds": {
      "move": "sounds/slime-move.mp3"
    }
  },
  "pirateCaptain": {
    "name": "海盜船長・黑鰭",
    "ai": "captain",
    "bigBar": true,
    "hp": 260,
    "atk": 18,
    "df": 6,
    "spd": 10,
    "ap": 4,
    "moveCost": 1,
    "r": 30,
    "// r": "暫定（C 級：單人 Lv 1～10）",
    "sweep": {
      "ap": 2,
      "radius": 130,
      "base": 14,
      "reaction": 1,
      "cooldown": 1,
      "sound": "sounds/ilshu-slash-strong.mp3"
    },
    "shot": {
      "ranged": true,
      "ap": 2,
      "length": 620,
      "width": 34,
      "base": 15,
      "reaction": 1,
      "cooldown": 1,
      "sound": "sounds/pirate-gun.mp3"
    },
    "call": {
      "ap": 2,
      "every": 3,
      "max": 2
    },
    "sounds": {
      "move": "sounds/slime-move.mp3"
    }
  },
  "jelly": {
    "name": "變異發泡水母",
    "ai": "jelly",
    "bigBar": true,
    "hp": 240,
    "atk": 16,
    "df": 2,
    "spd": 8,
    "ap": 4,
    "r": 40,
    "// r": "暫定",
    "shellDf": 40,
    "// shellDf": "硬殼的防禦",
    "foam": {
      "ap": 2,
      "count": 3,
      "radius": 70,
      "base": 12,
      "reaction": 1.1,
      "spread": 140
    },
    "burst": {
      "ap": 4,
      "count": 8,
      "radius": 72,
      "base": 13,
      "reaction": 1.4,
      "every": 3
    },
    "sounds": {
      "slam": "sounds/slime-slam.mp3",
      "move": "sounds/slime-move.mp3"
    }
  },
  "wolf": {
    "name": "魔狼",
    "ai": "wolf",
    "lowIntel": true,
    "hp": 50,
    "atk": 15,
    "df": 2,
    "spd": 9,
    "ap": 3,
    "// ap": "暫定",
    "moveCost": 1,
    "bite": {
      "ap": 1,
      "length": 90,
      "width": 60,
      "base": 12,
      "reaction": 0.8,
      "sound": "sounds/wolf-bite.mp3"
    },
    "pounce": {
      "ap": 2,
      "length": 280,
      "width": 64,
      "base": 16,
      "reaction": 1,
      "cooldown": 2,
      "sound": "sounds/wolf-pounce.mp3"
    },
    "flank": 0.9,
    "// flank": "成群行動：多隻時從不同方向包抄（弧度）",
    "sounds": {
      "move": "sounds/wolf-move.mp3"
    },
    "drops": [
      {
        "item": "wolfFang",
        "chance": 0.5
      },
      {
        "item": "wolfMeat",
        "chance": 0.65
      }
    ]
  },
  "alphaWolf": {
    "name": "異變魔狼領頭",
    "ai": "alphaWolf",
    "bigBar": true,
    "hp": 300,
    "atk": 18,
    "df": 5,
    "spd": 10,
    "ap": 4,
    "// ap": "暫定",
    "moveCost": 1,
    "r": 42,
    "bite": {
      "ap": 1,
      "length": 110,
      "width": 76,
      "base": 12,
      "reaction": 0.9,
      "sound": "sounds/wolf-bite.mp3"
    },
    "spin": {
      "ap": 2,
      "radius": 160,
      "base": 16,
      "reaction": 1.1,
      "cooldown": 1,
      "sound": "sounds/alpha-spin.mp3"
    },
    "rend": {
      "ap": 2,
      "length": 360,
      "width": 96,
      "base": 18,
      "reaction": 1.1,
      "cooldown": 2,
      "sound": "sounds/alpha-rend.mp3"
    },
    "howl": {
      "ap": 2,
      "every": 4,
      "max": 2,
      "sound": "sounds/wolf-howl.mp3"
    },
    "sounds": {
      "move": "sounds/wolf-move.mp3"
    },
    "drops": [
      {
        "item": "wolfFang",
        "chance": 1,
        "n": 3
      },
      {
        "item": "wolfMeat",
        "chance": 1,
        "n": 2
      }
    ]
  },
  "matrixBoss": {
    "name": "古代遺跡的殲滅矩陣",
    "ai": "matrixBoss",
    "boss": true,
    "hp": 200,
    "atk": 35,
    "df": 10,
    "spd": 10,
    "ap": 13,
    "moveCost": 1,
    "// moveCost": "整體移動一次的行動點（移動半徑 = 速度 × 13）",
    "reserveAp": 4,
    "// reserveAp": "每回合保留給閃避的行動點（在玩家回合閃避一次花 2 點）",
    "dodge": {
      "near": 60,
      "far": 450,
      "minChance": 0.1,
      "maxChance": 0.7,
      "fatigue": 0.6,
      "minSharp": 0.3,
      "maxSharp": 0.8
    },
    "preferDist": 210,
    "// preferDist": "想跟玩家保持的距離（核心中心到玩家）",
    "r": 52,
    "// r": "核心大小",
    "armLength": 205,
    "// armLength": "觸手長度（核心到矩陣）",
    "parts": [
      {
        "name": "左上矩陣",
        "angle": -155
      },
      {
        "name": "右上矩陣",
        "angle": -25
      },
      {
        "name": "下方矩陣",
        "angle": 90
      }
    ],
    "part": {
      "kind": "matrixNode",
      "name": "能量矩陣",
      "hp": 85,
      "atk": 35,
      "df": 10,
      "spd": 0,
      "ap": 0,
      "r": 28
    },
    "coreMult": [
      0,
      0.5,
      1,
      1.5
    ],
    "// coreMult": "核心立場：破壞 0 / 1 / 2 / 3 個矩陣時，核心受到的傷害倍率",
    "reaction": 1,
    "// reaction": "有預告的攻擊（觸手、電流、激光）倒數秒數",
    "bullet": {
      "speed": 260,
      "r": 6
    },
    "swipe": {
      "ap": 1,
      "half": 40,
      "extra": 15,
      "base": 8,
      "weight": 3,
      "knockback": 90
    },
    "electric": {
      "ap": 1,
      "radius": 115,
      "base": 7,
      "weight": 3,
      "apDrain": 1
    },
    "shot": {
      "ap": 1,
      "waves": [
        1,
        2,
        1,
        2
      ],
      "spread": 12,
      "interval": 0.2,
      "base": 4,
      "weight": 3
    },
    "laser": {
      "ap": 2,
      "width": 70,
      "base": 12,
      "weight": 2
    },
    "ring": {
      "ap": 2,
      "count": 12,
      "base": 4,
      "weight": 2
    },
    "ult": {
      "ap": 3,
      "firstRound": 3,
      "every": 3,
      "count": 12,
      "waves": [
        1,
        2,
        1,
        2
      ],
      "spread": 12,
      "interval": 0.22,
      "base": 4
    },
    "sounds": {
      "tentacle": "sounds/boss-tentacle.mp3",
      "electric": "sounds/boss-electric.mp3",
      "bullet": "sounds/boss-bullet.mp3",
      "laser": "sounds/boss-laser.mp3"
    }
  },
  "passion": {
    "name": "受難之日",
    "name2": "褻瀆者的受難之日",
    "ai": "passion",
    "boss": true,
    "bigBar": true,
    "hp": 3200,
    "atk": 60,
    "df": 14,
    "spd": 14,
    "ap": 7,
    "// ap": "暫定",
    "r": 46,
    "moveCost": 1,
    "// moveCost": "第二階段才會移動（移動半徑 = 速度 × 13）",
    "reserveAp": 2,
    "// reserveAp": "第一階段：留給「搶先出手」；第二階段：留給閃避",
    "phase2At": 0.55,
    "// phase2At": "生命剩 55%（扣掉 45%）時變身",
    "reaction": 1.1,
    "// reaction": "有預告的攻擊倒數秒數",
    "preemptChance": 0.35,
    "// preemptChance": "第一階段：玩家回合靠近時，花雙倍行動點搶先揮劍的機率（每個玩家回合最多一次）",
    "dodge": {
      "near": 60,
      "far": 450,
      "minChance": 0.1,
      "maxChance": 0.6,
      "fatigue": 0.6,
      "minSharp": 0.4,
      "maxSharp": 0.85
    },
    "preferDist": 260,
    "// preferDist": "第二階段想跟玩家保持的距離",
    "slash": {
      "ap": 1,
      "length": 560,
      "width": 300,
      "base": 40,
      "weight": 3
    },
    "judgment": {
      "ap": 1,
      "width": 34,
      "base": 30,
      "weight": 3,
      "shots2": 3,
      "interval2": 0.45,
      "reaction2": 0.8
    },
    "redemption": {
      "ap": 2,
      "first": 70,
      "band": 56,
      "gap": 92,
      "base": 36,
      "heal": 30,
      "weight": 2,
      "cooldown": 2
    },
    "suffering": {
      "ap": 1,
      "radius": 290,
      "base": 22,
      "count": 2,
      "count2": 3,
      "gapMin": 0.4,
      "gapMax": 0.7,
      "weight": 2
    },
    "curse": {
      "ap": 2,
      "hpCost": 0.02
    },
    "minionLoss": {
      "cultist": 0.03,
      "pope": 0.1
    },
    "ult": {
      "ap": 3,
      "every": 5,
      "count": 13,
      "radius": 78,
      "base": 30,
      "interval": 0.28,
      "reaction": 1.1,
      "aimEvery": 3
    },
    "xpNote": "建議 Lv 40",
    "sounds": {
      "slash": "sounds/ilshu-slash-strong.mp3",
      "laser": "sounds/boss-laser.mp3",
      "bell": "sounds/passion-bell.mp3"
    }
  },
  "cultist": {
    "name": "復甦的混亂教徒",
    "ai": "cultist",
    "minion": "cultist",
    "lowIntel": true,
    "// lowIntel": "低智力：會被召喚物吸引",
    "hp": 130,
    "atk": 48,
    "df": 10,
    "spd": 10,
    "ap": 2,
    "// ap": "暫定",
    "moveCost": 1,
    "swing": {
      "ap": 1,
      "radius": 100,
      "half": 55,
      "base": 18,
      "reaction": 0.9
    },
    "buffPer": 0.3,
    "buffMax": 3,
    "// buffMax": "被教皇的圓環碰到：傷害 +30%（最多 3 層）",
    "sounds": {
      "swing": "sounds/boss-tentacle.mp3"
    }
  },
  "pope": {
    "name": "復甦的混亂教皇",
    "ai": "pope",
    "minion": "pope",
    "hp": 220,
    "atk": 44,
    "df": 12,
    "spd": 8,
    "ap": 3,
    "// ap": "暫定",
    "moveCost": 1,
    "ring": {
      "ap": 1,
      "radius": 230,
      "base": 20,
      "reaction": 1
    },
    "cage": {
      "ap": 2,
      "size": 200,
      "hits": 5,
      "base": 20,
      "reaction": 1.4
    },
    "keepDist": 240,
    "sounds": {
      "bell": "sounds/passion-bell.mp3"
    }
  },
  "holyCage": {
    "name": "聖牢籠",
    "ai": "cage",
    "hp": 5,
    "atk": 44,
    "df": 0,
    "spd": 0,
    "ap": 0
  }
});

// 文字彈幕（使用者 12/29）：「噴出來的文字」和「字當子彈」比較適合午夜郵局的情緒、事務所的怨恨（還有囍・骨、致命賭局），不要普及到別的敵人
//   fx＝攻擊時把台詞化成文字噴出去（其他敵人的台詞只寫進戰鬥紀錄）；bullets＝攻擊結束後，把那句話的字一個一個當子彈射出去
RPG.Data.add("wordFx", {
  "fx": ["selfBlame", "regret", "longing", "joy", "regretBig", "longingBig", "anxiety", "finalNotice", "grudgeSpirit", "xiBone"],
  "bullets": ["selfBlame", "regret", "longing", "joy", "regretBig", "longingBig", "anxiety", "finalNotice"],
  "// bullet": "字彈的速度、大小、傷害（＝那一招 base 的幾成）、最多幾個字",
  "bullet": { "speed": 250, "r": 13, "dmg": 0.35, "max": 6, "spread": 0.16 }
});
