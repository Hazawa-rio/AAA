/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/characters/zhimeng.js": "20261231093811" });
// 角色：織夢（卡池角色・操偶師家族的大小姐；使用者 11/30 的設定）
// 中距離／遠程・召喚物。特色：生命低、攻擊高，但傷害要靠人偶站的位置，很難打滿。動畫特效：人偶的舞步（西洋戲劇、歌劇）
// 被動「偶來幫忙」：開戰時自動召喚三隻人偶。織夢受到超過當前生命 25% 的傷害時，最近的人偶自動衝過來替她擋下這一下（保鑣→管家→女僕）；場上還有人偶時，織夢的生命最低只會到 1
// 人偶：織夢的回合裡隨時可以移動（各 3 次；使用者 12/29 拿掉人偶先行）。「靈魂磨損」：跳一次舞疊一層（普攻 +1、小技能 +2、大招 +3），每層受到的傷害 +6%；沒跳舞就退 2 層（使用者 11/30）
// 三隻人偶（使用者 11/30）：保鑣＝坦克（手套，生命高、傷害低）、管家＝平均（西洋劍）、女僕＝脆皮高傷（菜刀）；各有自己的舞步、配飾和技能的攻擊方式
// 普攻「一同共舞」：點一隻人偶使用——人偶照離織夢的距離由近到遠依序旋轉（腳下出現黑紫相間的舞台、飄散花瓣），越遠轉的範圍越大
//      轉完之後追擊（使用者 12/3）：這回合第幾個移動的人偶就追擊幾下（保鑣揮拳、管家突刺、女僕連砍），轉到好幾個敵人時打血最多的
//      沒有人偶時：「甩動絲線」，前方扇形甩出絲線
// Q「優雅躍動」：所有人偶朝同一個方向跳躍，跳躍的軌跡和落地點造成傷害
// E「重回舞台」：把人偶拉回自己身邊旋轉；人偶原本離得越遠，轉得越久、傷害越高
// W「真夢劇團」（使用者 12/3 改；12/25 簡化）：要三隻人偶才能開。舞台＝三隻人偶的中心點、範圍固定 → 保鑣、管家、女僕依序跳（每隻打一次整個圓＋圓心）→ 女僕落幕的致命一刀
//      不滿三隻＝「重新開幕」：2 行動點，下次輪到織夢時補齊人偶
//   強化（命路）：舞台焦點（開幕的旋轉把範圍內的敵人往圓心擊退）／台上的主角（織夢自己也在舞台裡時，W 的傷害 30% 轉成魔力）
// 命路：喜劇（磨損加大，人偶離自己越遠傷害越高）／悲劇（人偶撐得更久、傷害比較低，但更能保護自己）
// 樣子（使用者的設計圖）：織夢＝深藍紫色邊框的方塊（左下角一顆深紫色的圓點）；人偶＝木頭關節人偶（菱形的頭、倒三角形的胸口、一節一節的手腳），頭上有絲線吊著
//   一同共舞的舞台＝黑紫相間的圓（八片扇形），周圍繞著紫色的絲線
// 數值都是暫定；個性台詞之後由使用者提供；音效暫用現有的
(function () {
  const R = window.RPG;
  R.CHARACTERS = R.CHARACTERS || {};
  const err = (m) => { throw new R.ActionError(m); };
  const DEG = Math.PI / 180;
  const upg = (u) => u.upg || {};
  const has = (u, id) => R.upHas(upg(u), id);
  const now = () => performance.now();
  const dirOf = (u, arg) => {
    const t = arg.target ? arg.target : arg;
    if (!t || !Number.isFinite(t.x)) err("請點選方向");
    const L = Math.hypot(t.x - u.x, t.y - u.y);
    if (L < 1) err("請點選方向");
    return { dx: (t.x - u.x) / L, dy: (t.y - u.y) / L, ang: Math.atan2(t.y - u.y, t.x - u.x), len: L };
  };
  // 提琴聲（使用者 11/30 提供）：impulse＝一同共舞、甩動絲線；glissando＝優雅躍動、重回舞台、重新開幕；scary violin（剪成 4 秒）＝真夢劇團
  const SND = { impulse: "sounds/zhimeng-impulse.mp3", gliss: "sounds/zhimeng-glissando.mp3", ult: "sounds/zhimeng-violin-ult.mp3" };
  const COL = "#1e0b5a", PURP = "#9a4aa0", PURP_D = "#6a1e5a", WOOD = "#efe0a8", WOOD_E = "#c07a4a", STRING = "rgba(190,180,230,.75)";
  const DOLL = { ap: 3, r: 18 };
  // 三隻人偶（使用者 11/30）：hp＝織夢最大生命的比例；mult＝傷害倍率；guard＝替織夢擋刀的順序（小的先）
  //   每個技能的攻擊方式：dance／leap／recall 裡的倍率和效果
  const ROLES = [
    { key: "guard", name: "人偶・保鑣", hp: 0.4, mult: 0.7, guard: 0, weapon: "gloves", style: "拳",
      dance: { r: 1, push: 40 }, leap: { trail: 0.6, land: 1, landR: 1.3, push: 50 }, recall: { pull: 1, spin: 1, push: 30 } },
    { key: "butler", name: "人偶・管家", hp: 0.25, mult: 1.0, guard: 1, weapon: "rapier", style: "劍",
      dance: { r: 1 }, leap: { trail: 1.5, land: 0.8, landR: 1 }, recall: { pull: 1.8, spin: 1 } },
    { key: "maid", name: "人偶・女僕", hp: 0.15, mult: 1.4, guard: 2, weapon: "knife", style: "刀",
      dance: { r: 0.8, hits: 2 }, leap: { trail: 0.8, land: 1.3, landR: 0.75 }, recall: { pull: 0.8, spin: 1.35 } },
  ];
  const SOUL = { per: 0.06, max: 10, heal: 2 };            // 靈魂磨損：每層 +6% 受到的傷害、最多 10 層、沒跳舞退 2 層
  const role = (f) => f.role || ROLES[1];
  const dolls = (u) => (u.state.dolls || []).filter((f) => f.alive);
  // 刻印「24K黃金元帥紀念像」（使用者 12/29）：進入戰鬥時隨機一隻人偶變成黃金人偶（照人偶的編號記住，重新開幕補回來的同一隻還是黃金的）
  const isGold = (u, f) => { if (!R.markHas(u, "lsGoldStatue")) return false; if (u.state.goldIdx == null) u.state.goldIdx = Math.floor(Math.random() * 3); return f.idx === u.state.goldIdx; };
  const inR = (e, x, y, r) => R.dist(e.x, e.y, x, y) <= r + e.r;

  const C = window.RPG.Data.merge("char.zhimeng", {
    color: COL,
    labels: {},
    style: {},
    stats: {}, // 暫定：生命低、攻擊高
    growth: {},
    field: {
      // 探索技能：放出一隻人偶往前走，附近的魔物會跟著人偶的舞步走一段距離（借用蒼幽的探路小魚）
      q: { sound: SND.impulse },
    },
    hud: {},

    passive: {
      status(b, u) {
        const ds = dolls(u);
        if (!ds.length) return { text: u.state.reopen ? "人偶製作中（下次輪到織夢時出場）" : "沒有人偶", on: false };
        return { text: `${ds.length} 隻人偶在台上`, on: true };
      },
    },

    upgrades: {
      w: {},
    },


    // ===== 命路的小技能特化（使用者 11/30：Lv 10、Lv 30 強化小技能，配合那條路的玩法）=====
    //   喜劇（加大磨損，人偶離自己遠遠的造成更大的傷害）：Lv 10 Q「狂想躍動」、Lv 30 E「盛大安可」
    //   悲劇（人偶維持得更久，傷害較低但強化自保）：Lv 10 E「歸巢的人偶」、Lv 30 Q「守夜的舞步」
    // 離織夢越遠傷害越高：每 100 距離 +per，最多 +max
    farMult(u, p, per, max) { return 1 + Math.min(max, (R.dist(p.x, p.y, u.x, u.y) / 100) * per); },

    // ===== 人偶 =====
    spawnDoll(b, u, x, y, i) {
      const probe = { r: DOLL.r };
      let spot = null;
      for (let k = 0; k < 30 && !spot; k++) { const a = k * 2.4, d = k ? 16 + k * 7 : 0, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d; if (!b.blocked(probe, px, py) && !b.onObstacle(probe, px, py)) spot = { x: px, y: py }; }
      if (!spot) return null;
      const ro = ROLES[i % 3];
      // 靈魂磨損：每層讓人偶受到的傷害變高（def.incomingMult）
      const f = b.spawnSpecial("player", "zmDoll", { name: ro.name, hp: 1, atk: 0, df: 0, spd: 0, ap: 0, r: DOLL.r, incomingMult: (bb, d) => 1 + SOUL.per * (d.soul || 0), incomingNote: (k) => (k > 1 ? "（靈魂磨損）" : "") }, spot.x, spot.y,
        { summon: true, ctrl: true, noTurn: true, owner: u, role: ro, soul: 0, danced: false, face: u.facing ?? -Math.PI / 2, born: Math.random() * 1000, idx: i % 3 });
      f.maxHp = f.hp = Math.max(4, Math.round(u.maxHp * ro.hp)); f.df = u.df; f.r = DOLL.r; f.maxAp = DOLL.ap; f.ap = DOLL.ap; f.spd = u.spd;
      (u.state.dolls = dolls(u)).push(f);
      return f;
    },
    // 重新開幕：補齊缺的人偶（場上還在的人偶留著）
    fillDolls(b, u) {
      const have = new Set(dolls(u).map((f) => f.idx)), a = u.facing ?? -Math.PI / 2;
      [a - 2.1, a, a + 2.1].forEach((ang, i) => { if (have.has(i)) return; const f = this.spawnDoll(b, u, u.x + Math.cos(ang) * 70, u.y + Math.sin(ang) * 70, i); if (f) b.emit({ type: "summon", unit: f }); });
    },
    summonThree(b, u) {
      const a = u.facing ?? -Math.PI / 2;
      [a - 2.1, a, a + 2.1].forEach((ang, i) => { const f = this.spawnDoll(b, u, u.x + Math.cos(ang) * 70, u.y + Math.sin(ang) * 70, i); if (f) b.emit({ type: "summon", unit: f }); });
    },
    // 靈魂磨損：跳了舞的人偶疊 n 層（最多 10 層）；這一輪有跳舞＝下次輪到織夢時不會恢復
    wear(b, u, list, n) {
      for (const f of list) {
        if (!f.alive) continue;
        f.danced = true;
        if (n <= 0) continue;
        const was = f.soul || 0;
        f.soul = Math.min(SOUL.max, was + n);
        if (f.soul > was) b.emit({ type: "buff", unit: f, text: `靈魂磨損 ${f.soul}`, color: PURP_D });
      }
    },
    // 人偶的傷害倍率（角色 × 這個技能的攻擊方式）
    roleMult(f, k) { return role(f).mult * (k ?? 1); },
    // 保鑣的拳：把敵人往外推
    push(b, e, fx, fy, L) {
      if (!e.alive || e.def.boss || e.def.bigBar || !L) return;
      const d = R.dist(e.x, e.y, fx, fy) || 1, to = b.travel(e, e, { x: e.x + ((e.x - fx) / d) * L, y: e.y + ((e.y - fy) / d) * L }, "dash");
      if (!b.blocked(e, to.x, to.y)) { e.x = to.x; e.y = to.y; b.emit({ type: "knockback", unit: e }); }
    },
    onSummonDeath(b, f) {
      if (f.kind !== "zmDoll") return;
      const u = b.player;
      u.state.dolls = dolls(u);
      u.state.dollsBroke = (u.state.dollsBroke || 0) + 1;      // 這場被打壞幾次（台詞會變）
      if (u.alive && u.state.dollsBroke <= 3) b.bark(u, "dollBreak" + u.state.dollsBroke, 0.4);
      b.emit({ type: "zmBow", x: f.x, y: f.y, role: role(f).key });
      b.say(dolls(u).length ? "人偶不滿三隻了——真夢劇團要三隻人偶才能開（用「重新開幕」補齊）" : "舞台上沒有人偶了——用「重新開幕」重新製作");
    },
    init(b, u) {
      u.state.dolls = [];
      u.state.reopen = false;
      this.summonThree(b, u);
      b.say(`${u.name}「偶來幫忙」：三隻人偶登上了舞台`);
      const gd = dolls(u).find((f) => isGold(u, f)); if (gd) b.say(`24K黃金元帥紀念像：${gd.name}變成了黃金人偶（黃金舞台、砲彈追擊）`);
    },
    // 輪到織夢：人偶的行動點補滿；重新開幕的人偶出場
    onTurnStart(b, unit) {
      if (unit !== b.player) return;
      const u = unit;
      if (u.state.reopen) {
        u.state.reopen = false;
        this.fillDolls(b, u);
        b.say("重新開幕——人偶補齊了，三隻人偶都在舞台上");
        b.emit({ type: "sfx", sound: SND.gliss });
      }
      u.state.moveSeq = 0;
      for (const f of dolls(u)) {
        f.ap = f.maxAp + (R.markHas(b.player, "igPuppetString") ? R.Engravings.num("igPuppetString", "ap", 1) : 0); f.mv = b.cfg.moveBar; f.moveOrder = 0;      // 刻印「操偶師的提線」：人偶多移動 1 次          // 這回合第幾個移動的（一同共舞的追擊次數）
        // 靈魂磨損會回復：上一輪沒跳舞的人偶退 2 層
        if (!f.danced && f.soul > 0) { f.soul = Math.max(0, f.soul - SOUL.heal); b.emit({ type: "buff", unit: f, text: f.soul ? `靈魂磨損 ${f.soul}` : "靈魂平靜了", color: "#8a7ab8" }); }
        f.danced = false;
      }
      // 使用者 12/29：不再「人偶先行」——織夢的回合裡人偶隨時可以移動（各 3 次），和織夢自己的行動穿插；織夢的行動點用完、回合結束，人偶也就不能再動
    },
    onSummonMove(b, f) {
      const u = b.player;
      if (f.kind === "zmDoll" && !f.moveOrder) f.moveOrder = u.state.moveSeq = (u.state.moveSeq || 0) + 1;      // 第幾個移動的（一同共舞的追擊次數）
    },
    // 偶來幫忙：超過當前生命 25% 的傷害，最近的人偶一定衝過來替織夢擋（使用者 12/29；沒打死就能一直擋）
    absorb(b, u, amount, src) {
      const ds = dolls(u);
      u.state.zmCover = ds.length > 0;          // 這一下打過來的時候場上有人偶：就算人偶替她擋到碎掉，她也最低剩 1
      if (!ds.length || amount <= u.hp * this.passive.guardAt) return amount;      // 使用者 12/29：改成「當前生命」的 25%
      // 使用者 12/29：強制——最近的人偶一定替她擋（不管距離、不分保鑣管家女僕的順序）
      const f = ds.slice().sort((a, c) => R.dist(a.x, a.y, u.x, u.y) - R.dist(c.x, c.y, u.x, u.y))[0];
      if (!f) return amount;
      // 衝到織夢和攻擊來的方向之間
      const from = { x: f.x, y: f.y }, ang = src && src !== u ? Math.atan2(src.y - u.y, src.x - u.x) : (u.facing ?? 0);
      const spot = { x: u.x + Math.cos(ang) * (u.r + f.r + 6), y: u.y + Math.sin(ang) * (u.r + f.r + 6) };
      if (!b.blocked(f, spot.x, spot.y) && !b.onObstacle(f, spot.x, spot.y)) { f.x = spot.x; f.y = spot.y; }
      f.guardUntil = now() + 700;
      b.emit({ type: "leap", unit: f, from, to: { x: f.x, y: f.y }, duration: 0.18, height: 8 });
      b.emit({ type: "zmGuard", x: f.x, y: f.y, ang, role: role(f).key });
      let n = Math.max(1, Math.round(amount * (1 + SOUL.per * (f.soul || 0))));
      if (f.shield > 0) { const ab = Math.min(f.shield, n); f.shield -= ab; n -= ab; b.emit({ type: "shieldHit", unit: f, amount: ab, broke: !f.shield }); }
      f.hp = Math.max(0, f.hp - n);
      b.emit({ type: "damage", unit: f, amount: n, text: `替織夢擋下 ${n}` });
      b.say(`${f.name} 衝到 ${u.name} 面前，替她擋下了這一擊（${n}）`);
      if (f.hp <= 0) b.onDeath(f);
      R.Engravings?.fire(b, u, "dollGuard", { doll: f, src });      // 刻印（付喪神）
      return 0;
    },
    onLethal(b, u) {
      if (u.hp <= 0 && (dolls(u).length || u.state.zmCover)) { u.hp = 1; b.say(`絲線拉住了 ${u.name}——人偶還在場上，她倒不下去`); b.emit({ type: "buff", unit: u, text: "絲線撐住", color: PURP }); }
    },

    // ===== 傷害的小工具（hitDelay：傷害數字照舞步的時間錯開出現）=====
    //   使用者 12/27：人偶技能的傷害要有成長曲線（攻擊力高才不會白費）——每一下＝基礎 ×（c0＋攻擊力×c1），攻擊力只算這一次（damageOnce）
    //   Lv1（攻擊 20）和原本差不多、Lv60（攻擊 85）大約原本的 2 倍；數值在 js/data/characters.js 的 zhimeng.dollGrow
    hit(b, u, e, base, mult, note, delay) {
      b.hitDelay = delay || 0;
      const G = this.dollGrow || { c0: 0.306, c1: 0.0392 };
      const n = b.damageOnce(u, e, base * (G.c0 + u.atk * G.c1), mult, note);
      b.hitDelay = 0;
      return n;
    },

    skills: {
      // ---------- 普攻 一同共舞／甩動絲線 ----------
      dance: {
           sound: SND.impulse,
        radius(u, f) { const r = Math.max(this.rMin, Math.min(this.rMax, this.rMin + R.dist(f.x, f.y, u.x, u.y) * this.rPer)); return isGold(u, f) ? r * R.Engravings.num("lsGoldStatue", "rangeMul", 1.3) : r; },
        order(u) { return dolls(u).slice().sort((a, c) => R.dist(a.x, a.y, u.x, u.y) - R.dist(c.x, c.y, u.x, u.y)); },
        status(b, u) {
          if (dolls(u).length) return { ready: true, cost: this.ap, label: this.name, note: "點人偶", aim: { type: "point", range: 4000 } };
          return { ready: true, cost: this.ap, label: "甩動絲線", aim: { type: "enemy", range: this.whipRange, free: true, sector: { radius: this.whipRange, half: this.whipHalf * DEG } } };
        },
        predict(b, u, arg) {
          if (dolls(u).length) return b.targetsFor(u).filter((e) => e.alive && dolls(u).some((f) => inR(e, f.x, f.y, this.radius(u, f))));
          const sec = { x: u.x, y: u.y, ang: dirOf(u, arg).ang, half: this.whipHalf * DEG, radius: this.whipRange };
          return b.targetsFor(u).filter((e) => R.geo.inSector(e.x, e.y, sec, e.r));
        },
        preview(b, u, arg) {
          if (dolls(u).length) return { shapes: dolls(u).map((f) => ({ shape: "circle", x: f.x, y: f.y, radius: this.radius(u, f), color: PURP })), hits: this.predict(b, u, arg) };
          return { shapes: [{ shape: "sector", x: u.x, y: u.y, ang: dirOf(u, arg).ang, half: this.whipHalf * DEG, radius: this.whipRange }], hits: this.predict(b, u, arg) };
        },
        use(b, u, arg) {
          const ds = this.order(u);
          if (!ds.length) return this.whip(b, u, arg);
          // 點的地方要是一隻人偶（在一般模式下點敵人也可以：人偶照樣跳）
          if (!arg.target && Number.isFinite(arg.x) && !ds.some((f) => R.dist(f.x, f.y, arg.x, arg.y) <= f.r + 26)) err("請點選一隻人偶");
          b.say(`${u.name}「一同共舞」——人偶由近到遠依序旋轉`);
          b.bark(u, "dance");
          b.emit({ type: "sfx", sound: this.sound });
          const t0 = now();
          let end = (ds.length - 1) * this.step + 0.8;
          ds.forEach((f, i) => {
            // 每隻的舞步不同：保鑣出拳把敵人推開、管家劍尖畫圓、女僕範圍小但連砍兩刀
            const ro = role(f), st = ro.dance, r = this.radius(u, f) * st.r, delay = i * this.step, hits = st.hits || 1;
            f.danceFrom = t0 + delay * 1000; f.danceUntil = t0 + (delay + 0.75) * 1000;
            b.emit({ type: "zmSpin", x: f.x, y: f.y, r, delay, idx: f.idx, role: ro.key, stage: true, gold: isGold(u, f) });
            // 使用者 12/29：怪物 AI 的優化（不特別顯示）——人偶停在原地「連續」跳舞，敵人會察覺而閃開——同一個位置第 2 次起每次 +stillDodge（最多 stillCap）；人偶移動過（自己走、跳躍、拉回、衝過去擋…）就重算
            const same = f.lastDance && Math.hypot(f.x - f.lastDance.x, f.y - f.lastDance.y) < 3;
            f.still = same ? (f.still || 1) + 1 : 1; f.lastDance = { x: f.x, y: f.y };
            const dodge = Math.min(this.stillCap ?? 0.6, (f.still - 1) * (this.stillDodge ?? 0.2));
            let missed = 0;
            const swing = (e, base, note, at) => { if (dodge > 0 && Math.random() < dodge) { missed++; b.emit({ type: "miss", x: e.x, y: e.y, delay: at }); return 0; } return C.hit(b, u, e, base, C.roleMult(f), note, at); };
            const hit = [];
            for (const e of b.targetsFor(u)) if (e.alive && inR(e, f.x, f.y, r)) {
              hit.push(e);
              for (let h = 0; h < hits; h++) if (e.alive) swing(e, this.base / hits, `（${f.name}的${ro.style}）`, delay + 0.35 + h * 0.18);
              if (st.push) C.push(b, e, f.x, f.y, st.push);
            }
            // 追擊（使用者 12/3）：這回合第幾個移動的＝追擊幾下；轉到好幾個敵人時打血最多的
            const n = f.moveOrder || 0, tg = hit.filter((e) => e.alive).sort((a, c) => c.hp - a.hp)[0];
            if (n > 0 && tg) {
              const d0 = delay + 0.8;
              b.emit({ type: "zmFollow", x: f.x, y: f.y, tx: tg.x, ty: tg.y, role: ro.key, idx: f.idx, n, delay: d0 });
              b.mergeLog(`${f.name}的追擊`, () => { for (let h = 0; h < n; h++) if (tg.alive) swing(tg, this.followBase, `（${f.name}的追擊 ${h + 1}）`, d0 + 0.12 + h * FOLLOW_GAP); });      // 戰鬥紀錄合成一行（使用者 12/29）
              f.danceUntil = t0 + (d0 + 0.3 + n * FOLLOW_GAP) * 1000;
              end = Math.max(end, d0 + 0.3 + n * FOLLOW_GAP);
            }
            // 黃金人偶：身上的砲管朝轉到的敵人（血最多的；沒轉到就朝最近的敵人）追擊砲彈
            if (isGold(u, f)) {
              const near = b.targetsFor(u).filter((e) => e.alive && R.dist(e.x, e.y, f.x, f.y) <= R.Engravings.num("lsGoldStatue", "shellRange", 560)).sort((a, c) => R.dist(a.x, a.y, f.x, f.y) - R.dist(c.x, c.y, f.x, f.y))[0];
              const st0 = tg || near, n0 = R.Engravings.num("lsGoldStatue", "shells", 2);
              if (st0) {
                const d1 = delay + 0.7;
                for (let h = 0; h < n0; h++) b.emit({ type: "lsGoldShell", x: f.x, y: f.y - 14, tx: st0.x, ty: st0.y, delay: d1 + h * 0.16 });
                b.mergeLog(`${f.name}的砲彈追擊`, () => { for (let h = 0; h < n0; h++) { if (!st0.alive) break; const o = b.hitDelay; b.hitDelay = d1 + h * 0.16 + 0.35; try { R.Engravings.hit(b, u, "lsGoldStatue", st0); } finally { b.hitDelay = o; } } });
                end = Math.max(end, d1 + n0 * 0.16 + 0.4);
              }
            }
          });
          b.lockUntil = Math.max(b.lockUntil || 0, t0 + end * 1000);     // 舞步（和追擊）跳完才換人
          C.wear(b, u, ds, 1);
        },
        whip(b, u, arg) {
          const d = dirOf(u, arg);
          u.facing = d.ang;
          b.say(`${u.name}「甩動絲線」`);
          b.bark(u, "whip");
          b.emit({ type: "sfx", sound: SND.impulse });
          b.emit({ type: "zmWhip", x: u.x, y: u.y, ang: d.ang, r: this.whipRange, half: this.whipHalf * DEG });
          const sec = { x: u.x, y: u.y, ang: d.ang, half: this.whipHalf * DEG, radius: this.whipRange };
          let n = 0;
          for (const e of b.targetsFor(u)) if (e.alive && R.geo.inSector(e.x, e.y, sec, e.r) && b.seen(u, e, "line")) { C.hit(b, u, e, this.whipBase, 1, "（絲線）", 0.2); n++; }
          if (!n) b.say("絲線甩了個空");
        },
      },

      // ---------- Q 優雅躍動 ----------
      leap: {
           sound: SND.gliss,
        rhapsody: {}, // 喜劇 Lv 10「狂想躍動」
        vigil: {}, // 悲劇 Lv 30「守夜的舞步」
        jump(u) { return has(u, "zm_rhapsody") ? this.rhapsody.dist : this.dist; },
        // 狂想躍動：落點離織夢越遠，這隻人偶的傷害越高
        mult(u, f) { return has(u, "zm_rhapsody") ? C.farMult(u, f, this.rhapsody.per, this.rhapsody.max) : 1; },
        status(b, u) {
          const cd = u.cd.leap || 0;
          if (!dolls(u).length) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, reason: "沒有人偶" };
          if (cd > 0) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `CD ${cd}`, reason: `冷卻中（還要 ${cd} 回合）` };
          if (u.mp < this.mp) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, reason: "魔力不足" };
          return { ready: true, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, aim: { type: "direction" } };
        },
        // 每隻人偶的落點（跳躍：越過矮的掩體，撞到高的停在前面）
        paths(b, u, arg) {
          const d = dirOf(u, arg);
          const L = this.jump(u);
          return dolls(u).map((f) => { const want = { x: f.x + d.dx * L, y: f.y + d.dy * L }, to = b.travel(f, f, want, "leap"); return { f, x1: f.x, y1: f.y, x2: to.x, y2: to.y }; });
        },
        predict(b, u, arg) { const ps = this.paths(b, u, arg); return b.targetsFor(u).filter((e) => e.alive && ps.some((p) => R.geo.pointSeg(e.x, e.y, p.x1, p.y1, p.x2, p.y2) <= this.trailWidth / 2 + e.r || inR(e, p.x2, p.y2, this.landR * role(p.f).leap.landR))); },
        preview(b, u, arg) {
          const ps = this.paths(b, u, arg);
          return { shapes: ps.flatMap((p) => [{ shape: "line", x1: p.x1, y1: p.y1, x2: p.x2, y2: p.y2, width: this.trailWidth }, { shape: "circle", x: p.x2, y: p.y2, radius: this.landR * role(p.f).leap.landR }]), hits: this.predict(b, u, arg) };
        },
        use(b, u, arg) {
          const ps = this.paths(b, u, arg);
          b.setCooldown(u, "leap", this.cooldown);
          b.say(`${u.name}「優雅躍動」——人偶一起躍起`);
          b.bark(u, "leap");
          b.emit({ type: "sfx", sound: this.sound });
          const done = new Map(), landed = new Set();      // 同一個敵人：軌跡只算一次、落地只算一次（每隻人偶）
          for (const p of ps) {
            const f = p.f, from = { x: f.x, y: f.y };
            f.face = Math.atan2(p.y2 - p.y1, p.x2 - p.x1);
            f.leapUntil = now() + 560;
            if (R.dist(p.x2, p.y2, from.x, from.y) > 4 && !b.blocked(f, p.x2, p.y2)) { f.x = p.x2; f.y = p.y2; }
            b.emit({ type: "leap", unit: f, from, to: { x: f.x, y: f.y }, duration: 0.5, height: 60 });
            const st = role(f).leap, landR = this.landR * st.landR;
            b.emit({ type: "zmLand", x: f.x, y: f.y, r: landR, delay: 0.5, role: role(f).key });
            b.emit({ type: "zmTrail", x1: from.x, y1: from.y, x2: f.x, y2: f.y, h: 60, dur: 0.5, seed: f.idx || 0 });      // 跳躍的軌跡留下一串花瓣
            for (const e of b.targetsFor(u)) {
              if (!e.alive) continue;
              const key = e.id + ":" + f.id;
              const m = this.mult(u, f);
              if (R.geo.pointSeg(e.x, e.y, p.x1, p.y1, f.x, f.y) <= this.trailWidth / 2 + e.r && !done.has(key + "t")) { done.set(key + "t", 1); C.hit(b, u, e, this.trailBase, m * C.roleMult(f, st.trail), `（${f.name}躍過）`, 0.3); }
              if (e.alive && inR(e, f.x, f.y, landR) && !done.has(key + "l")) {
                done.set(key + "l", 1); C.hit(b, u, e, this.landBase, m * C.roleMult(f, st.land), `（${f.name}落地）`, 0.55);
                if (st.push) C.push(b, e, f.x, f.y, st.push);
                // 守夜的舞步：落地踩到的敵人麻痺（減速）
                if (has(u, "zm_vigil") && e.alive) { e.state.slowUntil = b.round + 1; e.state.slowMult = this.vigil.slow; landed.add(e); b.emit({ type: "buff", unit: e, text: "麻痺", color: PURP_D }); }
              }
            }
          }
          // 守夜的舞步：每踩到一個敵人，每隻人偶回復 10% 生命（最多算 3 個）
          if (has(u, "zm_vigil") && landed.size) for (const f of dolls(u)) if (f.hp < f.maxHp) b.heal(f, Math.max(1, Math.round(f.maxHp * this.vigil.heal * Math.min(this.vigil.healMax, landed.size))), "（守夜的舞步）");
          C.wear(b, u, ps.map((p) => p.f), has(u, "zm_rhapsody") ? this.rhapsody.wear : has(u, "zm_vigil") ? this.vigil.wear : 2);
        },
      },

      // ---------- E 重回舞台 ----------
      recall: {
           sound: SND.gliss,
        encore: {}, // 喜劇 Lv 30「盛大安可」
        homing: {}, // 悲劇 Lv 10「歸巢的人偶」
        spins(u, f) { const en = has(u, "zm_encore"), per = en ? this.encore.per : this.per, mx = en ? this.encore.maxSpins : this.maxSpins; return Math.max(1, Math.min(mx, 1 + Math.floor(R.dist(f.x, f.y, u.x, u.y) / per))); },
        // 盛大安可：原本離得越遠，每一圈的傷害越高
        mult(u, from) { return has(u, "zm_encore") ? C.farMult(u, from, this.encore.dmgPer, this.encore.dmgMax) : 1; },
        spots(b, u) {
          const ds = dolls(u), a0 = u.facing ?? 0;
          return ds.map((f, i) => { const a = a0 + Math.PI / 2 + (i / Math.max(1, ds.length)) * Math.PI * 2; return { f, x: u.x + Math.cos(a) * this.ring, y: u.y + Math.sin(a) * this.ring, spins: this.spins(u, f) }; });
        },
        status(b, u) {
          const cd = u.cd.recall || 0;
          if (!dolls(u).length) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, reason: "沒有人偶" };
          if (cd > 0) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `CD ${cd}`, reason: `冷卻中（還要 ${cd} 回合）` };
          if (u.mp < this.mp) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, reason: "魔力不足" };
          return { ready: true, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, aim: { type: "none" } };
        },
        predict(b, u) { const sp = this.spots(b, u); return b.targetsFor(u).filter((e) => e.alive && (inR(e, u.x, u.y, this.ring + this.spinR) || sp.some((s) => R.geo.pointSeg(e.x, e.y, s.f.x, s.f.y, s.x, s.y) <= this.pullWidth / 2 + e.r))); },
        preview(b, u) {
          const sp = this.spots(b, u);
          return { shapes: [...sp.map((s) => ({ shape: "line", x1: s.f.x, y1: s.f.y, x2: s.x, y2: s.y, width: this.pullWidth })), { shape: "circle", x: u.x, y: u.y, radius: this.ring + this.spinR, color: PURP }], hits: this.predict(b, u) };
        },
        use(b, u) {
          const sp = this.spots(b, u);
          b.setCooldown(u, "recall", this.cooldown);
          b.say(`${u.name}「重回舞台」——絲線把人偶拉了回來`);
          b.bark(u, (u.state.dollsBroke || 0) >= 3 ? "recall3" : "recall");
          b.emit({ type: "sfx", sound: this.sound });
          b.emit({ type: "zmPull", unit: u, list: sp.map((s) => ({ x1: s.f.x, y1: s.f.y, x2: s.x, y2: s.y })) });
          for (const s of sp) {
            const f = s.f, from = { x: f.x, y: f.y }, st = role(f).recall;
            const to = b.travel(f, from, { x: s.x, y: s.y }, "dash");
            for (const e of b.targetsFor(u)) if (e.alive && R.geo.pointSeg(e.x, e.y, from.x, from.y, to.x, to.y) <= this.pullWidth / 2 + e.r) C.hit(b, u, e, this.pullBase, this.mult(u, from) * C.roleMult(f, st.pull), `（${f.name}被拉回來）`, 0.25);
            if (!b.blocked(f, to.x, to.y)) { f.x = to.x; f.y = to.y; }
            b.emit({ type: "leap", unit: f, from, to: { x: f.x, y: f.y }, duration: 0.35, height: 10 });
            f.pullUntil = now() + 400; f.danceFrom = now() + 400; f.danceUntil = now() + (0.4 + s.spins * 0.35) * 1000;
            b.emit({ type: "zmSpin", x: f.x, y: f.y, r: this.spinR, delay: 0.4, idx: f.idx, role: role(f).key, turns: s.spins, dur: s.spins * 0.35 });
            for (let k = 0; k < s.spins; k++) for (const e of b.targetsFor(u)) if (e.alive && inR(e, f.x, f.y, this.spinR)) { C.hit(b, u, e, this.base, this.mult(u, from) * C.roleMult(f, st.spin), `（${f.name}旋轉第 ${k + 1} 圈）`, 0.5 + k * 0.35); if (k === 0 && st.push) C.push(b, e, f.x, f.y, st.push); }
            // 歸巢的人偶（悲劇 Lv 10）：回到身邊的人偶修好 30%、得到護盾、退 3 層靈魂磨損
            if (has(u, "zm_homing") && f.alive) {
              if (f.hp < f.maxHp) b.heal(f, Math.max(1, Math.round(f.maxHp * this.homing.heal)), "（歸巢）");
              const sh = Math.round(f.maxHp * this.homing.shield); f.shield = (f.shield || 0) + sh;
              f.soul = Math.max(0, (f.soul || 0) - this.homing.soul);
              b.emit({ type: "buff", unit: f, text: `護盾 +${sh}`, color: "#2f8fd6" });
            }
          }
          b.say(`轉了 ${sp.map((s) => s.spins).join("／")} 圈`);
          b.lockUntil = Math.max(b.lockUntil || 0, now() + (0.5 + Math.max(...sp.map((s) => s.spins)) * 0.35 + 0.2) * 1000);
          C.wear(b, u, sp.map((s) => s.f), has(u, "zm_homing") ? 0 : has(u, "zm_encore") ? this.encore.wear : 2);      // 歸巢的人偶：不會累積靈魂磨損
        },
      },

      // ---------- W 真夢劇團／重新開幕 ----------
      troupe: {
            sound: SND.ult,
        // 舞台（使用者 12/25 簡化）：人偶的站位只決定舞台的位置——圓心＝三隻人偶的中心點，範圍固定（stageR）
        circle(u) {
          const ds = dolls(u);
          if (!ds.length) return null;
          const x = ds.reduce((a, f) => a + f.x, 0) / ds.length, y = ds.reduce((a, f) => a + f.y, 0) / ds.length;
          return { x, y, r: this.stageR };
        },
        status(b, u) {
          if (dolls(u).length < 3) {
            if (u.state.reopen) return { ready: false, cost: this.reopenAp, label: "重新開幕", note: "製作中", reason: "人偶製作中：下次輪到織夢時出場" };
            return { ready: true, cost: this.reopenAp, label: "重新開幕", note: "補齊人偶", aim: { type: "none" } };
          }
          if (u.charge < this.charge) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `${u.charge}/${this.charge}`, reason: `還要 ${this.charge - u.charge} 回合才能使用` };
          if (u.mp < this.mp) return { ready: false, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, reason: "魔力不足" };
          return { ready: true, cost: this.ap, mp: this.mp, label: this.name, note: `${this.mp} MP`, aim: { type: "none" } };
        },
        predict(b, u) { if (dolls(u).length < 3) return []; const c = this.circle(u); return b.targetsFor(u).filter((e) => e.alive && inR(e, c.x, c.y, c.r)); },
        preview(b, u) {
          if (dolls(u).length < 3) return { shapes: [{ shape: "circle", x: u.x, y: u.y, radius: 70, color: PURP }], hits: [] };
          const c = this.circle(u);
          return { shapes: [{ shape: "circle", x: c.x, y: c.y, radius: c.r, color: PURP }, { shape: "circle", x: c.x, y: c.y, radius: this.coreR }], hits: this.predict(b, u) };
        },
        areaCenter(b, u) { const c = dolls(u).length >= 3 && this.circle(u); return c ? { x: c.x, y: c.y } : { x: u.x, y: u.y }; },
        use(b, u) {
          const ds = dolls(u);
          if (ds.length < 3) {
            // 重新開幕：不用充能，不會清掉充能；下次輪到織夢時補齊人偶
            u.state.reopen = true;
            b.say(`${u.name}「重新開幕」——開始製作人偶（下次輪到織夢時，補齊三隻人偶）`);
            b.bark(u, "reopen");
            b.emit({ type: "sfx", sound: SND.gliss });
            b.emit({ type: "zmCurtain", x: u.x, y: u.y, reopen: true });
            return;
          }
          const c = this.circle(u), lead = has(u, "leadrole") && R.dist(u.x, u.y, c.x, c.y) <= c.r;
          u.charge = 0;
          b.say(`${u.name}「真夢劇團」——開演！`);
          b.bark(u, (u.state.dollsBroke || 0) >= 3 ? "ult3" : "ult");
          b.emit({ type: "sfx", sound: this.sound });
          // 固定的順序（使用者 12/25 簡化）：保鑣 → 管家 → 女僕，落幕永遠是女僕的致命一刀（傷害的主力）
          const RO = { guard: 0, butler: 1, maid: 2 }, order = ds.slice().sort((a, f) => (RO[role(a).key] ?? 1) - (RO[role(f).key] ?? 1));
          const T = troupeTimes(ds.length), t0 = now(), last = order[order.length - 1], lk = role(last).key;
          for (const f of ds) { f.danceFrom = t0; f.danceUntil = t0 + T.END * 1000; }
          b.lockUntil = Math.max(b.lockUntil || 0, t0 + T.END * 1000);
          let dealt = 0;
          const hitAll = (list, base, note, delay) => { for (const e of list) if (e.alive) dealt += C.hit(b, u, e, base, 1, note, delay); };
          const inStage = () => b.targetsFor(u).filter((e) => e.alive && inR(e, c.x, c.y, c.r));
          const inCore = () => b.targetsFor(u).filter((e) => e.alive && inR(e, c.x, c.y, this.coreR));
          let list = [], main = null;
          b.mergeLog("真夢劇團", () => {      // 戰鬥紀錄：每個敵人合成一行（使用者 12/29）
          // 開幕：人偶旋轉圍出舞台（舞台焦點：往圓心擊退）
          const in0 = inStage();
          hitAll(in0, this.base0, "（開幕的旋轉）", T.OPEN1 - 0.2);
          if (has(u, "spotlight")) for (const e of in0) if (e.alive && !e.def.boss && !e.def.bigBar) { const d = R.dist(e.x, e.y, c.x, c.y); if (d > 10) { const L = Math.min(this.push, d - 8), to = b.travel(e, e, { x: e.x + ((c.x - e.x) / d) * L, y: e.y + ((c.y - e.y) / d) * L }, "dash"); if (!b.blocked(e, to.x, to.y)) { e.x = to.x; e.y = to.y; b.emit({ type: "knockback", unit: e }); } } }
          if (has(u, "spotlight") && in0.length) b.say("舞台焦點：敵人被拉向舞台中央");
          // 一隻一隻跳舞：整個圓＋圓心（三隻的傷害一樣，只是舞步不同）
          order.forEach((f, k) => {
            const st = T.A0 + k * T.AD, nm = ACT_NAME[role(f).key];
            hitAll(inStage(), this.ring, `（${f.name}：${nm}）`, st + 0.5 * T.AD);
            hitAll(inCore(), this.core, `（${f.name}：${nm}・圓心）`, st + 0.78 * T.AD);
          });
          // 落幕：最後一隻跳的人偶追擊
          list = inStage(); main = list.slice().sort((a, e) => e.hp - a.hp)[0] || null;
          if (lk === "guard") { hitAll(list, this.finGuard, `（落幕：${last.name}躍起下砸）`, T.F0 + 0.5 * T.FD); for (const e of list) if (e.alive) C.push(b, e, c.x, c.y, this.finPush); }
          else if (lk === "butler") list.forEach((e, j) => { if (e.alive) dealt += C.hit(b, u, e, this.finButler, 1, `（落幕：${last.name}的連刺）`, T.F0 + ((j + 0.8) / list.length) * 0.85 * T.FD); });
          else if (main) dealt += C.hit(b, u, main, this.finMaid, 1, `（落幕：${last.name}的致命一刀）`, T.F0 + 0.57 * T.FD);
          });
          b.emit({ type: "zmTroupe", x: c.x, y: c.y, r: c.r, n: ds.length, roles: ds.map((f) => role(f).key), angs: ds.map((f) => Math.atan2(f.y - c.y, f.x - c.x)), rads: ds.map(() => c.r * 0.82),      // 動畫：人偶站在舞台邊上（照自己的方向）
            order: order.map((f) => ds.indexOf(f)), fin: { role: lk, targets: list.map((e) => ({ x: e.x, y: e.y })), main: main ? { x: main.x, y: main.y } : null } });
          // 台上的主角（悲劇 Lv 20，使用者 12/3：改成轉魔力）：織夢也在舞台裡時，造成的傷害 30% 轉成魔力
          if (lead && dealt > 0) { const n = Math.max(1, Math.round(dealt * this.steal)), was = u.mp; u.mp = Math.min(u.maxMp || u.mp + n, u.mp + n); if (u.mp > was) { b.say(`台上的主角：回復 ${u.mp - was} 魔力`); b.emit({ type: "buff", unit: u, text: `魔力 +${u.mp - was}`, color: "#4a8fe0" }); } }
          C.wear(b, u, ds, 3);
        },
      },
    },

    // ===== 畫面 =====
    fxEvents: {
      zmSpin: (ev) => ((ev.delay || 0) + (ev.dur || 0.75)) * 1000 + 300,
      zmWhip: () => 620,
      zmLand: (ev) => ((ev.delay || 0) + 0.6) * 1000,
      zmPull: () => 450,
      zmTrail: (ev) => (ev.dur + 0.9) * 1000,
      zmTroupe: (ev) => troupeTimes(ev.n).END * 1000,
      zmFollow: (ev) => (ev.delay + 0.3 + ev.n * FOLLOW_GAP + 0.2) * 1000,
      zmBow: () => 1000,
      zmGuard: () => 700,
      zmCurtain: () => 1200,
      lsGoldShell: (ev) => (ev.delay + 0.5) * 1000,
    },
    drawFx(ctx, ev, k, t, H) {
      const total = (C.fxEvents[ev.type]?.(ev) || 500);
      const el = k * total / 1000;          // 經過的秒數
      const me = C._me;
      switch (ev.type) {
        case "lsGoldShell": {      // 黃金人偶的砲彈：金色的砲彈拖著火尾飛過去，落地一圈火光
          const s = el - ev.delay; if (s < 0) break;
          const q = Math.min(1, s / 0.35), a = Math.atan2(ev.ty - ev.y, ev.tx - ev.x), x = ev.x + (ev.tx - ev.x) * q, y = ev.y + (ev.ty - ev.y) * q - Math.sin(q * Math.PI) * 40;
          if (q < 1) { const P = R.ProjArt?.lsShell; if (P) P(ctx, { x, y, r: 9, ang: a }, t); else { ctx.fillStyle = "#e8c050"; ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill(); } }
          else { const k2 = Math.min(1, (s - 0.35) / 0.15); ctx.globalAlpha = 1 - k2; ctx.fillStyle = "rgba(255,200,80,.7)"; ctx.beginPath(); ctx.arc(ev.tx, ev.ty, 20 + k2 * 26, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; }
          break;
        }
        case "zmSpin": {
          // 一同共舞／重回舞台的旋轉：聚光燈打下來，黑紫的小舞台轉起來，人偶踮腳旋轉（手腳跟著擺），花瓣和金色的光點飄起來
          const s = el - (ev.delay || 0); if (s < 0) break;
          const dur = ev.dur || 0.75, q = Math.min(1, s / dur), fade = s > dur ? Math.max(0, 1 - (s - dur) / 0.3) : 1;
          ctx.globalAlpha = fade;
          spotlight(ctx, ev.x, ev.y, ev.r * 0.8, Math.min(1, s / 0.15));
          drawStage(ctx, ev.x, ev.y, ev.r * Math.min(1, s / 0.15), t, 0.85, ev.gold);
          ribbon(ctx, ev.x, ev.y - 10, ev.r * 0.75, s * 9, Math.min(1, s / 0.2) * fade);
          petals(ctx, ev.x, ev.y, ev.r, s, ev.idx || 0);
          sparkles(ctx, ev.x, ev.y - 20, ev.r, t, s, ev.idx || 0);
          ctx.globalAlpha = 1;
          if (s <= dur + 0.05) drawDoll(ctx, ev.x, ev.y - 6 - Math.sin(q * Math.PI) * 10, t, { spin: q * (ev.turns || 1) * Math.PI * 2, dance: 1, idx: ev.idx, role: ev.role, from: me });
          weaponFlash(ctx, ev.role, ev.x, ev.y - 16, ev.r, s, t);
          break;
        }
        case "zmWhip": {
          // 甩動絲線：一把閃著光的絲線像琴弓一樣掃過去
          const q = Math.min(1, k * 1.6);
          ctx.globalAlpha = 1 - k * 0.8;
          for (let i = -4; i <= 4; i++) {
            const a = ev.ang + (i / 4) * ev.half * q, bend = Math.sin(k * Math.PI * 2 + i) * 0.25;
            ctx.strokeStyle = i % 2 ? "rgba(200,170,255,.9)" : "rgba(255,240,200,.85)"; ctx.lineWidth = 1.6;
            ctx.beginPath(); ctx.moveTo(ev.x, ev.y); ctx.quadraticCurveTo(ev.x + Math.cos(a + bend) * ev.r * 0.55, ev.y + Math.sin(a + bend) * ev.r * 0.55, ev.x + Math.cos(a) * ev.r * q, ev.y + Math.sin(a) * ev.r * q); ctx.stroke();
          }
          for (let i = 0; i < 6; i++) { const a = ev.ang + ((i / 5) - 0.5) * 2 * ev.half * q; star(ctx, ev.x + Math.cos(a) * ev.r * q, ev.y + Math.sin(a) * ev.r * q, 3 + (i % 2) * 2, t / 200 + i, "#ffe6a8"); }
          break;
        }
        case "zmLand": {
          // 優雅躍動的落地：腳尖點地，地上綻開一圈光和花瓣
          const s = el - (ev.delay || 0); if (s < 0) break;
          const q = Math.min(1, s / 0.2);
          ctx.globalAlpha = Math.max(0, 1 - s / 0.6);
          H.circle(ev.x, ev.y, ev.r * q, "rgba(255,230,170,.9)", "rgba(154,74,160,.16)", 2.5);
          ctx.save(); ctx.translate(ev.x, ev.y); ctx.scale(1, 0.62); ctx.strokeStyle = "rgba(200,170,255,.8)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, ev.r * (0.5 + q * 0.6), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
          petals(ctx, ev.x, ev.y, ev.r, s, 1);
          sparkles(ctx, ev.x, ev.y - 10, ev.r * 0.7, t, s, 2);
          weaponFlash(ctx, ev.role, ev.x, ev.y - 6, ev.r, s, t);
          break;
        }
        case "zmGuard": {
          // 守護：人偶張開雙手擋在織夢前面，一道紫金色的弧光
          ctx.globalAlpha = Math.max(0, 1 - k);
          ctx.strokeStyle = "#ffe6a8"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(ev.x, ev.y - 14, 30 + k * 16, ev.ang - 1.1, ev.ang + 1.1); ctx.stroke();
          ctx.strokeStyle = PURP; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ev.x, ev.y - 14, 36 + k * 16, ev.ang - 0.9, ev.ang + 0.9); ctx.stroke();
          sparkles(ctx, ev.x + Math.cos(ev.ang) * 30, ev.y - 14 + Math.sin(ev.ang) * 30, 26, t, k, 3);
          ctx.globalAlpha = Math.max(0, 1 - k); H.label("守護", ev.x, ev.y - 60 - k * 10, "#ffe6a8", 12);
          break;
        }
        case "zmPull": break;
        case "zmTrail": {
          // 優雅躍動：人偶跳過的弧線上留下一串花瓣，慢慢飄落、淡掉
          const el2 = el, head = Math.min(1, el2 / ev.dur);
          for (let i = 0; i < 26; i++) {
            const q = i / 25; if (q > head) break;
            const born = q * ev.dur, age = el2 - born, life = 0.9;
            if (age > life) continue;
            const x = ev.x1 + (ev.x2 - ev.x1) * q + Math.sin(i * 2.1 + ev.seed) * 6, y = ev.y1 + (ev.y2 - ev.y1) * q - Math.sin(q * Math.PI) * ev.h - 20 + age * 30;
            ctx.save(); ctx.translate(x, y); ctx.rotate(i * 1.3 + age * 5); ctx.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(age * 6 + i)));
            ctx.globalAlpha = Math.max(0, 1 - age / life) * 0.95;
            ctx.fillStyle = i % 3 === 0 ? "#f4e0f0" : i % 3 === 1 ? "#e8a8d8" : "#b088e8";
            ctx.beginPath(); ctx.ellipse(0, 0, 6, 3, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
            if (i % 4 === 0) { ctx.globalAlpha = Math.max(0, 1 - age / life); star(ctx, x + 8, y - 6, 2.5, t / 200 + i, "#ffe6a8"); }
          }
          ctx.globalAlpha = 1;
          break;
        }      // 絲線跟著人偶畫（drawDoll 的 from）
        case "zmFollow": {
          // 一同共舞的追擊：人偶衝到敵人面前，保鑣揮拳、管家突刺、女僕連砍，再退回原位
          const s0 = el - ev.delay; if (s0 < 0) break;
          const dur = 0.3 + ev.n * FOLLOW_GAP, q = Math.min(1, s0 / dur), ang = Math.atan2(ev.ty - ev.y, ev.tx - ev.x);
          const near = { x: ev.tx - Math.cos(ang) * 34, y: ev.ty - Math.sin(ang) * 34 };
          const go = q < 0.15 ? ease(q / 0.15) : q > 0.85 ? 1 - ease((q - 0.85) / 0.15) : 1;
          const x = ev.x + (near.x - ev.x) * go, y = ev.y + (near.y - ev.y) * go, tint = GHOST[ev.role];
          if (go > 0.05 && go < 0.95) for (let g = 1; g <= 3; g++) { ctx.save(); ctx.globalAlpha = 0.3 * (1 - g / 4); drawDoll(ctx, x - Math.cos(ang) * g * 12 * (q < 0.5 ? 1 : -1), y - 6 - Math.sin(ang) * g * 12 * (q < 0.5 ? 1 : -1), t, { idx: ev.idx, role: ev.role, ghost: tint, dance: 1 }); ctx.restore(); }
          drawDoll(ctx, x, y - 6, t, { idx: ev.idx, role: ev.role, from: me, dance: 1, spin: ev.role === "maid" ? s0 * 14 : 0 });
          // 每一下的特效
          for (let h = 0; h < ev.n; h++) {
            const hs = s0 - 0.12 - h * FOLLOW_GAP; if (hs < 0 || hs > 0.3) continue;
            const k2 = hs / 0.3; ctx.save(); ctx.globalAlpha = 1 - k2; ctx.lineCap = "round";
            if (ev.role === "guard") { ctx.strokeStyle = "#ffd84a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(ev.tx, ev.ty - 10, 10 + k2 * 24, 0, Math.PI * 2); ctx.stroke(); for (let i = 0; i < 5; i++) { const a = ang + (i - 2) * 0.4; ctx.beginPath(); ctx.moveTo(ev.tx + Math.cos(a) * 14, ev.ty - 10 + Math.sin(a) * 14); ctx.lineTo(ev.tx + Math.cos(a) * (26 + k2 * 18), ev.ty - 10 + Math.sin(a) * (26 + k2 * 18)); ctx.stroke(); } }
            if (ev.role === "butler") { ctx.strokeStyle = "#f4f6ff"; ctx.lineWidth = 3 * (1 - k2) + 1; ctx.beginPath(); ctx.moveTo(near.x, near.y - 14); ctx.lineTo(ev.tx + Math.cos(ang) * (20 + k2 * 30), ev.ty - 12 + Math.sin(ang) * (20 + k2 * 30)); ctx.stroke(); star(ctx, ev.tx + Math.cos(ang) * 12, ev.ty - 12 + Math.sin(ang) * 12, 6 * (1 - k2) + 2, t / 120, "#ffffff"); }
            if (ev.role === "maid") { ctx.strokeStyle = "#ff4a5a"; ctx.lineWidth = 3.5; const a = ang + (h % 2 ? 0.9 : -0.9); ctx.beginPath(); ctx.moveTo(ev.tx - Math.cos(a) * 26, ev.ty - 12 - Math.sin(a) * 26); ctx.lineTo(ev.tx + Math.cos(a) * 26 * (0.3 + k2), ev.ty - 12 + Math.sin(a) * 26 * (0.3 + k2)); ctx.stroke(); ctx.strokeStyle = "#ffe0e4"; ctx.lineWidth = 1; ctx.stroke(); }
            ctx.restore();
          }
          break;
        }
        case "zmTroupe": {
          // 歌劇的舞台（使用者 12/3 改舞步）：開幕旋轉圍出舞台 → 由近到遠一隻一隻跳（保鑣的頓點、管家的節奏、女僕的旋律）→ 最後一隻落幕
          const T = troupeTimes(ev.n), n = ev.n;
          const inA = Math.min(1, el / 0.35), outA = el > T.END - 0.4 ? Math.max(0, 1 - (el - (T.END - 0.4)) / 0.4) : 1, A = inA * outA;
          ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = A * 0.62; ctx.fillStyle = "#07040c"; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore();
          ctx.globalAlpha = A;
          drawStage(ctx, ev.x, ev.y, ev.r * Math.min(1, Math.max(0.15, (el - T.OPEN0) / (T.OPEN1 - T.OPEN0))), t, 0.7);
          const glow = ctx.createRadialGradient(ev.x, ev.y, 10, ev.x, ev.y, ev.r * 1.1); glow.addColorStop(0, "rgba(255,236,190,.28)"); glow.addColorStop(1, "rgba(255,236,190,0)"); ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(ev.x, ev.y, ev.r * 1.1, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "rgba(255,225,150,.75)"; ctx.lineWidth = 2.5; ctx.setLineDash([2, 10]); ctx.lineCap = "round"; ctx.beginPath(); ctx.arc(ev.x, ev.y, ev.r, t / 1200, t / 1200 + Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
          curtains(ctx, ev.x, ev.y, ev.r, A, el);
          ctx.globalAlpha = 1;
          const P = (i, tt) => troupePos(ev, i, tt);
          // 舞步的特效（畫在人偶底下）
          troupeFx(ctx, ev, el, t, H);
          for (let i = 0; i < n; i++) {
            const rk = ev.roles?.[i], tint = GHOST[rk] || "#e8d0ff", cur = P(i, el);
            for (let g = 6; g >= 1; g--) {
              const tt = el - g * 0.05; if (tt < T.OPEN0) continue;
              const q = P(i, tt);
              if (Math.hypot(q.x - cur.x, q.y - cur.y) < 4) continue;
              ctx.save(); ctx.globalAlpha = A * 0.42 * (1 - g / 7);
              drawDoll(ctx, q.x, q.y - 6, t, { spin: q.spin, idx: i, role: rk, ghost: tint, ...q.o });
              ctx.restore();
            }
            ctx.globalAlpha = A; spotlight(ctx, cur.x, cur.y + (cur.lift || 0), 46, cur.star ? 2 : 1.2); dollGlow(ctx, cur.x, cur.y - 28, A * (cur.star ? 1.3 : 0.8), tint); ctx.globalAlpha = 1;
            if (cur.star) ribbon(ctx, cur.x, cur.y - 14, 34, el * 5 + i, A);
            drawDoll(ctx, cur.x, cur.y - 6, t, { spin: cur.spin, idx: i, role: rk, from: me, ...cur.o });
          }
          if (el < T.A0) petals(ctx, ev.x, ev.y, ev.r, Math.max(0, el - T.OPEN0) * 0.6, 2);
          if (el > T.F0 + 0.6 * T.FD) petals(ctx, ev.x, ev.y, ev.r, (el - T.F0 - 0.6 * T.FD) * 0.8, 3);
          notes(ctx, ev.x, ev.y - ev.r * 0.4, ev.r, el * 0.75, A);
          sparkles(ctx, ev.x, ev.y, ev.r, t, (el * 0.7) % 1, 7);
          const k = Math.floor((el - T.A0) / T.AD), who = el >= T.A0 && el < T.F0 ? ev.roles[ev.order[k]] : null;
          const lab = el < T.A0 ? "開幕・旋轉的舞台" : who ? ACT_NAME[who] : `落幕・${FIN_NAME[ev.fin?.role] || ""}`;
          ctx.globalAlpha = A; H.label(lab, ev.x, ev.y - ev.r - 22, "#f4e0ff", 13); ctx.globalAlpha = 1;
          break;
        }
        case "zmBow": {
          // 謝幕：人偶行一個屈膝禮，散成光點
          ctx.globalAlpha = Math.max(0, 1 - k * 1.1);
          drawDoll(ctx, ev.x, ev.y - 6 + k * 14, t, { bow: Math.min(1, k * 2.5), idx: 0, role: ev.role });
          ctx.globalAlpha = 1;
          sparkles(ctx, ev.x, ev.y - 20, 40, t, k, 4);
          ctx.globalAlpha = 1 - k; H.label("謝幕", ev.x, ev.y - 56 - k * 12, "#e8c8ff", 12); ctx.globalAlpha = 1;
          break;
        }
        case "zmCurtain": {
          // 紅色天鵝絨布幕：重新開幕＝布幕拉開；謝幕＝布幕落下
          const q = ev.reopen ? ease(k) : 1 - ease(k), w = 76;
          ctx.globalAlpha = 0.9 * Math.sin(k * Math.PI);
          for (const side of [-1, 1]) {
            const cw = w * (1 - q * 0.85), x0 = side < 0 ? ev.x - w : ev.x + w - cw;
            const gr = ctx.createLinearGradient(x0, 0, x0 + cw, 0); gr.addColorStop(0, "#5a0a18"); gr.addColorStop(0.5, "#a81a30"); gr.addColorStop(1, "#5a0a18");
            ctx.fillStyle = gr; ctx.fillRect(x0, ev.y - 78, cw, 98);
            ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 1; for (let fx = x0 + 8; fx < x0 + cw; fx += 12) { ctx.beginPath(); ctx.moveTo(fx, ev.y - 78); ctx.lineTo(fx, ev.y + 20); ctx.stroke(); }
          }
          ctx.fillStyle = "#e8c84a"; ctx.fillRect(ev.x - w - 4, ev.y - 84, w * 2 + 8, 7);
          ctx.globalAlpha = 1;
          sparkles(ctx, ev.x, ev.y - 30, 60, t, k, 6);
          break;
        }
      }
      ctx.globalAlpha = 1;
    },
    // 人偶（召喚物）：自己畫，跳舞的時候交給特效畫
    drawSummon(ctx, f, t, H) {
      if (f.kind !== "zmDoll") return false;
      const p = H.pos(f);
      if (f.danceUntil && t < f.danceUntil && t >= (f.danceFrom || 0)) return true;      // 跳舞中：交給特效畫
      const air = f.leapUntil && t < f.leapUntil, pulled = f.pullUntil && t < f.pullUntil;
      const gold = isGold(f.owner || C._me || {}, f);
      if (gold) { const g = ctx.createRadialGradient(p.x, p.y - 6, 4, p.x, p.y - 6, 34); g.addColorStop(0, "rgba(255,230,120,.55)"); g.addColorStop(1, "rgba(255,230,120,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y - 6, 34, 0, Math.PI * 2); ctx.fill(); }      // 黃金人偶：金色的光
      drawDoll(ctx, p.x, p.y - 6 + Math.sin(t / 420 + f.born) * 2, t, { idx: f.idx, role: role(f).key, sel: C._sel === f, from: C._me, leap: air ? 1 : 0, pulled: pulled ? 1 : 0, dance: f.guardUntil && t < f.guardUntil ? 1 : 0 });
      if (gold) { ctx.fillStyle = "#e8c050"; ctx.strokeStyle = "#6a4a10"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(p.x - 9, p.y - 34); ctx.lineTo(p.x - 9, p.y - 42); ctx.lineTo(p.x - 4, p.y - 37); ctx.lineTo(p.x, p.y - 44); ctx.lineTo(p.x + 4, p.y - 37); ctx.lineTo(p.x + 9, p.y - 42); ctx.lineTo(p.x + 9, p.y - 34); ctx.closePath(); ctx.fill(); ctx.stroke(); }      // 金色的小王冠
      const w = 36, by = p.y + 30;
      ctx.fillStyle = "rgba(29,29,31,.15)"; ctx.fillRect(p.x - w / 2, by, w, 4);
      ctx.fillStyle = PURP; ctx.fillRect(p.x - w / 2, by, (w * Math.max(0, f.hp)) / f.maxHp, 4);
      // 行動點（●）和磨損
      ctx.globalAlpha = 0.9;
      H.label(`${role(f).name.slice(3)} ${"●".repeat(Math.max(0, f.ap))}${"○".repeat(Math.max(0, f.maxAp - f.ap))}${f.soul ? ` 磨損 ${f.soul}` : ""}`, p.x, by + 13, f.soul >= 6 ? PURP_D : COL, 10);
      ctx.globalAlpha = 1;
      return true;
    },
    summonInfo(f) {
      if (f.kind !== "zmDoll") return null;
      const ro = role(f), info = { guard: "坦克：手套出拳、把敵人推開；替織夢擋刀時排第一", butler: "平均：西洋劍，突刺和穿刺最強", maid: "脆皮高傷：菜刀亂刀，落地往下劈" }[ro.key];
      return [["生命", `${f.hp} / ${f.maxHp}${f.shield ? `（護盾 ${f.shield}）` : ""}`], ["定位", `${info}（傷害 ×${ro.mult}）`], ["移動", `還能移動 ${f.ap} / ${f.maxAp} 次（織夢的回合裡隨時可以移動）`], ["靈魂磨損", `${f.soul || 0} 層（每層受到的傷害 +${Math.round(SOUL.per * 100)}%；跳舞會疊、沒跳舞的回合退 ${SOUL.heal} 層）`], ["操作", "點人偶選它，再點地面移動；點敵人或按普攻再點人偶＝一同共舞"], ["守護", "織夢受到超過當前生命 25% 的傷害時，最近的人偶一定衝過來替她擋"]];
    },
    // 移動人偶的提示
    moveHint(b, u) { return dolls(u).length ? "點人偶選它、再點地面移動（隨時都行，各 3 次）；點敵人＝一同共舞" : ""; },
    drawBattle(ctx, t, b, H) {
      const u = b.player;
      const p = H?.pos ? H.pos(u) : u;
      // 絲線的起點：織夢的手（人偶、特效畫絲線的時候用）
      C._me = u.alive ? { x: p.x + 6, y: p.y - 14 } : null;
      // 織夢本人：一般的方塊（深藍紫色邊框）＋左下角一顆深紫色的圓點（使用者的設計圖）
      if (u.alive) { const BD = b.cfg.body || 20; ctx.fillStyle = COL; ctx.beginPath(); ctx.arc(p.x - BD + 3, p.y + BD + 9, 7, 0, Math.PI * 2); ctx.fill(); }
    },
  });

  // ---------- 真夢劇團的時間軸（秒）和每隻人偶的位置（使用者 12/3 改舞步）----------
  //   OPEN0～OPEN1：開幕，人偶沿著自己的圓轉一圈，圍出舞台
  //   A0 起每隻 AD 秒：照離織夢由近到遠一隻一隻跳（其他人偶站在原位）；F0 起 FD 秒：最後一隻跳的人偶落幕（其他人偶行禮）
  function troupeTimes(n) { const A0 = 1.6, AD = 1.25, FD = 1.5, F0 = A0 + (n || 3) * AD; return { OPEN0: 0.3, OPEN1: 1.5, A0, AD, F0, FD, END: F0 + FD + 0.4 }; }
  const ACT_NAME = { guard: "保鑣的頓點", butler: "管家的節奏", maid: "女僕的旋律" };
  const FIN_NAME = { guard: "保鑣躍起下砸", butler: "管家的連刺", maid: "女僕的致命一刀" };
  const GHOST = { guard: "#ffd84a", butler: "#cfe0ff", maid: "#ff5a6a" };     // 殘影的顏色：金拳、銀劍、紅刀
  const FOLLOW_GAP = 0.16;      // 一同共舞的追擊：每下間隔（秒）
  const lerp = (a, b, q) => ({ x: a.x + (b.x - a.x) * q, y: a.y + (b.y - a.y) * q });
  // 女僕的旋律：在舞台裡來回穿梭的四個點（星形）
  function maidPts(ev, i) { const a0 = ev.angs[i], r = ev.r * 0.85; return [0, 1, 2, 3].map((k) => ({ x: ev.x + Math.cos(a0 + Math.PI + k * 2.5) * r, y: ev.y + Math.sin(a0 + Math.PI + k * 2.5) * r })); }
  function troupePos(ev, i, el) {
    const T = troupeTimes(ev.n), rk = ev.roles?.[i], a0 = ev.angs?.[i] ?? 0, r0 = ev.rads?.[i] ?? ev.r;
    const home = { x: ev.x + Math.cos(a0) * r0, y: ev.y + Math.sin(a0) * r0 }, mid = { x: ev.x, y: ev.y };
    const toward = (p, d) => { const L = Math.hypot(mid.x - p.x, mid.y - p.y) || 1; return { x: mid.x - ((mid.x - p.x) / L) * d, y: mid.y - ((mid.y - p.y) / L) * d }; };
    const seg = (s, a, b) => Math.max(0, Math.min(1, (s - a) / (b - a)));
    if (el < T.A0) {          // 開幕：沿著自己的圓轉一圈
      const q = ease(seg(el, T.OPEN0, T.OPEN1));
      return { x: ev.x + Math.cos(a0 + q * Math.PI * 2) * r0, y: ev.y + Math.sin(a0 + q * Math.PI * 2) * r0, spin: q * Math.PI * 4, o: { dance: 1 }, star: true };
    }
    const k = (ev.order || []).indexOf(i), st = T.A0 + k * T.AD, lastI = ev.order?.[ev.n - 1];
    if (el >= st && el < st + T.AD) {
      const s = (el - st) / T.AD, back = (q) => lerp(mid, home, q);
      if (rk === "guard") {     // 頓點：原地躍起、砸向地面 → 衝向圓心出拳 → 回來
        if (s < 0.45) { const lift = Math.sin((s / 0.45) * Math.PI) * 55; return { x: home.x, y: home.y - lift, lift, spin: 0, o: lift > 8 ? { leap: 1 } : { dance: 1 }, star: true }; }
        const near = toward(home, 30);
        if (s < 0.76) return { ...lerp(home, near, ease(seg(s, 0.5, 0.76))), spin: 0, o: { dance: 1 }, star: true };
        if (s < 0.84) return { ...near, spin: 0, o: { dance: 1 }, star: true };
        return { ...lerp(near, home, ease(seg(s, 0.84, 1))), spin: 0, o: { dance: 1 }, star: true };
      }
      if (rk === "butler") {    // 節奏：走到圓心、轉一圈揮砍 → 退開 → 往圓心突刺 → 回來
        if (s < 0.15) return { ...lerp(home, mid, ease(s / 0.15)), spin: 0, o: { dance: 1 }, star: true };
        if (s < 0.45) return { ...mid, spin: ease(seg(s, 0.15, 0.45)) * Math.PI * 4, o: { dance: 1 }, star: true };
        const out = back(0.55);
        if (s < 0.6) return { ...lerp(mid, out, ease(seg(s, 0.45, 0.6))), spin: 0, o: { dance: 1 }, star: true };
        const hit = toward(out, 26);
        if (s < 0.72) return { ...lerp(out, hit, ease(seg(s, 0.6, 0.72))), spin: 0, o: { dance: 1 }, star: true };
        if (s < 0.82) return { ...hit, spin: 0, o: { dance: 1 }, star: true };
        return { ...lerp(hit, home, ease(seg(s, 0.82, 1))), spin: 0, o: { dance: 1 }, star: true };
      }
      // 旋律（女僕）：在舞台裡快速穿梭 → 衝向圓心致命一刀 → 回來
      const pts = [home, ...maidPts(ev, i)];
      if (s < 0.5) { const q = (s / 0.5) * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(q)); return { ...lerp(pts[j], pts[j + 1], ease(q - j)), spin: s * 30, o: { dance: 1 }, star: true }; }
      const end = pts[pts.length - 1], hit = toward(end, 20);
      if (s < 0.7) return { ...lerp(end, hit, ease(seg(s, 0.5, 0.7))), spin: 0, o: { dance: 1 }, star: true };
      if (s < 0.82) return { ...hit, spin: 0, o: { dance: 1 }, star: true };
      return { ...lerp(hit, home, ease(seg(s, 0.82, 1))), spin: 0, o: { dance: 1 }, star: true };
    }
    if (el >= T.F0 && i === lastI) {
      const s = Math.min(1, (el - T.F0) / T.FD), F = ev.fin || {};
      if (rk === "guard") {     // 落幕：躍起、砸向舞台中央
        if (s < 0.5) { const q = ease(s / 0.5), lift = Math.sin(q * Math.PI) * 120 * (1 - q * 0.3); return { ...lerp(home, mid, q), y: home.y + (mid.y - home.y) * q - lift, lift, spin: 0, o: { leap: 1 }, star: true }; }
        if (s < 0.62) return { ...mid, spin: 0, o: { dance: 1 }, star: true };
        return { ...lerp(mid, home, ease(seg(s, 0.62, 1))), spin: 0, o: { dance: 1 }, star: true };
      }
      if (rk === "butler") {    // 落幕：連刺，一個一個敵人刺過去
        const tg = F.targets?.length ? F.targets : [mid], m = tg.length;
        if (s < 0.85) {
          const q = (s / 0.85) * m, j = Math.min(m - 1, Math.floor(q)), f = q - j, prev = j ? tg[j - 1] : home, at = tg[j];
          const ang = Math.atan2(at.y - prev.y, at.x - prev.x), stand = { x: at.x - Math.cos(ang) * 34, y: at.y - Math.sin(ang) * 34 };
          return { ...lerp(j ? { x: prev.x - Math.cos(ang) * 34, y: prev.y - Math.sin(ang) * 34 } : home, stand, ease(Math.min(1, f / 0.6))), spin: 0, o: { dance: 1 }, star: true };
        }
        const lastT = tg[m - 1]; return { ...lerp(lastT, home, ease(seg(s, 0.85, 1))), spin: 0, o: { dance: 1 }, star: true };
      }
      // 落幕（女僕）：丟出菜刀 → 衝過去握住 → 致命一刀
      const M = F.main || mid, ang = Math.atan2(M.y - home.y, M.x - home.x), stand = { x: M.x - Math.cos(ang) * 30, y: M.y - Math.sin(ang) * 30 };
      if (s < 0.3) return { ...home, spin: 0, o: { dance: 1 }, star: true };
      if (s < 0.48) return { ...lerp(home, stand, ease(seg(s, 0.3, 0.48))), spin: 0, o: { leap: 1 }, star: true };
      if (s < 0.68) return { ...stand, spin: ease(seg(s, 0.48, 0.6)) * Math.PI * 2, o: { dance: 1 }, star: true };
      return { ...lerp(stand, home, ease(seg(s, 0.68, 1))), spin: 0, o: { dance: 1 }, star: true };
    }
    if (el >= T.F0) return { ...home, spin: 0, o: { bow: Math.min(1, (el - T.F0) / 0.4) } };       // 其他人偶行禮
    return { ...home, spin: 0, o: { dance: 0 } };
  }
  // 舞步的特效：保鑣＝金色的衝擊波和拳風、管家＝銀白的劍光和突刺、女僕＝紅色的刀光
  function troupeFx(ctx, ev, el, t, H) {
    const T = troupeTimes(ev.n), mid = { x: ev.x, y: ev.y }, R0 = ev.r;
    const ring = (col, r, w, a) => { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(mid.x, mid.y, r, r * 0.62, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); };
    const burst = (x, y, col, r, a) => { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = "round"; for (let i = 0; i < 10; i++) { const g = (i / 10) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(g) * r * 0.3, y + Math.sin(g) * r * 0.3); ctx.lineTo(x + Math.cos(g) * r, y + Math.sin(g) * r); ctx.stroke(); } ctx.restore(); };
    const crescent = (x, y, ang, r, a, col) => { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, r, -1.2, 1.2); ctx.arc(-r * 0.35, 0, r * 0.85, 1.05, -1.05, true); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, r, -1.1, 1.1); ctx.stroke(); ctx.restore(); };
    (ev.order || []).forEach((i, k) => {
      const st = T.A0 + k * T.AD, s = (el - st) / T.AD; if (s < 0 || s > 1) return;
      const rk = ev.roles[i], home = { x: ev.x + Math.cos(ev.angs[i]) * ev.rads[i], y: ev.y + Math.sin(ev.angs[i]) * ev.rads[i] };
      if (rk === "guard") {
        if (s > 0.4 && s < 0.68) { const q = (s - 0.4) / 0.28; ring("#ffd84a", R0 * q, 6 * (1 - q) + 2, 1 - q); ring("rgba(255,216,74,.5)", R0 * q * 0.8, 2, 1 - q); }
        if (s > 0.74 && s < 0.95) { const q = (s - 0.74) / 0.21; burst(mid.x, mid.y - 10, "#ffd84a", 30 + q * 50, 1 - q); }
      } else if (rk === "butler") {
        if (s > 0.18 && s < 0.5) { const q = (s - 0.18) / 0.32; ctx.save(); ctx.globalAlpha = 1 - q; ctx.strokeStyle = "#f4f6ff"; ctx.lineWidth = 3; for (let j = 0; j < 3; j++) { const a = t / 120 + j * 2.1; ctx.beginPath(); ctx.ellipse(mid.x, mid.y, R0 * (0.3 + q * 0.7), R0 * (0.3 + q * 0.7) * 0.62, 0, a, a + 1.4); ctx.stroke(); } ctx.restore(); }
        if (s > 0.66 && s < 0.86) { const q = (s - 0.66) / 0.2, out = lerp(mid, home, 0.55); ctx.save(); ctx.globalAlpha = 1 - q; ctx.strokeStyle = "#f4f6ff"; ctx.lineWidth = 4; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(out.x, out.y - 14); ctx.lineTo(mid.x, mid.y - 10); ctx.stroke(); ctx.restore(); star(ctx, mid.x, mid.y - 10, 10 * (1 - q) + 3, t / 100, "#ffffff"); }
      } else {
        if (s < 0.5) { const pts = [home, ...maidPts(ev, i)], q = (s / 0.5) * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(q)); for (let m = 0; m <= j; m++) { ctx.save(); ctx.globalAlpha = Math.max(0, 0.9 - (q - m) * 0.35); ctx.strokeStyle = "#ff4a5a"; ctx.lineWidth = 3; ctx.lineCap = "round"; const e = m === j ? lerp(pts[m], pts[m + 1], q - j) : pts[m + 1]; ctx.beginPath(); ctx.moveTo(pts[m].x, pts[m].y - 14); ctx.lineTo(e.x, e.y - 14); ctx.stroke(); ctx.restore(); } }
        if (s > 0.68 && s < 0.9) { const q = (s - 0.68) / 0.22; crescent(mid.x, mid.y - 12, ev.angs[i] + Math.PI, 44 + q * 20, 1 - q, "rgba(255,40,60,.85)"); }
      }
    });
    // 落幕
    const F = ev.fin || {}, s = (el - T.F0) / T.FD;
    if (s >= 0 && s <= 1) {
      const li = ev.order?.[ev.n - 1], home = li != null ? { x: ev.x + Math.cos(ev.angs[li]) * ev.rads[li], y: ev.y + Math.sin(ev.angs[li]) * ev.rads[li] } : mid;
      if (F.role === "guard" && s > 0.48 && s < 0.85) { const q = (s - 0.48) / 0.37; if (!ev._shook) { ev._shook = 1; R.Juice?.shake?.(0.5); } ring("#ffd84a", R0 * (0.2 + q), 9 * (1 - q) + 2, 1 - q); ring("#fff4c8", R0 * (0.1 + q * 0.8), 3, 1 - q); burst(mid.x, mid.y, "#ffd84a", 40 + q * 80, 1 - q); }
      if (F.role === "butler") { const tg = F.targets?.length ? F.targets : [mid], m = tg.length; tg.forEach((p, j) => { const hs = s / 0.85 * m - j - 0.6; if (hs < 0 || hs > 0.4) return; const q = hs / 0.4; ctx.save(); ctx.globalAlpha = 1 - q; ctx.strokeStyle = "#f4f6ff"; ctx.lineWidth = 4; ctx.lineCap = "round"; const prev = j ? tg[j - 1] : home, a = Math.atan2(p.y - prev.y, p.x - prev.x); ctx.beginPath(); ctx.moveTo(p.x - Math.cos(a) * 40, p.y - 12 - Math.sin(a) * 40); ctx.lineTo(p.x + Math.cos(a) * 30, p.y - 12 + Math.sin(a) * 30); ctx.stroke(); ctx.restore(); star(ctx, p.x, p.y - 12, 12 * (1 - q) + 3, t / 90, "#ffffff"); }); }
      if (F.role === "maid") {
        const M = F.main || mid, ang = Math.atan2(M.y - home.y, M.x - home.x);
        if (s < 0.3) { const q = s / 0.3, x = home.x + (M.x - home.x) * q, y = home.y + (M.y - home.y) * q - 14 - Math.sin(q * Math.PI) * 30; ctx.save(); ctx.translate(x, y); ctx.rotate(t / 40); ctx.fillStyle = "#e8e8f0"; ctx.fillRect(-12, -3, 18, 6); ctx.fillStyle = "#5a3a22"; ctx.fillRect(6, -2.5, 8, 5); ctx.restore(); }        // 飛出去的菜刀
        else if (s < 0.5) { ctx.save(); ctx.translate(M.x, M.y - 14); ctx.rotate(ang); ctx.fillStyle = "#e8e8f0"; ctx.fillRect(-12, -3, 18, 6); ctx.restore(); }     // 插在敵人身上
        if (s > 0.54 && s < 0.82) { const q = (s - 0.54) / 0.28; if (!ev._shook) { ev._shook = 1; R.Juice?.shake?.(0.6); R.Juice?.flashScreen?.("#ff2a3a", 160, 0.35); } crescent(M.x, M.y - 14, ang, 60 + q * 30, 1 - q, "rgba(255,30,50,.9)"); crescent(M.x, M.y - 14, ang + Math.PI, 40 + q * 20, (1 - q) * 0.6, "rgba(255,120,140,.8)"); }
      }
    }
  }

  // ---------- 畫圖 ----------
  const ease = (q) => q * q * (3 - 2 * q);
  // 黑紫相間的舞台（八片扇形）＋周圍繞著的紫色絲線（使用者的設計圖）
  // gold：黃金舞台（刻印「24K黃金元帥紀念像」）
  function drawStage(ctx, x, y, r, t, alpha = 0.85, gold = false) {
    if (r <= 1) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.62); ctx.rotate(t / 900);
    ctx.globalAlpha *= alpha;
    for (let i = 0; i < 8; i++) { ctx.fillStyle = gold ? (i % 2 ? "#6a4a10" : "#e8c050") : i % 2 ? "#120a18" : PURP; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, (i / 8) * Math.PI * 2, ((i + 1) / 8) * Math.PI * 2); ctx.closePath(); ctx.fill(); }
    ctx.strokeStyle = "#000"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(255,220,140,.55)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = PURP_D; ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; ctx.beginPath(); ctx.arc(0, 0, r * 1.18, a, a + 1.1); ctx.stroke(); }
    ctx.restore();
  }
  // 從上方打下來的聚光燈（梯形的光柱＋地上的光圈）
  function spotlight(ctx, x, y, r, k) {
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= Math.min(1, 0.55 * k);
    const gr = ctx.createLinearGradient(x, y - 260, x, y); gr.addColorStop(0, "rgba(255,244,210,0)"); gr.addColorStop(1, "rgba(255,244,210,.5)");
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x - r * 0.25, y - 260); ctx.lineTo(x + r * 0.25, y - 260); ctx.lineTo(x + r, y); ctx.lineTo(x - r, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,244,210,.35)"; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // 三種武器的光：保鑣＝金色的拳風（衝擊波）、管家＝銀白的劍光（往外刺的直線）、女僕＝紅色的刀光（兩道弧線）
  function weaponFlash(ctx, rk, x, y, r, s, t) {
    if (s < 0.2 || s > 0.75 || !rk) return;
    const q = (s - 0.2) / 0.55;
    ctx.save(); ctx.globalAlpha *= Math.max(0, 1 - q); ctx.lineCap = "round";
    if (rk === "guard") { ctx.strokeStyle = "#ffd84a"; ctx.lineWidth = 4 * (1 - q) + 1; ctx.beginPath(); ctx.ellipse(x, y + 12, r * (0.4 + q * 0.7), r * (0.4 + q * 0.7) * 0.6, 0, 0, Math.PI * 2); ctx.stroke(); for (let i = 0; i < 6; i++) { const a = i * 1.05 + t / 400; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.2); ctx.lineTo(x + Math.cos(a) * r * (0.5 + q * 0.5), y + Math.sin(a) * r * (0.3 + q * 0.3)); ctx.stroke(); } }
    if (rk === "butler") { ctx.strokeStyle = "#f4f6ff"; for (let i = 0; i < 5; i++) { const a = i * 1.26 + t / 300, L0 = r * 0.2, L1 = r * (0.5 + q * 0.6); ctx.lineWidth = 2.2 * (1 - q) + 0.6; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * L0, y + Math.sin(a) * L0 * 0.62); ctx.lineTo(x + Math.cos(a) * L1, y + Math.sin(a) * L1 * 0.62); ctx.stroke(); star(ctx, x + Math.cos(a) * L1, y + Math.sin(a) * L1 * 0.62, 3, t / 150 + i, "#ffffff"); } }
    if (rk === "maid") { ctx.strokeStyle = "#ff4a5a"; ctx.lineWidth = 3; for (let i = 0; i < 2; i++) { const a = t / 200 + i * Math.PI; ctx.beginPath(); ctx.arc(x, y, r * (0.5 + q * 0.3), a, a + 1.6 * Math.min(1, q * 2)); ctx.stroke(); } ctx.strokeStyle = "#ffe0e4"; ctx.lineWidth = 1; for (let i = 0; i < 2; i++) { const a = t / 200 + i * Math.PI; ctx.beginPath(); ctx.arc(x, y, r * (0.5 + q * 0.3) - 3, a, a + 1.6 * Math.min(1, q * 2)); ctx.stroke(); } }
    ctx.restore();
  }
  // 人偶身上的打光：一圈金白色的光暈（加亮）
  function dollGlow(ctx, x, y, k, tint) {
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha *= k;
    const g = ctx.createRadialGradient(x, y, 4, x, y, 62); g.addColorStop(0, "rgba(255,240,200,.55)"); g.addColorStop(0.45, tint ? tint + "44" : "rgba(220,180,255,.22)"); g.addColorStop(1, "rgba(220,180,255,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 62, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // 跟著旋轉飄起來的緞帶
  function ribbon(ctx, x, y, r, a, k) {
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= 0.7 * k; ctx.lineCap = "round";
    for (const [col, off, w] of [["rgba(200,150,255,.9)", 0, 3], ["rgba(255,230,170,.8)", Math.PI, 2]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath();
      for (let i = 0; i <= 16; i++) { const q = i / 16, aa = a + off - q * 2.4, rr = r * (0.55 + 0.45 * q); const px = x + Math.cos(aa) * rr, py = y + Math.sin(aa) * rr * 0.5 - q * 10; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
      ctx.stroke();
    }
    ctx.restore();
  }
  function petals(ctx, x, y, r, s, seed) {
    for (let i = 0; i < 12; i++) {
      const a = (i * 2.39 + seed) % (Math.PI * 2), d = r * (0.6 + 0.5 * ((i * 37) % 10) / 10) + s * 40, px = x + Math.cos(a + s) * d, py = y + Math.sin(a + s) * d * 0.62 - s * 26 + Math.sin(s * 6 + i) * 4;
      ctx.save(); ctx.translate(px, py); ctx.rotate(a + s * 4); ctx.scale(1, Math.abs(Math.cos(s * 5 + i)) * 0.8 + 0.2); ctx.globalAlpha = Math.max(0, 0.9 - s * 0.9);
      ctx.fillStyle = i % 3 ? "#e8a8d8" : i % 2 ? "#f4e0f0" : "#b088e8"; ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 2.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  // 四角的星星光點
  function star(ctx, x, y, r, a, col) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = col; ctx.beginPath();
    for (let i = 0; i < 8; i++) { const rr = i % 2 ? r * 0.3 : r, aa = (i / 8) * Math.PI * 2; ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function sparkles(ctx, x, y, r, t, s, seed) {
    for (let i = 0; i < 9; i++) {
      const a = i * 2.7 + seed, d = r * (0.3 + ((i * 53 + seed * 7) % 10) / 12), tw = Math.max(0, Math.sin(t / 120 + i * 1.7 + seed));
      ctx.globalAlpha = Math.max(0, (1 - s) * tw);
      star(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6 - s * 30, 2 + tw * 3, t / 300 + i, i % 3 ? "#ffe6a8" : "#e8d0ff");
    }
    ctx.globalAlpha = 1;
  }
  // 飄起來的音符
  function notes(ctx, x, y, r, el, A) {
    ctx.save(); ctx.font = "bold 18px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (let i = 0; i < 6; i++) { const q = (el * 0.5 + i / 6) % 1, a = i * 1.9; ctx.globalAlpha = A * Math.sin(q * Math.PI) * 0.85; ctx.fillStyle = i % 2 ? "#e8d0ff" : "#ffe6a8"; ctx.fillText(i % 3 ? "♪" : "♫", x + Math.cos(a) * r * 0.9 + Math.sin(q * 6 + i) * 8, y + Math.sin(a) * r * 0.4 - q * 60); }
    ctx.restore();
  }
  // 天鵝絨的布幕：圓形舞台的上方垂下兩片紅幕＋金色的流蘇
  function curtains(ctx, x, y, r, A, el) {
    const top = y - r - 70, open = Math.min(1, el / 0.6), w = r * 0.9 * (1 - open * 0.45);
    ctx.save(); ctx.globalAlpha = A * 0.9;
    for (const side of [-1, 1]) {
      const x0 = x + side * (r * 1.05), x1 = x0 - side * w;
      const gr = ctx.createLinearGradient(Math.min(x0, x1), 0, Math.max(x0, x1), 0); gr.addColorStop(0, "#5a0a18"); gr.addColorStop(0.5, "#b02038"); gr.addColorStop(1, "#5a0a18");
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x1, top); ctx.quadraticCurveTo(x1 + side * w * 0.2, top + 60, x0, top + 120); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#e8c84a"; ctx.fillRect(x - r * 1.08, top - 6, r * 2.16, 7);
    for (let fx = x - r * 1.05; fx < x + r * 1.05; fx += 14) { ctx.beginPath(); ctx.moveTo(fx, top + 1); ctx.lineTo(fx + 4, top + 10); ctx.lineTo(fx + 8, top + 1); ctx.fill(); }
    ctx.restore();
  }
  // 木頭關節人偶：菱形的頭、倒三角形的胸口、一節一節的手腳（使用者的設計圖）
  //   手腳是會動的關節（肩膀、手肘、髖、膝蓋）：平常輕輕擺動；跳舞時一手高舉、一腳提起踮腳旋轉；跳躍時手往上張開、雙腳劈開
  //   絲線只從織夢的手連到人偶的頭和兩隻手（o.from＝織夢的手），跟著動作一起動
  function drawDoll(ctx, x, y, t, o = {}) {
    const S = 0.5, ph = t / 300 + (o.idx || 0) * 1.7, spin = o.spin || 0;
    const sx = spin ? Math.cos(spin) : 1, sxx = Math.abs(sx) < 0.18 ? (sx < 0 ? -0.18 : 0.18) : sx;
    // 姿勢：角度從「往下」量起，正的往外（左手往左、右手往右）
    let P;
    if (o.bow) { const b = o.bow; P = { la: 0.2 + b * 1.2, lb: 0.4, ra: 0.2 + b * 0.4, rb: 0.3, lt: 0.05, lk: 0.1 + b * 0.5, rt: -0.05 - b * 0.4, rk: 0.6 * b, tilt: b * 0.5, bob: b * 8 }; }
    else if (o.leap) { const w = Math.sin(ph * 2) * 0.1; P = { la: 2.3 + w, lb: -0.3, ra: 2.3 - w, rb: -0.3, lt: 0.85, lk: -0.1, rt: 0.85, rk: -0.1, tilt: 0, bob: 0 }; }
    else if (o.dance && o.role === "guard") {      // 保鑣：拳擊的架式，雙拳護在臉前，左右輪流出拳；雙腳張開站穩
      const jab = Math.max(0, Math.sin(ph * 4)), jab2 = Math.max(0, -Math.sin(ph * 4));
      P = { la: 0.7 + jab * 0.9, lb: -2.3 + jab * 2.3, ra: 0.7 + jab2 * 0.9, rb: -2.3 + jab2 * 2.3, lt: 0.35, lk: -0.15, rt: 0.35, rk: -0.15, tilt: Math.sin(spin) * 0.06, bob: 3 };
    }
    else if (o.dance && o.role === "butler") {     // 管家：擊劍的架式，持劍的手往前伸直、另一手優雅地舉在腦後；弓步
      const w = Math.sin(ph * 2.4);
      P = { la: 2.5, lb: -1.1, ra: 1.45 + w * 0.15, rb: -0.05, lt: 0.2, lk: 0.45, rt: 0.65 + w * 0.08, rk: -0.35, tilt: Math.sin(spin) * 0.1, bob: 2 };
    }
    else if (o.dance) { const w = Math.sin(ph * 1.6); P = { la: 2.7 + w * 0.12, lb: 0.5, ra: 1.5 + w * 0.2, rb: -0.35, lt: 0.7, lk: -2.0, rt: 0.02, rk: 0, tilt: Math.sin(spin) * 0.12, bob: 0 }; }     // 女僕：踮腳旋轉
    else if (o.pulled) { P = { la: 2.0, lb: 0.1, ra: 2.0, rb: 0.1, lt: 0.25, lk: 0.4, rt: 0.25, rk: 0.4, tilt: 0, bob: 0 }; }
    else { const w = Math.sin(ph), w2 = Math.sin(ph * 0.7 + 1); P = { la: 0.18 + w * 0.12, lb: 0.25 + w2 * 0.15, ra: 0.18 - w * 0.12, rb: 0.25 - w2 * 0.15, lt: 0.06 + w2 * 0.05, lk: 0.05, rt: 0.06 - w2 * 0.05, rk: 0.05, tilt: w * 0.04, bob: Math.abs(w) * 2 };
    }
    const SH = [[-1, -24, -28], [1, 24, -28]], HP = [[-1, -10, 16], [1, 10, 16]];
    const seg = (px, py, side, a, L) => ({ x: px + side * Math.sin(a) * L, y: py + Math.cos(a) * L });
    // 關節的位置（人偶自己的座標，未縮放）
    const rot = (p) => { const c = Math.cos(P.tilt), s = Math.sin(P.tilt); return { x: p.x * c - p.y * s, y: p.x * s + p.y * c + P.bob }; };
    const arms = SH.map(([side, px, py], i) => { const a = i ? P.ra : P.la, b = i ? P.rb : P.lb, e = seg(px, py, side, a, 30), h = seg(e.x, e.y, side, a + b, 28); return { side, s: { x: px, y: py }, e, h }; });
    const legs = HP.map(([side, px, py], i) => { const a = i ? P.rt : P.lt, b = i ? P.rk : P.lk, kn = seg(px, py, side, a, 28), ft = seg(kn.x, kn.y, side, a + b, 28); return { side, s: { x: px, y: py }, kn, ft }; });
    const W = (p) => { const q = rot(p); return { x: x + q.x * S * sxx, y: y + q.y * S }; };       // 換成畫面座標
    ctx.save();
    if (o.sel) { ctx.strokeStyle = "#ffd84a"; ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.ellipse(x, y + 34, 26, 9, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
    // 殘影（o.ghost＝顏色）：整隻人偶塗成那個顏色，不畫影子、配飾、絲線
    const GH = o.ghost, WD = GH || WOOD, WE = GH || WOOD_E;
    if (!GH) { ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.beginPath(); ctx.ellipse(x, y + 36, 16, 5, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.strokeStyle = WE; ctx.fillStyle = WD;
    const limb = (a, b, w) => {      // 一節：兩個關節之間的圓角長條
      const A = W(a), B = W(b);
      ctx.lineWidth = w * S + 3; ctx.strokeStyle = WE; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
      ctx.lineWidth = w * S; ctx.strokeStyle = WD; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
    };
    const joint = (p) => { const q = W(p); ctx.fillStyle = WE; ctx.beginPath(); ctx.arc(q.x, q.y, 1.8, 0, Math.PI * 2); ctx.fill(); };
    const poly = (pts) => { ctx.beginPath(); pts.forEach((p, i) => { const q = W(p); if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }); ctx.closePath(); ctx.fillStyle = WD; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = WE; ctx.stroke(); };
    const rk = GH ? "ghost" : (o.role || "butler");
    const fillPoly = (pts, fill, stroke, lw = 1.4) => { ctx.beginPath(); pts.forEach((p, i) => { const q = W(p); if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); } };
    // 保鑣的短披風（在身體後面）
    if (rk === "guard") { const sw = Math.sin(ph * 1.3) * 3; fillPoly([{ x: -22, y: -28 }, { x: 22, y: -28 }, { x: 26 + sw, y: 14 }, { x: -26 + sw, y: 14 }], "#7a1a2a", "#4a0a14"); }
    // 腳（大腿、小腿）
    for (const l of legs) { limb(l.s, l.kn, 13); limb(l.kn, l.ft, 8); joint(l.kn); }
    // 腰、胸口（倒三角形）
    poly([{ x: -14, y: 6 }, { x: 14, y: 6 }, { x: 14, y: 18 }, { x: -14, y: 18 }]);
    poly([{ x: -24, y: -30 }, { x: 24, y: -30 }, { x: 0, y: 6 }]);
    // 女僕的圍裙（白色＋荷葉邊）
    if (rk === "maid") { fillPoly([{ x: -9, y: -10 }, { x: 9, y: -10 }, { x: 15, y: 24 }, { x: -15, y: 24 }], "#fbf8f0", "#c8b8a8"); for (let k = -15; k < 15; k += 6) { const q = W({ x: k + 3, y: 24 }); ctx.fillStyle = "#fbf8f0"; ctx.beginPath(); ctx.arc(q.x, q.y, 1.8, 0, Math.PI); ctx.fill(); } }
    // 保鑣的金色肩章
    if (rk === "guard") for (const sx2 of [-1, 1]) fillPoly([{ x: sx2 * 18, y: -33 }, { x: sx2 * 30, y: -33 }, { x: sx2 * 30, y: -26 }, { x: sx2 * 18, y: -26 }], "#e8c84a", "#a8801a");
    // 管家的黑色領結
    if (rk === "butler") { fillPoly([{ x: 0, y: -31 }, { x: -9, y: -36 }, { x: -9, y: -26 }], "#1d1d22"); fillPoly([{ x: 0, y: -31 }, { x: 9, y: -36 }, { x: 9, y: -26 }], "#1d1d22"); }
    // 手（上臂、前臂）
    for (const a of arms) { limb(a.s, a.e, 9); limb(a.e, a.h, 8); joint(a.e); }
    // 武器（右手）：保鑣＝白手套（兩手）、管家＝西洋劍、女僕＝菜刀
    {
      const A = arms[1], He = W(A.e), Hh = W(A.h), L = Math.hypot(Hh.x - He.x, Hh.y - He.y) || 1, ux = (Hh.x - He.x) / L, uy = (Hh.y - He.y) / L;
      if (rk === "guard") for (const a of arms) { const q = W(a.h); ctx.fillStyle = "#fbfbf8"; ctx.strokeStyle = "#9a9a9a"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(q.x, q.y, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      if (rk === "butler") { ctx.strokeStyle = "#e8ecf4"; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(Hh.x, Hh.y); ctx.lineTo(Hh.x + ux * 28, Hh.y + uy * 28); ctx.stroke(); ctx.strokeStyle = "#c8a020"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(Hh.x + ux * 2, Hh.y + uy * 2, 3.2, 0, Math.PI * 2); ctx.stroke(); }
      if (rk === "maid") { const px = -uy, py = ux; ctx.fillStyle = "#5a3a2a"; ctx.beginPath(); ctx.moveTo(Hh.x - ux * 3, Hh.y - uy * 3); ctx.lineTo(Hh.x + ux * 3, Hh.y + uy * 3); ctx.lineWidth = 3; ctx.strokeStyle = "#5a3a2a"; ctx.stroke(); ctx.fillStyle = "#dfe4ea"; ctx.strokeStyle = "#8a96a4"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(Hh.x + ux * 3, Hh.y + uy * 3); ctx.lineTo(Hh.x + ux * 15, Hh.y + uy * 15); ctx.lineTo(Hh.x + ux * 15 + px * 6, Hh.y + uy * 15 + py * 6); ctx.lineTo(Hh.x + ux * 3 + px * 6, Hh.y + uy * 3 + py * 6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    }
    // 頭（菱形，跟著身體歪一點）
    const hc = { x: 0, y: -56 }, ht = P.tilt * 1.5;
    poly([{ x: hc.x + Math.sin(ht) * 22, y: -78 }, { x: 20, y: -56 }, { x: hc.x - Math.sin(ht) * 4, y: -34 }, { x: -20, y: -56 }]);
    // 頭上的配飾：保鑣＝軍帽、管家＝單片眼鏡、女僕＝荷葉邊頭飾
    if (rk === "guard") { const tx = Math.sin(ht) * 22; fillPoly([{ x: tx - 13, y: -72 }, { x: tx + 13, y: -72 }, { x: tx + 10, y: -86 }, { x: tx - 10, y: -86 }], "#1e2a4a", "#0a1020"); fillPoly([{ x: tx - 17, y: -73 }, { x: tx + 17, y: -73 }, { x: tx + 17, y: -69 }, { x: tx - 17, y: -69 }], "#14182a"); const q = W({ x: tx, y: -79 }); ctx.fillStyle = "#e8c84a"; ctx.beginPath(); ctx.arc(q.x, q.y, 1.6, 0, Math.PI * 2); ctx.fill(); }
    if (rk === "butler") { const q = W({ x: 8, y: -56 }); ctx.strokeStyle = "#c8a020"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(q.x, q.y, 3.6, 0, Math.PI * 2); ctx.stroke(); const c2 = W({ x: 12, y: -40 }); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(q.x + 3, q.y + 2); ctx.quadraticCurveTo(q.x + 6, (q.y + c2.y) / 2 + 3, c2.x, c2.y); ctx.stroke(); }
    if (rk === "maid") { const tx = Math.sin(ht) * 22; for (let k = -2; k <= 2; k++) { const q = W({ x: tx * 0.6 + k * 5, y: -70 + Math.abs(k) * 2.5 }); ctx.fillStyle = "#fbf8f0"; ctx.strokeStyle = "#c8b8a8"; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(q.x, q.y, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); } }
    // 絲線：從織夢的手連到頭頂和兩隻手（跟著動作一起動）
    if (o.from && !o.bow && !GH) {
      const pts = [W({ x: Math.sin(ht) * 22, y: -78 }), W(arms[0].h), W(arms[1].h)], F = o.from;
      ctx.lineWidth = 1; ctx.strokeStyle = STRING;
      for (const [i, q] of pts.entries()) {
        const mx = (F.x + q.x) / 2 + Math.sin(t / 500 + i) * 6, my = Math.min(F.y, q.y) - 50 - i * 8;
        ctx.beginPath(); ctx.moveTo(F.x, F.y); ctx.quadraticCurveTo(mx, my, q.x, q.y); ctx.stroke();
      }
    }
    ctx.restore();
  }
  C.drawDollArt = drawDoll;          // 時空用（探路的人偶）
  R.CHARACTERS[C.id] = C;
})();
