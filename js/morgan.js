/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/morgan.js": "20261228081548" });
// #WL35471 狂野之地：傑德・「獠牙」・摩根的 Boss 戰（使用者 12/26 設計；數值、垃圾話在 js/data/wildland.js 的 morgan）
//   適格體質的狼形獸人神槍手。左輪很準、行動點多、很靈活，會移動閃開技能
//   遠距離：6 發子彈，換彈時亮出這一輪的子彈（隨機的牙彈／一般子彈）
//     一般子彈：速度快、傷害高、沒有預告（拔槍很快）　牙彈：大量、比較慢的鐵丸彈幕（花樣很多）
//     用狼爪的力氣丟炸藥，再開槍引爆；丟狼煙（煙霧彈）藏起身形——在煙裡很難打中他、移動距離變長
//   近身：拿出短刀——作勢攻擊（可能真的砍、也可能是假動作）、摩爪（強化下一次攻擊）、撲擊、交替抓擊和揮砍步步進逼；
//     突然後撤：要嘛撲過來，要嘛直接拔槍轉回遠距離
//   第二階段（生命 50%）：用槍點燃雪茄抽一口（回 15%）、行動點 +2、拿出第二把槍（子彈更多、炸藥更多）
//   打贏：他不會被逮捕，放話後交出斷牙項鍊逃走（js/worlds/wl35471.js）
//   畫法照使用者的設計圖（shots/ref-sj/morgan.png）：方塊上寫「獠」、狼耳、黑色平頂帽＋紅帽帶、往左伸出的狼尾巴、紅底綠斑的圍巾、灰色短刀；斷掉的犬齒掛在脖子上
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = R.Data?.get("wildland");
  if (!D || !D.morgan?.boss) return;
  const M = D.morgan, B0 = M.boss;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const alive = (b, u) => u.alive && !b.dead && b.phase !== "over";

  // ===== 垃圾話 =====
  function taunt(b, u, key) {
    const T = M.taunts?.[key];
    if (!T?.lines?.length || Math.random() > (T.chance ?? 1)) return;
    const last = (u.state.tauntAt = u.state.tauntAt || {}), now = performance.now();
    if (key !== "cigar" && key !== "twoGuns" && key !== "start" && now - (last[key] || -1e9) < (M.tauntGap ?? 3.5) * 1000) return;   // 同一個時機不連續洗版
    last[key] = now;
    const line = pick(T.lines);
    u.state.talk = { text: line, until: performance.now() + 2600 };
    b.say(`傑德：「${line}」`);
  }

  // ===== 小工具 =====
  const smokes = (b) => (b._wlSmoke = b._wlSmoke || []);
  const inSmoke = (b, u) => smokes(b).some((s) => dist(s.x, s.y, u.x, u.y) < s.r);
  const rollMag = () => Array.from({ length: B0.mag }, () => (Math.random() < B0.fangChance ? "f" : "n"));
  const fx = (b) => (b._wlFx = b._wlFx || []);
  function clampPt(b, x, y, m = 50) { const A = b.cfg.arena; return { x: Math.max(m, Math.min(A.w - m, x)), y: Math.max(m, Math.min(A.h - m, y)) }; }
  function moveTo(b, u, pt) {
    const from = { x: u.x, y: u.y }, to = b.travel(u, from, clampPt(b, pt.x, pt.y), "dash");
    if (dist(to.x, to.y, from.x, from.y) < 10 || b.blocked(u, to.x, to.y)) return false;
    u.x = to.x; u.y = to.y; if (!u.helper) b.spendMv?.(u, dist(to.x, to.y, from.x, from.y));       // 新規則：移動扣移動條 u.facing = Math.atan2(to.y - from.y, to.x - from.x);
    b.emit({ type: "leap", unit: u, from, to, duration: 0.18 }); b.emit({ type: "move", unit: u });
    return true;
  }
  const mult = (u) => { const m = u.state.sharp || 1; u.state.sharp = 0; return m; };

  // ===== 遠距離 =====
  async function shootNormal(b, u, t) {
    u.state.mag.shift(); u.ap -= B0.bullet.ap;
    const guns = u.state.p2 ? 2 : 1, hp0 = b.player.hp;
    u.state.flash = performance.now();
    for (let g = 0; g < guns && alive(b, u); g++) {
      // 很準：瞄準你的位置，第二把槍稍微往你移動的方向預判
      const lead = g ? rnd(-0.12, 0.12) : 0, ang = Math.atan2(t.y - u.y, t.x - u.x) + lead;
      u.facing = ang;
      b.spawnBullet(u, u.x + Math.cos(ang) * 30, u.y + Math.sin(ang) * 30, ang, { speed: B0.bullet.speed, r: B0.bullet.r, base: B0.bullet.base, color: "#f4c040", kind: "wlBullet" });
      b.emit({ type: "sfx", sound: "sounds/pirate-gun.mp3" });
      await b.wait(0.18);
    }
    b.say(`傑德拔槍——砰！`);
    await b.wait(0.45);
    if (b.player.hp < hp0) taunt(b, u, "hit");
  }
  async function shootFang(b, u, t) {
    u.state.mag.shift(); u.ap -= B0.fang.ap;
    const F = B0.fang, base = Math.atan2(t.y - u.y, t.x - u.x), shot = (ang, sp = F.speed) => b.spawnBullet(u, u.x, u.y, ang, { speed: sp, r: F.r, base: F.base, color: "#e8e0c8", kind: "wlFang" });
    const pat = pick(["ring", "spiral", "waves", "cross"]);
    b.say(`傑德射出牙彈——鐵丸散開了（${({ ring: "缺口的環", spiral: "漩渦", waves: "三波扇形", cross: "交錯的十字" })[pat]}）`);
    b.emit({ type: "sfx", sound: "sounds/pirate-gun.mp3" }); u.state.flash = performance.now();
    const k = u.state.p2 ? 1.5 : 1, n = Math.round(F.n * k);
    if (pat === "ring") {
      const gap = base + rnd(-0.6, 0.6);         // 缺口不一定在你正前方
      for (let i = 0; i < n; i++) { const a = base + (i / n) * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(a - gap), Math.cos(a - gap))) < 0.42) continue; shot(a); }
      if (u.state.p2) { await b.wait(0.4); for (let i = 0; i < n; i++) shot(base + ((i + 0.5) / n) * Math.PI * 2, F.speed * 0.8); }
    } else if (pat === "spiral") {
      const arms = u.state.p2 ? 4 : 3;
      for (let s = 0; s < 10 && alive(b, u); s++) { for (let a = 0; a < arms; a++) shot(base + s * 0.28 + (a / arms) * Math.PI * 2); await b.wait(0.09); }
    } else if (pat === "waves") {
      for (let w = 0; w < 3 && alive(b, u); w++) { const m = 7 + (w % 2); for (let i = 0; i < m; i++) shot(base + (i - (m - 1) / 2) * 0.13, F.speed * (1 + w * 0.15)); await b.wait(0.28); }
    } else {
      for (let w = 0; w < (u.state.p2 ? 3 : 2) && alive(b, u); w++) { const o = w % 2 ? Math.PI / 4 : 0; for (let a = 0; a < 4; a++) for (let j = 0; j < 4; j++) shot(base + o + (a * Math.PI) / 2 + (j - 1.5) * 0.06, F.speed * (0.8 + j * 0.12)); await b.wait(0.35); }
    }
    await b.wait(0.35);
  }
  async function reload(b, u) {
    u.ap -= B0.reload.ap;
    u.state.mag = rollMag();
    const f = u.state.mag.filter((x) => x === "f").length;
    b.say(`傑德換彈：牙彈 ${f} 發、一般子彈 ${B0.mag - f} 發（頭上看得到順序）`);
    u.state.reloadAt = performance.now();
    taunt(b, u, "reload");
    await b.wait(0.45);
  }
  async function throwDynamite(b, u, t) {
    u.ap -= B0.dynamite.ap; u.state.dynCd = B0.dynamite.cd;
    const n = Math.min(u.state.p2 ? 2 : 1, B0.dynamite.max - u.state.dyn.length);
    taunt(b, u, "dynamite");
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, r = i ? rnd(80, 160) : rnd(0, 50);
      const land = b.throwLand({ x: u.x, y: u.y }, clampPt(b, t.x + Math.cos(a) * r, t.y + Math.sin(a) * r));
      u.state.dyn.push({ x: land.x, y: land.y, fx: u.x, fy: u.y, t0: performance.now(), round: b.round });
    }
    b.say(`傑德用狼爪的力氣甩出${n > 1 ? "兩根" : "一根"}炸藥——落在地上，引信沒點……`);
    await b.wait(0.5);
  }
  async function detonate(b, u) {
    u.state.mag.shift(); u.ap -= 1;
    const list = u.state.dyn.splice(0), D0 = B0.dynamite;
    taunt(b, u, "boom");
    b.say(`傑德朝地上的炸藥開槍——`);
    u.state.flash = performance.now();
    for (const d of list) fx(b).push({ k: "tracer", x1: u.x, y1: u.y, x2: d.x, y2: d.y, t: performance.now() });
    b.emit({ type: "sfx", sound: "sounds/pirate-gun.mp3" });
    const once = { hit: false };
    await Promise.all(list.map((d) => b.telegraph(u, { shape: "circle", x: d.x, y: d.y, radius: D0.radius, reaction: D0.reaction, vis: "quake" }, { base: D0.base, sound: "sounds/explosion.mp3", label: "傑德引爆的炸藥", quiet: true, once })));
  }
  async function throwSmoke(b, u) {
    u.ap -= B0.smoke.ap; u.state.smokeCd = B0.smoke.cd;
    smokes(b).push({ x: u.x, y: u.y, r: B0.smoke.radius, until: b.round + B0.smoke.rounds, t0: performance.now() });
    b.say("傑德丟出狼煙——灰色的煙霧把他吞了進去（煙裡很難打中他）");
    taunt(b, u, "smoke");
    u.state.speedBoost = B0.smoke.speed;
    await b.wait(0.4);
  }
  // 新規則（使用者 12/27）：移動不花行動點、扣移動條；移動條不夠就只能放棄這一步（花 1 點，免得一直原地打轉）
  const moveAp = (b, u) => { if (!b.barOn || b.mvLeft(u) < 20) u.ap -= 1; };
  async function reposition(b, u, t, keep = 380) {
    moveAp(b, u);
    const a = Math.atan2(u.y - t.y, u.x - t.x) + rnd(-1.1, 1.1) * (Math.random() < 0.5 ? 1 : -1);
    const mv = b.moveRadius(u), want = { x: t.x + Math.cos(a) * keep, y: t.y + Math.sin(a) * keep };
    const d = dist(u.x, u.y, want.x, want.y), k = Math.min(1, mv / (d || 1));
    moveTo(b, u, { x: u.x + (want.x - u.x) * k, y: u.y + (want.y - u.y) * k });
    await b.wait(0.2);
  }

  // ===== 近身 =====
  async function feint(b, u, t) {
    const K = B0.knife.feint; u.ap -= K.ap;
    const ang = Math.atan2(t.y - u.y, t.x - u.x), real = Math.random() < K.real;
    const th = { shape: "sector", x: u.x, y: u.y, ang, radius: K.radius, half: (K.half * Math.PI) / 180, reaction: K.reaction };
    b.say("傑德壓低身子，短刀往後一拉——");
    if (!real) {
      // 假動作：在打下來之前收手
      setTimeout(() => { th.cancelled = true; b.threats = b.threats.filter((x) => x !== th); b.emit({ type: "threatCancel", threat: th }); }, K.reaction * rnd(0.45, 0.75) * 1000);
    }
    const res = await b.telegraph(u, th, { base: K.base, mult: real ? mult(u) : 1, label: "傑德的短刀", quiet: true });
    if (real || res !== false) return;
    b.emit({ type: "buff", unit: u, text: "假動作", color: "#a83a2a" });
    taunt(b, u, "feint");
    if (Math.random() < 0.5) {
      u.state.sharp = B0.knife.sharpen; b.say("傑德收回短刀，用爪子在刀背上磨了兩下——下一擊會更重");
      b.emit({ type: "buff", unit: u, text: "摩爪", color: "#a83a2a" }); taunt(b, u, "sharpen");
    } else {
      b.say("——收手只是為了換個角度！");
      const a2 = Math.atan2(t.y - u.y, t.x - u.x);
      await b.telegraph(u, { shape: "sector", x: u.x, y: u.y, ang: a2, radius: K.radius - 20, half: (K.half * Math.PI) / 180, reaction: K.fast }, { base: K.base, mult: mult(u), label: "傑德的短刀", quiet: true });
    }
  }
  async function combo(b, u, t) {
    const C = B0.knife;
    b.say("傑德步步進逼——抓、砍、抓！");
    for (let i = 0; i < 3 && u.ap >= 1 && alive(b, u); i++) {
      const a = Math.atan2(t.y - u.y, t.x - u.x), d = dist(u.x, u.y, t.x, t.y);
      if (d > 90) moveTo(b, u, { x: u.x + Math.cos(a) * Math.min(70, d - 80), y: u.y + Math.sin(a) * Math.min(70, d - 80) });
      const a2 = Math.atan2(t.y - u.y, t.x - u.x);
      u.ap -= 1;
      if (i % 2 === 0) await b.telegraph(u, { shape: "sector", x: u.x, y: u.y, ang: a2, radius: C.claw.radius, half: (C.claw.half * Math.PI) / 180, reaction: C.claw.reaction }, { base: C.claw.base, mult: mult(u), label: "傑德的狼爪", quiet: true, sound: "sounds/wolf-bite.mp3" });
      else await b.telegraph(u, { shape: "rect", x: u.x, y: u.y, ang: a2, length: C.slash.length, width: C.slash.width, reaction: C.slash.reaction, vis: "slash" }, { base: C.slash.base, mult: mult(u), label: "傑德的短刀", quiet: true });
    }
  }
  async function pounce(b, u, t, label = "撲擊") {
    const P = B0.knife.pounce;
    await b.enemyLunge(u, t, { ap: P.ap, length: P.length, width: P.width, base: Math.round(P.base * mult(u)), reaction: P.reaction, sound: "sounds/wolf-pounce.mp3" }, label, true);
  }
  async function backstep(b, u, t) {
    moveAp(b, u);
    const a = Math.atan2(u.y - t.y, u.x - t.x);
    moveTo(b, u, { x: u.x + Math.cos(a) * B0.knife.back, y: u.y + Math.sin(a) * B0.knife.back });
    b.say("傑德突然往後一跳——");
    taunt(b, u, "backstep");
    await b.wait(0.3);
    if (u.ap >= 2 && Math.random() < 0.5) return pounce(b, u, t, "撲過來");
    // 直接拔槍：轉回遠距離
    u.state.mode = "gun"; b.emit({ type: "buff", unit: u, text: "拔槍", color: "#a83a2a" }); taunt(b, u, "gun");
    if (u.ap >= 1 && u.state.mag.length && u.state.mag[0] === "n") await shootNormal(b, u, t);
    else if (u.ap >= 1 && !u.state.mag.length) await reload(b, u);
  }

  // ===== 第二階段 =====
  async function phase2(b, u) {
    // 使用者 12/27：轉階段不用大招橫幅、不描述動作——只有他自己說的話（畫面上的雪茄、雙槍照畫）
    u.state.p2 = true;
    u.state.cigar = performance.now();
    taunt(b, u, "cigar");
    await b.wait(0.9);
    b.heal(u, Math.round(u.maxHp * B0.phase2.heal), "（雪茄）");
    u.maxAp = (u.maxAp || u.def.ap) + B0.phase2.ap; u.ap += B0.phase2.ap;
    await b.wait(0.4);
    taunt(b, u, "twoGuns");
    await b.wait(0.5);
  }

  R.AI = R.AI || {};
  R.AI.wlMorgan = {
    init(b, u) {
      Object.assign(u.state, { mag: rollMag(), mode: "gun", dyn: [], dynCd: 1, smokeCd: 1, lastHurt: 0, started: false });
      // 完美閃避的垃圾話
      const gp = b.grantPerfect.bind(b);
      b.grantPerfect = (p) => { const r = gp(p); if (r && u.alive) taunt(b, u, "perfect"); return r; };
    },
    onHurt(b, u) { u.state.lastHurt = b.round; u.state.hurtAt = performance.now(); },
    async takeTurn(b, u) {
      if (!u.state.started) { u.state.started = true; u.state.lastHurt = b.round; taunt(b, u, "start"); await b.wait(0.4); }
      // 煙散掉
      b._wlSmoke = smokes(b).filter((s) => s.until > b.round);
      u.state.speedBoost = inSmoke(b, u) ? B0.smoke.speed : 1;
      if (u.state.dynCd > 0) u.state.dynCd--; if (u.state.smokeCd > 0) u.state.smokeCd--;
      if (!u.state.p2 && u.hp <= u.maxHp * B0.phase2.at) await phase2(b, u);
      if (u.hp < u.maxHp * 0.25 && !u.state.lowSaid) { u.state.lowSaid = true; taunt(b, u, "low"); }
      if (b.player.hp < b.player.maxHp * 0.3 && !u.state.pLowSaid) { u.state.pLowSaid = true; taunt(b, u, "playerLow"); }
      if (b.round - (u.state.lastHurt || 0) >= 2 && !u.state.missSaid) { u.state.missSaid = true; taunt(b, u, "miss"); }
      let guard = 0;
      while (u.ap > 0 && alive(b, u) && guard++ < 14) {
        const t = b.aggroTarget(u) || b.player, d = dist(u.x, u.y, t.x, t.y), S = u.state;
        if (S.mode === "gun") {
          if (d < 200 && Math.random() < 0.5) { S.mode = "knife"; b.say("傑德抽出短刀"); b.emit({ type: "buff", unit: u, text: "短刀", color: "#a83a2a" }); taunt(b, u, "knife"); await b.wait(0.25); continue; }
          if (d < 200) { await reposition(b, u, t, 360); continue; }
          if (!S.mag.length) { await reload(b, u); continue; }
          if (!S.smokeCd && b.round >= 2 && !inSmoke(b, u) && Math.random() < 0.45) { await throwSmoke(b, u); continue; }
          if (S.dyn.length && (S.dyn.some((d) => d.round < b.round) ? Math.random() < 0.6 : Math.random() < 0.2)) { await detonate(b, u); continue; }       // 剛丟的炸藥通常等下一回合才打
          if (!S.dynCd && S.dyn.length < B0.dynamite.max && Math.random() < 0.45) { await throwDynamite(b, u, t); continue; }
          if (Math.random() < 0.18) { await reposition(b, u, t); continue; }
          if (S.mag[0] === "f") { if (u.ap >= B0.fang.ap) { await shootFang(b, u, t); continue; } await reposition(b, u, t); continue; }
          await shootNormal(b, u, t); continue;
        }
        // 短刀
        if (d > 260) { if (u.ap >= 2) { await pounce(b, u, t); continue; } moveAp(b, u); moveTo(b, u, { x: u.x + ((t.x - u.x) / d) * Math.min(b.moveRadius(u), d - 90), y: u.y + ((t.y - u.y) / d) * Math.min(b.moveRadius(u), d - 90) }); await b.wait(0.2); continue; }
        const r = Math.random();
        if (r < 0.35 && u.ap >= 2) { await feint(b, u, t); continue; }
        if (r < 0.75) { await combo(b, u, t); continue; }
        await backstep(b, u, t);
      }
      u.ap = 0;
    },
  };

  // ===== 獠牙的承諾（使用者 12/27）=====
  //   打贏傑德之後偷偷拿到（adv.fangPromise；玩家不知道）。之後的 Boss 戰：生命低於 25% 再被打到 → 他丟狼煙擋下這一下、變成這場戰鬥的助戰
  //   助戰：生命比較少；掉到 1% 就鎖血撤退；期間一直用第二階段的招式（雙槍、牙彈、炸藥）打 Boss
  const PR = M.promise || {};
  const youTxt = () => (R.Net?.peers?.length ? "你們" : "你");
  function allySay(b, u, line) { if (!line) return; line = line.replace("{you}", youTxt()); u.state.talk = { text: line, until: performance.now() + 3200 }; b.say(`傑德：「${line}」`); }
  R.FangPromise = {
    has() { return !!R.Adventure?.get?.()?.fangPromise; },
    absorb(b, p, amount, src) {
      if (b._fangUsed || amount <= 0 || !this.has() || b.phase === "over") return amount;
      if (b.units.some((e) => e.team === "enemy" && e.kind === "wlMorgan")) return amount;      // 打的就是他本人
      if (!b.units.some((e) => e.team === "enemy" && e.alive && b.isBossUnit(e))) return amount;       // 只有 Boss 戰
      if (p.hp >= p.maxHp * (PR.low ?? 0.25)) return amount;
      b._fangUsed = true;
      // 狼煙罩住你：這一下沒打到
      smokes(b).push({ x: p.x, y: p.y, r: B0.smoke.radius, until: b.round + (PR.smokeRounds ?? 2), t0: performance.now() });
      b.emit({ type: "miss", x: p.x, y: p.y, text: "狼煙" }); b.emit({ type: "sfx", sound: "sounds/robot-move.mp3" });
      b.say("一團灰色的狼煙罩住了你——那一下沒有打中");
      setTimeout(() => join(b, p), 260);
      return 0;
    },
  };
  function join(b, p) {
    if (b.phase === "over" || b.dead) return;
    const E = R.CONFIG.enemies.wlMorgan, foe = b.mainEnemies().find((e) => b.isBossUnit(e)) || b.mainEnemies()[0];
    const a = foe ? Math.atan2(p.y - foe.y, p.x - foe.x) + (Math.random() < 0.5 ? 0.9 : -0.9) : Math.PI / 2;
    let pt = clampPt(b, p.x + Math.cos(a) * 90, p.y + Math.sin(a) * 90, 60);
    const def = { ...E, ai: "wlMorganAlly", bigBar: false, boss: false, passive: null, bxSkills: null,
      hp: Math.max(60, Math.round(p.maxHp * (PR.hp ?? 0.6))), atk: Math.max(1, Math.round(p.atk * (PR.atk ?? 0.9))), df: Math.max(0, Math.round(p.df * (PR.df ?? 0.8))), ap: B0.ap + B0.phase2.ap };
    const u = b.spawnSpecial("player", "wlMorgan", def, pt.x, pt.y, { helper: true, ownArt: true, name: M.name });
    if (b.blocked?.(u, u.x, u.y)) { const f = b.randomFreeSpot?.(u.r, 20); if (f) { u.x = f.x; u.y = f.y; } }
    Object.assign(u.state, { mag: rollMag(), mode: "gun", dyn: [], dynCd: 0, p2: true, cigar: performance.now() });
    b.joinOrder(u, b.player);
    b.emit({ type: "leap", unit: u, from: { x: p.x, y: p.y }, to: { x: u.x, y: u.y }, duration: 0.25 });
    b.emit({ type: "buff", unit: u, text: "助戰", color: "#a83a2a" });
    allySay(b, u, PR.join);
    b.emit();
  }
  function retreat(b, u) {
    if (u.state.gone) return; u.state.gone = true;
    allySay(b, u, PR.retreat);
    smokes(b).push({ x: u.x, y: u.y, r: B0.smoke.radius * 0.8, until: b.round + 1, t0: performance.now() });
    setTimeout(() => {
      u.keepAlive = false; u.hp = 0; u.state.dyn = [];
      b.units = b.units.filter((x) => x !== u);
      b.say(`${M.name} 消失在狼煙裡`);
      b.emit();
    }, 900);
  }
  // 助戰的招式（第二階段：雙槍、牙彈、炸藥）——打的是敵人，用曳光＋直接傷害（不用敵人的彈幕／預告，才不會打到你）
  const foesOf = (b) => b.mainEnemies().filter((e) => e.alive && !e.part);
  const tracer = (b, u, t) => fx(b).push({ k: "tracer", x1: u.x, y1: u.y, x2: t.x + rnd(-10, 10), y2: t.y + rnd(-10, 10), t: performance.now() });
  async function aShoot(b, u, t) {
    u.state.mag.shift(); u.ap -= B0.bullet.ap; u.state.flash = performance.now();
    for (let g = 0; g < 2 && t.alive && u.alive; g++) { u.facing = Math.atan2(t.y - u.y, t.x - u.x); tracer(b, u, t); b.emit({ type: "sfx", sound: "sounds/pirate-gun.mp3" }); b.damage(u, t, PR.base?.bullet ?? B0.bullet.base); await b.wait(0.18); }
    await b.wait(0.3);
  }
  async function aFang(b, u, t) {
    u.state.mag.shift(); u.ap -= B0.fang.ap; u.state.flash = performance.now();
    b.emit({ type: "sfx", sound: "sounds/pirate-gun.mp3" });
    const n = Math.max(4, Math.round(B0.fang.n * 0.4));
    for (let i = 0; i < n && u.alive; i++) {
      const near = foesOf(b).filter((e) => dist(e.x, e.y, t.x, t.y) < 260); const e = near.length ? pick(near) : t;
      if (!e?.alive) break; tracer(b, u, e); b.damage(u, e, PR.base?.fang ?? B0.fang.base); await b.wait(0.07);
    }
    await b.wait(0.3);
  }
  async function aReload(b, u) { u.ap -= B0.reload.ap; u.state.mag = rollMag(); u.state.reloadAt = performance.now(); await b.wait(0.4); }
  async function aThrow(b, u, t) {
    u.ap -= B0.dynamite.ap; u.state.dynCd = B0.dynamite.cd;
    for (let i = 0; i < 2 && u.state.dyn.length < B0.dynamite.max; i++) {
      const a = Math.random() * Math.PI * 2, r = i ? rnd(60, 120) : rnd(0, 40), land = clampPt(b, t.x + Math.cos(a) * r, t.y + Math.sin(a) * r);
      u.state.dyn.push({ x: land.x, y: land.y, fx: u.x, fy: u.y, t0: performance.now(), round: b.round });
    }
    await b.wait(0.5);
  }
  async function aBoom(b, u) {
    if (u.state.mag.length) u.state.mag.shift(); u.ap -= 1; u.state.flash = performance.now();
    const list = u.state.dyn.splice(0), D0 = B0.dynamite;
    for (const d of list) fx(b).push({ k: "tracer", x1: u.x, y1: u.y, x2: d.x, y2: d.y, t: performance.now() });
    b.emit({ type: "sfx", sound: "sounds/pirate-gun.mp3" }); await b.wait(0.15);
    b.emit({ type: "sfx", sound: "sounds/explosion.mp3" });
    for (const d of list) { b.emit({ type: "explode", x: d.x, y: d.y, radius: D0.radius }); for (const e of foesOf(b)) if (dist(e.x, e.y, d.x, d.y) < D0.radius + e.r) b.damage(u, e, PR.base?.dynamite ?? D0.base); }
    await b.wait(0.35);
  }
  R.AI = R.AI || {};
  R.AI.wlMorganAlly = {
    takeTurn() {},
    // 掉到 1% 就鎖血撤退
    redirect(b, u, amount) {
      const floor = Math.max(1, Math.ceil(u.maxHp * (PR.lock ?? 0.01)));
      if (u.hp - amount > floor) return amount;
      if (!u.state.leaving) { u.state.leaving = true; setTimeout(() => retreat(b, u), 350); }
      return Math.max(0, u.hp - floor);
    },
    async allyTurn(b, u) {
      if (u.state.leaving) return;
      b._wlSmoke = smokes(b).filter((s) => s.until > b.round);
      if (u.state.dynCd > 0) u.state.dynCd--;
      let guard = 0;
      while (u.ap > 0 && u.alive && !u.state.leaving && !b.dead && b.phase !== "over" && guard++ < 12) {
        const foes = foesOf(b); if (!foes.length) break;
        const t = foes.find((e) => b.isBossUnit(e)) || foes.sort((p, q) => dist(u.x, u.y, p.x, p.y) - dist(u.x, u.y, q.x, q.y))[0], d = dist(u.x, u.y, t.x, t.y), S = u.state;
        if (!S.mag.length) { await aReload(b, u); continue; }
        if (d < 200 || d > 600) { await reposition(b, u, t, 360); continue; }
        if (S.dyn.length && S.dyn.some((x) => x.round < b.round)) { await aBoom(b, u); continue; }
        if (!S.dynCd && S.dyn.length < B0.dynamite.max && u.ap >= B0.dynamite.ap && Math.random() < 0.35) { await aThrow(b, u, t); continue; }
        if (S.mag[0] === "f") { if (u.ap >= B0.fang.ap) { await aFang(b, u, t); continue; } break; }
        if (u.ap >= B0.bullet.ap) { await aShoot(b, u, t); continue; }
        break;
      }
      u.ap = 0;
    },
  };

  // ===== 敵人、戰鬥房間 =====
  if (R.CONFIG) {
    const E = R.CONFIG.enemies;
    E.wlMorgan = {
      name: M.name, ai: "wlMorgan", bigBar: true, bulletKind: "wlBullet",
      bxSkills: [
        ["一般子彈", `行動點 ${B0.bullet.ap}・傷害 ${B0.bullet.base}・很快、沒有預告`],
        ["牙彈", `行動點 ${B0.fang.ap}・鐵丸 ${B0.fang.n} 顆、每顆 ${B0.fang.base}・環、漩渦、扇形、十字`],
        ["換彈", `行動點 ${B0.reload.ap}・六發，亮出牙彈和一般子彈的順序`],
        ["炸藥", `丟在地上再開槍引爆・範圍 ${B0.dynamite.radius}・傷害 ${B0.dynamite.base}`],
        ["狼煙", `範圍 ${B0.smoke.radius}・${B0.smoke.rounds} 回合・在煙裡很難打中、跑得更遠`],
        ["側身閃避", `${Math.round(B0.dodge * 100)}%（狼煙裡 ${Math.round(B0.dodgeSmoke * 100)}%）`],
        ["短刀：作勢攻擊", `傷害 ${B0.knife.feint.base}・可能是假動作`],
        ["摩爪", `下一擊 ×${B0.knife.sharpen}`],
        ["抓擊／揮砍", `傷害 ${B0.knife.claw.base}／${B0.knife.slash.base}・交替步步進逼`],
        ["撲擊", `傷害 ${B0.knife.pounce.base}`],
        ["雪茄（第二階段）", `回復 ${Math.round(B0.phase2.heal * 100)}%・行動點 +${B0.phase2.ap}・雙槍`],
      ], color: M.color, hp: B0.hp, atk: B0.atk, df: B0.df, spd: B0.spd, ap: B0.ap, moveCost: 1, r: B0.r, sounds: { move: "sounds/wolf-move.mp3" },
      // 會移動閃開技能；在狼煙裡更難打中
      passive: {
        evade(b, u) {
          if (!u.alive || b.phase === "over" || u.state.cigar && performance.now() - u.state.cigar < 1500) return 0;
          const ch = inSmoke(b, u) ? B0.dodgeSmoke : B0.dodge;
          if (Math.random() >= ch) return 0;
          const p = b.player, a = Math.atan2(u.y - p.y, u.x - p.x) + (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2;
          moveTo(b, u, { x: u.x + Math.cos(a) * B0.dodgeStep, y: u.y + Math.sin(a) * B0.dodgeStep });
          taunt(b, u, "dodge");
          return 1;
        },
        evadeText: "一個側身閃開了",
        evadeLabel: "閃開",
      },
    };
    const room = R.CONFIG.rooms.wildland;
    if (room) {
      room.variants.o_morgan = {
        bgm: "sounds/boss-morgan.mp3", name: M.name, desc: `通緝：${M.name}`, xp: 2400, gold: [0, 0], playerStart: { x: 640, y: 600 },
        wave: [{ kind: "wlMorgan", x: 640, y: 170 }], outlaw: "morgan",
        help: "<b>傑德・「獠牙」・摩根</b>：<br>・<b>左輪</b>：六發子彈，換彈時頭上會亮出這一輪的順序——黃色＝一般子彈（快、痛、沒有預告），白色牙齒＝牙彈（大量比較慢的鐵丸彈幕）<br>・<b>炸藥</b>：先丟在地上，再開槍引爆——離開地上的炸藥<br>・<b>狼煙</b>：在煙裡很難打中他，他也跑得更遠<br>・<b>短刀</b>：作勢攻擊可能是假動作（別太早閃）；摩爪後的下一擊更重；突然後撤＝撲過來或拔槍<br>・<b>第二階段</b>：點雪茄回血、行動點 +2、雙槍",
        drawRoom(ctx, now, B) { drawExtras(ctx, now, B, B.units.find((x) => x.kind === "wlMorgan")); },
      };
    }
    // 地上的炸藥、狼煙、曳光（傑德的房間，或助戰時在別的房間）
    function drawExtras(ctx, now, B, u) {
        {
          for (const d of u?.state?.dyn || []) {
            const k = Math.max(0, Math.min(1, (now - d.t0) / 450)), x = d.fx + (d.x - d.fx) * k, y = d.fy + (d.y - d.fy) * k - Math.sin(k * Math.PI) * 120;
            ctx.save(); ctx.translate(x, y); ctx.rotate(k < 1 ? now / 80 : 0.5);
            ctx.fillStyle = "#c8281e"; ctx.fillRect(-14, -5, 28, 10); ctx.strokeStyle = "#5a0a0a"; ctx.lineWidth = 2; ctx.strokeRect(-14, -5, 28, 10);
            ctx.strokeStyle = "#3a2a1a"; ctx.beginPath(); ctx.moveTo(14, 0); ctx.quadraticCurveTo(22, -8, 26, -2); ctx.stroke();
            ctx.restore();
            if (k >= 1) { ctx.strokeStyle = "rgba(200,40,30,.35)"; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(d.x, d.y, B0.dynamite.radius, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
          }
          for (const f of B._wlFx || []) { const k = (now - f.t) / 260; if (k > 1) continue; ctx.strokeStyle = `rgba(255,220,120,${1 - k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(f.x1, f.y1); ctx.lineTo(f.x2, f.y2); ctx.stroke(); }
          for (const s of B._wlSmoke || []) {
            const k = Math.max(0, Math.min(1, (now - s.t0) / 500)); if (!k) continue;
            for (let i = 0; i < 9; i++) { const a = i * 0.7 + now / 3000, rr = s.r * (0.35 + (i % 3) * 0.22) * k; ctx.fillStyle = `rgba(150,146,140,${0.5 * k})`; ctx.beginPath(); ctx.arc(s.x + Math.cos(a) * rr * 0.6, s.y + Math.sin(a) * rr * 0.5, s.r * 0.45 * k, 0, Math.PI * 2); ctx.fill(); }
          }
        }
    }
    // ===== 畫法 =====
    const EA = (R.EnemyArt = R.EnemyArt || {});
    EA.wlMorgan = function (ctx, u, p, now) {
      const B = R._B, hidden = B && !u.helper && inSmoke(B, u) && u.alive;
      if (u.helper && B && B.room !== R.CONFIG.rooms.wildland) drawExtras(ctx, now, B, u);
      ctx.save(); if (hidden) ctx.globalAlpha = 0.18;
      drawMorgan(ctx, p.x, p.y, u.r, u.state, now, u.alive);
      ctx.restore();
      // 頭上：這一輪的子彈（換彈時亮出來）
      if (u.alive && u.state.mag && u.state.mode === "gun" && !hidden) {
        const n = u.state.mag.length;
        u.state.mag.forEach((t, i) => { const x = p.x + (i - (n - 1) / 2) * 13, y = p.y + u.r + 44; if (t === "f") { ctx.fillStyle = "#f4ecd8"; ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 4, y - 6); ctx.lineTo(x + 4, y - 6); ctx.lineTo(x, y + 7); ctx.closePath(); ctx.fill(); ctx.stroke(); } else { ctx.fillStyle = "#e8b030"; ctx.strokeStyle = "#6a4a10"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(x - 3.5, y - 6, 7, 13, 3); ctx.fill(); ctx.stroke(); } });
      }
      if (u.state.talk && now < u.state.talk.until) {
        const t = u.state.talk.text; ctx.font = "700 14px 'Noto Sans TC',sans-serif"; const w = Math.min(320, ctx.measureText(t).width + 20);
        ctx.fillStyle = "rgba(255,253,248,.95)"; ctx.strokeStyle = "#3a2a1a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(p.x - w / 2, p.y - u.r - 104, w, 28, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#3a2a1a"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(t, p.x, p.y - u.r - 90, w - 12);
      }
    };
    EA.wlMorgan.top = 70;
  }

  // 傑德本人（戰鬥、地圖共用）：s≈方塊半邊（使用者 12/26：狼耳、側戴罩住一隻耳朵的帽子、尾巴、圍巾分層、精緻點）
  //   圖層（由下往上）：影子 → 尾巴 → 露出來的右耳 → 方塊＋「獠」 → 圍巾（後片 → 前片 → 結和垂下的兩條）→ 斷牙項鍊 → 側戴的帽子（罩住左耳）→ 武器 → 雪茄
  const FUR = { dark: "#4a3222", mid: "#7a5a42", light: "#9c7c5c", tip: "#e8d8c0", inner: "#d8b49a" };
  function strands(c, pts, col, w = 1.6) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; for (const [x1, y1, x2, y2] of pts) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); } c.lineCap = "butt"; }
  function tail(c, s, now) {
    c.save(); c.translate(-s * 0.55, s * 0.32); c.rotate(Math.sin(now / 420) * 0.07);
    const path = (k) => { c.beginPath(); c.moveTo(0, -s * 0.2 * k); c.bezierCurveTo(-s * 0.3, -s * 0.48 * k, -s * 0.78, -s * 0.66 * k, -s * 1.05, -s * 0.56 * k); c.quadraticCurveTo(-s * 1.22, -s * 0.44 * k, -s * 1.02, -s * 0.28 * k); c.bezierCurveTo(-s * 0.72, -s * 0.06 * k, -s * 0.36, s * 0.17 * k, 0, s * 0.2 * k); c.closePath(); };
    path(1); c.fillStyle = FUR.dark; c.fill();
    c.save(); c.translate(-s * 0.03, -s * 0.02); c.scale(0.96, 0.82); path(1); c.fillStyle = FUR.mid; c.fill(); c.restore();
    c.save(); path(1); c.clip();
    c.fillStyle = FUR.light; c.beginPath(); c.ellipse(-s * 0.55, -s * 0.36, s * 0.5, s * 0.1, -0.25, 0, Math.PI * 2); c.fill();      // 上緣的亮毛
    c.fillStyle = FUR.tip; c.beginPath(); c.ellipse(-s * 1.1, -s * 0.42, s * 0.24, s * 0.28, 0, 0, Math.PI * 2); c.fill();          // 尾巴尖的淺色
    c.restore();
    path(1); c.strokeStyle = FUR.dark; c.lineWidth = 2.2; c.stroke();
    strands(c, [[-s * 0.3, -s * 0.33, -s * 0.42, -s * 0.44], [-s * 0.55, -s * 0.47, -s * 0.66, -s * 0.6], [-s * 0.8, -s * 0.56, -s * 0.9, -s * 0.68], [-s * 0.4, s * 0.02, -s * 0.52, s * 0.0], [-s * 0.7, -s * 0.12, -s * 0.82, -s * 0.15]], FUR.dark, 1.4);
    strands(c, [[-s * 1.12, -s * 0.5, -s * 1.24, -s * 0.56], [-s * 1.1, -s * 0.36, -s * 1.22, -s * 0.34]], "#b8a890", 1.4);
    c.restore();
  }
  function ear(c, s) {
    // 露在帽子外面的右耳：外層深毛、內層淺色、耳尖的毛
    c.save(); c.translate(s * 0.5, -s * 0.8); c.rotate(0.22); c.scale(1.3, 1.3);
    c.beginPath(); c.moveTo(-s * 0.3, s * 0.05); c.quadraticCurveTo(-s * 0.22, -s * 0.5, s * 0.02, -s * 0.78); c.quadraticCurveTo(s * 0.2, -s * 0.45, s * 0.3, s * 0.08); c.closePath();
    c.fillStyle = FUR.mid; c.fill(); c.strokeStyle = FUR.dark; c.lineWidth = 2.4; c.stroke();
    c.beginPath(); c.moveTo(-s * 0.16, s * 0.02); c.quadraticCurveTo(-s * 0.1, -s * 0.36, s * 0.02, -s * 0.56); c.quadraticCurveTo(s * 0.1, -s * 0.32, s * 0.16, s * 0.04); c.closePath();
    c.fillStyle = FUR.inner; c.fill();
    strands(c, [[0, -s * 0.74, -s * 0.06, -s * 0.92], [s * 0.04, -s * 0.72, s * 0.12, -s * 0.88], [-s * 0.2, -s * 0.3, -s * 0.32, -s * 0.36], [s * 0.22, -s * 0.24, s * 0.34, -s * 0.28]], FUR.dark, 1.6);
    strands(c, [[-s * 0.06, -s * 0.12, -s * 0.02, -s * 0.3], [s * 0.06, -s * 0.1, s * 0.03, -s * 0.26]], "#f4e4d4", 1.3);
    c.restore();
  }
  function patch(c, x, y, s, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = "#f0e0b0"; c.beginPath(); c.roundRect(-s * 0.13, -s * 0.11, s * 0.26, s * 0.22, s * 0.04); c.fill(); c.fillStyle = "#1e4a22"; c.beginPath(); c.roundRect(-s * 0.08, -s * 0.065, s * 0.16, s * 0.13, s * 0.02); c.fill(); c.fillStyle = "rgba(255,255,255,.18)"; c.fillRect(-s * 0.08, -s * 0.065, s * 0.16, s * 0.035); c.restore(); }
  function scarf(c, s, now) {
    const sway = Math.sin(now / 500) * s * 0.03;
    // 後片（比較暗、比方塊寬一點）
    c.fillStyle = "#5e0a12"; c.beginPath(); c.moveTo(-s * 0.86, s * 0.34); c.quadraticCurveTo(0, s * 0.24, s * 0.88, s * 0.3); c.lineTo(s * 0.9, s * 0.86); c.quadraticCurveTo(0, s * 0.98, -s * 0.8, s * 0.92); c.closePath(); c.fill();
    // 前片：上緣捲起來的弧線、皺褶
    c.fillStyle = "#8a1018"; c.beginPath(); c.moveTo(-s * 0.82, s * 0.4); c.quadraticCurveTo(-s * 0.1, s * 0.58, s * 0.66, s * 0.36); c.lineTo(s * 0.72, s * 0.82); c.quadraticCurveTo(-s * 0.05, s * 0.96, -s * 0.74, s * 0.86); c.closePath(); c.fill();
    c.strokeStyle = "#c02a36"; c.lineWidth = 2; c.beginPath(); c.moveTo(-s * 0.8, s * 0.42); c.quadraticCurveTo(-s * 0.1, s * 0.6, s * 0.64, s * 0.38); c.stroke();          // 上緣的亮邊
    c.strokeStyle = "#5e0a12"; c.lineWidth = 1.6; for (const [a, b2] of [[-0.5, 0.62], [-0.05, 0.66], [0.38, 0.58]]) { c.beginPath(); c.moveTo(s * a, s * b2); c.quadraticCurveTo(s * (a + 0.08), s * (b2 + 0.12), s * (a + 0.02), s * (b2 + 0.24)); c.stroke(); }
    patch(c, -s * 0.55, s * 0.72, s, -0.1); patch(c, -s * 0.18, s * 0.78, s, 0.08); patch(c, s * 0.22, s * 0.7, s, -0.05);
    // 結（右邊）和垂下來的兩條
    c.save(); c.translate(s * 0.66, s * 0.48);
    for (const [dx, len, rot, dk] of [[s * 0.02, s * 0.62, 0.25, "#6e0c14"], [s * 0.12, s * 0.5, -0.12, "#8a1018"]]) {
      c.save(); c.rotate(rot); c.fillStyle = dk; c.beginPath(); c.moveTo(dx - s * 0.1, 0); c.lineTo(dx + s * 0.1, 0); c.lineTo(dx + s * 0.12 + sway, len); c.lineTo(dx + s * 0.04 + sway, len - s * 0.06); c.lineTo(dx - s * 0.02 + sway, len); c.lineTo(dx - s * 0.12 + sway, len - s * 0.04); c.closePath(); c.fill();
      patch(c, dx + sway * 0.6, len * 0.55, s * 0.8, 0.05); c.restore();
    }
    c.fillStyle = "#a01822"; c.beginPath(); c.ellipse(0, 0, s * 0.16, s * 0.13, 0.3, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#5e0a12"; c.lineWidth = 1.6; c.stroke();
    c.restore();
  }
  function necklace(c, s) {
    c.strokeStyle = "#4a2a14"; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-s * 0.42, s * 0.36); c.quadraticCurveTo(-s * 0.05, s * 0.66, s * 0.4, s * 0.34); c.stroke();
    c.fillStyle = "#6a4422"; c.beginPath(); c.arc(-s * 0.02, s * 0.53, s * 0.045, 0, Math.PI * 2); c.fill();
    // 斷掉的犬齒：上端是斜斜的斷口
    c.fillStyle = "#f4ecd8"; c.strokeStyle = "#3a2a1a"; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-s * 0.12, s * 0.55); c.lineTo(s * 0.06, s * 0.51); c.lineTo(s * 0.09, s * 0.6); c.lineTo(-s * 0.02, s * 0.95); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = "#b8a888"; c.lineWidth = 1; c.beginPath(); c.moveTo(-s * 0.05, s * 0.6); c.lineTo(-s * 0.02, s * 0.76); c.stroke();
  }
  function hatOn(c, s) {
    // 側戴：往左歪、壓低，左邊的帽冠鼓起一塊（罩住左耳）
    c.save(); c.translate(-s * 0.22, -s * 0.86); c.rotate(-0.3);
    c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(s * 0.06, s * 0.1, s * 0.98, s * 0.2, 0, 0, Math.PI * 2); c.fill();         // 帽沿在方塊上的影子
    c.fillStyle = "#0b0b10"; c.beginPath(); c.ellipse(0, s * 0.03, s * 1.02, s * 0.22, 0, 0, Math.PI * 2); c.fill();                       // 帽沿下面
    c.fillStyle = "#1e1e26"; c.beginPath(); c.ellipse(0, 0, s * 1.0, s * 0.19, 0, Math.PI, Math.PI * 2); c.fill();                        // 帽沿上面
    c.strokeStyle = "rgba(255,255,255,.12)"; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, 0, s * 0.92, s * 0.15, 0, Math.PI * 1.1, Math.PI * 1.75); c.stroke();
    const g = c.createLinearGradient(-s * 0.55, 0, s * 0.55, 0); g.addColorStop(0, "#2a2a34"); g.addColorStop(1, "#121218");
    c.fillStyle = g; c.beginPath(); c.moveTo(-s * 0.56, 0); c.quadraticCurveTo(-s * 0.72, -s * 0.28, -s * 0.48, -s * 0.5); c.lineTo(s * 0.48, -s * 0.46); c.lineTo(s * 0.52, 0); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,.08)"; c.beginPath(); c.moveTo(-s * 0.46, -s * 0.48); c.lineTo(s * 0.46, -s * 0.45); c.lineTo(s * 0.44, -s * 0.38); c.lineTo(-s * 0.48, -s * 0.41); c.closePath(); c.fill();       // 平頂的亮面
    c.fillStyle = "#8a1018"; c.beginPath(); c.moveTo(-s * 0.6, -s * 0.06); c.quadraticCurveTo(-s * 0.66, -s * 0.13, -s * 0.62, -s * 0.2); c.lineTo(s * 0.52, -s * 0.18); c.lineTo(s * 0.53, -s * 0.05); c.closePath(); c.fill();
    c.fillStyle = "#c02a36"; c.fillRect(-s * 0.55, -s * 0.19, s * 1.06, s * 0.035);
    c.restore();
  }
  function drawMorgan(c, x, y, s, st = {}, now = 0, alive = true) {
    const hurt = st.hurtAt ? Math.max(0, 1 - (now - st.hurtAt) / 300) : 0;
    c.save(); c.translate(x + (hurt ? Math.sin(now / 20) * 3 * hurt : 0), y);
    c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(-s * 0.2, s * 1.05, s * 1.3, s * 0.22, 0, 0, Math.PI * 2); c.fill();
    tail(c, s, now);
    ear(c, s);
    // 方塊＋「獠」
    c.beginPath(); c.roundRect(-s * 0.75, -s * 0.85, s * 1.5, s * 1.6, s * 0.18); c.fillStyle = "#fffdf8"; c.fill(); c.strokeStyle = FUR.mid; c.lineWidth = Math.max(2.5, s * 0.09); c.stroke();
    c.fillStyle = FUR.mid; c.font = `900 ${Math.round(s * 0.9)}px 'Noto Sans TC',sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("獠", s * 0.04, -s * 0.12);
    scarf(c, s, now);
    necklace(c, s);
    hatOn(c, s);
    // 手上的東西：短刀或左輪（左下）
    if (alive) {
      c.save(); c.translate(-s * 0.9, s * 0.75); c.rotate(st.mode === "knife" ? -0.9 : -0.2);
      if (st.mode === "knife") { c.fillStyle = "#8a8a90"; c.strokeStyle = "#4a4a50"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -4); c.lineTo(s * 1.0, -2); c.lineTo(s * 1.15, 2); c.lineTo(0, 5); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = "#c8c8d0"; c.lineWidth = 1; c.beginPath(); c.moveTo(s * 0.1, -2); c.lineTo(s * 0.95, -1); c.stroke(); c.fillStyle = "#a8121a"; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(s * (0.55 + i * 0.14), 1, 2.2, 0, Math.PI * 2); c.fill(); } c.fillStyle = "#3a2414"; c.fillRect(-s * 0.35, -5, s * 0.35, 10); c.fillStyle = "#6a6a72"; c.fillRect(-2, -7, 4, 14); }
      else { c.fillStyle = "#5a5a62"; c.fillRect(0, -5, s * 0.75, 9); c.fillStyle = "#8a8a94"; c.fillRect(s * 0.05, -4, s * 0.65, 2); c.fillStyle = "#3a2414"; c.beginPath(); c.moveTo(0, -4); c.lineTo(-s * 0.18, s * 0.3); c.lineTo(-s * 0.02, s * 0.32); c.lineTo(s * 0.12, 4); c.fill(); if (st.flash && now - st.flash < 120) { c.fillStyle = "#ffd040"; c.beginPath(); c.arc(s * 0.85, 0, 8, 0, Math.PI * 2); c.fill(); } }
      c.restore();
    }
    // 第二階段：雪茄
    if (st.p2) { c.fillStyle = "#6a3a1a"; c.fillRect(-s * 0.95, s * 0.1, s * 0.4, s * 0.08); c.fillStyle = "#ff6a2a"; c.beginPath(); c.arc(-s * 0.97, s * 0.14, 3, 0, Math.PI * 2); c.fill(); const k = (now / 1400) % 1; c.fillStyle = `rgba(200,200,200,${0.5 * (1 - k)})`; c.beginPath(); c.arc(-s * 1.0 - k * 10, s * 0.05 - k * 40, 4 + k * 8, 0, Math.PI * 2); c.fill(); }
    c.restore();
  }
  R.WildArt = R.WildArt || {};
  R.WildArt.morgan = drawMorgan;
})();
