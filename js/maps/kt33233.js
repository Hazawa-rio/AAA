/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/kt33233.js": "20261226040058" });
// 地圖：#KT33233 巨人的生態盒（C 級時空）
// 兩個並排的巨大生態盒，中間隔著一道玻璃牆，牆上有一個剛好讓你鑽過去的小洞
// 左盒：西瓜蟲的家、螞蟻窩、糧倉（邪惡大魔王・長頸鹿鉅鍬形蟲睡在糧倉上面）
// 右盒：巨大的果凍（吃不完）、被搬走的果凍罐（恐怖的大魔王・長戟大兜蟲在這裡巡邏）
// 南邊還有兩個盒子：
//   左下・狼蛛的盒子：從左盒底下的透氣孔鑽進去；狡猾大魔王・狼蛛躲在土裡，土堆在抖＝牠在下面
//   右下・螳螂的盒子：蓋子沒蓋好，從右盒搬樹枝搭斜坡爬進去；狂暴大魔王・幽靈螳螂會主動獵捕
// 四隻大魔王剛好對應《假面騎士劍》四位騎士的國王卡（長戟大兜蟲／長頸鹿鉅鍬形蟲／幽靈螳螂／狼蛛）——只是巧合，不做成道具
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};

  const W = 3000, H = 4000;
  const LEFT = { x: 40, y: 40, w: 1420, h: 1920 }, RIGHT = { x: 1540, y: 40, w: 1420, h: 1920 };
  const HOLE = { x: 1450, y: 975, w: 100, h: 70 };
  const TAR = { x: 40, y: 2080, w: 1420, h: 1880 }, MAN = { x: 1540, y: 2080, w: 1420, h: 1880 };
  const VENT = { x: 560, y: 1950, w: 90, h: 140 };                 // 左盒底下的透氣孔 → 狼蛛的盒子
  const RAMP = { x: 2160, y: 1950, w: 140, h: 140 };               // 樹枝斜坡（搭好之前過不去）→ 螳螂的盒子
  // 小石頭（圓形障礙物）、樹枝（長方形障礙物）
  const PEBBLES = [{ x: 300, y: 300, r: 60 }, { x: 1150, y: 300, r: 48 }, { x: 260, y: 1050, r: 70 }, { x: 1200, y: 1300, r: 56 }, { x: 1900, y: 1250, r: 66 }, { x: 2750, y: 300, r: 52 }, { x: 2050, y: 1750, r: 58 }, { x: 2800, y: 1000, r: 46 },
    { x: 1100, y: 2500, r: 60 }, { x: 300, y: 3500, r: 56 }, { x: 1950, y: 2700, r: 62 }, { x: 2650, y: 3300, r: 54 }];
  const TWIGS = [{ x: 520, y: 1260, w: 520, h: 34, a: 0 }, { x: 1700, y: 900, w: 34, h: 300 }, { x: 2300, y: 1150, w: 460, h: 30 }, { x: 160, y: 760, w: 380, h: 30 }];
  R.MAPS.KT33233 = {
    indoor: true, battleRoom: "soil", vivarium: true,
    // 抵達台詞（arrival）在 js/data/lines.js
    // 事件台詞：kingHit＝被大魔王攻擊；kingChase＝大魔王衝過來；jelly＝偷吃巨大果凍；jellySee＝第一次看到巨大果凍
    // 事件台詞（barks）在 js/data/lines.js
    bgm: "sounds/bgm-chinon.mp3",            // 暫用（還沒有生態盒的 BGM）
    w: W, h: H, left: LEFT, right: RIGHT, hole: HOLE,
    walk: [LEFT, RIGHT, HOLE, TAR, MAN, VENT, RAMP],
    tar: TAR, man: MAN, vent: VENT, ramp: RAMP,
    pebbles: PEBBLES, twigs: TWIGS,
    roundSolids: PEBBLES,
    solids: TWIGS,
    jelly: { x: 2250, y: 560, r: 130 },                         // 巨大的果凍（吃不完）
    pot: { x: 2620, y: 1560 },                                   // 被搬走的果凍罐
    colony: { x: 420, y: 1640 },                                 // 西瓜蟲的家
    granary: { x: 720, y: 560 },                                 // 糧倉（鍬形蟲睡在上面）
    antNest: { x: 1000, y: 1760 },                               // 螞蟻窩
    // 兩隻大魔王（打不了，只能跑）
    stag: { x: 720, y: 430, home: { x: 720, y: 430 }, vision: 360, speed: 250 },
    beetle: { path: [{ x: 1900, y: 400 }, { x: 2700, y: 600 }, { x: 2750, y: 1300 }, { x: 2200, y: 1500 }, { x: 1800, y: 1100 }], vision: 280, speed: 245 },
    // 螳螂的盒子：搭斜坡用的樹枝（散在上面兩個盒子裡）、葉子（小瓢蟲躲在其中一片底下）
    looseTwigs: [{ id: "t1", x: 1260, y: 1720 }, { id: "t2", x: 2880, y: 1820 }, { id: "t3", x: 1700, y: 300 }],
    rampSite: { x: 2230, y: 1880 },
    leaves: [{ id: "l1", x: 1800, y: 3600 }, { id: "l2", x: 2750, y: 2350 }, { id: "l3", x: 2500, y: 3700 }],
    mantis: { x: 2600, y: 2900, vision: 560, speed: 0.78, reach: 165, windup: 0.55 },
    ladyMom: { x: 2860, y: 1640 },
    // 狼蛛的盒子：土堆（狼蛛在下面就會抖）、被蛛絲纏住的弟弟（每一趟隨機一個位置）
    mounds: [[300, 2350], [650, 2300], [1000, 2280], [1300, 2420], [220, 2750], [560, 2700], [900, 2650], [1250, 2850], [380, 3100], [760, 3050], [1120, 3200], [200, 3450], [600, 3450], [980, 3550], [1320, 3500], [450, 3800], [850, 3850], [1250, 3820]].map(([x, y], i) => ({ i, x, y })),
    silkSpots: [{ x: 1280, y: 3700 }, { x: 160, y: 3800 }, { x: 1300, y: 2600 }],
    tarant: { every: 3.2, near: 170, far: 700, danger: 95 },
    arrive: { x: 600, y: 1800 },
    portal: { x: 260, y: 1860 },
    zone: { dy: 62, r: 46 },
    // 打得動的小生物：跳蛛會撲過來（像魔狼一樣追人），蚜蟲在葉子上慢慢爬
    wolf: { aggro: 240, speed: 160, leash: 480, packs: { spiders: 2 }, howl: "sounds/wolf-move.mp3" },
    enemyWander: 110, enemySpeed: 30,
    enemies: [
      { id: "sp1", kind: "spiders", x: 2700, y: 1820 },
      { id: "sp2", kind: "spiders", x: 1950, y: 260 },
      { id: "ap1", kind: "aphids", x: 300, y: 560 },
      { id: "ap2", kind: "aphids", x: 2050, y: 1500 },
      { id: "ap3", kind: "aphids", x: 2200, y: 3300 },
      { id: "sp3", kind: "spiders", x: 1300, y: 2200 },
    ],
    npcs: [
      window.RPG.Data.merge("npc.kt33233.roundy", { id: "roundy", x: 420, y: 1560, color: "#5a6a7a", quests: ["KT33233-01"],
         }),
      window.RPG.Data.merge("npc.kt33233.antCap", { id: "antCap", x: 1000, y: 1660, color: "#7a2a1a", quests: ["KT33233-02"],
         }),
      window.RPG.Data.merge("npc.kt33233.snail", { id: "snail", x: 1200, y: 980, color: "#8a6a3a",
         }),
      window.RPG.Data.merge("npc.kt33233.ladyMom", { id: "ladyMom", x: 2860, y: 1640, color: "#c8282c", quests: ["KT33233-03"],
         }),
      window.RPG.Data.merge("npc.kt33233.goldie", { id: "goldie", x: 760, y: 1840, color: "#3a8a5a", quests: ["KT33233-04"],
         }),
    ],
  };
})();
