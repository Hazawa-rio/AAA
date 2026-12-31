/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/tide.js": "20261231215734" });
// #MT29530 退潮後的城市（S；使用者 12/29～12/30）：敵人、外觀、戰鬥場地 mtField、月之教堂
//   數值、文字在 js/data/tide.js
//   月之信徒：方塊＋白面紗＋額頭的月相、身上掛銀色貝殼；被打到一半，面紗底下露出鱗片和鰓（使用者：服裝底下可以是半魚人）
//   月之教堂（Boss，不會移動）：每回合月相轉一格——滿月時地基露出來（受到的傷害 ×1.5），新月時沉進水裡（×0.5）；
//     水位越高，場地下方淹得越多：回合結束時站在水裡（半魚信徒以外）嗆水，扣最大生命 4%
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = R.Data?.get?.("tide") || {};
  const TAU = Math.PI * 2;
  const PH = D.phases || [];

  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  // 月相的小圖（額頭、祭壇、畫面上用）：k＝0 新月 … 1 滿月
  function moon(c, x, y, s, k, col = "#f4f0d8", dark = "#1a2230") {
    c.save(); c.fillStyle = dark; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill();
    if (k > 0.02) { c.fillStyle = col; c.beginPath(); c.arc(x, y, s, -Math.PI / 2, Math.PI / 2); const w = s * Math.cos(Math.PI * k); c.ellipse(x, y, Math.abs(w), s, 0, Math.PI / 2, -Math.PI / 2, w > 0); c.fill(); }
    c.restore();
  }
  // 信徒：方塊＋白面紗、額頭的月相、銀貝殼；fish＝面紗掉了（鱗片、鰓、魚鰭）
  function believer(c, x, y, r, now, fish, k = 0.5) {
    c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(x, y + r * 1.05, r * 0.95, r * 0.3, 0, 0, TAU); c.fill();
    c.fillStyle = fish ? "#4a7a8a" : "#e8e8f0"; c.strokeStyle = fish ? "#1a3a4a" : "#6a6a8a"; c.lineWidth = Math.max(2, r * 0.12);
    rr(c, x - r, y - r, r * 2, r * 2, r * 0.28); c.fill(); c.stroke();
    if (fish) {
      c.fillStyle = "rgba(160,220,230,.55)"; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(x - r * 0.55 + i * r * 0.55, y - r * 0.2 + j * r * 0.4 + (i % 2) * r * 0.2, r * 0.16, 0, Math.PI); c.fill(); }      // 鱗片
      c.strokeStyle = "#1a3a4a"; c.lineWidth = 2; for (const s of [-1, 1]) for (let g = 0; g < 3; g++) { c.beginPath(); c.moveTo(x + s * r * 0.82, y - r * 0.4 + g * r * 0.22); c.lineTo(x + s * r * 0.55, y - r * 0.32 + g * r * 0.22); c.stroke(); }      // 鰓
      c.fillStyle = "#2a5a6a"; c.beginPath(); c.moveTo(x - r * 0.3, y - r); c.lineTo(x, y - r * 1.5 - Math.sin(now / 200) * 3); c.lineTo(x + r * 0.3, y - r); c.closePath(); c.fill();      // 背鰭
      c.fillStyle = "#f4f0a0"; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.5, r * 0.16, 0, TAU); c.arc(x + r * 0.35, y - r * 0.5, r * 0.16, 0, TAU); c.fill(); c.fillStyle = "#0a0a0a"; c.fillRect(x - r * 0.38, y - r * 0.58, r * 0.06, r * 0.18); c.fillRect(x + r * 0.32, y - r * 0.58, r * 0.06, r * 0.18);      // 魚眼
    } else {
      c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.moveTo(x - r * 1.1, y - r * 0.6); c.quadraticCurveTo(x, y - r * 1.5, x + r * 1.1, y - r * 0.6); c.lineTo(x + r * 0.9, y + r * 0.7); c.quadraticCurveTo(x, y + r * 1.1, x - r * 0.9, y + r * 0.7); c.closePath(); c.fill();      // 面紗
      c.strokeStyle = "rgba(150,150,180,.6)"; c.lineWidth = 1; c.stroke();
      moon(c, x, y - r * 0.55, r * 0.2, k, "#c8a040", "#3a3a5a");      // 額頭的月相
      c.fillStyle = "#c8c8d8"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x + s * r * 0.55, y + r * 0.45, r * 0.16, r * 0.12, s * 0.4, 0, TAU); c.fill(); }      // 銀貝殼
    }
  }
  // 教堂（Boss）：尖塔、彩繪玻璃上的月亮、大門＝嘴；p2＝裂開
  function church(c, x, y, r, now, p2, sink) {
    c.save(); c.translate(x, y);
    const W0 = r * 2.4, H0 = r * 2.2, s = sink || 0;
    c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(0, H0 * 0.5, W0 * 0.6, r * 0.35, 0, 0, TAU); c.fill();
    c.beginPath(); c.rect(-W0, -H0 * 2, W0 * 2, H0 * 2.5 - s * H0 * 0.6); c.clip();      // 沉進水裡的部分看不到
    c.fillStyle = "#c8d0e0"; c.strokeStyle = "#4a5a7a"; c.lineWidth = 3;
    rr(c, -W0 / 2, -H0 * 0.35, W0, H0 * 0.85, 6); c.fill(); c.stroke();      // 本堂
    for (const [dx, hh] of [[-W0 * 0.38, 1.25], [0, 1.6], [W0 * 0.38, 1.25]]) {      // 三座尖塔
      c.fillStyle = "#b8c0d8"; c.fillRect(dx - r * 0.2, -H0 * 0.35 - r * hh * 0.6, r * 0.4, r * hh * 0.6);
      c.fillStyle = "#3a4a6a"; c.beginPath(); c.moveTo(dx - r * 0.26, -H0 * 0.35 - r * hh * 0.6); c.lineTo(dx, -H0 * 0.35 - r * hh * 1.15 + (p2 && dx === 0 ? r * 0.3 : 0)); c.lineTo(dx + r * 0.26, -H0 * 0.35 - r * hh * 0.6); c.closePath(); c.fill();
    }
    // 彩繪玻璃（玫瑰窗）：上面的月亮會轉
    const gx = 0, gy = -H0 * 0.08, gr = r * 0.42;
    for (let i = 0; i < 8; i++) { c.fillStyle = ["#c8402a", "#2a6ac8", "#e8c040", "#3a9a5a"][i % 4]; c.beginPath(); c.moveTo(gx, gy); c.arc(gx, gy, gr, (i / 8) * TAU + now / 3000, ((i + 1) / 8) * TAU + now / 3000); c.closePath(); c.fill(); }
    moon(c, gx, gy, gr * 0.5, 0.5 + 0.5 * Math.sin(now / 1500), "#f4f0d8", "#1a2230");
    c.strokeStyle = "#2a3a5a"; c.lineWidth = 3; c.beginPath(); c.arc(gx, gy, gr, 0, TAU); c.stroke();
    // 大門＝嘴
    const open = 0.4 + 0.3 * Math.sin(now / 500);
    c.fillStyle = "#1a1018"; c.beginPath(); c.moveTo(-r * 0.4, H0 * 0.5); c.lineTo(-r * 0.4, H0 * 0.32 - open * r * 0.3); c.quadraticCurveTo(0, H0 * 0.05 - open * r * 0.4, r * 0.4, H0 * 0.32 - open * r * 0.3); c.lineTo(r * 0.4, H0 * 0.5); c.closePath(); c.fill();
    c.fillStyle = "#f4f0e0"; for (let t = 0; t < 5; t++) { const tx = -r * 0.32 + t * r * 0.16; c.beginPath(); c.moveTo(tx, H0 * 0.5); c.lineTo(tx + r * 0.07, H0 * 0.42); c.lineTo(tx + r * 0.14, H0 * 0.5); c.fill(); }      // 牙齒
    if (p2) { c.strokeStyle = "#1a1a2a"; c.lineWidth = 3; c.beginPath(); c.moveTo(-W0 * 0.3, -H0 * 0.3); c.lineTo(-W0 * 0.1, 0); c.lineTo(-W0 * 0.25, H0 * 0.3); c.moveTo(W0 * 0.35, -H0 * 0.2); c.lineTo(W0 * 0.15, H0 * 0.1); c.stroke(); c.fillStyle = `rgba(200,40,60,${0.3 + 0.2 * Math.sin(now / 160)})`; c.beginPath(); c.arc(0, H0 * 0.42, r * 0.25, 0, TAU); c.fill(); }      // 裂痕、地基底下的心跳
    c.restore();
  }
  // 貝殼守衛
  function shell(c, x, y, r, now) {
    c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(x, y + r * 1.05, r, r * 0.3, 0, 0, TAU); c.fill();
    c.fillStyle = "#e8d8c0"; c.strokeStyle = "#8a6a4a"; c.lineWidth = 2.5; rr(c, x - r, y - r, r * 2, r * 2, r * 0.28); c.fill(); c.stroke();
    c.fillStyle = "#d8b8a0"; c.beginPath(); c.moveTo(x - r * 1.1, y + r * 0.2); for (let i = 0; i <= 6; i++) { const a = Math.PI + (i / 6) * Math.PI; c.lineTo(x + Math.cos(a) * r * 1.2, y - r * 0.2 + Math.sin(a) * r * 1.1); } c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "#8a6a4a"; c.lineWidth = 1.5; for (let i = 1; i < 6; i++) { const a = Math.PI + (i / 6) * Math.PI; c.beginPath(); c.moveTo(x, y + r * 0.1); c.lineTo(x + Math.cos(a) * r * 1.15, y - r * 0.2 + Math.sin(a) * r * 1.05); c.stroke(); }
    c.fillStyle = "#1a1a2a"; c.fillRect(x - r * 0.45, y + r * 0.35, r * 0.2, r * 0.12); c.fillRect(x + r * 0.25, y + r * 0.35, r * 0.2, r * 0.12);
  }

  const A = (R.EnemyArt = R.EnemyArt || {});
  const phaseK = () => { const b = R._B, p = b?._mt?.phase ?? PH.length - 1; return p / Math.max(1, PH.length - 1); };
  A.mtVeiled = (c, u, p, now) => believer(c, p.x, p.y, u.r || 23, now, u.alive && u.maxHp && u.hp < u.maxHp * 0.5, phaseK());
  A.mtFish = (c, u, p, now) => believer(c, p.x, p.y, u.r || 24, now, true);
  A.mtShell = (c, u, p, now) => shell(c, p.x, p.y, u.r || 26, now);
  A.mtChurch = (c, u, p, now) => church(c, p.x, p.y, (u.r || 64) * 0.9, now, !!u.state?.p2, R._B?._mt?.sink || 0);
  A.mtChurch.top = 110;

  // 彈幕貼圖：彩繪玻璃碎片、鐘聲
  const PA = (R.ProjArt = R.ProjArt || {});
  PA.mtGlass = (c, b, t) => {
    const s = b.r, col = ["#e8502a", "#3a7ae8", "#f0c840", "#4ab86a"][Math.floor(Math.abs(b.x * 7 + b.y * 3)) % 4];
    c.save(); c.translate(b.x, b.y); c.rotate(t / 160 + b.x * 0.01);
    c.fillStyle = col; c.globalAlpha = 0.85; c.beginPath(); c.moveTo(s * 1.3, 0); c.lineTo(-s * 0.6, s * 0.9); c.lineTo(-s * 0.9, -s * 0.5); c.closePath(); c.fill();
    c.globalAlpha = 1; c.strokeStyle = "#1a1a2a"; c.lineWidth = 1.5; c.stroke(); c.restore();
  };
  PA.mtBell = (c, b, t) => {
    const s = b.r; c.save(); c.translate(b.x, b.y); c.rotate(b.ang || 0);
    c.strokeStyle = "rgba(240,220,140,.9)"; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.globalAlpha = 1 - i * 0.3; c.beginPath(); c.arc(-i * 5, 0, s * (0.7 + i * 0.25), -0.9, 0.9); c.stroke(); }
    c.restore();
  };

  // ===== 戰鬥場地 mtField =====
  if (R.CONFIG && D.enemies) {
    const E = R.CONFIG.enemies;
    for (const [k, f] of Object.entries(D.enemies)) {
      E[k] = Object.assign({ moveCost: 1, sounds: { move: "sounds/slime-move.mp3" } }, f);
      if (D.kits?.[k]) E[k].kit = D.kits[k];
      if (D.drops?.[k]) E[k].drops = D.drops[k];
    }
    const variants = {};
    for (const [k, G0] of Object.entries(D.groups || {})) {
      const kinds = G0.list.map(([e]) => e).filter((e, i, a) => a.indexOf(e) === i);
      variants[k] = { name: G0.name, desc: G0.name, xp: G0.xp, gold: G0.boss ? [150, 220] : [26, 46], playerStart: { x: 640, y: 600 }, wave: G0.list.map(([kind, x, y]) => ({ kind, x, y })), help: kinds.map((e) => `<b>${E[e].name}</b>：${D.kits?.[e]?.help || ""}`).join("<br>") };
      if (G0.boss) { variants[k].retreat = null; variants[k].bgm = "sounds/boss-bgm.mp3"; variants[k].boss = true; }
    }
    const S = (b) => (b._mt = b._mt || { phase: PH.length - 1, dir: -1, sink: 0 });
    const waterY = (b, p) => { const Ah = b.cfg.arena.h, w = PH[p]?.water || 0; return Ah - (w / 4) * Ah * 0.55; };      // 水面（y 以下淹著）
    const room = {
      name: "退潮後的城市", desc: "退潮後的街道（月相每回合會變）", hidden: true, bgm: "sounds/bgm-battle.mp3", variants,
      onStart(b) {
        const s = S(b), boss = b.units.some((u) => u.kind === "mtChurch");
        // 一般戰鬥：用地圖上現在的月相；Boss 戰：從滿月開始，每回合轉一格（滿月→新月→滿月…）
        let p = PH.length - 1; try { const q = R.Profile?.trip?.()?.qdata?.MT29530; if (q && Number.isFinite(q.phase)) p = q.phase; } catch (e) {}
        s.phase = boss ? PH.length - 1 : p; s.boss = boss;
        b.say(`月相：${PH[s.phase].name}${boss ? "——教堂的月亮每回合轉一格（滿月時地基露出來、新月時沉進水裡）" : ""}`);
        const C = b.units.find((u) => u.kind === "mtChurch");
        const dmg = b.damage.bind(b);
        b.damage = function (src, dst, base, mult = 1, note = "") {
          if (dst?.kind === "mtChurch") { const w = PH[S(this).phase]?.water || 0; mult *= w === 0 ? 1.5 : w >= 4 ? 0.5 : 1; }
          return dmg(src, dst, base, mult, note);
        };
        // 教堂不會移動
        const mv = b.enemyMoveToward.bind(b);
        b.enemyMoveToward = function (u, t, stop) { return u?.kind === "mtChurch" ? false : mv(u, t, stop); };
        const orig = b.nextTurn.bind(b);
        b.nextTurn = function () {
          const r0 = this.round, r = orig();
          if (this.round !== r0 && r0 >= 1 && this.phase !== "over") {
            const s0 = S(this);
            // 回合結束：站在水裡嗆水（半魚信徒不怕）
            const wy = waterY(this, s0.phase), u = this.player;
            if (u?.alive && u.y > wy) { const amt = Math.min(Math.max(1, Math.round(u.maxHp * 0.04)), Math.max(0, u.hp - 1)); if (amt > 0) { u.hp -= amt; this.emit({ type: "damage", unit: u, amount: amt }); this.say(`你泡在水裡嗆了幾口水（生命 −${amt}）`); } }
            if (s0.boss) {
              let np = s0.phase + s0.dir; if (np < 0 || np >= PH.length) { s0.dir *= -1; np = s0.phase + s0.dir; }
              s0.phase = np;
              const nm = PH[np].name, w = PH[np].water;
              this.say(`月相轉成${nm}——${w === 0 ? "教堂的地基露出來了（受到的傷害 ×1.5）" : w >= 4 ? "教堂沉進了水裡（受到的傷害 ×0.5）" : `水位 ${w}`}`);
              if (C?.alive) this.skillTag?.(C, nm);
            }
          }
          return r;
        };
      },
      drawUnder(ctx, now, b) {
        const Aw = b.cfg.arena.w, Ah = b.cfg.arena.h;
        // 退潮後的街道：濕的石板
        ctx.fillStyle = "#6a6a62"; ctx.fillRect(0, 0, Aw, Ah);
        ctx.strokeStyle = "rgba(30,30,40,.35)"; ctx.lineWidth = 2; for (let y = 0; y < Ah; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(Aw, y); ctx.stroke(); for (let x = ((y / 64) % 2) * 48; x < Aw; x += 96) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 64); ctx.stroke(); } }
        ctx.fillStyle = "rgba(220,220,200,.12)"; for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.ellipse((i * 211) % Aw, (i * 137) % Ah, 14, 6, 0, 0, TAU); ctx.fill(); }      // 貝殼
      },
      drawTop(ctx, now, b) {
        const s = S(b), Aw = b.cfg.arena.w, Ah = b.cfg.arena.h;
        const target = waterY(b, s.phase); s.wy = s.wy == null ? target : s.wy + (target - s.wy) * 0.05;
        s.sink = s.boss ? Math.max(0, ((PH[s.phase]?.water || 0) - 1) / 3) : 0;
        if (s.wy < Ah - 2) {
          ctx.fillStyle = "rgba(40,90,140,.45)"; ctx.fillRect(0, s.wy, Aw, Ah - s.wy);
          ctx.strokeStyle = "rgba(200,230,255,.6)"; ctx.lineWidth = 2; ctx.beginPath(); for (let x = 0; x <= Aw; x += 16) { const y = s.wy + Math.sin(x / 40 + now / 400) * 4; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
        }
        // 月相（右上）
        const k = s.phase / Math.max(1, PH.length - 1);
        ctx.fillStyle = "rgba(10,14,30,.7)"; ctx.fillRect(Aw - 150, Ah - 40, 140, 30); moon(ctx, Aw - 132, Ah - 25, 11, k); ctx.fillStyle = "#f4f0d8"; ctx.font = "900 13px 'Noto Sans TC', sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(`${PH[s.phase]?.name || ""}・水位 ${PH[s.phase]?.water ?? 0}`, Aw - 114, Ah - 25);
      },
    };
    R.CONFIG.rooms.mtField = room;
  }
  R.Tide = Object.assign(R.Tide || {}, { moon, believer, church, shell, rr });
})();
