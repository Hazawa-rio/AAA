/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/it05050.js": "20261230090410" });
// 地圖：#IT05050 夜裡的「要到何時」（日式妖怪・C；使用者 12/29）：沒有月亮的荒原、古戰場的遺跡
//   畫面很暗，只看得到身邊一圈；以津真天在天上盤旋、一直叫「要到何時……」
//   正規化＝循著叫聲找到沒人弔祭的地方，一處一處供養（聲音和畫面兩種提示都有；哀傷安靜）——玩法在 js/worlds/it05050.js
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2800, H = 2200;
  // 枯樹、倒下的柵欄、殘破的旗（裝飾）
  const deco = [];
  for (let k = 0; k < 70; k++) { const a = ((k * 2654435761) >>> 0), x = 200 + (a % (W - 400)), y = 260 + ((a >> 11) % (H - 420)); deco.push({ x, y, t: ["tree", "stake", "stone", "flag"][k % 4] }); }
  R.MAPS.IT05050 = {
    indoor: true, battleRoom: "ykField",
    bgm: "sounds/bgm-uy-takitsuki.mp3",
    w: W, h: H, deco,
    // 供養的地方（每一趟挑 itsumade.spots 個）
    candidates: [[420, 520], [1100, 380], [2300, 460], [2500, 1200], [1900, 1700], [1200, 1900], [500, 1650], [800, 1100], [1600, 1050], [2200, 900]],
    elder: { x: 1400, y: 2000 },
    walk: [{ x: 120, y: 160, w: W - 240, h: H - 220 }],
    solids: [],
    arrive: { x: 1400, y: 2060 },
    portal: { x: 2560, y: 2040 },
    zone: { dy: 62, r: 46 },
    randomSpots: [{ x: 2560, y: 2040, label: "荒原邊的小徑" }],
    shops: [], potions: [],
    enemyWander: 110, enemySpeed: 46,
    enemies: [
      { id: "m0", kind: "itBones", x: 700, y: 800 }, { id: "m1", kind: "itWisps", x: 2000, y: 1300 },
      { id: "m2", kind: "itBones", x: 1700, y: 500 }, { id: "m3", kind: "itWisps", x: 900, y: 1500 },
    ],
    npcs: [
      { id: "elder", name: "守墓的老人", x: 1400, y: 2000, color: "#5a5a64", face: "守", kind: "kimono", lines: ["這片荒原以前打過一場仗。死了很多人，大部分都沒有人來收。", "以津真天會一直叫，叫到有人來為止。牠不是在嚇人……牠只是替他們問。", "叫聲越大，就是越近了。要是聽不到，就看看天上掉下來的羽毛。"] },
    ],
  };
})();
