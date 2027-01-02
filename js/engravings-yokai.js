/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/engravings-yokai.js": "20270102154844" });
// 妖怪主題的刻印（使用者 12/29）：效果與畫面。資料（名字、數值、貼圖）在 js/data/engravings.js
//   動畫風格：「繪卷」系列照地圖改成浮世繪風（粗墨線、平塗、捲曲的紋樣）；其他的沿用角色本來的風格
//   刻印的攻擊會和等級一起成長：R.Engravings.power(u, id)（js/engravings.js）
(function () {
  const R = window.RPG, E = R.Engravings;
  if (!E) return;
  const K = E.code, FX = E.FX, dist = (a, b, c, d) => Math.hypot(c - a, d - b);
  const INK = "#1e1a2a", PAPER = "#f2e6c8";
  const delayDmg = (b, t, f) => { const o = b.hitDelay; b.hitDelay = t; try { f(); } finally { b.hitDelay = o; } };
  const enemies = (b) => b.enemies().filter((e) => e.alive && !e.demon);
  // 一條線段（寬 w）會碰到的敵人（看得到才算）
  const onSeg = (b, x1, y1, x2, y2, w) => enemies(b).filter((e) => R.geo.pointSeg(e.x, e.y, x1, y1, x2, y2) <= e.r + w / 2 && (!b.seen || b.seen({ x: x1, y: y1 }, e)));
  // 投射物從 (x,y) 朝 ang 飛 len：撞到掩體就停
  const shot = (b, x, y, ang, len) => { const dx = Math.cos(ang), dy = Math.sin(ang), t = b.rayCover ? b.rayCover(x, y, dx, dy, len, "shot") : len; return { x: x + dx * t, y: y + dy * t }; };

  // ===================== 浮世繪風的小畫法 =====================
  // 風刃：新月形，靛藍平塗＋墨線，尾巴捲一圈
  function windBlade(c, x, y, ang, s) {
    c.save(); c.translate(x, y); c.rotate(ang);
    c.beginPath(); c.moveTo(s, 0); c.quadraticCurveTo(0, -s * 0.9, -s, -s * 0.2); c.quadraticCurveTo(-s * 0.2, -s * 0.35, s, 0); c.closePath();
    c.fillStyle = "#3a5a9a"; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(s * 0.6, -s * 0.12); c.quadraticCurveTo(0, -s * 0.55, -s * 0.6, -s * 0.25); c.strokeStyle = "#e8f0ff"; c.lineWidth = 1.6; c.stroke();
    c.beginPath(); c.arc(-s * 0.95, -s * 0.05, s * 0.22, Math.PI * 1.2, Math.PI * 2.9); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    c.restore();
  }
  // 煙霧球：白灰的圓，墨線外框，裡面一道渦紋
  function puff(c, x, y, r, t) {
    c.save(); c.translate(x, y); c.rotate(t / 70);
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = "#eceaf0"; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    c.beginPath(); for (let i = 0; i < 26; i++) { const a = i * 0.45, rr = r * 0.75 * (i / 26); c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.lineWidth = 1.3; c.stroke();
    c.restore();
  }
  // 浮世繪的火焰（紫色）：水滴形＋捲起來的火尖
  function flame(c, x, y, s, t, col = "#9a4ad0", hi = "#e0c0ff") {
    const w = Math.sin(t / 120 + x) * s * 0.12;
    c.save(); c.translate(x, y);
    c.beginPath(); c.moveTo(0, s * 0.7); c.bezierCurveTo(-s * 0.9, s * 0.3, -s * 0.5, -s * 0.5, w, -s * 1.1); c.bezierCurveTo(s * 0.1, -s * 0.5, s * 0.95, -s * 0.2, 0, s * 0.7); c.closePath();
    c.fillStyle = col; c.fill(); c.lineWidth = 2; c.strokeStyle = "#2a0e3a"; c.stroke();
    c.beginPath(); c.moveTo(0, s * 0.45); c.bezierCurveTo(-s * 0.4, s * 0.15, -s * 0.2, -s * 0.3, w * 0.6, -s * 0.6); c.strokeStyle = hi; c.lineWidth = 1.8; c.stroke();
    c.beginPath(); c.arc(w - s * 0.18, -s * 1.05, s * 0.18, 0, Math.PI * 1.4); c.strokeStyle = "#2a0e3a"; c.lineWidth = 1.6; c.stroke();
    c.restore();
  }
  // 蜘蛛網（墨線）
  function web(c, x, y, r, a = 1) {
    c.save(); c.globalAlpha *= a; c.strokeStyle = INK; c.lineWidth = 1.4;
    const n = 8;
    for (let i = 0; i < n; i++) { const g = (i / n) * Math.PI * 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(g) * r, y + Math.sin(g) * r); c.stroke(); }
    for (let ring = 1; ring <= 4; ring++) {
      const rr = (r * ring) / 4.2; c.beginPath();
      for (let i = 0; i <= n; i++) { const g = (i / n) * Math.PI * 2, g0 = ((i - 0.5) / n) * Math.PI * 2; const px = x + Math.cos(g) * rr, py = y + Math.sin(g) * rr; if (!i) c.moveTo(px, py); else c.quadraticCurveTo(x + Math.cos(g0) * rr * 0.86, y + Math.sin(g0) * rr * 0.86, px, py); }
      c.stroke();
    }
    c.fillStyle = "#6a2a6a"; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill(); c.fillStyle = "#e8a8c8"; c.beginPath(); c.arc(x, y - 6, 4, 0, Math.PI * 2); c.fill();      // 中間的絡新婦
    c.restore();
  }
  // 手掌（合掌用）：方塊手掌＋四根指頭，墨線
  function palm(c, x, y, s, flip) {
    c.save(); c.translate(x, y); c.scale(flip ? -1 : 1, 1);
    c.fillStyle = "#e8d8c8"; c.strokeStyle = INK; c.lineWidth = 3;
    c.beginPath(); c.roundRect(-s * 0.45, -s * 0.2, s * 0.5, s * 0.9, s * 0.12); c.fill(); c.stroke();
    for (let i = 0; i < 4; i++) { const h = s * (0.72 - Math.abs(i - 1.3) * 0.1); c.beginPath(); c.roundRect(-s * 0.45 + i * s * 0.125, -s * 0.2 - h, s * 0.11, h + 4, s * 0.05); c.fill(); c.stroke(); }
    c.fillStyle = "#a0202a"; c.fillRect(-s * 0.47, s * 0.62, s * 0.54, s * 0.16); c.strokeRect(-s * 0.47, s * 0.62, s * 0.54, s * 0.16);      // 紅色的袖口
    c.restore();
  }
  // 不倒翁（達摩）
  function daruma(c, x, y, r, t, wob = 0) {
    c.save(); c.translate(x, y); c.rotate(Math.sin(t / 160) * wob);
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(0, r * 0.95, r * 0.9, r * 0.3, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(0, 0, r, r * 1.05, 0, 0, Math.PI * 2); c.fillStyle = "#d8302a"; c.fill(); c.lineWidth = 2.5; c.strokeStyle = "#4a0a0a"; c.stroke();
    c.beginPath(); c.ellipse(0, -r * 0.18, r * 0.58, r * 0.5, 0, 0, Math.PI * 2); c.fillStyle = "#f8f0e0"; c.fill(); c.lineWidth = 1.5; c.stroke();
    c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(-r * 0.22, -r * 0.22, r * 0.12, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#1a1a1a"; c.lineWidth = 1.4; c.beginPath(); c.arc(r * 0.22, -r * 0.22, r * 0.11, 0, Math.PI * 2); c.stroke();      // 右眼還沒點
    c.beginPath(); c.moveTo(-r * 0.38, -r * 0.42); c.quadraticCurveTo(-r * 0.22, -r * 0.56, -r * 0.06, -r * 0.42); c.moveTo(r * 0.06, -r * 0.42); c.quadraticCurveTo(r * 0.22, -r * 0.56, r * 0.38, -r * 0.42); c.stroke();
    c.strokeStyle = "#e8c040"; c.lineWidth = 2; c.beginPath(); c.arc(0, r * 0.2, r * 0.7, 0.35, Math.PI - 0.35); c.stroke();
    c.restore();
  }
  // 菊人形：方塊身體（人形的東西都一樣＝方塊＋特徵），身上開滿菊花，白臉
  function kikuDoll(c, x, y, r, t) {
    const bob = Math.sin(t / 400 + x) * 1.5;
    c.save(); c.translate(x, y + bob);
    c.fillStyle = "rgba(90,40,90,.16)"; c.beginPath(); c.arc(0, 0, r + 9, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#3a6a3a"; c.beginPath(); c.roundRect(-r, -r, r * 2, r * 2.1, 6); c.fill(); c.lineWidth = 2; c.strokeStyle = "#1a2a1a"; c.stroke();      // 綠葉的底
    const fl = [[-0.7, -0.7, "#f0d040"], [0.7, -0.75, "#e86a8a"], [-0.75, 0.15, "#f4f0e8"], [0.75, 0.2, "#f0d040"], [-0.45, 0.85, "#e86a8a"], [0.45, 0.85, "#f4f0e8"], [0, 1.05, "#f0d040"]];
    for (const [fx, fy, col] of fl) { c.fillStyle = col; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + t / 2000; c.beginPath(); c.ellipse(fx * r + Math.cos(a) * r * 0.2, fy * r + Math.sin(a) * r * 0.2, r * 0.16, r * 0.07, a, 0, Math.PI * 2); c.fill(); } c.fillStyle = "#c8902a"; c.beginPath(); c.arc(fx * r, fy * r, r * 0.08, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "#fbf6ee"; c.beginPath(); c.roundRect(-r * 0.45, -r * 0.5, r * 0.9, r * 0.85, 4); c.fill(); c.strokeStyle = "#6a3a5a"; c.lineWidth = 1.5; c.stroke();      // 白臉
    c.fillStyle = "#14101a"; c.fillRect(-r * 0.45, -r * 0.5, r * 0.9, r * 0.2);
    c.fillStyle = "#3a2d70"; c.beginPath(); c.ellipse(-r * 0.18, -r * 0.08, 2, 3, 0, 0, Math.PI * 2); c.ellipse(r * 0.18, -r * 0.08, 2, 3, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#c8302a"; c.fillRect(-r * 0.08, r * 0.14, r * 0.16, 2.5);
    c.restore();
    c.fillStyle = "#6a3a5a"; c.font = "11px 'Noto Sans TC', sans-serif"; c.textAlign = "center"; c.textBaseline = "top"; c.fillText("心魔・菊人形", x, y + r * 1.2 + 8);
  }

  // ===================== 特效 =====================
  // 使用者 12/29：風刃和煙霧球是「轉著」飛出去的
  FX.mkCross = { dur: () => 650, draw(c, ev, k, t) { for (const p of ev.ends) { const q = Math.min(1, k * 1.6), x = ev.x + (p.x - ev.x) * q, y = ev.y + (p.y - ev.y) * q; windBlade(c, x, y, Math.atan2(p.y - ev.y, p.x - ev.x) + k * Math.PI * 7, 32); } } };
  FX.mkPuffs = { dur: () => 700, draw(c, ev, k, t) { for (const p of ev.ends) { const q = Math.min(1, k * 1.4); puff(c, ev.x + (p.x - ev.x) * q, ev.y + (p.y - ev.y) * q, 14, t); } } };
  FX.mkGold = { dur: () => 520, draw(c, ev, k) {
    const q = Math.min(1, k * 2.2), x = ev.x1 + (ev.x2 - ev.x1) * q, y = ev.y1 + (ev.y2 - ev.y1) * q;
    c.save(); c.lineCap = "round"; c.strokeStyle = "rgba(255,220,90,.55)"; c.lineWidth = 16; c.beginPath(); c.moveTo(ev.x1, ev.y1); c.lineTo(x, y); c.stroke();
    c.strokeStyle = "#fffbe0"; c.lineWidth = 5; c.stroke(); c.fillStyle = "#fff4a0"; c.beginPath(); c.arc(x, y, 9 * (1 - k * 0.5), 0, Math.PI * 2); c.fill(); c.restore(); } };
  FX.mkClap = { dur: () => 1100, draw(c, ev, k, t) {
    const s = Math.max(60, ev.r * 0.9), gap = k < 0.45 ? (1 - k / 0.45) * ev.r * 1.3 : 0, y = ev.y - s * 0.1;
    c.save(); c.globalAlpha = k > 0.8 ? (1 - k) * 5 : 1;
    c.fillStyle = "rgba(60,10,30,.25)"; c.beginPath(); c.arc(ev.x, ev.y, ev.r, 0, Math.PI * 2); c.fill();
    palm(c, ev.x - gap - s * 0.02, y, s, false); palm(c, ev.x + gap + s * 0.02, y, s, true);
    if (k >= 0.45 && k < 0.7) { c.strokeStyle = "#e8d040"; c.lineWidth = 3; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, r0 = s * 0.6, r1 = r0 + (k - 0.45) * 400; c.beginPath(); c.moveTo(ev.x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(ev.x + Math.cos(a) * r1, y + Math.sin(a) * r1); c.stroke(); } }
    c.restore(); } };
  FX.mkGohei = { dur: () => 380, draw(c, ev, k) {
    const a = ev.ang - ev.half + ev.half * 2 * Math.min(1, k * 1.3), L = ev.radius;
    c.save(); c.translate(ev.x, ev.y);
    c.fillStyle = "rgba(255,250,235,.25)"; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, L, ev.ang - ev.half, a); c.closePath(); c.fill();
    c.rotate(a); c.strokeStyle = "#8a5a2a"; c.lineWidth = 4; c.beginPath(); c.moveTo(10, 0); c.lineTo(L * 0.85, 0); c.stroke();
    c.fillStyle = "#fffaf0"; c.strokeStyle = "#5a5a6a"; c.lineWidth = 1.2;
    for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(L * 0.82, 0); for (let i = 0; i < 4; i++) { c.lineTo(L * 0.82 - (i % 2 ? 10 : 2) - i * 4, sd * (8 + i * 9)); c.lineTo(L * 0.82 - (i % 2 ? 2 : 10) - i * 4, sd * (12 + i * 9)); } c.lineTo(L * 0.7, 0); c.closePath(); c.fill(); c.stroke(); }
    c.restore(); } };
  FX.mkMino = { dur: () => 700, draw(c, ev, k) {
    c.save(); c.globalAlpha = 1 - k; c.translate(ev.x, ev.y - k * 18);
    c.fillStyle = "#b8a060"; c.strokeStyle = "#5a4820"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -24); c.lineTo(18, -14); c.lineTo(24, 22); c.lineTo(-24, 22); c.lineTo(-18, -14); c.closePath(); c.fill(); c.stroke();
    for (let x = -16; x <= 16; x += 6) { c.beginPath(); c.moveTo(x, -12); c.lineTo(x * 1.25, 22); c.stroke(); }
    c.restore(); } };
  FX.mkTsukumo = { dur: () => 560, draw(c, ev, k, t) {
    const q = Math.min(1, k * 1.8), x = ev.x1 + (ev.x2 - ev.x1) * q, y = ev.y1 + (ev.y2 - ev.y1) * q, ang = Math.atan2(ev.y2 - ev.y1, ev.x2 - ev.x1);
    c.save(); c.strokeStyle = "rgba(30,26,42,.35)"; c.lineWidth = 3; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(ev.x1, ev.y1); c.lineTo(x, y); c.stroke(); c.setLineDash([]);
    c.translate(x, y); c.rotate(ang + Math.PI / 2 + Math.sin(t / 60) * 0.2);
    c.beginPath(); c.moveTo(-22, 6); c.quadraticCurveTo(0, -26, 22, 6); c.closePath(); c.fillStyle = "#d84a3a"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();      // 唐傘
    c.strokeStyle = INK; c.lineWidth = 1.2; for (const dx of [-12, 0, 12]) { c.beginPath(); c.moveTo(0, -18); c.lineTo(dx, 6); c.stroke(); }
    c.fillStyle = "#fff8e0"; c.beginPath(); c.arc(0, -6, 5, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(0, -6, 2.2, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#c8302a"; c.lineWidth = 3; c.beginPath(); c.moveTo(-3, 6); c.quadraticCurveTo(0, 16, 4, 10); c.stroke();      // 舌頭
    c.restore(); } };
  FX.mkFoxPop = { dur: () => 520, draw(c, ev, k, t) { c.save(); c.globalAlpha = 1 - k; flame(c, ev.x, ev.y - k * 20, 14 + k * 16, t); c.restore(); } };
  FX.mkWebHit = { dur: () => 600, draw(c, ev, k) { c.save(); c.globalAlpha = 1 - k; c.strokeStyle = INK; c.lineWidth = 1.6; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; c.beginPath(); c.moveTo(ev.x + Math.cos(a) * 30, ev.y + Math.sin(a) * 30); c.lineTo(ev.x + Math.cos(a + 1.6) * 30, ev.y + Math.sin(a + 1.6) * 30); c.stroke(); } c.restore(); } };

  // ===================== 弗爾斯勒 =====================
  // 繪卷-狂風席捲：吐出煙霧時，煙霧中心朝十字四個方向射出風刃
  K.ykGaleScroll = { on: { smoke(b, u, n, { zone }) {
    if (!zone) return;
    const id = "ykGaleScroll", len = E.num(id, "len", 240), w = E.num(id, "width", 34), ends = [], hit = new Set();
    for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2, p = shot(b, zone.x, zone.y, a, len); ends.push(p); for (const e of onSeg(b, zone.x, zone.y, p.x, p.y, w)) hit.add(e); }
    b.emit({ type: "mkCross", x: zone.x, y: zone.y, ends });
    b.emit({ type: "sfx", sound: "sounds/firsler-smoke.mp3", rate: 1.6 });
    delayDmg(b, 0.25, () => { for (const e of hit) E.hit(b, u, id, e); });
  } } };
  // 繪卷-煙嵐漫漫：箭矢射過煙霧，那團煙霧環狀射出一圈煙霧球（同一次行動每團煙霧一次）
  K.ykHazeScroll = { on: { arrow(b, u, n, { arrows }) {
    const id = "ykHazeScroll", N = E.num(id, "n", 8), reach = E.num(id, "reach", 120);
    const zs = b.zones.filter((z) => z.type === "smoke" && !z.trail && arrows.some((a) => R.geo.pointSeg(z.x, z.y, a.from.x, a.from.y, a.to.x, a.to.y) <= z.r)).slice(0, 3);
    for (const z of zs) {
      const ends = [], hit = new Set();
      for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, p = shot(b, z.x, z.y, a, z.r + reach); ends.push(p); for (const e of onSeg(b, z.x, z.y, p.x, p.y, 26)) hit.add(e); }
      b.emit({ type: "mkPuffs", x: z.x, y: z.y, ends, delay: 0.25 });
      delayDmg(b, 0.5, () => { for (const e of hit) E.hit(b, u, id, e); });
    }
  } } };
  // 疾風矢：上膛後沒移動就射＝箭的路線留下煙霧軌跡；冷卻 2 次（第 1、4、7…次觸發）
  K.ykGaleArrow = { on: { arrow(b, u, n, { arrows, still, q }) {
    if (!q || !still) return;
    const id = "ykGaleArrow", every = E.num(id, "every", 3);
    u.state.mkGaleN = (u.state.mkGaleN || 0) + 1;
    if ((u.state.mkGaleN - 1) % every !== 0) { b.emit({ type: "buff", unit: u, text: `疾風矢：冷卻（${every - ((u.state.mkGaleN - 1) % every)}）`, color: "#8a8aa0" }); return; }
    const r = E.num(id, "trailR", 46), turns = E.num(id, "trailTurns", 1), main = arrows[0];
    if (!main) return;
    // 使用者 12/29：煙霧軌跡是「一個整體」（一整條膠囊形的煙霧，大招只算一團）
    const L = dist(main.from.x, main.from.y, main.to.x, main.to.y); if (L < 30) return;
    const ux = (main.to.x - main.from.x) / L, uy = (main.to.y - main.from.y) / L, s0 = Math.min(u.r + 10, L / 3);
    const seg = { x1: main.from.x + ux * s0, y1: main.from.y + uy * s0, x2: main.to.x, y2: main.to.y };
    b.zones.push({ id: "tr" + Math.random().toString(36).slice(2, 7), type: "smoke", trail: true, owner: u, seg, x: (seg.x1 + seg.x2) / 2, y: (seg.y1 + seg.y2) / 2, r, turnsLeft: turns });
    b.say("疾風矢：箭矢留下了一道煙霧軌跡");
    b.emit({ type: "buff", unit: u, text: "疾風矢", color: "#5a6a8a" });
  } } };

  // ===================== 伊爾舒 =====================
  // 菊人形：心魔變成菊人形，每次輪到伊爾舒時主動向她靠近一步
  K.ykKikuDoll = {
    drawUnit(c, unit, now, b, u) { if (!unit.demon || unit.owner !== u) return false; if (unit.alive) kikuDoll(c, unit.x, unit.y, unit.r, now); return true; },
    on: { turnStart(b, u, n, { unit }) {
      if (unit !== u) return;
      const d = b.units.find((x) => x.demon && x.owner === u && x.alive);
      if (!d) return;
      const D = dist(d.x, d.y, u.x, u.y), keep = u.r + d.r + 16, step = Math.min(E.num("ykKikuDoll", "step", 70), D - keep);
      if (step < 4) return;
      const from = { x: d.x, y: d.y };
      for (const s of [step, step / 2]) { const nx = d.x + ((u.x - d.x) / D) * s, ny = d.y + ((u.y - d.y) / D) * s; if (!b.blocked(d, nx, ny)) { d.x = nx; d.y = ny; break; } }
      if (d.x === from.x && d.y === from.y) return;
      b.emit({ type: "leap", unit: d, from, to: { x: d.x, y: d.y }, duration: 0.35, height: 6 });
      b.say("菊人形朝伊爾舒走近了一步");
    } },
  };

  // ===================== 觀知命 =====================
  // 祈福繪馬：身處吉位時，符咒額外射出一道短距離金光
  K.ykEma = { on: { talisman(b, u, n, { d, lucky }) {
    if (!lucky || !d) return;
    const id = "ykEma", range = E.num(id, "range", 240), w = E.num(id, "width", 26);
    const end = shot(b, u.x, u.y, d.ang, range);
    const hit = onSeg(b, u.x, u.y, end.x, end.y, w).sort((a, c) => dist(u.x, u.y, a.x, a.y) - dist(u.x, u.y, c.x, c.y))[0];
    const to = hit ? { x: hit.x, y: hit.y } : end;
    b.emit({ type: "mkGold", x1: u.x, y1: u.y, x2: to.x, y2: to.y, delay: 0.1 });
    b.emit({ type: "sfx", sound: "sounds/guan-chime.mp3", rate: 1.3, delay: 0.1 });
    if (hit) delayDmg(b, 0.25, () => E.hit(b, u, id, hit));
  } } };
  // 禍津日穢片：兇位設立時，一雙大手在兇位上合掌
  K.ykMagatsu = { on: { unlucky(b, u, n, { zone }) {
    if (!zone || zone.type !== "unlucky") return;
    b.emit({ type: "mkClap", x: zone.x, y: zone.y, r: zone.r });
    b.emit({ type: "sfx", sound: "sounds/slime-slam.mp3", delay: 0.48 });
    b.say("禍津日穢片：兇位上方，一雙大手合掌");
    const hit = enemies(b).filter((e) => dist(e.x, e.y, zone.x, zone.y) <= zone.r + e.r);
    delayDmg(b, 0.5, () => { for (const e of hit) E.hit(b, u, "ykMagatsu", e); });
  } } };

  // ===================== 霍夫曼 =====================
  // 達摩君：噴氣裝置位移時原地留下不倒翁（我方的召喚物、1 血、decoy＝低智力的敵人會去打它，不會嘲諷）
  K.ykDaruma = {
    drawUnit(c, unit, now) { if (!unit.mkDaruma) return false; if (unit.alive) { daruma(c, unit.x, unit.y, unit.r, now, 0.12); c.fillStyle = "#8a2a1a"; c.font = "11px 'Noto Sans TC', sans-serif"; c.textAlign = "center"; c.textBaseline = "top"; c.fillText("達摩君", unit.x, unit.y + unit.r + 8); } return true; },
    on: { jet(b, u, n, { from }) {      // 使用者 12/29：只有噴氣裝置會留下
      const max = E.num("ykDaruma", "onField", 2), old = b.units.filter((x) => x.mkDaruma && x.alive);
      while (old.length >= max) { const o = old.shift(); o.alive = false; b.units = b.units.filter((x) => x !== o); }
      const r = 18;
      if (b.units.some((o) => o.alive && o !== u && dist(o.x, o.y, from.x, from.y) < o.r + r)) return;
      const d = b.spawnSpecial("player", "mkDaruma", { name: "達摩君", hp: 1, atk: 0, df: 0, spd: 0, ap: 0, r }, from.x, from.y, { summon: true, decoy: true, mkDaruma: true, owner: u });
      d.maxHp = d.hp = 1; d.ap = d.maxAp = 0;
      b.emit({ type: "buff", unit: d, text: "達摩君", color: "#d8302a" });
    } },
  };

  // ===================== 瑪莉卡 =====================
  // 繪卷-妖狐火：點燃火焰時三顆紫色火球繞著身邊；附近的敵人撞到會消耗一顆攻擊它
  const foxPos = (u, i, n, now) => { const a = now / 650 + (i / n) * Math.PI * 2, o = E.num("ykFoxFire", "orbit", 62); return { x: u.x + Math.cos(a) * o, y: u.y + Math.sin(a) * o }; };
  function foxCheck(b, u) {
    if (!(u.state.mkFox > 0) || !u.alive) return;
    const o = E.num("ykFoxFire", "orbit", 62);
    for (const e of enemies(b)) {
      if (!(u.state.mkFox > 0)) break;
      if (dist(e.x, e.y, u.x, u.y) > o + e.r + 12) continue;
      u.state.mkFox--;
      const a = Math.atan2(e.y - u.y, e.x - u.x);
      b.emit({ type: "mkFoxPop", x: u.x + Math.cos(a) * o, y: u.y + Math.sin(a) * o });
      b.emit({ type: "sfx", sound: "sounds/marika-fire.mp3", rate: 1.5 });
      delayDmg(b, 0.15, () => E.hit(b, u, "ykFoxFire", e));
    }
  }
  K.ykFoxFire = {
    on: {
      // 使用者 12/29：要有冷卻——點燃火焰補滿狐火之後，cooldown 回合內再點燃不會再補
      ignite(b, u) {
        if ((u.state.mkFoxCd || 0) > b.round) { b.emit({ type: "buff", unit: u, text: `妖狐火冷卻中（${u.state.mkFoxCd - b.round}）`, color: "#8a6aa8" }); return; }
        u.state.mkFox = E.num("ykFoxFire", "n", 3); u.state.mkFoxCd = b.round + E.num("ykFoxFire", "cooldown", 3);
        b.say("繪卷-妖狐火：三顆紫色的狐火繞著瑪莉卡"); foxCheck(b, u);
      },
      enemyAction(b, u) { foxCheck(b, u); },
      action(b, u) { foxCheck(b, u); },
    },
    draw(c, now, b, u) { const n = u.state.mkFox || 0; if (!n || !u.alive) return; for (let i = 0; i < n; i++) { const p = foxPos(u, i, n, now); flame(c, p.x, p.y, 17, now); } },
  };

  // ===================== 悠魘 =====================
  // 巫女御幣：普攻改成揮動御幣（js/characters/youyan.js 的 staff 處理傷害 −50%），打中時回一點血
  K.ykGohei = { on: { gohei(b, u) { b.heal(u, Math.max(1, Math.round(E.power(u, "ykGohei", "heal"))), "（御幣）"); } } };

  // ===================== 魅影 =====================
  // 隱形蓑衣：每場戰鬥 3 次，受到攻擊時 20% 閃過
  K.ykMino = { evade(b, u) {
    const left = u.state.mkMino ?? E.num("ykMino", "uses", 3);
    if (left <= 0 || Math.random() >= E.num("ykMino", "chance", 0.2)) return null;
    u.state.mkMino = left - 1;
    b.emit({ type: "mkMino", x: u.x, y: u.y });
    return { text: `披上隱形蓑衣，攻擊打空了！（這場還剩 ${left - 1} 次）`, label: "蓑衣" };
  } };

  // ===================== 彌華姬（Claude 提的）=====================
  // 繪卷-絡新婦：致命飛羽停下的地方張開蜘蛛網（2 回合）；回合開始時在網裡的敵人：受傷、緩速 1 回合、＋1 層中毒
  K.ykJorogumo = {
    on: {
      fanStop(b, u, n, d) { (b.mk = b.mk || { webs: [] }).webs = b.mk.webs || []; b.mk.webs.push({ x: d.x, y: d.y, r: d.r * E.num("ykJorogumo", "rMult", 1.1), left: E.num("ykJorogumo", "turns", 2), at: performance.now() + (d.delay || 0) * 1000, addPoison: d.addPoison }); },
      turnStart(b, u, n, { unit }) {
        const W = b.mk?.webs; if (!W?.length) return;
        if (unit === u) { for (const w of W) w.left--; b.mk.webs = W.filter((w) => w.left > 0); return; }
        if (unit.team !== "enemy" || !unit.alive || unit.demon) return;
        const w = W.find((q) => dist(q.x, q.y, unit.x, unit.y) <= q.r + unit.r * 0.5);
        if (!w) return;
        b.emit({ type: "mkWebHit", x: unit.x, y: unit.y });
        b.say(`${unit.name} 被絡新婦的網纏住了`);
        E.hit(b, u, "ykJorogumo", unit);
        if (unit.alive) { unit.state.slowUntil = b.round; unit.state.slowMult = 0.5; unit.state.slowLabel = "纏住"; w.addPoison?.(unit, E.num("ykJorogumo", "stacks", 1), 0); }
      },
    },
    draw(c, now, b) { for (const w of b.mk?.webs || []) { const k = Math.min(1, Math.max(0, (now - w.at) / 400)); if (k > 0) web(c, w.x, w.y, w.r * k, 0.85); } },
  };

  // ===================== 織夢（Claude 提的）=====================
  // 付喪神：人偶替織夢擋下傷害時，化作付喪神朝攻擊者反撲一擊
  K.ykTsukumo = { on: { dollGuard(b, u, n, { doll, src }) {
    if (!src || !src.alive || src.team !== "enemy" || !doll) return;
    b.emit({ type: "mkTsukumo", x1: doll.x, y1: doll.y, x2: src.x, y2: src.y, delay: 0.15 });
    b.say(`${doll.name} 化作付喪神，朝 ${src.name} 反撲！`);
    delayDmg(b, 0.45, () => E.hit(b, u, "ykTsukumo", src));
  } } };
})();
