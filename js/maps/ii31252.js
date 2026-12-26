/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/ii31252.js": "20261226163541" });
// 地圖：#いI31252 痛痛飛走了（SSS 級；使用者 12/26）
//   只有一個「地點」大小的空間：每次推開門，這裡就換成另一個日常的地點（教室、超商、公寓的走廊、樓梯間、街上），
//   家具、門、人都由 js/worlds/ii31252.js 照這一次的地點產生（碰撞走 HOOK.blocked）
//   時空代號裡的「い」：檔名用 i（ii31252），畫面上照樣顯示 #いI31252
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2400, H = 1500, room = { x: 200, y: 150, w: 2000, h: 1200 };
  R.MAPS.iI31252 = {
    indoor: true, battleRoom: "iiField",
    bgm: null,                         // 日常的地點近乎無聲；崩壞時由玩法檔切成 sounds/bgm-ii31252.mp3
    w: W, h: H, room,
    walk: [{ x: room.x + 40, y: room.y + 40, w: room.w - 80, h: room.h - 80 }],
    solids: [],
    arrive: { x: room.x + room.w / 2, y: room.y + room.h - 120 },
    portal: null,
    zone: { dy: 62, r: 46 },
    shops: [], potions: [],
    enemies: [], respawn: false,
    npcs: [],
  };
})();
