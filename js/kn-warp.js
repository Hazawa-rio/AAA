/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/kn-warp.js": "20261206180851" });
// #KN59810 扭曲次元的戰機玩法（使用者 11/25）：進入後先是飛機玩法，可飛行的空間比射擊小遊戲大很多（自由飛行、鏡頭跟著飛機）
//   敵人：隕石、黑洞，主要是「漏洞」和「千禧蟲」
//     漏洞：不會移動的色塊團（圖：青、紫、黃、粉的圓角方塊疊在一起）；要用子彈打碎才過得去，否則撞上也會扣血
//     千禧蟲：像蛇一樣蜿蜒移動的一串四芒星，每一節的鞭毛會射出子彈（圖：由大到小、紅色的核、紫色的鞭毛）
//   隨機在漏洞的掩蓋下藏著：無人但有特殊資源和原生物種的孿神星（twin）、被外星物種佔領的死寂飛船托密爾號（tomil）
//     把掩蓋的漏洞全部打碎就會露出來，飛到上面按 E／Enter 登陸 → onDone({ landed: "twin" | "tomil" })
//   操作：方向鍵／WASD 移動（機頭朝向移動的方向，自動往機頭方向射擊）、Shift＝慢速並鎖住機頭方向（可以橫移）、Esc 暫停
//   R.KnWarp.play(env)：env = { ch, host, music, muted(), busy(v), pauseBgm(), resumeBgm(), sites（可選：['twin','tomil']，沒給就隨機）, onDone(result) }
//   result：{ landed, fall（殘機用光，墜落後回基地）, quit（返航）, score, holes（打碎的漏洞數）, worms（打倒的千禧蟲） }
//   駕駛員技能：這個模式還沒有（之後補）
(function () {
  const R = (window.RPG = window.RPG || {});
  const VW = 800, VH = 640, AW = 2800, AH = 2800;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const HOLE_COL = ["#00a2e8", "#4a14a8", "#6a14a8", "#ffee00", "#ffaed0"];
  const SITES = { twin: { name: "孿神星", r: 120 }, tomil: { name: "托密爾號", r: 150 } };

  function play(env) {
    env.busy?.(true); env.pauseBgm?.();
    if (R._knMusic) R._knMusic.pause();
    const music = (R._knMusic = new Audio(env.music || "sounds/bgm-kn.mp3")); music.loop = true; music.volume = R.CONFIG?.bgmVolume ?? 0.5;
    if (!env.muted?.()) music.play().catch(() => {});
    const wrap = document.createElement("div");
    wrap.style.cssText = "position:fixed;inset:0;z-index:300;background:rgba(4,0,16,.94);display:flex;align-items:center;justify-content:center;gap:24px";
    wrap.innerHTML = `<canvas width="${VW}" height="${VH}" style="height:min(660px,94vh);width:auto;max-width:70vw;border:4px solid #a020c8;border-radius:6px;background:#0a0418"></canvas>
      <div style="color:#e8d8ff;font:700 14px/1.6 monospace;width:240px"><div class="kw-info"></div><div class="kw-btns" style="margin-top:14px;display:flex;flex-direction:column;gap:8px"></div></div>`;
    (env.host || document.body).appendChild(wrap);
    const cv = wrap.querySelector("canvas"), g = cv.getContext("2d"), info = wrap.querySelector(".kw-info"), btns = wrap.querySelector(".kw-btns");

    // ---------- 世界 ----------
    const G = { t: 0, lives: 3, score: 0, holes: 0, killed: 0, pl: { x: AW / 2, y: AH - 260, fa: -Math.PI / 2, inv: 2, fire: 0 }, shots: [], eb: [], blobs: [], worms: [], mets: [], bh: [], fx: [], sites: [], over: null, pause: false, keys: {}, cam: { x: 0, y: 0 }, metT: 2, bhT: 6, wormT: 20, near: null };
    const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
    const farFromPlayer = (x, y, d) => dist(x, y, G.pl.x, G.pl.y) > d;
    // 漏洞團
    const blob = (x, y, s, cover) => G.blobs.push({ x, y, s, col: HOLE_COL[Math.floor(Math.random() * 5)], hp: Math.ceil(s / 9), cover: cover || null, ph: Math.random() * 6 });
    function cluster(cx, cy, n, spread, cover) { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * spread; blob(cx + Math.cos(a) * d, cy + Math.sin(a) * d, rnd(46, 92), cover); } }
    const chosen = env.sites?.length ? env.sites : (() => { const all = ["twin", "tomil"].filter(() => Math.random() < 0.6); return all.length ? all : [Math.random() < 0.5 ? "twin" : "tomil"]; })();
    for (const id of chosen) {
      let x, y; do { x = rnd(300, AW - 300); y = rnd(300, AH - 700); } while (G.sites.some((s) => dist(s.x, s.y, x, y) < 900));
      G.sites.push({ id, x, y, r: SITES[id].r, revealed: false });
      const R0 = SITES[id].r;
      for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3, d = Math.random() < 0.5 ? rnd(0, R0 * 0.5) : rnd(R0 * 0.55, R0 * 1.05); blob(x + Math.cos(a) * d, y + Math.sin(a) * d, rnd(70, 110), id); }
    }
    for (let k = 0; k < 20; k++) { const x = rnd(120, AW - 120), y = rnd(120, AH - 120); if (farFromPlayer(x, y, 420) && !G.sites.some((s) => dist(s.x, s.y, x, y) < 380)) cluster(x, y, Math.floor(rnd(3, 7)), rnd(50, 110)); }
    // 千禧蟲：一串四芒星（頭最大）
    function spawnWorm() {
      let x, y, n = 0; do { x = rnd(200, AW - 200); y = rnd(200, AH - 200); } while (!farFromPlayer(x, y, 700) && ++n < 30);
      const rs = [28, 23, 19, 15, 12], segs = rs.map((r, i) => ({ r, hp: i === 0 ? 16 : 10, x, y, cd: rnd(1.2, 3), rot: Math.random() * 6, dead: false }));
      G.worms.push({ segs, ang: rnd(0, 6.28), t: Math.random() * 10, trail: Array.from({ length: 140 }, (_, i) => ({ x: x - i * 2, y })), turn: 0 });
    }
    for (let i = 0; i < 3; i++) spawnWorm();

    // ---------- 規則 ----------
    function hitPlayer(force) {
      if (G.over || (G.pl.inv > 0 && !force)) return;
      if (RIG?.absorb()) { G.pl.inv = 1; G.fx.push({ x: G.pl.x, y: G.pl.y, t: 0 }); return; }
      G.lives--; G.pl.inv = 2; G.fx.push({ x: G.pl.x, y: G.pl.y, t: 0, big: true });
      G.eb = G.eb.filter((b) => dist(b.x, b.y, G.pl.x, G.pl.y) > 120);
      if (G.lives <= 0) G.over = "fall";
    }
    const shoot = (x, y, a, sp, col = "#ff5ac8") => G.eb.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 5, col, life: 6 });
    // 機庫改裝（js/kn-hangar.js）
    const hurtBlob = (b, n) => { if (!G.blobs.includes(b)) return; b.hp -= n; b.flash = 0.08; if (b.hp <= 0) breakBlob(b); };
    const hurtSeg = (sg, n) => { if (sg.dead) return; sg.hp -= n; sg.flash = 0.08; if (sg.hp <= 0) { sg.dead = true; G.score += 400; G.fx.push({ x: sg.x, y: sg.y, t: 0, big: false }); } };
    const RIG = env.loadout && R.KnHangar ? R.KnHangar.rig(env.loadout, {
      player: () => ({ x: G.pl.x, y: G.pl.y, a: G.pl.fa }),
      targets: () => [...G.blobs.map((b) => ({ x: b.x, y: b.y, r: b.s * 0.5, hit: (n) => hurtBlob(b, n) })), ...G.worms.flatMap((w) => w.segs.filter((sg) => !sg.dead).map((sg) => ({ x: sg.x, y: sg.y, r: sg.r, hit: (n) => hurtSeg(sg, n) })))],
      shot: (x, y, vx, vy, dmg, big) => G.shots.push({ x, y, vx, vy, life: 1.0, dmg, big }),
    }) : null;
    function breakBlob(b) {
      G.blobs.splice(G.blobs.indexOf(b), 1); G.holes++; G.score += 100;
      for (let i = 0; i < 5; i++) G.fx.push({ x: b.x, y: b.y, t: 0, dx: rnd(-90, 90), dy: rnd(-90, 90), col: b.col, shard: true });
      if (b.cover) { const s = G.sites.find((q) => q.id === b.cover); if (s && !G.blobs.some((q) => q.cover === b.cover) && !s.revealed) { s.revealed = true; G.banner = { t: 0, a: "FOUND", b: SITES[s.id].name }; } }
    }

    function step(dt) {
      G.t += dt;
      const P = G.pl, slow = G.keys.shift ? 0.45 : 1;
      const mx = (G.keys.arrowright || G.keys.d ? 1 : 0) - (G.keys.arrowleft || G.keys.a ? 1 : 0), my = (G.keys.arrowdown || G.keys.s ? 1 : 0) - (G.keys.arrowup || G.keys.w ? 1 : 0);
      if (mx || my) {
        const L = Math.hypot(mx, my), nx = P.x + (mx / L) * 320 * slow * dt, ny = P.y + (my / L) * 320 * slow * dt;
        if (!G.keys.shift) { let d = Math.atan2(my, mx) - P.fa; d = ((d + Math.PI * 3) % (Math.PI * 2)) - Math.PI; P.fa += Math.max(-9 * dt, Math.min(9 * dt, d)); }
        // 漏洞是實心的：撞上去會被擋住並扣血
        let blocked = false;
        for (const b of G.blobs) if (dist(nx, ny, b.x, b.y) < b.s * 0.46 + 10) { blocked = true; hitPlayer(); break; }
        if (!blocked) { P.x = nx; P.y = ny; }
      }
      P.x = Math.max(20, Math.min(AW - 20, P.x)); P.y = Math.max(20, Math.min(AH - 20, P.y));
      if (P.inv > 0) P.inv -= dt;
      // 射擊
      if (RIG) { RIG.S.hold = !!(G.keys.z || G.keys.j); RIG.step(dt); }
      if (RIG?.fire(dt)) { /* 改裝的主砲 */ }
      else if ((P.fire -= dt) <= 0) { P.fire = 0.12; const c = Math.cos(P.fa), s = Math.sin(P.fa); for (const o of [-7, 7]) G.shots.push({ x: P.x - s * o + c * 14, y: P.y + c * o + s * 14, vx: c * 680, vy: s * 680, life: 1.0 }); }
      for (const s of G.shots) {
        s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
        const sr = s.big || 0;
        const hb = G.blobs.find((b) => Math.abs(s.x - b.x) < b.s / 2 + sr && Math.abs(s.y - b.y) < b.s / 2 + sr);
        if (hb) { s.dead = true; hurtBlob(hb, s.dmg || 1); continue; }
        for (const w of G.worms) for (const sg of w.segs) if (!s.dead && !sg.dead && dist(s.x, s.y, sg.x, sg.y) < sg.r + 4 + sr) { s.dead = true; hurtSeg(sg, s.dmg || 1); }
        for (const h of G.bh) if (h.t > 1 && dist(s.x, s.y, h.x, h.y) < 50) s.dead = true;
      }
      G.shots = G.shots.filter((s) => !s.dead && s.life > 0);
      // 千禧蟲
      for (const w of G.worms) {
        w.t += dt;
        const head = w.segs.find((x) => !x.dead) || w.segs[0];
        const toP = Math.atan2(P.y - head.y, P.x - head.x);
        let d = toP - w.ang; d = ((d + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        w.ang += Math.max(-0.6 * dt, Math.min(0.6 * dt, d)) + Math.sin(w.t * 1.7) * 1.3 * dt;           // 一邊蜿蜒、一邊慢慢朝飛機游
        const hx = head.x + Math.cos(w.ang) * 110 * dt, hy = head.y + Math.sin(w.ang) * 110 * dt;
        if (!G.blobs.some((b) => dist(hx, hy, b.x, b.y) < b.s * 0.46 + head.r)) { head.x = Math.max(30, Math.min(AW - 30, hx)); head.y = Math.max(30, Math.min(AH - 30, hy)); } else w.ang += 2;
        w.trail.unshift({ x: head.x, y: head.y }); if (w.trail.length > 500) w.trail.length = 500;
        w.segs.forEach((sg, i) => { const q = w.trail[Math.min(w.trail.length - 1, i * 26)]; if (i > 0 && q) { sg.x = q.x; sg.y = q.y; } sg.rot += dt * 0.8; if (sg.flash > 0) sg.flash -= dt; });
        for (const sg of w.segs) {
          if (sg.dead) continue;
          if (dist(sg.x, sg.y, P.x, P.y) < sg.r + 10) hitPlayer();
          if (dist(sg.x, sg.y, P.x, P.y) < 620 && (sg.cd -= dt) <= 0) { sg.cd = rnd(2.2, 3.4); const a = Math.atan2(P.y - sg.y, P.x - sg.x); shoot(sg.x, sg.y, a, 190); if (sg.r > 18) { shoot(sg.x, sg.y, a + 0.25, 190); shoot(sg.x, sg.y, a - 0.25, 190); } }
        }
      }
      if (G.worms.some((w) => w.segs.every((x) => x.dead))) { const n = G.worms.filter((w) => w.segs.every((x) => x.dead)).length; G.killed += n; G.score += 3000 * n; G.worms = G.worms.filter((w) => !w.segs.every((x) => x.dead)); }
      if ((G.wormT -= dt) <= 0) { G.wormT = 25; if (G.worms.length < 4) spawnWorm(); }
      // 子彈
      const bm = RIG ? RIG.bulletMul() : 1;
      for (const b of G.eb) { b.x += b.vx * dt * bm; b.y += b.vy * dt * bm; b.life -= dt; if (dist(b.x, b.y, P.x, P.y) < b.r + 7) { b.life = 0; hitPlayer(); } if (G.blobs.some((q) => Math.abs(b.x - q.x) < q.s / 2 && Math.abs(b.y - q.y) < q.s / 2)) b.life = 0; }
      G.eb = G.eb.filter((b) => b.life > 0);
      // 隕石：從視野外飛進來（子彈打不碎）
      if ((G.metT -= dt) <= 0) {
        G.metT = rnd(0.9, 1.7);
        const a = Math.random() * Math.PI * 2, d = 520, m = { x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, r: rnd(16, 34), rot: 0 };
        const t = Math.atan2(P.y - m.y + rnd(-200, 200), P.x - m.x + rnd(-200, 200)), sp = rnd(150, 240); m.vx = Math.cos(t) * sp; m.vy = Math.sin(t) * sp; G.mets.push(m);
      }
      for (const m of G.mets) { m.x += m.vx * dt; m.y += m.vy * dt; m.rot += dt * 2; m.life = (m.life ?? 7) - dt; if (dist(m.x, m.y, P.x, P.y) < m.r + 7) hitPlayer(); for (const s of G.shots) if (dist(s.x, s.y, m.x, m.y) < m.r) s.dead = true; }
      G.mets = G.mets.filter((m) => m.life > 0);
      // 黑洞：預告一圈 → 張開、吸住飛機和子彈
      if ((G.bhT -= dt) <= 0) { G.bhT = rnd(5, 8); const a = Math.random() * 6.28; G.bh.push({ x: P.x + Math.cos(a) * rnd(260, 420), y: P.y + Math.sin(a) * rnd(260, 420), t: 0 }); }
      for (const h of G.bh) {
        h.t += dt; if (h.t < 1 || h.t > 5) continue;
        const d = dist(P.x, P.y, h.x, h.y);
        if (d < 260 && d > 1) { const f = 160 * (1 - d / 260); P.x -= ((P.x - h.x) / d) * f * dt; P.y -= ((P.y - h.y) / d) * f * dt; }
        if (d < 22) hitPlayer();
        G.eb = G.eb.filter((b) => dist(b.x, b.y, h.x, h.y) > 46);
      }
      G.bh = G.bh.filter((h) => h.t < 5.4);
      // 站在露出來的星球／飛船上：可以登陸
      G.near = G.sites.find((s) => s.revealed && dist(P.x, P.y, s.x, s.y) < s.r * 0.9) || null;
      G.noBeacon = !!(G.near && env.canLand && !env.canLand());
      for (const f of G.fx) f.t += dt; G.fx = G.fx.filter((f) => f.t < 0.9);
      if (G.banner) { G.banner.t += dt; if (G.banner.t > 2.6) G.banner = null; }
      for (const b of G.blobs) if (b.flash > 0) b.flash -= dt;
    }

    // ---------- 畫面 ----------
    const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
    function star4(x, y, r, rot) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = rot + (i * Math.PI) / 4, k = i % 2 ? r * 0.38 : r; g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); }
    function drawWorm(w, now) {
      const segs = w.segs;
      for (let i = segs.length - 1; i >= 0; i--) {
        const s = segs[i]; if (s.dead) continue;
        // 鞭毛：兩條會擺動的曲線
        g.strokeStyle = "#a020a0"; g.lineWidth = 1.8;
        for (const side of [-1, 1]) { g.beginPath(); const a0 = s.rot * 0.2 + side * 1.2 + i; g.moveTo(s.x, s.y); for (let k = 1; k <= 8; k++) { const a = a0 + Math.sin(now / 260 + k * 0.7 + i) * 0.5, d = k * s.r * 0.55; g.lineTo(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d); } g.stroke(); }
        star4(s.x, s.y, s.r, s.rot); g.fillStyle = s.flash > 0 ? "#ffffff" : "#c8bde8"; g.fill(); g.strokeStyle = "#a020a0"; g.lineWidth = 3; g.stroke();
        g.fillStyle = "#8a0a1a"; g.beginPath(); g.arc(s.x, s.y, s.r * 0.2, 0, Math.PI * 2); g.fill();
      }
    }
    function drawSite(s, now) {
      g.save(); g.translate(s.x, s.y);
      if (s.id === "twin") {
        g.fillStyle = "#800018"; g.beginPath(); g.arc(0, 0, s.r, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#22b04a"; g.lineWidth = 7; g.fillStyle = "#22b04a";
        for (const [ax, ay] of [[-52, -44], [48, -50], [58, -14], [-26, 52]]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(ax * 0.3, ay * 0.7, ax, ay); g.stroke(); g.beginPath(); g.arc(ax, ay, 11, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#ff2a2a"; g.lineWidth = 3; g.stroke(); g.strokeStyle = "#22b04a"; g.lineWidth = 7; }
        g.beginPath(); g.ellipse(0, 0, 14, 30, 0.5, 0, Math.PI * 2); g.fill();
      } else {
        g.rotate(0.4);
        g.fillStyle = "#8a8a8a"; g.strokeStyle = "#111"; g.lineWidth = 4;
        g.beginPath(); g.moveTo(-140, -20); g.lineTo(-30, -40); g.lineTo(80, -10); g.lineTo(150, 30); g.lineTo(40, 20); g.lineTo(-100, 40); g.closePath(); g.fill(); g.stroke();
        g.beginPath(); g.arc(-60, -22, 36, Math.PI, 0); g.fill(); g.stroke();
        g.strokeStyle = "#ffee00"; g.lineWidth = 4; g.beginPath(); g.moveTo(-80, -10); g.lineTo(30, 6); g.moveTo(-40, 14); g.lineTo(60, 26); g.stroke();
        g.strokeStyle = "#a020a0"; g.lineWidth = 3;
        for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-100 + i * 45, -20 + (i % 2) * 40); for (let k = 1; k <= 7; k++) g.lineTo(-100 + i * 45 + Math.sin(now / 200 + k + i) * 14, -20 + (i % 2) * 40 + (i % 2 ? 1 : -1) * k * 12); g.stroke(); }
      }
      g.restore();
      text(SITES[s.id].name, s.x, s.y - s.r - 14, "#fff", 16);
    }
    const text = (t, x, y, col, sz = 14) => { g.fillStyle = col; g.font = `900 ${sz}px sans-serif`; g.textAlign = "center"; g.fillText(t, x, y); };
    function render(now) {
      const P = G.pl, C = G.cam;
      C.x = Math.max(0, Math.min(AW - VW, P.x - VW / 2)); C.y = Math.max(0, Math.min(AH - VH, P.y - VH / 2));
      const jit = G.over ? 0 : 0;
      g.setTransform(1, 0, 0, 1, 0, 0);
      const gr = g.createLinearGradient(0, 0, 0, VH); gr.addColorStop(0, "#14062c"); gr.addColorStop(1, "#06020e"); g.fillStyle = gr; g.fillRect(0, 0, VW, VH);
      g.translate(-C.x + jit, -C.y);
      // 星點和格線
      g.fillStyle = "rgba(180,140,255,.5)"; for (let i = 0; i < 160; i++) { const x = (i * 947) % AW, y = (i * 613) % AH; if (x > C.x - 4 && x < C.x + VW && y > C.y - 4 && y < C.y + VH) g.fillRect(x, y, 2 + (i % 3), 2 + (i % 3)); }
      g.strokeStyle = "rgba(160,60,255,.12)"; g.lineWidth = 1; for (let x = Math.floor(C.x / 200) * 200; x < C.x + VW; x += 200) { g.beginPath(); g.moveTo(x, C.y); g.lineTo(x, C.y + VH); g.stroke(); } for (let y = Math.floor(C.y / 200) * 200; y < C.y + VH; y += 200) { g.beginPath(); g.moveTo(C.x, y); g.lineTo(C.x + VW, y); g.stroke(); }
      g.strokeStyle = "#a020c8"; g.lineWidth = 6; g.strokeRect(0, 0, AW, AH);
      for (const s of G.sites) if (s.revealed) drawSite(s, now);
      for (const h of G.bh) { if (h.t < 1) { g.strokeStyle = "rgba(200,120,255,.7)"; g.setLineDash([6, 6]); g.beginPath(); g.arc(h.x, h.y, 46, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); } else { g.fillStyle = "#000"; g.beginPath(); g.arc(h.x, h.y, 30, 0, Math.PI * 2); g.fill(); g.strokeStyle = "#a020c8"; g.lineWidth = 4; g.beginPath(); g.arc(h.x, h.y, 44 + Math.sin(now / 120) * 4, 0, Math.PI * 2); g.stroke(); } }
      for (const b of G.blobs) { if (b.x < C.x - 80 || b.x > C.x + VW + 80 || b.y < C.y - 80 || b.y > C.y + VH + 80) continue; const j = Math.sin(now / 90 + b.ph) > 0.97 ? 3 : 0; rr(b.x - b.s / 2 + j, b.y - b.s / 2, b.s, b.s, b.s * 0.22); g.fillStyle = b.flash > 0 ? "#fff" : b.col; g.fill(); }
      for (const m of G.mets) { g.save(); g.translate(m.x, m.y); g.rotate(m.rot); g.fillStyle = "#6a5a7a"; g.strokeStyle = "#a89ac0"; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, d = m.r * (i % 2 ? 0.78 : 1); g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.closePath(); g.fill(); g.stroke(); g.restore(); }
      for (const w of G.worms) drawWorm(w, now);
      for (const b of G.eb) { g.fillStyle = b.col; g.beginPath(); g.arc(b.x, b.y, b.r, 0, Math.PI * 2); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(b.x, b.y, b.r * 0.45, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = "#9ae8ff"; for (const s of G.shots) { if (s.big) { g.fillStyle = "#ffb84a"; g.beginPath(); g.arc(s.x, s.y, s.big, 0, Math.PI * 2); g.fill(); g.fillStyle = "#9ae8ff"; } else g.fillRect(s.x - 2, s.y - 2, 4, 4); }
      RIG?.draw(g, now);
      // 飛機
      if (!(P.inv > 0 && Math.floor(now / 90) % 2)) {
        g.save(); g.translate(P.x, P.y); g.rotate(P.fa + Math.PI / 2);
        g.fillStyle = env.ch?.color || "#5a6aff"; g.strokeStyle = "#fff"; g.lineWidth = 2;
        g.beginPath(); g.moveTo(0, -20); g.lineTo(14, 14); g.lineTo(0, 7); g.lineTo(-14, 14); g.closePath(); g.fill(); g.stroke();
        g.restore(); g.fillStyle = "#ff3a5a"; g.beginPath(); g.arc(P.x, P.y, 3, 0, Math.PI * 2); g.fill();
      }
      for (const f of G.fx) { if (f.shard) { g.fillStyle = f.col; g.globalAlpha = 1 - f.t / 0.9; g.fillRect(f.x + f.dx * f.t - 4, f.y + f.dy * f.t - 4, 8, 8); g.globalAlpha = 1; } else { g.strokeStyle = "#ffd84a"; g.lineWidth = 3; g.globalAlpha = 1 - f.t / 0.9; g.beginPath(); g.arc(f.x, f.y, (f.big ? 20 : 10) + f.t * (f.big ? 140 : 60), 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1; } }
      g.setTransform(1, 0, 0, 1, 0, 0);
      // HUD：迷你地圖（只顯示打碎前的大塊漏洞團、千禧蟲、自己）
      const mw = 150, mh = 150, mx0 = VW - mw - 10, my0 = 10, kx = mw / AW, ky = mh / AH;
      g.fillStyle = "rgba(10,0,30,.7)"; g.fillRect(mx0, my0, mw, mh); g.strokeStyle = "#a020c8"; g.lineWidth = 2; g.strokeRect(mx0, my0, mw, mh);
      g.fillStyle = "rgba(180,140,255,.5)"; for (const b of G.blobs) g.fillRect(mx0 + b.x * kx - 1, my0 + b.y * ky - 1, 3, 3);
      g.fillStyle = "#ff3a5a"; for (const w of G.worms) { const h = w.segs.find((x) => !x.dead); if (h) g.fillRect(mx0 + h.x * kx - 2, my0 + h.y * ky - 2, 4, 4); }
      for (const s of G.sites) if (s.revealed) { g.fillStyle = "#5aff9a"; g.fillRect(mx0 + s.x * kx - 3, my0 + s.y * ky - 3, 6, 6); }
      g.fillStyle = "#fff"; g.fillRect(mx0 + P.x * kx - 2, my0 + P.y * ky - 2, 4, 4);
      if (G.banner) { g.globalAlpha = Math.min(1, 2.6 - G.banner.t); text(G.banner.a, VW / 2, 120, "#ff5ac8", 34); text(G.banner.b, VW / 2, 156, "#fff", 22); g.globalAlpha = 1; }
      if (G.near && !G.noBeacon) text("按 E／Enter 登陸", VW / 2, VH - 40, "#5aff9a", 20);
      else if (G.near) text("沒有信號標——登陸之後就回不來了（去問米斯莉）", VW / 2, VH - 40, "#ff9a9a", 18);
      if (G.pause) { g.fillStyle = "rgba(0,0,0,.6)"; g.fillRect(0, 0, VW, VH); text("PAUSE", VW / 2, VH / 2, "#fff", 40); }
    }
    function side() {
      const hearts = "▲".repeat(Math.max(0, G.lives)) + "△".repeat(Math.max(0, 3 - G.lives));
      info.innerHTML = `<div style="color:#ff5ac8;font-size:16px">扭曲次元</div>殘機 ${hearts}<br>SCORE ${G.score}<br>打碎的漏洞 ${G.holes}<br>千禧蟲 ${G.killed} 隻<br><span style="color:#c8b8ff;font-weight:400">漏洞底下好像藏著什麼。把一整團漏洞都打碎看看。</span>${G.over ? `<div style="margin-top:8px;color:#ff5a7a">墜落……</div>` : ""}${RIG ? RIG.hud() + (RIG.L.engine ? '<br><span style="color:#c8b8ff">空白鍵：超加速引擎</span>' : '') : ''}`;
      const html = G.over ? `<button type="button" class="ghost" data-kw="fall">回到基地</button>` : `${G.near && !G.noBeacon ? `<button type="button" class="primary" data-kw="land">登陸（${SITES[G.near.id].name}）</button>` : ""}<button type="button" class="ghost" data-kw="pause">${G.pause ? "繼續" : "暫停（Esc）"}</button><button type="button" class="ghost" data-kw="quit">返航</button>`;
      if (btns.dataset.h !== html) { btns.dataset.h = html; btns.innerHTML = html; }
    }
    function finish(res) {
      cancelAnimationFrame(G.raf); wrap.remove(); window.removeEventListener("keydown", kd, true); window.removeEventListener("keyup", ku, true);
      music.pause(); if (R._knMusic === music) R._knMusic = null;
      env.busy?.(false); env.resumeBgm?.();
      env.onDone?.({ score: G.score, holes: G.holes, worms: G.killed, ...res });
    }
    const land = () => { if (G.near && !G.noBeacon) finish({ landed: G.near.id }); };
    const kd = (e) => {
      const k = e.key.toLowerCase(); G.keys[k] = true;
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
      if (k === "e" || k === "enter") land();
      if (k === " " && RIG) RIG.pilot();           // 扭曲次元沒有駕駛員技能：空白鍵＝啟動超加速引擎
      if (e.key === "Escape" && !G.over) G.pause = !G.pause;
      e.stopPropagation();
    };
    const ku = (e) => { G.keys[e.key.toLowerCase()] = false; };
    window.addEventListener("keydown", kd, true); window.addEventListener("keyup", ku, true);
    btns.addEventListener("click", (e) => { const a = e.target.closest("[data-kw]")?.dataset.kw; if (a === "land") land(); if (a === "pause") G.pause = !G.pause; if (a === "quit") finish({ quit: true }); if (a === "fall") finish({ fall: true }); });
    let last = performance.now();
    function frame(now) { G.raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!G.over && !G.pause) step(dt); render(now); side(); }
    G.raf = requestAnimationFrame(frame);
    G.banner = { t: 0, a: "WARNING", b: "扭曲次元" };
    return { _G: G };
  }
  R.KnWarp = { play, SITES };
})();
