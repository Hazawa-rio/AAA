/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/rt40217.js": "20261228030831" });
// #RT40217 逸世奇旅（過渡時空；使用者 12/28）：郊區的加油站、紫紅色的夕陽，挺單純的一個地方
//   便利商店：買零食（MAP.shops，不用先做委託）　露天桌椅：坐下來休息（每次來一次，回滿生命）
//     ・之後要在這裡和角色聊天（問角色問題、每次一個、不同地方問到不同問題）——還不用做，先留位置（rest.chat）
//   七人座的休旅車：坐上去＝隨機前往某個時空（最多 7 人＝之後多人連線一起上車）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS?.RT40217;
  if (!MAP) return;
  const G = () => R.Data.get("stations").gas;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  MAP.normalized = () => true;
  MAP.normalizeText = () => "加油站：便利商店買零食、露天桌椅休息；坐上休旅車就會出發";
  const inR = (p, r, m = 0) => p.x > r.x - m && p.x < r.x + r.w + m && p.y > r.y - m && p.y < r.y + r.h + m;

  R.WorldHooks.RT40217 = function (api) {
    const { me, run, trip, toast, save, esc } = api;
    const ctx = api.ctx();
    let leaving = false, greeted = false;
    const S = (run.rt = run.rt || { rested: false });

    function rest() {
      const g = G().rest;
      if (!S.rested && run.hp < api.maxHp()) { S.rested = true; api.heal(Math.round(api.maxHp() * g.heal), "在露天的桌子休息了一下"); save(); }
      api.dlg("露天的桌椅", { name: "露天的桌椅", face: "桌", color: "#8a5a3a" }, `${esc(g.text)}<br><small>${esc(g.chat)}</small>`);
    }
    function car() {
      const c = G().car;
      api.dlg(c.name, { name: c.name, face: "車", color: "#3a5a8a" }, esc(c.text), `<button type="button" class="primary" data-act="rtGo">坐上車</button><button type="button" class="ghost" data-close>先不要</button>`, "", true);
    }
    function go() {
      if (leaving) return;
      let ws = R.Transit.randomPool("RT40217", [trip.world]);
      if (!ws.length && R.Lotto) ws = R.Lotto.pool(trip.world);
      if (!ws.length) { toast("車子發不動……哪裡都去不了"); return; }
      const w = pick(ws), n = R.WorldNet.build().nodes[w]; leaving = true;
      toast(`${G().car.go}，通往 ${n?.code || "#" + w} ${n?.name || ""}`);
      setTimeout(() => R.Transit.go(trip, run, w), 1100);
    }
    function drawFloor(now, x0, y0) {
      const W = MAP.w;
      // 天空：紫紅色的夕陽
      const sky = ctx.createLinearGradient(0, 0, 0, 420); sky.addColorStop(0, "#3a1a4a"); sky.addColorStop(0.45, "#a8306a"); sky.addColorStop(0.8, "#f07a5a"); sky.addColorStop(1, "#f8b070");
      ctx.fillStyle = sky; ctx.fillRect(x0 - 200, -400, W + 400, 820);
      const sun = ctx.createRadialGradient(1320, 300, 10, 1320, 300, 180); sun.addColorStop(0, "rgba(255,230,170,1)"); sun.addColorStop(0.25, "rgba(255,170,110,.9)"); sun.addColorStop(1, "rgba(255,120,110,0)");
      ctx.fillStyle = sun; ctx.fillRect(1100, 100, 440, 320);
      ctx.fillStyle = "rgba(255,190,150,.5)"; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(((k * 430 + now / 120) % (W + 400)) - 200, 90 + k * 40, 140, 10, 0, 0, Math.PI * 2); ctx.fill(); }      // 雲
      ctx.fillStyle = "#4a2040"; ctx.beginPath(); ctx.moveTo(0, 360); for (let x = 0; x <= W; x += 100) ctx.lineTo(x, 330 - Math.sin(x / 260) * 30 - Math.sin(x / 90) * 8); ctx.lineTo(W, 400); ctx.lineTo(0, 400); ctx.fill();      // 遠山
      // 公路
      ctx.fillStyle = "#3a3640"; ctx.fillRect(0, 360, W, 60); ctx.fillStyle = "#f0d070"; for (let x = 0; x < W; x += 120) ctx.fillRect(x, 388, 60, 5);
      // 地面：被夕陽照紅的柏油
      ctx.fillStyle = "#5a4650"; ctx.fillRect(0, 420, W, MAP.h - 420);
      ctx.fillStyle = "rgba(255,140,110,.12)"; ctx.fillRect(0, 420, W, MAP.h - 420);
      ctx.strokeStyle = "rgba(255,240,220,.35)"; ctx.lineWidth = 4; for (const x of [640, 940, 1240]) { ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x, 800); ctx.stroke(); }      // 停車格
      // 雨棚＋加油機
      ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(620, 560, 640, 240);
      for (const p of MAP.pumps) { ctx.fillStyle = "#d8d8dc"; ctx.fillRect(p.x, p.y, p.w, p.h); ctx.fillStyle = "#d8402a"; ctx.fillRect(p.x, p.y, p.w, 22); ctx.fillStyle = "#1a2a3a"; ctx.fillRect(p.x + 10, p.y + 30, p.w - 20, 22); ctx.fillStyle = "#7affa0"; ctx.fillRect(p.x + 14, p.y + 36, 12, 4); }
      ctx.fillStyle = "#f4f0ea"; ctx.fillRect(600, 520, 680, 34); ctx.fillStyle = "#d8402a"; ctx.fillRect(600, 548, 680, 8);
      api.text("逸世奇旅", 940, 538, "#d8402a", 22, 900);
      ctx.fillStyle = "#c8c4c8"; for (const x of [640, 1240]) ctx.fillRect(x - 8, 554, 16, 250);      // 柱子
      // 便利商店
      const St = MAP.store; ctx.fillStyle = "#f2ece2"; ctx.fillRect(St.x, St.y, St.w, St.h); ctx.fillStyle = "#d8603a"; ctx.fillRect(St.x, St.y, St.w, 40);
      api.text("便利商店", St.x + St.w / 2, St.y + 22, "#fff4e8", 20, 900);
      ctx.fillStyle = "#ffe8a8"; ctx.fillRect(St.x + 30, St.y + 70, 180, 120); ctx.fillRect(St.x + 270, St.y + 70, 180, 120);      // 亮著燈的窗
      ctx.fillStyle = "rgba(200,120,60,.5)"; for (let k = 0; k < 4; k++) { ctx.fillRect(St.x + 40, St.y + 90 + k * 26, 160, 8); ctx.fillRect(St.x + 280, St.y + 90 + k * 26, 160, 8); }
      ctx.fillStyle = "#6a8aa8"; ctx.fillRect(St.x + 210, St.y + 190, 60, 70);
      const glow = ctx.createRadialGradient(St.x + St.w / 2, St.y + St.h, 10, St.x + St.w / 2, St.y + St.h, 220); glow.addColorStop(0, "rgba(255,230,170,.25)"); glow.addColorStop(1, "rgba(255,230,170,0)"); ctx.fillStyle = glow; ctx.fillRect(St.x - 100, St.y + St.h - 40, St.w + 200, 260);
      // 露天桌椅（休息點）
      const T = MAP.table; ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.fillRect(T.x + 6, T.y + 8, T.w, T.h);
      ctx.fillStyle = "#a87a4a"; ctx.fillRect(T.x, T.y, T.w, T.h); ctx.fillStyle = "#c8945a"; for (let k = 0; k < 4; k++) ctx.fillRect(T.x, T.y + 6 + k * 27, T.w, 18);
      ctx.fillStyle = "#8a5a3a"; ctx.fillRect(T.x, T.y - 34, T.w, 18); ctx.fillRect(T.x, T.y + T.h + 16, T.w, 18);      // 長椅
      ctx.fillStyle = "#e8504a"; ctx.beginPath(); ctx.moveTo(T.x + T.w / 2, T.y - 150); ctx.lineTo(T.x - 50, T.y - 60); ctx.lineTo(T.x + T.w + 50, T.y - 60); ctx.closePath(); ctx.fill();      // 陽傘
      ctx.fillStyle = "#f4f0ea"; ctx.fillRect(T.x + T.w / 2 - 4, T.y - 150, 8, 100);
      api.text("休息點", T.x + T.w / 2, T.y + T.h + 60, "#fff0e0", 15, 900);
      // 七人座的休旅車
      const C = MAP.car; ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(C.x + C.w / 2, C.y + C.h + 6, C.w * 0.55, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#3a5a8a"; ctx.beginPath(); ctx.roundRect(C.x, C.y + 30, C.w, C.h - 40, 18); ctx.fill();
      ctx.fillStyle = "#4a6a9a"; ctx.beginPath(); ctx.roundRect(C.x + 30, C.y, C.w - 70, 60, 14); ctx.fill();
      ctx.fillStyle = "#f4c0a0"; for (let k = 0; k < 3; k++) ctx.fillRect(C.x + 44 + k * 66, C.y + 10, 54, 36);      // 映著夕陽的車窗
      ctx.fillStyle = "#1a1a20"; for (const x of [C.x + 60, C.x + C.w - 60]) { ctx.beginPath(); ctx.arc(x, C.y + C.h - 8, 22, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#ffe8a0"; ctx.fillRect(C.x + C.w - 14, C.y + 56, 10, 18);
      api.text("七人座的休旅車", C.x + C.w / 2, C.y - 18, "#fff0e0", 15, 900);
      // 整片的夕陽色調
      ctx.fillStyle = "rgba(200,60,110,.08)"; ctx.fillRect(0, 400, W, MAP.h - 400);
    }
    return {
      drawFloor,
      update() { if (!greeted) { greeted = true; setTimeout(() => toast(G().arrive), 500); } },
      click(p) {
        if (inR(p, MAP.table, 30)) { api.goTo({ x: MAP.table.x + MAP.table.w / 2, y: MAP.table.y + MAP.table.h + 70 }, { type: "hook", reach: 60, fn: rest }); return true; }
        if (inR(p, MAP.car, 20)) { api.goTo({ x: MAP.car.x + MAP.car.w / 2, y: MAP.car.y - 50 }, { type: "hook", reach: 60, fn: car }); return true; }
        return false;
      },
      act(a) { if (a === "rtGo") { api.closePanel?.(); go(); return true; } return false; },
    };
  };
})();
