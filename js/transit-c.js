/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/transit-c.js": "20270102133251" });
// C 圈附近的過渡時空（使用者 12/4 選的十個裡的九個；煎熬長廊在 js/maps/er00120.js）
//   每個：一個固定入口（MAP.arrive）、幾個固定出口（MAP.exits：永遠通往同一個時空，每次開一半）、隨機出口的位置（MAP.randomSpots）
//   出口什麼時候出現、能不能走進去：各自的 exitGate／exitReady（js/transit.js）
//   台詞都是 NPC（Claude 寫的）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {}; R.WorldHooks = R.WorldHooks || {};
  const OFF = { x: -999, y: -999 };         // 過渡時空沒有回酒館的門
  function def(id, map, hook) {
    R.MAPS[id] = Object.assign({ indoor: true, transit: true, portal: OFF, solids: [], enemies: [], npcs: [], pickups: [], zone: { dy: 62, r: 46 }, randomSpots: [] }, map);
    if (!R.MAPS[id].walk) R.MAPS[id].walk = [{ x: 40, y: 40, w: map.w - 80, h: map.h - 80 }];
    R.WorldHooks[id] = hook;
  }
  // 共用：每個時空自己的狀態（存在這一趟的 run 裡）、回血點、撿金幣
  const state = (api, k) => (api.run[k] = api.run[k] || {});
  const near = (me, x, y, r) => Math.hypot(me.x - x, me.y - y) < r;
  const exitsOf = (api) => api.trip.tx?.exits || [];
  // 使用者 12/27：從某個時空分出來的過渡時空＝有難度的普通時空，各自有正規化條件（正規化之後出口才出現）
  //   玩法每一幀回報進度：norm(api, 0～1, 說明)；地圖的 normalizeProgress／normalized／normalizeText 讀 trip.tx.np／nt
  function norm(api, p, text) {
    const tx = (api.trip.tx = api.trip.tx || {}), v = Math.max(tx.np || 0, Math.max(0, Math.min(1, p)));
    if (tx.np !== v || tx.nt !== text) { tx.np = v; tx.nt = text; api.save(); }
  }
  const NORM = (first) => ({ normalizeProgress: (trip) => trip.tx?.np || 0, normalized: (trip) => (trip.tx?.np || 0) >= 1, normalizeText: (trip) => trip.tx?.nt || first });
  function restSpot(api, S, id, x, y, frac, why) {
    if (S["rest_" + id] || !near(api.me, x, y, 44)) return;
    S["rest_" + id] = 1; api.heal(Math.round(api.maxHp() * frac), why); api.save();
  }
  function gold(api, n, why) { api.run.gold += n; api.fx.push({ k: "num", x: api.me.x, y: api.me.y - 40, text: `+${n} 金幣`, color: "#c89a2a", t: performance.now(), dur: 1000 }); api.toast(why); api.renderHud(); api.save(); }
  function hurt(api, frac, why) { const d = Math.max(1, Math.round(api.maxHp() * frac)); api.run.hp = Math.max(1, api.run.hp - d); api.fx.push({ k: "num", x: api.me.x, y: api.me.y - 40, text: `-${d}`, color: "#e53935", t: performance.now(), dur: 1000 }); api.toast(why); api.renderHud(); api.save(); }
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const seeded = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  // ======================================================================
  // 1. #TR00089 列車的最後一節車廂（大轉接站；使用者 12/6 改）
  //    列車每「90 年」才到一站（車廂裡的時間：1 秒＝1 年），到站時車門開 20 年。
  //    等的時候可以一直往前走：前門通往下一節車廂，每一節是隨機的（書房、泳池、脫軌、餐車、臥鋪……），在裡面「渡過時間」
  //    出口＝到站時車廂側面的車門（停靠的是哪一站就通往哪裡）
  // ======================================================================
  {
    const W = 2600, H = 620, SIDE = 1300, STOP = 90, OPEN = 20, TOP = 120, BOT = H - 120;
    const ex = [["CB00064", "黑白迷城站"], ["TR00088", "不停歇的月台站"], ["BC00003", "黑原市站"], ["CI00001", "奇儂鎮港口站"], ["HW01031", "萬聖節旅館前站"], ["SN00512", "燈塔小鎮站"], ["LB00042", "美食研究所站"], ["BH03278", "比爾哈頓廣場站"], ["MD01921", "蒙德里安站"]];
    // 每一種車廂：名字、地板顏色、擋路的東西、能做的事（spots：走近就觸發）
    const CARS = {
      last: { name: "最後一節車廂", floor: "#6a4a32" },
      study: { name: "書房車廂", floor: "#4a3424" },
      pool: { name: "泳池車廂", floor: "#c8d8e0" },
      derail: { name: "脫軌的車廂", floor: "#5a5048" },
      dining: { name: "餐車", floor: "#7a2a2a" },
      sleeper: { name: "臥鋪車廂", floor: "#3a3a5a" },
      garden: { name: "溫室車廂", floor: "#4a6a3a" },
    };
    const seatsAt = (xs) => xs.flatMap((x) => [{ x, y: TOP + 20, w: 120, h: 64 }, { x, y: BOT - 84, w: 120, h: 64 }]);
    const SOLID = {
      last: seatsAt([260, 500, 1640, 1880, 2120]),
      study: [{ x: 300, y: TOP + 10, w: 700, h: 60 }, { x: 1600, y: TOP + 10, w: 700, h: 60 }, { x: 300, y: BOT - 70, w: 700, h: 60 }, { x: 1600, y: BOT - 70, w: 700, h: 60 }],
      pool: [],
      derail: [{ x: 520, y: 260, w: 140, h: 80 }, { x: 980, y: 360, w: 90, h: 130 }, { x: 1500, y: 180, w: 160, h: 70 }, { x: 1900, y: 330, w: 120, h: 120 }],
      dining: [500, 820, 1640, 1960].map((x) => ({ x, y: 250, w: 140, h: 120 })),
      sleeper: [300, 640, 1640, 1980].flatMap((x) => [{ x, y: TOP + 10, w: 260, h: 70 }, { x, y: BOT - 80, w: 260, h: 70 }]),
      garden: [{ x: 420, y: 230, w: 200, h: 160 }, { x: 1700, y: 230, w: 200, h: 160 }],
    };
    const BOOKS = [
      ["《從前從前有一列火車》", "一個關於永遠不會到站的火車的童話。最後一頁被撕掉了。", 20],
      ["《黑原市空中交通法規》", "第 412 條：空中計程車停在你頭上時，請不要抬頭。", 15],
      ["《奇儂鎮漁獲年鑑》", "整本都是魚。你看完了，覺得自己也有一點腥。", 25],
      ["《萬聖節旅館住宿須知》", "第一條：今天是萬聖節。第二條：請參閱第一條。", 10],
      ["《如何在一節車廂裡度過一生》", "作者在序言裡說，他寫這本書花了九十年。", 40],
      ["《燈塔守的日記（影本）》", "「今晚又沒有船回來。我把燈擦亮一點。」", 20],
    ];
    def("TR00089", {
      w: W, h: H, bgm: "sounds/bgm-post.mp3", noDelay: true,
      exitR: 95,             // 使用者 12/26：車門的出口判定不到——車門有 140 寬，走到門前任何一處都算
      // 使用者 12/26：車門開了卻走不出去——原本還要先把車廂「走遍」（正規化）才算數；列車的出口本來就由到站時間決定，不再另外要求正規化
      normalized: () => true,
      normalizeText: () => "列車到站、側面的車門打開時，走到門前就能下車",
      walk: [{ x: 60, y: TOP, w: W - 120, h: H - 240 }],
      arrive: { x: 200, y: H / 2 },
      exits: ex.map(([to, label]) => ({ to, label, x: SIDE, y: TOP + 30 })),
      randomSpots: [{ x: SIDE, y: TOP + 30, label: "沒有名字的站" }],
      npcs: [],
    }, (api) => {
      const { me, MAP } = api, S = state(api, "tr89");
      if (!S.t0) { S.t0 = Date.now(); S.skip = 0; S.car = 0; S.cars = ["last"]; S.done = {}; api.save(); }
      const PEOPLE = [
        { id: "t1", name: "抱著行李箱的女士", x: 760, y: 260, color: "#8a5a3a", lines: ["我要去黑原市。那一站的月台上，空中計程車會停在你頭上。……我已經坐過頭四次了。", "九十年才一站。我在前面的書房車廂把整排書都看完了。"] },
        { id: "t2", name: "打瞌睡的漁夫", x: 1100, y: 420, color: "#3a6a8a", lines: ["奇儂鎮港口站……聞到魚腥味就是那一站了。", "（他翻了個身）前面有臥鋪……睡一覺就到了……"] },
        { id: "t3", name: "戴南瓜面具的小孩", x: 1500, y: 270, color: "#e8802a", lines: ["萬聖節旅館前站！那一站的月台上全是糖果紙！", "我去前面的泳池車廂游了三十年的泳。"] },
        { id: "t4", name: "穿白袍的研究員", x: 2280, y: 430, color: "#4a8a7a", lines: ["前面有一節車廂脫軌了。整節歪一邊，可是列車照樣在開。", "列車有時候會停在一個沒有名字的站。我沒下去過。你要的話，請便。"] },
      ];
      const STAFF = {
        dining: { id: "chef", name: "餐車的廚師", x: 1300, y: 470, color: "#c8302a", lines: ["歡迎！本餐車的招牌是「慢慢吃」套餐——一頓飯吃三十年。"] },
        pool: { id: "guard", name: "救生員", x: 2300, y: 200, color: "#e8b83a", lines: ["游泳池在火車上很正常。水會晃，人也會晃。"] },
        study: { id: "lib", name: "圖書管理員", x: 2300, y: 310, color: "#5a3a6a", lines: ["噓。這節車廂的書都是乘客留下來的。看完了，時間也過去了。"] },
        garden: { id: "gard", name: "溫室的園丁", x: 1300, y: 470, color: "#4a8a3a", lines: ["這裡的植物從起站種到現在。有的開了九十次花。"] },
      };
      const type = () => S.cars[S.car], key = (k) => `${S.car}:${k}`;
      const now = () => (Date.now() - S.t0) / 1000 + (S.skip || 0);
      const opens = () => exitsOf(api);
      const cur = () => { const L = opens(); if (!L.length) return null; const t = now(), k = Math.floor(t / STOP); return { e: L[k % L.length], open: t % STOP < OPEN, next: [1, 2, 3].map((j) => L[(k + j) % L.length]), left: STOP - (t % STOP), openLeft: OPEN - (t % STOP) }; };
      // 車廂裡的人：最後一節是下錯站的旅客，其他車廂有自己的工作人員
      function people() {
        MAP.npcs.length = 0;
        if (type() === "last") MAP.npcs.push(...PEOPLE);
        else if (STAFF[type()]) MAP.npcs.push(STAFF[type()]);
      }
      people();
      function moveCar(dir) {
        if (dir > 0) { S.car++; if (!S.cars[S.car]) { const pool = Object.keys(CARS).filter((k) => k !== "last" && k !== S.cars[S.car - 1]); S.cars[S.car] = pool[Math.floor(Math.random() * pool.length)]; } me.x = 170; }
        else { S.car--; me.x = W - 170; }
        me.y = H / 2; me.target = null; api.resetPaths(); people(); api.save();
        api.sfx("sounds/robot-move.mp3");
      }
      let doorCd = 0, swim = 0, still = 0;
      function skipYears(n, why) { S.skip = (S.skip || 0) + n; api.save(); api.fx.push({ k: "num", x: me.x, y: me.y - 50, text: `過了 ${n} 年`, color: "#f4e8a0", t: performance.now(), dur: 1400 }); if (why) api.toast(why); }
      // 走近就觸發的東西
      function spots() {
        const T = type();
        if (T === "last") return [{ k: "seatA", x: 1040, y: H / 2 + 60, r: 44 }, { k: "seatB", x: 1820, y: H / 2 - 60, r: 44 }];
        if (T === "study") return [{ k: "desk", x: 1300, y: H / 2, r: 70 }];
        if (T === "pool") return [{ k: "board", x: 560, y: H / 2, r: 40 }];
        if (T === "dining") return [{ k: "menu", x: 1300, y: 400, r: 60 }];
        if (T === "sleeper") return [{ k: "bunk", x: 1300, y: H / 2, r: 60 }];
        if (T === "garden") return [{ k: "bench", x: 1300, y: 260, r: 50 }];
        if (T === "derail") return (S.loot?.[S.car] || []).filter((l) => !l.got).map((l, i) => ({ k: "loot", i, x: l.x, y: l.y, r: 34, l }));
        return [];
      }
      let lastSp = "";
      function trigger(sp) {
        const T = type();
        if (sp.k === "seatA" || sp.k === "seatB") { if (S.done[key(sp.k)]) return; S.done[key(sp.k)] = 1; api.heal(Math.round(api.maxHp() * 0.25), "在空位上坐了一會兒，車廂輕輕搖晃"); skipYears(5); return; }
        if (sp.k === "loot") { sp.l.got = 1; gold(api, 12 + Math.floor(Math.random() * 20), "撿到從行李架上掉下來的錢包"); return; }
        if (T === "study") {
          const left = BOOKS.map((b, i) => ({ b, i })).filter((x) => !S.done["book" + x.i]).slice(0, 3);
          api.openPanel("書房車廂", `<p class="wx-p">書架上塞滿了乘客留下來的書。桌上攤著幾本：</p>${left.length ? left.map((x) => `<div class="wx-qrow"><b>${api.esc(x.b[0])}</b><span>大概要讀 ${x.b[2]} 年</span><button type="button" class="primary" data-act="trBook" data-i="${x.i}">讀</button></div>`).join("") : `<p class="tv-note">你把這裡的書都讀完了。</p>`}<div class="tv-row"><button type="button" class="ghost" data-close>不讀了</button></div>`);
        } else if (T === "pool") {
          api.openPanel("跳水台", `<p class="wx-p">跳水台搖搖晃晃，下面的水也跟著列車在晃。</p><div class="tv-row"><button type="button" class="primary" data-act="trDive">跳下去</button><button type="button" class="ghost" data-close>算了</button></div>`);
        } else if (T === "dining") {
          api.openPanel("餐車的菜單", `<p class="wx-p">廚師：「今天有兩種吃法。」你有 ${api.run.gold} 金幣。</p>
            <div class="wx-qrow"><b>快餐</b><span>15 金幣・回復 30% 生命</span><button type="button" class="primary" data-act="trEat" data-k="fast" ${api.run.gold < 15 ? "disabled" : ""}>點餐</button></div>
            <div class="wx-qrow"><b>「慢慢吃」套餐</b><span>30 金幣・回復 60% 生命，吃完過了 30 年</span><button type="button" class="primary" data-act="trEat" data-k="slow" ${api.run.gold < 30 ? "disabled" : ""}>點餐</button></div>
            <div class="tv-row"><button type="button" class="ghost" data-close>不用了</button></div>`);
        } else if (T === "sleeper") {
          api.openPanel("臥鋪", `<p class="wx-p">空著的下鋪。枕頭很軟，車廂搖得剛剛好。</p><p class="tv-note">睡一覺：醒來時列車剛好停在下一站。</p><div class="tv-row"><button type="button" class="primary" data-act="trSleep">躺下來</button><button type="button" class="ghost" data-close>不睡</button></div>`);
        } else if (T === "garden") {
          if (S.done[key("bench")]) return;
          S.done[key("bench")] = 1; api.heal(Math.round(api.maxHp() * 0.2), "在溫室的長椅上看花開了又謝"); skipYears(15); api.save();
        }
      }
      return {
        exitGate(e) { const c = cur(); return !!c && c.e === e && c.open; },
        // 點車門（在牆上、走不到）＝走到門前
        click(p) { if (Math.abs(p.x - SIDE) < 110 && p.y < TOP + 70) { api.goTo({ x: Math.max(SIDE - 60, Math.min(SIDE + 60, p.x)), y: TOP + 30 }); return true; } return false; },
        blocked(x, y, h) { for (const s of SOLID[type()] || []) if (x + h > s.x && x - h < s.x + s.w && y + h > s.y && y - h < s.y + s.h) return true; return false; },
        speedMul() { const T = type(); if (T === "pool" && Math.abs(me.x - 1300) < 560 && Math.abs(me.y - H / 2) < 140) return 0.55; return 1; },
        update(dt) {
          const T = type();
          doorCd -= dt;
          // 前門、後門（最後一節的後門外面只有鐵軌）
          if (doorCd <= 0 && !api.isBusy()) {
            if (me.x > W - 110) { doorCd = 1; moveCar(1); }
            else if (me.x < 110 && S.car > 0) { doorCd = 1; moveCar(-1); }
          }
          // 走近才觸發一次（離開再回來才會再問）
          const hit = !api.isBusy() && spots().find((sp) => near(me, sp.x, sp.y, sp.r)), hk = hit ? `${S.car}:${hit.k}:${hit.i ?? ""}` : "";
          if (hk !== lastSp) { lastSp = hk; if (hit) trigger(hit); }
          // 泳池：泡在水裡慢慢回血（每節泳池最多回 30%）
          if (T === "pool" && Math.abs(me.x - 1300) < 560 && Math.abs(me.y - H / 2) < 140) { swim += dt; const k = key("swim"); S.done[k] = S.done[k] || 0; if (swim > 1 && S.done[k] < 30) { swim = 0; S.done[k] += 2; api.heal(Math.max(1, Math.round(api.maxHp() * 0.02)), ""); } }
          // 脫軌的車廂：整節歪向右下，人會一直往那邊滑；地上的火花會燙傷
          if (T === "derail") {
            if (!S.loot) S.loot = {};
            if (!S.loot[S.car]) { S.loot[S.car] = Array.from({ length: 3 }, () => ({ x: 400 + Math.random() * 1800, y: TOP + 40 + Math.random() * (BOT - TOP - 80) })); api.save(); }
            const nx = me.x + 38 * dt, ny = me.y + 26 * dt;
            if (!api.blocked(nx, me.y, me.half)) me.x = nx; if (!api.blocked(me.x, ny, me.half)) me.y = ny;
            const sparks = [{ x: 800, y: 420 }, { x: 1720, y: 400 }, { x: 2200, y: 240 }];
            still -= dt; if (still <= 0 && sparks.some((s) => near(me, s.x, s.y, 50))) { still = 1.5; hurt(api, 0.06, "火花噴到身上了！"); }
          }
        },
        act(a, b) {
          if (a === "trBook") { const i = +b.dataset.i, bk = BOOKS[i]; S.done["book" + i] = 1; api.closePanel(); api.openPanel(bk[0], `<p class="wx-p">${api.esc(bk[1])}</p><div class="tv-row"><button type="button" class="primary" data-close>闔上書</button></div>`); skipYears(bk[2]); return true; }
          if (a === "trDive") { api.closePanel(); api.hop(); api.sfx("sounds/slime-slam.mp3"); me.x = 1300; me.y = H / 2; skipYears(10, "撲通——濺起的水花過了很久才落下來"); return true; }
          if (a === "trEat") { const slow = b.dataset.k === "slow", cost = slow ? 30 : 15; if (api.run.gold < cost) return true; api.run.gold -= cost; api.closePanel(); api.heal(Math.round(api.maxHp() * (slow ? 0.6 : 0.3)), slow ? "一道菜一道菜慢慢上" : "熱騰騰的快餐"); if (slow) skipYears(30); api.renderHud(); api.save(); return true; }
          if (a === "trSleep") { api.closePanel(); const t = now(), toNext = STOP - (t % STOP); S.skip = (S.skip || 0) + toNext + 0.5; api.save(); api.toast("你睡著了。醒來的時候，車門正好打開"); return true; }
          return false;
        },
        drawFloor(t, x0, y0) {
          const c = api.ctx(), T = type(), cu = cur();
          c.fillStyle = "#1a1418"; c.fillRect(x0, y0, 4000, 2000);
          // 車窗外：不屬於任何時空的風景（脫軌的車廂：窗外是歪的）
          for (const wy of [40, H - 110]) { c.fillStyle = "#2a3a5a"; c.fillRect(60, wy, W - 120, 70); for (let i = 0; i < 40; i++) { const x = ((i * 173 - t / 3) % (W + 200) + W + 200) % (W + 200); c.fillStyle = `hsla(${(i * 47) % 360},40%,${40 + (i % 3) * 10}%,.7)`; c.fillRect(x, wy + 10 + (i % 4) * 12 + (T === "derail" ? (x / W) * 30 : 0), 40 + (i % 5) * 20, 8); } }
          c.save();
          if (T === "derail") { c.translate(W / 2, H / 2); c.rotate(0.035); c.translate(-W / 2, -H / 2); }
          c.fillStyle = CARS[T].floor; c.fillRect(60, TOP, W - 120, H - 240);
          c.strokeStyle = "rgba(40,24,14,.3)"; for (let x = 60; x < W - 60; x += 46) { c.beginPath(); c.moveTo(x, TOP); c.lineTo(x, BOT); c.stroke(); }
          const sol = SOLID[T] || [];
          if (T === "last") { for (const s of sol) { c.fillStyle = "#8a1a2a"; rr(c, s.x, s.y, s.w, s.h, 10); c.fill(); c.fillStyle = "#a82a3a"; rr(c, s.x + 6, s.y + 6, s.w - 12, s.h - 22, 8); c.fill(); }
            for (const [k, x, y] of [["seatA", 1040, H / 2 + 60], ["seatB", 1820, H / 2 - 60]]) { c.fillStyle = "#c8a24a"; rr(c, x - 40, y - 24, 80, 48, 10); c.fill(); api.text(S.done[key(k)] ? "（坐過了）" : "空位", x, y, "#3a2a0a", 12, 900); } }
          if (T === "study") { for (const s of sol) { c.fillStyle = "#3a2414"; c.fillRect(s.x, s.y, s.w, s.h); for (let x = s.x + 6; x < s.x + s.w - 10; x += 16) { c.fillStyle = `hsl(${(x * 7) % 360},35%,40%)`; c.fillRect(x, s.y + 6, 12, s.h - 12); } }
            c.fillStyle = "#6a4a2a"; c.fillRect(1220, H / 2 - 40, 160, 80); c.fillStyle = "#f0e8d0"; c.fillRect(1250, H / 2 - 20, 40, 30); c.fillRect(1300, H / 2 - 20, 40, 30); }
          if (T === "pool") { c.fillStyle = "#3a8ac8"; c.fillRect(740, H / 2 - 140, 1120, 280); for (let i = 0; i < 12; i++) { const k = Math.sin(t / 500 + i) * 10; c.strokeStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.moveTo(760 + i * 90, H / 2 - 100 + k); c.lineTo(820 + i * 90, H / 2 - 100 - k); c.stroke(); }
            c.fillStyle = "#e8e8e8"; c.fillRect(520, H / 2 - 12, 220, 24); c.fillStyle = "#c84a3a"; c.fillRect(2260, 160, 70, 14); }
          if (T === "derail") { for (const s of sol) { c.fillStyle = "#6a6058"; c.fillRect(s.x, s.y, s.w, s.h); c.strokeStyle = "#2a2420"; c.strokeRect(s.x, s.y, s.w, s.h); }
            for (const s of [{ x: 800, y: 420 }, { x: 1720, y: 400 }, { x: 2200, y: 240 }]) for (let i = 0; i < 6; i++) { const a = t / 90 + i, r = 10 + ((t / 7 + i * 13) % 40); c.fillStyle = `rgba(255,${180 + (i % 3) * 25},60,${1 - r / 50})`; c.fillRect(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r * 0.6, 4, 4); }
            for (const l of S.loot?.[S.car] || []) if (!l.got) { c.fillStyle = "#3a2a1a"; c.fillRect(l.x - 12, l.y - 8, 24, 16); c.fillStyle = "#d4a017"; c.fillRect(l.x - 4, l.y - 3, 8, 6); } }
          if (T === "dining") { for (const s of sol) { c.fillStyle = "#f4ece0"; c.fillRect(s.x, s.y, s.w, s.h); c.fillStyle = "#c8302a"; c.fillRect(s.x + 10, s.y + 10, s.w - 20, 8); c.fillStyle = "#e8c84a"; c.beginPath(); c.arc(s.x + s.w / 2, s.y + s.h / 2, 10, 0, Math.PI * 2); c.fill(); }
            c.fillStyle = "#2a1a14"; c.fillRect(1230, 380, 140, 40); api.text("菜單", 1300, 404, "#f4e8a0", 12, 900); }
          if (T === "sleeper") { for (const s of sol) { c.fillStyle = "#5a5a7a"; c.fillRect(s.x, s.y, s.w, s.h); c.fillStyle = "#e8e8f0"; c.fillRect(s.x + 8, s.y + 8, 50, s.h - 16); c.fillStyle = "#7a6aa0"; c.fillRect(s.x + 62, s.y + 8, s.w - 70, s.h - 16); }
            c.fillStyle = "#e8e8f0"; c.fillRect(1240, H / 2 - 30, 60, 60); c.fillStyle = "#7a6aa0"; c.fillRect(1300, H / 2 - 30, 90, 60); api.text("空著的下鋪", 1310, H / 2 + 46, "#c8c8e8", 11, 700);
            for (let i = 0; i < 3; i++) api.text("z", 900 + i * 18 + Math.sin(t / 400 + i) * 4, 220 - i * 14 - ((t / 30) % 20), "#c8c8e8", 12 + i * 3, 900); }
          if (T === "garden") { for (const s of sol) { c.fillStyle = "#3a2a1a"; c.fillRect(s.x, s.y, s.w, s.h); for (let i = 0; i < 9; i++) { c.fillStyle = `hsl(${(i * 40 + t / 50) % 360},60%,60%)`; c.beginPath(); c.arc(s.x + 25 + (i % 3) * 70, s.y + 30 + Math.floor(i / 3) * 50, 12 + Math.sin(t / 700 + i) * 4, 0, Math.PI * 2); c.fill(); } }
            c.fillStyle = "#8a6a3a"; c.fillRect(1240, 240, 120, 30); api.text(S.done[key("bench")] ? "（坐過了）" : "長椅", 1300, 230, "#e8f4d0", 11, 700); }
          c.restore();
          // 側面的車門：到站時打開（出口）
          const open = cu && cu.open;
          c.fillStyle = "#4a4a52"; c.fillRect(SIDE - 70, TOP - 14, 140, 18); c.fillStyle = open ? "#f4e8a0" : "#2a2a30"; c.fillRect(SIDE - (open ? 70 : 4), TOP - 14, open ? 140 : 8, 18);
          // 前門、後門
          c.fillStyle = "#3a3a42"; c.fillRect(70, H / 2 - 60, 26, 120); c.fillRect(W - 96, H / 2 - 60, 26, 120);
          api.text(S.car === 0 ? "（後面是鐵軌）" : "往後一節", 120, H / 2 - 72, "#bbb", 11, 700); api.text("往前一節", W - 120, H / 2 - 72, "#bbb", 11, 700);
          // 車廂裡的電子看板：現在是哪一節、還有幾年到站、接下來的站
          const bx = SIDE + 180; c.fillStyle = "#0a0a10"; c.fillRect(bx, 18, 330, 92);
          api.text(`${CARS[T].name}（第 ${S.car + 1} 節）`, bx + 165, 34, "#9ad8f4", 12, 900);
          if (cu) {
            const nm = (e) => (e?.random ? "（沒有站名）" : e?.label || ""), nx = open ? cu.e : cu.next[0], after = open ? cu.next : cu.next.slice(1);
            api.text(open ? `停靠中：${nm(nx)}・${Math.ceil(cu.openLeft)} 年後開車` : `下一站：${nm(nx)}・還有 ${Math.ceil(cu.left)} 年`, bx + 165, 56, open ? "#f4e8a0" : "#fff", 12, 900);
            after.forEach((n, j) => api.text(nm(n), bx + 55 + j * 110, 84, "#9a9aa2", 10, 700));
          }
        },
      };
    });
  }

  // ======================================================================
  // 2. #PK01031 南瓜王國（延伸；使用者 12/6 改）：從永遠萬聖節旅館的大門走出去，有機會走到這裡
  //    王國的一角是麥田：扛起田裡的稻草人，把來偷吃麥子的烏鴉趕走——趕走夠多隻，派店老闆娘送你南瓜派（獎勵）
  //    和南瓜國王談過（國民大會）之後，田邊指路的稻草人才轉過來（出口）
  // ======================================================================
  {
    const W = 2200, H = 1500, FIELD = { x: 120, y: 600, w: 900, h: 640 }, GOAL = 12, PICK = { x: 570, y: 920 };
    def("PK01031", {
      w: W, h: H, bgm: "sounds/bgm-hotel.mp3",
      solids: [{ x: 950, y: 220, w: 300, h: 230 }, { x: 1440, y: 1060, w: 140, h: 70 }],
      arrive: { x: 1100, y: 1360 },
      exits: [{ to: "HW01031", label: "稻草人：往旅館的大門", x: 1100, y: 1440 }, { to: "KT33233", label: "稻草人：往巨大南瓜裡的洞", x: 2020, y: 720 }, { to: "MD01921", label: "稻草人：往紅黃藍的南瓜田", x: 1500, y: 160 }, { to: "TR00088", label: "稻草人：往田邊的鐵軌", x: 1880, y: 1300 }],
      randomSpots: [{ x: 1100, y: 140, label: "寶庫後面的小門" }],
      npcs: [
        window.RPG.Data.merge("npc.transit-c.king", { id: "king", x: 1100, y: 520, color: "#e8802a" }),
        window.RPG.Data.merge("npc.transit-c.guard", { id: "guard", x: 1240, y: 1300, color: "#a8883a" }),
        window.RPG.Data.merge("npc.transit-c.baker", { id: "baker", x: 1620, y: 1170, color: "#c86a3a" }),
        window.RPG.Data.merge("npc.transit-c.farmer", { id: "farmer", x: 1060, y: 1000, color: "#8a6a3a" }),
      ],
    }, (api) => {
      const S = state(api, "pk"), me = api.me;
      S.driven = S.driven || 0; S.eaten = S.eaten || 0;
      const crows = [];
      let spawnT = 1.5, hopCd = 0;
      const inField = (x, y) => x > FIELD.x && x < FIELD.x + FIELD.w && y > FIELD.y && y < FIELD.y + FIELD.h;
      return {
        talk(n) { if (n.id === "king" && !S.king) { S.king = 1; S.mood = Math.random() < 0.5; api.save(); } return false; },
        exitGate(e) { if (!S.king) return false; return e.random ? !!S.mood : true; },
        speedMul() { return S.carry ? 0.85 : 1; },
        update(dt) {
          norm(api, (S.reward ? 1 : Math.min(1, S.driven / GOAL)) * 0.6 + (S.king ? 0.4 : 0), S.reward && S.king ? "麥田保住了，國民大會也開過了" : `趕走偷吃麥子的烏鴉（${S.reward ? GOAL : Math.min(S.driven, GOAL)} / ${GOAL}）${S.king ? "" : "、去國民大會見南瓜國王"}`);
          // 扛起／放下稻草人
          if (!S.carry && !S.reward && near(me, PICK.x, PICK.y, 40)) { S.carry = 1; api.save(); api.sfx("sounds/slime-move.mp3"); }
          if (S.reward || S.ruined) { crows.length = 0; if (S.ruined && Date.now() > S.ruined) { S.ruined = 0; S.eaten = 0; S.driven = 0; api.save(); } return; }
          // 烏鴉一隻一隻飛進麥田
          spawnT -= dt;
          if (spawnT <= 0 && crows.length < 7) { spawnT = 1.6 + Math.random() * 1.8; const tx = FIELD.x + 40 + Math.random() * (FIELD.w - 80), ty = FIELD.y + 40 + Math.random() * (FIELD.h - 80); crows.push({ x: tx + 600, y: ty - 500, tx, ty, st: "fly" }); }
          hopCd -= dt;
          for (let i = crows.length - 1; i >= 0; i--) {
            const c = crows[i];
            if (c.st === "fly") { const d = Math.hypot(c.tx - c.x, c.ty - c.y), s = 260 * dt; if (d <= s) { c.x = c.tx; c.y = c.ty; c.st = "peck"; } else { c.x += ((c.tx - c.x) / d) * s; c.y += ((c.ty - c.y) / d) * s; } continue; }
            if (c.st === "flee") { c.x += 320 * dt * c.dx; c.y -= 260 * dt; if (c.y < -100) crows.splice(i, 1); continue; }
            S.eaten += dt * 0.55;
            const d = Math.hypot(me.x - c.x, me.y - c.y);
            if (S.carry && d < 170) { c.st = "flee"; c.dx = c.x < me.x ? -1 : 1; S.driven++; api.fx.push({ k: "num", x: c.x, y: c.y - 20, text: `${S.driven} / ${GOAL}`, color: "#3a3a1a", t: performance.now(), dur: 900 }); if (hopCd <= 0) { hopCd = 0.3; api.sfx("sounds/wolf-move.mp3"); } }
            else if (!S.carry && d < 60) { c.x += c.x < me.x ? -40 : 40; c.y += (Math.random() - 0.5) * 40; }      // 沒扛稻草人：烏鴉只是跳開一點，一點也不怕
          }
          if (S.driven >= GOAL && !S.reward) {
            S.reward = 1; S.carry = 0; crows.forEach((c) => { c.st = "flee"; c.dx = 1; });
            const n = S.eaten < 50 ? 2 : 1; for (let k = 0; k < n; k++) api.BAG.add(api.run.items, "pumpkinPie", 1);
            api.openPanel("派店老闆娘", `<p class="wx-p">「烏鴉都被嚇跑了！麥子還剩${S.eaten < 50 ? "很多" : "一些"}——拿去，剛出爐的南瓜派！」</p><p class="tv-note">得到南瓜派 ×${n}（回復 35% 生命）。麥田被吃得越少，拿到的越多。</p><div class="tv-row"><button type="button" class="primary" data-close>謝謝</button></div>`);
            api.save();
          } else if (S.eaten >= 100) { S.ruined = Date.now() + 25000; S.carry = 0; api.toast("麥田被烏鴉吃光了……（南瓜王國的麥子長得很快，過一會兒會再長出來）"); api.save(); }
        },
        drawFloor(t, x0, y0) {
          const c = api.ctx();
          c.fillStyle = "#6a7a2a"; c.fillRect(x0, y0, 4000, 3000);
          c.fillStyle = "#7a8a32"; for (let y = 60; y < H; y += 60) c.fillRect(40, y, W - 80, 26);
          // 麥田（被吃掉的部分變稀疏）
          const left = Math.max(0, 1 - S.eaten / 100);
          c.fillStyle = "#c8a84a"; c.fillRect(FIELD.x, FIELD.y, FIELD.w, FIELD.h);
          const r0 = seeded(19); for (let i = 0; i < 520; i++) { const x = FIELD.x + r0() * FIELD.w, y = FIELD.y + r0() * FIELD.h, gone = r0() > left; if (gone) continue; const sw = Math.sin(t / 500 + x / 60) * 3; c.strokeStyle = i % 3 ? "#e8c85a" : "#a8883a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + sw, y - 18); c.stroke(); c.fillStyle = "#e8c85a"; c.fillRect(x + sw - 2, y - 24, 4, 8); }
          // 南瓜
          const r = seeded(7); for (let i = 0; i < 60; i++) { const x = 60 + r() * (W - 120), y = 60 + r() * (H - 120); if ((Math.abs(x - 1100) < 260 && y < 600) || (x > FIELD.x - 20 && x < FIELD.x + FIELD.w + 20 && y > FIELD.y - 20 && y < FIELD.y + FIELD.h + 20)) continue; c.fillStyle = "#e8802a"; c.beginPath(); c.ellipse(x, y, 16, 12, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#4a6a1a"; c.fillRect(x - 2, y - 16, 4, 6); }
          // 南瓜城堡
          c.fillStyle = "#d8701a"; for (const [dx, dy, s] of [[0, 160, 120], [-100, 180, 80], [100, 180, 80], [0, 70, 90], [0, -10, 60]]) { c.beginPath(); c.ellipse(1100 + dx, 220 + dy, s, s * 0.8, 0, 0, Math.PI * 2); c.fill(); }
          c.fillStyle = "#3a2a0a"; c.fillRect(1080, 380, 40, 70); api.text("今天不是萬聖節", 1100, 470, "#fff4d0", 14, 900);
          // 海關、派店
          c.fillStyle = "#8a6a3a"; c.fillRect(1040, 1300, 120, 20); api.text("入境", 1100, 1290, "#fff", 12, 900);
          c.fillStyle = "#a86a3a"; c.fillRect(1440, 1060, 140, 70); api.text("南瓜派店", 1510, 1150, "#fff4d0", 12, 900);
          // 田裡的稻草人（還沒扛起來）
          if (!S.carry) { c.fillStyle = "#a8883a"; c.fillRect(PICK.x - 3, PICK.y - 40, 6, 50); c.fillRect(PICK.x - 22, PICK.y - 30, 44, 5); c.fillStyle = "#d8b85a"; c.beginPath(); c.arc(PICK.x, PICK.y - 48, 11, 0, Math.PI * 2); c.fill(); }
          // 田邊指路的稻草人（出口的位置）：沒跟國王談之前都背對你
          for (const e of api.MAP.exits) { c.fillStyle = "#8a7a3a"; c.fillRect(e.x - 3, e.y - 40, 6, 50); c.fillRect(e.x - 22, e.y - 30, 44, 5); c.fillStyle = S.king ? "#e8c86a" : "#a8985a"; c.beginPath(); c.arc(e.x, e.y - 48, 11, 0, Math.PI * 2); c.fill(); if (S.king) { c.fillStyle = "#3a2a0a"; c.fillRect(e.x - 5, e.y - 51, 3, 3); c.fillRect(e.x + 2, e.y - 51, 3, 3); } }
          // 麥田的狀況
          if (!S.reward) { c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(FIELD.x, FIELD.y - 34, 300, 22); c.fillStyle = "#c83a2a"; c.fillRect(FIELD.x + 2, FIELD.y - 32, Math.min(1, S.eaten / 100) * 296, 18); api.text(S.ruined ? "麥田被吃光了" : `麥子被吃掉 ${Math.floor(S.eaten)}%・趕走烏鴉 ${S.driven} / ${GOAL}`, FIELD.x + 150, FIELD.y - 22, "#fff", 11, 900); }
        },
        draw(t) {
          const c = api.ctx();
          for (const cr of crows) { const flap = Math.sin(t / (cr.st === "peck" ? 300 : 60)) * (cr.st === "peck" ? 2 : 8); c.fillStyle = "#1a1a22"; c.beginPath(); c.ellipse(cr.x, cr.y, 12, 8, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(cr.x - 4, cr.y); c.lineTo(cr.x - 18, cr.y - 6 - flap); c.lineTo(cr.x + 2, cr.y - 2); c.fill(); c.beginPath(); c.moveTo(cr.x + 4, cr.y); c.lineTo(cr.x + 18, cr.y - 6 - flap); c.lineTo(cr.x - 2, cr.y - 2); c.fill(); c.fillStyle = "#e8b83a"; c.fillRect(cr.x + 10, cr.y - 2, 6, 3); }
          // 扛在肩上的稻草人
          if (S.carry) { const x = me.x + 18, y = me.y - 30; c.fillStyle = "#a8883a"; c.fillRect(x - 3, y - 40, 6, 50); c.fillRect(x - 22, y - 30, 44, 5); c.fillStyle = "#d8b85a"; c.beginPath(); c.arc(x, y - 48, 11, 0, Math.PI * 2); c.fill(); c.strokeStyle = "rgba(200,40,40,.25)"; c.setLineDash([6, 6]); c.beginPath(); c.arc(me.x, me.y, 170, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); }
        },
      };
    });
  }

  // ======================================================================
  // 3. #HW01032 某一年的萬聖節（變體；使用者 12/6 改成 Boss 戰）
  //    每次抽一個年份（1920、1985、2077、？？？？）；舞池中央是這一年派對的主人（Boss，旅館的戰鬥是互相嚇唬）
  //    把它嚇到滿意（打贏）＝派對結束，樓梯間的燈才亮（出口）
  // ======================================================================
  {
    const W = 1900, H = 1100, BOSS = { x: 950, y: 380 };
    const YEARS = [
      { y: "1920", bg: "#3a2a1a", tile: "#5a4028", accent: "#e8a040", face: "爵", boss: "留聲機裡的爵士幽靈" },
      { y: "1985", bg: "#1a1030", tile: "#2a1a48", accent: "#ff4ad0", face: "殺", boss: "錄影帶裡的面具殺手" },
      { y: "2077", bg: "#06141c", tile: "#0a2430", accent: "#30f0e0", face: "主", boss: "當機的派對主持系統" },
      { y: "？？？？", bg: "#e8e8e8", tile: "#f4f4f4", accent: "#d02020", face: "　", boss: "沒有顏色的派對主人" },
    ];
    def("HW01032", {
      w: W, h: H, bgm: "sounds/bgm-hotel.mp3", scare: true, battleRoom: "scare", respawn: false, enemyWander: 0, enemySpeed: 0,
      arrive: { x: 950, y: 1000 },
      exits: [{ to: "HW01031", label: "樓梯間往上：旅館大廳", x: 1760, y: 200 }, { to: "KT33233", label: "樓梯間往下", x: 1760, y: 900 }, { to: "PK01031", label: "逃生門", x: 140, y: 200 }],
      randomSpots: [{ x: 140, y: 900, label: "這一年特有的出口" }],
      enemies: [{ id: "hwBoss", kind: "hwYear0", x: BOSS.x, y: BOSS.y, respawn: false }],
      // 年份要在魔物建立之前決定（explore.js 先呼叫 prepare）
      prepare(trip, run) {
        const S = (run.hwy = run.hwy || {});
        if (S.year == null) S.year = Math.floor(Math.random() * YEARS.length);
        R.MAPS.HW01032.enemies[0].kind = "hwYear" + S.year;
      },
    }, (api) => {
      const S = state(api, "hwy"), Y = YEARS[S.year || 0];
      const won = () => api.run.defeated.includes("hwBoss");
      if (!S.told) { S.told = 1; api.save(); setTimeout(() => api.toast(`電梯門打開——樓層顯示「${Y.y}」。舞池中央，${Y.boss}正在等它的客人`), 900); }
      return {
        exitGate() { return won(); },
        update() { norm(api, won() ? 1 : 0, won() ? "派對的主人滿意了，派對結束" : `把舞池中央的${Y.boss}嚇到滿意（打贏它）`); },
        drawEnemy(e, now, red) {
          if (e.id !== "hwBoss") return false;
          const c = api.ctx(), b = Math.sin(now / 300) * 4;
          c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(e.x, e.y + 44, 46, 12, 0, 0, Math.PI * 2); c.fill();
          c.fillStyle = S.year === 3 ? "#ffffff" : Y.accent; c.fillRect(e.x - 40, e.y - 40 + b, 80, 80);
          c.lineWidth = 4; c.strokeStyle = red ? "#e53935" : S.year === 3 ? "#d02020" : "#1d1d1f"; c.strokeRect(e.x - 40, e.y - 40 + b, 80, 80);
          api.text(Y.face, e.x, e.y + b + 2, S.year === 3 ? "#d02020" : Y.bg, 30, 900);
          api.text(Y.boss, e.x, e.y - 58 + b, Y.accent === "#f4f4f4" ? "#333" : Y.accent, 13, 900);
          return true;
        },
        drawFloor(t, x0, y0) {
          const c = api.ctx();
          c.fillStyle = Y.bg; c.fillRect(x0, y0, 4000, 3000);
          for (let x = 40; x < W - 40; x += 60) for (let y = 40; y < H - 40; y += 60) { c.fillStyle = (x + y) % 120 ? Y.tile : Y.bg; c.fillRect(x, y, 60, 60); }
          // 舞池（打贏之後燈熄了）
          const lit = !won();
          for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; c.fillStyle = lit ? `hsla(${(i * 22 + t / 10) % 360},80%,60%,${0.25 + 0.2 * Math.sin(t / 200 + i)})` : "rgba(0,0,0,.15)"; c.beginPath(); c.moveTo(BOSS.x, BOSS.y + 60); c.arc(BOSS.x, BOSS.y + 60, 300, a, a + Math.PI / 8); c.fill(); }
          // 裝飾：每一年不一樣
          const r = seeded((S.year || 0) + 3);
          for (let i = 0; i < 18; i++) { const x = 80 + r() * (W - 160), y = 80 + r() * (H - 160); c.globalAlpha = 0.7 + 0.3 * Math.sin(t / 400 + i); c.fillStyle = Y.accent; if (S.year === 2) { c.fillRect(x, y, 4, 30); c.fillRect(x - 10, y, 24, 4); } else if (S.year === 3) { c.strokeStyle = "#ccc"; c.strokeRect(x, y, 20, 20); } else { c.beginPath(); c.ellipse(x, y, 14, 11, 0, 0, Math.PI * 2); c.fill(); } c.globalAlpha = 1; }
          api.text(`${Y.y} 年的萬聖節`, BOSS.x, 90, Y.accent, 18, 900);
          for (const e of api.MAP.exits) { c.fillStyle = won() ? "#f4e8a0" : "#555"; c.fillRect(e.x - 30, e.y - 30, 60, 60); }
        },
      };
    });
  }

  // ======================================================================
  // 4. #RT00318 寄錯地址的分揀室（延伸・情報）：撿起地上的信讀，信上的地址＝那個收件箱打開（出口）；讀三封之後「查無此址」的退件箱也會開
  // ======================================================================
  {
    const W = 2000, H = 1300;
    const BOX = [["RT00317", "午夜郵局"], ["LB00042", "美食研究所"], ["ER00119", "有點偏執的急診室"], ["MJ44444", "彼岸花盛開的事務所"], ["LE01557", "文字遊戲"]];
    const LETTERS = {
      RT00317: "給十年前的自己：對不起，那天我沒有去車站。——寄件：午夜郵局，收件：午夜郵局（寄錯時間了）",
      LB00042: "敬啟者：貴所的微波爐昨晚發出了歌聲，請問這是正常的嗎？——收件：美食研究所",
      ER00119: "醫生您好：我只是感冒。為什麼我現在有三個肺？——收件：有點偏執的急診室",
      MJ44444: "致事務所：我還沒準備好忘記她。可以晚一點再輪迴嗎？——收件：彼岸花盛開的事務所",
      LE01557: "親愛的作者：請不要讓我在第三章死掉。——收件：文字遊戲",
    };
    def("RT00318", {
      w: W, h: H, bgm: "sounds/bgm-post.mp3",
      solids: [{ x: 300, y: 500, w: 1400, h: 40 }, { x: 300, y: 820, w: 1400, h: 40 }],
      arrive: { x: 1000, y: 1180 },
      exits: BOX.map(([to, label], i) => ({ to, label: `收件箱：${label}`, x: 260 + i * 370, y: 140 })),
      randomSpots: [{ x: 1840, y: 680, label: "查無此址" }],
      piles: [{ x: 200, y: 680 }, { x: 700, y: 680 }, { x: 1200, y: 680 }, { x: 1650, y: 380 }, { x: 450, y: 1000 }, { x: 1500, y: 1000 }],
    }, (api) => {
      const S = state(api, "rt"); S.read = S.read || []; S.open = S.open || [];
      return {
        exitGate(e) { return e.random ? S.read.length >= 3 : S.open.includes(e.to); },
        update() {
          norm(api, Math.min(1, S.read.length / 3), S.read.length >= 3 ? "讀完三封寄錯的信，收件箱都找到了" : `撿起地上寄錯的信來讀（${S.read.length} / 3）`);
          api.MAP.piles.forEach((p, i) => {
            if (S.read.includes(i) || !near(api.me, p.x, p.y, 50)) return;
            S.read.push(i);
            const shut = exitsOf(api).filter((e) => e.fixed && !S.open.includes(e.to));
            if (shut.length && Math.random() < 0.75) { const e = shut[0]; S.open.push(e.to); api.openPanel("一封寄錯地址的信", `<p class="wx-p">${api.esc(LETTERS[e.to] || "（字跡模糊得看不清楚）")}</p><div class="tv-row"><button type="button" class="primary" data-close>收起來</button></div>`); }
            else if (Math.random() < 0.6) gold(api, 10 + Math.floor(Math.random() * 25), "信封裡夾著一點錢。寄件人大概不會回來拿了");
            else api.toast("一封空白的信。只有郵戳，沒有地址");
            api.save();
          });
        },
        drawFloor(t, x0, y0) {
          const c = api.ctx();
          c.fillStyle = "#2a2420"; c.fillRect(x0, y0, 4000, 3000);
          c.fillStyle = "#4a3e32"; c.fillRect(40, 40, W - 80, H - 80);
          for (const s of api.MAP.solids) { c.fillStyle = "#6a5440"; c.fillRect(s.x, s.y, s.w, s.h); for (let x = s.x; x < s.x + s.w; x += 40) { c.fillStyle = "#e8e0c8"; c.fillRect(x + 6, s.y - 10, 26, 12); } }
          for (const e of api.MAP.exits) { const op = S.open.includes(e.to); c.fillStyle = op ? "#c8302a" : "#6a2a26"; c.fillRect(e.x - 40, e.y - 50, 80, 70); c.fillStyle = "#1a1a1a"; c.fillRect(e.x - 26, e.y - 30, 52, 8); api.text(e.label.replace("收件箱：", ""), e.x, e.y + 36, "#f4e8d0", 11, 700); if (!op) api.text("封條", e.x, e.y - 6, "#f4e8d0", 11, 900); }
          api.MAP.piles.forEach((p, i) => { if (S.read.includes(i)) return; for (let k = 0; k < 6; k++) { c.save(); c.translate(p.x + (k % 3) * 8 - 8, p.y + Math.floor(k / 3) * 6); c.rotate(k * 0.4); c.fillStyle = "#f0e8d0"; c.fillRect(-12, -8, 24, 16); c.restore(); } });
          // 分揀機：一直在吐信
          c.fillStyle = "#5a5a62"; c.fillRect(900, 1080, 200, 60); for (let i = 0; i < 4; i++) { const k = ((t / 900 + i / 4) % 1); c.fillStyle = "#f0e8d0"; c.fillRect(1000 - 12 + Math.sin(i) * 20, 1080 - k * 80, 24, 14); }
          api.text("滑道（入口）", 1000, 1230, "#c8b89a", 11, 700);
        },
      };
    });
  }

  // ======================================================================
  // 5. #NM00001 夜市（主題轉接站・食物；使用者 12/6 改）：
  //    小吃攤：吃了招牌菜（20 金幣，回復生命）老闆才帶你去他的時空（出口）
  //    遊戲攤：射氣球、撈金魚、套圈圈（一次 10 金幣）→ 贏到彩券 → 兌換處換道具，或換「決定出口的道具」（執照越高，換得到越高級的）
  // ======================================================================
  {
    const W = 4000, H = 820, PLAY = 10;
    const ST = [["LB00042", "微波爐蛋糕", "美食研究所的研究員"], ["CD02016", "童年的零食", "童年黑市的老闆"], ["CI00001", "烤魚", "奇儂鎮的漁夫"], ["RT00317", "寄錯時間的湯", "午夜郵局的郵差"], ["HW01031", "南瓜湯", "萬聖節旅館的廚師"]];
    const GAMES = [
      { k: "balloon", name: "射氣球", x: 3000, y: 260, color: "#e83a6a", how: "氣球從下面飄上來，點它射破。10 秒。" },
      { k: "fish", name: "撈金魚", x: 3300, y: 560, color: "#3a8ae8", how: "點金魚撈起來。紙網撈到或撈空都會破一點，破了就結束。" },
      { k: "ring", name: "套圈圈", x: 3600, y: 260, color: "#e8a03a", how: "力道條來回跑，點一下丟出圈圈。5 個圈。" },
    ];
    const PRIZE = { x: 3300, y: 260 };
    const RK = ["C", "B", "A", "S", "SS", "SSS"];
    const PRIZES = [
      { id: "potionHp", cost: 2, rank: "C" }, { id: "pumpkinPie", cost: 3, rank: "C" }, { id: "ghostSoda", cost: 3, rank: "C" },
      { id: "exitStick", cost: 2, rank: "C" }, { id: "exitLantern", cost: 4, rank: "B" }, { id: "exitMask", cost: 7, rank: "A" }, { id: "exitGoldfish", cost: 10, rank: "S" },
    ];
    // 小遊戲：蓋在畫面上的一個小視窗（自己的 canvas），結束時回傳分數
    function miniGame(g, done) {
      const box = document.createElement("div");
      box.style.cssText = "position:fixed;inset:0;z-index:9000;background:rgba(10,6,16,.72);display:flex;align-items:center;justify-content:center;font-family:'Noto Sans TC',sans-serif";
      box.innerHTML = `<div style="background:#2a1a22;border:4px solid ${g.color};border-radius:14px;padding:12px;box-shadow:0 10px 40px rgba(0,0,0,.6);max-width:96vw"><div style="color:#f4e8d0;font-weight:900;margin-bottom:6px;display:flex;justify-content:space-between"><span>${g.name}</span><span data-s></span></div><canvas width="640" height="400" style="display:block;width:min(640px,90vw);background:#14101a;border-radius:8px;cursor:crosshair;touch-action:none"></canvas></div>`;
      document.body.appendChild(box);
      const cv = box.querySelector("canvas"), c = cv.getContext("2d"), info = box.querySelector("[data-s]");
      const t0 = performance.now(); let score = 0, over = false, obj = [], poi = 100, rings = 5, pw = 0, flying = null, spawn = 0, last = t0;
      const bottles = [{ x: 200, y: 160, d: 0.35 }, { x: 320, y: 110, d: 0.6 }, { x: 460, y: 70, d: 0.85 }];
      if (g.k === "fish") for (let i = 0; i < 7; i++) obj.push({ x: 80 + Math.random() * 480, y: 80 + Math.random() * 240, a: Math.random() * 6, v: 60 + Math.random() * 80, gold: Math.random() < 0.2 });
      const pos = (ev) => { const r = cv.getBoundingClientRect(); return { x: ((ev.clientX - r.left) / r.width) * 640, y: ((ev.clientY - r.top) / r.height) * 400 }; };
      cv.addEventListener("pointerdown", (ev) => {
        if (over) return; const p = pos(ev);
        if (g.k === "balloon") { const i = obj.findIndex((b) => Math.hypot(b.x - p.x, b.y - p.y) < 26); if (i >= 0) { obj.splice(i, 1); score++; } }
        if (g.k === "fish") { const i = obj.findIndex((f) => Math.hypot(f.x - p.x, f.y - p.y) < 24); if (i >= 0) { score += obj[i].gold ? 2 : 1; obj.splice(i, 1); poi -= 22; obj.push({ x: Math.random() < 0.5 ? -20 : 660, y: 80 + Math.random() * 240, a: Math.random() * 6, v: 70 + Math.random() * 90, gold: Math.random() < 0.2 }); } else poi -= 14; }
        if (g.k === "ring" && !flying && rings > 0) { rings--; flying = { p: pw, t: performance.now() }; }
      });
      const end = () => { if (over) return; over = true; setTimeout(() => { box.remove(); done(score); }, 900); };
      const frame = (now) => {
        const dt = Math.min(0.05, (now - last) / 1000), el = (now - t0) / 1000; last = now;
        c.clearRect(0, 0, 640, 400);
        if (g.k === "balloon") {
          c.fillStyle = "#2a1a3a"; c.fillRect(0, 0, 640, 400);
          spawn -= dt; if (spawn <= 0 && el < 10) { spawn = 0.45; obj.push({ x: 40 + Math.random() * 560, y: 430, v: 90 + Math.random() * 120 + el * 8, h: Math.floor(Math.random() * 360) }); }
          for (let i = obj.length - 1; i >= 0; i--) { const b = obj[i]; b.y -= b.v * dt; if (b.y < -40) obj.splice(i, 1); c.fillStyle = `hsl(${b.h},80%,60%)`; c.beginPath(); c.ellipse(b.x, b.y, 22, 27, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#ddd"; c.beginPath(); c.moveTo(b.x, b.y + 27); c.lineTo(b.x, b.y + 55); c.stroke(); }
          info.textContent = `射破 ${score}・剩 ${Math.max(0, 10 - el).toFixed(1)} 秒`; if (el >= 10) end();
        }
        if (g.k === "fish") {
          c.fillStyle = "#1a5a8a"; c.fillRect(0, 0, 640, 400);
          for (const f of obj) { f.a += (Math.random() - 0.5) * dt * 3; f.x += Math.cos(f.a) * f.v * dt; f.y += Math.sin(f.a) * f.v * dt * 0.6; if (f.x < 20 || f.x > 620) f.a = Math.PI - f.a; if (f.y < 40 || f.y > 370) f.a = -f.a; f.x = Math.max(10, Math.min(630, f.x)); f.y = Math.max(30, Math.min(380, f.y)); c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.fillStyle = f.gold ? "#f4c41e" : "#e8502a"; c.beginPath(); c.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(-14, 0); c.lineTo(-26, -8); c.lineTo(-26, 8); c.fill(); c.restore(); }
          info.textContent = `撈到 ${score}・紙網 ${Math.max(0, poi)}%・剩 ${Math.max(0, 15 - el).toFixed(1)} 秒`; if (poi <= 0 || el >= 15) end();
        }
        if (g.k === "ring") {
          c.fillStyle = "#3a2a1a"; c.fillRect(0, 0, 640, 400);
          for (const b of bottles) { c.fillStyle = b.hit ? "#4ac86a" : "#8ad8c8"; c.fillRect(b.x - 10, b.y - 30, 20, 40); c.fillRect(b.x - 4, b.y - 44, 8, 14); }
          if (!flying) pw = (Math.sin(el * 2.6) + 1) / 2;
          c.fillStyle = "#555"; c.fillRect(560, 60, 30, 300); c.fillStyle = "#e8a03a"; c.fillRect(560, 360 - pw * 300, 30, 6);
          for (const b of bottles) { c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(560, 360 - b.d * 300 - 9, 30, 18); }
          if (flying) { const k = Math.min(1, (now - flying.t) / 700), tx = 120 + flying.p * 400, ty = 330 - flying.p * 300, x = 80 + (tx - 80) * k, y = 360 + (ty - 360) * k - Math.sin(k * Math.PI) * 80; c.strokeStyle = "#f4e8d0"; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y, 18, 8, 0, 0, Math.PI * 2); c.stroke(); c.lineWidth = 1;
            if (k >= 1) { const b = bottles.find((q) => !q.hit && Math.abs(q.d - flying.p) < 0.07); if (b) { b.hit = 1; score += b.d > 0.7 ? 3 : b.d > 0.5 ? 2 : 1; } flying = null; if (rings <= 0) end(); } }
          info.textContent = `套中 ${score} 分・剩 ${rings} 個圈`;
        }
        if (over) { c.fillStyle = "rgba(0,0,0,.5)"; c.fillRect(0, 0, 640, 400); c.fillStyle = "#fff"; c.font = "900 34px sans-serif"; c.textAlign = "center"; c.fillText(`結束！${score} 分`, 320, 210); }
        if (document.body.contains(box)) requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }
    const tickets = (g, s) => (g.k === "balloon" ? (s >= 12 ? 4 : s >= 8 ? 3 : s >= 4 ? 2 : s >= 1 ? 1 : 0) : g.k === "fish" ? (s >= 6 ? 4 : s >= 4 ? 3 : s >= 2 ? 2 : s >= 1 ? 1 : 0) : s >= 6 ? 4 : s >= 4 ? 3 : s >= 2 ? 2 : s >= 1 ? 1 : 0);
    def("NM00001", {
      w: W, h: H, bgm: "sounds/bgm-nightmarket.mp3",
      walk: [{ x: 60, y: 230, w: W - 120, h: 360 }],
      arrive: { x: 140, y: 410 },
      exits: ST.map(([to, food, who], i) => ({ to, label: `${food}（${who}）`, food, who, x: 500 + i * 480, y: i % 2 ? 560 : 260 })),
      randomSpots: [{ x: 3860, y: 410, label: "沒有招牌的攤位" }],
    }, (api) => {
      const S = state(api, "nm"); S.ate = S.ate || []; S.tix = S.tix || 0;
      let lastK = "";
      const rank = () => R.Adventure?.rank?.() || "C";
      function prizePanel() {
        const my = RK.indexOf(rank());
        api.openPanel("兌換處", `<p class="wx-p">戴著狐狸面具的老闆：「彩券拿來，什麼都換得到——只要你的執照夠格。」</p><p class="tv-note">你有 <b>${S.tix}</b> 張彩券・執照 ${rank()} 級</p>
          ${PRIZES.map((p) => { const it = api.BAG.get(p.id), lock = RK.indexOf(p.rank) > my; return `<div class="wx-qrow"><b>${api.esc(it.name)}</b><span>${lock ? `執照 ${p.rank} 級以上` : `${p.cost} 張・${api.esc(it.desc.split("。")[0])}`}</span><button type="button" class="primary" data-act="nmPrize" data-id="${p.id}" ${lock || S.tix < p.cost ? "disabled" : ""}>換</button></div>`; }).join("")}
          <div class="tv-row"><button type="button" class="ghost" data-close>先不換</button></div>`);
      }
      return {
        exitReady(e) { return e.random || S.ate.includes(e.to); },
        exitWhy() { return ""; },
        // 走到攤位前才問一次（離開再回來才會再問）
        update() {
          if (api.isBusy()) return;
          const e = exitsOf(api).find((x) => !x.random && !S.ate.includes(x.to) && near(api.me, x.x, x.y, 50));
          const g = !e && GAMES.find((x) => near(api.me, x.x, x.y, 60)), pz = !e && !g && near(api.me, PRIZE.x, PRIZE.y, 60);
          const k = e ? "e" + e.to : g ? "g" + g.k : pz ? "prize" : "";
          if (k === lastK) return; lastK = k;
          if (e) { api.openPanel(e.who, `<p class="wx-p">「招牌${api.esc(e.food)}，一份 20 金幣！吃完我帶你去我那邊看看。」</p><p class="tv-note">回復 30% 生命。你有 ${api.run.gold} 金幣。</p><div class="tv-row"><button type="button" class="primary" data-act="nmEat" data-to="${e.to}" ${api.run.gold < 20 ? "disabled" : ""}>來一份</button><button type="button" class="ghost" data-close>先逛逛</button></div>`); return; }
          if (g) { api.openPanel(g.name, `<p class="wx-p">${api.esc(g.how)}</p><p class="tv-note">一次 ${PLAY} 金幣，玩得好就有彩券。你有 ${api.run.gold} 金幣、${S.tix} 張彩券。</p><div class="tv-row"><button type="button" class="primary" data-act="nmPlay" data-k="${g.k}" ${api.run.gold < PLAY ? "disabled" : ""}>玩一次</button><button type="button" class="ghost" data-close>不玩</button></div>`); return; }
          if (pz) prizePanel();
        },
        act(a, b) {
          if (a === "nmEat") { if (api.run.gold < 20) return true; api.run.gold -= 20; S.ate.push(b.dataset.to); api.closePanel(); api.heal(Math.round(api.maxHp() * 0.3), "熱騰騰的招牌菜下肚"); api.renderHud(); api.save(); return true; }
          if (a === "nmPlay") {
            const g = GAMES.find((x) => x.k === b.dataset.k); if (api.run.gold < PLAY) return true;
            api.run.gold -= PLAY; api.renderHud(); api.save(); api.closePanel(); api.setBusy(true);
            miniGame(g, (score) => { api.setBusy(false); const n = tickets(g, score); S.tix += n; api.save(); api.toast(n ? `${g.name}：${score} 分，拿到 ${n} 張彩券（共 ${S.tix} 張）` : `${g.name}：${score} 分……沒有彩券`); });
            return true;
          }
          if (a === "nmPrize") {
            const p = PRIZES.find((x) => x.id === b.dataset.id); if (!p || S.tix < p.cost || RK.indexOf(p.rank) > RK.indexOf(rank())) return true;
            if (!api.BAG.add(api.run.items, p.id, 1)) { api.toast("行囊滿了"); return true; }
            S.tix -= p.cost; api.save(); prizePanel(); return true;
          }
          return false;
        },
        drawFloor(t, x0, y0) {
          const c = api.ctx();
          c.fillStyle = "#14101a"; c.fillRect(x0, y0, 6000, 2000);
          c.fillStyle = "#3a3028"; c.fillRect(60, 230, W - 120, 360);
          for (let x = 80; x < W - 60; x += 90) { const sw = Math.sin(t / 700 + x) * 3; c.fillStyle = "#e83a2a"; c.beginPath(); c.ellipse(x, 214 + sw, 12, 16, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(x + 45, 606 - sw, 12, 16, 0, 0, Math.PI * 2); c.fill(); }      // 燈籠
          for (const e of api.MAP.exits) {
            const top = e.y < 400, sy = top ? 120 : 600, open = exitsOf(api).some((x) => x.to === e.to);
            c.fillStyle = open ? "#7a3a1a" : "#3a2a22"; c.fillRect(e.x - 90, sy, 180, 100);
            c.fillStyle = open ? "#e8c84a" : "#555"; c.fillRect(e.x - 90, top ? sy + 86 : sy, 180, 14);
            api.text(open ? e.food : "準備中", e.x, top ? sy + 40 : sy + 60, open ? "#fff4d0" : "#888", 13, 900);
            if (open) for (let i = 0; i < 3; i++) { const k = ((t / 1500 + i / 3) % 1); c.fillStyle = `rgba(255,255,255,${0.3 * (1 - k)})`; c.beginPath(); c.arc(e.x - 30 + i * 30, (top ? sy : sy + 100) - k * 40 * (top ? -1 : 1), 8 + k * 10, 0, Math.PI * 2); c.fill(); }
          }
          // 遊戲攤、兌換處
          for (const g of GAMES) { const top = g.y < 400, sy = top ? 120 : 600; c.fillStyle = "#2a2a4a"; c.fillRect(g.x - 90, sy, 180, 100); c.fillStyle = g.color; c.fillRect(g.x - 90, top ? sy + 86 : sy, 180, 14); api.text(g.name, g.x, top ? sy + 40 : sy + 60, "#fff", 14, 900);
            for (let i = 0; i < 4; i++) { c.fillStyle = `hsl(${(i * 90 + t / 20) % 360},80%,60%)`; c.beginPath(); c.arc(g.x - 60 + i * 40, top ? sy + 66 : sy + 32, 7, 0, Math.PI * 2); c.fill(); } }
          c.fillStyle = "#4a1a3a"; c.fillRect(PRIZE.x - 90, 120, 180, 100); c.fillStyle = "#f4f0e8"; c.beginPath(); c.ellipse(PRIZE.x, 160, 14, 18, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#c8302a"; c.fillRect(PRIZE.x - 9, 154, 5, 3); c.fillRect(PRIZE.x + 4, 154, 5, 3);
          api.text("兌換處", PRIZE.x, 200, "#f4c84a", 13, 900);
          c.fillStyle = "#c8302a"; c.fillRect(70, 250, 14, 320); c.fillRect(70, 250, 120, 14); api.text("夜市", 130, 236, "#f4c84a", 16, 900);
          if (S.tix) api.text(`彩券 ×${S.tix}`, PRIZE.x, 104, "#f4e8a0", 12, 900);
        },
      };
    });
  }

  // ======================================================================
  // 6. #CI00002 奇儂鎮東邊的草原（延伸；使用者 12/6 改）：沒有草藥可以摘；草原深處的史萊姆更強、而且會主動追人
  //    路標被高高的草遮住（走近或爬上風車小屋才看得到）；仙女環＝隨機出口
  // ======================================================================
  {
    const W = 2800, H = 1900, CHASE = { r: 380, give: 620, speed: 120 };
    def("CI00002", {
      w: W, h: H, bgm: "sounds/bgm-chinon.mp3", battleRoom: "encounter",
      solids: [{ x: 1340, y: 820, w: 120, h: 120 }],
      arrive: { x: 180, y: 1000 },
      exits: [{ to: "CI00001", label: "路標：回奇儂鎮", x: 90, y: 760 }, { to: "SN00512", label: "路標：北邊的海岸小路（燈塔小鎮）", x: 1400, y: 100 }, { to: "CO00756", label: "路標：懸崖，雲很低（雲端海洋）", x: 2700, y: 500 }, { to: "RU20314", label: "路標：森林邊緣（古代遺跡）", x: 2700, y: 1500 }],
      randomSpots: [{ x: 620, y: 1620, label: "仙女環" }, { x: 2100, y: 1720, label: "仙女環" }, { x: 820, y: 320, label: "仙女環" }],
      enemies: [{ id: "g1", kind: "wildSlimes", x: 800, y: 1250 }, { id: "g2", kind: "wildSlimes3", x: 1900, y: 600 }, { id: "g3", kind: "wildSlimes", x: 2150, y: 1300 }, { id: "g4", kind: "wildSlimes", x: 1050, y: 480 }, { id: "g5", kind: "wildSlimeKing", x: 2350, y: 950 }],
      enemyWander: 160, enemySpeed: 45,
      npcs: [window.RPG.Data.merge("npc.transit-c.farmer#2", { id: "farmer", x: 1400, y: 980, color: "#8a6a3a" })],
    }, (api) => {
      const S = state(api, "cg"), me = api.me;
      return {
        exitGate(e) { return !!S.view || near(me, e.x, e.y, 420); },
        update(dt) {
          restSpot(api, S, "mill", 1400, 960, 0.35, "在風車小屋裡歇了一會兒。老農夫倒了杯水給你");
          if (!S.view && near(me, 1400, 960, 60)) { S.view = 1; api.save(); }
          // 更兇的史萊姆：看到人就追過來（離家太遠才放棄）；風車小屋附近不追
          const safe = near(me, 1400, 960, 220);
          for (const e of api.enemies || []) {
            const d = Math.hypot(me.x - e.x, me.y - e.y), home = Math.hypot(e.x - e.hx, e.y - e.hy);
            if (!e.wild && d < CHASE.r && !safe) { e.wild = true; api.fx.push({ k: "alert", e, t: performance.now(), dur: 700 }); api.sfx("sounds/slime-move.mp3"); }
            if (e.wild && (d > CHASE.give || home > 900 || safe)) { e.wild = false; e.tx = e.hx; e.ty = e.hy; }
            if (!e.wild) continue;
            const a = Math.atan2(me.y - e.y, me.x - e.x), s = CHASE.speed * (e.kind === "wildSlimeKing" ? 0.8 : 1) * dt;
            for (const off of [0, 0.5, -0.5, 1, -1]) { const nx = e.x + Math.cos(a + off) * s, ny = e.y + Math.sin(a + off) * s; if (!api.blocked(nx, ny, e.r * 0.6)) { e.x = nx; e.y = ny; break; } }
            e.tx = e.x; e.ty = e.y; e.wait = 0.2; e.face = a;
          }
        },
        drawEnemy(e, now, red) {
          const c = api.ctx(), big = e.kind === "wildSlimeKing", n = e.kind === "wildSlimes3" ? 3 : big ? 1 : 2, rad = big ? 36 : 24;
          for (let i = 0; i < n; i++) {
            const ox = n > 1 ? (i - (n - 1) / 2) * 30 : 0, sq = 1 + Math.sin(now / (e.wild ? 120 : 250) + i + e.hx) * 0.08, y = e.y + (i % 2) * 8;
            c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(e.x + ox, y + rad * 0.8, rad, 7, 0, 0, Math.PI * 2); c.fill();
            c.beginPath(); c.ellipse(e.x + ox, y, rad * sq, rad / sq, 0, 0, Math.PI * 2); c.fillStyle = big ? "#2a7a1e" : "#4a9a3a"; c.fill(); c.lineWidth = 3.5; c.strokeStyle = red ? "#e53935" : "#1a4a12"; c.stroke();
            c.fillStyle = "#1d1d1f"; c.fillRect(e.x + ox - 9, y - 5, 6, 3); c.fillRect(e.x + ox + 3, y - 5, 6, 3);       // 兇狠的眼睛
          }
          if (e.wild) api.text("!", e.x, e.y - rad - 18, "#e53935", 16, 900);
          return true;
        },
        drawFloor(t, x0, y0) {
          const c = api.ctx();
          c.fillStyle = "#7aa84a"; c.fillRect(x0, y0, 4000, 3000);
          const r = seeded(11); for (let i = 0; i < 380; i++) { const x = r() * W, y = r() * H, sw = Math.sin(t / 600 + x / 80) * 4; c.strokeStyle = i % 3 ? "#5a8a2a" : "#9ac85a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + sw, y - 14, x + sw * 2, y - 26); c.stroke(); }
          c.fillStyle = "#c8a878"; c.fillRect(1340, 820, 120, 120); c.fillStyle = "#8a4a2a"; c.beginPath(); c.moveTo(1330, 820); c.lineTo(1400, 760); c.lineTo(1470, 820); c.fill();
          c.save(); c.translate(1400, 790); c.rotate(t / 1500); c.fillStyle = "#e8e0d0"; for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.fillRect(-6, 0, 12, 90); } c.restore();
          for (const e of api.MAP.exits) { c.fillStyle = "#6a4a2a"; c.fillRect(e.x - 3, e.y - 30, 6, 40); c.fillRect(e.x - 26, e.y - 34, 52, 14); }
        },
      };
    });
  }

  // ======================================================================
  // 7. #SN00513 暴風雪停的一晚（休息；使用者 12/6 加了針葉林）：
  //    燈塔的光慢慢轉，被照到的出口才走得進去；酒吧完全回血；燈塔守說完故事，隨機出口才出現
  //    東邊一大片針葉林：林子裡很暗，燈塔的光掃過才看得到裡面的動物（犛牛、馴鹿、熊）；也可以請燈塔守把光停在林子上一陣子
  //    打倒動物會掉肉，帶去酒吧請老闆做成料理（這一趟一直有效的加成）；不打獵也可以直接離開
  // ======================================================================
  {
    const W = 3900, H = 1400, LH = { x: 1000, y: 260 }, FOREST = { x: 2150, y: 60, w: 1690, h: 1280 }, SEEN = 3500;
    const DISH = {
      yakMeat: { name: "犛牛肉燉湯", text: (m) => `最大生命 +${Math.round(m * 0.2)}、防禦 +3`, bonus: (m) => ({ hp: Math.round(m * 0.2), df: 3 }) },
      venison: { name: "烤鹿排", text: () => "攻擊 +4、速度 +3", bonus: () => ({ atk: 4, spd: 3 }) },
      bearMeat: { name: "熊掌火鍋", text: (m) => `最大生命 +${Math.round(m * 0.12)}、攻擊 +4、防禦 +2`, bonus: (m) => ({ hp: Math.round(m * 0.12), atk: 4, df: 2 }) },
    };
    const HUNT = [
      { id: "y1", kind: "huntYak", x: 2500, y: 400 }, { id: "y2", kind: "huntYak", x: 3300, y: 1050 }, { id: "y3", kind: "huntYak", x: 2900, y: 700 },
      { id: "r1", kind: "huntReindeer", x: 2700, y: 1150 }, { id: "r2", kind: "huntReindeer", x: 3500, y: 350 }, { id: "r3", kind: "huntReindeer", x: 2350, y: 850 },
      { id: "b1", kind: "huntBear", x: 3550, y: 800 }, { id: "b2", kind: "huntBear", x: 3000, y: 250 },
    ];
    // 針葉林裡的樹（擋路）
    const TREES = []; { const r = seeded(23); for (let i = 0; i < 70; i++) { const x = FOREST.x + 60 + r() * (FOREST.w - 120), y = FOREST.y + 60 + r() * (FOREST.h - 120); if (HUNT.some((h) => Math.hypot(h.x - x, h.y - y) < 120)) continue; TREES.push({ x, y, r: 26 + r() * 14 }); } }
    def("SN00513", {
      w: W, h: H, bgm: "sounds/bgm-chinon.mp3", battleRoom: "snowWild", enemyWander: 120, enemySpeed: 30,
      solids: [{ x: 950, y: 200, w: 100, h: 120 }, { x: 400, y: 820, w: 220, h: 160 }],
      arrive: { x: 700, y: 1260 },
      exits: [{ to: "SN00512", label: "燈塔小鎮的碼頭", x: 1300, y: 1330 }, { to: "CI00001", label: "往海的另一邊（奇儂鎮）", x: 80, y: 700 }, { to: "CO00756", label: "光照到天上的雲（雲端海洋）", x: 1950, y: 120 }, { to: "AQ00618", label: "光照到海底（如此靜謐的蔚藍）", x: 1950, y: 1330 }],
      randomSpots: [{ x: 300, y: 300, label: "故事裡的地方" }],
      enemies: HUNT,
      npcs: [
        window.RPG.Data.merge("npc.transit-c.keeper", { id: "keeper", x: 1000, y: 380, color: "#3a5a8a" }),
        window.RPG.Data.merge("npc.transit-c.singer", { id: "singer", x: 660, y: 1000, color: "#8a3a3a" }),
        window.RPG.Data.merge("npc.transit-c.barkeep", { id: "barkeep", x: 360, y: 1010, color: "#6a4a2a" }),
      ],
    }, (api) => {
      const S = state(api, "snn"), me = api.me;
      const beam = () => (S.hold > Date.now() ? Math.atan2(FOREST.y + FOREST.h / 2 - LH.y, FOREST.x + FOREST.w / 2 - LH.x) : (performance.now() / 4200) * Math.PI * 2);
      const wide = () => (S.hold > Date.now() ? 0.36 : 0.42);
      const litP = (x, y) => { const a = Math.atan2(y - LH.y, x - LH.x), d = Math.atan2(Math.sin(a - beam()), Math.cos(a - beam())); return Math.abs(d) < wide(); };
      const inForest = (x, y) => x > FOREST.x && x < FOREST.x + FOREST.w && y > FOREST.y && y < FOREST.y + FOREST.h;
      const seen = {};
      return {
        talk(n) { if (n.id === "keeper" && !S.story) { S.story = 1; api.save(); } return false; },
        npcExtra(n) {
          if (n.id === "keeper") { const cd = Math.max(0, Math.ceil(((S.holdCd || 0) - Date.now()) / 1000)); return `<div class="wx-qrow"><b>把光停在針葉林上</b><span>${cd ? `燈塔守還在調燈（${cd} 秒）` : "林子裡會亮 12 秒"}</span><button type="button" class="primary" data-act="snHold" ${cd ? "disabled" : ""}>拜託了</button></div>`; }
          if (n.id === "barkeep") {
            const rows = Object.entries(DISH).map(([id, d]) => { const have = api.BAG.count(api.run.items, id); return `<div class="wx-qrow"><b>${d.name}</b><span>${api.esc(api.BAG.get(id).name)} ×1・${d.text(api.maxHp())}${have ? `（你有 ${have}）` : ""}</span><button type="button" class="primary" data-act="snCook" data-id="${id}" ${have ? "" : "disabled"}>煮</button></div>`; }).join("");
            return rows + `<p class="tv-note">料理的效果持續這一整趟冒險（換時空也有效）；一次只能有一道，新的會蓋掉舊的（包括蘑菇湯）。${api.run.soup?.text ? `現在：${api.esc(api.run.soup.name || "蘑菇湯")}（${api.esc(api.run.soup.text)}）` : ""}</p>`;
          }
          return "";
        },
        act(a, b) {
          if (a === "snHold") { if ((S.holdCd || 0) > Date.now()) return true; S.hold = Date.now() + 12000; S.holdCd = Date.now() + 60000; api.save(); api.closePanel(); api.toast("燈塔的光慢慢轉向東邊，停在針葉林上"); return true; }
          if (a === "snCook") {
            const id = b.dataset.id, d = DISH[id]; if (!d || !api.BAG.count(api.run.items, id)) return true;
            api.BAG.remove(api.run.items, id, 1); const m = api.maxHp();
            api.run.soup = { name: d.name, text: d.text(m), bonus: d.bonus(m) };
            api.save(); api.renderHud(); api.closePanel(); api.toast(`酒吧老闆端來一份${d.name}：${d.text(m)}（這一趟都有效）`); return true;
          }
          return false;
        },
        exitGate(e) { return e.random ? !!S.story : true; },
        exitReady(e) { return e.random || litP(e.x, e.y); },
        exitWhy() { return "那裡太暗了——等燈塔的光照過來"; },
        blocked(x, y, h) { for (const t of TREES) if (Math.hypot(x - t.x, y - t.y) < t.r + h * 0.7) return true; return false; },
        update(dt) {
          restSpot(api, S, "bar", 510, 1010, 1, "在酒吧裡暖和起來。生命完全回復了");
          norm(api, (S.story ? 0.5 : 0) + (S.rest_bar ? 0.5 : 0), S.story && S.rest_bar ? "聽完了燈塔的故事，也在酒吧暖和過了" : [S.story ? "" : "聽燈塔守說完故事", S.rest_bar ? "" : "到酒吧暖和身子"].filter(Boolean).join("、"));
          const t = performance.now();
          for (const e of api.enemies || []) {
            if (litP(e.x, e.y) || Math.hypot(me.x - e.x, me.y - e.y) < 150) seen[e.id] = t;
            const d = Math.hypot(me.x - e.x, me.y - e.y);
            // 馴鹿：人一靠近就跑；熊：看到人就撲過來；犛牛：慢慢吃草
            let a = null, s = 0;
            if (e.kind === "huntReindeer" && d < 260) { a = Math.atan2(e.y - me.y, e.x - me.x); s = 150 * dt; }
            if (e.kind === "huntBear" && d < 320 && inForest(me.x, me.y)) { a = Math.atan2(me.y - e.y, me.x - e.x); s = 115 * dt; }
            if (a == null) continue;
            for (const off of [0, 0.6, -0.6, 1.2, -1.2]) { const nx = e.x + Math.cos(a + off) * s, ny = e.y + Math.sin(a + off) * s; if (inForest(nx, ny) && !api.blocked(nx, ny, e.r * 0.6)) { e.x = nx; e.y = ny; break; } }
            e.tx = e.x; e.ty = e.y; e.wait = 0.3; e.face = a;
          }
        },
        hideOnMini(e) { return performance.now() - (seen[e.id] || -1e9) >= SEEN; },
        drawEnemy(e, now, red) {
          const c = api.ctx(), vis = now - (seen[e.id] || -1e9) < SEEN;
          if (!vis) return true;                    // 黑暗裡看不到（碰到還是會打起來）
          const fade = Math.min(1, (SEEN - (now - (seen[e.id] || 0))) / 800);
          c.save(); c.globalAlpha = Math.max(0.25, fade);
          const ART = { huntBear: "blockBear", huntYak: "huntYak", huntReindeer: "huntReindeer" }[e.kind];
          if (ART && R.EnemyArt?.[ART]) {       // 熊、犛牛、馴鹿都用 js/enemy-art-c.js 的圖（犛牛、馴鹿：使用者 12/26 補上）
            R.EnemyArt[ART](c, { r: e.kind === "huntYak" ? 17 : e.kind === "huntReindeer" ? 14 : 15, x: e.x, facing: e.face, alive: true, def: {} }, { x: e.x, y: e.y }, now);
            if (red) { c.strokeStyle = "#e53935"; c.lineWidth = 3; c.strokeRect(e.x - 40, e.y - 36, 80, 72); }
            c.restore(); return true;
          }
          const col = e.kind === "huntYak" ? "#4a3a2a" : e.kind === "huntReindeer" ? "#9a6a3a" : "#7a4a2a", s = e.kind === "huntYak" ? 34 : e.kind === "huntReindeer" ? 26 : 30;
          c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(e.x, e.y + s, s, 6, 0, 0, Math.PI * 2); c.fill();
          c.fillStyle = col; c.fillRect(e.x - s, e.y - s, s * 2, s * 2); c.lineWidth = 3; c.strokeStyle = red ? "#e53935" : "#2a1a0a"; c.strokeRect(e.x - s, e.y - s, s * 2, s * 2);
          if (e.kind === "huntYak") { c.fillStyle = "#e8e0d0"; c.fillRect(e.x - s - 8, e.y - s - 6, 10, 6); c.fillRect(e.x + s - 2, e.y - s - 6, 10, 6); }
          if (e.kind === "huntReindeer") { c.strokeStyle = "#c8a878"; c.lineWidth = 3; c.beginPath(); c.moveTo(e.x - 10, e.y - s); c.lineTo(e.x - 20, e.y - s - 20); c.moveTo(e.x + 10, e.y - s); c.lineTo(e.x + 20, e.y - s - 20); c.stroke(); }
          api.text(e.kind === "huntYak" ? "犛" : e.kind === "huntReindeer" ? "鹿" : "熊", e.x, e.y + 2, "#f4ece0", 16, 900);
          c.restore(); return true;
        },
        drawFloor(t, x0, y0) {
          const c = api.ctx();
          c.fillStyle = "#0a1020"; c.fillRect(x0, y0, 6000, 3000);
          c.fillStyle = "#c8d4e4"; c.fillRect(40, 40, W - 80, H - 80);
          c.fillStyle = "#a8b8c8"; c.fillRect(FOREST.x, FOREST.y, FOREST.w, FOREST.h);
          const r = seeded(5); for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * H; c.fillStyle = "rgba(255,255,255,.7)"; c.fillRect(x, y, 3, 3); }
          c.fillStyle = "#6a3a2a"; c.fillRect(400, 820, 220, 160); c.fillStyle = "#f4c84a"; c.fillRect(430, 850, 40, 30); c.fillRect(550, 850, 40, 30); api.text(S.rest_bar ? "酒吧（暖和過了）" : "酒吧", 510, 1010, "#3a1a0a", 12, 900);
          c.fillStyle = "#e8e8f0"; c.fillRect(950, 200, 100, 120); c.fillStyle = "#c83a3a"; for (let k = 0; k < 3; k++) c.fillRect(950, 210 + k * 40, 100, 14); c.fillStyle = "#f4e08a"; c.beginPath(); c.arc(1000, 190, 22, 0, Math.PI * 2); c.fill();
          api.text("針葉林", FOREST.x + 120, FOREST.y + 30, "#3a4a5a", 14, 900);
        },
        draw(t) {
          const c = api.ctx();
          // 針葉林的樹
          for (const tr of TREES) { c.fillStyle = "#3a2a1a"; c.fillRect(tr.x - 4, tr.y - 4, 8, 16); c.fillStyle = "#1e4a3a"; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(tr.x, tr.y - tr.r * 2.2 + k * tr.r * 0.5); c.lineTo(tr.x - tr.r + k * 4, tr.y - tr.r * 0.6 + k * tr.r * 0.45); c.lineTo(tr.x + tr.r - k * 4, tr.y - tr.r * 0.6 + k * tr.r * 0.45); c.closePath(); c.fill(); } c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(tr.x - 6, tr.y - tr.r * 2.1, 12, 4); }
          // 林子裡的黑暗：只有燈塔的光和自己身邊看得到
          const a = beam(), w = wide();
          c.save(); c.beginPath(); c.rect(FOREST.x, FOREST.y, FOREST.w, FOREST.h); c.clip();
          c.beginPath(); c.rect(FOREST.x, FOREST.y, FOREST.w, FOREST.h); c.moveTo(me.x + 150, me.y); c.arc(me.x, me.y, 150, 0, Math.PI * 2, true);
          c.fillStyle = "rgba(6,10,22,.72)"; c.fill("evenodd"); c.restore();
          // 燈塔的光（蓋過黑暗）
          c.save(); c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(LH.x, LH.y, 10, LH.x, LH.y, 3400); g.addColorStop(0, "rgba(255,240,180,.55)"); g.addColorStop(1, "rgba(255,240,180,.05)");
          c.fillStyle = g; c.beginPath(); c.moveTo(LH.x, LH.y); c.arc(LH.x, LH.y, 3400, a - w, a + w); c.closePath(); c.fill(); c.restore();
          for (const e of exitsOf(api)) if (!e.random && !litP(e.x, e.y)) api.text("（暗）", e.x, e.y + 46, "#4a5a7a", 11, 700);
        },
      };
    });
  }

  // ======================================================================
  // 8. #LB00043 微波爐的內部（變體・錯亂；使用者 12/24 改：隨機出現一些神奇事件，在裡面生存）
  //    轉盤一直轉（人跟著轉）。每隔幾秒冒出一個神奇事件（先有預告，再發生），可能好幾個疊在一起：
  //      爆米花（地上的玉米粒鼓起來→爆開）、會跑的熱點、雞蛋爆炸（逃出圓圈）、叉子放電（直線的閃電）、
  //      膨脹（變慢）、時間倒轉（回到 6 秒前的位置）、轉盤失控（反轉、變快）、杯麵漲水（轉盤外圈變成滾水）、
  //      好東西：一碗熱湯（回血、金幣）
  //    撐到倒數結束「叮」＝被彈到隨機的出口，撐過的事件越多拿越多金幣；生命掉到只剩 1＝被烤焦，提早被彈出去、沒有獎勵
  //    每撐過一個事件，正規化進度 +4（js/transit.js 的 exploreScore 讀 tx.bonus）
  // ======================================================================
  {
    const W = 1500, H = 1500, C = { x: 750, y: 750 }, RAD = 620, TIME = 90, GAP = [5, 8];
    const NAME = { pop: "爆米花！", hot: "熱點在轉盤上亂跑", egg: "有一顆雞蛋越來越鼓……", fork: "叉子開始放電了！", grow: "一切都在膨脹：你變得好慢", rewind: "時間的指針抖了一下……", spin: "轉盤失控了！", soup: "杯麵的湯漲起來了：外圈是滾水", treat: "一碗熱湯出現在轉盤上" };
    const rndIn = (r) => { const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * r; return { x: C.x + Math.cos(a) * d, y: C.y + Math.sin(a) * d }; };
    const segDist = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1, k = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / L)); return Math.hypot(p.x - a.x - dx * k, p.y - a.y - dy * k); };
    def("LB00043", {
      w: W, h: H, bgm: "sounds/microwave-run.mp3",
      arrive: { x: 1080, y: 750 },
      exits: [{ to: "LB00042", label: "微波爐的門（美食研究所）", x: 1330, y: 750 }, { to: "MM22330", label: "排氣孔（飄出去的蒸氣長出了蘑菇）", x: 750, y: 170 }, { to: "CD02016", label: "底盤下的縫（童年黑市）", x: 750, y: 1330 }],
      randomSpots: [{ x: 170, y: 750, label: "轉盤邊緣的一道光" }],
    }, (api) => {
      const S = state(api, "mw"), me = api.me;
      if (!S.t0) { S.t0 = Date.now(); S.done = 0; api.save(); setTimeout(() => api.toast(`轉盤開始轉了。撐到「叮」（${TIME} 秒）——裡面會發生一些奇怪的事`), 900); }
      const tx = (api.trip.tx = api.trip.tx || {});
      let ev = [], next = 3, last = null, ang = 0, spinMul = 1, slow = 0, hurtCd = 0, over = false, hist = [];
      const ow = (frac, why) => {
        if (hurtCd > 0 || over) return; hurtCd = 0.5; hurt(api, frac, why);
        if (api.run.hp <= 1) { over = true; api.toast("被烤焦了……微波爐把你彈了出去"); const L = exitsOf(api); const e = L.find((x) => x.random) || L[0]; if (e) setTimeout(() => R.Transit.go(api.trip, api.run, e.to), 1200); }
      };
      function start(k) {
        const t = 0, e = { k, t };
        if (k === "pop") e.pts = Array.from({ length: 7 }, () => ({ ...rndIn(RAD - 60), at: 1.2 + Math.random() * 2.5 })), e.dur = 4.6;
        if (k === "hot") e.pts = Array.from({ length: 3 }, () => ({ ...rndIn(RAD - 120), a: Math.random() * 6.28 })), e.dur = 10;
        if (k === "egg") { const p = rndIn(RAD - 200); e.x = p.x; e.y = p.y; e.dur = 4.2; e.boom = 3.2; e.r = 300; }
        if (k === "fork") e.lines = Array.from({ length: 3 }, (_, i) => { const a = Math.random() * Math.PI; return { a: { x: C.x + Math.cos(a) * RAD, y: C.y + Math.sin(a) * RAD }, b: { x: C.x - Math.cos(a) * RAD, y: C.y - Math.sin(a) * RAD }, at: 1.4 + i * 1.6 }; }), e.dur = 6.4;
        if (k === "grow") e.dur = 8;
        if (k === "rewind") { e.dur = 6; e.from = { x: me.x, y: me.y }; }
        if (k === "spin") e.dur = 8;
        if (k === "soup") e.dur = 10;
        if (k === "treat") { const p = rndIn(RAD - 100); e.x = p.x; e.y = p.y; e.dur = 9; }
        ev.push(e); api.toast(NAME[k]);
      }
      return {
        blocked(x, y, h) { return Math.hypot(x - C.x, y - C.y) > RAD - h; },
        speedMul() { return slow > 0 ? 0.55 : 1; },
        update(dt) {
          const el = (Date.now() - S.t0) / 1000;
          norm(api, S.dinged ? 1 : Math.min(0.99, el / TIME), S.dinged ? "撐到「叮」了" : `在轉盤上撐到「叮」（還有 ${Math.max(0, Math.ceil(TIME - el))} 秒；被烤焦就不算）`);
          hurtCd -= dt; slow = 0; spinMul = 1;
          // 轉盤：人跟著轉
          ang += dt * 0.18 * spinMul;
          for (const e of ev) if (e.k === "spin") spinMul = -3.5;
          { const a = Math.atan2(me.y - C.y, me.x - C.x), d = Math.hypot(me.x - C.x, me.y - C.y), na = a + dt * 0.18 * spinMul, nx = C.x + Math.cos(na) * d, ny = C.y + Math.sin(na) * d; if (!api.blocked(nx, ny, me.half)) { me.x = nx; me.y = ny; } }
          hist.push({ t: el, x: me.x, y: me.y }); while (hist.length > 600) hist.shift();
          if (over || el >= TIME) {
            if (!over && !S.dinged) {
              S.dinged = 1; over = true; norm(api, 1, "撐到「叮」了"); api.sfx("sounds/microwave-done.mp3");
              const g = 20 + S.done * 8; api.run.gold += g; api.renderHud(); api.save();
              api.toast(`叮——！撐過了 ${S.done} 個事件，口袋裡多了 ${g} 金幣`);
              const L = exitsOf(api); const e = L.find((x) => x.random) || L[Math.floor(Math.random() * L.length)];
              if (e) setTimeout(() => R.Transit.go(api.trip, api.run, e.to), 1600);
            }
            return;
          }
          // 新的事件（快結束時更密）
          next -= dt;
          if (next <= 0 && el < TIME - 4) {
            const pool = ["pop", "hot", "egg", "fork", "grow", "rewind", "spin", "soup", "treat", "pop", "fork", "egg"].filter((k) => k !== last && !ev.some((e) => e.k === k));
            last = pool[Math.floor(Math.random() * pool.length)]; start(last);
            next = GAP[0] + Math.random() * (GAP[1] - GAP[0]) - Math.min(2.5, el / 40);
          }
          for (const e of ev) {
            e.t += dt;
            if (e.k === "pop") for (const p of e.pts) { if (!p.boom && e.t >= p.at) { p.boom = 1; if (Math.hypot(me.x - p.x, me.y - p.y) < 70) ow(0.06, "被爆開的爆米花打到了"); } }
            if (e.k === "hot") for (const p of e.pts) { p.a += (Math.random() - 0.5) * dt * 3; const nx = p.x + Math.cos(p.a) * 140 * dt, ny = p.y + Math.sin(p.a) * 140 * dt; if (Math.hypot(nx - C.x, ny - C.y) < RAD - 90) { p.x = nx; p.y = ny; } else p.a += Math.PI; if (e.t > 1 && Math.hypot(me.x - p.x, me.y - p.y) < 80) ow(0.03, "踩到熱點，好燙！"); }
            if (e.k === "egg" && !e.hit && e.t >= e.boom) { e.hit = 1; api.sfx("sounds/microwave-done.mp3"); if (Math.hypot(me.x - e.x, me.y - e.y) < e.r) ow(0.12, "雞蛋爆炸了！"); }
            if (e.k === "fork") for (const L of e.lines) { if (e.t >= L.at && e.t < L.at + 0.5 && segDist(me, L.a, L.b) < 32) ow(0.08, "被叉子的電打到了"); }
            if (e.k === "grow") slow = 1;
            if (e.k === "rewind" && !e.hit && e.t >= e.dur - 0.05) { e.hit = 1; me.x = e.from.x; me.y = e.from.y; me.target = null; api.toast("時間倒轉了——你回到了 6 秒前的位置"); }
            if (e.k === "soup" && e.t > 1.5 && Math.hypot(me.x - C.x, me.y - C.y) > RAD * 0.62) ow(0.03, "掉進滾燙的湯裡了！");
            if (e.k === "treat" && !e.hit && Math.hypot(me.x - e.x, me.y - e.y) < 50) { e.hit = 1; api.heal(Math.round(api.maxHp() * 0.25), "喝了一碗熱湯"); api.run.gold += 10; api.renderHud(); }
          }
          const gone = ev.filter((e) => e.t >= e.dur);
          if (gone.length) { S.done += gone.filter((e) => e.k !== "treat").length; tx.bonus = (tx.bonus || 0) + gone.filter((e) => e.k !== "treat").length * 4; api.save(); }
          ev = ev.filter((e) => e.t < e.dur);
        },
        drawFloor(t, x0, y0) {
          const c = api.ctx(), el = (Date.now() - S.t0) / 1000, soup = ev.find((e) => e.k === "soup");
          c.fillStyle = "#3a2010"; c.fillRect(x0, y0, 4000, 3000);
          const g = c.createRadialGradient(C.x, C.y, 50, C.x, C.y, RAD + 80); g.addColorStop(0, "#f8b048"); g.addColorStop(1, "#8a4a10"); c.fillStyle = g; c.fillRect(0, 0, W, H);
          c.save(); c.translate(C.x, C.y); c.rotate(ang);
          c.fillStyle = "rgba(240,240,250,.85)"; c.beginPath(); c.arc(0, 0, RAD, 0, Math.PI * 2); c.fill();
          c.strokeStyle = "rgba(120,120,140,.5)"; c.lineWidth = 3; for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 60); c.lineTo(0, RAD - 10); c.stroke(); }
          c.restore();
          // 杯麵的湯：外圈先冒泡預告，再變成滾水
          if (soup) { const k = Math.min(1, soup.t / 1.5); c.fillStyle = `rgba(210,120,40,${0.25 + 0.4 * k})`; c.beginPath(); c.arc(C.x, C.y, RAD, 0, Math.PI * 2); c.arc(C.x, C.y, RAD * 0.62, 0, Math.PI * 2, true); c.fill("evenodd");
            for (let i = 0; i < 24; i++) { const a = i * 0.26 + t / 900, r = RAD * (0.66 + 0.3 * ((i * 37) % 10) / 10); c.fillStyle = "rgba(255,230,180,.6)"; c.beginPath(); c.arc(C.x + Math.cos(a) * r, C.y + Math.sin(a) * r, 5 + 3 * Math.sin(t / 150 + i), 0, Math.PI * 2); c.fill(); } }
          for (let i = 0; i < 10; i++) { const k = ((t / 3000 + i / 10) % 1); c.fillStyle = `rgba(255,255,255,${0.25 * (1 - k)})`; c.beginPath(); c.arc(200 + i * 110, 1300 - k * 1200, 16 + k * 20, 0, Math.PI * 2); c.fill(); }      // 水氣
          for (const e of ev) {
            if (e.k === "pop") for (const p of e.pts) {
              if (!p.boom) { const k = e.t / p.at; c.strokeStyle = "rgba(220,60,40,.7)"; c.lineWidth = 2; c.setLineDash([6, 6]); c.beginPath(); c.arc(p.x, p.y, 70, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); c.fillStyle = "rgba(220,60,40,.15)"; c.beginPath(); c.arc(p.x, p.y, 70 * k, 0, Math.PI * 2); c.fill(); c.fillStyle = "#e8b82a"; c.beginPath(); c.ellipse(p.x, p.y, 8 + 6 * k, 10 + 6 * k, 0, 0, Math.PI * 2); c.fill(); }
              else { c.fillStyle = "#fff8e8"; for (let q = 0; q < 5; q++) { c.beginPath(); c.arc(p.x + Math.cos(q * 1.3) * 12, p.y + Math.sin(q * 1.3) * 10, 11, 0, Math.PI * 2); c.fill(); } }
            }
            if (e.k === "hot") for (const p of e.pts) { const gg = c.createRadialGradient(p.x, p.y, 4, p.x, p.y, 80); gg.addColorStop(0, `rgba(255,60,20,${e.t > 1 ? 0.75 : 0.3})`); gg.addColorStop(1, "rgba(255,60,20,0)"); c.fillStyle = gg; c.beginPath(); c.arc(p.x, p.y, 80, 0, Math.PI * 2); c.fill(); }
            if (e.k === "egg") {
              if (!e.hit) { const k = e.t / e.boom; c.strokeStyle = "rgba(220,60,40,.8)"; c.lineWidth = 3; c.setLineDash([10, 8]); c.beginPath(); c.arc(e.x, e.y, e.r, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); c.fillStyle = `rgba(220,60,40,${0.08 + 0.15 * k})`; c.beginPath(); c.arc(e.x, e.y, e.r, 0, Math.PI * 2); c.fill();
                const sw = 1 + k * 0.8 + Math.sin(t / (90 - k * 60)) * 0.06 * k; c.fillStyle = "#f8f0e0"; c.strokeStyle = "#c8b89a"; c.lineWidth = 2; c.beginPath(); c.ellipse(e.x, e.y, 18 * sw, 24 * sw, 0, 0, Math.PI * 2); c.fill(); c.stroke(); }
              else { const k = Math.min(1, (e.t - e.boom) / 0.6); c.fillStyle = `rgba(255,240,180,${0.7 * (1 - k)})`; c.beginPath(); c.arc(e.x, e.y, e.r * (0.3 + 0.7 * k), 0, Math.PI * 2); c.fill(); c.fillStyle = "#f8d84a"; c.beginPath(); c.arc(e.x, e.y, 22, 0, Math.PI * 2); c.fill(); }
            }
            if (e.k === "fork") for (const L of e.lines) {
              if (e.t < L.at && e.t > L.at - 1.4) { c.strokeStyle = "rgba(120,180,255,.55)"; c.lineWidth = 2; c.setLineDash([8, 10]); c.beginPath(); c.moveTo(L.a.x, L.a.y); c.lineTo(L.b.x, L.b.y); c.stroke(); c.setLineDash([]); }
              else if (e.t >= L.at && e.t < L.at + 0.5) { c.strokeStyle = "#e8f4ff"; c.lineWidth = 5; c.beginPath(); const n = 18; for (let q = 0; q <= n; q++) { const k = q / n, x = L.a.x + (L.b.x - L.a.x) * k + (q % n ? (Math.random() - 0.5) * 26 : 0), y = L.a.y + (L.b.y - L.a.y) * k + (q % n ? (Math.random() - 0.5) * 26 : 0); q ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.strokeStyle = "rgba(120,180,255,.5)"; c.lineWidth = 14; c.stroke(); }
              for (const P of [L.a, L.b]) { if (e.t < L.at + 0.5 && e.t > L.at - 1.4) { c.fillStyle = "#9aa0aa"; c.fillRect(P.x - 4, P.y - 22, 8, 44); } }
            }
            if (e.k === "treat" && !e.hit) { c.fillStyle = "#e8e0d0"; c.beginPath(); c.ellipse(e.x, e.y, 30, 14, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#d8902a"; c.beginPath(); c.ellipse(e.x, e.y - 3, 24, 9, 0, 0, Math.PI * 2); c.fill(); for (let q = 0; q < 3; q++) { const k = ((t / 900 + q / 3) % 1); c.strokeStyle = `rgba(255,255,255,${0.6 * (1 - k)})`; c.lineWidth = 2; c.beginPath(); c.moveTo(e.x - 10 + q * 10, e.y - 12 - k * 30); c.quadraticCurveTo(e.x - 4 + q * 10, e.y - 22 - k * 30, e.x - 10 + q * 10, e.y - 32 - k * 30); c.stroke(); } }
          }
          if (ev.some((e) => e.k === "rewind")) { const e = ev.find((x) => x.k === "rewind"); c.strokeStyle = "rgba(160,120,255,.7)"; c.lineWidth = 2; c.beginPath(); c.arc(e.from.x, e.from.y, 26 + Math.sin(t / 150) * 4, 0, Math.PI * 2); c.stroke(); }
          api.text(`${Math.max(0, Math.ceil(TIME - el))}`, C.x, C.y, "#3a2010", 40, 900);
        },
      };
    });
  }

  // ======================================================================
  // 10. #KT33235 巨人的掃除日（高風險・從入口跑到出口）：吸塵器從左邊推過來、越來越快；前方有吸力（躲在積木、書堆後面就不會被吸）
  //    被吸到：受傷、被拖回吸塵器前面；第二次被吸到＝被吸進集塵袋，從破洞掉出去（隨機的地方）
  //    牆角的老鼠洞（本來通往天際機場；天際機場還沒做好之前，先通往「暴風雪停的一晚」休息）
  // ======================================================================
  {
    const W = 3200, H = 1100;
    const BLOCKS = [{ x: 620, y: 200, w: 90, h: 260 }, { x: 980, y: 620, w: 90, h: 300 }, { x: 1420, y: 140, w: 90, h: 300 }, { x: 1860, y: 560, w: 90, h: 360 }, { x: 2300, y: 220, w: 90, h: 320 }, { x: 2700, y: 600, w: 90, h: 280 }];
    def("KT33235", {
      w: W, h: H, bgm: "sounds/lb-chase.mp3", noDelay: true,
      solids: BLOCKS,
      arrive: { x: 360, y: 550 },
      exits: [{ to: "SK00000", label: "牆角的老鼠洞", x: 3110, y: 550 }, { to: "SN00513", label: "牆角的老鼠洞", x: 3110, y: 550 }, { to: "HW01031", label: "垃圾桶裡的南瓜燈", x: 2560, y: 980 }],
    }, (api) => {
      const S = state(api, "vac"), me = api.me;
      if (S.x == null) { S.x = -500; S.caught = 0; api.save(); }      // 吸塵器從畫面外面開始，給一點起跑的時間
      const sheltered = () => BLOCKS.some((b) => b.x > S.x && b.x < me.x && me.y > b.y - 10 && me.y < b.y + b.h + 10);
      let hitCd = 0;
      return {
        update(dt) {
          S.far = Math.max(S.far || 0, me.x);
          norm(api, Math.min(1, (S.far - 360) / (W - 700 - 360)), S.far >= W - 700 ? "跑到房間的另一頭了" : "被吸塵器追上之前，跑到房間的另一頭");
          const sp = Math.min(240, 120 + Math.max(0, S.x) / 28);      // 使用者 12/6：動得快一點
          if (S.x < W - 160) S.x += sp * dt;
          const gap = me.x - S.x;
          if (gap < 320 && gap > 0 && !sheltered()) { const nx = me.x - 70 * dt; if (!api.blocked(nx, me.y, me.half)) me.x = nx; }
          hitCd -= dt;
          if (gap < 60 && hitCd <= 0) {
            hitCd = 1.5; S.caught++;
            if (S.caught >= 2) {
              const pool = R.Transit.randomPool("KT33235", ["KT33235"]);
              api.toast("被吸進了吸塵器——集塵袋破了一個洞，你從洞裡掉了出去……"); hurt(api, 0.15, "被吸塵器吸了進去");
              const to = pool[Math.floor(Math.random() * pool.length)]; if (to) setTimeout(() => R.Transit.go(api.trip, api.run, to), 1400);
            } else { hurt(api, 0.25, "被吸塵器吸到了！"); const nx = S.x + 320; if (!api.blocked(nx, me.y, me.half)) me.x = nx; me.target = null; }
            api.save();
          }
        },
        drawFloor(t, x0, y0) {
          const c = api.ctx();
          c.fillStyle = "#b88a5a"; c.fillRect(x0, y0, 5000, 3000);
          for (let y = 0; y < H; y += 90) { c.fillStyle = (y / 90) % 2 ? "#a87a4a" : "#b88a5a"; c.fillRect(0, y, W, 90); }
          BLOCKS.forEach((b, i) => { c.fillStyle = ["#d83a3a", "#3a6ad8", "#e8c83a", "#3aa85a", "#8a3ad8", "#e8803a"][i]; c.fillRect(b.x, b.y, b.w, b.h); c.fillStyle = "rgba(255,255,255,.3)"; for (let y = b.y + 10; y < b.y + b.h; y += 40) c.fillRect(b.x + 10, y, b.w - 20, 14); });
          c.fillStyle = "#2a1a0a"; c.beginPath(); c.ellipse(3150, 550, 40, 60, 0, 0, Math.PI * 2); c.fill();
          c.fillStyle = "#7a7a82"; c.fillRect(2520, 920, 80, 100); c.fillStyle = "#e8802a"; c.beginPath(); c.arc(2560, 960, 18, 0, Math.PI * 2); c.fill();
        },
        draw(t) {
          const c = api.ctx(), x = S.x;
          // 吸力的範圍＋吸塵器
          c.fillStyle = "rgba(180,200,220,.18)"; c.fillRect(x, 0, 320, H);
          for (let i = 0; i < 14; i++) { const k = ((t / 400 + i / 14) % 1), y = (i * 79) % H; c.strokeStyle = `rgba(255,255,255,${0.5 * (1 - k)})`; c.beginPath(); c.moveTo(x + 320 * (1 - k), y); c.lineTo(x + 320 * (1 - k) - 30, y); c.stroke(); }
          c.fillStyle = "#4a4a5a"; c.fillRect(x - 120, 40, 120, H - 80); c.fillStyle = "#e83a3a"; c.fillRect(x - 20, 40, 20, H - 80); c.fillStyle = "#2a2a32"; c.fillRect(x - 220, H / 2 - 80, 100, 160);
          api.text("轟——", x - 60, H / 2, "#fff", 20, 900);
        },
      };
    });
  }
  // ===== 出入口的樣子（使用者 12/4：不用傳送門，而是地圖上的門、某個物品搭起來的渠道；js/transit.js 的 drawObj）=====
  //   draws＝地圖自己已經畫了出口的東西（車門、稻草人、樓梯間、收件箱、攤位、路標）：只加腳下的光和名字
  const OBJ = {
    TR00089: { draws: true, random: "train" },
    PK01031: { draws: true, random: "door" },
    HW01032: { draws: true, random: "lift" },
    RT00318: { draws: true, random: "chute" },
    NM00001: { draws: true, random: "stall" },
    CI00002: { draws: true, random: "ring" },
    SN00513: { fixed: { SN00512: "sign", CI00001: "snowdoor", CO00756: "snowdoor", AQ00618: "snowdoor" }, random: "snowdoor" },
    LB00043: { fixed: { LB00042: "door", MM22330: "hole", CD02016: "hole" }, random: "glow" },
    KT33235: { draws: true },
  };
  for (const [id, o] of Object.entries(OBJ)) {
    const M = R.MAPS[id]; if (!M) continue;
    M.drawsExits = !!o.draws;
    for (const e of M.exits || []) if (o.fixed?.[e.to]) e.obj = o.fixed[e.to];
    for (const r of M.randomSpots || []) if (o.random) r.obj = o.random;
  }
  // 有難度的分支時空：正規化的說明（還沒開始時顯示的那一句）
  for (const [id, first] of Object.entries({ PK01031: "趕走偷吃麥子的烏鴉、去國民大會見南瓜國王", HW01032: "把舞池中央的派對主人嚇到滿意", RT00318: "撿起地上寄錯的信來讀", SN00513: "聽燈塔守說完故事、到酒吧暖和身子", LB00043: "在轉盤上撐到「叮」", KT33235: "被吸塵器追上之前，跑到房間的另一頭" })) if (R.MAPS[id]) Object.assign(R.MAPS[id], NORM(first));
})();
