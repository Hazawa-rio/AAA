/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/characters.js": "20261228214233" });
// 適格者的資料與數值：簡介、基礎數值（stats）、成長（growth）、技能的名字、說明、數值（傷害 base、範圍、冷卻…）、被動、強化樹的說明、測試數值面板（tune）。
// 一個角色一份：RPG.Data.add("char.<角色 id>", { ... })。程式（js/characters/<id>.js）裡只剩函式。
// 一整個 JSON：只改引號裡的字、數字；「// 開頭的 key」是原本寫在程式旁邊的說明，不會放進遊戲。機制在 js/data.js。
RPG.Data.add("char.bastian", {
  "id": "bastian",
  "name": "巴斯提安",
  "letter": "巴",
  "color": "#9a6a2a",
  "role": "近戰・塔盾",
  "gacha": true,
  "profile": "一座已經不存在的城的守門人。城早就陷落了，他卻還背著那面比門板還寬的塔盾到處走，說只要盾還在，門就還在。話很少，習慣站在所有人的前面。",
  "desc": "背著塔盾的守門人。正面挨打只受六成傷害，擋下來的傷害累積成壓力；舉盾衝鋒撞開敵人、把盾插在地上轉身面對危險，最後把累積的壓力一口氣砸回去。",
  "labels": {
    "role": [
      "坦克",
      "近戰"
    ],
    "range": "近戰",
    "dmg": [
      "物理"
    ]
  },
  "style": {
    "role": "近戰・塔盾（壓力）",
    "text": "正面挨打只受六成傷害的守門人，擋下來的傷害會累積成「壓力」。盾擊和破城衝鋒把敵人推開、撞開；立盾讓他轉身面對危險、獲得護盾。壓力夠多時，「城門崩落」把盾砸向地面，把挨過的打一次奉還給身邊所有敵人。往後退會把背露出來。"
  },
  "stats": {
    "hp": 118,
    "mp": 40,
    "atk": 14,
    "df": 7,
    "spd": 9,
    "ap": 6
  },
  "growth": {
    "hp": 5,
    "mp": 1,
    "atk": 0.8,
    "df": 0.5,
    "spd": 0.08
  },
  "mpRegen": 0,
  "field": {
    "basicRange": 120,
    "q": {
      "name": "舉盾衝刺",
      "type": "jet",
      "cd": 20,
      "dist": 160,
      "desc": "舉起塔盾往前衝一小段距離（可以跨過矮牆）"
    }
  },
  "basic": "bash",
  "// basic": "個性台詞（使用者提供；lines 是空的就不會說話） 戰鬥台詞（barks）在 js/data/lines.js 的 battle（js/lines.js 會放回這裡）",
  "ultimate": "gatefall",
  "hud": {
    "left": "charge",
    "center": "gatefall",
    "right": "brace"
  },
  "passive": {
    "name": "不退之門",
    "desc": "面向的正前方（左右各 60°）受到的傷害 ×0.65，擋下來的傷害累積成「壓力」（上限 60）。面向＝最後一次移動或出招的方向。立盾的時候正面 ×0.4",
    "half": 60,
    "mult": 0.65,
    "braceMult": 0.4,
    "cap": 60
  },
  "upgrades": {
    "q": {
      "skill": "charge",
      "tiers": [
        [
          {
            "id": "ram",
            "name": "破城槌",
            "desc": "破城衝鋒的距離 ×1.4"
          },
          {
            "id": "bulldoze",
            "name": "推土前進",
            "desc": "破城衝鋒撞到敵人後不停下，推著它一起衝到底（Boss 除外）"
          }
        ],
        [
          {
            "id": "daze",
            "name": "震懾",
            "desc": "被破城衝鋒撞到的敵人破防 1 回合（防禦 ×0.6）"
          },
          {
            "id": "momentum",
            "name": "趁勢",
            "desc": "破城衝鋒撞到敵人時，退還 1 行動點"
          }
        ]
      ]
    },
    "e": {
      "skill": "brace",
      "tiers": [
        [
          {
            "id": "plate",
            "name": "重甲",
            "desc": "立盾給的護盾 ×1.5"
          },
          {
            "id": "spikes",
            "name": "盾面倒刺",
            "desc": "立盾中，從正面打中自己的敵人受到反刺傷害"
          }
        ],
        [
          {
            "id": "allround",
            "name": "全向警戒",
            "desc": "立盾中，所有方向都算正面"
          },
          {
            "id": "rampart",
            "name": "穩如城牆",
            "desc": "立盾時解除 1 個負面狀態，並獲得 8 點壓力"
          }
        ]
      ]
    },
    "w": {
      "skill": "gatefall",
      "tiers": [
        [
          {
            "id": "gate",
            "name": "我即城門",
            "desc": "城門崩落時，在面前立起一道血量很高的單向掩體（3 回合）：從正面來的衝刺、投射物、移動和攻擊都會被擋下；從後方發動的技能可以穿過"
          },
          {
            "id": "ridge",
            "name": "城牆塌陷",
            "desc": "城門崩落時砸出一道突出地面的鋒利岩脊，一路刺向全場攻擊力最高的敵人，路上的敵人也會被刺到"
          }
        ]
      ]
    }
  },
  "tune": [
    [
      "不退之門 正面倍率",
      "passive",
      "mult",
      0.1,
      1,
      0.05
    ],
    [
      "不退之門 立盾倍率",
      "passive",
      "braceMult",
      0.1,
      1,
      0.05
    ],
    [
      "不退之門 正面角度（單邊）",
      "passive",
      "half",
      20,
      180,
      5
    ],
    [
      "壓力上限",
      "passive",
      "cap",
      10,
      200,
      5
    ],
    [
      "盾擊 基礎",
      "bash",
      "base",
      0,
      40,
      1
    ],
    [
      "盾擊 推開距離",
      "bash",
      "push",
      0,
      200,
      5
    ],
    [
      "破城衝鋒 距離",
      "charge",
      "dist",
      80,
      500,
      10
    ],
    [
      "破城衝鋒 基礎",
      "charge",
      "base",
      0,
      40,
      1
    ],
    [
      "立盾 護盾（防禦倍數）",
      "brace",
      "dfScale",
      0,
      6,
      0.1
    ],
    [
      "城門崩落 基礎",
      "gatefall",
      "base",
      0,
      60,
      1
    ],
    [
      "城門崩落 壓力轉傷害",
      "gatefall",
      "perPressure",
      0,
      2,
      0.05
    ],
    [
      "城門崩落 半徑",
      "gatefall",
      "radius",
      60,
      400,
      10
    ]
  ],
  "skills": {
    "bash": {
      "name": "盾擊",
      "slot": "普攻",
      "key": "a",
      "tags": [
        "melee"
      ],
      "ap": 1,
      "length": 120,
      "width": 120,
      "base": 13,
      "push": 45,
      "desc": "用塔盾往前砸，打到前方短矩形裡的敵人，並把它們往後推"
    },
    "charge": {
      "name": "破城衝鋒",
      "slot": "Q",
      "key": "q",
      "tags": [
        "melee"
      ],
      "ap": 1,
      "cooldown": 2,
      "dist": 240,
      "base": 15,
      "knock": 90,
      "desc": "舉盾往指定方向衝，撞到第一個敵人就停下來，把它撞開（Boss 太重撞不動，只會受傷）"
    },
    "brace": {
      "name": "立盾",
      "slot": "E",
      "key": "e",
      "tags": [
        "shield"
      ],
      "ap": 1,
      "cooldown": 1,
      "dfScale": 2.2,
      "tauntR": 280,
      "// tauntR": "命路「大膽迎戰」：嘲諷前方扇形（半徑；角度同正面格擋）",
      "desc": "把塔盾插在指定的方向（轉身面向那裡），獲得護盾（防禦 × 2.2）；到下一回合之前，正面受到的傷害 ×0.4"
    },
    "gatefall": {
      "name": "城門崩落",
      "slot": "W",
      "key": "w",
      "ultimate": true,
      "tags": [
        "area",
        "melee"
      ],
      "ap": 2,
      "charge": 5,
      "base": 16,
      "perPressure": 0.55,
      "radius": 170,
      "knock": 70,
      "desc": "把塔盾高高舉起砸向地面，釋放所有壓力：身邊一圈的敵人受到傷害（基礎＋壓力 × 0.55）、被震開，下一回合少 1 行動點",
      "gateHp": 60,
      "// gateHp": "我即城門：面前立起一道單向掩體",
      "gateHpScale": 1.6,
      "gateTurns": 3,
      "gateHalf": 130,
      "ridgeSpeed": 650,
      "// ridgeSpeed": "城牆塌陷：岩脊刺向全場攻擊力最高的敵人",
      "ridgeWidth": 46,
      "ridgeMult": 0.7
    }
  }
});
RPG.Data.add("char.cangyou", {
  "id": "cangyou",
  "name": "蒼幽",
  "letter": "蒼",
  "color": "#1f3a8a",
  "role": "遠距離・召喚",
  "gacha": true,
  "drawScale": 0.8,
  "// drawScale": "方塊比較小",
  "bodyScale": 0.78,
  "// bodyScale": "判定也比較小：比較難被打中",
  "profile": "神秘的少年，似乎來自某個水族館，和幽靈一樣的魚兒作伴，明明是血氣方剛的年紀卻沒什麼精神氣色，但一些外在的刺激可以激活他的動力。",
  "desc": "和幽靈魚作伴的少年。丟出的泡泡打中會破裂、沒打中會留在場上；幽靈魚會吃掉泡泡、撞擊敵人，吃夠了會進化成墨魚、虎鯨。海馬先生每回合在身邊吐一圈泡泡。身體比較小，比較難被打中。",
  "labels": {
    "role": [
      "遠程"
    ],
    "range": "遠程",
    "dmg": [
      "魔力",
      "召喚物"
    ]
  },
  "style": {
    "role": "遠程・召喚（魔力）",
    "text": "和幽靈魚並肩作戰的少年。泡泡打中就破裂，打不中就留在場上，讓幽靈魚吃掉、一路進化成墨魚和虎鯨；海馬先生在自己或隊友身邊吐泡泡餵魚群。直接把泡泡射在魚身上能替牠補血，魚也會自然損耗。身體小、不容易被打中，但魚群被打散就得重新養。"
  },
  "stats": {
    "hp": 70,
    "mp": 110,
    "atk": 13,
    "df": 3,
    "spd": 12,
    "ap": 6
  },
  "growth": {
    "hp": 3,
    "mp": 3.5,
    "atk": 0.8,
    "df": 0.25,
    "spd": 0.1
  },
  "mpRegen": 0.25,
  "field": {
    "basicRange": 260,
    "q": {
      "name": "放小魚探路",
      "type": "lure",
      "lureSay": "帶著他們走吧...小魚兒...",
      "cd": 30,
      "range": 520,
      "speed": 170,
      "radius": 210,
      "follow": 420,
      "linger": 2.5,
      "desc": "朝指定方向放出一隻幽靈小魚。小魚附近的魔物會被吸引，跟著小魚走一段距離（之後一陣子不會追人）"
    }
  },
  "basic": "foam",
  "// basic": "個性台詞（使用者提供） 戰鬥台詞（barks）在 js/data/lines.js 的 battle（js/lines.js 會放回這裡）",
  "ultimate": "manta",
  "hud": {
    "left": "school",
    "center": "manta",
    "right": "seahorse"
  },
  "passive": {
    "name": "安慰劑",
    "desc": "泡泡被魚群吃掉時，自己回復少量生命（每顆 1）",
    "heal": 1
  },
  "upgrades": {
    "q": {
      "skill": "school",
      "tiers": [
        [
          {
            "id": "glutton",
            "name": "貪吃魚群",
            "desc": "進化需要的泡泡變少：10 顆變墨魚、20 顆變虎鯨"
          },
          {
            "id": "trio",
            "name": "第三條魚",
            "desc": "召喚魚群時多一隻幽靈魚（在身後）"
          }
        ],
        [
          {
            "id": "fangs",
            "name": "幽靈之牙",
            "desc": "魚群造成的傷害 ×1.3"
          },
          {
            "id": "sugar",
            "name": "糖衣安慰劑",
            "desc": "安慰劑：每顆泡泡回復 2 生命"
          }
        ]
      ]
    },
    "e": {
      "skill": "seahorse",
      "tiers": [
        [
          {
            "id": "thick",
            "name": "滿滿泡泡",
            "desc": "海馬先生每次多吐 2 顆泡泡"
          },
          {
            "id": "spit",
            "name": "療癒的泡泡",
            "desc": "海馬先生吐出的泡泡，我方碰到會破掉並回復 3 生命"
          }
        ],
        [
          {
            "id": "loyal",
            "name": "忠實的海馬",
            "desc": "海馬先生多待 2 回合"
          },
          {
            "id": "soothe",
            "name": "泡泡浴",
            "desc": "海馬先生吐護盾時，也回復 3 生命"
          }
        ]
      ]
    },
    "w": {
      "skill": "manta",
      "tiers": [
        [
          {
            "id": "parade",
            "name": "靜謐遊行",
            "desc": "蝠鱝夫人放出去以後會一直往前游（留下一串泡泡），方向跟著滑鼠轉。碰到幽靈魚，魚會加入遊行一起游，游的距離也變長；遊行的魚越多、階段越高（小魚 1、墨魚 1.6、虎鯨 2.4、滄龍 3.4），撞到敵人的傷害越高；可以繞回來連續撞同一個敵人（每 0.5 秒一次）"
          },
          {
            "id": "shelter",
            "name": "溫柔庇護",
            "desc": "照原本的放法丟出蝠鱝夫人；路上和落點附近的幽靈魚受到庇護，造成的傷害 ×1.5（2 回合）"
          }
        ]
      ]
    }
  },
  "tune": [
    [
      "每回合回復魔力（比例）",
      "char",
      "mpRegen",
      0,
      1,
      0.05
    ],
    [
      "安慰劑 每顆回復",
      "passive",
      "heal",
      0,
      10,
      1
    ],
    [
      "泡沫散射 距離",
      "foam",
      "range",
      100,
      500,
      10
    ],
    [
      "泡沫散射 每顆傷害",
      "foam",
      "base",
      1,
      20,
      1
    ],
    [
      "泡沫散射 泡泡數",
      "foam",
      "count",
      1,
      15,
      1
    ],
    [
      "召喚魚群 魔力",
      "school",
      "mp",
      0,
      80,
      1
    ],
    [
      "海馬先生 每次泡泡數",
      "seahorse",
      "bubbles",
      1,
      12,
      1
    ],
    [
      "海馬先生 泡泡回血",
      "seahorse",
      "touchHeal",
      0,
      30,
      1
    ],
    [
      "召喚物 自然損耗（最大生命比例）",
      "char",
      "fishDecay",
      0,
      0.3,
      0.01
    ],
    [
      "泡泡打在召喚物 回血比例",
      "char",
      "fishHeal",
      0,
      0.5,
      0.01
    ],
    [
      "蝠鱝夫人 撞擊傷害",
      "manta",
      "base",
      1,
      40,
      1
    ]
  ],
  "fishHeal": 0.1,
  "// fishHeal": "泡泡射到召喚物身上：回牠最大生命的 10%",
  "fishDecay": 0.05,
  "// fishDecay": "召喚物每個回合自然損耗最大生命的 5%（不會因此死掉，最低剩 1）",
  "orbitR": 70,
  "// orbitR": "海底巡迴：魚群排成一圈繞著蒼幽",
  "skills": {
    "foam": {
      "name": "泡沫散射",
      "slot": "普攻",
      "key": "a",
      "tags": [
        "projectile"
      ],
      "ap": 1,
      "range": 270,
      "halfDeg": 16,
      "count": 7,
      "base": 3,
      "jetBase": 5,
      "jetWidth": 26,
      "jetMp": 4,
      "jetNear": 160,
      "// jetNear": "命路「海底巡迴」：身邊每條魚多一道水柱，每條魚普攻多花 4 魔力",
      "desc": "朝前方細長扇形丟出 7 顆泡泡。泡泡打中敵人會破裂造成傷害，沒打中會留在場上（敵人走過會踩破；幽靈魚會吃掉）"
    },
    "school": {
      "name": "召喚魚群",
      "slot": "Q",
      "key": "q",
      "tags": [
        "summon"
      ],
      "ap": 1,
      "mp": 20,
      "cooldown": 2,
      "desc": "在左右兩邊各召喚一隻幽靈魚（召喚物，會被攻擊，被打死就要重養）。魚有自己的回合（排在蒼幽後面，小魚 2 行動點）：吃掉身邊的泡泡、找敵人撞過去；吃 15 顆進化成幽靈墨魚（3 行動點，遠距離噴墨麻痺），再吃 15 顆變成幽靈虎鯨（4 行動點，傷害更高，衝刺啃咬）。一回合只會進化一階。魚群沒有全滅時再用＝只補小魚補滿；魚群全員都在＝「魚群出擊」：每隻魚馬上做兩個動作"
    },
    "seahorse": {
      "name": "海馬先生",
      "slot": "E",
      "key": "e",
      "tags": [
        "summon",
        "bubble"
      ],
      "ap": 1,
      "mp": 25,
      "cooldown": 3,
      "range": 320,
      "bubbles": 4,
      "touchHeal": 3,
      "turns": 4,
      "desc": "丟出海馬先生，跟著自己（或點選範圍內的隊友），每次輪到蒼幽時在他周圍吐出一圈泡泡（4 顆，魚群的食物；持續 4 回合）"
    },
    "manta": {
      "name": "蝠鱝夫人",
      "slot": "W",
      "key": "w",
      "ultimate": true,
      "tags": [
        "summon",
        "projectile",
        "area"
      ],
      "paradeLen": 640,
      "paradePerFish": 220,
      "paradeGap": 0.5,
      "// paradeGap": "靜謐遊行：游的距離、每隻魚加多少、同一個敵人隔多久可以再撞一次（使用者 11/22：加長、可以連續撞）",
      "ap": 2,
      "mp": 35,
      "charge": 5,
      "range": 380,
      "width": 116,
      "base": 12,
      "spray": 12,
      "sprayLen": 160,
      "sprayBase": 3,
      "desc": "向前方丟出一隻大蝠鱝（寬 116），撞擊路上的敵人，飛到底時向周圍噴射 12 顆泡泡（打中破裂，沒打中留在場上）",
      "shelterMult": 1.5,
      "// shelterMult": "----- 溫柔庇護（使用者 11/22：改回原本的放法）：照一般的蝠鱝夫人丟出去；路上和落點附近的幽靈魚傷害提高 -----",
      "shelterTurns": 2
    }
  }
});
RPG.Data.add("char.firsler", {
  "id": "firsler",
  "name": "弗爾斯勒",
  "color": "#c2477a",
  "profile": "外型嬌小的少女，透過菸斗吐出特殊的煙霧並加以操縱，個性傲慢任性，態度相當輕蔑，似乎甚麼都看不起，擅長暗殺，喜歡在煙霧中戲耍對手。",
  "desc": "用煙霧配合弩箭的遠程角色。箭穿過煙霧會變強，累積行動後能把所有煙霧化成尖刺一次射出。",
  "labels": {
    "role": [
      "遠程",
      "控制"
    ],
    "range": "遠程",
    "dmg": [
      "物理",
      "範圍"
    ]
  },
  "style": {
    "role": "遠程・弩箭與煙霧",
    "text": "先放煙霧、再從遠處射箭的狙擊手。箭矢穿過煙霧會分裂或貫穿，煙霧裡的她也更難被打中；行動累積夠了，就把場上所有煙霧化成尖刺一口氣射出。擅長拉開距離、用煙霧控制戰場。"
  },
  "stats": {
    "hp": 75,
    "mp": 0,
    "atk": 16,
    "df": 5,
    "spd": 12,
    "ap": 6
  },
  "growth": {
    "hp": 3.5,
    "mp": 2,
    "atk": 0.9,
    "df": 0.3,
    "spd": 0.1
  },
  "field": {
    "basicRange": 300,
    "q": {
      "name": "射出箭矢",
      "type": "arrow",
      "sound": "sounds/firsler-load.mp3",
      "cd": 30,
      "range": 720,
      "speed": 900,
      "desc": "朝指定方向射出箭矢，射中遠處的魔物就以迎戰開始戰鬥（之後也能觸發機關）"
    }
  },
  "basic": "kick",
  "ultimate": "burst",
  "hud": {
    "left": "load",
    "center": "burst",
    "right": "smoke"
  },
  "passive": {
    "name": "隱於霧中",
    "desc": "站在煙霧團中時進入隱蔽狀態，受到攻擊時 50% 判定為打空",
    "chance": 0.5,
    "evadeText": "隱於霧中，攻擊打空了！",
    "evadeLabel": "隱蔽"
  },
  "upgrades": {
    "q": {
      "skill": "load",
      "tiers": [
        [
          {
            "id": "split",
            "name": "分裂箭矢",
            "desc": "箭矢穿過煙霧後，分裂成三支箭矢（每支都有煙霧加成）。同時命中同一個目標時合成一擊，每多中一支傷害再 +25%"
          },
          {
            "id": "pierce",
            "name": "穿雲之箭",
            "desc": "箭矢穿過煙霧後獲得穿透，路線上的敵人全部命中，傷害提高到 ×2（特效更華麗）"
          }
        ],
        [
          {
            "id": "guerrilla",
            "name": "游擊作戰",
            "desc": "射出箭矢後，下一個行動的速度 ×1.5（移動範圍變大）"
          },
          {
            "id": "snipe",
            "name": "遠處狙擊",
            "desc": "上膛後沒有移動就射箭時，射程 ×1.5"
          }
        ]
      ]
    },
    "e": {
      "skill": "smoke",
      "tiers": [
        [
          {
            "id": "mend",
            "name": "煙霾填補",
            "desc": "自己站在煙霧內行動時，每次行動回復少量生命"
          },
          {
            "id": "plague",
            "name": "慘白瘟疫",
            "desc": "敵人在煙霧內行動時，每次行動都會受到傷害"
          }
        ],
        [
          {
            "id": "plume",
            "name": "裊裊之煙",
            "desc": "煙霧團上限 +1"
          },
          {
            "id": "linger",
            "name": "餘煙不息",
            "desc": "煙霧持續回合 +1"
          }
        ]
      ]
    },
    "w": {
      "skill": "burst",
      "tiers": [
        [
          {
            "id": "dance",
            "name": "迷煙亂舞",
            "desc": "尖刺射程增加；撞到牆壁會反彈（沒有反彈預覽線），每次反彈多分裂出兩支不反彈的尖刺並延長射程，延長量逐次減少，最多反彈 3 次"
          },
          {
            "id": "finale",
            "name": "看老娘結束這一切",
            "desc": "所有尖刺飛到自己面前，依尖刺數量射出一發極為強力的穿透飛箭"
          }
        ]
      ]
    }
  },
  "tune": [
    ["快速射擊 每支傷害", "kick", "base", 1, 12, 1],
    ["快速射擊 支數", "kick", "shots", 1, 6, 1],
    ["快速射擊 射程", "kick", "range", 100, 600, 10],
    [
      "隱蔽 打空機率",
      "passive",
      "chance",
      0,
      1,
      0.05
    ],
    [
      "箭 射程",
      "load",
      "range",
      150,
      800,
      10
    ],
    [
      "上膛 冷卻（次行動）",
      "load",
      "cooldown",
      0,
      8,
      1
    ],
    [
      "分裂箭矢 分裂角度（°）",
      "load",
      "splitDeg",
      3,
      45,
      1
    ],
    [
      "分裂箭矢 每多中一支加成",
      "load",
      "splitStack",
      0,
      1,
      0.05
    ],
    [
      "穿雲之箭 傷害倍率",
      "load",
      "pierceMult",
      1,
      4,
      0.1
    ],
    [
      "游擊作戰 速度倍率",
      "load",
      "guerrillaMult",
      1,
      3,
      0.1
    ],
    [
      "遠處狙擊 射程倍率",
      "load",
      "snipeMult",
      1,
      3,
      0.1
    ],
    [
      "煙霧 施放距離",
      "smoke",
      "range",
      60,
      400,
      10
    ],
    [
      "煙霧 半徑",
      "smoke",
      "radius",
      20,
      140,
      5
    ],
    [
      "煙霾填補 每次回血",
      "smoke",
      "mendHeal",
      0,
      20,
      1
    ],
    [
      "慘白瘟疫 基礎傷害",
      "smoke",
      "plagueBase",
      1,
      30,
      1
    ],
    [
      "大招 行動點",
      "burst",
      "ap",
      0,
      6,
      1
    ],
    [
      "大招 尖刺寬度",
      "burst",
      "spikeWidth",
      4,
      60,
      2
    ],
    [
      "迷煙亂舞 延伸射程",
      "burst",
      "danceExtra",
      0,
      600,
      10
    ],
    [
      "看老娘 每根尖刺傷害",
      "burst",
      "finalePerSpike",
      1,
      60,
      1
    ]
  ],
  "// tune": "數值調整面板：[標籤, 技能 id 或 \"passive\", 欄位, 最小, 最大, 間距]",
  "skills": {
    "kick": {
      "name": "快速射擊",
      "// name": "使用者 12/28：普攻從踢腿改成快速射擊（改音效、射程）；技能代號沿用 kick",
      "slot": "普攻",
      "key": "a",
      "sound": "sounds/firsler-load.mp3",
      "rate": 1.45,
      "// rate": "音效加快（連射的手感）",
      "tags": [
        "projectile"
      ],
      "ap": 1,
      "base": 4,
      "shots": 3,
      "// shots": "一次連射幾支小箭（每支 base × 攻擊力%）",
      "gap": 0.09,
      "// gap": "每支之間隔幾秒",
      "spreadDeg": 5,
      "// spreadDeg": "左右散開的角度",
      "range": 300,
      "projectileSpeed": 1300,
      "desc": "朝一個方向快速連射 3 支小箭，每支造成 4 × 攻擊力% 傷害，射程 300；穿過煙霧的小箭 ×1.5。會被掩體擋住。點敵人直接射，按 A 可以朝任何方向射"
    },
    "load": {
      "name": "上膛",
      "slot": "Q",
      "key": "q",
      "sound": "sounds/firsler-load.mp3",
      "tags": [
        "projectile"
      ],
      "ap": 1,
      "base": 16,
      "range": 420,
      "smokeMult": 1.5,
      "projectileSpeed": 900,
      "// projectileSpeed": "箭的飛行速度（畫面與敵人反應時間用）",
      "cooldown": 2,
      "// cooldown": "暫定：射箭後的冷卻（行動次數）",
      "splitDeg": 15,
      "// splitDeg": "強化數值（暫定）",
      "pierceMult": 2,
      "guerrillaMult": 1.5,
      "snipeMult": 1.5,
      "splitStack": 0.25,
      "coldMult": 1.2,
      "// coldMult": "命路「霧中冷箭」                   // 分裂箭：同一個目標每多中一支，總傷害再 +25%",
      "desc": "花 1 點上膛。上膛後沒移動可以免費射箭，移動過要 1 點。箭 16 × 攻擊力%，穿過煙霧 ×1.5（不疊加）。射箭後冷卻"
    },
    "smoke": {
      "name": "煙霧吐出",
      "slot": "E",
      "key": "e",
      "sound": "sounds/firsler-smoke.mp3",
      "tags": [
        "area"
      ],
      "ap": 1,
      "range": 160,
      "radius": 60,
      "// radius": "暫定：施放距離、煙霧大小",
      "duration": 3,
      "max": 3,
      "cooldown": 4,
      "mendHeal": 4,
      "plagueBase": 6,
      "// plagueBase": "強化數值（暫定）",
      "desc": "在身邊放一團煙霧，放下後持續 3 回合，最多 3 團。冷卻 4 次行動"
    },
    "burst": {
      "name": "煙霧爆發",
      "slot": "W",
      "key": "w",
      "sound": "sounds/firsler-burst.mp3",
      "tags": [
        "projectile"
      ],
      "ultimate": true,
      "ap": 2,
      "// ap": "暫定：原本沒有指定行動點消耗",
      "charge": 7,
      "range": 520,
      "base": 15,
      "spikeWidth": 18,
      "projectileSpeed": 1100,
      "danceExtra": 260,
      "// danceExtra": "強化數值（暫定） 迷煙亂舞：尖刺穿過目標點後再飛多遠",
      "danceBounceExt": [
        220,
        150,
        80
      ],
      "// danceBounceExt": "每次反彈延長的射程（逐次減少）",
      "danceSideDeg": 22,
      "// danceSideDeg": "反彈時分裂出的兩支尖刺的角度",
      "finalePerSpike": 22,
      "// finalePerSpike": "看老娘結束這一切：每根尖刺給飛箭的基礎傷害",
      "finaleWidth": 40,
      "desc": "需要累積 7 次行動且場上有煙霧。所有煙霧化成尖刺射向指定點，穿透敵人。每命中一根尖刺造成 15 × 攻擊力%，被幾根打中就乘幾倍",
      "litMult": 1.5,
      "// litMult": "每根尖刺：points（折線）、hits、delayDist（從開始到出發飛了多遠，用來排動畫） 命路「引信箭」：點燃的煙霧"
    }
  }
});
RPG.Data.add("char.guan", {
  "id": "guan",
  "name": "觀知命",
  "letter": "觀",
  "color": "#2f6fd6",
  "role": "輔助・卜卦",
  "gacha": true,
  "profile": "本名乾默存，是一位巧算天機的卜卦人，瞇瞇眼、看不清眼底的神色。常年與邪祟打交道，又算得清自己的命路，自負到近乎瘋魔——篤信天地間的吉凶禍福全在他的掌握之中，會不問意願地替旁人卜算命數，滔滔不絕地拋出一堆聽不懂的術語，彷彿世間萬物的生死都早被他看透、也不值一提",
  "desc": "卜卦人（魔力角色）。能把戰場分成吉位和兇位，從吉位攻擊兇位的敵人傷害更高；替自己和隊友卜吉卦加護盾、替敵人卜兇卦讓他們虛弱。魔力夠的時候，給護盾會消耗雙倍魔力，讓護盾更多。",
  "labels": {
    "role": [
      "輔助"
    ],
    "range": "中距離",
    "dmg": [
      "魔力"
    ]
  },
  "style": {
    "role": "輔助・卜卦（魔力）",
    "text": "用卦象改寫戰場的卜卦人。常年行走在邪祟之間，又算得清自己的命路，自負近乎瘋魔——把場地分成吉位和兇位，從吉位打兇位傷害更高；吉卦替自己和隊友加護盾、去除負面狀態，兇卦讓敵人虛弱。魔力充足時護盾加倍，越穩越強。"
  },
  "stats": {
    "hp": 72,
    "mp": 100,
    "atk": 14,
    "df": 5,
    "spd": 10,
    "ap": 6
  },
  "growth": {
    "hp": 3.3,
    "mp": 3,
    "atk": 0.8,
    "df": 0.3,
    "spd": 0.1
  },
  "mpRegen": 0.3,
  "// mpRegen": "每次輪到自己時回復最大魔力的 30%",
  "field": {
    "basicRange": 90,
    "q": {
      "name": "趨吉避凶",
      "type": "luck",
      "sound": "sounds/guan-chime.mp3",
      "cd": 40,
      "duration": 60,
      "desc": "占卜一個吉卦，一段時間內好事比較容易發生、壞事比較不容易發生（目前只有旅館樓梯口：被嚇到的機率減半）"
    }
  },
  "basic": "talisman",
  "ultimate": "array",
  "hud": {
    "left": "omen",
    "center": "array",
    "right": "yinyang"
  },
  "passive": {
    "name": "天明道法",
    "desc": "給予護盾時，只要魔力足夠，就會消耗雙倍魔力，讓給予的護盾 ×1.5（金剛咒符不花魔力，給護盾時改成消耗 6 點）",
    "mult": 1.5,
    "talismanMp": 6
  },
  "upgrades": {
    "q": {
      "skill": "omen",
      "tiers": [
        [
          {
            "id": "luckyAura",
            "name": "大吉之勢",
            "desc": "身上有吉卦護盾時，造成的傷害 ×1.2"
          },
          {
            "id": "doomOmen",
            "name": "大凶之兆",
            "desc": "被卜了兇卦的敵人使用指向攻擊時，有 40% 機率方向偏掉"
          }
        ],
        [
          {
            "id": "fortune",
            "name": "好運到來",
            "desc": "趨吉避凶額外再去除 1 個負面狀態"
          },
          {
            "id": "calamity",
            "name": "大難臨頭",
            "desc": "趨吉避凶的範圍 ×1.4"
          }
        ]
      ]
    },
    "e": {
      "skill": "yinyang",
      "tiers": [
        [
          {
            "id": "double",
            "name": "好事成雙",
            "desc": "在吉位內行動時，回復 5% 最大生命"
          },
          {
            "id": "jinx",
            "name": "噩運連連",
            "desc": "整隻都在兇位範圍內的敵人（試煉 Boss 除外）輪到時會被禁錮、跳過行動；但吉凶位只持續 1 回合"
          }
        ],
        [
          {
            "id": "fullLuck",
            "name": "滿運天",
            "desc": "吉位打兇位的增傷從 ×1.35 提高到 ×1.7"
          },
          {
            "id": "greatEvil",
            "name": "大惡天",
            "desc": "吉位和兇位的範圍 ×1.35"
          }
        ]
      ]
    },
    "w": {
      "skill": "array",
      "tiers": [
        [
          {
            "id": "bless",
            "name": "天仙賜福",
            "desc": "乾坤挪移：陣法內的我方解除所有負面狀態"
          },
          {
            "id": "calamityGod",
            "name": "難神降禍",
            "desc": "乾坤挪移會消耗掉吉位和兇位，陰陽陣持續轉動 2 回合，敵人在陣裡輪到時受到傷害"
          }
        ]
      ]
    }
  },
  "tune": [
    [
      "天明道法 護盾倍率",
      "passive",
      "mult",
      1,
      3,
      0.1
    ],
    [
      "每回合回復魔力（比例）",
      "char",
      "mpRegen",
      0,
      1,
      0.05
    ],
    [
      "趨吉避凶 魔力",
      "omen",
      "mp",
      0,
      60,
      1
    ],
    [
      "陰陽兩和 魔力",
      "yinyang",
      "mp",
      0,
      60,
      1
    ],
    [
      "乾坤挪移 魔力",
      "array",
      "mp",
      0,
      100,
      1
    ],
    [
      "金剛咒符 射程",
      "talisman",
      "range",
      100,
      600,
      10
    ],
    [
      "金剛咒符 傷害",
      "talisman",
      "base",
      1,
      30,
      1
    ],
    [
      "金剛咒符 隊友護盾",
      "talisman",
      "shield",
      0,
      30,
      1
    ],
    [
      "趨吉避凶 半徑",
      "omen",
      "radius",
      60,
      400,
      10
    ],
    [
      "趨吉避凶 護盾",
      "omen",
      "shield",
      0,
      40,
      1
    ],
    [
      "趨吉避凶 虛弱倍率",
      "omen",
      "weakMult",
      0.1,
      1,
      0.05
    ],
    [
      "陰陽兩和 吉位半徑",
      "yinyang",
      "luckyR",
      40,
      250,
      5
    ],
    [
      "陰陽兩和 兇位距離",
      "yinyang",
      "dist",
      100,
      500,
      10
    ],
    [
      "陰陽兩和 增傷",
      "yinyang",
      "bonus",
      1,
      3,
      0.05
    ],
    [
      "乾坤挪移 大吉護盾",
      "array",
      "shield",
      0,
      80,
      1
    ],
    [
      "乾坤挪移 大兇虛弱倍率",
      "array",
      "weakMult",
      0.1,
      1,
      0.05
    ]
  ],
  "skills": {
    "talisman": {
      "name": "金剛咒符",
      "slot": "普攻",
      "key": "a",
      "sound": "sounds/vivilla-throw.mp3",
      "tags": [
        "projectile",
        "shield"
      ],
      "ap": 1,
      "range": 320,
      "base": 7,
      "shield": 8,
      "projectileSpeed": 800,
      "desc": "射出一張射程中等的符咒，打到第一個敵人（傷害不高）。打到隊友會給少量護盾（不能給自己）"
    },
    "omen": {
      "name": "趨吉避凶",
      "slot": "Q",
      "key": "q",
      "sound": "sounds/guan-chime.mp3",
      "tags": [
        "area",
        "shield"
      ],
      "ap": 1,
      "mp": 15,
      "cooldown": 2,
      "radius": 170,
      "shield": 10,
      "cleanseBonus": 0.6,
      "weakMult": 0.75,
      "desc": "替範圍內的自己和隊友卜吉卦：給護盾，同時去除 1 個負面狀態（去除成功護盾更多）；替範圍內的敵人卜兇卦：虛弱（造成的傷害降低）"
    },
    "yinyang": {
      "name": "陰陽兩和",
      "slot": "E",
      "key": "e",
      "sound": "sounds/guan-chime.mp3",
      "tags": [
        "area"
      ],
      "ap": 1,
      "mp": 15,
      "cooldown": 3,
      "luckyR": 110,
      "unluckyR": 100,
      "dist": 270,
      "turns": 2,
      "bonus": 1.35,
      "bonusHigh": 1.7,
      "desc": "自己周圍變成吉位，前方固定距離的地方變成兇位（持續 2 回合）。從吉位攻擊兇位的敵人傷害增加"
    },
    "array": {
      "name": "乾坤挪移",
      "slot": "W",
      "key": "w",
      "ultimate": true,
      "sound": "sounds/guan-chime.mp3",
      "tags": [
        "area",
        "shield"
      ],
      "ap": 2,
      "mp": 40,
      "charge": 5,
      "shield": 24,
      "weakMult": 0.55,
      "weakRounds": 2,
      "fieldBase": 9,
      "desc": "以吉位和兇位連線的最遠距離為直徑，旋轉畫出一個陰陽陣：陣裡的我方得到大吉（較多護盾），敵人得到大兇（額外虛弱）。要先有吉位和兇位"
    }
  }
});
RPG.Data.add("char.hoffman", {
  "id": "hoffman",
  "name": "霍夫曼",
  "letter": "霍",
  "color": "#a8784e",
  "drawScale": 1.22,
  "role": "近戰・機關",
  "gacha": true,
  "profile": "怪鼠機關屋的主人，沉著冷靜經驗老道，帶著許多特製的發明，其中最強悍的技術便是時空緻密技術，能夠壓縮自己的時間實現超高速行動。",
  "desc": "機關屋的主人。回合結束時把剩下的行動點壓縮存起來，用壓縮加速機一口氣換回來，在齒輪領域裡以亞光速來回撞擊。",
  "labels": {
    "role": [
      "機動",
      "近戰"
    ],
    "range": "近戰",
    "dmg": [
      "物理"
    ]
  },
  "style": {
    "role": "突進・時間壓縮",
    "text": "把時間壓縮來用的機關屋主人。回合結束時把沒用完的行動點存起來，用壓縮加速機一口氣換回來，在齒輪領域裡以亞光速來回撞擊。方塊大、容易被打中，要算好爆發的時機。"
  },
  "stats": {
    "hp": 95,
    "mp": 0,
    "atk": 16,
    "df": 8,
    "spd": 9,
    "ap": 6
  },
  "growth": {
    "hp": 4.2,
    "mp": 2,
    "atk": 0.85,
    "df": 0.45,
    "spd": 0.08
  },
  "field": {
    "basicRange": 90,
    "q": {
      "name": "噴氣裝置",
      "type": "jet",
      "sound": "sounds/hoffman-jet.mp3",
      "cd": 20,
      "dist": 170,
      "desc": "朝指定方向短距離噴射位移，可以跨過特定的矮牆"
    }
  },
  "basic": "wrench",
  "ultimate": "compress",
  "hud": {
    "left": "jet",
    "center": "compress",
    "right": "gear"
  },
  "upgradeStats": {
    "heavy": {
      "df": 7
    }
  },
  "upgrades": {
    "q": {
      "skill": "jet",
      "tiers": [
        [
          {
            "id": "steam",
            "name": "灼熱蒸汽",
            "desc": "噴氣位移時噴出蒸氣，路線附近的敵人受到傷害"
          },
          {
            "id": "pump",
            "name": "時間泵動",
            "desc": "有壓縮的時間時，消耗 1 層讓噴射距離 ×1.6，而且可以跳出聖牢籠"
          }
        ],
        [
          {
            "id": "light",
            "name": "輕量設施",
            "desc": "噴氣裝置冷卻 −1"
          },
          {
            "id": "heavy",
            "name": "重型設施",
            "desc": "防禦 +7"
          }
        ]
      ]
    },
    "e": {
      "skill": "gear",
      "tiers": [
        [
          {
            "id": "spin",
            "name": "持續運轉",
            "desc": "飛盤飛回來時，把回程打到的敵人擊退一小段距離"
          },
          {
            "id": "hard",
            "name": "堅硬齒輪",
            "desc": "飛盤不再飛回來，但傷害 ×1.6"
          }
        ],
        [
          {
            "id": "jetDisc",
            "name": "蒸氣噴射",
            "desc": "飛盤射程 ×1.35"
          },
          {
            "id": "steel",
            "name": "鋼鐵改造",
            "desc": "飛盤變大（打擊範圍 ×1.6）"
          }
        ]
      ]
    },
    "w": {
      "skill": "compress",
      "tiers": [
        [
          {
            "id": "shuttle",
            "name": "超壓縮穿梭",
            "desc": "領域 ×1.3。左右兩邊的邊緣出現 0.77 秒前和 0.66 秒後的霍夫曼，跟著一起移動，亞光速撞擊時一起撞（傷害 ×0.6），和領域一起消失"
          },
          {
            "id": "suppress",
            "name": "超光速制壓",
            "desc": "大招不再能亞光速撞擊：在領域內高速移動，把領域外一定範圍的敵人吸進領域，接著躍起下砸，消耗所有行動點，每點都增加傷害"
          }
        ]
      ]
    }
  },
  "passive": {
    "name": "時間壓縮",
    "desc": "回合結束後消耗所有剩下的行動點存起來（最多存 5 點；存滿了也照樣消耗）",
    "max": 5
  },
  "tune": [
    [
      "時間壓縮 上限",
      "passive",
      "max",
      1,
      10,
      1
    ],
    [
      "變形扳手 半徑",
      "wrench",
      "radius",
      40,
      200,
      5
    ],
    [
      "變形扳手 傷害",
      "wrench",
      "base",
      1,
      40,
      1
    ],
    [
      "亞光速撞擊 傷害",
      "wrench",
      "dashBase",
      1,
      40,
      1
    ],
    [
      "噴氣裝置 距離",
      "jet",
      "dash",
      50,
      400,
      10
    ],
    [
      "齒輪飛盤 射程",
      "gear",
      "range",
      100,
      600,
      10
    ],
    [
      "齒輪飛盤 傷害",
      "gear",
      "base",
      1,
      40,
      1
    ],
    [
      "齒輪飛盤 停留（秒）",
      "gear",
      "hover",
      0,
      4,
      0.1
    ],
    [
      "壓縮加速機 領域半徑",
      "compress",
      "radius",
      100,
      500,
      10
    ]
  ],
  "skills": {
    "wrench": {
      "name": "變形扳手",
      "slot": "普攻",
      "key": "a",
      "sound": "sounds/hoffman-wrench.mp3",
      "dashSound": "sounds/hoffman-jet.mp3",
      "tags": [
        "melee"
      ],
      "ap": 1,
      "radius": 95,
      "halfDeg": 50,
      "base": 12,
      "dashBase": 14,
      "dashWidth": 50,
      "desc": "朝前方揮動扳手，打到小範圍扇形內的敵人。壓縮加速機的領域中變成「亞光速撞擊」：直線撞到領域邊緣，路上的敵人都會被撞到"
    },
    "jet": {
      "name": "噴氣裝置",
      "slot": "Q",
      "key": "q",
      "sound": "sounds/hoffman-jet.mp3",
      "tags": [],
      "ap": 1,
      "cooldown": 2,
      "dash": 170,
      "steamBase": 8,
      "steamWidth": 90,
      "desc": "距離不遠的噴射位移，可以直接越過擋路的單位"
    },
    "gear": {
      "name": "齒輪飛盤",
      "slot": "E",
      "key": "e",
      "sound": "sounds/hoffman-gear.mp3",
      "tags": [
        "projectile"
      ],
      "ap": 1,
      "cooldown": 2,
      "range": 340,
      "width": 40,
      "base": 10,
      "speed": 760,
      "hover": 1.4,
      "knock": 45,
      "keepR": 64,
      "keepBase": 7,
      "// keepBase": "命路「轉速維持」：留在場上的齒輪（半徑、每次傷害）",
      "desc": "射出齒輪飛盤，飛到底停一下再直線飛回手上，去程和回程路上的敵人都會被打到。飛盤在外面時移動，可以改變回程的路線"
    },
    "compress": {
      "name": "壓縮加速機",
      "slot": "W",
      "key": "w",
      "ultimate": true,
      "sound": "sounds/hoffman-gear.mp3",
      "tags": [
        "area",
        "buff"
      ],
      "ap": 4,
      "charge": 6,
      "radius": 260,
      "pullRange": 170,
      "slamBase": 6,
      "slamPerAp": 3,
      "desc": "消耗 4 點行動點和時間壓縮存下的點數，存下多少就加回多少行動點，並以自己為中心展開藍色的齒輪領域：普攻變成「亞光速撞擊」。行動點用光或回合結束時領域消失"
    }
  }
});
RPG.Data.add("char.ilshu", {
  "id": "ilshu",
  "name": "伊爾舒",
  "color": "#4b3f8f",
  "profile": "看著心事重重的女劍士，某段放不下的過往是她深埋心中的心魔，精神有些不穩定，有時會喃喃自語，只有舞劍時能稍微感到平靜。",
  "desc": "與心魔共存的劍士。擊破心魔累積陰霾強化劍技，也能把心魔拉過來撞擊敵人，或直接引爆。",
  "labels": {
    "role": [
      "近戰"
    ],
    "range": "近戰",
    "dmg": [
      "物理"
    ]
  },
  "style": {
    "role": "近戰・劍士",
    "text": "與心魔共存的劍士，貼身連斬是她的本行。擊破心魔累積陰霾，陰霾越多、第三斬越重；心魔本身也是武器——拉過來撞擊敵人，或乾脆引爆。越打越兇的前線角色。"
  },
  "stats": {
    "hp": 100,
    "mp": 0,
    "atk": 18,
    "df": 7,
    "spd": 9,
    "ap": 6
  },
  "growth": {
    "hp": 4.5,
    "mp": 2,
    "atk": 0.9,
    "df": 0.45,
    "spd": 0.08
  },
  "field": {
    "basicRange": 150,
    "q": {
      "name": "疑心病",
      "type": "sense",
      "sound": "sounds/ilshu-demon.mp3",
      "cd": 25,
      "charge": 1.2,
      "radius": 520,
      "yes": "我感到有些不適",
      "no": "看來是想多了",
      "desc": "蓄力一下，感測周遭有沒有陷阱或魔物"
    }
  },
  "basic": "thrust",
  "ultimate": "ult",
  "hud": {
    "left": "trial",
    "center": "ult",
    "right": "karma"
  },
  "passive": {
    "name": "直面心魔",
    "desc": "場上會出現一隻 1 血、不會移動、只有伊爾舒能攻擊的心魔。擊殺心魔獲得一層陰霾（最多 5 層），並在地圖上隨機再出現一隻",
    "maxGloom": 5,
    "sound": "sounds/ilshu-demon.mp3",
    "// sound": "心魔被擊殺、被引爆"
  },
  "upgrades": {
    "q": {
      "skill": "trial",
      "tiers": [
        [
          {
            "id": "reverse",
            "name": "逆行試煉",
            "desc": "不再把心魔拉過來，改成伊爾舒衝向心魔（最遠 320），停在心魔旁邊，路上的敵人受到撞擊傷害"
          },
          {
            "id": "heavy",
            "name": "千鈞試煉",
            "desc": "心魔最遠飛 480，撞到第一個敵人就停下並把它擊退；飛得越遠傷害越高（每 100 距離 +40%）"
          }
        ],
        [
          {
            "id": "cycle",
            "name": "循環試煉",
            "desc": "試煉後在起點留下殘影，下一個敵人回合開始時爆炸（範圍 80、10 基礎傷害）"
          },
          {
            "id": "burden",
            "name": "沉重試煉",
            "desc": "被試煉撞到的敵人，下一次輪到它時行動點 −1"
          }
        ]
      ]
    },
    "e": {
      "skill": "karma",
      "tiers": [
        [
          {
            "id": "abyss",
            "name": "深淵業障",
            "desc": "引爆時消耗所有陰霾，每層爆炸半徑 +18、傷害 +20%"
          },
          {
            "id": "repay",
            "name": "償還",
            "desc": "引爆的心魔也會給 1 層陰霾，但爆炸傷害 ×0.7"
          }
        ],
        [
          {
            "id": "mark",
            "name": "業障纏身",
            "desc": "被炸到的敵人到下一回合結束前，受到伊爾舒的傷害 ×1.25"
          },
          {
            "id": "penance",
            "name": "懺悔",
            "desc": "每炸到一個敵人回復 5 點生命"
          }
        ]
      ]
    },
    "w": {
      "skill": "ult",
      "tiers": [
        [
          {
            "id": "chain",
            "name": "斬斷枷鎖",
            "desc": "陰霾 3 層以上就能打出第三斬，只消耗 3 層"
          },
          {
            "id": "guilt",
            "name": "負罪前行",
            "desc": "心魔移動到伊爾舒正對面、剛好在斬擊範圍外的位置，朝伊爾舒的方向揮出同樣的大招（黑色斬擊）。場上要有心魔"
          }
        ]
      ]
    }
  },
  "tune": [
    [
      "陰霾 上限",
      "passive",
      "maxGloom",
      1,
      10,
      1
    ],
    [
      "突刺 基礎傷害",
      "thrust",
      "base",
      1,
      40,
      1
    ],
    [
      "突刺 距離",
      "thrust",
      "range",
      60,
      300,
      10
    ],
    [
      "突刺 每層陰霾增傷",
      "thrust",
      "gloomBonus",
      0,
      0.3,
      0.01
    ],
    [
      "試煉 拉動距離",
      "trial",
      "pull",
      50,
      500,
      10
    ],
    [
      "試煉 撞擊傷害",
      "trial",
      "base",
      1,
      40,
      1
    ],
    [
      "試煉 冷卻（次行動）",
      "trial",
      "cooldown",
      0,
      8,
      1
    ],
    [
      "逆行試煉 衝刺距離",
      "trial",
      "dashMax",
      100,
      600,
      10
    ],
    [
      "千鈞試煉 飛行距離",
      "trial",
      "heavyPull",
      100,
      800,
      10
    ],
    [
      "千鈞試煉 每距離增傷",
      "trial",
      "heavyPerDist",
      0,
      0.01,
      0.0005
    ],
    [
      "千鈞試煉 擊退距離",
      "trial",
      "heavyKnock",
      0,
      200,
      10
    ],
    [
      "循環試煉 殘影範圍",
      "trial",
      "echoRadius",
      30,
      200,
      5
    ],
    [
      "循環試煉 殘影傷害",
      "trial",
      "echoBase",
      1,
      40,
      1
    ],
    [
      "業障 爆炸半徑",
      "karma",
      "radius",
      40,
      250,
      5
    ],
    [
      "業障 基礎傷害",
      "karma",
      "base",
      1,
      50,
      1
    ],
    [
      "業障 冷卻（次行動）",
      "karma",
      "cooldown",
      0,
      8,
      1
    ],
    [
      "深淵業障 每層半徑",
      "karma",
      "abyssRadius",
      0,
      50,
      1
    ],
    [
      "深淵業障 每層增傷",
      "karma",
      "abyssDmg",
      0,
      0.6,
      0.05
    ],
    [
      "償還 傷害倍率",
      "karma",
      "repayMult",
      0.2,
      1,
      0.05
    ],
    [
      "業障纏身 增傷倍率",
      "karma",
      "markMult",
      1,
      2,
      0.05
    ],
    [
      "懺悔 每個敵人回血",
      "karma",
      "penanceHeal",
      0,
      20,
      1
    ],
    [
      "大招 半徑",
      "ult",
      "radius",
      80,
      320,
      10
    ],
    [
      "大招 扇形半角（°）",
      "ult",
      "halfDeg",
      15,
      90,
      5
    ],
    [
      "大招 第二斬每層陰霾增傷",
      "ult",
      "gloomBonus",
      0,
      0.4,
      0.01
    ],
    [
      "大招 充能（次行動）",
      "ult",
      "charge",
      1,
      12,
      1
    ],
    [
      "大招 第三斬基礎傷害",
      "ult",
      "thirdBase",
      1,
      60,
      1
    ],
    [
      "斬斷枷鎖 第三斬門檻",
      "ult",
      "chainCost",
      1,
      5,
      1
    ]
  ],
  "skills": {
    "thrust": {
      "name": "長劍突刺",
      "slot": "普攻",
      "key": "a",
      "sound": "sounds/ilshu-thrust.mp3",
      "tags": [
        "melee"
      ],
      "ap": 1,
      "base": 12,
      "range": 150,
      "halfDeg": 9,
      "gloomBonus": 0.08,
      "desc": "指向敵人，朝那個方向刺出細長的扇形，範圍內都會被打到。每層陰霾 +8% 傷害"
    },
    "trial": {
      "name": "試煉",
      "slot": "Q",
      "key": "q",
      "tags": [
        "summon"
      ],
      "ap": 1,
      "pull": 220,
      "base": 12,
      "cooldown": 2,
      "projectileSpeed": 600,
      "dashMax": 320,
      "// dashMax": "強化數值（暫定） 逆行試煉：衝刺最遠距離",
      "heavyPull": 480,
      "heavyPerDist": 0.004,
      "heavyKnock": 90,
      "// heavyKnock": "千鈞試煉",
      "echoRadius": 80,
      "echoBase": 10,
      "// echoBase": "循環試煉：殘影",
      "desc": "讓心魔朝自己飛過來一段距離，路上撞到的敵人受到傷害"
    },
    "karma": {
      "name": "業障",
      "slot": "E",
      "key": "e",
      "tags": [
        "area",
        "summon"
      ],
      "ap": 1,
      "radius": 110,
      "base": 20,
      "cooldown": 3,
      "abyssRadius": 18,
      "// abyssRadius": "強化數值（暫定）",
      "abyssDmg": 0.2,
      "repayMult": 0.7,
      "markMult": 1.25,
      "penanceHeal": 5,
      "desc": "引爆目前的心魔，對周圍的敵人造成傷害。這樣消滅的心魔不會給陰霾"
    },
    "ult": {
      "name": "走出陰影",
      "slot": "W",
      "key": "w",
      "ultimate": true,
      "tags": [
        "melee"
      ],
      "ap": 2,
      "charge": 6,
      "radius": 170,
      "halfDeg": 50,
      "base": 18,
      "gloomBonus": 0.15,
      "thirdBase": 24,
      "// thirdBase": "陰霾滿層時的第三斬（暫定）",
      "chainCost": 3,
      "// chainCost": "斬斷枷鎖：幾層陰霾就能第三斬（只消耗這麼多）",
      "sounds": {
        "slash": "sounds/ilshu-slash.mp3",
        "strong": "sounds/ilshu-slash-strong.mp3"
      },
      "desc": "朝指定方向揮出寬扇形的二連斬，第二斬每層陰霾 +15% 傷害。陰霾滿層時消耗所有陰霾，額外打出強力的第三斬"
    }
  }
});
RPG.Data.add("char.marika", {
  "id": "marika",
  "name": "瑪莉卡",
  "letter": "瑪",
  "color": "#d8402a",
  "role": "中距離・蛇腹劍",
  "gacha": true,
  "profile": "索德綜合學院埃里托德分校的優秀畢業生，有些過度熱情，喜歡熱血沸騰的感覺，不拘小節性格奔放的學姊，用大開大合的動作甩動蛇腹劍，當她的劍燃起烈火後她會更加興奮，像是舞動一樣的揮動劍刃。",
  "desc": "用蛇腹劍的學姊。細長的鞭打一次打兩下、把遠處的敵人勾到面前；花魔力燃起火焰之後，所有攻擊都會留下燒傷敵人的火焰，普攻變成一次打四下的「火舌折磨」。",
  "labels": {
    "role": [
      "近戰"
    ],
    "range": "中距離",
    "dmg": [
      "魔力"
    ]
  },
  "style": {
    "role": "中距離・蛇腹劍（魔力）",
    "text": "大開大合甩動蛇腹劍的學姊。平常一鞭打兩下，還能把遠處的敵人勾到面前；燃起火焰之後，每一擊都在地上留下燒傷敵人的火焰，普攻變成四連的「火舌折磨」，但每一招都要花魔力。越打越熱，也越燒魔力。"
  },
  "stats": {
    "hp": 82,
    "mp": 100,
    "atk": 16,
    "df": 4,
    "spd": 11,
    "ap": 6
  },
  "growth": {
    "hp": 3.5,
    "mp": 3,
    "atk": 0.9,
    "df": 0.3,
    "spd": 0.1
  },
  "mpRegen": 0.25,
  "// mpRegen": "每次輪到自己時回復最大魔力的 25%",
  "field": {
    "basicRange": 190,
    "q": {
      "name": "遠距離點火",
      "type": "ignite",
      "scareSay": "退縮可是我們學院的禁忌！",
      "cd": 25,
      "range": 360,
      "radius": 70,
      "scare": 110,
      "duration": 8,
      "desc": "伸出燃燒的蛇腹劍，在遠處點燃一簇火（8 秒）：附近的魔物會被嚇跑，一陣子不敢追人"
    }
  },
  "basic": "whip",
  "// basic": "個性台詞（使用者提供） 戰鬥台詞（barks）在 js/data/lines.js 的 battle（js/lines.js 會放回這裡）",
  "ultimate": "salamander",
  "hud": {
    "left": "grab",
    "center": "salamander",
    "right": "ignite"
  },
  "passive": {
    "name": "烈火之舞",
    "desc": "燃火狀態下，所有攻擊都會在攻擊範圍留下火焰：敵人在火焰裡移動、或回合開始時站在火焰裡就會被燒傷（傷害隨攻擊力提高）",
    "base": 5,
    "radius": 62,
    "turns": 2
  },
  "upgrades": {
    "q": {
      "skill": "grab",
      "tiers": [
        [
          {
            "id": "bind",
            "name": "鎖鏈纏身",
            "desc": "被抓取勾過來的敵人麻痺 1 回合（移動距離變短）"
          },
          {
            "id": "longChain",
            "name": "延伸鏈節",
            "desc": "抓取的距離 ×1.35"
          }
        ],
        [
          {
            "id": "spinPull",
            "name": "迴旋收劍",
            "desc": "抓取把敵人勾過來之後，順勢在身邊甩一圈（打到身邊所有敵人）"
          },
          {
            "id": "hotHook",
            "name": "熾熱勾爪",
            "desc": "燃火狀態下，抓取的整條路線都會留下火焰"
          }
        ]
      ]
    },
    "e": {
      "skill": "ignite",
      "tiers": [
        [
          {
            "id": "wildfire",
            "name": "燎原",
            "desc": "烈火之舞留下的火焰範圍 ×1.4"
          },
          {
            "id": "embers",
            "name": "餘燼",
            "desc": "烈火之舞留下的火焰多燒 1 回合"
          }
        ],
        [
          {
            "id": "frenzy",
            "name": "狂熱",
            "desc": "燃火狀態下，造成的傷害 ×1.15"
          },
          {
            "id": "steady",
            "name": "穩定燃燒",
            "desc": "燃火狀態下，普攻和技能消耗的魔力 −40%"
          }
        ]
      ]
    },
    "w": {
      "skill": "salamander",
      "tiers": [
        [
          {
            "id": "dozen",
            "name": "愈加炙熱",
            "desc": "薩拉曼達揮鞭的次數從 8 下變成 12 下（每下傷害稍低）"
          },
          {
            "id": "stage",
            "name": "炙熱燃焰",
            "desc": "薩拉曼達改成指定一個敵人：用蛇腹劍綁住它，瑪莉卡起跳、在空中甩著它旋轉，再把它像火球一樣砸回原位——對它造成大量傷害，周圍的敵人也被波及，留下一大片火焰"
          }
        ]
      ]
    }
  },
  "tune": [
    [
      "每回合回復魔力（比例）",
      "char",
      "mpRegen",
      0,
      1,
      0.05
    ],
    [
      "烈火之舞 火焰傷害",
      "passive",
      "base",
      1,
      30,
      1
    ],
    [
      "烈火之舞 火焰半徑",
      "passive",
      "radius",
      20,
      160,
      2
    ],
    [
      "鞭打 距離",
      "whip",
      "radius",
      80,
      400,
      10
    ],
    [
      "鞭打 每下基礎",
      "whip",
      "base",
      0,
      30,
      0.5
    ],
    [
      "鞭打 攻擊力加成",
      "whip",
      "atkScale",
      0,
      1,
      0.01
    ],
    [
      "火舌折磨 每下基礎",
      "whip",
      "fireBase",
      0,
      30,
      0.5
    ],
    [
      "火舌折磨 攻擊力加成",
      "whip",
      "fireScale",
      0,
      1,
      0.01
    ],
    [
      "火舌折磨 魔力",
      "whip",
      "mp",
      0,
      40,
      1
    ],
    [
      "抓取 距離",
      "grab",
      "range",
      100,
      600,
      10
    ],
    [
      "燃起火焰 魔力",
      "ignite",
      "mp",
      0,
      80,
      1
    ],
    [
      "燃起火焰 回合",
      "ignite",
      "turns",
      1,
      6,
      1
    ],
    [
      "薩拉曼達 每下基礎",
      "salamander",
      "base",
      0,
      20,
      0.5
    ],
    [
      "薩拉曼達 攻擊力加成",
      "salamander",
      "atkScale",
      0,
      1,
      0.01
    ]
  ],
  "skills": {
    "whip": {
      "name": "鞭打",
      "slot": "普攻",
      "key": "a",
      "tags": [
        "melee"
      ],
      "ap": 1,
      "radius": 210,
      "halfDeg": 13,
      "base": 3,
      "atkScale": 0.24,
      "hits": 2,
      "// hits": "每下基礎＝base＋攻擊力×atkScale（初始打史萊姆每下約 6）",
      "fireName": "火舌折磨",
      "fireRadius": 240,
      "fireHalfDeg": 30,
      "fireBase": 2.6,
      "fireScale": 0.21,
      "fireHits": 4,
      "mp": 8,
      "// mp": "火舌折磨每下約 5",
      "desc": "甩動蛇腹劍，打到細長扇形範圍裡的敵人兩次。燃火狀態下變成「火舌折磨」：範圍更大，一次揮打四次（消耗魔力）"
    },
    "grab": {
      "name": "抓取",
      "slot": "Q",
      "key": "q",
      "tags": [
        "melee"
      ],
      "ap": 1,
      "cooldown": 2,
      "range": 380,
      "width": 36,
      "base": 6,
      "mp": 8,
      "desc": "伸長蛇腹劍，把直線上第一個敵人勾到自己面前（Boss 太重勾不動，只會受傷）"
    },
    "ignite": {
      "name": "燃起火焰",
      "slot": "E",
      "key": "e",
      "tags": [
        "buff"
      ],
      "ap": 1,
      "mp": 30,
      "extendMp": 20,
      "turns": 3,
      "desc": "消耗魔力，讓蛇腹劍燃起烈火，進入燃火狀態（3 回合）；燃火中再用一次＝延長燃火的回合。燃火時普攻和所有技能都會消耗魔力，普攻變成「火舌折磨」"
    },
    "salamander": {
      "name": "薩拉曼達",
      "slot": "W",
      "key": "w",
      "ultimate": true,
      "tags": [
        "area",
        "melee"
      ],
      "ap": 2,
      "// ap": "每下傷害＝base＋攻擊力×atkScale（多段攻擊的基礎值太小時，攻擊力幾乎沒影響，所以讓攻擊力直接加進基礎值） 初始攻擊 16、打防禦 2 的敵人：每下約 5；十二連鞭每下約 4",
      "charge": 5,
      "dist": 160,
      "radius": 130,
      "base": 3,
      "atkScale": 0.19,
      "hits": 8,
      "dozenBase": 2.4,
      "dozenScale": 0.15,
      "mp": 20,
      "desc": "對前方的圓形範圍連續揮鞭八下",
      "blaze": {
        "range": 340,
        "splash": 150,
        "mult": 1.25,
        "splashMult": 0.45,
        "air": 1.5
      }
    }
  }
});
RPG.Data.add("char.miyahime", {
  "id": "miyahime",
  "name": "彌華姬",
  "letter": "彌",
  "role": "遠程・毒（組長）",
  "gacha": true,
  "profile": "三代目若色組組長，心狠手辣、不擇手段的人。因為身形矮小、聲音中性，透過男扮女裝隱藏自己作為遭到肅清的初代組長長子的身分。善於使用陰險的手段，他的扇子能夠無限地藏入暗器。在人前十分虛偽，實際上從未信任任何人，唯一信任的對象是親自「培養」的人造人最高顧問・渡冥隱子。",
  "desc": "三代目若色組組長。用藏著暗器的鐵扇讓敵人層層中毒，召喚顧問渡冥隱子噴出毒霧；對生命低於一半的敵人格外殘忍。",
  "labels": {
    "role": [
      "遠程"
    ],
    "range": "遠程",
    "dmg": [
      "持續傷害"
    ]
  },
  "style": {
    "role": "遠程・毒（組長）",
    "text": "讓敵人一層一層中毒（最多 50 層）：中毒的敵人每回合扣「姬的最大生命 × 層數 × 1.2%」。毒針、致命飛羽、顧問的毒霧都會疊毒；彌生艷華瞄準所有中毒的敵人，蓄力一回合後射出淬毒苦無。對生命低於一半的敵人傷害 +30%。"
  },
  "stats": {
    "hp": 70,
    "mp": 40,
    "atk": 14,
    "df": 2,
    "spd": 13,
    "ap": 6
  },
  "growth": {
    "hp": 4,
    "mp": 1,
    "atk": 0.8,
    "df": 0.25,
    "spd": 0.1
  },
  "mpRegen": 0,
  "field": {
    "basicRange": 100,
    "q": {
      "name": "暗殺技術",
      "type": "dart",
      "cd": 20,
      "range": 420,
      "speed": 1100,
      "stun": 6,
      "desc": "朝指定方向射出毒針：射中的魔物會暈眩一段時間（暈著的魔物碰到也不會開戰，可以從旁邊溜過去）；毒針沒辦法觸發機關"
    }
  },
  "basic": "needle",
  "// basic": "個性台詞（使用者提供；lines 是空的就不會說話） 戰鬥台詞（barks）在 js/data/lines.js 的 battle（js/lines.js 會放回這裡）",
  "ultimate": "yayoi",
  "hud": {
    "left": "plume",
    "center": "yayoi",
    "right": "river"
  },
  "passive": {
    "name": "殘忍手段",
    "desc": "對生命低於 50% 的敵人造成的傷害 +30%（中毒每回合扣的血不算）",
    "bonus": 0.3
  },
  "upgrades": {
    "q": {
      "skill": "plume",
      "tiers": [
        [
          {
            "id": "mist",
            "name": "鴆羽飄然",
            "desc": "旋轉爆發的環狀毒針改成一團範圍更大的毒霧：沒有傷害，但範圍裡的敵人＋3 層中毒"
          },
          {
            "id": "low",
            "name": "暗烏低飛",
            "desc": "射程 ×1.4、鐵扇飛行時打中的傷害變高，而且飛行中打中的敵人＋2 層中毒"
          }
        ],
        [
          {
            "id": "brew",
            "name": "特調劇毒",
            "desc": "旋轉爆發施加的中毒層數 +1"
          },
          {
            "id": "pierce",
            "name": "無孔不入",
            "desc": "旋轉爆發可以穿過牆（貨架、柱子後面的敵人也打得到）"
          }
        ]
      ]
    },
    "e": {
      "skill": "river",
      "tiers": [
        [
          {
            "id": "yomi",
            "name": "駛向黃泉",
            "desc": "毒霧不會立刻消失：姬揮動扇子，把毒霧搧到更遠的地方，沿路的敵人也會被緩速、中毒"
          },
          {
            "id": "guard",
            "name": "護衛組長",
            "desc": "毒霧會把敵人擊退"
          }
        ],
        [
          {
            "id": "punish",
            "name": "無禮懲戒",
            "desc": "毒霧施加的中毒層數 +1"
          },
          {
            "id": "loyal",
            "name": "效忠之心",
            "desc": "使用時回復一點生命（最大生命的 8%）"
          }
        ]
      ]
    },
    "w": {
      "skill": "yayoi",
      "tiers": [
        [
          {
            "id": "sparrow",
            "name": "啼哭之雀",
            "desc": "瞄準的回合從扇子中抽出一把太刀蓄力；蓄力完以最近的中毒敵人為方向，揮出一道大範圍的新月形劍氣：範圍裡的敵人都會被砍，中毒的敵人會被清除中毒，並一口氣結算剩下中毒傷害的 1.2 倍（一次最多結算 15 層，多的中毒會留著）"
          },
          {
            "id": "dark",
            "name": "黑冥散華",
            "desc": "蓄力完畢時顧問出現在姬的身後，放出和苦無一樣多的毒霧，讓姬跟著苦無一起搧出去（每團毒霧：範圍內＋2 層中毒）"
          }
        ]
      ]
    }
  },
  "tune": [
    [
      "中毒 每層（姬最大生命的比例）",
      "char",
      "poisonPer",
      0,
      0.05,
      0.001
    ],
    [
      "中毒 最多層數",
      "char",
      "poisonMax",
      5,
      99,
      1
    ],
    [
      "中毒 每回合消退層數",
      "char",
      "poisonDecay",
      0,
      5,
      1
    ],
    [
      "殘忍手段 增傷",
      "passive",
      "bonus",
      0,
      1,
      0.05
    ],
    [
      "射出毒針 每根",
      "needle",
      "base",
      0,
      20,
      1
    ],
    [
      "射出毒針 射程",
      "needle",
      "range",
      100,
      600,
      10
    ],
    [
      "致命飛羽 射程",
      "plume",
      "range",
      120,
      600,
      10
    ],
    [
      "致命飛羽 飛行傷害",
      "plume",
      "base",
      0,
      30,
      1
    ],
    [
      "致命飛羽 環狀毒針傷害",
      "plume",
      "ring",
      0,
      20,
      1
    ],
    [
      "致命飛羽 爆發範圍",
      "plume",
      "ringR",
      40,
      260,
      5
    ],
    [
      "向冥之河 毒霧距離",
      "river",
      "radius",
      80,
      400,
      10
    ],
    [
      "向冥之河 中毒層數",
      "river",
      "stacks",
      0,
      10,
      1
    ],
    [
      "彌生艷華 苦無傷害",
      "yayoi",
      "base",
      0,
      60,
      1
    ],
    [
      "彌生艷華 瞄準範圍",
      "yayoi",
      "range",
      200,
      800,
      10
    ],
    [
      "啼哭之雀 劍氣基礎",
      "yayoi",
      "slash",
      0,
      80,
      1
    ],
    [
      "啼哭之雀 結算倍率",
      "yayoi",
      "settle",
      0,
      3,
      0.05
    ],
    [
      "啼哭之雀 一次結算最多層數",
      "yayoi",
      "settleMax",
      1,
      50,
      1
    ]
  ],
  "skills": {
    "needle": {
      "name": "射出毒針",
      "slot": "普攻",
      "key": "a",
      "tags": [
        "projectile"
      ],
      "ap": 1,
      "range": 320,
      "base": 3,
      "half": 10,
      "speed": 1000,
      "stacks": 1,
      "desc": "揮動鐵扇，扇形射出三根毒針：傷害很低，但每根打中的毒針都讓敵人＋1 層中毒（中毒每回合扣血，最多疊 50 層）"
    },
    "plume": {
      "name": "致命飛羽",
      "slot": "Q",
      "key": "q",
      "tags": [
        "projectile",
        "area"
      ],
      "ap": 1,
      "cooldown": 2,
      "range": 300,
      "base": 6,
      "lowBase": 11,
      "ring": 3,
      "ringR": 110,
      "stacks": 2,
      "lowStacks": 2,
      "mistR": 140,
      "mistStacks": 3,
      "speed": 520,
      "spin": 0.35,
      "desc": "丟出鐵扇，轉著飛到終點；碰到敵人或牆就停下，原地旋轉後向四周射出一圈毒針（範圍裡的敵人＋2 層中毒，同一個目標只算一次）"
    },
    "river": {
      "name": "向冥之河",
      "slot": "E",
      "key": "e",
      "tags": [
        "area"
      ],
      "ap": 1,
      "cooldown": 3,
      "radius": 210,
      "half": 34,
      "stacks": 2,
      "slow": 0.5,
      "knock": 90,
      "far": 260,
      "farR": 80,
      "heal": 0.08,
      "desc": "在身邊召喚顧問渡冥隱子，朝前方噴出一口毒霧：霧裡的敵人緩速 1 回合、＋2 層中毒；然後毒霧和顧問一起消失"
    },
    "yayoi": {
      "name": "彌生艷華",
      "slot": "W",
      "key": "w",
      "ultimate": true,
      "tags": [
        "projectile"
      ],
      "ap": 2,
      "charge": 5,
      "range": 460,
      "max": 5,
      "base": 13,
      "stacks": 1,
      "step": 0.16,
      "speed": 900,
      "slash": 22,
      "slashR": 340,
      "settle": 1.2,
      "settleMax": 15,
      "mistR": 80,
      "mistStacks": 2,
      "desc": "瞄準大範圍裡所有中毒的敵人，蓄力一回合；下一次輪到自己時連續揮扇射出淬毒苦無（最多 5 發，打中＋1 層中毒）",
      "crR": 330,
      "// crR": "啼哭之雀（使用者 11/23 修正）：以「最近的中毒目標」當方向，揮出一道大範圍的新月形斬擊（不是只砍那一個） 新月裡的敵人都會被砍（基礎傷害）；只有中毒的敵人才會一口氣結算剩下的中毒（高傷害） 形狀照使用者的圖１：斜斜的一彎新月，靠近姬的一端在身邊、另一端甩到遠方；劍氣是毒骷髏的浮世繪（圖３） 劍氣算揮砍，不受掩體影響（和扇形一樣）",
      "crThick": 130,
      "crNear": 290,
      "crTilt": -0.5
    }
  }
});
RPG.Data.add("char.phantom", {
  "id": "phantom",
  "name": "魅影",
  "letter": "影",
  "role": "近戰・怪盜（寶物）",
  "gacha": true,
  "noGifts": true,
  "// noGifts": "掠奪本能：不接受隊友給的道具（連線時背包「給予」要擋掉）",
  "profile": "本名不詳，以魅影為代號的怪盜，利用穿梭時空的能力來往各個時空盜竊，在許多時空掀起軒然大波。對她而言，這只是在實現作為寶物獵人對珍寶進行狩獵的生物本能，並沒有任何的過錯，而是沒有本事把握住自己珍貴事物的人應該負被盜竊的責任。",
  "desc": "以魅影為代號的怪盜。寶物越多傷害越高；用勾爪把自己拉到敵人或牆邊、對敵人寄出犯罪預告，最後甩動披風隱身突進，一邊斬擊一邊噴出財寶。",
  "labels": {
    "role": [
      "機動",
      "近戰"
    ],
    "range": "近戰",
    "dmg": [
      "物理"
    ]
  },
  "style": {
    "role": "近戰・怪盜（寶物）",
    "text": "寶物越多越強的怪盜：每件寶物讓傷害 +6%，夜幕降臨的追擊次數也照寶物數量算。怪盜勾爪把自己拉到敵人身邊、或拉到牆邊脫身；魅影敬上的預告信讓敵人受到的傷害變多。不接受隊友給的道具——想要的東西，她自己偷。"
  },
  "stats": {
    "hp": 84,
    "mp": 40,
    "atk": 15,
    "df": 3,
    "spd": 12,
    "ap": 6
  },
  "growth": {
    "hp": 4,
    "mp": 1,
    "atk": 0.9,
    "df": 0.3,
    "spd": 0.1
  },
  "mpRegen": 0,
  "field": {
    "basicRange": 110,
    "q": {
      "name": "怪盜勾爪",
      "type": "jet",
      "cd": 18,
      "dist": 200,
      "desc": "朝指定方向射出勾爪，把自己拉過去（可以越過矮牆）"
    }
  },
  "basic": "stab",
  "// basic": "個性台詞（使用者提供；lines 是空的就不會說話） 戰鬥台詞（barks）在 js/data/lines.js 的 battle（js/lines.js 會放回這裡）",
  "ultimate": "nightfall",
  "hud": {
    "left": "grapple",
    "center": "nightfall",
    "right": "notice"
  },
  "passive": {
    "name": "掠奪本能",
    "desc": "每件寶物（寶物欄）讓造成的傷害 +6%（最多 6 件＝+36%）。無法接受任何來自隊友給予的道具",
    "per": 0.06
  },
  "upgrades": {
    "q": {
      "skill": "grapple",
      "tiers": [
        [
          {
            "id": "longline",
            "name": "長索",
            "desc": "怪盜勾爪的射程 ×1.4"
          },
          {
            "id": "pick",
            "name": "順手牽羊",
            "desc": "勾到敵人時順手摸走它的東西：那個敵人虛弱 1 回合（造成的傷害 ×0.75）"
          }
        ],
        [
          {
            "id": "kick",
            "name": "飛身踢",
            "desc": "被勾爪拉到敵人身邊時，順勢把它踢開"
          },
          {
            "id": "spare",
            "name": "游刃有餘",
            "desc": "勾爪勾到東西（敵人、隊友、場景）時，退還 1 行動點"
          }
        ]
      ]
    },
    "e": {
      "skill": "notice",
      "tiers": [
        [
          {
            "id": "twin",
            "name": "雙重預告",
            "desc": "多射出一張預告信，寄給離第一個目標最近的另一個敵人"
          },
          {
            "id": "declare",
            "name": "宣戰",
            "desc": "預告持續 2 回合，被預告的敵人受到的傷害 ×1.35（原本 ×1.25）"
          }
        ],
        [
          {
            "id": "panic",
            "name": "恐慌",
            "desc": "被預告的敵人下一回合少 1 行動點"
          },
          {
            "id": "done",
            "name": "預告達成",
            "desc": "被預告的敵人倒下時，大招充能 +2，在自己的回合還會退還 1 行動點"
          }
        ]
      ]
    },
    "w": {
      "skill": "nightfall",
      "tiers": [
        [
          {
            "id": "spoils",
            "name": "豐厚戰果",
            "desc": "甩動披風隱形後不突進，而是向一個方向再次甩動披風，財寶像海浪一樣持續潑灑出去——寶物越多灑得越久；所有財寶只打中一個目標時，有對單補正傷害（×1.6）"
          },
          {
            "id": "dawn",
            "name": "清晨終幕",
            "desc": "隱身連斬（1＋寶物數，最多 7 次），每一斬都穿越目標、沿路炸開名字煙火 P・H・A・N・T・O・M（第幾斬就放幾朵）；最後一斬一定是 M：更大的煙火、更高的傷害"
          }
        ]
      ]
    }
  },
  "tune": [
    [
      "掠奪本能 每件寶物增傷",
      "passive",
      "per",
      0,
      0.2,
      0.01
    ],
    [
      "匕首刺擊 基礎",
      "stab",
      "base",
      0,
      40,
      1
    ],
    [
      "匕首刺擊 長度",
      "stab",
      "length",
      60,
      240,
      5
    ],
    [
      "怪盜勾爪 射程",
      "grapple",
      "range",
      120,
      600,
      10
    ],
    [
      "怪盜勾爪 勾到敵人的傷害",
      "grapple",
      "base",
      0,
      30,
      1
    ],
    [
      "魅影敬上 基礎",
      "notice",
      "base",
      0,
      30,
      1
    ],
    [
      "魅影敬上 預告倍率",
      "notice",
      "mark",
      1,
      2,
      0.05
    ],
    [
      "夜幕降臨 X 斬擊 基礎",
      "nightfall",
      "base",
      0,
      60,
      1
    ],
    [
      "夜幕降臨 追擊 基礎",
      "nightfall",
      "chase",
      0,
      40,
      1
    ],
    [
      "夜幕降臨 噴出財寶 基礎",
      "nightfall",
      "spray",
      0,
      30,
      1
    ],
    [
      "豐厚戰果 每枚財寶",
      "nightfall",
      "coin",
      0,
      20,
      1
    ],
    [
      "豐厚戰果 每件寶物多灑幾秒",
      "nightfall",
      "wavePer",
      0,
      1,
      0.05
    ],
    [
      "清晨終幕 每一斬",
      "nightfall",
      "dawnSlash",
      0,
      30,
      1
    ],
    [
      "清晨終幕 沿路煙火",
      "nightfall",
      "dawnBlast",
      0,
      20,
      1
    ],
    [
      "清晨終幕 最後的 M 斬擊",
      "nightfall",
      "finalBase",
      0,
      60,
      1
    ],
    [
      "清晨終幕 M 煙火",
      "nightfall",
      "finalBlast",
      0,
      40,
      1
    ]
  ],
  "skills": {
    "stab": {
      "name": "匕首刺擊",
      "slot": "普攻",
      "key": "a",
      "tags": [
        "melee"
      ],
      "ap": 1,
      "length": 115,
      "width": 46,
      "base": 12,
      "desc": "用短刀向前突刺，打到前方細長範圍裡的敵人"
    },
    "grapple": {
      "name": "怪盜勾爪",
      "slot": "Q",
      "key": "q",
      "tags": [
        "melee"
      ],
      "ap": 1,
      "cooldown": 2,
      "range": 300,
      "base": 6,
      "kick": 80,
      "desc": "朝一個方向射出勾爪：勾到敵人或地圖場景（障礙物、場地邊緣）就把自己拉過去；勾到隊友可以偷走對方的一個小技能，下一次按 Q 不花行動點地放一次"
    },
    "notice": {
      "name": "魅影敬上",
      "slot": "E",
      "key": "e",
      "tags": [
        "projectile"
      ],
      "ap": 1,
      "cooldown": 2,
      "range": 440,
      "base": 5,
      "mark": 1.25,
      "speed": 900,
      "desc": "射出一張犯罪預告信，打中的第一個單位——敵人：被預告 1 回合（受到的所有攻擊傷害 ×1.25）；隊友：被預告而防備魅影，移動範圍 ×1.35"
    },
    "nightfall": {
      "name": "夜幕降臨",
      "slot": "W",
      "key": "w",
      "ultimate": true,
      "tags": [
        "melee",
        "area"
      ],
      "ap": 2,
      "charge": 5,
      "range": 380,
      "base": 18,
      "chase": 9,
      "spray": 5,
      "sprayR": 120,
      "step": 0.2,
      "coin": 5,
      "coinHalf": 22,
      "coinRange": 360,
      "coinSpeed": 520,
      "solo": 1.6,
      "waveBase": 0.8,
      "wavePer": 0.35,
      "waveRate": 7,
      "dawnStep": 0.32,
      "dawnReach": 120,
      "dawnSlash": 6,
      "dawnBlast": 2,
      "dawnBlastPer": 0.5,
      "dawnR": 60,
      "finalBase": 12,
      "finalPer": 3,
      "finalBlast": 8,
      "finalBlastPer": 1,
      "finalR": 120,
      "desc": "甩動披風隱藏自己，突進到一個敵人身邊揮出 X 形斬擊；有幾件寶物就追擊幾次，每一斬都向周圍噴出財寶，打到旁邊的敵人"
    }
  }
});
RPG.Data.add("char.vivilla", {
  "id": "vivilla",
  "name": "薇薇拉",
  "color": "#3d9a5b",
  "role": "輔助・使用魔力",
  "profile": "居住一處神奇世界的少女，與蘑菇作伴，有些慵懶怕事，不太擅長人際互動，被意外捲入時空亂流後在尋找回家的方法。",
  "desc": "使用魔力的輔助角色。投擲會延遲爆炸的蘑菇：炸到敵人會降低防禦，炸到自己人可以回血；還能種下蘑菇陷阱、長出嘲諷周圍小怪的巨大蘑菇。",
  "labels": {
    "role": [
      "輔助",
      "控制"
    ],
    "range": "遠程",
    "dmg": [
      "魔力",
      "治療"
    ]
  },
  "style": {
    "role": "輔助・蘑菇（魔力）",
    "text": "站在後排丟蘑菇的輔助。蘑菇會延遲爆炸：炸到敵人降低防禦，炸到自己人回血；再用蘑菇陷阱封住路線、讓巨大蘑菇嘲諷周圍的小怪。靠預判敵人的位置取勝。"
  },
  "stats": {
    "hp": 70,
    "mp": 100,
    "atk": 14,
    "df": 4,
    "spd": 11,
    "ap": 6
  },
  "growth": {
    "hp": 3.2,
    "mp": 3,
    "atk": 0.75,
    "df": 0.3,
    "spd": 0.1
  },
  "mpRegen": 0.35,
  "// mpRegen": "每次輪到自己時回復最大魔力的 35%",
  "passive": {
    "name": "加急治療",
    "desc": "對生命低於 45% 的目標，治療效果翻倍（對自己無效）",
    "threshold": 0.45
  },
  "field": {
    "basicRange": 280,
    "q": {
      "name": "拋出蘑菇",
      "type": "heal",
      "sound": "sounds/vivilla-throw.mp3",
      "cd": 45,
      "range": 280,
      "heal": 0.15,
      "self": "我開動了",
      "other": "這個給你...",
      "desc": "拋出蘑菇，少量治療隊友（目前只有自己）"
    }
  },
  "basic": "toss",
  "ultimate": "bloom",
  "hud": {
    "left": "run",
    "center": "bloom",
    "right": "dose"
  },
  "upgrades": {
    "q": {
      "skill": "run",
      "tiers": [
        [
          {
            "id": "farm",
            "name": "菇菇農場",
            "desc": "普攻的蘑菇丟到種下的蘑菇上會形成菇菇農場：爆炸範圍變大（×1.6），而且爆炸時會幫範圍內的我方回血"
          },
          {
            "id": "daze",
            "name": "迷幻菇菇",
            "desc": "菇菇快跑的蘑菇爆炸時，被炸到的敵人下一次輪到時行動點 −1"
          }
        ],
        [
          {
            "id": "mine",
            "name": "菇菇地雷",
            "desc": "種下的蘑菇感應範圍 ×1.5、爆炸範圍 ×1.3"
          },
          {
            "id": "sprint",
            "name": "全速奔跑",
            "desc": "菇菇快跑的位移距離 ×2，而且下一個行動的速度 ×1.3"
          }
        ]
      ]
    },
    "e": {
      "skill": "dose",
      "tiers": [
        [
          {
            "id": "hormone",
            "name": "生長激素",
            "desc": "加大劑量改成：下一次普攻一次拋出三顆蘑菇（每顆都是一般威力）"
          },
          {
            "id": "concentrate",
            "name": "濃縮劑量",
            "desc": "加大劑量的倍率從 ×1.8 提高到 ×2.5"
          }
        ],
        [
          {
            "id": "extend",
            "name": "藥效延長",
            "desc": "加大劑量的效果持續兩次普攻"
          },
          {
            "id": "reflux",
            "name": "魔力回流",
            "desc": "被加大劑量強化的普攻炸到敵人時，回復 15 點魔力"
          }
        ]
      ]
    },
    "w": {
      "skill": "bloom",
      "tiers": [
        [
          {
            "id": "splash",
            "name": "胞子潑灑",
            "desc": "巨大蘑菇被攻擊時，會主動朝周圍噴出胞子"
          },
          {
            "id": "thrive",
            "name": "欣欣向榮",
            "desc": "普攻的蘑菇可以幫巨大蘑菇補血（補血量 ×2）"
          }
        ]
      ]
    }
  },
  "tune": [
    [
      "每回合回復魔力（比例）",
      "char",
      "mpRegen",
      0,
      1,
      0.05
    ],
    [
      "加急治療 生命門檻",
      "passive",
      "threshold",
      0,
      1,
      0.05
    ],
    [
      "投擲 距離",
      "toss",
      "range",
      100,
      500,
      10
    ],
    [
      "投擲 爆炸半徑",
      "toss",
      "radius",
      30,
      160,
      5
    ],
    [
      "投擲 引信（秒）",
      "toss",
      "fuse",
      0.2,
      3,
      0.1
    ],
    [
      "投擲 基礎傷害",
      "toss",
      "base",
      1,
      40,
      1
    ],
    [
      "投擲 補血量",
      "toss",
      "heal",
      0,
      40,
      1
    ],
    [
      "投擲 破防倍率（越小越破）",
      "toss",
      "defDownMult",
      0.1,
      1,
      0.05
    ],
    [
      "菇菇快跑 魔力",
      "run",
      "mp",
      0,
      60,
      1
    ],
    [
      "菇菇快跑 位移距離",
      "run",
      "dash",
      0,
      300,
      10
    ],
    [
      "菇菇快跑 爆炸傷害",
      "run",
      "base",
      1,
      40,
      1
    ],
    [
      "菇菇快跑 減速倍率",
      "run",
      "slowMult",
      0.1,
      1,
      0.05
    ],
    [
      "加大劑量 魔力",
      "dose",
      "mp",
      0,
      60,
      1
    ],
    [
      "加大劑量 倍率",
      "dose",
      "mult",
      1,
      4,
      0.1
    ],
    [
      "菇菇快長 魔力",
      "bloom",
      "mp",
      0,
      100,
      1
    ],
    [
      "巨大蘑菇 生命（自身生命比例）",
      "bloom",
      "hpRatio",
      0.1,
      2,
      0.05
    ],
    [
      "巨大蘑菇 胞子半徑",
      "bloom",
      "sporeRadius",
      50,
      300,
      10
    ],
    [
      "巨大蘑菇 胞子傷害",
      "bloom",
      "sporeBase",
      1,
      30,
      1
    ],
    [
      "巨大蘑菇 持續（回合）",
      "bloom",
      "turns",
      1,
      8,
      1
    ]
  ],
  "skills": {
    "toss": {
      "name": "投擲蘑菇",
      "slot": "普攻",
      "key": "a",
      "aimAlly": true,
      "// aimAlly": "點自己或巨大蘑菇：直接丟過去補血",
      "tags": [
        "projectile",
        "area"
      ],
      "ap": 1,
      "range": 280,
      "radius": 70,
      "base": 9,
      "heal": 8,
      "flight": 0.35,
      "fuse": 0.8,
      "// fuse": "飛行時間＋落地後的引信（秒）",
      "defDownMult": 0.7,
      "// defDownMult": "炸到的敵人防禦 ×0.7（到下一回合結束）",
      "projectileSpeed": 450,
      "hormoneSpread": 70,
      "// hormoneSpread": "生長激素：三顆蘑菇彼此的距離",
      "sounds": {
        "throw": "sounds/vivilla-throw.mp3",
        "boom": "sounds/vivilla-boom.mp3"
      },
      "desc": "投出蘑菇，落地後過一下才爆炸。炸到敵人造成較低的傷害並降低防禦；炸到自己（或我方）會回血。按 A 可以丟到地面上，點敵人直接丟向敵人"
    },
    "run": {
      "name": "菇菇快跑",
      "slot": "Q",
      "key": "q",
      "tags": [
        "projectile",
        "area"
      ],
      "ap": 1,
      "mp": 15,
      "cooldown": 2,
      "range": 220,
      "dash": 90,
      "trigger": 50,
      "blast": 90,
      "base": 12,
      "slowMult": 0.6,
      "maxTraps": 3,
      "turns": 4,
      "farmMult": 1.6,
      "farmHeal": 10,
      "mineTrigger": 1.5,
      "mineBlast": 1.3,
      "sprintMult": 1.3,
      "desc": "朝前方丟出一顆蘑菇種在地上，自己往反方向退一小段。範圍內有敵人時蘑菇立刻爆炸，讓敵人麻痺（減速）"
    },
    "dose": {
      "name": "加大劑量",
      "slot": "E",
      "key": "e",
      "tags": [
        "buff"
      ],
      "ap": 1,
      "mp": 20,
      "cooldown": 3,
      "mult": 1.8,
      "multHigh": 2.5,
      "refluxMp": 15,
      "desc": "強化下一次普攻：傷害與補血量 ×1.8"
    },
    "bloom": {
      "name": "菇菇快長",
      "slot": "W",
      "key": "w",
      "ultimate": true,
      "tags": [
        "summon",
        "area"
      ],
      "ap": 2,
      "mp": 40,
      "charge": 6,
      "range": 300,
      "hpRatio": 0.6,
      "// hpRatio": "巨大蘑菇生命 = 薇薇拉最大生命 × 0.6",
      "sporeRadius": 140,
      "sporeBase": 7,
      "slowMult": 0.6,
      "turns": 3,
      "tauntRadius": 220,
      "// tauntRadius": "範圍嘲諷：這個範圍內的小怪（不含 Boss）都會打巨大蘑菇",
      "sounds": {
        "spore": "sounds/vivilla-spore.mp3"
      },
      "desc": "在指定位置長出巨大蘑菇（召喚物）。敵人在周圍開始回合時會被胞子打到並麻痺；嘲諷周圍範圍內的小怪（對 Boss 無效），血量不高會被破壞"
    }
  }
});
RPG.Data.add("char.youyan", {
  "id": "youyan",
  "name": "悠魘",
  "letter": "悠",
  "role": "中距離・魔法少女（魔力）",
  "gacha": true,
  "profile": "來自■■■■的魔法少女！和使魔咕哩咕妞簽訂契約後使用神奇的魔法守護愛與正義！",
  "profileHidden": "來自鮫島事件時空的少女，位於那裏的「異常現象」吃掉了她的人格，她成了某個高危異常現象的容器，她的認知被修改成了一位魔法少女，咕哩咕妞並不需要寄生在人類身上生存，只是對於一位為了虛假的幻象活著的人，感到有趣而已",
  "// profileHidden": "名牌架上，滑鼠移到簡介上才會出現（黑底紅字）",
  "desc": "揮動法杖的魔法少女。法陣困住敵人再噴出光束、湊滿三顆魔法結晶一起射擊；普攻也要花魔力，不夠就用生命支付。大招吸取敵人的生命變身成「魘」，所有技能大幅強化，但只能用生命支付、無法回復。",
  "labels": {
    "role": [
      "遠程"
    ],
    "range": "中距離",
    "dmg": [
      "魔力"
    ]
  },
  "style": {
    "role": "中距離・魔法少女（魔力）",
    "text": "用法陣把敵人關起來、等光束噴發的魔法少女。法陣裡的敵人走不出來，但我方也打不到裡面，要算好時機；魔法結晶湊滿三顆就一起射出。魔力不夠時會用生命支付。大招吸取敵人的生命變身，變身後的技能強得多，代價是只能用生命、無法回復。"
  },
  "stats": {
    "hp": 70,
    "mp": 70,
    "atk": 15,
    "df": 2,
    "spd": 11,
    "ap": 6
  },
  "growth": {
    "hp": 3.4,
    "mp": 2.2,
    "atk": 0.9,
    "df": 0.25,
    "spd": 0.1
  },
  "mpRegen": 0.25,
  "field": {
    "basicRange": 120,
    "q": {
      "name": "使魔的耳語",
      "type": "sense",
      "cd": 25,
      "charge": 1,
      "radius": 480,
      "yes": "（咕哩咕妞在耳邊竊笑）",
      "no": "（咕哩咕妞安靜了下來）",
      "desc": "使魔咕哩咕妞在耳邊說話，察覺周遭有沒有陷阱或魔物"
    }
  },
  "basic": "staff",
  "// basic": "個性台詞（使用者提供）：每個事件的 lines，chance＝說出來的機率。lines 空著＝不說話 戰鬥台詞（barks）在 js/data/lines.js 的 battle（js/lines.js 會放回這裡）",
  "ultimate": "dream",
  "hud": {
    "left": "circle",
    "center": "dream",
    "right": "crystal"
  },
  "passive": {
    "desc": "普攻也花魔力；魔力不夠時用同樣多的生命支付（最多用到剩一半生命）。變身成魘之後：只用生命支付、無法回復生命，生命耗盡就變回一半生命的悠",
    "floor": 0.5,
    "// floor": "為愛奉獻：用生命支付時，最多用到剩下這個比例"
  },
  "upgrades": {
    "q": {
      "skill": "circle",
      "tiers": [
        [
          {
            "id": "sturdy",
            "name": "加固法陣",
            "desc": "法陣的耐久 ×1.6"
          },
          {
            "id": "wide",
            "name": "擴大法陣",
            "desc": "法陣的半徑 ×1.25"
          }
        ],
        [
          {
            "id": "burst",
            "name": "聖光爆發",
            "desc": "法陣噴出的光束傷害 ×1.35"
          },
          {
            "id": "chain",
            "name": "反撲法陣",
            "desc": "法陣被打壞時，噴出的光束不會變弱"
          }
        ]
      ]
    },
    "e": {
      "skill": "crystal",
      "tiers": [
        [
          {
            "id": "sharp",
            "name": "鋒利結晶",
            "desc": "結晶射擊的傷害 ×1.3"
          },
          {
            "id": "twin",
            "name": "雙生結晶",
            "desc": "每次做出兩顆結晶"
          }
        ],
        [
          {
            "id": "spread",
            "name": "分散射擊",
            "desc": "星星（肉團）打中時炸開，打到周圍的敵人"
          },
          {
            "id": "pierceStar",
            "name": "貫穿之星",
            "desc": "星星（肉團）穿過路上所有的敵人"
          }
        ]
      ]
    },
    "w": {
      "skill": "dream",
      "tiers": [
        [
          {
            "id": "guri",
            "name": "咕哩咕妞",
            "desc": "大招要充能三輪（36 次）才能放——前兩輪充滿了也沒有效果，大招會慢慢由夢想變身被侵蝕成咕哩咕妞。吸完血不會變成魘，而是變成巨大的咕哩咕妞（不可操作）。動畫結束後消耗所有生命，對全地圖的敵人造成巨大傷害，然後變回悠"
          },
          {
            "id": "mine",
            "name": "我的夢想",
            "desc": "變身後再被粉紅色的星星罩住，變成在兩個樣子之間閃爍的型態（其實還是魘）；每次用技能，身邊都會炸開一圈粉紅星星，打到周圍的敵人"
          }
        ]
      ]
    }
  },
  "tune": [
    [
      "每回合回復魔力（比例）",
      "char",
      "mpRegen",
      0,
      1,
      0.05
    ],
    [
      "為愛奉獻 生命下限（比例）",
      "passive",
      "floor",
      0,
      0.9,
      0.05
    ],
    [
      "揮動法杖 魔力",
      "staff",
      "mp",
      0,
      30,
      1
    ],
    [
      "揮動法杖 每下基礎",
      "staff",
      "base",
      0,
      30,
      0.5
    ],
    [
      "魔導法陣 魔力",
      "circle",
      "mp",
      0,
      80,
      1
    ],
    [
      "魔導法陣 半徑",
      "circle",
      "radius",
      50,
      250,
      5
    ],
    [
      "魔導法陣 光束基礎",
      "circle",
      "beam",
      1,
      60,
      1
    ],
    [
      "魔法結晶 魔力",
      "crystal",
      "mp",
      0,
      60,
      1
    ],
    [
      "魔法結晶 每顆基礎",
      "crystal",
      "base",
      1,
      40,
      1
    ],
    [
      "夢想變身 每下吸取基礎",
      "dream",
      "base",
      1,
      30,
      1
    ]
  ],
  "skills": {
    "staff": {
      "name": "揮動法杖",
      "yanName": "人格抽離",
      "slot": "普攻",
      "key": "a",
      "tags": [
        "melee"
      ],
      "ap": 1,
      "mp": 5,
      "yanHp": 4,
      "radius": 120,
      "halfDeg": 50,
      "base": 2,
      "atkScale": 0.24,
      "// atkScale": "悠比較弱、魘比較強（拉開兩個型態的差距）",
      "yanRadius": 150,
      "yanHalfDeg": 65,
      "yanBase": 6,
      "yanScale": 0.65,
      "desc": "揮動法杖，打到前方短距離扇形裡的敵人（也要花魔力；魘：人格抽離，範圍更大、傷害更高，花生命）。身邊有三顆結晶時，改成消耗三顆結晶射出一顆星星（魘：一顆長著眼睛的肉團）",
      "starRange": 560,
      "starWidth": 34,
      "starBlast": 90
    },
    "circle": {
      "name": "魔導法陣",
      "yanName": "血肉囚牢",
      "slot": "Q",
      "key": "q",
      "tags": [
        "area"
      ],
      "ap": 1,
      "mp": 25,
      "yanHp": 14,
      "cooldown": 3,
      "range": 380,
      "radius": 110,
      "yanRadius": 140,
      "hp": 30,
      "yanHpWall": 50,
      "beam": 14,
      "yanBeam": 34,
      "desc": "在指定位置創造法陣：整個被關在裡面的敵人走不出去，但我方也打不到裡面的敵人（攻擊會打在法陣上）。下次輪到自己時，法陣向上噴出光束；法陣被打壞會提早噴出較弱的光束"
    },
    "crystal": {
      "name": "魔法結晶",
      "yanName": "詭異血繭",
      "slot": "E",
      "key": "e",
      "tags": [],
      "ap": 1,
      "mp": 15,
      "yanHp": 8,
      "base": 5,
      "atkScale": 0.16,
      "yanBase": 15,
      "yanScale": 0.5,
      "need": 3,
      "// need": "星星＝三顆的份量：悠約 18、魘約 54",
      "desc": "做出一顆魔法結晶繞在身邊（最多三顆）。滿三顆時，普攻會消耗掉三顆，射出一顆星星（魘：詭異血繭，射出一顆長著眼睛的肉團，傷害更高）"
    },
    "dream": {
      "name": "夢想變身",
      "hiddenName": "攝食至死",
      "slot": "W",
      "key": "w",
      "ultimate": true,
      "tags": [
        "melee"
      ],
      "ap": 2,
      "charge": 12,
      "range": 380,
      "base": 4,
      "atkScale": 0.22,
      "ticks": 10,
      "gain": 0.6,
      "// gain": "使用者 11/22 下修：吸取的傷害和回復都變少",
      "desc": "伸出觸手吸取指定的敵人：回復造成傷害的六成生命，回到滿血或回復了一半生命就變身成「魘」（所有技能換成隱藏名、大幅強化；只用生命支付、無法回復；生命耗盡變回悠：生命補滿，但這場戰鬥的最大生命少掉 25%）。魘型態不能使用；一場戰鬥最多變身三次。充能每 3 次唸一段變身詠唱"
    }
  }
});
RPG.Data.add("char.zhimeng", {
  "id": "zhimeng",
  "name": "織夢",
  "letter": "織",
  "role": "中距離・召喚（操偶師）",
  "gacha": true,
  "profile": "繼承了操偶師家族操縱具有靈魂的人偶的能力的大小姐，因為製作人偶的缺乏，她的家人不惜將新來的保鑣和管家殘忍的製成人偶，然而織夢的絲線卻能讀取木偶的記憶，人偶的記憶讓她幾近瘋狂，逐漸成為了一位強烈追求樂趣的人。",
  "desc": "操偶師家族的大小姐。用絲線操縱三隻人偶跳舞：保鑣（坦克）、管家（平均）、女僕（高傷害）。人偶先行移動，站得越遠轉的範圍越大。重擊打向織夢時人偶會衝過來替她擋，有人偶在場上她就不會倒下；跳太多舞，人偶的靈魂會磨損、變得脆弱。",
  "labels": {
    "role": [
      "中距離",
      "遠程"
    ],
    "range": "中距離",
    "dmg": [
      "召喚物"
    ]
  },
  "style": {
    "role": "中距離・召喚（操偶師）",
    "text": "生命低、攻擊高。三隻人偶有自己的行動點（只能移動），先把人偶擺到敵人身邊，再讓牠們一起跳舞：一同共舞、優雅躍動、重回舞台、真夢劇團都靠人偶的位置決定打不打得到——站位擺得好才打得滿。超過她最大生命 25% 的重擊，人偶會自動衝過來替她擋（保鑣先擋），人偶在場上時她最低只會剩 1 生命；跳太多舞的人偶會累積靈魂磨損（受到的傷害變高），休息一下就會恢復。人偶不滿三隻時，大招變成重新開幕（補齊人偶）。"
  },
  "stats": {
    "hp": 56,
    "mp": 60,
    "atk": 20,
    "df": 2,
    "spd": 12,
    "ap": 6
  },
  "growth": {
    "hp": 3,
    "mp": 1.5,
    "atk": 1.1,
    "df": 0.2,
    "spd": 0.1
  },
  "mpRegen": 0.15,
  "field": {
    "basicRange": 220,
    "q": {
      "name": "人偶巡演",
      "type": "lure",
      "art": "puppet",
      "lureSay": "",
      "cd": 30,
      "range": 480,
      "speed": 150,
      "radius": 200,
      "follow": 400,
      "linger": 2.5,
      "desc": "朝指定方向放出一隻跳著舞的人偶。人偶附近的魔物會被吸引，跟著它走一段距離（之後一陣子不會追人）"
    }
  },
  "basic": "dance",
  "// basic": "個性台詞（使用者提供；lines 是空的就不會說話） 戰鬥台詞（barks）在 js/data/lines.js 的 battle（js/lines.js 會放回這裡）",
  "ultimate": "troupe",
  "hud": {
    "left": "leap",
    "center": "troupe",
    "right": "recall"
  },
  "passive": {
    "name": "偶來幫忙",
    "guardAt": 0.25,
    "guardRange": 200,
    "desc": "開戰時自動召喚三隻人偶：保鑣（坦克・手套）、管家（平均・西洋劍）、女僕（高傷害・菜刀）。織夢受到超過最大生命 25% 的傷害時，200 內的人偶自動衝過來替她擋下這一下（保鑣→管家→女僕）；場上還有人偶時，織夢的生命最低只會到 1。輪到織夢時人偶先行：先移動人偶（各 3 行動點，點人偶選它、再點地面），按「人偶就位」或用完人偶的行動點，再換織夢行動。跳舞會累積靈魂磨損（每層受到的傷害 +6%），沒跳舞的回合退 2 層"
  },
  "upgrades": {
    "w": {
      "skill": "troupe",
      "tiers": [
        [
          {
            "id": "spotlight",
            "name": "舞台焦點",
            "desc": "真夢劇團的第一段舞步，把範圍內的敵人往圓心擊退"
          },
          {
            "id": "leadrole",
            "name": "台上的主角",
            "desc": "織夢自己也站在圓形舞台裡時，真夢劇團造成的傷害有 30% 轉成魔力"
          }
        ]
      ]
    }
  },
  "tune": [
    [
      "偶來幫忙 守護門檻（最大生命比例）",
      "passive",
      "guardAt",
      0.05,
      1,
      0.05
    ],
    [
      "偶來幫忙 守護距離",
      "passive",
      "guardRange",
      50,
      600,
      10
    ],
    [
      "一同共舞 每隻傷害",
      "dance",
      "base",
      1,
      40,
      1
    ],
    [
      "甩動絲線 傷害",
      "dance",
      "whipBase",
      1,
      40,
      1
    ],
    [
      "優雅躍動 軌跡傷害",
      "leap",
      "trailBase",
      1,
      40,
      1
    ],
    [
      "優雅躍動 落地傷害",
      "leap",
      "landBase",
      1,
      40,
      1
    ],
    [
      "重回舞台 每圈傷害",
      "recall",
      "base",
      1,
      30,
      1
    ],
    [
      "一同共舞 每下追擊",
      "dance",
      "followBase",
      1,
      20,
      1
    ],
    [
      "真夢劇團 開幕旋轉",
      "troupe",
      "base0",
      1,
      40,
      1
    ],
    [
      "真夢劇團 每隻跳舞（整個圓）",
      "troupe",
      "ring",
      1,
      40,
      1
    ],
    [
      "真夢劇團 每隻跳舞（圓心）",
      "troupe",
      "core",
      1,
      40,
      1
    ],
    [
      "真夢劇團 落幕・保鑣下砸",
      "troupe",
      "finGuard",
      1,
      60,
      1
    ],
    [
      "真夢劇團 落幕・管家每一刺",
      "troupe",
      "finButler",
      1,
      60,
      1
    ],
    [
      "真夢劇團 落幕・女僕致命一刀",
      "troupe",
      "finMaid",
      1,
      120,
      1
    ]
  ],
  "// dollGrow": "人偶技能（一同共舞、優雅躍動、重回舞台、真夢劇團）每一下的傷害＝基礎 ×（c0＋攻擊力×c1），攻擊力只算這一次（使用者 12/27：成長曲線）；乘上 atkOnceK 1.1 之後，Lv1 約 ×1.2（和原本一樣）、Lv60 約 ×4",
  "dollGrow": { "c0": 0.306, "c1": 0.0392 },
  "skills": {
    "dance": {
      "name": "一同共舞",
      "slot": "普攻",
      "key": "a",
      "tags": [
        "summon",
        "area"
      ],
      "ctrlUse": true,
      "// ctrlUse": "人偶先行結束後（人偶沒有行動點了）點人偶＝一同共舞（battle-ui.js）",
      "ap": 1,
      "base": 9,
      "rMin": 56,
      "rMax": 150,
      "rPer": 0.2,
      "step": 0.32,
      "followBase": 4,
      "whipBase": 11,
      "whipRange": 230,
      "whipHalf": 38,
      "desc": "點一隻人偶使用：人偶由近到遠依序旋轉，離織夢越遠轉得越大。轉完之後追擊轉到的敵人（打到好幾個就打血最多的）：這回合第幾個移動的，就追擊幾下——保鑣揮拳、管家突刺、女僕連砍。靈魂磨損 +1。沒有人偶時＝甩動絲線（前方扇形）"
    },
    "leap": {
      "name": "優雅躍動",
      "slot": "Q",
      "key": "q",
      "tags": [
        "summon",
        "area"
      ],
      "ap": 1,
      "mp": 10,
      "cooldown": 2,
      "dist": 260,
      "trailWidth": 46,
      "trailBase": 7,
      "landR": 72,
      "landBase": 12,
      "rhapsody": {
        "dist": 380,
        "per": 0.15,
        "max": 0.75,
        "wear": 3
      },
      "vigil": {
        "wear": 1,
        "slow": 0.6,
        "heal": 0.1,
        "healMax": 3
      },
      "desc": "所有人偶朝同一個方向跳躍（各自往前 260），留下一串花瓣。跳躍的軌跡（寬 46）和落地點（半徑 72）都會造成傷害：保鑣落地重踩（範圍大、把敵人推開）、管家一路突刺（軌跡傷害高）、女僕往下劈（落地範圍小、很痛）。靈魂磨損 +2。命路特化：狂想躍動（喜劇）／守夜的舞步（悲劇）"
    },
    "recall": {
      "name": "重回舞台",
      "slot": "E",
      "key": "e",
      "tags": [
        "summon",
        "area"
      ],
      "ap": 1,
      "mp": 10,
      "cooldown": 3,
      "ring": 66,
      "spinR": 78,
      "base": 6,
      "pullWidth": 40,
      "pullBase": 5,
      "per": 140,
      "maxSpins": 4,
      "encore": {
        "per": 100,
        "maxSpins": 6,
        "dmgPer": 0.1,
        "dmgMax": 0.6,
        "wear": 3
      },
      "homing": {
        "heal": 0.3,
        "shield": 0.15,
        "soul": 3
      },
      "desc": "把所有人偶拉回自己身邊旋轉。拉回來的路上撞到的敵人受到傷害；人偶原本離得越遠，回到身邊轉得越久（每 140 距離多轉一圈，最多 4 圈），每圈傷害身邊（半徑 78）的敵人。管家被拉回來時一路穿刺（路上的傷害高）、女僕回來後亂刀旋轉（每圈傷害高）、保鑣的拳把身邊的敵人推開。靈魂磨損 +2。命路特化：盛大安可（喜劇）／歸巢的人偶（悲劇）"
    },
    "troupe": {
      "name": "真夢劇團",
      "slot": "W",
      "key": "w",
      "ultimate": true,
      "tags": [
        "summon",
        "area"
      ],
      "ap": 2,
      "mp": 25,
      "charge": 5,
      "coreR": 96,
      "stageR": 190,
      "// stageR": "使用者 12/25 簡化：舞台的範圍固定，人偶的站位只決定舞台的位置（三隻人偶的中心點）",
      "push": 80,
      "steal": 0.3,
      "base0": 6,
      "ring": 5,
      "core": 8,
      "// core": "開幕的旋轉（整個圓）；每隻人偶的一段舞（整個圓＋圓心）",
      "finGuard": 10,
      "finPush": 70,
      "finButler": 12,
      "finMaid": 36,
      "// finMaid": "落幕：保鑣下砸（擊退）、管家每個敵人一刺、女僕對血最多的一刀（主力）",
      "reopenAp": 2,
      "desc": "要三隻人偶才能開（不滿三隻＝重新開幕：補齊人偶，下次輪到織夢時出場）。舞台開在三隻人偶的中間（範圍固定，半徑 190）：人偶旋轉圍出舞台，再依序跳舞——保鑣的頓點、管家的節奏、女僕的旋律，每隻都打一次整個圓＋圓心。最後女僕落幕：對舞台裡血最多的敵人致命一刀（最痛）。靈魂磨損 +3"
    }
  }
});
