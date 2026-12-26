/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/up00404.js": "20261226231849" });
// #UP00404 不死者的宮殿（S 級；「劍與魔法的異世界」風格；使用者 12/26）
//   外面（大地圖）：黑夜，只看得見身邊；點燃三座聖火盆（點下去就點燃，但周圍的亡者會醒來＝一場戰鬥），吊橋放下來 → 走到宮殿大門 → 進入宮殿
//   墓園裡有些墳墓靠近就會爬出白骨兵（每座只會爬一次）
//   宮殿裡面（場景 palace）：共用的地牢（R.Isekai.Dungeon，三層）；第一層的上樓梯＝回到宮殿大門；打倒不死之王＝正規化，王座廳的魔法陣回到外面
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const GATE_OUT = { x: 2100, y: 1180 };

  R.WorldHooks.UP00404 = function (api) {
    if (api.MAP.upPalace) return palace(api);
    const { MAP, trip, run, me, toast, save, dist, text, esc } = api;
    const ctx = api.ctx(), IS = R.Isekai, UL = IS.D.undeadLand;
    trip.qdata = trip.qdata || {};
    const q = (trip.qdata.upw = trip.qdata.upw || { lit: [], risen: [], lastAt: Date.now() });
    const lowered = () => q.lit.length >= 3;
    const blocked = (x, y, h) => !lowered() && x + h > MAP.bridge.x && x - h < MAP.bridge.x + MAP.bridge.w && y + h > MAP.bridge.y && y - h < MAP.bridge.y + MAP.bridge.h;
    const LB = run.lastBattle;
    if (LB && LB.room === "isField" && LB.at > (q.lastAt || 0)) { q.lastAt = LB.at; save(); }

    function light(B) {
      if (q.lit.includes(B.id)) return;
      const info = UL.braziers.find((x) => x.id === B.id);
      q.lit.push(B.id); save(); api.renderHud();
      api.dlg(info.name, { name: "聖火盆", face: "火", color: "#e8a020" }, `你點燃了聖火盆。白色的火焰「轟」地竄起來，照亮了四周——<br>……也照醒了睡在附近的東西。${lowered() ? "<br><br><b>遠處傳來鐵鍊轉動的聲音：護城河的吊橋放下來了。</b>" : `<br><br><small>（還剩 ${3 - q.lit.length} 座）</small>`}`, `<button type="button" class="primary" data-act="upGuard" data-v="${info.guard}">迎戰！</button>`, "", true);
      api.sfx?.("sounds/boss-laser.mp3");
    }
    function enterPalace() {
      if (api.isBusy()) return;
      api.changeScene("palace", { x: 100 + 5 * 80 + 40, y: 100 + 10 * 80 + 40 }, "不死者的宮殿");
    }
    function click(p) {
      const B = MAP.braziers.find((b) => dist(b.x, b.y, p.x, p.y) < 50);
      if (B) {
        if (q.lit.includes(B.id)) { toast("聖火盆燒得很旺"); return true; }
        const go = () => light(B);
        if (dist(me.x, me.y, B.x, B.y) < 90) go(); else api.goTo({ x: B.x, y: B.y + 60 }, { type: "hook", reach: 60, fn: go });
        return true;
      }
      if (dist(p.x, p.y, MAP.gate.x, MAP.gate.y) < 80) {
        if (!lowered()) { api.dlg("宮殿大門", { name: "宮殿", face: "宮", color: "#4a6ab8" }, "護城河對岸，宮殿的大門開著，裡面透出藍色的光。可是吊橋收起來了——過不去。", "", "", true); return true; }
        api.goTo({ x: MAP.gate.x, y: MAP.gate.y + 20 }, { type: "hook", reach: 50, fn: enterPalace }); return true;
      }
      return false;
    }
    function act(a, b) { if (a === "upGuard") { api.closePanel(); setTimeout(() => api.ambushBattle(b.dataset.v), 200); return true; } return false; }
    function update() {
      // 墓園：靠近會爬出白骨兵的墳墓
      for (const g of MAP.graves) if (g.rise && !q.risen.includes(g.id) && dist(me.x, me.y, g.x, g.y) < UL.graveR && !api.isBusy()) {
        q.risen.push(g.id); save(); toast("墓碑底下的土動了一下——白骨的手伸了出來！"); setTimeout(() => api.ambushBattle("graveRise"), 400); return;
      }
      if (lowered() && dist(me.x, me.y, MAP.gate.x, MAP.gate.y) < 50) enterPalace();
    }

    // ===== 繪圖 =====
    function drawFloor(now, x0, y0) {
      IS.ground(ctx, "dirt", x0, y0, 1280, 720, now);
      IS.ground(ctx, "path", MAP.town.x, MAP.town.y, MAP.town.w, MAP.town.h, now);
      IS.ground(ctx, "path", 2040, 1100, 120, 1350, now);
      IS.ground(ctx, "grass", MAP.garden.x, MAP.garden.y, MAP.garden.w, MAP.garden.h, now);
      ctx.fillStyle = "rgba(90,70,40,.45)"; ctx.fillRect(MAP.garden.x, MAP.garden.y, MAP.garden.w, MAP.garden.h);           // 枯掉的草
      IS.ground(ctx, "brick", 900, 60, 2400, 900, now);
      for (const M0 of MAP.moat) { ctx.fillStyle = "#1a2a3a"; ctx.fillRect(M0.x, M0.y, M0.w, M0.h); ctx.strokeStyle = "rgba(120,160,200,.25)"; ctx.lineWidth = 2; for (let x = M0.x + ((now / 30) % 40); x < M0.x + M0.w; x += 40) { ctx.beginPath(); ctx.moveTo(x, M0.y + 40); ctx.lineTo(x + 20, M0.y + 46); ctx.stroke(); } }
      // 吊橋
      const Bg = MAP.bridge;
      if (lowered()) { ctx.fillStyle = "#6a4a2a"; ctx.fillRect(Bg.x, Bg.y, Bg.w, Bg.h); ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 3; for (let y = Bg.y + 14; y < Bg.y + Bg.h; y += 20) { ctx.beginPath(); ctx.moveTo(Bg.x, y); ctx.lineTo(Bg.x + Bg.w, y); ctx.stroke(); } }
      else { ctx.fillStyle = "#1a2a3a"; ctx.fillRect(Bg.x, Bg.y + 20, Bg.w, Bg.h - 40); ctx.fillStyle = "#6a4a2a"; ctx.fillRect(Bg.x, Bg.y - 60, Bg.w, 40); ctx.strokeStyle = "#8a8a96"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(Bg.x + 10, Bg.y - 40); ctx.lineTo(Bg.x - 30, Bg.y - 120); ctx.moveTo(Bg.x + Bg.w - 10, Bg.y - 40); ctx.lineTo(Bg.x + Bg.w + 30, Bg.y - 120); ctx.stroke(); }
      // 宮殿
      const P = MAP.palace; ctx.fillStyle = "#3a3448"; ctx.fillRect(P.x, P.y, P.w, P.h); ctx.fillStyle = "#4a4458";
      for (let x = P.x; x < P.x + P.w; x += 120) { ctx.fillRect(x, P.y - 40, 70, 40); }
      for (const tx of [P.x + 80, P.x + P.w - 80, P.x + P.w / 2]) { ctx.fillStyle = "#2a2438"; ctx.fillRect(tx - 70, P.y - 140, 140, P.h + 140); ctx.fillStyle = "#4a3a6a"; ctx.beginPath(); ctx.moveTo(tx - 90, P.y - 140); ctx.lineTo(tx, P.y - 280); ctx.lineTo(tx + 90, P.y - 140); ctx.closePath(); ctx.fill(); }
      for (let k = 0; k < 8; k++) { const wxp = P.x + 200 + k * 220; if (Math.abs(wxp - 2100) < 150) continue; ctx.fillStyle = `rgba(90,140,255,${0.4 + 0.3 * Math.sin(now / 700 + k)})`; ctx.beginPath(); ctx.moveTo(wxp - 20, P.y + 300); ctx.lineTo(wxp - 20, P.y + 220); ctx.arc(wxp, P.y + 220, 20, Math.PI, 0); ctx.lineTo(wxp + 20, P.y + 300); ctx.fill(); }
      ctx.fillStyle = "#0a0614"; ctx.beginPath(); ctx.moveTo(2030, 860); ctx.lineTo(2030, 700); ctx.arc(2100, 700, 70, Math.PI, 0); ctx.lineTo(2170, 860); ctx.fill();
      ctx.fillStyle = `rgba(90,140,255,${0.25 + 0.15 * Math.sin(now / 500)})`; ctx.fillRect(2040, 720, 120, 140);
      text("宮殿大門", 2100, 640, "#bcd0ff", 14, 900);
      // 城下町的破房子
      for (const Hh of MAP.houses) { IS.house(ctx, Hh.x, Hh.y - 40, Hh.w, Hh.h + 40, "#4a3a3a"); ctx.fillStyle = "rgba(10,8,20,.45)"; ctx.fillRect(Hh.x, Hh.y - 40, Hh.w, Hh.h + 40); ctx.strokeStyle = "#1a1418"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(Hh.x + Hh.w * 0.3, Hh.y); ctx.lineTo(Hh.x + Hh.w * 0.45, Hh.y + Hh.h * 0.5); ctx.lineTo(Hh.x + Hh.w * 0.35, Hh.y + Hh.h); ctx.stroke(); }
      // 鐘樓
      ctx.fillStyle = "#4a4458"; ctx.fillRect(2040, 2440, 120, 120); ctx.fillStyle = "#3a3448"; ctx.beginPath(); ctx.moveTo(2020, 2440); ctx.lineTo(2100, 2360); ctx.lineTo(2180, 2440); ctx.closePath(); ctx.fill();
      // 墓園
      ctx.fillStyle = "#4a4a54"; const Ch = MAP.chapel; ctx.fillRect(Ch.x, Ch.y, Ch.w, Ch.h); ctx.fillStyle = "#3a3a44"; ctx.beginPath(); ctx.moveTo(Ch.x - 10, Ch.y); ctx.lineTo(Ch.x + Ch.w / 2, Ch.y - 70); ctx.lineTo(Ch.x + Ch.w + 10, Ch.y); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#8a8a96"; ctx.fillRect(Ch.x + Ch.w / 2 - 4, Ch.y - 110, 8, 40); ctx.fillRect(Ch.x + Ch.w / 2 - 16, Ch.y - 98, 32, 8);
      for (const g of MAP.graves) { const up = q.risen.includes(g.id); ctx.fillStyle = up ? "#3a2a1a" : "#5a4a3a"; ctx.fillRect(g.x - 26, g.y + 4, 52, 26); if (up) { ctx.fillStyle = "#1a1008"; ctx.fillRect(g.x - 20, g.y + 8, 40, 18); } ctx.fillStyle = "#8a8a94"; IS.rr(ctx, g.x - 18, g.y - 34, 36, 44, 14); ctx.fill(); ctx.fillStyle = "#6a6a74"; ctx.fillRect(g.x - 3, g.y - 26, 6, 18); ctx.fillRect(g.x - 9, g.y - 20, 18, 5); }
      // 樹籬
      for (const Hd of MAP.hedges) { ctx.fillStyle = "#4a4a2a"; ctx.fillRect(Hd.x, Hd.y, Hd.w, Hd.h); ctx.fillStyle = "#6a5a3a"; for (let k = 0; k < Math.max(Hd.w, Hd.h); k += 30) { const hx = Hd.w > Hd.h ? Hd.x + k : Hd.x + Hd.w / 2, hy = Hd.w > Hd.h ? Hd.y + Hd.h / 2 : Hd.y + k; ctx.beginPath(); ctx.arc(hx, hy, 14, 0, Math.PI * 2); ctx.fill(); } }
      // 噴水池（庭園）
      IS.water(ctx, 3480, 1580, 70, 40, now, false);
      // 聖火盆
      for (const B of MAP.braziers) { const lit = q.lit.includes(B.id); ctx.fillStyle = "#6a6a74"; ctx.beginPath(); ctx.moveTo(B.x - 30, B.y - 20); ctx.lineTo(B.x + 30, B.y - 20); ctx.lineTo(B.x + 16, B.y + 6); ctx.lineTo(B.x - 16, B.y + 6); ctx.closePath(); ctx.fill(); ctx.fillRect(B.x - 6, B.y + 6, 12, 22); ctx.fillRect(B.x - 18, B.y + 26, 36, 8);
        if (lit) { for (let k = 0; k < 3; k++) { const f = Math.sin(now / 90 + k * 2) * 3; ctx.fillStyle = ["#e8e8ff", "#ffffff", "#fff8d8"][k]; ctx.beginPath(); ctx.moveTo(B.x - (22 - k * 6), B.y - 20); ctx.quadraticCurveTo(B.x + f, B.y - (80 - k * 18), B.x + (22 - k * 6), B.y - 20); ctx.fill(); } }
        else text("點燃", B.x, B.y - 44, "#d8c8a8", 12, 900); }
    }
    function draw(now) { for (const n of MAP.npcs) if (n.job) { ctx.globalAlpha = 0.7; IS.person(ctx, n.x, n.y, n.job, n.color, n.face || n.name[0]); ctx.globalAlpha = 1; } }
    // 黑夜：只看得見身邊一圈；點燃的聖火盆附近會亮
    function drawTop(now) {
            const g = ctx.createRadialGradient(me.x, me.y, UL.light * 0.35, me.x, me.y, UL.light);
      g.addColorStop(0, "rgba(6,4,18,0)"); g.addColorStop(1, "rgba(6,4,18,.82)");
      ctx.fillStyle = g; ctx.fillRect(me.x - 1600, me.y - 1000, 3200, 2000);
      for (const B of MAP.braziers) if (q.lit.includes(B.id)) { const gg = ctx.createRadialGradient(B.x, B.y, 10, B.x, B.y, 420); gg.addColorStop(0, "rgba(255,250,230,.35)"); gg.addColorStop(1, "rgba(255,250,230,0)"); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(B.x, B.y, 420, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "rgba(120,160,255,.18)"; ctx.beginPath(); ctx.arc(2100, 760, 220, 0, Math.PI * 2); ctx.fill();
    }
    function drawEnemy(e, now, red) {
      const k = { wraiths: "isWraith", ghouls: "isGhoul", knights: "isDeathKnight", necros: "isNecro" }[e.kind] || "isWraith";
      R.EnemyArt[k](ctx, { r: 22, x: e.x, alive: true, def: {} }, { x: e.x, y: e.y }, now);
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 40, 0, Math.PI * 2); ctx.stroke(); }
      return true;
    }
    function mini(dot, now, M) {
      for (const M0 of MAP.moat) M?.rect(M0.x, M0.y, M0.w, M0.h, "#2a4a6a");
      M?.rect(MAP.palace.x, MAP.palace.y, MAP.palace.w, MAP.palace.h, "#3a3448");
      for (const B of MAP.braziers) dot(B.x, B.y, 4.5, q.lit.includes(B.id) ? "#fff8d8" : "#6a6a74");
      dot(MAP.gate.x, MAP.gate.y, 4, lowered() ? "#8ab8ff" : "#4a4a5a");
    }
    return { update, click, act, draw, drawFloor, drawTop, drawEnemy, mini, blocked, _api: api, dbg: { q, light } };
  };

  // ===== 宮殿裡面（地牢模式）=====
  function palace(api) {
    return R.Isekai.Dungeon(api, {
      key: "up", P: R.Isekai.D.palace, salt: 4404,
      kinds: [["knights", "wraiths"], ["knights", "necros", "wraiths"]],
      art: { knights: ["isDeathKnight", 24, "×2"], wraiths: ["isWraith", 22, "×2"], necros: ["isNecro", 22, "×3"] },
      mimic: "mimicS",
      ground: "brick", tint: "rgba(24,14,48,.55)", wall: ["#241e30", "#342c44"], void: "#06040e", torch: R.Isekai.soulFire,
      floorName: "宮殿・第 {n} 層",
      deepMsg: "王座廳……藍色的魂火一路排到最深處。有人坐在王座上",
      exitUp: () => api.changeScene(null, GATE_OUT, "回到宮殿大門"), exitLabel: "大門",
      boss: { variant: "undeadKing", art: "isUndeadKing", r: 44, name: "不死之王", color: "#a8c8ff", labelDy: 100, down: "不死之王的王冠掉在地上，滾了幾圈。宮殿裡的魂火一盞一盞熄掉了——王座前亮起了魔法陣" },
      circleLabel: "回到外面",
      onCircle: () => api.changeScene(null, GATE_OUT, "回到外面"),
    });
  }
})();
