/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/ah00999.js": "20261231093811" });
// #AH00999 勇者之後（S 級；「劍與魔法的異世界」風格；使用者 12/27）
//   前置：一小張地圖——村口 → 被他的魔法弄壞的村子（點了有說明）→ 北邊山丘上的轉生勇者・悠久神藏
//   Boss 戰：等使用者的設計（特效很多）；目前點他只會說話
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  R.WorldHooks.AH00999 = function (api) {
    const { MAP, trip, toast, dist, text } = api;
    const ctx = api.ctx(), IS = R.Isekai, D = R.Data.get("npc.ah00999.hero") || {};
    trip.qdata = trip.qdata || {};
    const q = (trip.qdata.ah = trip.qdata.ah || { won: false, seen: [] });
    const run = api.run, LB = run.lastBattle;
    if (LB && LB.room === "isField" && LB.variant === "kamikura" && LB.at > (q.lastAt || 0)) {
      q.lastAt = LB.at;
      if (LB.result === "win" && !q.won) { q.won = true; api.save(); setTimeout(() => api.dlg("勇者之後", { name: "轉生勇者・悠久神藏", face: "勇", color: "#c8a02a" }, (D.lose || []).map((l) => api.esc(l)).join("<br>"), "", "", true), 700); }
    }
    const spots = [
      { id: "crater", x: MAP.crater.x, y: MAP.crater.y, r: MAP.crater.r, name: "大坑" },
      { id: "ice", x: MAP.ice.x + MAP.ice.w / 2, y: MAP.ice.y + MAP.ice.h / 2, r: 160, name: "凍住的麥田" },
      { id: "split", x: MAP.split.x, y: MAP.split.y - 160, r: 120, name: "被劈開的小山" },
      { id: "statue", x: MAP.statue.x, y: MAP.statue.y - 40, r: 60, name: "金色的雕像" },
    ];
    const SP = D.spots || {};
    function click(p) {
      const H0 = MAP.npcs.find((n) => n.id === "hero");
      if (dist(p.x, p.y, H0.x, H0.y) < 50) {
        api.goTo({ x: H0.x, y: H0.y + 80 }, { type: "hook", reach: 60, fn: () => {
          if (q.won) { api.dlg("勇者之後", { name: H0.name, face: "勇", color: "#c8a02a" }, (D.after || []).map((l) => api.esc(l)).join("<br>"), "", "", true); return; }
          const L = D.meet || [];
          api.dlg("勇者之後", { name: H0.name, face: "勇", color: "#c8a02a" }, L.map((l) => api.esc(l)).join("<br>"), `<button type="button" class="primary" data-act="ahFight">開戰</button><button type="button" class="ghost" data-close>先不要</button>`, "", true);
        } });
        return true;
      }
      for (const s of spots) if (dist(p.x, p.y, s.x, s.y) < s.r) {
        api.goTo({ x: s.x, y: s.y + Math.min(80, s.r) }, { type: "hook", reach: s.r + 20, fn: () => { if (!q.seen.includes(s.id)) { q.seen.push(s.id); api.save(); } api.dlg("勇者之後", { name: s.name, face: "？", color: "#7a6a5a" }, api.esc(SP[s.id] || ""), "", "", true); } });
        return true;
      }
      return false;
    }
    function drawFloor(now, x0, y0) {
      IS.ground(ctx, "grass", x0, y0, 1280, 720, now);
      IS.ground(ctx, "path", 840, 300, 120, 1200, now);
      // 大坑（隕石魔法）
      const C = MAP.crater; const g = ctx.createRadialGradient(C.x, C.y, 10, C.x, C.y, C.r); g.addColorStop(0, "#2a1a12"); g.addColorStop(0.7, "#5a3a22"); g.addColorStop(1, "rgba(90,58,34,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(C.x, C.y, C.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = `rgba(255,140,40,${0.5 + 0.3 * Math.sin(now / 300)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(C.x, C.y, C.r * 0.55, 0, Math.PI * 2); ctx.stroke();
      // 凍住的麥田
      const I = MAP.ice; ctx.fillStyle = "#cfeaf6"; ctx.fillRect(I.x, I.y, I.w, I.h); ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2;
      for (let x = I.x + 20; x < I.x + I.w; x += 36) for (let y = I.y + 20; y < I.y + I.h; y += 40) { ctx.beginPath(); ctx.moveTo(x, y + 14); ctx.lineTo(x + 3, y - 10); ctx.stroke(); }
      for (let k = 0; k < 6; k++) IS.crystal(ctx, I.x + 40 + k * 60, I.y + 40 + (k % 2) * 160, "#9ad8f8", now, 1.3);
      // 被劈開的小山＋山丘
      const S = MAP.split; ctx.fillStyle = "#8a7a5a"; ctx.beginPath(); ctx.moveTo(S.x - 280, S.y - 40); ctx.lineTo(S.x - 170, S.y - 300); ctx.lineTo(S.x - 60, S.y - 40); ctx.fill(); ctx.beginPath(); ctx.moveTo(S.x + 60, S.y - 40); ctx.lineTo(S.x + 170, S.y - 300); ctx.lineTo(S.x + 280, S.y - 40); ctx.fill();
      ctx.strokeStyle = "rgba(255,240,170,.7)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(S.x - 60, S.y - 280); ctx.lineTo(S.x + 60, S.y - 40); ctx.stroke();
      const Hl = MAP.hill; ctx.fillStyle = "#9ab86a"; ctx.beginPath(); ctx.ellipse(Hl.x, Hl.y, Hl.r, Hl.r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
      // 他身邊一直轉的魔法陣（亂放的）
      for (let k = 0; k < 5; k++) { const a = now / 1200 + k * 1.26; IS.circle(ctx, Hl.x + Math.cos(a) * 120, Hl.y + Math.sin(a) * 50, 26, ["#f2c040", "#e84a4a", "#4a9af2", "#9a4af2", "#4af29a"][k], now); }
      for (const h of MAP.houses) { IS.house(ctx, h.x, h.y, h.w, h.h, h.roof); if (h.broken) { ctx.fillStyle = "#2a1a12"; ctx.beginPath(); ctx.moveTo(h.x + h.w * 0.55, h.y); ctx.lineTo(h.x + h.w, h.y); ctx.lineTo(h.x + h.w, h.y + h.h * 0.6); ctx.closePath(); ctx.fill(); IS.rock(ctx, h.x + h.w + 20, h.y + h.h - 10, 0.8); } }
      // 金色雕像
      const St = MAP.statue; ctx.fillStyle = "#8a8478"; ctx.fillRect(St.x - 40, St.y - 10, 80, 30); IS.person(ctx, St.x, St.y - 40, "sword", "#e8c040", "勇", 30);
      ctx.strokeStyle = `rgba(255,230,120,${0.4 + 0.3 * Math.sin(now / 200)})`; ctx.lineWidth = 2; for (let k = 0; k < 8; k++) { const a = k * 0.785 + now / 900; ctx.beginPath(); ctx.moveTo(St.x + Math.cos(a) * 46, St.y - 40 + Math.sin(a) * 46); ctx.lineTo(St.x + Math.cos(a) * 60, St.y - 40 + Math.sin(a) * 60); ctx.stroke(); }
      for (const s of spots) text(s.name, s.x, s.y + (s.id === "statue" ? 70 : s.r * 0.6), "#3a2a1a", 12, 900);
    }
    function draw(now) {
      for (const n of MAP.npcs) {
        if (n.id === "hero") { const bob = Math.sin(now / 250) * 4; ctx.save(); ctx.translate(0, bob); IS.person(ctx, n.x, n.y, "sword", n.color, "勇", 30); ctx.restore(); ctx.fillStyle = `rgba(255,240,160,${0.25 + 0.2 * Math.sin(now / 180)})`; ctx.beginPath(); ctx.arc(n.x, n.y + bob, 46, 0, Math.PI * 2); ctx.fill(); }
        else if (n.job) IS.person(ctx, n.x, n.y, n.job, n.color, n.face || n.name[0]);
      }
    }
    function mini(dot) { const H0 = MAP.npcs.find((n) => n.id === "hero"); dot(H0.x, H0.y, 5, "#f2c040"); }
    function act(a) { if (a !== "ahFight") return false; api.closePanel(); api.ambushBattle("kamikura"); return true; }
    return { click, act, draw, drawFloor, mini, _api: api };
  };
})();
