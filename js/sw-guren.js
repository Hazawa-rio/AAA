/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/sw-guren.js": "20261206180851" });
// #SW00003 索德綜合學院・紅蓮流的兩個劍鬼（使用者 12/3）：妖刀村正（鬼原）、妖刀天叢雲（物哀）
//   紅蓮流 Boss 的共同特色（使用者 12/3 修正）：行動點多、行動頻繁的人形 Boss
//     短歇息接短爆發——技能和技能之間會停頓一下下（收刀），連出兩招之後停比較久
//     見切——看得出你的攻擊會打到自己時，有機率往旁邊踏一步（移動躲避：躲出範圍才算躲掉；停頓的時候比較容易見切）
//   村正：附帶鬼火、造成「燒傷」的橫斬為主；「鬼居合」＝快速閃過好幾條全圖的預覽線，再一刀同時切出所有線的傷害
//         大招「羅生森羅焰」＝很多條（畫面變暗、背景燒起羅生門）；平常的版本只有兩條
//   天叢雲：施加妖雷、造成「麻痺」的縱劈為主；大招「鳴雷退八岐」＝先在戰場背景浮現八岐大蛇之畫，
//         接著連續行動，從不同的角度移動斬去蛇首（每斬一個頭：刀光＋電光），最後一道大雷劈在大蛇身上
//   燒傷：輪到你的時候受到「最大生命 4% × 層數」的傷害，然後少一層（最多 3 層）
//   麻痺：移動範圍減半（到下一回合結束）；已經麻痺又被打中＝下一次輪到你行動點 −1（最多 −2）
//   畫面：戰場背景的大蛇之畫畫在 room.drawUnder，刀光、電光、鬼火畫在 room.drawTop（js/config.js 的 Rm.swGuren）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.AI = R.AI || {};
  const now = () => performance.now();
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const SND = { slash: "sounds/ilshu-slash.mp3", strong: "sounds/ilshu-slash-strong.mp3", fire: "sounds/marika-fire.mp3", bolt: "sounds/boss-electric.mp3" };

  // ---------- 共用 ----------
  const G = (R.SwGuren = {
    fx(b, o) { (b.gurenFx = b.gurenFx || []).push({ t: now(), ...o }); },
    // 見切（使用者 12/3：是「移動躲避」，不是閃了就打不到）：看得出你的攻擊會打到自己時，有機率往旁邊踏一步
    //   踏完之後攻擊照原本的範圍結算——躲出範圍才算躲掉，大範圍的攻擊照樣打得到；每次輪到你最多閃 max 次
    react(b, u, hits, info) {
      const S = u.state, D = u.def.mikiri;
      if (!u.alive || S.busy || !D || !hits.includes(u) || (S.dodges || 0) >= D.max) return;
      if (Math.random() >= (S.pause ? D.pause : D.chance)) return;
      const src = info.src, a0 = Math.atan2(u.y - src.y, u.x - src.x), ox = u.x, oy = u.y, opts = [];
      for (const off of [Math.PI / 2, -Math.PI / 2, Math.PI / 3, -Math.PI / 3, (2 * Math.PI) / 3, (-2 * Math.PI) / 3, 0]) for (const f of [1, 0.6]) {
        const x = clampX(b, ox + Math.cos(a0 + off) * D.step * f), y = clampY(b, oy + Math.sin(a0 + off) * D.step * f);
        if (b.blocked(u, x, y) || b.onObstacle(u, x, y)) continue;
        u.x = x; u.y = y; const left = info.repredict().includes(u); u.x = ox; u.y = oy;
        opts.push({ x, y, left });
      }
      if (!opts.length) return;
      const free = opts.filter((o) => !o.left), pool = free.length ? free : opts, pick = pool[Math.floor(Math.random() * pool.length)];
      G.fx(b, { k: "streak", x1: ox, y1: oy, x2: pick.x, y2: pick.y, color: u.def.gurenColor, dur: 260 });
      u.x = pick.x; u.y = pick.y; S.dodges = (S.dodges || 0) + 1;
      b.say(pick.left ? `${u.name} 踏步閃避——但沒能完全躲開！` : `${u.name} 一個踏步——見切，躲開了攻擊！`);
      b.emit({ type: "move", unit: u });
      b.emit({ type: "enemyDodge", unit: u, group: [u], delay: 0.05, failed: !!pick.left });
    },
    burn(b, p, n = 1) {
      const S = p.state;
      S.burn = Math.min(3, (S.burn || 0) + n);
      b.emit({ type: "buff", unit: p, text: `燒傷 ${S.burn}`, color: "#e85a1a" });
    },
    paralyze(b, p) {
      const S = p.state;
      if (b.slowed(p) && S.slowLabel === "麻痺") { S.apPenalty = Math.min(2, (S.apPenalty || 0) + 1); b.say(`${p.name} 的麻痺加重了：下一次輪到你行動點 −${S.apPenalty}`); }
      S.slowUntil = b.round + 1; S.slowMult = 0.5; S.slowLabel = "麻痺";
      b.emit({ type: "buff", unit: p, text: "麻痺", color: "#a070ff" });
    },
    // 輪到玩家：燒傷的傷害（最大生命 4% × 層數，然後少一層）
    burnTick(b, u, who) {
      if (who !== b.player || !(who.state.burn > 0) || !who.alive) return;
      const p = who, n = p.state.burn, want = Math.max(1, Math.round(p.maxHp * 0.04 * n));
      b.damage(u, p, (want + b.defOf(p)) / (1 + u.atk / 100), 1, "（燒傷）");
      p.state.burn = n - 1;
      G.fx(b, { k: "embers", x: p.x, y: p.y, dur: 700 });
      b.checkEnd();
    },
    // 短歇息（使用者 12/3：技能和技能之間停頓一下下）：收刀的一瞬間；連出兩招之後停得比較久。停頓的時候比較容易見切
    async pause(b, u) {
      const S = u.state, D = u.def.rhythm;
      S.combo = (S.combo || 0) + 1;
      const long = S.combo % 2 === 0;
      S.pause = true;
      G.fx(b, { k: "sheath", x: u.x, y: u.y, color: u.def.gurenColor, dur: (long ? D.long : D.short) * 1000 });
      await b.wait(long ? D.long : D.short);
      S.pause = false;
    },
    async approach(b, u, t, want) {
      const d = dist(u.x, u.y, t.x, t.y);
      if (d <= want) return true;
      return b.enemyMoveToward(u, t, want);      // 第三個參數＝停在離目標多遠
    },
  });
  function clampX(b, x) { return Math.min(b.cfg.arena.w - 60, Math.max(60, x)); }
  function clampY(b, y) { return Math.min(b.cfg.arena.h - 50, Math.max(90, y)); }
  function fullLine(b, px, py, ang) {
    const A = b.cfg.arena, L = Math.hypot(A.w, A.h) + 200;
    return { x: px - Math.cos(ang) * L / 2, y: py - Math.sin(ang) * L / 2, ang, length: L };
  }
  function clipToArena(b, l) {
    const A = b.cfg.arena, pts = [];
    for (let k = 0; k <= 1; k += 0.002) { const x = l.x + Math.cos(l.ang) * l.length * k, y = l.y + Math.sin(l.ang) * l.length * k; if (x >= 30 && x <= A.w - 30 && y >= 30 && y <= A.h - 30) pts.push({ x, y }); }
    return pts.length ? [pts[0], pts[pts.length - 1]] : [{ x: l.x, y: l.y }, { x: l.x, y: l.y }];
  }
  // 一個回合：行動點很多、連續出手，招和招之間停一下；每 ult.every 回合放一次大招
  async function turn(b, u, ai, pick) {
    const S = u.state, D = u.def;
    S.dodges = 0; S.combo = 0; S.used = {};
    S.turns = (S.turns || 0) + 1;
    if (S.turns % D.ultEvery === 0) { await ai.ult(b, u); if (u.alive && !b.dead && b.phase !== "over") await G.pause(b, u); }
    let guard = 0;
    while (u.ap > 0 && u.alive && !b.dead && b.phase !== "over" && guard++ < 12) {
      const t = b.aggroTarget(u); if (!t) break;
      const act = pick(t, dist(u.x, u.y, t.x, t.y));
      if (!act) break;
      const before = u.ap;
      if (act === "move") { if (!(await G.approach(b, u, t, ai.want(u))) || u.ap === before) break; b.emit(); await b.wait(0.12); continue; }
      S.used[act] = (S.used[act] || 0) + 1;
      await ai[act](b, u, t);
      b.emit();
      if (u.ap === before) break;
      if (u.ap > 0) await G.pause(b, u);
    }
    u.ap = 0;
  }
  const chance = (p) => Math.random() < p;

  // ===== 村正（鬼原）：鬼火、鬼 =====
  //   鬼火橫斬（前方扇形・燒傷）、修羅鬼步（直線突進，路上留下鬼火・燒傷）、百鬼燈籠（你周圍浮起幾盞鬼火燈籠，一盞一盞炸開・燒傷）
  //   鬼居合（兩條全圖的預覽線，一刀同時切開）；大招「羅生森羅焰」：背景浮現燒著的羅生門，六條線一刀切開，線和線交叉的地方再炸出鬼火
  R.AI.swMuramasa = {
    onAnyTurnStart: (b, u, who) => G.burnTick(b, u, who),
    react: (b, u, hits, info) => G.react(b, u, hits, info),
    want: (u) => u.def.slash.radius - 50,
    async takeTurn(b, u) {
      const D = u.def, S = u.state;
      await turn(b, u, this, (t, d) => {
        const n = (k) => S.used[k] || 0;
        if (!n("iai") && u.ap >= D.iai.ap && chance(d > D.slash.radius + 40 ? 0.45 : 0.2)) return "iai";
        if (!n("lantern") && u.ap >= D.lantern.ap && d > 140 && chance(0.35)) return "lantern";
        if (n("slash") < 2 && d <= D.slash.radius + 10 && u.ap >= D.slash.ap) return "slash";      // 同一招一回合最多兩次，換別的招
        if (!n("lantern") && u.ap >= D.lantern.ap) return "lantern";
        if (!n("step") && d <= D.step.length - 40 && u.ap >= D.step.ap && chance(0.55)) return "step";
        return u.ap >= 1 ? "move" : null;
      });
    },
    async slash(b, u, t) {
      const D = u.def.slash, ang = Math.atan2(t.y - u.y, t.x - u.x), half = (D.half * Math.PI) / 180;
      b.enemySpend(u, D.ap); u.facing = ang;
      b.say(`${u.name}：${D.name}！`);
      G.fx(b, { k: "draw", x: u.x, y: u.y, ang, hit: now() + D.reaction * 1000, dur: D.reaction * 1000 + 450, radius: D.radius, half });
      await b.telegraph(u, { shape: "sector", x: u.x, y: u.y, ang, half, radius: D.radius, reaction: D.reaction }, { base: D.base, sound: D.sound, label: `${u.name}的${D.name}`, onHit: (p) => G.burn(b, p, 1) });
      b.emit({ type: "sfx", sound: SND.fire, rate: 1.2 });
    },
    // 修羅鬼步：低身往前一竄，穿過你；走過的路燒著鬼火
    async step(b, u, t) {
      const D = u.def.step, ang = Math.atan2(t.y - u.y, t.x - u.x), x0 = u.x, y0 = u.y;
      b.enemySpend(u, D.ap); u.facing = ang;
      b.say(`${u.name} 壓低身子——${D.name}！`);
      await b.telegraph(u, { shape: "rect", x: x0, y: y0, ang, length: D.length, width: D.width, reaction: D.reaction }, { base: D.base, sound: D.sound, label: `${u.name}的${D.name}`, onHit: (p) => G.burn(b, p, 1) });
      if (!u.alive) return;
      const to = b.travel(u, { x: x0, y: y0 }, { x: x0 + Math.cos(ang) * D.length, y: y0 + Math.sin(ang) * D.length }, "dash");
      const x = clampX(b, to.x), y = clampY(b, to.y);
      G.fx(b, { k: "streak", x1: x0, y1: y0, x2: x, y2: y, color: "#e8202a", dur: 380, ghost: true });
      G.fx(b, { k: "trail", x1: x0, y1: y0, x2: x, y2: y, dur: 1400 });
      if (!b.blocked(u, x, y)) { u.x = x; u.y = y; b.emit({ type: "move", unit: u }); }
    },
    // 百鬼燈籠：你身邊浮起幾盞鬼火燈籠，一盞接一盞炸開
    async lantern(b, u, t) {
      const D = u.def.lantern;
      b.enemySpend(u, D.ap);
      b.say(`${u.name} 用刀尖點亮了鬼火——${D.name}！`);
      b.emit({ type: "sfx", sound: SND.fire, rate: 0.8 });
      const a0 = Math.random() * Math.PI * 2, pts = [{ x: t.x, y: t.y }];
      for (let i = 0; i < D.n - 1; i++) { const a = a0 + (i / (D.n - 1)) * Math.PI * 2; pts.push({ x: clampX(b, t.x + Math.cos(a) * D.ring), y: clampY(b, t.y + Math.sin(a) * D.ring) }); }
      await Promise.all(pts.map((q, i) => {
        const r = D.reaction + i * D.gap;
        G.fx(b, { k: "lantern", x: q.x, y: q.y, until: now() + r * 1000, dur: r * 1000 + 500, r: D.radius });
        return b.telegraph(u, { shape: "circle", x: q.x, y: q.y, radius: D.radius, reaction: r }, { base: D.base, sound: i ? null : SND.fire, label: `${u.name}的${D.name}`, quiet: i > 0, onHit: (p) => G.burn(b, p, 1) });
      }));
    },
    iai(b, u) { return this.cut(b, u, u.def.iai, false); },
    ult(b, u) { return this.cut(b, u, u.def.ultIai, true); },
    // 鬼居合：一條一條快速閃過（預覽線），最後一刀同時切出所有的線
    //   大招「羅生森羅焰」：背景浮現燒著的羅生門；切開之後，線和線交叉的地方（你附近的幾個）再炸出鬼火
    async cut(b, u, D, ult) {
      const S = u.state, p = b.player, n = D.lines, gap = D.gap, total = n * gap + D.reaction;
      b.enemySpend(u, Math.min(u.ap, D.ap));
      S.busy = true;
      if (ult) {
        b.emit({ type: "bossUlt", unit: u, text: D.name, style: "strong" });
        b.rashomon = { t0: now(), end: 0 };
        G.fx(b, { k: "dark", dur: total * 1000 + 2600, alpha: 0.5 });
        b.say("背景裡燒起了一座門——羅生門。門裡有鬼在看。");
        await b.wait(1.0);
        b.emit({ type: "bossUltEnd" });
      } else b.say(`${u.name} 的刀還在鞘裡——${D.name}！`);
      const lines = [], hits = [];
      const base = Math.random() * Math.PI;
      for (let i = 0; i < n; i++) {
        const ang = base + (i * Math.PI) / n + (Math.random() - 0.5) * 0.35, off = (Math.random() - 0.5) * 2 * D.off;
        const L = fullLine(b, p.x + Math.cos(ang + Math.PI / 2) * off, p.y + Math.sin(ang + Math.PI / 2) * off, ang); lines.push(L);
        const [e0, e1] = clipToArena(b, L), from = i % 2 ? e1 : e0, to = i % 2 ? e0 : e1;
        G.fx(b, { k: "streak", x1: from.x, y1: from.y, x2: to.x, y2: to.y, color: "#e8202a", dur: 380, ghost: true });
        G.fx(b, { k: "iaiLine", x1: e0.x, y1: e0.y, x2: e1.x, y2: e1.y, until: now() + (total - i * gap) * 1000, dur: (total - i * gap) * 1000 + 500 });
        u.x = clampX(b, to.x); u.y = clampY(b, to.y); u.facing = L.ang; b.emit({ type: "move", unit: u });
        b.emit({ type: "sfx", sound: SND.slash, rate: 1.4 });
        hits.push(b.telegraph(u, { shape: "rect", ...L, width: D.width, reaction: total - i * gap, noCover: true }, { base: D.base, sound: i ? null : SND.strong, label: `${u.name}的${D.name}`, quiet: i > 0, onHit: (pp) => G.burn(b, pp, 1) }));
        await b.wait(gap);
      }
      await Promise.all(hits);
      const segs = lines.map((l) => clipToArena(b, l));
      G.fx(b, { k: "iaiCut", lines: segs, dur: 700, big: ult });
      if (ult && u.alive && !b.dead && b.phase !== "over") {
        // 森羅焰：交叉點炸出鬼火（離你近的 D.burst 個）
        const xs = [];
        for (let i = 0; i < segs.length; i++) for (let j = i + 1; j < segs.length; j++) { const q = cross(segs[i], segs[j]); if (q && q.x > 40 && q.x < b.cfg.arena.w - 40 && q.y > 60 && q.y < b.cfg.arena.h - 40) xs.push(q); }
        xs.sort((a, c) => dist(a.x, a.y, p.x, p.y) - dist(c.x, c.y, p.x, p.y));
        const pick = xs.slice(0, D.burst);
        if (pick.length) {
          b.say("線和線交叉的地方，燒起了鬼火——森羅焰！");
          await Promise.all(pick.map((q, i) => {
            G.fx(b, { k: "lantern", x: q.x, y: q.y, until: now() + D.burstReaction * 1000, dur: D.burstReaction * 1000 + 500, r: D.burstR, big: true });
            return b.telegraph(u, { shape: "circle", x: q.x, y: q.y, radius: D.burstR, reaction: D.burstReaction }, { base: D.burstBase, sound: i ? null : SND.fire, label: `${u.name}的森羅焰`, quiet: i > 0, onHit: (pp) => G.burn(b, pp, 1) });
          }));
        }
        b.rashomon.end = now();
      }
      S.busy = false;
      b.say(ult ? "……羅生門燒成了灰。" : "一刀，兩條線同時裂開。");
    },
  };
  function cross(s1, s2) {
    const [a, b2] = s1, [c, d] = s2, r = { x: b2.x - a.x, y: b2.y - a.y }, s = { x: d.x - c.x, y: d.y - c.y }, den = r.x * s.y - r.y * s.x;
    if (Math.abs(den) < 1e-6) return null;
    const t = ((c.x - a.x) * s.y - (c.y - a.y) * s.x) / den, uu = ((c.x - a.x) * r.y - (c.y - a.y) * r.x) / den;
    return t >= 0 && t <= 1 && uu >= 0 && uu <= 1 ? { x: a.x + r.x * t, y: a.y + r.y * t } : null;
  }

  // ===== 天叢雲（物哀）：雷、大蛇 =====
  //   妖雷縱劈（往前的長直線・麻痺）、鳴神（自己周圍一圈落雷・麻痺）、蛇雷（雷做的大蛇從場邊竄出，穿過你・麻痺）、落雷（你周圍三個小圓・麻痺）
  //   大招「鳴雷退八岐」：背景浮現八岐大蛇之畫 → 從不同的角度連續斬去八顆蛇首 → 最後一道大雷劈在大蛇的身體上（畫的中央）
  R.AI.swAmanomurakumo = {
    react: (b, u, hits, info) => G.react(b, u, hits, info),
    want: (u) => u.def.cleave.length - 120,
    async takeTurn(b, u) {
      const D = u.def, S = u.state;
      await turn(b, u, this, (t, d) => {
        const n = (k) => S.used[k] || 0;
        if (!n("narukami") && d <= D.narukami.radius - 20 && u.ap >= D.narukami.ap && chance(0.45)) return "narukami";
        if (!n("serpent") && u.ap >= D.serpent.ap && chance(d > D.cleave.length ? 0.5 : 0.25)) return "serpent";
        if (n("cleave") < 2 && d <= D.cleave.length - 40 && u.ap >= D.cleave.ap) return "cleave";      // 同一招一回合最多兩次，換別的招
        if (!n("serpent") && u.ap >= D.serpent.ap) return "serpent";
        if (!n("thunder") && d > D.cleave.length + 120 && u.ap >= D.thunder.ap && chance(0.5)) return "thunder";
        return u.ap >= 1 ? "move" : null;
      });
    },
    async cleave(b, u, t) {
      const D = u.def.cleave, ang = Math.atan2(t.y - u.y, t.x - u.x);
      b.enemySpend(u, D.ap); u.facing = ang;
      b.say(`${u.name}：${D.name}！`);
      await b.telegraph(u, { shape: "rect", x: u.x, y: u.y, ang, length: D.length, width: D.width, reaction: D.reaction }, { base: D.base, sound: D.sound, label: `${u.name}的${D.name}`, onHit: (p) => G.paralyze(b, p) });
      G.fx(b, { k: "bolt", x1: u.x, y1: u.y, x2: u.x + Math.cos(ang) * D.length, y2: u.y + Math.sin(ang) * D.length, dur: 420 });
      G.fx(b, { k: "bolt", x1: u.x + Math.cos(ang) * D.length, y1: -40, x2: u.x + Math.cos(ang) * D.length, y2: u.y + Math.sin(ang) * D.length, dur: 380 });
      b.emit({ type: "sfx", sound: SND.bolt, rate: 1.3 });
    },
    // 鳴神：把刀插進地面，自己周圍一圈落雷
    async narukami(b, u) {
      const D = u.def.narukami;
      b.enemySpend(u, D.ap);
      b.say(`${u.name} 把刀插進地面——${D.name}！`);
      await b.telegraph(u, { shape: "circle", x: u.x, y: u.y, radius: D.radius, reaction: D.reaction }, { base: D.base, sound: D.sound, label: `${u.name}的${D.name}`, onHit: (p) => G.paralyze(b, p) });
      G.fx(b, { k: "ring", x: u.x, y: u.y, r: D.radius, dur: 600 });
      b.emit({ type: "sfx", sound: SND.bolt, rate: 0.9 });
    },
    // 蛇雷：雷做成的大蛇從場邊的雲裡竄出來，一路穿過你
    async serpent(b, u, t) {
      const D = u.def.serpent, ang = Math.random() * Math.PI * 2, L = fullLine(b, t.x, t.y, ang), [e0, e1] = clipToArena(b, L);
      b.enemySpend(u, D.ap);
      b.say(`雲裡傳來蛇的嘶聲——${D.name}！`);
      G.fx(b, { k: "serpentWarn", x: e0.x, y: e0.y, ang, until: now() + D.reaction * 1000, dur: D.reaction * 1000 });
      await b.telegraph(u, { shape: "rect", ...L, width: D.width, reaction: D.reaction, noCover: true }, { base: D.base, sound: D.sound, label: D.name, onHit: (p) => G.paralyze(b, p) });
      G.fx(b, { k: "serpent", x1: e0.x, y1: e0.y, x2: e1.x, y2: e1.y, dur: 650 });
      b.emit({ type: "sfx", sound: SND.bolt, rate: 0.75 });
    },
    async thunder(b, u, t) {
      const D = u.def.thunder;
      b.enemySpend(u, D.ap);
      b.say(`${u.name} 把刀舉向雲裡——${D.name}！`);
      const pts = [{ x: t.x, y: t.y }]; for (let i = 0; i < 2; i++) { const a = Math.random() * Math.PI * 2; pts.push({ x: clampX(b, t.x + Math.cos(a) * D.spread), y: clampY(b, t.y + Math.sin(a) * D.spread) }); }
      await Promise.all(pts.map((q, i) => b.wait(i * 0.12).then(() => b.telegraph(u, { shape: "circle", x: q.x, y: q.y, radius: D.radius, reaction: D.reaction }, { base: D.base, sound: i ? null : D.sound, label: `${u.name}的${D.name}`, quiet: i > 0, onHit: (p) => G.paralyze(b, p) }))));
      for (const q of pts) G.fx(b, { k: "bolt", x1: q.x, y1: -40, x2: q.x, y2: q.y, dur: 380 });
    },
    // 鳴雷退八岐
    async ult(b, u) {
      const D = u.def.orochi, A = b.cfg.arena, S = u.state;
      S.busy = true;
      b.enemySpend(u, Math.min(u.ap, D.ap));
      b.emit({ type: "bossUlt", unit: u, text: D.name, style: "strong" });
      const heads = [];
      for (let i = 0; i < D.heads; i++) { const a = -Math.PI / 2 + ((i + 0.5) / D.heads) * Math.PI * 2; heads.push({ x: A.w / 2 + Math.cos(a) * (A.w / 2 - 110), y: A.h / 2 + 20 + Math.sin(a) * (A.h / 2 - 90), a, cut: 0 }); }
      b.orochi = { t0: now(), heads, end: 0 };
      b.say("戰場的背景浮現出一幅畫——八顆頭的大蛇，從雲裡探了出來。");
      b.emit({ type: "sfx", sound: SND.bolt, rate: 0.6 });
      await b.wait(1.6);
      b.emit({ type: "bossUltEnd" });
      const left = heads.slice();
      for (let i = 0; i < D.heads && u.alive && !b.dead && b.phase !== "over"; i++) {
        // 下一個頭：挑「斬過去的路線」離你最近的那兩個裡隨機一個（才會一直逼你移動）
        const p = b.player, sc = left.map((h) => ({ h, d: segDist(p.x, p.y, u.x, u.y, h.x, h.y) })).sort((a, c) => a.d - c.d);
        const h = sc[Math.min(sc.length - 1, Math.floor(Math.random() * 2))].h;
        left.splice(left.indexOf(h), 1);
        const ang = Math.atan2(h.y - u.y, h.x - u.x), L = dist(u.x, u.y, h.x, h.y) + 60, r = i ? D.reaction : D.reaction + 0.35;
        u.facing = ang;
        await b.telegraph(u, { shape: "rect", x: u.x, y: u.y, ang, length: L, width: D.width, reaction: r, noCover: true }, { base: D.base, sound: SND.strong, label: `${u.name}的${D.name}`, quiet: true, onHit: (pp) => G.paralyze(b, pp) });
        G.fx(b, { k: "streak", x1: u.x, y1: u.y, x2: h.x, y2: h.y, color: "#b080ff", dur: 380 });
        G.fx(b, { k: "headCut", x: h.x, y: h.y, ang, dur: 700 });
        G.fx(b, { k: "bolt", x1: h.x, y1: -40, x2: h.x, y2: h.y, dur: 420 });
        b.emit({ type: "sfx", sound: SND.bolt, rate: 1.1 + Math.random() * 0.3 });
        h.cut = now();
        u.x = clampX(b, h.x - Math.cos(ang) * 40); u.y = clampY(b, h.y - Math.sin(ang) * 40); b.emit({ type: "move", unit: u });
        await b.wait(0.12);
      }
      // 退八岐：最後一道大雷劈在大蛇的身體上
      if (u.alive && !b.dead && b.phase !== "over") {
        const cx = A.w / 2, cy = A.h / 2 + 40;
        b.say("八顆頭都落下了——天叢雲把刀指向天空。");
        G.fx(b, { k: "bigWarn", x: cx, y: cy, r: D.finalR, until: now() + D.finalReaction * 1000, dur: D.finalReaction * 1000 });
        await b.telegraph(u, { shape: "circle", x: cx, y: cy, radius: D.finalR, reaction: D.finalReaction, noCover: true }, { base: D.finalBase, sound: SND.bolt, label: `${u.name}的${D.name}`, onHit: (pp) => G.paralyze(b, pp) });
        G.fx(b, { k: "bigBolt", x: cx, y: cy, r: D.finalR, dur: 900 });
      }
      b.orochi.end = now();
      b.say("畫裡的大蛇碎成了雲。");
      S.busy = false;
    },
  };
  function segDist(px, py, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, k = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L));
    return dist(px, py, ax + dx * k, ay + dy * k);
  }

  // ---------- 畫面 ----------
  // 背景：八岐大蛇之畫（水墨＋紫色，畫在單位底下）
  G.drawUnder = (ctx, t, b) => {
    drawRashomon(ctx, t, b);
    const O = b.orochi; if (!O) return;
    const A = b.cfg.arena, el = t - O.t0, fin = O.end ? Math.min(1, (t - O.end) / 1200) : 0;
    if (fin >= 1) { b.orochi = null; return; }
    const k = Math.min(1, el / 1400) * (1 - fin), cx = A.w / 2, cy = A.h / 2 + 40;
    ctx.save(); ctx.globalAlpha = k;
    // 畫框裡的雲和墨
    const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, A.w * 0.6); g.addColorStop(0, "rgba(60,30,90,.55)"); g.addColorStop(1, "rgba(10,6,20,.2)"); ctx.fillStyle = g; ctx.fillRect(0, 0, A.w, A.h);
    for (const h of O.heads) {
      const cutK = h.cut ? Math.min(1, (t - h.cut) / 600) : 0, sw = Math.sin(t / 700 + h.a * 3) * 18;
      // 脖子：從畫中央的身體彎向蛇首（斬斷的話只剩一截）
      const mx = (cx + h.x) / 2 + Math.cos(h.a + Math.PI / 2) * (60 + sw), my = (cy + h.y) / 2 + Math.sin(h.a + Math.PI / 2) * (60 + sw);
      const end = h.cut ? 0.72 : 1, ex = cx + (h.x - cx) * end, ey = cy + (h.y - cy) * end;
      ctx.lineCap = "round"; ctx.strokeStyle = "rgba(20,10,30,.75)"; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo(mx, my, ex, ey); ctx.stroke();
      ctx.strokeStyle = "rgba(120,80,170,.55)"; ctx.lineWidth = 22; ctx.stroke();
      ctx.strokeStyle = "rgba(200,170,240,.35)"; ctx.lineWidth = 3; ctx.setLineDash([4, 10]); ctx.stroke(); ctx.setLineDash([]);   // 鱗片
      // 蛇首（斬斷：往下掉、淡掉）
      if (cutK < 1) {
        ctx.save(); ctx.globalAlpha = k * (1 - cutK); ctx.translate(h.x, h.y + cutK * 60); ctx.rotate(Math.atan2(h.y - my, h.x - mx) + cutK * 1.2);
        ctx.fillStyle = "#2a1640"; ctx.strokeStyle = "#c8a8f0"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-30, -16); ctx.quadraticCurveTo(10, -26, 42, -6); ctx.lineTo(18, 0); ctx.lineTo(42, 8); ctx.quadraticCurveTo(10, 24, -30, 16); ctx.closePath(); ctx.fill(); ctx.stroke();   // 張開的嘴
        ctx.fillStyle = "#ff3a3a"; ctx.beginPath(); ctx.ellipse(8, -10, 4, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "rgba(200,168,240,.8)"; ctx.beginPath(); ctx.moveTo(-14, -16); ctx.lineTo(-24, -30); ctx.moveTo(-4, -18); ctx.lineTo(-10, -34); ctx.stroke();   // 角
        ctx.restore();
      }
    }
    // 中央的身體
    ctx.fillStyle = "rgba(30,14,44,.85)"; ctx.beginPath(); ctx.ellipse(cx, cy, 120, 70, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(200,168,240,.5)"; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  };
  // 背景：燒著的羅生門（村正的大招「羅生森羅焰」）——黑色的大門、兩層屋頂，門柱和屋簷燒著藍紫鬼火，門裡有一雙鬼的眼睛
  function drawRashomon(ctx, t, b) {
    const M = b.rashomon; if (!M) return;
    const A = b.cfg.arena, el = t - M.t0, fin = M.end ? Math.min(1, (t - M.end) / 1500) : 0;
    if (fin >= 1) { b.rashomon = null; return; }
    const k = Math.min(1, el / 1000) * (1 - fin), cx = A.w / 2, base = A.h - 40, W = 620, H = 470;
    ctx.save(); ctx.globalAlpha = k * 0.85;
    ctx.fillStyle = "#140608";
    ctx.fillRect(cx - W / 2 + 40, base - H + 120, 46, H - 120); ctx.fillRect(cx + W / 2 - 86, base - H + 120, 46, H - 120);      // 門柱
    ctx.fillRect(cx - 120, base - H + 160, 30, H - 160); ctx.fillRect(cx + 90, base - H + 160, 30, H - 160);
    for (const [y, w, h] of [[base - H + 110, W + 80, 30], [base - H + 40, W - 60, 26]]) { ctx.beginPath(); ctx.moveTo(cx - w / 2, y + h); ctx.quadraticCurveTo(cx, y - 18, cx + w / 2, y + h); ctx.lineTo(cx + w / 2 - 30, y + h + 14); ctx.lineTo(cx - w / 2 + 30, y + h + 14); ctx.closePath(); ctx.fill(); }   // 兩層屋頂
    ctx.fillRect(cx - W / 2 + 60, base - H + 150, W - 120, 18);
    // 門裡的鬼：一雙紅眼和兩根角的影子
    const blink = Math.sin(t / 900) > 0.96 ? 0.2 : 1;
    ctx.fillStyle = `rgba(255,40,40,${0.85 * blink})`; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(cx + s * 26, base - 230, 10, 4, s * 0.25, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = "rgba(40,10,14,.9)"; ctx.lineWidth = 8; ctx.lineCap = "round"; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s * 40, base - 270); ctx.quadraticCurveTo(cx + s * 60, base - 310, cx + s * 50, base - 340); ctx.stroke(); }
    // 鬼火沿著屋簷和門柱燒
    for (let i = 0; i < 14; i++) { const x = cx - W / 2 + 30 + (i / 13) * W - 60 * Math.sin(i), y = i % 2 ? base - H + 120 : base - H + 50; ctx.globalAlpha = k * (0.6 + 0.4 * Math.sin(t / 200 + i)); onibi(ctx, x + 30, y, 10 + (i % 3) * 3, t + i * 77); }
    for (let i = 0; i < 6; i++) { const x = i < 3 ? cx - W / 2 + 63 : cx + W / 2 - 63, y = base - 60 - (i % 3) * 110; ctx.globalAlpha = k * 0.8; onibi(ctx, x, y, 12, t + i * 120); }
    ctx.restore();
  }
  // 上層：刀光、殘影、電光、鬼火
  G.drawTop = (ctx, t, b, H) => {
    const L = b.gurenFx; if (!L || !L.length) return;
    const A = b.cfg.arena;
    b.gurenFx = L.filter((f) => t - f.t < (f.dur || 500) || (f.hit && t < f.hit + 500) || (f.until && t < f.until + 500));
    for (const f of L) {
      const el = t - f.t; if (el < 0) continue;
      const q = Math.min(1, el / (f.dur || 500));
      ctx.save();
      if (f.k === "dark") { ctx.globalAlpha = (f.alpha || 0.5) * Math.min(1, el / 300) * Math.min(1, (f.dur - el) / 300); ctx.fillStyle = "#05030a"; ctx.fillRect(0, 0, A.w, A.h); }
      else if (f.k === "streak") {
        // 一閃而過：白芯＋顏色的刀光，後面拖著幾個方塊殘影
        const a = 1 - q; ctx.lineCap = "round";
        ctx.globalAlpha = a; ctx.strokeStyle = f.color || "#fff"; ctx.lineWidth = 10 * a + 2; ctx.beginPath(); ctx.moveTo(f.x1, f.y1); ctx.lineTo(f.x2, f.y2); ctx.stroke();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 3 * a + 1; ctx.stroke();
        if (f.ghost) for (let i = 1; i <= 4; i++) { const kk = i / 5, x = f.x1 + (f.x2 - f.x1) * kk, y = f.y1 + (f.y2 - f.y1) * kk; ctx.globalAlpha = a * 0.35; ctx.fillStyle = f.color || "#fff"; ctx.fillRect(x - 16, y - 16, 32, 32); }
      } else if (f.k === "iaiLine") {
        // 預覽線：細細的紅線，越接近「一刀」越亮
        const left = Math.max(0, f.until - t), on = t < f.until;
        if (on) { const k2 = 1 - Math.min(1, left / 1500); ctx.globalAlpha = 0.35 + 0.55 * k2 + Math.sin(t / 40) * 0.08; ctx.strokeStyle = "#ff2a3a"; ctx.lineWidth = 2 + k2 * 2; ctx.setLineDash([18, 8]); ctx.beginPath(); ctx.moveTo(f.x1, f.y1); ctx.lineTo(f.x2, f.y2); ctx.stroke(); ctx.setLineDash([]); }
      } else if (f.k === "iaiCut") {
        // 一刀：所有的線同時裂開（白光 → 紅色的裂口 → 藍紫鬼火）
        if (!f.shook) { f.shook = true; R.Juice?.hitstop?.(f.big ? 140 : 80); R.Juice?.shake?.(f.big ? 0.8 : 0.4); R.Juice?.flashScreen?.("#fff", f.big ? 260 : 160, f.big ? 0.5 : 0.3); }
        for (const [e0, e1] of f.lines) {
          ctx.globalAlpha = 1 - q; ctx.lineCap = "round";
          ctx.strokeStyle = "#ff2a3a"; ctx.lineWidth = 14 * (1 - q) + 2; ctx.beginPath(); ctx.moveTo(e0.x, e0.y); ctx.lineTo(e1.x, e1.y); ctx.stroke();
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 4 * (1 - q) + 1; ctx.stroke();
          for (let i = 0; i < 8; i++) { const kk = (i + 0.5) / 8, x = e0.x + (e1.x - e0.x) * kk, y = e0.y + (e1.y - e0.y) * kk - q * 40; ctx.globalAlpha = (1 - q) * 0.8; onibi(ctx, x, y, 7 + (i % 3) * 2, t + i * 90); }
        }
      } else if (f.k === "draw") {
        // 橫斬：倒數時刀上燒著鬼火；打下去的時候，扇形的刀光（藍紫色）
        if (t < f.hit) { const k2 = (t - f.t) / (f.hit - f.t); ctx.globalAlpha = 0.6 + k2 * 0.4; onibi(ctx, f.x + Math.cos(f.ang + 0.6) * 30, f.y + Math.sin(f.ang + 0.6) * 30 - 10, 8 + k2 * 6, t); }
        else {
          const s = Math.min(1, (t - f.hit) / 450), a0 = f.ang - f.half, a1 = f.ang - f.half + (f.half * 2) * Math.min(1, s * 2.5);
          ctx.globalAlpha = 1 - s; ctx.lineCap = "round";
          ctx.strokeStyle = "#7a6aff"; ctx.lineWidth = 18 * (1 - s) + 3; ctx.beginPath(); ctx.arc(f.x, f.y, f.radius * 0.8, a0, a1); ctx.stroke();
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(f.x, f.y, f.radius * 0.8, a0, a1); ctx.stroke();
          for (let i = 0; i < 5; i++) { const a = a0 + (a1 - a0) * (i / 4); onibi(ctx, f.x + Math.cos(a) * f.radius * 0.85, f.y + Math.sin(a) * f.radius * 0.85 - s * 30, 6 + (1 - s) * 5, t + i * 70); }
        }
      } else if (f.k === "embers") { for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; ctx.globalAlpha = 1 - q; onibi(ctx, f.x + Math.cos(a) * 20, f.y - 10 + Math.sin(a) * 10 - q * 40, 6, t + i * 60); } }
      else if (f.k === "bolt") {
        // 電光：鋸齒的紫白閃電
        ctx.globalAlpha = (1 - q) * (Math.sin(t / 25) > -0.3 ? 1 : 0.4);
        bolt(ctx, f.x1, f.y1, f.x2, f.y2, "#c8a0ff", 7, f.t); bolt(ctx, f.x1, f.y1, f.x2, f.y2, "#fff", 2.5, f.t);
      } else if (f.k === "sheath") {
        // 短歇息：收刀的一瞬間，腳下一圈淡淡的光
        ctx.globalAlpha = Math.sin(q * Math.PI) * 0.6; ctx.strokeStyle = f.color || "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(f.x, f.y + 22, 30 + q * 10, 10 + q * 3, 0, 0, Math.PI * 2); ctx.stroke();
      } else if (f.k === "trail") {
        // 修羅鬼步走過的路：一串慢慢熄掉的鬼火
        for (let i = 0; i < 9; i++) { const kk = (i + 0.5) / 9, x = f.x1 + (f.x2 - f.x1) * kk, y = f.y1 + (f.y2 - f.y1) * kk - q * 20; ctx.globalAlpha = (1 - q) * 0.85; onibi(ctx, x, y, 7 + (i % 2) * 3, t + i * 50); }
      } else if (f.k === "lantern") {
        // 鬼火燈籠：浮在空中、慢慢膨脹，時間到炸開
        if (t < f.until) {
          const k2 = 1 - Math.max(0, f.until - t) / (f.until - f.t), bob = Math.sin(t / 220 + f.x) * 5, s = f.big ? 1.3 : 1;
          ctx.globalAlpha = 0.85; ctx.fillStyle = "#3a1010"; ctx.fillRect(f.x - 2, f.y - 62 * s + bob, 4, 10);
          const g = ctx.createRadialGradient(f.x, f.y - 40 * s + bob, 3, f.x, f.y - 40 * s + bob, 24 * s); g.addColorStop(0, "#fff4d8"); g.addColorStop(0.5, `rgba(${200 - k2 * 120},${120 - k2 * 60},255,.95)`); g.addColorStop(1, "rgba(120,60,255,.3)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(f.x, f.y - 40 * s + bob, 15 * s * (1 + k2 * 0.25), 20 * s * (1 + k2 * 0.25), 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "rgba(60,10,20,.8)"; ctx.lineWidth = 1.5; for (const dy of [-10, 0, 10]) { ctx.beginPath(); ctx.moveTo(f.x - 13 * s, f.y - 40 * s + bob + dy * s); ctx.lineTo(f.x + 13 * s, f.y - 40 * s + bob + dy * s); ctx.stroke(); }
          ctx.globalAlpha = 0.4 + k2 * 0.4; ctx.strokeStyle = "#7a6aff"; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.arc(f.x, f.y, f.r * k2, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        } else {
          const s2 = Math.min(1, (t - f.until) / 500);
          if (!f.boom) { f.boom = true; R.Juice?.shake?.(f.big ? 0.3 : 0.15); }
          ctx.globalAlpha = 1 - s2; const g = ctx.createRadialGradient(f.x, f.y, 4, f.x, f.y, f.r * (0.6 + s2 * 0.6)); g.addColorStop(0, "rgba(230,230,255,.9)"); g.addColorStop(0.5, "rgba(110,90,255,.6)"); g.addColorStop(1, "rgba(80,40,200,0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.6 + s2 * 0.6), 0, Math.PI * 2); ctx.fill();
          for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; onibi(ctx, f.x + Math.cos(a) * f.r * s2, f.y + Math.sin(a) * f.r * s2 * 0.6 - s2 * 20, 6, t + i * 40); }
        }
      } else if (f.k === "serpentWarn") {
        // 蛇雷的預兆：場邊的雲裡亮起一雙眼睛
        const k2 = Math.min(1, (t - f.t) / 400); ctx.globalAlpha = k2 * (0.7 + 0.3 * Math.sin(t / 60));
        ctx.fillStyle = "#ffe040"; for (const s of [-1, 1]) { const a = f.ang + Math.PI / 2; ctx.beginPath(); ctx.ellipse(f.x + Math.cos(a) * s * 14, f.y + Math.sin(a) * s * 14, 6, 3, f.ang, 0, Math.PI * 2); ctx.fill(); }
        const g = ctx.createRadialGradient(f.x, f.y, 4, f.x, f.y, 90); g.addColorStop(0, "rgba(150,110,220,.5)"); g.addColorStop(1, "rgba(150,110,220,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, 90, 0, Math.PI * 2); ctx.fill();
      } else if (f.k === "serpent") {
        // 蛇雷：雷做的大蛇從一端竄到另一端（蛇身是閃電，頭在最前面）
        const head = Math.min(1, q * 1.6), tail = Math.max(0, q * 1.6 - 0.6), dx = f.x2 - f.x1, dy = f.y2 - f.y1, ang = Math.atan2(dy, dx);
        const P = (k) => ({ x: f.x1 + dx * k + Math.cos(ang + Math.PI / 2) * Math.sin(k * 18 - t / 60) * 22, y: f.y1 + dy * k + Math.sin(ang + Math.PI / 2) * Math.sin(k * 18 - t / 60) * 22 });
        ctx.globalAlpha = 1 - Math.max(0, q - 0.7) / 0.3; ctx.lineCap = "round"; ctx.lineJoin = "round";
        for (const [col, w] of [["rgba(150,100,255,.6)", 26], ["#c8a0ff", 12], ["#fff", 4]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); for (let k = tail; k <= head; k += 0.01) { const pt = P(k); if (k === tail) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y); } ctx.stroke(); }
        const hp = P(head); ctx.save(); ctx.translate(hp.x, hp.y); ctx.rotate(ang); ctx.fillStyle = "#2a1640"; ctx.strokeStyle = "#e8d8ff"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-26, -14); ctx.quadraticCurveTo(8, -22, 36, -5); ctx.lineTo(14, 0); ctx.lineTo(36, 7); ctx.quadraticCurveTo(8, 20, -26, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffe040"; ctx.beginPath(); ctx.ellipse(6, -9, 4, 2.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        for (let i = 0; i < 3; i++) { const k = tail + (head - tail) * Math.random(), pt = P(k); bolt(ctx, pt.x, pt.y, pt.x + (Math.random() - 0.5) * 80, pt.y + (Math.random() - 0.5) * 80, "#c8a0ff", 2, t + i); }
      } else if (f.k === "ring") {
        // 鳴神：一圈落雷往外炸
        ctx.globalAlpha = 1 - q; ctx.strokeStyle = "#c8a0ff"; ctx.lineWidth = 6 * (1 - q) + 2; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.4 + q * 0.6), 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + f.t, x = f.x + Math.cos(a) * f.r * 0.85, y = f.y + Math.sin(a) * f.r * 0.85; bolt(ctx, x, y - 260, x, y, i % 2 ? "#fff" : "#c8a0ff", 3, f.t + i); }
      } else if (f.k === "bigWarn") {
        // 退八岐的預兆：畫中央越來越亮
        const k2 = Math.min(1, (t - f.t) / (f.until - f.t)); ctx.globalAlpha = 0.3 + k2 * 0.5;
        const g = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, f.r); g.addColorStop(0, `rgba(240,220,255,${0.3 + k2 * 0.5})`); g.addColorStop(1, "rgba(150,100,255,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2); ctx.fill();
        if (Math.random() < 0.3) bolt(ctx, f.x + (Math.random() - 0.5) * 200, -40, f.x + (Math.random() - 0.5) * f.r, f.y - f.r * 0.5, "#c8a0ff", 2, t);
      } else if (f.k === "bigBolt") {
        // 退八岐：好幾道粗大的雷一起劈在大蛇的身體上
        if (!f.shook) { f.shook = true; R.Juice?.hitstop?.(120); R.Juice?.shake?.(0.9); R.Juice?.flashScreen?.("#e8d8ff", 300, 0.6); }
        ctx.globalAlpha = 1 - q;
        for (let i = 0; i < 5; i++) { const x = f.x + (i - 2) * 40; bolt(ctx, x, -60, f.x + (i - 2) * 12, f.y, "#c8a0ff", 14 - Math.abs(i - 2) * 3, f.t + i); bolt(ctx, x, -60, f.x + (i - 2) * 12, f.y, "#fff", 4, f.t + i); }
        ctx.strokeStyle = "#e8d8ff"; ctx.lineWidth = 8 * (1 - q); ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (0.3 + q), 0, Math.PI * 2); ctx.stroke();
      } else if (f.k === "headCut") {
        // 斬去蛇首：交叉的刀光＋往外炸開的電光
        if (!f.shook) { f.shook = true; R.Juice?.shake?.(0.35); R.Juice?.flashScreen?.("#b080ff", 140, 0.25); }
        ctx.globalAlpha = 1 - q; ctx.lineCap = "round";
        for (const s of [-1, 1]) { const a = f.ang + s * 0.7; ctx.strokeStyle = "#e8d8ff"; ctx.lineWidth = 10 * (1 - q) + 2; ctx.beginPath(); ctx.moveTo(f.x - Math.cos(a) * 70, f.y - Math.sin(a) * 70); ctx.lineTo(f.x + Math.cos(a) * 70, f.y + Math.sin(a) * 70); ctx.stroke(); }
        for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + f.t; bolt(ctx, f.x, f.y, f.x + Math.cos(a) * (40 + q * 60), f.y + Math.sin(a) * (40 + q * 60), "#b080ff", 2.5, f.t + i); }
      }
      ctx.restore();
    }
  };
  function onibi(ctx, x, y, r, t) {   // 鬼火：藍紫色的小火焰
    const w = Math.sin(t / 90) * r * 0.25;
    const g = ctx.createRadialGradient(x, y, 1, x, y, r * 1.6); g.addColorStop(0, "rgba(200,220,255,.95)"); g.addColorStop(0.4, "rgba(110,90,255,.75)"); g.addColorStop(1, "rgba(80,40,200,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y - r * 2 + w); ctx.quadraticCurveTo(x + r * 1.3, y, x, y + r); ctx.quadraticCurveTo(x - r * 1.3, y, x, y - r * 2 + w); ctx.fill();
  }
  function bolt(ctx, x1, y1, x2, y2, col, w, seed) {
    const n = 9, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
    let s = Math.floor(seed) % 9973;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280 - 0.5);
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineJoin = "round"; ctx.beginPath(); ctx.moveTo(x1, y1);
    for (let i = 1; i < n; i++) { const k = i / n, o = rnd() * Math.min(60, L * 0.15); ctx.lineTo(x1 + dx * k + nx * o, y1 + dy * k + ny * o); }
    ctx.lineTo(x2, y2); ctx.stroke();
  }

  // ---------- 戰場 ----------
  const T = (R.Terrains = R.Terrains || {});
  // 劍道社的道場：木地板、試合線、竹刀架；外圍一圈走廊
  T.swDojo = {
    bg(g, W, H) {
      g.fillStyle = "#3a2618"; g.fillRect(0, 0, W, H);
      for (let y = 40; y < H - 30; y += 36) { g.fillStyle = (y / 36) % 2 ? "#b88a5a" : "#c4966a"; g.fillRect(40, y, W - 80, 34); }
      g.strokeStyle = "rgba(60,30,10,.25)"; g.lineWidth = 1; for (let x = 40; x < W - 40; x += 160) for (let y = 40; y < H - 30; y += 36) { g.beginPath(); g.moveTo(x + ((y / 36) % 2) * 80, y); g.lineTo(x + ((y / 36) % 2) * 80, y + 34); g.stroke(); }
      g.strokeStyle = "rgba(255,255,255,.65)"; g.lineWidth = 4; g.strokeRect(220, 120, W - 440, H - 200);   // 試合場的白線
      g.strokeStyle = "rgba(200,30,40,.7)"; g.lineWidth = 6; for (const x of [W / 2 - 90, W / 2 + 90]) { g.beginPath(); g.moveTo(x, H / 2 - 20); g.lineTo(x, H / 2 + 20); g.stroke(); }   // 開始線
      g.fillStyle = "#2a1a10"; g.fillRect(0, 0, W, 40); g.fillRect(0, H - 30, W, 30); g.fillRect(0, 0, 40, H); g.fillRect(W - 40, 0, 40, H);   // 走廊
      g.fillStyle = "#e8e0d0"; for (let x = 60; x < W - 60; x += 120) g.fillRect(x, 6, 100, 26);   // 紙拉門
    },
  };
  // 天守閣的頂層：黑瓦、低低的雷雲
  T.swKeep = {
    bg(g, W, H) {
      g.fillStyle = "#1a1626"; g.fillRect(0, 0, W, H);
      for (let y = 60; y < H; y += 44) { g.fillStyle = (y / 44) % 2 ? "#4a4058" : "#544a62"; g.fillRect(30, y, W - 60, 42); }
      g.strokeStyle = "rgba(0,0,0,.3)"; g.lineWidth = 2; for (let x = 30; x < W; x += 60) { g.beginPath(); g.moveTo(x, 60); g.lineTo(x, H); g.stroke(); }
      g.fillStyle = "#8a1a24"; for (const x of [40, W - 60]) g.fillRect(x, 60, 20, H - 60);   // 朱紅的柱子
      g.fillStyle = "#2a2234"; g.fillRect(0, 0, W, 60);
    },
    draw(ctx, now, W, H) {
      // 低低的雷雲：偶爾在雲裡閃一下
      for (let i = 0; i < 6; i++) { const x = ((now / 60 + i * 260) % (W + 300)) - 150, y = 30 + (i % 3) * 18; const gr = ctx.createRadialGradient(x, y, 10, x, y, 160); gr.addColorStop(0, "rgba(70,60,100,.45)"); gr.addColorStop(1, "rgba(70,60,100,0)"); ctx.fillStyle = gr; ctx.fillRect(x - 160, y - 160, 320, 320); }
      const f = Math.sin(now / 1700) * Math.sin(now / 410); if (f > 0.93) { ctx.fillStyle = `rgba(200,170,255,${(f - 0.93) * 3})`; ctx.fillRect(0, 0, W, H); }
    },
  };
})();
