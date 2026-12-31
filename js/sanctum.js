/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/sanctum.js": "20261231213442" });
// #LS19170 領袖聖域（S；使用者 12/29）：敵人、外觀、戰鬥場地 lsField、戰鬥中的教義
//   數值、文字在 js/data/sanctum.js；地圖 js/maps/ls19170.js、探索玩法 js/worlds/ls19170.js
//   教義帶進一般戰鬥（使用者：沒辦法禁止行為，但會增加懲罰）：違反＝扣最大生命 5%（不會扣到死）＋回到地圖時純粹度下降
//   元帥：第一階段神座坦克（鍍金王座砲塔、聖旗、香爐）；生命剩一半化成黃金雕像，指揮身上的砲管發射（彈幕 lsShell）、每回合宣告一條新教義
//   煽動的結果（q.incite）：成功＝沒有狂信者、第二階段不回血；動搖＝少一點；失敗＝回很多血、一開場就有狂信者
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = R.Data?.get?.("sanctum") || {};
  const TAU = Math.PI * 2;
  const WORLD = "LS19170";
  const RULES = D.rules || {};
  const TILE = 80;
  const isBlack = (x, y) => ((Math.floor(x / TILE) + Math.floor(y / TILE)) & 1) === 1;

  // ===== 畫圖的小工具：方塊人（畫風規則：人形的東西都是方塊＋特徵）=====
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function block(c, x, y, r, fill, stroke, ch, chCol) {
    c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(x, y + r * 1.05, r * 0.95, r * 0.3, 0, 0, TAU); c.fill();
    c.fillStyle = fill; c.strokeStyle = stroke; c.lineWidth = Math.max(2, r * 0.12); rr(c, x - r, y - r, r * 2, r * 2, r * 0.28); c.fill(); c.stroke();
    if (ch) { c.fillStyle = chCol || stroke; c.font = `900 ${Math.round(r * 0.9)}px 'Noto Serif TC', serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(ch, x, y + r * 0.1); }
  }
  // 修女：黑白頭巾、胸前別著元帥的徽章
  function nun(c, x, y, r, now, opt = {}) {
    block(c, x, y, r, "#f4f0e6", "#1a1a1e");
    c.fillStyle = "#1a1a1e"; c.beginPath(); c.moveTo(x - r * 1.15, y - r * 0.2); c.lineTo(x - r * 1.05, y - r * 1.15); c.quadraticCurveTo(x, y - r * 1.55, x + r * 1.05, y - r * 1.15); c.lineTo(x + r * 1.15, y - r * 0.2); c.lineTo(x + r * 0.75, y - r * 0.2); c.lineTo(x + r * 0.75, y - r * 0.8); c.lineTo(x - r * 0.75, y - r * 0.8); c.lineTo(x - r * 0.75, y - r * 0.2); c.closePath(); c.fill();      // 黑頭巾
    c.fillStyle = "#f4f0e6"; c.fillRect(x - r * 0.75, y - r * 0.86, r * 1.5, r * 0.16);      // 白邊
    c.fillStyle = "#c8a040"; c.beginPath(); c.arc(x, y + r * 0.45, r * 0.24, 0, TAU); c.fill(); c.strokeStyle = "#6a4a10"; c.lineWidth = 1.5; c.stroke();      // 元帥的徽章
    c.fillStyle = "#8a1a1a"; c.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * TAU * 2) / 5; c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * r * 0.15, y + r * 0.45 + Math.sin(a) * r * 0.15); } c.closePath(); c.fill();
    if (opt.eye) { c.fillStyle = "#1a1a1e"; c.fillRect(x - r * 0.4, y - r * 0.05, r * 0.2, r * 0.12); c.fillRect(x + r * 0.2, y - r * 0.05, r * 0.2, r * 0.12); }
  }
  // 元帥的徽章（五角星＋月桂）
  function medal(c, x, y, s) {
    c.fillStyle = "#c8a040"; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); c.strokeStyle = "#6a4a10"; c.lineWidth = Math.max(1, s * 0.12); c.stroke();
    c.fillStyle = "#a81a1a"; c.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * TAU * 2) / 5; c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62); } c.closePath(); c.fill();
  }
  // 神座坦克（第一階段）：履帶、車身掛聖旗、砲塔改成鍍金的王座，元帥（方塊＋大簷帽）坐在上面
  function tank(c, x, y, r, now, ang) {
    const w = r * 2.6, h = r * 1.9;
    c.save(); c.translate(x, y);
    c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(0, h * 0.55, w * 0.62, h * 0.25, 0, 0, TAU); c.fill();
    // 履帶
    for (const s of [-1, 1]) { c.fillStyle = "#2a2a2e"; rr(c, -w / 2, s > 0 ? h * 0.18 : -h * 0.5, w, h * 0.32, h * 0.14); c.fill(); c.strokeStyle = "#5a5a60"; c.lineWidth = 2; for (let k = 0; k < 9; k++) { const xx = -w / 2 + ((k * w) / 9 + (now / 30) % (w / 9)); c.beginPath(); c.moveTo(xx, s > 0 ? h * 0.18 : -h * 0.5); c.lineTo(xx, s > 0 ? h * 0.5 : -h * 0.18); c.stroke(); } }
    // 車身（紅＋金邊）
    c.fillStyle = "#7a1a1a"; rr(c, -w * 0.45, -h * 0.3, w * 0.9, h * 0.55, 8); c.fill(); c.strokeStyle = "#e8c050"; c.lineWidth = 3; c.stroke();
    // 聖旗（兩邊）
    for (const s of [-1, 1]) { const fx = s * w * 0.4, sw = Math.sin(now / 260 + s) * 4; c.strokeStyle = "#c8a040"; c.lineWidth = 3; c.beginPath(); c.moveTo(fx, -h * 0.25); c.lineTo(fx, -h * 1.05); c.stroke(); c.fillStyle = "#c8201e"; c.beginPath(); c.moveTo(fx, -h * 1.05); c.quadraticCurveTo(fx + s * 22 + sw, -h * 0.98, fx + s * 34, -h * 0.92 + sw); c.lineTo(fx, -h * 0.72); c.closePath(); c.fill(); medal(c, fx + s * 13, -h * 0.9, 5); }
    // 砲管（朝玩家）
    c.save(); c.rotate(ang || 0); c.fillStyle = "#c8a040"; c.fillRect(0, -6, r * 1.6, 12); c.fillStyle = "#8a6a20"; c.fillRect(r * 1.5, -8, 12, 16); c.restore();
    // 王座（鍍金）
    c.fillStyle = "#e8c050"; rr(c, -r * 0.55, -h * 0.75, r * 1.1, h * 0.7, 10); c.fill(); c.strokeStyle = "#8a6a20"; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = "#a8201e"; rr(c, -r * 0.4, -h * 0.65, r * 0.8, h * 0.48, 6); c.fill();
    // 元帥：方塊＋大簷帽＋肩章
    const mr = r * 0.34, my = -h * 0.45;
    c.fillStyle = "#3a4a2a"; rr(c, -mr, my - mr, mr * 2, mr * 2, mr * 0.3); c.fill(); c.strokeStyle = "#1a2010"; c.lineWidth = 2; c.stroke();
    c.fillStyle = "#e8c050"; c.fillRect(-mr * 1.25, my - mr * 0.6, mr * 0.45, mr * 0.25); c.fillRect(mr * 0.8, my - mr * 0.6, mr * 0.45, mr * 0.25);
    c.fillStyle = "#2a3a1a"; c.beginPath(); c.ellipse(0, my - mr * 0.95, mr * 1.25, mr * 0.35, 0, 0, TAU); c.fill(); c.fillRect(-mr * 0.8, my - mr * 1.6, mr * 1.6, mr * 0.65); medal(c, 0, my - mr * 1.25, mr * 0.28);
    // 香爐（車頭吊著）
    const sw = Math.sin(now / 300) * 0.4; c.strokeStyle = "#8a6a20"; c.lineWidth = 2; c.beginPath(); c.moveTo(w * 0.42, 0); c.lineTo(w * 0.42 + Math.sin(sw) * 22, Math.cos(sw) * 22); c.stroke(); c.fillStyle = "#c8a040"; c.beginPath(); c.arc(w * 0.42 + Math.sin(sw) * 22, Math.cos(sw) * 22 + 6, 7, 0, TAU); c.fill();
    c.restore();
  }
  // 黃金雕像（第二階段）：革命那天站在坦克上揮手的姿勢，身上長滿砲管
  function statue(c, x, y, r, now) {
    c.save(); c.translate(x, y);
    c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(0, r * 1.15, r * 1.3, r * 0.35, 0, 0, TAU); c.fill();
    // 坦克的殘骸當底座
    c.fillStyle = "#3a2a22"; rr(c, -r * 1.3, r * 0.35, r * 2.6, r * 0.7, 8); c.fill(); c.fillStyle = "rgba(255,120,40,.5)"; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(-r + k * r * 0.65, r * 0.4 - Math.abs(Math.sin(now / 200 + k)) * 10, 6 + (k % 2) * 3, 0, TAU); c.fill(); }
    // 砲管（一圈，指向外面，慢慢轉）
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + now / 2400; c.save(); c.rotate(a); c.fillStyle = "#b8902a"; c.fillRect(r * 0.6, -5, r * 0.75, 10); c.fillStyle = "#6a4a10"; c.fillRect(r * 1.3, -6, 6, 12); c.restore(); }
    // 金色的方塊身體＋舉起來揮手的旗
    const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, "#fff0a0"); g.addColorStop(0.5, "#e8c050"); g.addColorStop(1, "#9a7a20");
    c.fillStyle = g; c.strokeStyle = "#6a4a10"; c.lineWidth = 3; rr(c, -r * 0.75, -r * 0.75, r * 1.5, r * 1.5, r * 0.2); c.fill(); c.stroke();
    c.fillStyle = "#d8b040"; c.beginPath(); c.ellipse(0, -r * 0.82, r * 0.95, r * 0.25, 0, 0, TAU); c.fill(); c.fillRect(-r * 0.62, -r * 1.3, r * 1.24, r * 0.5); c.stroke();      // 大簷帽
    medal(c, 0, -r * 1.05, r * 0.18);
    c.strokeStyle = "#e8c050"; c.lineWidth = 5; c.beginPath(); c.moveTo(r * 0.6, -r * 0.4); c.lineTo(r * 1.0, -r * 1.6); c.stroke();
    c.fillStyle = "#e8c050"; c.beginPath(); c.moveTo(r * 1.0, -r * 1.6); c.quadraticCurveTo(r * 1.4 + Math.sin(now / 300) * 4, -r * 1.55, r * 1.6, -r * 1.45); c.lineTo(r * 1.02, -r * 1.25); c.closePath(); c.fill();
    // 裂痕裡透出的光
    c.strokeStyle = `rgba(255,250,220,${0.4 + 0.3 * Math.sin(now / 180)})`; c.lineWidth = 2; c.beginPath(); c.moveTo(-r * 0.2, -r * 0.7); c.lineTo(0, -r * 0.2); c.lineTo(-r * 0.25, r * 0.2); c.lineTo(r * 0.05, r * 0.7); c.stroke();
    c.restore();
  }

  // ===== 敵人的外觀 =====
  const A = (R.EnemyArt = R.EnemyArt || {});
  A.lsInquisitor = (c, u, p, now) => {
    const r = u.r || 25; block(c, p.x, p.y, r, "#2a2224", "#0a0808");
    c.fillStyle = "#1a1416"; c.beginPath(); c.moveTo(p.x - r * 1.05, p.y - r * 0.4); c.lineTo(p.x, p.y - r * 1.8); c.lineTo(p.x + r * 1.05, p.y - r * 0.4); c.closePath(); c.fill();      // 尖頂的頭罩
    c.fillStyle = "#e8d8c0"; c.fillRect(p.x - r * 0.45, p.y - r * 0.35, r * 0.25, r * 0.15); c.fillRect(p.x + r * 0.2, p.y - r * 0.35, r * 0.25, r * 0.15);      // 頭罩的眼洞
    c.strokeStyle = "#8a8a92"; c.lineWidth = 2.5; c.beginPath(); for (let k = 0; k <= 8; k++) { const xx = p.x + r * 0.9 + k * 3, yy = p.y + Math.sin(now / 150 + k) * 3 + k * 4; c[k ? "lineTo" : "moveTo"](xx, yy); } c.stroke();      // 鐵鍊
  };
  A.lsInquisitor.top = 34;
  A.lsChoir = (c, u, p, now) => {
    const r = u.r || 22, bob = Math.sin(now / 280 + p.x) * 2;
    block(c, p.x, p.y + bob, r, "#f4f0e6", "#8a1a1a");
    c.fillStyle = "#a81a1a"; c.beginPath(); c.moveTo(p.x - r * 0.8, p.y - r * 0.9 + bob); c.lineTo(p.x, p.y - r * 0.2 + bob); c.lineTo(p.x + r * 0.8, p.y - r * 0.9 + bob); c.closePath(); c.fill();      // 紅領
    c.fillStyle = "#1a1a1e"; c.beginPath(); c.ellipse(p.x, p.y + r * 0.35 + bob, r * 0.22, r * 0.3, 0, 0, TAU); c.fill();      // 張開的嘴
    c.fillStyle = "#c8a040"; c.font = `900 ${Math.round(r * 0.8)}px serif`; c.textAlign = "center"; c.fillText("♪", p.x + r * 1.2, p.y - r * 0.9 - ((now / 30 + p.x) % 16));
  };
  A.lsZealot = (c, u, p, now) => {
    const r = u.r || 22, sh = Math.sin(now / 50) * 1.2;
    block(c, p.x + sh, p.y, r, "#8a2a1a", "#3a0a0a", "殉", "#f4e0c0");
    c.fillStyle = "#f4f0e6"; c.fillRect(p.x - r + sh, p.y - r * 0.75, r * 2, r * 0.22);      // 白頭巾
    c.fillStyle = "#c8201e"; c.beginPath(); c.arc(p.x + r * 0.95 + sh, p.y - r * 0.64, r * 0.16, 0, TAU); c.fill();
  };
  A.lsCenser = (c, u, p, now) => {
    const r = u.r || 24; block(c, p.x, p.y, r, "#6a5a3a", "#2a2010");
    c.fillStyle = "#3a2a14"; c.beginPath(); c.arc(p.x, p.y - r * 0.85, r * 0.9, Math.PI, 0); c.fill();      // 兜帽
    const sw = Math.sin(now / 330) * 0.7, hx = p.x + r * 1.1 + Math.sin(sw) * 18, hy = p.y + Math.cos(sw) * 18;
    c.strokeStyle = "#c8a040"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(p.x + r * 1.0, p.y - r * 0.2); c.lineTo(hx, hy); c.stroke();
    c.fillStyle = "#c8a040"; c.beginPath(); c.arc(hx, hy + 4, 6, 0, TAU); c.fill();
    c.fillStyle = "rgba(200,200,190,.35)"; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(hx + Math.sin(now / 400 + k) * 6, hy - 8 - k * 9 - ((now / 60) % 9), 5 + k * 2, 0, TAU); c.fill(); }
  };
  A.lsBeliever = (c, u, p, now) => {
    const r = u.r || 21; block(c, p.x, p.y, r, "#9a8a7a", "#3a3028");
    c.fillStyle = "#c8a040"; c.fillRect(p.x + r * 0.95, p.y - r * 0.8, 4, r * 1.5); c.fillStyle = "#ffd890"; c.beginPath(); c.ellipse(p.x + r * 0.95 + 2, p.y - r * 0.95 + Math.sin(now / 90) * 1.5, 3.5, 6, 0, 0, TAU); c.fill();      // 燭台
    medal(c, p.x - r * 0.35, p.y + r * 0.35, r * 0.2);
  };
  A.lsMarshal = (c, u, p, now) => {
    const r = u.r || 54;
    if (u.state?.p2) return statue(c, p.x, p.y, r, now);
    const t = R._B?.player, ang = t ? Math.atan2(t.y - p.y, t.x - p.x) : Math.PI / 2;
    tank(c, p.x, p.y, r * 0.9, now, ang);
  };
  A.lsMarshal.top = 70;

  // ===== 彈幕的貼圖：砲彈、金砂 =====
  const PA = (R.ProjArt = R.ProjArt || {});
  PA.lsShell = (c, b, t) => {
    const s = b.r; c.save(); c.translate(b.x, b.y); c.rotate(b.ang || 0);
    c.fillStyle = "rgba(255,160,60,.3)"; c.beginPath(); c.ellipse(-s * 1.4, 0, s * 1.6, s * 0.6, 0, 0, TAU); c.fill();      // 尾焰
    c.fillStyle = "#c8a040"; c.beginPath(); c.moveTo(s * 1.4, 0); c.quadraticCurveTo(s * 0.8, -s * 0.75, -s * 0.6, -s * 0.65); c.lineTo(-s * 0.6, s * 0.65); c.quadraticCurveTo(s * 0.8, s * 0.75, s * 1.4, 0); c.fill(); c.strokeStyle = "#6a4a10"; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = "#a81a1a"; c.fillRect(-s * 0.6, -s * 0.65, s * 0.35, s * 1.3);
    c.restore();
  };
  PA.lsGold = (c, b, t) => {
    const s = b.r; c.save(); c.translate(b.x, b.y); c.rotate(t / 120 + b.x * 0.02);
    c.fillStyle = "rgba(255,230,120,.3)"; c.beginPath(); c.arc(0, 0, s * 1.6, 0, TAU); c.fill();
    c.fillStyle = "#ffe070"; c.strokeStyle = "#8a6a10"; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; c.lineTo(Math.cos(a) * s * 1.2, Math.sin(a) * s * 1.2); c.lineTo(Math.cos(a + TAU / 8) * s * 0.45, Math.sin(a + TAU / 8) * s * 0.45); } c.closePath(); c.fill(); c.stroke();
    c.restore();
  };

  // ===== 教義（地圖、戰鬥共用）=====
  const P = () => R.Profile;
  function qOf() { try { return P()?.trip?.()?.qdata?.[WORLD] || null; } catch (e) { return null; } }
  const docOf = (q) => (q?.doc?.length ? q.doc : D.startRules || ["blackTile", "noSouth"]).filter((id) => RULES[id]);
  // 新的一組教義：rules 條；有 flip 的機率推翻上一條（換成相反的那一條）
  function nextDoc(prev) {
    const n = D.bell?.rules || 2, ids = Object.keys(RULES), out = [];
    for (const id of prev || []) if (out.length < n && RULES[id]?.flip && Math.random() < (D.bell?.flip ?? 0.6)) out.push(RULES[id].flip);
    const pool = ids.filter((id) => !(prev || []).includes(id) && !out.includes(id));
    while (out.length < n && pool.length) {
      const id = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      if (out.some((o) => RULES[o]?.flip === id)) continue;      // 一組教義裡不會同時有一對相反的
      out.push(id);
    }
    return out;
  }
  // 戰鬥中違反的次數（回到地圖時換成純粹度）：放 localStorage，避免和戰鬥結束時存的冒險資料互相蓋掉
  const PEN_KEY = "rpg.lsPen";
  const penAdd = () => { try { localStorage.setItem(PEN_KEY, String((+localStorage.getItem(PEN_KEY) || 0) + 1)); } catch (e) {} };
  const penTake = () => { try { const n = +localStorage.getItem(PEN_KEY) || 0; localStorage.removeItem(PEN_KEY); return n; } catch (e) { return 0; } };

  // ===== 戰鬥場地 lsField =====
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
      variants[k] = { name: G0.name, desc: G0.name, xp: G0.xp, gold: G0.boss ? [140, 200] : [26, 46], playerStart: { x: 640, y: 600 }, wave: G0.list.map(([kind, x, y]) => ({ kind, x, y })), help: kinds.map((e) => `<b>${E[e].name}</b>：${D.kits?.[e]?.help || ""}`).join("<br>") };
      if (G0.boss) { variants[k].retreat = null; variants[k].bgm = "sounds/boss-bgm.mp3"; }
    }
    if (variants.lsCrowd) variants.lsCrowd.retreat = null;
    if (variants.lsHeretic) variants.lsHeretic.retreat = null;

    // 戰鬥中的教義
    const S = (b) => (b._ls = b._ls || { doc: [], last: null, fx: [], declared: 0 });
    const active = (b, id) => S(b).doc.includes(id);
    function penalty(b, id) {
      const u = b.player; if (!u?.alive || b.phase === "over") return;
      const amt = Math.max(1, Math.round(u.maxHp * (D.battlePen?.hp ?? 0.05)));
      const real = Math.min(amt, Math.max(0, u.hp - 1));
      if (real > 0) { u.hp -= real; b.emit({ type: "damage", unit: u, amount: real }); }
      b.skillTag?.(u, "褻瀆！");
      b.say(`褻瀆——「${RULES[id]?.short || id}」：${real > 0 ? `生命 −${real}` : "修女在本子上記了一筆"}（純粹度 −${D.pure?.violate ?? 5}）`);
      S(b).fx.push({ t: performance.now(), text: `褻瀆：${RULES[id]?.short || ""}` });
      penAdd();
      b.emit();
    }
    function declare(b, u) {
      const s = S(b); s.doc = nextDoc(s.doc);
      b.skillTag?.(u, "宣告！", 2.4);
      b.say(`${u.name}宣告新的教義：${s.doc.map((id) => `「${RULES[id].text}」`).join("、")}`);
      s.fx.push({ t: performance.now(), text: "新的教義！" });
      b.emit({ type: "sfx", sound: "sounds/passion-bell.mp3" });
    }
    const room = {
      name: "領袖聖域", desc: "聖域裡的戰鬥（教義也算數）", hidden: true, bgm: "sounds/bgm-battle.mp3", variants,
      onStart(b) {
        const s = S(b), q = qOf();
        s.doc = docOf(q).slice();
        s.last = { x: b.player.x, y: b.player.y };
        b.say(`教義：${s.doc.map((id) => `「${RULES[id].text}」`).join("、")}——違反不會被禁止，但會受到懲罰`);
        // 元帥：煽動的結果
        const M = b.units.find((x) => x.kind === "lsMarshal");
        if (M) {
          const tier = q?.inciteTier || "fail", K = JSON.parse(JSON.stringify(M.def.kit || D.kits.lsMarshal));
          if (tier === "success") { K.moves = K.moves.filter((m) => m.use !== "call"); K.phase2.heal = 0; }
          else if (tier === "shaken") { K.moves.forEach((m) => { if (m.use === "call") { m.max = 1; m.n = 1; } }); K.phase2.heal = 0.08; }
          else { K.moves.forEach((m) => { if (m.use === "call") m.max = 3; }); K.phase2.heal = 0.25; }
          M.def = Object.assign({}, M.def, { kit: K });
          b.say(D.incite?.after?.[tier] || "");
          if (tier === "fail") { b.summonEnemy("lsZealot", 200, 200); b.summonEnemy("lsZealot", 1080, 200); }
        }
        // 每個回合：怠惰（整個回合沒移動）、黃金聖像每回合宣告新的教義
        const orig = b.nextTurn.bind(b);
        b.nextTurn = function () {
          const prev = this.current;
          if (prev === this.player && prev?.alive && this.phase !== "over" && active(this, "sloth") && !prev.turnMoved) penalty(this, "sloth");
          const r = orig();
          const cur = this.current;
          if (cur?.kind === "lsMarshal" && cur.alive && (cur.state.p2 || cur.hp <= cur.maxHp * (cur.def.kit?.phase2?.at || 0.5)) && S(this).declared !== this.round) { S(this).declared = this.round; declare(this, cur); }
          if (cur === this.player) S(this).last = { x: cur.x, y: cur.y };
          return r;
        };
      },
      onCast(b, u, id, kind) {
        if (kind === "basic" && active(b, "rightHand")) penalty(b, "rightHand");
        if ((kind === "skill" || kind === "ult") && active(b, "miracle")) penalty(b, "miracle");
      },
      onPlayerMove(b, u) {
        const s = S(b), L = s.last || { x: u.x, y: u.y }, dx = u.x - L.x, dy = u.y - L.y, d = Math.hypot(dx, dy);
        s.last = { x: u.x, y: u.y };
        if (d < 8) return;
        if (dy > 30 && active(b, "noSouth")) penalty(b, "noSouth");
        if (dy < -30 && active(b, "noNorth")) penalty(b, "noNorth");
        if (d > 220 && active(b, "haste")) penalty(b, "haste");
        if (Math.abs(u.x - 640) < 70) return;      // 紅毯上不是黑白磚
        const blk = isBlack(u.x, u.y);
        if (blk && active(b, "blackTile")) penalty(b, "blackTile");
        if (!blk && active(b, "whiteTile")) penalty(b, "whiteTile");
      },
      drawUnder(ctx, now, b) {
        const Aw = b.cfg.arena.w, Ah = b.cfg.arena.h;
        for (let y = 0; y < Ah; y += TILE) for (let x = 0; x < Aw; x += TILE) { ctx.fillStyle = isBlack(x + 1, y + 1) ? "#2a2628" : "#d8d2c4"; ctx.fillRect(x, y, TILE, TILE); }
        ctx.fillStyle = "rgba(40,10,10,.18)"; ctx.fillRect(0, 0, Aw, Ah);
        ctx.fillStyle = "rgba(150,20,20,.55)"; ctx.fillRect(Aw / 2 - 70, 0, 140, Ah);      // 紅毯
        // 彩繪玻璃的光
        for (const [x, col] of [[220, "rgba(200,60,60,.10)"], [640, "rgba(230,190,80,.12)"], [1060, "rgba(60,90,200,.10)"]]) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - 60, 0); ctx.lineTo(x + 60, 0); ctx.lineTo(x + 180, Ah); ctx.lineTo(x - 180, Ah); ctx.closePath(); ctx.fill(); }
      },
      // 黑白磚的教義：滑鼠指著的那一格框起來（紅＝停在那裡會受罰；紅毯上不算）
      drawTop(ctx, now, b, h) {
        const s = S(b); if (!(s.doc.includes("blackTile") || s.doc.includes("whiteTile")) || b.current !== b.player || !h.mouse) return;
        const m = h.mouse; if (!m.in || !Number.isFinite(m.x) || Math.abs(m.x - 640) < 70) return;
        const blk = isBlack(m.x, m.y), bad = (blk && s.doc.includes("blackTile")) || (!blk && s.doc.includes("whiteTile"));
        ctx.strokeStyle = bad ? "rgba(232,40,30,.9)" : "rgba(120,220,140,.7)"; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
        ctx.strokeRect(Math.floor(m.x / TILE) * TILE + 2, Math.floor(m.y / TILE) * TILE + 2, TILE - 4, TILE - 4); ctx.setLineDash([]);
      },
      drawRoom(ctx, now, b, h) {
        const s = S(b);
        const txt = s.doc.map((id) => RULES[id]?.short).join("・");
        const Ah = b.cfg.arena.h;      // 畫在場地下緣（上面是 Boss 的生命條）
        ctx.fillStyle = "rgba(20,10,10,.72)"; ctx.fillRect(640 - 250, Ah - 34, 500, 26);
        h.label(`教義：${txt}`, 640, Ah - 20, "#f4d890", 13);
        for (let i = s.fx.length - 1; i >= 0; i--) { const f = s.fx[i], k = (now - f.t) / 1600; if (k >= 1) { s.fx.splice(i, 1); continue; } ctx.globalAlpha = 1 - k; h.label(f.text, 640, Ah - 52 - k * 20, "#ff8a7a", 15); ctx.globalAlpha = 1; }
      },
    };
    R.CONFIG.rooms.lsField = room;
  }

  R.Sanctum = { D, WORLD, RULES, TILE, isBlack, nextDoc, docOf, penTake, block, nun, medal, tank, statue, rr };
})();
