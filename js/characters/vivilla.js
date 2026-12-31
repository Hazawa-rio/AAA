/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/characters/vivilla.js": "20261231094032" });
// 角色：薇薇拉（輔助，第一個使用魔力的角色）
// 技能格式同 firsler.js：status / predict / use；status 可以回傳 mp（魔力消耗，由 battle 扣）
// 蘑菇丟出去之後要過一下才爆炸（飛行＋引信），所以爆炸是非同步結算
(function () {
  const R = window.RPG;
  R.CHARACTERS = R.CHARACTERS || {};
  const err = (m) => { throw new R.ActionError(m); };
  const upg = (u) => u.upg || {};
  const traps = (b) => b.zones.filter((z) => z.type === "trap");
  const giantOf = (b) => b.allies().find((a) => a.kind === "giantShroom") || null;
  const healAmt = (u, base) => Math.round(base * (1 + u.atk / 100));
  const alive = (b) => !b.dead && b.phase !== "over";

  // 巨大蘑菇（召喚物）
  const GIANT = { name: "巨大蘑菇", hp: 1, atk: 0, df: 0, spd: 0, ap: 0, r: 30 };

  const C = window.RPG.Data.merge("char.vivilla", {
    // 戰鬥風格：酒館名牌架上顯示
    // 標籤（酒館的名牌顯示）：定位／攻擊距離／傷害方式
    labels: {},
    style: {},
    stats: {}, // 暫定
    growth: {}, // 每升一級（暫定）

    // 被動：血量低於 45% 的目標，治療效果翻倍
    passive: {
      status(b, u) { return { text: "低血量治療 ×2", on: false }; },
    },

    // 個性台詞（不會每次都跳）
    // 戰鬥台詞（barks）在 js/data/lines.js 的 battle（js/lines.js 會放回這裡）
    // 地圖探索：普攻距離、Q（以秒冷卻）
    field: {
      q: {},
    },
    hud: {},

    // ===== 技能強化樹 =====
    upgrades: {
      q: {},
      e: {},
      w: {},
    },


    // 薇薇拉的治療：套用被動「加急治療」；治療別人時可能說台詞
    healTo(b, u, target, amount, note) {
      if (!target.alive || target.hp >= target.maxHp) return 0;
      if (target !== u && target.hp < target.maxHp * this.passive.threshold) { amount *= 2; note += "（加急治療 ×2）"; }
      const n = b.heal(target, amount, note);
      if (n > 0 && target !== u) b.bark(u, "healOther");
      return n;
    },

    init(b, u) {
      u.charge = 0;
      u.state.dose = 0;          // 加大劑量剩幾次
    },

    // 每次行動後：全速奔跑的加速只維持一個行動
    onAction(b, u) {
      if (u.state.sprintNext) {
        u.state.sprintNext = false;
        u.state.speedBoost = this.skills.run.sprintMult;
        b.emit({ type: "buff", unit: u, text: "全速奔跑：速度提升" });
      } else if (u.state.speedBoost) u.state.speedBoost = 0;
    },

    // 任何單位的回合開始：自己回合時巨大蘑菇倒數；敵人回合開始時被胞子打到；陷阱檢查
    onTurnStart(b, unit) {
      const g = giantOf(b);
      if (unit === b.player && g) {
        g.turnsLeft--;
        if (g.turnsLeft <= 0) { b.say("巨大蘑菇枯萎了"); g.hp = 0; b.onDeath(g); }
      }
      if (unit.team === "enemy" && !unit.demon && !unit.cage && g) {
        const B = this.skills.bloom;
        if (R.dist(unit.x, unit.y, g.x, g.y) <= B.sporeRadius + unit.r) this.spore(b, g, [unit]);
      }
      this.checkTraps(b);
    },
    onEnemyAction(b) { this.checkTraps(b); },

    // 巨大蘑菇被打
    onSummonHurt(b, g) {
      if (upg(b.player).w1 === "splash" && g.alive) {
        const B = this.skills.bloom;
        const list = b.enemies().filter((e) => R.dist(e.x, e.y, g.x, g.y) <= B.sporeRadius + e.r);
        b.say("巨大蘑菇被攻擊，噴出胞子！");
        this.spore(b, g, list, true);
      }
    },
    onSummonDeath(b, g) { b.emit({ type: "sfx", sound: this.skills.toss.sounds.boom }); },

    // 胞子：持續傷害＋麻痺（減速）
    spore(b, g, list, burst) {
      const B = this.skills.bloom, u = b.player;
      b.emit({ type: "spore", x: g.x, y: g.y, radius: B.sporeRadius, sound: B.sounds.spore, targets: list });
      for (const e of list) {
        if (!e.alive) continue;
        b.damage(u, e, B.sporeBase, 1, burst ? "（胞子潑灑）" : "（胞子）");
        if (e.alive) this.slow(b, e, B.slowMult);
      }
    },
    slow(b, e, mult) {
      const who = e.parent || e;
      who.state.slowUntil = b.round + 1;
      who.state.slowMult = Math.min(who.state.slowUntil >= b.round && who.state.slowMult ? who.state.slowMult : 1, mult);
      b.emit({ type: "buff", unit: e, text: "麻痺：減速" });
    },

    // 陷阱：範圍內有敵人就爆炸
    checkTraps(b) {
      if (!alive(b)) return;
      for (const z of traps(b)) {
        if (z.fired) continue;
        const near = b.enemies().find((e) => R.dist(e.x, e.y, z.x, z.y) <= z.r + e.r);
        if (near) this.trapBoom(b, z);
      }
    },
    trapBoom(b, z) {
      const u = b.player, S = this.skills.run, up = upg(u);
      z.fired = true;
      b.zones = b.zones.filter((x) => x !== z);
      const radius = z.blast * (z.farm ? S.farmMult : 1);
      b.say(z.farm ? "菇菇農場爆炸了！" : "種下的蘑菇爆炸了！");
      b.emit({ type: "shroomBoom", x: z.x, y: z.y, radius, sound: this.skills.toss.sounds.boom, farm: z.farm });
      for (const e of b.enemies()) {
        if (R.dist(e.x, e.y, z.x, z.y) > radius + e.r) continue;
        b.damage(u, e, S.base, 1, "（菇菇快跑）");
        if (!e.alive) continue;
        this.slow(b, e, S.slowMult);
        if (R.upHas(up, "daze")) {
          const who = e.parent || e;
          who.state.apPenalty = (who.state.apPenalty || 0) + 1;
          b.emit({ type: "buff", unit: e, text: "迷幻：下回合 −1 ★" });
        }
      }
      // 菇菇農場：爆炸時幫我方回血
      if (z.farm) for (const a of [u, ...b.allies()]) if (R.dist(a.x, a.y, z.x, z.y) <= radius + a.r) C.healTo(b, u, a, healAmt(u, S.farmHeal), "（菇菇農場）");
      b.checkEnd();
    },

    skills: {
      // ---------- 普攻 投擲蘑菇 ----------
      toss: {
        sounds: {},
        status(b, u) {
          const n = u.state.dose || 0;
          const note = n ? (R.upHas(upg(u), "hormone") ? "三顆" : `×${this.doseMult(u)}`) : "";
          return { ready: true, cost: this.ap, label: this.name, note, aim: { type: "point", range: this.range, preview: "toss" } };
        },
        doseMult(u) { return R.upHas(upg(u), "concentrate") ? C.skills.dose.multHigh : C.skills.dose.mult; },
        point(b, u, arg) {
          const t = arg.target ? { x: arg.target.x, y: arg.target.y } : arg;
          if (!t || !Number.isFinite(t.x)) err("請點選地面或敵人");
          if (R.dist(u.x, u.y, t.x, t.y) > this.range + (arg.target ? arg.target.r : 0) + 0.5) err("距離太遠");
          const l = b.throwLand(u, t);          // 蘑菇＝投擲物：越得過矮掩體，被高掩體擋住就落在前面
          return { x: l.x, y: l.y };
        },
        // 這一次會丟出哪些蘑菇
        drops(b, u, arg) {
          const p = this.point(b, u, arg);
          if (u.state.dose && R.upHas(upg(u), "hormone")) {
            const a = Math.atan2(p.y - u.y, p.x - u.x), s = this.hormoneSpread;
            return [p, { x: p.x + Math.cos(a + 2.1) * s, y: p.y + Math.sin(a + 2.1) * s }, { x: p.x + Math.cos(a - 2.1) * s, y: p.y + Math.sin(a - 2.1) * s }];
          }
          return [p];
        },
        predict(b, u, arg) {
          const ps = this.drops(b, u, arg);
          return b.enemies().filter((e) => ps.some((p) => R.dist(e.x, e.y, p.x, p.y) <= this.radius + e.r));
        },
        origins(b, u) { return [{ x: u.x, y: u.y }]; },
        areaCenter(b, u, arg) { return this.point(b, u, arg); },
        use(b, u, arg) {
          const ps = this.drops(b, u, arg), up = upg(u);
          let mult = 1;
          const dosed = (u.state.dose || 0) > 0;
          if (dosed) {
            if (!R.upHas(up, "hormone")) mult = this.doseMult(u);
            u.state.dose--;
          }
          u.facing = Math.atan2(ps[0].y - u.y, ps[0].x - u.x);
          b.say(`${u.name} 丟出${ps.length > 1 ? "三顆" : ""}蘑菇${mult > 1 ? `（加大劑量 ×${mult}）` : ""}`);
          b.emit({ type: "sfx", sound: this.sounds.throw });
          for (const p of ps) b.emit({ type: "shroomThrow", from: { x: u.x, y: u.y }, to: p, flight: this.flight, fuse: this.fuse, radius: this.radius });
          // 菇菇農場：丟在種下的蘑菇上
          if (R.upHas(up, "farm")) for (const z of traps(b)) {
            if (!z.farm && ps.some((p) => R.dist(p.x, p.y, z.x, z.y) <= z.r + 10)) {
              z.farm = true;
              b.say("種下的蘑菇變成了菇菇農場！");
              b.emit({ type: "buff", unit: { x: z.x, y: z.y, r: 10 }, text: "菇菇農場" });
            }
          }
          this.explodeLater(b, u, ps, mult, dosed && R.upHas(up, "reflux"));
        },
        async explodeLater(b, u, ps, mult, reflux) {
          await b.wait(this.flight + this.fuse);
          if (!alive(b)) return;
          let hitEnemy = false;
          for (const p of ps) {
            b.emit({ type: "shroomBoom", x: p.x, y: p.y, radius: this.radius, sound: this.sounds.boom });
            R.Engravings?.fire(b, u, "shroomBoom", { x: p.x, y: p.y, r: this.radius });      // 刻印（曼德拉草）
            for (const e of b.targetsFor(u)) {
              if (!e.alive || R.dist(e.x, e.y, p.x, p.y) > this.radius + e.r) continue;
              b.damage(u, e, this.base, mult, mult > 1 ? `（加大劑量 ×${mult}）` : "");
              hitEnemy = hitEnemy || !e.demon;
              if (e.alive && !e.cage && !e.npc) {
                e.state.defDownUntil = b.round + 1;
                e.state.defDownMult = this.defDownMult;
                b.emit({ type: "buff", unit: e, text: "破防" });
              }
            }
            // 炸到我方：回血（巨大蘑菇要有「欣欣向榮」）
            if (u.alive && R.dist(u.x, u.y, p.x, p.y) <= this.radius + u.r) C.healTo(b, u, u, healAmt(u, this.heal * mult), "（蘑菇）");
            const g = giantOf(b);
            if (g && upg(u).w1 === "thrive" && R.dist(g.x, g.y, p.x, p.y) <= this.radius + g.r) C.healTo(b, u, g, healAmt(u, this.heal * mult * 2), "（欣欣向榮）");
          }
          if (reflux && hitEnemy) {
            const n = Math.min(u.maxMp - u.mp, C.skills.dose.refluxMp);
            if (n > 0) { u.mp += n; b.say(`魔力回流：回復 ${n} 點魔力`); b.emit({ type: "mpRegen", unit: u, amount: n }); }
          }
          C.checkTraps(b);
          b.checkEnd();
          b.emit();
        },
      },

      // ---------- Q 菇菇快跑 ----------
      run: {
        status(b, u) {
          const cd = u.cd.run || 0;
          if (cd > 0) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `CD ${cd}`, reason: `冷卻中（還要 ${cd} 回合）` };
          if (u.mp < this.mp) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, reason: "魔力不足" };
          return { ready: true, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, aim: { type: "point", range: this.range, preview: "run" } };
        },
        sizes(u) {
          const mine = R.upHas(upg(u), "mine");
          return { trigger: this.trigger * (mine ? this.mineTrigger : 1), blast: this.blast * (mine ? this.mineBlast : 1) };
        },
        dashTo(b, u, p) {
          const d = R.dist(u.x, u.y, p.x, p.y) || 1, ux = (u.x - p.x) / d, uy = (u.y - p.y) / d;
          const A = b.cfg.arena, cage = b.cageOf?.(u);
          let len = this.dash * (R.upHas(upg(u), "sprint") ? 2 : 1);
          len = Math.max(0, b.rayCover(u.x, u.y, ux, uy, len, "dash", u.r * 0.85) - 1);     // 往後跑＝直線位移：碰到掩體就停
          const at = (s) => ({ x: Math.min(Math.max(u.x + ux * s, u.r), A.w - u.r), y: Math.min(Math.max(u.y + uy * s, u.r), A.h - u.r) });
          while (len > 0) {
            const q = at(len);
            if (!b.blocked(u, q.x, q.y) && (!cage || b.inCage(cage, q.x, q.y, b.cfg.body * 0.6))) return q;
            len -= 5;
          }
          return { x: u.x, y: u.y };
        },
        predict(b, u, arg) {
          const s = this.sizes(u);
          return b.enemies().filter((e) => R.dist(e.x, e.y, arg.x, arg.y) <= s.trigger + e.r);
        },
        areaCenter(b, u, arg) { return { x: arg.x, y: arg.y }; },
        use(b, u, arg) {
          if (!Number.isFinite(arg.x)) err("請點選地面");
          const s = this.sizes(u);
          b.setCooldown(u, "run", this.cooldown);
          const from = { x: u.x, y: u.y }, to = this.dashTo(b, u, arg);
          b.say(`${u.name} 使用「菇菇快跑」，種下一顆蘑菇往後跑`);
          b.bark(u, "run");
          b.emit({ type: "sfx", sound: C.skills.toss.sounds.throw });
          b.emit({ type: "shroomThrow", from, to: { x: arg.x, y: arg.y }, flight: 0.3, plant: true });
          u.facing = Math.atan2(arg.y - u.y, arg.x - u.x);
          if (to.x !== u.x || to.y !== u.y) {
            u.x = to.x; u.y = to.y;
            b.emit({ type: "leap", unit: u, from, to, duration: 0.2 });
          }
          if (R.upHas(upg(u), "sprint")) u.state.sprintNext = true;
          // 種下陷阱（太多就移除最舊的）
          const list = traps(b);
          if (list.length >= this.maxTraps) b.zones = b.zones.filter((z) => z !== list[0]);
          b.zones.push({ id: "trap" + Math.random().toString(36).slice(2, 7), type: "trap", owner: u, x: arg.x, y: arg.y, r: s.trigger, blast: s.blast, turnsLeft: this.turns, farm: false });
          C.checkTraps(b);                  // 範圍內已經有敵人：立刻爆炸
          R.Engravings?.fire(b, u, "shroomRun", { from, to });      // 刻印（經典美式披薩）
        },
      },

      // ---------- E 加大劑量 ----------
      dose: {
        status(b, u) {
          const cd = u.cd.dose || 0;
          if (cd > 0) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `CD ${cd}`, reason: `冷卻中（還要 ${cd} 回合）` };
          if (u.state.dose) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: "生效中", reason: "下一次普攻已經強化了" };
          if (u.mp < this.mp) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, reason: "魔力不足" };
          return { ready: true, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, aim: { type: "none" } };
        },
        use(b, u) {
          const up = upg(u);
          b.setCooldown(u, "dose", this.cooldown);
          u.state.dose = R.upHas(up, "extend") ? 2 : 1;
          const what = R.upHas(up, "hormone") ? "下一次普攻丟出三顆蘑菇" : `下一次普攻 ×${R.upHas(up, "concentrate") ? this.multHigh : this.mult}`;
          b.say(`${u.name} 加大劑量：${what}${u.state.dose > 1 ? "（兩次）" : ""}`);
          b.bark(u, "dose");
          b.emit({ type: "buff", unit: u, text: "加大劑量" });
        },
      },

      // ---------- W 菇菇快長 ----------
      bloom: {
        sounds: {},
        status(b, u) {
          if (u.charge < this.charge) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `${u.charge}/${this.charge}`, reason: `還要 ${this.charge - u.charge} 回合才能使用` };
          if (u.mp < this.mp) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, reason: "魔力不足" };
          return { ready: true, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, aim: { type: "point", range: this.range, preview: "bloom" } };
        },
        predict(b, u, arg) { return b.enemies().filter((e) => R.dist(e.x, e.y, arg.x, arg.y) <= this.sporeRadius + e.r); },
        areaCenter(b, u, arg) { return { x: arg.x, y: arg.y }; },
        use(b, u, arg) {
          if (!Number.isFinite(arg.x)) err("請點選地面");
          const probe = { r: GIANT.r };
          if (b.blocked(probe, arg.x, arg.y)) err("那裡有其他單位，蘑菇長不出來");
          const old = giantOf(b);
          if (old) { b.units = b.units.filter((x) => x !== old); b.emit({ type: "summonDeath", unit: old, quiet: true }); }
          u.charge = 0;
          const g = b.spawnSpecial("player", "giantShroom", GIANT, arg.x, arg.y, { summon: true, taunt: this.tauntRadius, owner: u });
          g.maxHp = g.hp = Math.max(10, Math.round(u.maxHp * this.hpRatio));
          g.df = u.df; g.atk = u.atk;
          g.turnsLeft = this.turns;
          b.say(`${u.name} 使用「菇菇快長」！長出了巨大蘑菇（生命 ${g.hp}）`);
          b.bark(u, "ult");
          b.emit({ type: "summon", unit: g });
          // 長出來的瞬間先噴一次胞子
          C.spore(b, g, b.enemies().filter((e) => R.dist(e.x, e.y, g.x, g.y) <= this.sporeRadius + e.r));
        },
      },
    },
  });

  R.CHARACTERS[C.id] = C;
})();
