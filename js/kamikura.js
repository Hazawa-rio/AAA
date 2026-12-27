/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/kamikura.js": "20261228043729" });
// #AH00999 勇者之後：轉生勇者・悠久神藏的 Boss 戰（使用者 12/27）
//   一身外掛、超級魔法，但完全沒腦子操作——
//   技能特效：大量複雜的魔法陣（多層圓環、符文、星形、旋轉）＋複雜的魔法彈幕，魔法類型多樣（火、冰、雷、風、光、闇、水）
//   彈幕很複雜，但火力很不集中：幾乎不瞄準你（隨機方向、瞄你兩回合前站的地方、甚至打自己腳下），所以要看清楚縫隙
//   招式名（天穹終焉擊墜、萬劫廝滅、輝煌之城的彌賽亞……）、台詞是 Claude 寫的，數值在 js/data/isekai.js 的 hero
(function () {
  const R = (window.RPG = window.RPG || {});
  const IS = R.Isekai, D = IS?.D;
  if (!D?.hero || !R.CONFIG) return;
  const H0 = D.hero, SP = H0.spells, LN = H0.lines;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const alive = (b, u) => u.alive && !b.dead && b.phase !== "over";
  const ELEM = [
    { k: "fire", c: "#ff6a2a", g: "#ffd08a", rune: "炎" }, { k: "ice", c: "#6ad0ff", g: "#e8f8ff", rune: "氷" }, { k: "thunder", c: "#f2d82a", g: "#fffbc8", rune: "雷" },
    { k: "wind", c: "#4ae8a0", g: "#d8ffe8", rune: "風" }, { k: "light", c: "#fff0a0", g: "#ffffff", rune: "光" }, { k: "dark", c: "#9a4af2", g: "#e0c8ff", rune: "闇" }, { k: "water", c: "#3a8af0", g: "#c8e0ff", rune: "水" },
  ];
  const fxs = (b) => (b._ahFx = b._ahFx || []);
  // 魔法陣：多層、會轉、畫在地上（drawUnder）；big＝很大的那種
  function addCircle(b, x, y, r, el, dur = 1.6, opt = {}) { fxs(b).push({ x, y, r, el, t0: performance.now(), dur: dur * 1000, spin: opt.spin ?? (Math.random() < 0.5 ? 1 : -1), layers: opt.layers || (r > 120 ? 5 : 3), sides: opt.sides || pick([5, 6, 7, 8]), top: !!opt.top }); }
  function say(b, u, line) { if (!line) return; u.state.talk = { text: line, until: performance.now() + 2400 }; b.say(`悠久神藏：「${line}」`); }
  function shout(b, u, key, big) {
    const name = SP[key];
    u.state.talk = { text: name + "！", until: performance.now() + 2200, big: true };
    b.say(`悠久神藏：「${name}！」`);
    if (big) b.emit({ type: "bossUlt", unit: u, text: name });
    b.emit({ type: "sfx", sound: "sounds/boss-electric.mp3" });
  }
  const shot = (b, u, x, y, ang, el, sp = H0.speed, r = 9, base = H0.bullet) => b.spawnBullet(u, x, y, ang, { speed: sp, r, base, color: el.c, kind: "ahOrb", range: 1400 });
  // 「瞄準」：他其實不太瞄——大多是隨機方向、或你兩回合前站的位置、偶爾瞄自己腳下
  function sloppyTarget(b, u) {
    const p = b.player, r = Math.random(), old = u.state.trail?.[0] || p, A = b.cfg.arena;
    if (r < 0.25) return { x: p.x + rnd(-160, 160), y: p.y + rnd(-160, 160) };
    if (r < 0.6) return { x: old.x, y: old.y };
    if (r < 0.8) return { x: rnd(80, A.w - 80), y: rnd(80, A.h - 80) };
    return { x: u.x + rnd(-40, 40), y: u.y + rnd(-40, 40) };
  }
  const k2 = (u) => (u.state.p2 ? 1.5 : 1);

  // ===== 招式 =====
  // 天穹終焉擊墜：場上隨機冒出一堆魔法陣，隕石砸下來（大多不在你身上）
  async function meteor(b, u) {
    shout(b, u, "meteor");
    const A = b.cfg.arena, n = Math.round(rnd(7, 10) * k2(u)), once = { hit: false }, list = [];
    for (let i = 0; i < n; i++) {
      const t = i === 0 && Math.random() < 0.6 ? sloppyTarget(b, u) : { x: rnd(80, A.w - 80), y: rnd(80, A.h - 80) }, el = pick(ELEM), r = rnd(70, 110);
      addCircle(b, t.x, t.y, r, el, 1.9, { layers: 3 });
      list.push(b.telegraph(u, { shape: "circle", x: t.x, y: t.y, radius: r, reaction: rnd(1.1, 1.6), vis: "drop", burst: true }, { base: H0.meteor, label: SP.meteor, quiet: true, once, sound: "sounds/explosion.mp3" }));
      await b.wait(0.06);
    }
    await Promise.all(list);
  }
  // 萬劫廝滅：從自己身上噴出多色的螺旋彈幕（完全不看你在哪）
  async function annihilate(b, u) {
    shout(b, u, "annihilate");
    addCircle(b, u.x, u.y, 150, pick(ELEM), 2.6, { layers: 5, top: true });
    const arms = u.state.p2 ? 6 : 4, a0 = Math.random() * Math.PI * 2, dir = Math.random() < 0.5 ? 1 : -1;
    for (let s = 0; s < 16 && alive(b, u); s++) {
      for (let a = 0; a < arms; a++) { const el = ELEM[(a + s) % ELEM.length]; shot(b, u, u.x, u.y, a0 + dir * s * 0.23 + (a / arms) * Math.PI * 2, el, H0.speed * (0.8 + (s % 3) * 0.12)); }
      if (s % 4 === 0) b.emit({ type: "sfx", sound: "sounds/boss-laser.mp3" });
      await b.wait(0.11);
    }
  }
  // 七曜環繞・究極元素崩壞：七顆元素珠在身邊繞，一顆一顆往亂七八糟的方向炸開成扇形
  async function seven(b, u) {
    shout(b, u, "seven");
    u.state.orbs = performance.now();
    for (let i = 0; i < 7 && alive(b, u); i++) {
      const el = ELEM[i], a = (i / 7) * Math.PI * 2 + performance.now() / 600, ox = u.x + Math.cos(a) * 80, oy = u.y + Math.sin(a) * 80;
      addCircle(b, ox, oy, 46, el, 0.9, { layers: 2, sides: 7, top: true });
      const t = sloppyTarget(b, u), base = Math.atan2(t.y - oy, t.x - ox), m = Math.round(5 * k2(u));
      for (let j = 0; j < m; j++) shot(b, u, ox, oy, base + (j - (m - 1) / 2) * 0.16, el, H0.speed * 1.1);
      b.emit({ type: "sfx", sound: "sounds/boss-laser.mp3" });
      await b.wait(0.28);
    }
    u.state.orbs = 0;
  }
  // 無詠唱連發・極光審判之矢：很寬的扇形連射，大致朝你這邊，但每一發亂飄
  async function aurora(b, u) {
    shout(b, u, "aurora");
    addCircle(b, u.x, u.y - 10, 90, ELEM[4], 1.8, { layers: 4, top: true });
    const t = sloppyTarget(b, u), base = Math.atan2(t.y - u.y, t.x - u.x), n = Math.round(22 * k2(u));
    for (let i = 0; i < n && alive(b, u); i++) { const el = pick([ELEM[4], ELEM[2], ELEM[1]]); shot(b, u, u.x, u.y, base + rnd(-0.75, 0.75), el, H0.speed * rnd(1.2, 1.7), 7, H0.lance); if (i % 5 === 0) b.emit({ type: "sfx", sound: "sounds/boss-laser.mp3" }); await b.wait(0.05); }
  }
  // 深淵螺旋・黑炎龍捲：在隨便一個地方畫三個旋轉的魔法陣，各自噴出旋轉彈幕
  async function abyss(b, u) {
    shout(b, u, "abyss");
    const A = b.cfg.arena, spots = [0, 1, 2].map(() => ({ x: rnd(160, A.w - 160), y: rnd(140, A.h - 160) }));
    for (const s of spots) addCircle(b, s.x, s.y, 80, pick([ELEM[0], ELEM[5]]), 2.6, { layers: 4 });
    await b.wait(0.5);
    for (let w = 0; w < 10 && alive(b, u); w++) {
      for (const [i, s] of spots.entries()) for (let a = 0; a < 3; a++) shot(b, u, s.x, s.y, w * 0.35 * (i % 2 ? 1 : -1) + (a / 3) * Math.PI * 2, i % 2 ? ELEM[5] : ELEM[0], H0.speed * 0.85);
      await b.wait(0.16);
    }
  }
  // 次元門・無限轉移：瞬移到隨便一個地方（還會順便在原地留一圈彈幕）
  async function gate(b, u) {
    shout(b, u, "gate");
    const A = b.cfg.arena, from = { x: u.x, y: u.y };
    addCircle(b, u.x, u.y, 70, ELEM[5], 1.2, { layers: 3, top: true });
    for (let a = 0; a < 12; a++) shot(b, u, u.x, u.y, (a / 12) * Math.PI * 2, ELEM[5], H0.speed * 0.9);
    for (let i = 0; i < 30; i++) { const x = rnd(140, A.w - 140), y = rnd(120, A.h * 0.55); if (!b.blocked(u, x, y)) { u.x = x; u.y = y; break; } }
    addCircle(b, u.x, u.y, 70, ELEM[5], 1.2, { layers: 3, top: true });
    b.emit({ type: "leap", unit: u, from, to: { x: u.x, y: u.y }, duration: 0.15 }); b.emit({ type: "move", unit: u });
    await b.wait(0.35);
  }
  // 輝煌之城的彌賽亞（大招）：先在「某個地方」畫一個巨大的金色魔法陣（下次輪到他才落下），再一圈一圈放出有缺口的光環
  async function messiah(b, u) {
    shout(b, u, "messiah", true);
    const A = b.cfg.arena, t = Math.random() < 0.5 ? sloppyTarget(b, u) : { x: rnd(260, A.w - 260), y: rnd(220, A.h - 220) }, R0 = 250;
    addCircle(b, t.x, t.y, R0, ELEM[4], 3.2, { layers: 6, sides: 12 });
    const strike = b.telegraph(u, { shape: "circle", x: t.x, y: t.y, radius: R0, reaction: 2.4, vis: "drop", burst: true }, { base: H0.messiah, label: SP.messiah, quiet: true, sound: "sounds/explosion.mp3" });
    for (let w = 0; w < (u.state.p2 ? 4 : 3) && alive(b, u); w++) {
      const n = 28, gap = Math.random() * Math.PI * 2;
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(a - gap), Math.cos(a - gap))) < 0.5) continue; shot(b, u, t.x, t.y, a, ELEM[4], H0.speed * 0.75, 10); }
      await b.wait(0.5);
    }
    await strike;
    b.emit({ type: "bossUltEnd" });
  }
  // 沒用的事（沒腦子）：鑑定、時間停止（停到自己）、擺姿勢、打開狀態列
  async function waste(b, u) {
    const k = pick(Object.keys(LN.waste));
    say(b, u, LN.waste[k]);
    if (k === "timestop") { addCircle(b, u.x, u.y, 110, ELEM[1], 1.8, { layers: 4, sides: 12, top: true }); b.emit({ type: "buff", unit: u, text: "停住了", color: "#6ad0ff" }); u.ap = 0; }
    else if (k === "appraise") { addCircle(b, b.player.x, b.player.y, 50, ELEM[4], 1.0, { layers: 2 }); b.emit({ type: "buff", unit: b.player, text: "被鑑定了", color: "#c8a02a" }); }
    else b.emit({ type: "buff", unit: u, text: k === "pose" ? "擺姿勢" : "看狀態列", color: "#c8a02a" });
    await b.wait(0.9);
  }

  const MOVES = [["meteor", 2, meteor], ["annihilate", 2, annihilate], ["seven", 2, seven], ["aurora", 2, aurora], ["abyss", 2, abyss], ["gate", 1, gate], ["messiah", 3, messiah]];
  R.AI = R.AI || {};
  R.AI.ahHero = {
    init(b, u) { Object.assign(u.state, { trail: [], started: false, cd: {} }); },
    onAnyTurnStart(b, u, cur) { if (cur === b.player) { u.state.trail.push({ x: b.player.x, y: b.player.y }); if (u.state.trail.length > 2) u.state.trail.shift(); } },
    async takeTurn(b, u) {
      if (!u.state.started) { u.state.started = true; say(b, u, pick(LN.start)); await b.wait(0.7); }
      if (!u.state.p2 && u.hp <= u.maxHp * H0.p2) {
        u.state.p2 = true; u.maxAp = (u.maxAp || u.def.ap) + H0.ap2; u.ap += H0.ap2;
        say(b, u, pick(LN.p2)); for (let i = 0; i < 6; i++) addCircle(b, u.x + Math.cos(i) * 140, u.y + Math.sin(i) * 90, 60, ELEM[i], 2.2, { layers: 3, top: true });
        b.emit({ type: "buff", unit: u, text: "第二形態", color: "#c8a02a" }); await b.wait(1);
      }
      if (u.hp < u.maxHp * 0.2 && !u.state.lowSaid) { u.state.lowSaid = true; say(b, u, LN.low); await b.wait(0.8); }
      if (b.player.hp < b.player.maxHp * 0.3 && !u.state.pLow) { u.state.pLow = true; say(b, u, LN.playerLow); await b.wait(0.6); }
      for (const k of Object.keys(u.state.cd)) if (u.state.cd[k] > 0) u.state.cd[k]--;
      let guard = 0;
      while (u.ap > 0 && alive(b, u) && guard++ < 8) {
        if (Math.random() < H0.waste) { u.ap -= 1; await waste(b, u); continue; }
        // 沒腦子：完全隨機挑一招（只要行動點夠、大招沒在冷卻）
        const ok = MOVES.filter(([k, ap]) => ap <= u.ap && !(u.state.cd[k] > 0));
        if (!ok.length) break;
        const [k, ap, fn] = pick(ok);
        u.ap -= ap; if (k === "messiah") u.state.cd.messiah = 2;
        if (Math.random() < 0.35) say(b, u, pick(LN.cast));
        await fn(b, u);
        await b.wait(0.25);
      }
      u.ap = 0;
    },
  };

  // ===== 畫法 =====
  // 複雜的魔法陣：外圈雙線＋符文、中圈多邊形星、內圈小圓陣列、中心的元素字；一層一層反方向轉
  function magicCircle(c, x, y, r, el, now, k, spin, layers, sides) {
    const a = Math.min(1, k * 4) * (k > 0.8 ? (1 - k) / 0.2 : 1);
    if (a <= 0) return;
    c.save(); c.translate(x, y); c.globalAlpha = a;
    c.shadowColor = el.c; c.shadowBlur = 12; c.strokeStyle = el.c; c.fillStyle = el.c;
    const t = now / 1000;
    for (let L = 0; L < layers; L++) {
      const rr = r * (1 - L * 0.17), rot = t * (0.6 + L * 0.25) * (L % 2 ? -spin : spin);
      c.save(); c.rotate(rot); c.lineWidth = L === 0 ? 2.5 : 1.6;
      c.beginPath(); c.arc(0, 0, rr, 0, Math.PI * 2); c.stroke();
      if (L === 0) {
        c.beginPath(); c.arc(0, 0, rr - 9, 0, Math.PI * 2); c.stroke();
        c.font = `700 ${Math.max(9, Math.round(r * 0.08))}px serif`; c.textAlign = "center"; c.textBaseline = "middle";
        const n = Math.max(8, Math.round(rr / 10));
        for (let i = 0; i < n; i++) { const aa = (i / n) * Math.PI * 2; c.save(); c.rotate(aa); c.translate(0, -(rr - 4.5)); c.fillText("ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃ"[i % 12], 0, 0); c.restore(); }
      } else if (L === 1) {
        // 星形：sides 角星
        c.beginPath(); for (let i = 0; i <= sides; i++) { const aa = (i * 2 / sides) * Math.PI * 2 - Math.PI / 2, px = Math.cos(aa) * rr, py = Math.sin(aa) * rr; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
        c.beginPath(); for (let i = 0; i <= sides; i++) { const aa = (i / sides) * Math.PI * 2 - Math.PI / 2, px = Math.cos(aa) * rr, py = Math.sin(aa) * rr; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke();
      } else if (L === 2) {
        for (let i = 0; i < sides; i++) { const aa = (i / sides) * Math.PI * 2; c.beginPath(); c.arc(Math.cos(aa) * rr * 0.8, Math.sin(aa) * rr * 0.8, rr * 0.16, 0, Math.PI * 2); c.stroke(); }
      } else {
        c.setLineDash([4, 6]); c.beginPath(); c.arc(0, 0, rr * 0.9, 0, Math.PI * 2); c.stroke(); c.setLineDash([]);
        for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 4); c.beginPath(); c.moveTo(-rr, 0); c.lineTo(rr, 0); c.stroke(); }
      }
      c.restore();
    }
    c.globalAlpha = a * 0.18; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill();
    c.globalAlpha = a; c.fillStyle = el.g; c.font = `900 ${Math.round(r * 0.32)}px serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(el.rune, 0, 1);
    c.restore();
  }
  function drawCircles(ctx, now, B, top) {
    const list = (B._ahFx || []).filter((f) => now - f.t0 < f.dur); B._ahFx = list;
    for (const f of list) if (!!f.top === top) magicCircle(ctx, f.x, f.y, f.r, f.el, now, (now - f.t0) / f.dur, f.spin, f.layers, f.sides);
  }
  // 彈幕：發光的元素彈（每一種顏色不一樣，有拖尾）
  R.ProjArt = R.ProjArt || {};
  R.ProjArt.ahOrb = function (c, p, now) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.ang);
    c.fillStyle = p.color; c.globalAlpha = 0.35; c.beginPath(); c.ellipse(-p.r * 1.4, 0, p.r * 2.2, p.r * 0.8, 0, 0, Math.PI * 2); c.fill();
    c.globalAlpha = 1; c.shadowColor = p.color; c.shadowBlur = 10; c.beginPath(); c.arc(0, 0, p.r, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0, p.r * 0.45, 0, Math.PI * 2); c.fill();
    c.restore();
  };
  // 悠久神藏：方塊＋「勇」，金色披風、浮在半空、背後一個慢慢轉的魔法陣、頭上一圈光環
  const EA = (R.EnemyArt = R.EnemyArt || {});
  EA.ahHero = function (c, u, p, now) {
    const s = u.r || 40, bob = Math.sin(now / 300) * 5, y = p.y + bob;
    if (u.alive) magicCircle(c, p.x, y, s * 1.9, ELEM[Math.floor(now / 2500) % 7], now, 0.5, 1, 4, 8);
    c.save(); if (!u.alive) c.globalAlpha = 0.4;
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(p.x, p.y + s * 1.3, s * 0.9, s * 0.25, 0, 0, Math.PI * 2); c.fill();
    // 披風
    c.fillStyle = "#c8302a"; c.beginPath(); c.moveTo(p.x - s * 0.8, y - s * 0.5); c.quadraticCurveTo(p.x - s * 1.3 + Math.sin(now / 200) * 4, y + s * 0.6, p.x - s * 0.9, y + s * 1.2); c.lineTo(p.x + s * 0.9, y + s * 1.2); c.quadraticCurveTo(p.x + s * 1.3 + Math.sin(now / 230) * 4, y + s * 0.6, p.x + s * 0.8, y - s * 0.5); c.closePath(); c.fill();
    c.fillStyle = "#f2c040"; c.fillRect(p.x - s * 0.9, y + s * 1.05, s * 1.8, s * 0.15);
    // 方塊
    c.beginPath(); c.roundRect(p.x - s * 0.75, y - s * 0.8, s * 1.5, s * 1.5, s * 0.18); c.fillStyle = "#fffdf4"; c.fill(); c.strokeStyle = "#c8a02a"; c.lineWidth = 4; c.stroke();
    c.fillStyle = "#c8a02a"; c.font = `900 ${Math.round(s * 0.9)}px 'Noto Sans TC',sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("勇", p.x, y - s * 0.05);
    // 光環、劍
    c.strokeStyle = `rgba(255,230,120,${0.7 + 0.3 * Math.sin(now / 200)})`; c.lineWidth = 3; c.beginPath(); c.ellipse(p.x, y - s * 1.05, s * 0.5, s * 0.14, 0, 0, Math.PI * 2); c.stroke();
    c.save(); c.translate(p.x + s * 0.95, y + s * 0.1); c.rotate(-0.4); c.fillStyle = "#e8f0ff"; c.shadowColor = "#fff2a0"; c.shadowBlur = 14; c.fillRect(-s * 0.06, -s * 1.2, s * 0.12, s * 1.2); c.fillStyle = "#f2c040"; c.fillRect(-s * 0.25, 0, s * 0.5, s * 0.1); c.restore();
    // 七曜環繞：身邊七顆珠
    if (u.state.orbs) for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + now / 600; c.fillStyle = ELEM[i].c; c.shadowColor = ELEM[i].c; c.shadowBlur = 12; c.beginPath(); c.arc(p.x + Math.cos(a) * 80, y + Math.sin(a) * 80, 11, 0, Math.PI * 2); c.fill(); }
    c.restore();
    // 喊招式名的對話框
    if (u.state.talk && now < u.state.talk.until) {
      const t = u.state.talk.text, big = u.state.talk.big; c.font = `${big ? 900 : 700} ${big ? 18 : 14}px 'Noto Sans TC',sans-serif`; const w = Math.min(380, c.measureText(t).width + 24);
      c.fillStyle = big ? "rgba(255,248,220,.97)" : "rgba(255,253,248,.95)"; c.strokeStyle = big ? "#c8a02a" : "#3a2a1a"; c.lineWidth = big ? 3 : 2;
      c.beginPath(); c.roundRect(p.x - w / 2, y - s - 112, w, big ? 34 : 28, 8); c.fill(); c.stroke();
      c.fillStyle = big ? "#8a5a0a" : "#3a2a1a"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, p.x, y - s - 112 + (big ? 17 : 14), w - 12);
    }
  };
  EA.ahHero.top = 80;

  // ===== 戰鬥房間（異世界的場地 kamikura）=====
  const room = R.CONFIG.rooms.isField, v = room?.variants?.kamikura;
  if (v) {
    Object.assign(v, {
      bgm: "sounds/boss-bgm.mp3",
      help: `<b>轉生勇者・悠久神藏</b>：一身外掛、超級魔法，但完全沒腦子——<br>・招式很華麗、彈幕很多，但<b>幾乎不瞄準</b>：隨機方向、你兩回合前站的地方、甚至打自己腳下。看清楚縫隙就躲得掉<br>・${SP.meteor}：場上一堆魔法陣，隕石砸下來<br>・${SP.annihilate}：從他身上噴出多色螺旋<br>・${SP.seven}：七顆元素珠往亂七八糟的方向炸開<br>・${SP.aurora}：很寬的扇形連射<br>・${SP.abyss}：三個魔法陣各自噴旋轉彈幕<br>・${SP.gate}：瞬移，原地留一圈彈幕<br>・<b>${SP.messiah}</b>（大招）：巨大的金色魔法陣（過一陣子才落下）＋有缺口的光環<br>・常常做沒用的事（鑑定、時間停止停到自己、擺姿勢）<br>・生命剩一半：第二形態，彈幕變多、行動點 +${H0.ap2}`,
      drawUnder(ctx, now, B) { room.drawUnder.call(this, ctx, now, B); drawCircles(ctx, now, B, false); },
      drawRoom(ctx, now, B) { drawCircles(ctx, now, B, true); },
    });
  }
})();
