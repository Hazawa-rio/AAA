/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/up00404.js": "20261226235112" });
// #UP00404 不死者的宮殿（S 級；「劍與魔法的異世界」風格；使用者 12/26）
//   外面（大地圖）：黑夜，只看得見身邊；點燃三座聖火盆（點下去就點燃，但周圍的亡者會醒來＝一場戰鬥），吊橋放下來 → 走到宮殿大門 → 進入宮殿
//   墓園裡有些墳墓靠近就會爬出白骨兵（每座只會爬一次）
//   宮殿裡面（場景 palace）：共用的地牢（R.Isekai.Dungeon，三層）；第一層的上樓梯＝回到宮殿大門；打倒骷髏王＝正規化，王座廳的魔法陣回到外面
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
  //   使用者 12/26：骷髏王的儀式——宮殿裡有發光的祭壇（儀式機關，每層一座；最後一座在王座廳）。
  //   主動去碰（點祭壇、選「把手放上去」）會回復生命，但儀式因此完成：走近骷髏王時，他溝通天外之神（財團永的「永夜」），
  //   永夜的動畫（一輪月相 → 停在新月、轉紅 → 紅色新月轉成嘴巴 → 三月凶面 → 變成「夜」字）→「有意思……」→ 骷髏王被煉化成「魔皇的手掌」，
  //   城堡崩塌、看見外面的月亮變成三月凶面，手掌從地面拔出鬼火劍 → 變成 Boss（魔皇的手掌）。沒碰祭壇＝原本的骷髏王
  function palace(api) {
    const { me, toast, save, dist, text, esc } = api, ctx = api.ctx(), IS = R.Isekai, RT = IS.D.ritual;
    let cutting = false;
    const altarAt = (H, f) => { const rs = H.L[f].rooms, r = f === H.L.length - 1 ? rs[rs.length - 1] : rs[Math.min(1, rs.length - 1)]; return f === H.L.length - 1 ? [r.x + 2, r.y + r.h - 2] : [r.x + Math.floor(r.w / 2), r.y + r.h - 1]; };
    const touched = (H) => (H.q.altars = H.q.altars || []);
    let HH = null;
    const h = R.Isekai.Dungeon(api, {
      key: "up", P: R.Isekai.D.palace, salt: 4404,
      kinds: [["knights", "wraiths"], ["knights", "necros", "wraiths"]],
      art: { knights: ["isDeathKnight", 24, "×2"], wraiths: ["isWraith", 22, "×2"], necros: ["isNecro", 22, "×3"] },
      mimic: "mimicS",
      ground: "brick", tint: "rgba(24,14,48,.55)", wall: ["#241e30", "#342c44"], void: "#06040e", torch: R.Isekai.soulFire,
      floorName: "宮殿・第 {n} 層",
      deepMsg: "王座廳……藍色的魂火一路排到最深處。有人坐在王座上",
      exitUp: () => api.changeScene(null, GATE_OUT, "回到宮殿大門"), exitLabel: "大門",
      boss: { variant: "undeadKing", alt: ["demonPalm"], art: "isUndeadKing", r: 44, name: "骷髏王", color: "#a8c8ff", labelDy: 100,
        down: "骷髏王的王冠掉在地上，滾了幾圈。宮殿裡的魂火一盞一盞熄掉了——王座前亮起了魔法陣", downOf: (v) => (v === "demonPalm" ? RT.down : null) },
      circleLabel: "回到外面",
      onCircle: () => api.changeScene(null, GATE_OUT, "回到外面"),
      // 儀式的祭壇
      click(p, f, H) {
        HH = H; const [i, j] = altarAt(H, f), X = H.wx(f, i), Y = H.wy(j);
        if (dist(p.x, p.y, X, Y) > 46) return false;
        if (touched(H).includes(f)) { api.dlg("祭壇", { name: "祭壇", face: "壇", color: "#c83a3a" }, RT.drained, "", "", true); return true; }
        const open = () => api.dlg("祭壇", { name: "祭壇", face: "壇", color: "#4a6ab8" }, RT.altar, `<button type="button" class="primary" data-act="upAltar" data-f="${f}">把手放上去</button>`, "", true);
        if (dist(me.x, me.y, X, Y) < 90) open(); else api.goTo({ x: X, y: Y + 50 }, { type: "hook", reach: 60, fn: open });
        return true;
      },
      drawFloor(now, f, H) {
        HH = H; const S = H.seen()[f], [i, j] = altarAt(H, f); if (!S[j * H.COLS + i]) return;
        const X = H.wx(f, i), Y = H.wy(j), used = touched(H).includes(f);
        ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(X, Y + 22, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#4a4458"; ctx.fillRect(X - 30, Y - 14, 60, 34); ctx.fillStyle = "#5a5468"; ctx.fillRect(X - 36, Y - 22, 72, 12);
        if (!used) { ctx.fillStyle = `rgba(90,150,255,${0.25 + 0.15 * Math.sin(now / 300)})`; ctx.beginPath(); ctx.arc(X, Y - 20, 46, 0, Math.PI * 2); ctx.fill(); IS.circle(ctx, X, Y - 2, 26, "#7ab0ff", now); }
        else { ctx.strokeStyle = "#c82a2a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X, Y - 2, 14, 0, Math.PI * 2); ctx.stroke(); }
        // 煉化之後：王座廳崩塌（紅色的月光、瓦礫）
        if (f === H.L.length - 1 && H.q.palm) {
          const Fr = H.floors[f]; ctx.fillStyle = "rgba(120,0,20,.18)"; ctx.fillRect(Fr.x, Fr.y, Fr.w, Fr.h);
          for (let k = 0; k < 26; k++) { const hh = IS.hash(k, 99), x = Fr.x + 1000 + (hh % 1300), y = Fr.y + 200 + ((hh >> 9) % 1100); ctx.fillStyle = "#3a3448"; ctx.beginPath(); ctx.moveTo(x - 24, y + 14); ctx.lineTo(x - 10, y - 16); ctx.lineTo(x + 20, y - 8); ctx.lineTo(x + 26, y + 14); ctx.closePath(); ctx.fill(); }
        }
      },
      drawBoss(now, x, y, H) {
        HH = H;
        if (H.q.palm) { R.EnemyArt.isDemonPalm(ctx, { r: 50, alive: true }, { x, y }, now); text("魔皇的手掌", x, y - 150, "#7ad0ff", 14, 900); IS.threeMoon(ctx, x, y - 230, 40, 0.6 + 0.2 * Math.sin(now / 300)); }
        else { R.EnemyArt.isUndeadKing(ctx, { r: 44, alive: true }, { x, y }, now); text("骷髏王", x, y - 100, "#a8c8ff", 14, 900); }
      },
      bossTouch(H) {
        HH = H; if (cutting) return;
        if (H.q.palm) return api.ambushBattle("demonPalm");
        if (!touched(H).length) return api.ambushBattle("undeadKing");
        cutting = true;
        api.dlg("骷髏王", { name: "骷髏王", face: "王", color: "#4a6ab8" }, RT.king.map((l) => `「${esc(l)}」`).join("<br>"), `<button type="button" class="primary" data-act="upRitual">……！</button>`, "", true);
      },
    });
    const baseAct = h.act;
    h.act = (a, b) => {
      if (a === "upAltar") {
        const f = +b.dataset.f, H = HH; if (!H || touched(H).includes(f)) return true;
        touched(H).push(f); const run = api.run; const mx = api.maxHp(); run.hp = Math.min(mx, run.hp + Math.round(mx * RT.heal)); save(); api.renderHud();
        api.dlg("祭壇", { name: "祭壇", face: "壇", color: "#c83a3a" }, RT.touch, "", "", true); api.sfx?.("sounds/rex-roar.mp3");
        return true;
      }
      if (a === "upRitual") { api.closePanel(); setTimeout(() => cutscene(() => { HH.q.palm = true; save(); cutting = false; api.ambushBattle("demonPalm"); }), 250); return true; }
      return baseAct ? baseAct(a, b) : false;
    };

    // ===== 永夜的動畫（全畫面）=====
    function cutscene(done) {
      api.pauseBgm?.();
      const cv = document.createElement("canvas"), c = cv.getContext("2d");
      Object.assign(cv.style, { position: "fixed", inset: "0", width: "100vw", height: "100vh", zIndex: 9999, background: "#000" });
      const W = (cv.width = 1280), Hh = (cv.height = 720);
      document.body.appendChild(cv);
      const skip = document.createElement("button"); skip.textContent = "跳過"; skip.className = "ghost";
      Object.assign(skip.style, { position: "fixed", right: "18px", bottom: "18px", zIndex: 10000 }); document.body.appendChild(skip);
      const t0 = performance.now(); let end = false;
      const finish = () => { if (end) return; end = true; cv.remove(); skip.remove(); api.resumeBgm?.(); done(); };
      skip.addEventListener("click", finish);
      const caption = (str, a = 1) => { c.save(); c.globalAlpha = a; c.fillStyle = "rgba(0,0,0,.6)"; c.fillRect(0, Hh - 130, W, 130); c.fillStyle = "#f4ecf8"; c.font = "900 24px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; const L2 = str.replace(/<br>/g, "\n").split("\n"); L2.forEach((l, k) => c.fillText(l, W / 2, Hh - 70 - (L2.length - 1) * 18 + k * 36)); c.restore(); };
      const stars = Array.from({ length: 120 }, (_, k) => [IS.hash(k, 3) % W, (IS.hash(k, 5) % 500), (k % 3) + 1]);
      const sky = (red = 0) => { c.fillStyle = red ? `rgb(${10 + red * 30},4,${16 - red * 6})` : "#05040c"; c.fillRect(0, 0, W, Hh); for (const [x, y, z] of stars) { c.fillStyle = `rgba(255,255,255,${0.3 + 0.2 * z})`; c.fillRect(x, y, z, z); } };
      const ease = (x) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));
      const MX = W / 2, MY = 300, MR = 130;
      function frame(now) {
        if (end) return;
        const t = (now - t0) / 1000;
        if (t < 13) {
          sky(t > 4.5 ? ease((t - 4.5) / 1.5) : 0);
          if (t < 6) {
            // 一輪月相：眉月 → 滿月 → 新月（停在新月、轉紅）
            const p = Math.min(1, t / 4.5), d = MR * 0.16 + (MR * 2.1 - MR * 0.16) * (1 - Math.abs(2 * p - 1)), dir = p < 0.5 ? -1 : 1;
            const red = ease((t - 4.5) / 1);
            c.save(); c.beginPath(); c.arc(MX, MY, MR, 0, Math.PI * 2); c.clip();
            c.fillStyle = `rgb(${242 - red * 10},${236 - red * 200},${210 - red * 180})`; c.fillRect(MX - MR, MY - MR, MR * 2, MR * 2);
            c.fillStyle = t > 4.5 ? `rgb(${10 + red * 30},4,${16 - red * 6})` : "#05040c"; c.beginPath(); c.arc(MX + dir * d, MY, MR * 1.02, 0, Math.PI * 2); c.fill();
            c.restore();
          } else if (t < 13) {
            // 紅色的新月轉成嘴巴，再長出另外三道 → 三月凶面 → 變成「夜」字
            const k = ease((t - 6) / 1.4), rot = -Math.PI / 2 * k;
            const face = ease((t - 7.4) / 1.4), toNight = ease((t - 11) / 1.6);
            if (face < 1) { c.save(); c.translate(MX - 40 * k, MY + 60 * k); c.rotate(rot); c.globalAlpha = 1 - face * 0.9; c.fillStyle = "#e8202a"; c.shadowColor = "#e8202a"; c.shadowBlur = 30; c.beginPath(); c.arc(0, 0, MR, Math.PI * 0.55, Math.PI * 1.45); c.arc(MR * 0.2, 0, MR * 0.9, Math.PI * 1.4, Math.PI * 0.6, true); c.closePath(); c.fill(); c.restore(); }
            if (face > 0) { c.save(); c.globalAlpha = face * (1 - toNight); IS.threeMoon(c, MX, MY, 210 * (1 + Math.sin(t * 3) * 0.02), 1, 4); c.restore(); }
            if (toNight > 0) { c.save(); c.globalAlpha = toNight; c.fillStyle = "#e8202a"; c.shadowColor = "#e8202a"; c.shadowBlur = 40; c.font = `900 ${Math.round(220 + 40 * toNight)}px 'Noto Serif TC','Noto Sans TC',serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("夜", MX, MY + 10); c.restore(); }
            if (t > 8.6) caption(`永夜：「${RT.god}」`, ease((t - 8.6) / 0.6));
          }
        } else if (t < 22) {
          // 煉化：城堡崩塌、外面的月亮是三月凶面、手掌從瓦礫裡站起來、拔出鬼火劍
          const sh = t < 16.5 ? Math.sin(t * 60) * 10 * (1 - (t - 13) / 3.5) : 0;
          c.save(); c.translate(sh, sh * 0.6);
          c.fillStyle = "#0a0614"; c.fillRect(-20, -20, W + 40, Hh + 40);
          const open = ease((t - 13.5) / 2.5);
          IS.threeMoon(c, MX, 150, 120, open, 4);
          // 崩塌的牆（左右兩片往外倒）
          for (const side of [-1, 1]) { c.save(); c.translate(MX + side * (W / 4 + open * 260), Hh / 2); c.rotate(side * open * 0.25); c.fillStyle = "#2a2438"; c.fillRect(-W / 4, -Hh / 2 - 40, W / 2, Hh + 80); c.strokeStyle = "#1a1626"; c.lineWidth = 3; for (let y = -Hh / 2; y < Hh / 2; y += 40) for (let x = -W / 4 + ((y / 40) % 2) * 40; x < W / 4; x += 80) c.strokeRect(x, y, 80, 40); c.restore(); }
          for (let k = 0; k < 40; k++) { const hh = IS.hash(k, 11), fx = hh % W, fy = ((t - 13) * (300 + (hh % 300)) + (hh >> 8) % 400) % (Hh + 100) - 50; c.fillStyle = "#4a4458"; c.fillRect(fx, fy, 10 + (hh % 18), 8 + (hh % 12)); }
          c.fillStyle = "rgba(120,0,20,.25)"; c.fillRect(0, 0, W, Hh);
          // 手掌
          const rise = ease((t - 16) / 2), sword = ease((t - 18.3) / 1.6);
          if (rise > 0) { c.save(); c.globalAlpha = rise; IS.demonPalm(c, MX, Hh - 40 - rise * 330, 70, now, false); c.restore(); }
          if (sword > 0) IS.ghostSword(c, MX + 120, Hh + 40 - sword * 260, 150, now, Math.PI + 0.2);
          c.restore();
          if (t < 16.3) caption(RT.refine, ease((t - 13.4) / 0.5)); else caption(RT.palm, ease((t - 16.4) / 0.5));
        } else return finish();
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
      api.sfx?.("sounds/rex-roar.mp3"); setTimeout(() => !end && api.sfx?.("sounds/slime-slam.mp3"), 13200); setTimeout(() => !end && api.sfx?.("sounds/dragon-wings.mp3"), 16000);
    }
    h.dbg = Object.assign(h.dbg || {}, { cutscene, altarAt: (H, f) => altarAt(H, f) });
    return h;
  }
})();
