/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/sw-tech.js": "20261206180851" });
// #SW00003 索德綜合學院：三間分校的特色技巧（使用者 11/26：特色技巧固定是「讓移動有特殊效果」）
//   崙山的輕功、紅蓮流的居合、埃里托德的決鬥禮。在各校上完課（SW00003-04／05／06）就學會，存在 trip.qdata.sw.tech。
//   只在索德綜合學院的戰鬥裡有效（js/battle-ui.js 開戰時 attach）。數值都是暫定。
//   居合的斬擊是沿著「實際走過的路線」：用 battle.js 的 clipLine（dash 直線位移）切到掩體為止，不會穿牆砍人。
(function () {
  const R = (window.RPG = window.RPG || {});
  const LIST = {
    qinggong: { name: "輕功", school: "崙山", desc: "每回合第一次移動不花行動點；移動範圍 ×1.3；在學院裡走路也變快" },
    iai: { name: "居合", school: "紅蓮流", desc: "每回合一次：移動時，路線經過的敵人會被拔刀斬到（被掩體擋住的那一段不算）" },
    duel: { name: "決鬥禮", school: "埃里托德", desc: "移動停在敵人旁邊＝向它丟下手套：對它的傷害 ×1.25、其他敵人對你的傷害 ×0.8" },
  };
  const V = {
    qinggong: { radius: 1.3, walk: 1.15 },
    iai: { base: 14, reach: 26 },          // reach：路線兩側多寬算砍到（再加上敵人的半徑）
    duel: { out: 1.25, in: 0.8, gap: 34 },   // gap：離敵人多近算「停在旁邊」
  };
  const learned = (trip) => (trip?.qdata?.sw?.tech) || {};
  const any = (T) => !!T && Object.keys(LIST).some((k) => T[k]);
  function segDist(px, py, a, b) { const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - a.x) * dx + (py - a.y) * dy) / L)); return Math.hypot(px - a.x - dx * t, py - a.y - dy * t); }
  const foes = (B) => B.enemies().filter((e) => e.alive && !e.part && !e.def.host && !e.state?.dived);

  // 移動之後（在 battle.js 的 _move 裡、敵人反應之前）
  function afterMove(B, from) {
    const T = B.swTech, p = B.player;
    if (T.iai && B._swIaiRound !== B.round) {
      const end = B.clipLine(from, { x: p.x, y: p.y }, "dash");
      const hits = foes(B).filter((e) => segDist(e.x, e.y, from, end) <= (e.r || 24) + V.iai.reach);
      if (hits.length) {
        B._swIaiRound = B.round;
        B._swFx = { t: performance.now(), a: { x: from.x, y: from.y }, b: { x: end.x, y: end.y } };
        B.say(`居合：拔刀的一瞬間，${hits.map((e) => e.name).join("、")}被砍中了`);
        for (const e of hits) if (e.alive) B.damage(p, e, V.iai.base, 1, "（居合）");
      }
    }
    if (T.duel) {
      let best = null, bd = 1e9;
      for (const e of foes(B)) { const d = Math.hypot(e.x - p.x, e.y - p.y) - (e.r || 24) - (p.r || B.cfg.body); if (d <= V.duel.gap && d < bd) { bd = d; best = e; } }
      if (best && best !== B._swDuel) { B._swDuel = best; B.say(`決鬥禮：你向${best.name}丟下了手套——指名決鬥！`); }
    }
  }

  function attach(B, T) {
    if (!any(T)) return false;
    B.swTech = T;
    const P = Object.getPrototypeOf(B);
    // 輕功：這回合還沒移動過＝這一步免費
    B.swFreeMove = () => !!T.qinggong && B._swFreeRound !== B.round && !B.freeAP;
    if (T.qinggong) B.moveRadius = function (u) { const r = P.moveRadius.call(this, u); return u === this.player ? r * V.qinggong.radius : r; };
    B._move = function (u, x, y, cost) {
      const from = { x: u.x, y: u.y };
      P._move.call(this, u, x, y, cost);
      if (u === this.player && this._swMoving) afterMove(this, from);
    };
    B.move = function (x, y) {
      const free = this.swFreeMove();
      if (free) this.freeAP = true;
      this._swMoving = true;
      try { P.move.call(this, x, y); if (free) this._swFreeRound = this.round; }
      finally { this._swMoving = false; if (free) this.freeAP = false; }
    };
    if (T.duel) B.damage = function (src, dst, base, mult = 1, note = "") {
      const d = this._swDuel;
      if (d && d.alive) {
        if (src === this.player && dst === d) { mult *= V.duel.out; note += "（決鬥）"; }
        else if (dst === this.player && src && src.team !== "player" && src !== d) { mult *= V.duel.in; note += "（決鬥禮）"; }
      }
      return P.damage.call(this, src, dst, base, mult, note);
    };
    B.say(`索德綜合學院的技巧：${Object.keys(LIST).filter((k) => T[k]).map((k) => LIST[k].name).join("、")}`);
    return true;
  }

  // 戰鬥畫面：決鬥對象頭上的手套、居合的刀光、輕功還沒用掉的提示
  function draw(ctx, now, B, h) {
    const p = h.pos(B.player);
    const d = B._swDuel;
    if (d?.alive) {
      const q = h.pos(d), r = (d.r || 24) + 12;
      h.circle(q.x, q.y, r, "#c8a028", null, 3, [6, 4]);
      ctx.fillStyle = "#f4e6c0"; ctx.strokeStyle = "#7a5a1a"; ctx.lineWidth = 2;                   // 白手套（方塊＋三根指頭）
      const gx = q.x, gy = q.y - r - 16 + Math.sin(now / 300) * 2;
      ctx.beginPath(); ctx.roundRect(gx - 8, gy - 4, 16, 12, 3); ctx.fill(); ctx.stroke();
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.roundRect(gx + i * 5 - 2, gy - 11, 4, 8, 2); ctx.fill(); ctx.stroke(); }
      h.line(p.x, p.y, q.x, q.y, "rgba(200,160,40,.25)", 2, [3, 7]);
    }
    const f = B._swFx;
    if (f) {
      const k = (now - f.t) / 380;
      if (k >= 1) B._swFx = null;
      else { ctx.save(); ctx.lineCap = "round"; ctx.strokeStyle = `rgba(255,255,255,${1 - k})`; ctx.lineWidth = 10 * (1 - k) + 2; ctx.beginPath(); ctx.moveTo(f.a.x, f.a.y); ctx.lineTo(f.b.x, f.b.y); ctx.stroke(); ctx.strokeStyle = `rgba(200,40,60,${0.7 * (1 - k)})`; ctx.lineWidth = 2; ctx.stroke(); ctx.restore(); }
    }
    if (B.swFreeMove?.() && B.current === B.player) h.label("輕功", p.x, p.y + (B.player.r || 26) + 30, "#3a8a5a", 12);
  }

  R.SwTech = { LIST, V, learned, any, attach, draw, segDist };
})();
