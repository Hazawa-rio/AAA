/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/ci00001.js": "20261226194335" });
// #CI00001 奇儂鎮：東邊的草原（使用者 12/24：「奇儂鎮東邊的草原」不再是過渡時空，改成奇儂鎮的一部分區域）
//   東門外的商路一直往東走到盡頭（路標「→ 東邊的草原」）＝進到草原（場景 CI00001/east）
//   草原的地圖和玩法沿用原本的 #CI00002（js/transit-c.js：更強、會追人的野生史萊姆、史萊姆王、風車小屋回血、老農夫）
//   草原西邊的路標「← 奇儂鎮」＝回到商路的盡頭
//   草原上沒有通往別的時空的出口（出口都在奇儂鎮的主場景）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {}; R.WorldHooks = R.WorldHooks || {};
  const TO_EAST = { x: 3130, y: 2030 }, BACK_AT = { x: 3040, y: 2030 };      // 奇儂鎮：商路盡頭的路標、從草原回來站的位置
  const FIELD_IN = { x: 220, y: 1000 }, FIELD_SIGN = { x: 90, y: 1000 };     // 草原：進來站的位置、回鎮上的路標

  // 草原的地圖：從 #CI00002 複製（不是過渡時空、沒有出口、沒有隨機出口）
  const src = R.MAPS.CI00002;
  if (src) {
    R.MAPS["CI00001/east"] = Object.assign({}, src, {
      transit: false, eastField: true, exits: [], randomSpots: [], arrive: FIELD_IN,
      name: "奇儂鎮東邊的草原",
    });
    delete R.MAPS.CI00002;            // 不再是一個獨立的時空
  }
  const fieldHook = R.WorldHooks.CI00002;
  delete R.WorldHooks.CI00002;

  function sign(api, x, y, label, flip) {
    const c = api.ctx();
    c.fillStyle = "#6a4a2a"; c.fillRect(x - 4, y - 70, 8, 74);
    c.fillStyle = "#8a6238"; c.beginPath();
    if (flip) { c.moveTo(x - 66, y - 62); c.lineTo(x - 54, y - 74); c.lineTo(x + 50, y - 74); c.lineTo(x + 50, y - 50); c.lineTo(x - 54, y - 50); }
    else { c.moveTo(x + 66, y - 62); c.lineTo(x + 54, y - 74); c.lineTo(x - 50, y - 74); c.lineTo(x - 50, y - 50); c.lineTo(x + 54, y - 50); }
    c.closePath(); c.fill(); c.strokeStyle = "#4a2e16"; c.lineWidth = 2; c.stroke();
    api.text(label, x + (flip ? -4 : 4), y - 57, "#f4e8c8", 12, 900);
  }
  const close = (api, p, r) => Math.hypot(api.me.x - p.x, api.me.y - p.y) < r;

  R.WorldHooks.CI00001 = function (api) {
    let armed = false;           // 剛進場景時如果就站在路標上，要先離開一次才會觸發
    if (api.MAP.eastField) {
      const H = fieldHook ? fieldHook(api) || {} : {};
      return Object.assign({}, H, {
        update(dt, now) {
          H.update?.(dt, now);
          if (!close(api, FIELD_SIGN, 90)) armed = true;
          if (armed && !api.isBusy() && close(api, FIELD_SIGN, 50)) api.changeScene(null, BACK_AT, "奇儂鎮");
        },
        draw(now) { H.draw?.(now); sign(api, FIELD_SIGN.x + 10, FIELD_SIGN.y, "奇儂鎮", true); },
        mini(dot, now, h) { H.mini?.(dot, now, h); dot(FIELD_SIGN.x, FIELD_SIGN.y, 4, "#c89a5a"); },
      });
    }
    return {
      update() {
        if (!close(api, TO_EAST, 90)) armed = true;
        if (armed && !api.isBusy() && close(api, TO_EAST, 50) && R.MAPS["CI00001/east"]) api.changeScene("east", FIELD_IN, "奇儂鎮東邊的草原");
      },
      draw() { sign(api, TO_EAST.x, TO_EAST.y - 30, "東邊的草原"); },
      mini(dot) { dot(TO_EAST.x, TO_EAST.y, 4, "#c89a5a"); },
    };
  };
})();
