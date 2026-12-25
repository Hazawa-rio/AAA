/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/gift-clerk.js": "20261225230615" });
// #GF01225 危害禮品店（使用者 12/25）：壞脾氣店員（分層畫法＋動畫）、禮物盒的畫法、Boss 戰、財團永成員的登場字幕
//   壞脾氣店員＝櫃台上的一個禮物盒，裡面住著一個彈簧小丑（外觀照使用者的設計圖：白色圓臉、黃色的左眼、紅色漩渦的右眼、藍色的牙齒、
//   藍綠兩色的弄臣帽和黃色鈴鐺、綠色的領子、彈簧的身體、綠色的盒子）
//   分層（由下往上）：影子 → 盒子 → 彈簧 → 手臂 → 領子 → 頭 → 眼睛、嘴巴 → 帽子、鈴鐺 → 盒蓋
//   每一層各自動：盒蓋掀開、彈簧伸縮彈跳、頭歪、右眼的漩渦一直轉、說話時嘴巴開合、鈴鐺擺動、手臂晃、被打到時整個抖
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = R.Data?.get("gift");
  if (!D) return;
  const C = { green: "#2aa84a", greenD: "#1a7a34", blue: "#0a2a7a", yellow: "#f4e000", red: "#e81e1e", teeth: "#40b8e8", ink: "#111" };

  // ===== 禮物盒（地圖、Boss 戰共用）=====
  function giftBox(c, x, y, s, color, pattern, opt = {}) {
    const col = D.colors[color]?.[1] || color, w = s * 2, h = s * 1.6;
    c.save(); c.translate(x, y);
    if (opt.tilt) c.rotate(opt.tilt);
    c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(0, h * 0.55, s * 1.05, s * 0.25, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = col; c.strokeStyle = C.ink; c.lineWidth = Math.max(1.5, s * 0.08);
    c.fillRect(-s, -h * 0.35, w, h * 0.85); c.strokeRect(-s, -h * 0.35, w, h * 0.85);
    c.save(); c.beginPath(); c.rect(-s, -h * 0.35, w, h * 0.85); c.clip();
    c.fillStyle = "rgba(255,255,255,.75)";
    if (pattern === "stripe") for (let i = -3; i < 4; i++) { c.save(); c.translate(i * s * 0.55, 0); c.rotate(-0.6); c.fillRect(-s * 0.08, -h, s * 0.16, h * 2); c.restore(); }
    if (pattern === "dot") for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { c.beginPath(); c.arc(-s * 0.6 + i * s * 0.6, -h * 0.1 + j * h * 0.35, s * 0.13, 0, Math.PI * 2); c.fill(); }
    if (pattern === "star") for (const [sx, sy] of [[-0.55, 0], [0.55, 0.2], [0, 0.32]]) star(c, sx * s, sy * h, s * 0.2);
    c.restore();
    // 蓋子＋緞帶
    const lid = opt.open || 0;
    c.save(); c.translate(-s * 1.08, -h * 0.35); c.rotate(-lid * 1.9);
    c.fillStyle = col; c.fillRect(0, -h * 0.22, w * 1.08, h * 0.22); c.strokeRect(0, -h * 0.22, w * 1.08, h * 0.22);
    c.fillStyle = "#f8f0e0"; c.fillRect(w * 0.54 - s * 0.12, -h * 0.22, s * 0.24, h * 0.22);
    c.restore();
    c.fillStyle = "#f8f0e0"; c.fillRect(-s * 0.12, -h * 0.35, s * 0.24, h * 0.85);
    if (!lid) { c.beginPath(); c.ellipse(-s * 0.3, -h * 0.62, s * 0.3, s * 0.18, -0.4, 0, Math.PI * 2); c.ellipse(s * 0.3, -h * 0.62, s * 0.3, s * 0.18, 0.4, 0, Math.PI * 2); c.fill(); c.stroke(); }
    c.restore();
  }
  function star(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }

  // ===== 壞脾氣店員（分層）=====
  //   st：{ pop 0～1（彈簧小丑跳出來多少）, talk, shake 0～1, throwAt（丟箱子的時間）, now }
  function clerk(c, x, y, s, st = {}) {
    const now = st.now ?? performance.now(), pop = st.pop ?? 0, t = now / 1000;
    const sh = (st.shake || 0) > 0 ? (Math.random() - 0.5) * 8 * st.shake : 0;
    c.save(); c.translate(x + sh, y);
    const BW = s * 1.9, BH = s * 1.35, top = -BH * 0.55;
    // 影子
    c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(0, BH * 0.5, s * 1.25, s * 0.28, 0, 0, Math.PI * 2); c.fill();
    // 盒子（正面＋側面的陰影＋緞帶）
    c.lineWidth = Math.max(2, s * 0.07); c.strokeStyle = C.ink;
    c.fillStyle = C.greenD; c.beginPath(); c.moveTo(BW / 2, top); c.lineTo(BW / 2 + s * 0.25, top - s * 0.18); c.lineTo(BW / 2 + s * 0.25, BH * 0.45 - s * 0.18); c.lineTo(BW / 2, BH * 0.45); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = C.green; c.fillRect(-BW / 2, top, BW, BH); c.strokeRect(-BW / 2, top, BW, BH);
    c.fillStyle = C.yellow; c.fillRect(-s * 0.13, top, s * 0.26, BH); c.strokeRect(-s * 0.13, top, s * 0.26, BH);
    // 彈簧（伸出來的長度跟著 pop、上下彈）
    const bounce = pop > 0.05 ? Math.sin(t * 7) * s * 0.08 * pop : 0;
    const L = s * (0.15 + 1.5 * pop) + bounce, sy = top - L;
    if (pop > 0.02) {
      const coils = 5, w = s * 0.42;
      for (const [lw, col] of [[Math.max(4, s * 0.13), C.ink], [Math.max(2, s * 0.07), "#fff"]]) {
        c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(0, top);
        for (let i = 0; i <= coils * 8; i++) { const k = i / (coils * 8); c.lineTo(Math.sin(k * coils * Math.PI * 2) * w, top - L * k); }
        c.stroke();
      }
    }
    if (pop > 0.02) {
      // 頭往哪邊歪：說話時晃得比較多
      const tilt = Math.sin(t * (st.talk ? 6 : 1.6)) * (st.talk ? 0.14 : 0.06);
      c.save(); c.translate(0, sy); c.rotate(tilt);
      // 手臂（藍色在左、綠色在右；丟箱子時舉起來）
      const thr = st.throwAt ? Math.max(0, 1 - (now - st.throwAt) / 500) : 0, sway = Math.sin(t * 2.2) * 0.12;
      for (const [k, col] of [[-1, C.blue], [1, C.green]]) {
        const lift = thr * 1.2;
        c.strokeStyle = C.ink; c.lineWidth = s * 0.22; c.lineCap = "round"; c.beginPath(); c.moveTo(k * s * 0.6, s * 0.05);
        c.quadraticCurveTo(k * s * (1.5 + sway), -s * (0.1 + lift), k * s * (1.25 - sway * k), s * (1.1 - lift * 1.6)); c.stroke();
        c.strokeStyle = col; c.lineWidth = s * 0.14; c.stroke();
      }
      // 領子（綠色的鋸齒）＋藍色的脖子
      c.fillStyle = C.blue; c.fillRect(-s * 0.16, -s * 0.35, s * 0.32, s * 0.4); c.strokeRect(-s * 0.16, -s * 0.35, s * 0.32, s * 0.4);
      c.fillStyle = C.green; c.beginPath(); c.moveTo(-s * 0.85, -s * 0.05);
      for (let i = 0; i <= 8; i++) { const xx = -s * 0.85 + (i * s * 1.7) / 8; c.lineTo(xx, i % 2 ? s * 0.32 : s * 0.1); }
      c.lineTo(s * 0.85, -s * 0.05); c.quadraticCurveTo(0, -s * 0.3, -s * 0.85, -s * 0.05); c.closePath(); c.fill(); c.lineWidth = Math.max(2, s * 0.06); c.strokeStyle = C.ink; c.stroke();
      // 頭
      const hy = -s * 0.95, hr = s * 0.62;
      c.fillStyle = "#fff"; c.beginPath(); c.arc(0, hy, hr, 0, Math.PI * 2); c.fill(); c.stroke();
      // 眼睛：黃色的左眼、紅色漩渦的右眼（一直轉）
      c.fillStyle = C.yellow; c.beginPath(); c.arc(-hr * 0.38, hy - hr * 0.12, hr * 0.27, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = C.red; c.beginPath(); c.arc(hr * 0.4, hy - hr * 0.05, hr * 0.33, 0, Math.PI * 2); c.fill(); c.stroke();
      c.save(); c.translate(hr * 0.4, hy - hr * 0.05); c.rotate(t * 4); c.strokeStyle = C.ink; c.lineWidth = Math.max(1.5, s * 0.04); c.beginPath();
      for (let i = 0; i < 40; i++) { const a = i * 0.45, rr = (i / 40) * hr * 0.26; i ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(0, 0); } c.stroke(); c.restore();
      // 嘴巴：藍色的牙齒（說話時開合）
      const open = st.talk ? (Math.sin(t * 18) * 0.5 + 0.5) * hr * 0.16 : 0;
      c.fillStyle = C.ink; c.beginPath(); c.moveTo(-hr * 0.45, hy + hr * 0.3); c.lineTo(hr * 0.35, hy + hr * 0.42); c.lineTo(hr * 0.2, hy + hr * 0.62 + open); c.lineTo(-hr * 0.3, hy + hr * 0.55 + open); c.closePath(); c.fill();
      c.fillStyle = C.teeth; for (let i = 0; i < 3; i++) c.fillRect(-hr * 0.32 + i * hr * 0.2, hy + hr * 0.36 + i * hr * 0.02, hr * 0.15, hr * 0.17 + open * 0.5);
      // 帽子：藍色往左、綠色往右，尖端的黃色鈴鐺各自擺動
      const lobe = (k, col) => {
        const swing = Math.sin(t * 3 + k) * 0.25 + (st.talk ? Math.sin(t * 9) * 0.15 : 0);
        c.fillStyle = col; c.beginPath(); c.moveTo(-k * hr * 0.1, hy - hr * 0.75);
        const tipX = k * hr * (1.9 + swing * 0.4), tipY = hy - hr * (0.2 - swing);
        c.quadraticCurveTo(k * hr * 1.0, hy - hr * 2.2, tipX, tipY);
        c.quadraticCurveTo(k * hr * 1.0, hy - hr * 1.15, k * hr * 0.55, hy - hr * 0.62); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = C.yellow; c.beginPath(); c.arc(tipX, tipY + hr * 0.12, hr * 0.17, 0, Math.PI * 2); c.fill(); c.stroke();
      };
      lobe(-1, C.blue); lobe(1, C.green);
      c.restore();
    }
    // 盒蓋：掀開的角度跟著 pop
    c.save(); c.translate(-BW / 2 - s * 0.05, top); c.rotate(-Math.min(1, pop * 2.5) * 1.75);
    c.fillStyle = C.green; c.strokeStyle = C.ink; c.lineWidth = Math.max(2, s * 0.07);
    c.fillRect(0, -s * 0.28, BW + s * 0.1, s * 0.28); c.strokeRect(0, -s * 0.28, BW + s * 0.1, s * 0.28);
    c.fillStyle = C.yellow; c.fillRect(BW / 2 - s * 0.08, -s * 0.28, s * 0.26, s * 0.28); c.strokeRect(BW / 2 - s * 0.08, -s * 0.28, s * 0.26, s * 0.28);
    c.restore();
    c.restore();
  }
  R.GiftArt = { box: giftBox, clerk };

  // ===== 財團永的登場字幕（使用者 12/25）=====
  //   「永」淡入 → 第二個字高速在每個成員的第二個字之間捲動 → 停在這位成員 → 成員自己的特效
  //   永逸：「逸」從弄臣帽（紅、橘、綠的帽子＋黃色鈴鐺）裡伴隨彩帶出現
  //   show({ name: "永逸", fx: "hat" }, 台詞) → Promise（點一下關掉）
  const EI = ["遠", "動", "存", "恆", "逝", "寧", "逸"];
  R.EiCaption = {
    show(m, text) {
      return new Promise((done) => {
        const ov = document.createElement("div");
        ov.style.cssText = "position:fixed;inset:0;z-index:9999;display:flex;align-items:flex-end;justify-content:center;background:rgba(10,8,20,.35);cursor:pointer";
        ov.innerHTML = `<div style="position:relative;width:min(760px,94vw);margin-bottom:6vh;background:linear-gradient(180deg,#1c1830,#120f20);border:2px solid #c8a040;border-radius:14px;box-shadow:0 10px 40px rgba(0,0,0,.6);padding:18px 24px 22px 210px;min-height:150px;color:#f4ecd8;font-family:'Noto Sans TC',sans-serif">
          <canvas width="200" height="200" style="position:absolute;left:6px;bottom:6px;width:200px;height:200px"></canvas>
          <div class="ei-name" style="font-size:34px;font-weight:900;letter-spacing:6px;color:#f2d27a;text-shadow:0 0 12px rgba(242,210,122,.5);height:46px"><span class="a" style="opacity:0;transition:opacity .5s">永</span><span class="b" style="display:inline-block;min-width:1em"></span></div>
          <div class="ei-sub" style="font-size:12px;color:#a89ac8;margin-top:2px;opacity:0;transition:opacity .4s">財團永</div>
          <div class="ei-text" style="font-size:20px;line-height:1.6;margin-top:10px;min-height:1.6em"></div></div>`;
        document.body.appendChild(ov);
        const A = ov.querySelector(".a"), B = ov.querySelector(".b"), T = ov.querySelector(".ei-text"), SUB = ov.querySelector(".ei-sub"), cv = ov.querySelector("canvas"), g = cv.getContext("2d");
        const sec = m.name[1], t0 = performance.now();
        let landed = 0, conf = [], typed = 0, alive = true, named = 0;
        setTimeout(() => (A.style.opacity = 1), 50);
        function frame(now) {
          if (!alive) return;
          const el = now - t0;
          // 第二個字：先高速捲動，越來越慢，停在這位成員
          if (!landed) {
            if (el < 600) B.textContent = "";
            else if (el < 2100) { const sp = 40 + ((el - 600) / 1500) ** 2 * 260; if (!frame.last || now - frame.last > sp) { frame.last = now; frame.i = ((frame.i || 0) + 1) % EI.length; B.textContent = EI[frame.i]; B.style.transform = "translateY(-4px)"; setTimeout(() => (B.style.transform = ""), sp * 0.5); } }
            else { landed = now; B.textContent = ""; SUB.style.opacity = 1; }
          }
          // 特效：弄臣帽的帽子把戲（帽子翻過來，「逸」伴隨彩帶飛出來，落到名字的位置）
          g.clearRect(0, 0, 200, 200);
          if (landed && m.fx === "hat") {
            const k = Math.min(1, (now - landed) / 900);
            hat(g, 100, 150, 1 + Math.sin(k * Math.PI) * 0.1, k < 0.35 ? -k * 1.2 : -0.42 + (k - 0.35) * 0.65);
            if (k > 0.3 && !frame.burst) { frame.burst = 1; for (let i = 0; i < 70; i++) conf.push({ x: 100, y: 120, vx: (Math.random() - 0.5) * 5, vy: -2 - Math.random() * 5, c: ["#e81e1e", "#f4c000", "#b8e020", "#3a8ae0", "#fff"][i % 5], r: Math.random() * 6, a: Math.random() * 6 }); }
            if (k > 0.3) {
              const q = Math.min(1, (k - 0.3) / 0.6), yy = 120 - q * 70;
              g.save(); g.globalAlpha = named ? Math.max(0, 1 - (now - named) / 400) : 1; g.font = `900 ${Math.round(30 + q * 14)}px 'Noto Sans TC',sans-serif`; g.textAlign = "center"; g.fillStyle = "#f2d27a"; g.shadowColor = "#f2d27a"; g.shadowBlur = 14; g.fillText(sec, 100 + Math.sin(q * 9) * (1 - q) * 10, yy); g.restore();
              if (q >= 1 && !named) { named = now; B.textContent = sec; B.style.transition = "transform .25s"; B.style.transform = "scale(1.3)"; setTimeout(() => (B.style.transform = ""), 250); }
            }
          } else if (landed && !named) { named = now; B.textContent = sec; }
          for (const p of conf) { p.x += p.vx; p.y += p.vy; p.vy += 0.15; p.a += 0.2; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-4, -2, 8, 4); g.restore(); }
          conf = conf.filter((p) => p.y < 220);
          // 台詞：名字出現之後一個字一個字打出來
          if (named && typed < text.length) { if (!frame.tt || now - frame.tt > 45) { frame.tt = now; typed++; T.textContent = `「${text.slice(0, typed)}${typed >= text.length ? "」" : ""}`; } }
          requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
        ov.addEventListener("click", () => { if (typed < text.length) { typed = text.length; T.textContent = `「${text}」`; B.textContent = sec; landed = landed || performance.now(); named = named || performance.now(); return; } alive = false; ov.remove(); done(); });
      });
    },
  };
  // 弄臣帽（使用者的第二張設計圖：紅、橘、紅、綠的四個尖角＋黃色的鈴鐺）
  function hat(g, x, y, s, rot) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineWidth = 3; g.strokeStyle = "#111";
    const lobe = (col, pts, bell) => { g.fillStyle = col; g.beginPath(); g.moveTo(pts[0], pts[1]); g.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]); g.quadraticCurveTo(pts[6], pts[7], pts[8], pts[9]); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#f4e800"; g.fillRect(bell[0] - 7, bell[1] - 7, 14, 14); g.strokeRect(bell[0] - 7, bell[1] - 7, 14, 14); };
    lobe("#e81e1e", [-10, -10, -40, -70, -78, -44, -40, -48, -30, -6], [-80, -44]);
    lobe("#b8e020", [0, -14, 10, -70, 46, -78, 20, -50, 10, -10], [50, -80]);
    lobe("#f4c000", [-6, 0, -66, -36, -60, 30, -46, -2, 0, 4], [-60, 34]);
    lobe("#e81e1e", [6, -6, 50, -40, 64, 26, 46, -12, 10, 2], [64, 30]);
    g.fillStyle = "#e81e1e"; g.fillRect(-40, -4, 84, 26); g.strokeRect(-40, -4, 84, 26);
    g.restore();
  }

  // ===== Boss 戰：壞脾氣店員 =====
  if (R.CONFIG) {
    const B0 = D.boss;
    R.CONFIG.enemies.giftClerk = { name: "壞脾氣店員", ai: "giftClerk", bigBar: true, color: C.green, hp: B0.hp, atk: B0.atk, df: B0.df, spd: B0.spd, ap: B0.ap, moveCost: 1, r: B0.r };
    R.CONFIG.rooms.giftShop = {
      name: "危害禮品店", desc: "壞脾氣店員", hidden: true, retreat: null, bgm: "sounds/boss-giftclerk.mp3",
      help: "<b>壞脾氣店員</b>：每回合隨機打開櫃台上的禮物盒——可能是店員的武器（拳擊手套、大剪刀、緞帶、彩帶炮、驚喜盒），可能反過來打到店員自己，也可能是整個店裡的攻擊（禮物雨、包裝紙、彈簧小丑）。打工時交的貨越多，每回合開的箱子越多。",
      variants: { clerk: { name: "壞脾氣店員", xp: 900, gold: [110, 150], playerStart: { x: 640, y: 600 }, wave: [{ kind: "giftClerk", x: 640, y: 200 }] } },
      drawUnder(ctx, now, B) {
        const A = B.cfg.arena;
        ctx.fillStyle = "#f4e8d8"; ctx.fillRect(0, 0, A.w, A.h);
        for (let x = 0; x < A.w; x += 64) for (let y = 0; y < A.h; y += 64) { if (((x + y) / 64) % 2) { ctx.fillStyle = "rgba(200,60,60,.06)"; ctx.fillRect(x, y, 64, 64); } }
        ctx.fillStyle = "#8a5a3a"; ctx.fillRect(380, 230, 520, 40);          // 櫃台
        // 開出來的箱子（畫在店員旁邊）
        for (const f of B._giftFx || []) { const k = (now - f.t) / 900; if (k > 1.4) continue; giftBox(ctx, f.x, f.y - Math.sin(Math.min(1, k) * Math.PI) * 40, 22, f.color, f.pattern, { open: Math.min(1, Math.max(0, (k - 0.5) * 3)) }); if (k > 0.6) { ctx.font = "900 15px 'Noto Sans TC',sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = f.kind === "self" ? "#2a8a4a" : "#c62828"; ctx.fillText(f.name, f.x, f.y - 70); } }
      },
    };
    const EA = (R.EnemyArt = R.EnemyArt || {});
    EA.giftClerk = function (ctx, u, p, now) {
      const hurt = u.state.hurtAt ? Math.max(0, 1 - (now - u.state.hurtAt) / 400) : 0;
      clerk(ctx, p.x, p.y + 20, u.r * 0.85, { pop: u.alive ? 1 : 0.15, talk: !!u.state.talkUntil && now < u.state.talkUntil, shake: hurt, throwAt: u.state.throwAt, now });
    };
    EA.giftClerk.top = 150;
  }
  R.AI = R.AI || {};
  R.AI.giftClerk = {
    init(b, u) { u.state.lastHp = u.hp; },
    onHurt(b, u) { u.state.hurtAt = performance.now(); },
    async takeTurn(b, u) {
      const B0 = D.boss, trip = R.Profile?.trip?.(), got = trip?.run?.gf?.collected || 0;
      const n = Math.min(B0.max, 1 + Math.floor(got / B0.perBox));
      b.say(`壞脾氣店員：「${["給咱開！", "下一個箱子！", "這個總該有用了吧！"][b.round % 3]}」（開 ${n} 個箱子）`);
      u.state.talkUntil = performance.now() + 900;
      const W = B0.weights, L = D.bossBoxes, cols = Object.keys(D.colors), pats = Object.keys(D.patterns);
      for (let i = 0; i < n && u.alive && !b.dead && b.phase !== "over"; i++) {
        const tot = W.weapon + W.self + W.arena; let r = Math.random() * tot;
        const kind = (r -= W.weapon) < 0 ? "weapon" : (r -= W.self) < 0 ? "self" : "arena";
        const pool = L.filter((x) => x.kind === kind), X = pool[Math.floor(Math.random() * pool.length)];
        u.state.throwAt = performance.now();
        b._giftFx = (b._giftFx || []).filter((f) => performance.now() - f.t < 1400);
        b._giftFx.push({ t: performance.now(), x: u.x + (i - (n - 1) / 2) * 90, y: u.y + 60, color: cols[Math.floor(Math.random() * cols.length)], pattern: pats[Math.floor(Math.random() * pats.length)], name: X.name, kind });
        b.emit({ type: "sfx", sound: "sounds/firsler-load.mp3" });
        await b.wait(0.75);
        if (!u.alive) break;
        if (kind === "self") {
          const dmg = Math.round(u.maxHp * B0.selfHurt);
          b.say(`箱子裡是「${X.name}」——${X.text}`);
          u.hp = Math.max(1, u.hp - dmg); u.state.hurtAt = performance.now();
          b.emit({ type: "buff", unit: u, text: `-${dmg}`, color: "#2a8a4a" });
          if (X.stun) { await b.wait(0.4); break; }
          await b.wait(0.4); continue;
        }
        b.say(`箱子裡是「${X.name}」！`);
        const t = b.aggroTarget(u) || b.player;
        try { await R.AI.bossKit.MOVES[X.move.use](b, u, Object.assign({ name: X.name, ap: 0 }, X.move), t); } catch (e) { console.error(e); }
        await b.wait(0.25);
      }
      u.ap = 0;
    },
    resolveCharge(b, c) { return R.AI.bossKit.resolveCharge(b, c); },
  };
})();
