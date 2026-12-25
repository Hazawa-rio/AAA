/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/cb00064.js": "20261225231823" });
// 地圖：#CB00064 黑白迷城（使用者 12/25，B 級）
//   整座城是一張被放大的棋盤：黑白相間的石磚、像迷宮一樣的街道
//   西邊＝白方的街區、東邊＝黑方的街區、北邊＝兩位國王的王座廳（大門鎖著，正規化到國王那一步才打開）、南邊＝入口廣場
//   打倒第一個棋子＝選邊站：打倒的那一色是敵人，另一色和你結盟（盟友的棋子變成 NPC，你每打倒一種敵方棋子，同一種的盟友就給獎勵）
//   正規化：士兵（兩組）→ 城堡、主教、騎士、皇后 → 國王（打倒敵方國王＝正規化完成，出口才會出現）
//   戰鬥是棋盤戰（js/chess.js、js/data/chess.js）；地圖上的棋子＝戰鬥的變體（例如 bRook）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2400, H = 2000, T = 120;          // T＝地上的一格石磚
  const P = (side, type, x, y, n = "") => ({ id: `${side}-${type}${n}`, kind: `${side}${type[0].toUpperCase()}${type.slice(1)}`, side, type, x, y, respawn: false });
  // 迷宮的牆（石磚的整數倍，兩邊對稱）
  const half = [
    { x: 120, y: 1320, w: 480, h: 120 }, { x: 720, y: 1320, w: 120, h: 360 }, { x: 120, y: 960, w: 120, h: 240 },
    { x: 360, y: 960, w: 480, h: 120 }, { x: 600, y: 600, w: 120, h: 360 }, { x: 240, y: 600, w: 240, h: 120 },
    { x: 840, y: 720, w: 240, h: 120 }, { x: 960, y: 1080, w: 120, h: 360 },
  ];
  const walls = [...half, ...half.map((r) => ({ x: W - r.x - r.w, y: r.y, w: r.w, h: r.h }))];
  R.MAPS.CB00064 = {
    indoor: true, battleRoom: "chess", respawn: false,
    bgm: "sounds/bgm-battle.mp3",
    w: W, h: H, tile: T,
    walk: [{ x: 40, y: 40, w: W - 80, h: H - 80 }],
    // 王座廳：北邊；hall＝範圍、gate＝大門（鎖著時是牆）
    hall: { x: 720, y: 40, w: 960, h: 420 },
    gate: { x: 1080, y: 460, w: 240, h: 60 },
    hallWalls: [{ x: 720, y: 460, w: 360, h: 60 }, { x: 1320, y: 460, w: 360, h: 60 }],
    walls,
    solids: [],
    arrive: { x: 1200, y: 1860 },
    portal: { x: 1200, y: 1940 },
    zone: { dy: 62, r: 46 },
    enemyWander: 50, enemySpeed: 26,
    // 原本的棋子（js/worlds/cb00064.js 的 prepare 會照「選邊站」過濾）
    pieces: [
      P("w", "pawn", 420, 1560, 1), P("w", "pawn", 300, 840, 2), P("w", "rook", 180, 480), P("w", "bishop", 480, 1200),
      P("w", "knight", 900, 1560), P("w", "queen", 840, 980), P("w", "king", 960, 240),
      P("b", "pawn", 1980, 1560, 1), P("b", "pawn", 2100, 840, 2), P("b", "rook", 2220, 480), P("b", "bishop", 1920, 1200),
      P("b", "knight", 1500, 1560), P("b", "queen", 1560, 980), P("b", "king", 1440, 240),
    ],
    enemies: [],
    npcs: [
      { id: "arbiter", name: "裁判・灰", x: 1320, y: 1760, color: "#7a7a84", face: "灰", quests: ["CB00064-01"],
        lines: ["歡迎來到黑白迷城。這裡的每一個人都是棋子，每一條街都是棋盤上的一格。",
          "黑與白已經對峙了很久，誰也不肯先動。你走進來的那一刻，局面就開始動了。",
          "記住：你打倒的第一個棋子是哪一色，你就站在另一色那邊。棋子是不會原諒的。"] },
    ],
  };
})();
