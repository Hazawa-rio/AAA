/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/hl07777.js": "20270101021513" });
// 地圖：#HL07777 歡樂大王的樂透店（過渡時空；使用者 12/28）
//   一間小小的樂透店：北牆是大大的獎項看板；中間的櫃台上，手偶「歡樂大王」從櫃台後面探出頭來（點他買樂透）
//   櫃台右邊是轉個不停的樂透機（點它也可以買）、左邊小桌上放著對講機（超級大獎會響）
//   東牆是一扇畫滿問號的門：隨時可以直接隨機離開；南邊是進來的門
//   玩法在 js/worlds/hl07777.js，抽獎、獎品在 js/lotto.js，台詞在 js/data/stations.js 的 lotto
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const L = R.Data?.get("stations")?.lotto;
  if (!L) return;
  const W = 1400, H = 1000;
  R.MAPS.HL07777 = {
    indoor: true, transit: true,
    bgm: "sounds/bgm-chinon.mp3",
    w: W, h: H,
    walk: [{ x: 40, y: 250, w: W - 80, h: H - 290 }],
    counter: { x: 480, y: 330, w: 440, h: 70 },
    machine: { x: 1040, y: 380 },
    intercom: { x: 300, y: 420 },
    door: { x: W - 70, y: 620 },
    solids: [{ x: 480, y: 330, w: 440, h: 70 }, { x: 980, y: 320, w: 120, h: 110 }, { x: 250, y: 400, w: 100, h: 50 }],
    arrive: { x: 700, y: 900 },
    portal: { x: -999, y: -999 },
    exits: [], randomSpots: [], noDelay: true,
    zone: { dy: 62, r: 46 },
    npcInk: "#fff4d0",
    enemies: [], respawn: false,
    npcs: [
      { id: "king", name: L.king.name, x: 700, y: 452, color: L.king.color, face: L.king.face, lines: [] },
    ],
  };
})();
