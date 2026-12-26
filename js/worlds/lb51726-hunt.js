/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/lb51726-hunt.js": "20261226162752" });
// #LB51726 洛比遊戲秀：通風管＋整間後台（使用者 11/28；11/29 起先收起來——目前沒有入口，留給之後的後台用）
//   中場休息時，從家屬休息區牆上的通風口爬進通風管（裡面是安全的），從網子下到後台的房間。
//   後台由洛比做出來的守衛毛毛蟲「蓋德」看守：藍色的三節，每節都是一張眼睛被塗掉、咧嘴大笑的臉。蓋德沒有視力，靠聲音找人；碰到你＝jumpscare＋這輪冒險結束。
//   聲音：一般走路很大聲；按住 Shift（或畫面下方的按鈕）躡手躡腳（慢、很小聲）；站著不動沒有聲音；踩到空罐子、拿東西、爬網子都有聲音；背著阿哲比較大聲。
//   每把一份資料帶回通風管＝蓋德防守失敗一次；失敗三次之後再下去，會撞見蓋德被洛比滅口，之後換洛比巡邏（lb51726-robbie 的部分，看得到也聽得到）。
//   數值暫定。
(function () {
  const R = (window.RPG = window.RPG || {});
  const base = R.WorldHooks.LB51726;
  R.LbHunt = true;

  // ===== 資料的內容（NPC／文件的文字，Claude 寫的）=====
  //   使用者 11/28：觀眾都是真的——他們是飼料；獎金其實是封口費。（整個攝影棚是收容洛比的機構，用假的夢想把牠困在這裡）
  const DOCS = {
    props: { title: "淘汰者處理流程", body: [
      "【第 41 集　淘汰者處理】",
      "淘汰者：2 名（5 號、8 號）。",
      "處理：遊戲結束後，由工作人員以擔架送往營養部。",
      "注意事項：處理前請先回收號碼牌。洛比是用號碼認人的——號碼牌不見的參賽者，洛比會一直找。",
      "（板子背面用原子筆寫著：今天的七號看起來很健康。）" ] },
    feed: { title: "養分紀錄", body: [
      "第 39 集：養分 3 份（淘汰者）。觀眾席補充 40 名。收容對象情緒穩定。",
      "第 40 集：養分 2 份。觀眾席補充 40 名。收容對象詢問收視率。已回答：全國第一。",
      "第 41 集：養分 2 份＋冠軍 1 份（特別節目）。收容對象說：「我好像快要可以飛了。」",
      "備註：觀眾席的觀眾＝飼料。錄影期間請持續播放掌聲，讓收容對象以為大家是為牠鼓掌。觀眾不可離席。",
      "（最後一行的字跡很亂：「牠開始問觀眾為什麼都不笑了。」）" ] },
    dress: { title: "冠軍的東西", body: [
      "一個紙箱，裡面是八張大支票、八張號碼牌，和八套被摺得很整齊的衣服。",
      "每一張大支票上都夾著一張收據。收款人：冠軍家屬。名目：獎金。",
      "收據的背面蓋著另一個章：「封口費。附保密切結書。」",
      "最上面那件外套的口袋裡有一張照片：一位阿姨和一個年輕人，笑得很開心。",
      "（你想起家屬休息區那位等兒子的阿姨。）" ] },
  };

  R.WorldHooks.LB51726 = function (api) {
    const M = api.MAP;
    // 使用者 11/29 改版：家屬休息區的通風口拿掉了（攝影棚的門關上之後就回不去海選現場）；這整間後台（營養部、化妝間、監控室）先收起來，留給之後的後台
    if (!M.lbVent && !M.lbBack) return base(api);
    return huntScene(api);
  };

  // ================= 家屬休息區的通風口 =================
  const HALL_VENT = { x: 2290, y: 1180 };
  function wrapHall(api, h) {
    const ctx = api.ctx(), K = R.LbKit(api), BK = R.BKit(api), { Q } = K;
    const open = () => Q.phase === "break" || Q.phase === "silenced";
    return Object.assign({}, h, {
      drawFloor(now, x0, y0) {
        h.drawFloor(now, x0, y0);
        const v = HALL_VENT;
        ctx.fillStyle = "#2a2a30"; ctx.fillRect(v.x - 34, v.y - 34, 68, 68); ctx.strokeStyle = "#5a5a62"; ctx.lineWidth = 3; ctx.strokeRect(v.x - 34, v.y - 34, 68, 68);
        ctx.strokeStyle = "#16161a"; ctx.lineWidth = 2; for (let i = -24; i <= 24; i += 8) { ctx.beginPath(); ctx.moveTo(v.x - 28, v.y + i); ctx.lineTo(v.x + 28, v.y + i); ctx.stroke(); }
        if (open()) { const k = 0.5 + 0.5 * Math.sin(now / 300); ctx.strokeStyle = `rgba(255,216,74,${0.4 + 0.5 * k})`; ctx.lineWidth = 3; ctx.strokeRect(v.x - 40, v.y - 40, 80, 80); api.text("通風口", v.x, v.y - 48, "#ffd84a", 12, 900); }
      },
      click(p) {
        const v = HALL_VENT;
        if (BK.hit(p, v, 60)) {
          if (!open()) { api.toast("牆上的通風口。網子用螺絲鎖著……其中兩顆螺絲已經鬆了。"); return true; }
          BK.reach({ x: v.x - 50, y: v.y - 20 }, 50, () => { api.save(); api.changeScene("vent", R.MAPS["LB51726/vent"].arrive, "通風管"); });
          return true;
        }
        return h.click ? h.click(p) : false;
      },
      mini(dot) { h.mini?.(dot); if (open()) dot(HALL_VENT.x, HALL_VENT.y, 5, "#ffd84a"); },
      update(dt) {
        h.update?.(dt);
        // 先救出阿哲、之後才跟小萍說話：說完話就直接算救出來了
        if (Q.zheSaved && BK.is(K.FID, "lbRescue")) BK.adv(K.FID, "阿哲已經在這裡了");
      },
      drawTop(now) {
        h.drawTop?.(now);
        if (Q.zheSaved) { const p = api.MAP.npcs.find((n) => n.id === "ping"); if (p) { K.rivalBox({ n: 3, col: "#8a8a92" }, p.x + 56, p.y + 6 + Math.sin(now / 60) * 1, now, { pale: true }); api.text("阿哲", p.x + 56, p.y - 26, "#c8b8a8", 11, 900); } }
      },
    });
  }

  // ================= 通風管＋後台 =================
  function huntScene(api) {
    const { MAP, me, trip, text, toast, save, dist, openPanel, esc } = api;
    const ctx = api.ctx();
    const K = R.LbKit(api), BK = R.BKit(api), { Q } = K;
    const now0 = () => performance.now();
    const VENT = !!MAP.lbVent;
    Q.docs = Q.docs || []; Q.fails = Q.fails || 0;
    const rng = (i) => { const x = Math.sin(i * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };

    // ===== 躡手躡腳（Shift 或按鈕）=====
    let shift = false, sneakLock = false;
    const sneaking = () => shift || sneakLock;
    window.addEventListener("keydown", (e) => { if (e.key === "Shift") shift = true; if (e.code === "Space" && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || "")) { me.target = null; e.preventDefault(); } });
    window.addEventListener("keyup", (e) => { if (e.key === "Shift") shift = false; });
    window.addEventListener("blur", () => { shift = false; });
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "lb-sneak"; btn.textContent = "躡手躡腳：關（Shift）";
    btn.addEventListener("click", () => { sneakLock = !sneakLock; btn.textContent = `躡手躡腳：${sneakLock ? "開" : "關"}（Shift）`; btn.classList.toggle("on", sneakLock); });
    if (!VENT) document.body.appendChild(btn);

    // ===== 聲音 =====
    const rings = [];          // 畫出來的聲波
    const listeners = [];      // 聽得到聲音的東西（蓋德／洛比）
    function noise(x, y, r, label) {
      rings.push({ x, y, r, t: now0() });
      for (const l of listeners) l.hear(x, y, r, label);
    }
    let stepT = 0, lastX = me.x, lastY = me.y;
    function playerNoise(dt) {
      const moved = dist(me.x, me.y, lastX, lastY); lastX = me.x; lastY = me.y;
      if (moved < 0.5) return;
      if ((stepT -= dt) > 0) return;
      stepT = sneaking() ? 0.55 : 0.32;
      const carry = Q.carry === "zhe" ? 1.6 : 1;
      noise(me.x, me.y, (sneaking() ? 70 : 280) * carry, "step");
    }

    // ===== 死亡：jumpscare → 這輪冒險結束 =====

    if (VENT) return ventScene();
    return backScene();

    // ================= 通風管 =================
    function ventScene() {
      // 從後台爬上來：帶著資料＝蓋德防守失敗一次
      setTimeout(() => {
        if (Q.carryDoc) {
          const id = Q.carryDoc; Q.carryDoc = null;
          if (!Q.docs.includes(id)) { Q.docs.push(id); Q.fails++; }
          save();
          showDoc(DOCS[id], Q.docs.length >= 3 ? "三份資料都拿到了。" : `（拿到 ${Q.docs.length} / 3 份資料）`);
          if (Q.docs.length >= 3 && BK.is(K.QID, "lbSneak")) BK.adv(K.QID, "三份資料都拿到了。回去告訴穿西裝的男人");
        }
      }, 400);
      function update(dt) {
        if (K.pending()) return;
        if (api.isBusy()) return;
      }
      function drawFloor(now, x0, y0) {
        ctx.fillStyle = "#08080a"; ctx.fillRect(x0, y0, 1280, 720);
        for (const r of MAP.walk) {
          ctx.fillStyle = "#3a3c42"; ctx.fillRect(r.x, r.y, r.w, r.h);
          ctx.strokeStyle = "#5a5c64"; ctx.lineWidth = 4; ctx.strokeRect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
          const horiz = r.w > r.h;
          for (let k = 0; k < (horiz ? r.w : r.h); k += 120) {   // 接縫和鉚釘
            const sx = horiz ? r.x + k : r.x, sy = horiz ? r.y : r.y + k;
            ctx.fillStyle = "#2a2c32"; if (horiz) ctx.fillRect(sx, sy, 4, r.h); else ctx.fillRect(sx, sy, r.w, 4);
            ctx.fillStyle = "#6a6c74"; for (const [dx, dy] of horiz ? [[8, 8], [8, r.h - 8]] : [[8, 8], [r.w - 8, 8]]) { ctx.beginPath(); ctx.arc(sx + dx, sy + dy, 2.5, 0, Math.PI * 2); ctx.fill(); }
          }
        }
        // 灰塵
        for (let i = 0; i < 60; i++) { const r = MAP.walk[i % MAP.walk.length]; ctx.fillStyle = "rgba(160,150,130,.12)"; ctx.beginPath(); ctx.arc(r.x + rng(i) * r.w, r.y + rng(i + 50) * r.h, 2 + rng(i + 9) * 3, 0, Math.PI * 2); ctx.fill(); }
        // 網子：底下的光從格子透上來
        for (const g of MAP.grates) {
          const lit = !g.welded;
          if (lit) { const gl = ctx.createRadialGradient(g.x, g.y, 4, g.x, g.y, 90); gl.addColorStop(0, g.id === "hall" ? "rgba(255,220,160,.35)" : "rgba(200,220,255,.22)"); gl.addColorStop(1, "rgba(0,0,0,0)"); ctx.fillStyle = gl; ctx.fillRect(g.x - 90, g.y - 90, 180, 180); }
          ctx.fillStyle = g.welded ? "#1a1418" : "#14141a"; ctx.fillRect(g.x - 30, g.y - 30, 60, 60);
          ctx.strokeStyle = g.welded ? "#6a3a2a" : "#8a8c94"; ctx.lineWidth = 2; for (let i = -24; i <= 24; i += 8) { ctx.beginPath(); ctx.moveTo(g.x - 28, g.y + i); ctx.lineTo(g.x + 28, g.y + i); ctx.moveTo(g.x + i, g.y - 28); ctx.lineTo(g.x + i, g.y + 28); ctx.stroke(); }
          if (g.welded) { ctx.strokeStyle = "#c86a2a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(g.x - 30, g.y - 30); ctx.lineTo(g.x + 30, g.y + 30); ctx.moveTo(g.x + 30, g.y - 30); ctx.lineTo(g.x - 30, g.y + 30); ctx.stroke(); }
          else if (g.id !== "hall") { ctx.fillStyle = `rgba(120,160,255,${0.06 + 0.05 * Math.sin(now / 400 + g.x)})`; ctx.fillRect(g.x - 30, g.y - 30, 60, 60); }
          text(g.name + (g.welded ? "（焊死了）" : g.id === "hall" ? "（回去）" : ""), g.x, g.y - 40, g.welded ? "#8a6a5a" : "#f4e6c0", 12, 900);
        }
        // 死路的盡頭：掉了一張號碼牌
        if (!Q.card3) { const d = MAP.dropped; ctx.fillStyle = "#fff"; ctx.save(); ctx.translate(d.x, d.y); ctx.rotate(0.3); ctx.fillRect(-14, -10, 28, 20); ctx.strokeStyle = "#e8423a"; ctx.lineWidth = 2; ctx.strokeRect(-14, -10, 28, 20); ctx.restore(); text("3", d.x, d.y + 4, "#e8423a", 12, 900); }
      }
      function drawTop(now) {
        // 通風管裡很暗：只看得到身邊
        const c = K.camC();
        ctx.save(); ctx.fillStyle = "rgba(0,0,0,.78)"; ctx.beginPath(); ctx.rect(c.x - 660, c.y - 380, 1320, 760); ctx.arc(me.x, me.y, 260, 0, Math.PI * 2, true); ctx.fill("evenodd");
        const g = ctx.createRadialGradient(me.x, me.y, 120, me.x, me.y, 262); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.78)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(me.x, me.y, 262, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        for (const gr of MAP.grates) if (!gr.welded && dist(me.x, me.y, gr.x, gr.y) > 260) { ctx.fillStyle = "rgba(200,220,255,.25)"; ctx.fillRect(gr.x - 4, gr.y - 4, 8, 8); }   // 遠處的網子：一點光
        if (Q.carry === "zhe") text("（背著阿哲）", me.x, me.y - 46, "#e87a9a", 12, 900);
      }
      function click(p) {
        for (const g of MAP.grates) if (BK.hit(p, g, 50)) {
          BK.reach({ x: g.x, y: g.y }, 40, () => {
            if (g.welded) { toast("網子被焊死了。從縫隙往下看：一整面牆的螢幕，每一個都在播攝影棚的觀眾席。觀眾們被綁在座位上，嘴角被膠帶貼成笑的形狀。"); return; }
            if (g.id === "hall") {
              if (Q.carry === "zhe") { Q.carry = null; Q.zheSaved = true; save(); if (BK.is(K.FID, "lbRescue")) BK.adv(K.FID, "把阿哲帶出來了！"); }
              save(); api.changeScene(null, { x: HALL_VENT.x - 60, y: HALL_VENT.y - 30 }, "家屬休息區");
              return;
            }
            const bg = R.MAPS["LB51726/backstage"].grates.find((x) => x.id === g.id);
            Q.entered = (Q.entered || 0) + 1; save();
            api.changeScene("backstage", { x: bg.x, y: bg.y + 30 }, `後台・${g.name}`);
          });
          return true;
        }
        const d = MAP.dropped;
        if (!Q.card3 && BK.hit(p, d, 40)) { BK.reach(d, 40, () => { Q.card3 = true; save(); toast("一張號碼牌：「3」。邊緣有指甲抓過的痕跡。……三號，上禮拜的參賽者。他在這裡待過。"); }); return true; }
        return false;
      }
      const speedMul = () => (Q.carry === "zhe" ? 0.4 : 0.6);   // 在通風管裡用爬的
      function stageText(id, st) {
        if (id === K.QID && st?.type === "lbSneak") return `中場休息：從通風管下到後台，把資料帶回來（${Q.docs.length} / 3）`;
        return null;
      }
      return { update, drawFloor, drawTop, click, speedMul, stageText, act: K.act };
    }

    function showDoc(d, note) {
      openPanel(d.title, `<div class="lb-doc">${d.body.map((l) => `<p>${esc(l)}</p>`).join("")}</div><p class="tv-note">${esc(note || "")}</p><div class="tv-row"><button type="button" class="ghost" data-close>收好</button></div>`);
    }

    // ================= 後台 =================
    function backScene() {
      const ROOMS = MAP.rooms;
      // ---- 格子路徑（BFS）：蓋德／洛比用 ----
      const CS = 30, GW = Math.ceil(MAP.w / CS), GH = Math.ceil(MAP.h / CS);
      let grid = null;
      function buildGrid() { grid = new Uint8Array(GW * GH); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) grid[j * GW + i] = api.blocked(i * CS + CS / 2, j * CS + CS / 2, 12) ? 0 : 1; }
      function path(ax, ay, bx, by) {
        if (!grid) buildGrid();
        const s = [Math.floor(ax / CS), Math.floor(ay / CS)], t = [Math.floor(bx / CS), Math.floor(by / CS)];
        const id = (i, j) => j * GW + i, prev = new Int32Array(GW * GH).fill(-1), q = [id(...s)]; prev[id(...s)] = id(...s);
        let found = false;
        while (q.length) {
          const c = q.shift(), ci = c % GW, cj = (c / GW) | 0;
          if (ci === t[0] && cj === t[1]) { found = true; break; }
          for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ni = ci + di, nj = cj + dj; if (ni < 0 || nj < 0 || ni >= GW || nj >= GH) continue; const n = id(ni, nj); if (!grid[n] || prev[n] >= 0) continue; prev[n] = c; q.push(n); }
        }
        if (!found) return null;
        const out = []; let c = id(...t);
        while (c !== id(...s)) { out.push({ x: (c % GW) * CS + CS / 2, y: ((c / GW) | 0) * CS + CS / 2 }); c = prev[c]; }
        return out.reverse().filter((_, i, a) => i % 2 === 1 || i === a.length - 1);
      }

      // ---- 監控室的門：蓋德的鑰匙卡才打得開 ----
      const CD = MAP.ctrlDoor;
      const ctrlLocked = () => !Q.keycard;
      const hookBlocked = (x, y, h) => ctrlLocked() && x + h > CD.x && x - h < CD.x + CD.w && y + h > CD.y && y - h < CD.y + CD.h;

      // ---- 蓋德（Q.g 保存位置；換場景回來還在原地）----
      const P = MAP.patrol.map(([x, y]) => ({ x, y }));
      Q.g = Q.g || { x: P[3].x, y: P[3].y, wi: 3 };
      const G = { x: Q.g.x, y: Q.g.y, wi: Q.g.wi, st: "patrol", path: null, tgt: null, wait: 0, trail: [], heardAt: 0, laughT: 2, alive: !Q.silenced };
      // 剛下來的時候：蓋德不會在你旁邊
      if (dist(G.x, G.y, me.x, me.y) < 520) { let far = 0; P.forEach((p, i) => { if (dist(p.x, p.y, me.x, me.y) > dist(P[far].x, P[far].y, me.x, me.y)) far = i; }); G.x = P[far].x; G.y = P[far].y; G.wi = far; }
      for (let i = 0; i < 40; i++) G.trail.push({ x: G.x, y: G.y });
      const graceUntil = now0() + 1500;
      listeners.push({ hear(x, y, r, label) {
        if (!G.alive) return;
        if (dist(x, y, G.x, G.y) > r) return;
        G.st = "hunt"; G.tgt = { x, y }; G.path = path(G.x, G.y, x, y); G.wait = 0; G.heardAt = now0();
      } });
      function gaardUpdate(dt) {
        if (!G.alive) return;
        const sp = G.st === "hunt" ? 140 : G.st === "search" ? 40 : 72;
        let tgt = null;
        if (G.st === "patrol") {
          if (!G.path || !G.path.length) { G.wi = (G.wi + 1) % P.length; G.path = path(G.x, G.y, P[G.wi].x, P[G.wi].y) || []; }
          tgt = G.path[0];
        } else if (G.st === "hunt") {
          tgt = G.path && G.path[0];
          if (!tgt) { G.st = "search"; G.wait = 2.6; }
        } else if (G.st === "search") {
          G.wait -= dt;
          tgt = { x: G.tgt.x + Math.cos(now0() / 300) * 40, y: G.tgt.y + Math.sin(now0() / 260) * 40 };
          if (G.wait <= 0) { G.st = "patrol"; let best = 0; P.forEach((p, i) => { if (dist(p.x, p.y, G.x, G.y) < dist(P[best].x, P[best].y, G.x, G.y)) best = i; }); G.wi = best; G.path = path(G.x, G.y, P[best].x, P[best].y) || []; }
        }
        if (tgt) {
          const dx = tgt.x - G.x, dy = tgt.y - G.y, d = Math.hypot(dx, dy);
          if (d < 6) { if (G.path?.length && G.st !== "search") G.path.shift(); }
          else { G.x += (dx / d) * Math.min(d, sp * dt); G.y += (dy / d) * Math.min(d, sp * dt); }
        }
        // 身體一節一節跟著頭
        const hd = G.trail[0];
        if (dist(hd.x, hd.y, G.x, G.y) > 3) { G.trail.unshift({ x: G.x, y: G.y }); G.trail.length = 40; }
        Q.g = { x: G.x, y: G.y, wi: G.wi };
        // 笑聲（聽得到牠在哪裡）
        if ((G.laughT -= dt) <= 0) { G.laughT = 3 + Math.random() * 3; G.laugh = now0(); if (dist(G.x, G.y, me.x, me.y) < 700) api.sfx("sounds/slime-move.mp3"); }
        // 碰到＝死
        if (now0() > graceUntil) for (const sg of gaardSegs()) if (dist(sg.x, sg.y, me.x, me.y) < 40) { K.die("gaard", "你沒有聽到牠爬過來的聲音。三張咧開的嘴，一起笑了。"); return; }
      }
      function gaardSegs() { return [G.trail[0], G.trail[Math.min(G.trail.length - 1, 13)], G.trail[Math.min(G.trail.length - 1, 26)]]; }

      // ---- 拿資料、背阿哲、爬回網子（需要一點時間，會發出聲音）----
      let act = null;   // { t, dur, label, done }
      function doAct(label, dur, loud, done) { me.target = null; act = { t: 0, dur, label, done }; noise(me.x, me.y, loud, "act"); }

      function update(dt) {
        if (K.pending()) return;
        if (api.isBusy()) return;
        if (K.over) return;
        if (act) { me.target = null; act.t += dt; if (act.t >= act.dur) { const d = act.done; act = null; d(); } }
        playerNoise(dt);
        // 踩到空罐子
        for (const [i, d] of MAP.debris.entries()) { if ((Q.kicked || []).includes(i)) continue; if (dist(me.x, me.y, d.x, d.y) < 24) { Q.kicked = [...(Q.kicked || []), i]; save(); noise(d.x, d.y, 560, "can"); api.sfx("sounds/coin-toss.mp3"); toast("哐啷——！你踢到了一個空罐子。"); } }
        gaardUpdate(dt);
      }

      // ================= 畫 =================
      function room(r, floor, wall) {
        ctx.fillStyle = wall; ctx.fillRect(r.x - 14, r.y - 60, r.w + 28, 60);
        ctx.fillStyle = floor; ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 14; ctx.strokeRect(r.x - 7, r.y - 7, r.w + 14, r.h + 14);
        text(r.name, r.x + 70, r.y - 30, "#c8c0b0", 14, 900);
      }
      function drawFloor(now, x0, y0) {
        ctx.fillStyle = "#0a090c"; ctx.fillRect(x0, y0, 1280, 720);
        // 走廊：水泥地、電線、器材箱、緊急照明
        ctx.fillStyle = "#2c2a30"; ctx.fillRect(150, 640, 2100, 160);
        for (let x = 150; x < 2250; x += 100) { ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(x, 640, 2, 160); }
        ctx.strokeStyle = "#141216"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(150, 790); for (let x = 150; x < 2250; x += 60) ctx.lineTo(x, 786 + Math.sin(x / 70) * 6); ctx.stroke();
        for (const ex of [600, 1300, 2000]) { const on = Math.floor(now / 700 + ex) % 2; ctx.fillStyle = on ? "#c8142a" : "#4a0a10"; ctx.fillRect(ex - 14, 630, 28, 10); if (on) { const g = ctx.createRadialGradient(ex, 650, 4, ex, 650, 160); g.addColorStop(0, "rgba(200,20,40,.18)"); g.addColorStop(1, "rgba(200,20,40,0)"); ctx.fillStyle = g; ctx.fillRect(ex - 160, 630, 320, 200); } }
        for (const [cx, cy] of [[980, 670], [1240, 770], [2210, 770]]) { ctx.fillStyle = "#3a3640"; ctx.fillRect(cx - 26, cy - 16, 52, 32); ctx.strokeStyle = "#5a5660"; ctx.lineWidth = 2; ctx.strokeRect(cx - 26, cy - 16, 52, 32); ctx.fillStyle = "#c8a83a"; ctx.fillRect(cx - 5, cy - 3, 10, 6); }
        // ---- 道具間：聚光燈架、擔架、號碼牌看板、推車 ----
        const pr = ROOMS.props; room(pr, "#34303a", "#24202a");
        for (const sx of [230, 330]) { ctx.strokeStyle = "#5a5a62"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx, 520); ctx.lineTo(sx, 440); ctx.moveTo(sx - 20, 520); ctx.lineTo(sx + 20, 520); ctx.stroke(); ctx.fillStyle = "#2a2a30"; ctx.beginPath(); ctx.arc(sx, 430, 16, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#e8e0b0"; ctx.beginPath(); ctx.arc(sx + 6, 430, 7, 0, Math.PI * 2); ctx.fill(); }
        for (const [sx, sy] of [[560, 360], [560, 470]]) { ctx.fillStyle = "#8a8a92"; ctx.fillRect(sx - 80, sy - 22, 160, 44); ctx.fillStyle = "#d8d8d0"; ctx.fillRect(sx - 74, sy - 16, 148, 32); ctx.fillStyle = "rgba(120,20,30,.35)"; ctx.beginPath(); ctx.ellipse(sx + 20, sy + 4, 26, 9, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = "#4a3a2a"; ctx.fillRect(170, 170, 240, 120); for (let i = 0; i < 8; i++) { ctx.fillStyle = "#fff"; ctx.fillRect(180 + (i % 4) * 56, 180 + Math.floor(i / 4) * 54, 44, 40); text(String(i + 1), 202 + (i % 4) * 56, 206 + Math.floor(i / 4) * 54, i === 6 ? "#e8423a" : "#3a3a42", 16, 900); }
        text("號碼牌回收", 290, 162, "#8a7a6a", 11, 900);
        // ---- 營養部：桶子、管線（往舞台）、漏斗 ----
        const fr = ROOMS.feed; room(fr, "#2e3430", "#1e2420");
        for (let i = 0; i < 6; i++) { const bx = 1420 + (i % 3) * 90, by = 230 + Math.floor(i / 3) * 110; ctx.fillStyle = "#3a5a3a"; ctx.beginPath(); ctx.ellipse(bx, by, 34, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#2a3a2a"; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = "#e8e0b0"; ctx.fillRect(bx - 22, by - 7, 44, 14); text("養分", bx, by + 4, "#3a3a2a", 10, 900); }
        ctx.strokeStyle = "#5a5a62"; ctx.lineWidth = 18; ctx.beginPath(); ctx.moveTo(1900, 520); ctx.lineTo(1900, 300); ctx.lineTo(2240, 300); ctx.stroke(); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(2000, 520); ctx.lineTo(2000, 200); ctx.lineTo(2240, 200); ctx.stroke();
        text("→ 舞台", 2190, 186, "#8a8a92", 11, 900);
        ctx.fillStyle = "#4a4a52"; ctx.beginPath(); ctx.moveTo(1850, 420); ctx.lineTo(1950, 420); ctx.lineTo(1915, 500); ctx.lineTo(1885, 500); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "rgba(60,10,16,.6)"; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(1880 + rng(i) * 160, 460 + rng(i + 4) * 90, 14 + rng(i + 8) * 18, 6 + rng(i + 2) * 6, 0, 0, Math.PI * 2); ctx.fill(); }
        // ---- 化妝間：有燈泡的鏡子、衣架、紙箱、衣櫃 ----
        const dr = ROOMS.dress; room(dr, "#3a3236", "#2a2226");
        for (let i = 0; i < 4; i++) { const mx = 1420 + i * 150; ctx.fillStyle = "#c8d0d8"; ctx.fillRect(mx, 880, 100, 70); ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(mx + 8, 886, 30, 58); for (let b = 0; b < 5; b++) { ctx.fillStyle = Math.sin(now / 200 + b + i) > -0.8 ? "#ffe8a8" : "#5a4a2a"; ctx.beginPath(); ctx.arc(mx + 10 + b * 20, 876, 4, 0, Math.PI * 2); ctx.fill(); } }
        ctx.strokeStyle = "#8a8a92"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(1420, 1060); ctx.lineTo(1660, 1060); ctx.stroke(); for (let i = 0; i < 6; i++) { ctx.fillStyle = ["#3a68c8", "#e8c84a", "#c8423a", "#3a68c8", "#e8c84a", "#6a6a72"][i]; ctx.fillRect(1430 + i * 38, 1062, 30, 50); }
        ctx.fillStyle = "#8a6a4a"; ctx.fillRect(1520, 1120, 90, 60); ctx.strokeStyle = "#5a4a2a"; ctx.lineWidth = 2; ctx.strokeRect(1520, 1120, 90, 60); ctx.beginPath(); ctx.moveTo(1520, 1150); ctx.lineTo(1610, 1150); ctx.stroke();
        ctx.fillStyle = "#4a3a2a"; ctx.fillRect(2140, 1150, 100, 110); ctx.fillStyle = "#3a2a1a"; ctx.fillRect(2188, 1150, 4, 110); ctx.fillStyle = "#c8a83a"; ctx.fillRect(2178, 1200, 4, 10); ctx.fillRect(2198, 1200, 4, 10);
        text("衣櫃", 2190, 1140, "#8a7a6a", 11, 900);
        // ---- 監控室：滿牆的螢幕（門鎖著）----
        const cr = ROOMS.ctrl; room(cr, "#24262e", "#16181e");
        for (let i = 0; i < 12; i++) { const sx = 180 + (i % 6) * 95, sy = 890 + Math.floor(i / 6) * 70; ctx.fillStyle = "#0a0a10"; ctx.fillRect(sx, sy, 84, 58); ctx.fillStyle = `rgba(120,160,200,${0.25 + 0.15 * Math.sin(now / 300 + i)})`; ctx.fillRect(sx + 4, sy + 4, 76, 50); ctx.fillStyle = "rgba(40,40,60,.6)"; for (let k = 0; k < 6; k++) ctx.fillRect(sx + 10 + k * 11, sy + 30, 8, 8); }
        ctx.fillStyle = "#3a3a42"; ctx.fillRect(220, 1110, 300, 50);
        ctx.fillStyle = ctrlLocked() ? "#5a2a2a" : "#2a4a2a"; ctx.fillRect(CD.x, CD.y + 20, CD.w, 30); text(ctrlLocked() ? "🔒 監控室" : "監控室", CD.x + CD.w / 2, CD.y + 40, "#f4e6c0", 12, 900);
        // ---- 網子、資料、阿哲、空罐子 ----
        for (const g of MAP.grates) { ctx.fillStyle = "#14141a"; ctx.fillRect(g.x - 30, g.y - 30, 60, 60); ctx.strokeStyle = "#8a8c94"; ctx.lineWidth = 2; for (let i = -24; i <= 24; i += 8) { ctx.beginPath(); ctx.moveTo(g.x - 28, g.y + i); ctx.lineTo(g.x + 28, g.y + i); ctx.moveTo(g.x + i, g.y - 28); ctx.lineTo(g.x + i, g.y + 28); ctx.stroke(); } text("通風管", g.x, g.y - 38, "#c8d0e8", 11, 900); }
        for (const d of MAP.docs) { if (Q.docs.includes(d.id) || Q.carryDoc === d.id) continue; const k = 0.5 + 0.5 * Math.sin(now / 300 + d.x); ctx.fillStyle = `rgba(255,230,140,${0.15 + 0.2 * k})`; ctx.beginPath(); ctx.arc(d.x, d.y, 26, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#f4ead0"; ctx.fillRect(d.x - 12, d.y - 15, 24, 30); ctx.fillStyle = "#5a5a62"; for (let l = 0; l < 4; l++) ctx.fillRect(d.x - 8, d.y - 9 + l * 6, 16, 2); }
        if (!Q.zheSaved && Q.carry !== "zhe" && Q.zheFound) { K.rivalBox({ n: 3, col: "#8a8a92" }, MAP.zhe.x, MAP.zhe.y, now, { pale: true }); }
        for (const [i, d] of MAP.debris.entries()) { const kicked = (Q.kicked || []).includes(i); ctx.save(); ctx.translate(d.x + (kicked ? 18 : 0), d.y + (kicked ? 6 : 0)); ctx.rotate(kicked ? 1.4 : 0.3); ctx.fillStyle = "#9a9aa2"; ctx.fillRect(-6, -9, 12, 18); ctx.fillStyle = "#c8423a"; ctx.fillRect(-6, -3, 12, 6); ctx.restore(); }
      }
      // 蓋德：藍色的三節，每節都是眼睛被塗掉、咧嘴大笑的臉
      function gaardFace(x, y, r, now, k, hunting) {
        ctx.fillStyle = "#1a9ae0"; ctx.strokeStyle = "#8ad4f0"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        R.LbScribble?.(ctx, x, y - r * 0.4, r, now / 1000, hunting ? 1.5 : 0.4);   // 被塗掉的眼睛（亂塗的線；畫法在 lb51726-scare.js）
        const open = hunting ? 0.42 : 0.3 + Math.sin(now / 160 + k) * 0.05;   // 咧開的嘴＋白色的牙
        ctx.fillStyle = "#0a0a0a"; ctx.beginPath(); ctx.moveTo(x - r * 0.62, y + r * 0.02); ctx.quadraticCurveTo(x, y + r * (0.2 + open * 1.6), x + r * 0.66, y - r * 0.02); ctx.quadraticCurveTo(x, y + r * 0.18, x - r * 0.62, y + r * 0.02); ctx.fill();
        ctx.fillStyle = "#fff"; for (let i = 0; i < 9; i++) { const t = i / 8, tx = x - r * 0.55 + t * r * 1.15; ctx.beginPath(); ctx.arc(tx, y + r * 0.08 + Math.sin(t * Math.PI) * r * 0.08, r * 0.055, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(tx, y + r * 0.02 + r * 0.5 * (0.2 + open * 1.6) * Math.sin(t * Math.PI) * 0.92, r * 0.05, 0, Math.PI * 2); ctx.fill(); }
      }
      function drawGaard(now) {
        if (!G.alive) return;
        const hunting = G.st === "hunt", segs = gaardSegs();
        ctx.fillStyle = "rgba(0,0,0,.3)"; for (const s of segs) { ctx.beginPath(); ctx.ellipse(s.x, s.y + 26, 30, 9, 0, 0, Math.PI * 2); ctx.fill(); }
        for (let i = segs.length - 1; i >= 0; i--) { const s = segs[i], wob = Math.sin(now / 140 + i * 1.3) * 3; gaardFace(s.x, s.y + wob, 30 - i * 1.5, now, i, hunting); }
        if (now - G.laugh < 1200) { const k = (now - G.laugh) / 1200; text("ㄏㄏㄏ", segs[0].x + 30, segs[0].y - 44 - k * 20, `rgba(140,212,240,${1 - k})`, 16, 900); }
        if (hunting && now - G.heardAt < 900) text("！", segs[0].x, segs[0].y - 50, "#ff6a6a", 26, 900);
      }
      function drawTop(now) {
        drawGaard(now);
        // 聲波
        for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i], k = Math.max(0, (now - r.t) / 700); if (k > 1) { rings.splice(i, 1); continue; } ctx.strokeStyle = `rgba(255,255,255,${0.35 * (1 - k)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r.x, r.y, r.r * k, 0, Math.PI * 2); ctx.stroke(); }
        // 後台很暗：手邊看得清楚，遠處是黑的（蓋德的輪廓還是看得到）
        const c = K.camC();
        ctx.save(); const g = ctx.createRadialGradient(me.x, me.y, 160, me.x, me.y, 520); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.62)"); ctx.fillStyle = g; ctx.fillRect(c.x - 660, c.y - 380, 1320, 760); ctx.restore();
        // 蓋德靠近：心跳（畫面邊緣一下一下變紅）
        const gd = G.alive ? dist(G.x, G.y, me.x, me.y) : 9999;
        if (gd < 420) { const beat = Math.pow(Math.max(0, Math.sin(now / (gd < 220 ? 160 : 260))), 6), a = (1 - gd / 420) * 0.4 * beat; const v = ctx.createRadialGradient(c.x, c.y, 260, c.x, c.y, 760); v.addColorStop(0, "rgba(160,0,20,0)"); v.addColorStop(1, `rgba(160,0,20,${a})`); ctx.fillStyle = v; ctx.fillRect(c.x - 640, c.y - 360, 1280, 720); }
        if (act) { const k = act.t / act.dur; ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(me.x - 50, me.y - 64, 100, 12); ctx.fillStyle = "#ffd84a"; ctx.fillRect(me.x - 48, me.y - 62, 96 * k, 8); text(act.label, me.x, me.y - 74, "#ffd84a", 12, 900); }
        if (Q.carry === "zhe") text("（背著阿哲）", me.x, me.y - 46, "#e87a9a", 12, 900);
        if (Q.carryDoc) text("（拿著資料：回到通風管）", me.x, me.y + 44, "#ffd84a", 11, 900);
        text(sneaking() ? "躡手躡腳" : "", me.x, me.y + 30, "#8ad4f0", 11, 900);
      }
      function click(p) {
        if (act) return true;
        for (const g of MAP.grates) if (BK.hit(p, g, 46)) {
          BK.reach({ x: g.x, y: g.y + 10 }, 50, () => doAct("爬上通風管", 0.9, 160, () => {
            const vg = R.MAPS["LB51726/vent"].grates.find((x) => x.id === g.id);
            save(); api.changeScene("vent", { x: vg.x, y: vg.y }, "通風管");
          }));
          return true;
        }
        for (const d of MAP.docs) if (!Q.docs.includes(d.id) && Q.carryDoc !== d.id && BK.hit(p, d, 40)) {
          if (Q.carryDoc) { toast("手上已經拿著一份資料了。先帶回通風管。"); return true; }
          BK.reach(d, 46, () => doAct("拿起資料", 1.3, 220, () => { Q.carryDoc = d.id; save(); toast(`拿到了：${d.name}。回到通風管就安全了。`); }));
          return true;
        }
        const Z = MAP.zhe;
        if (!Q.zheSaved && Q.carry !== "zhe" && BK.hit(p, Z, 60)) {
          BK.reach({ x: Z.x - 40, y: Z.y - 50 }, 50, () => {
            if (!Q.zheFound) { Q.zheFound = true; save(); doAct("打開衣櫃", 1.0, 200, () => toast("衣櫃裡縮著一個人，胸前的號碼牌不見了。他瘦得只剩骨頭，嘴裡一直重複：「不要動……不要動……」——是阿哲。（再點一次背起他）")); return; }
            if (Q.carryDoc) { toast("手上拿著資料，沒辦法背人。先把資料帶回通風管。"); return; }
            doAct("背起阿哲", 1.6, 240, () => { Q.carry = "zhe"; save(); toast("你背起了阿哲。他很輕。……背著他走路會比較大聲。"); });
          });
          return true;
        }
        if (ctrlLocked() && BK.hit(p, { x: CD.x + CD.w / 2, y: CD.y + 35 }, 60)) { toast("監控室的門鎖著。門上有刷卡機——蓋德的身上好像掛著一張卡。"); return true; }
        return false;
      }
      const speedMul = () => (sneaking() ? 0.45 : 1) * (Q.carry === "zhe" ? 0.62 : 1);
      function stageText(id, st) {
        if (id === K.QID && st?.type === "lbSneak") return `把資料帶回通風管（${Q.docs.length} / 3）——蓋德看不見，但聽得到`;
        return null;
      }
      function mini(dot) { if (G.alive && dist(G.x, G.y, me.x, me.y) < 500) dot(G.x, G.y, 5, "#1a9ae0"); for (const g of MAP.grates) dot(g.x, g.y, 4, "#c8d0e8"); }
      return { update, drawFloor, drawTop, click, speedMul, stageText, mini, blocked: hookBlocked, act: K.act, _lb: { G, Q } };
    }
  }
})();
