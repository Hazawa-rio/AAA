/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/characters/hoffman.js": "20261231093811" });
// 角色：霍夫曼（怪鼠機關屋的主人）
// 被動「時間壓縮」：回合結束時消耗所有剩下的行動點存起來（最多 5）；滿了也照樣消耗
// 大招「壓縮加速機」：把存起來的行動點換回來，展開齒輪領域，普攻變成在領域裡直線來回撞擊
// 數值都是暫定
(function () {
  const R = window.RPG;
  R.CHARACTERS = R.CHARACTERS || {};
  const err = (m) => { throw new R.ActionError(m); };
  const alive = (b) => !b.dead && b.phase !== "over";
  const DEG = Math.PI / 180;
  const dirOf = (u, arg) => {
    const t = arg.target ? arg.target : arg;
    if (!t || !Number.isFinite(t.x)) err("請點選方向");
    const L = Math.hypot(t.x - u.x, t.y - u.y);
    if (L < 1) err("請點選方向");
    return { dx: (t.x - u.x) / L, dy: (t.y - u.y) / L, ang: Math.atan2(t.y - u.y, t.x - u.x) };
  };
  const upg = (u) => u.upg || {};
  const domainOf = (b, u) => b.zones.find((z) => z.type === "gearField" && z.owner === u) || null;
  // 沿著 from→to 找最後一個能站的位置（可以穿過其他單位）
  // 位移的落點（掩體規則在 battle.js 的 travel）：kind＝dash 直線位移（高、矮掩體都擋）／leap 跳躍（越得過矮掩體）
  function landing(b, u, from, to, kind = "dash") {
    const p = b.travel(u, from, to, kind);
    return { x: p.x, y: p.y };
  }

  const C = window.RPG.Data.merge("char.hoffman", {
    // 戰鬥風格：酒館名牌架上顯示
    // 標籤（酒館的名牌顯示）：定位／攻擊距離／傷害方式
    labels: {},
    style: {},
    stats: {}, // 暫定
    growth: {},
    field: {
      q: {},
    },
    hud: {},
    // 個性台詞（沉著、老練的發明家）
    // 戰鬥台詞（barks）在 js/data/lines.js 的 battle（js/lines.js 會放回這裡）
    // 強化直接加的數值
    upgradeStats: { heavy: {} },
    // ===== 技能強化樹 =====
    upgrades: {
      q: {},
      e: {},
      w: {},
    },

    passive: {
      status(b, u) { const n = u.state.stored || 0; return { text: `已壓縮 ${n} / ${this.max}`, on: n > 0 }; },
    },
    init(b, u) { u.state.stored = 0; u.state.spinGears = []; },
    addStored(b, u, n, why) {
      const before = u.state.stored || 0;
      u.state.stored = Math.min(this.passive.max, before + n);
      b.say(`${why}：時間壓縮 +${u.state.stored - before}（${u.state.stored} / ${this.passive.max}）`);
      b.emit({ type: "buff", unit: u, text: `壓縮 +${u.state.stored - before}`, color: "#2f6fd6" });
    },
    // 轉速維持：碰到轉動中的齒輪的敵人受到傷害（每個齒輪對同一個敵人一回合一次）
    spinTouch(b, u, only) {
      const gs = (u.state.spinGears || []).filter((g) => g.until >= b.round);
      for (const g of gs) for (const e of only ? [only] : b.targetsFor(u)) {
        if (!e.alive || g.hit.has(e.id + "@" + b.round) || R.dist(e.x, e.y, g.x, g.y) > g.r + e.r) continue;
        g.hit.add(e.id + "@" + b.round);
        b.damage(u, e, this.skills.gear.keepBase, 1, "（轉速維持）");
      }
    },
    onEnemyAction(b, e) { const u = b.player; if (u?.state?.spinGears?.length) this.spinTouch(b, u, e); },
    onTurnStart(b, unit) {
      if (unit !== b.player || !unit.state.spinGears?.length) return;
      const before = unit.state.spinGears.length;
      unit.state.spinGears = unit.state.spinGears.filter((g) => g.until >= b.round);
      if (unit.state.spinGears.length < before) b.say("轉動的齒輪停下來了");
    },
    drawBattle(ctx, t, b, H) {
      for (const g of b.player?.state?.spinGears || []) {
        H.circle(g.x, g.y, g.r, "rgba(90,96,112,.6)", "rgba(90,96,112,.08)", 1.5, [5, 5]);
        ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(t / 80);
        ctx.fillStyle = "#5a6070"; ctx.strokeStyle = "#2a2e38"; ctx.lineWidth = 2;
        const R0 = 14 * g.size;
        ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, rr = i % 2 ? R0 : R0 * 1.3; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#d8dce4"; ctx.beginPath(); ctx.arc(0, 0, R0 * 0.35, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        H.label(g.until > b.round ? "轉速維持" : "這回合結束後停下", g.x, g.y - g.r - 8, "#5a6070", 10);
      }
    },
    onTurnEnd(b, u) {
      const left = u.ap;
      if (left > 0) {
        const before = u.state.stored || 0;
        u.state.stored = Math.min(this.passive.max, before + left);
        u.ap = 0;
        b.say(`時間壓縮：消耗剩下的 ${left} 點行動點（已壓縮 ${u.state.stored} / ${this.passive.max}${u.state.stored - before < left ? "，存滿了" : ""}）`);
        b.emit({ type: "buff", unit: u, text: `壓縮 +${u.state.stored - before}`, color: "#2f6fd6" });
        if (u.state.stored > before) b.bark(u, "compress");
      }
      this.endDomain(b, u);
    },
    onAction(b, u) { if (u.ap <= 0 && !u.state.suppressing) this.endDomain(b, u); },
    // 亞光速撞擊（含超壓縮穿梭的分身一起撞）不能充能大招
    noCharge(b, u, id) { return id === "wrench" && !!domainOf(b, u) && upg(u).w1 !== "suppress"; },
    canActFree(b, u) { return !!u.state.suppressing; },      // 演出結束前不要自動結束回合
    endDomain(b, u) {
      const z = domainOf(b, u);
      if (!z) return;
      b.zones = b.zones.filter((x) => x !== z);
      u.state.clones = null;
      b.say("齒輪領域消失了");
      b.emit({ type: "zoneExpire", zones: [] });
    },


    skills: {
      // ---------- 普攻 變形扳手（領域中：亞光速撞擊） ----------
      wrench: {
        status(b, u) {
          if (domainOf(b, u) && upg(u).w1 !== "suppress") return { ready: true, cost: this.ap, label: "亞光速撞擊", note: "領域中", aim: { type: "direction" } };
          return { ready: true, cost: this.ap, label: this.name, aim: { type: "enemy", range: this.radius, free: true, sector: { radius: this.radius, half: this.halfDeg * DEG } } };
        },
        sector(u, arg) { const d = dirOf(u, arg); return { shape: "sector", x: u.x, y: u.y, ang: d.ang, half: this.halfDeg * DEG, radius: this.radius }; },
        // 亞光速撞擊：從自己沿方向撞到領域邊緣
        dashPath(b, u, arg) {
          const z = domainOf(b, u), d = dirOf(u, arg);
          const fx = u.x - z.x, fy = u.y - z.y, bq = fx * d.dx + fy * d.dy, c = fx * fx + fy * fy - (z.r - u.r) * (z.r - u.r);
          const t = -bq + Math.sqrt(Math.max(0, bq * bq - c));
          if (!(t > 20)) err("已經在領域邊緣了，往領域裡面撞");
          const to = landing(b, u, { x: u.x, y: u.y }, { x: u.x + d.dx * t, y: u.y + d.dy * t });
          // 亞光速撞擊＝位移攻擊：被掩體擋住就停下，掩體後面的敵人撞不到
          const wall = b.rayCover(u.x, u.y, d.dx, d.dy, t, "dash", u.r * 0.85);
          const hits = b.targetsFor(u).filter((e) => R.geo.pointSeg(e.x, e.y, u.x, u.y, u.x + d.dx * wall, u.y + d.dy * wall) <= e.r + this.dashWidth / 2);
          return { d, to, end: { x: u.x + d.dx * t, y: u.y + d.dy * t }, hits };
        },
        predict(b, u, arg) {
          if (domainOf(b, u) && upg(u).w1 !== "suppress") return this.dashPath(b, u, arg).hits;
          const t = arg.target;
          if (t && (!t.alive || t.team === u.team)) err("請點選一個敵人");
          if (t && b.reach(u, t) > this.radius) err("距離太遠");
          const sec = this.sector(u, arg);
          return b.targetsFor(u).filter((e) => R.geo.inSector(e.x, e.y, sec, e.r));
        },
        preview(b, u, arg) {
          if (domainOf(b, u) && upg(u).w1 !== "suppress") {
            const p = this.dashPath(b, u, arg);
            return { shapes: [{ shape: "line", x1: u.x, y1: u.y, x2: p.end.x, y2: p.end.y, width: this.dashWidth, color: "#2f6fd6" }, { shape: "circle", x: p.to.x, y: p.to.y, radius: u.r, color: "#2f6fd6" }], hits: p.hits };
          }
          return { shapes: [this.sector(u, arg)], hits: this.predict(b, u, arg) };
        },
        use(b, u, arg) {
          if (domainOf(b, u) && upg(u).w1 !== "suppress") {
            const p = this.dashPath(b, u, arg), from = { x: u.x, y: u.y };
            u.facing = p.d.ang;
            b.say(`${u.name} 亞光速撞擊！`);
            b.emit({ type: "sfx", sound: this.dashSound });
            b.emit({ type: "afterimage", from, to: p.to });
            u.x = p.to.x; u.y = p.to.y;
            b.emit({ type: "leap", unit: u, from, to: p.to, duration: 0.12 });
            b.bark(u, "dash");
            const hitSet = new Set(p.hits);
            for (const e of p.hits) if (e.alive) b.damage(u, e, this.dashBase, 1, "（亞光速）");
            // 超壓縮穿梭：0.77 秒前和 0.66 秒後的自己跟著一起撞
            for (const cl of u.state.clones || []) {
              const a = { x: from.x + cl.dx, y: from.y + cl.dy }, c = { x: p.to.x + cl.dx, y: p.to.y + cl.dy };
              b.emit({ type: "afterimage", from: a, to: c });
              for (const e of b.targetsFor(u)) if (e.alive && !hitSet.has(e) && R.geo.pointSeg(e.x, e.y, a.x, a.y, c.x, c.y) <= e.r + this.dashWidth / 2) { hitSet.add(e); b.damage(u, e, this.dashBase, 0.6, `（${cl.label}的霍夫曼）`); }
            }
            return;
          }
          const sec = this.sector(u, arg);
          u.facing = sec.ang;
          b.say(`${u.name} 揮動「變形扳手」`);
          b.emit({ type: "sfx", sound: this.sound });
          b.emit({ type: "fxShape", shape: sec, color: "#a8784e", dur: 320 });
          const hits = b.targetsFor(u).filter((e) => R.geo.inSector(e.x, e.y, sec, e.r));
          if (!hits.length) { b.say("……揮空了"); b.emit({ type: "miss", x: u.x + Math.cos(sec.ang) * 60, y: u.y + Math.sin(sec.ang) * 60 }); }
          for (const e of hits) if (e.alive) b.damage(u, e, this.base);
        },
      },

      // ---------- Q 噴氣裝置 ----------
      jet: {
        // 命路「擠壓時間」：多花 1 點行動點、多存 1 層；「避險噴發」：應急使用時多付的那一倍變成 1 層
        cd(u) { return this.cooldown - (R.upHas(upg(u), "light") ? 1 : 0); },
        pumped(u) { return R.upHas(upg(u), "pump") && (u.state.stored || 0) >= 1; },
        len(u) { return this.dash * (this.pumped(u) ? 1.6 : 1); },
        status(b, u) {
          const cd = u.cd.jet || 0;
          if (cd > 0) return { ready: false, cost: this.ap, label: this.name, note: `CD ${cd}`, reason: `冷卻中（還要 ${cd} 回合）` };
          const sq = R.upHas(upg(u), "hf_squeeze");
          return { ready: true, cost: this.ap + (sq ? 1 : 0), label: this.name, note: [this.pumped(u) ? "泵動" : "", sq ? "擠壓" : "", R.upHas(upg(u), "hf_hedge") && b.offTurn() ? "避險" : ""].filter(Boolean).join("・") || undefined, aim: { type: "point", range: this.len(u) } };
        },
        to(b, u, arg) {
          if (!Number.isFinite(arg.x)) err("請點選地面");
          const D = R.dist(u.x, u.y, arg.x, arg.y);
          const L = this.len(u), k = D > L ? L / D : 1;
          const p = landing(b, u, { x: u.x, y: u.y }, { x: u.x + (arg.x - u.x) * k, y: u.y + (arg.y - u.y) * k }, "leap");      // 噴氣＝跳躍：越得過矮掩體，高的越不過
          if (R.dist(p.x, p.y, u.x, u.y) < 5) err("那裡沒辦法落地");
          const cage = b.cageOf?.(u);
          if (cage && !this.pumped(u) && !b.inCage(cage, p.x, p.y, b.cfg.body * 0.6)) err("被聖牢籠困住了（時間泵動可以跳出去）");
          return p;
        },
        predict() { return []; },
        steamHits(b, u, a, c) { return R.upHas(upg(u), "steam") ? b.targetsFor(u).filter((e) => R.geo.pointSeg(e.x, e.y, a.x, a.y, c.x, c.y) <= e.r + this.steamWidth / 2) : []; },
        preview(b, u, arg) { const p = this.to(b, u, arg); return { shapes: [{ shape: "line", x1: u.x, y1: u.y, x2: p.x, y2: p.y, width: R.upHas(upg(u), "steam") ? this.steamWidth : 10, color: "#a8784e" }, { shape: "circle", x: p.x, y: p.y, radius: u.r, color: "#a8784e" }], hits: this.steamHits(b, u, u, p) }; },
        use(b, u, arg) {
          const p = this.to(b, u, arg), from = { x: u.x, y: u.y }, pumped = this.pumped(u);
          b.setCooldown(u, "jet", this.cd(u));
          if (pumped) { u.state.stored--; b.say(`時間泵動：消耗 1 層壓縮時間（剩 ${u.state.stored}）`); }
          const gain = (R.upHas(upg(u), "hf_squeeze") ? 1 : 0) + (R.upHas(upg(u), "hf_hedge") && b.offTurn() ? 1 : 0);
          if (gain) C.addStored(b, u, gain, R.upHas(upg(u), "hf_squeeze") ? "擠壓時間" : "避險噴發");
          u.facing = Math.atan2(p.y - u.y, p.x - u.x);
          b.say(`${u.name} 使用「噴氣裝置」`);
          b.emit({ type: "sfx", sound: this.sound });
          const steam = this.steamHits(b, u, from, p);
          u.x = p.x; u.y = p.y;
          b.emit({ type: "leap", unit: u, from, to: p, duration: 0.3 });
          b.bark(u, "jet");
          R.Engravings?.fire(b, u, "jet", { from, to: { x: u.x, y: u.y } });      // 刻印（達摩君：只有噴氣裝置會留下）
          if (R.upHas(upg(u), "steam")) {
            b.emit({ type: "fxShape", shape: { shape: "line", x1: from.x, y1: from.y, x2: p.x, y2: p.y, width: this.steamWidth }, color: "#e8e8ee", dur: 600 });
            for (const e of steam) if (e.alive) b.damage(u, e, this.steamBase, 1, "（灼熱蒸汽）");
          }
        },
      },

      // ---------- E 齒輪飛盤 ----------
      gear: {
        rng(u) { return this.range * (R.upHas(upg(u), "jetDisc") ? 1.35 : 1); },
        wid(u) { return this.width * (R.upHas(upg(u), "steel") ? 1.6 : 1) * (R.markHas(u, "igDwarfCog") ? R.Engravings.num("igDwarfCog", "widthMult", 1.4) : 1); },      // 刻印「矮人的副齒輪」：旁邊多一顆小齒輪（寬度變大）
        status(b, u) {
          const cd = u.cd.gear || 0;
          if (u.state.disc) return { ready: false, cost: this.ap, label: this.name, note: "飛行中", reason: "飛盤還沒回來" };
          if (cd > 0) return { ready: false, cost: this.ap, label: this.name, note: `CD ${cd}`, reason: `冷卻中（還要 ${cd} 回合）` };
          return { ready: true, cost: this.ap, label: this.name, aim: { type: "direction" } };
        },
        end(b, u, arg) {
          const d = dirOf(u, arg), A = b.cfg.arena;
          let t = this.rng(u);
          // 撞到場地邊緣就停
          while (t > 20 && (u.x + d.dx * t < 10 || u.y + d.dy * t < 10 || u.x + d.dx * t > A.w - 10 || u.y + d.dy * t > A.h - 10)) t -= 10;
          t = Math.max(10, b.rayCover(u.x, u.y, d.dx, d.dy, t, "shot", 12));          // 飛盤＝投射物：撞到掩體就停在前面
          return { d, x: u.x + d.dx * t, y: u.y + d.dy * t };
        },
        lineHits(b, u, a, c) { return b.targetsFor(u).filter((e) => R.geo.pointSeg(e.x, e.y, a.x, a.y, c.x, c.y) <= e.r + this.wid(u) / 2); },
        predict(b, u, arg) { const e = this.end(b, u, arg); return this.lineHits(b, u, u, e); },
        preview(b, u, arg) {
          const e = this.end(b, u, arg);
          return { shapes: [{ shape: "line", x1: u.x, y1: u.y, x2: e.x, y2: e.y, width: this.wid(u), color: "#5a6070" }, { shape: "circle", x: e.x, y: e.y, radius: this.wid(u) / 2, color: "#5a6070", label: R.upHas(upg(u), "hard") ? "飛盤停在這裡（不會飛回來）" : "飛盤停在這裡，再飛回手上" }], hits: this.lineHits(b, u, u, e) };
        },
        use(b, u, arg) {
          const e = this.end(b, u, arg);
          u.facing = e.d.ang;
          b.setCooldown(u, "gear", this.cooldown);
          b.say(`${u.name} 射出「齒輪飛盤」`);
          b.emit({ type: "sfx", sound: this.sound });
          b.bark(u, "gear");
          this.fly(b, u, { x: u.x, y: u.y }, { x: e.x, y: e.y });
        },
        // 去程 → 停留 → 回程（回程朝霍夫曼當下的位置）
        async fly(b, u, from, to) {
          const hard = R.upHas(upg(u), "hard"), W = this.wid(u);
          const disc = (u.state.disc = { x: from.x, y: from.y, back: false, size: W / 40 });
          const hit = new Set(), step = 0.03;
          let vx = 0, vy = 0;
          const strike = () => {
            for (const e of b.targetsFor(u)) {
              if (!e.alive || hit.has(e) || R.dist(e.x, e.y, disc.x, disc.y) > e.r + W / 2) continue;
              hit.add(e);
              b.damage(u, e, this.base, hard ? 1.6 : 1, disc.back ? "（回程）" : hard ? "（堅硬齒輪）" : "");
              // 持續運轉：回程把敵人沿著飛盤前進的方向推開
              if (disc.back && R.upHas(upg(u), "spin") && e.alive && !e.def.immovable) b.knockback(e, e.x - vx, e.y - vy, this.knock);
            }
          };
          const D = R.dist(from.x, from.y, to.x, to.y), dur = D / this.speed;
          for (let t = 0; t < dur; t += step) {
            await b.wait(step);
            if (!alive(b)) { u.state.disc = null; return; }
            const k = Math.min(1, (t + step) / dur);
            disc.x = from.x + (to.x - from.x) * k; disc.y = from.y + (to.y - from.y) * k;
            strike(); b.checkEnd();
          }
          if (hard) { u.state.disc = null; b.say("堅硬齒輪：飛盤沒有飛回來"); b.emit(); return; }
          // 命路「轉速維持」：飛盤不飛回來，留在場上繼續轉（靠近的敵人受到傷害，1 回合後消失）
          if (R.upHas(upg(u), "hf_keep")) {
            u.state.disc = null;
            (u.state.spinGears = u.state.spinGears || []).push({ x: disc.x, y: disc.y, r: this.keepR, until: b.round + 1, size: W / 40, hit: new Set() });
            b.say("轉速維持：齒輪留在場上繼續轉");
            C.spinTouch(b, u);
            b.emit(); return;
          }
          await b.wait(this.hover);
          if (!alive(b)) { u.state.disc = null; return; }
          disc.back = true; hit.clear();
          b.emit({ type: "sfx", sound: this.sound });
          for (let i = 0; i < 400; i++) {
            await b.wait(step);
            if (!alive(b)) { u.state.disc = null; return; }
            const d = R.dist(disc.x, disc.y, u.x, u.y), sp = this.speed * step;
            if (d <= sp + 4) break;
            vx = ((u.x - disc.x) / d) * 20; vy = ((u.y - disc.y) / d) * 20;
            disc.x += ((u.x - disc.x) / d) * sp; disc.y += ((u.y - disc.y) / d) * sp;
            strike(); b.checkEnd();
          }
          u.state.disc = null;
          b.say("齒輪飛盤回到手上");
          b.emit();
        },
      },

      // ---------- W 壓縮加速機 ----------
      compress: {
        rad(u) { return this.radius * (upg(u).w1 === "shuttle" ? 1.3 : 1); },
        status(b, u) {
          if (u.charge < this.charge) return { ready: false, cost: this.ap, label: this.name, note: `${u.charge}/${this.charge}`, reason: `還要 ${this.charge - u.charge} 回合才能使用` };
          if (domainOf(b, u)) return { ready: false, cost: this.ap, label: this.name, note: "領域中", reason: "領域已經展開了" };
          return { ready: true, cost: this.ap, label: this.name, note: `+${u.state.stored || 0} ★`, aim: R.markHas(u, "slWheel") ? { type: "point", range: R.Engravings.num("slWheel", "dash", 360), free: true } : { type: "none" } };
        },
        // 刻印「直行衝鋒的輪子」：先朝點的方向直線衝鋒（dash：碰到掩體就停），撞到的敵人受傷，再在終點展開領域
        wheelEnd(b, u, arg) {
          if (!R.markHas(u, "slWheel") || !arg || !Number.isFinite(arg.x)) return null;
          const L = R.dist(u.x, u.y, arg.x, arg.y); if (L < 8) return null;
          const D = Math.min(L, R.Engravings.num("slWheel", "dash", 360)), to = { x: u.x + ((arg.x - u.x) / L) * D, y: u.y + ((arg.y - u.y) / L) * D };
          return b.travel(u, u, to, "dash");
        },
        // 撞到的敵人：沿著衝鋒的直線（碰到掩體為止；敵人擋路時霍夫曼停在牠前面，但牠一樣被撞到）
        wheelHits(b, u, end, arg) {
          if (!end) return [];
          const w = R.Engravings.num("slWheel", "width", 70), L = R.dist(u.x, u.y, arg.x, arg.y) || 1, D = Math.min(L, R.Engravings.num("slWheel", "dash", 360));
          const far = b.clipLine(u, { x: u.x + ((arg.x - u.x) / L) * D, y: u.y + ((arg.y - u.y) / L) * D });
          return b.enemies().filter((e) => e.alive && R.geo.pointSeg(e.x, e.y, u.x, u.y, far.x, far.y) <= w / 2 + e.r);
        },
        predict(b, u, arg) { return this.wheelHits(b, u, this.wheelEnd(b, u, arg), arg); },
        pulls(b, u) { const r = this.rad(u); return upg(u).w1 === "suppress" ? b.enemies().filter((e) => { const d = R.dist(e.x, e.y, u.x, u.y); return d > r - e.r && d <= r + this.pullRange && !e.def.immovable; }) : []; },
        preview(b, u, arg) {
          const end = this.wheelEnd(b, u, arg), c = end || u;
          const r = this.rad(u), sup = upg(u).w1 === "suppress";
          const shapes = [{ shape: "circle", x: c.x, y: c.y, radius: r, color: "#2f6fd6" }];
          if (end) shapes.unshift({ shape: "line", x1: u.x, y1: u.y, x2: end.x, y2: end.y, width: R.Engravings.num("slWheel", "width", 70) });
          if (sup) shapes.push({ shape: "circle", x: c.x, y: c.y, radius: r + this.pullRange, color: "#7fa8e8" });
          const hits = [...new Set([...this.wheelHits(b, u, end, arg), ...(sup ? b.enemies().filter((e) => R.dist(e.x, e.y, c.x, c.y) <= r + this.pullRange + e.r) : [])])];
          return { shapes, hits, note: `${end ? "直行衝鋒・" : ""}加回 ${u.state.stored || 0} 點行動點${sup ? `・下砸傷害隨行動點增加` : ""}`, nx: c.x, ny: c.y - 50 };
        },
        areaCenter(b, u, arg) { const end = this.wheelEnd(b, u, arg); return end ? { x: end.x, y: end.y } : { x: u.x, y: u.y }; },
        use(b, u, arg) {
          const end = this.wheelEnd(b, u, arg);
          if (end) {
            const hits = this.wheelHits(b, u, end, arg), from = { x: u.x, y: u.y };
            b.say(`${u.name} 踩著直行衝鋒的輪子衝了出去！`);
            b.emit({ type: "sfx", sound: "sounds/hoffman-jet.mp3" });
            b.emit({ type: "afterimage", from, to: { x: end.x, y: end.y } });
            u.facing = Math.atan2(end.y - u.y, end.x - u.x); u.x = end.x; u.y = end.y;
            for (const e of hits) if (e.alive) R.Engravings.hit(b, u, "slWheel", e);
          }
          u.charge = 0;
          const gain = u.state.stored || 0;
          u.state.stored = 0;
          u.ap += gain;
          const r = this.rad(u), z = { id: "gf" + Math.random().toString(36).slice(2, 7), type: "gearField", owner: u, x: u.x, y: u.y, r, turnsLeft: 99 };
          b.zones.push(z);
          b.say(`${u.name} 啟動「壓縮加速機」！${gain ? `壓縮的時間釋放：行動點 +${gain}` : ""}`);
          b.bark(u, "ult");
          b.emit({ type: "sfx", sound: this.sound });
          if (gain) b.emit({ type: "buff", unit: u, text: `+${gain} ★`, color: "#2f6fd6" });
          // 超壓縮穿梭：左右兩邊的邊緣出現 0.77 秒前、0.66 秒後的霍夫曼
          if (upg(u).w1 === "shuttle") {
            u.state.clones = [{ dx: -(r - u.r), dy: 0, label: "0.77 秒前", lag: 0.77 }, { dx: r - u.r, dy: 0, label: "0.66 秒後", lead: 0.66 }];
            b.say("領域的左右兩邊出現了 0.77 秒前和 0.66 秒後的霍夫曼");
          }
          // 超光速制壓：把領域外的敵人吸進來，躍起下砸（消耗所有行動點；扣掉大招本身的 3 點之後）
          if (upg(u).w1 === "suppress") {
            const spend = Math.max(0, u.ap - this.ap);
            u.ap -= spend;
            u.state.suppressing = true;
            b.cutscene = true;                      // 演出中不能行動
            this.suppress(b, u, z, spend);
          }
        },
        // 超光速制壓的演出：在領域裡高速移動、慢慢把敵人往內拉 → 高高躍起 → 下砸（藍色震盪）
        async suppress(b, u, z, spend) {
          const r = z.r, pulls = this.pulls(b, u).map((e) => {
            const d = R.dist(e.x, e.y, z.x, z.y) || 1;
            return { e, from: { x: e.x, y: e.y }, to: landing(b, e, { x: e.x, y: e.y }, { x: z.x + ((e.x - z.x) / d) * (r - e.r - 8), y: z.y + ((e.y - z.y) / d) * (r - e.r - 8) }) };     // 拉進來＝直線位移：被掩體擋住
          });
          const ok = () => !b.dead && b.phase !== "over";
          b.say(`${u.name} 在齒輪領域裡高速移動！`);
          b.emit({ type: "sfx", sound: "sounds/hoffman-jet.mp3" });
          b.emit({ type: "suction", x: z.x, y: z.y, r, units: pulls.map((p) => p.e), duration: 1.7 });
          // 1) 高速移動 1.6 秒，同時慢慢把範圍內的敵人往內拉
          const T = 1.6, step = 0.08;
          let lastHop = 0;
          for (let t = 0; t < T; t += step) {
            await b.wait(step);
            if (!ok()) return C.endSuppress(b, u);
            const k = Math.min(1, (t + step) / T), ease = k * k * (3 - 2 * k);
            for (const p of pulls) if (p.e.alive) { p.e.x = p.from.x + (p.to.x - p.from.x) * ease; p.e.y = p.from.y + (p.to.y - p.from.y) * ease; }
            if (t - lastHop >= 0.16) {
              lastHop = t;
              const a = Math.random() * Math.PI * 2, d = (r - u.r) * (0.3 + Math.random() * 0.65);
              const to = landing(b, u, { x: u.x, y: u.y }, { x: z.x + Math.cos(a) * d, y: z.y + Math.sin(a) * d });
              b.emit({ type: "afterimage", from: { x: u.x, y: u.y }, to });
              u.x = to.x; u.y = to.y; u.facing = a;
            }
            b.emit();
          }
          for (const p of pulls) if (p.e.alive) { const spot = landing(b, p.e, p.from, p.to); p.e.x = spot.x; p.e.y = spot.y; }
          if (pulls.length) b.say(`${pulls.filter((p) => p.e.alive).map((p) => p.e.name).join("、")} 被吸進了領域`);
          // 回到領域中心
          const c = landing(b, u, { x: u.x, y: u.y }, { x: z.x, y: z.y });
          b.emit({ type: "afterimage", from: { x: u.x, y: u.y }, to: c });
          u.x = c.x; u.y = c.y;
          await b.wait(0.15);
          if (!ok()) return C.endSuppress(b, u);
          // 2) 高高躍起
          b.say(`${u.name} 高高躍起——`);
          b.emit({ type: "sfx", sound: "sounds/hoffman-jet.mp3" });
          b.emit({ type: "leap", unit: u, from: c, to: c, duration: 0.95, height: 300 });
          await b.wait(0.95);
          if (!ok()) return C.endSuppress(b, u);
          // 3) 下砸：藍色震盪
          const base = this.slamBase + this.slamPerAp * spend;
          b.emit({ type: "sfx", sound: "sounds/hoffman-gear.mp3" });
          b.emit({ type: "blueQuake", x: u.x, y: u.y, r });
          b.say(`下砸！（消耗 ${spend} 點行動點）`);
          for (const e of b.enemies()) if (e.alive && R.dist(e.x, e.y, u.x, u.y) <= r + e.r) b.damage(u, e, base, 1, "（超光速制壓）");
          await b.wait(0.7);
          C.endSuppress(b, u);
        },
      },
    },
    endSuppress(b, u) {
      u.state.suppressing = false;
      b.cutscene = false;
      if (b.checkEnd()) return;
      if (u.ap <= 0 && b.phase === "player") { this.onTurnEnd(b, u); b.nextTurn(); }
      else b.emit();
    },
  });

  R.CHARACTERS[C.id] = C;
})();
