/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/km03003.js": "20270101021513" });
// 地圖：#KM03003 過境的旋風（日式妖怪・B；使用者 12/29）：山間的田埂，一條長長的路從左（山腳）通到右（山口）
//   風從山口那頭一陣一陣吹過來；路邊有稻草堆、地藏、石牆可以躲
//   正規化＝看準時機躲風、一路走到底（分三段，越後面風越快），最後陪鐮鼬三兄弟玩一場——玩法在 js/worlds/km03003.js
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 4400, H = 1000, PY = 500;
  // 躲風的地方（x 由小到大）：前段密、後段疏
  const xs = [520, 820, 1100, 1380, 1640, 1920, 2200, 2470, 2760, 3060, 3360, 3650, 3950];
  const kinds = ["hay", "jizo", "wall"];
  const shelters = xs.map((x, i) => ({ x, y: PY - 70 + (i % 2) * 140, k: kinds[i % 3] }));
  R.MAPS.KM03003 = {
    indoor: true, battleRoom: "ykField",
    bgm: "sounds/bgm-uy-takitsuki.mp3",
    w: W, h: H, PY, shelters,
    start: { x: 260, y: PY },
    end: { x: W - 220, y: PY },
    walk: [{ x: 120, y: PY - 160, w: W - 240, h: 320 }],
    solids: shelters.map((s) => ({ x: s.x - 26, y: s.y - (s.y < PY ? 30 : 0), w: 52, h: 30 })),
    arrive: { x: 260, y: PY },
    portal: { x: 200, y: PY + 120 },
    zone: { dy: 62, r: 46 },
    randomSpots: [{ x: 200, y: PY + 120, label: "山腳的道祖神" }],
    shops: [], potions: [],
    enemies: [],
    npcs: [
      { id: "farmer", name: "路口的老農夫", x: 380, y: PY - 110, color: "#6a5a3a", face: "農", kind: "kimono", lines: ["風來之前，草會先倒、葉子會先飛。看到了就趕快躲。", "被捲到也不會怎樣啦——那三隻壞孩子會幫你擦藥的。", "越往山口走，風越急。"] },
    ],
  };
})();
