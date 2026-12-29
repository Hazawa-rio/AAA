/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/characters/marika.js": "20261229200206" });
// 角色：瑪莉卡（索德綜合學院埃里托德分校的優秀畢業生，用蛇腹劍）
// 魔力角色：只有在「燃火狀態」下，普攻和所有技能才會花魔力
// 被動「烈火之舞」：燃火狀態下，所有攻擊都會在攻擊範圍留下火焰；敵人在火焰裡移動、或回合開始時站在火焰裡，就會被燒傷（傷害隨攻擊力提高）
// 普攻「鞭打」：細長扇形，甩動蛇腹劍打兩下；燃火時變成「火舌折磨」：範圍更大，一次打四下
// Q「抓取」：伸長蛇腹劍，把遠處的敵人勾到面前（Boss 太重勾不動，只會受傷）
// E「燃起火焰」：花魔力進入燃火狀態；燃火中再用一次＝延長燃火的回合
// W「薩拉曼達」：對前方的圓形範圍連續揮鞭八下
// 數值都是暫定；個性台詞之後由使用者提供
(function () {
  const R = window.RPG;
  R.CHARACTERS = R.CHARACTERS || {};
  const err = (m) => { throw new R.ActionError(m); };
  const DEG = Math.PI / 180;
  const upg = (u) => u.upg || {};
  const dirOf = (u, arg) => {
    const t = arg.target ? arg.target : arg;
    if (!t || !Number.isFinite(t.x)) err("請點選方向");
    const L = Math.hypot(t.x - u.x, t.y - u.y);
    if (L < 1) err("請點選方向");
    return { dx: (t.x - u.x) / L, dy: (t.y - u.y) / L, ang: Math.atan2(t.y - u.y, t.x - u.x) };
  };
  const ablaze = (u) => (u.state.fireTurns || 0) > 0;
  const heavy = (e) => e.def.boss || e.def.bigBar || e.def.trial || e.part || e.def.block;
  const WHIP = "sounds/marika-whip.mp3", FIRE = "sounds/marika-fire.mp3", SLASH = "sounds/ilshu-slash.mp3";
  // 連續揮打：甩鞭聲和揮刀聲交替（蛇腹劍甩出去像鞭子、收回來是劍刃），每一下的間隔對上動畫
  const lashSounds = (b, n, gap = 0.26) => { for (let i = 0; i < n; i++) b.emit({ type: "sfx", sound: i % 2 ? SLASH : WHIP, delay: i * gap }); };

  const C = window.RPG.Data.merge("char.marika", {
    // 戰鬥風格：酒館名牌架上顯示
    // 標籤（酒館的名牌顯示）：定位／攻擊距離／傷害方式
    labels: {},
    style: {},
    stats: {}, // 暫定
    growth: {},
    field: {
      // 探索技能：伸出燃燒的蛇腹劍，在遠處點燃一簇火，把附近的魔物嚇跑（也能點燃機關）
      q: { sound: WHIP, fireSound: FIRE },
    },
    hud: {},

    passive: {
      status(b, u) { const n = u.state.fireTurns || 0; return { text: n > 0 ? `燃火中（還有 ${n} 回合）` : "沒有燃火", on: n > 0 }; },
    },

    upgrades: {
      q: {},
      e: {},
      w: {},
    },

    // ===== 燃火：花魔力 =====
    fireCost(u, base) { return Math.round(base * (R.upHas(upg(u), "steady") ? 0.6 : 1)); },
    // 技能的魔力：燃火中才要付；魔力不夠就照一般版本出招，火也會熄
    costOf(b, u, base) { if (!ablaze(u)) return 0; const c = this.fireCost(u, base); return u.mp >= c ? c : 0; },
    useFire(b, u, base) {
      if (!ablaze(u)) return false;
      const c = this.fireCost(u, base);
      if (u.mp >= c) return true;
      u.state.fireTurns = 0;
      b.say(`${u.name} 的魔力不夠了，劍上的火熄了`); b.emit({ type: "buff", unit: u, text: "火熄了", color: "#8a8478" }); b.bark(u, "out", 0.4);
      return false;
    },
    // 烈火之舞：在攻擊範圍留下火焰
    leaveFire(b, u, x, y, big = 1) {
      const P = this.passive, up = upg(u);
      const r = P.radius * (R.upHas(up, "wildfire") ? 1.4 : 1) * big, turns = P.turns + (R.upHas(up, "embers") ? 1 : 0);
      b.zones.push({ id: "fz" + Math.random().toString(36).slice(2, 7), type: "fire", owner: u, x, y, r, base: P.base, turnsLeft: turns, burned: {} });
    },
    burn(b, z, e) {
      const key = `${e.id}:${b.round}`;
      if (z.burned[key]) return;
      z.burned[key] = 1;
      b.emit({ type: "buff", unit: e, text: "燒傷", color: "#e8781e" });
      if (b.player.alive) b.bark(b.player, "burn", 0.3);
      b.damage(b.player, e, z.base, 1, "（烈火之舞・燒傷）");
    },
    inFire(b, x, y, r) { return b.zones.filter((z) => z.type === "fire" && z.owner?.team !== "enemy" && R.dist(z.x, z.y, x, y) <= z.r + r * 0.5); },
    // 敵人移動：走進或穿過火焰就燒傷
    onEnemyAction(b, e, from) {
      if (!from || !e.alive) return;
      for (const z of b.zones) if (z.type === "fire" && z.owner?.team !== "enemy" && R.geo.pointSeg(z.x, z.y, from.x, from.y, e.x, e.y) <= z.r + e.r * 0.5) this.burn(b, z, e);
    },
    onTurnStart(b, unit) {
      if (unit === b.player) {
        unit.state.freeWhip = false;
        if (ablaze(unit)) { unit.state.fireTurns--; if (!unit.state.fireTurns) { R.Engravings?.fire(b, unit, "fireOut", { leaveFire: (x, y, k) => C.leaveFire(b, unit, x, y, k) }); b.bark(unit, "out", 0.4); b.say(`${unit.name} 劍上的火熄了`); b.emit({ type: "buff", unit, text: "火熄了", color: "#8a8478" }); } }
        return;
      }
      if (unit.team === "enemy" && unit.alive) for (const z of this.inFire(b, unit.x, unit.y, unit.r)) this.burn(b, z, unit);
    },
    outgoingMult(b, src) { return ablaze(src) && R.upHas(upg(src), "frenzy") ? { mult: 1.15, note: "（狂熱）" } : null; },


    skills: {
      // ---------- 普攻 鞭打（燃火：火舌折磨） ----------
      whip: {
           sound: WHIP, fireSound: FIRE,
        lit(b, u) { return ablaze(u) && u.mp >= C.fireCost(u, this.mp); },
        shape(b, u, arg) {
          const d = dirOf(u, arg), f = this.lit(b, u);
          return { shape: "sector", x: u.x, y: u.y, ang: d.ang, half: (f ? this.fireHalfDeg : this.halfDeg) * DEG, radius: f ? this.fireRadius : this.radius };
        },
        status(b, u) {
          const f = this.lit(b, u), r = f ? this.fireRadius : this.radius, half = (f ? this.fireHalfDeg : this.halfDeg) * DEG, mp = C.costOf(b, u, this.mp);
          const free = u.state.freeWhip;     // 命路「迴旋連斬」：抓取後的下一次普攻不花行動點
          return { ready: true, cost: free ? 0 : this.ap, mp, label: f ? this.fireName : this.name, note: [f ? `${mp} MP` : "", free ? "免費" : ""].filter(Boolean).join("・") || undefined, aim: { type: "enemy", range: r, free: true, sector: { radius: r, half } } };
        },
        predict(b, u, arg) {
          const t = arg.target;
          if (t && (!t.alive || t.team === u.team)) err("請點選一個敵人");
          const sec = this.shape(b, u, arg);
          if (t && b.reach(u, t) > sec.radius) err("距離太遠");
          return b.targetsFor(u).filter((e) => R.geo.inSector(e.x, e.y, sec, e.r));
        },
        preview(b, u, arg) { return { shapes: [this.shape(b, u, arg)], hits: this.predict(b, u, arg) }; },
        use(b, u, arg) {
          const fire = C.useFire(b, u, this.mp), sec = this.shape(b, u, arg), n = fire ? this.fireHits + (R.upHas(upg(u), "mk_frenzy") ? 1 : 0) : this.hits;
          const free = u.state.freeWhip; u.state.freeWhip = false;
          u.facing = sec.ang;
          b.say(`${u.name} ${fire ? "甩動燃燒的蛇腹劍——「火舌折磨」" : "甩動蛇腹劍「鞭打」"}${free ? "（迴旋連斬：不花行動點）" : ""}`);
          b.bark(u, fire ? "fireWhip" : "whip");
          lashSounds(b, n);
          if (fire) b.emit({ type: "sfx", sound: this.fireSound });
          b.emit({ type: "lash", x: u.x, y: u.y, ang: sec.ang, half: sec.half, radius: sec.radius, hits: n, fire });
          const hits = b.targetsFor(u).filter((e) => R.geo.inSector(e.x, e.y, sec, e.r));
          if (!hits.length) { b.say("……揮空了"); b.emit({ type: "miss", x: u.x + Math.cos(sec.ang) * sec.radius * 0.7, y: u.y + Math.sin(sec.ang) * sec.radius * 0.7 }); }
          // 每一下的傷害數字跟著動畫一下一下跳出來
          for (let i = 0; i < n; i++) { b.hitDelay = i * 0.26 + 0.12; for (const e of hits) if (e.alive) b.damageOnce(u, e, fire ? this.fireBase + u.atk * this.fireScale : this.base + u.atk * this.atkScale, 1, n > 1 ? `（第 ${i + 1} 下）` : ""); }
          b.hitDelay = 0;
          if (fire) for (const k of [0.45, 0.85]) C.leaveFire(b, u, u.x + Math.cos(sec.ang) * sec.radius * k, u.y + Math.sin(sec.ang) * sec.radius * k, 0.8);
        },
      },

      // ---------- Q 抓取 ----------
      grab: {
           sound: WHIP,
        rng(u) { return this.range * (R.upHas(upg(u), "longChain") ? 1.35 : 1); },
        path(b, u, arg) {
          const d = dirOf(u, arg), L = this.rng(u);
          let hit = null, t = b.rayCover(u.x, u.y, d.dx, d.dy, L, "line");      // 蛇腹劍伸出去＝直線：被掩體擋住
          for (const e of b.targetsFor(u)) { const h = R.geo.rayCircle(u.x, u.y, d.dx, d.dy, e.x, e.y, e.r + this.width / 2); if (h !== null && h > 0 && h < t) { hit = e; t = h; } }
          return { d, hit, to: { x: u.x + d.dx * t, y: u.y + d.dy * t } };
        },
        status(b, u) {
          const cd = u.cd.grab || 0, mp = C.costOf(b, u, this.mp);
          if (cd > 0) return { ready: false, cost: this.ap, mp, label: this.name, note: `CD ${cd}`, reason: `冷卻中（還要 ${cd} 回合）` };
          return { ready: true, cost: this.ap, mp, label: this.name, note: mp ? `${mp} MP` : undefined, aim: { type: "enemy", range: this.rng(u), free: true } };
        },
        predict(b, u, arg) { const p = this.path(b, u, arg); return p.hit ? [p.hit] : []; },
        preview(b, u, arg) { const p = this.path(b, u, arg); return { shapes: [{ shape: "line", x1: u.x, y1: u.y, x2: p.to.x, y2: p.to.y, width: this.width }], hits: p.hit ? [p.hit] : [] }; },
        use(b, u, arg) {
          const fire = C.useFire(b, u, this.mp), p = this.path(b, u, arg);
          u.facing = p.d.ang;
          b.setCooldown(u, "grab", this.cooldown);
          b.emit({ type: "sfx", sound: this.sound });
          b.emit({ type: "grab", from: { x: u.x, y: u.y }, to: p.to, fire });
          const chain = R.upHas(upg(u), "mk_hook");      // 命路「熾熱鎖鏈」：不用燃火也留下火焰
          if (R.upHas(upg(u), "mk_spin")) u.state.freeWhip = true;
          if ((fire && R.upHas(upg(u), "hotHook")) || chain) for (let k = 0.25; k < 1; k += 0.3) C.leaveFire(b, u, u.x + (p.to.x - u.x) * k, u.y + (p.to.y - u.y) * k, 0.7);
          if (!p.hit) { b.say(`${u.name} 伸長蛇腹劍——什麼都沒勾到`); b.emit({ type: "miss", x: p.to.x, y: p.to.y }); return; }
          const e = p.hit;
          b.say(`${u.name} 伸長蛇腹劍「抓取」${e.name}！`);
          b.bark(u, heavy(e) ? "grabHeavy" : "grab", 0.3);
          if (!heavy(e)) {
            // 勾到面前：沿著直線往回拉，停在第一個能站的位置
            const from = { x: e.x, y: e.y }, want = u.r + e.r + 12;
            let to = from;
            for (let s = want; s < R.dist(u.x, u.y, e.x, e.y); s += 8) { const x = u.x + p.d.dx * s, y = u.y + p.d.dy * s; if (!b.blocked(e, x, y)) { to = { x, y }; break; } }
            if (to !== from) { e.x = to.x; e.y = to.y; b.emit({ type: "leap", unit: e, from, to, duration: 0.25 }); b.emit({ type: "move", unit: e }); }
            if (R.upHas(upg(u), "bind")) { e.state.slowUntil = b.round + 1; e.state.slowMult = 0.5; b.emit({ type: "buff", unit: e, text: "麻痺", color: "#7a3fb0" }); }
          } else b.say(`${e.name} 太重了，勾不動！`);
          b.damage(u, e, this.base);
          if (fire || chain) C.leaveFire(b, u, e.x, e.y, 0.8);
          if (R.upHas(upg(u), "spinPull")) {
            const ring = { shape: "circle", x: u.x, y: u.y, radius: 120 };
            b.emit({ type: "lash", x: u.x, y: u.y, ang: p.d.ang, half: Math.PI, radius: 120, hits: 1, fire });
            for (const x of b.targetsFor(u)) if (x.alive && R.dist(x.x, x.y, u.x, u.y) <= ring.radius + x.r) b.damage(u, x, this.base, 1, "（迴旋收劍）");
          }
        },
      },

      // ---------- E 燃起火焰 ----------
      ignite: {
           sound: FIRE,
        status(b, u) {
          const ext = ablaze(u), mp = ext ? C.fireCost(u, this.extendMp) : this.mp;
          if (u.mp < mp) return { ready: false, cost: this.ap, mp, label: ext ? "延續火焰" : this.name, note: `${mp} MP`, reason: "魔力不足" };
          return { ready: true, cost: this.ap, mp, label: ext ? "延續火焰" : this.name, note: `${mp} MP`, aim: { type: "none" } };
        },
        predict() { return []; },
        preview(b, u) { return { shapes: [{ shape: "circle", x: u.x, y: u.y, radius: u.r + 26, color: "#e8781e" }], hits: [] }; },
        use(b, u) {
          const ext = ablaze(u);
          u.state.fireTurns = (ext ? u.state.fireTurns : 0) + this.turns;
          b.bark(u, ext ? "extend" : "ignite");
          b.say(ext ? `${u.name} 往劍上添了一把火：燃火延長到 ${u.state.fireTurns} 回合` : `${u.name} 的蛇腹劍燃起了烈火！（燃火 ${this.turns} 回合）`);
          b.emit({ type: "sfx", sound: this.sound });
          b.emit({ type: "buff", unit: u, text: ext ? "火焰延續" : "燃火！", color: "#e8781e" });
          b.emit({ type: "fxShape", shape: { shape: "circle", x: u.x, y: u.y, radius: 70 }, color: "#e8781e", dur: 600 });
          if (R.upHas(upg(u), "mk_wild")) { C.leaveFire(b, u, u.x, u.y, 1.5); b.say("燎原之焰：腳下燒起一大片火焰"); }   // 命路「燎原之焰」
          R.Engravings?.fire(b, u, "ignite", {});      // 刻印（繪卷-妖狐火）
        },
      },

      // ---------- W 薩拉曼達 ----------
      salamander: {
            sound: WHIP, fireSound: FIRE,
        n(u) { return upg(u).w1 === "dozen" ? 12 : this.hits; },
        // 炙熱燃焰：綁住一個敵人、甩上天、砸回原位
        blaze: {},
        isBlaze(u) { return upg(u).w1 === "stage"; },
        circle(u, arg) { const d = dirOf(u, arg); return { shape: "circle", x: u.x + d.dx * this.dist, y: u.y + d.dy * this.dist, radius: this.radius, ang: d.ang }; },
        status(b, u) {
          const mp = C.costOf(b, u, this.mp);
          if (u.charge < this.charge) return { ready: false, cost: this.ap, mp, label: this.name, note: `${u.charge}/${this.charge}`, reason: `還要 ${this.charge - u.charge} 回合才能使用` };
          if (this.isBlaze(u)) return { ready: true, cost: this.ap, mp, label: "炙熱燃焰", note: mp ? `${mp} MP` : undefined, aim: { type: "enemy", range: this.blaze.range } };
          return { ready: true, cost: this.ap, mp, label: this.name, note: mp ? `${mp} MP` : undefined, aim: { type: "direction" } };
        },
        predict(b, u, arg) {
          if (this.isBlaze(u)) {
            const t = arg.target;
            if (!t || !t.alive || t.team === u.team) err("請點選一個敵人");
            if (b.reach(u, t) > this.blaze.range) err("距離太遠");
            return [t, ...b.targetsFor(u).filter((e) => e !== t && e.alive && R.dist(e.x, e.y, t.x, t.y) <= this.blaze.splash + e.r)];
          }
          const c = this.circle(u, arg); return b.targetsFor(u).filter((e) => R.dist(e.x, e.y, c.x, c.y) <= c.radius + e.r);
        },
        preview(b, u, arg) {
          if (this.isBlaze(u)) { const t = arg.target; return t ? { shapes: [{ shape: "line", x1: u.x, y1: u.y, x2: t.x, y2: t.y, width: 10 }, { shape: "circle", x: t.x, y: t.y, radius: this.blaze.splash }], hits: this.predict(b, u, arg) } : { shapes: [], hits: [] }; }
          const c = this.circle(u, arg); return { shapes: [c], hits: this.predict(b, u, arg) };
        },
        areaCenter(b, u, arg) { if (this.isBlaze(u)) return { x: arg.target.x, y: arg.target.y }; const c = this.circle(u, arg); return { x: c.x, y: c.y }; },
        // 炙熱燃焰：綁住 → 起跳旋轉 → 像火球一樣砸回原位，炸出大片火焰
        useBlaze(b, u, arg) {
          const t = arg.target, B = this.blaze, fire = C.useFire(b, u, this.mp), at = { x: t.x, y: t.y };
          const total = (this.base + u.atk * this.atkScale) * this.hits * B.mult * (fire ? 1.15 : 1);
          u.charge = 0; u.facing = Math.atan2(t.y - u.y, t.x - u.x);
          b.say(`${u.name}：「炙熱燃焰」！`);
          b.bark(u, "ult");
          b.emit({ type: "sfx", sound: WHIP });
          b.emit({ type: "sfx", sound: FIRE, delay: 0.35 });
          b.emit({ type: "sfx", sound: SLASH, delay: B.air - 0.1 });
          // 瑪莉卡起跳，敵人被甩上天
          b.emit({ type: "leap", unit: u, from: { x: u.x, y: u.y }, to: { x: u.x, y: u.y }, duration: B.air, height: 90 });
          b.emit({ type: "mkBlaze", ux: u.x, uy: u.y, tx: at.x, ty: at.y, tid: t.id, air: B.air, splash: B.splash });
          C._blaze = { tid: t.id, until: performance.now() + B.air * 1000 };
          const splash = b.targetsFor(u).filter((e) => e !== t && e.alive && R.dist(e.x, e.y, at.x, at.y) <= B.splash + e.r);
          b.hitDelay = B.air;
          if (t.alive) b.damageOnce(u, t, total, 1, "（炙熱燃焰）");
          for (const e of splash) if (e.alive) b.damageOnce(u, e, total * B.splashMult, 1, "（炙熱燃焰・波及）");
          b.hitDelay = 0;
          setTimeout(() => { if (b.phase !== "over") { C.leaveFire(b, u, at.x, at.y, 1.6); b.emit(); } }, B.air * 1000);
        },
        use(b, u, arg) {
          if (this.isBlaze(u)) return this.useBlaze(b, u, arg);
          const fire = C.useFire(b, u, this.mp), c = this.circle(u, arg), n = this.n(u), base = n > this.hits ? this.dozenBase + u.atk * this.dozenScale : this.base + u.atk * this.atkScale;
          u.charge = 0; u.facing = c.ang;
          b.say(`${u.name}：「薩拉曼達」！`);
          b.bark(u, "ult");
          lashSounds(b, n);
          if (fire) b.emit({ type: "sfx", sound: this.fireSound });
          // 跳到空中，同時甩出三條蛇腹劍
          const air = 0.26 * n + 0.24;
          b.emit({ type: "leap", unit: u, from: { x: u.x, y: u.y }, to: { x: u.x, y: u.y }, duration: air, height: 64 });
          b.emit({ type: "lash", x: u.x, y: u.y, ang: c.ang, half: 0.7, radius: this.dist + this.radius, hits: n, fire, circle: c, multi: 3, lift: 64 });
          const hits = this.predict(b, u, arg);
          for (let i = 0; i < n; i++) { b.hitDelay = i * 0.26 + 0.12; for (const e of hits) if (e.alive) b.damageOnce(u, e, base, 1, `（第 ${i + 1} 下）`); }
          b.hitDelay = 0;
          if (fire) C.leaveFire(b, u, c.x, c.y, c.radius / C.passive.radius);
        },
      },
    },
  });

  // 炙熱燃焰的畫面：蛇腹劍綁住敵人 → 在空中繞著瑪莉卡轉圈（拖著火尾）→ 像火球一樣砸回原位
  C.fxEvents = Object.assign(C.fxEvents || {}, { mkBlaze: (ev) => ev.air * 1000 + 700 });
  const prevDraw = C.drawFx;
  C.drawFx = function (ctx, ev, k, t, H) {
    if (ev.type !== "mkBlaze") return prevDraw?.call(this, ctx, ev, k, t, H);
    const T = ev.air * 1000 + 700, ms = k * T, air = ev.air * 1000;
    const cx = ev.ux, cy = ev.uy - 90 * Math.sin(Math.min(1, ms / air) * Math.PI);        // 瑪莉卡在空中的位置
    ctx.save();
    let fx, fy;
    if (ms < air * 0.18) {            // 綁住：鞭子飛過去
      const q = ms / (air * 0.18);
      fx = ev.tx; fy = ev.ty;
      ctx.strokeStyle = "#e8781e"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(ev.ux, ev.uy); ctx.lineTo(ev.ux + (ev.tx - ev.ux) * q, ev.uy + (ev.ty - ev.uy) * q); ctx.stroke();
    } else if (ms < air * 0.85) {     // 甩上天、繞圈
      const q = (ms - air * 0.18) / (air * 0.67), a0 = Math.atan2(ev.ty - ev.uy, ev.tx - ev.ux), a = a0 + q * Math.PI * 4, rr = 110;
      fx = cx + Math.cos(a) * rr; fy = cy - 60 + Math.sin(a) * rr * 0.6;
      for (let i = 1; i <= 8; i++) { const aa = a - i * 0.18; ctx.fillStyle = `rgba(255,${140 - i * 10},30,${0.5 - i * 0.05})`; ctx.beginPath(); ctx.arc(cx + Math.cos(aa) * rr, cy - 60 + Math.sin(aa) * rr * 0.6, 18 - i, 0, Math.PI * 2); ctx.fill(); }
    } else if (ms < air) {            // 砸回原位
      const q = (ms - air * 0.85) / (air * 0.15), a = Math.atan2(ev.ty - ev.uy, ev.tx - ev.ux) + Math.PI * 4;
      const sx = cx + Math.cos(a) * 110, sy = cy - 60 + Math.sin(a) * 66;
      fx = sx + (ev.tx - sx) * q; fy = sy + (ev.ty - sy) * q;
    }
    if (ms < air) {
      ctx.strokeStyle = "#c8501e"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(fx, fy); ctx.stroke();
      const g = ctx.createRadialGradient(fx, fy, 4, fx, fy, 30); g.addColorStop(0, "rgba(255,240,180,.95)"); g.addColorStop(0.5, "rgba(255,120,30,.85)"); g.addColorStop(1, "rgba(200,40,10,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(fx, fy, 30, 0, Math.PI * 2); ctx.fill();
    } else {                          // 落地：火焰炸開
      const q = (ms - air) / 700;
      ctx.globalAlpha = 1 - q;
      const g = ctx.createRadialGradient(ev.tx, ev.ty, 10, ev.tx, ev.ty, ev.splash * (0.6 + q * 0.6)); g.addColorStop(0, "rgba(255,240,170,.9)"); g.addColorStop(0.5, "rgba(255,120,30,.7)"); g.addColorStop(1, "rgba(200,40,10,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(ev.tx, ev.ty, ev.splash * (0.6 + q * 0.6), 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#7a2a0a"; ctx.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3; ctx.beginPath(); ctx.moveTo(ev.tx + Math.cos(a) * 20, ev.ty + Math.sin(a) * 20); ctx.lineTo(ev.tx + Math.cos(a) * ev.splash * 0.8, ev.ty + Math.sin(a) * ev.splash * 0.8); ctx.stroke(); }
    }
    ctx.restore();
  };
  // 被甩上天的敵人：在空中的時候不畫在原地（由特效畫成火球）
  C.hideUnit = function (b, u, t) { const f = C._blaze; return f && f.tid === u.id && t < f.until; };

  R.CHARACTERS[C.id] = C;
})();
