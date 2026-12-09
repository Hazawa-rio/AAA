/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/juice-chars.js": "20261206180851" });
// 動畫手感：角色專屬的技能特效（使用者 11/26：強化弗爾斯勒、薇薇拉、觀知命、霍夫曼、瑪莉卡的動畫）
//   battle-ui 的 onEvent 每個事件都會先丟給 R.JuiceChars[角色 id](ev, J, B)；
//   回傳 true＝這個 cast（施放技能）已經處理了，不用再跑 js/juice.js 的通用 onCast。
//   只疊在原本的特效上面（粒子、衝擊環、壓扁、撲、震動、命中停頓），不改技能的判定和時間。
(function () {
  const R = (window.RPG = window.RPG || {});
  const A = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  const D = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
  const along = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
  const isMe = (B, u) => u && B && u === B.player;

  // 火焰：往上飄的火花＋黑煙
  const FIRE = ["#ffd27a", "#ff8a3a", "#d8402a", "#fff3c4"];
  function flames(J, x, y, o = {}) {
    J.burst(x, y, { n: o.n ?? 10, shape: "spark", color: FIRE, speed: o.speed ?? 200, life: o.life ?? 520, size: o.size ?? 3.5, gravity: -420, drag: 2.4, ang: o.ang, spread: o.spread, delay: o.delay });
    if (o.smoke !== false) J.burst(x, y - 6, { n: Math.ceil((o.n ?? 10) / 3), shape: "wisp", color: ["rgba(40,30,28,.35)", "rgba(90,70,60,.25)"], speed: 60, life: 800, size: 6, gravity: -120, delay: o.delay });
  }

  const C = {};

  // ===================== 弗爾斯勒（粉紅、羽毛、煙霧） =====================
  const PINK = ["#c2477a", "#ffb0d0", "#fff"], SMOKE = ["rgba(194,71,122,.28)", "rgba(120,110,130,.38)", "rgba(220,210,225,.45)"];
  const FS = { smokes: [], end: 0 };          // 尖刺（煙霧）飛完的時間：終幕要等煙聚完
  C.firsler = (ev, J, B) => {
    const u = B.player;
    switch (ev.type) {
      case "cast":
        if (ev.skill === "load") { J.squash(u, 0.86, 1.16, 220); return true; }                     // 拉弓：身體往上拉長
        if (ev.skill === "smoke") { J.squash(u, 1.18, 0.84, 340); J.burst(u.x, u.y - 6, { n: 12, shape: "wisp", color: ["rgba(194,71,122,.35)", "rgba(120,110,130,.4)"], speed: 160, life: 900, size: 7, ang: ev.ang ?? -Math.PI / 2, spread: 1.6 }); return true;  }   // 吐出煙霧
        if (ev.kind === "ult") { J.dim(0.5, 1000, 300); J.squash(u, 0.8, 1.22, 300); J.burst(u.x, u.y, { n: 18, shape: "feather", color: PINK, toward: true, radius: 140, speed: 480, life: 320, size: 3 }); return true; }
        return false;
      case "kick": {        // 踢腿：先縮再踹出去，腳尖星芒＋塵土
        const a = A(u, ev.target);
        J.nudge(u, a, 16, { back: 7, pre: 60 }); J.squash(u, 1.2, 0.84, 280);
        J.at(0.12, () => { J.star(ev.target.x - Math.cos(a) * 14, ev.target.y - Math.sin(a) * 14, 38); J.burst(ev.target.x, ev.target.y + (ev.target.r || 20) * 0.6, { n: 7, shape: "dust", color: ["rgba(120,100,80,.45)", "rgba(200,190,170,.5)"], ang: a, spread: 1.2, speed: 180, life: 500, size: 5 }); J.shake(0.14); });
        return false;
      }
      case "arrow": {       // 每支箭：出手的後座力、粉紅火花；命中時羽毛＋星芒
        const sp = ev.speed || 900;
        for (const a of ev.arrows || [{ from: ev.from, to: ev.to, boosted: ev.boosted }]) {
          const d0 = (a.delayDist || 0) / sp, fly = D(a.from, a.to) / sp, ang = A(a.from, a.to);
          J.at(d0, () => {
            if (!a.split) { J.nudge(u, ang + Math.PI, a.boosted ? 10 : 6, { back: 0, pre: 10 }); J.squash(u, 1.12, 0.9, 220); }
            J.burst(a.from.x + Math.cos(ang) * 20, a.from.y + Math.sin(ang) * 20, { n: a.boosted ? 10 : 5, shape: "spark", color: PINK, ang, spread: 0.5, speed: 420, life: 240, size: 2.6 });
          });
          J.at(d0 + fly, () => {
            J.star(a.to.x, a.to.y, a.boosted ? 44 : 28, { color: "#ffe0ee" });
            J.burst(a.to.x, a.to.y, { n: a.boosted ? 10 : 5, shape: "feather", color: PINK, ang: ang + Math.PI, spread: 1.8, speed: 220, life: 620, size: 3, gravity: 120 });
            if (a.boosted) { J.ring(a.to.x, a.to.y, 60, { color: "#c2477a", lw: 5 }); J.shake(0.16); } else J.shake(0.05);
          });
        }
        return false;
      }
      case "spikes": {      // 煙霧凝成尖刺：煙散開、尖刺落點碎成粉紅碎片
        for (const z of ev.consumed || []) J.burst(z.x, z.y, { n: 10, shape: "wisp", color: ["rgba(194,71,122,.3)", "rgba(110,100,120,.35)"], speed: 140, life: 700, size: 8 });
        const sp = ev.speed || 1100;
        FS.smokes = ev.consumed || []; FS.end = performance.now();
        ev.spikes.forEach((s, i) => {
          const pts = s.points || [s.from, s.to]; let len = 0;
          for (let j = 1; j < pts.length; j++) len += D(pts[j - 1], pts[j]);
          const t0 = i * 0.06 + (s.delayDist || 0) / sp + Math.max(0.26, len / sp), end = pts[pts.length - 1];
          FS.end = Math.max(FS.end, performance.now() + t0 * 1000);
          J.at(t0, () => { J.burst(end.x, end.y, { n: 6, shape: "shard", color: PINK, speed: 260, life: 380, size: 3 }); J.shake(0.05); });
        });
        return false;
      }
      case "finale": {      // 終幕（使用者 11/26）：煙霧往自己捲過來聚攏（battle-ui 的 finaleCharge 畫煙）→ 射出帶煙霧軌跡的閃光
        const wait = Math.max(0.2, (FS.end - performance.now()) / 1000) + 0.12, a = A(ev.from, ev.to);
        for (const z of FS.smokes) J.burst(ev.from.x, ev.from.y, { n: 8, shape: "wisp", color: SMOKE, toward: true, radius: Math.max(60, D(z, ev.from)), speed: Math.max(300, D(z, ev.from) / wait), life: wait * 1000, size: 7 });
        J.dim(0.35, 700, wait * 1000);
        J.at(wait * 0.6, () => J.squash(u, 0.82, 1.2, 300));
        J.at(wait, () => {
          J.flashScreen("#fff0f6", 200, 0.55); J.hitstop(100); J.shake(0.6);
          J.ring(ev.from.x, ev.from.y, 120, { color: "#c2477a", lw: 9 });
          J.nudge(u, a + Math.PI, 14, { back: 0, pre: 10 }); J.squash(u, 1.3, 0.75, 400);
          // 煙霧軌跡：沿著光柱留下慢慢散開、往兩側飄的煙
          const L = D(ev.from, ev.to), n = Math.max(6, Math.round(L / 45));
          for (let k = 0; k <= n; k++) {
            const p = along(ev.from, ev.to, k / n), d = k * 0.012;
            J.burst(p.x, p.y, { n: 2, shape: "wisp", color: SMOKE, ang: a + Math.PI / 2, spread: Math.PI * 2, speed: 50, life: 1500, size: 9, drag: 1.5, delay: d });
            if (k % 2 === 0) J.burst(p.x, p.y, { n: 2, shape: "spark", color: PINK, ang: a, spread: 0.5, speed: 380, life: 300, size: 2.6, delay: d });
          }
          J.ring(ev.to.x, ev.to.y, 90, { color: "#fff", lw: 6, delay: 0.12 });
        });
        return false;
      }
    }
    return false;
  };

  // ===================== 薇薇拉（綠色孢子、蘑菇） =====================
  const SPORE = ["#3d9a5b", "#c8e8a0", "#f4e6c0", "#a0b43c"];
  C.vivilla = (ev, J, B) => {
    const u = B.player;
    switch (ev.type) {
      case "cast":
        if (ev.skill === "toss") { J.squash(u, 0.84, 1.16, 200); if (ev.ang != null) J.nudge(u, ev.ang, 10, { back: 5, pre: 70 }); return true; }   // 掄起來丟
        if (ev.skill === "dose") {      // 加大劑量：孢子往身上聚、鼓起來
          J.burst(u.x, u.y, { n: 18, shape: "dust", color: SPORE, toward: true, radius: 110, speed: 360, life: 360, size: 4 });
          J.at(0.3, () => { J.squash(u, 1.3, 0.78, 520); J.ring(u.x, u.y, 70, { color: "#3d9a5b", lw: 5 }); J.burst(u.x, u.y, { n: 10, shape: "dust", color: SPORE, speed: 160, life: 900, size: 4, gravity: -60 }); });
          return true;
        }
        if (ev.skill === "run") { J.squash(u, 1.25, 0.75, 160); return true; }
        if (ev.kind === "ult") { J.dim(0.45, 900, 200); J.burst(u.x, u.y, { n: 22, shape: "dust", color: SPORE, toward: true, radius: 150, speed: 480, life: 320, size: 4 }); J.squash(u, 0.8, 1.25, 300); return true; }
        return false;
      case "shroomThrow":
        if (ev.plant) J.at(ev.flight, () => { J.burst(ev.to.x, ev.to.y, { n: 8, shape: "dust", color: ["rgba(110,80,50,.5)", "#c8e8a0"], speed: 160, life: 520, size: 4 }); });
        else J.at(ev.flight, () => { J.burst(ev.to.x, ev.to.y + 6, { n: 5, shape: "dust", color: ["rgba(110,80,50,.4)"], speed: 110, life: 380, size: 4 }); J.shake(0.04); });      // 落地的一聲悶響
        return false;
      case "shroomBoom": {  // 蘑菇炸開：孢子雲、綠色衝擊環、碎片
        const r = ev.radius || 70;
        J.ring(ev.x, ev.y, r * 1.05, { color: "#3d9a5b", lw: 7, life: 460 });
        J.ring(ev.x, ev.y, r * 1.35, { color: "rgba(200,232,160,.9)", lw: 3, life: 620, delay: 0.05 });
        J.burst(ev.x, ev.y, { n: 22, shape: "dust", color: SPORE, speed: 120 + r * 2.2, life: 800, size: 5, drag: 3.6 });
        J.burst(ev.x, ev.y, { n: 8, shape: "shard", color: ["#e8d8b8", "#b83a2a", "#fff"], speed: 380, life: 520, size: 4, gravity: 500 });
        J.burst(ev.x, ev.y, { n: 6, shape: "wisp", color: ["rgba(160,180,60,.35)", "rgba(61,154,91,.3)"], speed: 80, life: 1100, size: 10, gravity: -30 });
        J.shake(Math.min(0.4, 0.12 + r / 500));
        if (r >= 80) J.hitstop(50);
        return false;
      }
      case "spore":
        J.burst(ev.x, ev.y, { n: 8, shape: "dust", color: SPORE, speed: 90, life: 1000, size: 3.5, gravity: -50 });
        return false;
      case "leap":         // 菇菇快跑：起跳揚起塵土、落地壓扁
        if (!isMe(B, ev.unit)) return false;
        J.burst(ev.from.x, ev.from.y + 18, { n: 8, shape: "dust", color: ["rgba(110,80,50,.45)", "rgba(200,232,160,.6)"], speed: 160, life: 480, size: 5 });
        J.at(ev.duration || 0.2, () => { J.squash(u, 1.35, 0.72, 420); J.burst(ev.to.x, ev.to.y + 18, { n: 10, shape: "dust", color: ["rgba(110,80,50,.45)", "#c8e8a0"], speed: 200, life: 520, size: 5 }); J.shake(0.08); });
        return false;
      case "summon": {      // 菇菇快長：巨大蘑菇從地底冒出來
        const g = ev.unit;
        J.squash(g, 0.4, 1.6, 700);
        J.burst(g.x, g.y + (g.r || 40) * 0.5, { n: 16, shape: "shard", color: ["#7a5a3a", "#5a4028", "#c8e8a0"], speed: 420, life: 700, size: 5, gravity: 700 });
        J.burst(g.x, g.y, { n: 26, shape: "dust", color: SPORE, speed: 300, life: 1000, size: 5 });
        J.ring(g.x, g.y, (g.r || 40) * 2.4, { color: "#3d9a5b", lw: 9, life: 560 });
        J.ring(g.x, g.y, (g.r || 40) * 3.4, { color: "rgba(255,255,255,.9)", lw: 4, life: 720, delay: 0.08 });
        J.flashScreen("#c8e8a0", 220, 0.25); J.shake(0.45); J.hitstop(90);
        return false;
      }
    }
    return false;
  };

  // ===================== 觀知命（藍、金色符紙、黑白墨） =====================
  const GOLD = ["#f4d35e", "#d4a017", "#fff3c4"], INK = ["#1d1d1f", "#fff", "#2f6fd6"];
  C.guan = (ev, J, B) => {
    const u = B.player;
    switch (ev.type) {
      case "cast":
        if (ev.skill === "talisman") { J.squash(u, 0.9, 1.1, 220); if (ev.ang != null) J.nudge(u, ev.ang, 8, { back: 4, pre: 60 }); return true; }
        if (ev.skill === "omen") {     // 趨吉避凶：金色的光圈一圈圈擴散、金粉往上飄
          J.squash(u, 1.12, 0.9, 360);
          for (let i = 0; i < 3; i++) J.ring(u.x, u.y, 70 + i * 40, { color: i % 2 ? "rgba(255,243,196,.9)" : "#d4a017", lw: 5 - i, life: 520, delay: i * 0.12 });
          J.burst(u.x, u.y, { n: 16, shape: "dust", color: GOLD, speed: 140, life: 1000, size: 3, gravity: -140 });
          // 占卜的結果：範圍內的自己和隊友頭上彈出「吉」、敵人頭上彈出「凶」（使用者 11/26 的圖）
          J.at(0.05, () => {
            const sk = B.skill?.("omen"), r0 = sk?.rad ? sk.rad(u) : 170;
            let i = 0;
            for (const x of B.units) {
              if (!x.alive || x.part || x.def?.host || Math.hypot(x.x - u.x, x.y - u.y) > r0 + (x.r || 22)) continue;
              const good = x.team === u.team;
              J.fuda(x.x, x.y - (x.r || 24) - 20, good, { delay: 0.08 * i++, size: 0.8 });
            }
          });
          return true;
        }
        if (ev.skill === "yinyang") {  // 陰陽兩和：吉位金光往上、兇位黑紅的煙往下沉
          J.squash(u, 0.88, 1.14, 300);
          J.at(0.03, () => {
            for (const z of B.zones || []) {
              if (z.owner !== u) continue;
              if (z.type === "lucky" || z.type === "unlucky") J.fuda(z.x, z.y - 10, z.type === "lucky", { size: 1.2, rise: 60, life: 1600, delay: z.type === "lucky" ? 0 : 0.15 });
              if (z.type === "lucky") { J.ring(z.x, z.y, z.r, { color: "#d4a017", lw: 6, life: 560, r0: z.r * 0.3 }); J.burst(z.x, z.y, { n: 14, shape: "dust", color: GOLD, speed: 120, life: 1100, size: 3, gravity: -160 }); }
              if (z.type === "unlucky") { J.ring(z.x, z.y, z.r, { color: "#8a1a24", lw: 6, life: 560, r0: z.r * 1.4 }); J.burst(z.x, z.y, { n: 10, shape: "wisp", color: ["rgba(138,26,36,.4)", "rgba(20,14,20,.45)"], speed: 90, life: 1000, size: 7, gravity: 80 }); }
            }
          });
          return true;
        }
        if (ev.kind === "ult") { J.squash(u, 0.82, 1.2, 320); return true; }        // 乾坤挪移的演出交給 taiji 事件
        return false;
      case "talisman": {   // 符咒：出手噴金粉；貼上去的瞬間金色星芒、符紙碎片、墨點
        const a = A(ev.from, ev.to), t1 = (ev.dur || 300) / 1000;
        J.burst(ev.from.x + Math.cos(a) * 18, ev.from.y + Math.sin(a) * 18, { n: 5, shape: "dust", color: GOLD, ang: a, spread: 0.6, speed: 240, life: 300, size: 2.6 });
        J.at(t1, () => {
          J.star(ev.to.x, ev.to.y, 36, { color: "#f4d35e" });
          J.burst(ev.to.x, ev.to.y, { n: 7, shape: "shard", color: GOLD, ang: a, spread: 1.6, speed: 260, life: 520, size: 3.4, gravity: 260 });
          J.burst(ev.to.x, ev.to.y, { n: 4, shape: "dust", color: ["#1d1d1f"], speed: 140, life: 420, size: 3 });
          J.ring(ev.to.x, ev.to.y, 40, { color: "#d4a017", lw: 3, life: 300 });
          J.shake(0.08);
        });
        return false;
      }
      case "taiji": {      // 乾坤挪移：壓暗、黑白墨往陣心聚 → 陣成：白光、兩圈黑白的衝擊環、重震
        const r = ev.r || 160;
        J.dim(0.55, 1100, 300);
        J.burst(ev.x, ev.y, { n: 30, shape: "dust", color: ["#1d1d1f", "#fff"], toward: true, radius: r, speed: Math.max(400, r * 2.6), life: 380, size: 4 });
        J.at(0.34, () => {
          J.flashScreen("#fff", 260, 0.4); J.hitstop(90); J.shake(0.45);
          J.ring(ev.x, ev.y, r, { color: "#fff", lw: 10, life: 620, r0: r * 0.2 });
          J.ring(ev.x, ev.y, r * 0.62, { color: "#1d1d1f", lw: 6, life: 560, delay: 0.06 });
          J.ring(ev.x, ev.y, r * 1.15, { color: "#2f6fd6", lw: 3, life: 760, delay: 0.12 });
          for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; J.burst(ev.x + Math.cos(a) * r, ev.y + Math.sin(a) * r, { n: 2, shape: "dust", color: INK, ang: a + Math.PI / 2, spread: 0.4, speed: 260, life: 600, size: 3.5, delay: i * 0.02 }); }
        });
        return false;
      }
    }
    return false;
  };

  // ===================== 霍夫曼（黃銅、蒸氣、藍色） =====================
  const BRASS = ["#a8784e", "#d8b070", "#fff3c4"], STEAM = ["rgba(232,232,238,.65)", "rgba(200,200,210,.5)"], BLUE = ["#2f6fd6", "#8ac0ff", "#fff"];
  C.hoffman = (ev, J, B) => {
    const u = B.player;
    switch (ev.type) {
      case "cast":
        if (ev.skill === "wrench") {     // 扳手：掄起來砸下去，前方噴黃銅火花
          const a = ev.ang ?? u.facing ?? 0;
          J.squash(u, 0.86, 1.14, 120);
          J.at(0.1, () => { J.squash(u, 1.25, 0.8, 320); J.nudge(u, a, 12, { back: 0, pre: 10 }); });
          J.at(0.14, () => { const x = u.x + Math.cos(a) * 58, y = u.y + Math.sin(a) * 58; J.burst(x, y, { n: 10, shape: "spark", color: BRASS, ang: a, spread: 1.4, speed: 380, life: 320, size: 3 }); J.star(x, y, 30, { color: "#fff3c4" }); J.shake(0.1); });
          return true;
        }
        if (ev.skill === "gear") {       // 齒輪飛盤：甩出去的後座力
          const a = ev.ang ?? u.facing ?? 0;
          J.nudge(u, a + Math.PI, 8, { back: 0, pre: 10 }); J.squash(u, 1.15, 0.88, 260);
          J.burst(u.x + Math.cos(a) * 24, u.y + Math.sin(a) * 24, { n: 8, shape: "spark", color: BRASS, ang: a, spread: 0.7, speed: 360, life: 260, size: 2.8 });
          return true;
        }
        if (ev.skill === "jet") { J.squash(u, 1.25, 0.76, 140); return true; }
        if (ev.kind === "ult") {
          // 齒輪時鐘（battle-ui 的 drawGearClock）：外輪廓擴散時身體一鼓、指針停住的那一下「喀」
          J.burst(u.x, u.y, { n: 20, shape: "spark", color: BLUE, toward: true, radius: 140, speed: 480, life: 300, size: 3 });
          J.squash(u, 0.82, 1.2, 300);
          J.at(0.05, () => { J.squash(u, 1.25, 0.8, 420); J.ring(u.x, u.y, 90, { color: "#2fa8e8", lw: 6, life: 380 }); J.shake(0.15); });
          J.at(2.5, () => { if (!u.state?.suppressing && u.alive) { J.shake(0.18); J.star(u.x, u.y - 4, 34, { color: "#8ac0ff" }); } });
          return true;
        }
        return false;
      case "leap": {
        if (!isMe(B, ev.unit)) return false;
        const big = (ev.height || 0) >= 200, dur = ev.duration || 0.3;
        // 噴氣：腳下噴出蒸氣，沿路留下白煙；超光速制壓的躍起噴得更多
        J.burst(ev.from.x, ev.from.y + 16, { n: big ? 22 : 12, shape: "wisp", color: STEAM, speed: big ? 260 : 180, life: 800, size: big ? 9 : 7, ang: Math.PI / 2, spread: 2.4 });
        if (!big) for (let k = 1; k <= 4; k++) { const p = along(ev.from, ev.to, k / 5); J.burst(p.x, p.y + 10, { n: 2, shape: "wisp", color: STEAM, speed: 40, life: 700, size: 6, delay: (dur * k) / 5 }); }
        if (!big) J.at(dur, () => { J.squash(u, 1.3, 0.76, 380); J.burst(ev.to.x, ev.to.y + 16, { n: 8, shape: "wisp", color: STEAM, speed: 160, life: 600, size: 6 }); J.shake(0.08); });
        return false;
      }
      case "afterimage":   // 殘影：起點留一團小小的蒸氣、藍色火花；霍夫曼本人先快速閃動，再慢慢回到定位（制壓中連續移動時閃得少一點）
        if (u.state?.suppressing) J.jitter(u, { n: 2, step: 35, amp: 12, back: 200 });
        else J.jitter(u, { n: 6, step: 45, amp: 20, back: 620 });
        J.burst(ev.from.x, ev.from.y, { n: 3, shape: "wisp", color: STEAM, speed: 60, life: 500, size: 5 });
        J.burst(ev.from.x, ev.from.y, { n: 3, shape: "spark", color: BLUE, ang: A(ev.from, ev.to), spread: 0.8, speed: 300, life: 220, size: 2.4 });
        return false;
      case "suction":      // 吸入：藍色的氣流一波波往中心捲
        for (let i = 0; i < 4; i++) J.burst(ev.x, ev.y, { n: 14, shape: "spark", color: BLUE, toward: true, radius: ev.r, speed: Math.max(300, ev.r * 1.6), life: 420, size: 2.6, delay: i * 0.36 });
        return false;
      case "blueQuake": {  // 下砸：藍色閃光、停頓、重震、兩圈衝擊環、黃銅和藍色的碎片
        const r = ev.r || 200;
        J.hitstop(110); J.flashScreen("#8ac0ff", 260, 0.34); J.shake(0.75);
        J.squash(u, 1.5, 0.6, 600);
        J.ring(ev.x, ev.y, r, { color: "#2f6fd6", lw: 11, life: 560, r0: 20 });
        J.ring(ev.x, ev.y, r * 1.35, { color: "rgba(255,255,255,.95)", lw: 4, life: 760, delay: 0.07 });
        J.burst(ev.x, ev.y, { n: 30, shape: "shard", color: [...BRASS, ...BLUE], speed: 520, life: 760, size: 5, gravity: 600 });
        J.burst(ev.x, ev.y + 10, { n: 18, shape: "wisp", color: STEAM, speed: 300, life: 1000, size: 10 });
        return false;
      }
    }
    return false;
  };

  // ===================== 瑪莉卡（火焰、蛇腹劍） =====================
  C.marika = (ev, J, B) => {
    const u = B.player;
    switch (ev.type) {
      case "cast":
        if (ev.skill === "whip") { J.squash(u, 0.88, 1.12, 140); return true; }     // 揮之前先收一下（揮出去的手感交給 lash）
        if (ev.skill === "grab") { J.squash(u, 0.88, 1.12, 160); return true; }
        if (ev.skill === "ignite") {     // 燃起火焰：火從腳下竄上來、橘色閃一下
          J.squash(u, 0.8, 1.28, 420);
          for (let i = 0; i < 3; i++) J.at(i * 0.12, () => { for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; flames(J, u.x + Math.cos(a) * 34, u.y + Math.sin(a) * 26 + 10, { n: 3, speed: 120, smoke: k % 3 === 0 }); } });
          J.ring(u.x, u.y, 80, { color: "#e8781e", lw: 6, life: 480 });
          J.flashScreen("#ff8a3a", 200, 0.16); J.shake(0.12);
          return true;
        }
        if (ev.kind === "ult") { J.dim(0.45, 1100, 400); J.burst(u.x, u.y, { n: 22, shape: "spark", color: FIRE, toward: true, radius: 140, speed: 480, life: 320, size: 3 }); return true; }
        return false;
      case "lash": {       // 蛇腹劍：每一下揮出去都撲一下；刀刃尾端火花（有火＝往上竄的火焰）
        const n = ev.hits || 1, half = ev.half || 0.8, R0 = ev.radius || 120;
        for (let i = 0; i < n; i++) J.at(i * 0.26, () => {
          if (!ev.circle) { J.nudge(u, ev.ang, 9, { back: 3, pre: 30 }); J.squash(u, 1.16, 0.88, 240); }
          const sweep = i % 2 ? -1 : 1;
          for (let k = 0; k < 5; k++) {
            const a = ev.ang - half * sweep + ((2 * half * sweep) * k) / 4, x = (ev.circle ? ev.circle.x : ev.x) + Math.cos(a) * R0 * (ev.circle ? 0.6 : 0.88), y = (ev.circle ? ev.circle.y : ev.y) + Math.sin(a) * R0 * (ev.circle ? 0.6 : 0.88);
            if (ev.fire) flames(J, x, y, { n: 3, speed: 160, ang: a, spread: 0.9, delay: k * 0.025, smoke: k === 2 });
            else J.burst(x, y, { n: 2, shape: "spark", color: ["#fff", "#c9cdd6"], ang: a, spread: 0.6, speed: 280, life: 220, size: 2.4, delay: k * 0.025 });
          }
          J.shake(ev.circle ? 0.2 : 0.1);
        });
        return false;
      }
      case "grab": {       // 抓取：劍刃伸到底的那一下爆出星芒，接著把人扯回來
        const a = A(ev.from, ev.to);
        J.nudge(u, a, 8, { back: 3, pre: 30 });
        J.at(0.26, () => { J.star(ev.to.x, ev.to.y, 40, { color: ev.fire ? "#ffd27a" : "#fff" }); if (ev.fire) flames(J, ev.to.x, ev.to.y, { n: 8 }); else J.burst(ev.to.x, ev.to.y, { n: 6, shape: "spark", color: ["#fff", "#c9cdd6"], speed: 300, life: 260, size: 2.6 }); J.shake(0.12); });
        J.at(0.42, () => { J.nudge(u, a + Math.PI, 12, { back: 0, pre: 10 }); J.squash(u, 1.18, 0.86, 260); });
        return false;
      }
      case "mkBlaze": {    // 薩拉曼達：躍起時劍上的火拖出尾巴 → 落下砸中：橘色閃光、停頓、重震、火柱
        const air = ev.air || 0.8, tx = ev.tx, ty = ev.ty, sp = ev.splash || 90;
        for (let i = 1; i <= 4; i++) J.at((air * i) / 5, () => flames(J, ev.ux, ev.uy - 30 - i * 10, { n: 4, speed: 120, smoke: false }));
        J.at(air, () => {
          J.hitstop(110); J.flashScreen("#ff8a3a", 280, 0.38); J.shake(0.7);
          J.ring(tx, ty, sp * 1.2, { color: "#e8781e", lw: 10, life: 560, r0: 10 });
          J.ring(tx, ty, sp * 1.7, { color: "rgba(255,243,196,.95)", lw: 4, life: 760, delay: 0.08 });
          flames(J, tx, ty, { n: 34, speed: 360, life: 800, size: 4.5 });
          for (let k = 0; k < 3; k++) J.at(0.12 + k * 0.12, () => flames(J, tx + (Math.random() - 0.5) * sp, ty + (Math.random() - 0.5) * sp * 0.6, { n: 10, speed: 200 }));
          J.burst(tx, ty, { n: 10, shape: "shard", color: ["#3a2a1a", "#7a3a1a"], speed: 420, life: 600, size: 4, gravity: 600 });
        });
        return false;
      }
    }
    return false;
  };

  R.JuiceChars = C;
})();
