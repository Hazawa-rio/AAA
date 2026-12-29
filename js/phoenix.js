/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/phoenix.js": "20261229193941" });
// #SK07777 浮空島的天空神殿：最後的 Boss「天空神殿的不死鳥」（使用者 12/27）
//   場地：幾座浮島，島和島之間隨機吹著來回的氣流（風之橋，可以走）；浮島會隨時降落、升起，降落和升起之前都會提示
//     ・站在正在降落的島上（或腳下的氣流停了）→ 傳送到最近的浮島，扣血（D.fall × 最大生命）
//     ・移動只能走在島和氣流上，路上斷掉就走不過去（room.walkFn）
//   不死鳥：會飛；招式會在島上留下火焰（站在火上回合開始、或走進火裡都會燒傷），而且會用翅膀把氣流搧斷
//     ・烈焰俯衝：直線衝過去，路上留下一排火　・火羽齊射：扇形的羽毛　・焚島之翼：整座你站的島燒起來
//     ・斷風：把你附近的氣流搧斷（快停的提示會變短）　・燎原火雨（重生後）：火雨落在好幾座島上
//     ・涅槃：第一次被打倒時化成火焰重生（回復 D.rebirth 的生命、行動點 +1）
//   數值、場地設定在 js/data/isekai.js 的 phoenix；招式名、演出文字是 Claude 定的
(function () {
  const R = (window.RPG = window.RPG || {});
  const IS = R.Isekai, D = IS?.D?.phoenix, EN = IS?.D;
  if (!D || !R.CONFIG) return;
  const N = D.names, LN = D.lines;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const alive = (b, u) => u.alive && !b.dead && b.phase !== "over";
  const now = () => performance.now();

  // ===== 場地 =====
  function blob(seed) { const k = []; for (let i = 0; i < 12; i++) k.push(0.86 + ((IS.hash(seed, i) % 1000) / 1000) * 0.24); return k; }
  function radiusAt(s, ang) { return s.R; }      // 使用者 12/28：浮島照地圖（#SK07777）的畫法——圓形的島
  function radiusAtBlob(s, ang) { const n = s.k.length, f = (((ang / (Math.PI * 2)) % 1) + 1) % 1 * n, i = Math.floor(f), t = f - i; return s.R * (s.k[i % n] * (1 - t) + s.k[(i + 1) % n] * t); }
  function init(b) {
    const t = now();
    const isles = D.isles.map(([x, y, r], i) => ({ i, x, y, R: r, k: blob(i * 7 + 3), st: "up", until: t + rnd(8, 16) * 1000 + i * 1500 }));
    const lanes = D.links.map(([a, c], i) => ({ a, b: c, st: Math.random() < 0.6 ? "on" : "off", until: t + rnd(4, 12) * 1000, dir: Math.random() < 0.5 ? 1 : -1, i }));
    if (!lanes.some((L) => L.st === "on")) lanes[0].st = "on";
    b._ph = { isles, lanes, t0: t };
  }
  const ok = (s) => s.st === "up" || s.st === "warnDown";
  function inIsle(s, x, y, m = 6) { return ok(s) && dist(x, y, s.x, s.y) < radiusAt(s, Math.atan2(y - s.y, x - s.x)) - m; }
  function onLane(b, L, x, y) {
    if (L.st === "off") return false;
    const A = b._ph.isles[L.a], B = b._ph.isles[L.b];
    if (!ok(A) || !ok(B)) return false;
    const dx = B.x - A.x, dy = B.y - A.y, t = Math.max(0, Math.min(1, ((x - A.x) * dx + (y - A.y) * dy) / (dx * dx + dy * dy)));
    return dist(x, y, A.x + dx * t, A.y + dy * t) < D.laneW / 2;
  }
  function standable(b, x, y) { const P = b._ph; if (!P) return true; return P.isles.some((s) => inIsle(s, x, y)) || P.lanes.some((L) => onLane(b, L, x, y)); }
  function isleAt(b, x, y) { return b._ph?.isles.find((s) => inIsle(s, x, y, -4)) || null; }
  // 掉下去：傳送到最近的浮島（優先選不會馬上降落的），找一個沒人站的位置
  function rescue(b, u, hurt) {
    const P = b._ph; if (!P) return;
    const cand = P.isles.filter((s) => s.st === "up").concat(P.isles.filter((s) => s.st === "warnDown")).sort((s1, s2) => (s1.st === s2.st ? 0 : s1.st === "up" ? -1 : 1) || dist(u.x, u.y, s1.x, s1.y) - dist(u.x, u.y, s2.x, s2.y));
    const s = cand.sort((s1, s2) => (s1.st !== s2.st ? (s1.st === "up" ? -1 : 1) : dist(u.x, u.y, s1.x, s1.y) - dist(u.x, u.y, s2.x, s2.y)))[0];
    if (!s) return;
    const from = { x: u.x, y: u.y };
    let spot = { x: s.x, y: s.y };
    outer: for (let r = 0; r < s.R * 0.8; r += 18) for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2 + r, x = s.x + Math.cos(a) * r, y = s.y + Math.sin(a) * r;
      if (inIsle(s, x, y, 20) && !b.units.some((o) => o !== u && o.alive && dist(o.x, o.y, x, y) < (o.r || 20) + (u.r || 20))) { spot = { x, y }; break outer; }
    }
    u.x = spot.x; u.y = spot.y;
    b.emit({ type: "phFall", from, to: spot });
    if (hurt && u === b.player && u.alive) {
      const amt = Math.max(1, Math.round(u.maxHp * D.fall));
      u.hp = Math.max(1, u.hp - amt);
      b.say(`${u.name} 從雲海上掉了下去，被風吹到最近的浮島上（−${amt}）`);
      b.emit({ type: "damage", unit: u, amount: amt });
      b.emit({ type: "sfx", sound: "sounds/bird-wings.mp3" });
    } else if (u !== b.player) b.say(`${u.name} 被風吹到了最近的浮島上`);
    b.emit();
  }
  // 浮島升降、氣流開關（照真實時間）；站不住的人掉下去
  function tick(b) {
    const P = b._ph; if (!P) return;
    const t = now(), sec = (a) => rnd(a[0], a[1]) * 1000;
    let changed = false;
    for (const s of P.isles) {
      if (t < s.until) continue;
      changed = true;
      if (s.st === "up") {
        if (P.isles.filter((x) => x.st === "up").length > D.minUp) { s.st = "warnDown"; s.until = t + D.warn * 1000; }
        else s.until = t + rnd(3, 6) * 1000;
      } else if (s.st === "warnDown") { s.st = "down"; s.until = t + sec(D.down); b.zones = b.zones.filter((z) => !(z.type === "fire" && z.isle === s.i && z.owner?.def?.ai === "phoenix")); b.say("一座浮島沉進了雲海裡"); b.emit({ type: "sfx", sound: "sounds/dragon-wings.mp3" }); }
      else if (s.st === "down") { s.st = "warnUp"; s.until = t + D.warnUp * 1000; }
      else { s.st = "up"; s.until = t + sec(D.up); b.say("一座浮島從雲海裡升了起來"); }
    }
    for (const L of P.lanes) {
      const A = P.isles[L.a], B = P.isles[L.b];
      if (L.st !== "off" && (!ok(A) || !ok(B))) { L.st = "off"; L.until = t + sec(D.laneOff); changed = true; continue; }
      if (t < L.until) continue;
      changed = true;
      if (L.st === "on") { L.st = "warn"; L.until = t + D.laneWarn * 1000; }
      else if (L.st === "warn") { L.st = "off"; L.until = t + sec(D.laneOff); }
      else if (ok(A) && ok(B)) { L.st = "on"; L.until = t + sec(D.laneOn); L.dir = -L.dir; }       // 來回：每次吹起來方向相反
      else L.until = t + 1000;
    }
    // 氣流直接輸送（使用者 12/28：跟天空神殿的地圖一樣）：踩上氣流（不在島上）→ 被吹到另一頭的島，速度 IS.D.sky.ride
    const p = b.player;
    if (p.alive && b._ph) {
      const onIsleNow = P.isles.some((s) => inIsle(s, p.x, p.y, 10));
      if (P.ride) {
        const L = P.ride.L, A = P.isles[L.a], Bb = P.isles[L.b], to = P.ride.dir > 0 ? Bb : A, from = P.ride.dir > 0 ? A : Bb;
        if (L.st === "off" || !ok(A) || !ok(Bb)) P.ride = null;
        else {
          const dd = dist(from.x, from.y, to.x, to.y), ux = (to.x - from.x) / dd, uy = (to.y - from.y) / dd, step = (EN.sky?.ride || 420) * (t - (P.ride.t || t)) / 1000;
          P.ride.t = t;
          const along = (p.x - from.x) * ux + (p.y - from.y) * uy + step;
          p.x = from.x + ux * along; p.y = from.y + uy * along;
          if (dist(p.x, p.y, to.x, to.y) < to.R - 40) P.ride = null;
          b.emit({ type: "move", unit: p }); changed = true;
        }
      } else if (!onIsleNow) {
        const L = P.lanes.find((l) => onLane(b, l, p.x, p.y));
        if (L) {
          const A = P.isles[L.a], Bb = P.isles[L.b], lp = P.lastPos || { x: p.x, y: p.y };
          const mv = { x: p.x - lp.x, y: p.y - lp.y }, dot = mv.x * (Bb.x - A.x) + mv.y * (Bb.y - A.y);
          // 沒有移動方向（例如被技能放上去）：往比較遠的那一頭
          const dir = Math.abs(dot) > 1 ? (dot >= 0 ? 1 : -1) : (dist(p.x, p.y, Bb.x, Bb.y) > dist(p.x, p.y, A.x, A.y) ? 1 : -1);
          P.ride = { L, dir, t }; b.emit({ type: "sfx", sound: "sounds/bird-wings.mp3" }); b.say(`${p.name} 被氣流吹著走`);
        }
      }
      if (!P.ride) P.lastPos = { x: p.x, y: p.y };
    }
    // 站不住的人：掉下去（玩家扣血；召喚物只傳送）
    for (const u of b.units) if (u.alive && !(u === b.player && P.ride) && !u.def?.fly && !u.cage && !u.part && !(u.team === "enemy" && u.def?.ai === "phoenix") && !standable(b, u.x, u.y)) rescue(b, u, true);      // 玩家、召喚物、心魔…不會飛的都會掉
    if (changed) b.emit();
  }
  // 火焰
  // 火焰＝跟瑪莉卡的烈火之舞同一種場地效果（b.zones 的 type "fire"，畫法也一樣），只是放的人是不死鳥、燒的是你
  const fires = (b) => b.zones.filter((z) => z.type === "fire" && z.owner?.def?.ai === "phoenix");
  function addFire(b, x, y, r = 40) {
    const s = isleAt(b, x, y), owner = b.units.find((u) => u.def?.ai === "phoenix"); if (!s || !owner) return;
    const old = fires(b).find((f) => dist(f.x, f.y, x, y) < r * 0.8);
    if (old) { old.turnsLeft = D.fireTurns; return; }
    b.zones.push({ id: "pf" + Math.random().toString(36).slice(2, 7), type: "fire", owner, x, y, r, base: 0, turnsLeft: D.fireTurns, burned: {}, isle: s.i });
  }
  function burn(b, why) {
    const p = b.player; if (!b._ph || !p.alive) return;
    const f = fires(b).find((f) => dist(f.x, f.y, p.x, p.y) < f.r + (p.r || 20) * 0.5); if (!f) return;
    if (p._phBurn === b.round + why) return; p._phBurn = b.round + why;
    const amt = Math.max(1, Math.round(p.maxHp * D.fire));
    p.hp = Math.max(1, p.hp - amt);
    b.say(`${p.name} 被不死鳥的火焰燒傷了（−${amt}）`);
    b.emit({ type: "damage", unit: p, amount: amt });
  }

  // ===== 招式 =====
  function shout(b, u, key, big) { b.skillTag(u, N[key], 2.2); b.say(`不死鳥：${N[key]}！`); if (big) b.emit({ type: "bossUlt", unit: u, text: N[key] }); b.emit({ type: "sfx", sound: "sounds/dragon-wings.mp3" }); }
  async function feather(b, u) {
    shout(b, u, "feather");
    const p = b.player, a0 = Math.atan2(p.y - u.y, p.x - u.x), n = u.state.reborn ? 7 : 5;
    for (let w = 0; w < 2 && alive(b, u); w++) {
      for (let i = 0; i < n; i++) b.spawnBullet(u, u.x, u.y, a0 + (i - (n - 1) / 2) * 0.17 + (w ? 0.085 : 0), { speed: 300, r: 9, base: D.feather, color: "#ff8a2a", kind: "phFeather", range: 1300 });
      b.emit({ type: "sfx", sound: "sounds/firsler-load.mp3" });
      await b.wait(0.45);
    }
  }
  async function dive(b, u) {
    shout(b, u, "dive");
    const p = b.player, A = b.cfg.arena, ang = Math.atan2(p.y - u.y, p.x - u.x), L = Math.min(900, dist(u.x, u.y, p.x, p.y) + 240);
    const r = await b.telegraph(u, { shape: "rect", x: u.x, y: u.y, ang, length: L, width: 92, reaction: 1.1, noCover: true }, { base: D.dive, label: N.dive, sound: "sounds/explosion.mp3" });
    if (r === false || !alive(b, u)) return;
    const x0 = u.x, y0 = u.y, ex = Math.min(Math.max(x0 + Math.cos(ang) * L, 60), A.w - 60), ey = Math.min(Math.max(y0 + Math.sin(ang) * L, 60), A.h - 60);
    for (let d = 40; d < L; d += 70) addFire(b, x0 + Math.cos(ang) * d, y0 + Math.sin(ang) * d, 38);
    u.x = ex; u.y = ey; u.facing = ang;
    b.emit({ type: "move", unit: u });
  }
  async function burnIsle(b, u) {
    const p = b.player, P = b._ph;
    const s = isleAt(b, p.x, p.y) || P.isles.filter(ok).sort((a, c) => dist(p.x, p.y, a.x, a.y) - dist(p.x, p.y, c.x, c.y))[0];
    if (!s) return feather(b, u);
    shout(b, u, "burn");
    const r = await b.telegraph(u, { shape: "circle", x: s.x, y: s.y, radius: s.R * 0.92, reaction: 1.6, vis: "drop", burst: true }, { base: D.burn, label: N.burn, sound: "sounds/explosion.mp3" });
    if (r === false || !alive(b, u)) return;
    for (let k = 0; k < 5; k++) { const a = rnd(0, Math.PI * 2), rr = rnd(0, s.R * 0.6); addFire(b, s.x + Math.cos(a) * rr, s.y + Math.sin(a) * rr, 44); }
  }
  async function gust(b, u) {
    const p = b.player, P = b._ph;
    const on = P.lanes.filter((L) => L.st === "on").sort((L1, L2) => laneDist(b, L1, p) - laneDist(b, L2, p));
    if (!on.length) return feather(b, u);
    shout(b, u, "gust");
    const L = on[0]; L.st = "warn"; L.until = now() + 1500;
    b.say("不死鳥搧動翅膀，一道氣流開始減弱——快離開！");
    b.emit();
    await b.wait(0.6);
  }
  const laneDist = (b, L, p) => { const A = b._ph.isles[L.a], B = b._ph.isles[L.b]; return dist(p.x, p.y, (A.x + B.x) / 2, (A.y + B.y) / 2); };
  async function rain(b, u) {
    shout(b, u, "rain", true);
    const P = b._ph, up = P.isles.filter(ok), once = { hit: false }, list = [];
    for (let i = 0; i < 7; i++) {
      const s = i === 0 ? (isleAt(b, b.player.x, b.player.y) || pick(up)) : pick(up); if (!s) break;
      const a = rnd(0, Math.PI * 2), rr = i === 0 ? 0 : rnd(0, s.R * 0.6), x = i === 0 ? b.player.x : s.x + Math.cos(a) * rr, y = i === 0 ? b.player.y : s.y + Math.sin(a) * rr;
      list.push(b.telegraph(u, { shape: "circle", x, y, radius: 62, reaction: rnd(1.1, 1.5), vis: "drop", burst: true }, { base: D.rain, label: N.rain, quiet: true, once, sound: "sounds/explosion.mp3", onAny: () => addFire(b, x, y, 42) }));
      await b.wait(0.08);
    }
    await Promise.all(list);
  }
  // 重生（涅槃）：第一次被打倒時鎖在 1，變成火焰、回復生命
  function rebirth(b, u) {
    u.state.reborn = true; u.state.invuln = true; u.state.ash = now();
    b.say(LN.rebirth);
    b.emit({ type: "bossUlt", unit: u, text: N.rebirth });
    b.emit({ type: "sfx", sound: "sounds/boss-electric.mp3" });
    setTimeout(() => {
      if (b.dead || b.phase === "over") return;
      u.state.invuln = false; u.state.ash = 0;
      u.hp = Math.round(u.maxHp * D.rebirth); u.maxAp += 1;
      for (const s of b._ph.isles.filter(ok)) addFire(b, s.x + rnd(-40, 40), s.y + rnd(-40, 40), 40);
      b.emit({ type: "buff", unit: u, text: "重生！", color: "#ff8a2a" });
      b.emit({ type: "heal", unit: u, amount: u.hp });
      b.emit();
    }, 1600);
  }

  R.AI = R.AI || {};
  R.AI.phoenix = {
    init(b, u) { u.state.cd = {}; },
    redirect(b, u, amount) { if (!u.state.reborn && amount >= u.hp) { amount = Math.max(0, u.hp - 1); rebirth(b, u); } return amount; },
    onAnyTurnStart(b, u, cur) {
      if (cur !== b.player || !b._ph) return;
      burn(b, "t");      // 火焰的回合數照放置者（不死鳥）自己的回合算（b.tickZones），跟瑪莉卡的火一樣
    },
    async takeTurn(b, u) {
      if (!u.state.started) { u.state.started = true; b.say(LN.start); await b.wait(0.6); }
      if (u.state.invuln) { await b.wait(1.7); }
      for (const k of Object.keys(u.state.cd)) if (u.state.cd[k] > 0) u.state.cd[k]--;
      let guard = 0;
      while (u.ap > 0 && alive(b, u) && guard++ < 8) {
        const M = [["feather", 1, feather, 3], ["dive", 2, dive, 3], ["burn", 2, burnIsle, 2], ["gust", 1, gust, 2]];
        if (u.state.reborn) M.push(["rain", 2, rain, 3]);
        const can = M.filter(([k, ap]) => ap <= u.ap && !(u.state.cd[k] > 0));
        if (!can.length) break;
        let tot = can.reduce((s, m) => s + m[3], 0), r = Math.random() * tot, m = can[0];
        for (const c of can) { r -= c[3]; if (r <= 0) { m = c; break; } }
        u.ap -= m[1];
        if (m[0] === "burn" || m[0] === "rain") u.state.cd[m[0]] = 2;
        if (m[0] === "gust") u.state.cd.gust = 1;
        await m[2](b, u);
        await b.wait(0.3);
      }
      // 飛到你附近的空中（離你 260～380）
      const p = b.player, a = Math.atan2(u.y - p.y, u.x - p.x) + rnd(-0.6, 0.6), want = rnd(260, 380), A = b.cfg.arena;
      const tx = Math.min(Math.max(p.x + Math.cos(a) * want, 60), A.w - 60), ty = Math.min(Math.max(p.y + Math.sin(a) * want, 60), A.h - 60);
      b.enemyMoveToward?.(u, { x: tx, y: ty }, 10);
      u.ap = 0;
    },
  };

  // ===== 畫法 =====
  function islePath(c, s, k = 1, ox = 0, oy = 0) {
    c.beginPath();
    for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2, r = radiusAt(s, a) * k; const x = s.x + ox + Math.cos(a) * r, y = s.y + oy + Math.sin(a) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.closePath();
  }
  function drawSky(c, t, B) {
    const A = B.cfg.arena, gr = c.createLinearGradient(0, 0, 0, A.h); gr.addColorStop(0, "#78bff0"); gr.addColorStop(1, "#dff2ff"); c.fillStyle = gr; c.fillRect(0, 0, A.w, A.h);
    c.fillStyle = "rgba(255,255,255,.75)";
    for (let k = 0; k < 18; k++) { const h = IS.hash(k, 11), x = ((h % (A.w + 300)) + t / 40 * (1 + (h % 3))) % (A.w + 300) - 150, y = (h >>> 8) % A.h, s = 30 + (h >>> 4) % 40; c.beginPath(); c.ellipse(x, y, s * 1.8, s * 0.6, 0, 0, Math.PI * 2); c.ellipse(x + s, y - s * 0.3, s, s * 0.5, 0, 0, Math.PI * 2); c.fill(); }
  }
  function drawIsles(c, t, B) {
    const P = B._ph; if (!P) return;
    // 沉下去的島：雲裡淡淡的影子
    for (const s of P.isles) if (s.st === "down" || s.st === "warnUp") {
      const k = s.st === "warnUp" ? 1 - (s.until - t) / (D.warnUp * 1000) : 0;
      c.save(); c.globalAlpha = 0.18 + k * 0.35; c.fillStyle = "#6a8aa0"; islePath(c, s, 0.75 + k * 0.25); c.fill(); c.restore();
      if (s.st === "warnUp") { c.save(); c.setLineDash([10, 8]); c.strokeStyle = "#2a8a3a"; c.lineWidth = 3; islePath(c, s); c.stroke(); c.setLineDash([]); c.fillStyle = "#2a7a2a"; c.font = "900 30px sans-serif"; c.textAlign = "center"; c.fillText("▲", s.x, s.y + 10 - Math.sin(t / 150) * 6); c.font = "700 13px 'Noto Sans TC',sans-serif"; c.fillText("浮島要升起來了", s.x, s.y + 34); c.restore(); }
    }
    // 島的底部（跟天空神殿的地圖一樣：咖啡色的倒錐）
    for (const s of P.isles) if (ok(s)) {
      const sh = s.st === "warnDown" ? Math.sin(t / 40) * 3 : 0, r = s.R;
      c.fillStyle = "#7a5a3a"; c.beginPath(); c.moveTo(s.x - r + sh, s.y); c.quadraticCurveTo(s.x - r * 0.4 + sh, s.y + r * 1.3, s.x + sh, s.y + r * 1.5); c.quadraticCurveTo(s.x + r * 0.4 + sh, s.y + r * 1.3, s.x + r + sh, s.y); c.fill();
    }
    // 氣流（風之橋）：跟天空神殿的地圖一樣——淡淡的白藍色帶子＋往風吹的方向流動的白線；快停的時候閃
    for (const L of P.lanes) {
      const A = P.isles[L.a], Bb = P.isles[L.b]; if (!ok(A) || !ok(Bb)) continue;
      const ang = Math.atan2(Bb.y - A.y, Bb.x - A.x), len = dist(A.x, A.y, Bb.x, Bb.y), w = D.laneW;
      c.save(); c.translate(A.x, A.y); c.rotate(ang);
      if (L.st === "off") { c.strokeStyle = "rgba(255,255,255,.35)"; c.setLineDash([10, 14]); c.lineWidth = 2; c.strokeRect(0, -w / 2, len, w); c.setLineDash([]); c.restore(); continue; }
      if (!(L.st === "warn" && Math.floor(t / 120) % 2)) {
        c.fillStyle = L.st === "warn" ? "rgba(255,225,200,.5)" : "rgba(220,250,255,.5)"; c.fillRect(0, -w / 2, len, w);
        c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 2;
        for (let k = 0; k < len; k += 60) { const s0 = (((k + L.dir * t / 4) % len) + len) % len, yy = -w / 4 + ((k / 60) % 3) * 12; c.beginPath(); c.moveTo(s0, yy); c.lineTo(s0 + 30 * L.dir, yy); c.stroke(); }
      }
      c.restore();
      if (L.st === "warn") { c.fillStyle = "#c8401a"; c.font = "700 12px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.fillText("氣流快停了", (A.x + Bb.x) / 2, (A.y + Bb.y) / 2 - D.laneW / 2 - 6); }
    }
    // 島面：跟天空神殿的地圖一樣（草地的地面＋淡淡的邊、一顆石頭）
    for (const s of P.isles) if (ok(s)) {
      const warnD = s.st === "warnDown", sh = warnD ? Math.sin(t / 40) * 3 : 0, r = s.R;
      c.save(); c.beginPath(); c.arc(s.x + sh, s.y, r, 0, Math.PI * 2); c.clip(); IS.ground(c, "grass", s.x + sh - r, s.y - r, r * 2, r * 2, t); c.restore();
      c.strokeStyle = "rgba(60,40,20,.35)"; c.lineWidth = 3; c.beginPath(); c.arc(s.x + sh, s.y, r, 0, Math.PI * 2); c.stroke();
      if (s.i % 2) IS.rock?.(c, s.x + sh + r * 0.45, s.y + r * 0.35, 0.8);
      if (warnD) { const k = 1 - (s.until - t) / (D.warn * 1000); c.lineWidth = 5; c.strokeStyle = `rgba(220,40,30,${0.5 + 0.5 * Math.sin(t / 90)})`; c.beginPath(); c.arc(s.x + sh, s.y, r, 0, Math.PI * 2); c.stroke(); c.fillStyle = "rgba(200,30,20,.85)"; c.font = "900 30px sans-serif"; c.textAlign = "center"; c.fillText("▼", s.x + sh, s.y - r * 0.45 + Math.sin(t / 150) * 6); c.font = "700 13px 'Noto Sans TC',sans-serif"; c.fillText(`快沉下去了（${Math.max(0, (s.until - t) / 1000).toFixed(1)}）`, s.x + sh, s.y - r * 0.45 + 22); c.save(); c.globalAlpha = k * 0.3; c.fillStyle = "#fff"; c.beginPath(); c.arc(s.x + sh, s.y, r, 0, Math.PI * 2); c.fill(); c.restore(); }
    }
  }
  // 不死鳥：燃燒的鳥（身體＋拍動的火焰翅膀＋長長的尾羽＋頭冠）
  const EA = (R.EnemyArt = R.EnemyArt || {});
  EA.isPhoenix = function (c, u, p, t) {
    const s = u.r || 42, flap = Math.sin(t / 140), y = p.y + Math.sin(t / 300) * 6;
    c.save();
    if (!u.alive) c.globalAlpha = 0.4;
    c.fillStyle = "rgba(0,0,0,.15)"; c.beginPath(); c.ellipse(p.x, p.y + s * 1.6, s * 1.1, s * 0.25, 0, 0, Math.PI * 2); c.fill();
    if (u.state?.ash) { const k = Math.min(1, (t - u.state.ash) / 1600); IS.fire(c, p.x, y + s * 0.6, t, 1.6 + k); c.restore(); return; }
    // 尾羽
    for (let i = -2; i <= 2; i++) { c.strokeStyle = i % 2 ? "#ffb02a" : "#ff5a1a"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(p.x, y + s * 0.4); c.quadraticCurveTo(p.x + i * s * 0.4 + Math.sin(t / 200 + i) * 8, y + s * 1.3, p.x + i * s * 0.7, y + s * 2); c.stroke(); }
    // 翅膀
    for (const side of [-1, 1]) {
      c.save(); c.translate(p.x + side * s * 0.4, y - s * 0.1); c.scale(side, 1); c.rotate(-0.3 - flap * 0.35);
      const g = c.createLinearGradient(0, 0, s * 2, 0); g.addColorStop(0, "#ff5a1a"); g.addColorStop(0.6, "#ffb02a"); g.addColorStop(1, "rgba(255,240,150,.4)");
      c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * 1.1, -s * 1.3, s * 2.2, -s * 0.9); for (let k = 0; k < 4; k++) c.lineTo(s * (2 - k * 0.5), -s * 0.4 + k * s * 0.15 + ((k % 2) * s * 0.25)); c.closePath(); c.fill();
      c.restore();
    }
    // 身體
    const bg = c.createRadialGradient(p.x, y - s * 0.2, 4, p.x, y, s); bg.addColorStop(0, "#fff2b0"); bg.addColorStop(0.5, "#ff9a2a"); bg.addColorStop(1, "#e84a1a");
    c.fillStyle = bg; c.shadowColor = "#ff7a2a"; c.shadowBlur = 24; c.beginPath(); c.ellipse(p.x, y, s * 0.6, s * 0.75, 0, 0, Math.PI * 2); c.fill();
    // 頭、喙、冠、眼
    c.beginPath(); c.arc(p.x, y - s * 0.75, s * 0.34, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
    c.fillStyle = "#ffd84a"; c.beginPath(); c.moveTo(p.x - s * 0.1, y - s * 0.68); c.lineTo(p.x, y - s * 0.45); c.lineTo(p.x + s * 0.1, y - s * 0.68); c.fill();
    for (let i = -1; i <= 1; i++) { c.fillStyle = i ? "#ffb02a" : "#ff5a1a"; c.beginPath(); c.moveTo(p.x + i * s * 0.12, y - s * 1.0); c.quadraticCurveTo(p.x + i * s * 0.3, y - s * 1.4 + Math.sin(t / 150 + i) * 4, p.x + i * s * 0.05, y - s * 1.55); c.quadraticCurveTo(p.x, y - s * 1.2, p.x + i * s * 0.12, y - s * 1.0); c.fill(); }
    c.fillStyle = "#3a1a0a"; c.beginPath(); c.arc(p.x - s * 0.13, y - s * 0.8, 3.5, 0, Math.PI * 2); c.arc(p.x + s * 0.13, y - s * 0.8, 3.5, 0, Math.PI * 2); c.fill();
    c.restore();
  };
  EA.isPhoenix.top = 70;
  R.ProjArt = R.ProjArt || {};
  R.ProjArt.phFeather = function (c, p) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.ang);
    c.fillStyle = "rgba(255,140,40,.35)"; c.beginPath(); c.ellipse(-14, 0, 16, 5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#ff7a1a"; c.shadowColor = "#ffb02a"; c.shadowBlur = 10; c.beginPath(); c.moveTo(12, 0); c.quadraticCurveTo(0, -7, -12, -2); c.lineTo(-12, 2); c.quadraticCurveTo(0, 7, 12, 0); c.fill();
    c.strokeStyle = "#fff0a0"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(12, 0); c.lineTo(-12, 0); c.stroke();
    c.restore();
  };

  // ===== 戰鬥房間 =====
  const room = R.CONFIG.rooms.isField, v = room?.variants?.phoenix;
  if (v) {
    Object.assign(v, {
      bgm: "sounds/boss-bgm.mp3",
      playerStart: { x: D.isles[3][0], y: D.isles[3][1] + 20 },
      noGround: "那裡是雲海，沒有可以站的地方",
      noPath: "中間沒有島也沒有氣流，走不過去",
      help: `<b>天空神殿的不死鳥</b>：<br>・你只能站在<b>浮島</b>和<b>氣流</b>上，中間斷掉就走不過去；<b>踩上氣流會被直接吹到另一頭的島</b>（往你走的方向）。<br>・浮島會隨時<b>降落</b>（紅色閃爍＋▼倒數）、之後再<b>升起</b>（虛線＋▲）；氣流快停的時候會閃。站在正在降落的島、或腳下的氣流停了 → 被風吹到最近的浮島，<b>扣 ${Math.round(D.fall * 100)}% 生命</b>。<br>・不死鳥的招式會在島上留下<b>火焰</b>（持續 ${D.fireTurns} 回合，跟瑪莉卡的火焰一樣）：回合開始站在火上、或走進火裡會燒傷 ${Math.round(D.fire * 100)}% 生命。<br>・${N.dive}（直線、留下一排火）、${N.feather}（扇形羽毛）、${N.burn}（你站的整座島燒起來）、${N.gust}（把你附近的氣流搧斷）。<br>・第一次被打倒時會<b>${N.rebirth}</b>重生，之後多一招${N.rain}。`,
      walkFn: (b, x, y) => standable(b, x, y),
      rescue: (b, u) => rescue(b, u, false),
      onStart(b) {
        init(b);
        const P = b._ph;
        P.timer = setInterval(() => { if (b.dead || b.phase === "over") { clearInterval(P.timer); return; } try { tick(b); } catch (e) { console.error(e); } }, 50);
      },
      onPlayerMove(b) { burn(b, "m"); },
      drawUnder(ctx, t, B) { drawSky(ctx, t, B); drawIsles(ctx, t, B); },
    });
  }
  R.Phoenix = { standable, isleAt, rescue, tick, D };
})();
