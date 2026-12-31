/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/characters/cangyou.js": "20261231093811" });
// 角色：蒼幽（神秘的少年，似乎來自某個水族館，和幽靈一樣的魚兒作伴）
// 魔力角色。方塊比較小（和霍夫曼相反）：身體的判定也比較小，比較難被打中
// 被動「安慰劑」：泡泡被魚群吃掉時，自己少量回血
// 普攻「泡沫散射」：前方細長扇形丟出 7 顆泡泡，打中敵人就破裂造成傷害，沒打中的留在場上（敵人走過去會踩破）
// Q「召喚魚群」：左右各召喚一隻幽靈魚（召喚物，會被打死）。魚有自己的回合（排在蒼幽後面），吃掉身邊的泡泡、找敵人撞過去；
//   吃 15 顆泡泡進化成幽靈墨魚（多了遠距離噴墨：麻痺），再吃 15 顆變成幽靈虎鯨（傷害變高，噴墨變成衝刺啃咬）
//   魚群已經在場上時再用一次＝「魚群出擊」：魚群立刻行動一次
// E「海馬先生」：丟出海馬先生，跟著自己或指定的隊友，每次輪到蒼幽時在周圍吐一圈泡泡
// W「蝠鱝夫人」：向前丟出大蝠鱝，撞擊路上的敵人，飛到底向周圍噴射泡泡
// 數值都是暫定；個性台詞之後由使用者提供
(function () {
  const R = window.RPG;
  R.CHARACTERS = R.CHARACTERS || {};
  const err = (m) => { throw new R.ActionError(m); };
  const DEG = Math.PI / 180;
  const upg = (u) => u.upg || {};
  const now = () => performance.now();
  const dirOf = (u, arg) => {
    const t = arg.target ? arg.target : arg;
    if (!t || !Number.isFinite(t.x)) err("請點選方向");
    const L = Math.hypot(t.x - u.x, t.y - u.y);
    if (L < 1) err("請點選方向");
    return { dx: (t.x - u.x) / L, dy: (t.y - u.y) / L, ang: Math.atan2(t.y - u.y, t.x - u.x) };
  };
  const SND = { bubble: "sounds/cangyou-bubbles.mp3", whale: "sounds/cangyou-whale.mp3" };   // 一串泡泡的聲音、鯨魚的歌聲

  // 魚群的三個階段（r＝身體判定；hp＝蒼幽最大生命的比例。魚群會被打死，打死就要重養）
  const STAGES = [
    { name: "幽靈魚", ap: 2, ram: 6, swim: 200, size: 1, r: 11, hp: 0.22 },
    { name: "幽靈墨魚", ap: 3, ram: 8, swim: 220, size: 1.25, r: 16, hp: 0.4, ink: { range: 340, base: 4, slow: 0.6, cd: 2 } },
    { name: "幽靈虎鯨", ap: 4, ram: 13, swim: 260, size: 1.6, r: 26, hp: 0.7, bite: { range: 420, base: 18, cd: 2 } },
    // 專武「滄龍名片」：虎鯨再吃 45 顆泡泡進化成幽靈滄龍（場上只能有一隻）
    { name: "幽靈滄龍", ap: 5, ram: 18, swim: 300, size: 2, r: 34, hp: 1.0, bite: { range: 480, base: 26, cd: 2 } },
  ];
  const MOSA_NEED = 45;
  const hasCard = (u) => (u.items || []).includes("mosaCard");
  const fishOf = (u) => (u.state.fish || []).filter((f) => f.alive);

  const C = window.RPG.Data.merge("char.cangyou", {
    // 戰鬥風格：酒館名牌架上顯示
    // 標籤（酒館的名牌顯示）：定位／攻擊距離／傷害方式
    labels: {},
    style: {},
    stats: {}, // 暫定
    growth: {},
    field: {
      // 探索技能：放出小魚去探路，附近的魔物會跟著小魚走一段距離
      q: { sound: SND.bubble },
    },
    hud: {},

    passive: {
      status(b, u) {
        const fish = fishOf(u);
        return { text: fish.length ? fish.map((f) => `${STAGES[f.stage].name} ${f.eaten}`).join("、") : "還沒有魚群", on: fish.length > 0 };
      },
    },

    upgrades: {
      q: {},
      e: {},
      w: {},
    },


    // ===== 泡泡 =====
    // 場上的泡泡用 b.zones（type: "bubble"），蒼幽的回合數到了就破掉
    bubbles(b) { return b.zones.filter((z) => z.type === "bubble"); },
    dropBubble(b, u, x, y, delay = 0, heal = 0) {
      const A = b.cfg.arena;
      x = Math.max(16, Math.min(A.w - 16, x)); y = Math.max(16, Math.min(A.h - 16, y));
      b.zones.push({ id: "bb" + Math.random().toString(36).slice(2, 7), type: "bubble", owner: u, x, y, r: 14, base: 3, turnsLeft: 3, heal, born: now() + delay * 1000 });
      const all = this.bubbles(b);
      if (all.length > 40) b.zones = b.zones.filter((z) => z !== all[0]);   // 最多 40 顆：最舊的先破
    },
    // 一顆泡泡沿著直線飛：打到第一個敵人就破裂造成傷害，沒打到就留在終點
    shootBubbles(b, u, list, base, note, delay = 0) {
      const out = [];
      for (const s of list) {
        let hit = null, t = b.rayCover(s.x, s.y, s.dx, s.dy, s.len, "shot");      // 投射物：撞到掩體就停在前面
        for (const e of b.targetsFor(u)) { const h = R.geo.rayCircle(s.x, s.y, s.dx, s.dy, e.x, e.y, e.r + 8); if (h !== null && h >= 0 && h < t) { hit = e; t = h; } }
        // 直接射到自己的召喚物（幽靈魚）身上：泡泡破掉，替牠回少量血（比敵人更近才算）
        let friend = null;
        for (const f of fishOf(u)) { if (!f.alive || f.hp >= f.maxHp) continue; const h = R.geo.rayCircle(s.x, s.y, s.dx, s.dy, f.x, f.y, f.r + 8); if (h !== null && h >= 0 && h < t) { friend = f; t = h; hit = null; } }
        out.push({ x1: s.x, y1: s.y, x2: s.x + s.dx * t, y2: s.y + s.dy * t, pop: !!(hit || friend) });
        if (friend) b.heal(friend, Math.max(2, Math.round(friend.maxHp * this.fishHeal)), "（泡泡打在幽靈魚身上）");
        else if (hit) b.damage(u, hit, base, 1, note);
        else this.dropBubble(b, u, s.x + s.dx * t, s.y + s.dy * t, delay + 0.35);
      }
      b.emit({ type: "bubbles", list: out, delay });
      return out.filter((o) => o.pop).length;
    },
    // 敵人走過留在場上的泡泡：踩破
    onEnemyAction(b, e, from) {
      if (!from || !e.alive) return;
      for (const z of this.bubbles(b)) {
        if (R.geo.pointSeg(z.x, z.y, from.x, from.y, e.x, e.y) > z.r + e.r * 0.6) continue;
        b.zones = b.zones.filter((x) => x !== z);
        b.emit({ type: "bubbles", list: [{ x1: z.x, y1: z.y, x2: z.x, y2: z.y, pop: true }] });
        if (e.alive) b.damage(b.player, e, z.base, 1, "（踩破泡泡）");
      }
    },

    // ===== 魚群 =====
    need(u, stage) { const n = (R.upHas(upg(u), "glutton") ? [10, 20] : [15, 30]); return stage === 2 ? n[1] + MOSA_NEED : n[stage]; },
    // 最高能進化到哪一階：有滄龍名片、而且場上還沒有幽靈滄龍 → 3
    maxStage(u, f) { return hasCard(u) && !fishOf(u).some((x) => x !== f && x.stage === 3) ? 3 : 2; },
    eat(b, u, f, test) {
      let n = 0;
      for (const z of this.bubbles(b)) if (z.born <= now() + 2000 && test(z)) { b.zones = b.zones.filter((x) => x !== z); n++; }
      if (!n) return 0;
      f.eaten += n;
      f.munch = now();
      const per = R.upHas(upg(u), "sugar") ? 2 : this.passive.heal;
      if (per > 0 && u.hp < u.maxHp) { b.heal(u, n * per, `（安慰劑：${STAGES[f.stage].name}吃了 ${n} 顆泡泡）`); b.bark(u, "placebo", 0.3); }
      // 一次只進化一階（不會一口氣從小魚跳成虎鯨）：同一回合進化過就等下一回合
      if (f.stage < this.maxStage(u, f) && f.eaten >= this.need(u, f.stage) && f.evoRound !== b.round) {
        f.evoRound = b.round;
        const old = STAGES[f.stage].name;
        f.stage++;
        const S = STAGES[f.stage], mx = Math.max(5, Math.round(u.maxHp * S.hp));
        f.hp += mx - f.maxHp; f.maxHp = mx; f.r = S.r; f.name = S.name; f.maxAp = S.ap;      // 進化：變大、生命上限變高（多出來的直接補上）、行動點變多
        b.say(`${old}進化成了${S.name}！`);
        b.bark(u, f.stage >= 2 ? "evolve2" : "evolve1", 0.4);
        b.emit({ type: "buff", unit: f, text: `進化：${S.name}`, color: "#3a7bd5" });
        b.emit({ type: "fishEvolve", x: f.x, y: f.y, stage: f.stage });
        if (f.stage >= 2) b.emit({ type: "sfx", sound: SND.whale });
      }
      return n;
    },
    // 游到 (x, y)：魚群是場上的單位（會擋路、會被打），被擋住就停在前面一點
    swim(b, f, x, y, dur = 0.45) {
      const A = b.cfg.arena, from = { x: f.x, y: f.y };
      x = Math.max(f.r, Math.min(A.w - f.r, x)); y = Math.max(f.r, Math.min(A.h - f.r, y));
      const L = R.dist(from.x, from.y, x, y);
      if (L < 1) return;
      f.face = Math.atan2(y - from.y, x - from.x);
      const to = b.travel(f, from, { x, y }, "dash");          // 直線游過去：碰到掩體停在前面（不會穿過去）
      if (R.dist(to.x, to.y, from.x, from.y) < 4) return;
      f.x = to.x; f.y = to.y;
      b.emit({ type: "leap", unit: f, from, to, duration: dur, height: 4 });
    },
    // 被魚打到的怪物（不管智力高低）會反擊：下一次行動把那隻魚當成攻擊對象（b.aggroTarget 會先看 provokedBy）
    provoke(b, f, e, amount) {
      if (!amount || !e.alive || !f.alive) return;
      const was = e.state.provokedBy === f && e.state.provokedUntil >= b.round;
      e.state.provokedBy = f; e.state.provokedUntil = b.round + 1;
      if (!was) { b.emit({ type: "buff", unit: e, text: `盯上${f.name}`, color: "#c0392b" }); b.say(`${e.name} 被${f.name}惹火了，下次會先打牠`); }
    },
    // 魚的一個動作，回傳花掉的行動點（0＝沒事做）。ap＝現在還有幾點
    fishAct(b, u, f, i, ap = 9) {
      const S = STAGES[f.stage], mult = (R.upHas(upg(u), "fangs") ? 1.3 : 1) * (f.shelterUntil >= b.round ? C.skills.manta.shelterMult : 1);   // 溫柔庇護：範圍內的魚傷害提高
      // 先吃掉身邊的泡泡（不花行動點）
      this.eat(b, u, f, (z) => R.dist(z.x, z.y, f.x, f.y) <= 120);
      const foes = b.targetsFor(u).filter((e) => e.alive);
      if (!foes.length) {
        // 沒有敵人：去吃最近的泡泡
        const z = this.bubbles(b).sort((a, c) => R.dist(a.x, a.y, f.x, f.y) - R.dist(c.x, c.y, f.x, f.y))[0];
        if (!z) return 0;
        const d = R.dist(z.x, z.y, f.x, f.y), k = Math.min(1, S.swim / d), fx0 = f.x, fy0 = f.y;
        this.swim(b, f, f.x + (z.x - f.x) * k, f.y + (z.y - f.y) * k);
        this.eat(b, u, f, (q) => R.geo.pointSeg(q.x, q.y, fx0, fy0, f.x, f.y) <= 50);
        return 1;
      }
      const e = foes.sort((a, c) => R.dist(a.x, a.y, f.x, f.y) - R.dist(c.x, c.y, f.x, f.y))[0];
      const d = R.dist(e.x, e.y, f.x, f.y), near = e.r + 18 * S.size;
      // 墨魚：遠距離噴墨（麻痺），2 點
      if (S.ink && !f.cd && ap >= 2 && d > 140 && d <= S.ink.range && b.seen(f, e, "shot")) {       // 噴墨＝投射物：掩體後面噴不到
        f.cd = S.ink.cd; f.face = Math.atan2(e.y - f.y, e.x - f.x);
        b.say(`${S.name}朝 ${e.name} 噴墨！`);
        b.emit({ type: "ink", x1: f.x, y1: f.y, x2: e.x, y2: e.y });
        this.provoke(b, f, e, b.damage(u, e, S.ink.base, mult, "（噴墨）"));
        if (e.alive) { e.state.slowUntil = b.round + 1; e.state.slowMult = S.ink.slow; b.emit({ type: "buff", unit: e, text: "麻痺", color: "#2a2a4a" }); }
        return 2;
      }
      // 虎鯨：衝刺啃咬，2 點
      if (S.bite && !f.cd && ap >= 2 && d <= S.bite.range) {
        f.cd = S.bite.cd;
        const fx0 = f.x, fy0 = f.y, ang = Math.atan2(f.y - e.y, f.x - e.x) + [0, -0.7, 0.7][i % 3];
        this.swim(b, f, e.x + Math.cos(ang) * near, e.y + Math.sin(ang) * near, 0.3);
        f.face = Math.atan2(e.y - f.y, e.x - f.x);
        this.eat(b, u, f, (q) => R.geo.pointSeg(q.x, q.y, fx0, fy0, f.x, f.y) <= 60);
        if (R.dist(e.x, e.y, f.x, f.y) > near + 14) { b.say(`${S.name}的衝刺被掩體擋住了`); return 2; }      // 衝刺被掩體擋住：咬不到
        b.say(`${S.name}衝刺啃咬 ${e.name}！`);
        b.emit({ type: "sfx", sound: SND.whale, rate: 1.6 });
        b.emit({ type: "bite", x: e.x, y: e.y, delay: 0.3 });
        this.provoke(b, f, e, b.damage(u, e, S.bite.base, mult, "（衝刺啃咬）"));
        return 2;
      }
      // 已經貼著敵人：撞擊，1 點
      if (d <= near + 6) {
        f.face = Math.atan2(e.y - f.y, e.x - f.x);
        b.emit({ type: "fishRam", x: e.x, y: e.y });
        this.provoke(b, f, e, b.damage(u, e, S.ram, mult, `（${S.name}撞擊）`));
        return 1;
      }
      // 游過去（第二、三隻魚從旁邊繞過去，不會疊在一起），1 點
      const side = [0, -0.7, 0.7][i % 3], ang = Math.atan2(f.y - e.y, f.x - e.x) + side;
      const dest = { x: e.x + Math.cos(ang) * near, y: e.y + Math.sin(ang) * near }, dd = R.dist(dest.x, dest.y, f.x, f.y), k = dd > 0 ? Math.min(1, S.swim / dd) : 0;
      const fx0 = f.x, fy0 = f.y;
      this.swim(b, f, f.x + (dest.x - f.x) * k, f.y + (dest.y - f.y) * k);
      f.face = Math.atan2(e.y - f.y, e.x - f.x);
      this.eat(b, u, f, (q) => R.geo.pointSeg(q.x, q.y, fx0, fy0, f.x, f.y) <= 50);
      return fx0 === f.x && fy0 === f.y ? 0 : 1;     // 被擋住游不動就結束
    },
    // 魚自己的回合：照行動點一個動作一個動作做（小魚 2、墨魚 3、虎鯨 4）
    async summonTurn(b, f) {
      if (f.kind !== "ghostFish") return;
      const u = b.player, i = fishOf(u).indexOf(f);
      if (f.cd > 0) f.cd--;
      { const loss = Math.max(1, Math.round(f.maxHp * this.fishDecay)); if (f.hp > 1) { f.hp = Math.max(1, f.hp - loss); b.emit({ type: "buff", unit: f, text: `損耗 -${loss}`, color: "#6a7a9a" }); } }
      // 命路「海底巡迴」：魚群只在蒼幽身邊繞圈（不去追敵人），順路吃掉身邊的泡泡
      if (R.upHas(upg(u), "cy_patrol")) { this.orbit(b, u); f.ap = 0; return; }
      for (let guard = 0; guard < 8 && f.alive && f.ap > 0; guard++) {
        const cost = this.fishAct(b, u, f, i, f.ap);
        if (!cost) break;
        f.ap -= cost;
        b.emit();
        await b.wait(0.55);
        if (b.phase === "over" || b.dead) return;
      }
      f.ap = 0;
    },
    orbit(b, u) {
      const fs = fishOf(u), base = (b.round || 0) * 0.9;
      fs.forEach((f, i) => {
        const a = base + (i / Math.max(1, fs.length)) * Math.PI * 2, r = this.orbitR + f.r;
        const fx0 = f.x, fy0 = f.y;
        this.swim(b, f, u.x + Math.cos(a) * r, u.y + Math.sin(a) * r, 0.4);
        f.face = a + Math.PI / 2;
        this.eat(b, u, f, (q) => R.dist(q.x, q.y, f.x, f.y) <= 120 || R.geo.pointSeg(q.x, q.y, fx0, fy0, f.x, f.y) <= 50);
      });
    },
    // 魚群出擊：每隻魚馬上做兩個動作（不用行動點）
    schoolAct(b, u) {
      if (R.upHas(upg(u), "cy_patrol")) { this.orbit(b, u); return; }
      fishOf(u).forEach((f, i) => { for (let k = 0; k < 2 && f.alive; k++) if (!this.fishAct(b, u, f, i)) break; });
    },
    // 放出一隻小幽靈魚（場上的召喚物：會被攻擊、會吸引敵人的火力）
    spawnFish(b, u, x, y) {
      const S = STAGES[0], probe = { r: S.r };
      let spot = null;
      for (let k = 0; k < 24 && !spot; k++) { const a = k * 2.4, d = k ? 18 + k * 6 : 0, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; if (!b.blocked(probe, px, py)) spot = { x: px, y: py }; }
      if (!spot) return null;
      const f = b.spawnSpecial("player", "ghostFish", { name: S.name, hp: 1, atk: 0, df: 0, spd: 0, ap: 0, r: S.r }, spot.x, spot.y,
        { summon: true, decoy: true, lowPri: true, owner: u, eaten: 0, stage: 0, cd: 0, face: u.facing ?? -Math.PI / 2, born: Math.random() * 1000 });
      f.maxHp = f.hp = Math.max(5, Math.round(u.maxHp * S.hp)); f.df = u.df; f.r = S.r; f.maxAp = S.ap; f.ap = 0;
      f.spd = u.spd;
      (u.state.fish = fishOf(u)).push(f);
      b.joinOrder(f, u);                      // 排在蒼幽後面，有自己的回合
      return f;
    },
    onSummonDeath(b, f) {
      if (f.kind !== "ghostFish") return;
      const u = b.player;
      u.state.fish = fishOf(u);
      b.say(`${f.name}被打散了……（吃掉的泡泡 ${f.eaten} 顆，要重新養）`);
      if (u.alive) b.bark(u, "fishDie", 0.3);
    },

    // ===== 海馬先生 =====
    // 在 t 的周圍吐一圈泡泡（魚群的食物、踩到會破；強化「療癒的泡泡」：我方碰到會回少量血）
    seahorseBubbles(b, u, t) {
      const sk = this.skills.seahorse, up = upg(u), n = sk.bubbles + (R.upHas(up, "thick") ? 2 : 0), heal = R.upHas(up, "spit") ? sk.touchHeal : 0;
      const r = (t.r || 20) + 46, a0 = (b.round || 0) * 0.7;
      b.emit({ type: "seaPuff", unit: t });
      for (let i = 0; i < n; i++) { const a = a0 + (i / n) * Math.PI * 2; this.dropBubble(b, u, t.x + Math.cos(a) * r, t.y + Math.sin(a) * r, 0.15 + i * 0.08, heal); }
      b.say(`海馬先生在 ${t === u ? u.name : t.name} 的周圍吐出了 ${n} 顆泡泡`);
      R.Engravings?.fire(b, u, "seahorse", { t, r });      // 刻印（人魚的歌）
    },
    // 我方（蒼幽、隊友）碰到會回血的泡泡：泡泡破掉、回少量血（魚群吃掉的不算）
    touchHeal(b, u) {
      for (const z of this.bubbles(b)) {
        if (!(z.heal > 0) || z.born > now()) continue;
        const who = [b.player, ...b.allies().filter((a) => a.kind !== "ghostFish")].find((a) => a.alive && a.hp < a.maxHp && R.dist(a.x, a.y, z.x, z.y) <= z.r + a.r);
        if (!who) continue;
        b.zones = b.zones.filter((x) => x !== z);
        b.emit({ type: "bubbles", list: [{ x1: z.x, y1: z.y, x2: z.x, y2: z.y, pop: true }] });
        b.heal(who, z.heal, "（海馬先生的泡泡）");
      }
    },
    onAction(b, u) { if (u === b.player) this.touchHeal(b, u); },
    onTurnStart(b, unit) {
      if (unit !== b.player) return;
      const h = unit.state.seahorse;
      if (!h) return;
      const t = h.follow?.alive ? h.follow : unit;
      const sk = this.skills.seahorse, up = upg(unit);
      this.seahorseBubbles(b, unit, t);
      if (R.upHas(up, "soothe")) b.heal(t, 3, "（泡泡浴）");
      this.touchHeal(b, unit);
      h.turns--;
      if (h.turns <= 0) { unit.state.seahorse = null; b.say("海馬先生游走了"); }
    },

    skills: {
      // ---------- 普攻 泡沫散射 ----------
      foam: {
           sound: SND.bubble,
        jetFish(b, u) { return R.upHas(upg(u), "cy_patrol") ? fishOf(u).filter((f) => R.dist(f.x, f.y, u.x, u.y) <= this.jetNear + f.r) : []; },
        rays(u, arg) {
          const d = dirOf(u, arg), n = this.count, half = this.halfDeg * DEG, out = [];
          for (let i = 0; i < n; i++) {
            const a = d.ang + (n > 1 ? -half + (2 * half * i) / (n - 1) : 0);
            out.push({ x: u.x, y: u.y, dx: Math.cos(a), dy: Math.sin(a), len: this.range * (0.82 + 0.18 * ((i * 37) % 7) / 6) });
          }
          return { d, out };
        },
        status(b, u) {
          const n = this.jetFish(b, u).length, mp = n * this.jetMp;
          if (n && u.mp < mp) return { ready: false, cost: this.ap, mp, label: this.name, note: `${mp} MP`, reason: "魔力不足（身邊的魚群要噴水柱）" };
          return { ready: true, cost: this.ap, mp: mp || undefined, label: this.name, note: n ? `水柱 ×${n}・${mp} MP` : undefined, aim: { type: "enemy", range: this.range, free: true, sector: { radius: this.range, half: this.halfDeg * DEG } } };
        },
        predict(b, u, arg) {
          const t = arg.target;
          if (t && (!t.alive || t.team === u.team)) err("請點選一個敵人");
          const sec = { x: u.x, y: u.y, ang: dirOf(u, arg).ang, half: this.halfDeg * DEG, radius: this.range };
          return b.targetsFor(u).filter((e) => R.geo.inSector(e.x, e.y, sec, e.r));
        },
        preview(b, u, arg) {
          const { out } = this.rays(u, arg);
          return { shapes: out.map((s) => ({ shape: "line", x1: s.x, y1: s.y, x2: s.x + s.dx * s.len, y2: s.y + s.dy * s.len, width: 12 })), hits: this.predict(b, u, arg) };
        },
        use(b, u, arg) {
          const { d, out } = this.rays(u, arg);
          u.facing = d.ang;
          b.say(`${u.name}「泡沫散射」`);
          b.bark(u, "foam");
          b.emit({ type: "sfx", sound: this.sound });
          const jf = this.jetFish(b, u);
          const n = C.shootBubbles(b, u, out, this.base, "（泡泡破裂）");
          if (!n && !jf.length) b.say("泡泡飄在空中……");
          // 海底巡迴：身邊的每條魚朝同一個方向噴一道水柱（穿過路上的敵人）
          for (const f of jf) {
            const cl = b.clipLine(f, { x: f.x + d.dx * (this.range + 40), y: f.y + d.dy * (this.range + 40) }), x2 = cl.x, y2 = cl.y;      // 水柱＝直線：被掩體擋住
            f.face = d.ang;
            b.emit({ type: "waterJet", x1: f.x, y1: f.y, x2, y2, w: this.jetWidth });
            for (const e of b.targetsFor(u)) if (e.alive && R.geo.pointSeg(e.x, e.y, f.x, f.y, x2, y2) <= this.jetWidth / 2 + e.r) b.damage(u, e, this.jetBase, 1, `（${f.name}的水柱）`);
          }
          if (jf.length) b.say(`海底巡迴：${jf.length} 條魚一起噴出水柱`);
        },
      },

      // ---------- Q 召喚魚群 ----------
      school: {
           sound: SND.bubble,
        slots(u) { return R.upHas(upg(u), "trio") ? 3 : 2; },
        status(b, u) {
          const cd = u.cd.school || 0, n = fishOf(u).length, label = n >= this.slots(u) ? "魚群出擊" : n ? "補充小魚" : this.name;
          if (cd > 0) return { ready: false, cost: this.ap, mp: this.mp, label, note: `CD ${cd}`, reason: `冷卻中（還要 ${cd} 回合）` };
          if (u.mp < this.mp) return { ready: false, cost: this.ap, mp: this.mp, label, note: `${this.mp} MP`, reason: "魔力不足" };
          return { ready: true, cost: this.ap, mp: this.mp, label, note: `${this.mp} MP`, aim: { type: "none" } };
        },
        predict() { return []; },
        preview(b, u) { return { shapes: [{ shape: "circle", x: u.x, y: u.y, radius: 80, color: "#3a7bd5" }], hits: [] }; },
        use(b, u) {
          b.setCooldown(u, "school", this.cooldown);
          b.emit({ type: "sfx", sound: this.sound });
          const have = fishOf(u).length, slots = this.slots(u);
          if (have >= slots) { b.say(`${u.name}：魚群出擊`); C.schoolAct(b, u); return; }
          const a = u.facing ?? -Math.PI / 2, px = -Math.sin(a), py = Math.cos(a);
          const spots = [[px * 60, py * 60], [-px * 60, -py * 60], [-Math.cos(a) * 60, -Math.sin(a) * 60]].slice(0, slots);
          let n = 0;
          for (const [ox, oy] of spots) if (fishOf(u).length < slots && !fishOf(u).some((f) => R.dist(f.x, f.y, u.x + ox, u.y + oy) < 30)) { const f = C.spawnFish(b, u, u.x + ox, u.y + oy); if (f) { n++; b.emit({ type: "summon", unit: f }); } }
          b.say(have ? `${u.name}「召喚魚群」：補了 ${n} 隻小魚` : `${u.name}「召喚魚群」：幽靈魚游了出來`);
          b.bark(u, "school");
        },
      },

      // ---------- E 海馬先生 ----------
      seahorse: {
           sound: SND.bubble,
        pick(b, u, arg) {
          const near = Number.isFinite(arg?.x) ? b.allies().filter((a) => a.alive && R.dist(a.x, a.y, arg.x, arg.y) <= a.r + 30 && R.dist(a.x, a.y, u.x, u.y) <= this.range)[0] : null;
          return near || u;
        },
        status(b, u) {
          const cd = u.cd.seahorse || 0;
          if (cd > 0) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `CD ${cd}`, reason: `冷卻中（還要 ${cd} 回合）` };
          if (u.mp < this.mp) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, reason: "魔力不足" };
          return { ready: true, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, aim: b.allies().length ? { type: "point", range: this.range } : { type: "none" } };
        },
        predict() { return []; },
        preview(b, u, arg) { const t = this.pick(b, u, arg); return { shapes: [{ shape: "circle", x: t.x, y: t.y, radius: (t.r || 20) + 22, color: "#3a7bd5" }], hits: [], allies: [t] }; },
        use(b, u, arg) {
          const t = this.pick(b, u, arg);
          b.setCooldown(u, "seahorse", this.cooldown);
          u.state.seahorse = { follow: t, turns: this.turns + (R.upHas(upg(u), "loyal") ? 2 : 0), born: now() };
          b.emit({ type: "sfx", sound: this.sound });
          b.say(`${u.name} 丟出了海馬先生${t === u ? "" : `，跟著 ${t.name}`}`);
          b.bark(u, t === u ? "seahorseSelf" : "seahorseAlly");
          // 丟出去的時候先吐一次
          C.seahorseBubbles(b, u, t);
        },
      },

      // ---------- W 蝠鱝夫人 ----------
      manta: {
            sound: SND.bubble,
        path(u, arg, b) { const d = dirOf(u, arg), z = { x: u.x + d.dx * this.range, y: u.y + d.dy * this.range }, c = b ? b.clipLine(u, z) : z; return { d, x2: c.x, y2: c.y }; },     // 蝠鱝＝直線：碰到掩體就停在前面
        status(b, u) {
          if (u.charge < this.charge) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `${u.charge}/${this.charge}`, reason: `還要 ${this.charge - u.charge} 回合才能使用` };
          if (u.mp < this.mp) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, reason: "魔力不足" };
          return { ready: true, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, aim: { type: "direction" } };
        },
        predict(b, u, arg) { const p = this.path(u, arg, b); return b.targetsFor(u).filter((e) => R.geo.pointSeg(e.x, e.y, u.x, u.y, p.x2, p.y2) <= this.width / 2 + e.r); },
        preview(b, u, arg) {
          const p = this.path(u, arg, b);
          return { shapes: [{ shape: "line", x1: u.x, y1: u.y, x2: p.x2, y2: p.y2, width: this.width }, { shape: "circle", x: p.x2, y: p.y2, radius: this.sprayLen }], hits: this.predict(b, u, arg) };
        },
        areaCenter(b, u, arg) { const p = this.path(u, arg, b); return { x: p.x2, y: p.y2 }; },
        // ----- 靜謐遊行：即時游動，方向跟著滑鼠 -----
        parade(b, u, arg) {
          const d = dirOf(u, arg), P = { x: u.x, y: u.y, a: d.ang, left: this.paradeLen, speed: 360, fish: [], hit: new Map(), hits: 0, trail: [], t0: now() };
          u.charge = 0; u.facing = d.ang;
          b.say(`${u.name}「蝠鱝夫人」——靜謐遊行！（用滑鼠帶路）`);
          b.bark(u, "ult");
          b.emit({ type: "sfx", sound: SND.whale });
          C._parade = P;
          b.lockUntil = now() + 99999;
          const W = R.CONFIG?.arena?.w || 1280, Hh = R.CONFIG?.arena?.h || 720, sk = this;
          let last = now();
          const tick = () => {
            const tn = now(), dt = Math.min(0.05, (tn - last) / 1000); last = tn;
            if (b.phase === "over" || b.dead) return end();
            const m = R._bMouse;
            if (m?.in) { const want = Math.atan2(m.y - P.y, m.x - P.x); let da = ((want - P.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; P.a += Math.max(-3.2 * dt, Math.min(3.2 * dt, da)); }
            const step = P.speed * dt, nx = P.x + Math.cos(P.a) * step, ny = P.y + Math.sin(P.a) * step;
            // 撞到掩體：停在牆前面（只能轉向），距離照樣扣
            if (!b.coverHit(P, { x: nx, y: ny }, "dash", 20)) { P.x = nx; P.y = ny; }
            P.left -= step;
            if (Math.random() < 0.6) P.trail.push({ x: P.x - Math.cos(P.a) * 40 + (Math.random() - 0.5) * 30, y: P.y - Math.sin(P.a) * 40 + (Math.random() - 0.5) * 30, t: tn, r: 4 + Math.random() * 6 });
            P.trail = P.trail.filter((q) => tn - q.t < 1400);
            // 碰到幽靈魚：加入遊行，游得更遠
            for (const f of fishOf(u)) if (!P.fish.includes(f) && R.dist(f.x, f.y, P.x, P.y) < sk.width / 2 + 24) { P.fish.push(f); P.left += sk.paradePerFish; b.emit({ type: "buff", unit: f, text: "加入遊行", color: "#3a7bd5" }); }
            // 魚群排成一列跟在後面
            P.fish.forEach((f, i) => { const back = 70 + i * 46; f.x = P.x - Math.cos(P.a) * back; f.y = P.y - Math.sin(P.a) * back; f.face = P.a; });
            // 撞到敵人：魚越多越痛；同一個敵人可以連續撞（每 paradeGap 秒一次，使用者 11/22）
            for (const e of b.targetsFor(u)) if (e.alive && tn - (P.hit.get(e.id) ?? -1e9) >= sk.paradeGap * 1000 && R.dist(e.x, e.y, P.x, P.y) <= sk.width / 2 + e.r) {
              P.hit.set(e.id, tn); P.hits++;
              const pw = P.fish.reduce((a, f) => a + [1, 1.6, 2.4, 3.4][f.stage || 0], 0);      // 魚的階段越高，遊行越痛
              b.damage(u, e, sk.base * (1 + 0.35 * pw), 1, `（靜謐遊行・魚群 ${P.fish.length} 隻，階段加成 ${pw.toFixed(1)}）`);
              b.emit({ type: "fishRam", x: e.x, y: e.y });
              R.Engravings?.fire(b, u, "mantaHit", { e, a: P.a });      // 刻印（手推購物車）
            }
            if (P.left <= 0 || P.x < 10 || P.x > W - 10 || P.y < 10 || P.y > Hh - 10) return end();
            b.emit();
            P.timer = setTimeout(tick, 30);
          };
          const end = () => {
            clearTimeout(P.timer);
            P.x = Math.max(20, Math.min(W - 20, P.x)); P.y = Math.max(20, Math.min(Hh - 20, P.y));
            C._parade = null; b.lockUntil = 0;
            if (b.phase === "over") return;
            const n = sk.spray, list = [];
            for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + P.a; list.push({ x: P.x, y: P.y, dx: Math.cos(a), dy: Math.sin(a), len: sk.sprayLen * (0.7 + 0.3 * ((i * 53) % 10) / 10) }); }
            b.emit({ type: "sfx", sound: sk.sound });
            C.shootBubbles(b, u, list, sk.sprayBase, "（蝠鱝噴射的泡泡）", 0);
            b.say(`遊行結束：${P.fish.length} 隻魚一起游、撞了 ${P.hits} 下（${P.hit.size} 個敵人）`);
            if (R.upHas(upg(u), "cy_patrol")) C.orbit(b, u);          // 海底巡迴：遊行結束，魚群回到蒼幽身邊
            b.checkEnd?.();
            b.emit();
          };
          tick();
        },
        shelterFish(b, u, p) { return fishOf(u).filter((f) => R.geo.pointSeg(f.x, f.y, u.x, u.y, p.x2, p.y2) <= this.width / 2 + f.r || R.dist(f.x, f.y, p.x2, p.y2) <= this.sprayLen + f.r); },
        use(b, u, arg) {
          if (upg(u).w1 === "parade") return this.parade(b, u, arg);
          const p = this.path(u, arg, b), hits = this.predict(b, u, arg);
          if (upg(u).w1 === "shelter") {
            const fs = this.shelterFish(b, u, p);
            for (const f of fs) { f.shelterUntil = b.round + this.shelterTurns; b.emit({ type: "buff", unit: f, text: `庇護：傷害 ×${this.shelterMult}`, color: "#3a7bd5" }); }
            if (fs.length) b.say(`溫柔庇護：${fs.length} 隻幽靈魚受到庇護，傷害提高（${this.shelterTurns} 回合）`);
          }
          u.charge = 0; u.facing = p.d.ang;
          b.say(`${u.name}「蝠鱝夫人」！`);
          b.bark(u, "ult");
          b.emit({ type: "sfx", sound: SND.whale });
          b.emit({ type: "manta", x1: u.x, y1: u.y, x2: p.x2, y2: p.y2, cart: !!R.markHas(u, "slCart") });
          for (const e of hits) if (e.alive) b.damage(u, e, this.base, 1, "（蝠鱝撞擊）");
          R.Engravings?.fire(b, u, "manta", { hits, dx: p.d.dx, dy: p.d.dy });      // 刻印（手推購物車：擊退）
          const n = this.spray, list = [];
          for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + p.d.ang; list.push({ x: p.x2, y: p.y2, dx: Math.cos(a), dy: Math.sin(a), len: this.sprayLen * (0.7 + 0.3 * ((i * 53) % 10) / 10) }); }
          setTimeout(() => b.emit({ type: "sfx", sound: this.sound }), 600);
          C.shootBubbles(b, u, list, this.sprayBase, "（蝠鱝噴射的泡泡）", 0.6);
        },
      },
    },

    // ===== 畫面 =====
    fxEvents: {
      waterJet: () => 500,
      bubbles: (ev) => 520,
      ink: () => 600,
      bite: () => 450,
      fishRam: () => 380,
      manta: () => 700,
      mantaSpiral: (ev) => ev.dur * 1000 + 200,
      seaPuff: () => 700,
      fishEvolve: () => 900,
    },
    drawFx(ctx, ev, k, t, H) {
      switch (ev.type) {
        case "waterJet": {
          const q = Math.min(1, k * 2.2), x = ev.x1 + (ev.x2 - ev.x1) * q, y = ev.y1 + (ev.y2 - ev.y1) * q;
          ctx.globalAlpha = 1 - Math.max(0, k - 0.5) * 2;
          H.line(ev.x1, ev.y1, x, y, "rgba(126,200,240,.55)", ev.w);
          H.line(ev.x1, ev.y1, x, y, "rgba(230,248,255,.9)", ev.w * 0.3);
          for (let i = 0; i < 5; i++) drawBubble(ctx, ev.x1 + (x - ev.x1) * (i + 0.5) / 5 + Math.sin(i * 3 + t / 90) * 6, ev.y1 + (y - ev.y1) * (i + 0.5) / 5, 4, t);
          break;
        }
        case "bubbles":
          for (const s of ev.list) {
            const q = Math.min(1, k / 0.7), x = s.x1 + (s.x2 - s.x1) * q, y = s.y1 + (s.y2 - s.y1) * q;
            if (s.pop && q >= 1) { ctx.globalAlpha = 1 - (k - 0.7) / 0.3; for (let i = 0; i < 6; i++) { const a = i * 1.05; H.line(x + Math.cos(a) * 8, y + Math.sin(a) * 8, x + Math.cos(a) * 16, y + Math.sin(a) * 16, "#7ec8f0", 2); } }
            else if (q < 1) { ctx.globalAlpha = 1; drawBubble(ctx, x, y, 9, t); }
          }
          break;
        case "ink": {
          const q = Math.min(1, k * 1.6);
          ctx.globalAlpha = 1 - k * 0.6; H.line(ev.x1, ev.y1, ev.x1 + (ev.x2 - ev.x1) * q, ev.y1 + (ev.y2 - ev.y1) * q, "#2a2a4a", 7);
          if (q >= 1) { ctx.fillStyle = "rgba(30,30,60,.55)"; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(ev.x2 + Math.cos(i * 1.3) * 14, ev.y2 + Math.sin(i * 1.3) * 10, 9, 0, Math.PI * 2); ctx.fill(); } }
          break;
        }
        case "bite": case "fishRam": {
          const big = ev.type === "bite";
          H.circle(ev.x, ev.y, (big ? 34 : 22) + k * 18, big ? "#1f3a8a" : "#7ec8f0", null, big ? 5 : 3);
          if (big) { ctx.strokeStyle = "#e8f4ff"; ctx.lineWidth = 3; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(ev.x + i * 9 - 4, ev.y - 14); ctx.lineTo(ev.x + i * 9, ev.y - 4); ctx.lineTo(ev.x + i * 9 + 4, ev.y - 14); ctx.stroke(); } }
          break;
        }
        case "manta": {
          const q = Math.min(1, k / 0.85), x = ev.x1 + (ev.x2 - ev.x1) * q, y = ev.y1 + (ev.y2 - ev.y1) * q, a = Math.atan2(ev.y2 - ev.y1, ev.x2 - ev.x1);
          ctx.globalAlpha = q >= 1 ? 1 - (k - 0.85) / 0.15 : 0.85;
          if (ev.cart && R.Engravings?.cartArt) R.Engravings.cartArt(ctx, x, y + 34, a, 1.15);      // 刻印「手推購物車」：坐在購物車上
          drawManta(ctx, x, y, a, t);
          break;
        }
        case "mantaSpiral": {
          // 溫柔庇護：從外圍繞著圈游進來，身後一串泡泡
          const q = Math.min(1, k * (ev.dur * 1000 + 200) / (ev.dur * 1000));
          const P = (qq) => { const a = ev.a0 + qq * ev.turns * Math.PI * 2, r = ev.r0 * (1 - qq); return { x: ev.x + Math.cos(a) * r, y: ev.y + Math.sin(a) * r, a: a + Math.PI / 2 }; };
          for (let i = 1; i <= 10; i++) { const qq = q - i * 0.03; if (qq <= 0) break; const p = P(qq); ctx.globalAlpha = 0.6 - i * 0.05; drawBubble(ctx, p.x, p.y, 4 + (i % 3) * 2, t); }
          const p = P(q);
          ctx.globalAlpha = q >= 1 ? 1 - (k * (ev.dur * 1000 + 200) - ev.dur * 1000) / 200 : 0.9;
          drawManta(ctx, p.x, p.y, p.a, t);
          break;
        }
        case "seaPuff": {
          const u = ev.unit;
          for (let i = 0; i < 5; i++) { const q = (k + i * 0.18) % 1; ctx.globalAlpha = 1 - q; drawBubble(ctx, u.x + 26 - q * 26 + Math.sin(i * 2) * 8, u.y - 30 + q * 20, 6 + i, t); }
          H.circle(u.x, u.y, (u.r || 20) + 10 + k * 10, "#7ec8f0", null, 3);
          break;
        }
        case "fishEvolve": H.circle(ev.x, ev.y, 30 + k * 50, "#3a7bd5", null, 4); H.label(STAGES[ev.stage].name, ev.x, ev.y - 40 - k * 20, "#1f3a8a", 14); break;
      }
    },
    // 魚群（召喚物）：自己畫，血條＋吃了幾顆
    drawSummon(ctx, f, t, H) {
      if (f.kind !== "ghostFish") return false;
      const p = H.pos(f), S = STAGES[f.stage], y = p.y + Math.sin(t / 380 + f.born) * 4;
      drawFish(ctx, p.x, y, f.face || 0, f.stage, t, f.munch && t - f.munch < 900);
      const w = 18 + Math.min(S.r, 26) * 1.4, by = p.y + S.r + 14;
      ctx.fillStyle = "rgba(29,29,31,.15)"; ctx.fillRect(p.x - w / 2, by, w, 4);
      ctx.fillStyle = "#3a7bd5"; ctx.fillRect(p.x - w / 2, by, (w * Math.max(0, f.hp)) / f.maxHp, 4);
      ctx.globalAlpha = 0.8; H.label(`${S.name}・${f.eaten}`, p.x, by + 12, "#1f3a8a", 10); ctx.globalAlpha = 1;
      return true;
    },
    summonInfo(f) {
      if (f.kind !== "ghostFish") return null;
      const S = STAGES[f.stage], next = f.stage < C.maxStage(f.owner, f) ? `${C.need(f.owner, f.stage)} 顆進化成${STAGES[f.stage + 1].name}` : "已經是最終型態";
      return [["生命", `${f.hp} / ${f.maxHp}`], ["吃了", `${f.eaten} 顆泡泡（${next}）`], ["行動點", S.ap], ["撞擊", S.ram], ...(S.ink ? [["噴墨", `${S.ink.range} 內，麻痺`]] : []), ...(S.bite ? [["衝刺啃咬", `${S.bite.range} 內，傷害 ${S.bite.base}`]] : []), ["說明", "會吸引敵人的火力；被打死就要重養"]];
    },
    drawBattle(ctx, t, b, H) {
      const u = b.player;
      // 靜謐遊行：泡泡軌跡＋游動中的蝠鱝夫人
      const P = C._parade;
      if (P) {
        for (const q of P.trail) { ctx.globalAlpha = Math.max(0, 1 - (t - q.t) / 1400) * 0.8; drawBubble(ctx, q.x, q.y - (t - q.t) / 40, q.r, t); }
        const cartOn = R.markHas(u, "slCart") && R.Engravings?.cartArt;      // 刻印「手推購物車」：蝠鱝夫人和遊行的魚都坐在購物車上
        if (cartOn) { R.Engravings.cartArt(ctx, P.x, P.y + 34, P.a, 1.15); for (const f of P.fish) if (f.alive) { const fp = H.pos ? H.pos(f) : f; R.Engravings.cartArt(ctx, fp.x, fp.y + 14, P.a, 0.7, true); } }
        ctx.globalAlpha = 0.95; drawManta(ctx, P.x, P.y, P.a, t); ctx.globalAlpha = 1;
        H.label(`遊行中・魚群 ${P.fish.length}`, P.x, P.y - 74, "#1f3a8a", 12);
      }
      // 留在場上的泡泡
      for (const z of b.zones) if (z.type === "bubble" && t >= z.born) { ctx.globalAlpha = z.turnsLeft <= 0 ? 0.55 : 0.9; drawBubble(ctx, z.x, z.y + Math.sin(t / 500 + z.x) * 3, z.r * 0.8, t); }
      ctx.globalAlpha = 1;
      // 海馬先生
      const h = u.state.seahorse;
      if (h) {
        const fo = h.follow?.alive ? h.follow : u, p = H.pos ? H.pos(fo) : fo;
        drawSeahorse(ctx, p.x + (fo.r || 20) + 14, p.y - (fo.r || 20) - 6 + Math.sin(t / 300) * 4, t);
      }
    },
  });

  // ---------- 畫圖 ----------
  function drawBubble(ctx, x, y, r, t) {
    ctx.save();
    ctx.fillStyle = "rgba(170,220,250,.28)"; ctx.strokeStyle = "rgba(90,160,220,.9)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // 魚群：畫的時候頭朝上（-y），再轉到面向的方向。大小照設定圖：小魚 ≈ 40、墨魚 ≈ 62、虎鯨 ≈ 107
  const FILL = "#3f48cc", EDGE = "#8fd3ea";
  function drawFish(ctx, x, y, a, stage, t, munch) {
    if (stage === 3) {               // 幽靈滄龍：舊的滄龍外型、沒有眼睛、幽靈魚的顏色（js/sea-art.js）
      ctx.save();
      const glow = ctx.createRadialGradient(x, y, 4, x, y, 80); glow.addColorStop(0, "rgba(143,211,234,.4)"); glow.addColorStop(1, "rgba(143,211,234,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, 80, 0, Math.PI * 2); ctx.fill();
      R.SeaArt?.draw(ctx, "幽靈滄龍", x, y, 30, a, t, null, 0);
      ctx.restore(); return;
    }
    ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2);
    ctx.globalAlpha *= 0.9;
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, [24, 34, 60][stage]); glow.addColorStop(0, "rgba(143,211,234,.45)"); glow.addColorStop(1, "rgba(143,211,234,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(0, 0, [24, 34, 60][stage], 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = FILL; ctx.strokeStyle = EDGE; ctx.lineWidth = 2; ctx.lineJoin = "round";
    const wag = Math.sin(t / 130);
    if (stage === 0) {
      // 小魚：細長的橢圓身體＋三角形尾巴
      ctx.save(); ctx.translate(0, 9); ctx.rotate(wag * 0.3);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-7.5, 12); ctx.lineTo(7.5, 12); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.ellipse(0, -5, 5.5, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = EDGE; ctx.beginPath(); ctx.arc(-1, -13, 1.4, 0, Math.PI * 2); ctx.fill();
    } else if (stage === 1) {
      // 墨魚：圓角長方形身體，前面四條彎彎的觸手（外側兩條大、內側兩條小）
      ctx.lineWidth = 2.6; ctx.strokeStyle = EDGE;
      for (const [sx, big] of [[-1, 1], [1, 1], [-1, 0], [1, 0]]) {
        const sw = Math.sin(t / 200 + sx + big) * 2;
        ctx.beginPath();
        if (big) { ctx.moveTo(sx * 10, -14); ctx.quadraticCurveTo(sx * 16 + sw, -24, sx * 12 + sw, -33); }
        else { ctx.moveTo(sx * 4, -14); ctx.quadraticCurveTo(sx * 6 + sw, -22, sx * 3, -25); }
        ctx.stroke();
      }
      ctx.lineWidth = 2;
      roundRect(ctx, -12, -14, 24, 42, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = EDGE; ctx.beginPath(); ctx.arc(-6, -6, 1.8, 0, Math.PI * 2); ctx.arc(6, -6, 2.2, 0, Math.PI * 2); ctx.fill();
    } else {
      // 虎鯨：長身體、兩塊淺色眼斑、中間一條白線、會擺動的胸鰭、尾鰭
      const fin = wag * 0.28;
      for (const sx of [-1, 1]) {
        ctx.save(); ctx.translate(sx * 16, -28); ctx.rotate(-sx * (0.45 + fin));
        roundRect(ctx, sx > 0 ? 0 : -10, 0, 10, 34, 3); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      ctx.save(); ctx.translate(0, 44); ctx.rotate(wag * 0.12);
      ctx.beginPath(); ctx.moveTo(0, -4); ctx.quadraticCurveTo(-14, 6, -30, 12); ctx.quadraticCurveTo(-8, 10, 0, 8); ctx.quadraticCurveTo(8, 10, 30, 12); ctx.quadraticCurveTo(14, 6, 0, -4); ctx.fill(); ctx.stroke(); ctx.restore();
      ctx.beginPath(); ctx.moveTo(-17, -40); ctx.quadraticCurveTo(-17, -52, 0, -52); ctx.quadraticCurveTo(17, -52, 17, -40); ctx.lineTo(17, 18); ctx.quadraticCurveTo(10, 34, 3, 44); ctx.lineTo(-3, 44); ctx.quadraticCurveTo(-10, 34, -17, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = EDGE;
      ctx.beginPath(); ctx.ellipse(-10, -38, 2.4, 6, 0, 0, Math.PI * 2); ctx.ellipse(10, -38, 2.4, 6, -0.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -10, 1.8, 15, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (munch) { ctx.strokeStyle = EDGE; ctx.lineWidth = 1.5; const fy = [-20, -36, -54][stage]; ctx.beginPath(); ctx.arc(0, fy, 4, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    ctx.restore();
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }
  function drawSeahorse(ctx, x, y, t) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = "rgba(240,190,90,.9)"; ctx.strokeStyle = "#a8641a"; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -12); ctx.quadraticCurveTo(8, -12, 6, -4); ctx.quadraticCurveTo(2, 2, 5, 8); ctx.quadraticCurveTo(6, 15, 0, 15); ctx.quadraticCurveTo(-4, 12, 0, 10);
    ctx.quadraticCurveTo(-4, 4, -3, -4); ctx.quadraticCurveTo(-4, -10, 0, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, -10); ctx.lineTo(12, -9); ctx.lineTo(6, -6); ctx.fill(); ctx.stroke();     // 嘴
    ctx.fillStyle = "#3a2a10"; ctx.beginPath(); ctx.arc(2, -8, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawBubble(ctx, x + 14, y - 16 - ((t / 40) % 14), 3.5, t);
  }
  // 蝠鱝夫人：淺藍色的大圓弧身體、兩隻大眼睛、一條細長的尾巴（照設定圖，寬約 116）
  function drawManta(ctx, x, y, a, t) {
    const flap = Math.sin(t / 110);
    ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2);
    ctx.strokeStyle = FILL; ctx.lineWidth = 2.5; ctx.lineJoin = "round";
    // 尾巴（細長、彎彎的兩條線）
    ctx.beginPath(); ctx.moveTo(-1, 34);
    for (let i = 1; i <= 8; i++) ctx.lineTo(Math.sin(i * 0.8 + t / 120) * 4 * (i / 8) - 2, 34 + i * 9.5);
    ctx.stroke();
    ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(1, 34);
    for (let i = 1; i <= 8; i++) ctx.lineTo(Math.sin(i * 0.8 + t / 120) * 4 * (i / 8) + 1, 34 + i * 9.5);
    ctx.stroke();
    // 身體：翅尖隨拍動上下
    const tip = 4 + flap * 6;
    ctx.fillStyle = "#9ad8ea"; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-57, 6 + tip);
    ctx.quadraticCurveTo(-60, -22, -30, -32); ctx.quadraticCurveTo(0, -42, 30, -32); ctx.quadraticCurveTo(60, -20, 57, 10 + tip);
    ctx.quadraticCurveTo(54, 21, 44, 18); ctx.quadraticCurveTo(26, 16, 16, 20); ctx.quadraticCurveTo(6, 28, 0, 35);
    ctx.quadraticCurveTo(-6, 28, -16, 18); ctx.quadraticCurveTo(-30, 16, -44, 15); ctx.quadraticCurveTo(-56, 16, -57, 6 + tip);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // 眼睛
    for (const sx of [-1, 1]) {
      ctx.strokeStyle = "#1aa3e8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx * 26, -16, 4.5, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#1aa3e8"; ctx.beginPath(); ctx.arc(sx * 26 + 1, -15, 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  C.drawFishArt = drawFish;          // 給時空用（原始水域：滄游變成幽靈魚、墨魚、虎鯨的演出）
  R.CHARACTERS[C.id] = C;
})();
