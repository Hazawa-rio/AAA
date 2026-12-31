/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/engravings-isekai.js": "20270101021513" });
// 劍與魔法主題的刻印（使用者 12/29：要綁定時空；設計是 Claude 提的）：效果與畫面。資料、貼圖在 js/data/engravings.js
//   每個刻印只在一個劍與魔法的時空拿得到（world），取得條件在 sources（打倒那裡的 Boss、完成正規化）；有些也會在那個時空的怪物身上掉
//   畫風照地圖：金色的光、魔法陣、符文
(function () {
  const R = window.RPG, E = R.Engravings;
  if (!E) return;
  const K = E.code, FX = E.FX, dist = (a, b, c, d) => Math.hypot(c - a, d - b);
  const delayDmg = (b, t, f) => { const o = b.hitDelay; b.hitDelay = t; try { f(); } finally { b.hitDelay = o; } };
  const enemies = (b) => b.enemies().filter((e) => e.alive && !e.demon);
  const nearest = (b, x, y, max = Infinity) => enemies(b).map((e) => [e, dist(x, y, e.x, e.y)]).filter(([, d]) => d <= max).sort((a, c) => a[1] - c[1])[0]?.[0] || null;
  const isBoss = (e) => !!(e.def?.boss || e.def?.bigBar);

  // ===== 小畫法：魔法陣、星星、黑貓 =====
  function rune(c, x, y, r, t, col = "#ffd860") {
    c.save(); c.translate(x, y); c.rotate(t / 1200); c.strokeStyle = col; c.lineWidth = 2;
    c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(0, 0, r * 0.72, 0, Math.PI * 2); c.stroke();
    c.beginPath(); for (let i = 0; i <= 6; i++) { const a = (i * 4 * Math.PI) / 6; const px = Math.cos(a) * r * 0.72, py = Math.sin(a) * r * 0.72; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
    c.restore();
  }
  function star(c, x, y, r, col = "#fff4a0") { c.save(); c.translate(x, y); c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.restore(); }
  function cat(c, x, y, s, t) {
    const bob = Math.sin(t / 300) * 2;
    c.save(); c.translate(x, y + bob);
    c.fillStyle = "rgba(160,110,255,.18)"; c.beginPath(); c.arc(0, 0, s * 1.4, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#16161f"; c.beginPath(); c.ellipse(0, s * 0.35, s * 0.75, s * 0.6, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(0, -s * 0.3, s * 0.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(-s * 0.45, -s * 0.5); c.lineTo(-s * 0.32, -s * 1.0); c.lineTo(-s * 0.1, -s * 0.7); c.moveTo(s * 0.45, -s * 0.5); c.lineTo(s * 0.32, -s * 1.0); c.lineTo(s * 0.1, -s * 0.7); c.fill();
    c.strokeStyle = "#16161f"; c.lineWidth = 3; c.beginPath(); c.moveTo(s * 0.6, s * 0.6); c.quadraticCurveTo(s * 1.3, s * 0.2 + Math.sin(t / 250) * 4, s * 1.0, -s * 0.3); c.stroke();
    c.fillStyle = "#f8e040"; c.beginPath(); c.ellipse(-s * 0.18, -s * 0.32, s * 0.09, s * 0.12, 0, 0, Math.PI * 2); c.ellipse(s * 0.18, -s * 0.32, s * 0.09, s * 0.12, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  function cog(c, x, y, r, t) { c.save(); c.translate(x, y); c.rotate(-t / 50); c.fillStyle = "#c8a040"; c.strokeStyle = "#4a3a2a"; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, rr = i % 2 ? r : r * 0.75; i ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#4a3a2a"; c.beginPath(); c.arc(0, 0, r * 0.3, 0, Math.PI * 2); c.fill(); c.restore(); }

  // ===== 特效 =====
  FX.mkScarBurst = { dur: () => 700, draw(c, ev, k) { c.save(); c.globalAlpha = 1 - k; c.fillStyle = "rgba(255,230,120,.45)"; c.beginPath(); c.moveTo(ev.x, ev.y); c.arc(ev.x, ev.y, ev.radius * (0.6 + k * 0.5), ev.ang - ev.half, ev.ang + ev.half); c.closePath(); c.fill(); c.strokeStyle = "#fff8d0"; c.lineWidth = 4; c.stroke(); c.restore(); } };
  FX.mkSpiritArrow = { dur: () => 520, draw(c, ev, k) { const q = Math.min(1, k * 1.8), x = ev.x1 + (ev.x2 - ev.x1) * q, y = ev.y1 + (ev.y2 - ev.y1) * q, a = Math.atan2(ev.y2 - ev.y1, ev.x2 - ev.x1);
    c.save(); c.strokeStyle = "rgba(140,230,140,.5)"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(ev.x1, ev.y1); c.lineTo(x, y); c.stroke();
    c.translate(x, y); c.rotate(a); c.fillStyle = "#d8ffb0"; c.strokeStyle = "#2a6a2a"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(14, 0); c.lineTo(-8, -6); c.lineTo(-4, 0); c.lineTo(-8, 6); c.closePath(); c.fill(); c.stroke(); c.restore(); } };
  FX.mkMeteor = { dur: () => 700, draw(c, ev, k, t) { const q = Math.min(1, k * 1.7), sx = ev.x - 160, sy = ev.y - 320, x = sx + (ev.x - sx) * q, y = sy + (ev.y - sy) * q;
    c.save(); if (q < 1) { c.strokeStyle = "rgba(255,240,160,.6)"; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.moveTo(x - 40, y - 80); c.lineTo(x, y); c.stroke(); star(c, x, y, 14); }
    else { c.globalAlpha = (1 - k) * 2.5; c.fillStyle = "rgba(255,230,120,.5)"; c.beginPath(); c.arc(ev.x, ev.y, 46 * (k + 0.3), 0, Math.PI * 2); c.fill(); for (let i = 0; i < 6; i++) star(c, ev.x + Math.cos(i + k * 4) * 40 * k, ev.y + Math.sin(i + k * 4) * 40 * k, 6); }
    c.restore(); } };
  FX.mkDragonBurst = { dur: () => 900, draw(c, ev, k, t) { c.save(); c.globalAlpha = 1 - k; const r = ev.r * (0.3 + k * 0.8);
    const g = c.createRadialGradient(ev.x, ev.y, r * 0.2, ev.x, ev.y, r); g.addColorStop(0, "rgba(255,240,160,.8)"); g.addColorStop(0.6, "rgba(240,110,30,.6)"); g.addColorStop(1, "rgba(160,20,10,0)");
    c.fillStyle = g; c.beginPath(); c.arc(ev.x, ev.y, r, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#c8302a"; c.lineWidth = 4; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + k * 2; c.beginPath(); c.moveTo(ev.x + Math.cos(a) * r * 0.5, ev.y + Math.sin(a) * r * 0.5); c.quadraticCurveTo(ev.x + Math.cos(a + 0.4) * r * 0.9, ev.y + Math.sin(a + 0.4) * r * 0.9, ev.x + Math.cos(a + 0.2) * r * 1.05, ev.y + Math.sin(a + 0.2) * r * 1.05); c.stroke(); }
    c.restore(); } };
  FX.mkCatBolt = { dur: () => 480, draw(c, ev, k) { const q = Math.min(1, k * 1.8), x = ev.x1 + (ev.x2 - ev.x1) * q, y = ev.y1 + (ev.y2 - ev.y1) * q;
    c.save(); c.fillStyle = "rgba(190,140,255,.35)"; c.beginPath(); c.arc(x, y, 14, 0, Math.PI * 2); c.fill(); c.fillStyle = "#e8d8ff"; c.beginPath(); c.arc(x, y, 6, 0, Math.PI * 2); c.fill(); c.restore(); } };
  FX.mkFang = { dur: () => 600, draw(c, ev, k) { const s = 26, g = k < 0.4 ? (1 - k / 0.4) * 18 : 0;
    c.save(); c.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; c.translate(ev.x, ev.y - 6);
    c.fillStyle = "#3a7a3a"; c.beginPath(); c.ellipse(0, -s * 0.6 - g, s * 0.7, s * 0.3, 0, Math.PI, 0); c.fill(); c.beginPath(); c.ellipse(0, s * 0.6 + g, s * 0.7, s * 0.3, 0, 0, Math.PI); c.fill();
    c.fillStyle = "#f8f8e8"; for (const dx of [-8, 8]) { c.beginPath(); c.moveTo(dx - 3, -s * 0.6 - g); c.lineTo(dx, -s * 0.1 - g); c.lineTo(dx + 3, -s * 0.6 - g); c.fill(); c.beginPath(); c.moveTo(dx - 3, s * 0.6 + g); c.lineTo(dx, s * 0.1 + g); c.lineTo(dx + 3, s * 0.6 + g); c.fill(); }
    c.restore(); } };
  FX.mkNotes = { dur: () => 900, draw(c, ev, k) { c.save(); c.globalAlpha = 1 - k; c.fillStyle = "#e86a9a"; c.font = "bold 18px serif"; c.textAlign = "center"; for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 + k; c.fillText(i % 2 ? "♪" : "♫", ev.x + Math.cos(a) * ev.r * (0.6 + k * 0.4), ev.y + Math.sin(a) * ev.r * (0.6 + k * 0.4) - k * 20); } c.restore(); } };
  FX.mkScream = { dur: () => 700, draw(c, ev, k) { c.save(); c.globalAlpha = 1 - k; c.strokeStyle = "#8a6a3a"; c.lineWidth = 3; for (let i = 0; i < 3; i++) { const r = ev.r * (0.3 + ((k + i / 3) % 1) * 0.8); c.beginPath(); c.arc(ev.x, ev.y, r, 0, Math.PI * 2); c.stroke(); } c.fillStyle = "#5a4020"; c.font = "900 20px 'Noto Sans TC', sans-serif"; c.textAlign = "center"; c.fillText("呀啊啊啊！", ev.x, ev.y - ev.r * 0.4 - k * 10); c.restore(); } };
  FX.mkLoot = { dur: () => 800, draw(c, ev, k) { c.save(); c.globalAlpha = 1 - k; c.fillStyle = "#c8a040"; c.beginPath(); c.arc(ev.x, ev.y - k * 30, 8, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#5a4020"; c.stroke(); c.restore(); } };

  // ===== 伊爾舒：聖劍的殘光 =====
  K.igHolyScar = {
    on: {
      ult(b, u, n, d) { b.mk = b.mk || {}; b.mk.scar = { ...d }; b.say("聖劍的殘光：斬擊的地方留下了一道光痕"); },
      turnStart(b, u, n, { unit }) {
        const S = b.mk?.scar; if (unit !== u || !S) return;
        b.mk.scar = null;
        const hit = enemies(b).filter((e) => R.geo.inSector(e.x, e.y, { x: S.x, y: S.y, ang: S.ang, radius: S.radius, half: S.half }, e.r));
        b.emit({ type: "mkScarBurst", ...S }); b.emit({ type: "sfx", sound: "sounds/ilshu-slash-strong.mp3", rate: 1.4 });
        b.say("聖劍的殘光爆開了");
        delayDmg(b, 0.2, () => { for (const e of hit) E.hit(b, u, "igHolyScar", e); });
      },
    },
    draw(c, now, b) { const S = b.mk?.scar; if (!S) return; c.save(); c.globalAlpha = 0.5 + 0.25 * Math.sin(now / 200); c.strokeStyle = "#ffe070"; c.lineWidth = 5; c.beginPath(); c.arc(S.x, S.y, S.radius * 0.8, S.ang - S.half, S.ang + S.half); c.stroke(); c.lineWidth = 2; c.strokeStyle = "#fffbe0"; c.stroke(); c.restore(); },
  };
  // ===== 弗爾斯勒：精靈之箭 =====
  K.igElfArrow = { on: { arrow(b, u, n, { arrows, q }) {
    if (!q || !arrows?.length || arrows.some((a) => (a.hits || []).length) || !arrows.some((a) => a.boosted)) return;
    const end = arrows[arrows.length - 1].to, tg = nearest(b, end.x, end.y, E.num("igElfArrow", "reach", 220));
    if (!tg) return;
    b.emit({ type: "mkSpiritArrow", x1: end.x, y1: end.y, x2: tg.x, y2: tg.y, delay: 0.3 });
    b.say("精靈之箭：箭轉了個彎，追上了敵人");
    delayDmg(b, 0.55, () => E.hit(b, u, "igElfArrow", tg));
  } } };
  // ===== 觀知命：占星術士的星盤 =====
  K.igStarDial = {
    on: { turnStart(b, u, n, { unit }) {
      if (unit !== u) return;
      const L = b.zones.find((z) => z.type === "lucky" && z.owner === u), U = b.zones.find((z) => z.type === "unlucky" && z.owner === u);
      if (!L || !U) return;
      const list = enemies(b).filter((e) => dist(e.x, e.y, U.x, U.y) <= U.r + e.r); if (!list.length) return;
      const e = list[Math.floor(Math.random() * list.length)];
      b.emit({ type: "mkMeteor", x: e.x, y: e.y });
      b.say(`占星術士的星盤：流星落在 ${e.name} 身上`);
      delayDmg(b, 0.42, () => E.hit(b, u, "igStarDial", e));
    } },
    draw(c, now, b, u) { const L = b.zones.find((z) => z.type === "lucky" && z.owner === u); if (L && b.zones.some((z) => z.type === "unlucky" && z.owner === u)) { c.save(); c.globalAlpha = 0.55; rune(c, L.x, L.y - L.r - 26, 18, now, "#c8a040"); star(c, L.x, L.y - L.r - 26, 6); c.restore(); } },
  };
  // ===== 霍夫曼：矮人的副齒輪（寬度在 hoffman.js 的 wid；這裡畫旁邊那顆小齒輪）=====
  K.igDwarfCog = { draw(c, now, b, u) { const d = u.state.disc; if (!d) return; const a = now / 120; cog(c, d.x + Math.cos(a) * 30 * (d.size || 1), d.y + Math.sin(a) * 30 * (d.size || 1), 9, now); } };
  // ===== 瑪莉卡：火龍之心 =====
  K.igDragonHeart = { on: { fireOut(b, u, n, { leaveFire }) {
    const r = E.num("igDragonHeart", "radius", 170), hit = enemies(b).filter((e) => dist(e.x, e.y, u.x, u.y) <= r + e.r);
    b.emit({ type: "mkDragonBurst", x: u.x, y: u.y, r }); b.emit({ type: "sfx", sound: "sounds/marika-fire.mp3", rate: 0.8 });
    b.say("火龍之心：熄滅的火焰化成龍炎炸開！");
    delayDmg(b, 0.25, () => { for (const e of hit) E.hit(b, u, "igDragonHeart", e); });
    try { leaveFire?.(u.x, u.y, 1.3); } catch (e) { /* 留下火焰失敗不影響 */ }
  } } };
  // ===== 悠魘：魔女的使魔 =====
  const catPos = (u, now) => ({ x: u.x - 34, y: u.y - 30 + Math.sin(now / 400) * 3 });
  K.igFamiliar = {
    on: {
      crystalFull(b, u) { u.state.mkCat = E.num("igFamiliar", "turns", 3); b.say("魔女的使魔：一隻黑貓跳了出來"); },
      turnStart(b, u, n, { unit }) {
        if (unit !== u || !(u.state.mkCat > 0)) return;
        u.state.mkCat--;
        const p = catPos(u, performance.now()), tg = nearest(b, p.x, p.y, 560);
        if (!tg) return;
        b.emit({ type: "mkCatBolt", x1: p.x, y1: p.y, x2: tg.x, y2: tg.y });
        delayDmg(b, 0.3, () => E.hit(b, u, "igFamiliar", tg));
        if (!u.state.mkCat) b.say("黑貓使魔伸了個懶腰，消失了");
      },
    },
    draw(c, now, b, u) { if (u.state.mkCat > 0 && u.alive) { const p = catPos(u, now); cat(c, p.x, p.y, 13, now); } },
  };
  // ===== 魅影：盜賊公會的徽記（摸走的東西打贏後放進行囊：battle-ui 讀 b.mk.loot）=====
  K.igThiefMark = { on: { enemyDeath(b, u, n, { unit }) {
    b.mk = b.mk || {}; if (b.mk.thief) return; b.mk.thief = true;
    const L = (E.num("igThiefMark", "loot", ["potionHp"]) || []).filter((id) => R.Bag?.get(id)); if (!L.length) return;
    const id = L[Math.floor(Math.random() * L.length)];
    (b.mk.loot = b.mk.loot || []).push(id);
    b.emit({ type: "mkLoot", x: unit.x, y: unit.y }); b.emit({ type: "buff", unit: u, text: `摸走了${R.Bag.get(id).name}`, color: "#c8a040" });
    b.say(`盜賊公會的徽記：${u.name} 從 ${unit.name} 身上摸走了${R.Bag.get(id).name}`);
  } } };
  // ===== 彌華姬：毒蛇王的牙 =====
  K.igSerpentFang = { on: { poison10(b, u, n, { e, delay }) {
    if (!e?.alive) return;
    b.emit({ type: "mkFang", x: e.x, y: e.y, delay: (delay || 0) + 0.1 });
    delayDmg(b, (delay || 0) + 0.3, () => E.hit(b, u, "igSerpentFang", e));
  } } };
  // ===== 織夢：操偶師的提線（在 zhimeng.js 輪到織夢時，人偶多 1 次移動）=====
  K.igPuppetString = {};
  // ===== 巴斯提安：聖騎士團的誓言 =====
  K.igPaladinOath = { on: { guard(b, u, n, { blocked }) { const s = Math.max(1, Math.round((blocked || 0) * E.num("igPaladinOath", "ratio", 0.2))); b.addShield(u, s, "（聖騎士團的誓言）"); } } };
  // ===== 蒼幽：人魚的歌 =====
  K.igMermaidSong = { on: { seahorse(b, u, n, { t, r }) {
    const R0 = (r || 60) + 60, h = Math.max(1, Math.round(E.power(u, "igMermaidSong", "heal")));
    b.emit({ type: "mkNotes", x: t.x, y: t.y, r: R0 });
    for (const a of [b.player, ...b.allies().filter((x) => x.kind !== "ghostFish")]) if (a.alive && a.hp < a.maxHp && dist(a.x, a.y, t.x, t.y) <= R0 + a.r) b.heal(a, h, "（人魚的歌）");
  } } };
  // ===== 薇薇拉：曼德拉草 =====
  K.igMandrake = { on: { shroomBoom(b, u, n, { x, y, r }) {
    if (Math.random() >= E.num("igMandrake", "chance", 0.25)) return;
    const hit = enemies(b).filter((e) => !isBoss(e) && dist(e.x, e.y, x, y) <= r + e.r);
    b.emit({ type: "mkScream", x, y, r });
    if (!hit.length) return;
    for (const e of hit) { e.state.stunUntil = b.round + 1; b.emit({ type: "buff", unit: e, text: "暈眩", color: "#8a6a3a" }); }
    b.say(`曼德拉草尖叫！${hit.map((e) => e.name).join("、")} 暈眩了`);
  } } };
})();
