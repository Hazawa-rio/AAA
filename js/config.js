/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/config.js": "20270101013322" });
// 共用數值。角色自己的數值在 js/characters/ 裡。
// 標「暫定」的都只是讓測試能跑的值。
window.RPG = window.RPG || {};

const WOLF_HELP = "<b>魔狼</b>：成群行動。<b>撕咬</b>＝貼身的短紅框・<b>飛撲</b>＝很長的紅框，打完會衝到終點<br><b>草叢</b>：站在裡面的單位（敵我都一樣）受到攻擊時 40% 打空；任何攻擊碰到草叢都會把它破壞";

RPG.CONFIG = {
  arena: { w: 1280, h: 720 },
  grid: 40,             // 場地一格的大小
  body: 22,             // 單位碰撞半徑
  movePerSpd: 13,       // 移動半徑 = 速度 × 這個值
  lowPriRange: 260,     // 幽靈魚這類低優先召喚物：玩家在敵人這個距離內，敵人先打玩家
  moveCost: 1,          // （舊規則；黑白迷城這類 legacyMove 的房間才用）移動一次的行動點
  // 使用者 12/27：移動和行動點分開——每個單位一條「移動條」（大家一樣長），走多遠扣多少，可以分段走，自己回合開始補滿；
  //   速度只決定一次最多走多遠；敵人回合閃躲照 1 倍扣；行動點只拿來出招。房間 legacyMove＝維持舊規則（黑白迷城）
  moveBar: 800,          // 使用者 12/27：800（原本 400 → 600）
  // 冷卻、大招充能：普攻、技能照舊每次算一次行動；移動弱化成「這回合走掉移動條的 tickAt（50%）時算一次」，一回合最多一次
  tickAt: 0.5,
  counterAp: { normal: 2, boss: 3 },        // 使用者 12/27：支援回合外出手的敵人多這幾點行動點，只留給你的回合（反擊、急性子／高智力出手）
  counter: { max: 2, gap: 900, chance: { eager: 0.85, smart: 0.7, none: 0.5 } },    // 被打時反擊：你的每個回合每隻最多 max 次、間隔 gap 毫秒、機率看性子
  offTurnMultiplier: 2, // 非自己回合也能行動（大招除外），行動點消耗 × 2
  // 完美閃避（使用者 12/25：鼓勵閃避、優化戰鬥手感）：敵人的預告攻擊快打下來的最後 window 秒內，用應急移動從範圍裡閃出去
  //   ＝完美閃避，回賺 refund 點行動點；兩次自己的回合之間最多 max 次（js/battle.js 的 telegraph）
  perfectDodge: { window: 0.22, refund: 2, mvRefund: 150, max: 3 },          // 使用者 12/27：獎勵改成回復 mvRefund 移動條、一輪 3 次（沒有移動條的模式才回 refund 行動點）          // 使用者 12/25：難一點（0.35 → 0.22 秒；預告也不再顯示倒數秒數）
  initiativeDie: 20,    // 行動順序 = 1d20 + 速度，只在第一回合擲一次，之後沿用
  skillLead: 0.8,       // 使用者 12/29：敵人的招式名比攻擊範圍早出來幾秒（秒）
  startDelay: 0.7,      // 使用者 12/29：進場轉場結束後，再等幾秒才開始第一個敵人的回合
  aiDelay: 0.55,        // 敵人每個動作之間的停頓（秒），只影響觀感
  slamLeapTime: 0.45,   // 壓制時史萊姆跳到中心點的時間（秒）
  volume: 0.7,
  bgmVolume: 0.35,
  turnSound: "sounds/turn-start.mp3",   // 輪到自己回合的提示音
  enemyTurnSound: "sounds/enemy-turn.mp3", // 輪到怪物時的警告音效
  enemyTurnDelay: 0.8,                   // 輪到怪物時先停頓幾秒才動手
  atkOnceK: 1.1,                         // 攻擊力只算一次的傷害（基礎值已經加了攻擊力：瑪莉卡、悠魘、織夢的人偶）乘的固定倍率（使用者 12/27）

  // 傷害公式：技能寫的「基礎 × 攻擊力%」解讀為 基礎 × (1 + 攻擊力/100)，再扣防禦，最少 1
  // 要換公式只改這裡
  damage(base, atk, def) {
    return Math.max(1, Math.round(base * (1 + atk / 100) - def));
  },

  enemies: window.RPG.Data.merge("enemies", {
    slime: {
      // 撞擊：正前方短距離長方形，出現紅框後玩家有 reaction 秒可以閃避
      ram: {},
      // 壓制：遠距離放的大圓，蓄力到「下次輪到史萊姆」才發動，發動時史萊姆跳到中心點
      // cooldown = 發動後要再做幾次行動才能再用
      slam: {},
      sounds: {},
    },

    // 彈跳噩夢：會動的布丁進了微波爐變成的小 Boss（史萊姆的變體，越彈越大）
    nightmare: {
      // 泡泡糖：往四周噴出好幾團泡泡糖（紅色圓圈），黏在地上的會變成粉色史萊姆
      gum: {},
      ram: {},
      slam: {},
      sounds: {},
    },

    // 粉色史萊姆：彈跳噩夢噴出來的泡泡糖黏在地上變成的
    pinkSlime: {
      ram: {},
      slam: {},
      sounds: {},
    },

  // ===== 海盜（追查搶劫漁船的海盜） =====
    // 海盜：沿用魔狼的 AI（成群包抄、貼身揮刀、遠距離跳幫）
    pirate: {
      bite: {},
      pounce: {},
      sounds: {},
    },
    // 萬聖節旅館的幽靈扮演者：披著白床單到處嚇人（旅館的戰鬥是互相嚇唬：傷害＝驚嚇值）
    ghostActor: {
      bite: {},
      pounce: {},
      sounds: {},
    },
    // ===== 萬聖節旅館的扮演者們（旅館的戰鬥是互相嚇唬：傷害＝驚嚇值） =====
    werewolfActor: {
      bite: {},
      pounce: {},
       sounds: {},
    },
    mummyActor: {
      bite: {},
      pounce: {},
       sounds: {},
    },
    zombieActor: {
      bite: {},
      pounce: {},
       sounds: {},
    },
    bat: {
      bite: {},
      pounce: {},
       sounds: {},
    },
    // 302 號房的吸血伯爵：披風一甩、蝙蝠群、叫來蝙蝠眷屬
    vampire: {
      sweep: {},
      shot: {},
      call: {},
      sounds: {},
    },
    // 午夜嚇人比賽的三位 Boss（連戰，各別都不算很強）
    samuraiArmor: {
      bite: {},
      spin: {},
      rend: {},
      // 收刀呼氣：這一回合不再動作；被打就立刻反擊「鬼一文字」
      stance: {},
      counter: {},
      sounds: {},
    },
    greatWhite: {
      bite: {},
      spin: {},
      rend: {},
      // 深海狂潛：潛進地底（打不到、看不到），地上留下預告圓圈，下次輪到牠時從那裡衝出來
      dive: {},
      sounds: {},
    },
    reaper: {
      sweep: {},
      shot: {},
      mark: {},
      ult: {},
      call: {},
      sounds: {},
    },

    // ===== 午夜郵局：信裡夾帶的情緒變成的煙霧（會噴出文字攻擊） =====
    selfBlame: {
      shot: {},
      sounds: {},
    },
    regret: {
      bite: {},
      pounce: {},
       sounds: {},
    },
    longing: {
      shot: {},
      sounds: {},
    },
    joy: {
      bite: {},
      pounce: {},
       sounds: {},
    },
    regretBig: {
      sweep: {},
      shot: {},
      call: {},
      sounds: {},
    },
    longingBig: {
      sweep: {},
      shot: {},
      call: {},
      sounds: {},
    },
    // 火槍手：保持距離開火（很長很細的紅框）
    pirateGunner: {
      bulletKind: "wlBullet",        // 開槍畫成子彈（使用者 12/26：子彈不要是紅色雷射；畫法在 js/wildland.js 的 R.ProjArt）
      shot: {},
      sounds: {},
    },
    // 海盜船長・黑鰭（Boss）
    pirateCaptain: {
      bulletKind: "wlBullet",        // 開槍畫成子彈（使用者 12/26：子彈不要是紅色雷射；畫法在 js/wildland.js 的 R.ProjArt）
      sweep: {}, // 橫掃：自己周圍
      shot: {}, // 火槍
      call: {}, // 「上啊！」叫來海盜
      sounds: {},
    },

  // ===== 變異發泡水母：用怪異樹莓當餌釣上來的稀世珍品 =====
    // 平常躲在海裡，只在船邊探出紅色的變異硬殼（防禦非常高）向船上噴泡沫
    // 每隔幾回合跳出海面、在空中揮動觸手灑下大量泡沫——這時脆弱的本體露出來（防禦很低），到牠下次行動前都打得動
    jelly: {
      foam: {}, // 從船邊噴泡沫（瞄準玩家附近）
      burst: {}, // 跳出海面灑泡沫
      sounds: {},
    },

  // ===== 魔狼：草原上成群行動，看到人就撲上來 =====
    wolf: {
      // 撕咬：貼身的短長方形（有預告）
      bite: {},
      // 飛撲：遠距離長方形，結算後魔狼衝到終點（有預告）
      pounce: {},
      sounds: {},
    },
    // 異變魔狼領頭：吃了怪異樹莓的魔狼。體型更大，身體兩側長出對稱的骨刃
    // C 級時空的 Boss：單人 Lv 1～10 打得過（多人之後會有依人數調整難度的機制）
    alphaWolf: {
      bite: {},
      // 雙刃迴旋：以自己為中心的大圓（兩側骨刃一起轉）
      spin: {},
      // 撕裂撲擊：很長的長方形，結算後衝到終點
      rend: {},
      // 狼嚎：叫來一隻魔狼（場上魔狼少於 2 隻時，每 4 回合最多一次）
      howl: {},
      sounds: {},
    },

  // ===== Boss：古代遺跡的殲滅矩陣 =====
    matrixBoss: {
      // 閃避機率：攻擊來源距離 ≤ near 時是 minChance，≥ far 時是 maxChance，中間線性變化
      // 每成功閃一次，下一次的機率再 × fatigue（到 Boss 自己的回合重置）
      dodge: {}, // sharp：選到正確方向的機率
      part: {},
      incomingMult(b, core) {
        const broken = core.parts.filter((p) => !p.alive).length;
        return core.def.coreMult[broken];
      },

      bullet: {}, // 光彈飛行速度與大小
      // 以下傷害皆為暫定；weight = AI 選這招的機率權重
      swipe:    {}, // 命中會擊退 knockback 距離   // 揮動觸手：以觸手根部為圓心的扇形（半角 40°，半徑 = 觸手長 + extra）
      electric: {}, // 矩陣周圍電流，命中扣行動點（沒有就不扣）
      shot:     {}, // 核心射擊 1-2-1-2
      laser:    {}, // 寬激光
      ring:     {}, // 所有矩陣環狀擴散光彈
      // 大招：矩陣環狀光彈 + 核心朝三個方向（間隔 120°）射 1-2-1-2
      ult:      {},
      sounds: {},
    },

  // ===== 試煉 Boss：受難之日（給 40 等左右的玩家） =====
    // 第一階段不會移動；扣掉 45% 生命後進入第二階段「褻瀆者的受難之日」
    passion: {
      dodge: {},
      // 揮砍：往上下左右其中一個方向（第二階段兩個方向）揮出大範圍斬擊
      slash: {},
      // 制裁：劍尖指向玩家的細長雷射（第二階段連射三發）
      judgment: {},
      // 無序者的救贖：把劍插進地面蓄力，下次輪到它時從自己往外擴散到全圖的同心圓
      redemption: {},
      // 這便是苦難：舉起右手，指尖連續放出兩道（第二階段三道）擴散圓環
      suffering: {},
      // 受苦的詛咒：教徒或教皇倒下時馬上復活一隻（行動點不夠就扣 2% 生命）。第二階段失去這招
      curse: {},
      minionLoss: {}, // 教徒、教皇被擊殺時，偽神失去的生命比例
      // 大招「神的狂怒」：變身時立刻使用，之後每 5 回合一次。全地圖隨機降下 13 道光柱
      ult: {},
      sounds: {},
    },
    cultist: {
      // 揮砍十字架：前方扇形，有預告
      swing: {},
      sounds: {},
    },
    pope: {
      // 擴散圓環：以自己為中心，打到玩家造成傷害，碰到教徒讓教徒變強
      ring: {},
      // 聖牢籠：框住一塊區域，困在裡面無法離開，自己回合以外的每個敵人回合開始都受傷，被攻擊 5 次才破
      cage: {},
      sounds: {},
    },
    holyCage: {},
  }),

  // ===== 房間 =====
  // 地形：房間設定 terrain 指定
  terrain: {
    grass: {
      bushes: [3, 5],          // 草叢數量（隨機）
      bushR: [46, 66],         // 草叢半徑
      evade: 0.4,              // 站在草叢裡受到攻擊時打空的機率（敵我都一樣）
    },
  },
  rooms: {
    tutorial: {
      name: "新手引導", desc: "羽澤璃央的戰鬥系統教學（固定使用伊爾舒）",
      script: "tutorial",              // 由 js/tutorial.js 的劇本控制
      forceChar: "ilshu_tutorial",     // 固定角色，不受選角影響
      playerStart: { x: 640, y: 470 },
      npcStart: { x: 640, y: 380 },
      wave: [],
      help: "跟著羽澤璃央的說明操作<br>對話框：點一下顯示全部，再點一下繼續（也可以按空白鍵）",
    },
    slimes: {
      name: "史萊姆測試房", desc: "3 隻史萊姆",
      bgm: "sounds/bgm-battle.mp3",
      xp: 150,                         // 勝利獲得的經驗值（暫定）
      coins: 30,                       // 勝利獲得的時空幣（局外貨幣，暫定）
      playerStart: { x: 640, y: 600 },
      wave: [
        { kind: "slime", x: 330, y: 170 },
        { kind: "slime", x: 640, y: 120 },
        { kind: "slime", x: 950, y: 170 },
      ],
    },
    // 地圖探索撞到魔物時的戰鬥（不出現在房間列表）；variant = 地圖上魔物群的種類
    encounter: {
      name: "遭遇戰", desc: "地圖探索中的戰鬥", hidden: true,
      // 可以撤退：離最近的敵人越遠，成功率越高（near 以內最低、far 以外最高）；失敗會直接結束回合
      retreat: { min: 0.15, max: 0.9, near: 120, far: 650 },
      terrain: "grass",            // 草原：草地背景、隨機草叢
      bgm: "sounds/bgm-battle.mp3",  // 一般戰鬥通用 BGM
      help: '<b>草叢</b>：站在裡面的單位（敵我都一樣）受到攻擊時 40% 打空；任何攻擊碰到草叢都會把它破壞<br><b>紅色方框</b>＝撞擊，倒數結束時打中框內<br><b>紅色虛線圓</b>＝壓制，下次輪到那隻史萊姆時落下',
      variants: {
        grassSlimes: {
          name: "草原的魔物", desc: "兩隻史萊姆（暫用）", xp: 40, gold: [12, 20],
          playerStart: { x: 640, y: 600 },
          wave: [{ kind: "slime", x: 480, y: 170 }, { kind: "slime", x: 800, y: 170 }],
        },
        slimePack: {
          name: "草原的魔物群", desc: "三隻史萊姆（暫用）", xp: 70, gold: [20, 35],
          playerStart: { x: 640, y: 600 },
          wave: [{ kind: "slime", x: 330, y: 170 }, { kind: "slime", x: 640, y: 120 }, { kind: "slime", x: 950, y: 170 }],
        },
        wolfPack: {
          name: "魔狼群", desc: "兩隻魔狼", xp: 60, gold: [18, 28],
          playerStart: { x: 640, y: 600 },
          wave: [{ kind: "wolf", x: 520, y: 150 }, { kind: "wolf", x: 760, y: 150 }],
          help: WOLF_HELP,
        },
        wolfPack3: {
          name: "魔狼群", desc: "三隻魔狼", xp: 90, gold: [26, 40],
          playerStart: { x: 640, y: 600 },
          wave: [{ kind: "wolf", x: 360, y: 170 }, { kind: "wolf", x: 640, y: 120 }, { kind: "wolf", x: 920, y: 170 }],
          help: WOLF_HELP,
        },
        alphaWolf: {
          name: "果樹下的異變魔狼", desc: "異變魔狼領頭與一隻魔狼", level: "建議 Lv 5～10", xp: 400, gold: [90, 120],
          bgm: "sounds/boss-bgm.mp3",          // 和古代遺跡同一首
          playerStart: { x: 640, y: 620 },
          wave: [{ kind: "alphaWolf", x: 640, y: 190 }, { kind: "wolf", x: 380, y: 230 }],
          help: WOLF_HELP + "<br><b>雙刃迴旋</b>＝以領頭為中心的大圓・<b>撕裂撲擊</b>＝很長的紅框，打完會衝到終點",
        },
      },
    },
    // 追查海盜：搭老伯恩的船突襲海盜船（玩家只能在自己的船上）
    pirates: {
      name: "西岸礁石後的海盜船", desc: "追查海盜：突襲", hidden: true,
      terrain: "sea", bgm: "sounds/bgm-battle.mp3",
      walk: { x: 200, y: 250, w: 480, h: 220 },
      pirateShip: { x: 850, y: 210, w: 380, h: 300 },
      retreat: { min: 0.15, max: 0.9, near: 120, far: 650 },
      xp: 350, gold: [60, 90],
      playerStart: { x: 440, y: 360 },
      wave: [{ kind: "pirateCaptain", x: 1100, y: 360 }, { kind: "pirate", x: 900, y: 270 }, { kind: "pirate", x: 900, y: 450 }, { kind: "pirateGunner", x: 1040, y: 250 }],
      help: "<b>只能在自己的船上移動</b>，海盜會跳過來。<b>海盜</b>：揮刀（短紅框）、跳幫（長紅框並衝過來）・<b>火槍手</b>：保持距離開火（很長很細的紅框）・<b>黑鰭</b>：橫掃（自己周圍的圓）、火槍、叫來手下",
    },
    // 海上釣魚釣到的變異發泡水母：玩家只能在船上移動
    // 萬聖節旅館：沒有真正意義的戰鬥，是用技能和武器互相嚇唬（沒有血條，只有驚嚇值）
    scare: {
      name: "嚇唬", desc: "萬聖節旅館的戰鬥", hidden: true, scare: true,
      terrain: "hotel", bgm: "sounds/bgm-battle.mp3",
      retreat: { min: 0.15, max: 0.9, near: 120, far: 650 },
      help: "<b>這裡沒有血條</b>：受到攻擊會累積<b>驚嚇值</b>，滿了就<b>嚇破膽</b>；回復＝降低驚嚇值。<b>幽靈扮演者</b>：「哇！」（短紅框）、飄過來（長紅框並衝過來）",
      variants: {
        ghostActor: {
          name: "幽靈扮演者", desc: "樓梯間跳出來的幽靈扮演者", xp: 45, gold: [10, 18],
          playerStart: { x: 640, y: 600 },
          wave: [{ kind: "ghostActor", x: 640, y: 170 }],
        },
        ghostPair: {
          name: "幽靈扮演者們", desc: "兩個幽靈扮演者", xp: 80, gold: [18, 30],
          playerStart: { x: 640, y: 600 },
          wave: [{ kind: "ghostActor", x: 480, y: 160 }, { kind: "ghostActor", x: 800, y: 160 }],
        },
        werewolf: {
          name: "太入戲的狼人", desc: "櫃檯前不肯排隊的狼人扮演者", xp: 50, gold: [10, 16], retreat: null,
          playerStart: { x: 640, y: 600 },
          wave: [{ kind: "werewolfActor", x: 640, y: 170 }],
        },
        mummy: {
          name: "抱著床單的木乃伊", desc: "不肯交出床單的木乃伊扮演者", xp: 55, gold: [10, 16],
          playerStart: { x: 640, y: 600 },
          wave: [{ kind: "mummyActor", x: 640, y: 170 }],
        },
        zombies: {
          name: "聞到蛋糕的喪屍", desc: "衝向腦漿蛋糕的喪屍住戶", xp: 60, gold: [8, 14],
          playerStart: { x: 640, y: 600 },
          wave: [{ kind: "zombieActor", x: 500, y: 160 }, { kind: "zombieActor", x: 780, y: 180 }],
        },
        vampire: {
          name: "302 號房的吸血伯爵", desc: "302 號房的吸血伯爵", xp: 260, gold: [50, 70], retreat: null,
          bgm: "sounds/boss-bgm.mp3",
          playerStart: { x: 640, y: 620 },
          wave: [{ kind: "vampire", x: 640, y: 190 }, { kind: "bat", x: 460, y: 230 }],
          help: "<b>吸血伯爵</b>：披風一甩（自己周圍的圓）、放出蝙蝠群（很長的紅框，伯爵不會衝出去）、叫來蝙蝠眷屬。把他嚇到滿意為止",
        },
        // 午夜嚇人比賽：連續四場（不能撤退；驚嚇值會延續到下一場）
        contest1: {
          intro: "骷骷：「喀喀喀！午夜嚇人比賽，預賽開始！參賽者有點多，評審請自求多福！」",
          name: "午夜嚇人比賽・預賽", desc: "一波報名的小怪", xp: 90, gold: [16, 24], retreat: null,
          playerStart: { x: 640, y: 600 },
          wave: [{ kind: "ghostActor", x: 420, y: 170 }, { kind: "werewolfActor", x: 640, y: 140 }, { kind: "ghostActor", x: 860, y: 170 }, { kind: "zombieActor", x: 640, y: 280 }],
          help: "<b>連續戰鬥</b>：四場比賽中間不回地圖，驚嚇值會延續到下一場，也不能撤退",
        },
        contest2: {
          intro: "骷骷：「黑馬選手——武士盔甲！聽說它收刀呼氣的時候，千萬別出手！」",
          name: "黑馬選手・武士盔甲", desc: "戴著頭盔、拿著刀的方塊", xp: 120, gold: [20, 30], retreat: null,
          playerStart: { x: 640, y: 600 },
          wave: [{ kind: "samuraiArmor", x: 640, y: 190 }],
          help: "<b>武士盔甲</b>：盔甲很硬、動作慢。迴旋斬（自己周圍的圓）、居合・一閃（很長很細的紅框，砍完會衝過去）",
        },
        contest3: {
          intro: "骷骷：「熱門選手——大白鯊！咦，牠跑哪去了？評審，小心腳下！」",
          name: "熱門選手・大白鯊", desc: "從地板裡衝出來的大白鯊", xp: 130, gold: [20, 30], retreat: null,
          playerStart: { x: 640, y: 600 },
          wave: [{ kind: "greatWhite", x: 640, y: 190 }],
          help: "<b>大白鯊</b>：又快又兇。甩尾（自己周圍的圓）、破地衝出（很長很寬的紅框，衝過去）",
        },
        contest4: {
          intro: "骷骷：「衛冕選手——死神！連勝七千多年的傳說！被他指到的人……喀、喀喀……」",
          name: "衛冕選手・死神", desc: "會把住戶移到「地獄」的死神", xp: 180, gold: [30, 45], retreat: null,
          bgm: "sounds/boss-bgm.mp3",
          playerStart: { x: 640, y: 620 },
          wave: [{ kind: "reaper", x: 640, y: 190 }],
          help: "<b>死神</b>：鐮刀橫掃（自己周圍的圓）、勾魂（很長的紅框）、叫來亡魂（幽靈扮演者）",
        },
      },
    },
    // 午夜郵局：信裡夾帶的情緒變成的煙霧
    post: {
      name: "午夜郵局", desc: "午夜郵局的戰鬥", hidden: true,
      terrain: "post", bgm: "sounds/bgm-battle.mp3",
      retreat: { min: 0.15, max: 0.9, near: 120, far: 650 },
      help: "<b>情緒煙霧</b>會噴出文字攻擊。<b>自責</b>、<b>思念</b>：保持距離噴字（很長的紅框）・<b>悔恨</b>：貼身的嘆息、壓上來・<b>快樂</b>：又快又吵",
      variants: {
        selfBlame: { name: "自責", desc: "兩團自責", xp: 60, gold: [10, 18], playerStart: { x: 640, y: 600 }, wave: [{ kind: "selfBlame", x: 460, y: 170 }, { kind: "selfBlame", x: 820, y: 170 }] },
        regret: { name: "悔恨", desc: "悔恨和自責", xp: 70, gold: [12, 20], playerStart: { x: 640, y: 600 }, wave: [{ kind: "regret", x: 640, y: 180 }, { kind: "selfBlame", x: 900, y: 150 }] },
        longing: { name: "思念", desc: "兩團思念", xp: 60, gold: [10, 18], playerStart: { x: 640, y: 600 }, wave: [{ kind: "longing", x: 380, y: 150 }, { kind: "longing", x: 900, y: 150 }] },
        joy: { name: "快樂", desc: "三團快樂", xp: 55, gold: [10, 18], playerStart: { x: 640, y: 600 }, wave: [{ kind: "joy", x: 420, y: 180 }, { kind: "joy", x: 640, y: 140 }, { kind: "joy", x: 860, y: 180 }] },
        letterRegret: {
          name: "信裡的悔恨", desc: "道歉信裡夾帶的悔恨", xp: 240, gold: [40, 60], retreat: null, bgm: "sounds/boss-bgm.mp3",
          playerStart: { x: 640, y: 620 }, wave: [{ kind: "regretBig", x: 640, y: 200 }],
          help: "<b>信裡的悔恨</b>：後悔的漩渦（自己周圍的圓）、沒說出口的話（很長的紅框）、叫來自責",
        },
        hoard: {
          name: "堆積的思念", desc: "黑貓藏寶處的思念", xp: 220, gold: [40, 60], retreat: null, bgm: "sounds/boss-bgm.mp3",
          playerStart: { x: 640, y: 620 }, wave: [{ kind: "longingBig", x: 640, y: 200 }],
          help: "<b>堆積的思念</b>：沉積的回憶（自己周圍的圓）、寄不到的信（很長的紅框）、叫來思念",
        },
      },
    },
    // 美食研究所：微波爐室裡的戰鬥
    lab: {
      name: "微波爐室", desc: "美食研究所的戰鬥", hidden: true,
      bgm: "sounds/bgm-battle.mp3",
      variants: {
        nightmare: {
          name: "彈跳噩夢", desc: "會動的布丁在微波爐裡變成的小 Boss，蹦進了理性倉庫", xp: 260, gold: [60, 80], treasure: "horrorGel",
          bgm: "sounds/boss-bgm.mp3", terrain: "warehouse",
          // 理性倉庫的貨架：不能站上去，可以躲在後面擋住直線的攻擊（撞擊）
          obstacles: [
            { x: 230, y: 360, w: 230, h: 48 }, { x: 820, y: 360, w: 230, h: 48 },
            { x: 560, y: 470, w: 160, h: 44 },
            { x: 110, y: 540, w: 48, h: 150 }, { x: 1122, y: 540, w: 48, h: 150 },
          ],
          playerStart: { x: 640, y: 620 },
          wave: [{ kind: "nightmare", x: 640, y: 200 }],
          help: "<b>理性倉庫</b>：貨架不能站上去，<b>躲在貨架後面可以擋住撞擊</b>（直線的紅框）。<b>彈跳噩夢</b>：撞擊、壓制（遠處的大圓，下次輪到它時跳過去）、<b>噴泡泡糖</b>（周圍好幾個紅圈，黏在地上的會變成粉色史萊姆，最多 3 隻）。打倒後得到稀有寶物「恐怖黏液」",
        },
      },
    },
    jellyfish: {
      name: "海上的變異發泡水母", desc: "釣魚委託：怪異樹莓釣出的稀世珍品", hidden: true,
      terrain: "sea", bgm: "sounds/bgm-battle.mp3",
      walk: { x: 400, y: 250, w: 480, h: 220 },       // 船（玩家只能站在這裡）
      xp: 250, gold: [150, 150],         // 稀世珍品的收購價
      playerStart: { x: 640, y: 360 },
      wave: [{ kind: "jelly", x: 640, y: 160 }],
      treasure: "mutantShell",    // 打倒後得到的寶物
      help: "<b>只能在船上移動</b>。發泡水母平常只在船邊探出<b>紅色硬殼</b>（防禦非常高）噴泡沫；每隔幾回合會<b>跳出海面</b>灑下大量泡沫，這時脆弱的本體露出來，趁機攻擊！<br><b>紅色虛線圓</b>＝泡沫落點",
    },
    // 護送戰（特殊戰鬥）：沒有回合，行動點每 1.5 秒 +1；在時間內擊退攻擊馬車的魔狼，至少要保住 need 輛馬車
    escort: {
      name: "護送醃漬馬車", desc: "護送戰", hidden: true, escort: true,
      terrain: "grass", bgm: "sounds/bgm-battle.mp3",
      retreat: { min: 0.15, max: 0.9, near: 120, far: 650 },
      xp: 120, gold: [30, 45],
      duration: 90,               // 限時（秒）
      apEvery: 1.5,               // 每幾秒 +1 行動點
      tickEvery: 9,               // 每幾秒算一次「回合開始」（約等於回滿 6 點行動點的時間）（魔力回復、煙霧持續時間…）
      enemyAct: [1.8, 3.0],       // 魔狼每隔幾秒行動一次（隨機）
      wagon: { name: "醃漬馬車", hp: 120, r: 34 },
      wagons: [{ x: 470, y: 380 }, { x: 640, y: 380 }, { x: 810, y: 380 }],
      need: 2,                    // 至少保住幾輛
      playerStart: { x: 640, y: 500 },
      wave: [],
      waves: [                    // t = 開始後第幾秒出現
        { t: 1, list: [{ kind: "wolf", x: 80, y: 160 }, { kind: "wolf", x: 80, y: 600 }] },
        { t: 22, list: [{ kind: "wolf", x: 1200, y: 140 }, { kind: "wolf", x: 1200, y: 620 }] },
        { t: 45, list: [{ kind: "wolf", x: 640, y: 60 }, { kind: "wolf", x: 300, y: 680 }, { kind: "wolf", x: 980, y: 680 }] },
      ],
      help: "<b>護送戰</b>：沒有回合，行動點每 1.5 秒 +1。魔狼會衝向馬車，時間內打倒所有魔狼，而且至少保住 2 輛馬車就成功<br>" + "<b>草叢</b>：站在裡面的單位受到攻擊時 40% 打空；攻擊碰到草叢會把它破壞",
    },
    boss: {
      name: "Boss 測試房", desc: "選擇要挑戰的 Boss",
      // 可以選擇的 Boss：房間設定會用選到的那一個覆蓋
      variants: {
        matrix: {
          name: "古代遺跡", desc: "古代遺跡的殲滅矩陣", level: "建議 Lv 15 上下",
          xp: 800, coins: 80, terrain: "ruins",          // 背景：遺跡的石磚地
          playerStart: { x: 420, y: 640 },
          wave: [{ kind: "matrixBoss", x: 640, y: 230 }],
          bgm: "sounds/boss-bgm.mp3",
          help: "<b>核心有立場保護</b>：破壞 1 / 2 / 3 個能量矩陣後，核心受到 ×0.5 / ×1 / ×1.5 傷害<br><b>紅色範圍</b>＝觸手、電流、激光，倒數結束時判定<br><b>紅色光彈</b>沒有預告，看到就移動躲開",
        },
        passion: {
          name: "受難之日", desc: "試煉 Boss：受難之日", level: "建議 Lv 40 上下", trial: true,
          xp: 3000, coins: 250,
          reward: "crown",                 // 擊敗後獲得的寶物
          playerStart: { x: 640, y: 660 },
          wave: [
            { kind: "passion", x: 640, y: 235 },
            { kind: "pope", x: 640, y: 420 },
            { kind: "cultist", x: 420, y: 340 },
            { kind: "cultist", x: 860, y: 340 },
            { kind: "cultist", x: 290, y: 520 },
            { kind: "cultist", x: 990, y: 520 },
          ],
          bgm: "sounds/passion-bgm.mp3",
          help: "<b>教徒、教皇</b>倒下時偽神失去 3% / 10% 生命，但會馬上被復活<br><b>聖牢籠</b>：被框住就出不去，攻擊牢籠 5 次打破<br><b>同心圓</b>：站在兩圈之間的空隙就不會被打到<br>扣掉 45% 生命後進入第二階段",
        },
      },
    },
  },
};

// ===== 衍生的敵人和房間（用現有的敵人改數值） =====
(function (C) {
  const E = C.enemies, Rm = C.rooms;
  const R_AmStage = () => window.RPG.AmStage;          // 瑟拉的舞台保衛戰（js/am06661-battle.js）
  // #RU20314 古代遺跡科考隊：森林裡的魔物（B 級時空，比草原的強）
  E.mossSlime = Object.assign({}, E.slime, { name: "苔蘚史萊姆", color: "#4a7a3a", fill: "rgba(90,140,70,.22)", hp: 95, atk: 20, df: 5, spd: 7 });       // 暫定
  E.forestWolf = Object.assign({}, E.wolf, { name: "林狼", wolf: { body: "#6f7a5a", dark: "#454e36", light: "#a2ab88", eye: "#e8c040" }, hp: 85, atk: 19, df: 4, spd: 10 });                                                       // 暫定
  Rm.ruinsWild = Object.assign({}, Rm.encounter, {
    name: "遺跡外的森林", desc: "古代遺跡外的森林",
    variants: {
      mossSlimes: { name: "森林的魔物", desc: "三隻苔蘚史萊姆", xp: 140, gold: [30, 45], playerStart: { x: 640, y: 600 }, wave: [{ kind: "mossSlime", x: 330, y: 170 }, { kind: "mossSlime", x: 640, y: 120 }, { kind: "mossSlime", x: 950, y: 170 }] },
      forestWolves: { name: "林狼群", desc: "三隻林狼", xp: 170, gold: [35, 50], playerStart: { x: 640, y: 600 }, wave: [{ kind: "forestWolf", x: 360, y: 170 }, { kind: "forestWolf", x: 640, y: 120 }, { kind: "forestWolf", x: 920, y: 170 }], help: WOLF_HELP },
    },
  });
  // 森林外圍也有奇儂鎮常見的魔狼和史萊姆（同一個物種，圖鑑會在兩個時空都列出來）
  Rm.ruinsWild.variants.edgeWolves = Object.assign({}, Rm.encounter.variants.wolfPack, { name: "森林邊的魔狼", desc: "從奇儂鎮那邊也看得到的魔狼" });
  Rm.ruinsWild.variants.edgeSlimes = Object.assign({}, Rm.encounter.variants.slimePack, { name: "森林邊的史萊姆", desc: "草地上的史萊姆" });

  // ===== #MD01921 蒙德里安的理想國：被「看成」別的東西的色塊 =====
  // 色塊野獸：被看成野獸的色塊（外觀還是原本的色塊）
  const BEAST = { ai: "wolf", hp: 70, atk: 16, df: 4, spd: 9, ap: 3, moveCost: 1, r: 30, flank: 0.9,          // 暫定（B 級）
    bite: { name: "撞上來", ap: 1, length: 100, width: 80, base: 13, reaction: 0.9, sound: "sounds/slime-ram.mp3" },
    pounce: { name: "撲擊", ap: 2, length: 260, width: 76, base: 15, reaction: 1.0, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    sounds: { move: "sounds/slime-move.mp3" } };
  for (const [k, name, color] of [["Red", "紅色", "#e8262c"], ["Blue", "藍色", "#1a3ae8"], ["Yellow", "黃色", "#f0d800"], ["White", "白色", "#f4f4f0"]]) {
    E[`blockBeast${k}`] = Object.assign({}, BEAST, { name: `${name}的色塊野獸`, color, block: true, species: "blockBeast" });
  }
  E.blockBird = { name: "方塊鳥", ai: "wolf", lowIntel: true, color: "#1d1d1f", hp: 42, atk: 14, df: 2, spd: 12, ap: 3, moveCost: 1, r: 22, flank: 1.3,
    bite: { name: "啄", ap: 1, length: 90, width: 56, base: 11, reaction: 0.8, sound: "sounds/wolf-bite.mp3" },
    pounce: { name: "俯衝", ap: 2, length: 300, width: 50, base: 13, reaction: 0.9, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    sounds: { move: "sounds/wolf-move.mp3" } };
  // 霸王龍：看大家怎麼看它
  E.rexBlock = { name: "3×5 的黑色方形", ai: "slime", color: "#1d1d1f", fill: "rgba(29,29,31,.12)", hp: 70, atk: 14, df: 3, spd: 6, ap: 3, moveCost: 1, r: 34, block: true,
    ram: { ap: 1, length: 110, width: 80, base: 10, reaction: 1.0 }, slam: { ap: 2, range: 320, radius: 110, base: 13, cooldown: 3 },
    sounds: { ram: "sounds/slime-ram.mp3", slam: "sounds/slime-slam.mp3", move: "sounds/slime-move.mp3" } };
  E.rexDoubt = { name: "自我懷疑的暗黑霸王龍", ai: "alphaWolf", bigBar: true, color: "#1d1d1f", rex: true,
    hp: 420, atk: 24, df: 7, spd: 10, ap: 4, moveCost: 1, r: 26,                                                  // 暫定（B 級 Boss；體型小很多）
    bite: { name: "咬", ap: 1, length: 120, width: 90, base: 16, reaction: 0.9, sound: "sounds/wolf-bite.mp3" },
    spin: { name: "甩尾", ap: 2, radius: 160, base: 18, reaction: 1.0, cooldown: 1, sound: "sounds/alpha-spin.mp3" },
    rend: { name: "衝撞", ap: 2, length: 420, width: 100, base: 20, reaction: 1.1, cooldown: 2, sound: "sounds/dino-roar.mp3" },
    sounds: { move: "sounds/robot-move.mp3" } };
  E.rexKing = { name: "十分恐怖的暗黑霸王龍之王", ai: "alphaWolf", boss: false, bigBar: true, color: "#0a0a0c", rex: true, king: true,
    hp: 3000, atk: 56, df: 14, spd: 14, ap: 7, moveCost: 1, r: 52,                                               // 暫定：數值接近 S 級的受難之日
    bite: { name: "吞噬", ap: 1, length: 150, width: 120, base: 38, reaction: 0.9, sound: "sounds/wolf-bite.mp3" },
    spin: { name: "毀滅甩尾", ap: 2, radius: 230, base: 44, reaction: 1.0, cooldown: 1, sound: "sounds/alpha-spin.mp3" },
    rend: { name: "王者衝撞", ap: 3, length: 640, width: 170, base: 54, reaction: 1.1, cooldown: 2, sound: "sounds/dino-roar.mp3" },
    howl: { ap: 3, every: 3, max: 2, kind: "rexBlock", line: "畫布上的黑色方形都站了起來！", sound: "sounds/rex-roar.mp3" },
    sounds: { move: "sounds/robot-move.mp3" } };
  const canvasBase = { name: "蒙德里安的理想國", desc: "畫布上的戰鬥", hidden: true, terrain: "canvas", bgm: "sounds/bgm-battle.mp3",
    retreat: { min: 0.15, max: 0.9, near: 120, far: 650 } };
  const beast = (k) => ({ name: "色塊野獸", desc: "被看成野獸的色塊", xp: 150, gold: [30, 45], playerStart: { x: 640, y: 600 }, wave: [{ kind: `blockBeast${k}`, x: 640, y: 170 }] });
  Rm.canvas = Object.assign({}, canvasBase, {
    variants: {
      beastRed: beast("Red"), beastBlue: beast("Blue"), beastYellow: beast("Yellow"), beastWhite: beast("White"),
      predators: { name: "毛毛蟲的天敵", desc: "三隻方塊鳥", xp: 200, gold: [35, 50], retreat: null, playerStart: { x: 640, y: 600 },
        wave: [{ kind: "blockBird", x: 380, y: 150 }, { kind: "blockBird", x: 640, y: 110 }, { kind: "blockBird", x: 900, y: 150 }],
        help: "<b>保護毛毛蟲</b>：把三隻方塊鳥趕走，毛毛蟲才能安心結繭" },
      rexBlock: { name: "3×5 的黑色方形", desc: "大家都不再認為它是霸王龍了", xp: 160, gold: [30, 45], retreat: null, playerStart: { x: 640, y: 620 }, wave: [{ kind: "rexBlock", x: 640, y: 200 }] },
      rexDoubt: { name: "自我懷疑的暗黑霸王龍", desc: "還有人認為它是霸王龍", xp: 520, gold: [80, 110], retreat: null, bgm: "sounds/boss-bgm.mp3", playerStart: { x: 640, y: 620 }, wave: [{ kind: "rexDoubt", x: 640, y: 200 }],
        help: "<b>自我懷疑的暗黑霸王龍</b>：咬、甩尾（自己周圍的圓）、衝撞（很長很寬的紅框）。說服更多居民，它就會更弱" },
      rexKing: { name: "十分恐怖的暗黑霸王龍之王", desc: "所有人都深信它是霸王龍", xp: 2400, gold: [400, 500], retreat: null, treasure: "vantaBlack", bgm: "sounds/boss-bgm.mp3", playerStart: { x: 640, y: 640 }, wave: [{ kind: "rexKing", x: 640, y: 200 }],
        help: "<b>十分恐怖的暗黑霸王龍之王</b>：沒有人改變看法時的完全體，強度接近 S 級的受難之日。吞噬、毀滅甩尾、王者衝撞、叫來黑色方形。打倒後得到傳奇寶物「凡塔黑」" },
    },
  });
  // #RT00317 午夜郵局：堆積如山的帳單
  E.anxiety = {
    name: "焦慮", ai: "gunner", color: "#c8702a",
    hp: 32, atk: 12, df: 2, spd: 9, ap: 3, moveCost: 1, r: 26, keep: 220,         // 暫定
    shot: { name: "催繳", ranged: true, ap: 2, length: 560, width: 30, base: 11, reaction: 1.0, sound: "sounds/ilshu-demon.mp3", words: ["逾期未繳", "請立即繳納", "最後期限：昨天"] },
    sounds: { move: "sounds/slime-move.mp3" },
  };
  E.finalNotice = {
    name: "最後通知", ai: "captain", bigBar: true, color: "#b8321e",
    hp: 230, atk: 16, df: 5, spd: 8, ap: 4, moveCost: 1, r: 44,                   // 暫定（C 級 Boss）
    sweep: { name: "滯納金", ap: 2, radius: 150, base: 14, reaction: 1.1, cooldown: 1, sound: "sounds/slime-slam.mp3", words: ["利息", "滯納金"] },
    shot: { name: "催繳單", ranged: true, ap: 2, length: 640, width: 44, base: 13, reaction: 1.0, cooldown: 1, sound: "sounds/ilshu-demon.mp3", words: ["最後通知", "金額：一顆小行星", "收件人：未來的你"] },
    call: { kind: "anxiety", ap: 2, every: 3, max: 2, line: "還有下一張。永遠還有下一張。" },
    sounds: { move: "sounds/slime-move.mp3" },
  };
  Rm.post.variants.anxiety = { name: "焦慮", desc: "兩團焦慮", xp: 60, gold: [10, 18], playerStart: { x: 640, y: 600 }, wave: [{ kind: "anxiety", x: 460, y: 170 }, { kind: "anxiety", x: 820, y: 170 }] };
  Rm.post.variants.finalNotice = {
    name: "最後通知", desc: "堆積如山的帳單黏成的怪物", xp: 250, gold: [40, 60], retreat: null, bgm: "sounds/boss-bgm.mp3",
    playerStart: { x: 640, y: 620 }, wave: [{ kind: "finalNotice", x: 640, y: 200 }],
    help: "<b>最後通知</b>：滯納金（自己周圍的圓）、催繳單（很長的紅框）、叫來焦慮",
  };

  // ===== C 級時空（燈塔小鎮、不停歇的月台、黑原市、巨人的生態盒）=====
  const C_RETREAT = { min: 0.15, max: 0.9, near: 120, far: 650 };
  const cRoom = (name, desc, terrain, bgm, variants, help) => ({ name, desc, hidden: true, terrain, bgm: bgm || "sounds/bgm-battle.mp3", retreat: C_RETREAT, help, variants });
  // #SN00512 燈塔小鎮：熊（森林裡的熊，在這裡長成了方塊）
  E.blockBear = { name: "熊", ai: "wolf", paw: true, color: "#7a4a2a", hp: 58, atk: 15, df: 3, spd: 8, ap: 3, moveCost: 1, r: 30, flank: 0.7,      // 暫定（C 級）
    bite: { name: "熊掌拍", ap: 1, length: 95, width: 80, base: 12, reaction: 0.9, sound: "sounds/bear-roar.mp3" },
    pounce: { name: "撲倒", ap: 2, length: 240, width: 76, base: 14, reaction: 1.0, cooldown: 2, sound: "sounds/bear-roar.mp3" },
    sounds: { move: "sounds/slime-move.mp3" }, drops: [{ item: "snowPelt", chance: 0.6 }] };
  E.blockBearMom = { name: "被吵醒的熊媽媽", ai: "alphaWolf", bigBar: true, paw: true, color: "#5a3218", hp: 280, atk: 17, df: 5, spd: 8, ap: 4, moveCost: 1, r: 46,   // 暫定（C 級 Boss）
    bite: { name: "熊掌拍", ap: 1, length: 120, width: 96, base: 13, reaction: 0.9, sound: "sounds/bear-roar.mp3" },
    spin: { name: "熊掌橫掃", ap: 2, radius: 160, base: 15, reaction: 1.1, cooldown: 1, sound: "sounds/bear-roar.mp3" },
    rend: { name: "冰面滑撞", ap: 2, length: 380, width: 110, base: 17, reaction: 1.1, cooldown: 2, sound: "sounds/bear-roar.mp3" },
    howl: { ap: 2, every: 4, max: 2, kind: "blockBear", line: "熊媽媽吼了一聲，雪堆裡鑽出一隻熊！", sound: "sounds/bear-roar.mp3" },
    sounds: { move: "sounds/slime-move.mp3" }, drops: [{ item: "snowPelt", chance: 1, n: 2 }] };
  Rm.snowWild = cRoom("燈塔小鎮的雪地", "暴風雪裡的戰鬥", "snow", null, {
    bears: { name: "熊", desc: "兩隻熊", xp: 60, gold: [14, 22], playerStart: { x: 640, y: 600 }, wave: [{ kind: "blockBear", x: 480, y: 170 }, { kind: "blockBear", x: 800, y: 170 }] },
    bears3: { name: "熊群", desc: "三隻熊", xp: 90, gold: [20, 32], playerStart: { x: 640, y: 600 }, wave: [{ kind: "blockBear", x: 340, y: 170 }, { kind: "blockBear", x: 640, y: 120 }, { kind: "blockBear", x: 940, y: 170 }] },
    bearMom: { name: "被吵醒的熊媽媽", desc: "冰鈴草旁邊冬眠的熊媽媽", xp: 240, gold: [40, 60], retreat: null, bgm: "sounds/boss-bgm.mp3", playerStart: { x: 640, y: 620 }, wave: [{ kind: "blockBearMom", x: 640, y: 200 }],
      help: "<b>被吵醒的熊媽媽</b>：熊掌拍（貼身紅框）、熊掌橫掃（自己周圍的圓）、冰面滑撞（很長的紅框，撞完會滑到終點）、吼叫叫來熊" },
  }, "<b>熊</b>：熊掌拍＝貼身紅框・撲倒＝很長的紅框，撲完會衝到終點");
  // #TR00088 不停歇的月台：流浪的剪票機器人、逃票客
  E.ticketBot = { name: "流浪的剪票機", ai: "slime", color: "#5a6a7a", fill: "rgba(90,106,122,.15)", hp: 52, atk: 14, df: 4, spd: 6, ap: 3, moveCost: 1, r: 28, block: true,    // 暫定
    ram: { name: "剪票", ap: 1, length: 100, width: 70, base: 10, reaction: 1.0 }, slam: { name: "閘門落下", ap: 2, range: 300, radius: 100, base: 12, cooldown: 3 },
    sounds: { ram: "sounds/firsler-load.mp3", slam: "sounds/slime-slam.mp3", move: "sounds/robot-move.mp3" }, drops: [{ item: "oldTicket", chance: 0.7 }] };
  E.dodger = { name: "逃票客", ai: "wolf", lowIntel: true, color: "#6a6a72", hp: 34, atk: 13, df: 2, spd: 11, ap: 3, moveCost: 1, r: 22, flank: 1.2,       // 暫定
    bite: { name: "推擠", ap: 1, length: 80, width: 64, base: 10, reaction: 0.8, sound: "sounds/firsler-kick.mp3" },
    pounce: { name: "跳閘", ap: 2, length: 260, width: 56, base: 12, reaction: 0.9, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    sounds: { move: "sounds/slime-move.mp3" } };
  E.dodgerBoss = { name: "逃票客老大・跳閘的傑克", ai: "captain", bigBar: true, color: "#b8321e", hp: 240, atk: 16, df: 5, spd: 11, ap: 4, moveCost: 1, r: 32,   // 暫定（C 級 Boss）
    sweep: { name: "迴旋踢", ap: 2, radius: 130, base: 14, reaction: 1.0, cooldown: 1, sound: "sounds/firsler-kick.mp3" },
    shot: { name: "彈硬幣", ranged: true, ap: 2, length: 600, width: 30, base: 13, reaction: 1.0, cooldown: 1, sound: "sounds/coin-toss.mp3" },
    call: { kind: "dodger", ap: 2, every: 3, max: 2, line: "傑克吹了聲口哨：「兄弟們，這節車廂沒人剪票！」" },
    sounds: { move: "sounds/slime-move.mp3" } };
  Rm.train = cRoom("不停歇的列車", "車廂裡的戰鬥", "train", null, {
    ticketBots: { name: "流浪的剪票機", desc: "兩台離開崗位的剪票機", terrain: "platform", xp: 60, gold: [14, 22], playerStart: { x: 640, y: 560 }, wave: [{ kind: "ticketBot", x: 460, y: 200 }, { kind: "ticketBot", x: 820, y: 200 }] },
    dodgerBoss: { name: "逃票客老大", desc: "跳閘的傑克", xp: 240, gold: [40, 60], retreat: null, bgm: "sounds/boss-bgm.mp3", playerStart: { x: 640, y: 560 }, wave: [{ kind: "dodgerBoss", x: 640, y: 220 }],
      help: "<b>跳閘的傑克</b>：迴旋踢（自己周圍的圓）、彈硬幣（很長的紅框）、叫來逃票客" },
  });
  // #BC00003 黑原市：失控的無人機、以為自己是觀光巴士的導航系統
  E.rogueDrone = { name: "失控的巡邏無人機", ai: "gunner", color: "#3a5a7a", hp: 32, atk: 13, df: 2, spd: 10, ap: 3, moveCost: 1, r: 24, keep: 220,     // 暫定
    shot: { name: "警示雷射", ranged: true, ap: 2, length: 560, width: 26, base: 11, reaction: 1.0, sound: "sounds/boss-laser.mp3" },
    sounds: { move: "sounds/robot-move.mp3" }, drops: [{ item: "droneChip", chance: 0.6 }] };
  E.tourNav = { name: "以為自己是觀光巴士的導航系統", ai: "captain", bigBar: true, color: "#e8b81e", hp: 250, atk: 16, df: 5, spd: 10, ap: 4, moveCost: 1, r: 40,   // 暫定（C 級 Boss）
    sweep: { name: "急轉彎", ap: 2, radius: 150, base: 14, reaction: 1.1, cooldown: 1, sound: "sounds/robot-move.mp3", words: ["前方右轉", "前方……再右轉"] },
    shot: { name: "導覽廣播", ranged: true, ap: 2, length: 620, width: 40, base: 13, reaction: 1.0, cooldown: 1, sound: "sounds/boss-electric.mp3", words: ["左手邊是黑原市立博物館！", "右手邊是全市最高的紅綠燈！", "本次導覽延長三天！"] },
    call: { kind: "rogueDrone", ap: 2, every: 3, max: 2, line: "「各位旅客，請看左手邊——我們的導覽無人機！」" },
    sounds: { move: "sounds/robot-move.mp3" } };
  Rm.city = cRoom("黑原市的街道", "城市裡的戰鬥", "city", null, {
    drones: { name: "失控的無人機", desc: "兩台巡邏無人機", xp: 60, gold: [14, 22], playerStart: { x: 640, y: 600 }, wave: [{ kind: "rogueDrone", x: 460, y: 170 }, { kind: "rogueDrone", x: 820, y: 170 }] },
    drones3: { name: "失控的無人機群", desc: "三台巡邏無人機", xp: 90, gold: [20, 32], playerStart: { x: 640, y: 600 }, wave: [{ kind: "rogueDrone", x: 340, y: 170 }, { kind: "rogueDrone", x: 640, y: 120 }, { kind: "rogueDrone", x: 940, y: 170 }] },
    tourNav: { name: "失控的無人計程車", desc: "以為自己是觀光巴士的導航系統", xp: 240, gold: [40, 60], retreat: null, bgm: "sounds/boss-bgm.mp3", playerStart: { x: 640, y: 620 }, wave: [{ kind: "tourNav", x: 640, y: 200 }],
      help: "<b>導航系統</b>：急轉彎（自己周圍的圓）、導覽廣播（很長的紅框）、叫來導覽無人機" },
  });
  // #KT33233 巨人的生態盒：跳蛛、蚜蟲（大魔王打不了，所以不在這裡）
  E.jumpSpider = { name: "跳蛛", ai: "wolf", color: "#2a2a30", hp: 40, atk: 15, df: 2, spd: 12, ap: 3, moveCost: 1, r: 22, flank: 1.0,       // 暫定
    bite: { name: "咬", ap: 1, length: 80, width: 60, base: 11, reaction: 0.8, sound: "sounds/wolf-bite.mp3" },
    pounce: { name: "大跳躍", ap: 2, length: 340, width: 60, base: 14, reaction: 0.9, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    sounds: { move: "sounds/wolf-move.mp3" }, drops: [{ item: "spiderLeg", chance: 0.6 }] };
  E.aphid = Object.assign({}, E.slime, { name: "蚜蟲", color: "#6aa83a", fill: "rgba(120,190,70,.2)", hp: 30, atk: 12, df: 1, spd: 7, r: 22, species: "aphid", drops: [{ item: "honeydew", chance: 0.7 }] });
  Rm.soil = cRoom("生態盒的土壤上", "落葉和土壤之間的戰鬥", "soil", null, {
    spiders: { name: "跳蛛", desc: "兩隻跳蛛", xp: 60, gold: [14, 22], playerStart: { x: 640, y: 600 }, wave: [{ kind: "jumpSpider", x: 480, y: 170 }, { kind: "jumpSpider", x: 800, y: 170 }] },
    aphids: { name: "蚜蟲群", desc: "三隻蚜蟲", xp: 50, gold: [10, 18], playerStart: { x: 640, y: 600 }, wave: [{ kind: "aphid", x: 340, y: 170 }, { kind: "aphid", x: 640, y: 120 }, { kind: "aphid", x: 940, y: 170 }] },
  });

  // ===== #RU20314 古代遺跡內部：守衛機關（能量槌矛）、巡弋機關（會飛、射雷射） =====
  E.ruinGuard = { name: "古代守衛機關", ai: "alphaWolf", color: "#5a5e66", hp: 120, atk: 20, df: 8, spd: 8, ap: 4, moveCost: 1, r: 32,      // 暫定（B 級）
    bite: { name: "能量槌矛・刺", ap: 1, length: 170, width: 56, base: 15, reaction: 0.9, sound: "sounds/ilshu-thrust.mp3" },
    spin: { name: "能量槌矛・掃", ap: 2, radius: 150, base: 16, reaction: 1.1, cooldown: 1, sound: "sounds/boss-electric.mp3" },
    rend: { name: "槌擊衝鋒", ap: 2, length: 320, width: 90, base: 18, reaction: 1.1, cooldown: 2, sound: "sounds/robot-move.mp3" },
    sounds: { move: "sounds/robot-move.mp3" }, drops: [{ item: "ruinCore", chance: 0.5 }] };
  E.ruinCruiser = { name: "古代巡弋機關", ai: "gunner", fly: true, color: "#6a6e78", hp: 70, atk: 18, df: 5, spd: 12, ap: 3, moveCost: 1, r: 26, keep: 260,   // 暫定
    shot: { name: "巡弋雷射", ranged: true, ap: 2, length: 660, width: 28, base: 14, reaction: 1.0, sound: "sounds/boss-laser.mp3" },
    sounds: { move: "sounds/robot-move.mp3" }, drops: [{ item: "ruinCore", chance: 0.4 }] };
  const RUIN_HELP = "<b>柱子</b>（大掩體）：誰都不能站（巡弋機關也飛不過去），躲在後面擋得住攻擊・<b>矮牆</b>（小掩體）：玩家和守衛機關不能站（巡弋機關飛得過去），投擲物飛得過去，擋得住巡弋機關的子彈・<b>地刺</b>：偶數回合開始時刺出來・<b>雷射</b>：回合開始時站在光線上會受傷（會被鏡子反射）";
  Rm.ruins = cRoom("古代遺跡", "遺跡裡的戰鬥", "ruins", null, {
    ruinGuards: { name: "古代守衛機關", desc: "兩台守衛機關", xp: 180, gold: [35, 55], randomLayout: true, playerStart: { x: 640, y: 620 }, wave: [{ kind: "ruinGuard", x: 460, y: 170 }, { kind: "ruinGuard", x: 820, y: 170 }] },
    ruinCruisers: { name: "古代巡弋機關", desc: "三台巡弋機關", xp: 170, gold: [35, 55], randomLayout: true, playerStart: { x: 640, y: 620 }, wave: [{ kind: "ruinCruiser", x: 340, y: 150 }, { kind: "ruinCruiser", x: 640, y: 110 }, { kind: "ruinCruiser", x: 940, y: 150 }] },
    ruinMixed: { name: "遺跡的守衛", desc: "守衛機關和巡弋機關", xp: 200, gold: [40, 60], randomLayout: true, playerStart: { x: 640, y: 620 }, wave: [{ kind: "ruinGuard", x: 640, y: 170 }, { kind: "ruinCruiser", x: 360, y: 130 }, { kind: "ruinCruiser", x: 920, y: 130 }] },
  }, RUIN_HELP);

  // ===== #RU20314 古代遺跡的秘密寶庫：試煉 Boss「超古代兵器・翁爾貢」 =====
  // 雙肩是能量炮（雷射、光彈）、武器是能量雙刃長槍。速度和行動點很多、擅長閃避；正面受到投射物攻擊會在面前旋轉雙刃擋下來
  // 傷害不算太高，但被打到會掛上 2 回合的「破綻」（受到的傷害變多）
  // 弱點：引誘它用「噴射突刺」撞上房間邊緣的能量水晶 → 暈眩 1 回合，那一回合受到 1.5 倍傷害
  E.ongergon = {
    name: "超古代兵器・翁爾貢", ai: "ongergon", bigBar: true, color: "#7a7e86",
    hp: 900, atk: 22, df: 10, spd: 18, ap: 8, moveCost: 1, r: 42,                                  // 暫定（試煉 Boss）
    dodge: { near: 60, far: 400, minChance: 0.2, maxChance: 0.75, fatigue: 0.6, minSharp: 0.4, maxSharp: 0.85 },
    flaw: { rounds: 2, mult: 1.6 },                                                                // 破綻：2 回合，受到的傷害 ×1.6（負面狀態，掛在名字上，可以被解除）
    breach: { rounds: 1, mult: 0.4 },                                                              // 破防：槍尖連戳、或打在有破綻的目標上 → 防禦 ×0.4，1 回合
    stun: { rounds: 1, mult: 1.5 },                                                                // 撞上能量水晶：暈眩 1 回合，受到 1.5 倍傷害
    blockDeg: 75,                                                                                  // 正面幾度以內的投射物會被旋轉的雙刃擋下
    spin: { name: "迴旋斬擊", ap: 2, radius: 175, base: 12, reaction: 1.0, cooldown: 1, sound: ["sounds/alpha-spin.mp3", "sounds/ilshu-slash-strong.mp3", "sounds/pirate-slash.mp3"] }   /* 近戰音效：每次隨機挑一個 */,
    poke: { name: "槍尖連戳", ap: 2, length: 250, width: 54, base: 7, hits: 3, reaction: 0.75, sound: ["sounds/ilshu-thrust.mp3", "sounds/pirate-slash.mp3", "sounds/ilshu-slash.mp3"] }   /* 連戳：每一下輪流換 */,
    dash: { name: "噴射突刺", ap: 3, width: 110, base: 14, reaction: 1.3, cooldown: 2, sound: "sounds/boss-laser.mp3" }   /* 雙肩向後噴雷射 */,
    throw: { name: "投擲長槍", ranged: true, ap: 2, length: 760, width: 40, base: 13, reaction: 1.0, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    orbs: { name: "肩炮光彈", ap: 2, count: 3, radius: 62, spread: 170, base: 9, reaction: 1.0, cooldown: 1, sound: "sounds/boss-bullet.mp3" },
    ult: { name: "執行-徹底清除", ap: 3, firstRound: 3, every: 4, bands: 6, base: 12, reaction: 1.25, sound: "sounds/boss-laser.mp3" },
    sounds: { move: "sounds/robot-move.mp3" },
    // 正面的投射物：旋轉雙刃擋下（暈眩時擋不了）
    blockHit(b, u, src) {
      if (!src || src.team !== "player" || u.state.stunUntil >= b.round) return false;
      const sk = b.currentSkill && b.char.skills[b.currentSkill];
      if (!sk?.tags?.includes("projectile")) return false;
      let d = Math.abs(Math.atan2(src.y - u.y, src.x - u.x) - (u.facing ?? Math.PI / 2)) % (Math.PI * 2); if (d > Math.PI) d = Math.PI * 2 - d;
      if (d > (this.blockDeg * Math.PI) / 180) return false;
      u.state.blockT = performance.now();
      return true;
    },
    incomingMult(b, u) { return u.state.vulnUntil >= b.round ? this.stun.mult : 1; },
    incomingNote(k) { return `（暈眩 ×${k}）`; },
  };
  Rm.boss.variants.ongergon = {
    name: "超古代兵器・翁爾貢", desc: "試煉 Boss：古代遺跡的秘密寶庫", level: "建議 Lv 30 上下", trial: true,
    xp: 2400, coins: 200, terrain: "ruins", retreat: null,
    crystals: [{ x: 60, y: 190, r: 30 }, { x: 1220, y: 190, r: 30 }, { x: 60, y: 560, r: 30 }, { x: 1220, y: 560, r: 30 }, { x: 640, y: 36, r: 30 }],
    playerStart: { x: 640, y: 620 }, wave: [{ kind: "ongergon", x: 640, y: 250 }],
    bgm: "sounds/bgm-ongergon.mp3",
    help: "<b>超古代兵器・翁爾貢</b>：速度和行動點很多、擅長閃避；<b>正面</b>的投射物會被旋轉的雙刃擋下，從側面或背後打。被它打到會掛上 2 回合的<b>破綻</b>（受到的傷害變多）<br><b>噴射突刺</b>：雙肩往後噴雷射，一路衝到房間的邊緣——站在<b>能量水晶</b>前面引誘它撞上去，它會暈眩 1 回合、受到 1.5 倍傷害<br>大招<b>「執行-徹底清除」</b>：槍尖戳進地面，雙肩的雷射分兩波掃過房間（橫條紅框）",
  };

  // ================= B 級時空（雲端上的海洋、有點偏執的急診室、或許是魔法森林、比爾哈頓廣場、童年時的黑市、彼岸花盛開的事務所） =================
  // 數值都是暫定（B 級：Lv 10～20）
  const W_ = (name, color, o) => Object.assign({ name, ai: "wolf", color, hp: 78, atk: 20, df: 5, spd: 11, ap: 3, moveCost: 1, r: 26, flank: 0.8, sounds: { move: "sounds/slime-move.mp3" } }, o);
  const G_ = (name, color, o) => Object.assign({ name, ai: "gunner", color, hp: 66, atk: 20, df: 4, spd: 11, ap: 3, moveCost: 1, r: 24, keep: 240, sounds: { move: "sounds/robot-move.mp3" } }, o);
  const B_ = (name, color, o) => Object.assign({ name, ai: "captain", bigBar: true, color, hp: 620, atk: 22, df: 7, spd: 11, ap: 4, moveCost: 1, r: 44 }, o);
  const v2 = (kind, name, desc, xp = 150) => ({ name, desc, xp, gold: [30, 46], playerStart: { x: 640, y: 600 }, wave: [{ kind, x: 470, y: 170 }, { kind, x: 810, y: 170 }] });
  const v3 = (kind, name, desc, xp = 220) => ({ name, desc, xp, gold: [44, 66], playerStart: { x: 640, y: 600 }, wave: [{ kind, x: 340, y: 170 }, { kind, x: 640, y: 120 }, { kind, x: 940, y: 170 }] });
  const vb = (kind, name, desc, help, bgm) => ({ name, desc, xp: 900, gold: [110, 150], retreat: null, bgm: bgm || "sounds/boss-bgm.mp3", playerStart: { x: 640, y: 620 }, wave: [{ kind, x: 640, y: 210 }], help });
  // 護送戰的變體（守住精品店、推病床、海底的雲團…）：沒有回合，行動點每 apEvery 秒 +1；敵人照時間表出現，衝向要保護的東西
  //   wagon：要保護的東西（art＝R.WardArt 的造型）；words：戰鬥裡的用詞；surviveWin：撐到時間結束就算贏
  const escortV = (o) => Object.assign({ escort: true, retreat: null, xp: 420, gold: [60, 90], duration: 60, apEvery: 1.5, tickEvery: 9, enemyAct: [1.8, 3.0], need: 2, wave: [] }, o);
  // #CO00756 雲端上的海洋：天空捕手（盜採深海雲朵的人）
  E.skyCatcher = G_("天空捕手", "#3a6a9a", { hp: 70, shot: { name: "捕雲網槍", ranged: true, ap: 2, length: 560, width: 40, base: 16, reaction: 1.0, sound: "sounds/pirate-gun.mp3" }, drops: [{ item: "cloudFluff", chance: 0.6 }] });
  E.catcherBoss = B_("天空捕手頭目・霍克", "#2a4a7a", {
    sweep: { name: "吸雲機橫掃", ap: 2, radius: 170, base: 18, reaction: 1.1, cooldown: 1, sound: "sounds/boss-electric.mp3" },
    shot: { name: "雲朵炮", ranged: true, ap: 2, length: 680, width: 60, base: 20, reaction: 1.0, cooldown: 1, sound: "sounds/pirate-gun.mp3", words: ["這片海的雲是我的！", "深海的雲最值錢！"] },
    call: { kind: "skyCatcher", ap: 2, every: 3, max: 2, line: "放網！把他也撈起來！" }, sounds: { move: "sounds/robot-move.mp3" } });
  // 修補海底的雲層（CO00756-01）：三團捏好的雲慢慢往右邊的破洞漂；天空捕手會來吸雲
  //   海底沒有空氣：氧氣一直往下掉，只有站在隨機冒出來的「氧氣區」（大氣泡）裡才會回滿；氧氣用完會一直扣血
  const HOLE_X = 1080;
  const o2Src = { atk: 10, team: "hazard", name: "缺氧", state: {}, def: {} };
  const cloudV = escortV({
    name: "修補海底的雲層", desc: "把三團雲送進最底層的破洞", duration: 80,
    wagon: { name: "雲團", hp: 100, r: 34, art: "cloud" },
    wagons: [{ x: 180, y: 260, name: "第一團雲" }, { x: 140, y: 400, name: "第二團雲" }, { x: 180, y: 540, name: "第三團雲" }],
    playerStart: { x: 300, y: 400 },
    waves: [
      { t: 4, list: [{ kind: "skyCatcher", x: 700, y: 60 }, { kind: "skyCatcher", x: 700, y: 680 }], say: "天空捕手潛下來了——他們要吸走雲團！" },
      { t: 26, list: [{ kind: "skyCatcher", x: 1100, y: 80 }, { kind: "skyCatcher", x: 1100, y: 660 }] },
      { t: 46, list: [{ kind: "skyCatcher", x: 500, y: 60 }, { kind: "skyCatcher", x: 900, y: 680 }, { kind: "skyCatcher", x: 1200, y: 380 }] },
    ],
    onStart(b) {
      b.o2 = 100; b.o2Hurt = 0; b.bubbleT = 4;
      b.bubbles = [{ x: 340, y: 400, r: 95, t: 0, life: 9 }];
    },
    onTick(b, t, dt) {
      // 雲團：慢慢往右漂（被打到的雲比較小，漂得一樣快）
      for (const w of b.wards) if (w.alive && w.x < HOLE_X) w.x = Math.min(HOLE_X, w.x + 13 * dt);
      // 氧氣區：每隔幾秒在隨機的位置冒出一個，持續 6～9 秒
      if ((b.bubbleT -= dt) <= 0) {
        b.bubbleT = 3.5 + Math.random() * 2.5;
        const p = b.player; let x, y;
        for (let k = 0; k < 8; k++) { x = 160 + Math.random() * 960; y = 130 + Math.random() * 460; if (Math.hypot(x - p.x, y - p.y) > 220) break; }
        b.bubbles.push({ x, y, r: 80 + Math.random() * 30, t: 0, life: 6 + Math.random() * 3 });
      }
      for (const q of b.bubbles) q.t += dt;
      b.bubbles = b.bubbles.filter((q) => q.t < q.life);
      const p = b.player;
      if (!p.alive) return;
      const inside = b.bubbles.some((q) => q.t > 0.6 && Math.hypot(p.x - q.x, p.y - q.y) < q.r);
      b.o2 = inside ? Math.min(100, b.o2 + 30 * dt) : Math.max(0, b.o2 - 5 * dt);
      if (b.o2 <= 0 && (b.o2Hurt -= dt) <= 0) { b.o2Hurt = 1; b.emit({ type: "buff", unit: p, text: "缺氧", color: "#3a7ab8" }); b.damage(o2Src, p, 5, 1, "（缺氧）"); }
    },
    goalWin: (b) => b.wards.filter((w) => w.alive).every((w) => w.x >= HOLE_X),
    bannerExtra: (b) => `・氧氣 ${Math.round(b.o2 ?? 100)}${(b.o2 ?? 100) <= 25 ? "（快沒了！找氣泡）" : ""}・雲團漂到破洞：${Math.round(Math.min(...b.wards.filter((w) => w.alive).map((w) => (w.x - 160) / (HOLE_X - 160))) * 100)}%`,
    drawRoom(ctx, now, b, H) {
      // 右邊的破洞
      ctx.save();
      ctx.fillStyle = "rgba(60,60,70,.55)"; ctx.beginPath(); ctx.ellipse(HOLE_X + 100, 400, 90, 230, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#e8f4ff"; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "#e8f4ff"; ctx.font = "900 15px sans-serif"; ctx.textAlign = "center"; ctx.fillText("破洞", HOLE_X + 100, 150);
      // 氧氣區（大氣泡）：剛冒出來的半透明、快消失的時候閃爍
      for (const q of b.bubbles || []) {
        const k = Math.min(1, q.t / 0.6), fade = q.life - q.t < 1.5 ? (Math.floor(now / 120) % 2 ? 0.4 : 1) : 1;
        ctx.globalAlpha = k * fade;
        ctx.fillStyle = "rgba(170,230,255,.28)"; ctx.beginPath(); ctx.arc(q.x, q.y, q.r * k, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.arc(q.x - q.r * 0.35, q.y - q.r * 0.4, q.r * 0.12, 0, Math.PI * 2); ctx.fill();
        for (let i = 0; i < 4; i++) { const y = q.y + q.r * 0.6 - ((now / 20 + i * 30) % (q.r * 1.2)); ctx.beginPath(); ctx.arc(q.x + Math.sin(now / 300 + i) * q.r * 0.4, y, 4, 0, Math.PI * 2); ctx.stroke(); }
        ctx.fillStyle = "#2a5a8a"; ctx.font = "900 12px sans-serif"; ctx.fillText("氧氣", q.x, q.y + 4);
      }
      ctx.globalAlpha = 1;
      // 氧氣表（玩家頭上）
      const p = H.pos(b.player), o = b.o2 ?? 100;
      ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(p.x - 30, p.y - 70, 60, 6);
      ctx.fillStyle = o > 25 ? "#5ac8ff" : Math.floor(now / 150) % 2 ? "#e53935" : "#5ac8ff"; ctx.fillRect(p.x - 30, p.y - 70, 60 * o / 100, 6);
      ctx.restore();
    },
    words: { start: "把雲團送進破洞！", wave: "又有天空捕手潛下來了！", noun: "雲團", unit: "團", broken: "被吸走了", win: "雲團都送進破洞了！", timeUp: "時間到了……雲團在半路散開了", title: "破洞補好了", failTitle: "雲團被吸走了",
      failMsg: "雲團散掉了……回去最底層的破洞旁邊，可以再試一次（雲團還捏在手上）", mode: "修補雲層" },
    help: "<b>修補海底的雲層</b>：沒有回合，行動點每 1.5 秒 +1。三團雲會慢慢往右邊的<b>破洞</b>漂，全部漂進去就成功（至少保住 2 團）。天空捕手會射網吸雲。<br><b>氧氣</b>：海底沒有空氣，氧氣一直往下掉；站進隨機冒出來的<b>氧氣區（大氣泡）</b>才會回滿。氧氣用完會一直扣血",
  });
  Rm.skysea = cRoom("雲端上的海洋", "天空色的海裡的戰鬥", "skysea", null, {
    patch: cloudV,
    catchers: v2("skyCatcher", "天空捕手", "兩個天空捕手"), catchers3: v3("skyCatcher", "天空捕手的船隊", "三個天空捕手"),
    catcherBoss: vb("catcherBoss", "天空捕手頭目", "盜採深海雲朵的頭目", "<b>霍克</b>：吸雲機橫掃（身邊的圓）、雲朵炮（長長的紅框）、叫來手下"),
  });
  // #ER00119 有點偏執的急診室：被「完美縫合」的病人、追求完美的主刀醫生
  E.stitched = W_("被完美縫合的病人", "#9a7a8a", { hp: 84, atk: 19, bite: { name: "多出來的手臂", ap: 1, length: 90, width: 70, base: 15, reaction: 0.85, sound: "sounds/slime-ram.mp3" },
    pounce: { name: "踉蹌撲倒", ap: 2, length: 260, width: 70, base: 17, reaction: 1.0, cooldown: 2, sound: "sounds/slime-slam.mp3" }, drops: [{ item: "suture", chance: 0.6 }] });
  E.surgeonBoss = B_("首席外科醫師・完美", "#2a8a7a", {
    sweep: { name: "手術刀的迴旋", ap: 2, radius: 160, base: 19, reaction: 1.0, cooldown: 1, sound: "sounds/ilshu-slash.mp3" },
    shot: { name: "精準到小數點第五位的注射", ranged: true, ap: 2, length: 640, width: 30, base: 21, reaction: 0.9, cooldown: 1, sound: "sounds/boss-bullet.mp3", words: ["劑量：0.00137 毫升。完美。", "你的姿勢不夠完美。"] },
    call: { kind: "stitched", ap: 2, every: 3, max: 2, line: "我的作品們，過來。" }, sounds: { move: "sounds/robot-move.mp3" } });
  // 推病床（ER00119-02）：三張病床排成一列，站在病床旁邊（190 以內）病床就會往右邊滑；推到走廊另一頭（x ≥ 1080）就成功
  //   被完美縫合的病人會從兩邊的病房門撲出來扯點滴（打病床）
  const BED_END = 1080;
  const bedV = escortV({
    name: "推病床", desc: "把睡著的病人推到恢復室", duration: 90,
    wagon: { name: "病床", hp: 120, r: 44, art: "bed" },
    wagons: [{ x: 200, y: 230, name: "吳先生的病床" }, { x: 200, y: 380, name: "林小姐的病床" }, { x: 200, y: 530, name: "小高的病床" }],
    playerStart: { x: 120, y: 380 },
    waves: [
      { t: 3, list: [{ kind: "stitched", x: 560, y: 40 }, { kind: "stitched", x: 560, y: 700 }], say: "病房的門打開了——被縫合的病人撲了出來！" },
      { t: 22, list: [{ kind: "stitched", x: 860, y: 40 }, { kind: "stitched", x: 860, y: 700 }] },
      { t: 40, list: [{ kind: "stitched", x: 1220, y: 380 }, { kind: "stitched", x: 700, y: 40 }] },
      { t: 58, list: [{ kind: "stitched", x: 1000, y: 700 }, { kind: "stitched", x: 1000, y: 40 }] },
    ],
    onTick(b, t, dt) {
      const p = b.player;
      if (!p.alive) return;
      for (const w of b.wards) if (w.alive && w.x < BED_END && Math.hypot(w.x - p.x, w.y - p.y) < 190) w.x = Math.min(BED_END, w.x + 34 * dt);
    },
    goalWin: (b) => b.wards.filter((w) => w.alive).every((w) => w.x >= BED_END),
    bannerExtra: (b) => `・推到右邊的恢復室：${Math.round(Math.min(...b.wards.filter((w) => w.alive).map((w) => (w.x - 200) / (BED_END - 200))) * 100)}%`,
    drawRoom(ctx, now, b, H) {
      // 走廊：兩邊的病房門、盡頭的恢復室
      ctx.fillStyle = "rgba(90,170,140,.18)"; ctx.fillRect(BED_END + 40, 120, 200, 520);
      ctx.fillStyle = "#2a8a7a"; ctx.font = "900 16px sans-serif"; ctx.textAlign = "center"; ctx.fillText("恢復室 →", BED_END + 120, 110);
      for (const x of [560, 700, 860, 1000]) { ctx.fillStyle = "#c8ccd2"; ctx.fillRect(x - 30, 0, 60, 26); ctx.fillRect(x - 30, 694, 60, 26); }
    },
    words: { start: "把三張病床推出地下病房！", wave: "又有病房的門打開了……", noun: "病床", unit: "張", broken: "的點滴被扯斷了", win: "病床都推到恢復室了！", timeUp: "時間到了……麻醉退了，病人醒了過來", title: "病床送到了", failTitle: "點滴被扯斷了",
      failMsg: "病人醒了過來……回地下病房門口，可以再推一次", mode: "推病床" },
    help: "<b>推病床</b>：沒有回合，行動點每 1.5 秒 +1。<b>站在病床旁邊，病床就會往右邊滑</b>——把三張病床都推到右邊的恢復室就成功（至少保住 2 張）。被完美縫合的病人會從兩邊的病房門撲出來扯點滴；90 秒內沒推到，麻醉就退了",
  });
  Rm.ward = cRoom("有點偏執的急診室", "病房裡的戰鬥", "ward", null, {
    beds: bedV,
    stitched: v2("stitched", "被完美縫合的病人", "兩位被完美縫合的病人"), stitched3: v3("stitched", "地下室的病人們", "三位被完美縫合的病人"),
    surgeonBoss: vb("surgeonBoss", "首席外科醫師", "追求完美的主刀醫生", "<b>首席外科醫師</b>：手術刀的迴旋（身邊的圓）、精準的注射（細長的紅框）、叫來被縫合的病人"),
  });
  // #MM22330 或許是魔法森林：被毒蘑菇寄生的生物
  E.sporeMole = W_("被寄生的鼴鼠", "#7a4a8a", { hp: 76, bite: { name: "長滿蘑菇的爪子", ap: 1, length: 90, width: 70, base: 15, reaction: 0.85, sound: "sounds/wolf-bite.mp3" },
    pounce: { name: "從土裡竄出", ap: 2, length: 300, width: 70, base: 17, reaction: 1.0, cooldown: 2, sound: "sounds/vivilla-spore.mp3" }, drops: [{ item: "glowCap", chance: 0.6 }] });
  E.sporeKing = B_("寄生菇王", "#5a2a7a", {
    sweep: { name: "孢子爆發", ap: 2, radius: 180, base: 18, reaction: 1.1, cooldown: 1, sound: "sounds/vivilla-boom.mp3" },
    shot: { name: "菌絲鞭", ranged: true, ap: 2, length: 600, width: 50, base: 20, reaction: 1.0, cooldown: 1, sound: "sounds/vivilla-spore.mp3", words: ["……長……出……來……", "孢子……要……散……出……去……"] },
    call: { kind: "sporeMole", ap: 2, every: 3, max: 2, line: "（地面隆起，一隻長滿蘑菇的鼴鼠鑽了出來）" }, sounds: { move: "sounds/slime-move.mp3" } });
  // 礦井深處（第 3 層以下）：在黑暗裡長大的菌絲獸
  E.hyphaBeast = W_("深處的菌絲獸", "#3a2a4a", { hp: 112, atk: 24, df: 6, r: 30, bite: { name: "菌絲撕扯", ap: 1, length: 100, width: 80, base: 18, reaction: 0.85, sound: "sounds/wolf-bite.mp3" },
    pounce: { name: "從黑暗裡撲出", ap: 2, length: 320, width: 80, base: 21, reaction: 0.95, cooldown: 2, sound: "sounds/vivilla-spore.mp3" }, drops: [{ item: "glowCap", chance: 0.8 }] });
  Rm.mine = cRoom("發光的礦洞", "蘑菇森林裡的戰鬥", "mine", null, {
    moles: v2("sporeMole", "被寄生的鼴鼠", "兩隻被寄生的鼴鼠"), moles3: v3("sporeMole", "被寄生的鼴鼠群", "三隻被寄生的鼴鼠"),
    beasts: v2("hyphaBeast", "深處的菌絲獸", "兩隻深處的菌絲獸", 260),
    deepMix: { name: "礦井最深處的魔物", desc: "兩隻菌絲獸和一隻被寄生的鼴鼠", xp: 340, gold: [60, 90], playerStart: { x: 640, y: 600 }, wave: [{ kind: "hyphaBeast", x: 340, y: 170 }, { kind: "sporeMole", x: 640, y: 120 }, { kind: "hyphaBeast", x: 940, y: 170 }] },
    sporeKing: vb("sporeKing", "寄生菇王", "吸走菇群光芒的寄生菇", "<b>寄生菇王</b>：孢子爆發（身邊的圓）、菌絲鞭（長長的紅框）、叫來被寄生的鼴鼠"),
  });
  // #BH03278 比爾哈頓廣場：趁亂洗劫的暴民、煽動者
  E.looter = W_("趁亂洗劫的暴民", "#8a5a3a", { hp: 74, bite: { name: "球棒", ap: 1, length: 95, width: 70, base: 15, reaction: 0.85, sound: "sounds/slime-ram.mp3" },
    pounce: { name: "衝撞", ap: 2, length: 280, width: 70, base: 17, reaction: 1.0, cooldown: 2, sound: "sounds/slime-slam.mp3" }, drops: [{ item: "potionHp", chance: 0.3 }] });
  E.instigator = B_("暴動的煽動者", "#6a3a2a", {
    sweep: { name: "揮舞鐵管", ap: 2, radius: 160, base: 19, reaction: 1.0, cooldown: 1, sound: "sounds/pirate-slash.mp3" },
    shot: { name: "扔汽油彈", ranged: true, ap: 2, length: 620, width: 70, base: 20, reaction: 1.1, cooldown: 1, sound: "sounds/vivilla-boom.mp3", words: ["搶啊！反正是他的錢！", "誰在乎真相！"] },
    call: { kind: "looter", ap: 2, every: 3, max: 2, line: "兄弟們！店門開了！" }, sounds: { move: "sounds/slime-move.mp3" } });
  // 守住精品店（BH03278-02）：說出真相的時候講錯越多次（0／1／2+），留下來的暴民越多
  const shopV = (n) => escortV({
    name: "守住精品店", desc: "暴民衝向精品店的櫥窗", surviveWin: true, duration: 60,
    wagon: { name: "櫥窗", hp: 120, r: 40, art: "window" },
    wagons: [{ x: 400, y: 210, name: "左邊的櫥窗" }, { x: 640, y: 195, name: "正門的櫥窗" }, { x: 880, y: 210, name: "右邊的櫥窗" }],
    playerStart: { x: 640, y: 380 },
    waves: [
      { t: 1, list: [{ kind: "instigator", x: 640, y: 660 }, { kind: "looter", x: 120, y: 640 }, { kind: "looter", x: 1160, y: 640 }], say: "煽動者帶著暴民衝向櫥窗！" },
      { t: 20, list: [{ kind: "looter", x: 80, y: 360 }, { kind: "looter", x: 1200, y: 360 }].concat(n >= 1 ? [{ kind: "looter", x: 640, y: 700 }] : []) },
      ...(n >= 1 ? [{ t: 36, list: [{ kind: "looter", x: 300, y: 700 }, { kind: "looter", x: 980, y: 700 }] }] : []),
      ...(n >= 2 ? [{ t: 46, list: [{ kind: "looter", x: 80, y: 200 }, { kind: "looter", x: 1200, y: 200 }, { kind: "looter", x: 640, y: 700 }], say: "更多人被煽動了！" }] : []),
    ],
    words: { start: "暴民衝向精品店！", wave: "又有人衝過來了！", noun: "櫥窗", unit: "片", broken: "被砸破了", win: "人群散了！", fail: "店被砸了", title: "守住精品店", failTitle: "店被砸了",
      failMsg: "櫥窗被砸破了……店員小羅把剩下的東西拉進後門。回精品店門口可以再試一次", mode: "守住精品店" },
    help: `<b>守住精品店</b>：沒有回合，行動點每 1.5 秒 +1。暴民會衝向櫥窗（你靠近時改打你），撐過 60 秒、至少保住 2 片櫥窗就成功；打倒煽動者和所有暴民也算成功<br>
      剛剛說出真相的時候${n ? `講錯了 ${n === 1 ? "一次" : "好幾次"}，留下來被煽動的人比較多` : "一次就說對了，大部分的人都走了"}`,
  });
  Rm.plaza = cRoom("比爾哈頓廣場", "廣場上的混戰", "plaza", null, {
    looters: v2("looter", "趁亂洗劫的暴民", "兩個暴民"), looters3: v3("looter", "暴民", "三個暴民"),
    instigator: vb("instigator", "暴動的煽動者", "趁亂煽動洗劫的人", "<b>煽動者</b>：揮舞鐵管（身邊的圓）、扔汽油彈（粗粗的紅框）、叫來暴民"),
    shop0: shopV(0), shop1: shopV(1), shop2: shopV(2),
  });
  // #CD02016 童年時的黑市：時代蓋世太保
  E.eraAgent = G_("時代蓋世太保的臥底", "#3a3a4a", { hp: 72, shot: { name: "沒收令", ranged: true, ap: 2, length: 580, width: 36, base: 16, reaction: 1.0, sound: "sounds/boss-bullet.mp3" }, drops: [{ item: "memoryToken", chance: 0.5 }] });
  E.eraCaptain = B_("時代蓋世太保隊長", "#1d1d2a", {
    sweep: { name: "「過去已經過去了」", ap: 2, radius: 170, base: 19, reaction: 1.0, cooldown: 1, sound: "sounds/boss-electric.mp3" },
    shot: { name: "全面取締", ranged: true, ap: 2, length: 680, width: 56, base: 21, reaction: 1.0, cooldown: 1, sound: "sounds/pirate-gun.mp3", words: ["緬懷過去是違法的。", "活在現在！這是命令！"] },
    call: { kind: "eraAgent", ap: 2, every: 3, max: 2, line: "臥底，出來！" }, sounds: { move: "sounds/robot-move.mp3" } });
  Rm.market = cRoom("童年時的黑市", "黑市窩點裡的戰鬥", "market", null, {
    agents: v2("eraAgent", "時代蓋世太保", "兩個時代蓋世太保"), agents3: v3("eraAgent", "取締小隊", "三個時代蓋世太保"),
    eraCaptain: vb("eraCaptain", "時代蓋世太保隊長", "來取締黑市的隊長", "<b>隊長</b>：「過去已經過去了」（身邊的圓）、全面取締（粗粗的紅框）、叫來臥底"),
  });
  // #MJ44444 彼岸花盛開的事務所：斷不開的怨念
  E.grudge = W_("斷不開的怨念", "#8a1a2a", { hp: 72, bite: { name: "纏繞", ap: 1, length: 100, width: 70, base: 15, reaction: 0.85, sound: "sounds/boss-tentacle.mp3" },
    pounce: { name: "撲上來的恨意", ap: 2, length: 300, width: 70, base: 17, reaction: 1.0, cooldown: 2, sound: "sounds/ilshu-demon.mp3" }, drops: [{ item: "lilyPetal", chance: 0.6 }] });
  E.grudgeSpirit = B_("百年的怨念", "#5a0a1a", {
    sweep: { name: "因果的漩渦", ap: 2, radius: 180, base: 19, reaction: 1.1, cooldown: 1, sound: "sounds/ilshu-demon.mp3" },
    shot: { name: "紅線", ranged: true, ap: 2, length: 700, width: 30, base: 21, reaction: 0.9, cooldown: 1, sound: "sounds/boss-tentacle.mp3", words: ["我不原諒……", "斷不開的……就是斷不開……"] },
    call: { kind: "grudge", ap: 2, every: 3, max: 2, line: "（地上的彼岸花一朵一朵轉向你）" }, sounds: { move: "sounds/slime-move.mp3" },
    // 怨恨之網：紅線展開成網，往四周射出怨恨的文字（每一波錯開半格，找縫鑽）
    web: { name: "怨恨之網", line: "「……為什麼……只有我……」", ap: 3, cooldown: 2, reaction: 1.1, count: 12, waves: 3, interval: 0.7, speed: 230, r: 12, base: 12, radius: 280, color: "#ff3a4a",
      sound: "sounds/boss-tentacle.mp3", words: ["恨", "怨", "不原諒", "為什麼", "還給我", "騙子", "憑什麼", "恨", "怨", "忘不掉"] } });
  Rm.lily = cRoom("彼岸花盛開的事務所", "彼岸花田裡的戰鬥", "lily", null, {
    grudges: v2("grudge", "斷不開的怨念", "兩團怨念"), grudges3: v3("grudge", "怨念", "三團怨念"),
    grudgeSpirit: vb("grudgeSpirit", "百年的怨念", "纏住死者的怨念", "<b>百年的怨念</b>：因果的漩渦（身邊的圓）、紅線（細長的紅框）、叫來小怨念、<b>怨恨之網</b>（紅線先展開成網，接著三波怨恨的文字往四周飛；每一波錯開半格，站在字與字的縫裡）"),
  });

  // ================= A 級時空 =================
  // #LI44444 李家大宅：紙紮人（喜轎的 Boss 是試煉 Boss「囍」，在 Rm.boss）。數值暫定（A 級：Lv 20～30）
  E.paperMan = W_("紙紮人", "#e8e4dc", { hp: 96, atk: 24, df: 6, spd: 10, flank: 0.6,
    bite: { name: "紙手一抓", ap: 1, length: 90, width: 70, base: 18, reaction: 0.85, sound: "sounds/wolf-bite.mp3" },
    pounce: { name: "飄過來", ap: 2, length: 300, width: 64, base: 20, reaction: 1.0, cooldown: 2, sound: "sounds/boss-tentacle.mp3" },
    sounds: { move: "sounds/slime-move.mp3" }, drops: [{ item: "joss", chance: 0.6 }] });
  // ===== 試煉 Boss「囍」：王小妹的骨骸（披著紅紗，坐在喜轎上）和王小妹的皮肉，骨頭嫁給皮肉之後，兩個 Boss 同時存在 =====
  //   同生共死：其中一個倒下，另一個 2 回合後把它拉回來（50% 生命）——要在這之前把另一個也打倒
  //   形影不離：兩個靠在一起（170 內）時，骨受到的傷害 ×0.5（皮肉護著骨頭），皮肉每回合回復 4%（骨頭撐著皮肉）——把它們拆開
  //   紅線牽著：骨的回合開始時，骨和皮肉之間拉出一條紅線（細長紅框），站在中間會被勒到
  const XI_HELP = "<b>囍</b>：王小妹的<b>骨</b>（披著紅紗）和<b>皮肉</b>，兩個 Boss 同時存在<br><b>同生共死</b>：其中一個倒下，另一個 2 回合後會把它拉回來（50% 生命），要在這之前把兩個都打倒<br><b>形影不離</b>：兩個靠在一起時，骨受到的傷害減半、皮肉每回合回復生命——想辦法把它們拆開（推開、勾走、引開）<br><b>紅線</b>：骨的回合開始時，骨和皮肉之間拉出一條紅線，不要站在它們中間<br>骨：紅紗翻飛（身邊的圓）、骨釘（細長紅框）、<b>骨頭嫁皮肉</b>（網狀文字彈）・皮肉：血肉翻湧（身邊的圓）、噴血（粗紅框）";
  const xiPair = (who) => ({ partnerKind: who, near: 170, revive: { turns: 2, ratio: 0.5 } });
  E.xiBone = B_("囍・骨", "#e8e0d0", { ai: "xi", meltOnDeath: ["paperMan"], hp: 760, atk: 26, df: 6, spd: 12, ap: 4, r: 40, ...xiPair("xiFlesh"),
    thread: { name: "紅線", ap: 1, width: 40, base: 26, reaction: 0.9, sound: "sounds/boss-tentacle.mp3" },
    sweep: { name: "紅紗翻飛", ap: 2, radius: 170, base: 22, reaction: 1.0, cooldown: 1, sound: "sounds/ilshu-demon.mp3" },
    shot: { name: "骨釘", ranged: true, ap: 2, length: 680, width: 30, base: 24, reaction: 0.9, cooldown: 1, sound: "sounds/boss-bullet.mp3", words: ["兩個家……都不要我。", "我誰也不嫁。"] },
    call: { kind: "paperMan", ap: 2, every: 4, max: 1, line: "（嗩吶聲響起，一個紙紮的轎夫從黑暗裡走出來）" },
    web: { name: "骨頭嫁皮肉", line: "「……骨頭嫁給皮肉，這樣就誰也不用嫁了。」", ap: 3, cooldown: 2, reaction: 1.1, count: 14, waves: 3, interval: 0.65, speed: 240, r: 12, base: 18, radius: 300, color: "#ff3a4a",
      sound: "sounds/ilshu-demon.mp3", words: ["囍", "嫁", "骨", "肉", "不嫁", "賣了我", "好苦", "好冤", "好恨", "好慘"] },
    incomingMult: (b, u) => { const m = b.units.find((x) => x.kind === "xiFlesh" && x.alive); return m && R_dist(m, u) <= 170 ? 0.5 : 1; },
    incomingNote: (k) => (k < 1 ? "（皮肉護著骨頭）" : ""),
    sounds: { move: "sounds/slime-move.mp3" } });
  E.xiFlesh = W_("囍・皮肉", "#c85a5a", { ai: "xi", bigBar: false, hp: 980, atk: 30, df: 10, spd: 9, ap: 4, r: 46, ...xiPair("xiBone"),
    regen: 0.04,
    // 皮肉不說話，只噴血
    sweep: { name: "血肉翻湧", ap: 2, radius: 150, base: 26, reaction: 1.0, cooldown: 1, blood: true, sound: "sounds/youyan-flesh.mp3" },
    shot: { name: "噴血", ranged: true, ap: 2, length: 460, width: 96, base: 28, reaction: 1.0, cooldown: 1, blood: true, sound: "sounds/youyan-grow.mp3" },
    call: { kind: "paperMan", ap: 9, every: 99, max: 0 },
    sounds: { move: "sounds/youyan-flesh.mp3" } });
  const R_dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  Rm.boss.variants.xi = {
    name: "囍", desc: "試煉 Boss：骨頭嫁皮肉的婚禮（#LI44444 李家大宅）", level: "建議 Lv 30 上下", trial: true,
    xp: 2600, coins: 220, terrain: "xiHall", retreat: null,
    playerStart: { x: 640, y: 620 }, wave: [{ kind: "xiBone", x: 500, y: 230 }, { kind: "xiFlesh", x: 780, y: 230 }],
    bgm: "sounds/bgm-xi.mp3", help: XI_HELP,
  };
  Rm.mansion = cRoom("李家大宅", "凶宅裡的戰鬥", "mansion", null, {
    papers: v2("paperMan", "紙紮人", "兩個紙紮人", 300), papers3: v3("paperMan", "紙紮的送親隊", "三個紙紮人", 380),
  });
  Rm.mansion.bgm = null;            // 李家大宅沒有音樂

  // #LG00412 傳說的道路：斯廷法羅斯的青銅怪鳥、半人馬、不肯認輸的獅子。數值暫定（A 級：Lv 20～30）
  E.bronzeBird = G_("青銅怪鳥", "#b8863a", { hp: 88, atk: 25, df: 7, spd: 13, keep: 280,
    shot: { name: "青銅羽毛", ranged: true, ap: 2, length: 620, width: 34, base: 19, reaction: 0.95, sound: "sounds/pirate-gun.mp3" },
    sounds: { move: "sounds/robot-move.mp3" }, drops: [{ item: "bronzeFeather", chance: 0.6 }] });
  E.centaur = W_("半人馬", "#8a6a4a", { hp: 110, atk: 26, df: 7, spd: 12, flank: 0.7,
    bite: { name: "後腿一踢", ap: 1, length: 100, width: 80, base: 20, reaction: 0.85, sound: "sounds/slime-ram.mp3" },
    pounce: { name: "衝鋒", ap: 2, length: 340, width: 76, base: 22, reaction: 1.0, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    sounds: { move: "sounds/slime-move.mp3" }, drops: [{ item: "potionHp", chance: 0.3 }] });
  E.prideLion = B_("不肯認輸的獅子", "#e8e4da", { hp: 1100, atk: 28, df: 9, spd: 13, ap: 4, r: 50,
    sweep: { name: "獅爪橫掃", ap: 2, radius: 180, base: 24, reaction: 1.0, cooldown: 1, sound: "sounds/bear-roar.mp3" },
    shot: { name: "飛撲", ap: 2, length: 460, width: 100, base: 27, reaction: 1.0, cooldown: 1, sound: "sounds/wolf-pounce.mp3", words: ["我沒有輸！", "這只是……熱身！", "我是最強的！"] },
    call: { kind: "centaur", ap: 9, every: 99, max: 0 },
    // 傲氣：生命低於一半之前，牠的皮還有一點刀槍不入（受到的傷害 ×0.75）
    incomingMult: (b, u) => (u.hp > u.maxHp / 2 ? 0.75 : 1),
    incomingNote: (k) => (k < 1 ? "（傲氣：毛皮硬得像青銅）" : ""),
    sounds: { move: "sounds/slime-move.mp3" } });
  Rm.polis = cRoom("傳說的道路", "城邦和荒野裡的戰鬥", "polis", null, {
    birds: v2("bronzeBird", "青銅怪鳥", "兩隻青銅怪鳥", 300), birds3: v3("bronzeBird", "怪鳥群", "三隻青銅怪鳥", 380),
    centaurs: v2("centaur", "半人馬", "兩個喝醉的半人馬", 320),
    prideLion: Object.assign(vb("prideLion", "不肯認輸的獅子", "眾神的考驗：讓牠承認自己輸了", "<b>不肯認輸的獅子</b>：獅爪橫掃（身邊的圓）、飛撲（粗紅框）<br><b>傲氣</b>：生命還有一半以上時，毛皮硬得像青銅，受到的傷害 ×0.75"), { xp: 1400, gold: [180, 240] }),
  });


  // #SP10101 浮士德機關屋（原本叫遞廻齒輪鑲嵌之國；使用者 12/31 改名）：為了「轟動全國」做出來的大型機械、伊卡洛斯號（上層）、冷卻工廠的蒸氣幽靈（下層）。數值暫定（A 級：Lv 20～30）
  E.steamHound = W_("轟鳴蒸氣犬", "#8a6a3a", { hp: 104, atk: 25, df: 8, spd: 12, r: 34, flank: 0.7,
    bite: { name: "鉚釘利齒", ap: 1, length: 105, width: 84, base: 19, reaction: 0.85, sound: "sounds/wolf-bite.mp3" },
    pounce: { name: "蒸氣衝刺", ap: 2, length: 340, width: 84, base: 22, reaction: 1.0, cooldown: 2, sound: "sounds/hoffman-jet.mp3" },
    sounds: { move: "sounds/robot-move.mp3" }, drops: [{ item: "brassCog", chance: 0.6 }] });
  E.rivetTank = G_("鉚釘砲車", "#6a5a4a", { bulletKind: "wlBullet", hp: 128, atk: 26, df: 10, spd: 9, r: 38, keep: 300,
    shot: { name: "鉚釘砲", ranged: true, ap: 2, length: 640, width: 44, base: 21, reaction: 1.05, sound: "sounds/pirate-gun.mp3" },
    sounds: { move: "sounds/robot-move.mp3" }, drops: [{ item: "brassCog", chance: 0.8 }, { item: "potionHp", chance: 0.25 }] });
  E.steamGhost = W_("蒸氣幽靈", "#c8d8e0", { hp: 82, atk: 23, df: 4, spd: 14, r: 28, flank: 0.9,
    bite: { name: "燙手的念頭", ap: 1, length: 100, width: 80, base: 17, reaction: 0.85, sound: "sounds/vivilla-spore.mp3" },
    pounce: { name: "從管子裡噴出來", ap: 2, length: 320, width: 80, base: 20, reaction: 0.95, cooldown: 2, sound: "sounds/hoffman-jet.mp3" },
    sounds: { move: "sounds/slime-move.mp3" }, drops: [{ item: "potionMp", chance: 0.35 }] });
  // 制動人偶船員：伊卡洛斯號放下來的發條人偶（一碰到地面就照著上鍊時的指令動，停不下來）
  E.automatonCrew = W_("制動人偶船員", "#8a7a5a", { hp: 64, atk: 22, df: 6, spd: 13, r: 22, flank: 0.9,
    bite: { name: "上緊的發條拳", ap: 1, length: 90, width: 70, base: 15, reaction: 0.8, sound: "sounds/hoffman-wrench.mp3" },
    pounce: { name: "照著指令衝過來", ap: 2, length: 300, width: 70, base: 17, reaction: 0.95, cooldown: 2, sound: "sounds/robot-move.mp3" },
    sounds: { move: "sounds/robot-move.mp3" }, drops: [{ item: "brassCog", chance: 0.5 }] });
  // 伊卡洛斯號：全機械的蒸氣飛艇（AI 在 js/ai-icarus.js）。越飛越高，往下噴的蒸氣、廢料、人偶船員越多
  E.icarus = B_("伊卡洛斯號", "#b8862a", { ai: "icarus", hp: 1250, atk: 29, df: 9, spd: 10, ap: 4, r: 62, maxAlt: 5,
    fly: { name: "下噴蒸氣", ap: 1, radius: 95, base: 18, reaction: 1.0, sound: "sounds/hoffman-jet.mp3" },
    scrap: { name: "傾倒廢料", short: "廢料", ap: 2, radius: 85, base: 24, reaction: 1.15, cooldown: 1, sound: "sounds/slime-slam.mp3" },
    crew: { kind: "automatonCrew", ap: 2, every: 2, max: 3, line: "（飛艇的艙門打開，喀啦喀啦——制動人偶船員一個接一個跳了下來）", sound: "sounds/robot-move.mp3" },
    // 飛太高，打不太到：每一格高度，受到的傷害 −5%
    incomingMult: (b, u) => 1 - Math.max(0, (u.state.alt || 0) - 1) * 0.05,
    incomingNote: (k) => (k < 1 ? "（飛得太高）" : ""),
    sounds: { move: "sounds/robot-move.mp3" } });
  E.ideaGhost = B_("發明不出來的點子", "#9ab8c8", { hp: 1050, atk: 27, df: 7, spd: 13, ap: 4, r: 52,
    sweep: { name: "靈光一閃", ap: 2, radius: 180, base: 23, reaction: 1.0, cooldown: 1, sound: "sounds/boss-electric.mp3" },
    shot: { name: "被退回的專利", ranged: true, ap: 2, length: 620, width: 70, base: 25, reaction: 1.0, cooldown: 1, sound: "sounds/boss-laser.mp3", words: ["我……明明……想得出來……", "為什麼……做不出來……", "退件……退件……退件……"] },
    call: { kind: "steamGhost", ap: 2, every: 3, max: 2, line: "（蒸氣管裡又鑽出一個沒被做出來的點子）" },
    sounds: { move: "sounds/slime-move.mp3" } });
  Rm.gearCity = cRoom("浮士德機關屋", "齒輪平台上的戰鬥", "brass", null, {
    hounds: v2("steamHound", "轟鳴蒸氣犬", "兩隻轟鳴蒸氣犬", 320),
    tankMix: { name: "鉚釘砲車和蒸氣犬", desc: "一台鉚釘砲車、一隻蒸氣犬", xp: 340, gold: [50, 76], playerStart: { x: 640, y: 600 }, wave: [{ kind: "rivetTank", x: 640, y: 140 }, { kind: "steamHound", x: 860, y: 200 }] },
    mix3: { name: "博覽會的落選作品", desc: "兩台鉚釘砲車、一隻蒸氣犬", xp: 420, gold: [60, 90], playerStart: { x: 640, y: 600 }, wave: [{ kind: "rivetTank", x: 360, y: 150 }, { kind: "steamHound", x: 640, y: 210 }, { kind: "rivetTank", x: 920, y: 150 }] },
    crews: v3("automatonCrew", "制動人偶船員", "三個從飛艇上掉下來的人偶船員", 300),
    icarus: Object.assign(vb("icarus", "伊卡洛斯號", "一台全機械的蒸氣飛艇，越飛越高", "<b>伊卡洛斯號</b>：每輪到它一次就<b>飛高一格</b>（最多 5）。飛得越高——飛過頭頂時往下噴的蒸氣越多（每格高度一團）、傾倒的廢料越多、一次放下更多制動人偶船員，而且越難打到（每格 −5%）<br><b>融化的翅膀</b>：生命第一次低於一半時，整艘飛艇掉回高度 1"), { xp: 1400, gold: [180, 240] }),
  });
  Rm.coolFactory = cRoom("冷卻工廠", "冷卻管之間的戰鬥", "coolant", null, {
    ghosts: v2("steamGhost", "蒸氣幽靈", "兩個蒸氣幽靈", 300), ghosts3: v3("steamGhost", "蒸氣幽靈群", "三個蒸氣幽靈", 380),
    ideaGhost: Object.assign(vb("ideaGhost", "發明不出來的點子", "所有沒被做出來的點子，聚在一起", "<b>發明不出來的點子</b>：靈光一閃（身邊的圓）、被退回的專利（長長的紅框）、叫來蒸氣幽靈"), { xp: 1300, gold: [170, 230] }),
  });

  // #AQ00618 如此靜謐的蔚藍：水缸裡的掠食者（在缸裡看是人，在外面看是魚；戰鬥時是「人的樣子」）。數值暫定（A 級：Lv 20～30）
  E.piranha = W_("食人魚", "#c84a3a", { hp: 72, atk: 22, df: 4, spd: 14, r: 24, flank: 0.9,
    bite: { name: "一口", ap: 1, length: 90, width: 70, base: 15, reaction: 0.8, sound: "sounds/wolf-bite.mp3" },
    pounce: { name: "成群撲上來", ap: 2, length: 300, width: 70, base: 18, reaction: 0.95, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    sounds: { move: "sounds/cangyou-bubbles.mp3" }, drops: [{ item: "fishScale", chance: 0.5 }] });
  E.moray = W_("海鰻表演者", "#6a7a3a", { hp: 98, atk: 25, df: 6, spd: 12, r: 28, flank: 0.7,
    bite: { name: "從洞裡咬出來", ap: 1, length: 120, width: 70, base: 19, reaction: 0.8, sound: "sounds/wolf-bite.mp3" },
    pounce: { name: "謝幕的一咬", ap: 2, length: 340, width: 70, base: 22, reaction: 0.95, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    sounds: { move: "sounds/slime-move.mp3" }, drops: [{ item: "fishScale", chance: 0.6 }] });
  E.leopardSeal = W_("豹斑海豹", "#8a8a9a", { hp: 118, atk: 26, df: 7, spd: 11, r: 32, flank: 0.7,
    bite: { name: "冰冷的牙", ap: 1, length: 105, width: 84, base: 20, reaction: 0.85, sound: "sounds/bear-roar.mp3" },
    pounce: { name: "從冰上滑過來", ap: 2, length: 360, width: 84, base: 23, reaction: 1.0, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    sounds: { move: "sounds/slime-move.mp3" }, drops: [{ item: "fishScale", chance: 0.5 }, { item: "potionHp", chance: 0.25 }] });
  E.angler = G_("提燈的鮟鱇", "#3a3a5a", { hp: 84, atk: 25, df: 5, spd: 11, r: 28, keep: 280,
    shot: { name: "誘餌的光", ranged: true, ap: 2, length: 600, width: 40, base: 19, reaction: 1.0, sound: "sounds/boss-laser.mp3" },
    sounds: { move: "sounds/cangyou-bubbles.mp3" }, drops: [{ item: "fishScale", chance: 0.7 }] });
  E.orcaStar = B_("餵食秀的明星・虎鯨", "#1a1a22", { hp: 1300, atk: 29, df: 9, spd: 13, ap: 4, r: 58,
    sweep: { name: "甩尾謝幕", ap: 2, radius: 190, base: 25, reaction: 1.05, cooldown: 1, sound: "sounds/cangyou-whale.mp3" },
    shot: { name: "躍出水面的撲擊", ap: 2, length: 520, width: 120, base: 28, reaction: 1.0, cooldown: 1, sound: "sounds/wolf-pounce.mp3", words: ["看著我。", "大家都在看。", "餌呢？……那就你吧。"] },
    call: { kind: "piranha", ap: 2, every: 3, max: 2, line: "（觀眾席的黑暗裡，有東西被歡呼聲引了過來）" },
    // 觀眾的歡呼：每過一回合，傷害 +5%（最多 +30%）
    outgoingMult: (b) => 1 + Math.min(6, b.round || 0) * 0.05,
    outgoingNote: () => "（觀眾在歡呼）",
    sounds: { move: "sounds/cangyou-bubbles.mp3" } });
  // 上流・大白鯊：上層階級，暖海水缸那場表演的劊子手（在缸裡看，是戴紅面具的人）
  E.whiteShark = B_("上流・大白鯊", "#6a7a8a", { hp: 1200, atk: 30, df: 9, spd: 13, ap: 4, r: 52,
    sweep: { name: "表演用的迴旋", ap: 2, radius: 180, base: 25, reaction: 1.0, cooldown: 1, sound: "sounds/pirate-slash.mp3" },
    shot: { name: "處刑的一擊", ap: 2, length: 480, width: 110, base: 28, reaction: 1.0, cooldown: 1, sound: "sounds/wolf-pounce.mp3", words: ["觀眾在看。", "吃，和被吃。", "你從缸裡看過了吧？……那就該知道，這是表演。"] },
    call: { kind: "piranha", ap: 2, every: 3, max: 2, line: "（缸外的歡呼聲裡，有一群小東西被趕了進來）" },
    // 上層階級：生命還有一半以上時，觀眾替牠擋著（受到的傷害 ×0.85）
    incomingMult: (b, u) => (u.hp > u.maxHp / 2 ? 0.85 : 1),
    incomingNote: (k) => (k < 1 ? "（上層階級：觀眾替牠擋著）" : ""),
    sounds: { move: "sounds/cangyou-bubbles.mp3" } });
  Rm.aquarium = cRoom("如此靜謐的蔚藍", "水缸裡的戰鬥", "tank", null, {
    piranhas: v3("piranha", "食人魚群", "三隻食人魚", 300),
    morays: v2("moray", "海鰻表演者", "兩個海鰻表演者", 320),
    seals: v2("leopardSeal", "豹斑海豹", "兩隻豹斑海豹", 340),
    anglers: v2("angler", "提燈的鮟鱇", "兩隻提燈的鮟鱇", 320),
    coralShow: { name: "表演變成了餵食秀", desc: "兩個海鰻表演者、一隻提燈的鮟鱇", xp: 460, gold: [70, 100], playerStart: { x: 640, y: 600 }, wave: [{ kind: "moray", x: 400, y: 170 }, { kind: "angler", x: 640, y: 120 }, { kind: "moray", x: 880, y: 170 }],
      help: "<b>表演變成了餵食秀</b>：觀眾的歡呼越來越大聲——表演者們互相看了一眼，轉向了你" },
    whiteShark: Object.assign(vb("whiteShark", "上流・大白鯊", "表演的劊子手，親自下來了", "<b>上流・大白鯊</b>：表演用的迴旋（身邊的圓）、處刑的一擊（很粗的紅框）、叫來食人魚<br><b>上層階級</b>：生命還有一半以上時，受到的傷害 ×0.85"), { xp: 1400, gold: [180, 240] }),
    orcaStar: Object.assign(vb("orcaStar", "餵食秀的明星・虎鯨", "沒有餌的餵食秀", "<b>餵食秀的明星・虎鯨</b>：甩尾謝幕（身邊的圓）、躍出水面的撲擊（很粗的紅框）、叫來食人魚<br><b>觀眾的歡呼</b>：每過一回合，牠的傷害 +5%（最多 +30%）——別拖太久"), { xp: 1450, gold: [190, 250] }),
  });

  // #AQ00618 水族館外的原始水域（場景 wild）：獨有的食物鏈等級（小魚 0 → 捕食者 1 → 掠食者 2；蒼幽可以到原始獵手 3）
  //   敵人的 tier＝牠在食物鏈上的等級；玩家的等級存在 trip.qdata.aq.chain（地圖上吃掉小隻的才會升級）
  //   比自己等級高的敵人：每差一級，你對牠的傷害 ×0.7（最低 ×0.3）、牠對你的傷害 ×1.35；比自己低的：你對牠 ×1.15、牠對你 ×0.85
  const chainRank = (b) => (b.chainRank ??= (RPG.Profile?.trip?.()?.qdata?.aq?.chain ?? 0));
  const CHAIN_NAMES = ["小魚", "捕食者", "掠食者", "原始獵手"];
  const chainIn = (b, u) => { const d = (u.def.tier ?? 0) - chainRank(b); return d > 0 ? Math.max(0.3, 1 - 0.3 * d) : d < 0 ? 1.15 : 1; };
  const chainOut = (b, u) => { const d = (u.def.tier ?? 0) - chainRank(b); return d > 0 ? 1 + 0.35 * d : d < 0 ? 0.85 : 1; };
  const chainNote = (k) => (k < 1 ? "（食物鏈：牠在你上面）" : k > 1 ? "（食物鏈：你在牠上面）" : "");
  const chainNoteOut = (k) => (k > 1 ? "（食物鏈：被上位者咬了）" : "");
  const wild = (o) => Object.assign(o, { incomingMult: chainIn, incomingNote: chainNote, outgoingMult: chainOut, outgoingNote: chainNoteOut });
  RPG.Chain = { NAMES: CHAIN_NAMES, rank: chainRank };
  // 小魚（tier 0）
  E.wSardine = W_("沙丁魚群", "#7a9ab8", wild({ tier: 0, sea: "沙丁魚群", hp: 58, atk: 18, df: 3, spd: 14, r: 26, flank: 0.9,
    bite: { name: "成群衝撞", ap: 1, length: 90, width: 80, base: 13, reaction: 0.8, sound: "sounds/cangyou-bubbles.mp3" },
    pounce: { name: "魚群漩渦", ap: 2, length: 280, width: 80, base: 15, reaction: 0.95, cooldown: 2, sound: "sounds/cangyou-bubbles.mp3" },
    sounds: { move: "sounds/cangyou-bubbles.mp3" }, drops: [{ item: "fishScale", chance: 0.3 }] }));
  E.wIcefish = W_("冰魚", "#c8e8ff", wild({ tier: 0, sea: "冰魚", hp: 60, atk: 18, df: 4, spd: 13, r: 24, flank: 0.8,
    bite: { name: "透明的牙", ap: 1, length: 90, width: 70, base: 13, reaction: 0.8, sound: "sounds/wolf-bite.mp3" },
    pounce: { name: "冰下竄出", ap: 2, length: 280, width: 70, base: 15, reaction: 0.95, cooldown: 2, sound: "sounds/cangyou-bubbles.mp3" },
    sounds: { move: "sounds/cangyou-bubbles.mp3" }, drops: [{ item: "fishScale", chance: 0.3 }] }));
  E.wLantern = W_("燈籠魚群", "#2a3a5a", wild({ tier: 0, sea: "燈籠魚", hp: 56, atk: 19, df: 3, spd: 14, r: 24, flank: 0.9,
    bite: { name: "一閃一閃", ap: 1, length: 90, width: 70, base: 14, reaction: 0.8, sound: "sounds/cangyou-bubbles.mp3" },
    pounce: { name: "光點包圍", ap: 2, length: 280, width: 70, base: 15, reaction: 0.95, cooldown: 2, sound: "sounds/cangyou-bubbles.mp3" },
    sounds: { move: "sounds/cangyou-bubbles.mp3" }, drops: [{ item: "fishScale", chance: 0.4 }] }));
  E.wLoach = W_("泥鰍", "#7a6a4a", wild({ tier: 0, sea: "泥鰍", hp: 62, atk: 17, df: 4, spd: 13, r: 24, flank: 0.8,
    bite: { name: "滑溜溜", ap: 1, length: 90, width: 70, base: 13, reaction: 0.8, sound: "sounds/slime-move.mp3" },
    pounce: { name: "鑽出泥巴", ap: 2, length: 280, width: 70, base: 15, reaction: 0.95, cooldown: 2, sound: "sounds/slime-move.mp3" },
    sounds: { move: "sounds/slime-move.mp3" }, drops: [{ item: "fishScale", chance: 0.3 }] }));
  // 捕食者（tier 1）
  E.wBarracuda = W_("梭魚", "#8a98a8", wild({ tier: 1, sea: "梭魚", hp: 100, atk: 25, df: 6, spd: 14, r: 30, flank: 0.8,
    bite: { name: "銀色的一閃", ap: 1, length: 120, width: 70, base: 19, reaction: 0.8, sound: "sounds/wolf-bite.mp3" },
    pounce: { name: "直線突刺", ap: 2, length: 380, width: 70, base: 22, reaction: 0.9, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    sounds: { move: "sounds/cangyou-bubbles.mp3" }, drops: [{ item: "fishScale", chance: 0.5 }] }));
  E.wSeal = W_("海豹", "#9a9aa8", wild({ tier: 1, sea: "海豹", hp: 112, atk: 24, df: 7, spd: 12, r: 32, flank: 0.7,
    bite: { name: "冰冷的牙", ap: 1, length: 105, width: 84, base: 19, reaction: 0.85, sound: "sounds/bear-roar.mp3" },
    pounce: { name: "從冰上滑過來", ap: 2, length: 340, width: 84, base: 21, reaction: 1.0, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    sounds: { move: "sounds/slime-move.mp3" }, drops: [{ item: "fishScale", chance: 0.5 }] }));
  E.wViper = G_("蝰魚", "#2a2a4a", wild({ tier: 1, sea: "蝰魚", hp: 92, atk: 26, df: 5, spd: 12, r: 28, keep: 260,
    shot: { name: "黑暗裡的獠牙", ranged: true, ap: 2, length: 560, width: 44, base: 19, reaction: 1.0, sound: "sounds/boss-laser.mp3" },
    sounds: { move: "sounds/cangyou-bubbles.mp3" }, drops: [{ item: "fishScale", chance: 0.6 }] }));
  E.wGar = W_("鱷雀鱔", "#6a7a4a", wild({ tier: 1, sea: "鱷雀鱔", hp: 108, atk: 25, df: 8, spd: 11, r: 32, flank: 0.7,
    bite: { name: "長長的嘴", ap: 1, length: 130, width: 70, base: 20, reaction: 0.85, sound: "sounds/wolf-bite.mp3" },
    pounce: { name: "從水草裡衝出來", ap: 2, length: 340, width: 70, base: 22, reaction: 0.95, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    sounds: { move: "sounds/slime-move.mp3" }, drops: [{ item: "fishScale", chance: 0.5 }] }));
  E.wGhostFish = W_("原始化的幽靈魚", "#5ab8d8", wild({ tier: 2, sea: "幽靈魚", hp: 90, atk: 26, df: 4, spd: 15, r: 26, flank: 0.9,
    bite: { name: "沒有溫度的咬", ap: 1, length: 100, width: 70, base: 19, reaction: 0.8, sound: "sounds/cangyou-bubbles.mp3" },
    pounce: { name: "穿過身體", ap: 2, length: 320, width: 70, base: 21, reaction: 0.9, cooldown: 2, sound: "sounds/cangyou-bubbles.mp3" },
    sounds: { move: "sounds/cangyou-bubbles.mp3" } }));
  // 掠食者（tier 2，每個水域一隻）
  E.megalodon = B_("巨齒鯊", "#5a6a78", wild({ tier: 2, sea: "巨齒鯊", hp: 1150, atk: 30, df: 9, spd: 13, ap: 4, r: 64,
    sweep: { name: "翻身撕咬", ap: 2, radius: 190, base: 25, reaction: 1.0, cooldown: 1, sound: "sounds/wolf-bite.mp3" },
    shot: { name: "從深處衝上來", ap: 2, length: 560, width: 120, base: 28, reaction: 1.0, cooldown: 1, sound: "sounds/wolf-pounce.mp3" },
    call: { kind: "wBarracuda", ap: 2, every: 3, max: 2, line: "（血的味道把梭魚引了過來）" }, sounds: { move: "sounds/cangyou-bubbles.mp3" } }));
  E.livyatan = B_("利維坦鯨", "#3a3a48", wild({ tier: 2, sea: "利維坦鯨", hp: 1250, atk: 29, df: 10, spd: 11, ap: 4, r: 70,
    sweep: { name: "巨顎", ap: 2, radius: 200, base: 26, reaction: 1.05, cooldown: 1, sound: "sounds/bear-roar.mp3" },
    shot: { name: "冰層下的撞擊", ap: 2, length: 520, width: 130, base: 27, reaction: 1.05, cooldown: 1, sound: "sounds/cangyou-whale.mp3" },
    call: { kind: "wSeal", ap: 2, every: 3, max: 2, line: "（冰層裂開，海豹被趕了出來）" }, sounds: { move: "sounds/cangyou-bubbles.mp3" } }));
  E.dunkleosteus = B_("鄧氏魚", "#4a4a5a", wild({ tier: 2, sea: "鄧氏魚", hp: 1200, atk: 31, df: 12, spd: 10, ap: 4, r: 62,
    sweep: { name: "骨板剪斷", ap: 2, radius: 180, base: 27, reaction: 1.0, cooldown: 1, sound: "sounds/pirate-slash.mp3" },
    shot: { name: "裝甲衝撞", ap: 2, length: 500, width: 120, base: 27, reaction: 1.0, cooldown: 1, sound: "sounds/slime-slam.mp3" },
    call: { kind: "wViper", ap: 2, every: 3, max: 2, line: "（黑暗裡亮起了蝰魚的牙）" }, sounds: { move: "sounds/cangyou-bubbles.mp3" } }));
  E.deinosuchus = B_("恐鱷", "#3a4a2a", wild({ tier: 2, sea: "恐鱷", hp: 1200, atk: 30, df: 11, spd: 10, ap: 4, r: 66,
    sweep: { name: "死亡翻滾", ap: 2, radius: 190, base: 26, reaction: 1.0, cooldown: 1, sound: "sounds/bear-roar.mp3" },
    shot: { name: "從泥裡撲出來", ap: 2, length: 480, width: 120, base: 28, reaction: 0.95, cooldown: 1, sound: "sounds/wolf-pounce.mp3" },
    call: { kind: "wGar", ap: 2, every: 3, max: 2, line: "（沼澤冒泡，鱷雀鱔浮了上來）" }, sounds: { move: "sounds/slime-move.mp3" } }));
  // 滄游・滄龍（tier 3）：只有蒼幽成為原始獵手之後才會遇到。AI 和畫面在 js/ai-mosasaur.js（使用者 11/22 重做）
  //   啃咬、噴射水柱（扇形掃動）、尾鰭揮掃出水波、呼喊（叫來不攻擊的幽靈魚）、吃掉幽靈魚→下一回合「溺亡」（吃幾隻用幾次）、潛伏（變成黑影，鑽出時周圍噴出泡泡）
  E.mosasaur = B_("滄游・滄龍", "#2a6a9a", wild({ tier: 3, ai: "mosasaur", sea: "滄龍・原始", hp: 1700, atk: 32, df: 10, spd: 13, ap: 5, r: 76, moveCost: 1,
    bite: { name: "啃咬", ap: 1, length: 190, width: 120, base: 26, reaction: 0.8, sound: "sounds/wolf-bite.mp3" },
    jet: { name: "噴射水柱", ap: 2, radius: 520, half: 32, sweep: 70, base: 27, reaction: 1.0, cooldown: 1, sound: "sounds/cangyou-bubbles.mp3" },
    waves: { name: "尾鰭揮掃", ap: 2, count: 3, spread: 28, length: 640, width: 80, base: 22, reaction: 1.0, cooldown: 1, sound: "sounds/cangyou-whale.mp3" },
    call: { name: "呼喊", ap: 2, every: 3, count: 2, max: 3, kind: "mosaFish", line: "滄龍仰起頭呼喊——幽靈一樣的魚從水裡游了過來（牠們不會攻擊……牠們是餌）" },
    eat: { ap: 1 },
    lurk: { name: "潛伏", ap: 2, every: 4, radius: 180, base: 28, reaction: 0.6, sound: "sounds/slime-slam.mp3" },
    meltOnDeath: ["mosaFish"],          // 滄龍倒下：被呼喚的幽靈魚也跟著散去
    drown: { name: "溺亡", width: 440, base: 30, reaction: 1.3, sound: "sounds/cangyou-whale.mp3" },
    sounds: { move: "sounds/cangyou-bubbles.mp3" } }));
  // 被滄龍呼喚來的幽靈魚：不攻擊，只會在滄龍身邊游（滄龍吃掉牠們就會放「溺亡」）
  E.mosaFish = W_("被呼喚的幽靈魚", "#5ab8d8", wild({ tier: 2, ai: "mosaFish", sea: "幽靈魚", hp: 70, atk: 0, df: 3, spd: 13, ap: 2, r: 24, sounds: { move: "sounds/cangyou-bubbles.mp3" } }));
  const CHAIN_HELP = "<b>食物鏈</b>：比你等級高的生物，每差一級你對牠的傷害 ×0.7、牠對你的傷害 ×1.35；比你低的，你對牠 ×1.15、牠對你 ×0.85。先從小隻的吃起";
  Rm.wild = cRoom("原始水域", "沒有玻璃的水裡", "wildwater", null, {
    sardines: Object.assign(v3("wSardine", "沙丁魚群", "小魚・三群沙丁魚", 200), { help: CHAIN_HELP }),
    icefish: Object.assign(v3("wIcefish", "冰魚", "小魚・三隻冰魚", 200), { help: CHAIN_HELP }),
    lanterns: Object.assign(v3("wLantern", "燈籠魚群", "小魚・三群燈籠魚", 200), { help: CHAIN_HELP }),
    loaches: Object.assign(v3("wLoach", "泥鰍", "小魚・三隻泥鰍", 200), { help: CHAIN_HELP }),
    barracudas: Object.assign(v2("wBarracuda", "梭魚", "捕食者・兩隻梭魚", 320), { help: CHAIN_HELP }),
    seals: Object.assign(v2("wSeal", "海豹", "捕食者・兩隻海豹", 320), { help: CHAIN_HELP }),
    vipers: Object.assign(v2("wViper", "蝰魚", "捕食者・兩隻蝰魚", 320), { help: CHAIN_HELP }),
    gars: Object.assign(v2("wGar", "鱷雀鱔", "捕食者・兩隻鱷雀鱔", 320), { help: CHAIN_HELP }),
    megalodon: Object.assign(vb("megalodon", "巨齒鯊", "大洋的掠食者", `<b>巨齒鯊</b>：翻身撕咬（身邊的圓）、從深處衝上來（粗紅框）、引來梭魚<br>${CHAIN_HELP}`), { xp: 1100, gold: [150, 200] }),
    livyatan: Object.assign(vb("livyatan", "利維坦鯨", "寒帶的掠食者", `<b>利維坦鯨</b>：巨顎（身邊的圓）、冰層下的撞擊（粗紅框）、趕出海豹<br>${CHAIN_HELP}`), { xp: 1100, gold: [150, 200] }),
    dunkleosteus: Object.assign(vb("dunkleosteus", "鄧氏魚", "深海的掠食者", `<b>鄧氏魚</b>：骨板剪斷（身邊的圓）、裝甲衝撞（粗紅框）、叫來蝰魚<br>${CHAIN_HELP}`), { xp: 1100, gold: [150, 200] }),
    deinosuchus: Object.assign(vb("deinosuchus", "恐鱷", "沼澤的掠食者", `<b>恐鱷</b>：死亡翻滾（身邊的圓）、從泥裡撲出來（粗紅框）、叫來鱷雀鱔<br>${CHAIN_HELP}`), { xp: 1100, gold: [150, 200] }),
    mosasaur: Object.assign(vb("mosasaur", "滄游・滄龍", "原始水域的頂點", `<b>滄游・滄龍</b>：啃咬（面前的紅框）、噴射水柱（扇形掃動）、尾鰭揮掃（好幾道水波）、潛伏（變成黑影，下次從你腳下鑽出來）<br><b>呼喊</b>：叫來不會攻擊的幽靈魚——滄龍吃掉牠們，下一回合就會放<b>溺亡</b>（吃了幾隻就衝幾次）。先把魚打掉！<br>${CHAIN_HELP}`, "sounds/bgm-mosasaur.mp3"), { xp: 1800, gold: [220, 300] }),
  });

  // #KN59810 克亞貝魯巴斯諾：街機裡的像素敵機、像素小兵（地圖上碰到時是一般戰鬥；關卡本身是射擊小遊戲）
  E.pixelJet = G_("像素敵機", "#e83a8a", { hp: 90, atk: 25, df: 6, spd: 14, keep: 300,
    shot: { name: "一排子彈", ranged: true, ap: 2, length: 640, width: 60, base: 19, reaction: 0.95, sound: "sounds/boss-bullet.mp3" },
    sounds: { move: "sounds/robot-move.mp3" }, drops: [{ item: "pixelChip", chance: 0.6 }] });
  E.pixelGrunt = W_("像素小兵", "#3ab0e8", { hp: 100, atk: 25, df: 7, spd: 11, flank: 0.7,
    bite: { name: "像素撞擊", ap: 1, length: 90, width: 76, base: 19, reaction: 0.85, sound: "sounds/slime-ram.mp3" },
    pounce: { name: "瞬移撞擊", ap: 2, length: 320, width: 70, base: 21, reaction: 1.0, cooldown: 2, sound: "sounds/robot-move.mp3" },
    sounds: { move: "sounds/robot-move.mp3" }, drops: [{ item: "potionHp", chance: 0.3 }] });
  Rm.arcade = cRoom("克亞貝魯巴斯諾", "像素世界裡的戰鬥", "arcade", null, {
    jets: v2("pixelJet", "像素敵機", "兩架像素敵機", 300), jets3: v3("pixelJet", "敵機編隊", "三架像素敵機", 380),
    grunts: v2("pixelGrunt", "像素小兵", "兩個像素小兵", 300),
  });
  // 傳說中的隱藏關卡：在扭曲次元墜落之後，和「銀河大元帥的戰機」在戰鬥系統裡打（數值暫定，比 A 級的 Boss 稍強）
  E.galaxyMarshal = B_("銀河大元帥的戰機", "#6a3ab8", { hp: 1250, atk: 28, df: 9, spd: 14, ap: 4, r: 52,
    sweep: { name: "銀河艦砲・全方位", ap: 2, radius: 190, base: 24, reaction: 1.0, cooldown: 1, sound: "sounds/boss-electric.mp3" },
    shot: { name: "超光速雷射", ranged: true, ap: 2, length: 760, width: 64, base: 27, reaction: 0.95, cooldown: 1, sound: "sounds/boss-bullet.mp3", words: ["跪下吧，地上的機師！", "銀河就是我的彈幕！", "這裡是扭曲次元——沒有接關！"] },
    call: { kind: "pixelJet", ap: 2, every: 3, max: 2, line: "「護衛艦隊，出擊！」" },
    // 星之彈幕：星星排成網，一波一波往四周撒（找縫鑽）
    web: { name: "星之彈幕", line: "「看清楚了——這就是銀河！」", ap: 3, cooldown: 2, reaction: 1.1, count: 16, waves: 4, interval: 0.55, speed: 250, r: 12, base: 16, radius: 320, color: "#ffd84a",
      sound: "sounds/boss-bullet.mp3", words: ["★", "☆", "✦", "★", "✧", "★"] },
    sounds: { move: "sounds/robot-move.mp3" } });
  Rm.arcade.variants.galaxy = Object.assign(vb("galaxyMarshal", "銀河大元帥", "扭曲次元的主人：傳說中的隱藏關卡",
    "<b>銀河大元帥的戰機</b>：銀河艦砲・全方位（身邊的圓）、超光速雷射（長長的粗紅框）、叫來護衛艦隊（像素敵機）<br><b>星之彈幕</b>：星星排成網，一波一波往四周撒——每一波錯開半格，站在星星和星星的縫裡",
    "sounds/bgm-kn.mp3"), { xp: 1600, gold: [200, 260], terrain: "arcade" });
  // #AM06661 憎恨量身訂製：紡紗機紡出來的東西（暫定數值，S 級）
  E.amPuppet = W_("線偶", "#c8b8a0", { hp: 190, atk: 28, df: 9, spd: 11, r: 30, flank: 0.5,
    bite: { name: "絞線", ap: 1, length: 110, width: 70, base: 22, reaction: 0.85, sound: "sounds/wolf-bite.mp3" },
    pounce: { name: "被線拉過來", ap: 2, length: 320, width: 60, base: 24, reaction: 0.95, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    sounds: { move: "sounds/slime-move.mp3" } });
  E.amSpindle = G_("紡錘", "#8a1a2a", { hp: 150, atk: 26, df: 7, spd: 9, keep: 320, r: 26,
    shot: { name: "射出紡線", ranged: true, ap: 2, length: 560, width: 40, base: 22, reaction: 1.0, sound: "sounds/slime-ram.mp3" },
    sounds: { move: "sounds/robot-move.mp3" } });
  const amW = (wave, name, desc, xp) => ({ name, desc, xp, gold: [60, 90], playerStart: { x: 640, y: 600 }, wave });
  Rm.spinner = cRoom("紡紗機的體內", "紡出來的東西", "mansion", "sounds/bgm-battle.mp3", {
    puppets: amW([{ kind: "amPuppet", x: 470, y: 170 }, { kind: "amPuppet", x: 810, y: 170 }], "線偶", "兩隻被線吊著的人形", 520),
    spindle: amW([{ kind: "amPuppet", x: 520, y: 180 }, { kind: "amSpindle", x: 800, y: 120 }], "線偶和紡錘", "一隻線偶，後面的紡錘一直在轉", 560),
    tangle: amW([{ kind: "amPuppet", x: 380, y: 190 }, { kind: "amPuppet", x: 900, y: 190 }, { kind: "amSpindle", x: 640, y: 110 }], "糾纏", "線偶和紡錘纏在一起", 760),
  }, "這裡的東西都是紡紗機紡出來的。<b>全滅不會結束冒險</b>——紡紗機會把你修好再丟回去，但每次都會被改造（理智值上限下降）。");
  // #LB51726 洛比遊戲秀：最後一關（使用者 11/29；暫定數值，S 級；AI 在 js/ai-lbrobbie.js，造型在 js/enemy-art-lb.js）
  //   洛比吊著威亞在天上飛：打洛比只會打到威亞；威亞受損到一定程度 → 洛比掉下來摔暈（不能動、受到的傷害 ×1.5），這時候才打得到本體
  //   在天上隨機衍生出四種毛毛蟲：大麻煩（丟到地上、不能動、會射擊）、新守衛（丟到地上、會追人）、壞心眼和轉不停（洛比拿來當武器，用完丟到地上就不能動）
  //   洛比會主動飛下來吃掉地上的衍生物回血。洛比是不死之身：生命歸零＝退化（戰鬥勝利）
  E.lbRobbie = B_("洛比（羽化失敗的蝴蝶）", "#c8102a", { ai: "lbRobbie", hp: 2200, atk: 34, df: 11, spd: 14, ap: 5, r: 60, alwaysFirst: false,
    wire: { hp: 520, regrab: 0.8, stun: 2, stunMult: 1.5 },
    proboscis: { name: "三根口器", ap: 2, length: 560, width: 46, spread: 0.32, base: 24, reaction: 1.0, sound: "sounds/youyan-flesh.mp3" },
    dive: { name: "俯衝", ap: 2, length: 520, width: 120, base: 30, reaction: 1.05, sound: "sounds/wolf-pounce.mp3" },
    sting: { name: "壞心眼的毒尾", ap: 2, length: 700, width: 70, base: 36, reaction: 1.0, sound: "sounds/wolf-bite.mp3" },
    saw: { name: "轉不停的鏈鋸", ap: 2, radius: 150, base: 38, reaction: 1.1, sound: "sounds/robot-move.mp3" },
    spawn: { ap: 2, every: 2, max: 4, kinds: ["lbCannon", "lbRedGuard", "lbScorp", "lbSaw"] },
    eat: { ap: 2, heal: 0.08, below: 0.75 },
    // 攝取（使用者 12/2～12/3；js/ai-lbrobbie.js 的 R.LbIngest）：整個畫面變黑，玩家只能移動、用滑鼠轉手電筒；即時進行
    //   first＝開戰時連續幾次（玩家的回合）、after＝威亞斷掉重新飛起來之後幾次；time＝一次撐幾秒
    //   pounce＝撲擊（最大生命的比例，使用者定 60%）；omen＝撲擊前的預兆（秒）；range＝撲擊距離（洛比和玩家的中心）
    //   speed＝在黑暗裡逼近的速度、back＝被照到時後退的速度、safe＝退到多遠才重新逼近；see＝照住幾秒才算找到
    //   cone＝手電筒的角度、reach＝照明距離、glow＝腳邊微光的半徑；beat＝心跳聽得到的距離；cool＝撲完退回黑暗的秒數
    ingest: { first: 2, after: 1, time: 15, pounce: 0.6, omen: 1.2, range: 120, speed: 110, back: 70, safe: 300, see: 0.25, cone: 50, reach: 340, glow: 55, beat: 450, cool: 2, guardSpeed: 70 },
    meltOnDeath: ["lbCannon", "lbRedGuard", "lbScorp", "lbSaw"],
    incomingMult: (b, u) => (u.state.stun > 0 ? 1.5 : 1),
    incomingNote: (k) => (k > 1 ? "（摔暈了）" : ""),
    sounds: { move: "sounds/slime-move.mp3" } });
  E.lbCannon = Object.assign(G_("大麻煩", "#86868a", { hp: 200, atk: 28, df: 10, spd: 9, r: 34, keep: 0,
    shot: { name: "砲管", ranged: true, ap: 2, length: 680, width: 44, base: 23, reaction: 1.0, sound: "sounds/pirate-gun.mp3" },
    sounds: { move: "sounds/robot-move.mp3" } }), { ai: "lbTurret", noMove: true });
  E.lbRedGuard = W_("新守衛", "#c8102a", { hp: 180, atk: 29, df: 8, spd: 12, r: 30, flank: 0.6,
    bite: { name: "三張嘴", ap: 1, length: 110, width: 80, base: 23, reaction: 0.85, sound: "sounds/wolf-bite.mp3" },
    pounce: { name: "看見你了", ap: 2, length: 340, width: 70, base: 25, reaction: 0.95, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    sounds: { move: "sounds/slime-move.mp3" } });
  E.lbScorp = W_("壞心眼", "#9a4aa0", { ai: "lbInert", hp: 150, atk: 1, df: 6, spd: 1, ap: 1, r: 30, sounds: {} });
  E.lbSaw = W_("轉不停", "#f08020", { ai: "lbInert", hp: 150, atk: 1, df: 6, spd: 1, ap: 1, r: 30, sounds: {} });
  Rm.lbFinal = cRoom("洛比遊戲秀", "最後一個遊戲", "lbStudio", "sounds/lb-chase.mp3", {
    robbie: Object.assign(vb("lbRobbie", "洛比（羽化失敗的蝴蝶）", "吊著威亞在攝影棚的天上飛",
      "<b>洛比</b>吊著<b>威亞</b>在天上飛：平常打洛比<b>只會打到威亞</b>。威亞壞掉 → 洛比掉下來<b>摔暈</b>（不能動、受到的傷害 ×1.5），這時候才打得到本體；醒來之後會重新掛上威亞。<br>洛比會在天上隨機衍生出毛毛蟲：<b>大麻煩</b>（不能動、會射擊）、<b>新守衛</b>（會追人）、<b>壞心眼</b>和<b>轉不停</b>（被洛比拿來當武器，用完丟到地上就不能動）。洛比會飛下來<b>吃掉地上的衍生物回血</b>——先清掉牠們。<br><b>攝取</b>：一開戰、以及洛比每次重新飛起來之後，整個攝影棚會暗下來。你只能移動，<b>移動滑鼠轉動手電筒</b>；聽心跳找洛比，用光照住他就會退開——讓他摸黑靠到身邊，就會被撲上來。",
      "sounds/lb-chase.mp3"), { xp: 3000, gold: [0, 0], playerStart: { x: 640, y: 620 }, wave: [{ kind: "lbRobbie", x: 640, y: 220 }],
      drawTop: (ctx, now, b, H) => RPG.LbIngest?.draw(ctx, now, b, H) }),      // 攝取：黑暗、手電筒、心跳
  }, "洛比是不死之身：打倒牠＝讓牠退化。");
  // #SW00003 索德綜合學院・紅蓮流的劍鬼（使用者 12/3；AI、特效、戰場在 js/sw-guren.js；造型 R.EnemyArt.swg_*（js/enemy-art-sw.js）；數值暫定，S 級）
  //   共同（使用者 12/3 修正）：行動點多、行動頻繁；招和招之間停頓一下（rhythm：short＝一般、long＝連出兩招之後，秒）
  //   見切（mikiri）：看得出你的攻擊會打到自己時，有機率往旁邊踏一步（chance；停頓時 pause）——移動躲避，躲出範圍才算躲掉；每次輪到你最多 max 次
  //   大招每 ultEvery 回合一次（回合一開始放）
  const GUREN = { bigBar: true, moveCost: 1, r: 26, spd: 18, ap: 9, ultEvery: 3, rhythm: { short: 0.35, long: 0.8 }, mikiri: { chance: 0.3, pause: 0.5, max: 2, step: 120 } };
  E.swg_muramasa = Object.assign({}, GUREN, { name: "妖刀村正（鬼原）", ai: "swMuramasa", color: "#8a1424", gurenColor: "#e8202a", hp: 1650, atk: 32, df: 9,
    slash: { name: "鬼火橫斬", ap: 2, radius: 200, half: 65, base: 22, reaction: 0.8, sound: "sounds/ilshu-slash.mp3" },
    step: { name: "修羅鬼步", ap: 2, length: 380, width: 64, base: 20, reaction: 0.75, sound: "sounds/ilshu-slash-strong.mp3" },
    lantern: { name: "百鬼燈籠", ap: 2, n: 5, ring: 150, radius: 68, base: 16, reaction: 1.0, gap: 0.18 },
    iai: { name: "鬼居合", ap: 3, lines: 2, gap: 0.22, reaction: 0.85, width: 56, off: 90, base: 22 },                   // 平常的鬼居合：兩條線
    ultIai: { name: "羅生森羅焰", ap: 5, lines: 6, gap: 0.2, reaction: 1.0, width: 56, off: 200, base: 24, burst: 4, burstR: 66, burstBase: 16, burstReaction: 0.9 },   // 大招：六條線＋交叉點的鬼火
    sounds: { move: "sounds/ilshu-slash.mp3" } });
  E.swg_amanomurakumo = Object.assign({}, GUREN, { name: "妖刀天叢雲（物哀）", ai: "swAmanomurakumo", color: "#6a3aa8", gurenColor: "#b080ff", hp: 1750, atk: 31, df: 10,
    cleave: { name: "妖雷縱劈", ap: 2, length: 420, width: 84, base: 24, reaction: 0.8, sound: "sounds/boss-electric.mp3" },
    narukami: { name: "鳴神", ap: 2, radius: 170, base: 20, reaction: 0.8, sound: "sounds/boss-electric.mp3" },
    serpent: { name: "蛇雷", ap: 3, width: 84, base: 22, reaction: 1.0, sound: "sounds/boss-electric.mp3" },
    thunder: { name: "落雷", ap: 2, radius: 72, spread: 120, base: 18, reaction: 0.95, sound: "sounds/boss-electric.mp3" },
    orochi: { name: "鳴雷退八岐", ap: 5, heads: 8, width: 92, base: 16, reaction: 0.65, finalR: 200, finalBase: 26, finalReaction: 1.1 },   // 大招：八顆頭＋最後一道大雷
    sounds: { move: "sounds/ilshu-slash.mp3" } });
  const GUREN_HELP = "<b>紅蓮流的劍鬼</b>：行動點多、出手頻繁，招和招之間會<b>停頓一下</b>（收刀）。看得出你的攻擊會打到自己時，有機率<b>往旁邊踏一步躲開</b>（見切）——大範圍的攻擊照樣打得到。";
  Rm.swGuren = cRoom("索德綜合學院", "紅蓮流的劍鬼", "swDojo", "sounds/sw-guren-boss.mp3", {
    muramasa: Object.assign(vb("swg_muramasa", "妖刀村正（鬼原）", "劍道社的內場，刀還沒收回鞘裡",
      GUREN_HELP + "<br><b>村正</b>：鬼火的招式會<b>燒傷</b>（輪到你時扣血，最多 3 層）。<b>鬼居合</b>：村正閃過全場的<b>紅色預覽線</b>，最後一刀同時切開——站到線和線之間的縫裡。大招<b>羅生森羅焰</b>：線更多，切完之後線交叉的地方還會炸開。",
      "sounds/sw-guren-boss.mp3"), { xp: 2600, gold: [180, 240], terrain: "swDojo", playerStart: { x: 640, y: 600 }, wave: [{ kind: "swg_muramasa", x: 640, y: 230 }],
      drawUnder: (ctx, now, b) => RPG.SwGuren?.drawUnder(ctx, now, b), drawTop: (ctx, now, b, H) => RPG.SwGuren?.drawTop(ctx, now, b, H) }),
    amanomurakumo: Object.assign(vb("swg_amanomurakumo", "妖刀天叢雲（物哀）", "雷雲下的天守閣頂層",
      GUREN_HELP + "<br><b>天叢雲</b>：雷的招式會<b>麻痺</b>（移動範圍減半；再被打中，行動點 −1）。<b>蛇雷</b>：雷做的大蛇從場邊竄出、穿過你。大招<b>鳴雷退八岐</b>：背景浮現八岐大蛇之畫，天叢雲連續八次斬去蛇首，最後一道大雷劈在畫的中央。",
      "sounds/sw-guren-boss.mp3"), { xp: 2600, gold: [180, 240], terrain: "swKeep", playerStart: { x: 640, y: 600 }, wave: [{ kind: "swg_amanomurakumo", x: 640, y: 230 }],
      drawUnder: (ctx, now, b) => RPG.SwGuren?.drawUnder(ctx, now, b), drawTop: (ctx, now, b, H) => RPG.SwGuren?.drawTop(ctx, now, b, H) }),
  }, "紅蓮流的劍鬼：打倒附身的妖刀，把人救回來。");
  // 瑟拉的求救「沒有唱完的歌」（AM06661-04）：舞台保衛戰——把蜂擁而上的觀眾擊退（使用者 11/26）
  //   即時戰（護送戰的框架）：瑟拉是要保護的人（被綁在舞台中央）；觀眾一波波往上擠
  //   技能表演讓觀眾的情緒上漲、動作變慢；一直重複同一招，觀眾會看膩（js/am06661-battle.js 的 R.AmStage）
  //   瑟拉被抓到（生命歸零）＝失敗：燈全暗、聚光燈打在掙扎的瑟拉身上……然後重來（battle-ui 的 failCut）
  E.amFan = W_("台下的觀眾", "#24222a", { hp: 38, atk: 14, df: 2, spd: 10, r: 24, flank: 0.6,
    bite: { name: "伸手去抓", ap: 1, length: 100, width: 70, base: 9, reaction: 0.85, sound: "sounds/slime-move.mp3" },
    pounce: { name: "擠上舞台", ap: 2, length: 260, width: 70, base: 10, reaction: 1.0, cooldown: 2, sound: "sounds/slime-ram.mp3" },
    sounds: { move: "sounds/slime-move.mp3" } });
  const fan = (x, y) => ({ kind: "amFan", x, y });
  Rm.amStage = Object.assign(cRoom("露天演唱會的舞台", "沒有唱完的歌", "mansion", null, {
    sera: escortV({
      name: "沒有唱完的歌", desc: "觀眾一波波擠上舞台", surviveWin: true, duration: 70, apEvery: 1.3, tickEvery: 8, enemyAct: [2.0, 3.0], need: 1, xp: 600, gold: [0, 0],
      wagon: { name: "瑟拉", hp: 100, r: 32, art: "sera" },
      wagons: [{ x: 640, y: 150, name: "瑟拉" }],
      playerStart: { x: 640, y: 330 },
      waves: [
        { t: 1, list: [fan(200, 690), fan(480, 700), fan(800, 700), fan(1080, 690)], say: "燈亮了。台下的觀眾抬起頭，往舞台擠過來！" },
        { t: 13, list: [fan(60, 420), fan(1220, 420), fan(400, 710), fan(880, 710)] },
        { t: 25, list: [fan(120, 690), fan(640, 715), fan(1160, 690), fan(60, 300), fan(1220, 300)], say: "更多的手伸了過來！" },
        { t: 38, list: [fan(260, 710), fan(520, 715), fan(760, 715), fan(1020, 710), fan(60, 520)] },
        { t: 50, list: [fan(60, 380), fan(1220, 380), fan(200, 700), fan(640, 715), fan(1080, 700), fan(1220, 560)], say: "整個台下都站起來了……" },
      ],
      words: { start: "守住瑟拉！", wave: "觀眾又擠上來了！", noun: "瑟拉", unit: "位", win: "燈還亮著！", fail: "瑟拉被拖走了", title: "沒有唱完的歌", failTitle: "燈暗了", mode: "舞台保衛戰",
        failMsg: "燈暗了……", broken: "被拖走了" },
      onCast: (b, u, id, kind) => R_AmStage()?.onCast(b, u, id, kind),
      actMul: (b, u) => R_AmStage()?.actMul(b, u) || 1,
      onTick: (b, t, dt) => R_AmStage()?.onTick(b, t, dt),
      drawUnder: (ctx, now, b, h) => R_AmStage()?.drawUnder(ctx, now, b, h),
      drawRoom: (ctx, now, b, h) => R_AmStage()?.drawRoom(ctx, now, b, h),
      failCut: "sera",
      help: `<b>沒有唱完的歌</b>：沒有回合，行動點每 1.3 秒 +1。台下的觀眾會一波波擠上舞台去抓瑟拉（你靠近時改抓你），撐過 70 秒就成功。<br>
        <b>表演</b>：用技能＝表演給觀眾看，<b>觀眾情緒</b>上漲、動作變慢（普攻漲得少、技能多、大招最多）。<b>一直用同一招觀眾會看膩</b>：漲得越來越少，看膩了還會噓你。情緒會慢慢退。<br>
        瑟拉被抓走＝燈暗了，一切重來。`,
    }),
  }, "露天演唱會的舞台。"), { retreat: null });
  // #KN59810 孿神星：孿生海葵寄生在盲蛇、延綿鱷身上，替沒有視力和聽覺的宿主當感官（暫定數值）
  //   海葵先倒下，宿主就失去感官：變慢、攻擊變弱（battle.js onDeath 的 hostOf）
  E.twinAnemone = G_("孿生海葵", "#e86a9a", { ai: "rider", hp: 46, atk: 16, df: 3, spd: 8, keep: 300, r: 22, symbiont: true,
    shot: { name: "觸手鞭", ranged: true, ap: 2, length: 420, width: 44, base: 12, reaction: 1.0, sound: "sounds/slime-ram.mp3" },
    sounds: { move: "sounds/slime-move.mp3" }, drops: [{ item: "anemoneJelly", chance: 0.5 }] });
  E.twinSnake = W_("盲蛇", "#3aa860", { hp: 110, atk: 20, df: 5, spd: 12, r: 42, flank: 0.4, hostOf: "twinAnemone",
    bite: { name: "毒牙一咬", ap: 1, length: 120, width: 70, base: 15, reaction: 0.9, sound: "sounds/wolf-bite.mp3" },
    pounce: { name: "蛇行突進", ap: 2, length: 300, width: 56, base: 17, reaction: 1.0, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    sounds: { move: "sounds/slime-move.mp3" }, drops: [{ item: "blindScale", chance: 0.5 }] });
  E.twinGator = W_("延綿鱷", "#4a8a3a", { hp: 180, atk: 24, df: 8, spd: 9, r: 50, flank: 0.3, hostOf: "twinAnemone",
    bite: { name: "鱷口", ap: 1, length: 130, width: 100, base: 20, reaction: 0.9, sound: "sounds/bear-roar.mp3" },
    pounce: { name: "甩尾", ap: 2, length: 230, width: 140, base: 19, reaction: 1.0, cooldown: 2, sound: "sounds/slime-ram.mp3" },
    sounds: { move: "sounds/slime-move.mp3" }, drops: [{ item: "blindScale", chance: 0.6 }] });
  E.twinGatorWing = B_("飛翼延綿鱷", "#6aa84a", { hp: 520, atk: 26, df: 9, spd: 12, r: 66, ai: "wolf", hostOf: "twinAnemone", flank: 0.5, ap: 3,
    bite: { name: "巨顎", ap: 1, length: 150, width: 120, base: 24, reaction: 0.9, sound: "sounds/bear-roar.mp3" },
    pounce: { name: "展翼俯衝", ap: 2, length: 460, width: 110, base: 26, reaction: 1.05, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    sounds: { move: "sounds/slime-move.mp3" }, drops: [{ item: "blindScale", chance: 1 }] });
  const twinW = (hosts, name, desc, xp) => ({ name, desc, xp, gold: [36, 56], playerStart: { x: 640, y: 600 }, wave: hosts });
  // 使用者 12/26：戰鬥用一般戰鬥音樂（原本借地圖的 bgm-kn-stg）；飛翼延綿鱷用 Boss 音樂
  Rm.twin = cRoom("孿神星", "沒有視力的獵手", "arcade", "sounds/bgm-battle.mp3", {
    snake: twinW([{ kind: "twinSnake", x: 500, y: 180 }, { kind: "twinAnemone", x: 800, y: 130 }], "盲蛇和孿生海葵", "一條盲蛇，背上黏著一隻孿生海葵", 320),
    snake2: twinW([{ kind: "twinSnake", x: 400, y: 180 }, { kind: "twinSnake", x: 880, y: 180 }, { kind: "twinAnemone", x: 400, y: 110 }, { kind: "twinAnemone", x: 880, y: 110 }], "盲蛇群", "兩條盲蛇，背上各黏著一隻孿生海葵", 440),
    gator: twinW([{ kind: "twinGator", x: 500, y: 180 }, { kind: "twinAnemone", x: 800, y: 130 }], "延綿鱷和孿生海葵", "一隻延綿鱷，背上黏著一隻孿生海葵", 380),
    gator2: twinW([{ kind: "twinGator", x: 400, y: 180 }, { kind: "twinGator", x: 880, y: 180 }, { kind: "twinAnemone", x: 400, y: 110 }, { kind: "twinAnemone", x: 880, y: 110 }], "延綿鱷群", "兩隻延綿鱷，背上各黏著一隻孿生海葵", 540),
    wing: Object.assign(vb("twinGatorWing", "飛翼延綿鱷", "洞穴裡的大傢伙：背上長著翅膀", "<b>先打背上的孿生海葵</b>：它倒下以後，延綿鱷就失去了視力和聽覺——變慢、變弱", "sounds/boss-bgm.mp3"), { wave: [{ kind: "twinGatorWing", x: 640, y: 210 }, { kind: "twinAnemone", x: 560, y: 150 }], xp: 1100, gold: [140, 190] }),
  }, "孿神星的盲蛇和延綿鱷沒有視力和聽覺，靠寄生的孿生海葵當感官。孿生海葵黏在宿主背上、不會脫離：<b>打倒宿主背上的海葵</b>，那隻宿主就會變慢、變弱；宿主倒下，海葵也跟著死。");
  // #SW00003 索德綜合學院：學生、騎士（和玩家一樣的方塊）。切磋用的房間：輸了不是死（spar），不能撤退
  E.swKnight = W_("見習騎士", "#5a7ac8", { hp: 170, atk: 23, df: 8, spd: 11, r: 28, flank: 0.3,
    bite: { name: "騎士劍・刺擊", ap: 1, length: 130, width: 56, base: 18, reaction: 0.9, sound: "sounds/ilshu-slash.mp3", words: ["請指教！", "看劍！", "這一劍是為了騎士團！"] },
    pounce: { name: "持盾衝鋒", ap: 2, length: 300, width: 70, base: 20, reaction: 1.0, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    sounds: { move: "sounds/slime-move.mp3" } });
  const swW = (wave, name, desc, xp, o) => Object.assign({ name, desc, xp, gold: [0, 0], playerStart: { x: 640, y: 600 }, wave }, o);
  Rm.sword = Object.assign(cRoom("索德綜合學院", "切磋", "plaza", "sounds/bgm-battle.mp3", {
    knight: swW([{ kind: "swKnight", x: 640, y: 190 }], "見習騎士", "決鬥課的對手：埃里托德的見習騎士", 420, {
      intro: "見習騎士：埃里托德分校見習騎士，請多指教！", words: { sparTitle: "決鬥輸了", sparLose: "你的劍被挑飛了……見習騎士把劍撿起來，雙手遞還給你", sparNote: "決鬥輸了不會死：生命剩一半，回到騎士訓練場可以再挑戰一次" } }),
  }, "索德綜合學院的切磋：<b>輸了不會死</b>（回到地圖、生命剩一半，可以再挑戰）；切磋中不能撤退。"), { retreat: null, spar: true });
  // 酒神狄俄倪索斯的餐宴：特殊戰鬥「拚酒」——喝滿十杯就算贏（酒神打不倒；上方的條＝還要喝幾杯）
  //   場上一直有三杯酒，走到酒杯上就喝掉（喝完會在別的地方再倒一杯）
  //   喝得越多越醉：每次移動，落腳的位置會晃開一點（醉意越高晃得越遠）
  E.dionysus = B_("酒神・狄俄倪索斯", "#7a3a8a", { hp: 10, atk: 24, df: 0, spd: 12, ap: 4, r: 40,
    sweep: { name: "醉舞", ap: 2, radius: 170, base: 18, reaction: 1.0, cooldown: 1, sound: "sounds/ilshu-slash.mp3" },
    shot: { name: "葡萄藤", ranged: true, ap: 2, length: 600, width: 50, base: 20, reaction: 1.0, cooldown: 1, sound: "sounds/boss-tentacle.mp3", words: ["乾杯！", "再來一杯！", "喝！喝！喝！", "這杯敬你！"] },
    call: { kind: "centaur", ap: 9, every: 99, max: 0 },
    sounds: { move: "sounds/slime-move.mp3" } });
  const WINE = { need: 10, cups: 3, r: 26 };
  const pourCup = (b) => {
    let s = null;
    for (let i = 0; i < 12; i++) {           // 新倒的酒不要和別的酒杯、自己疊在一起
      const c = b.randomFreeSpot?.(WINE.r, 60) || { x: 200 + Math.random() * 880, y: 200 + Math.random() * 380 };
      s = c;
      if (b.wine.cups.every((q) => Math.hypot(q.x - c.x, q.y - c.y) > 140) && Math.hypot(b.player.x - c.x, b.player.y - c.y) > 120) break;
    }
    b.wine.cups.push({ x: s.x, y: s.y, t: performance.now() });
  };
  Rm.polis.variants.dionysus = Object.assign(vb("dionysus", "酒神的餐宴", "和酒神拚酒：喝滿十杯就算贏",
    "<b>酒神的餐宴</b>：和酒神<b>拚酒</b>。酒神打不倒——<b>喝滿十杯酒就算贏</b>（上方的條＝還要喝幾杯）<br>場上一直有三杯酒，<b>移動到酒杯上</b>就喝掉<br><b>醉意</b>：喝得越多越醉，每次移動落腳的位置都會晃開一點<br>酒神：醉舞（身邊的圓）、葡萄藤（長長的紅框）"),
    { xp: 1200, gold: [160, 220], bgm: "sounds/boss-bgm.mp3",      // 使用者 12/26：原本借地圖的 bgm-lg
      onStart(b) {
        b.wine = { drunk: 0, cups: [] };
        for (let i = 0; i < WINE.cups; i++) pourCup(b);
        const d = b.units.find((u) => u.kind === "dionysus"); if (d) d.state.invuln = true;
        b.say("酒神舉起酒杯：「宴會開始！先喝滿十杯的人贏——輸的人明天負責洗杯子！」");
      },
      onPlayerMove(b, u) {
        const W = b.wine; if (!W) return;
        // 醉了：落腳的位置晃開一點
        if (W.drunk >= 2) {
          const a = Math.random() * Math.PI * 2, d = Math.random() * W.drunk * 9;
          const x = u.x + Math.cos(a) * d, y = u.y + Math.sin(a) * d;
          if (!b.blocked(u, x, y) && !b.onObstacle(u, x, y) && !b.coverHit(u, { x, y }, "dash", u.r * 0.85) && x > 30 && y > 30 && x < b.cfg.arena.w - 30 && y < b.cfg.arena.h - 30) {
            const from = { x: u.x, y: u.y }; u.x = x; u.y = y;
            b.emit({ type: "leap", unit: u, from, to: { x, y }, duration: 0.25 });
            if (d > 12) b.emit({ type: "buff", unit: u, text: "腳步一晃", color: "#7a3a8a" });
          }
        }
        // 喝酒
        const c = W.cups.find((q) => Math.hypot(q.x - u.x, q.y - u.y) <= WINE.r + 20);
        if (!c) return;
        W.cups = W.cups.filter((q) => q !== c); W.drunk++;
        b.emit({ type: "sfx", sound: "sounds/microwave-done.mp3" });
        b.emit({ type: "buff", unit: u, text: `第 ${W.drunk} 杯！`, color: "#7a3a8a" });
        b.say(`${u.name} 一口喝乾——第 ${W.drunk} 杯！`);
        const d = b.units.find((x) => x.kind === "dionysus");
        if (d) { d.hp = Math.max(0, WINE.need - W.drunk); b.emit({ type: "damage", unit: d, amount: 1, text: `還要 ${d.hp} 杯` }); }
        if (W.drunk >= WINE.need) { if (d) { d.state.invuln = false; b.say("酒神放下酒杯，大笑著鼓掌：「好酒量！今晚的贏家是你！」"); b.onDeath(d); } b.finish("win", "喝滿十杯！酒神承認你是今晚的贏家"); return; }
        pourCup(b);
      },
      drawRoom(ctx, now, b, H) {
        const W = b.wine; if (!W) return;
        for (const c of W.cups) {
          const k = Math.min(1, (now - c.t) / 400), y = c.y + Math.sin(now / 400 + c.x) * 2;
          ctx.globalAlpha = k;
          ctx.fillStyle = "rgba(122,58,138,.18)"; ctx.beginPath(); ctx.arc(c.x, y, WINE.r + 14, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#c8a040"; ctx.beginPath(); ctx.moveTo(c.x - 16, y - 14); ctx.lineTo(c.x + 16, y - 14); ctx.quadraticCurveTo(c.x + 14, y + 4, c.x, y + 6); ctx.quadraticCurveTo(c.x - 14, y + 4, c.x - 16, y - 14); ctx.fill();   // 金色的酒杯
          ctx.fillStyle = "#6a1a5a"; ctx.beginPath(); ctx.ellipse(c.x, y - 13, 14, 4, 0, 0, Math.PI * 2); ctx.fill();           // 紫色的酒
          ctx.fillStyle = "#c8a040"; ctx.fillRect(c.x - 2, y + 5, 4, 10); ctx.fillRect(c.x - 9, y + 14, 18, 4);
          ctx.globalAlpha = 1;
        }
        const p = H.pos ? H.pos(b.player) : b.player;
        if (W.drunk) H.label?.(`醉意 ${W.drunk}・${W.drunk} / ${WINE.need} 杯`, p.x, p.y + 46, "#7a3a8a", 12);
      },
    });

  // ===== 過渡時空（js/transit-c.js；使用者 12/6）=====
  // #CI00002 奇儂鎮東邊的草原：比鎮外更強、更兇的史萊姆（會追人）
  E.wildSlime = Object.assign({}, E.slime, { name: "草原深處的史萊姆", color: "#3a8a2a", fill: "rgba(70,150,50,.24)", hp: 88, atk: 19, df: 4, spd: 8,      // 暫定
    ram: { ap: 1, length: 130, width: 72, base: 10, reaction: 0.9 }, slam: { ap: 2, range: 380, radius: 125, base: 15, cooldown: 1 }, drops: [{ item: "slimeGel", chance: 1 }] });
  E.wildSlimeKing = Object.assign({}, E.wildSlime, { name: "史萊姆群的頭目", bigBar: true, color: "#1e6a1a", hp: 170, atk: 21, df: 5, r: 40,
    ram: { ap: 1, length: 150, width: 90, base: 12, reaction: 0.9 }, slam: { ap: 2, range: 420, radius: 150, base: 17, cooldown: 1 }, drops: [{ item: "slimeGel", chance: 1, n: 3 }] });
  Rm.encounter.variants.wildSlimes = { name: "草原深處的史萊姆", desc: "兩隻更兇的史萊姆", xp: 90, gold: [20, 30], playerStart: { x: 640, y: 600 }, wave: [{ kind: "wildSlime", x: 480, y: 170 }, { kind: "wildSlime", x: 800, y: 170 }] };
  Rm.encounter.variants.wildSlimes3 = { name: "草原深處的史萊姆群", desc: "三隻更兇的史萊姆", xp: 130, gold: [28, 42], playerStart: { x: 640, y: 600 }, wave: [{ kind: "wildSlime", x: 330, y: 170 }, { kind: "wildSlime", x: 640, y: 120 }, { kind: "wildSlime", x: 950, y: 170 }] };
  Rm.encounter.variants.wildSlimeKing = { name: "史萊姆群的頭目", desc: "頭目和兩隻史萊姆", xp: 220, gold: [40, 60], playerStart: { x: 640, y: 620 }, wave: [{ kind: "wildSlimeKing", x: 640, y: 180 }, { kind: "wildSlime", x: 400, y: 240 }, { kind: "wildSlime", x: 880, y: 240 }] };
  // #SN00513 暴風雪停的一晚：針葉林裡的獵物（打倒會掉肉，帶去酒吧做成有加成的料理）
  E.huntYak = Object.assign({}, E.blockBear, { name: "犛牛", color: "#4a3a2a", hp: 80, atk: 15, df: 6, spd: 6, r: 34, paw: false,       // 暫定：很硬、慢
    bite: { name: "牛角頂", ap: 1, length: 110, width: 80, base: 12, reaction: 1.0, sound: "sounds/slime-ram.mp3" },
    pounce: { name: "低頭衝撞", ap: 2, length: 300, width: 90, base: 15, reaction: 1.1, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    drops: [{ item: "yakMeat", chance: 1 }, { item: "snowPelt", chance: 0.4 }] });
  E.huntReindeer = Object.assign({}, E.blockBear, { name: "馴鹿", color: "#9a6a3a", hp: 44, atk: 12, df: 2, spd: 12, r: 28, paw: false, flank: 1.2,      // 暫定：快、脆
    bite: { name: "鹿角掃", ap: 1, length: 100, width: 70, base: 10, reaction: 0.9, sound: "sounds/slime-ram.mp3" },
    pounce: { name: "跳開再撞過來", ap: 2, length: 280, width: 60, base: 12, reaction: 0.9, cooldown: 2, sound: "sounds/wolf-pounce.mp3" },
    drops: [{ item: "venison", chance: 1 }] });
  E.huntBear = Object.assign({}, E.blockBear, { name: "針葉林的熊", hp: 96, atk: 18, df: 4, drops: [{ item: "bearMeat", chance: 1 }, { item: "snowPelt", chance: 0.6 }] });
  Object.assign(Rm.snowWild.variants, {
    huntYak: { name: "犛牛", desc: "針葉林裡的犛牛", xp: 70, gold: [10, 16], playerStart: { x: 640, y: 600 }, wave: [{ kind: "huntYak", x: 640, y: 170 }] },
    huntReindeer: { name: "馴鹿", desc: "兩隻馴鹿", xp: 70, gold: [10, 16], playerStart: { x: 640, y: 600 }, wave: [{ kind: "huntReindeer", x: 500, y: 170 }, { kind: "huntReindeer", x: 780, y: 170 }] },
    huntBear: { name: "針葉林的熊", desc: "一隻很兇的熊", xp: 110, gold: [16, 26], playerStart: { x: 640, y: 600 }, wave: [{ kind: "huntBear", x: 640, y: 170 }] },
  });
  // #HW01032 某一年的萬聖節：每一年派對的主人（Boss；旅館的戰鬥是互相嚇唬）
  const nest = (base, over) => { const o = Object.assign({}, base, over); for (const k of Object.keys(over)) if (base[k] && typeof base[k] === "object" && !Array.isArray(base[k])) o[k] = Object.assign({}, base[k], over[k]); return o; };
  E.hwJazz = nest(E.vampire, { name: "留聲機裡的爵士幽靈", color: "#c8902a", hp: 230,
    sweep: { name: "搖擺舞步", words: ["跟上節奏！", "再來一曲！"] }, shot: { name: "刮花的唱片", sound: "sounds/coin-toss.mp3", words: ["這首歌永遠不會結束！"] },
    call: { kind: "ghostActor", line: "樂團的幽靈們從唱片裡爬了出來。" } });
  E.hwSlasher = nest(E.samuraiArmor, { name: "錄影帶裡的面具殺手", color: "#3a2a4a", hp: 200,
    bite: { name: "電鋸" }, spin: { name: "倒帶迴旋", words: ["倒帶——"] }, rend: { name: "從螢幕裡衝出來", words: ["（雜訊）"] },
    stance: { name: "按下暫停" }, counter: { name: "快轉" } });
  E.hwHost = nest(E.reaper, { name: "當機的派對主持系統", color: "#20b8b0", hp: 230,
    sweep: { name: "全息煙火" }, shot: { name: "霓虹雷射", sound: "sounds/boss-laser.mp3" },
    mark: { name: "今晚的主角就是你！" }, ult: { name: "派對永不散場", warn: "錯誤——錯誤——派對時間延長至：∞" },
    call: { kind: "ghostActor", line: "全息投影的賓客一個一個開機了。" } });
  E.hwBlank = nest(E.greatWhite, { name: "沒有顏色的派對主人", color: "#d02020", hp: 240,
    bite: { name: "染上顏色", words: ["……"] }, spin: { name: "白色的漩渦" }, rend: { name: "從白色裡伸出來", words: ["……"] }, dive: { name: "消失在白色裡" } });
  const hwBoss = (kind, name, help) => ({ name, desc: "某一年的萬聖節派對的主人", xp: 260, gold: [40, 60], retreat: null, bgm: "sounds/boss-bgm.mp3", playerStart: { x: 640, y: 620 }, wave: [{ kind, x: 640, y: 200 }], help });
  Object.assign(Rm.scare.variants, {
    hwYear0: hwBoss("hwJazz", "1920 年・留聲機裡的爵士幽靈", "<b>爵士幽靈</b>：搖擺舞步（自己周圍的圓）、刮花的唱片（很長的紅框）、叫來樂團的幽靈"),
    hwYear1: hwBoss("hwSlasher", "1985 年・錄影帶裡的面具殺手", "<b>面具殺手</b>：電鋸（短紅框）、倒帶迴旋（圓）、從螢幕裡衝出來（很長很細的紅框）。<b>按下暫停</b>的時候千萬別出手——會被快轉反擊"),
    hwYear2: hwBoss("hwHost", "2077 年・當機的派對主持系統", "<b>派對主持系統</b>：全息煙火（圓）、霓虹雷射（很長的紅框）、點名「今晚的主角」、派對永不散場（大量圓圈）"),
    hwYear3: hwBoss("hwBlank", "？？？？ 年・沒有顏色的派對主人", "<b>沒有顏色的派對主人</b>：染上顏色（短紅框）、白色的漩渦（圓）、從白色裡伸出來（很長的紅框）、消失在白色裡（地上的圓圈，下次從那裡出來）"),
  });
})(RPG.CONFIG);

// 房間設定：有 variants 的房間（Boss 測試房）用選到的 Boss 覆蓋
RPG.resolveRoom = function (cfg, roomId, variant) {
  const base = cfg.rooms[roomId] || Object.values(cfg.rooms)[0];
  if (!base.variants) return base;
  const keys = Object.keys(base.variants);
  const v = base.variants[variant] ? variant : keys[0];
  const out = Object.assign({}, base, base.variants[v], { variant: v, roomName: base.name });
  // 隨機的戰鬥場地（例如古代遺跡：柱子、矮牆、地刺、雷射）：同一頁只抽一次，戰鬥規則和畫面才會一樣
  if (out.randomLayout && RPG.Ruins) Object.assign(out, RPG._ruinLayout = RPG._ruinLayout || RPG.Ruins.battleLayout(out));
  return out;
};

// ===== 古代遺跡的共用工具：雷射的反射路線、戰鬥場地的隨機配置 =====
RPG.Ruins = {
  // 從 (x, y) 朝 (dx, dy) 射出的雷射：碰到鏡子（線段）就反射，碰到 box 的邊就停。回傳折線的點
  laserPath(x, y, dx, dy, mirrors, box, maxBounce = 5) {
    const pts = [{ x, y }];
    let last = null;
    for (let k = 0; k <= maxBounce; k++) {
      let best = null, bt = Infinity;
      for (const m of mirrors || []) {
        if (m === last) continue;
        const ex = m.x2 - m.x1, ey = m.y2 - m.y1, den = dx * ey - dy * ex;
        if (Math.abs(den) < 1e-9) continue;
        const t = ((m.x1 - x) * ey - (m.y1 - y) * ex) / den, u = ((m.x1 - x) * dy - (m.y1 - y) * dx) / den;
        if (t > 0.5 && u >= 0 && u <= 1 && t < bt) { bt = t; best = m; }
      }
      // 到 box 的邊
      const tx = dx > 0 ? (box.x + box.w - x) / dx : dx < 0 ? (box.x - x) / dx : Infinity;
      const ty = dy > 0 ? (box.y + box.h - y) / dy : dy < 0 ? (box.y - y) / dy : Infinity;
      const tb = Math.min(tx, ty);
      if (!best || bt >= tb) { pts.push({ x: x + dx * tb, y: y + dy * tb }); break; }
      x += dx * bt; y += dy * bt; pts.push({ x, y });
      // 反射：d − 2(d·n)n
      let nx = -(best.y2 - best.y1), ny = best.x2 - best.x1; const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
      const dot = dx * nx + dy * ny; dx -= 2 * dot * nx; dy -= 2 * dot * ny;
      last = best;
    }
    return pts;
  },
  // 點到折線的距離
  distToPath(px, py, pts) {
    let best = Infinity;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], vx = b.x - a.x, vy = b.y - a.y, L = vx * vx + vy * vy || 1;
      const t = Math.max(0, Math.min(1, ((px - a.x) * vx + (py - a.y) * vy) / L));
      best = Math.min(best, Math.hypot(px - (a.x + vx * t), py - (a.y + vy * t)));
    }
    return best;
  },
  // 戰鬥場地：柱子（大掩體，不能站、擋攻擊）、矮牆（小掩體：地上走的不能站、會飛的飛得過去；投擲物飛得過去，擋得住敵人的射擊）、地刺（偶數回合刺出來）、雷射（一直開著）
  battleLayout(room) {
    const W = 1280, H = 720, rnd = Math.random, keep = [room.playerStart, ...(room.wave || [])];
    const free = (x, y, w, h, pad = 70) => keep.every((p) => p.x < x - pad || p.x > x + w + pad || p.y < y - pad || p.y > y + h + pad);
    const out = { obstacles: [], lowWalls: [], spikes: [], lasers: [], mirrors: [] };
    const all = () => [...out.obstacles, ...out.lowWalls, ...out.spikes];
    const clear = (x, y, w, h) => all().every((o) => x > o.x + o.w + 40 || x + w < o.x - 40 || y > o.y + o.h + 40 || y + h < o.y - 40);
    const place = (list, w, h, tries = 40) => { for (let i = 0; i < tries; i++) { const x = 120 + rnd() * (W - 240 - w), y = 110 + rnd() * (H - 230 - h); if (free(x, y, w, h) && clear(x, y, w, h)) { list.push({ x: Math.round(x), y: Math.round(y), w, h }); return true; } } return false; };
    const n = (a, b) => a + Math.floor(rnd() * (b - a + 1));
    for (let i = n(1, 3); i > 0; i--) place(out.obstacles, 70, 70);                                    // 柱子
    for (let i = n(1, 3); i > 0; i--) rnd() < 0.5 ? place(out.lowWalls, 150, 26) : place(out.lowWalls, 26, 130);   // 矮牆
    for (let i = n(0, 2); i > 0; i--) place(out.spikes, 120, 120);                                      // 地刺
    if (rnd() < 0.6) {                                                                                   // 雷射發射器（牆上），有時候有一面鏡子
      const left = rnd() < 0.5, y = 160 + rnd() * 300;
      const L = { x: left ? 18 : W - 18, y: Math.round(y), dx: left ? 1 : -1, dy: (rnd() - 0.5) * 0.5 };
      const l = Math.hypot(L.dx, L.dy); L.dx /= l; L.dy /= l;
      out.lasers.push(L);
      if (rnd() < 0.6) { const mx = W / 2 + (rnd() - 0.5) * 300, my = L.y + L.dy / L.dx * (mx - L.x); if (my > 120 && my < H - 120) out.mirrors.push({ x1: mx - 40, y1: my - 40, x2: mx + 40, y2: my + 40 * (rnd() < 0.5 ? 1 : -1) }); }
    }
    return out;
  },
};
