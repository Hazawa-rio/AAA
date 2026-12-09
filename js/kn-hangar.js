/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/kn-hangar.js": "20261206180851" });
// #KN59810 機庫改裝：戰機的改裝零件（共用於「作戰計畫」的射擊關卡 js/kn-stg.js 和扭曲次元 js/kn-warp.js）
//   孿神星：散射機槍、充能加農砲（改變普攻）、力場產生儀
//   托密爾號：飛彈裝載箱、雷射艦炮、超加速引擎
//   零件撿到之後在機庫的戰機旁「改裝」：主砲三選一（原本的雙管／散射／充能），其他零件可以各自開關；用像素碎片升級（最高 3 級）
//   數值都是暫定。
(function () {
  const R = (window.RPG = window.RPG || {});
  const MODS = {
    scatter: { item: "modScatter", name: "散射機槍", slot: "main", from: "孿神星", desc: "普攻改成扇形散射的子彈（每顆傷害稍微降低）" },
    charge: { item: "modCharge", name: "充能加農砲", slot: "main", from: "孿神星", desc: "按住 Z 蓄力、放開發射一顆大砲彈（傷害大幅提高；不按就不會開火）" },
    field: { item: "modField", name: "力場產生儀", slot: "sub", from: "孿神星", desc: "每 50 秒生出一個力場，抵擋一次傷害" },
    missile: { item: "modMissile", name: "飛彈裝載箱", slot: "sub", from: "托密爾號", desc: "每 30 秒自動發射一輪追蹤飛彈" },
    laser: { item: "modLaser", name: "雷射艦炮", slot: "sub", from: "托密爾號", desc: "每 30 秒自動往機頭方向發射雷射" },
    engine: { item: "modEngine", name: "超加速引擎", slot: "sub", from: "托密爾號", desc: "使用駕駛員技能後，敵機的子彈變慢一段時間" },
  };
  const MAXLV = 3;
  const upCost = (lv) => (lv === 1 ? 8 : 16);            // 升到下一級要的像素碎片
  // 各等級的數值（暫定）
  const V = {
    scatter: (lv) => ({ n: 5, spread: 0.42, dmg: [0.55, 0.65, 0.75][lv - 1], every: 0.16 }),
    charge: (lv) => ({ full: 1.1, min: 3, max: [12, 14, 17][lv - 1] }),
    field: (lv) => ({ every: [50, 44, 38][lv - 1] }),
    missile: (lv) => ({ every: [30, 26, 22][lv - 1], n: [4, 5, 6][lv - 1], dmg: 3 }),
    laser: (lv) => ({ every: [30, 26, 22][lv - 1], dur: 1.2, dps: [8, 10, 12][lv - 1], len: 900, w: 16 }),
    engine: (lv) => ({ dur: [6, 8, 10][lv - 1], mul: 0.45, cd: 30 }),
  };

  // 裝備狀態：{ main: "twin"|"scatter"|"charge", on: { field, missile, laser, engine }, lv: { id: 1~3 } }
  const blank = () => ({ main: "twin", on: {}, lv: {} });
  // owned(id)：有沒有撿到這個零件
  function loadout(st, owned) {
    st = st || blank();
    const L = { main: "twin", lv: {} };
    if (st.main !== "twin" && MODS[st.main] && owned(st.main)) L.main = st.main;
    for (const id of Object.keys(MODS)) { L.lv[id] = st.lv?.[id] || 1; if (MODS[id].slot === "sub") L[id] = !!(st.on?.[id] && owned(id)); }
    return L;
  }

  // ---- 飛行中的改裝零件 ----
  //   io.player() → { x, y, a }（a＝機頭方向）
  //   io.targets() → [{ x, y, r, hit(n) }]
  //   io.shot(x, y, vx, vy, dmg, big)：射出一顆我方子彈
  function rig(L, io) {
    const T = { field: 0, missile: 6, laser: 10 };
    const S = { shield: false, missiles: [], laser: 0, laserA: 0, laserTick: 0, slow: 0, engCd: 0, charge: 0, hold: false, fireT: 0 };
    const near = (x, y) => { let b = null, bd = 1e9; for (const t of io.targets()) { const d = Math.hypot(t.x - x, t.y - y); if (d < bd) { bd = d; b = t; } } return b; };
    const api = {
      L, S,
      // 主砲：回傳 true＝已經處理（不要用原本的雙管）
      fire(dt) {
        const P = io.player(), c = Math.cos(P.a), s = Math.sin(P.a);
        if (L.main === "scatter") {
          const v = V.scatter(L.lv.scatter);
          if ((S.fireT -= dt) <= 0) { S.fireT = v.every; for (let i = 0; i < v.n; i++) { const a = P.a + (i / (v.n - 1) - 0.5) * 2 * v.spread; io.shot(P.x + c * 14, P.y + s * 14, Math.cos(a) * 640, Math.sin(a) * 640, v.dmg); } }
          return true;
        }
        if (L.main === "charge") {
          const v = V.charge(L.lv.charge);
          if (S.hold) S.charge = Math.min(v.full, S.charge + dt);
          else if (S.charge > 0.08) { const k = S.charge / v.full; io.shot(P.x + c * 16, P.y + s * 16, c * 560, s * 560, v.min + (v.max - v.min) * k, 6 + 10 * k); S.charge = 0; }
          else S.charge = 0;
          return true;
        }
        return false;
      },
      step(dt) {
        const P = io.player();
        if (S.slow > 0) S.slow -= dt;
        if (S.engCd > 0) S.engCd -= dt;
        if (L.field && !S.shield && (T.field += dt) >= V.field(L.lv.field).every) { T.field = 0; S.shield = true; }
        if (L.missile && (T.missile += dt) >= V.missile(L.lv.missile).every) {
          T.missile = 0; const v = V.missile(L.lv.missile);
          for (let i = 0; i < v.n; i++) { const a = P.a + Math.PI + (i / Math.max(1, v.n - 1) - 0.5) * 2.4; S.missiles.push({ x: P.x, y: P.y, vx: Math.cos(a) * 220, vy: Math.sin(a) * 220, life: 3.5, dmg: v.dmg }); }
        }
        if (L.laser && (T.laser += dt) >= V.laser(L.lv.laser).every) { T.laser = 0; S.laser = V.laser(L.lv.laser).dur; }
        for (const m of S.missiles) {
          m.life -= dt; const t = near(m.x, m.y);
          if (t) { const a = Math.atan2(t.y - m.y, t.x - m.x); m.vx += Math.cos(a) * 1400 * dt; m.vy += Math.sin(a) * 1400 * dt; }
          const sp = Math.hypot(m.vx, m.vy), mx = 520; if (sp > mx) { m.vx *= mx / sp; m.vy *= mx / sp; }
          m.x += m.vx * dt; m.y += m.vy * dt;
          if (t && Math.hypot(t.x - m.x, t.y - m.y) < t.r + 8) { t.hit(m.dmg); m.life = 0; }
        }
        S.missiles = S.missiles.filter((m) => m.life > 0);
        if (S.laser > 0) {
          S.laser -= dt; S.laserA = P.a;
          if ((S.laserTick -= dt) <= 0) {
            S.laserTick = 0.1; const v = V.laser(L.lv.laser), c = Math.cos(P.a), s = Math.sin(P.a);
            for (const t of io.targets()) { const dx = t.x - P.x, dy = t.y - P.y, along = dx * c + dy * s, perp = Math.abs(-dx * s + dy * c); if (along > 0 && along < v.len && perp < t.r + v.w) t.hit(v.dps * 0.1); }
          }
        }
      },
      // 受到攻擊：力場擋下就回傳 true
      absorb() { if (!S.shield) return false; S.shield = false; T.field = 0; return true; },
      // 駕駛員技能用了：超加速引擎讓敵彈變慢
      pilot() { if (!L.engine || S.engCd > 0) return false; const v = V.engine(L.lv.engine); S.slow = v.dur; S.engCd = v.cd; return true; },
      bulletMul() { return S.slow > 0 ? V.engine(L.lv.engine).mul : 1; },
      draw(g, now) {
        const P = io.player();
        if (S.shield) { g.strokeStyle = `rgba(120,220,255,${0.6 + 0.3 * Math.sin(now / 160)})`; g.lineWidth = 3; g.beginPath(); g.arc(P.x, P.y, 26, 0, Math.PI * 2); g.stroke(); }
        if (L.main === "charge" && S.charge > 0) { const k = S.charge / V.charge(L.lv.charge).full; g.fillStyle = `rgba(255,${200 - 120 * k},80,.8)`; g.beginPath(); g.arc(P.x + Math.cos(P.a) * 22, P.y + Math.sin(P.a) * 22, 4 + 10 * k, 0, Math.PI * 2); g.fill(); }
        for (const m of S.missiles) { g.fillStyle = "#ffb84a"; g.beginPath(); g.arc(m.x, m.y, 5, 0, Math.PI * 2); g.fill(); g.fillStyle = "rgba(255,120,60,.5)"; g.beginPath(); g.arc(m.x - m.vx * 0.02, m.y - m.vy * 0.02, 4, 0, Math.PI * 2); g.fill(); }
        if (S.laser > 0) { const v = V.laser(L.lv.laser), c = Math.cos(S.laserA), s = Math.sin(S.laserA); g.save(); g.lineCap = "round"; g.strokeStyle = "rgba(255,60,120,.45)"; g.lineWidth = v.w * 2.4; g.beginPath(); g.moveTo(P.x, P.y); g.lineTo(P.x + c * v.len, P.y + s * v.len); g.stroke(); g.strokeStyle = "#fff"; g.lineWidth = 5; g.stroke(); g.restore(); }
        if (S.slow > 0) { g.strokeStyle = "rgba(160,255,200,.35)"; g.lineWidth = 2; g.setLineDash([4, 8]); g.beginPath(); g.arc(P.x, P.y, 60 + (now / 20) % 40, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); }
      },
      // 側欄的說明
      hud() {
        const a = [];
        if (L.main !== "twin") a.push(MODS[L.main].name + (L.main === "charge" ? "（按住 Z 蓄力）" : ""));
        if (L.field) a.push(`力場 ${S.shield ? "●" : `${Math.ceil(V.field(L.lv.field).every - T.field)}s`}`);
        if (L.missile) a.push(`飛彈 ${Math.ceil(V.missile(L.lv.missile).every - T.missile)}s`);
        if (L.laser) a.push(`雷射 ${S.laser > 0 ? "發射中" : `${Math.ceil(V.laser(L.lv.laser).every - T.laser)}s`}`);
        if (L.engine) a.push(`超加速 ${S.slow > 0 ? "作用中" : S.engCd > 0 ? `${Math.ceil(S.engCd)}s` : "就緒"}`);
        return a.length ? `<div style="color:#ffd84a;margin-top:6px">改裝：<br>${a.join("<br>")}</div>` : "";
      },
    };
    return api;
  }
  R.KnHangar = { MODS, MAXLV, upCost, V, blank, loadout, rig };
})();
