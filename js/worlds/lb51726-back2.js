/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/lb51726-back2.js": "20261225220746" });
// #LB51726 洛比遊戲秀：潛行的共用零件（R.LbStealth）＋第二關的後台（back2）（使用者 11/29）
//   R.LbStealth(api, K, BK)：聲音（聲波）、格子路徑（BFS）、視線、躡手躡腳／跑、需要時間的動作、蓋德、小叮。之後的後台（back3）和躲貓貓都用這一份。
//   back2＝托萊軌道上方的吊桿區：窄窄的貓道，底下看得到軌道、吊著的道具箱。從中場休息室的 STAFF ONLY 門進來（可以不來）。
//     掉落障礙物的裝置（剪斷吊索）：破壞越多，第二關逃跑時軌道上的障礙越少（Q.sab）。
//     小叮（使用者的設計）：鈴鐺頭、一綠一藍的眼睛、五節黃色的身體、細細的腳。沒有攻擊力，走得很慢很小心；**看到人就搖鈴鐺呼喚蓋德**。
//     蓋德：從特殊通道（地上的圓蓋子）出來；看不見、靠聲音；聽到鈴聲會爬過去；碰到＝jumpscare。
//   數值暫定。
(function () {
  const R = (window.RPG = window.RPG || {});
  const rng = (i) => { const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };

  // ================= 潛行的共用零件 =================
  R.LbStealth = function (api, K, BK) {
    const { MAP, me, text, dist } = api;
    const ctx = api.ctx();
    const now0 = () => performance.now();
    const E = { rings: [], listeners: [], act: null };
    // ---- 跑步（Shift／按鈕）；預設躡手躡腳 ----
    let shift = false, runLock = false;
    E.running = () => shift || runLock;
    window.addEventListener("keydown", (e) => { if (e.key === "Shift") shift = true; if (e.code === "Space" && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || "")) { me.target = null; e.preventDefault(); } });
    window.addEventListener("keyup", (e) => { if (e.key === "Shift") shift = false; });
    window.addEventListener("blur", () => { shift = false; });
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "lb-sneak"; btn.textContent = "用跑的：關（Shift）";
    btn.addEventListener("click", () => { runLock = !runLock; btn.textContent = `用跑的：${runLock ? "開" : "關"}（Shift）`; btn.classList.toggle("on", runLock); });
    document.body.appendChild(btn);
    E.speed = () => (E.running() ? 1 : 0.55);
    // ---- 聲音 ----
    E.noise = (x, y, r) => { E.rings.push({ x, y, r, t: now0() }); for (const l of E.listeners) l.hear(x, y, r); };
    let stepT = 0, lastX = me.x, lastY = me.y;
    E.steps = (dt, mul = 1) => {
      const moved = dist(me.x, me.y, lastX, lastY); lastX = me.x; lastY = me.y;
      if (moved < 0.5 || (stepT -= dt) > 0) return;
      stepT = E.running() ? 0.3 : 0.55;
      E.noise(me.x, me.y, (E.running() ? 320 : 60) * mul);
    };
    // ---- 格子路徑 ----
    const CS = 30, GW = Math.ceil(MAP.w / CS), GH = Math.ceil(MAP.h / CS);
    let grid = null;
    E.resetGrid = () => { grid = null; };
    function buildGrid() { grid = new Uint8Array(GW * GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) grid[j * GW + i] = api.blocked(i * CS + CS / 2, j * CS + CS / 2, 10) ? 0 : 1; }
    E.path = (ax, ay, bx, by) => {
      if (!grid) buildGrid();
      const cl = (v, n) => Math.max(0, Math.min(n - 1, v));
      const s = [cl(Math.floor(ax / CS), GW), cl(Math.floor(ay / CS), GH)], t = [cl(Math.floor(bx / CS), GW), cl(Math.floor(by / CS), GH)];
      const id = (i, j) => j * GW + i, prev = new Int32Array(GW * GH).fill(-1), q = [id(...s)]; prev[id(...s)] = id(...s);
      let found = false, best = id(...s), bd = 1e9;
      for (let h = 0; h < q.length; h++) {
        const c = q[h], ci = c % GW, cj = (c / GW) | 0;
        const dd = Math.abs(ci - t[0]) + Math.abs(cj - t[1]); if (dd < bd) { bd = dd; best = c; }
        if (dd === 0) { found = true; break; }
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = ci + di, nj = cj + dj; if (ni < 0 || nj < 0 || ni >= GW || nj >= GH) continue; const n = id(ni, nj); if (!grid[n] || prev[n] >= 0) continue; prev[n] = c; q.push(n); }
      }
      const out = []; let c = found ? id(...t) : best;   // 走不到就走到最近的地方
      while (c !== id(...s)) { out.push({ x: (c % GW) * CS + CS / 2, y: ((c / GW) | 0) * CS + CS / 2 }); c = prev[c]; }
      return out.reverse().filter((_, i, a) => i % 2 === 1 || i === a.length - 1);
    };
    E.los = (ax, ay, bx, by) => { const d = dist(ax, ay, bx, by), n = Math.ceil(d / 18); for (let i = 1; i < n; i++) { const k = i / n; if (api.blocked(ax + (bx - ax) * k, ay + (by - ay) * k, 3)) return false; } return true; };
    E.canSee = (x, y, fx, fy, range, half) => {
      const dx = me.x - x, dy = me.y - y, d = Math.hypot(dx, dy);
      if (d > range) return false;
      const ang = Math.acos(Math.max(-1, Math.min(1, (dx * fx + dy * fy) / (d || 1))));
      if (d > 70 && ang > half) return false;
      return E.los(x, y, me.x, me.y);
    };
    // ---- 需要時間的動作 ----
    E.doAct = (label, dur, loud, done) => { me.target = null; E.act = { t: 0, dur, label, done }; if (loud) E.noise(me.x, me.y, loud); };
    E.tickAct = (dt) => { if (!E.act) return false; me.target = null; E.act.t += dt; if (E.act.t >= E.act.dur) { const d = E.act.done; E.act = null; d(); } return true; };
    // ---- 畫：聲波、黑暗、心跳、動作進度 ----
    E.drawOver = (now, threatD, darkR = 560) => {
      for (let i = E.rings.length - 1; i >= 0; i--) { const r = E.rings[i], k = Math.max(0, (now - r.t) / 700); if (k > 1) { E.rings.splice(i, 1); continue; } if (r.r > 1500) continue; ctx.strokeStyle = `rgba(255,255,255,${0.35 * (1 - k)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r.x, r.y, r.r * k, 0, Math.PI * 2); ctx.stroke(); }
      const c = K.camC();
      ctx.save(); const g = ctx.createRadialGradient(me.x, me.y, darkR * 0.35, me.x, me.y, darkR); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.62)"); ctx.fillStyle = g; ctx.fillRect(c.x - 660, c.y - 380, 1320, 760); ctx.restore();
      if (threatD < 460) { const beat = Math.pow(Math.max(0, Math.sin(now / (threatD < 230 ? 160 : 260))), 6), a = (1 - threatD / 460) * 0.45 * beat; const v = ctx.createRadialGradient(c.x, c.y, 260, c.x, c.y, 760); v.addColorStop(0, "rgba(160,0,20,0)"); v.addColorStop(1, `rgba(160,0,20,${a})`); ctx.fillStyle = v; ctx.fillRect(c.x - 640, c.y - 360, 1280, 720); }
      if (E.act) { const k = E.act.t / E.act.dur; ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(me.x - 50, me.y - 64, 100, 12); ctx.fillStyle = "#ffd84a"; ctx.fillRect(me.x - 48, me.y - 62, 96 * k, 8); text(E.act.label, me.x, me.y - 74, "#ffd84a", 12, 900); }
      text(E.running() ? "用跑的（很大聲）" : "躡手躡腳", me.x, me.y + 32, E.running() ? "#ff8a8a" : "#8ad4f0", 11, 900);
    };

    // ================= 蓋德 =================
    //   o：{ key（存檔用）, x, y, patrol:[[x,y]…], hidden（還在通道裡）, mul（速度倍率）, lost（失去方向：聽到的位置會偏掉）}
    E.gaard = function (o) {
      const Q = K.Q, save = api.save;
      const st = (Q[o.key] = Q[o.key] || { x: o.x, y: o.y, wi: 0, out: !o.hidden });
      const P = o.patrol.map(([x, y]) => ({ x, y }));
      const G = { x: st.x, y: st.y, wi: st.wi || 0, st: "patrol", path: null, tgt: null, wait: 0, trail: [], heardAt: 0, laughT: 2, fx: 1, fy: 0, out: st.out, mul: o.mul || 1, lost: !!o.lost, laugh: 0 };
      if (G.out && dist(G.x, G.y, me.x, me.y) < 480) { let far = 0; P.forEach((p, i) => { if (dist(p.x, p.y, me.x, me.y) > dist(P[far].x, P[far].y, me.x, me.y)) far = i; }); G.x = P[far].x; G.y = P[far].y; G.wi = far; }
      for (let i = 0; i < 40; i++) G.trail.push({ x: G.x, y: G.y });
      const grace = now0() + 1500;
      G.hear = (x, y, r) => {
        if (!G.out || dist(x, y, G.x, G.y) > r) return;
        if (G.lost) { x += (Math.random() - 0.5) * 520; y += (Math.random() - 0.5) * 520; }   // 失去方向：聽到的位置會偏掉
        G.st = "hunt"; G.tgt = { x, y }; G.path = E.path(G.x, G.y, x, y); G.wait = 0; G.heardAt = now0();
      };
      E.listeners.push(G);
      G.emerge = (x, y) => { G.out = true; G.x = x; G.y = y; G.trail = Array.from({ length: 40 }, () => ({ x, y })); st.out = true; save(); };
      G.segs = () => [G.trail[0], G.trail[13], G.trail[26]];
      G.update = (dt) => {
        if (!G.out) return;
        const sp = (G.st === "hunt" ? 140 : G.st === "search" ? 40 : 72) * G.mul;
        let tgt = null;
        if (G.st === "patrol") {
          if (!G.path || !G.path.length) { G.wi = (G.wi + 1) % P.length; G.path = E.path(G.x, G.y, P[G.wi].x, P[G.wi].y); }
          tgt = G.path[0];
        } else if (G.st === "hunt") { tgt = G.path && G.path[0]; if (!tgt) { G.st = "search"; G.wait = 2.6; } }
        else if (G.st === "search") {
          G.wait -= dt; tgt = { x: G.tgt.x + Math.cos(now0() / 300) * 40, y: G.tgt.y + Math.sin(now0() / 260) * 40 };
          if (G.wait <= 0) { G.st = "patrol"; let b = 0; P.forEach((p, i) => { if (dist(p.x, p.y, G.x, G.y) < dist(P[b].x, P[b].y, G.x, G.y)) b = i; }); G.wi = b; G.path = E.path(G.x, G.y, P[b].x, P[b].y); }
        }
        if (tgt) { const dx = tgt.x - G.x, dy = tgt.y - G.y, d = Math.hypot(dx, dy); if (d < 6) { if (G.path?.length && G.st !== "search") G.path.shift(); } else { G.x += (dx / d) * Math.min(d, sp * dt); G.y += (dy / d) * Math.min(d, sp * dt); G.fx = dx / d; G.fy = dy / d; } }
        if (dist(G.trail[0].x, G.trail[0].y, G.x, G.y) > 3) { G.trail.unshift({ x: G.x, y: G.y }); G.trail.length = 40; }
        st.x = G.x; st.y = G.y; st.wi = G.wi;
        if (!o.silent && (G.laughT -= dt) <= 0) { G.laughT = 3 + Math.random() * 3; G.laugh = now0(); if (dist(G.x, G.y, me.x, me.y) < 700) api.sfx("sounds/slime-move.mp3"); }
        // o.sight：看得見（第四關的後台：自己巡邏的洛比）；o.die：[jumpscare 的種類, 說明]
        if (o.sight && !K.over && now0() > grace && E.canSee(G.x, G.y, G.fx, G.fy, o.sight, 0.75)) { if (G.st !== "hunt" || now0() - G.heardAt > 500) { if (G.st !== "hunt") api.toast(o.seeMsg || "被看到了！"); G.hear(me.x, me.y, 1e9); } }
        if (now0() > grace && !K.over) for (const s of G.segs()) if (dist(s.x, s.y, me.x, me.y) < (o.reach || 40)) { K.die(o.die?.[0] || "gaard", o.die?.[1] || "你沒有聽到牠爬過來的聲音。三張咧開的嘴，一起笑了。"); return; }
      };
      function face(x, y, r, now, k, hunting) {
        ctx.fillStyle = "#1a9ae0"; ctx.strokeStyle = "#8ad4f0"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        R.LbScribble?.(ctx, x, y - r * 0.4, r, now / 1000, hunting ? 1.5 : 0.4);
        const open = hunting ? 0.42 : 0.3 + Math.sin(now / 160 + k) * 0.05;
        ctx.fillStyle = "#0a0a0a"; ctx.beginPath(); ctx.moveTo(x - r * 0.62, y + r * 0.02); ctx.quadraticCurveTo(x, y + r * (0.2 + open * 1.6), x + r * 0.66, y - r * 0.02); ctx.quadraticCurveTo(x, y + r * 0.18, x - r * 0.62, y + r * 0.02); ctx.fill();
        ctx.fillStyle = "#fff"; for (let i = 0; i < 9; i++) { const t = i / 8, tx = x - r * 0.55 + t * r * 1.15; ctx.beginPath(); ctx.arc(tx, y + r * 0.08 + Math.sin(t * Math.PI) * r * 0.08, r * 0.055, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(tx, y + r * 0.02 + r * 0.5 * (0.2 + open * 1.6) * Math.sin(t * Math.PI) * 0.92, r * 0.05, 0, Math.PI * 2); ctx.fill(); }
      }
      G.draw = (now) => {
        if (!G.out) return;
        const hunting = G.st === "hunt", segs = G.segs();
        ctx.fillStyle = "rgba(0,0,0,.3)"; for (const s of segs) { ctx.beginPath(); ctx.ellipse(s.x, s.y + 26, 30, 9, 0, 0, Math.PI * 2); ctx.fill(); }
        for (let i = segs.length - 1; i >= 0; i--) { const s = segs[i], wob = Math.sin(now / 140 + i * 1.3) * 3; face(s.x, s.y + wob, 30 - i * 1.5, now, i, hunting); }
        if (now - G.laugh < 1200) { const k = (now - G.laugh) / 1200; text("ㄏㄏㄏ", segs[0].x + 30, segs[0].y - 44 - k * 20, `rgba(140,212,240,${1 - k})`, 16, 900); }
        if (hunting && now - G.heardAt < 900) text("！", segs[0].x, segs[0].y - 50, "#ff6a6a", 26, 900);
      };
      return G;
    };

    // ================= 小叮 =================
    //   沒有攻擊力。走得很慢很小心（不發出聲音）；看到人就停下來搖鈴鐺（很大的聲音）呼喚蓋德。o.blind＝眼睛被摘掉了（之後的後台）
    E.ding = function (o) {
      const Q = K.Q, save = api.save;
      const st = (Q[o.key] = Q[o.key] || { x: o.x, y: o.y, wi: 0 });
      const P = o.patrol.map(([x, y]) => ({ x, y }));
      const D = { x: st.x, y: st.y, wi: st.wi || 0, path: null, fx: 1, fy: 0, trail: [], ring: 0, seen: 0, react: 0, blind: !!o.blind, ringT: 0, pause: 0 };
      if (dist(D.x, D.y, me.x, me.y) < 400) { let far = 0; P.forEach((p, i) => { if (dist(p.x, p.y, me.x, me.y) > dist(P[far].x, P[far].y, me.x, me.y)) far = i; }); D.x = P[far].x; D.y = P[far].y; D.wi = far; }
      for (let i = 0; i < 60; i++) D.trail.push({ x: D.x - i * 2, y: D.y });   // 身體一開始就排在後面
      const VR = 360, VA = 0.55;
      D.update = (dt) => {
        const t = now0();
        if (!D.blind && E.canSee(D.x, D.y, D.fx, D.fy, VR, VA)) { D.react += dt; if (D.react > 0.4) { if (!D.ring) api.toast("小叮看到你了——叮叮叮叮！"); D.ring = t + 2600; } }
        else D.react = Math.max(0, D.react - dt);
        const ringing = t < D.ring;
        if (ringing && t > D.ringT) { D.ringT = t + 700; E.noise(D.x, D.y, 2600); api.sfx("sounds/passion-bell.mp3"); }
        if (!ringing) {
          if ((D.pause -= dt) > 0) { const a = t / 700; D.fx = Math.cos(a); D.fy = Math.sin(a) * 0.6; }
          else {
            if (!D.path || !D.path.length) { D.wi = (D.wi + 1) % P.length; D.path = E.path(D.x, D.y, P[D.wi].x, P[D.wi].y); D.pause = 1.6; }
            const tg = D.path[0];
            if (tg) { const dx = tg.x - D.x, dy = tg.y - D.y, d = Math.hypot(dx, dy); if (d < 5) D.path.shift(); else { const sp = 42 * (o.slow || 1); D.x += (dx / d) * Math.min(d, sp * dt); D.y += (dy / d) * Math.min(d, sp * dt); D.fx = dx / d; D.fy = dy / d; } }
          }
        }
        if (dist(D.trail[0].x, D.trail[0].y, D.x, D.y) > 2) { D.trail.unshift({ x: D.x, y: D.y }); D.trail.length = 60; }
        st.x = D.x; st.y = D.y; st.wi = D.wi;
      };
      D.draw = (now) => drawDing(D, now);
      D.drawCone = () => { if (D.blind) return; const a0 = Math.atan2(D.fy, D.fx); ctx.fillStyle = now0() < D.ring ? "rgba(255,216,74,.16)" : D.react > 0 ? "rgba(255,200,80,.12)" : "rgba(255,230,120,.06)"; ctx.beginPath(); ctx.moveTo(D.x, D.y); ctx.arc(D.x, D.y, VR, a0 - VA, a0 + VA); ctx.closePath(); ctx.fill(); };
      return D;
    };
    // 小叮的樣子（使用者 11/29 的圖）：鈴鐺頭（黃色、橘色描邊）、一綠一藍的眼睛（紅血絲）、底下吊著鈴舌；五節黃色的身體（橘色的斑）、細細的腳（末端一顆球）
    function drawDing(D, now) {
      const ringing = now0() < D.ring;
      const segs = [12, 24, 36, 48, 58].map((i) => D.trail[Math.min(D.trail.length - 1, i)]);
      for (let i = segs.length - 1; i >= 0; i--) {
        const s = segs[i], nx = (segs[i - 1] || D).x - s.x, ny = (segs[i - 1] || D).y - s.y, a = Math.atan2(ny, nx);
        // 腳
        ctx.strokeStyle = "#f08a2a"; ctx.lineWidth = 2.5;
        for (const side of [-1, 1]) { const ph = Math.sin(now / 160 + i * 1.7 + side) * 4, lx = s.x + Math.cos(a + side * 1.57) * 30, ly = s.y + Math.sin(a + side * 1.57) * 30 + ph; ctx.beginPath(); ctx.moveTo(s.x + Math.cos(a + side * 1.57) * 14, s.y + Math.sin(a + side * 1.57) * 14); ctx.quadraticCurveTo((s.x + lx) / 2 + Math.cos(a) * 10, (s.y + ly) / 2 - 10, lx, ly); ctx.stroke(); ctx.fillStyle = "#f08a2a"; ctx.beginPath(); ctx.arc(lx, ly, 4, 0, Math.PI * 2); ctx.fill(); }
        ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(a);
        ctx.fillStyle = "#f8ec20"; ctx.strokeStyle = "#f08a2a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, 22, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#f8b82a"; ctx.beginPath(); ctx.ellipse(0, 0, 8, 10, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      // 頭：鈴鐺（搖的時候左右甩）
      const sw = ringing ? Math.sin(now / 45) * 0.5 : Math.sin(now / 600) * 0.06;
      ctx.save(); ctx.translate(D.x, D.y - 10); ctx.rotate(sw);
      ctx.fillStyle = "#f8ec20"; ctx.strokeStyle = "#f08a2a"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-10, -30); ctx.quadraticCurveTo(0, -36, 10, -30); ctx.lineTo(26, 10); ctx.lineTo(-26, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#f08a2a"; ctx.beginPath(); ctx.arc(0, -34, 5, 0, Math.PI * 2); ctx.fill();
      // 鈴舌
      const cl = ringing ? Math.sin(now / 45 + 1) * 10 : 0;
      ctx.strokeStyle = "#f08a2a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(cl * 0.6, 24); ctx.stroke(); ctx.fillStyle = "#f8ec20"; ctx.beginPath(); ctx.arc(cl, 28, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // 眼睛
      for (const [ex, iris] of [[-11, "#2a9a4a"], [11, "#2a7ae8"]]) {
        if (D.blind) { ctx.fillStyle = "#0a0a0a"; ctx.beginPath(); ctx.ellipse(ex, -6, 6, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#e8142a"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ex, -2); ctx.lineTo(ex + Math.sin(now / 300 + ex) * 1.5, 12 + ((now / 40) % 8)); ctx.stroke(); continue; }
        ctx.fillStyle = "#fff"; ctx.strokeStyle = "#111"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(ex, -6, 7, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "rgba(220,30,40,.8)"; ctx.lineWidth = 1; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(ex + 6 * Math.cos(k * 2), -6 + 6 * Math.sin(k * 2)); ctx.lineTo(ex + 3 * Math.cos(k * 2 + 0.3), -6 + 3 * Math.sin(k * 2 + 0.3)); ctx.stroke(); }
        const lx = Math.max(-2.5, Math.min(2.5, (me.x - D.x) / 120)), ly = Math.max(-2.5, Math.min(2.5, (me.y - D.y) / 120));
        ctx.fillStyle = iris; ctx.beginPath(); ctx.arc(ex + lx, -6 + ly, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(ex + lx, -6 + ly, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      if (ringing) { text("叮叮叮叮！", D.x, D.y - 62, "#ffd84a", 16, 900); for (let i = 0; i < 2; i++) { const k = ((now / 500 + i / 2) % 1); ctx.strokeStyle = `rgba(255,216,74,${0.5 * (1 - k)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(D.x, D.y - 20, 30 + k * 80, 0, Math.PI * 2); ctx.stroke(); } }
      else if (D.react > 0) text("？", D.x, D.y - 60, "#ffd84a", 22, 900);
    }
    E.drawDing = drawDing;
    return E;
  };

  // ================= 第二關的後台（吊桿區）=================
  const base = R.WorldHooks.LB51726;
  R.WorldHooks.LB51726 = function (api) {
    if (!api.MAP.lbBack2) return base(api);
    const { MAP, me, text, toast, save, dist } = api;
    const ctx = api.ctx();
    const K = R.LbKit(api), BK = R.BKit(api), Q = K.Q;
    const E = R.LbStealth(api, K, BK);
    Q.sab = Q.sab || [];
    Q.phase = "back2"; save();
    const G = E.gaard({ key: "g2", x: MAP.hatches[0].x, y: MAP.hatches[0].y, patrol: MAP.gPatrol, hidden: true });
    const D = E.ding({ key: "d2", x: MAP.dPatrol[0][0], y: MAP.dPatrol[0][1], patrol: MAP.dPatrol });
    // 蓋德：一開始在特殊通道裡；第一次聽到鈴聲（或過了一陣子）從最近的蓋子爬出來
    let emergeT = Q.g2?.out ? 0 : 26;
    const origHear = G.hear;
    G.hear = (x, y, r) => {
      if (!G.out && r >= 2000) { let b = MAP.hatches[0]; for (const h of MAP.hatches) if (dist(h.x, h.y, x, y) < dist(b.x, b.y, x, y)) b = h; G.emerge(b.x, b.y); hatchAt = performance.now(); hatchPos = b; toast("地上的圓蓋子被頂開了——蓋德爬了出來。"); }
      origHear(x, y, r);
    };
    let hatchAt = 0, hatchPos = null;
    function update(dt) {
      if (K.pending()) return;
      if (api.isBusy() || K.over) return;
      E.tickAct(dt);
      E.steps(dt);
      if (!G.out && (emergeT -= dt) <= 0) { const h = MAP.hatches[Math.floor(Math.random() * MAP.hatches.length)]; if (dist(h.x, h.y, me.x, me.y) > 420) { G.emerge(h.x, h.y); hatchAt = performance.now(); hatchPos = h; api.sfx("sounds/slime-move.mp3"); } else emergeT = 4; }
      D.update(dt);
      G.update(dt);
    }
    function drawFloor(now, x0, y0) {
      // 底下：很深的黑暗，看得到托萊的軌道（鬼腳圖）和吊著的道具箱
      ctx.fillStyle = "#060508"; ctx.fillRect(x0, y0, 1280, 720);
      ctx.strokeStyle = "rgba(140,120,90,.18)"; ctx.lineWidth = 6;
      for (let i = 0; i < 6; i++) { const x = 300 + i * 300; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, MAP.h); ctx.stroke(); }
      for (let k = 0; k < 14; k++) { const i = Math.floor(rng(k) * 5), y = 80 + rng(k + 30) * (MAP.h - 160); ctx.beginPath(); ctx.moveTo(300 + i * 300, y); ctx.lineTo(600 + i * 300, y); ctx.stroke(); }
      for (const d of MAP.devices) { const cut = Q.sab.includes(d.id); const sw = Math.sin(now / 900 + d.x) * 6; if (!cut) { ctx.strokeStyle = "rgba(160,150,130,.35)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(d.dropX, d.dropY - 120); ctx.lineTo(d.dropX + sw, d.dropY); ctx.stroke(); ctx.fillStyle = "rgba(110,80,50,.55)"; ctx.fillRect(d.dropX + sw - 26, d.dropY, 52, 40); } }
      // 房間（入口、捲揚機室、出口樓梯）
      for (const r of MAP.rooms) { ctx.fillStyle = r.floor; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 10; ctx.strokeRect(r.x - 5, r.y - 5, r.w + 10, r.h + 10); text(r.name, r.x + r.w / 2, r.y - 12, "#c8c0b0", 13, 900); }
      // 貓道：鐵網地板＋欄杆
      for (const c of MAP.catwalks) {
        ctx.fillStyle = "#3a3a40"; ctx.fillRect(c.x, c.y, c.w, c.h);
        ctx.strokeStyle = "#2a2a30"; ctx.lineWidth = 1; const horiz = c.w > c.h;
        for (let k = 0; k < (horiz ? c.w : c.h); k += 12) { ctx.beginPath(); if (horiz) { ctx.moveTo(c.x + k, c.y); ctx.lineTo(c.x + k, c.y + c.h); } else { ctx.moveTo(c.x, c.y + k); ctx.lineTo(c.x + c.w, c.y + k); } ctx.stroke(); }
        ctx.strokeStyle = "#8a7a4a"; ctx.lineWidth = 3; if (horiz) { ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + c.w, c.y); ctx.moveTo(c.x, c.y + c.h); ctx.lineTo(c.x + c.w, c.y + c.h); ctx.stroke(); } else { ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x, c.y + c.h); ctx.moveTo(c.x + c.w, c.y); ctx.lineTo(c.x + c.w, c.y + c.h); ctx.stroke(); }
      }
      // 捲揚機室：大轉盤、纜繩
      for (let i = 0; i < 3; i++) { const wx = 1000 + i * 110, wy = 170; ctx.strokeStyle = "#5a5a62"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(wx, wy, 30, 0, Math.PI * 2); ctx.stroke(); ctx.save(); ctx.translate(wx, wy); ctx.rotate(now / 2000 + i); ctx.beginPath(); for (let k = 0; k < 4; k++) { ctx.moveTo(0, 0); ctx.lineTo(Math.cos(k * 1.57) * 28, Math.sin(k * 1.57) * 28); } ctx.stroke(); ctx.restore(); }
      // 特殊通道的蓋子
      for (const h of MAP.hatches) { const rt = hatchPos === h && now - hatchAt < 2000 ? Math.sin(now / 30) * 3 : 0; ctx.fillStyle = "#1a1a20"; ctx.beginPath(); ctx.arc(h.x + rt, h.y, 30, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#4a4a52"; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = "rgba(26,154,224,.35)"; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(h.x - 36 + i * 24, h.y + 36, 9, 3.5, 0, 0, Math.PI * 2); ctx.fill(); } }
      // 掉落裝置（控制盒＋吊索）
      for (const d of MAP.devices) {
        const cut = Q.sab.includes(d.id);
        ctx.fillStyle = cut ? "#3a2a2a" : "#4a4a20"; ctx.fillRect(d.x - 22, d.y - 22, 44, 44); ctx.strokeStyle = "#111"; ctx.lineWidth = 2; ctx.strokeRect(d.x - 22, d.y - 22, 44, 44);
        ctx.fillStyle = cut ? "#5a1a1a" : Math.floor(now / 500 + d.x) % 2 ? "#e8c83a" : "#8a6a1a"; ctx.beginPath(); ctx.arc(d.x, d.y - 6, 7, 0, Math.PI * 2); ctx.fill();
        if (cut) { ctx.strokeStyle = "#c8423a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(d.x - 14, d.y + 4); ctx.lineTo(d.x + 14, d.y + 16); ctx.stroke(); }
        else { const k = 0.5 + 0.5 * Math.sin(now / 300 + d.x); ctx.strokeStyle = `rgba(255,216,74,${0.3 + 0.4 * k})`; ctx.lineWidth = 2; ctx.strokeRect(d.x - 26, d.y - 26, 52, 52); }
        text(cut ? "（剪斷了）" : "掉落裝置", d.x, d.y - 32, cut ? "#8a6a6a" : "#ffd84a", 11, 900);
      }
      // 門：回休息室、往月台
      const B = MAP.backDoor, X = MAP.exitDoor;
      ctx.fillStyle = "#3a3020"; ctx.fillRect(B.x - 20, B.y - 60, 30, 120); text("休息室", B.x, B.y - 70, "#c8c0b0", 11, 900);
      ctx.fillStyle = "#3a1a24"; ctx.fillRect(X.x - 10, X.y - 60, 30, 120); text("往月台（第二關）", X.x - 20, X.y - 70, "#ffd84a", 11, 900);
      D.drawCone();
    }
    function drawTop(now) {
      D.draw(now); G.draw(now);
      E.drawOver(now, Math.min(G.out ? dist(G.x, G.y, me.x, me.y) : 9999, 9999));
    }
    function click(p) {
      if (E.act) return true;
      for (const d of MAP.devices) if (!Q.sab.includes(d.id) && BK.hit(p, d, 40)) {
        BK.reach({ x: d.x, y: d.y + (d.y < 400 ? 40 : -40) }, 40, () => E.doAct("剪斷吊索", 1.6, 170, () => { Q.sab.push(d.id); save(); toast(`剪斷了一條吊索（${Q.sab.length} / ${MAP.devices.length}）。底下的道具箱不會掉下來了。`); }));
        return true;
      }
      const B = MAP.backDoor;
      if (BK.hit(p, B, 60)) { BK.reach({ x: B.x + 40, y: B.y }, 40, () => E.doAct("開門", 0.6, 80, () => { save(); api.changeScene("lounge", R.MAPS["LB51726/lounge"].fromBack2, "中場休息室"); })); return true; }
      const X = MAP.exitDoor;
      if (BK.hit(p, X, 60)) { BK.reach({ x: X.x - 40, y: X.y }, 40, () => R.LbTolay ? E.doAct("開門", 0.6, 80, () => { save(); api.changeScene("tolay", R.MAPS["LB51726/tolay"].arrive, "第二個遊戲：和托萊一起玩！"); }) : toast("樓梯通往托萊的月台。……第二個遊戲還在準備中（製作中）。")); return true; }
      return false;
    }
    const speedMul = () => E.speed();
    function stageText(id, st) { if (id === K.QID && st?.type === "lbTolay") return `第二關的後台：剪斷掉落裝置的吊索（${Q.sab.length} / ${MAP.devices.length}）——小叮看到你會搖鈴叫蓋德`; return null; }
    function mini(dot) { for (const d of MAP.devices) if (!Q.sab.includes(d.id)) dot(d.x, d.y, 4, "#ffd84a"); if (G.out && dist(G.x, G.y, me.x, me.y) < 500) dot(G.x, G.y, 5, "#1a9ae0"); if (dist(D.x, D.y, me.x, me.y) < 500) dot(D.x, D.y, 5, "#f8ec20"); }
    return { update, drawFloor, drawTop, click, speedMul, stageText, mini, act: K.act, _lb: { G, D, Q, E } };
  };
})();
