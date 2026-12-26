/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/lb51726.js": "20261226192231" });
// #LB51726 洛比遊戲秀（S 級；使用者 11/28 改版）
//   酒館的參加券 → 海選現場（這個檔案）→ 攝影棚的第一個遊戲（lb51726-stage.js）→ 洛比現身 → 通風管、後台（lb51726-hunt.js）→ 逃出去
//   被洛比碰到＝jumpscare（lb51726-scare.js）＋這輪冒險結束（照委託進度結算）。
//   R.LbKit(api)：三個場景共用的東西（狀態、淘汰、畫洛比和參賽者）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const QID = "LB51726-01", FID = "LB51726-02";

  R.LbKit = function (api) {
    const ctx = api.ctx();
    const { MAP, me, trip, run, text, save, openPanel, esc } = api;
    const CM = R.Commissions;
    trip.qdata = trip.qdata || {};
    // 這一輪的狀態（每次換場景都會重新讀；changeScene 會重新載入頁面）
    //   phase：hall（還沒進攝影棚）／game（一二三）／hunt（洛比現身之後）／escaped
    const Q = (trip.qdata.LB51726 = trip.qdata.LB51726 || { phase: "hall", out: [], eaten: [] });
    const now0 = () => performance.now();
    const K = { Q, QID, FID, CM, now0, over: false };

    // ===== 被淘汰：這輪冒險結束（照委託進度結算）=====
    let outPending = false, settled = false;
    K.eliminate = function (why) {
      if (K.over) return; K.over = true; outPending = true;
      me.target = null;
      openPanel("下次再見", `<p class="wx-p">${esc(why)}</p>
        <p class="wx-p" style="color:#c8a020">「七號，下次再見！」——不知道從哪裡傳來的，罐頭掌聲。</p>
        <p class="tv-note">這輪冒險結束（照委託進度結算）。</p>
        <div class="tv-row"><button type="button" class="primary" data-act="lbOut">……</button></div>`);
    };
    K.settleOut = function () {
      if (settled) return; settled = true;
      const W = CM.WORLDS[trip.world], st = CM.settle(trip, true);
      R.Profile.addCoins(st.coins);
      if (st.xp && R.Progress) R.Progress.addXp(trip.char, st.xp);
      const adv = R.Adventure.end();
      R.Profile.clearTrip();
      try { sessionStorage.setItem("rpg.lastReward", JSON.stringify({ failed: true, coins: st.coins, xp: st.xp, lines: st.lines, world: `${W.code} ${W.name}`, gold: run.gold, rank: adv?.rank || "C", cleared: adv?.cleared?.length || 0 })); } catch (e) { /* 忽略 */ }
      if (R.Trans) R.Trans.washBack(); else location.href = "tavern.html";
    };
    // 淘汰的視窗關掉也一樣結算（每個場景的 update 開頭先呼叫）
    K.pending = () => {
      if (outPending) { if (!api.isBusy()) K.settleOut(); return true; }
      if (K._after && !api.isBusy()) { const f = K._after; K._after = null; f(); }
      return false;
    };
    // ===== 對話框（使用者 11/29：彈出視窗多用對話框）=====
    //   K.talk([[說話的人, 台詞], …], 說完之後要做的事)；說話的人：K.SPK 裡的 key，或 { name, color, face }
    K.SPK = {
      robbie: { name: "主持人・洛比", color: "#c8a020", face: "洛" }, pa: { name: "（廣播）", color: "#5a5a62", face: "廣" },
      doc: { name: "（資料）", color: "#8a7a5a", face: "紙" }, tolay: { name: "托萊", color: "#c8102a", face: "托" },
      doctor: { name: "博士", color: "#2aa84a", face: "博" }, me: { name: "（你）", color: "#6a6a72", face: "…" },
      aje: { name: "一號・阿傑", color: "#3a7ac8", face: "1" }, zhe: { name: "三號・阿哲", color: "#8a8a92", face: "3" },
    };
    K.talk = function (steps, after, title = "") {
      me.target = null;
      K._after = after || null;
      api.dlgSeq(title, steps.map(([who, text, raw]) => ({ n: typeof who === "string" ? K.SPK[who] : who, text, raw: !!raw })), `<button type="button" class="primary" data-close>${steps.endLabel || "繼續"}</button>`);
    };
    // 死亡（使用者 11/29）：播完 jumpscare 之後——單人：直接回酒館（照委託進度結算，不再跳視窗）；多人：這個人死亡（連線版的時空做好之後接 R.LbNet）
    K.die = function (kind, why) {
      if (K.over) return; K.over = true;
      me.target = null; K.chase(false);
      const fin = () => { if (R.LbNet?.active) R.LbNet.die(why); else K.settleOut(); };
      if (R.LbScare) R.LbScare.play(kind, fin, api); else fin();
    };
    K.act = (a) => { if (a === "lbOut") { K.settleOut(); return true; } return false; };
    // ===== 追逐音樂（使用者 11/29：Heels Against The Concrete）：自己的 Audio，跟著音量設定、靜音 =====
    K.chase = function (on) {
      if (on) {
        if (K._chase) return;
        api.pauseBgm();
        const a = (K._chase = new Audio("sounds/lb-chase.mp3")); a.loop = true; a.volume = R.CONFIG.bgmVolume;
        const go = () => { if (!api.isMuted() && K._chase === a) a.play().catch(() => {}); };
        go(); window.addEventListener("pointerdown", go, { once: true }); window.addEventListener("keydown", go, { once: true });
        window.addEventListener("rpg:volume", () => { a.volume = R.CONFIG.bgmVolume; if (api.isMuted()) a.pause(); else go(); });
      } else if (K._chase) { K._chase.pause(); K._chase = null; api.resumeBgm(); }
    };
    K.chasePause = (v) => { if (K._chase) { if (v) K._chase.pause(); else if (!api.isMuted()) K._chase.play().catch(() => {}); } };
    // 畫面中央（鏡頭會被地圖邊界夾住）
    K.camC = () => ({ x: Math.max(640, Math.min(MAP.w - 640, me.x)), y: Math.max(360, Math.min(MAP.h - 360, me.y)) });

    const { ROB, robbie, robFace, moth, MOTH_HEAD } = R.LbArt(ctx);   // 造型在 js/lb51726-art.js（戰鬥也用）
    function rivalBox(r, x, y, now, o = {}) {
      ctx.save(); if (o.alpha != null) ctx.globalAlpha = o.alpha;
      ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(x, y + 19, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = o.pale ? "#d8d8dc" : "#fff"; ctx.strokeStyle = o.pale ? "#8a8a92" : r.col; ctx.lineWidth = 3; ctx.beginPath(); ctx.roundRect(x - 16, y - 16, 32, 32, 7); ctx.fill(); ctx.stroke();
      text(String(r.n), x, y + 1, o.pale ? "#8a8a92" : r.col, 15, 900);
      ctx.restore();
    }


    // ===== 羽化（第三關開始前）：裂開的洛比劇烈抖動 → 撐破身體、碎片飛散 → 長長的脖子抬起頭、翅膀張開、吐出口器 =====
    K.robbie = robbie; K.robFace = robFace; K.rivalBox = rivalBox; K.ROB = ROB; K.moth = moth; K.MOTH_HEAD = MOTH_HEAD;
    return K;
  };

  // ================= 海選現場 =================
  //   氣氛：彩色、熱鬧、到處都是洛比（像尋找福蘭奇的開場）；海報上洛比的眼睛會跟著你轉。
  //   布簾後面的後台休息區：一面貼滿尋人啟事的牆，和在等人的家屬。
  R.WorldHooks.LB51726 = function (api) {
    const { MAP, me, trip, text, toast, save } = api;
    const ctx = api.ctx();
    const K = R.LbKit(api), BK = R.BKit(api), { Q, CM } = K;
    const H = MAP.hall, B = MAP.back, C = MAP.curtain;
    const rng = (i) => { const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };

    // 廣播（每 30～45 秒一次）：一開始很正常，聽久了有點怪
    const PA = [
      "（廣播）歡迎來到洛比遊戲秀海選現場！請排好隊，準備好你最燦爛的笑容！",
      "（廣播）提醒各位參賽者：錄影期間請勿離開攝影棚。",
      "（廣播）第 6 號參賽者，請到攝影棚報到。……6 號？……6 號參賽者？",
      "（廣播）洛比今天心情很好喔！因為今天的參賽者，每一個都很——健康！",
      "（廣播）家屬請在後台休息區等候。錄影結束後，參賽者會……會由製作組另行安排。",
      "（廣播）好，好、好、好——歡迎來到洛比遊戲秀海選現場！",
    ];
    let paT = 8, paI = Q.paI || 0;
    function update(dt) {
      if (K.pending()) return;
      if (api.isBusy()) return;
      if ((paT -= dt) <= 0) { paT = 30 + Math.random() * 15; toast(PA[paI % PA.length]); paI++; Q.paI = paI; }
    }

    // ===== 畫 =====
    function robbieFace(x, y, r, now, look) {   // 海報、立牌用的洛比頭（睜著的眼睛會看著你）
      ctx.fillStyle = K.ROB.y; ctx.strokeStyle = "#111"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      const dx = me.x - x, dy = me.y - y, d = Math.hypot(dx, dy) || 1, px = (dx / d) * r * 0.08, py = (dy / d) * r * 0.08;
      ctx.fillStyle = "#111";
      for (const ex of [-0.32, 0.3]) { ctx.beginPath(); ctx.arc(x + ex * r + (look ? px : 0), y - r * 0.22 + (look ? py : 0), r * 0.11, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = K.ROB.b; ctx.beginPath(); ctx.arc(x - r * 0.58, y + r * 0.12, r * 0.16, 0, Math.PI * 2); ctx.arc(x + r * 0.55, y + r * 0.15, r * 0.16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#111"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x - r * 0.02, y + r * 0.12, r * 0.4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
    function balloons(x, y, now, k) {
      for (let i = 0; i < 5; i++) {
        const bx = x + (i - 2) * 16 + Math.sin(now / 900 + i + k) * 4, by = y - 70 - (i % 2) * 22 + Math.cos(now / 700 + i) * 3;
        ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(bx + 6, (y + by) / 2, bx, by + 16); ctx.stroke();
        ctx.fillStyle = i % 2 ? K.ROB.b : K.ROB.y; ctx.beginPath(); ctx.ellipse(bx, by, 14, 17, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.beginPath(); ctx.ellipse(bx - 5, by - 6, 3, 5, -0.4, 0, Math.PI * 2); ctx.fill();
      }
    }
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#16121e"; ctx.fillRect(x0, y0, 1280, 720);
      // 上方的牆：洛比配色的條紋壁紙＋跑馬燈
      for (let x = 160; x < 1840; x += 40) { ctx.fillStyle = (x / 40) % 2 ? "#e8c84a" : "#3a68c8"; ctx.fillRect(x, 140, 40, 280); }
      ctx.fillStyle = "rgba(10,8,20,.45)"; ctx.fillRect(160, 140, 1680, 280);
      ctx.fillStyle = "#2a2238"; ctx.fillRect(160, 400, 1680, 20);
      for (let i = 0; i < 42; i++) { const on = (Math.floor(now / 160) + i) % 4 !== 0; ctx.fillStyle = on ? "#ffe08a" : "#5a4a2a"; ctx.beginPath(); ctx.arc(180 + i * 40, 152, 5, 0, Math.PI * 2); ctx.fill(); }
      // 大廳地毯（黃藍格子，舊舊的）＋紅地毯（入口 → 攝影棚的門）
      for (let x = H.x; x < H.x + H.w; x += 80) for (let y = H.y; y < H.y + H.h; y += 80) {
        if (x < x0 - 80 || x > x0 + 1360 || y < y0 - 80 || y > y0 + 800) continue;
        ctx.fillStyle = ((x + y) / 80) % 2 ? "#3a3450" : "#2e2a42"; ctx.fillRect(x, y, 80, 80);
      }
      ctx.fillStyle = "#8a1a2a"; ctx.fillRect(940, 420, 120, 1080); ctx.fillStyle = "#e8c84a"; ctx.fillRect(940, 420, 6, 1080); ctx.fillRect(1054, 420, 6, 1080);
      ctx.fillStyle = "#24202e"; ctx.fillRect(900, 1300, 200, 260);
      // 地上的彩帶
      for (let i = 0; i < 90; i++) { const cx = H.x + rng(i) * H.w, cy = H.y + rng(i + 99) * H.h; ctx.fillStyle = ["#e8c84a", "#3a68c8", "#e8423a", "#fff"][i % 4]; ctx.save(); ctx.translate(cx, cy); ctx.rotate(rng(i + 7) * 6); ctx.fillRect(-4, -1.5, 8, 3); ctx.restore(); }
      // 海報：洛比的大頭照＋標語（眼睛跟著你）
      const slogans = ["贏取高額獎金！", "洛比是你的好朋友", "每週都有新朋友！", "笑一個！"];
      MAP.posters.forEach((p, i) => {
        ctx.fillStyle = "#f4ead0"; ctx.fillRect(p.x - 80, p.y - 110, 160, 210); ctx.strokeStyle = "#1a1a1a"; ctx.lineWidth = 3; ctx.strokeRect(p.x - 80, p.y - 110, 160, 210);
        ctx.fillStyle = i % 2 ? "#3a68c8" : "#e8423a"; ctx.fillRect(p.x - 72, p.y - 102, 144, 140);
        robbieFace(p.x, p.y - 34, 46, now, true);
        text(slogans[i], p.x, p.y + 70, "#1a1a1a", 15, 900);
        if (i === 2) { ctx.strokeStyle = "rgba(40,30,20,.7)"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(p.x + 40, p.y - 110); ctx.lineTo(p.x + 30, p.y - 60); ctx.lineTo(p.x + 50, p.y - 20); ctx.stroke(); }   // 被撕過又貼回去
      });
      // 攝影棚的門（上方的牆）：ON AIR 燈；輪到你的時候亮起來
      const D = MAP.studioDoor, open = BK.is(K.QID, "lbGame");
      ctx.fillStyle = "#1a1420"; ctx.fillRect(D.x - 110, D.y - 200, 220, 200);
      ctx.fillStyle = "#5a1a2a"; ctx.fillRect(D.x - 96, D.y - 186, 92, 186); ctx.fillRect(D.x + 4, D.y - 186, 92, 186);
      ctx.fillStyle = "#e8c84a"; ctx.fillRect(D.x - 14, D.y - 120, 8, 30); ctx.fillRect(D.x + 6, D.y - 120, 8, 30);
      ctx.fillStyle = open && Math.floor(now / 500) % 2 ? "#ff2a3a" : "#3a0a10"; ctx.fillRect(D.x - 60, D.y - 176, 120, 36);
      text("ON AIR", D.x, D.y - 157, open ? "#fff" : "#7a3a3a", 20, 900);
      ctx.fillStyle = "#1a1420"; ctx.fillRect(D.x - 90, D.y - 60, 180, 26); text("攝影棚 STUDIO", D.x, D.y - 47, "#f4e6c0", 14, 900);
      if (open) { const g = ctx.createRadialGradient(D.x, D.y, 10, D.x, D.y, 220); g.addColorStop(0, "rgba(255,220,140,.25)"); g.addColorStop(1, "rgba(255,220,140,0)"); ctx.fillStyle = g; ctx.fillRect(D.x - 220, D.y - 60, 440, 280); }
      // 報名台
      const Dk = MAP.desk;
      ctx.fillStyle = "#e8423a"; ctx.fillRect(Dk.x, Dk.y, Dk.w, Dk.h); ctx.fillStyle = "#b8282a"; ctx.fillRect(Dk.x, Dk.y + Dk.h - 12, Dk.w, 12);
      text("報名處", Dk.x + Dk.w / 2, Dk.y + 30, "#fff", 18, 900);
      for (let i = 0; i < 4; i++) { ctx.fillStyle = "#fff"; ctx.fillRect(Dk.x + 20 + i * 6, Dk.y - 10 - i * 3, 34, 22); ctx.strokeStyle = "#1a1a1a"; ctx.lineWidth = 1; ctx.strokeRect(Dk.x + 20 + i * 6, Dk.y - 10 - i * 3, 34, 22); }
      text("7", Dk.x + 55, Dk.y - 18, "#e8423a", 12, 900);
      // 排隊的紅龍柱（之字形）
      const post = (x, y) => { ctx.fillStyle = "#e8c84a"; ctx.beginPath(); ctx.arc(x, y, 8, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#8a6a1a"; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill(); };
      const rope = (a, b) => { ctx.strokeStyle = "#a8142a"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 14, b[0], b[1]); ctx.stroke(); };
      const QB = MAP.queueBox;   // 排隊區：外圍一圈紅龍柱、裡面隔成之字形
      const pts = [[QB.x, QB.y], [QB.x + QB.w, QB.y], [QB.x + QB.w, QB.y + QB.h], [QB.x, QB.y + QB.h], [QB.x, QB.y]];
      for (let i = 0; i < 4; i++) { const [a, b] = [pts[i], pts[i + 1]], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 130)); for (let k = 0; k < n; k++) rope([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], [a[0] + (b[0] - a[0]) * (k + 1) / n, a[1] + (b[1] - a[1]) * (k + 1) / n]); }
      rope([QB.x, QB.y + 120], [QB.x + QB.w - 110, QB.y + 120]); rope([QB.x + 110, QB.y + 240], [QB.x + QB.w, QB.y + 240]);
      for (const [x, y] of [...pts.slice(0, 4), [QB.x + QB.w - 110, QB.y + 120], [QB.x + 110, QB.y + 240], [QB.x + QB.w / 2, QB.y], [QB.x + QB.w / 2, QB.y + QB.h]]) post(x, y);
      ctx.fillStyle = "#e8c84a"; ctx.fillRect(QB.x + QB.w - 70, QB.y - 64, 120, 30); text("參賽者排隊處", QB.x + QB.w - 10, QB.y - 44, "#1a1a1a", 13, 900);
      // 歷屆冠軍牆：每一張都是拿著大支票的方塊，笑容一模一樣
      const CP = MAP.champs;
      ctx.fillStyle = "#3a2a1a"; ctx.fillRect(CP.x - 10, CP.y - 10, CP.w + 20, CP.h + 20); ctx.fillStyle = "#e8c84a"; ctx.fillRect(CP.x - 10, CP.y - 40, CP.w + 20, 32);
      text("★ 歷屆冠軍 ★", CP.x + CP.w / 2, CP.y - 18, "#3a2a1a", 16, 900);
      for (let i = 0; i < 8; i++) {
        const fx = CP.x + 12 + (i % 4) * 108, fy = CP.y + 8 + Math.floor(i / 4) * 110;
        ctx.fillStyle = "#f4ead0"; ctx.fillRect(fx, fy, 96, 96); ctx.strokeStyle = "#c8a83a"; ctx.lineWidth = 3; ctx.strokeRect(fx, fy, 96, 96);
        ctx.fillStyle = ["#c8503a", "#3a7ac8", "#5a8a3a", "#8a6a4a", "#c83a7a", "#3aa88a", "#a85a3a", "#6a6a72"][i]; ctx.fillRect(fx + 30, fy + 14, 36, 36);
        ctx.fillStyle = "#111"; ctx.fillRect(fx + 38, fy + 24, 4, 4); ctx.fillRect(fx + 54, fy + 24, 4, 4); ctx.strokeStyle = "#111"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(fx + 48, fy + 34, 8, 0.2, Math.PI - 0.2); ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.fillRect(fx + 10, fy + 56, 76, 30); ctx.strokeStyle = "#5a8a3a"; ctx.lineWidth = 2; ctx.strokeRect(fx + 10, fy + 56, 76, 30);
        ctx.fillStyle = "#3a6a2a"; ctx.font = "900 10px sans-serif"; ctx.textAlign = "center"; ctx.fillText("$1,000,000", fx + 48, fy + 75);
        if (i === 5) { ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(fx + 30, fy + 14, 36, 36); }   // 有一張臉被塗黑了
      }
      // 拍照區：洛比的人形立牌（幾個圈圈）
      const Bo = MAP.booth;
      ctx.fillStyle = "#2a2238"; ctx.fillRect(Bo.x - 110, Bo.y - 260, 220, 280);
      K.robbie(Bo.x, Bo.y, 0.9, now, { face: "happy" });
      text("和洛比拍照！", Bo.x, Bo.y + 40, "#ffd84a", 14, 900);
      // 氣球
      balloons(240, 1250, now, 0); balloons(1760, 480, now, 2); balloons(820, 470, now, 4); balloons(1760, 1250, now, 6);
      // 掃來掃去的舞台燈（地上的光圈）
      ctx.save(); ctx.globalCompositeOperation = "lighter";
      [[0, "255,220,120"], [2.1, "120,160,255"], [4.2, "255,120,160"]].forEach(([ph, c], i) => {
        const lx = H.x + H.w / 2 + Math.sin(now / 2300 + ph) * 640, ly = H.y + H.h / 2 + Math.cos(now / 1700 + ph * 1.3) * 300;
        const g = ctx.createRadialGradient(lx, ly, 10, lx, ly, 170); g.addColorStop(0, `rgba(${c},.18)`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(lx - 170, ly - 170, 340, 340);
      });
      ctx.restore();
      // ===== 布簾＋後台休息區 =====
      ctx.fillStyle = "#1a1418"; ctx.fillRect(B.x, B.y - 120, B.w + 20, B.h + 140);
      // 地板：舊的塑膠地磚；日光燈一閃一閃
      for (let x = B.x; x < B.x + B.w; x += 50) for (let y = B.y; y < B.y + B.h; y += 50) { ctx.fillStyle = ((x + y) / 50) % 2 ? "#4a4650" : "#423e48"; ctx.fillRect(x, y, 50, 50); }
      const flick = Math.sin(now / 90) > 0.93 || Math.sin(now / 1700) > 0.97;
      ctx.fillStyle = flick ? "rgba(10,10,20,.35)" : "rgba(220,240,255,.05)"; ctx.fillRect(B.x, B.y, B.w, B.h);
      for (const ly of [B.y + 160, B.y + 460]) { ctx.fillStyle = flick && ly < B.y + 300 ? "#5a5a62" : "#e8f4ff"; ctx.fillRect(B.x + 120, ly, 160, 8); }
      // 牆上的電視：一直重播上一集（雜訊裡的洛比）
      const tv = { x: B.x + B.w - 70, y: B.y + 230 };
      ctx.fillStyle = "#1a1a1e"; ctx.fillRect(tv.x - 46, tv.y - 34, 92, 68);
      for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,255,255,${rng(i + Math.floor(now / 80)) * 0.35})`; ctx.fillRect(tv.x - 40 + rng(i * 3 + Math.floor(now / 80)) * 80, tv.y - 28 + rng(i * 7 + Math.floor(now / 80)) * 56, 3, 2); }
      ctx.save(); ctx.beginPath(); ctx.rect(tv.x - 40, tv.y - 28, 80, 56); ctx.clip(); K.robbie(tv.x, tv.y + 40, 0.3, now, { face: "happy" }); ctx.restore();
      // 長桌：放著照片、蠟燭、花（像是守夜）
      const tb = { x: B.x + 30, y: B.y + 300, w: 200, h: 46 };
      ctx.fillStyle = "#6a5a4a"; ctx.fillRect(tb.x, tb.y, tb.w, tb.h); ctx.fillStyle = "#4a3a2a"; ctx.fillRect(tb.x, tb.y + tb.h - 8, tb.w, 8);
      for (let i = 0; i < 5; i++) { const fx = tb.x + 14 + i * 38; ctx.fillStyle = "#f4ead0"; ctx.fillRect(fx, tb.y - 22, 24, 28); ctx.fillStyle = ["#c8503a", "#3a7ac8", "#5a8a3a", "#8a6a4a", "#c83a7a"][i]; ctx.fillRect(fx + 6, tb.y - 16, 12, 12); }
      for (let i = 0; i < 3; i++) { const cx = tb.x + 30 + i * 70, fl = Math.sin(now / 120 + i * 2) * 1.5; ctx.fillStyle = "#f4ead0"; ctx.fillRect(cx - 3, tb.y + 10, 6, 14); ctx.fillStyle = "#ffb84a"; ctx.beginPath(); ctx.ellipse(cx + fl * 0.3, tb.y + 5, 3, 6 + fl, 0, 0, Math.PI * 2); ctx.fill();
        const g = ctx.createRadialGradient(cx, tb.y + 5, 2, cx, tb.y + 5, 40); g.addColorStop(0, "rgba(255,180,80,.25)"); g.addColorStop(1, "rgba(255,180,80,0)"); ctx.fillStyle = g; ctx.fillRect(cx - 40, tb.y - 35, 80, 80); }
      ctx.fillStyle = "#e8e8ec"; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(tb.x + tb.w - 20 + Math.cos(i * 1.6) * 7, tb.y + 20 + Math.sin(i * 1.6) * 5, 5, 0, Math.PI * 2); ctx.fill(); }
      // 尋人啟事的牆（後台上方的牆）
      for (let i = 0; i < 14; i++) {
        const px = B.x + 24 + (i % 7) * 54 + rng(i) * 6, py = B.y - 108 + Math.floor(i / 7) * 52 + rng(i + 3) * 6, rot = (rng(i + 5) - 0.5) * 0.2;
        ctx.save(); ctx.translate(px, py); ctx.rotate(rot + Math.sin(now / 1200 + i) * 0.01);
        ctx.fillStyle = "#f0ead8"; ctx.fillRect(0, 0, 44, 46); ctx.fillStyle = "#1a1a1a"; ctx.font = "900 8px sans-serif"; ctx.textAlign = "center"; ctx.fillText("尋人", 22, 10);
        ctx.strokeStyle = "#555"; ctx.lineWidth = 1.5; ctx.strokeRect(13, 14, 18, 18); ctx.fillStyle = "#555"; ctx.fillText(String([3, 4, 1, 6, 2, 5, 8, 3, 1, 7, 4, 2, 6, 5][i]), 22, 27);
        ctx.fillRect(8, 36, 28, 2); ctx.fillRect(8, 40, 20, 2);
        ctx.restore();
      }
      text("尋人啟事", B.x + B.w / 2, B.y - 112, "#c8b8a8", 12, 900);
      // 摺疊椅、咖啡機、一盒衛生紙
      for (const [cx, cy] of [[1990, 840], [2120, 840], [2250, 1060], [2150, 1180]]) { ctx.fillStyle = "#5a5a62"; ctx.fillRect(cx - 14, cy - 14, 28, 26); ctx.fillStyle = "#3a3a42"; ctx.fillRect(cx - 14, cy - 22, 28, 8); }
      ctx.fillStyle = "#4a4a52"; ctx.fillRect(2240, 660, 50, 64); ctx.fillStyle = "#e8423a"; ctx.beginPath(); ctx.arc(2265, 680, 4, 0, Math.PI * 2); ctx.fill(); text("咖啡（故障）", 2265, 740, "#8a8a92", 11, 900);
      ctx.fillStyle = "#e8e8ec"; ctx.fillRect(2190, 1110, 34, 22); text("衛生紙", 2207, 1150, "#8a8a92", 10, 900);
      // 布簾（紅絲絨，半開）
      ctx.fillStyle = "#7a0a1a";
      for (let i = 0; i < 6; i++) { const sw = Math.sin(now / 900 + i) * 2; ctx.fillRect(C.x + (i < 3 ? i * 10 : C.w - (6 - i) * 10) + sw, C.y - 80, 10, C.h + 80); }
      ctx.fillStyle = "#e8c84a"; ctx.fillRect(C.x, C.y - 86, C.w, 8);
      text("家屬休息區", C.x + C.w / 2, C.y - 96, "#c8b8a8", 12, 900);
    }
    // 排隊的參賽者（方塊＋號碼牌）：偶爾往前挪一步、偶爾回頭看你
    function drawTop(now) {
      MAP.queue.forEach((q, i) => {
        const bob = Math.sin(now / 600 + i * 1.7) * 1.5, look = Math.sin(now / 3000 + i * 2.3) > 0.85;
        K.rivalBox({ n: q.n, col: q.col }, q.x, q.y + bob, now);
        if (look) { ctx.fillStyle = "#111"; ctx.fillRect(q.x - 8 + Math.sign(me.x - q.x) * 3, q.y - 20, 3, 3); ctx.fillRect(q.x + 5 + Math.sign(me.x - q.x) * 3, q.y - 20, 3, 3); }
      });
    }
    function click(p) {
      const D = MAP.studioDoor;
      if (BK.hit(p, { x: D.x, y: D.y - 90 }, 110)) {
        if (!BK.is(K.QID, "lbGame")) { toast(CM.progressOf(trip, K.QID) > 1 ? "攝影棚的門關著。裡面很安靜。" : "門上寫著：錄影中，非參賽者請勿進入。（先到報名台報名）"); return true; }
        if (!R.MAPS["LB51726/stage"] || !R.LbStage) { toast("（攝影棚還在佈置中）"); return true; }
        BK.reach({ x: D.x, y: D.y + 60 }, 60, () => { Q.phase = "game"; save(); api.changeScene("stage", R.MAPS["LB51726/stage"].arrive, "洛比遊戲秀，錄影開始！"); });
        return true;
      }
      return false;
    }
    function mini(dot) { const D = MAP.studioDoor; dot(D.x, D.y, 6, BK.is(K.QID, "lbGame") ? "#ff2a3a" : "#6a6a72"); }
    return { update, drawFloor, drawTop, click, act: K.act, mini };
  };
})();
