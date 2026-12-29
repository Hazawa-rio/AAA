/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/characters/firsler.js": "20261230071108" });
// 角色：弗爾斯勒
// 每個技能提供：
//   status(battle, unit) → { ready, cost, label, note, reason, aim }
//     aim.type：enemy（點敵人）/ point（點地面）/ direction（朝方向射）/ none（按下就用）
//   predict(battle, unit, arg) → 會打中哪些敵人（不改變任何東西；不合法就丟 ActionError）
//     有智力的敵人會在攻擊結算前看這個結果決定要不要閃避
//   use(battle, unit, arg) → 執行；不合法就丟 ActionError（行動點由 battle 扣）
// 技能強化（成長系統）：u.upg = { q1, q2, e1, e2, w1 }，值是選到的選項 id
// tags：給之後的寶物系統用（projectile 投射物 / area 範圍），目前只顯示
(function () {
  const R = window.RPG;
  R.CHARACTERS = R.CHARACTERS || {};
  const err = (m) => { throw new R.ActionError(m); };
  const smokes = (b) => b.zones.filter((z) => z.type === "smoke");
  const upg = (u) => u.upg || {};
  // 煙霧團可以是圓，也可以是一整條（疾風矢的煙霧軌跡：z.seg＝膠囊形；使用者 12/29：軌跡是一個整體）
  const zDist = (z, x, y) => (z.seg ? R.geo.pointSeg(x, y, z.seg.x1, z.seg.y1, z.seg.x2, z.seg.y2) : R.dist(z.x, z.y, x, y));
  const inSmoke = (b, x, y, pad = 0) => smokes(b).some((z) => zDist(z, x, y) <= z.r + pad);
  // 線段 A→B 有沒有碰到這團煙霧
  function segTouch(z, ax, ay, bx, by) {
    if (!z.seg) return R.geo.pointSeg(z.x, z.y, ax, ay, bx, by) <= z.r;
    const S = z.seg, cr = (px, py, qx, qy, rx, ry) => (qx - px) * (ry - py) - (qy - py) * (rx - px);
    const d1 = cr(ax, ay, bx, by, S.x1, S.y1), d2 = cr(ax, ay, bx, by, S.x2, S.y2), d3 = cr(S.x1, S.y1, S.x2, S.y2, ax, ay), d4 = cr(S.x1, S.y1, S.x2, S.y2, bx, by);
    if (d1 * d2 < 0 && d3 * d4 < 0) return true;
    return Math.min(R.geo.pointSeg(S.x1, S.y1, ax, ay, bx, by), R.geo.pointSeg(S.x2, S.y2, ax, ay, bx, by), R.geo.pointSeg(ax, ay, S.x1, S.y1, S.x2, S.y2), R.geo.pointSeg(bx, by, S.x1, S.y1, S.x2, S.y2)) <= z.r;
  }

  // 射線碰到圓：進入與離開的距離（沒碰到回傳 null）
  function rayCircleSpan(ox, oy, dx, dy, cx, cy, r) {
    const fx = ox - cx, fy = oy - cy;
    const b = fx * dx + fy * dy, c = fx * fx + fy * fy - r * r, disc = b * b - c;
    if (disc < 0) return null;
    const s = Math.sqrt(disc), t0 = -b - s, t1 = -b + s;
    if (t1 < 0) return null;
    return { enter: Math.max(0, t0), exit: t1 };
  }
  // 射線進出膠囊形的煙霧（一步一步量）
  function raySegSpan(ox, oy, dx, dy, z, maxT) {
    let enter = null, exit = null;
    for (let t = 0; t <= maxT; t += 6) { const inside = zDist(z, ox + dx * t, oy + dy * t) <= z.r; if (inside && enter === null) enter = t; if (inside) exit = t; else if (enter !== null) break; }
    return enter === null ? null : { enter, exit };
  }
  // 從 (ox,oy) 沿方向前進，maxT 內最先碰到的敵人
  //   箭＝投射物：撞到掩體（高、矮）就停在前面
  function firstHit(b, ox, oy, dx, dy, maxT) {
    let hit = null, hitT = b.rayCover(ox, oy, dx, dy, maxT, "shot");
    for (const e of b.enemies()) {
      const t = R.geo.rayCircle(ox, oy, dx, dy, e.x, e.y, e.r);
      if (t !== null && t < hitT) { hit = e; hitT = t; }
    }
    return { hit, t: hitT };
  }
  // 線段（有寬度）會碰到的所有敵人
  const alongSeg = (b, ax, ay, bx, by, width) =>
    b.enemies().filter((e) => R.geo.pointSeg(e.x, e.y, ax, ay, bx, by) <= e.r + width / 2 && b.seen({ x: ax, y: ay }, e));

  const C = window.RPG.Data.merge("char.firsler", {
    // 戰鬥風格：酒館名牌架上顯示
    // 標籤（酒館的名牌顯示）：定位／攻擊距離／傷害方式
    labels: {},
    style: {},
    stats: {},
    // 每升一級增加的數值（暫定）
    growth: {},
    // 地圖探索：普攻距離、Q（以秒冷卻）
    field: {
      q: {},
    },
    // HUD 位置：左小圈 / 中間大圈 / 右小圈
    hud: {},

    // 被動：站在煙霧團裡時隱蔽，受到攻擊有一定機率打空
    passive: {
      active(b, u) { return inSmoke(b, u.x, u.y); },
      // 使用者 12/29：50% 的閃避觸發後機率越來越低（這場戰鬥內每閃過一次 −evadeDecay，最低 evadeMin）
      evadeNow(u) { return Math.max(this.evadeMin ?? 0, this.chance - (this.evadeDecay ?? 0.1) * (u.state.fogEvades || 0)); },
      evade(b, u) { return this.active(b, u) ? this.evadeNow(u) : 0; },
      onEvade(b, u) { u.state.fogEvades = (u.state.fogEvades || 0) + 1; },
      status(b, u) { const p = Math.round(this.evadeNow(u) * 100); return this.active(b, u) ? { text: `隱蔽中（${p}%）`, on: true } : { text: `未隱蔽（${p}%）`, on: false }; },
    },

    // 個性台詞：不會每次都跳（chance 是出現機率）
    // 戰鬥台詞（barks）在 js/data/lines.js 的 battle（js/lines.js 會放回這裡）

    // ===== 技能強化樹 =====
    // E、Q 各能強化兩次：第一次強化技能本身，第二次強化附加效果；W 一次。每次二選一
    upgrades: {
      q: {},
      e: {},
      w: {},
    },


    init(b, u) {
      u.state.loaded = false;
      u.charge = 0;                       // 大招開場沒有
    },

    // 行動點用完但還能免費射箭時，不要自動結束回合
    canActFree(b, u) {
      return u.state.loaded && !movedSinceLoad(u);
    },

    // 局內調整成長後：煙霧數量超過新上限時，最舊的消失
    onGrowth(b, u) {
      const max = this.skills.smoke.maxFor(u);
      let list = smokes(b);
      while (list.length > max) {
        const old = list[0];
        b.zones = b.zones.filter((z) => z !== old);
        b.emit({ type: "zoneExpire", zones: [old] });
        list = smokes(b).filter((z) => !z.trail);
      }
    },

    // 每次行動後（自己回合或應急行動都算）
    onAction(b, u, actionId) {
      // 游擊作戰：射箭後的「下一個」行動速度 ×1.5
      if (u.state.guerrillaNext) {
        u.state.guerrillaNext = false;
        u.state.speedBoost = this.skills.load.guerrillaMult;
        b.emit({ type: "buff", unit: u, text: "游擊作戰：速度提升" });
      } else if (u.state.speedBoost) {
        u.state.speedBoost = 0;
      }
      // 煙霾填補：在煙霧裡行動回血
      if (R.upHas(upg(u), "mend") && inSmoke(b, u.x, u.y) && b.heal(u, this.skills.smoke.mendHeal, "（煙霾填補）") > 0) b.bark(u, "heal");
    },

    // 敵人每次行動時
    onEnemyAction(b, e, from) {
      // 慘白瘟疫：敵人在煙霧裡行動會受到傷害（移動時起點或終點在煙霧裡都算）
      if (!R.upHas(upg(b.player), "plague") || !e.alive) return;
      if (inSmoke(b, e.x, e.y, e.r * 0.5) || (from && inSmoke(b, from.x, from.y, e.r * 0.5))) {
        b.emit({ type: "plague", unit: e });
        b.damage(b.player, e, this.skills.smoke.plagueBase, 1, "（慘白瘟疫）");
      }
    },

    skills: {
      // ---------- 普攻 ----------
      kick: {
        // 快速射擊（使用者 12/28，原本是踢腿）：朝方向連射幾支小箭，每支是投射物（shot：撞到掩體就停），穿過煙霧 ×smokeMult
        status(b, u) {
          return { ready: true, cost: this.ap, label: this.name, aim: { type: "enemy", range: this.range, free: true } };
        },
        dir(u, arg) {
          const t = arg.target ? arg.target : arg;
          if (!t || !Number.isFinite(t.x)) err("請點選敵人或方向");
          const L = Math.hypot(t.x - u.x, t.y - u.y) || 1;
          return { dx: (t.x - u.x) / L, dy: (t.y - u.y) / L };
        },
        bolts(b, u, arg) {
          const { dx, dy } = this.dir(u, arg), base = Math.atan2(dy, dx), n = this.shots, sp = (this.spreadDeg * Math.PI) / 180, mult = C.skills.load.smokeMult;
          const out = [];
          for (let k = 0; k < n; k++) {
            const a = base + (n > 1 ? (k / (n - 1) - 0.5) * 2 * sp : 0), ddx = Math.cos(a), ddy = Math.sin(a);
            const from = { x: u.x + ddx * (u.r - 4), y: u.y + ddy * (u.r - 4) }, h = firstHit(b, from.x, from.y, ddx, ddy, this.range);
            const to = { x: from.x + ddx * h.t, y: from.y + ddy * h.t };
            const boosted = smokes(b).some((z) => segTouch(z, from.x, from.y, to.x, to.y));
            out.push({ from, to, boosted, hit: h.hit, mult: boosted ? mult : 1, delay: k * this.gap });
          }
          return out;
        },
        predict(b, u, arg) {
          const t = arg.target;
          if (t && (!t.alive || t.team === u.team)) err("請點選一個敵人");
          if (t && b.reach(u, t) > this.range) err("距離太遠");
          return [...new Set(this.bolts(b, u, arg).map((o) => o.hit).filter(Boolean))];
        },
        preview(b, u, arg) {
          const L = this.bolts(b, u, arg);
          return { shapes: L.map((o) => ({ shape: "line", x1: o.from.x, y1: o.from.y, x2: o.to.x, y2: o.to.y, width: 8 })), hits: [...new Set(L.map((o) => o.hit).filter(Boolean))] };
        },
        use(b, u, arg) {
          const L = this.bolts(b, u, arg);
          u.facing = Math.atan2(L[0].to.y - u.y, L[0].to.x - u.x);
          b.say(`${u.name} 使用「${this.name}」`);
          for (const o of L) b.emit({ type: "sfx", sound: this.sound, rate: this.rate || 1, delay: o.delay });
          b.emit({ type: "arrow", speed: this.projectileSpeed, arrows: L.map((o) => ({ from: o.from, to: o.to, boosted: o.boosted, delayDist: o.delay * this.projectileSpeed })) });
          R.Engravings?.fire(b, u, "arrow", { arrows: L });      // 刻印（煙嵐漫漫）
          const hits = L.filter((o) => o.hit && o.hit.alive);
          if (!hits.length) { b.say("……沒射中"); return; }
          for (const o of hits) if (o.hit.alive) b.damage(u, o.hit, this.base, o.mult, o.boosted ? "（煙霧 ×1.5）" : "");
        },
      },

      // ---------- Q 上膛 ----------
      load: {
        status(b, u) {
          if (u.state.loaded) {
            const moved = movedSinceLoad(u);
            return {
              ready: true, cost: moved ? 1 : 0, label: "射箭", note: moved ? "已移動" : "免費",
              aim: { type: "direction", range: this.rangeFor(u), preview: "arrow" },
            };
          }
          const cd = u.cd.load || 0;
          if (cd > 0) return { ready: false, cost: this.ap, label: this.name, note: `CD ${cd}`, reason: `冷卻中（還要 ${cd} 回合）` };
          // 命路「藏身霧幕」：站在煙霧裡上膛不花行動點
          if (R.upHas(upg(u), "fs_veil") && inSmoke(b, u.x, u.y)) return { ready: true, cost: 0, label: this.name, note: "霧中免費", aim: { type: "none" } };
          return { ready: true, cost: this.ap, label: this.name, aim: { type: "none" } };
        },
        // 遠處狙擊：沒移動就射，射程變長
        rangeFor(u) {
          return this.range * (R.upHas(upg(u), "snipe") && !movedSinceLoad(u) ? this.snipeMult : 1);
        },
        // 箭的路線。回傳 arrows：每支箭的起點、終點、命中（含倍率）、延遲（分裂箭要等主箭飛到）
        path(b, u, arg) {
          const dx0 = arg.x - u.x, dy0 = arg.y - u.y, L = Math.hypot(dx0, dy0);
          if (!(L > 1)) err("請點選射擊方向");
          const dx = dx0 / L, dy = dy0 / L, range = this.rangeFor(u), q1 = upg(u).q1;
          const from = { x: u.x, y: u.y };
          const h = firstHit(b, u.x, u.y, dx, dy, range);
          // 最先進入的煙霧
          let sm = null;
          for (const z of smokes(b)) {
            const span = z.seg ? raySegSpan(u.x, u.y, dx, dy, z, range) : rayCircleSpan(u.x, u.y, dx, dy, z.x, z.y, z.r);
            if (span && span.enter < range && (!sm || span.enter < sm.enter)) sm = span;
          }
          const at = (t) => ({ x: u.x + dx * t, y: u.y + dy * t });
          const arrows = [];
          const passedBeforeHit = sm && sm.enter < h.t;

          if (q1 === "split" && passedBeforeHit && h.t > sm.exit) {
            // 分裂箭矢：在煙霧另一側分成三支，每支都算穿過煙霧
            const E = at(sm.exit), left = range - sm.exit, rad = (this.splitDeg * Math.PI) / 180;
            arrows.push({ from, to: E, hits: [], boosted: true });
            for (const off of [0, -rad, rad]) {
              const a = Math.atan2(dy, dx) + off, ddx = Math.cos(a), ddy = Math.sin(a);
              const hh = firstHit(b, E.x, E.y, ddx, ddy, left);
              arrows.push({
                from: E, to: { x: E.x + ddx * hh.t, y: E.y + ddy * hh.t }, boosted: true, split: true, delayDist: sm.exit,
                hits: hh.hit ? [{ unit: hh.hit, mult: this.smokeMult, note: "（分裂箭・煙霧 ×1.5）" }] : [],
              });
            }
          } else if (q1 === "pierce" && passedBeforeHit) {
            // 穿雲之箭：進入煙霧後穿透，射程內路線上的敵人全部命中（掩體還是擋得住）
            const wall = b.rayCover(u.x, u.y, dx, dy, range, "shot");
            const hits = b.enemies()
              .map((e) => ({ e, t: R.geo.rayCircle(u.x, u.y, dx, dy, e.x, e.y, e.r) }))
              .filter((o) => o.t !== null && o.t <= wall)
              .sort((a, c) => a.t - c.t)
              .map((o) => ({ unit: o.e, mult: this.pierceMult, note: `（穿雲之箭 ×${this.pierceMult}）` }));
            arrows.push({ from, to: at(wall), boosted: true, pierce: true, hits });
          } else {
            // 一般的箭：命中第一個敵人，路線穿過煙霧 ×1.5
            const to = at(h.t);
            const boosted = smokes(b).some((z) => segTouch(z, u.x, u.y, to.x, to.y));
            arrows.push({
              from, to, boosted,
              hits: h.hit ? [{ unit: h.hit, mult: boosted ? this.smokeMult : 1, note: boosted ? "（煙霧 ×1.5）" : "" }] : [],
            });
          }
          return { arrows, dx, dy, range };
        },
        // 分裂箭同時命中同一個目標：合成一次傷害，支數越多倍率越高
        mergeHits(arrows) {
          const out = [], split = new Map();
          for (const a of arrows) for (const h of a.hits) {
            if (!a.split) { out.push(h); continue; }
            split.set(h.unit, (split.get(h.unit) || 0) + 1);
          }
          for (const [unit, n] of split) {
            const mult = this.smokeMult * n * (1 + this.splitStack * (n - 1));
            out.push({ unit, mult, n, note: n > 1 ? `（分裂箭 ${n} 支同時命中 ×${mult.toFixed(2)}）` : "（分裂箭・煙霧 ×1.5）" });
          }
          return out;
        },
        predict(b, u, arg) {
          if (!u.state.loaded) return [];
          return [...new Set(this.path(b, u, arg).arrows.flatMap((a) => a.hits.map((h) => h.unit)))];
        },
        use(b, u, arg) {
          if (!u.state.loaded) {
            u.state.loaded = true;
            u.state.loadPos = { x: u.x, y: u.y };
            b.say(`${u.name} 上膛了`);
            return;
          }
          const { arrows, dx, dy } = this.path(b, u, arg);
          const up = upg(u);
          const cold = R.upHas(up, "fs_cold") && inSmoke(b, u.x, u.y);   // 命路「霧中冷箭」：從煙霧裡射
          u.facing = Math.atan2(dy, dx);
          u.state.loaded = false;
          b.setCooldown(u, "load", Math.max(0, this.cooldown - (cold ? 1 : 0)));
          // 命路「引信箭」：箭穿過的煙霧被點燃（煙霧爆發時那團的尖刺 ×1.5）
          if (R.upHas(up, "fs_fuse")) {
            const lit = smokes(b).filter((z) => !z.lit && arrows.some((a) => segTouch(z, a.from.x, a.from.y, a.to.x, a.to.y)));
            for (const z of lit) { z.lit = true; b.emit({ type: "fxShape", shape: { shape: "circle", x: z.x, y: z.y, radius: z.r }, color: "#e8781e", dur: 600 }); }
            if (lit.length) b.say(`引信箭：點燃了 ${lit.length} 團煙霧`);
          }
          const boosted = arrows.some((a) => a.boosted);
          const kind = arrows.some((a) => a.pierce) ? "穿雲之箭！" : arrows.some((a) => a.split) ? "箭矢分裂成三支！" : boosted ? "（穿過煙霧！）" : "";
          b.say(`${u.name} 射出箭矢${kind}`);
          b.emit({ type: "arrow", arrows, speed: this.projectileSpeed });
          b.emit({ type: "sfx", sound: this.sound });     // Q 的音效只在射箭時播放
          b.bark(u, arrows.some((a) => a.pierce) ? "pierce" : arrows.some((a) => a.split) ? "split" : "shoot");
          let any = false;
          for (const h of this.mergeHits(arrows)) if (h.unit.alive) { any = true; b.damage(u, h.unit, this.base, h.mult * (cold ? this.coldMult : 1), h.note + (cold ? "（霧中冷箭）" : "")); }
          if (!any) b.say("……箭沒有射中");
          if (R.upHas(up, "guerrilla")) u.state.guerrillaNext = true;   // 下一個行動速度 ×1.5
          R.Engravings?.fire(b, u, "arrow", { arrows, still: !movedSinceLoad(u), q: true });      // 刻印（煙嵐漫漫、疾風矢）
        },
      },

      // ---------- E 煙霧吐出 ----------
      smoke: {
        maxFor(u) { return this.max + (R.upHas(upg(u), "plume") ? 1 : 0); },
        durationFor(u) { return this.duration + (R.upHas(upg(u), "linger") ? 1 : 0); },
        status(b, u) {
          const cd = u.cd.smoke || 0;
          if (cd > 0) return { ready: false, cost: this.ap, label: this.name, note: `CD ${cd}`, reason: `冷卻中（還要 ${cd} 回合）` };
          return { ready: true, cost: this.ap, label: this.name, note: `${smokes(b).length}/${this.maxFor(u)}`,
            aim: { type: "point", range: this.range, radius: this.radius, preview: "smoke", max: this.maxFor(u) } };
        },
        use(b, u, arg) {
          if (!(R.dist(u.x, u.y, arg.x, arg.y) <= this.range + 0.5)) err("太遠了，只能放在身邊");
          const list = smokes(b).filter((z) => !z.trail);      // 疾風矢的煙霧軌跡（刻印）不算在上限裡
          if (list.length >= this.maxFor(u)) {        // 超過上限：最舊的那團消失
            const old = list[0];
            b.zones = b.zones.filter((z) => z !== old);
            b.emit({ type: "zoneExpire", zones: [old] });
          }
          b.zones.push({
            id: "z" + Math.random().toString(36).slice(2, 8), type: "smoke", owner: u,
            x: arg.x, y: arg.y, r: this.radius, turnsLeft: this.durationFor(u),
          });
          b.setCooldown(u, "smoke", this.cooldown);
          b.say(`${u.name} 吐出一團煙霧`);
          R.Engravings?.fire(b, u, "smoke", { zone: b.zones[b.zones.length - 1] });      // 刻印（例如繪卷-狂風席捲）
          // 命路「佈陣之煙」：每吐一團煙霧，大招充能 +1
          if (R.upHas(upg(u), "fs_powder")) {
            const need = C.skills.burst.charge;
            if (u.charge < need) { u.charge = Math.min(need, u.charge + 1); b.emit({ type: "buff", unit: u, text: "充能 +1", color: "#c2477a" }); }
          }
          b.bark(u, "smoke");
          b.emit({ type: "sfx", sound: this.sound });
        },
      },

      // ---------- W 大招 煙霧爆發 ----------
      burst: {
        status(b, u) {
          if (u.charge < this.charge) return { ready: false, cost: this.ap, label: this.name, note: `${u.charge}/${this.charge}`, reason: `還要 ${this.charge - u.charge} 回合才能使用` };
          if (!smokes(b).length) return { ready: false, cost: this.ap, label: this.name, note: "沒有煙霧", reason: "場上至少要有一團煙霧" };
          const preview = upg(u).w1 === "finale" ? "finale" : "spikes";
          return { ready: true, cost: this.ap, label: this.name, aim: { type: "point", range: this.range, radius: 14, preview } };
        },
        litW(z) { return z.lit ? this.litMult : 1; },
        spikes(b, u, arg) {
          if (!(R.dist(u.x, u.y, arg.x, arg.y) <= this.range + 0.5)) err("太遠了");
          const target = { x: arg.x, y: arg.y };
          if (upg(u).w1 === "dance") return smokes(b).flatMap((z) => this.danceSpike(b, z, target).map((s) => ({ ...s, w: this.litW(z) })));
          return smokes(b).map((z) => ({
            points: [{ x: z.x, y: z.y }, target], w: this.litW(z),
            hits: alongSeg(b, z.x, z.y, target.x, target.y, this.spikeWidth), delayDist: 0,
          }));
        },
        // 迷煙亂舞：從煙霧射向目標點並繼續飛，撞牆反彈
        danceSpike(b, z, target) {
          const A = b.cfg.arena, W = this.spikeWidth;
          let x = z.x, y = z.y;
          let dx = target.x - z.x, dy = target.y - z.y;
          const L0 = Math.hypot(dx, dy) || 1;
          dx /= L0; dy /= L0;
          let left = L0 + this.danceExtra, bounces = 0, traveled = 0;
          const main = { points: [{ x, y }], hits: new Set(), delayDist: 0 };
          const out = [main];
          // 走到牆或用完射程；回傳走了多遠、有沒有撞牆
          const travel = (x0, y0, ddx, ddy, maxL) => {
            let t = maxL, wall = null;
            if (ddx > 1e-9) { const tw = (A.w - x0) / ddx; if (tw < t) { t = tw; wall = "x"; } }
            if (ddx < -1e-9) { const tw = -x0 / ddx; if (tw < t) { t = tw; wall = "x"; } }
            if (ddy > 1e-9) { const tw = (A.h - y0) / ddy; if (tw < t) { t = tw; wall = "y"; } }
            if (ddy < -1e-9) { const tw = -y0 / ddy; if (tw < t) { t = tw; wall = "y"; } }
            return { t: Math.max(0, t), wall };
          };
          for (let guard = 0; guard < 8 && left > 1; guard++) {
            const step = travel(x, y, dx, dy, left);
            const nx = x + dx * step.t, ny = y + dy * step.t;
            for (const e of alongSeg(b, x, y, nx, ny, W)) main.hits.add(e);
            main.points.push({ x: nx, y: ny });
            traveled += step.t; left -= step.t; x = nx; y = ny;
            if (!step.wall || left <= 1) break;
            if (bounces >= this.danceBounceExt.length) break;    // 最多反彈 3 次，第 4 次撞牆就停
            // 反彈：方向鏡射，延長射程，並分裂出兩支不反彈的尖刺
            if (step.wall === "x") dx = -dx; else dy = -dy;
            const ext = this.danceBounceExt[bounces];
            bounces++;
            left += ext;
            const rad = (this.danceSideDeg * Math.PI) / 180, base = Math.atan2(dy, dx);
            for (const off of [-rad, rad]) {
              const a = base + off, sdx = Math.cos(a), sdy = Math.sin(a);
              const st = travel(x, y, sdx, sdy, ext);
              const ex = x + sdx * st.t, ey = y + sdy * st.t;
              out.push({ points: [{ x, y }, { x: ex, y: ey }], hits: new Set(alongSeg(b, x, y, ex, ey, W)), delayDist: traveled, side: true });
            }
          }
          return out.map((s) => ({ ...s, hits: [...s.hits] }));
        },
        // 看老娘結束這一切：尖刺聚到面前，射出一發穿透飛箭
        finalePath(b, u, arg) {
          if (!(R.dist(u.x, u.y, arg.x, arg.y) <= this.range + 0.5)) err("太遠了");
          const a = Math.atan2(arg.y - u.y, arg.x - u.x), dx = Math.cos(a), dy = Math.sin(a);
          const F = { x: u.x + dx * 40, y: u.y + dy * 40 };
          const A = b.cfg.arena;
          let t = 3000;
          if (dx > 1e-9) t = Math.min(t, (A.w - F.x) / dx);
          if (dx < -1e-9) t = Math.min(t, -F.x / dx);
          if (dy > 1e-9) t = Math.min(t, (A.h - F.y) / dy);
          if (dy < -1e-9) t = Math.min(t, -F.y / dy);
          const end = { x: F.x + dx * t, y: F.y + dy * t };
          return { F, end, ang: a, hits: alongSeg(b, F.x, F.y, end.x, end.y, this.finaleWidth), count: smokes(b).length, weight: smokes(b).reduce((s, z) => s + this.litW(z), 0) };
        },
        predict(b, u, arg) {
          if (upg(u).w1 === "finale") return this.finalePath(b, u, arg).hits;
          return [...new Set(this.spikes(b, u, arg).flatMap((s) => s.hits))];
        },
        origins(b, u) { return upg(u).w1 === "finale" ? [{ x: u.x, y: u.y }] : smokes(b).map((z) => ({ x: z.x, y: z.y })); },
        use(b, u, arg) {
          const target = { x: arg.x, y: arg.y };
          const list = smokes(b);
          u.facing = Math.atan2(target.y - u.y, target.x - u.x);

          if (upg(u).w1 === "finale") {
            const fp = this.finalePath(b, u, arg);
            b.zones = b.zones.filter((z) => z.type !== "smoke");
            u.charge = 0;
            b.say(`${u.name} 發動「看老娘結束這一切」！${fp.count} 根尖刺凝聚成一發飛箭`);
            b.bark(u, "ult");
            b.bark(u, "finale", 0.75);           // 飛箭射出的時候
            b.emit({ type: "spikes", spikes: list.map((z) => ({ points: [{ x: z.x, y: z.y }, fp.F], delayDist: 0 })), consumed: list, speed: this.projectileSpeed });
            b.emit({ type: "finale", from: fp.F, to: fp.end, width: this.finaleWidth, count: fp.count });
            b.emit({ type: "sfx", sound: this.sound });
            const base = this.finalePerSpike * fp.weight;
            if (!fp.hits.length) b.say("……飛箭沒有命中");
            for (const e of fp.hits) if (e.alive) b.damage(u, e, base, 1, `（${fp.count} 根尖刺的飛箭）`);
            return;
          }

          const spikes = this.spikes(b, u, arg);
          b.zones = b.zones.filter((z) => z.type !== "smoke");
          u.charge = 0;
          const extra = spikes.filter((s) => s.side).length;
          b.bark(u, "ult");
          b.say(`${u.name} 發動「煙霧爆發」！${list.length} 根煙霧尖刺射出${extra ? `，反彈分裂出 ${extra} 根` : ""}`);
          b.emit({ type: "spikes", spikes, consumed: list, speed: this.projectileSpeed });
          b.emit({ type: "sfx", sound: this.sound });
          // 每個敵人依命中的尖刺數量結算一次：單根傷害 × 根數
          const count = new Map();
          const lit = new Map();
          for (const s of spikes) for (const e of s.hits) { count.set(e, (count.get(e) || 0) + 1); lit.set(e, (lit.get(e) || 0) + (s.w || 1)); }
          if (!count.size) b.say("……尖刺沒有命中任何敵人");
          for (const [e, n] of count) if (e.alive) { const m = lit.get(e); b.damage(u, e, this.base, m, `（命中 ${n} 根尖刺${m > n ? "・點燃" : ""}）`); }
        },
      },
    },
  });

  function movedSinceLoad(u) {
    const p = u.state.loadPos;
    return !p || Math.hypot(u.x - p.x, u.y - p.y) > 0.5;
  }

  C.smokeTouch = segTouch; C.smokeDist = zDist;      // 刻印（js/engravings-yokai.js）也用
  R.CHARACTERS[C.id] = C;
})();
