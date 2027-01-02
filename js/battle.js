/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/battle.js": "20270102154844" });
// 戰鬥規則（不碰畫面）。畫面透過 battle.on(fn) 收到事件後重畫。
// 角色技能寫在 js/characters/，敵人 AI 寫在 js/ai.js，這裡只提供共用的規則。
(function () {
  const R = window.RPG;
  const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));
  R.dist = dist;
  R.sleep = sleep;

  // ---------- 幾何 ----------
  const angDiff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const geo = {
    // 點到線段的距離
    pointSeg(px, py, ax, ay, bx, by) {
      const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
      const t = L2 ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L2)) : 0;
      return dist(px, py, ax + dx * t, ay + dy * t);
    },
    // 射線（單位方向 dx,dy）碰到圓的最近距離，沒碰到回傳 null
    rayCircle(ax, ay, dx, dy, cx, cy, r) {
      const fx = ax - cx, fy = ay - cy;
      const b = fx * dx + fy * dy, c = fx * fx + fy * fy - r * r;
      const disc = b * b - c;
      if (disc < 0) return null;
      const t = -b - Math.sqrt(disc);
      return t >= 0 ? t : (c <= 0 ? 0 : null);
    },
    // 點是否在旋轉長方形內（從 (x,y) 沿 ang 延伸 length，寬 width）
    inRect(px, py, t, margin) {
      const dx = px - t.x, dy = py - t.y, c = Math.cos(t.ang), s = Math.sin(t.ang);
      const along = dx * c + dy * s, across = -dx * s + dy * c;
      return along >= -margin && along <= t.length + margin && Math.abs(across) <= t.width / 2 + margin;
    },
    // 點是否在扇形內（圓心 x,y、朝 ang、半角 half、半徑 radius）
    inSector(px, py, t, margin) {
      const d = dist(px, py, t.x, t.y);
      if (d > t.radius + margin) return false;
      if (d <= margin) return true;
      return angDiff(Math.atan2(py - t.y, px - t.x), t.ang) <= t.half + Math.asin(Math.min(1, margin / d));
    },
    angDiff,
  };
  R.geo = geo;

  class ActionError extends Error {}
  R.ActionError = ActionError;

  let nextId = 1;
  class Unit {
    constructor(team, kind, def, stats, x, y, r) {
      this.id = "u" + nextId++;
      this.team = team;
      this.kind = kind;
      this.def = def;              // 角色或敵人的設定（技能數值即時讀這裡）
      this.name = def.name;
      this.x = x; this.y = y;
      this.r = r;                  // 碰撞半徑（Boss 核心比較大）
      this.maxHp = this.hp = stats.hp;
      this.maxMp = this.mp = stats.mp || 0;
      this.atk = stats.atk; this.df = stats.df; this.spd = stats.spd;
      this.maxAp = this.ap = stats.ap;
      this.facing = team === "player" ? -Math.PI / 2 : Math.PI / 2;
      this.state = {};             // 角色/敵人自己的狀態（上膛、蓄力…）
      this.cd = {};                // 冷卻：技能 id → 還要幾次行動
      this._cdSet = new Set();     // 這次行動剛設定的冷卻，不要馬上扣
      this.actions = 0;            // 累計行動次數
      this.charge = 0;             // 大招充能（行動次數）
      this.initRoll = 0;           // d20 擲出的點數
      this.part = false;           // 是否為 Boss 的部位（不參與回合）
      this.parent = null;
      this.parts = [];
    }
    get alive() { return this.hp > 0 || !!this.keepAlive; }   // keepAlive：教學 NPC 這種不會倒下的單位
    get initiative() { return this.initRoll + this.spd + (this.initMod || 0); }
  }

  class Battle {
    // variant：有多個選擇的房間（Boss 測試房）要用哪一個
    constructor(cfg, charId, roomId, variant) {
      this.cfg = cfg;
      this.room = R.resolveRoom ? R.resolveRoom(cfg, roomId, variant) : cfg.rooms[roomId] || Object.values(cfg.rooms)[0];
      this.units = [];
      const ch = R.CHARACTERS[charId] || Object.values(R.CHARACTERS)[0];
      this.char = ch;
      const ps = this.room.playerStart;
      // 成長系統：等級、數值、技能強化（沒有成長系統或固定角色就用原始數值）
      const grow = R.Progress ? R.Progress.forBattle(ch) : { level: 1, stats: ch.stats, upg: {} };
      this.player = this.add(new Unit("player", ch.id, ch, grow.stats, ps.x, ps.y, cfg.body * (ch.bodyScale || 1)));   // 蒼幽比較小：比較難被打中
      this.player.level = grow.level;
      this.player.upg = grow.upg;          // 例如 { q1: "split", e2: "linger", w1: "dance" }
      this.player.fate = grow.fate || null; // 命路的通用效果（js/fate.js）：造成／受到的傷害、治療、護盾、魔力消耗、冷卻
      this.player.items = grow.items || []; // 寶物欄（最多 6 格）
      this.player.marks = grow.marks || {}; // 刻印 { id: 層數 }（js/engravings.js；角色檔用 R.markHas(u, id)）
      this.crystals = (this.room.crystals || []).map((c) => ({ ...c, broken: false }));   // 例如翁爾貢的房間：邊緣的能量水晶
      if (R.Items?.onStart) R.Items.onStart(this, this.player);
      R.Engravings?.onStart(this, this.player);          // 例如天才的1%靈感：投射技能的射程變長
      for (const sp of this.room.wave) this.spawnEnemy(sp);
      // 護送戰：要保護的馬車（會被敵人的攻擊打到，不參與回合）
      this.wards = [];
      for (const w of this.room.escort ? this.room.wagons || [] : []) {
        const d = { ...this.room.wagon, ...w, hp: w.hp || this.room.wagon.hp, atk: 0, df: 0, spd: 0, ap: 0 };
        const u = this.add(new Unit("ally", "wagon", d, d, w.x, w.y, d.r || 34));
        u.ward = true;
        this.wards.push(u);
      }

      this.round = 0;
      this.order = [];
      this.idx = -1;
      this.phase = "idle";        // player / enemy / over
      this.result = null;
      this.charges = [];          // 蓄力到下次回合才發動的攻擊（史萊姆壓制）
      this.zones = [];            // 場上的區域效果（煙霧…）
      this.threats = [];          // 正在倒數的預告攻擊（長方形 / 扇形 / 圓形）
      this.projectiles = [];      // 飛行中的光彈
      this.log = [];
      this.listeners = new Set();
      this.bushes = this.makeBushes();   // 地形：草原的草叢
      this.dead = false;
      this._timers = new Set();
      ch.init?.(this, this.player);           // 敵人都放好之後才初始化角色（心魔要找空位）
    }

    spawnEnemy(sp) {
      const d = this.cfg.enemies[sp.kind];
      const u = this.add(new Unit("enemy", sp.kind, d, d, sp.x, sp.y, d.r || this.cfg.body));
      u.home = { x: sp.x, y: sp.y };       // 出生點（復活時用）
      // Boss 的部位（例如能量矩陣）：可以被攻擊，但不參與行動順序
      for (const pd of d.parts || []) {
        const a = (pd.angle * Math.PI) / 180;
        const p = this.add(new Unit("enemy", d.part.kind || "part", d.part, d.part,
          sp.x + Math.cos(a) * d.armLength, sp.y + Math.sin(a) * d.armLength, d.part.r || this.cfg.body));
        p.name = pd.name;
        p.part = true;
        p.parent = u;
        p.angle = a;
        u.parts.push(p);
      }
      // 全體敵人的生命倍率（使用者 1/2：多少要降低回合數，不然一輪的時間會太長）：所有戰鬥都算（Boss、部位也是）
      const gm = R.LevelSync?.enemyHp?.() ?? 1;
      if (gm !== 1) for (const x of [u, ...u.parts]) { x.maxHp = Math.max(1, Math.round(x.maxHp * gm)); x.hp = Math.max(1, Math.round(x.hp * gm)); }
      R.AI[d.ai]?.init?.(this, u);
      if (this.sync) this.applySync([u, ...u.parts]);          // 戰鬥中途叫出來的敵人也照等級同步
      return u;
    }
    // 等級同步：敵人的生命、傷害照玩家等級調整（js/level-sync.js 算倍率）
    applySync(list) {
      const s = this.sync; if (!s) return;
      for (const u of list || this.units.filter((x) => x.team === "enemy")) {
        if (u.synced || u.team !== "enemy" || u.demon || u.cage || u.npc) continue; u.synced = true;
        u.maxHp = Math.max(1, Math.round(u.maxHp * s.hp)); u.hp = Math.max(1, Math.round(u.hp * s.hp)); u.syncDmg = s.dmg;
      }
    }

    add(u) { if (u.mv == null) u.mv = this.cfg.moveBar; this.units.push(u); return u; }
    // 移動條（使用者 12/27）：這場戰鬥用不用（黑白迷城 legacyMove、護送戰、即時行動的房間不用）
    get barOn() { return !!this.cfg.moveBar && !this.room.legacyMove && !this.room.escort && !this.realtime && !this.freeAP; }
    mvLeft(u) { return this.barOn ? Math.max(0, u.mv ?? this.cfg.moveBar) : Infinity; }
    spendMv(u, d) { if (this.barOn) u.mv = Math.max(0, (u.mv ?? this.cfg.moveBar) - d); }
    on(fn) { this.listeners.add(fn); }
    // 畫面那邊就算出錯，也不能讓戰鬥流程卡住
    emit(ev) {
      if (this.dead) return;
      this.syncRiders();
      if (ev && this.bushes?.length) this.cutBushes(ev);
      for (const f of this.listeners) {
        try { f(ev || { type: "update" }); } catch (e) { console.error(e); }
      }
    }
    say(t) { this.log.push(t); if (this.log.length > 120) this.log.shift(); }
    destroy() {
      this.dead = true;
      this.listeners.clear();
      for (const t of this._timers) clearTimeout(t);
      clearInterval(this._projTimer);
      this.projectiles = [];
    }
    // 攻擊力只算一次的傷害（見 damage 的 atkOnce）
    // 戰鬥紀錄合併（使用者 12/29：織夢的追擊在戰鬥紀錄裡要合併，不然太長）：fn 裡的「受到 N 點傷害」每個目標合成一行
    mergeLog(label, fn) {
      const prev = this._merge, m = (this._merge = { list: new Map() });
      try { return fn(); } finally {
        this._merge = prev;
        for (const [u, a] of m.list) this.say(`${u.name} 受到 ${a.reduce((x, y) => x + y, 0)} 點傷害（${label} ${a.length} 下${a.length > 1 ? "：" + a.join("＋") : ""}）`);
      }
    }
    damageOnce(src, dst, base, mult = 1, note = "") { this.atkOnce = true; try { return this.damage(src, dst, base, mult, note); } finally { this.atkOnce = false; } }
    wait(s) {
      return new Promise((res) => {
        const id = setTimeout(() => { this._timers.delete(id); res(); }, s * 1000);
        this._timers.add(id);
      });
    }

    get current() { return this.order[this.idx]; }
    // 一般敵人（不含心魔這種特殊目標）
    enemies() { return this.units.filter((u) => u.team === "enemy" && u.alive && !u.demon && !u.cage); }
    cages() { return this.units.filter((u) => u.cage && u.alive); }
    mainEnemies() { return this.enemies().filter((u) => !u.part); }
    demons() { return this.units.filter((u) => u.demon && u.alive); }
    // 某個玩家角色能攻擊的目標：心魔只有召喚它的角色打得到
    npcs() { return this.units.filter((u) => u.npc && u.alive); }
    targetsFor(u) { return [...this.enemies().filter((e) => !e.state?.dived && !e.def.host), ...this.cages(), ...this.demons().filter((d) => d.owner === u), ...this.npcs()]; }
    // 困住玩家的聖牢籠
    cageOf(u) { return this.cages().find((c) => c.holds === u) || null; }
    inCage(c, x, y, margin = 0) { return Math.abs(x - c.x) <= c.size / 2 - margin && Math.abs(y - c.y) <= c.size / 2 - margin; }
    // 移動半徑 = 速度 × 13；speedBoost 是暫時的速度倍率（例如游擊作戰）
    // 移動半徑：速度 × 倍率（游擊作戰加速、麻痺減速…）
    moveRadius(u) { if (u.state?.rooted) return 0; return Math.max(0, Math.min(this.mvLeft(u) - this.mvReserve(u), this.stepRadius(u))); }
    // 會閃避的敵人（def.dodge）在自己回合、回合外的傾向移動時，留一段移動條給閃避（def.dodgeReserve，預設 200）；閃避本身可以用到底
    mvReserve(u) { return u.team === "enemy" && u.def.dodge && !this._dodging && this.barOn ? (u.def.dodgeReserve ?? 200) : 0; }        // 移動條剩多少，就最多走多少
    stepRadius(u) { if (u.state?.rooted) return 0; return u.spd * this.cfg.movePerSpd * (u.state?.speedBoost || 1) * (this.slowed(u) ? u.state.slowMult : 1); }   // 速度決定的「一次最多走多遠」
    // 麻痺（減速）、破防：在 until 那一回合結束前有效
    slowed(u) { return !!u.state && u.state.slowUntil >= this.round; }
    defOf(u) { return u.state?.defDownUntil >= this.round ? Math.round(u.df * u.state.defDownMult) : u.df; }
    // 我方的召喚物（例如薇薇拉的巨大蘑菇）：會被敵人的攻擊打到、吸引低智力敵人
    allies() { return this.units.filter((u) => (u.summon || u.ward || u.helper) && u.alive); }     // helper：助戰（例如獠牙的承諾）
    isBossUnit(e) { return !!(e.def?.boss || e.def?.bigBar); }
    // 敵人要打誰：低智力的敵人會被附近的召喚物吸引
    aggroTarget(e) {
      const p = this.player;
      if (this.room.escort && !e.def.ignoreWards) return this.escortTarget(e);      // 護送戰：一般敵人都衝向要保護的東西（玩家靠近時改打玩家）
      // 被召喚物打到而惹火（例如蒼幽的幽靈魚）：不管智力高低，先反擊那隻召喚物
      // 幽靈魚這類「低優先」的召喚物（lowPri）：範圍內有玩家時，敵人先打玩家（使用者 11/22）
      const pInRange = p?.alive && dist(e.x, e.y, p.x, p.y) <= this.cfg.lowPriRange;
      const pv = e.state?.provokedBy;
      if (pv && pv.alive && e.state.provokedUntil >= this.round && !(pv.lowPri && pInRange)) return pv;
      // 範圍嘲諷（例如薇薇拉的巨大蘑菇）：只對小怪有效（Boss 不受影響），不管智力高低
      if (!this.isBossUnit(e)) {
        let tb = null, td = Infinity;
        for (const a of this.allies()) { const d = dist(e.x, e.y, a.x, a.y); if (a.taunt && d <= a.taunt + e.r && d < td) { tb = a; td = d; } }
        if (tb) return tb;
      }
      if (!e.def.lowIntel) return p;
      let best = p, bd = dist(e.x, e.y, p.x, p.y) - (e.def.decoyBias ?? 150);
      for (const a of this.allies()) {
        const d = dist(e.x, e.y, a.x, a.y);
        if (a.decoy && d < bd && !(a.lowPri && pInRange)) { best = a; bd = d; }
      }
      return best;
    }

    // 角色的個性台詞（畫面決定要不要顯示，不會每次都跳）
    bark(u, key, delay = 0) { if (u === this.player) key = this.char.barkKey?.(this, u, key) || key; this.emit({ type: "bark", unit: u, key, delay }); }   // barkKey：角色換事件名（例如魘受傷＝yanHurt）

    heal(u, amount, note = "") {
      if (!u.alive || amount <= 0) return 0;
      // 角色無法回復（例如悠魘變身成魘）
      if (this.char.noHeal?.(this, u)) { this.emit({ type: "miss", x: u.x, y: u.y, text: "無法回復" }); return 0; }
      if (u.team === "player" && this.player?.fate?.heal) amount = Math.round(amount * this.player.fate.heal);   // 命路：治療量
      const got = Math.min(amount, u.maxHp - u.hp);
      if (got <= 0) return 0;
      u.hp += got;
      this.say(`${u.name} 回復 ${got} 點生命${note}`);
      this.emit({ type: "heal", unit: u, amount: got });
      return got;
    }
    // 護盾：先扣護盾再扣生命（上限＝最大生命的 maxShieldRatio）
    addShield(u, amount, note = "") {
      if (!u.alive || amount <= 0) return 0;
      if (u.team === "player" && this.player?.fate?.shield) amount *= this.player.fate.shield;   // 命路：給的護盾
      const cap = Math.round(u.maxHp * (this.cfg.maxShieldRatio || 0.8));
      const got = Math.max(0, Math.min(Math.round(amount), cap - (u.shield || 0)));
      if (got <= 0) return 0;
      u.shield = (u.shield || 0) + got;
      this.say(`${u.name} 獲得 ${got} 點護盾${note}`);
      this.emit({ type: "shieldGain", unit: u, amount: got });
      return got;
    }
    // 虛弱：造成的傷害變低（到 until 那一回合結束前）
    weaken(u, mult, rounds = 1, text = "虛弱") {
      const who = u.parent || u;
      if (!who.alive) return;
      const until = this.round + rounds;
      who.state.weakMult = who.state.weakUntil >= this.round ? Math.min(who.state.weakMult, mult) : mult;
      who.state.weakUntil = Math.max(who.state.weakUntil || 0, until);
      this.emit({ type: "buff", unit: u, text, color: "#7a3fb0" });
    }
    weakOf(u) { const w = u.parent || u; return w.state?.weakUntil >= this.round ? w.state.weakMult : 1; }
    // 有沒有負面狀態可以解除（例如乳酸飲料要先確認）
    hasDebuff(u) { const s = u.state || {}, r = this.round; return s.flawUntil >= r || s.slowUntil >= r || s.defDownUntil >= r || s.weakUntil >= r || !!s.apPenalty || s.poison > 0; }   // poison：彌華姬的中毒
    // 去除一個負面狀態（破綻、麻痺、破防、虛弱、扣行動點），回傳去掉的名稱
    cleanse(u) {
      const s = u.state;
      if (s.flawUntil >= this.round) { s.flawUntil = 0; return "破綻"; }
      if (s.slowUntil >= this.round) { s.slowUntil = 0; return "麻痺"; }
      if (s.defDownUntil >= this.round) { s.defDownUntil = 0; return "破防"; }
      if (s.weakUntil >= this.round) { s.weakUntil = 0; return "虛弱"; }
      if (s.apPenalty) { s.apPenalty = 0; return "行動點減少"; }
      return null;
    }
    // 能站的範圍：例如海上的戰鬥，玩家只能在船上（room.walk 長方形）
    // 房間裡的障礙物（例如理性倉庫的貨架、遺跡的柱子）：誰都不能站上去（會飛的古代巡弋機關也一樣）
    // 遺跡的矮牆：地上走的（玩家、守衛機關）不能站上去；會飛的巡弋機關飛得過去
    obstacleAt(u, x, y) {
      const r = (u.r || this.cfg.body) * 0.85, hit = (o) => x + r > o.x && x - r < o.x + o.w && y + r > o.y && y - r < o.y + o.h;
      if (this.room.obstacles?.some(hit)) return this.room.terrain === "ruins" ? "柱子" : "貨架";
      if (!u.def?.fly && this.room.lowWalls?.some(hit)) return "矮牆";
      return null;
    }
    onObstacle(u, x, y) { return !!this.obstacleAt(u, x, y); }
    // ===== 掩體（定案，使用者 11/22）=====
    //   高掩體＝room.obstacles（貨架、柱子…）；矮掩體＝room.lowWalls（矮牆、厄羅德隆起的地面…）
    //   kind：shot 投射物、line 直線攻擊、dash 直線位移（衝刺、撲擊、擊退、拉扯）→ 高、矮都擋
    //         leap 特定位移（跳躍）、throw 投擲物（拋物線）→ 只有高掩體擋（矮的越得過去，但不能落在上面）
    //   從天上落下的圓形範圍、扇形揮砍、一般移動（點了直接到）不受影響
    //   雙方都適用：敵人的攻擊和玩家的攻擊一樣會被擋
    coverRects(kind = "line") {
      const hi = this.room.obstacles || [], lo = this.room.lowWalls || [];
      return kind === "leap" || kind === "throw" ? hi : lo.length ? hi.concat(lo) : hi;
    }
    // a→b 的線段第一個碰到的掩體（r＝把掩體往外擴，例如身體半徑）；起點本來就在某個掩體裡的話，那一個不算
    coverHit(a, b, kind = "line", r = 0) {
      const dx = b.x - a.x, dy = b.y - a.y, lo = this.room.lowWalls || [];
      let best = null;
      for (const o of this.coverRects(kind)) {
        const x0 = o.x - r, x1 = o.x + o.w + r, y0 = o.y - r, y1 = o.y + o.h + r;
        if (a.x > x0 && a.x < x1 && a.y > y0 && a.y < y1) continue;
        let t0 = 0, t1 = 1, ok = true;
        for (const [p, d, lo0, hi0] of [[a.x, dx, x0, x1], [a.y, dy, y0, y1]]) {
          if (Math.abs(d) < 1e-9) { if (p <= lo0 || p >= hi0) { ok = false; break; } continue; }
          let u0 = (lo0 - p) / d, u1 = (hi0 - p) / d;
          if (u0 > u1) [u0, u1] = [u1, u0];
          t0 = Math.max(t0, u0); t1 = Math.min(t1, u1);
          if (t0 >= t1) { ok = false; break; }
        }
        if (ok && t0 <= 1 && (!best || t0 < best.t)) best = { t: t0, x: a.x + dx * t0, y: a.y + dy * t0, o, low: lo.includes(o) };
      }
      return best;
    }
    // 這個單位從 from 看得到（沒被掩體擋住）：玩家、敵人的直線攻擊、射擊都用這個
    seen(from, e, kind = "line") { return !this.coverHit(from, e, kind); }
    // 射線（單位方向 dx,dy）碰到掩體的距離（沒碰到＝len）
    rayCover(x, y, dx, dy, len, kind = "line", r = 0) {
      const h = this.coverHit({ x, y }, { x: x + dx * len, y: y + dy * len }, kind, r);
      return h ? h.t * len : len;
    }
    // 直線（a→z）被掩體切短之後的終點
    clipLine(a, z, kind = "line") { const h = this.coverHit(a, z, kind); return h ? { x: h.x, y: h.y, cut: true, cover: h } : { x: z.x, y: z.y, cut: false }; }
    coverName(h) { return h?.o?.name || (h?.low ? "矮牆" : this.room.terrain === "ruins" ? "柱子" : "貨架"); }
    // 位移：從 from 往 to 走，碰到掩體就停在前面；落點不能在掩體上、不能和別的單位重疊（往回退到能站的地方）
    //   kind：dash（直線位移）或 leap（跳躍：越得過矮掩體）
    travel(u, from, to, kind = "dash") {
      const A = this.cfg.arena, r = (u.r || this.cfg.body);
      to = { x: Math.min(Math.max(to.x, r), A.w - r), y: Math.min(Math.max(to.y, r), A.h - r) };
      const L = dist(from.x, from.y, to.x, to.y);
      if (L < 0.5) return { x: from.x, y: from.y, cut: false };
      const h = this.coverHit(from, to, kind, r * 0.85);
      let d = h ? Math.max(0, h.t * L - 1) : L;
      const ux = (to.x - from.x) / L, uy = (to.y - from.y) / L;
      for (; d > 0; d -= 4) { const x = from.x + ux * d, y = from.y + uy * d; if (!this.blocked(u, x, y)) return { x, y, cut: !!h, cover: h }; }
      return { x: from.x, y: from.y, cut: !!h, cover: h };
    }
    // 投擲物的落點：被高掩體擋住就落在掩體前面
    throwLand(from, to) {
      const h = this.coverHit(from, to, "throw");
      if (!h) return { x: to.x, y: to.y };
      const L = dist(from.x, from.y, to.x, to.y) || 1;
      return { x: h.x - ((to.x - from.x) / L) * 6, y: h.y - ((to.y - from.y) / L) * 6, cut: true };
    }
    // 舊的名字（其他檔案還在用）
    coverBetween(a, b) { return !!this.coverHit(a, b, "leap"); }
    lowCoverBetween(a, b) { const h = this.coverHit(a, b, "line"); return !!h && h.low; }
    // 古代遺跡的機關（回合開始時）：地刺偶數回合刺出來、雷射一直開著
    spikesOut() { return !!this.room.spikes?.length && this.round % 2 === 0; }
    laserPaths() {
      const A = { x: 0, y: 0, w: 1280, h: 720 };
      return (this.room.lasers || []).map((L) => R.Ruins.laserPath(L.x, L.y, L.dx, L.dy, this.room.mirrors, A));
    }
    roomHazards() {
      if (!R.Ruins || !(this.room.spikes?.length || this.room.lasers?.length)) return;
      const src = { atk: 16, team: "hazard", name: "機關", state: {}, def: {} };
      const paths = this.laserPaths();
      for (const u of this.units.filter((x) => x.alive && !x.part && !x.ward)) {
        const r = u.r || this.cfg.body;
        if (this.spikesOut() && !u.def?.fly && this.room.spikes.some((o) => u.x + r * 0.5 > o.x && u.x - r * 0.5 < o.x + o.w && u.y + r * 0.5 > o.y && u.y - r * 0.5 < o.y + o.h)) {
          this.say(`地刺刺了出來！`); this.emit({ type: "buff", unit: u, text: "地刺", color: "#8a8478" }); this.damage(src, u, 10, 1, "（地刺）");
        }
        if (u.alive && paths.some((pts) => R.Ruins.distToPath(u.x, u.y, pts) < r * 0.7)) { this.emit({ type: "buff", unit: u, text: "雷射", color: "#e8262c" }); this.damage(src, u, 9, 1, "（雷射）"); }
      }
      this.checkEnd();
    }
    walkOk(u, x, y) {
      if (this.onObstacle(u, x, y)) return false;
      if (this.room.walkFn && u.team === "player") return !!this.room.walkFn(this, x, y, u);      // 能站的地方由房間決定（例如不死鳥的浮島：島和風之橋）
      const w = this.room.walk;
      if (!w || u.team !== "player") return true;
      const m = (u.r || this.cfg.body) * 0.7 * (this.char.drawScale || 1);     // 霍夫曼的方塊比較大：離船邊也要遠一點
      return x >= w.x + m && x <= w.x + w.w - m && y >= w.y + m && y <= w.y + w.h - m;
    }
    // 站在不能站的地方（例如船外的海上）：移到最近能站的位置
    unstick(u) {
      if (this.walkOk(u, u.x, u.y)) return;
      if (this.onObstacle(u, u.x, u.y)) {        // 卡在貨架上：移到旁邊最近的空地
        for (let r = 8; r < 300; r += 8) for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2, x = u.x + Math.cos(a) * r, y = u.y + Math.sin(a) * r;
          if (!this.onObstacle(u, x, y)) { u.x = x; u.y = y; return; }
        }
        return;
      }
      if (this.room.walkFn && u.team === "player") { this.room.rescue?.(this, u); return; }
      const w = this.room.walk;
      if (!w) return;
      const m = (u.r || this.cfg.body) * 0.7 * (this.char.drawScale || 1) + 1;
      u.x = Math.min(Math.max(u.x, w.x + m), w.x + w.w - m);
      u.y = Math.min(Math.max(u.y, w.y + m), w.y + w.h - m);
      this.say(`${u.name} 回到了船上`);
    }
    // 孿生海葵黏在宿主背上：每次畫面更新前，把海葵放回宿主身上（一隻宿主配一隻海葵）
    syncRiders() {
      for (const a of this.units) {
        if (!a.alive || !a.def?.symbiont) continue;
        if (!a.mount) a.mount = this.units.find((h) => h.alive && h.def?.hostOf === a.kind && !this.units.some((o) => o !== a && o.mount === h)) || null;
        const h = a.mount; if (!h || !h.alive) continue;
        a.x = h.x - h.r * 0.15; a.y = h.y - h.r * 0.6;
      }
    }
    blocked(u, x, y) {
      if (!this.walkOk(u, x, y)) return true;
      return this.units.some((o) => o !== u && o.mount !== u && u.mount !== o && o.alive && !o.cage && !o.state?.dived && dist(o.x, o.y, x, y) < (u.r || this.cfg.body) + o.r);
    }
    // 近戰距離：從邊緣算，大型目標不用貼到中心
    reach(a, t) { return dist(a.x, a.y, t.x, t.y) - (t.r - this.cfg.body); }
    skill(id) { return this.char.skills[id]; }

    // ---------- 回合流程 ----------
    start() { this.room.onStart?.(this); if (this.room.escort) { this.freeAP = true; this.startEscort(); } else this.nextTurn(); }      // 護送戰：行動點無限（使用者 12/27）      // onStart：房間自己的玩法（例如酒神的酒杯）

    // ---------- 護送戰（特殊戰鬥）：沒有回合 ----------
    // 行動點每 apEvery 秒 +1；每 tickEvery 秒算一次「玩家回合開始」（魔力回復、煙霧計時…）
    // 敵人各自每隔幾秒行動一次；照時間表出現；時間內全部打倒、保住 need 輛馬車就成功
    startEscort() {
      const E = this.room;
      this.realtime = true;
      this.round = 1;
      this.order = [this.player];
      this.idx = 0;
      this.phase = "player";
      this.escortStart = performance.now();
      this.escortWaves = E.waves.map((w) => ({ ...w, done: false }));
      this.player.ap = this.player.maxAp;
      this.say(`${E.words?.start || "護送開始！"}限時 ${E.duration} 秒，行動點每 ${E.apEvery} 秒 +1`);
      this.emit({ type: "turn", unit: this.player });
      let lastAp = performance.now(), lastTick = performance.now();
      this._escortTimer = setInterval(() => {
        if (this.dead || this.phase === "over") { clearInterval(this._escortTimer); return; }
        const now = performance.now(), t = this.escortTime();
        // 魔狼照時間表出現
        for (const w of this.escortWaves) if (!w.done && t >= w.t) {
          w.done = true;
          this.say(w.say || E.words?.wave || "魔狼群衝向車隊！");
          for (const sp of w.list) this.runRealtimeEnemy(this.spawnEnemy(sp));
          this.emit({ type: "wave" });
        }
        if (now - lastAp >= E.apEvery * 1000) {
          lastAp += E.apEvery * 1000;
          const u = this.player;
          if (u.alive && u.ap < u.maxAp) { u.ap++; this.emit({ type: "apGain", unit: u }); }
        }
        if (now - lastTick >= E.tickEvery * 1000) {
          lastTick += E.tickEvery * 1000;
          this.round++;
          const u = this.player;
          if (u.def.mpRegen && u.mp < u.maxMp) { const n = Math.min(u.maxMp - u.mp, Math.round(u.maxMp * u.def.mpRegen)); u.mp += n; this.emit({ type: "mpRegen", unit: u, amount: n }); }
          this.char.onTurnStart?.(this, u);
          this.tickZones(u);
        }
        E.onTick?.(this, t, 0.1);                 // 護送戰自己的機制（例如海底的氧氣區）
        this.checkEnd();
        this.emit();
      }, 100);
      this._timers.add(this._escortTimer);
    }
    escortTime() { return this.escortStart ? (performance.now() - this.escortStart) / 1000 : 0; }
    escortLeft() { return Math.max(0, this.room.duration - this.escortTime()); }
    // 即時行動的敵人：每隔幾秒做一個動作（不用行動點）
    async runRealtimeEnemy(u) {
      const [a, b] = this.room.enemyAct;
      await this.wait(0.6 + Math.random() * 0.8);
      while (!this.dead && this.phase !== "over" && u.alive) {
        u.ap = u.maxAp;
        // 沒有「一個動作」版本的 AI（例如船長型的 Boss、槍手）：給 2 點行動點跑一次回合
        try { const ai = R.AI[u.def.ai]; if (ai.actOnce) await ai.actOnce(this, u); else { u.ap = Math.min(u.maxAp, 2); await ai.takeTurn(this, u); } } catch (e) { console.error(e); }
        this.emit();
        await this.wait((a + Math.random() * (b - a)) * (this.room.actMul?.(this, u) || 1));      // actMul：房間可以讓敵人變慢（例如觀眾看表演看得入迷）
      }
    }
    // 護送戰的目標：玩家靠近就咬玩家，否則咬最近的馬車
    escortTarget(u) {
      const p = this.player, carts = this.wards.filter((w) => w.alive);
      if (p.alive && (dist(u.x, u.y, p.x, p.y) < 170 || !carts.length)) return p;
      return carts.sort((a, b) => dist(u.x, u.y, a.x, a.y) - dist(u.x, u.y, b.x, b.y))[0];
    }

    newRound() {
      this.round++;
      this.say(`── 第 ${this.round} 回合 ──`);
      this.roomHazards();
      if (this.round === 1 && !this.fixedOrder) {
        // 行動順序只在第一回合決定：1d20 + 速度，高的先動；同分比速度，再同分玩家先
        const die = this.cfg.initiativeDie;
        const alive = this.units.filter((u) => u.alive && !u.part && !u.demon && !u.noTurn);     // noTurn：沒有自己回合的召喚物（例如織夢的人偶：行動點跟著織夢）
        for (const u of alive) u.initRoll = 1 + Math.floor(Math.random() * die);
        this.order = alive.sort((a, b) => (b.def.alwaysFirst ? 1 : 0) - (a.def.alwaysFirst ? 1 : 0) ||
          b.initiative - a.initiative || b.spd - a.spd ||
          (a.team === "player" ? -1 : b.team === "player" ? 1 : 0));
        this.say("順序：" + this.order.map((u) => `${u.name}(${u.initRoll}+${u.spd}${u.initMod ? (u.initMod > 0 ? "+" : "") + u.initMod : ""})`).join("、"));
      } else {
        // 之後沿用第一回合的順序，只移除倒下的單位
        this.order = this.order.filter((u) => u.alive);
      }
      this.idx = 0;
    }

    nextTurn() {
      if (this.checkEnd()) return;
      this.idx++;
      if (this.idx >= this.order.length) this.newRound();
      while (!this.current.alive) {
        this.idx++;
        if (this.idx >= this.order.length) this.newRound();
      }
      const u = this.current;
      this.ensureCounterAp(u);
      u.ap = u.maxAp;
      u.mv = this.cfg.moveBar; u.turnMoved = 0; u.moveTicked = false; u._cdSet?.clear?.();          // 移動條補滿；這回合花掉的行動點從 0 算
      // 上一次被扣的「下回合行動點」（例如沉重試煉）
      if (u.state.apPenalty) {
        const n = Math.min(u.ap, u.state.apPenalty);
        u.ap -= n; u.state.apPenalty = 0;
        if (n) this.emit({ type: "apDrain", unit: u, amount: n });
      }
      this.say(`輪到 ${u.name}${u.ap < u.maxAp ? `（行動點 ${u.ap} / ${u.maxAp}）` : ""}`);
      // 魔力：自己的回合開始時回復
      // mpRegen：最大魔力的比例（例如 0.35 = 35%）
      if (u === this.player && u.def.mpRegen && u.mp < u.maxMp) {
        const n = Math.min(u.maxMp - u.mp, Math.round(u.maxMp * u.def.mpRegen));
        u.mp += n;
        this.emit({ type: "mpRegen", unit: u, amount: n });
      }
      // 特殊命運卡「聖杯」正位：輪到自己的回合時回復少量生命
      if (u === this.player && u.fate?.regen && u.alive && u.hp < u.maxHp) this.heal(u, Math.max(1, Math.round(u.maxHp * u.fate.regen)), "（聖杯）");
      if (u === this.player && u.alive && u.items?.length && R.Items?.onTurnStart) R.Items.onTurnStart(this, u);     // 例如托萊玩偶：每回合發車
      this.char.onTurnStart?.(this, u);       // 玩家角色對「任何單位回合開始」的效果（例如循環試煉的殘影爆炸）
      R.Engravings?.fire(this, this.player, "turnStart", { unit: u });      // 刻印（例如菊人形、絡新婦的網）
      R.EnemyKit?.turnStart(this, u);         // 一般敵人的特有被動（再生、暴怒）
      // 場上單位對「任何單位回合開始」的效果（例如聖牢籠在敵人回合傷害被困住的玩家）
      for (const e of [...this.units]) if (e.alive && e !== u && e.def.ai) R.AI[e.def.ai]?.onAnyTurnStart?.(this, e, u);
      if (this.checkEnd()) return;
      if (!u.alive) { this.emit(); this.nextTurn(); return; }
      // 被禁錮（例如觀知命的噩運連連）：跳過這次行動
      if (u.team === "enemy" && u.state.imprisoned) {
        u.state.imprisoned = false;
        this.say(`${u.name} 被禁錮了，動彈不得`);
        this.emit({ type: "buff", unit: u, text: "禁錮", color: "#8a1a24" });
        this.tickZones(u);
        this.phase = "enemy"; this.emit();
        this.wait(0.6).then(() => { if (this.phase !== "over" && !this.dead) this.nextTurn(); });
        return;
      }
      this.tickZones(u);
      // 助戰（例如獠牙的承諾）：有自己的 AI（R.AI[...].allyTurn），做完換下一位
      if (u.helper && R.AI[u.def.ai]?.allyTurn) {
        this.phase = "summon";
        this.emit({ type: "turn", unit: u });
        Promise.resolve(R.AI[u.def.ai].allyTurn(this, u)).catch((e) => console.error(e)).then(() => { if (this.phase !== "over" && !this.dead) { this.emit(); this.nextTurn(); } });
        return;
      }
      // 有自己回合的召喚物（例如蒼幽的魚群）：交給角色檔行動，做完換下一位
      if (u.summon && u !== this.player && this.char.summonTurn) {
        this.phase = "summon";
        this.emit({ type: "turn", unit: u });
        Promise.resolve(this.char.summonTurn(this, u)).catch((e) => console.error(e)).then(() => { if (this.phase !== "over" && !this.dead) { this.emit(); this.nextTurn(); } });
        return;
      }
      if (u.team === "player") this.unstick(u);
      if (u === this.player) this.perfectLeft = this.cfg.perfectDodge?.max ?? 2;       // 完美閃避的次數：每到自己的回合重算
      if (u.team === "player") {
        this.phase = "player";
        this.emit({ type: "turn", unit: u });
        if (u === this.player) this.startOffTurnMoves();
      } else {
        this.phase = "enemy";
        this.emit({ type: "turn", unit: u });
        // 使用者 12/29：進場的轉場動畫比較長，敵人先手時來不及反應——等轉場結束再停 cfg.startDelay 秒才開始第一個敵人的回合
        if (!this._firstTurnDone && !this.realtime) { this._firstTurnDone = true; this.afterReveal().then(() => { if (this.phase !== "over" && !this.dead) this.runEnemyTurn(u); }); return; }
        this.runEnemyTurn(u);
      }
      this._firstTurnDone = true;
    }
    async afterReveal() {
      const t0 = performance.now();
      while ((document.documentElement.classList.contains("rpg-cover") || R.Trans?.outing) && performance.now() - t0 < 4000) await this.wait(0.1);      // 轉場還在播
      await this.wait(this.cfg.startDelay ?? 0.7);
    }

    // 區域效果以「放置者自己的回合」計算，放下的那一回合不算
    // 例：第 1 回合放下、持續 3 回合 → 第 2、3、4 回合都還在，第 5 回合輪到放置者時消散
    tickZones(owner) {
      const expired = [];
      for (const z of this.zones) {
        if (z.owner !== owner) continue;
        if (z.turnsLeft <= 0) expired.push(z);
        else z.turnsLeft--;
      }
      if (!expired.length) return;
      this.zones = this.zones.filter((z) => !expired.includes(z));
      const names = { smoke: "團煙霧散去了", trap: "顆種下的蘑菇枯萎了", lucky: "個吉位消失了", unlucky: "個兇位消失了", taijiField: "個陰陽陣停止了轉動" };
      for (const t of new Set(expired.map((z) => z.type))) this.say(`${expired.filter((z) => z.type === t).length} ${names[t] || "個區域效果消失了"}`);
      this.emit({ type: "zoneExpire", zones: expired });
    }

    // 局內調整成長：立刻套用到玩家身上（不重開戰鬥）
    // 生命、魔力、行動點上限增加多少，目前值就跟著加多少；降低時不超過新上限
    applyGrowth() {
      const u = this.player, ch = this.char;
      const g = R.Progress.forBattle(ch);
      const before = { level: u.level, upg: JSON.stringify(u.upg) };
      const dHp = g.stats.hp - u.maxHp, dMp = (g.stats.mp || 0) - u.maxMp, dAp = g.stats.ap - u.maxAp;
      u.maxHp = g.stats.hp; if (u.alive) u.hp = Math.max(1, Math.min(u.maxHp, u.hp + Math.max(0, dHp)));
      u.maxMp = g.stats.mp || 0; u.mp = Math.max(0, Math.min(u.maxMp, u.mp + Math.max(0, dMp)));
      u.maxAp = g.stats.ap; u.ap = Math.max(0, Math.min(u.maxAp, u.ap + Math.max(0, dAp)));
      u.atk = g.stats.atk; u.df = g.stats.df; u.spd = g.stats.spd;
      u.level = g.level; u.upg = g.upg; u.items = g.items || []; u.fate = g.fate || null; u.marks = g.marks || {};
      // 煙霧上限變小時，最舊的煙霧消失
      ch.onGrowth?.(this, u);
      if (u.level !== before.level) this.say(`${u.name} 的等級變成 Lv ${u.level}`);
      if (JSON.stringify(u.upg) !== before.upg) this.say(`${u.name} 的技能強化改變了`);
      this.emit({ type: "growth", unit: u, level: u.level, up: u.level > before.level });
    }

    checkEnd() {
      if (this.phase === "over") return true;
      // 累積獎金的勝利條件（例如致命賭局：獎金到 100 萬就贏，打倒敵人不算）
      const jg = this.jackpotGoalNow || this.room.jackpotGoal;      // jackpotHold：先別結束（例如致命賭局要先問要不要加注）
      if (jg && !this.jackpotHold && this.player.alive && (this.jackpot || 0) >= jg) { this.finish("win", this.room.winText || "勝利！"); return true; }
      let result = null;
      if (!this.player.alive) result = "lose";
      else if (!this.scripted && !this.mainEnemies().length) result = "win";   // 劇本房間（教學）由劇本決定結束
      if (this.room.escort && result !== "lose") {
        result = null;
        const alive = this.wards.filter((w) => w.alive).length;
        const allOut = this.escortWaves?.every((w) => w.done);
        const W = this.room.words || {}, unit = W.unit || "輛", noun = W.noun || "馬車";
        if (alive < this.room.need) { this.finish("escortFail", `${noun}只剩 ${alive} ${unit}……${W.fail || "護送失敗"}`); return true; }
        // goalWin：自己的勝利條件（例如把病床推到走廊的另一頭），打光敵人不算贏
        if (this.room.goalWin) {
          if (this.room.goalWin(this)) { this.finish("win", `${W.win || "成功了！"}保住了 ${alive} ${unit}${noun}`); return true; }
          if (this.escortLeft() <= 0) { this.finish("escortFail", W.timeUp || "時間到了……"); return true; }
          return false;
        }
        // surviveWin：撐到時間結束就算贏（例如守住精品店：暴民會一直來）
        if (this.room.surviveWin && this.escortLeft() <= 0) { this.finish("win", `${W.win || "撐住了！"}保住了 ${alive} ${unit}${noun}`); return true; }
        if (allOut && !this.mainEnemies().length) { this.finish("win", `${W.win || "擊退了所有魔狼！"}保住了 ${alive} ${unit}${noun}`); return true; }
        if (this.escortLeft() <= 0) { this.finish("escortFail", W.timeUp || "時間到了……魔狼還在攻擊車隊，護送失敗"); return true; }
        return false;
      }
      if (!result) return false;
      this.finish(result, result === "win" ? "勝利！" : "被打倒了……");
      return true;
    }
    // 結束戰鬥（勝利、戰敗，或從地圖小怪戰撤退成功 "fled"）
    finish(result, text) {
      if (this.phase === "over") return;
      this.phase = "over";
      this.result = result;
      this.threats = [];
      this.charges = [];
      this.projectiles = [];
      if (text) this.say(text);
      this.emit({ type: "over" });
    }

    // ---------- 玩家操作 ----------
    // 自己的回合正常消耗；敵人的回合也能行動，但行動點消耗加倍，而且不能放大招
    offTurn() { return this.phase === "enemy"; }
    costMult() { return this.offTurn() ? this.cfg.offTurnMultiplier : 1; }
    // cutscene：Boss 變身這類演出中，玩家暫時不能行動
    canAct() { return this.player.alive && !this.cutscene && (this.phase === "player" || this.offTurn() || !!this.moveOnly); }    // moveOnly：準備時間（只能移動，例如致命賭局的站位選擇）

    requireCanAct(actionId) {
      if (!this.canAct()) throw new ActionError("現在不能行動");
      if (this.moveOnly && actionId !== "move") throw new ActionError(this.moveOnlyText || "準備時間：只能移動，站到你要選的那一格");   // moveOnlyText：例如洛比的攝取
      if (this.allowed && !this.allowed.has(actionId)) throw new ActionError("教學中還不能使用");
      if (this.offTurn() && actionId && actionId === this.char.ultimate) throw new ActionError("大招只能在自己的回合使用");
      this.char.gateAction?.(this, actionId);      // 角色自己的限制（目前沒有角色用；織夢的人偶先行 12/29 拿掉了）
    }
    requirePlayerTurn() {
      if (this.phase !== "player") throw new ActionError("現在不是你的回合");
    }

    // 棋盤（例如黑白迷城）：只能停在格子中央——移動範圍內、空著的格子裡，離點的位置最近的那一格
    gridCenters() {
      const G = this.room.grid, out = [];
      for (let r = 0; r < G.n; r++) for (let c = 0; c < G.n; c++) out.push({ c, r, x: G.x0 + (c + 0.5) * G.sq, y: G.y0 + (r + 0.5) * G.sq });
      return out;
    }
    gridFree(u, p) { return !this.units.some((o) => o !== u && o.alive && !o.part && !o.cage && dist(o.x, o.y, p.x, p.y) < this.room.grid.sq * 0.5); }
    gridSnap(u, x, y) {
      const R0 = this.moveRadius(u) + 1;
      let best = null, bd = Infinity;
      for (const p of this.gridCenters()) { if (dist(p.x, p.y, u.x, u.y) > R0 || !this.gridFree(u, p)) continue; const d = dist(p.x, p.y, x, y); if (d < bd) { bd = d; best = p; } }
      return best || { x: u.x, y: u.y };
    }
    // 技能、擊退把人推到格子之間：放回最近的空格子
    gridFix(u) {
      if (!this.room.grid || !u?.alive) return;
      let best = null, bd = Infinity;
      for (const p of this.gridCenters()) { const d = dist(p.x, p.y, u.x, u.y); if (d < 2) return; if (d < bd && this.gridFree(u, p)) { bd = d; best = p; } }
      if (best) { u.x = best.x; u.y = best.y; this.emit({ type: "move", unit: u }); }
    }
    move(x, y) {
      this.requireCanAct("move");
      if (this.room.grid) ({ x, y } = this.gridSnap(this.player, x, y));
      // 魅惑（使用者 12/29：玉藻前）：移動的方向反過來（往點的反方向走同樣的距離）
      if ((this.player.state.charmUntil ?? -1) >= this.round) { const A = this.cfg.arena, B = this.cfg.body; x = Math.min(Math.max(2 * this.player.x - x, B), A.w - B); y = Math.min(Math.max(2 * this.player.y - y, B), A.h - B); }
      // 新規則：移動不花行動點、扣移動條（走多遠扣多少，敵人回合也是 1 倍）；legacyMove 的房間照舊
      const cost = this.freeAP || this.barOn ? 0 : this.cfg.moveCost * this.costMult();   // freeAP：教學中不消耗行動點
      if (this.barOn && this.mvLeft(this.player) < 6) throw new ActionError("移動條用完了");
      const from = { x: this.player.x, y: this.player.y };
      this._move(this.player, x, y, cost);
      if (this.offTurn()) this.noteEvade(from);       // 應急移動：完美閃避的判定用（移動成功才記；移動前的位置、時間）
      this.countAction(this.player, "move", cost);
      this.moveTick(this.player, dist(from.x, from.y, this.player.x, this.player.y));      // 新規則：走掉一半移動條，算一次冷卻／充能
      this.char.onAction?.(this, this.player, "move", cost);     // 角色強化的「行動後」效果
      R.Engravings?.fire(this, this.player, "action", { id: "move" });
      this.enemyAfterPlayer("move");
      this.afterPlayerAction();
    }

    // 移動玩家操控的召喚物（例如織夢的人偶）：花召喚物自己的行動點，一次一格移動範圍
    moveSummon(f, x, y) {
      this.requireCanAct("summonMove");
      this.requirePlayerTurn();
      if (!f || !f.alive || !f.ctrl || f.owner !== this.player) throw new ActionError("不能操控這個單位");
      if ((f.ap || 0) < 1) throw new ActionError(`${f.name} 沒有行動點了`);
      if (this.barOn && this.mvLeft(f) < 6) throw new ActionError(`${f.name} 的移動條用完了`);
      this._move(f, x, y, 1);      // 新規則：人偶也扣自己的移動條（人偶的行動點＝這回合能移動幾次，是織夢的機制，留著）
      this.char.onSummonMove?.(this, f);
      this.emit();
      this.afterPlayerAction();
    }

    // 使用技能（含普攻）。技能的 status() 決定能不能用、基本花多少行動點
    useSkill(id, arg = {}) {
      this.requireCanAct(id);
      const u = this.player, sk = this.skill(id);
      if (!sk) throw new ActionError("沒有這個技能");
      if (this.mouthLost && id === this.char.ultimate) throw new ActionError("你沒有嘴，無法吶喊（大招被鎖住）");
      const st = sk.status(this, u);
      if (!st.ready) throw new ActionError(st.reason || "現在不能用");
      const cost = this.freeAP ? 0 : st.cost * this.costMult();
      if (u.ap < cost) throw new ActionError(`行動點不足（需要 ${cost}）`);
      const mp = Math.round((st.mp || 0) * (u.fate?.mpCost || 1));      // 魔力消耗（命路可以改）
      if (u.mp < mp) throw new ActionError(`魔力不足（需要 ${mp}）`);
      if (this.offTurn()) { const from = { x: u.x, y: u.y }; queueMicrotask(() => { if (u.x !== from.x || u.y !== from.y) this.noteEvade(from); }); }   // 應急使用的位移技能也算閃避
      this.currentSkill = id;           // 讓 NPC 知道被哪一招打到
      this.skillSeq = (this.skillSeq || 0) + 1;
      // 有智力的敵人看得出攻擊會打到自己，會在結算前花行動點閃避
      if (sk.predict) {
        const hits = sk.predict(this, u, arg, st);           // 不合法會丟 ActionError，此時什麼都還沒扣
        if (hits.length) this.enemyReact(hits, {
          src: u, skill: id,
          origins: sk.origins ? sk.origins(this, u, arg) : [{ x: u.x, y: u.y }],   // 攻擊從哪裡飛過來
          speed: sk.projectileSpeed || 0,                                          // 飛行速度（近戰為 0）
          repredict: () => { try { return sk.predict(this, u, arg, st); } catch { return []; } },
        });
      }
      // 範圍技能的中心（輝煌之冠這類寶物用）：要在技能用掉心魔之前先記下
      const center = sk.tags?.includes("area") ? this.areaCenter(sk, u, arg) : null;
      // 動畫用：施放技能（普攻／技能／大招），在技能本身的特效之前
      const kind = id === this.char.ultimate ? "ult" : id === this.char.basic ? "basic" : "skill";
      const tgt = arg && Number.isFinite(arg.x) ? arg : arg?.target && Number.isFinite(arg.target.x) ? arg.target : null;
      const ang = Number.isFinite(arg?.ang) ? arg.ang : tgt && (tgt.x !== u.x || tgt.y !== u.y) ? Math.atan2(tgt.y - u.y, tgt.x - u.x) : null;
      this.emit({ type: "cast", unit: u, skill: id, name: sk.name, kind, ang });
      if (u === this.player) this.room.onCast?.(this, u, id, kind);      // 房間自己的玩法（例如瑟拉的舞台：技能表演讓觀眾情緒上漲）
      try { sk.use(this, u, arg, st); } finally { this.currentSkill = null; }
      u.ap -= cost;
      if (mp) u.mp -= mp;
      this.countAction(u, id, cost);
      this.char.onAction?.(this, u, id, cost);
      R.Engravings?.fire(this, u, "action", { id });
      if (R.Items && u.items?.length) R.Items.afterSkill(this, u, sk, center);
      this.enemyAfterPlayer(id);
      this.afterPlayerAction();
    }

    areaCenter(sk, u, arg) {
      if (sk.areaCenter) return sk.areaCenter(this, u, arg);
      const o = sk.origins?.(this, u, arg);
      if (o?.length) return o[0];
      if (arg && Number.isFinite(arg.x)) return { x: arg.x, y: arg.y };
      return { x: u.x, y: u.y };
    }

    // 玩家每做完一個動作，有智力的敵人可能會反應（例如受難之日搶先揮劍）
    enemyAfterPlayer(actionId) {
      if (this.phase === "over") return;
      for (const e of this.mainEnemies()) R.AI[e.def.ai]?.afterPlayerAction?.(this, e, actionId);
      this.enemyOffTurnMove(actionId);
    }
    // 使用者 12/27：敵人在自己的回合外也能用剩下的移動條自由移動（1 倍扣）——怎麼動照敵人的「回合外傾向」（def.offTurn）：
    //   none＝很回合制，回合外不動（黑白迷城的棋子這類；Boss 預設也是，照自己的 AI）
    //   kite＝被你靠近就退開到 keep 的距離（遠程預設）
    //   chase＝你走遠了就跟上一段（近戰預設）
    //   flank＝你移動後繞到你的側面或背後
    //   guard＝回到隊伍裡最強的那隻（Boss／大隻的）身邊守著
    //   AI 有 offTurnMove 就照牠自己的
    //   使用者 12/27：怪物不只在你移動時才跟著動——在你的回合裡，牠們照自己的傾向、在任何時機（每隻各自隔一段隨機的時間）決定要不要移動
    offTurnStyle(e, forDodge) {
      if (e.def.offTurn) return e.def.offTurn;
      const k = e.def.keep || e.def.preferDist ? "kite" : "chase";
      if (forDodge) return this.room.grid ? "none" : k;          // 閃避的方向：Boss 也照牠的距離偏好（遠程往外、近戰側閃）
      return this.room.grid || e.def.bigBar || e.def.boss || e.def.parts || this.units.some((x) => x.parent === e) ? "none" : k;      // Boss、有部位的（殲滅矩陣這種整體一起動的）回合外不自己走
    }      // Boss、有部位的（殲滅矩陣這種整體一起動的）回合外不動
    enemyOffTurnMove() {}      // （舊的：跟著玩家的每個動作動；改成下面的計時）
    startOffTurnMoves() {
      clearTimeout(this._otTimer);
      if (!this.barOn) return;
      const now = performance.now();
      for (const e of this.mainEnemies()) e._otNext = now + 800 + Math.random() * 1600;
      for (const e of this.mainEnemies()) { this.ensureCounterAp(e); e._atkNext = now + 600; e._counters = 0; }
      const tick = () => {
        if (this.phase !== "player" || this.current !== this.player || this.dead || this.checkEndQuiet?.()) return;
        const t = performance.now();
        for (const e of this.mainEnemies()) {
          if (e._otBusy) continue;
          if ((e._atkNext || 0) <= t && this.offTurnWants(e)) {          // 急性子／高智力：在你的回合出手（行動點 ×2）
            e._atkNext = t + 1400 + Math.random() * 800; e._otBusy = true;
            setTimeout(() => { if (this.phase === "player" && this.offTurnWants(e)) this.offTurnAttack(e); else e._otBusy = false; }, 200 + Math.random() * 400);      // 反應時間
            continue;
          }
          if ((e._otNext || 0) <= t) { e._otNext = t + 1200 + Math.random() * 2000; this.offTurnStep(e); }
        }
        this._otTimer = setTimeout(tick, 250);
      };
      this._otTimer = setTimeout(tick, 400);
    }
    // ---- 回合外出手（使用者 12/27）：雙倍行動點的規則也給怪物用，看牠的性子（enemy-kit.js 的 TEMPERS）
    temperOf(e) { return this.barOn && !this.room.grid && !this.realtime ? (R.EnemyKit?.temperOf?.(e.def) || "none") : "none"; }
    // 反擊用的額外行動點（使用者 12/27）：支援回合外出手的敵人行動點 +counterAp（一般 2、Boss 3），這幾點只留給你的回合（被打時反擊、急性子／高智力出手）
    counterApOf(u) { if (u.team !== "enemy" || !this.barOn || this.room.grid || this.realtime || u.part || u.def.host || u.def.noTurn || !R.AI[u.def.ai]) return 0; return u.def.counterAp ?? (u.def.boss || u.def.bigBar ? this.cfg.counterAp?.boss ?? 3 : this.cfg.counterAp?.normal ?? 2); }
    ensureCounterAp(u) { if (u._cAp != null) return; u._cAp = this.counterApOf(u); u.maxAp += u._cAp; u.ap += u._cAp; }
    // 自己的回合要留下的行動點＝反擊用的額外行動點＋高智力要留的一次攻擊（cost × 2，留了之後自己還能打一下才留）
    offTurnKeep(u) {
      this.ensureCounterAp(u);
      let keep = Math.min(u.ap, u._cAp || 0);
      const A = R.AI[u.def.ai];
      if (this.temperOf(u) === "smart") { const c = this.offCost(u), k2 = c * this.cfg.offTurnMultiplier; if (u.ap - keep >= k2 + c) keep += k2; }
      return keep;
    }
    // 被打時反擊（使用者 12/27）：你的回合裡打到牠、你又在牠的攻擊範圍內 → 一定機率反擊（行動點 ×2），你的每個回合每隻最多 counterMax 次
    maybeCounter(e) {
      if (!this.barOn || this.room.grid || this.realtime || this.phase !== "player" || this.current !== this.player || !e.alive || e._otBusy || e.part || e.def.host) return;
      const A = R.AI[e.def.ai], C = this.cfg.counter || {}, now = performance.now();
      if (!A || e.def.noTurn || e.state.stunUntil >= this.round || e.state.busy || (e._counters || 0) >= (C.max ?? 2) || now < (e._ctNext || 0)) return;
      this.ensureCounterAp(e);
      if (!this.offReady(e)) return;
      if (Math.random() >= (C.chance?.[this.temperOf(e)] ?? 0.5)) return;
      e._counters = (e._counters || 0) + 1; e._ctNext = now + (C.gap ?? 900); e._otBusy = true;
      setTimeout(() => { if (this.phase === "player" && e.alive && this.offReady(e)) this.offTurnAttack(e, "counter"); else e._otBusy = false; }, 250 + Math.random() * 250);
    }
    offTurnEdge() {        // 高智力的怪覺得「現在占優勢」的理由
      const p = this.player;
      if (p.state.stunUntil >= this.round || p.state.rooted) return "你動不了";
      if (this.mvLeft(p) < 160) return "你的移動條快用完了";
      if (p.hp <= p.maxHp * 0.35) return "你的血量很低";
      if (this.slowed(p)) return "你被減速了";
      return "";
    }
    offTurnWants(e) {
      const st = this.temperOf(e), A = R.AI[e.def.ai];
      if (st === "none" || !A || e.def.noTurn || !e.alive || e.part || e.def.host || e.state.stunUntil >= this.round || e.state.busy || !this.player.alive) return false;
      if (st === "smart" && !this.offTurnEdge()) return false;
      return this.offReady(e);
    }
    // ---- 回合外出手的通用版本（使用者 12/27：不用另外設計技能，用牠原本的招式；AI 有寫 offTurnReady／offTurnAttack／offTurnCost 就用 AI 的）
    offCost(u) {
      const A = R.AI[u.def.ai]; if (A?.offTurnCost) return A.offTurnCost(u);
      let c = Infinity; for (const v of Object.values(u.def)) if (v && typeof v === "object" && typeof v.ap === "number" && v.ap > 0 && (v.length || v.radius || v.range || v.base)) c = Math.min(c, v.ap);
      return Number.isFinite(c) ? c : 1;
    }
    offReach(u) {        // 牠的招式大概打得到多遠（沒寫 offTurnReady 的 AI 用）
      if (u.def.offReach) return u.def.offReach;
      let r = 0; for (const v of Object.values(u.def)) if (v && typeof v === "object" && typeof v.ap === "number") r = Math.max(r, v.length || 0, v.radius || 0, v.range || 0);
      return r || 260;
    }
    offReady(e) {
      const A = R.AI[e.def.ai]; if (A?.offTurnReady) return !!A.offTurnReady(this, e);
      const p = this.player;
      return e.ap >= this.offCost(e) * this.cfg.offTurnMultiplier && dist(e.x, e.y, p.x, p.y) - (p.r || this.cfg.body) - e.r <= Math.max(160, this.offReach(e));
    }
    // 沒寫 offTurnAttack 的 AI：讓牠用（除以 2 的）行動點照原本的 AI 動一次；回合開始時會倒數的冷卻（…Cd）不能因為這樣被多扣
    async offRun(e) {
      const A = R.AI[e.def.ai];
      if (A.offTurnAttack) return A.offTurnAttack(this, e);
      if (A.actOnce) return (await A.actOnce(this, e)) !== false;
      const snap = {}; for (const [k, v] of Object.entries(e.state)) if (typeof v === "number" && /cd/i.test(k)) snap[k] = v;
      const cd0 = { ...(e.cd || {}) };
      const rv = e.def.reserveAp || 0; e.ap += rv;          // 會保留行動點閃避的 AI（殲滅矩陣…）：牠的 AI 只動用超過保留的部分，這裡先墊上，讓牠真的出得了手
      await A.takeTurn(this, e);
      e.ap = Math.max(0, e.ap - rv);
      for (const [k, v] of Object.entries(snap)) if (typeof e.state[k] === "number" && e.state[k] < v) e.state[k] = v;
      if (e.cd) for (const [k, v] of Object.entries(cd0)) if (e.cd[k] < v) e.cd[k] = v;
      return true;
    }
    async offTurnAttack(e, reason) {
      const A = R.AI[e.def.ai], k = this.cfg.offTurnMultiplier, a0 = e.ap, half = Math.min(Math.floor(a0 / k), A.offTurnAttack || A.actOnce ? Infinity : Math.max(2, this.offCost(e))) /* 通用版本一次最多給「一招」的份 */, st = this.temperOf(e), why = this.offTurnEdge();
      e._otBusy = true;
      try {
        if (half <= 0) return false;
        if (reason === "counter") { this.say(`${e.name} 反擊！（行動點 ×${k}）`); this.emit({ type: "buff", unit: e, text: "反擊！", color: "#c62828" }); }
        else {
          this.say(st === "smart" ? `${e.name} 看準時機（${why}），趁你的回合出手！（行動點 ×${k}）` : `${e.name} 等不及了，趁你的回合出手！（行動點 ×${k}）`);
          this.emit({ type: "buff", unit: e, text: st === "smart" ? "看準時機！" : "等不及了！", color: "#c62828" });
        }
        e.ap = half;
        const idx0 = this.idx, r0 = this.round;
        let did = false;
        try { did = await this.offRun(e); } catch (err) { console.error(err); }
        const spent = half - Math.max(0, e.ap);
        if (this.idx === idx0 && this.round === r0) e.ap = a0 - spent * k;      // 出手到一半你結束了回合、輪到別人：行動點已經重算，不要蓋掉
        this.emit();
        return did;
      } finally { e._otBusy = false; }
    }
    offTurnStep(e) {
      const p = this.player;
      if (e._otBusy || !e.alive || e.part || e.def.host || e.def.noTurn || !e.spd || e.state.stunUntil >= this.round || e.state.busy || this.mvLeft(e) - this.mvReserve(e) < 40 || this.moveRadius(e) < 20) return;
      const A = R.AI[e.def.ai];
      if (A?.offTurnMove) return A.offTurnMove(this, e);
      if (this.offTurnStyle(e) === "none") return;
      this._quietMove = true; try { this._offTurnStep(e, p); } finally { this._quietMove = false; }
      this.emit();
    }
    _offTurnStep(e, p) {
      const st = this.offTurnStyle(e), d = dist(e.x, e.y, p.x, p.y), reach = e.r + this.cfg.body + 30;
      // 一次最多用掉剩下移動條的一半（留一點給之後）
      const cap = (pt) => { const dd = dist(e.x, e.y, pt.x, pt.y), m = Math.min(dd, Math.max(0, this.mvLeft(e) - this.mvReserve(e)) * 0.5); return dd < 1 ? pt : { x: e.x + (pt.x - e.x) / dd * m, y: e.y + (pt.y - e.y) / dd * m }; };
      if (st === "kite") {
        const keep = e.def.keep || 260;
        if (d < keep * 0.8) { const a = Math.atan2(e.y - p.y, e.x - p.x); this.enemyMoveToward(e, cap({ x: e.x + Math.cos(a) * (keep - d), y: e.y + Math.sin(a) * (keep - d) }), 0); }
      } else if (st === "chase") {
        if (d > reach * 2) this.enemyMoveToward(e, cap(p), reach + 40);
      } else if (st === "flank") {
        const side = parseInt(String(e.id).replace(/\D/g, "") || "0") % 2 ? 1 : -1, a = p.facing + Math.PI * (0.5 + 0.25 * Math.random()) * side, want = { x: p.x + Math.cos(a) * (reach + 30), y: p.y + Math.sin(a) * (reach + 30) };
        if (dist(e.x, e.y, want.x, want.y) > 60) this.enemyMoveToward(e, cap(want), 10);
      } else if (st === "guard") {
        const lead = this.mainEnemies().filter((x) => x !== e && x.alive).sort((a, b) => (b.def.bigBar ? 1e6 : b.maxHp) - (a.def.bigBar ? 1e6 : a.maxHp))[0];
        if (lead && dist(e.x, e.y, lead.x, lead.y) > lead.r + e.r + 120) this.enemyMoveToward(e, cap(lead), lead.r + e.r + 60);
      }
    }

    endTurn() {
      this.requirePlayerTurn();
      if (this.realtime) throw new ActionError("護送戰沒有回合，行動點每 1.5 秒會自己回復");
      if (this.scripted && !this.inFight) throw new ActionError("教學中不用結束回合");
      if (this.holdTurn) throw new ActionError(this.holdTurn);      // 回合由別的東西結束（例如洛比的攝取：撐過黑暗才結束）
      if (this.char.endPhase?.(this, this.player)) { this.emit(); return; }      // 回合裡的前一段（目前沒有角色用）：按結束＝換下一段
      this.say(`${this.player.name} 結束回合（保留 ${this.player.ap} 點）`);
      this.char.onTurnEnd?.(this, this.player);
      this.nextTurn();
    }

    afterPlayerAction() {
      if (this.room.grid) this.gridFix(this.player);
      // 角色的長演出（例如蒼幽的靜謐遊行、悠魘的咕哩咕妞）還沒播完：等演出結束再結算、換回合
      const wait = (this.lockUntil || 0) - (typeof performance !== "undefined" ? performance.now() : Date.now());
      if (wait > 0) { this.emit(); clearTimeout(this._lockWait); this._lockWait = setTimeout(() => this.afterPlayerAction(), Math.min(wait, 400) + 30); return; }
      if (this.checkEnd()) return;
      if (this.scripted && !this.inFight) { this.emit(); this.tutorial?.afterAction?.(); return; }
      if (this.realtime) { this.emit(); return; }        // 護送戰：沒有回合
      if (this.holdTurn) { this.emit(); return; }        // 例如洛比的攝取：行動點用完也不會結束回合，時間到才結束
      // 敵人回合中的行動不會結束任何回合
      if (this.phase === "player" && this.player.ap <= 0 && !this.char.canActFree?.(this, this.player)) { this.char.onTurnEnd?.(this, this.player); this.nextTurn(); }
      else this.emit();
    }

    // 自己回合內每做一次「有消耗行動點」的行動：冷卻 -1、大招充能 +1
    // 不算的：不花行動點的行動（例如上膛後免費射箭）、非自己回合的應急行動
    // （教學中不消耗行動點的階段照樣會算，不然冷卻永遠不會好）
    // 冷卻、大招充能（使用者 12/27）：自己回合的普攻、技能照舊每次都算一次行動（冷卻 −1、充能 +1）；
    //   移動被弱化——不再每走一步就算，而是這回合走掉的距離到移動條的一半（tickAt）時算一次，一回合最多一次（見 moveTick）
    moveTick(u, d) {
      if (!this.barOn || this.offTurn() || u.moveTicked) return;
      u.turnMoved = (u.turnMoved || 0) + d;
      if (u.turnMoved < this.cfg.moveBar * (this.cfg.tickAt ?? 0.5)) return;
      u.moveTicked = true;
      this.emit({ type: "buff", unit: u, text: "移動：冷卻 −1・充能 +1", color: "#2f8fd6" });
      this.countAction(u, "moveTick", 1, true);
    }
    countAction(u, actionId, apSpent, counted) {
      if (!counted) u.actions++;
      if (this.offTurn() || !(apSpent > 0 || this.freeAP)) { u._cdSet.clear(); return; }
      for (const k of Object.keys(u.cd)) if (u.cd[k] > 0 && !u._cdSet.has(k)) u.cd[k]--;
      u._cdSet.clear();
      const ult = u.def.ultimate;
      if (ult && actionId !== ult && !this.char.noCharge?.(this, u, actionId)) {
        const need = this.char.chargeNeed?.(this, u) ?? u.def.skills[ult].charge, before = u.charge;      // chargeNeed：角色強化改變大招要的充能（例如悠魘）
        u.charge = Math.min(need, u.charge + 1);
        if (u.charge !== before) this.char.onCharge?.(this, u, u.charge);
      }
    }
    setCooldown(u, key, n) { if (u === this.player && u.fate?.cd?.[key]) n = Math.max(0, n + u.fate.cd[key]); u.cd[key] = n; u._cdSet.add(key); }   // 命路：冷卻 ±

    _move(u, x, y, cost) {
      if (u.ap < cost) throw new ActionError(`行動點不足（需要 ${cost}）`);
      const B = this.cfg.body, A = this.cfg.arena;
      x = Math.min(Math.max(x, B), A.w - B);
      y = Math.min(Math.max(y, B), A.h - B);
      // 只能在船上：點到海上就停在船邊
      const W = this.room.walk;
      if (W && u.team === "player") { const m = B * 0.7 + 0.5; x = Math.min(Math.max(x, W.x + m), W.x + W.w - m); y = Math.min(Math.max(y, W.y + m), W.y + W.h - m); }
      const d = dist(u.x, u.y, x, y);
      if (d > this.moveRadius(u) + 0.5) throw new ActionError("超出移動範圍");
      if (d < Math.max(1, (u.r || B) * 0.8)) throw new ActionError("這個是你");        // 點到自己身上
      if (this.onObstacle(u, x, y)) throw new ActionError(`那裡有${this.obstacleAt(u, x, y)}`);
      if (this.room.walkFn && u.team === "player") {      // 浮島這種地形：終點要站得住，路上也不能有斷掉的地方（每 12px 檢查一次）
        if (!this.room.walkFn(this, x, y, u)) throw new ActionError(this.room.noGround || "那裡沒有可以站的地方");
        const n = Math.ceil(d / 12);
        for (let i = 1; i < n; i++) if (!this.room.walkFn(this, u.x + (x - u.x) * i / n, u.y + (y - u.y) * i / n, u)) throw new ActionError(this.room.noPath || "中間沒有路（走不過去）");
      }
      if (this.blocked(u, x, y)) throw new ActionError("那裡有其他單位");
      const cage = this.cageOf(u);
      if (cage && !this.inCage(cage, x, y, B * 0.6)) throw new ActionError(`被聖牢籠困住了！攻擊牢籠 ${cage.hp} 次才能出去`);
      u.facing = Math.atan2(y - u.y, x - u.x);
      u.x = x; u.y = y;
      u.ap -= cost;
      this.spendMv(u, d);
      this.emit({ type: "move", unit: u });
      if (u === this.player) this.room.onPlayerMove?.(this, u);          // 房間自己的玩法（例如走到酒杯上就喝掉）
    }

    // base = 技能基礎傷害；mult = 額外倍率（例如穿過煙霧 ×1.5）
    damage(src, dst, base, mult = 1, note = "") {
      this.lastEvade = false;
      if (!dst.alive) return 0;
      if (dst.demon && R.Engravings?.demonPoke?.(this, src, dst)) return 0;      // 刻印接手（例如伊爾舒的特殊刻印：心魔要被戳三次才會死）
      if (dst.def.host) return 0;                    // 不參戰的主持人（例如大莊家斯賓沃迪）：打不到，也不顯示
      // 教學 NPC：不受傷，只會講話
      if (dst.npc) { this.tutorial?.onNpcHit?.(this.currentSkill, src); return 0; }
      // 演出中的無敵（例如受難之日變身）
      if (dst.state.dived) return 0;                 // 潛到地底（例如大白鯊的深海狂潛）：打不到，也不會露出位置
      // 格擋（例如翁爾貢：正面的投射物被旋轉的雙刃擋下）
      if (dst.def.blockHit?.(this, dst, src)) { this.say(`${dst.name} 在面前旋轉雙刃，擋下了攻擊！`); this.emit({ type: "miss", x: dst.x, y: dst.y, text: "格擋" }); return 0; }
      if (dst.state.invuln) { this.emit({ type: "miss", x: dst.x, y: dst.y, text: "無效" }); return 0; }
      // 角色攔下這次攻擊（例如悠魘的魔導法陣：我方打不到法陣裡的敵人，攻擊打在法陣上）
      if (this.char.intercept?.(this, src, dst, base, mult)) return 0;
      // 聖牢籠：不看傷害，每被打一次扣 1
      if (dst.cage) {
        dst.hp = Math.max(0, dst.hp - 1);
        this.say(`聖牢籠被攻擊（還要 ${dst.hp} 次）`);
        this.emit({ type: "damage", unit: dst, amount: 1, text: dst.hp ? `牢籠 ${dst.hp}` : "牢籠破碎" });
        if (!dst.alive) this.onDeath(dst);
        return 1;
      }
      // 草叢隱蔽（敵我都適用）
      const T = this.room.terrain && this.cfg.terrain?.[this.room.terrain];
      if (T?.evade && !dst.def.bigBar && this.bushOf(dst) && Math.random() < T.evade) {
        this.lastEvade = true;
        this.say(`${dst.name} 躲在草叢裡，攻擊打空了！`);
        this.emit({ type: "miss", x: dst.x, y: dst.y, text: "草叢" });
        return 0;
      }
      // 被動閃避（例如弗爾斯勒「隱於霧中」：隱蔽時 50% 打空）
      const evade = dst.def.passive?.evade?.(this, dst) || 0;
      if (evade > 0 && Math.random() < evade) {
        this.lastEvade = true;
        this.say(`${dst.name} ${dst.def.passive.evadeText || "閃過了攻擊"}`);
        this.emit({ type: "miss", x: dst.x, y: dst.y, text: dst.def.passive.evadeLabel || "MISS" });
        dst.def.passive.onEvade?.(this, dst);      // 例如弗爾斯勒：閃過之後機率變低
        return 0;
      }
      // 刻印的閃避（例如魅影的隱形蓑衣：每場 3 次、20%）
      const mev = dst === this.player ? R.Engravings?.evade?.(this, dst, src) : null;
      if (mev) {
        this.lastEvade = true;
        this.say(`${dst.name} ${mev.text}`);
        this.emit({ type: "miss", x: dst.x, y: dst.y, text: mev.label || "MISS" });
        return 0;
      }
      // 一般敵人的特有被動「輕盈」：遠處打來的攻擊有機率閃過（js/enemy-kit.js）
      const tev = R.EnemyKit?.evade(this, dst, src) || 0;
      if (tev > 0 && Math.random() < tev) {
        this.lastEvade = true;
        this.say(`${dst.name} 輕巧地閃過了攻擊`);
        this.emit({ type: "miss", x: dst.x, y: dst.y, text: "閃過" });
        return 0;
      }
      // 受傷倍率（例如殲滅矩陣的核心立場：依破壞的矩陣數量 0 / 0.5 / 1 / 1.5 倍）
      const k = dst.def.incomingMult ? dst.def.incomingMult(this, dst) : 1;
      if (k === 0) {
        this.say(`立場擋下了攻擊！先破壞能量矩陣`);
        this.emit({ type: "blocked", unit: dst });
        return 0;
      }
      if (k !== 1) note += dst.def.incomingNote ? dst.def.incomingNote(k) : `（立場 ×${k}）`;
      // 一般敵人的特有被動（厚皮、裝甲＝受到的傷害；群狼、暴怒、先手＝造成的傷害）
      for (const ex of [R.EnemyKit?.incoming(this, dst, src), src && R.EnemyKit?.outgoing(this, src, dst)]) if (ex) { mult *= ex.mult; note += ex.note; }
      // 敵人自己的增傷（例如虎鯨的觀眾歡呼）
      if (src && src.team !== "player" && src.def.outgoingMult) { const k2 = src.def.outgoingMult(this, src, dst); if (typeof k2 === "number" && k2 !== 1) { mult *= k2; note += src.def.outgoingNote?.(k2) || ""; } }
      // 破綻（例如被翁爾貢打到）：受到的傷害變多
      if (dst.state.flawUntil >= this.round) { mult *= dst.state.flawMult || 1.3; note += dst.state.flawNote || "（破綻）"; }   // flawNote：例如魅影的犯罪預告＝（預告）
      // 角色的格擋（例如巴斯提安「不退之門」：正面受到的傷害變少，擋下來的累積成壓力）
      let guardK = 0;
      if (dst === this.player && this.char.guard) { const g = this.char.guard(this, src, dst); if (g && g.mult !== 1) { mult *= g.mult; note += g.note || ""; guardK = g.mult; } }
      // 玩家角色的增傷（例如業障纏身）
      if (src === this.player && this.char.outgoingMult) {
        const ex = this.char.outgoingMult(this, src, dst);
        if (ex && ex.mult !== 1) { mult *= ex.mult; note += ex.note || ""; }
      }
      // 虛弱的攻擊者：傷害變低
      const wk = src ? this.weakOf(src) : 1;
      if (wk !== 1) { mult *= wk; note += "（虛弱）"; }
      // 寶物的增傷（例如奇幻燒瓶）
      if (src?.team === "player" && src.items?.length && R.Items) mult *= R.Items.dmgMult(this, src, dst);
      // 寶物的減傷（例如小叮玩偶：每回合第一次受到的傷害變少）
      if (dst === this.player && dst.items?.length && R.Items?.takenMult) { const tk = R.Items.takenMult(this, dst, src); if (tk.mult !== 1) { mult *= tk.mult; note += tk.note; } }
      // 專武的召喚物加成（例如蒼幽的滄龍名片：魚群、海馬先生、蝠鱝夫人 ×1.3）
      if (src?.summon && src !== this.player && R.Items) for (const id of this.player?.items || []) { const m = R.Items.LIST[id]?.summonMult; if (m) mult *= m; }
      // 命路：造成的傷害（全部、普攻、某個技能、召喚物）、受到的傷害
      const PF = this.player?.fate;
      if (PF) {
        if (src === this.player) {
          let f = PF.dmg || 1;
          if (PF.basic && this.currentSkill && this.currentSkill === this.char.basic) f *= PF.basic;
          if (this.currentSkill && PF.skill?.[this.currentSkill]) f *= PF.skill[this.currentSkill];
          if (f !== 1) mult *= f;
        } else if (src?.summon && src.team === "player" && PF.summon) mult *= PF.summon;
        if (dst === this.player && PF.taken && PF.taken !== 1) { mult *= PF.taken; if (PF.taken > 1) note += "（命路的考驗）"; }
      }
      // 角色的增傷（例如觀知命：從吉位打兇位）
      if (src?.team === "player" && src.def.positionMult) {
        const ex = src.def.positionMult(this, src, dst);
        if (ex && ex.mult !== 1) { mult *= ex.mult; note += ex.note || ""; }
      }
      if (src?.team === "enemy" && src.syncDmg && src.syncDmg !== 1) mult *= src.syncDmg;        // 等級同步（js/level-sync.js）
      // 全體傷害倍率（使用者 1/2：降低生命、提高傷害，讓玩家和怪雙方的容錯率都降低）：敵人打出的 ×ENEMY_DMG、我方打出的 ×PLAYER_DMG
      if (src && R.LevelSync) mult *= src.team === "enemy" ? R.LevelSync.ENEMY_DMG ?? 1 : src.team === "player" ? R.LevelSync.PLAYER_DMG ?? 1 : 1;
      const df = this.defOf(dst);
      if (df < dst.df) note += "（破防）";
      if (mult === 0) { this.emit({ type: "miss", x: dst.x, y: dst.y, text: "無效" }); this.say(`${dst.name} 沒有受到傷害${note}`); return 0; }   // 倍率 0：完全無效（例如今日祕寶）
      // atkOnce：基礎值裡已經加了攻擊力（「base＋攻擊力×係數」，例如瑪莉卡、悠魘、織夢的人偶），公式就不再乘一次攻擊力（使用者 12/27：不然攻擊力會算兩次、變成平方成長）
      //   改成乘一個固定的 atkOnceK（讓前期的傷害和原本差不多）；防禦照扣
      const once = this.atkOnce && src;
      let amount = Math.max(1, Math.round(this.cfg.damage(once ? base * (this.cfg.atkOnceK ?? 1.1) : base, once ? 0 : src.atk, df) * mult * k));
      if (guardK > 0) this.char.onGuard?.(this, dst, src, Math.round(amount * (1 - guardK) / guardK));
      // 護盾先吸收
      if (dst.shield > 0) {
        const ab = Math.min(dst.shield, amount);
        dst.shield -= ab; amount -= ab;
        this.say(`${dst.name} 的護盾擋下 ${ab} 點傷害${dst.shield ? `（還剩 ${dst.shield}）` : "（護盾破了）"}`);
        this.emit({ type: "shieldHit", unit: dst, amount: ab, broke: !dst.shield });
        if (amount <= 0) return 0;
      }
      // 傷害被別的東西吃掉（例如洛比的威亞：在天上的時候，打洛比只會打到威亞）
      const rd = dst.def.ai && R.AI?.[dst.def.ai]?.redirect;
      if (rd) { amount = rd.call(R.AI[dst.def.ai], this, dst, amount, src); if (amount <= 0) return 0; }
      // 獠牙的承諾（js/morgan.js）：Boss 戰裡生命低於 25% 再被打到，他丟狼煙擋下這一下、加入戰鬥
      if (dst === this.player && R.FangPromise) { amount = R.FangPromise.absorb(this, dst, amount, src); if (amount <= 0) return 0; }
      // 角色的召喚物替自己分擔傷害（例如織夢的人偶）
      if (dst === this.player && this.char.absorb) { amount = this.char.absorb(this, dst, amount, src); if (amount <= 0) return 0; }
      dst.hp = Math.max(0, dst.hp - amount);
      if (this._merge) { const L = this._merge.list; if (!L.has(dst)) L.set(dst, []); L.get(dst).push(amount); }      // 合併成一行（例如織夢的追擊）
      else this.say(`${dst.name} 受到 ${amount} 點傷害${note}`);
      // 生命歸零時角色可以撐住（例如魘：變回一半生命的悠）
      if (dst === this.player && dst.hp <= 0) this.char.onLethal?.(this, dst);
      if (dst === this.player && dst.hp <= 0 && dst.items?.length && R.Items) R.Items.onLethal(this, dst);     // 例如洛比玩偶：退化
      this.emit({ type: "damage", unit: dst, amount, src, boosted: mult * k > 1, delay: this.hitDelay || 0 });   // hitDelay：連擊時每一下的傷害數字錯開出現
      if (dst === this.player && dst.alive) this.bark(dst, "hurt");          // 受傷台詞（角色有設定才會跳）
      if (dst.def.ai && dst.alive) R.AI[dst.def.ai]?.onHurt?.(this, dst);
      if (src && R.EnemyKit) R.EnemyKit.afterHit(this, src, dst, amount);          // 吸血、反刺
      if (dst.team === "enemy" && src?.team === "player" && amount > 0) this.maybeCounter(dst.part && dst.parent ? dst.parent : dst);      // 打到部位：本體反擊      // 被打時反擊
      if (dst.summon && dst.alive && R.Items) R.Items.onSummonHurt(this, dst, src);
      if (dst === this.player && dst.alive && dst.items?.length && R.Items) R.Items.onHurt(this, dst, src);
      if (src === this.player && dst !== src && src.items?.length && R.Items) R.Items.onHit(this, src, dst);       // 例如凡塔黑
      if (dst.summon && dst.alive) this.char.onSummonHurt?.(this, dst, src);   // 例如胞子潑灑    // 例如受難之日扣到一定生命就變身
      if (dst.hp <= 0 && dst.def.noDeath) { this.tutorial?.onNpcDefeated?.(dst); return amount; }   // 血條打光但不會倒下
      if (!dst.alive) { if (src === this.player && dst.team !== "player" && src.items?.length && R.Items) R.Items.onKill(this, src, dst); this.onDeath(dst); }
      return amount;
    }

    onDeath(u) {
      if (u.team === "enemy" && !u.demon && !u.part && this.player) R.Engravings?.fire(this, this.player, "enemyDeath", { unit: u });      // 刻印（盜賊公會的徽記）
      // Boss 倒下時，它生出來的小怪一起消失（例如彈跳噩夢的粉色史萊姆）
      if (u.def?.meltOnDeath) for (const e of this.units) if (e.alive && u.def.meltOnDeath.includes(e.kind)) { e.hp = 0; e.keepAlive = false; this.say(`${e.name} 融化了`); this.emit({ type: "death", unit: e }); }
      // 孿生海葵：寄生在宿主身上、不會脫離。海葵倒下 → 牠的宿主失去視力和聽覺；宿主倒下 → 海葵跟著死
      if (u.def?.symbiont && u.mount?.alive && !u.mount.blind) {
        const e = u.mount;
        e.blind = true; e.spd = Math.max(4, Math.round(e.spd * 0.5)); e.atk = Math.round(e.atk * 0.65);
        this.say(`${e.name} 失去了感官——動作遲鈍了，看不見也聽不見，只有貼身才找得到人！`);
      }
      for (const a of this.units) if (a.alive && a.def?.symbiont && a.mount === u) { a.hp = 0; this.say(`${a.name} 跟著宿主一起倒下了`); this.emit({ type: "damage", unit: a, amount: 0, text: "倒下" }); this.onDeath(a); }
      if (u.ward) {
        const left = this.wards.filter((w) => w.alive).length;
        this.say(`${u.name}${this.room.words?.broken || "被破壞了"}！（還剩 ${left} ${this.room.words?.unit || "輛"}）`);
        this.emit({ type: "wardDeath", unit: u });
        return;
      }
      if (u.summon) {
        this.units = this.units.filter((x) => x !== u);
        this.say(`${u.name} 被破壞了`);
        this.emit({ type: "summonDeath", unit: u });
        this.char.onSummonDeath?.(this, u);
        return;
      }
      if (u.demon) {
        this.units = this.units.filter((x) => x !== u);
        this.emit({ type: "demonDeath", unit: u });
        u.owner.def.passive?.onDemonDeath?.(this, u.owner, u);
        return;
      }
      if (u.cage) {
        this.say("聖牢籠被打破了！");
        this.emit({ type: "cageBreak", unit: u });
        return;
      }
      if (u.part) {
        const left = u.parent.parts.filter((p) => p.alive).length;
        this.say(`${u.name} 被破壞了！${left ? `核心立場減弱（還剩 ${left} 個矩陣）` : "核心立場完全瓦解！"}`);
      } else this.say(`${u.name} 倒下了`);
      this.emit({ type: "death", unit: u });
      R.EnemyKit?.death(this, u);             // 一般敵人的特有被動（臨死爆裂）
      // Boss 本體倒下：部位一起停止
      for (const p of u.parts) if (p.alive) { p.hp = 0; this.emit({ type: "death", unit: p }); }
      // 死掉的敵人：它蓄力中的範圍一起移除
      const gone = this.charges.filter((c) => c.owner === u);
      if (gone.length) {
        this.charges = this.charges.filter((c) => c.owner !== u);
        u.state.slamPending = false;
        this.say(`${u.name} 的「壓制」蓄力消失了`);
        this.emit({ type: "chargeCancel", charges: gone });
      }
      // 其他敵人對「有單位倒下」的反應（例如受難之日：教徒倒下扣生命、馬上復活）
      for (const e of this.mainEnemies()) R.AI[e.def.ai]?.onUnitDeath?.(this, e, u);
      this.char.onUnitDeath?.(this, u);          // 玩家角色對「敵人倒下」的反應（例如魅影的預告達成）
    }

    // 把單位從 (ox,oy) 往外推 distance，撞牆或撞到其他單位就停在能停的地方
    knockback(u, ox, oy, distance) {
      const A = this.cfg.arena;
      const ang = Math.atan2(u.y - oy, u.x - ox);
      // 擊退＝直線位移：撞到掩體就停在前面（不會穿過去）
      const to = this.travel(u, u, { x: u.x + Math.cos(ang) * distance, y: u.y + Math.sin(ang) * distance }, "dash");
      if (dist(to.x, to.y, u.x, u.y) < 5) return false;
      u.x = to.x; u.y = to.y;
      this.emit({ type: "knockback", unit: u });
      return true;
    }

    // 隨機找一個空位（離其他單位、牆邊都有一點距離）
    randomFreeSpot(r, margin = 30) {
      const A = this.cfg.arena;
      for (let i = 0; i < 200; i++) {
        const x = r + margin + Math.random() * (A.w - 2 * (r + margin));
        const y = r + margin + Math.random() * (A.h - 2 * (r + margin));
        if (!this.units.some((o) => o.alive && !o.cage && dist(o.x, o.y, x, y) < o.r + r + margin)) return { x, y };
      }
      return null;
    }

    // 生成心魔這類特殊單位（不參與回合、不算勝利條件）
    // 把新單位排進行動順序：排在 after 後面（同一個 after 後面的依召喚順序排）
    joinOrder(u, after) {
      if (!this.order.length || this.order.includes(u)) return;
      let i = this.order.indexOf(after);
      if (i < 0) { this.order.push(u); return; }
      while (this.order[i + 1]?.owner === after) i++;
      this.order.splice(i + 1, 0, u);
      if (i + 1 <= this.idx) this.idx++;
    }
    spawnSpecial(team, kind, def, x, y, extra) {
      const u = this.add(new Unit(team, kind, def, def, x, y, def.r || this.cfg.body));
      Object.assign(u, extra);
      return u;
    }

    // ---------- 敵人在玩家回合的反應 ----------
    enemyReact(hits, info) {
      for (const e of this.mainEnemies()) {
        const A = R.AI[e.def.ai];
        if (A?.react) A.react(this, e, hits, info);
        else if (e.def.dodge?.far && e.alive && !(e.state.stunUntil >= this.round) && !e.state.busy) R.AI.dodge?.(this, e, hits, info);      // 有 def.dodge 的敵人：通用閃避
      }
    }

    // ---------- 多部位單位（Boss）整體移動 ----------
    group(u) { return [u, ...u.parts]; }   // 本體和所有部位（被破壞的矩陣也還掛在觸手上）
    canShiftGroup(u, dx, dy) {
      const A = this.cfg.arena, g = this.group(u);
      for (const m of g) {
        const x = m.x + dx, y = m.y + dy;
        if (x < m.r || y < m.r || x > A.w - m.r || y > A.h - m.r) return false;
        for (const o of this.units) {
          if (!o.alive || g.includes(o) || o.cage) continue;
          if (dist(o.x, o.y, x, y) < o.r + m.r) return false;
        }
      }
      return true;
    }
    shiftGroup(u, dx, dy) { for (const m of this.group(u)) { m.x += dx; m.y += dy; } }

    // ---------- 敵人回合 ----------
    async runEnemyTurn(u) {
      // 輪到怪物：先播警告音效、停頓一下，讓玩家看清楚是誰要動
      this.emit({ type: "enemyWarn", unit: u, sound: this.cfg.enemyTurnSound, duration: this.cfg.enemyTurnDelay });
      await this.wait(this.cfg.enemyTurnDelay);
      if (this.dead) return;
      let first = true;
      for (const c of this.charges.filter((c) => c.owner === u)) {
        if (!first) await this.wait(this.cfg.aiDelay);
        first = false;
        if (this.dead) return;
        await this.resolveCharge(c);
        if (this.dead) return;
        if (this.checkEnd()) return;
      }
      if (!first) await this.wait(this.cfg.aiDelay);
      if (this.dead) return;
      // AI 出錯也要換下一位（不然戰鬥會卡在敵人回合：上面顯示我方、行動點卻一直加倍）
      // 留給你回合的行動點（反擊用的額外行動點＋高智力要留的份）：自己的回合不能動用
      const keep = this.offTurnKeep(u); u.ap -= keep;
      try { await R.AI[u.def.ai].takeTurn(this, u); } catch (e) { console.error(e); this.say(`（${u.name} 的行動出了錯，跳過）`); }
      u.ap = Math.max(0, u.ap) + keep;
      if (this.scripted && !this.inFight) return;     // 教學戰鬥已經結束
      await this.waitProjectiles();
      if (u.alive && u.ap > 0 && u.def.reserveAp) this.say(`${u.name} 保留了 ${u.ap} 點行動點`);
      if (this.dead || this.phase === "over") return;
      await this.wait(this.cfg.aiDelay * 0.6);
      if (this.dead || this.phase === "over") return;
      this.nextTurn();
    }

    // 敵人每做一次行動，自己的冷卻少 1
    // from：移動前的位置（移動時，起點或終點在煙霧裡都算）
    enemySpend(u, cost, from) {
      // 新規則：有 from＝這是一次移動——扣移動條（照走的距離），不扣行動點
      if (from && this.barOn) this.spendMv(u, dist(from.x, from.y, u.x, u.y));
      else u.ap -= cost;
      if (u.state.slamCd > 0) u.state.slamCd--;
      this.char.onEnemyAction?.(this, u, from);     // 玩家角色的強化對「敵人行動」的效果（例如慘白瘟疫）
      R.Engravings?.fire(this, this.player, "enemyAction", { unit: u, from });
    }

    // 頭頂的招式名（使用者 12/27）：「魔狼 的撕咬」→「撕咬」；同一招連續預告只會刷新時間
    skillTag(u, text, sec = 1.9) {
      if (!u || !text) return;
      const s = String(text).replace(new RegExp("^" + String(u.name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*的"), "").replace(/^「|」$/g, "").trim();
      const t = performance.now();
      if (u._tag && u._tag.text === s && t < u._tag.until) { u._tag.until = t + sec * 1000; return; }
      u._tag = { text: s, t0: t, until: t + (sec + (this.cfg.skillLead ?? 0.8)) * 1000 };      // 多留 skillLead 秒（招式名先出來）
      this.emit();
    }
    // ---------- 預告攻擊 ----------
    // shape：rect（x,y,ang,length,width）/ sector（x,y,ang,half,radius）/ circle（x,y,radius）
    // 先顯示範圍、等 reaction 秒，再判定玩家有沒有在範圍內
    // 回傳 "hit" / "miss"，被中斷時回傳 false。noDamage：只判定不扣血（教學示範用）
    // quiet：沒打中時不顯示 MISS、不寫紀錄（一次放很多發的攻擊用）
    // once：同一招好幾個範圍共用的物件（{ hit: false }）——其中一個打中玩家之後，其他的不再打玩家（例如一排落點、十字交叉點）
    async telegraph(owner, t, { base, sound, label, missText, hitText, mult = 1, onHit, onAny, noDamage, quiet, once } = {}) {
      t.owner = owner;
      if (owner && owner.team !== "player" && label) {
        this.skillTag(owner, label);      // 敵人的招式名顯示在頭上
        // 使用者 12/29：招式名要比攻擊早出來——新的招式名出現後，先等 cfg.skillLead 秒才出現攻擊範圍
        const lead = (this.cfg.skillLead ?? 0.8) * 1000 - (performance.now() - (owner._tag?.t0 || 0));
        if (lead > 30 && !this.realtime) { await this.wait(lead / 1000); if (this.dead || this.phase === "over" || !owner.alive) return false; }
      }
      t.total = t.reaction;
      t.deadline = performance.now() + t.reaction * 1000;
      this.threats.push(t);
      this.emit({ type: "threat", threat: t });
      await this.wait(t.reaction);
      this.threats = this.threats.filter((x) => x !== t);
      if (this.dead || this.phase === "over" || t.cancelled) return false;
      if (!owner.alive || (t.source && !t.source.alive)) {   // 倒數中被打倒：攻擊中斷
        this.say(`${label || owner.name + " 的攻擊"}中斷了`);
        this.emit({ type: "threatCancel", threat: t });
        return false;
      }
      this.emit({ type: "strike", ...t, sound });
      const p = this.player;
      let result = "miss";
      // 躲在掩體後面：直線的攻擊（長方形）被擋住（高、矮都擋；t.throw＝投擲物，只有高掩體擋）
      const cov = t.shape === "rect" && !t.noCover ? this.coverHit({ x: t.x, y: t.y }, p, t.throw ? "throw" : "line") : null;
      if (cov && p.alive && this.hitTest(t, p)) { this.say(`${p.name} 躲在${this.coverName(cov)}後面，${label || "攻擊"}被擋住了！`); this.emit({ type: "miss", x: p.x, y: p.y, text: "掩護" }); }
      else if (p.alive && once?.hit && this.hitTest(t, p)) { /* 同一招已經打中過了 */ }
      else if (p.alive && this.hitTest(t, p)) {
        if (once) once.hit = true;
        if (noDamage) { result = "hit"; this.emit({ type: "miss", x: p.x, y: p.y, text: hitText || "被打中了" }); onHit?.(p); }
        else {
          const amount = this.damage(owner, p, base, mult);
          if (amount > 0) result = "hit";
          if (amount > 0 && p.alive) onHit?.(p);     // 被打中才有的附加效果（擊退、扣行動點…）
          if (amount > 0) onAny?.(p);
        }
      }
      else {
        if (!quiet) { this.say(missText || `${label || "攻擊"}落空了！`); this.emit({ type: "miss", x: p.x, y: p.y }); }
        this.perfectDodge(t, p);
      }
      // 我方召喚物也會被打到
      if (!noDamage) for (const a of this.allies()) if (this.hitTest(t, a) && this.damage(owner, a, base, mult) > 0) onAny?.(a);
      this.checkEnd();
      return result;
    }

    // 完美閃避（使用者 12/25）：本來會被打中（移動前站在範圍裡），在打下來前的最後 window 秒內才用應急移動閃出去
    //   → 回賺 refund 點行動點；兩次自己的回合之間最多 max 次
    //   應急移動、應急使用的位移技能都會記一筆（noteEvade）；視窗裡任何一筆的起點在範圍裡就算，一次閃避只給一次
    noteEvade(from) {
      const now = performance.now();
      this.evades = (this.evades || []).filter((e) => now - e.t < 2000);
      this.evades.push({ t: now, x: from.x, y: from.y });
    }
    perfectDodge(t, p) {
      const P = this.cfg.perfectDodge;
      if (!P || !p.alive || !this.evades?.length) return false;
      const ok = this.evades.some((ev) => ev.t >= t.deadline - P.window * 1000 && ev.t <= t.deadline + 50 && this.hitTest(t, { ...p, x: ev.x, y: ev.y }));   // 本來會被打到、而且是最後一刻才閃
      if (!ok) return false;
      return this.grantPerfect(p);
    }
    // 光彈（使用者 12/25：一顆一顆飛的子彈也會觸發）：應急移動之後 window 秒內，光彈飛過你移動前站的位置（本來會打中）＝完美閃避
    perfectBullet(b, p) {
      const P = this.cfg.perfectDodge;
      if (!P || !p.alive || b.perfect || !this.evades?.length) return false;
      const now = performance.now(), hitR = p.r * 0.7;
      const ok = this.evades.some((ev) => now - ev.t <= P.window * 1000 && dist(b.x, b.y, ev.x, ev.y) <= b.r + hitR);
      if (!ok) return false;
      b.perfect = true;
      return this.grantPerfect(p);
    }
    grantPerfect(p) {
      const P = this.cfg.perfectDodge;
      this.evades = [];
      try { R.Bounty?.onPerfect?.(); } catch (e) { /* 任務計數失敗不影響戰鬥 */ }       // 任務「完美閃避幾次」（js/bounty.js）
      if ((this.perfectLeft ?? P.max) <= 0) { this.emit({ type: "buff", unit: p, text: "完美閃避（這輪的回饋用完了）", color: "#b8a070" }); return true; }
      this.perfectLeft = (this.perfectLeft ?? P.max) - 1;
      let n, unit;
      if (this.barOn) { const was = p.mv ?? 0; p.mv = Math.min(this.cfg.moveBar, was + (P.mvRefund ?? 150)); n = Math.round(p.mv - was); unit = "移動條"; }      // 使用者 12/27：回復移動條
      else { const was = p.ap; p.ap = Math.min(p.maxAp || p.ap + P.refund, p.ap + P.refund); n = p.ap - was; unit = "行動點"; }
      this.say(`完美閃避！${p.name} 回復了 ${n} ${unit}`);
      this.emit({ type: "perfectDodge", unit: p, n, what: unit });
      if (R.Items && p.items?.length) R.Items.onPerfect?.(this, p);       // 寶物（例如彈簧小丑的發條）
      return true;
    }

    // ---------- 地形：草叢 ----------
    // 隨機生成；站在草叢裡的單位（敵我都一樣）受到攻擊時有機率打空
    // 任何攻擊的範圍碰到草叢就會把它一起破壞（破壞要一點時間，這一擊仍然算隱蔽）
    makeBushes() {
      const T = this.room.terrain && this.cfg.terrain?.[this.room.terrain];
      if (!T || !T.bushes) return [];
      const A = this.cfg.arena, [n0, n1] = T.bushes, [r0, r1] = T.bushR;
      const n = n0 + Math.floor(Math.random() * (n1 - n0 + 1));
      const keep = [this.player, ...this.units.filter((u) => u.team === "enemy")];
      const out = [];
      for (let tries = 0; out.length < n && tries < 400; tries++) {
        const r = r0 + Math.random() * (r1 - r0);
        const x = r + 30 + Math.random() * (A.w - 2 * (r + 30)), y = r + 30 + Math.random() * (A.h - 2 * (r + 30));
        if (keep.some((u) => dist(u.x, u.y, x, y) < r + u.r + 30)) continue;      // 不要一開場就有人在草叢裡
        if (out.some((o) => dist(o.x, o.y, x, y) < o.r + r + 20)) continue;
        out.push({ id: "bush" + nextId++, x, y, r, seed: Math.random() * 1000 });
      }
      return out;
    }
    bushOf(u) { return this.bushes.find((g) => !g.cutAt && dist(u.x, u.y, g.x, g.y) <= g.r) || this.bushes.find((g) => g.cutAt && performance.now() - g.cutAt < 900 && dist(u.x, u.y, g.x, g.y) <= g.r); }
    // 看攻擊事件的範圍，碰到的草叢標記成被破壞
    cutBushes(ev) {
      const seg = (ax, ay, bx, by, w = 10) => (g) => geo.pointSeg(g.x, g.y, ax, ay, bx, by) <= g.r * 0.8 + w;
      const circ = (x, y, rad) => (g) => dist(g.x, g.y, x, y) <= rad + g.r * 0.6;
      const tests = [];
      switch (ev.type) {
        case "strike":
          if (ev.shape === "rect" || ev.shape === "sector" || ev.radius) tests.push((g) => this.hitTest(ev, { x: g.x, y: g.y, r: g.r * 1.2 }));
          break;
        case "slash": {
          const o = ev.origin || ev.unit;
          tests.push((g) => geo.inSector(g.x, g.y, { x: o.x, y: o.y, radius: ev.radius, ang: ev.ang, half: ev.half }, g.r * 0.6));
          break;
        }
        case "arrow": for (const a of ev.arrows || []) tests.push(seg(a.from.x, a.from.y, a.to.x, a.to.y)); break;
        case "spikes": for (const sp of ev.spikes || []) for (let i = 1; i < sp.points.length; i++) tests.push(seg(sp.points[i - 1].x, sp.points[i - 1].y, sp.points[i].x, sp.points[i].y)); break;
        case "finale": tests.push(seg(ev.from.x, ev.from.y, ev.to.x, ev.to.y, (ev.width || 40) / 2)); break;
        case "explode": case "shroomBoom": case "spore": case "bellWave": case "pillar": tests.push(circ(ev.x, ev.y, ev.radius)); break;
        case "kick": if (ev.target) tests.push(circ(ev.target.x, ev.target.y, 10)); break;
        case "bulletHit": tests.push(circ(ev.x, ev.y, 8)); break;
        default: return;
      }
      const now = performance.now(), cut = [];
      for (const g of this.bushes) if (!g.cutAt && tests.some((f) => f(g))) { g.cutAt = now; cut.push(g); }
      if (!cut.length) return;
      this.say(`草叢被攻擊破壞了（${cut.length} 叢）`);
      // 先讓這一擊算完隱蔽，再真的移除
      setTimeout(() => { this.bushes = this.bushes.filter((g) => !cut.includes(g)); this.emit(); }, 900);
      for (const f of this.listeners) { try { f({ type: "bushCut", bushes: cut }); } catch (e) { console.error(e); } }
    }

    hitTest(t, u) {
      const m = u.r * 0.5;
      if (t.shape === "rect") return geo.inRect(u.x, u.y, t, m);
      if (t.shape === "sector") return geo.inSector(u.x, u.y, t, m);
      return dist(u.x, u.y, t.x, t.y) <= t.radius + m;
    }

    // ---------- 光彈（沒有預告，會在場上飛，可以移動躲開） ----------
    spawnBullet(owner, x, y, ang, opt) {
      this.projectiles.push({
        id: "p" + nextId++, owner, x, y, ang,
        vx: Math.cos(ang) * opt.speed, vy: Math.sin(ang) * opt.speed,
        r: opt.r, base: opt.base, text: opt.text, color: opt.color, bounce: opt.bounce || 0, left: opt.range || 0, kind: opt.kind || owner?.def?.bulletKind || null, lob: !!opt.lob,   // range：飛多遠就消失（射程較短的火球）；kind：畫法（例如 fire、rock）     // bounce：碰到場地邊緣反彈幾次（例如爆牌的撲克牌）
      });
      if (!this._projTimer) {
        let last = performance.now();
        this._projTimer = setInterval(() => {
          const now = performance.now();
          this.stepProjectiles(Math.min(0.05, (now - last) / 1000));
          last = now;
        }, 16);
      }
    }

    stepProjectiles(dt) {
      if (this.dead || this.phase === "over") this.projectiles = [];
      const A = this.cfg.arena, p = this.player, hitR = p.r * 0.7;
      const cov = this.coverRects("shot"), covLob = this.coverRects("throw");
      const keep = [];
      for (const b of this.projectiles) {
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.bounce > 0) {
          if (b.x < 0 || b.x > A.w) { b.vx = -b.vx; b.x = Math.max(0, Math.min(A.w, b.x)); b.bounce--; b.ang = Math.atan2(b.vy, b.vx); }
          else if (b.y < 0 || b.y > A.h) { b.vy = -b.vy; b.y = Math.max(0, Math.min(A.h, b.y)); b.bounce--; b.ang = Math.atan2(b.vy, b.vx); }
        }
        if (b.left) { b.left -= Math.hypot(b.vx, b.vy) * dt; if (b.left <= 0) { this.emit({ type: "bulletFizzle", x: b.x, y: b.y, bullet: b }); continue; } }
        if (b.x < -30 || b.y < -30 || b.x > A.w + 30 || b.y > A.h + 30) continue;
        // 投射物撞到掩體（高、矮都擋）就消失；b.lob＝拋物線的投擲物，只有高掩體擋
        if (cov.length || covLob.length) { const rr = b.r * 0.5; if ((b.lob ? covLob : cov).some((o) => b.x + rr > o.x && b.x - rr < o.x + o.w && b.y + rr > o.y && b.y - rr < o.y + o.h)) { this.emit({ type: "bulletFizzle", x: b.x, y: b.y, bullet: b, cover: true }); continue; } }
        if (p.alive && !b.passed && dist(b.x, b.y, p.x, p.y) > b.r + hitR) this.perfectBullet(b, p);      // 完美閃避（光彈）
        if (p.alive && !b.passed && dist(b.x, b.y, p.x, p.y) <= b.r + hitR) {
          this.damage(b.owner, p, b.base);
          if (this.lastEvade) { b.passed = true; keep.push(b); continue; }   // 打空：光彈穿過去
          this.emit({ type: "bulletHit", x: b.x, y: b.y });
          continue;
        }
        keep.push(b);
      }
      this.projectiles = keep;
      if (!keep.length) { clearInterval(this._projTimer); this._projTimer = null; }
      this.checkEnd();
    }

    async waitProjectiles() {
      while (this.projectiles.length && !this.dead && this.phase !== "over") await this.wait(0.05);
    }

    // ---------- 史萊姆用的動作 ----------
    enemyMoveToward(u, target, stopAt) {
      const cost = u.def.moveCost;
      if (this.barOn ? this.mvLeft(u) < 6 : u.ap < cost) return false;
      const d = dist(u.x, u.y, target.x, target.y);
      const ang0 = Math.atan2(target.y - u.y, target.x - u.x);
      const B = this.cfg.body, A = this.cfg.arena;
      // 正面被擋住時稍微偏一點角度繞過去（多隻史萊姆時常發生）
      for (const off of [0, 0.35, -0.35, 0.7, -0.7]) {
        const ang = ang0 + off;
        for (let step = Math.min(this.moveRadius(u), d - stopAt); step > 5; step -= 10) {
          const nx = Math.min(Math.max(u.x + Math.cos(ang) * step, B), A.w - B);
          const ny = Math.min(Math.max(u.y + Math.sin(ang) * step, B), A.h - B);
          if (!this.blocked(u, nx, ny)) {
            const from = { x: u.x, y: u.y };
            u.x = nx; u.y = ny; u.facing = ang;
            this.enemySpend(u, cost, from);
            if (!this._quietMove) this.say(`${u.name} 移動`);      // 回合外的移動不洗戰鬥紀錄
            this.emit({ type: "move", unit: u });
            return true;
          }
        }
      }
      return false;
    }

    // ---------- 魔狼用的動作 ----------
    // 長方形撲擊：有預告；dash = 結算後衝到終點
    async enemyLunge(u, target, spec, label, dash) {
      this.enemySpend(u, spec.ap);
      let ang = Math.atan2(target.y - u.y, target.x - u.x);
      const B = u.r;
      // 玩家角色可以讓指向攻擊偏掉（例如觀知命的大凶之兆）
      const dv = this.char.deflect?.(this, u);
      if (dv) { ang += dv; this.say(`${u.name} 的攻擊方向偏掉了（大凶之兆）`); this.emit({ type: "buff", unit: u, text: "方向偏了", color: "#8a1a24" }); }
      u.facing = ang;
      this.say(`${u.name} 準備${label}！`);
      if (u.def.rex || u.def.paw) u.pose = { k: "lunge", t0: performance.now(), ang, hit: 0 };          // 霸王龍：整隻往後仰、再往前撲（畫圖用）
      const t = { shape: "rect", x: u.x + Math.cos(ang) * B * 0.6, y: u.y + Math.sin(ang) * B * 0.6, ang, length: spec.length, width: spec.width, reaction: spec.reaction, lunge: !spec.ranged, shot: !!spec.ranged, words: this.pickWords(u, spec), blood: !!spec.blood };
      const res = await this.telegraph(u, t, { base: spec.base, sound: spec.sound || u.def.sounds?.ram, label: `${u.name} 的${label}`, quiet: target !== this.player, onHit: spec.onHit ? (p) => spec.onHit(this, u, p) : undefined });
      if (t.words && spec.ranged && u.alive && this.phase !== "over") this.wordBullets(u, t.words, ang);      // 午夜郵局的情緒：把那句話的字射出去（使用者 12/29）   // onHit：例如衝撞把人撞飛
      if (u.pose) u.pose.hit = performance.now();
      if (dash && res !== false && u.alive && !this.dead && this.phase !== "over") {
        const A = this.cfg.arena, from = { x: u.x, y: u.y };
        // 衝到終點＝直線位移：碰到掩體停在前面
        let to = this.travel(u, from, { x: t.x + Math.cos(ang) * (spec.length - B), y: t.y + Math.sin(ang) * (spec.length - B) }, "dash");
        if (dist(to.x, to.y, from.x, from.y) < 20) to = null;
        if (to) {
          this.emit({ type: "leap", unit: u, from, to, duration: 0.22 });
          await this.wait(0.22);
          if (u.alive) { u.x = to.x; u.y = to.y; this.emit({ type: "move", unit: u }); }
        }
      }
      return res;
    }
    // 文字彈幕只給少數敵人（使用者 12/29：適合午夜郵局的情緒、事務所的怨恨，不要普及）——名單在 js/data/enemies.js 的 wordFx
    wordFx(u, key = "fx") { return !!u && (R.Data?.get?.("wordFx")?.[key] || []).includes(u.kind); }
    // 把一句話的字一個一個當子彈射出去：ang＝方向（扇形散開）；null＝往四周
    wordBullets(u, w, ang) {
      if (!this.wordFx(u, "bullets")) return;
      const C = Object.assign({ speed: 250, r: 13, dmg: 0.35, max: 6, spread: 0.16 }, R.Data?.get?.("wordFx")?.bullet || {});
      const chars = [...String(w).replace(/[\s，。、！？「」…—,.!?]/g, "")].slice(0, C.max); if (!chars.length) return;
      const base = Math.max(1, Math.round((u.def.shot?.base || u.def.sweep?.base || u.atk || 10) * C.dmg));
      chars.forEach((ch, i) => {
        const a = ang == null ? (i / chars.length) * Math.PI * 2 : ang + (i - (chars.length - 1) / 2) * C.spread;
        setTimeout(() => { if (!u.alive || this.phase === "over") return; this.spawnBullet(u, u.x + Math.cos(a) * u.r, u.y + Math.sin(a) * u.r, a, { speed: C.speed, r: C.r, base, text: ch, color: u.def.color || "#5a3a8a" }); }, ang == null ? 0 : i * 70);
      });
    }
    // 會噴出文字的攻擊（例如午夜郵局的情緒煙霧）：從 spec.words 隨機挑一句，說出來（只有 wordFx 名單裡的敵人才會把字噴出去）
    pickWords(u, spec) {
      if (!spec.words?.length) return null;
      const w = spec.words[Math.floor(Math.random() * spec.words.length)];
      this.say(`${u.name}：「${w}」`);
      return w;
    }
    // 以自己為中心的圓形攻擊（有預告）
    async enemySpin(u, spec, label) {
      this.enemySpend(u, spec.ap);
      this.say(`${u.name} 準備${label}！`);
      if (u.def.rex || u.def.paw) u.pose = { k: "spin", t0: performance.now(), hit: 0 };                   // 霸王龍：蹲低蓄力、再整隻轉一圈
      const w = this.pickWords(u, spec);
      const res = await this.telegraph(u, { shape: "circle", x: u.x, y: u.y, radius: spec.radius, reaction: spec.reaction, follow: u, words: w, blood: !!spec.blood }, { base: spec.base, sound: spec.sound || u.def.sounds?.slam, label: `${u.name} 的${label}`, onHit: spec.onHit ? (p) => spec.onHit(this, u, p) : undefined });
      if (w && u.alive && this.phase !== "over") this.wordBullets(u, w, null);
      if (u.pose) u.pose.hit = performance.now();
      return res;
    }
    // 戰鬥中叫來的敵人：排在行動順序最後面
    summonEnemy(kind, x, y) {
      const e = this.spawnEnemy({ kind, x, y });
      e.initRoll = 1 + Math.floor(Math.random() * this.cfg.initiativeDie);
      if (this.realtime) this.runRealtimeEnemy(e);
      else this.order.push(e);
      this.emit({ type: "move", unit: e });
      return e;
    }

    // 撞擊：顯示紅框 → 等反應時間 → 結算
    async enemyRam(u, target) {
      const r = u.def.ram, B = this.cfg.body;
      this.enemySpend(u, r.ap);
      const ang = Math.atan2(target.y - u.y, target.x - u.x);
      u.facing = ang;
      this.say(`${u.name} 準備撞擊！`);
      await this.telegraph(u, {
        shape: "rect", x: u.x + Math.cos(ang) * B, y: u.y + Math.sin(ang) * B, ang,
        length: r.length, width: r.width, reaction: r.reaction, lunge: true,
      }, { base: r.base, sound: u.def.sounds?.ram, label: `${u.name} 的撞擊` });
    }

    // 壓制：宣告範圍，等到這個敵人下次的回合開始才發動
    declareSlam(u, target) {
      const s = u.def.slam;
      this.enemySpend(u, s.ap);
      u.facing = Math.atan2(target.y - u.y, target.x - u.x);
      this.charges.push({ kind: "slam", owner: u, x: target.x, y: target.y, radius: s.radius, base: s.base });
      u.state.slamPending = true;
      this.say(`${u.name} 開始蓄力「壓制」！下次輪到它時發動`);
      this.emit({ type: "charge" });
    }

    // 壓制落下：史萊姆跳到壓制中心點，落地時結算傷害
    async resolveCharge(c) {
      const u = c.owner;
      if (c.kind !== "slam") return R.AI[u.def.ai].resolveCharge(this, c);   // 其他敵人自己的蓄力招式
      if (!u.alive) { this.charges = this.charges.filter((x) => x !== c); return; }
      this.say(`${u.name} 跳起來壓向目標！`);
      const from = { x: u.x, y: u.y };
      const land = this.landingSpot(u, c.x, c.y, from);
      const leapTime = this.cfg.slamLeapTime;
      this.emit({ type: "leap", unit: u, from, to: land, duration: leapTime });
      await this.wait(leapTime);
      if (this.dead || this.phase === "over") return;
      if (!u.alive) return;         // 跳躍中被打倒（範圍已在倒下時移除）

      this.charges = this.charges.filter((x) => x !== c);
      u.state.slamPending = false;
      u.state.slamCd = u.def.slam.cooldown;
      u.x = land.x; u.y = land.y;
      u.facing = Math.atan2(land.y - from.y, land.x - from.x) || u.facing;
      this.say(`${u.name} 的「壓制」落下！`);
      this.emit({ type: "strike", shape: "circle", owner: u, x: c.x, y: c.y, radius: c.radius, sound: u.def.sounds?.slam });
      const p = this.player;
      if (p.alive && dist(p.x, p.y, c.x, c.y) <= c.radius + this.cfg.body * 0.5) this.damage(u, p, c.base);
      else { this.say("壓制落空了！"); this.emit({ type: "miss", x: c.x, y: c.y }); }
      for (const a of this.allies()) if (dist(a.x, a.y, c.x, c.y) <= c.radius + a.r * 0.5) this.damage(u, a, c.base);
    }

    // 落點優先是中心；被佔住時往史萊姆原本的方向退到最近的空位
    // 跳過去的落點（特定位移）：越得過矮掩體，被高掩體擋住就落在前面
    landingSpot(u, cx, cy, from) {
      const t = this.travel(u, from, { x: cx, y: cy }, "leap");
      return { x: t.x, y: t.y };
    }
    landingSpotOld(u, cx, cy, from) {
      if (!this.blocked(u, cx, cy)) return { x: cx, y: cy };
      const d = dist(cx, cy, from.x, from.y) || 1;
      const ux = (from.x - cx) / d, uy = (from.y - cy) / d;
      for (let step = 4; step <= d; step += 4) {
        const x = cx + ux * step, y = cy + uy * step;
        if (!this.blocked(u, x, y)) return { x, y };
      }
      return { x: from.x, y: from.y };
    }
  }

  R.Battle = Battle;
})();
