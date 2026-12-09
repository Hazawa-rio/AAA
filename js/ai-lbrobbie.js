/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/ai-lbrobbie.js": "20261206180851" });
// Boss：洛比（#LB51726 洛比遊戲秀・最後一個遊戲；使用者 11/29）
//   羽化失敗的蝴蝶吊著威亞在攝影棚的天上飛。
//   威亞：在天上的時候，打洛比的傷害全部算在威亞上（redirect）。威亞壞掉 → 洛比掉下來摔暈 wire.stun 次行動（不能動、受到的傷害 ×1.5）→ 醒來重新掛上威亞（威亞回到 regrab 的比例）
//   衍生物（每 spawn.every 回合，場上最多 spawn.max 隻）：
//     大麻煩（lbCannon）：丟到地上，不能動，會射擊（lbTurret）
//     新守衛（lbRedGuard）：丟到地上，會追人（wolf）
//     壞心眼（lbScorp）、轉不停（lbSaw）：洛比拿在手上當武器（毒尾、鏈鋸），用兩次之後丟到地上——在地上不能動（lbInert）
//   吃掉衍生物：生命低於 eat.below 時，飛下來吃掉地上的一隻衍生物，回復 eat.heal 的最大生命
//   不死之身：生命歸零＝退化（戰鬥勝利；之後的劇情在 js/worlds/lb51726-final.js）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.AI = R.AI || {};
  const SPAWN_LINES = {
    lbCannon: "（洛比的肚子鼓起來，吐出一隻掛滿警告標誌的毛毛蟲——「大麻煩」被丟到了地上）",
    lbRedGuard: "（洛比吐出一隻紅色的、睜著眼睛的蓋德——「新守衛」落地之後，三張嘴一起笑了）",
    lbScorp: "（洛比吐出一隻長著毒尾的紫色毛毛蟲，用腳抓住——「壞心眼」被當成了武器）",
    lbSaw: "（洛比吐出一條長著鋸齒的橘色毛毛蟲，用腳抓住——「轉不停」開始轉了）",
  };
  const WEAPON = { lbScorp: "sting", lbSaw: "saw" };
  // 攻擊的動作（畫在 js/enemy-art-lb.js）：t0＝開始、hit＝打下去的時間（紅框倒數結束）、end＝收回來
  //   prob＝三根口器（收回去蓄力 → 一起吐出去）；dive＝收起翅膀 → 張開衝出去；sting＝把壞心眼往後拉 → 毒尾刺出去；saw＝把轉不停舉高 → 甩到紅圈上再拉回來
  function anim(u, kind, ang, reaction, extra = {}) {
    const t0 = performance.now(), hit = t0 + reaction * 1000;
    u.facing = ang;
    u.state.anim = { kind, ang, t0, hit, end: hit + 650, weapon: u.state.weapon, ...extra };
  }
  R.AI.lbRobbie = {
    init(b, u) {
      const W = u.def.wire;
      u.state.air = true; u.state.wire = W.hp; u.state.wireMax = W.hp; u.state.stun = 0; u.state.callAt = 1; u.state.weapon = null; u.state.uses = 0;
      u.state.ingest = u.def.ingest?.first || 0;      // 攝取：開戰時連續幾次（玩家的回合）
    },
    // 輪到玩家的時候：還有攝取的次數 → 整個攝影棚暗下來
    onAnyTurnStart(b, u, who) {
      if (who !== b.player || !u.alive || !(u.state.ingest > 0) || !u.state.air || b.ingest) return;
      u.state.ingest--;
      R.LbIngest.start(b, u);
    },
    // 在天上：傷害打在威亞上
    redirect(b, u, amount) {
      const S = u.state;
      if (!S.air) return amount;
      S.wire = Math.max(0, S.wire - amount);
      b.say(`威亞受到 ${amount} 點傷害（還剩 ${S.wire} / ${S.wireMax}）`);
      b.emit({ type: "buff", unit: u, text: `威亞 −${amount}`, color: "#9aa0b0" });
      if (S.wire <= 0) this.fall(b, u);
      return 0;
    },
    fall(b, u) {
      const S = u.state;
      S.air = false; S.stun = u.def.wire.stun;
      if (S.weapon) { this.drop(b, u); }
      b.say(`威亞斷了——${u.name} 從天上掉下來，摔暈了！（受到的傷害 ×${u.def.wire.stunMult}）`);
      b.emit({ type: "bossUlt", unit: u, text: "威亞斷了", style: "fall" });
      b.emit({ type: "sfx", sound: "sounds/bastian-impact-2.mp3" });
      setTimeout(() => b.emit({ type: "bossUltEnd" }), 1100);
    },
    // 手上的武器丟到地上（不能動）
    drop(b, u) {
      const S = u.state, A = b.cfg.arena;
      const e = b.summonEnemy(S.weapon, Math.min(A.w - 80, Math.max(80, u.x + (Math.random() - 0.5) * 160)), Math.min(A.h - 80, Math.max(80, u.y + 60)));
      e.state.dropped = true;
      b.say(`${u.name} 把用完的${e.name}丟到地上——${e.name}在地上動也不動`);
      S.weapon = null; S.uses = 0;
    },
    async takeTurn(b, u) {
      const S = u.state, D = u.def;
      // 摔暈：跳過這次行動
      if (S.stun > 0) {
        S.stun--;
        if (S.stun > 0) { b.say(`${u.name} 摔暈了，躺在地上抽動`); b.emit({ type: "buff", unit: u, text: "摔暈", color: "#ffd84a" }); u.ap = 0; return; }
        S.air = true; S.wire = Math.round(S.wireMax * D.wire.regrab);
        b.say(`${u.name} 爬起來，把斷掉的威亞重新勾在背上——又飛起來了！（威亞 ${S.wire} / ${S.wireMax}）`);
        b.emit({ type: "buff", unit: u, text: "重新飛起來", color: "#c8102a" });
        // 重新飛起來之後：攝影棚的燈要熄了（下一次輪到玩家＝攝取）
        if (D.ingest?.after) { S.ingest = D.ingest.after; b.say("攝影棚的燈一盞一盞熄掉了……"); u.ap = 0; await b.wait(0.6); return; }
        await b.wait(0.6);
      }
      // 還有攝取沒做完：洛比躲在黑暗裡，不出手
      if (S.ingest > 0) { b.say(`${u.name} 躲進了黑暗裡`); u.ap = 0; await b.wait(0.4); return; }
      let guard = 0;
      while (u.ap > 0 && u.alive && !b.dead && b.phase !== "over" && guard++ < 8) {
        const t = b.aggroTarget(u);
        if (!t) break;
        const d = R.dist(u.x, u.y, t.x, t.y);
        const kids = b.enemies().filter((e) => D.spawn.kinds.includes(e.kind));
        if (u.hp < u.maxHp * D.eat.below && kids.length && u.ap >= D.eat.ap) { await this.eat(b, u, kids); }
        else if (b.round >= S.callAt && kids.length < D.spawn.max && !S.weapon && u.ap >= D.spawn.ap) await this.spawn(b, u);
        else if (S.weapon && u.ap >= 2) await this.weaponAttack(b, u, t);
        else if (d > 520 && u.ap >= 1) { if (!b.enemyMoveToward(u, t, 300)) break; }
        else if (u.ap >= D.dive.ap && Math.random() < 0.45) await this.dive(b, u, t);
        else if (u.ap >= D.proboscis.ap) await this.proboscis(b, u, t);
        else break;
        b.emit();
        if (u.ap > 0) await b.wait(b.cfg.aiDelay);
      }
      u.ap = 0;
    },
    async spawn(b, u) {
      const D = u.def.spawn, S = u.state, A = b.cfg.arena;
      b.enemySpend(u, D.ap);
      S.callAt = b.round + D.every;
      const kind = D.kinds[Math.floor(Math.random() * D.kinds.length)];
      b.say(SPAWN_LINES[kind]);
      b.emit({ type: "sfx", sound: "sounds/youyan-flesh.mp3" });
      if (WEAPON[kind]) { S.weapon = kind; S.uses = 2; b.emit({ type: "buff", unit: u, text: kind === "lbScorp" ? "壞心眼" : "轉不停", color: "#9a4aa0" }); await b.wait(0.5); return; }
      const a = Math.random() * Math.PI * 2;
      b.summonEnemy(kind, Math.min(A.w - 90, Math.max(90, u.x + Math.cos(a) * 160)), Math.min(A.h - 90, Math.max(110, u.y + 120 + Math.sin(a) * 80)));
      await b.wait(0.5);
    },
    async eat(b, u, kids) {
      const D = u.def.eat;
      const e = kids.slice().sort((a, c) => R.dist(a.x, a.y, u.x, u.y) - R.dist(c.x, c.y, u.x, u.y))[0];
      b.enemySpend(u, D.ap);
      b.say(`${u.name} 飛下來，一口咬住${e.name}——`);
      u.x = e.x; u.y = Math.max(80, e.y - 30);
      b.emit({ type: "move", unit: u });
      b.emit({ type: "sfx", sound: "sounds/wolf-bite.mp3" });
      await b.wait(0.5);
      if (!e.alive || !u.alive) return;
      e.hp = 0; e.keepAlive = false;
      b.emit({ type: "death", unit: e });
      b.onDeath(e);
      b.heal(u, Math.round(u.maxHp * D.heal), "（吃掉衍生物）");
      b.say(`${u.name} 把${e.name}吞下去了`);
    },
    async proboscis(b, u, t) {
      const D = u.def.proboscis;
      b.enemySpend(u, D.ap);
      const a0 = Math.atan2(t.y - u.y, t.x - u.x);
      anim(u, "prob", a0, D.reaction, { spread: D.spread, len: D.length, n: 3 });
      b.say(`${u.name} 吐出三根口器！`);
      await Promise.all([-1, 0, 1].map((k, i) => b.wait(i * 0.1).then(() => b.telegraph(u, { shape: "rect", x: u.x, y: u.y, ang: a0 + k * D.spread, length: D.length, width: D.width, reaction: D.reaction },
        { base: D.base, sound: i ? null : D.sound, label: `${u.name}的${D.name}`, quiet: i > 0 }))));
    },
    async dive(b, u, t) {
      const D = u.def.dive, A = b.cfg.arena;
      b.enemySpend(u, D.ap);
      const ang = Math.atan2(t.y - u.y, t.x - u.x);
      anim(u, "dive", ang, D.reaction);
      b.say(`${u.name} 收起翅膀——${D.name}！`);
      const hit = await b.telegraph(u, { shape: "rect", x: u.x, y: u.y, ang, length: D.length, width: D.width, reaction: D.reaction }, { base: D.base, sound: D.sound, label: `${u.name}的${D.name}` });
      void hit;
      if (!u.alive) return;
      const L = Math.min(D.length * 0.8, R.dist(u.x, u.y, t.x, t.y) + 60);
      u.x = Math.min(A.w - 80, Math.max(80, u.x + Math.cos(ang) * L)); u.y = Math.min(A.h - 80, Math.max(80, u.y + Math.sin(ang) * L));
      u.facing = ang;
      b.emit({ type: "move", unit: u });
    },
    async weaponAttack(b, u, t) {
      const S = u.state, D = u.def;
      if (S.weapon === "lbScorp") {
        const W = D.sting, ang = Math.atan2(t.y - u.y, t.x - u.x);
        b.enemySpend(u, W.ap);
        anim(u, "sting", ang, W.reaction, { len: W.length });
        b.say(`${u.name} 甩出壞心眼——毒尾刺了過來！`);
        await b.telegraph(u, { shape: "rect", x: u.x, y: u.y, ang, length: W.length, width: W.width, reaction: W.reaction }, { base: W.base, sound: W.sound, label: W.name });
      } else {
        const W = D.saw;
        b.enemySpend(u, W.ap);
        anim(u, "saw", Math.atan2(t.y - u.y, t.x - u.x), W.reaction, { tx: t.x, ty: t.y });
        b.say(`${u.name} 把轉不停甩下來——鏈鋸轉個不停！`);
        await b.telegraph(u, { shape: "circle", x: t.x, y: t.y, radius: W.radius, reaction: W.reaction }, { base: W.base, sound: W.sound, label: W.name });
      }
      if (--S.uses <= 0 && u.alive) this.drop(b, u);
    },
  };
  // 大麻煩：不能動，轉向你射擊
  R.AI.lbTurret = {
    async takeTurn(b, u) {
      const D = u.def.shot;
      let guard = 0;
      while (u.ap >= D.ap && u.alive && !b.dead && b.phase !== "over" && guard++ < 4) {
        const t = b.aggroTarget(u); if (!t) break;
        const ang = Math.atan2(t.y - u.y, t.x - u.x);
        b.enemySpend(u, D.ap); u.facing = ang;
        b.say(`${u.name} 的砲管轉過來了！`);
        await b.telegraph(u, { shape: "rect", x: u.x, y: u.y, ang, length: D.length, width: D.width, reaction: D.reaction }, { base: D.base, sound: D.sound, label: `${u.name}的${D.name}` });
        b.emit();
        if (u.ap > 0) await b.wait(b.cfg.aiDelay);
      }
      u.ap = 0;
    },
  };
  // 壞心眼、轉不停：在地上不能動
  R.AI.lbInert = {
    async takeTurn(b, u) { b.say(`${u.name} 躺在地上，動也不動`); u.ap = 0; },
  };

  // ===== 攝取（使用者 12/2～12/3）=====
  //   輪到玩家的時候整個攝影棚變黑：玩家只能移動（照樣花行動點；用完也不會結束回合），移動滑鼠轉動手電筒（不花行動點）
  //   即時進行：洛比在黑暗裡繞著玩家慢慢逼近（往手電筒照不到的那一側繞）；越近心跳越快、越大聲，左右聲道提示方向
  //   被光照住 see 秒＝找到：洛比慢慢後退回黑暗裡（退到 safe 外、而且不在光裡，才重新逼近）
  //   洛比靠到撲擊距離、又沒被照到 → 預兆（心跳停止、一片寂靜，最後 0.3 秒閃一下眼睛）→ 還是沒照到就撲上來（最大生命的 60%）
  //   新守衛在黑暗裡也會動、也有（比較弱的）心跳、眼睛也會反光，用來干擾判斷；照到牠洛比不會後退
  //   撐過 time 秒＝這次攝取結束，回合結束
  const now = () => performance.now();
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const LI = (R.LbIngest = {
    start(b, u) {
      const D = u.def.ingest, p = b.player, A = b.cfg.arena, t0 = now();
      // 洛比先躲到離玩家最遠的那一邊
      const a = Math.atan2(A.h / 2 - p.y, A.w / 2 - p.x) + (Math.random() - 0.5) * 0.8;
      u.x = clampX(b, p.x + Math.cos(a) * 520); u.y = clampY(b, p.y + Math.sin(a) * 420);
      const I = (b.ingest = { u, D, t0, until: t0 + D.time * 1000, mode: "stalk", litT: 0, orbit: Math.random() < 0.5 ? 1 : -1, wobbleAt: t0 + 2500, aim: Math.atan2(u.y - p.y, u.x - p.x) + Math.PI, glint: new Map(), glintAt: new Map(), omenEnd: 0, coolEnd: 0, flash: 0, found: 0, pounces: 0, guards: new Map() });
      b.moveOnly = true; b.moveOnlyText = "攝取中：只能移動，移動滑鼠轉動手電筒";
      b.holdTurn = `攝取中：撐過黑暗才會結束（還剩 ${D.time} 秒）`;
      b.say(`燈全滅了——${u.name} 在黑暗裡某個地方。撐過 ${D.time} 秒！（只能移動；移動滑鼠轉動手電筒，用光照住他）`);
      b.emit({ type: "sfx", sound: "sounds/bastian-impact-2.mp3", rate: 0.6 });
      b.emit({ type: "move", unit: u });
      let last = t0;
      I.timer = setInterval(() => { const t = now(); try { LI.tick(b, I, Math.min(0.1, (t - last) / 1000), t); } catch (e) { console.error(e); LI.stop(b, I); } last = t; }, 40);
    },
    lit(b, I, x, y) {
      const p = b.player, D = I.D, d = R.dist(p.x, p.y, x, y);
      if (d <= D.glow + 30) return true;
      if (d > D.reach) return false;
      return Math.abs(wrap(Math.atan2(y - p.y, x - p.x) - I.aim)) <= (D.cone * Math.PI) / 360;
    },
    tick(b, I, dt, t) {
      const u = I.u, p = b.player, D = I.D;
      if (b.dead || b.phase === "over" || !p.alive || !u.alive || b.ingest !== I) return LI.stop(b, I);
      if (t >= I.until) return LI.finish(b, I);
      b.holdTurn = `攝取中：撐過黑暗才會結束（還剩 ${Math.ceil((I.until - t) / 1000)} 秒）`;
      const lit = LI.lit(b, I, u.x, u.y) || LI.lit(b, I, u.x, u.y - 80);
      I.litT = lit ? I.litT + dt : Math.max(0, I.litT - dt * 2);
      const d = R.dist(u.x, u.y, p.x, p.y), rx = (u.x - p.x) / (d || 1), ry = (u.y - p.y) / (d || 1);
      const go = (vx, vy, sp) => { const n = Math.hypot(vx, vy) || 1; u.x = clampX(b, u.x + (vx / n) * sp * dt); u.y = clampY(b, u.y + (vy / n) * sp * dt); u.facing = Math.atan2(vy, vx); };
      if (I.mode === "stalk") {
        if (I.litT >= D.see) { I.mode = "back"; I.found++; I.flash = t; b.say(`照到了！${u.name} 縮著身子，慢慢退回黑暗裡`); b.emit({ type: "sfx", sound: "sounds/youyan-flesh.mp3", rate: 0.8 }); }
        else if (d <= D.range && !lit) { I.mode = "omen"; I.omenEnd = t + D.omen * 1000; }
        else {
          // 往手電筒的背面繞過去：在光的前面多繞一點，到了背後就直直靠近
          if (t > I.wobbleAt) { I.wobbleAt = t + 2500 + Math.random() * 2500; if (Math.random() < 0.35) I.orbit *= -1; }
          const diff = wrap(Math.atan2(ry, rx) - I.aim), side = Math.abs(diff) < Math.PI * 0.6 ? Math.sign(diff || I.orbit) : I.orbit;
          const front = Math.abs(diff) < Math.PI * 0.5, inn = front ? 0.35 : 1, tan = front ? 1 : 0.35;
          go(-rx * inn + -ry * side * tan, -ry * inn + rx * side * tan, D.speed);
        }
      } else if (I.mode === "omen") {
        if (I.litT >= D.see) { I.mode = "back"; I.found++; I.flash = t; b.say(`在 ${u.name} 撲上來之前照到他了！`); b.emit({ type: "sfx", sound: "sounds/youyan-flesh.mp3", rate: 0.8 }); }
        else if (t >= I.omenEnd) LI.pounce(b, I, t);
      } else if (I.mode === "back") {
        if (d >= D.safe && !lit) I.mode = "stalk";
        else { const bx = u.x, by = u.y; go(rx, ry, D.back); if (Math.hypot(u.x - bx, u.y - by) < D.back * dt * 0.3) go(-ry * I.orbit, rx * I.orbit, D.back); }   // 退到牆邊：往旁邊滑
      } else if (I.mode === "cool") {
        if (t >= I.coolEnd) I.mode = "stalk";
        else go(rx, ry, 170);
      }
      // 新守衛：在黑暗裡繞著玩家打轉（不出手），干擾判斷
      for (const g of b.enemies()) {
        if (g.kind !== "lbRedGuard" || !g.alive) continue;
        let G = I.guards.get(g.id); if (!G) I.guards.set(g.id, (G = { orbit: Math.random() < 0.5 ? 1 : -1, want: 150 + Math.random() * 120 }));
        const gd = R.dist(g.x, g.y, p.x, p.y), gx = (g.x - p.x) / (gd || 1), gy = (g.y - p.y) / (gd || 1), inn = gd > G.want ? 1 : -0.4;
        const vx = -gx * inn - gy * G.orbit * 0.8, vy = -gy * inn + gx * G.orbit * 0.8, n = Math.hypot(vx, vy) || 1;
        g.x = clampX(b, g.x + (vx / n) * D.guardSpeed * dt); g.y = clampY(b, g.y + (vy / n) * D.guardSpeed * dt); g.facing = Math.atan2(vy, vx);
      }
      // 眼睛的反光：洛比和新守衛隔一陣子閃一下（預兆時洛比不閃，最後 0.3 秒才閃）
      for (const e of [u, ...b.enemies().filter((g) => g.kind === "lbRedGuard" && g.alive)]) {
        if (!I.glintAt.has(e.id)) I.glintAt.set(e.id, t + 1200 + Math.random() * 3000);
        if (e === u && I.mode === "omen") { if (t > I.omenEnd - 300) I.glint.set(e.id, I.omenEnd); continue; }
        if (t > I.glintAt.get(e.id)) { I.glint.set(e.id, t + 320); I.glintAt.set(e.id, t + 2400 + Math.random() * 2600); }
      }
    },
    pounce(b, I, t) {
      const u = I.u, p = b.player, D = I.D;
      I.mode = "cool"; I.coolEnd = t + D.cool * 1000; I.pounces++; I.pounceAt = t;
      u.x = clampX(b, p.x + (u.x - p.x) * 0.4); u.y = clampY(b, p.y + (u.y - p.y) * 0.4);
      b.say(`${u.name} 從黑暗裡撲了上來！`);
      b.emit({ type: "sfx", sound: "sounds/wolf-pounce.mp3" });
      b.emit({ type: "sfx", sound: "sounds/wolf-bite.mp3", delay: 0.12 });
      // 最大生命的 pounce 比例：反推傷害公式的基礎值（防禦、寶物的減傷照樣算）
      const want = Math.round(p.maxHp * D.pounce), base = (want + b.defOf(p)) / (1 + u.atk / 100);
      b.damage(u, p, base, 1, "（撲擊）");
      b.checkEnd();
      b.emit();
    },
    finish(b, I) {
      const u = I.u;
      LI.stop(b, I);
      b.say(`燈一盞一盞亮了回來——撐過了攝取！（找到 ${u.name} ${I.found} 次、被撲 ${I.pounces} 次）`);
      b.emit({ type: "move", unit: u });
      if (b.phase === "player" && b.current === b.player && !b.dead) { b.char.onTurnEnd?.(b, b.player); b.nextTurn(); }
      else b.emit();
    },
    stop(b, I) {
      clearInterval(I.timer);
      if (b.ingest === I) { b.ingest = null; b.moveOnly = false; b.moveOnlyText = null; b.holdTurn = null; }
    },

    // ---------- 畫面（js/config.js 的 Rm.lbFinal.drawTop 呼叫） ----------
    draw(ctx, t, b, H) {
      const I = b.ingest;
      if (!I) { LI._beat && (LI._beat = null); return; }
      const D = I.D, A = b.cfg.arena, p = H.pos(b.player);
      if (H.mouse.in) I.aim = Math.atan2(H.mouse.y - p.y, H.mouse.x - p.x);      // 手電筒跟著滑鼠
      // 黑暗：另外一張畫布塗黑，再把光挖掉
      const cv = (LI._cv = LI._cv || document.createElement("canvas"));
      if (cv.width !== A.w || cv.height !== A.h) { cv.width = A.w; cv.height = A.h; }
      const g = cv.getContext("2d");
      g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, A.w, A.h);
      const near = R.dist(I.u.x, I.u.y, b.player.x, b.player.y), close = Math.max(0, 1 - near / D.beat);
      g.fillStyle = "rgba(3,2,6,.99)"; g.fillRect(0, 0, A.w, A.h);
      g.globalCompositeOperation = "destination-out";
      const half = (D.cone * Math.PI) / 360, flick = 0.94 + Math.random() * 0.06;
      let gr = g.createRadialGradient(p.x, p.y, 10, p.x, p.y, D.reach);
      gr.addColorStop(0, `rgba(0,0,0,${flick})`); gr.addColorStop(0.75, "rgba(0,0,0,.85)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.beginPath(); g.moveTo(p.x, p.y); g.arc(p.x, p.y, D.reach, I.aim - half, I.aim + half); g.closePath(); g.fill();
      gr = g.createRadialGradient(p.x, p.y, 6, p.x, p.y, D.glow + 30); gr.addColorStop(0, "rgba(0,0,0,.9)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, D.glow + 30, 0, Math.PI * 2); g.fill();
      // 被撲的那一下：整隻洛比亮出來
      if (I.pounceAt && t - I.pounceAt < 500) { const q = H.pos(I.u); gr = g.createRadialGradient(q.x, q.y - 60, 20, q.x, q.y - 60, 180); gr.addColorStop(0, `rgba(0,0,0,${1 - (t - I.pounceAt) / 500})`); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(q.x - 200, q.y - 260, 400, 400); }
      ctx.drawImage(cv, 0, 0);
      // 手電筒的光暈（暖色）
      ctx.save(); ctx.globalCompositeOperation = "lighter"; gr = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, D.reach);
      gr.addColorStop(0, "rgba(255,230,160,.10)"); gr.addColorStop(1, "rgba(255,230,160,0)"); ctx.fillStyle = gr;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.arc(p.x, p.y, D.reach, I.aim - half, I.aim + half); ctx.closePath(); ctx.fill(); ctx.restore();
      // 移動範圍（淡淡的）
      if (b.player.ap > 0) H.circle(p.x, p.y, b.moveRadius(b.player), null, "rgba(255,255,255,.14)", 1.5, [5, 7]);
      // 眼睛的反光
      for (const [id, until] of I.glint) {
        if (t > until) continue;
        const e = b.units.find((x) => x.id === id); if (!e || !e.alive) continue;
        const q = H.pos(e), k = Math.sin(((until - t) / 320) * Math.PI), rob = e === I.u;
        const dir = Math.cos(e.facing ?? 0) >= 0 ? 1 : -1, ex = rob ? q.x + dir * 60 : q.x, ey = rob ? q.y - 150 : q.y - 10;
        ctx.save(); ctx.globalAlpha = Math.max(0, k); ctx.fillStyle = "#ff2a2a"; ctx.shadowColor = "#ff0000"; ctx.shadowBlur = 12;
        for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(ex + s * (rob ? 9 : 6), ey, rob ? 4 : 3, rob ? 2.4 : 2, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
      // 照到的那一下：白光一閃
      if (I.flash && t - I.flash < 250) { ctx.save(); ctx.globalAlpha = 0.25 * (1 - (t - I.flash) / 250); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, A.w, A.h); ctx.restore(); }
      // 心跳：越近越快；畫面邊緣跟著心跳泛紅
      const bpm = 60 + close * 100, silent = I.mode === "omen";
      const ph = ((t - I.t0) / 1000) * (bpm / 60) % 1, pulse = silent ? 0 : Math.max(0, 1 - ph * 5) + Math.max(0, 1 - Math.abs(ph - 0.25) * 6) * 0.6;
      if (close > 0 && !silent) {
        ctx.save(); const vg = ctx.createRadialGradient(A.w / 2, A.h / 2, A.h * 0.35, A.w / 2, A.h / 2, A.w * 0.65);
        vg.addColorStop(0, "rgba(120,0,10,0)"); vg.addColorStop(1, `rgba(140,0,14,${0.15 + close * 0.45 * pulse})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, A.w, A.h); ctx.restore();
      }
      LI.heart(t, I, b, H, close, bpm, silent);
      // 剩幾秒＋操作說明
      const left = Math.max(0, Math.ceil((I.until - t) / 1000));
      H.label(`攝取　撐過黑暗 ${left} 秒`, A.w / 2, A.h - 46, silent ? "#ff6a6a" : "#f0e0e0", 16);
      H.label("只能移動・移動滑鼠轉動手電筒・用光照住洛比", A.w / 2, A.h - 22, "rgba(240,220,220,.6)", 12);
    },
    // 心跳的聲音：用 WebAudio 合成兩下低頻（撲通），左右聲道跟著方向；新守衛的心跳比較小聲、節奏不一樣
    heart(t, I, b, H, close, bpm, silent) {
      if (H.muted()) return;
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const ac = (LI._ac = LI._ac || new AC()); if (ac.state === "suspended") ac.resume().catch(() => {});
      const S = (LI._beat = LI._beat || {});
      const src = [{ id: I.u.id, x: I.u.x, close, bpm, gain: 1, on: !silent && close > 0 }];
      for (const g of b.enemies()) if (g.kind === "lbRedGuard" && g.alive) { const c = Math.max(0, 1 - R.dist(g.x, g.y, b.player.x, b.player.y) / I.D.beat); src.push({ id: g.id, x: g.x, close: c, bpm: 70 + c * 70, gain: 0.45, on: c > 0 }); }
      for (const s of src) {
        if (!s.on) { delete S[s.id]; continue; }
        if (S[s.id] && t < S[s.id]) continue;
        S[s.id] = t + 60000 / s.bpm;
        const vol = H.volume() * s.gain * (0.18 + 0.82 * s.close), pan = Math.max(-1, Math.min(1, (s.x - b.player.x) / 320));
        for (const [dly, f, k] of [[0, 58, 1], [0.13, 50, 0.7]]) {
          const o = ac.createOscillator(), gn = ac.createGain(), pn = ac.createStereoPanner ? ac.createStereoPanner() : null, at = ac.currentTime + dly;
          o.type = "sine"; o.frequency.setValueAtTime(f * 1.6, at); o.frequency.exponentialRampToValueAtTime(f, at + 0.06);
          gn.gain.setValueAtTime(0.0001, at); gn.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * k), at + 0.015); gn.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
          o.connect(gn); if (pn) { pn.pan.value = pan; gn.connect(pn); pn.connect(ac.destination); } else gn.connect(ac.destination);
          o.start(at); o.stop(at + 0.25);
        }
      }
    },
  });
  function clampX(b, x) { return Math.min(b.cfg.arena.w - 70, Math.max(70, x)); }
  function clampY(b, y) { return Math.min(b.cfg.arena.h - 50, Math.max(150, y)); }
})();
