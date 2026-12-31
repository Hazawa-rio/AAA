/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/transit.js": "20270101013322" });
// 時空之間的通道（遊戲流程改版的第一步；使用者 12/4）
//   委託時空：一進來（主場景）就決定好地圖上固定的位置有哪些通往過渡時空的出口（每個 50%，至少一個），不再等委託做完（使用者 12/24：探索優先、更自由）。
//            出口出現時不做任何提示（使用者 12/6）；身上還有沒做完的委託時，走進去前會問一下
//   過渡時空：一個固定入口（MAP.arrive）；固定出口每次開一半（至少 2 個），再加 1 個隨機出口（目的地每次不同）
//            出口隨機出現：一個一個在不同的時間冒出來（過渡時空自己可以用 gate／ready 決定什麼時候出現、能不能走進去）
//   走出口＝先把這一趟做完的委託結算（時空幣、經驗、執照），生命、金幣、行囊跟著帶到下一個時空，不回酒館
//   進到委託時空：不預設接取（使用者 12/6）；地圖上標記可以接委託的委託人，走過去談話接（最多 3 張）
(function () {
  const R = (window.RPG = window.RPG || {});
  const RULE = { worldChance: 0.5, fixedOpen: 0.5, fixedMin: 2, random: 1, maxAccept: 3 };
  // 正規化進度（使用者 12/24：出口不被委託綁著，但也不能什麼都沒做就草草離開；玩家自己不知道出口在哪裡、出來了沒）
  //   在這個時空做的事累積成正規化進度；到門檻之前出口都不會出現（不提示、小地圖也不畫）
  //   打贏一場戰鬥 WIN、第一次跟一個人說話 TALK、委託推進一個進度 STEP、走進地圖上一塊新的區域 CELL（地圖切成大約 CELLS 塊）
  //   使用者 12/24 再補：正規化進度要更嚴格——委託時空要 60（走一圈地圖頂多 40，一定要再打幾場、跟人說話或推進委託）
  //   險地（從入口跑到出口）不用：跑到出口本身就是考驗；時空自己的玩法用 tx.bonus 加分
  const EXPLORE = { need: 60, needTransit: 20, WIN: 10, TALK: 3, STEP: 8, CELL: 1, CELLS: 40, CELL_MAX: 15 };      // CELL_MAX：走路最多只算 15 分（使用者 12/26：不用走遍整張地圖才滿）
  const NO_ENTER = ["SW00003", "AM06661"];          // 出發前有特別步驟的時空（推薦信、警告）：先不從通道進去
  const RANKS = ["C", "B", "A", "S", "SS", "SSS"];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const T = (R.Transit = {
    RULE, EXPLORE,
    // 這個時空的正規化進度（tx＝trip.tx）
    exploreScore(trip) {
      const tx = trip.tx || {}, CM = R.Commissions;
      let k = 0; for (const id of [...new Set([...(trip.accepted || []), ...(trip.done || [])])]) k += CM.progressOf(trip, id) || 0;
      // tx.bonus：時空自己的玩法加的（例如微波爐裡每撐過一個事件 +4）
      return (tx.wins || 0) * EXPLORE.WIN + (tx.talked || []).length * EXPLORE.TALK + k * EXPLORE.STEP + Math.min(EXPLORE.CELL_MAX, (tx.cells || []).length * EXPLORE.CELL) + (tx.bonus || 0);
    },
    exploreNeed(world) { const n = this.node(world); if (!n) return EXPLORE.need; return n.kind === "danger" ? 0 : EXPLORE.needTransit; },
    // 時空自己的正規化條件（例如黑白迷城：打倒敵方國王）：地圖的 normalized(trip)
    // 正規化的進度（0～1）：一條具體的進度條（使用者 12/25）。地圖有 normalizeProgress 就用它；只有 normalized（沒有條件，例如家具城）＝null（不畫進度條）
    //   使用者 12/27：過渡時空都移除正規化限制——出口照自己的時間冒出來，不用先正規化；也不畫正規化的進度條
    progress(trip) {
      if (this.isTransit(trip.world) && !this.isBranch(trip.world)) return null;
      const M = R.MAPS?.[trip.world];
      if (M?.normalizeProgress) return Math.max(0, Math.min(1, M.normalizeProgress(trip)));
      if (M?.normalized) return null;
      const need = this.exploreNeed(trip.world);
      return need <= 0 ? 1 : Math.min(1, this.exploreScore(trip) / need);
    },
    explored(trip) { if (this.isTransit(trip.world) && !this.isBranch(trip.world)) return true; const M = R.MAPS?.[trip.world]; if (M?.normalized) return !!M.normalized(trip); return this.exploreScore(trip) >= this.exploreNeed(trip.world); },
    node(id) { return R.WorldNet?.TRANSIT.find((t) => t.id === id) || null; },
    isTransit(id) { return !!this.node(id); },
    // 使用者 12/27：從某個時空分出來的過渡時空（南瓜王國、某一年的萬聖節…）＝有難度的普通時空：各自有正規化條件，正規化之後出口才出現
    //   （還是可以重複進去——「正規化後離開就不能再進」先不做）
    isBranch(id) { return !!this.node(id)?.branch; },
    // 能不能從通道進去：過渡時空要有地圖；委託時空要做好了、有地圖、不是戰役
    // 使用者 12/26：區分過渡／非過渡——正規化完畢並離開的非過渡時空，這輪冒險裡不能再進去（過渡時空可以一直重複走）
    sealed(id) { return !this.isTransit(id) && !!R.Adventure?.get()?.sealed?.includes(id); },
    playable(id) {
      if (this.isTransit(id)) return !!R.MAPS?.[id];
      if (this.sealed(id)) return false;
      const w = R.Commissions?.WORLDS[id];
      if (w?.needNormed && !(R.Bounty?.get?.()?.normed || []).includes(w.needNormed) && !R.Adventure?.get?.()?.sealed?.includes?.(w.needNormed)) return false;      // 使用者 12/29：例如豪飲後的妖王＝這一輪要先在大江山贏過酒吞童子
      return !!(w && w.ready !== false && !w.campaign && R.MAPS?.[id] && !NO_ENTER.includes(id));
    },
    name(id) { const n = this.node(id); if (n) return n.name; return R.Commissions?.WORLDS[id]?.name || id; },
    code(id) { return R.Commissions?.WORLDS?.[id]?.code || "#" + id.replace(/^#/, ""); },      // 有自己代號寫法的時空（例如 #いI31252）照資料
    // 委託時空：可能冒出哪些過渡時空的出口（時空網上連到這裡、而且做好了的過渡時空）
    //   enterFrom：只從這幾個時空進得去（例如南瓜王國：只有從萬聖節旅館的大門走出去才會到）
    // SSS 級時空（使用者 12/28）：只能從隨機出口離開，不會出現任何過渡時空的出口
    worldCandidates(world) { if (R.Commissions?.WORLDS?.[String(world || "").split("/")[0]]?.rank === "SSS") return []; return (R.WorldNet?.TRANSIT || []).filter((t) => (t.enterFrom === "*" ? !!R.Commissions?.WORLDS?.[world] && !R.Commissions.WORLDS[world].campaign : t.enterFrom ? t.enterFrom.includes(world) : t.links.includes(world)) && this.playable(t.id)); },      // enterFrom "*"：哪個時空都可能（例如樂透店）
    // 過渡時空：隨機出口可能通往的地方（連到這裡的、或同一圈附近做好了的時空）
    randomPool(id, exclude) {
      const n = this.node(id), ring = n?.ring ?? 0, net = R.WorldNet.build();
      const near = Object.values(net.nodes).filter((m) => Math.abs(m.ring - ring) <= 1.2 && m.id !== id).map((m) => m.id);
      return [...new Set([...(n?.links || []), ...near])].filter((x) => !exclude.includes(x) && this.playable(x));
    },
    // 一趟結算（不回酒館）：做完的委託拿到時空幣、經驗、執照；金幣和行囊記到這輪冒險
    settleHere(trip, run) {
      const CM = R.Commissions, P = R.Profile;
      if (!trip.accepted?.length) return { text: "", rank: null };
      const st = CM.settle(trip, false);
      P.addCoins(st.coins);
      if (st.xp && R.Progress) { const lv = R.Progress.addXp(trip.char, st.xp); if (lv.after > lv.before) run.fullHeal = true; }       // 升級：到下一個時空時生命補滿
      const rk = R.Adventure.finishTrip({ world: trip.world, done: trip.done, license: st.license, gold: run.gold, items: run.items, flags: trip.flags, failed: trip.failedQ || [] });
      const up = rk.before !== rk.after ? `，執照升到 ${rk.after}！` : "";
      return { text: st.coins || st.xp || st.license ? `上一個時空的委託結算：${CM.rewardText(st)}${up}` : "", rank: rk };
    },
    // 走進出口：結算、設定下一趟、換頁
    go(trip, run, to, opts = {}) {          // opts.accepted：帶著已經接下的委託過去（例如時空驛站的委託欄）
      if (this.leaving) return;          // 已經在走了（只走一次、只結算一次）
      try { R.Stars?.travel(trip.world, to); } catch (e) { console.error(e); }      // 星空圖：這條星線走過了
      try { R.Bounty?.onLeave?.(trip); } catch (e) { console.error(e); }          // 任務「完成幾個時空的正規化後離開」（js/bounty.js）
      try { const adv = R.Adventure?.get(); if (adv) { adv.visited = [...new Set([...(adv.visited || []), trip.world, to])]; R.Adventure.save(adv); } } catch (e) { console.error(e); }      // 結算動畫：這輪冒險到過的時空（js/settle.js）
      const CM = R.Commissions, P = R.Profile, s = this.settleHere(trip, run);
      if (!this.isTransit(trip.world) && this.explored(trip)) { const adv = R.Adventure?.get(); if (adv) { adv.sealed = [...new Set([...(adv.sealed || []), trip.world])]; R.Adventure.save(adv); } }      // 正規化完畢並離開：封起來
      const carry = { hp: run.hp, gold: run.gold, items: run.items, defeated: [], picked: [], traps: [], pos: null, cd: {}, drink: run.drink || null, started: run.started || Date.now(), luckUntil: run.luckUntil, soup: run.soup, fullHeal: run.fullHeal || undefined };
      if (opts.pos) carry.pos = { x: opts.pos.x, y: opts.pos.y };         // opts.scene／pos：抵達的場景和位置（例如索德綜合學院照推薦信的分校）
      // 使用者 12/6：委託不預設接取——進到委託時空後，自己去找地圖上標記的委託人接（browse）
      const acc = opts.accepted || [], next = { status: "away", transit: this.isTransit(to), free: !this.isTransit(to) && !acc.length, browse: !this.isTransit(to) && !acc.length, accepted: acc.slice(), done: [], progress: {}, qcount: {}, qdata: {}, char: trip.char, scene: opts.scene || null, world: to, run: carry, lastResult: s.text || undefined };
      P.setTrip(next); this.leaving = true;
      try { sessionStorage.setItem("rpg.tunnel", to); } catch (e) { /* 忽略 */ }
      // 使用者 12/26：每個時空自己的進場動畫（js/transitions.js）；時空隧道改成失敗被沖回酒館
      if (R.Trans) R.Trans.play(to, "in", () => { location.href = "world.html"; }); else location.href = "world.html";
    },

    // ===== 時空隧道的轉場（使用者 12/4）＋抵達時的字幕 =====
    //   in：走進出口——畫面被拉進一條旋轉的光之隧道，越來越快，最後一片白光，然後換頁
    //   out：新的時空——從隧道的另一頭衝出來（白光散開、隧道往外退），接著顯示字幕「這裡是哪裡」
    tunnel(mode, done) { if (R.Trans) return R.Trans.tunnel(mode, done); return this._tunnel(mode, done); },
    _tunnel(mode, done) {
      const cv = document.createElement("canvas"), ctx = cv.getContext("2d"), dpr = devicePixelRatio || 1;
      cv.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:9999;pointer-events:none";
      const fit = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; }; fit();
      document.body.appendChild(cv);
      const D = mode === "in" ? 1500 : 1100, t0 = performance.now();
      try { const a = new Audio("sounds/boss-laser.mp3"); a.volume = 0.35; a.playbackRate = mode === "in" ? 0.6 : 0.9; a.play().catch(() => {}); } catch (e) { /* 忽略 */ }
      const frame = (now) => {
        const q = Math.min(1, (now - t0) / D), W = cv.width, H = cv.height, cx = W / 2, cy = H / 2, R0 = Math.hypot(W, H) / 2;
        // in：慢慢變暗、加速；out：從全亮開始、隧道往外退、最後透明
        const cover = mode === "in" ? Math.min(1, q * 2.2) : Math.max(0, 1 - Math.max(0, q - 0.35) / 0.65);
        const speed = mode === "in" ? 0.4 + q * q * 3.5 : 3.5 * (1 - q) + 0.3;
        ctx.clearRect(0, 0, W, H);
        ctx.globalAlpha = cover; ctx.fillStyle = "#07041a"; ctx.fillRect(0, 0, W, H);
        // 一圈一圈的光環往外衝（顏色慢慢變）
        for (let i = 0; i < 26; i++) {
          const k = ((i / 26 + (now / 1000) * speed * 0.35) % 1), r = Math.pow(k, 2.2) * R0 * 1.4;
          ctx.globalAlpha = cover * Math.min(1, k * 3) * 0.85;
          ctx.strokeStyle = `hsl(${(200 + i * 9 + now / 12) % 360},90%,${55 + k * 20}%)`; ctx.lineWidth = 1 + k * 10 * dpr;
          ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.72, (now / 3000) + i * 0.05, 0, Math.PI * 2); ctx.stroke();
        }
        // 往外飛的光線
        for (let i = 0; i < 90; i++) {
          const a = i * 2.39996 + now / 4000, k = ((i * 0.137 + (now / 1000) * speed * 0.5) % 1), r1 = Math.pow(k, 2) * R0 * 1.3, r2 = r1 + (20 + k * 160 * speed) * dpr;
          ctx.globalAlpha = cover * k; ctx.strokeStyle = i % 3 ? "#bfe8ff" : "#ffd8f8"; ctx.lineWidth = (1 + k * 2) * dpr;
          ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.72); ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2 * 0.72); ctx.stroke();
        }
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R0 * 0.35); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(1, "rgba(160,200,255,0)");
        ctx.globalAlpha = cover; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        // 白光：in 的最後、out 的一開始
        const flash = mode === "in" ? Math.max(0, (q - 0.78) / 0.22) : Math.max(0, 1 - q / 0.35);
        if (flash > 0) { ctx.globalAlpha = flash; ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H); }
        ctx.globalAlpha = 1;
        if (q < 1) requestAnimationFrame(frame);
        else { if (mode === "out") cv.remove(); done?.(); }
      };
      requestAnimationFrame(frame);
    },
    caption(id) {
      const n = this.node(id), w = R.Commissions?.WORLDS[id], kind = n ? (n.branch ? `${n.rank} 級時空・${R.WorldNet.KIND[n.kind]?.name || ""}` : R.WorldNet.KIND[n.kind]?.name || "過渡時空") : w ? `${w.rank} 級時空` : "";
      const el = document.createElement("div");
      el.style.cssText = "position:fixed;left:50%;top:38%;transform:translate(-50%,-50%);z-index:9998;pointer-events:none;text-align:center;font-family:'Noto Sans TC',sans-serif;color:#fff;text-shadow:0 2px 12px rgba(0,0,0,.85),0 0 2px #000;opacity:0;transition:opacity .6s ease";
      el.innerHTML = `<div style="font-size:14px;letter-spacing:.3em;opacity:.85">${this.code(id)}　${kind}</div><div style="font-size:42px;font-weight:900;letter-spacing:.12em;margin:6px 0 4px">${this.name(id)}</div><div style="width:240px;height:2px;margin:0 auto;background:linear-gradient(90deg,transparent,#fff,transparent)"></div>`;
      document.body.appendChild(el);
      requestAnimationFrame(() => { el.style.opacity = "1"; });
      setTimeout(() => { el.style.opacity = "0"; }, 2600);
      setTimeout(() => el.remove(), 3400);
    },
    // 新的一頁：如果是從隧道過來的，播隧道的另一頭和字幕
    arrive(id) {
      { const n = this.node(id), adv = R.Adventure?.get(); if (n?.guaranteeOnce && adv && !(adv.guaranteed || []).includes(id)) { adv.guaranteed = [...(adv.guaranteed || []), id]; R.Adventure.save(adv); } }      // 去過了：之後照機率
      let via = null; try { via = sessionStorage.getItem("rpg.tunnel"); sessionStorage.removeItem("rpg.tunnel"); } catch (e) { /* 忽略 */ }
      if (via !== id) return;
      if (R.Trans) R.Trans.play(id, "out", () => this.caption(id)); else this.caption(id);
    },

    // ===== 出入口的樣子：地圖上的門、某個物品搭起來的渠道（底部中央＝(x, y)，人站在前面）=====
    drawObj(c, obj, x, y, t, ok) {
      const lit = ok ? `rgba(255,226,150,${0.75 + 0.2 * Math.sin(t / 260)})` : "rgba(40,30,20,.9)";
      const door = (w, h, frame, panel) => { c.fillStyle = frame; c.fillRect(x - w / 2 - 6, y - h - 6, w + 12, h + 6); c.fillStyle = lit; c.fillRect(x - w / 2, y - h, w, h); c.fillStyle = panel; c.fillRect(x - w / 2, y - h, w * (ok ? 0.55 : 1), h); };
      switch (obj) {
        case "train":      // 老舊的列車車門：鐵灰色、上半部有窗
          door(56, 92, "#4a4a52", "#6a6a74"); c.fillStyle = ok ? "#ffe8a0" : "#2a3040"; c.fillRect(x - 22, y - 84, 20, 26); c.fillStyle = "#c8a24a"; c.fillRect(x - 34, y - 100, 68, 8); break;
        case "fence":      // 柵欄的缺口：兩段木柵欄中間少了一塊，地上滾著南瓜
          c.fillStyle = "#a8803a"; for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) c.fillRect(x + s * (30 + i * 16) - 4, y - 50, 8, 50); c.fillRect(x + s * 30 - (s < 0 ? 40 : 0), y - 40, 44, 6); }
          c.fillStyle = "#e8802a"; c.beginPath(); c.ellipse(x + 40, y - 6, 12, 9, 0, 0, Math.PI * 2); c.fill(); if (ok) { c.fillStyle = lit; c.fillRect(x - 18, y - 46, 36, 46); } break;
        case "lift":       // 電梯門：不鏽鋼的雙開門，上面亮著一個沒見過的年份
          door(64, 96, "#8a8a92", "#c8ccd4"); c.fillStyle = "#1a1a1a"; c.fillRect(x - 20, y - 118, 40, 14); c.fillStyle = "#ff7a3a"; c.font = "700 10px sans-serif"; c.textAlign = "center"; c.fillText("????", x, y - 107); break;
        case "chute":      // 郵件滑道：牆上的黃銅口，信一封一封滑出來
          c.fillStyle = "#6a5440"; c.fillRect(x - 36, y - 96, 72, 96); c.fillStyle = "#c8a24a"; c.fillRect(x - 28, y - 78, 56, 22); c.fillStyle = lit; c.fillRect(x - 24, y - 74, 48, 14);
          for (let i = 0; i < 3; i++) { const k = ((t / 1400 + i / 3) % 1); c.fillStyle = "#f0e8d0"; c.fillRect(x - 10 + i * 6, y - 60 + k * 50, 16, 10); } break;
        case "alley":      // 掛著一排燈籠的巷口
          c.fillStyle = "#3a2a22"; c.fillRect(x - 40, y - 100, 8, 100); c.fillRect(x + 32, y - 100, 8, 100);
          c.strokeStyle = "#2a1a12"; c.beginPath(); c.moveTo(x - 36, y - 96); c.quadraticCurveTo(x, y - 80, x + 36, y - 96); c.stroke();
          for (let i = 0; i < 4; i++) { const lx = x - 27 + i * 18, ly = y - 90 + Math.sin(i) * 4; c.fillStyle = ok ? "#ff4a2a" : "#7a2a1a"; c.beginPath(); c.ellipse(lx, ly, 6, 8, 0, 0, Math.PI * 2); c.fill(); }
          c.fillStyle = lit; c.globalAlpha *= 0.6; c.fillRect(x - 32, y - 70, 64, 70); c.globalAlpha /= 0.6; break;
        case "sign":       // 木頭路標，指向一條小路
          c.fillStyle = "#6a4a2a"; c.fillRect(x - 3, y - 80, 6, 80); c.fillRect(x - 30, y - 78, 60, 16); c.fillStyle = "#e8d8b0"; c.font = "700 10px sans-serif"; c.textAlign = "center"; c.fillText("→ 小路", x, y - 66);
          c.fillStyle = "rgba(200,180,120,.5)"; c.beginPath(); c.ellipse(x + 30, y + 4, 40, 10, 0, 0, Math.PI * 2); c.fill(); break;
        case "snowdoor":   // 半埋在雪裡的木門，門縫透出燈塔的光
          door(54, 88, "#5a3a22", "#7a5232"); c.fillStyle = "#f4f8ff"; c.beginPath(); c.ellipse(x, y - 94, 40, 10, 0, 0, Math.PI * 2); c.fill(); c.fillRect(x - 40, y - 12, 80, 12); break;
        case "microwave":  // 一台門開著的微波爐
          c.fillStyle = "#d8d8dc"; c.fillRect(x - 46, y - 70, 92, 64); c.fillStyle = ok ? "#f8b048" : "#2a2a30"; c.fillRect(x - 40, y - 64, 58, 52); c.fillStyle = "#5a5a62"; c.fillRect(x + 22, y - 62, 18, 48); break;
        case "hole":       // 牆上的小洞（老鼠洞的形狀），透出光
          c.fillStyle = "#8a6a4a"; c.fillRect(x - 44, y - 90, 88, 90); c.fillStyle = lit; c.beginPath(); c.moveTo(x - 22, y); c.lineTo(x - 22, y - 30); c.arc(x, y - 30, 22, Math.PI, 0); c.lineTo(x + 22, y); c.closePath(); c.fill(); break;
        case "surgery":    // 手術室的雙開門，「手術中」的燈
          door(76, 96, "#6a8a84", "#8aa8a0"); c.fillStyle = `rgba(232,40,40,${0.7 + 0.3 * Math.sin(t / 300)})`; c.fillRect(x - 22, y - 116, 44, 10); break;
        case "ring":       // 一圈蘑菇（仙女環）
          for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, mx = x + Math.cos(a) * 34, my = y + Math.sin(a) * 14; c.fillStyle = "#e8e0d0"; c.fillRect(mx - 2, my - 8, 4, 8); c.fillStyle = i % 2 ? "#d84a4a" : "#c8a0e8"; c.beginPath(); c.ellipse(mx, my - 8, 7, 4, 0, 0, Math.PI * 2); c.fill(); }
          if (ok) { c.fillStyle = `rgba(200,160,255,${0.25 + 0.15 * Math.sin(t / 200)})`; c.beginPath(); c.ellipse(x, y, 30, 12, 0, 0, Math.PI * 2); c.fill(); } break;
        case "stall":      // 沒有招牌的小攤，老闆戴著面具
          c.fillStyle = "#4a2a3a"; c.fillRect(x - 60, y - 80, 120, 60); c.fillStyle = "#2a1a22"; c.fillRect(x - 64, y - 86, 128, 10); c.fillStyle = "#f4f0e8"; c.beginPath(); c.ellipse(x, y - 54, 12, 15, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#1a1a1a"; c.fillRect(x - 7, y - 58, 4, 3); c.fillRect(x + 3, y - 58, 4, 3); break;
        case "book":       // 地上一本打開的書
          c.fillStyle = "#e8d8b8"; c.fillRect(x - 40, y - 30, 38, 30); c.fillRect(x + 2, y - 30, 38, 30); c.strokeStyle = "#8a7a5a"; c.strokeRect(x - 40, y - 30, 80, 30); if (ok) { c.fillStyle = lit; c.globalAlpha *= 0.5; c.fillRect(x - 36, y - 26, 72, 22); c.globalAlpha /= 0.5; } break;
        case "hoteldoor":  // 旅館的大門：兩扇對開的木門，門上掛著南瓜燈
          c.fillStyle = "#3a2214"; c.fillRect(x - 54, y - 112, 108, 112); c.beginPath(); c.arc(x, y - 112, 54, Math.PI, 0); c.fill();
          c.fillStyle = "#6a3a1e"; c.fillRect(x - 48, y - 104, 46, 104); c.fillRect(x + 2, y - 104, 46, 104);
          c.fillStyle = ok ? lit : "#2a1a10"; c.fillRect(x - 3, y - 104, 6, 104);
          c.fillStyle = "#e8c84a"; c.beginPath(); c.arc(x - 10, y - 50, 3, 0, Math.PI * 2); c.arc(x + 10, y - 50, 3, 0, Math.PI * 2); c.fill();
          c.fillStyle = "#e8802a"; c.beginPath(); c.ellipse(x, y - 150, 14, 11, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#3a1a0a"; c.fillRect(x - 6, y - 153, 3, 3); c.fillRect(x + 3, y - 153, 3, 3); break;
        case "station":    // 時空驛站：掛著燈籠的木造驛站門，門楣上一塊「驛」字牌
          door(58, 92, "#6a3a1e", "#8a5232"); c.fillStyle = "#3a2214"; c.fillRect(x - 40, y - 118, 80, 18); c.fillStyle = "#f4d890"; c.font = "900 13px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("時空驛站", x, y - 109);
          c.fillStyle = ok ? `rgba(255,160,60,${0.8 + 0.2 * Math.sin(t / 240)})` : "#6a2a1a"; c.beginPath(); c.ellipse(x + 42, y - 84, 9, 12, 0, 0, Math.PI * 2); c.fill(); break;
        case "guild":      // 冒險者協會（使用者 12/28：門上的字＝冒險者協會）：釘著鐵框的厚木門＋交叉的劍和盾
          door(58, 92, "#5a3a1e", "#7a5230"); c.fillStyle = "#3a2214"; c.fillRect(x - 46, y - 118, 92, 18); c.fillStyle = "#f4d890"; c.font = "900 12px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("冒險者協會", x, y - 109);
          c.strokeStyle = "#3a3a42"; c.lineWidth = 3; c.strokeRect(x - 52, y - 96, 104, 96); c.fillStyle = "#3a3a42"; for (const yy of [y - 70, y - 30]) c.fillRect(x - 52, yy, 104, 4);
          c.strokeStyle = "#d8dce4"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 14, y - 64); c.lineTo(x + 14, y - 36); c.moveTo(x + 14, y - 64); c.lineTo(x - 14, y - 36); c.stroke();
          c.fillStyle = ok ? "#c8a050" : "#6a5a3a"; c.beginPath(); c.moveTo(x - 9, y - 58); c.lineTo(x + 9, y - 58); c.lineTo(x + 9, y - 46); c.lineTo(x, y - 38); c.lineTo(x - 9, y - 46); c.closePath(); c.fill(); break;
        case "torii":      // 浮世瀧月坂（使用者 12/28）：朱紅色的鳥居，掛著寫了名字的提燈
          if (R.Yokai) { R.Yokai.torii(c, x, y + 4, 110, 120, ok ? "#c8302a" : "#5a3a3a", ok ? 0.8 : 0); R.Yokai.lantern(c, x, y - 70, ok, t, 0.9, "坂"); }
          else door(52, 88, "#8a2a1a", "#c8302a");
          c.fillStyle = "#1a1210"; c.fillRect(x - 48, y - 140, 96, 20); c.fillStyle = "#ffd890"; c.font = "900 12px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("浮世瀧月坂", x, y - 130); break;
        case "yong":       // 永® 休息站：白色的自動門＋青色的光條，門上是 永® 的標誌
          c.fillStyle = "#e8eef2"; c.fillRect(x - 40, y - 104, 80, 104); c.fillStyle = ok ? `rgba(80,230,240,${0.5 + 0.3 * Math.sin(t / 300)})` : "#3a4a52"; c.fillRect(x - 32, y - 96, 30, 96); c.fillRect(x + 2, y - 96, 30, 96);
          c.fillStyle = "#1a2a32"; c.fillRect(x - 26, y - 128, 52, 22); c.fillStyle = "#5ae8f0"; c.font = "900 14px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("永®", x, y - 117); break;
        // ===== 使用者 12/29：每個過渡時空的出口長得不一樣 =====
        case "bench":      // 稍等一會：公車站牌＋長椅
          c.fillStyle = "#5a6a7a"; c.fillRect(x + 30, y - 110, 6, 110); c.fillStyle = ok ? "#ffe8a0" : "#3a4a5a"; c.beginPath(); c.arc(x + 33, y - 112, 16, 0, Math.PI * 2); c.fill(); c.fillStyle = "#1a2a3a"; c.font = "900 11px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("等", x + 33, y - 112);
          c.fillStyle = "#8a6238"; c.fillRect(x - 46, y - 30, 64, 8); c.fillRect(x - 46, y - 50, 64, 6); c.fillStyle = "#3a3a42"; c.fillRect(x - 42, y - 22, 4, 22); c.fillRect(x + 10, y - 22, 4, 22); if (ok) { c.fillStyle = lit; c.globalAlpha *= 0.4; c.fillRect(x - 46, y - 60, 64, 60); c.globalAlpha /= 0.4; } break;
        case "travel":     // 逸世奇旅：旅行社的門，貼滿了異世界的旅遊海報
          door(56, 92, "#2a5a8a", "#3a7ab0"); for (const [px, py, pc] of [[x - 52, y - 84, "#e8802a"], [x - 52, y - 54, "#5ac88a"], [x + 40, y - 70, "#c84a8a"]]) { c.fillStyle = pc; c.fillRect(px, py, 12, 18); c.fillStyle = "#fff"; c.fillRect(px + 3, py + 3, 6, 4); }
          c.fillStyle = "#f4f0e8"; c.fillRect(x - 36, y - 118, 72, 16); c.fillStyle = "#2a5a8a"; c.font = "900 11px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("✈ 逸世奇旅", x, y - 110); break;
        case "puddle":     // 碎水：地上一灘碎成好幾片的水，倒映著別的天空
          for (let i = 0; i < 6; i++) { const a = i * 1.05, r = 16 + (i % 3) * 8; c.fillStyle = ok ? `rgba(120,200,255,${0.55 + 0.25 * Math.sin(t / 300 + i)})` : "rgba(60,80,100,.8)"; c.beginPath(); c.moveTo(x + Math.cos(a) * r, y - 6 + Math.sin(a) * r * 0.4); c.lineTo(x + Math.cos(a + 0.7) * (r + 14), y - 6 + Math.sin(a + 0.7) * (r + 14) * 0.4); c.lineTo(x + Math.cos(a + 0.3) * 6, y - 6 + Math.sin(a + 0.3) * 3); c.closePath(); c.fill(); }
          c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 1; c.beginPath(); c.ellipse(x, y - 6, 44, 16, 0, 0, Math.PI * 2); c.stroke(); break;
        case "pawn":       // 珍寶回收：掛滿鑰匙的舊木門
          door(60, 96, "#5a3a1e", "#8a5a2a"); for (let i = 0; i < 9; i++) { const kx = x - 20 + (i % 3) * 20, ky = y - 80 + Math.floor(i / 3) * 22 + (ok ? Math.sin(t / 300 + i) * 2 : 0); c.strokeStyle = ["#c8a040", "#b8b8c8", "#c87a3a"][i % 3]; c.lineWidth = 2; c.beginPath(); c.arc(kx, ky, 4, 0, Math.PI * 2); c.moveTo(kx, ky + 4); c.lineTo(kx, ky + 13); c.lineTo(kx + 4, ky + 13); c.stroke(); }
          c.fillStyle = "#f4d48a"; c.font = "900 12px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("珍寶回收", x, y - 108); break;
        case "lotto":      // 樂透店：金色的門，門上一圈跑馬燈
          door(60, 94, "#a87a1a", "#f2c040"); for (let i = 0; i < 12; i++) { const on = ok && (Math.floor(t / 150) + i) % 3 === 0; c.fillStyle = on ? "#fff4a0" : "#8a5a10"; c.beginPath(); c.arc(x - 36 + (i % 6) * 14.4, i < 6 ? y - 104 : y - 4, 3, 0, Math.PI * 2); c.fill(); }
          c.fillStyle = "#e8402a"; c.font = "900 16px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("★", x, y - 60); break;
        case "clock":      // 鐘錶匠的閣樓：一座落地鐘，鐘擺的小門開著
          c.fillStyle = "#5a3a1e"; c.fillRect(x - 26, y - 130, 52, 130); c.fillStyle = "#f4ecd8"; c.beginPath(); c.arc(x, y - 104, 18, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#1a1a1a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 104); c.lineTo(x + Math.cos(t / 900) * 12, y - 104 + Math.sin(t / 900) * 12); c.moveTo(x, y - 104); c.lineTo(x, y - 116); c.stroke();
          c.fillStyle = lit; c.fillRect(x - 16, y - 78, 32, 70); c.strokeStyle = "#c8a24a"; c.lineWidth = 3; const sw = Math.sin(t / 400) * 10; c.beginPath(); c.moveTo(x, y - 78); c.lineTo(x + sw, y - 24); c.stroke(); c.fillStyle = "#c8a24a"; c.beginPath(); c.arc(x + sw, y - 22, 6, 0, Math.PI * 2); c.fill(); break;
        case "locker":     // 失物招領處：一格開著的置物櫃，掛著招領的牌子
          c.fillStyle = "#7a8a92"; c.fillRect(x - 40, y - 110, 80, 110); c.strokeStyle = "#5a6a72"; c.lineWidth = 2; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x - 40, y - 110 + i * 27.5); c.lineTo(x + 40, y - 110 + i * 27.5); c.stroke(); } c.beginPath(); c.moveTo(x, y - 110); c.lineTo(x, y); c.stroke();
          c.fillStyle = lit; c.fillRect(x - 36, y - 52, 32, 24); c.fillStyle = "#f4ecd8"; c.fillRect(x + 6, y - 46, 26, 14); c.fillStyle = "#c8302a"; c.font = "700 9px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("招領", x + 19, y - 39); break;
        case "gate":       // 天際機場：登機門，上面亮著航班的牌子
          door(66, 96, "#c8ccd4", "#e8ecf2"); c.fillStyle = "#1a2a3a"; c.fillRect(x - 44, y - 126, 88, 20); c.fillStyle = ok ? "#ffb830" : "#5a6a7a"; c.font = "700 11px monospace"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(ok ? "BOARDING" : "CLOSED", x, y - 116); break;
        case "fishing":    // 夾縫的釣魚台：一根木樁、一盞漁火、水面上一圈漣漪
          c.strokeStyle = ok ? `rgba(160,220,255,${0.5 + 0.3 * Math.sin(t / 300)})` : "rgba(80,100,120,.7)"; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const k = ((t / 1800 + i / 3) % 1); c.save(); c.globalAlpha *= 1 - k; c.beginPath(); c.ellipse(x, y - 4, 14 + k * 40, 5 + k * 14, 0, 0, Math.PI * 2); c.stroke(); c.restore(); }
          c.fillStyle = "#5a3a22"; c.fillRect(x - 40, y - 80, 8, 80); c.fillStyle = ok ? "#ffb048" : "#6a4a2a"; c.beginPath(); c.ellipse(x - 36, y - 88, 8, 10, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#2a1a10"; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 32, y - 76); c.quadraticCurveTo(x - 10, y - 90, x, y - 6); c.stroke(); break;
        case "placard":    // 沒有人抗議的廣場：插在地上的空白抗議牌
          c.fillStyle = "#8a6238"; c.fillRect(x - 3, y - 70, 6, 70); c.fillStyle = ok ? "#fffbe8" : "#a8a49a"; c.fillRect(x - 36, y - 118, 72, 52); c.strokeStyle = "#5a5a5a"; c.lineWidth = 2; c.strokeRect(x - 36, y - 118, 72, 52); c.fillStyle = "rgba(0,0,0,.25)"; c.font = "700 12px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("（　　）", x, y - 92); break;
        case "roadsign":   // 逆向車道：倒過來的單行道標誌
          c.fillStyle = "#8a8a92"; c.fillRect(x - 3, y - 96, 6, 96); c.fillStyle = "#2a5ab0"; c.fillRect(x - 34, y - 124, 68, 30); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(x - 24, y - 109); c.lineTo(x - 8, y - 119); c.lineTo(x - 8, y - 113); c.lineTo(x + 24, y - 113); c.lineTo(x + 24, y - 105); c.lineTo(x - 8, y - 105); c.lineTo(x - 8, y - 99); c.closePath(); c.fill();
          if (ok) { c.fillStyle = "rgba(255,226,150,.35)"; c.fillRect(x - 40, y - 12, 80, 12); } c.fillStyle = "#f4f4f4"; for (let i = 0; i < 3; i++) c.fillRect(x - 36 + i * 28, y - 6, 16, 4); break;
        case "startline":  // 無人區衝刺：起跑線的拱門＋格子旗
          c.fillStyle = "#3a3a42"; c.fillRect(x - 48, y - 110, 6, 110); c.fillRect(x + 42, y - 110, 6, 110); for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? "#1a1a1a" : "#f4f4f4"; c.fillRect(x - 42 + i * 7, y - 110 + j * 7, 7, 7); }
          if (ok) { c.fillStyle = lit; c.globalAlpha *= 0.35; c.fillRect(x - 42, y - 96, 84, 96); c.globalAlpha /= 0.35; } c.fillStyle = "#f4f4f4"; c.fillRect(x - 42, y - 4, 84, 4); break;
        case "crack":      // 坍縮的夾縫：空中一道發光的裂縫
          c.strokeStyle = ok ? `rgba(220,180,255,${0.7 + 0.3 * Math.sin(t / 120)})` : "rgba(90,70,110,.8)"; c.lineWidth = 6; c.beginPath(); c.moveTo(x - 4, y - 124); c.lineTo(x + 8, y - 96); c.lineTo(x - 6, y - 70); c.lineTo(x + 10, y - 42); c.lineTo(x - 2, y - 10); c.stroke();
          c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke(); break;
        case "scales":     // 審判之路：石門上掛著天秤
          c.fillStyle = "#6a6a72"; c.fillRect(x - 44, y - 110, 88, 110); c.fillStyle = lit; c.fillRect(x - 30, y - 92, 60, 92); c.strokeStyle = "#e8c84a"; c.lineWidth = 3; const tilt = Math.sin(t / 700) * 6; c.beginPath(); c.moveTo(x, y - 128); c.lineTo(x, y - 112); c.moveTo(x - 26, y - 120 + tilt); c.lineTo(x + 26, y - 120 - tilt); c.stroke();
          c.fillStyle = "#e8c84a"; c.beginPath(); c.arc(x - 26, y - 114 + tilt, 7, 0, Math.PI); c.arc(x + 26, y - 114 - tilt, 7, 0, Math.PI); c.fill(); break;
        case "cloud":      // 雲層底下：一朵雲垂下一道繩梯
          c.fillStyle = ok ? "#ffffff" : "#b8c0c8"; for (const [dx, dy, r] of [[-26, -116, 20], [0, -124, 26], [26, -116, 20]]) { c.beginPath(); c.arc(x + dx, y + dy, r, 0, Math.PI * 2); c.fill(); }
          c.strokeStyle = "#8a6238"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 10, y - 100); c.lineTo(x - 10, y); c.moveTo(x + 10, y - 100); c.lineTo(x + 10, y); c.stroke(); c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x - 10, y - 90 + i * 16); c.lineTo(x + 10, y - 90 + i * 16); c.stroke(); } break;
        case "crate":      // 黑市的倉庫：疊起來的木箱，中間一個箱子的蓋子開著
          c.fillStyle = "#8a6238"; c.fillRect(x - 54, y - 44, 40, 44); c.fillRect(x + 14, y - 44, 40, 44); c.fillRect(x - 20, y - 88, 40, 44); c.strokeStyle = "#5a3a1e"; c.lineWidth = 2; for (const [bx, by] of [[x - 54, y - 44], [x + 14, y - 44], [x - 20, y - 88]]) { c.strokeRect(bx, by, 40, 44); c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + 40, by + 44); c.stroke(); }
          c.fillStyle = lit; c.fillRect(x - 14, y - 40, 28, 40); break;
        case "minecart":   // 礦井的地下湖：坑道口的木框＋鐵軌
          c.fillStyle = "#2a2a2e"; c.beginPath(); c.moveTo(x - 40, y); c.lineTo(x - 40, y - 70); c.arc(x, y - 70, 40, Math.PI, 0); c.lineTo(x + 40, y); c.fill(); c.fillStyle = lit; c.globalAlpha *= 0.5; c.beginPath(); c.moveTo(x - 30, y); c.lineTo(x - 30, y - 66); c.arc(x, y - 66, 30, Math.PI, 0); c.lineTo(x + 30, y); c.fill(); c.globalAlpha /= 0.5;
          c.fillStyle = "#6a4a2a"; c.fillRect(x - 46, y - 112, 92, 10); c.fillRect(x - 46, y - 104, 8, 104); c.fillRect(x + 38, y - 104, 8, 104); c.fillStyle = "#8a8a92"; c.fillRect(x - 20, y - 4, 4, 8); c.fillRect(x + 16, y - 4, 4, 8); break;
        case "stonegate":  // 石門的後面：刻著紋路的石門
          c.fillStyle = "#7a7468"; c.fillRect(x - 46, y - 116, 92, 116); c.fillStyle = ok ? lit : "#4a463e"; c.fillRect(x - 32, y - 100, 64, 100); c.strokeStyle = "#5a5448"; c.lineWidth = 2; c.beginPath(); c.arc(x, y - 108, 6, 0, Math.PI * 2); c.moveTo(x - 40, y - 108); c.lineTo(x - 14, y - 108); c.moveTo(x + 14, y - 108); c.lineTo(x + 40, y - 108); c.stroke(); break;
        case "turnstile":  // 打烊後的遊樂園：售票亭＋閘門，燈泡忽明忽暗
          c.fillStyle = "#c84a6a"; c.fillRect(x - 50, y - 100, 36, 100); c.fillStyle = "#f4e8a0"; c.fillRect(x - 46, y - 80, 28, 20); c.beginPath(); c.moveTo(x - 54, y - 100); c.lineTo(x - 32, y - 124); c.lineTo(x - 10, y - 100); c.fillStyle = "#e8c040"; c.fill();
          c.fillStyle = "#8a8a92"; c.fillRect(x + 4, y - 44, 8, 44); c.fillRect(x + 4, y - 40, 40, 5); if (ok) { c.fillStyle = `rgba(255,236,150,${Math.random() < 0.9 ? 0.4 : 0.1})`; c.fillRect(x - 10, y - 60, 60, 60); } break;
        case "furnace":    // 熔爐冷卻之後：熔爐的爐口，裡面還有一點餘溫
          c.fillStyle = "#3a3230"; c.fillRect(x - 46, y - 100, 92, 100); c.fillStyle = ok ? `rgba(255,${120 + 40 * Math.sin(t / 300)},40,.9)` : "#2a1a14"; c.beginPath(); c.moveTo(x - 28, y); c.lineTo(x - 28, y - 46); c.arc(x, y - 46, 28, Math.PI, 0); c.lineTo(x + 28, y); c.fill();
          c.fillStyle = "#5a4a44"; c.fillRect(x - 12, y - 130, 24, 30); break;
        case "well":       // 後院的古井：石頭砌的井，上面有轆轤
          c.fillStyle = "#6a6a62"; c.beginPath(); c.ellipse(x, y - 20, 40, 14, 0, 0, Math.PI * 2); c.fill(); c.fillRect(x - 40, y - 20, 80, 20); c.fillStyle = ok ? lit : "#1a1a1a"; c.beginPath(); c.ellipse(x, y - 22, 30, 9, 0, 0, Math.PI * 2); c.fill();
          c.fillStyle = "#5a3a1e"; c.fillRect(x - 38, y - 90, 6, 70); c.fillRect(x + 32, y - 90, 6, 70); c.fillRect(x - 44, y - 96, 88, 8); c.strokeStyle = "#8a7a5a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 88); c.lineTo(x, y - 40); c.stroke(); break;
        case "staff":      // 洛比的休息室：「員工專用」的門
          door(54, 92, "#4a5a6a", "#6a7a8a"); c.fillStyle = "#f4e040"; c.fillRect(x - 22, y - 76, 44, 14); c.fillStyle = "#1a1a1a"; c.font = "900 9px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("員工專用", x, y - 69); break;
        case "vending":    // 高速公路休息站：一台發光的自動販賣機
          c.fillStyle = "#c83a3a"; c.fillRect(x - 32, y - 112, 64, 112); c.fillStyle = ok ? "#e8f4ff" : "#4a5a6a"; c.fillRect(x - 26, y - 104, 40, 60); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.fillStyle = ["#e8a040", "#5ac88a", "#5a8ae8"][(i + j) % 3]; c.fillRect(x - 22 + i * 12, y - 98 + j * 18, 8, 12); }
          c.fillStyle = "#1a1a1a"; c.fillRect(x - 26, y - 30, 40, 14); c.fillStyle = "#c8c8c8"; c.fillRect(x + 18, y - 90, 8, 14); break;
        case "arcade":     // 街機廳：一台街機，螢幕在閃
          c.fillStyle = "#2a2a6a"; c.fillRect(x - 30, y - 120, 60, 120); c.fillStyle = ok ? `hsl(${(t / 8) % 360},80%,60%)` : "#1a1a2a"; c.fillRect(x - 22, y - 108, 44, 36); c.fillStyle = "#3a3a8a"; c.fillRect(x - 32, y - 64, 64, 14); c.fillStyle = "#e8402a"; c.beginPath(); c.arc(x - 12, y - 58, 4, 0, Math.PI * 2); c.fill(); c.fillStyle = "#f4e040"; c.beginPath(); c.arc(x + 10, y - 58, 4, 0, Math.PI * 2); c.fill(); break;
        case "tv":         // 轉台室：一台映著雪花的老電視
          c.fillStyle = "#5a3a22"; c.fillRect(x - 40, y - 96, 80, 70); c.fillStyle = "#3a3a3a"; c.fillRect(x - 32, y - 88, 50, 54); if (ok) for (let i = 0; i < 60; i++) { c.fillStyle = Math.random() < 0.5 ? "#e8e8e8" : "#6a6a6a"; c.fillRect(x - 32 + Math.random() * 48, y - 88 + Math.random() * 52, 2, 2); }
          c.fillStyle = "#c8a24a"; c.beginPath(); c.arc(x + 28, y - 76, 4, 0, Math.PI * 2); c.arc(x + 28, y - 60, 4, 0, Math.PI * 2); c.fill(); c.fillStyle = "#3a2214"; c.fillRect(x - 34, y - 26, 6, 26); c.fillRect(x + 28, y - 26, 6, 26); break;
        case "shelf":      // 文字的圖書館：書架往旁邊推開，後面有光
          c.fillStyle = lit; c.fillRect(x - 30, y - 110, 60, 110); c.fillStyle = "#5a3a1e"; c.fillRect(x - 10, y - 116, 52, 116); for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { c.fillStyle = ["#a83a2a", "#2a5a8a", "#5a8a3a", "#c8a040"][(i + j) % 4]; c.fillRect(x - 6 + j * 9, y - 108 + i * 28, 7, 22); } break;
        case "autodoor":   // 醫院大廳：玻璃自動門，上面一個紅十字
          c.fillStyle = "#e8eef2"; c.fillRect(x - 44, y - 104, 88, 104); c.fillStyle = ok ? "rgba(180,230,255,.8)" : "#8a9aa8"; c.fillRect(x - 38, y - 96, 36, 96); c.fillRect(x + 2, y - 96, 36, 96);
          c.fillStyle = "#e83a3a"; c.fillRect(x - 4, y - 126, 8, 22); c.fillRect(x - 11, y - 119, 22, 8); break;
        case "ferry":      // 渡輪碼頭：登船的跳板＋救生圈
          c.fillStyle = "#6a4a2a"; c.fillRect(x - 40, y - 14, 80, 14); c.fillStyle = "#e8e8ec"; c.fillRect(x - 30, y - 100, 60, 86); c.fillStyle = lit; c.fillRect(x - 18, y - 84, 36, 70);
          c.strokeStyle = "#e8402a"; c.lineWidth = 6; c.beginPath(); c.arc(x + 44, y - 70, 12, 0, Math.PI * 2); c.stroke(); c.strokeStyle = "#f4f4f4"; c.lineWidth = 6; c.setLineDash([6, 6]); c.beginPath(); c.arc(x + 44, y - 70, 12, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); break;
        case "frame":      // 博物館：一幅畫框，畫裡是別的時空
          c.fillStyle = "#c8a040"; c.fillRect(x - 44, y - 124, 88, 96); c.fillStyle = ok ? `hsl(${200 + 30 * Math.sin(t / 900)},60%,60%)` : "#3a3a3a"; c.fillRect(x - 34, y - 114, 68, 76); c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.arc(x + 14, y - 96, 8, 0, Math.PI * 2); c.fill();
          c.fillStyle = "#8a7a5a"; c.fillRect(x - 30, y - 14, 60, 14); c.fillStyle = "#f4ecd8"; c.fillRect(x - 16, y - 10, 32, 6); break;
        case "mirror":     // 酒館的倒影：一面映出酒館的鏡子
          c.fillStyle = "#6a3a1e"; c.beginPath(); c.ellipse(x, y - 64, 32, 60, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = ok ? `rgba(200,220,240,${0.8 + 0.1 * Math.sin(t / 400)})` : "#4a5258"; c.beginPath(); c.ellipse(x, y - 64, 24, 52, 0, 0, Math.PI * 2); c.fill();
          c.fillStyle = "rgba(240,160,80,.5)"; c.fillRect(x - 10, y - 80, 20, 30); c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(x - 16, y - 100, 4, 30); break;
        case "arch":       // 時空的走廊：一道旋轉的光拱
          for (let i = 0; i < 5; i++) { c.strokeStyle = ok ? `hsla(${(i * 50 + t / 10) % 360},80%,65%,${0.8 - i * 0.12})` : "rgba(80,80,100,.6)"; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 40 + i * 4, y); c.lineTo(x - 40 + i * 4, y - 70); c.arc(x, y - 70, 40 - i * 4, Math.PI, 0); c.lineTo(x + 40 - i * 4, y); c.stroke(); } break;
        case "glitch":     // 混沌時空：一塊亂碼的方塊
          for (let i = 0; i < 14; i++) { const gx = x - 40 + ((i * 37 + Math.floor(t / 90) * 13) % 80), gy = y - 120 + ((i * 53 + Math.floor(t / 120) * 7) % 110); c.fillStyle = ok ? ["#ff3a8a", "#3aff8a", "#3a8aff", "#ffffff"][i % 4] : "#4a4a52"; c.fillRect(gx, gy, 6 + (i % 4) * 6, 4 + (i % 3) * 5); }
          c.strokeStyle = ok ? "#ffffff" : "#5a5a62"; c.lineWidth = 2; c.strokeRect(x - 40, y - 120, 80, 120); break;
        case "glow": break;    // 地圖上本來就有的東西（例如美食研究所的微波爐）：只加腳下的光和名字
        default:           // 一扇普通的木門
          door(52, 88, "#6a4a2a", "#8a6238"); c.fillStyle = "#e8c84a"; c.beginPath(); c.arc(x + 14, y - 44, 3, 0, Math.PI * 2); c.fill();
      }
    },

    // ===== 地圖上的出口（js/explore.js 把這個混進每個時空的玩法） =====
    hook(api, WH) {
      const { trip, run, MAP, me } = api, CM = R.Commissions, here = trip.world, transit = this.isTransit(here);
      const tx = (trip.tx = trip.tx || {});
      T.arrive(here);
      let near = null, asked = 0, hinted = false, guildChecked = false;
      const W = R.Commissions.WORLDS[here];
      const allDone = () => trip.accepted.every((x) => trip.done.includes(x));
      // 從通道進來的委託時空（browse）：地圖上標記可以接的委託人，走過去談話接取（一次最多 RULE.maxAccept 張）
      const offers = () => {
        if (transit || !trip.browse || trip.accepted.length >= RULE.maxAccept) return [];
        const adv = R.Adventure.get();
        return CM.ofWorld(here).filter((c) => {
          const s0 = c.stages?.[0];
          if (c.campaign || c.retired || !s0?.npc || (s0.scene || null) !== (trip.scene || null)) return false;
          if (!MAP.npcs?.some((n) => n.id === s0.npc)) return false;
          return CM.canAccept(c.id, trip.accepted, adv).ok;
        });
      };
      const offersOf = (n) => offers().filter((c) => c.stages[0].npc === n.id);
      const hasOffers = () => offers().length > 0;
      // 找一個走得到的位置（給沒有指定位置的出口用）
      const freeSpot = (x, y) => { for (let r = 0; r < 400; r += 20) for (let a = 0; a < 12; a++) { const px = x + Math.cos(a * 0.52) * r, py = y + Math.sin(a * 0.52) * r; if (!api.blocked(px, py, 22)) return { x: px, y: py }; } return { x, y }; };
      // 使用者 12/5：出口的固定點要分散——每個委託時空、每個過渡時空各有一個固定的位置（同一個時空每次都一樣），
      //   散在整張地圖上、走得到的地方，盡量靠著牆（門、洞要貼著東西才自然），離酒館的門、NPC、商店遠一點，彼此也拉開
      function spreadSpots(cands) {
        const out = {}, base = MAP.portal && MAP.portal.x > 0 ? MAP.portal : MAP.arrive || { x: me.x, y: me.y };
        let seed = 7; for (const ch of here) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
        const rnd = () => { seed = (seed + 0x6d2b79f5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
        // 走得到的格子：從玩家現在的位置往外擴（避免放到圍牆外、海上、關起來的房間）
        const S = Math.max(40, Math.round(Math.sqrt((MAP.w * MAP.h) / 6000))), C = Math.ceil(MAP.w / S), Rw = Math.ceil(MAP.h / S);
        const ok = new Int8Array(C * Rw).fill(-1), free = (i, j) => { const k = j * C + i; if (ok[k] < 0) ok[k] = api.blocked(i * S + S / 2, j * S + S / 2, 22) ? 0 : 1; return ok[k] === 1; };
        const si = Math.min(C - 1, Math.max(0, Math.floor(me.x / S))), sj = Math.min(Rw - 1, Math.max(0, Math.floor(me.y / S)));
        const seen = new Uint8Array(C * Rw), q = [], cells = [];
        if (free(si, sj)) { q.push([si, sj]); seen[sj * C + si] = 1; }
        while (q.length) {
          const [i, j] = q.pop(); cells.push([i, j]);
          for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= C || b >= Rw || seen[b * C + a] || !free(a, b)) continue;
            if (api.blocked(i * S + S / 2 + (di * S) / 2, j * S + S / 2 + (dj * S) / 2, 14)) continue;      // 兩格之間有薄牆
            seen[b * C + a] = 1; q.push([a, b]);
          }
        }
        const busy = [base, ...["npcs", "shops", "stalls", "townsfolk", "potions", "pickups"].flatMap((k) => (MAP[k] || []).filter((o) => o && Number.isFinite(o.x) && Number.isFinite(o.y)))];
        const far = (x, y) => busy.every((o) => Math.hypot(o.x - x, o.y - y) > (o === base ? 260 : 110));
        let pts = cells.map(([i, j]) => ({ x: i * S + S / 2, y: j * S + S / 2 })).filter((p) => far(p.x, p.y));
        if (!pts.length) pts = cells.map(([i, j]) => ({ x: i * S + S / 2, y: j * S + S / 2 }));
        if (!pts.length) { cands.forEach((t, i) => (out[t.id] = freeSpot(base.x + Math.cos(i * 2.1 + 0.6) * 170, base.y + Math.sin(i * 2.1 + 0.6) * 120))); return out; }
        // 靠牆：正上方一點點就是牆／建築
        pts.forEach((p) => (p.wall = api.blocked(p.x, p.y - 70, 10) ? 1 : 0));
        const taken = [base, ...cands.map((t) => t.spots?.[here]).filter(Boolean)];
        for (const t of [...cands].sort((a, b) => (a.id < b.id ? -1 : 1))) {
          if (t.spots?.[here]) continue;
          const score = (p) => Math.min(...taken.map((o) => Math.hypot(o.x - p.x, o.y - p.y))) * (p.wall ? 1.25 : 1);
          const best = Math.max(...pts.map(score)), list = pts.filter((p) => score(p) >= best * 0.6);
          const p = list[Math.floor(rnd() * list.length)];
          out[t.id] = { x: p.x, y: p.y }; taken.push(p);
        }
        return out;
      }
      function rollWorld() {
        if (tx.rolled) return;
        const cands = T.worldCandidates(here);
        if (!cands.length) { tx.rolled = true; tx.exits = []; api.save(); return; }
        let pick = cands.filter((t) => Math.random() < (t.chance ?? RULE.worldChance));
        // guaranteeOnce（例如冒險者協會）：這一輪冒險還沒去過的話，一定會出現（出口照舊要正規化之後才看得到）
        const adv0 = R.Adventure?.get(); for (const t of cands) if (t.guaranteeOnce && !(adv0?.guaranteed || []).includes(t.id) && !pick.includes(t)) pick.push(t);         // chance：這個過渡時空出現的機率（例如時空驛站、永® 休息站比較難遇到）
        // guildReturn（冒險者協會；使用者 12/28）：接了協會的打 Boss 懸賞／任務而且已經打倒了 → 一定會有回協會領獎勵的出口
        if (R.Bounty?.guildReturn?.()) for (const t of cands) if (t.guildReturn && !pick.includes(t)) pick.push(t);
        if (!pick.length) { const c2 = cands.filter((t) => !t.chance); pick = [(c2.length ? c2 : cands)[Math.floor(Math.random() * (c2.length ? c2 : cands).length)]]; }        // 至少一個（優先挑一般的過渡時空）
        const fixedAt = spreadSpots(cands);
        tx.exits = pick.map((t, i) => {
          const sp = t.spots?.[here], at = sp ? { ...freeSpot(sp.x, sp.y), obj: sp.obj } : fixedAt[t.id];
          return { to: t.id, x: at.x, y: at.y, label: t.name, hint: t.hint, obj: at.obj || t.obj, at: Date.now() + 600 + i * 900, scene: trip.scene || null };
        });
        tx.rolled = true; api.save();
        hinted = false;
      }
      function rollTransit() {
        if (tx.rolled) return;
        const fixed = (MAP.exits || []).filter((e) => T.playable(e.to));
        const n = Math.min(fixed.length, Math.max(RULE.fixedMin, Math.round(fixed.length * RULE.fixedOpen)));
        const open = shuffle(fixed).slice(0, n).map((e) => ({ ...e, fixed: true }));
        const spots = shuffle(MAP.randomSpots || []);
        const pool = shuffle(T.randomPool(here, [here, ...open.map((e) => e.to)]));
        for (let i = 0; i < RULE.random && spots[i] && pool[i]; i++) open.push({ ...spots[i], to: pool[i], random: true });
        // 出口隨機出現：一個一個在不同的時間冒出來（第一個很快）
        const t0 = Date.now(), order = shuffle(open.map((_, i) => i));
        order.forEach((k, j) => { open[k].delay = MAP.noDelay ? 0 : j === 0 ? 2 + Math.random() * 4 : 8 + Math.random() * 30; });       // noDelay：時空自己決定出口什麼時候出現（例如列車停靠）
        for (const e of open) e.scene = trip.scene || null;
        tx.exits = open; tx.t0 = t0; tx.rolled = true; api.save();
      }
      if (transit) rollTransit();
      const H = () => WH || {};
      const key = (e) => e.to + "@" + Math.round(e.x);
      const visible = (e) => {
        if ((e.scene || null) !== (trip.scene || null)) return false;        // 出口只在擲出它的場景（子場景座標不同）
        if (!transit && !T.explored(trip)) return false;                     // 委託時空：正規化進度還不夠，出口還沒出現（過渡時空沒有這個限制；使用者 12/27）
        if (transit && T.isBranch(here) && !T.explored(trip)) return false;   // 有難度的分支時空：正規化之後出口才出現
        if (transit) { if (Date.now() - (tx.t0 || 0) < (e.delay || 0) * 1000 && !tx.seen?.includes(key(e))) return false; return H().exitGate ? H().exitGate(e) !== false : true; }
        return Date.now() >= (e.at || 0);
      };
      const ready = (e) => (H().exitReady ? H().exitReady(e) !== false : true);
      function enter(e) {
        const left = trip.accepted.filter((x) => !trip.done.includes(x));
        // 使用者 12/4：時空之間移動要順暢——走進出口就直接穿過去（只有提早逃走、委託還沒做完時才問一下）
        if (!left.length) { api.setBusy(true); T.go(trip, run, e.to); return; }
        const dn = T.node(e.to), kind = dn ? (R.WorldNet.KIND[dn.kind]?.name || "過渡時空") : `${CM.WORLDS[e.to]?.rank || ""} 級委託時空`;
        api.openPanel(e.random ? "不知道通往哪裡的出口" : e.label || T.name(e.to), `<p class="wx-p">${e.random ? "這個出口和其他的不太一樣——看不清楚另一邊是哪裡。" : `通往 <b>${api.esc(T.code(e.to))} ${api.esc(T.name(e.to))}</b>（${api.esc(kind)}）。`}</p>
          ${left.length ? `<p class="tv-note">還有 ${left.length} 張委託沒做完：沒做完的委託不會結算（之後這輪冒險還能再接）。</p>` : ""}
          <p class="tv-note">做完的委託會在這裡結算；生命、金幣、行囊都跟著你走。</p>
          <div class="tv-row"><button type="button" class="primary" data-act="txGo" data-to="${e.to}">走進去</button><button type="button" class="ghost" data-close>再想想</button></div>`);
      }
      return {
        update() {
          // 正規化滿了：只提示一次「正規化完成，可以離開了」（不說出口在哪裡）
          if (!tx.normSaid && T.progress(trip) !== null && T.explored(trip)) { tx.normSaid = 1; let mk = null; try { mk = R.Engravings?.trigger(api.CH.id, "normalize", { world: trip.world }); } catch (e) { console.error(e); } api.save(); api.toast(mk ? `正規化完成，可以離開了——得到刻印「${mk.name}」` : "正規化完成，可以離開了"); api.renderHud?.(); }      // 刻印：相關的時空完成正規化，機率得到
          // 正規化進度：走進地圖上一塊新的區域
          { const S = Math.max(300, Math.sqrt((MAP.w * MAP.h) / EXPLORE.CELLS)), key = `${trip.scene || ""}:${Math.floor(me.x / S)},${Math.floor(me.y / S)}`;
            if (!(tx.cells || []).includes(key)) { tx.cells = [...(tx.cells || []), key]; api.save(); } }
          // 委託做完才有機會冒出出口（browse：至少接過一張而且都做完，或這裡已經沒有委託可以接）；意外跳級一進來就有
          // 使用者 12/24：出口不再看委託——一進委託時空就決定好（只在主場景擲；子場景的座標不一樣）
          if (!transit && !tx.rolled && !trip.scene) rollWorld();
          // 出口擲過之後才打倒協會的 Boss：補上回冒險者協會的出口（每次載入地圖檢查一次）
          if (!transit && tx.rolled && !trip.scene && !guildChecked) {
            guildChecked = true;
            if (R.Bounty?.guildReturn?.()) {
              const cands = T.worldCandidates(here), g = cands.find((t) => t.guildReturn);
              if (g && !(tx.exits || []).some((e) => e.to === g.id)) { const at = spreadSpots(cands)[g.id]; if (at) { tx.exits = [...(tx.exits || []), { to: g.id, x: at.x, y: at.y, label: g.name, hint: g.hint, obj: g.obj, at: Date.now() + 600, scene: null }]; api.save(); } }
            }
          }
          const exits = tx.exits || [];
          // 使用者 12/6：出口出現時不做任何提示（聲音、文字都沒有），只記下已經出現過
          for (const e of exits) if (visible(e) && !(tx.seen || []).includes(key(e))) { tx.seen = [...(tx.seen || []), key(e)]; api.save(); }
          near = exits.find((e) => visible(e) && Math.hypot(me.x - e.x, me.y - e.y) < (e.r || MAP.exitR || 46)) || null;      // exitR：出口比較寬的地圖（例如列車的車門）
          if (near && !api.isBusy() && performance.now() > asked) {
            asked = performance.now() + 2500;
            if (ready(near)) enter(near); else api.toast(H().exitWhy?.(near) || "現在還過不去");
          }
        },
        // 使用者 12/4：出入口不用傳送門，而是地圖上的門、某個物品搭起來的渠道
        //   委託時空：照過渡時空的 obj 畫一個東西（車門、柵欄缺口、郵件滑道、掛燈籠的巷口……）
        //   過渡時空：地圖自己畫了出口的東西（MAP.drawsExits）就只加一點光和名字；隨機出口照 obj 畫
        draw(now) {
          const c = api.ctx();
          for (const e of tx.exits || []) {
            if (!visible(e)) continue;
            const ok = ready(e), obj = e.obj || (transit ? (MAP.drawsExits ? null : T.node(here)?.inner || T.node(here)?.obj || "door") : T.node(e.to)?.obj || "door");      // 使用者 12/29：過渡時空裡的出口照這個過渡時空的樣子畫（每個過渡時空不一樣）
            c.save(); c.globalAlpha = ok ? 1 : 0.55;
            if (obj) T.drawObj(c, obj, e.x, e.y, now, ok);
            // 走得進去的出口：腳下一圈淡淡的光
            if (ok) { const g = c.createRadialGradient(e.x, e.y + 6, 2, e.x, e.y + 6, 44); g.addColorStop(0, `rgba(255,236,170,${0.35 + 0.15 * Math.sin(now / 300)})`); g.addColorStop(1, "rgba(255,236,170,0)"); c.fillStyle = g; c.beginPath(); c.ellipse(e.x, e.y + 6, 44, 18, 0, 0, Math.PI * 2); c.fill(); }
            // 使用者 12/4：不用文字標出口通往哪裡（呈現方式是固定的，看物件就知道）
            c.restore();
          }
        },
        // 可以接委託的委託人：頭上一張捲起來的委託單（和「進行中」的黃色驚嘆號分開）
        drawTop(now) {
          if (!trip.browse) return;
          const c = api.ctx(), L = offers();
          for (const n of MAP.npcs || []) {
            if (!L.some((q) => q.stages[0].npc === n.id)) continue;
            const y = n.y - 62 + Math.sin(now / 300) * 3;
            c.save(); c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(n.x, n.y - 40, 10, 3, 0, 0, Math.PI * 2); c.fill();
            c.fillStyle = "#f4e6c0"; c.strokeStyle = "#8a5a1a"; c.lineWidth = 2; c.fillRect(n.x - 11, y - 13, 22, 26); c.strokeRect(n.x - 11, y - 13, 22, 26);
            c.fillStyle = "#c8302a"; c.fillRect(n.x - 13, y - 15, 26, 5); c.fillRect(n.x - 13, y + 11, 26, 5);
            c.fillStyle = "#8a5a1a"; for (let k = 0; k < 3; k++) c.fillRect(n.x - 6, y - 6 + k * 6, 12, 2);
            c.restore();
          }
        },
        mini(dot, now) {
          // 使用者 12/24：玩家自己不知道出口在哪裡、出來了沒——小地圖不畫出口
          if (trip.browse) { const L = offers(); for (const n of MAP.npcs || []) if (L.some((q) => q.stages[0].npc === n.id)) dot(n.x, n.y, 5, "#e8a020"); }
        },
        npcExtra(n) {
          if (n?.id && !(tx.talked || []).includes(n.id)) { tx.talked = [...(tx.talked || []), n.id]; api.save(); }      // 正規化進度：第一次跟這個人說話
          const L = offersOf(n);
          if (!L.length) {
            // 使用者 12/31（接不到歌德的委託）：這個人有委託、但現在接不到——說清楚為什麼（這輪已完成／失敗、前置委託、已經接滿）
            if (transit || !trip.browse) return "";
            const adv = R.Adventure.get(), mine = CM.ofWorld(here).filter((c) => !c.campaign && !c.retired && c.stages?.[0]?.npc === n.id && !trip.accepted.includes(c.id));
            const why = mine.map((c) => { const k = CM.canAccept(c.id, trip.accepted, adv); return !k.ok ? `「${api.esc(c.title)}」：${api.esc(k.why)}` : trip.accepted.length >= RULE.maxAccept ? `「${api.esc(c.title)}」：已經接滿 ${RULE.maxAccept} 張` : ""; }).filter(Boolean);
            return why.length ? `<p class="tv-note">現在接不到的委託——${why.join("；")}</p>` : "";
          }
          return L.map((c) => `<div class="wx-qrow"><b>${api.esc(c.title)}</b><span>${api.esc(CM.WORLDS[c.world]?.rank || "")} 級・${api.esc(c.client || "")}</span><button type="button" class="primary" data-act="txTake" data-id="${c.id}" data-npc="${n.id}">接下委託</button></div>`).join("")
            + `<p class="tv-note">已接 ${trip.accepted.length} / ${RULE.maxAccept} 張。</p>`;
        },
        click() { return false; },
        // 夜市兌換處的「決定出口的道具」：隨時能用
        useItem(id, it) {
          if (!it?.exitTok) return false;
          const near = shuffle(T.randomPool(here, [here]));
          if (it.exitTok === 1) { const to = near[0]; if (!to) { api.toast("籤上什麼也沒寫"); return "close"; } api.BAG.remove(run.items, id, 1); api.save(); api.toast(`抽到的籤：${T.code(to)}`); setTimeout(() => T.go(trip, run, to), 900); return "close"; }
          const all = it.exitTok >= 4 ? Object.keys(R.WorldNet.build().nodes).filter((x) => x !== here && T.playable(x)) : near;
          const L = it.exitTok === 2 ? near.slice(0, 3) : all;
          if (!L.length) { api.toast("哪裡都去不了"); return "close"; }
          setTimeout(() => api.openPanel(it.name, `<p class="wx-p">${api.esc(it.desc.split("。")[0])}。要去哪裡？</p><div class="tv-row" style="flex-wrap:wrap">${L.map((to) => `<button type="button" class="primary" data-act="txTok" data-id="${id}" data-to="${to}">${api.esc(T.code(to))} ${api.esc(T.name(to))}</button>`).join("")}<button type="button" class="ghost" data-close>先不用</button></div>`), 50);
          return "close";
        },
        act(a, b) {
          if (a === "txTok") { if (!api.BAG.count(run.items, b.dataset.id)) return true; api.BAG.remove(run.items, b.dataset.id, 1); api.save(); api.closePanel(); T.go(trip, run, b.dataset.to); return true; }
          if (a === "txTake") {
            const id = b.dataset.id;
            if (!trip.accepted.includes(id) && CM.canAccept(id, trip.accepted).ok && trip.accepted.length < RULE.maxAccept) { trip.accepted.push(id); api.save(); api.renderHud(); }
            api.closePanel();
            const n = MAP.npcs.find((x) => x.id === b.dataset.npc); if (n) setTimeout(() => api.talk(n), 60);
            return true;
          }
          if (a !== "txGo") return false; api.closePanel(); T.go(trip, run, b.dataset.to); return true;
        },
      };
    },
    // 把出口混進時空自己的玩法
    mix(H, X) {
      return Object.assign({}, H, {
        update(dt, now) { H.update?.(dt, now); X.update(dt, now); },
        draw(now) { H.draw?.(now); X.draw(now); },
        drawTop(now) { H.drawTop?.(now); X.drawTop(now); },
        npcExtra(n) { return (H.npcExtra?.(n) || "") + (X.npcExtra?.(n) || ""); },
        useItem(id, it) { return H.useItem?.(id, it) || X.useItem?.(id, it) || false; },
        hideOnMini(e) { return !!H.hideOnMini?.(e); },
        mini(dot, now, h) { H.mini?.(dot, now, h); X.mini(dot, now, h); },
        click(p) { return H.click?.(p) || X.click(p); },
        act(a, b) { return H.act?.(a, b) || X.act(a, b); },
      });
    },
  });
})();
