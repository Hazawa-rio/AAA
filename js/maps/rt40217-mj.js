/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/rt40217-mj.js": "20270101002752" });
// 妙見物語（S；使用者 12/31）：進逸世奇旅（#RT40217）的時候擲一次，大約 5% 其實是這裡（MAP.mj）
//   一開始的地圖和逸世奇旅一模一樣；發現車子沒油之後，js/worlds/rt40217-mj.js 才把公路、路肩、大空地加進來
//   測試：localStorage rpg.mjChance = 1
(function () {
  const R = (window.RPG = window.RPG || {});
  const MAP = R.MAPS?.RT40217;
  if (!MAP) return;
  const D = R.Data?.get?.("miaojian") || {};
  try {
    const t = JSON.parse(localStorage.getItem("rpg.trip") || "null");
    if (!t || t.world !== "RT40217") return;
    t.qdata = t.qdata || {};
    const q = (t.qdata.RT40217 = t.qdata.RT40217 || {});
    if (q.mj === undefined) {
      const ch = Number(localStorage.getItem("rpg.mjChance") ?? "NaN");
      q.mj = Math.random() < (Number.isFinite(ch) ? ch : D.chance ?? 0.05);
      localStorage.setItem("rpg.trip", JSON.stringify(t));
    }
    if (q.mj) MAP.mj = true;
  } catch (e) { /* 忽略 */ }
})();
