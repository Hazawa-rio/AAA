/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/characters/guan.js": "20261229094535" });
// 角色：觀知命（卜卦人）
// 吉位／兇位是場上的區域（zones 的 lucky / unlucky）。從吉位打兇位的敵人傷害更高
// 魔力角色：趨吉避凶、陰陽兩和、乾坤挪移花魔力；被動「天明道法」：給護盾時魔力夠就消耗雙倍魔力，護盾 ×1.5
// 數值都是暫定
(function () {
  const R = window.RPG;
  R.CHARACTERS = R.CHARACTERS || {};
  const err = (m) => { throw new R.ActionError(m); };
  const upg = (u) => u.upg || {};
  const zonesOf = (b, type) => b.zones.filter((z) => z.type === type);
  const inZone = (b, type, x, y) => zonesOf(b, type).some((z) => R.dist(z.x, z.y, x, y) <= z.r);
  const dirOf = (u, arg) => {
    const t = arg.target ? arg.target : arg;
    if (!t || !Number.isFinite(t.x)) err("請點選方向");
    const L = Math.hypot(t.x - u.x, t.y - u.y);
    if (L < 1) err("請點選方向");
    return { dx: (t.x - u.x) / L, dy: (t.y - u.y) / L, ang: Math.atan2(t.y - u.y, t.x - u.x) };
  };

  const C = window.RPG.Data.merge("char.guan", {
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
    // 個性台詞（自負近乎瘋魔的卜卦人，滿口術語，笑裡藏著一點不正常）
    // 戰鬥台詞（barks）在 js/data/lines.js 的 battle（js/lines.js 會放回這裡）

    // 天明道法：給護盾的時候，只要魔力足夠，就消耗雙倍魔力（多付一份），護盾 ×1.5
    //   金剛咒符本身不花魔力：給隊友護盾時多付 talismanMp
    passive: {
      status(b, u) { const need = Math.min(C.skills.omen.mp * 2, C.skills.array.mp * 2); const on = u.mp >= need; return { text: on ? `魔力足夠：護盾 ×${this.mult}（消耗雙倍魔力）` : "魔力不足：護盾不加成", on }; },
    },

    // ===== 技能強化樹 =====
    upgrades: {
      q: {},
      e: {},
      w: {},
    },
    // 敵人的指向攻擊偏掉（大凶之兆）
    deflect(b, e) {
      if (!R.upHas(upg(b.player), "doomOmen") || !(e.state.cursedUntil >= b.round) || Math.random() >= 0.4) return 0;
      return (Math.random() < 0.5 ? -1 : 1) * (25 + Math.random() * 20) * Math.PI / 180;
    },
    onAction(b, u, id, cost) {
      if (R.upHas(upg(u), "double") && cost > 0 && u.alive && inZone(b, "lucky", u.x, u.y) && u.hp < u.maxHp) b.heal(u, Math.max(1, Math.round(u.maxHp * 0.05)), "（好事成雙）");
    },
    // 任何單位回合開始：噩運連連的禁錮、難神降禍的陰陽陣
    onTurnStart(b, unit) {
      if (unit.team !== "enemy" || !unit.alive) return;
      const up = upg(b.player);
      if (R.upHas(up, "jinx") && !unit.def.trial && !b.room.trial && zonesOf(b, "unlucky").some((z) => R.dist(z.x, z.y, unit.x, unit.y) + unit.r <= z.r)) unit.state.imprisoned = true;
      for (const z of zonesOf(b, "taijiField")) if (R.dist(z.x, z.y, unit.x, unit.y) <= z.r + unit.r) { b.emit({ type: "fxShape", shape: { shape: "circle", x: unit.x, y: unit.y, radius: unit.r + 10 }, color: "#7a3fb0", dur: 400 }); b.damage(b.player, unit, z.base, 1, "（難神降禍）"); }
    },
    // 從吉位攻擊兇位：傷害增加（battle.damage 會問）
    positionMult(b, src, dst) {
      let mult = 1, note = "";
      if (inZone(b, "lucky", src.x, src.y) && inZone(b, "unlucky", dst.x, dst.y)) { const k = R.upHas(upg(src), "fullLuck") ? C.skills.yinyang.bonusHigh : C.skills.yinyang.bonus; mult *= k; note += `（吉位打兇位 ×${k}）`; }
      if (R.upHas(upg(src), "luckyAura") && src.shield > 0 && src.state.blessed) { mult *= 1.2; note += "（大吉之勢）"; }
      return { mult, note };
    },
    giveShield(b, u, a, base, note) {
      const s = this.shieldOf(b, u, base);
      const got = b.addShield(a, s.amount, `${note}${s.note}`);
      if (a === u && got) u.state.blessed = true;
      return got;
    },
    // 天明道法：同一次技能裡只判斷、只多扣一次（趨吉避凶一次給好幾個人護盾，也只多付一份）
    shieldOf(b, u, base) {
      const P = this.passive, sk = b.currentSkill && this.skills[b.currentSkill];
      if (b._daoSeq !== b.skillSeq) {
        b._daoSeq = b.skillSeq;
        const cost = sk?.mp || P.talismanMp, need = (sk?.mp || 0) + cost;      // 技能本身的魔力（之後才扣）＋多付的一份
        b._daoOn = u.maxMp > 0 && u.mp >= need;
        if (b._daoOn) { u.mp -= cost; b.say(`天明道法：多消耗 ${cost} 點魔力，護盾 ×${P.mult}`); b.emit({ type: "buff", unit: u, text: `天明道法 −${cost} MP`, color: "#2f6fd6" }); }
      }
      return { amount: Math.round(base * (1 + u.atk / 100) * (b._daoOn ? P.mult : 1)), note: b._daoOn ? `（天明道法 ×${P.mult}）` : "" };
    },
    // 我方（自己＋召喚物、馬車）
    friends(b, u) { return [u, ...b.allies()]; },


    skills: {
      // ---------- 普攻 金剛咒符 ----------
      talisman: {
        status(b, u) { return { ready: true, cost: this.ap, label: this.name, aim: { type: "enemy", range: this.range, free: true } }; },
        path(b, u, arg) {
          const d = dirOf(u, arg);
          let hit = null, t = b.rayCover(u.x, u.y, d.dx, d.dy, this.range, "shot");      // 符咒＝投射物：撞到掩體就停
          for (const e of [...b.targetsFor(u), ...b.allies()]) {
            const h = R.geo.rayCircle(u.x, u.y, d.dx, d.dy, e.x, e.y, e.r);
            if (h !== null && h < t && h > 0) { hit = e; t = h; }
          }
          return { d, hit, to: { x: u.x + d.dx * t, y: u.y + d.dy * t } };
        },
        predict(b, u, arg) {
          if (arg.target && b.reach(u, arg.target) > this.range) err("距離太遠");
          const p = this.path(b, u, arg); return p.hit && p.hit.team === "enemy" ? [p.hit] : [];
        },
        preview(b, u, arg) {
          const p = this.path(b, u, arg);
          return { shapes: [{ shape: "line", x1: u.x, y1: u.y, x2: p.to.x, y2: p.to.y, width: 14 }], hits: p.hit?.team === "enemy" ? [p.hit] : [], allies: p.hit && p.hit.team !== "enemy" ? [p.hit] : [] };
        },
        use(b, u, arg) {
          const p = this.path(b, u, arg);
          u.facing = p.d.ang;
          b.say(`${u.name} 射出「金剛咒符」`);
          b.emit({ type: "sfx", sound: this.sound });
          b.emit({ type: "talisman", from: { x: u.x, y: u.y }, to: p.to, dur: Math.max(200, (R.dist(u.x, u.y, p.to.x, p.to.y) / this.projectileSpeed) * 1000) });
          R.Engravings?.fire(b, u, "talisman", { d: p.d, lucky: inZone(b, "lucky", u.x, u.y) });      // 刻印（祈福繪馬）
          if (!p.hit) { b.say("……符咒落空了"); b.emit({ type: "miss", x: p.to.x, y: p.to.y }); return; }
          if (p.hit.team === "enemy") b.damage(u, p.hit, this.base);
          else { C.giveShield(b, u, p.hit, this.shield, "（金剛咒符）"); b.bark(u, "healOther"); }
        },
      },

      // ---------- Q 趨吉避凶 ----------
      omen: {
        status(b, u) {
          const cd = u.cd.omen || 0;
          if (cd > 0) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `CD ${cd}`, reason: `冷卻中（還要 ${cd} 回合）` };
          if (u.mp < this.mp) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, reason: "魔力不足" };
          return { ready: true, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, aim: { type: "none" } };
        },
        rad(u) { return this.radius * (R.upHas(upg(u), "calamity") ? 1.4 : 1); },
        hits(b, u) { return b.enemies().filter((e) => R.dist(e.x, e.y, u.x, u.y) <= this.rad(u) + e.r); },
        predict(b, u) { return []; },
        preview(b, u) { return { shapes: [{ shape: "circle", x: u.x, y: u.y, radius: this.rad(u) }], hits: this.hits(b, u), allies: C.friends(b, u).filter((a) => a !== u && R.dist(a.x, a.y, u.x, u.y) <= this.rad(u) + a.r) }; },
        areaCenter(b, u) { return { x: u.x, y: u.y }; },
        use(b, u) {
          b.setCooldown(u, "omen", this.cooldown);
          b.say(`${u.name} 使用「趨吉避凶」`);
          b.emit({ type: "sfx", sound: this.sound });
          b.bark(u, "omen");
          const R0 = this.rad(u);
          b.emit({ type: "fxShape", shape: { shape: "circle", x: u.x, y: u.y, radius: R0 }, color: "#d4a017", dur: 600 });
          for (const a of C.friends(b, u)) {
            if (R.dist(a.x, a.y, u.x, u.y) > R0 + a.r) continue;
            const gone = [];
            if (a === u || !a.ward) for (let i = 0; i < (R.upHas(upg(u), "fortune") ? 2 : 1); i++) { const g = b.cleanse(a); if (g) gone.push(g); }
            if (gone.length) b.emit({ type: "buff", unit: a, text: `吉卦：去除${gone.join("、")}`, color: "#b8860b" });
            C.giveShield(b, u, a, this.shield * (gone.length ? 1 + this.cleanseBonus : 1), `（吉卦${gone.length ? "・去除" + gone.join("、") : ""}）`);
          }
          for (const e of this.hits(b, u)) { b.weaken(e, this.weakMult, 1, "兇卦：虛弱"); (e.parent || e).state.cursedUntil = b.round + 1; }
        },
      },

      // ---------- E 陰陽兩和 ----------
      yinyang: {
        size(u) { return R.upHas(upg(u), "greatEvil") ? 1.35 : 1; },
        status(b, u) {
          const cd = u.cd.yinyang || 0;
          if (cd > 0) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `CD ${cd}`, reason: `冷卻中（還要 ${cd} 回合）` };
          if (u.mp < this.mp) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, reason: "魔力不足" };
          return { ready: true, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, aim: { type: "direction" } };
        },
        spots(b, u, arg) {
          const d = dirOf(u, arg);
          return { d, lucky: { x: u.x, y: u.y }, unlucky: { x: u.x + d.dx * this.dist, y: u.y + d.dy * this.dist } };
        },
        predict(b, u) { return []; },
        preview(b, u, arg) {
          const s = this.spots(b, u, arg);
          return {
            shapes: [
              { shape: "circle", x: s.lucky.x, y: s.lucky.y, radius: this.luckyR * this.size(u), color: "#d4a017", label: "吉" },
              { shape: "circle", x: s.unlucky.x, y: s.unlucky.y, radius: this.unluckyR * this.size(u), color: "#8a1a24", label: "兇" },
            ],
            hits: b.enemies().filter((e) => R.dist(e.x, e.y, s.unlucky.x, s.unlucky.y) <= this.unluckyR * this.size(u)),
          };
        },
        use(b, u, arg) {
          const s = this.spots(b, u, arg);
          u.facing = s.d.ang;
          b.setCooldown(u, "yinyang", this.cooldown);
          b.zones = b.zones.filter((z) => !((z.type === "lucky" || z.type === "unlucky") && z.owner === u));
          const k = this.size(u), turns = R.upHas(upg(u), "jinx") ? 1 : this.turns;
          b.zones.push({ id: "lk" + Math.random().toString(36).slice(2, 7), type: "lucky", owner: u, x: s.lucky.x, y: s.lucky.y, r: this.luckyR * k, turnsLeft: turns });
          b.zones.push({ id: "uk" + Math.random().toString(36).slice(2, 7), type: "unlucky", owner: u, x: s.unlucky.x, y: s.unlucky.y, r: this.unluckyR * k, turnsLeft: turns });
          b.bark(u, "yinyang");
          b.say(`${u.name} 使用「陰陽兩和」：身邊成了吉位，前方成了兇位`);
          R.Engravings?.fire(b, u, "unlucky", { zone: b.zones[b.zones.length - 1] });      // 刻印（禍津日穢片）
          b.emit({ type: "sfx", sound: this.sound });
        },
      },

      // ---------- W 乾坤挪移 ----------
      array: {
        circle(b, u) {
          const L = zonesOf(b, "lucky").find((z) => z.owner === u), U = zonesOf(b, "unlucky").find((z) => z.owner === u);
          if (!L || !U) return null;
          const D = R.dist(L.x, L.y, U.x, U.y) || 1, dx = (U.x - L.x) / D, dy = (U.y - L.y) / D;
          const a = { x: L.x - dx * L.r, y: L.y - dy * L.r }, c = { x: U.x + dx * U.r, y: U.y + dy * U.r };
          return { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2, radius: R.dist(a.x, a.y, c.x, c.y) / 2 };
        },
        status(b, u) {
          if (u.charge < this.charge) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `${u.charge}/${this.charge}`, reason: `還要 ${this.charge - u.charge} 回合才能使用` };
          if (!this.circle(b, u)) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: "沒有吉凶位", reason: "要先用「陰陽兩和」做出吉位和兇位" };
          if (u.mp < this.mp) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, reason: "魔力不足" };
          return { ready: true, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, aim: { type: "none" } };
        },
        predict(b, u) { return []; },
        preview(b, u) {
          const c = this.circle(b, u);
          if (!c) return null;
          return { shapes: [{ shape: "circle", ...c }], hits: b.enemies().filter((e) => R.dist(e.x, e.y, c.x, c.y) <= c.radius + e.r), allies: C.friends(b, u).filter((a) => a !== u && R.dist(a.x, a.y, c.x, c.y) <= c.radius + a.r) };
        },
        areaCenter(b, u) { const c = this.circle(b, u); return c ? { x: c.x, y: c.y } : { x: u.x, y: u.y }; },
        use(b, u) {
          const c = this.circle(b, u);
          if (!c) err("要先有吉位和兇位");
          u.charge = 0;
          b.say(`${u.name} 使用「乾坤挪移」！`);
          b.bark(u, "ult");
          b.emit({ type: "sfx", sound: this.sound });
          b.emit({ type: "taiji", x: c.x, y: c.y, r: c.radius });
          for (const a of C.friends(b, u)) {
            if (R.dist(a.x, a.y, c.x, c.y) > c.radius + a.r) continue;
            if (upg(u).w1 === "bless" && (a === u || !a.ward)) { const gone = []; for (let g = b.cleanse(a); g; g = b.cleanse(a)) gone.push(g); if (gone.length) b.emit({ type: "buff", unit: a, text: `天仙賜福：去除${gone.join("、")}`, color: "#b8860b" }); }
            C.giveShield(b, u, a, this.shield, "（大吉）");
          }
          if (upg(u).w1 === "calamityGod") {
            b.zones = b.zones.filter((z) => !((z.type === "lucky" || z.type === "unlucky") && z.owner === u));
            b.zones.push({ id: "tj" + Math.random().toString(36).slice(2, 7), type: "taijiField", owner: u, x: c.x, y: c.y, r: c.radius, base: this.fieldBase, turnsLeft: 2 });
            b.say("吉位和兇位捲進了陰陽陣，陣法持續轉動（難神降禍）");
          }
          for (const e of b.enemies()) if (R.dist(e.x, e.y, c.x, c.y) <= c.radius + e.r) b.weaken(e, this.weakMult, this.weakRounds, "大兇：虛弱");
        },
      },
    },
  });

  R.CHARACTERS[C.id] = C;
})();
