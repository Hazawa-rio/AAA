/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/mn06606.js": "20261230071108" });
// #MN06606 太多的面具（日式妖怪・C；使用者 12/29）：地圖在 js/maps/mn06606.js
//   正規化＝陪面靈氣演戲（使用者：用能面，但先讓玩家知道每張代表什麼；面靈氣情緒失控一點）
//     1. 能樂堂裡散落著六張能面（每一趟的位置隨機；其中 noumen.runners 張靠近時會自己滾走），走過去就撿起來
//        撿到的時候、入口的「能面的札」都會寫出每一張代表的心情
//     2. 六張都撿回來 → 點舞台上的面靈氣：它說一句心情，你選一張能面給它戴（R.BoardUI，theme: noh），共 noumen.rounds 回合
//     3. 戴錯 noumen.miss 次 → 面具們鬧起來 → 和面靈氣打一場（mnRiot；打贏也算，但獎勵比較少）
//   完成 → 寶物「翁的能面」
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS?.MN06606, Y = R.Yokai;
  if (!MAP || !Y) return;
  const KEYS = Y.MASKS;
  // 能面的小圖（對話框、牌桌裡用）
  const IMG = {};
  function maskImg(k) {
    if (IMG[k]) return IMG[k];
    const cv = document.createElement("canvas"); cv.width = 72; cv.height = 84;
    const c = cv.getContext("2d"); Y.nohMask(c, 36, 44, 30, k); IMG[k] = cv.toDataURL(); return IMG[k];
  }

  R.WorldHooks.MN06606 = function (api) {
    const { me, run, trip, save, esc, toast } = api, ctx = api.ctx();
    const D = Y.D.noumen || {}, M = D.masks || {}, ROUNDS = D.rounds || 5, MISS = D.miss || 3;
    const who = { name: "面靈氣", face: "面", color: "#8a5ab8" };
    const q = (trip.qdata.MN06606 = trip.qdata.MN06606 || { won: false, got: [], spots: null, round: 0, miss: 0, used: [], lastAt: 0 });
    if (!q.spots) { const S = MAP.maskSpots.slice().sort(() => Math.random() - 0.5).slice(0, KEYS.length); q.spots = KEYS.map((k, i) => ({ k, x: S[i][0], y: S[i][1], run: i < (D.runners ?? 2) })); save(); }
    const LB = run.lastBattle;
    if (LB && LB.room === "ykField" && LB.variant === "mnRiot" && LB.at > (q.lastAt || 0)) {
      q.lastAt = LB.at; q.miss = 0; q.round = 0; q.used = [];
      if (LB.result === "win" && !q.won) {
        q.won = true; q.byFight = true;
        const gold = D.fightGold ?? 50; run.gold += gold;
        const got = (D.fightItems || []).filter(([id, n]) => R.Bag?.add?.(run.items, id, n) > 0).map(([id, n]) => `${R.Bag.get(id)?.name || id} ×${n}`);
        setTimeout(() => api.dlg("面靈氣", who, esc(D.winFight || "") + "<br><br>" + esc(`得到 ${gold} 金幣${got.length ? "、" + got.join("、") : ""}（陪它演完戲的話，還會拿到寶物「翁的能面」）`), "", "", true), 700);
      }
      save();
    }
    const has = (k) => q.got.includes(k);
    const left = () => KEYS.filter((k) => !has(k)).length;
    function win() {
      q.won = true;
      let loot = "";
      if (R.Items?.LIST?.ykOkinaMask) { const g = R.Items.give(api.CH.id, "ykOkinaMask"); loot = "<br><br>" + esc(g.ok ? (g.stashed ? g.text : `得到寶物：${R.Items.LIST.ykOkinaMask.name}`) : g.text); }
      save(); setTimeout(() => { api.closePanel?.(); api.dlg("面靈氣", who, esc(D.win || "") + loot, "", "", true); }, 900);
    }
    // ===== 能面的札：每張代表什麼（入口的立牌；撿到的時候也會說） =====
    function signHtml() {
      return `<div class="mn-list">${KEYS.map((k) => `<div class="mn-card${has(k) ? " got" : ""}"><img src="${maskImg(k)}" alt=""><b>${esc(M[k].name)}</b><span>${esc(M[k].mean)}</span><small>${esc(M[k].tell)}</small></div>`).join("")}</div>`;
    }
    function openSign() {
      R.BoardUI.open(api, { title: "能面的札", theme: "noh", who: { name: "能面的札", face: "札", color: "#c8a040" }, text: esc("面靈氣的面具，每一張都代表一種心情。先記起來吧。"), body: signHtml(), foot: `<span class="muted">已經撿回 ${q.got.length} / ${KEYS.length} 張</span>` });
    }
    // ===== 舞台：陪面靈氣演戲 =====
    let cur = null, fb = "";
    function nextScene() {
      const pool = (D.scenes || []).map((s, i) => ({ k: s[0], t: s[1], i })).filter((s) => !q.used.includes(s.i));
      cur = pool[Math.floor(Math.random() * pool.length)] || { k: "okina", t: "……", i: -1 };
      if (cur.i >= 0) q.used.push(cur.i); save();
    }
    function openStage(feedback) {
      if (!cur) nextScene();
      const body = `<div class="mn-play"><p class="mn-line">${esc(cur.t)}</p>
        <div class="mn-pick">${KEYS.map((k) => `<button type="button" class="mn-btn" data-act="mnPick" data-m="${k}"><img src="${maskImg(k)}" alt=""><b>${esc(M[k].name)}</b><small>${esc(M[k].mean)}</small></button>`).join("")}</div></div>`;
      R.BoardUI.open(api, { title: "能舞台", theme: "noh", who, text: feedback ? esc(feedback) : esc("（面靈氣的臉空空的，等著你遞面具過去）"), body,
        foot: `<span>第 ${Math.min(q.round + 1, ROUNDS)} / ${ROUNDS} 幕</span><span class="mn-miss">戴錯 ${q.miss} / ${MISS}</span>` });
    }
    function pick(k) {
      if (!cur) return;
      const pickL = (a) => a[Math.floor(Math.random() * a.length)];
      if (k === cur.k) {
        q.round++; api.sfx?.("sounds/guan-chime.mp3"); cur = null; save();
        if (q.round >= ROUNDS) { R.BoardUI.open(api, { title: "能舞台", theme: "noh", who, text: esc(pickL(D.right || ["對！"])), body: `<p class="mn-line">（面靈氣戴著${esc(M[k].name)}，慢慢地停止了打轉）</p>` }); win(); return; }
        nextScene(); return openStage(pickL(D.right || ["對！"]));
      }
      q.miss++; save();
      if (q.miss >= MISS) {
        R.BoardUI.open(api, { title: "能舞台", theme: "noh", who, text: esc(D.riot || ""), body: `<p class="mn-line">（迴廊上的面具全部飛起來了！）</p>` });
        setTimeout(() => { api.closePanel?.(); api.ambushBattle("mnRiot"); }, 1800); return;
      }
      openStage(`${pickL(D.wrong || ["錯了！"])}（再仔細聽一次它說的話）`);
    }
    // ===== 畫面 =====
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#14121c"; ctx.fillRect(x0 - 100, y0 - 100, 1480, 920);
      ctx.fillStyle = "#c8c4b8"; ctx.fillRect(120, 160, MAP.w - 240, MAP.h - 220);      // 白洲的碎石
      for (let k = 0; k < 700; k++) { const hh = Y.hash(k, 61); ctx.fillStyle = hh % 2 ? "rgba(255,255,255,.55)" : "rgba(120,110,100,.4)"; ctx.fillRect(130 + (hh % (MAP.w - 260)), 170 + ((hh >> 8) % (MAP.h - 240)), 3, 2); }
      ctx.fillStyle = "rgba(10,10,40,.38)"; ctx.fillRect(120, 160, MAP.w - 240, MAP.h - 220);      // 夜
      for (const c of MAP.corridors) { Y.ground(ctx, "wood", c.x, c.y, c.w, c.h, now); ctx.fillStyle = "#3a2214"; ctx.fillRect(c.x - 6, c.y, 6, c.h); ctx.fillRect(c.x + c.w, c.y, 6, c.h); }
      const B = MAP.bridge; Y.ground(ctx, "wood", B.x, B.y, B.w, B.h, now); ctx.fillStyle = "#3a2214"; ctx.fillRect(B.x, B.y - 6, B.w, 6); ctx.fillRect(B.x, B.y + B.h, B.w, 6);
      for (let k = 0; k < 3; k++) { const px = B.x + 100 + k * 200; ctx.fillStyle = "#1e3a22"; ctx.beginPath(); ctx.moveTo(px - 26, B.y + B.h + 60); ctx.lineTo(px, B.y + B.h + 10); ctx.lineTo(px + 26, B.y + B.h + 60); ctx.fill(); }      // 橋掛前的小松
      const Mr = MAP.mirrorRoom; ctx.fillStyle = "#2a1a14"; ctx.fillRect(Mr.x, Mr.y, Mr.w, Mr.h); ctx.fillStyle = "#c8302a"; for (let k = 0; k < 5; k++) { ctx.fillStyle = ["#2a5a2a", "#f4ecd8", "#c8302a", "#e8c040", "#3a3a8a"][k]; ctx.fillRect(Mr.x + 20 + k * 36, Mr.y + 80, 36, 100); }      // 五色的揚幕
      api.text("鏡之間", Mr.x + Mr.w / 2, Mr.y + 50, "#e8d8b0", 13, 800);
      const S = MAP.stage; Y.ground(ctx, "wood", S.x, S.y, S.w, S.h, now); ctx.fillStyle = "rgba(255,230,170,.08)"; ctx.fillRect(S.x, S.y, S.w, S.h);
      ctx.fillStyle = "#2a1a10"; for (const [dx, dy] of [[0, 0], [S.w - 14, 0], [0, S.h - 14], [S.w - 14, S.h - 14]]) ctx.fillRect(S.x + dx, S.y + dy, 14, 14);      // 四根柱子
      // 鏡板的老松
      ctx.fillStyle = "#c8a060"; ctx.fillRect(S.x - 10, S.y - 60, S.w + 20, 60); ctx.fillStyle = "#2a4a2a"; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(S.x + 40 + k * 75, S.y - 28 + (k % 2) * 8, 46, 16, 0, 0, Math.PI * 2); ctx.fill(); } ctx.strokeStyle = "#4a2a14"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(S.x + S.w / 2, S.y); ctx.quadraticCurveTo(S.x + S.w / 2 - 30, S.y - 30, S.x + S.w / 2 + 40, S.y - 50); ctx.stroke();
      ctx.fillStyle = "#1a1210"; ctx.beginPath(); ctx.moveTo(S.x - 40, S.y - 60); ctx.lineTo(S.x + S.w / 2, S.y - 120); ctx.lineTo(S.x + S.w + 40, S.y - 60); ctx.closePath(); ctx.fill();      // 屋頂
      // 能面的札（立牌）
      const g = MAP.sign; ctx.fillStyle = "#5a3a1e"; ctx.fillRect(g.x - 4, g.y - 70, 8, 70); ctx.fillStyle = "#e8d8b0"; ctx.fillRect(g.x - 50, g.y - 120, 100, 56); ctx.strokeStyle = "#5a3a1e"; ctx.lineWidth = 3; ctx.strokeRect(g.x - 50, g.y - 120, 100, 56);
      KEYS.forEach((k, i) => Y.nohMask(ctx, g.x - 38 + i * 15, g.y - 92, 7, k)); api.text("能面的札", g.x, g.y - 128, "#ffe8b0", 12, 900);
      for (const [x, y] of [[300, 900], [2050, 1100], [900, 640], [1750, 400]]) Y.lantern(ctx, x, y, true, now, 0.7, "");
      const pt = MAP.portal; ctx.fillStyle = "#3a2214"; ctx.fillRect(pt.x - 46, pt.y - 90, 92, 90); ctx.fillStyle = "rgba(255,226,150,.35)"; ctx.fillRect(pt.x - 36, pt.y - 80, 72, 80);
    }
    function draw(now) {
      // 散落的能面
      for (const s of q.spots) {
        if (has(s.k)) continue;
        const bob = Math.sin(now / 400 + s.x) * 3;
        ctx.fillStyle = "rgba(200,180,255,.18)"; ctx.beginPath(); ctx.arc(s.x, s.y, 26, 0, Math.PI * 2); ctx.fill();
        Y.nohMask(ctx, s.x, s.y - 6 + bob, 14, s.k);
        if (Math.hypot(me.x - s.x, me.y - s.y) < 220) api.text(M[s.k]?.name || "", s.x, s.y - 30, "#f4ecd8", 12, 800);
      }
      // 面靈氣
      R.EnemyArt.ykMenreiki(ctx, { r: 30, alive: true, state: {} }, MAP.menreiki, now);
      api.text(q.won ? "面靈氣（安靜地練習換臉）" : `面靈氣　面具 ${q.got.length} / ${KEYS.length}`, MAP.menreiki.x, MAP.menreiki.y - 66, "#e8d0ff", 14, 900);
      if (!q.won && q.got.length >= KEYS.length && Math.hypot(me.x - MAP.menreiki.x, me.y - MAP.menreiki.y) < 260) api.text("點它開始演戲 ▲", MAP.menreiki.x, MAP.menreiki.y + 52, "#e8d0ff", 13, 900);
    }
    function update(dt) {
      for (const s of q.spots) {
        if (has(s.k)) continue;
        const d = Math.hypot(me.x - s.x, me.y - s.y);
        if (d < 38) { q.got.push(s.k); save(); api.sfx?.("sounds/guan-chime.mp3"); toast((D.pick || "撿回了【{m}】——{mean}").replace("{m}", M[s.k].name).replace("{mean}", M[s.k].mean)); if (!left()) setTimeout(() => toast("六張都撿回來了——回舞台找面靈氣吧"), 1600); continue; }
        // 會自己滾走的面具：靠近就往反方向滾（比玩家慢一點）
        if (s.run && d < 230) {
          const a = Math.atan2(s.y - me.y, s.x - me.x), sp = (me.speed || 240) * 0.62 * dt;
          for (const off of [0, 0.6, -0.6, 1.2, -1.2, 2]) { const nx = s.x + Math.cos(a + off) * sp, ny = s.y + Math.sin(a + off) * sp; if (!api.blocked(nx, ny, 16)) { s.x = nx; s.y = ny; break; } }
        }
      }
    }
    function drawEnemy(e, now, red) {
      const lead = Y.D.groups[e.kind]?.list?.[0]?.[0]; if (!lead || !R.EnemyArt[lead]) return false;
      R.EnemyArt[lead](ctx, { r: 22, alive: true, state: {}, def: R.CONFIG.enemies[lead] || {} }, { x: e.x, y: e.y }, now);
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 30, 0, Math.PI * 2); ctx.stroke(); }
      return true;
    }
    return {
      drawFloor, draw, update, drawEnemy,
      click(p) {
        const g = MAP.sign, Mk = MAP.menreiki;
        if (Math.hypot(p.x - g.x, p.y - (g.y - 80)) < 70) { api.goTo({ x: g.x, y: g.y + 30 }, { type: "hook", reach: 24, fn: openSign }); return true; }
        if (Math.hypot(p.x - Mk.x, p.y - Mk.y) < 70) {
          api.goTo({ x: Mk.x, y: Mk.y + 90 }, { type: "hook", reach: 24, fn: () => {
            if (q.won) return api.dlg("面靈氣", who, esc(D.done || ""));
            if (left()) return api.dlg("面靈氣", who, esc(q.got.length ? (D.need || "").replace("{n}", left()) : D.intro || ""), `<button type="button" class="ghost" data-act="mnSign">看能面的札</button>`, "", true);
            api.dlg("面靈氣", who, esc(D.ready || ""), `<button type="button" class="primary" data-act="mnStart">開始演戲</button><button type="button" class="ghost" data-act="mnSign">先看能面的札</button>`, "", true);
          } });
          return true;
        }
        return false;
      },
      act(a, b) {
        if (a === "mnSign") { openSign(); return true; }
        if (a === "mnStart") { openStage(); return true; }
        if (a === "mnPick") { pick(b.dataset.m); return true; }
        return false;
      },
      mini(dot) { dot(MAP.menreiki.x, MAP.menreiki.y, 6, q.won ? "#8a8a8a" : "#8a5ab8"); for (const s of q.spots) if (!has(s.k)) dot(s.x, s.y, 3, "#f4ecd8"); },
    };
  };
  MAP.normalizeProgress = (trip) => { const q = trip?.qdata?.MN06606; return q?.won ? 1 : Math.min(0.99, ((q?.got?.length || 0) / 6) * 0.5 + ((q?.round || 0) / 5) * 0.5); };
  MAP.normalized = (trip) => !!trip?.qdata?.MN06606?.won;
  MAP.normalizeText = (trip) => (trip?.qdata?.MN06606?.won ? (trip.qdata.MN06606.byFight ? "面靈氣鬧夠了" : "陪面靈氣演完了戲") : "撿回六張能面，陪面靈氣演戲（照它的心情遞對的面具）");
})();
