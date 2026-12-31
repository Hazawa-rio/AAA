/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/yokai-lair.js": "20261231094032" });
// 日式妖怪的 Boss 時空共用的做法（使用者 12/29：Boss 時空的流程基本固定——啟動幾個簡單的裝置，走到 Boss 面前就開戰；不用門檻，難度就是門檻）
//   R.Yokai.Lair.make(代號, 設定) → 地圖（R.MAPS）＋玩法（R.WorldHooks）；照劍與魔法的 R.Isekai.Lair 改的
//   設定：name、text（js/data/yokai.js 裡文字的 key）、w／h、arrive、portal、randomLabel、bgm、
//         devices [{ id, x, y }]（點它＝一段文字＋按鈕啟動；全部啟動 → barrier 打開）、barrier { x, y, w, h }（還沒打開時擋路）、
//         boss { variant, kind, x, y, face, color }（裝置都啟動後，走到牠面前＝說一句話、開戰；打贏＝正規化＋loot）、
//         minions [{ kind, x, y }]、npcs、solids、drawFloor(ctx, now, MAP, q, api)、drawDevice(ctx, d, on, now)、drawOver(ctx, now, MAP, q, api)、loot
//   文字（Y.D[text]）：intro、devices { id: { name, act, text, face } }、allText、lockedText、warn、win、done、goal
//   使用者 12/29：前置作業不要每個都一樣——cfg.onDevice(d, L)（自己處理點裝置；回傳 true＝處理掉了）、cfg.update(now, L)（每一格畫面；危險、搬東西…）
//     L＝{ api, q, me, turnOn(id, quiet), allOn() }
(function () {
  const R = (window.RPG = window.RPG || {});
  const Y = R.Yokai;
  if (!Y) return;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);

  function make(id, cfg) {
    const W = cfg.w || 2400, H = cfg.h || 2000, T = () => Y.D[cfg.text] || {}, NEED = cfg.need || cfg.devices.length;      // need：至少要啟動幾個裝置（八岐大蛇：酒樽至少兩個，多擺的讓更多頭喝醉）
    R.MAPS = R.MAPS || {};
    const MAP = (R.MAPS[id] = {
      indoor: true, battleRoom: "ykField",
      bgm: cfg.bgm || "sounds/bgm-uy-takitsuki.mp3",
      w: W, h: H, devices: cfg.devices, barrier: cfg.barrier, boss: cfg.boss,
      walk: cfg.walk || [{ x: 120, y: 160, w: W - 240, h: H - 220 }],
      solids: cfg.solids || [],
      arrive: cfg.arrive, portal: cfg.portal, zone: { dy: 62, r: 46 }, shops: [], potions: [],
      randomSpots: [{ x: cfg.portal.x, y: cfg.portal.y, label: cfg.randomLabel || "出口" }],
      enemyWander: 110, enemySpeed: 52,
      enemies: (cfg.minions || []).map((m, i) => ({ id: "m" + i, kind: m.kind, x: m.x, y: m.y })),
      npcs: (cfg.npcs || []).map((n) => ({ ...n })),
      normalizeProgress: (trip) => { const q = trip?.qdata?.[id] || {}; return q.won ? 1 : Math.min(0.9, Math.min(NEED, Object.keys(q.on || {}).length) / (NEED + 1)); },
      normalized: (trip) => !!trip?.qdata?.[id]?.won,
      normalizeText: (trip) => { const q = trip?.qdata?.[id] || {}; return q.won ? T().done || "打倒了" : `${T().goal || ""}（${Object.keys(q.on || {}).length} / ${NEED < cfg.devices.length ? `至少 ${NEED}，最多 ${cfg.devices.length}` : cfg.devices.length}）`; },
    });
    R.WorldHooks = R.WorldHooks || {};
    R.WorldHooks[id] = function (api) {
      const { me, run, trip, save, esc } = api, ctx = api.ctx();
      const q = (trip.qdata[id] = trip.qdata[id] || { won: false, on: {}, lastAt: 0, seen: false });
      q.on = q.on || {};
      const D = T(), B = cfg.boss, bossWho = { name: R.CONFIG?.enemies?.[B.kind]?.name || cfg.name, face: B.face || "鬼", color: B.color || "#8a2a2a" };
      const allOn = () => cfg.devices.filter((d) => q.on[d.id]).length >= NEED;
      const LB = run.lastBattle;
      if (LB && LB.room === "ykField" && LB.variant === B.variant && LB.at > (q.lastAt || 0)) {
        q.lastAt = LB.at;
        if (LB.result === "win" && !q.won) {
          q.won = true;
          let loot = "";
          if (cfg.loot && R.Items?.LIST?.[cfg.loot]) { const g = R.Items.give(api.CH.id, cfg.loot); loot = "<br><br>" + esc(g.ok ? (g.stashed ? g.text : `得到寶物：${R.Items.LIST[cfg.loot].name}`) : g.text); }
          setTimeout(() => api.dlg(cfg.name, bossWho, esc(D.win || "") + loot, "", "", true), 700);
        }
        save();
      }
      let warned = false;
      const L = { api, q, me, turnOn: (i, quiet) => turnOn(i, quiet), allOn: () => allOn(), D };
      function device(d) {
        const t = D.devices?.[d.id] || {};
        if (q.on[d.id]) return api.toast(`${t.name || "這裡"}已經處理過了`);
        if (q.won) return api.toast(D.done || "");
        if (cfg.onDevice?.(d, L)) return;
        api.dlg(t.name || "", { name: t.name || "", face: t.face || "!", color: "#8a6a3a" }, esc(t.hint || "要動手嗎？"), `<button type="button" class="primary" data-act="ylOn" data-id="${d.id}">${esc(t.act || "啟動")}</button><button type="button" class="ghost" data-close>先不要</button>`, "", true);
      }
      function turnOn(idd, quiet) {
        const d = cfg.devices.find((x) => x.id === idd), t = D.devices?.[idd] || {};
        if (!d || q.on[idd]) return;
        q.on[idd] = true; save(); api.sfx?.("sounds/guan-chime.mp3"); api.resetPaths?.();
        const all = allOn(), n = Object.keys(q.on).length;
        if (quiet) { api.toast(`${t.text || t.name || ""}${all && n === NEED ? "——" + (D.allText || "") : `（${n} / ${cfg.devices.length}）`}`); return; }
        api.dlg(t.name || "", { name: t.name || "", face: t.face || "!", color: "#8a6a3a" }, esc(t.text || "") + (all && n === NEED ? "<br><br>" + esc(D.allText || "") : `<br><br>（${n} / ${cfg.devices.length}${NEED < cfg.devices.length ? `；至少 ${NEED}` : ""}）`), "", "", true);
      }
      function challenge() {
        if (q.won) return api.toast(D.done || "");
        if (!allOn()) return api.toast(D.lockedText || "還不能過去");
        api.dlg(bossWho.name, bossWho, esc(D.warn || ""), `<button type="button" class="primary" data-act="ylFight">開戰</button><button type="button" class="ghost" data-close>先準備一下</button>`, "", true);
      }
      function drawFloor(now, x0, y0) { cfg.drawFloor?.(ctx, now, MAP, q, api, x0, y0); }
      function draw(now) {
        for (const d of cfg.devices) { cfg.drawDevice?.(ctx, d, !!q.on[d.id], now); if (!q.on[d.id] && dist(me.x, me.y, d.x, d.y) < 240) api.text(D.devices?.[d.id]?.name || "", d.x, d.y - 70, "#fff4d8", 12, 900); }
        if (!q.won) {
          const k = B.kind, r = R.CONFIG.enemies[k]?.r || 40;
          ctx.save(); if (!allOn()) ctx.globalAlpha = 0.45;
          R.EnemyArt[k]?.(ctx, { r, alive: true, state: {}, def: R.CONFIG.enemies[k] || {} }, { x: B.x, y: B.y }, now);
          ctx.restore();
          api.text(bossWho.name, B.x, B.y - r * 2.2, "#fff4e8", 15, 900);
          if (allOn() && dist(me.x, me.y, B.x, B.y) < 280) api.text(`走到${cfg.pron || "她"}面前 ▲`, B.x, B.y + r * 1.6, "#ffd890", 13, 900);
        }
        cfg.drawOver?.(ctx, now, MAP, q, api);
        const N = winNpc();
        if (N) { Y.person(ctx, N.x, N.y, N.kind || "kimono", N.color, N.face, 26, now); api.text(N.name, N.x, N.y - 52, "#fff4e8", 13, 900); }
      }
      // 打贏之後才出現的 NPC（例如斐伊川的物哀響）：cfg.winNpc { x, y, kind, textKey }，名字、台詞在 Y.D[text][textKey]
      function winNpc() { const W0 = cfg.winNpc; if (!W0 || !q.won) return null; return Object.assign({}, W0, D[W0.textKey] || {}); }
      function talkWin() { const N = winNpc(); api.dlg(N.name, { name: N.name, face: N.face, color: N.color }, (N.lines || []).map(esc).join("<br>")); }
      function drawEnemy(e, now, red) {
        const lead = Y.D.groups[e.kind]?.list?.[0]?.[0]; if (!lead || !R.EnemyArt[lead]) return false;
        R.EnemyArt[lead](ctx, { r: 24, alive: true, state: {}, def: R.CONFIG.enemies[lead] || {} }, { x: e.x, y: e.y }, now);
        if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 32, 0, Math.PI * 2); ctx.stroke(); }
        return true;
      }
      if (!q.seen && D.intro) { q.seen = true; save(); setTimeout(() => api.dlg(cfg.name, cfg.introWho || bossWho, esc(D.intro)), 900); }
      return {
        drawFloor, draw, drawEnemy,
        drawTop(now) { cfg.drawTop?.(ctx, now, MAP, q, api, L); },
        blocked(x, y, h) { const b = cfg.barrier; return !!b && !allOn() && x + h > b.x && x - h < b.x + b.w && y + h > b.y && y - h < b.y + b.h; },
        update(dt, now) {
          if (!q.won && !api.isBusy()) cfg.update?.(now ?? performance.now(), L);
          if (q.won || !allOn() || warned || api.isBusy()) return;
          if (dist(me.x, me.y, B.x, B.y) < (cfg.reach || 130)) { warned = true; challenge(); }
        },
        click(p) {
          const N = winNpc(); if (N && dist(p.x, p.y, N.x, N.y) < 60) { api.goTo({ x: N.x, y: N.y + 50 }, { type: "hook", reach: 30, fn: talkWin }); return true; }
          if (cfg.click?.(p, L)) return true;
          for (const d of cfg.devices) if (dist(p.x, p.y, d.x, d.y - 30) < 70) { api.goTo({ x: d.x, y: d.y + 50 }, { type: "hook", reach: 30, fn: () => device(d) }); return true; }
          if (dist(p.x, p.y, B.x, B.y) < 90) { if (!allOn()) { api.toast(D.lockedText || "還不能過去"); return true; } api.goTo({ x: B.x, y: B.y + 110 }, { type: "hook", reach: 40, fn: challenge }); return true; }
          return false;
        },
        act(a, b) {
          if (a === "ylOn") { turnOn(b.dataset.id); return true; }
          if (a === "ylFight") { api.closePanel?.(); setTimeout(() => api.ambushBattle(B.variant), 200); return true; }
          return false;
        },
        mini(dot) { const N = winNpc(); if (N) dot(N.x, N.y, 4, "#8ad0ff"); for (const d of cfg.devices) dot(d.x, d.y, 4, q.on[d.id] ? "#6a6a6a" : "#ffd890"); dot(B.x, B.y, 6, q.won ? "#8a8a8a" : "#e8402a"); },
      };
    };
    return MAP;
  }
  Y.Lair = { make };

  // ===== #RS01100 羅生門之鬼（A；使用者 12/29：茨木童子用女性形象）=====
  //   南邊：朱雀大路的長屋、渡邊綱的屋敷（後院有封著鬼手臂的箱子，三根封印柱各貼一道札）
  //   北邊：羅城門（城牆擋住，門洞＝barrier）；三道札都撕掉 → 門打開，茨木童子站在門後的廣場
  {
    const W = 2400, H = 2000, WALL = 640;
    const box = { x: 560, y: 1460 };
    const houses = [{ x: 1500, y: 1050, w: 260, h: 160, noren: "#2a3a5a", mark: "宿" }, { x: 1850, y: 1300, w: 260, h: 160, noren: "#5a3a2a", mark: "米" }, { x: 1500, y: 1600, w: 240, h: 150, noren: "#3a5a3a", mark: "茶" }];
    const mansion = { x: 300, y: 1050, w: 520, h: 220 };
    make("RS01100", {
      name: "羅生門之鬼", text: "rashomon", w: W, h: H,
      arrive: { x: 1200, y: 1860 }, portal: { x: 2100, y: 1850 }, randomLabel: "雨中的小巷",
      devices: [{ id: "s1", x: box.x - 170, y: box.y + 20 }, { id: "s2", x: box.x + 170, y: box.y + 20 }, { id: "s3", x: box.x, y: box.y + 190 }],
      barrier: { x: 1140, y: WALL - 20, w: 120, h: 70 },
      boss: { variant: "rsIbaraki", kind: "ykIbaraki", x: 1200, y: 380, face: "茨", color: "#c8302a" },
      reach: 140,
      loot: "ykIbarakiClaw",
      solids: [{ x: 120, y: WALL - 20, w: 1020, h: 60 }, { x: 1260, y: WALL - 20, w: W - 1380, h: 60 }, { x: mansion.x, y: mansion.y + 24, w: mansion.w, h: mansion.h - 36 }, ...houses.map((b) => ({ x: b.x, y: b.y + 24, w: b.w, h: b.h - 36 })), { x: box.x - 40, y: box.y - 30, w: 80, h: 50 }],
      minions: [{ kind: "rsRainOni", x: 1400, y: 900 }, { kind: "rsWisps", x: 900, y: 800 }, { kind: "rsRainOni", x: 2000, y: 1650 }, { kind: "rsWisps", x: 1000, y: 1700 }],
      npcs: [{ id: "servant", name: "渡邊家的老家丁", x: 900, y: 1300, color: "#4a4a5a", face: "丁", kind: "kimono", lines: ["綱大人砍下那隻手臂以後，那個女人每到下雨就來。", "後院那三根柱子上的札，是陰陽師貼的。撕掉的話……你自己小心。", "她不是來報仇的。她只是想要回自己的手。"] }],
      introWho: { name: "雨夜", face: "雨", color: "#5a6a8a" },
      drawFloor(c, now, MAP, q, api, x0, y0) {
        c.fillStyle = "#101420"; c.fillRect(x0 - 100, y0 - 100, 1480, 920);
        Y.ground(c, "stone", 120, 160, W - 240, H - 220, now); c.fillStyle = "rgba(20,30,60,.4)"; c.fillRect(120, 160, W - 240, H - 220);
        Y.ground(c, "dirt", 1110, WALL + 40, 180, H - WALL - 100, now);      // 朱雀大路
        c.fillStyle = "rgba(120,150,200,.16)"; for (let k = 0; k < 30; k++) { const hh = Y.hash(k, 121); c.beginPath(); c.ellipse(140 + (hh % (W - 280)), 200 + ((hh >> 9) % (H - 260)), 50, 14, 0, 0, Math.PI * 2); c.fill(); }      // 積水
        // 城牆＋羅城門
        c.fillStyle = "#3a3034"; c.fillRect(120, WALL - 20, W - 240, 60); c.fillStyle = "#2a2226"; c.fillRect(120, WALL - 30, W - 240, 12);
        Y.rashomonGate(c, 1200, WALL + 40, 0.9, Object.keys(q.on).length >= 3, now);
        // 渡邊綱的屋敷、後院的箱子
        Y.machiya(c, mansion.x, mansion.y, mansion.w, mansion.h, now, { noren: "#1a1a2a", mark: "渡", lit: true, roof: "#2a2a34" });
        c.fillStyle = "rgba(160,150,120,.25)"; c.fillRect(box.x - 260, box.y - 120, 520, 360);      // 後院的白砂
        const open = Object.keys(q.on).length >= 3;
        c.fillStyle = "#4a3426"; c.fillRect(box.x - 40, box.y - 30, 80, 50); c.fillStyle = "#3a2618"; if (!open) c.fillRect(box.x - 44, box.y - 40, 88, 14); else { c.save(); c.translate(box.x - 44, box.y - 40); c.rotate(-0.6); c.fillRect(0, 0, 88, 14); c.restore(); }
        c.strokeStyle = "#e8e0c8"; c.lineWidth = 3; for (const d of MAP.devices) { c.beginPath(); c.moveTo(box.x, box.y - 10); c.lineTo(d.x, d.y - 50); c.stroke(); }      // 注連繩
        for (const h of houses) Y.machiya(c, h.x, h.y, h.w, h.h, now, { noren: h.noren, mark: h.mark, lit: false, roof: "#2a2a34" });
        for (const [x, y] of [[1080, 900], [1320, 1200], [1080, 1500], [1320, 1750]]) Y.lantern(c, x, y, true, now, 0.6, "");
      },
      drawDevice(c, d, on, now) {      // 封印柱：貼著札的木柱（撕掉＝札掉在地上）
        c.fillStyle = "#5a3a1e"; c.fillRect(d.x - 7, d.y - 70, 14, 70); c.fillStyle = "#3a2214"; c.fillRect(d.x - 10, d.y - 76, 20, 8);
        if (!on) { c.fillStyle = "#f4ecd0"; c.fillRect(d.x - 9, d.y - 62, 18, 36); c.fillStyle = "#c8302a"; c.font = "900 11px 'Noto Serif TC', serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("封", d.x, d.y - 44); c.fillStyle = `rgba(255,220,140,${0.15 + 0.1 * Math.sin(now / 400)})`; c.beginPath(); c.arc(d.x, d.y - 44, 26, 0, Math.PI * 2); c.fill(); }
        else { c.save(); c.translate(d.x + 16, d.y + 4); c.rotate(1.2); c.fillStyle = "rgba(244,236,208,.7)"; c.fillRect(-9, -18, 18, 36); c.restore(); }
      },
      drawTop(c, now, MAP, q, api) { Y.rain(c, api.me.x - 1300, api.me.y - 800, 2600, 1600, now, 220, q.won ? 0.12 : 0.4); },
    });
  }

  // 共用：一道牆＋中間一個門洞（barrier），裝置都啟動才打開
  const wall = (W, y, gx = 1140, gw = 120) => [{ x: 120, y: y - 20, w: gx - 120, h: 60 }, { x: gx + gw, y: y - 20, w: W - 120 - gx - gw, h: 60 }];

  // ===== #GO09901 豪飲後的妖王（S；使用者 12/29：酒吞二戰，在大江山贏過酒吞童子之後才有）=====
  //   鬼之館的地下酒窖：南邊是酒窖的走道、三口供酒的大酒甕（打破＝裝置）；北邊是酒窖深處，妖王坐在裡面
  {
    const W = 2400, H = 2000, WALL = 700;
    const jars = [{ id: "j1", x: 1900, y: 1250 }, { id: "j2", x: 500, y: 1250 }, { id: "j3", x: 1200, y: 960 }];
    const well = { x: 760, y: 1700 }; let spillAt = 0;      // 時間戳不存進存檔（重新整理後 performance.now 會歸零）
    make("GO09901", {
      name: "豪飲後的妖王", text: "goShuten", w: W, h: H, bgm: "sounds/bgm-yokai-boss.mp3",
      arrive: { x: 1200, y: 1860 }, portal: { x: 2100, y: 1850 }, randomLabel: "酒窖的後門",
      devices: jars, barrier: { x: 1140, y: WALL - 20, w: 120, h: 70 },
      boss: { variant: "goShuten", kind: "ykShutenKing", x: 1200, y: 400, face: "酒", color: "#c8302a" }, pron: "他", reach: 150,
      loot: "ykShutenCup",
      solids: [...wall(W, WALL), ...jars.map((j) => ({ x: j.x - 70, y: j.y - 120, w: 140, h: 110 })), { x: 300, y: 1550, w: 300, h: 90 }, { x: 1800, y: 1550, w: 300, h: 90 }, { x: well.x - 46, y: well.y - 40, w: 92, h: 60 }],
      minions: [{ kind: "goOni", x: 800, y: 1300 }, { kind: "goOni", x: 1600, y: 1100 }, { kind: "goOni", x: 1250, y: 1250 }],
      // 使用者 12/29（前置作業不要重複）：酒甕打不破——從南邊的井打水，提著水桶避開醉鬼，倒進三口大酒甕把酒兌淡；被醉鬼撞到水就灑了
      onDevice(d, L) {
        if (L.q.bucket) { L.q.bucket = false; L.turnOn(d.id); return true; }
        const t = L.D.devices?.[d.id] || {};
        L.api.dlg(t.name || "", { name: t.name || "", face: "甕", color: "#8a6a3a" }, esc(t.hint || "") + "<br><br>" + esc(L.D.needWater || ""), "", "", true);
        return true;
      },
      click(p, L) {
        if (Math.hypot(p.x - well.x, p.y - well.y) > 70) return false;
        L.api.goTo({ x: well.x, y: well.y + 70 }, { type: "hook", reach: 40, fn: () => { if (L.q.bucket) return L.api.toast("水桶已經是滿的"); L.q.bucket = true; L.api.save(); L.api.sfx?.("sounds/slime-slam.mp3"); L.api.toast(L.D.gotWater || "打了一桶水"); } });
        return true;
      },
      update(now, L) {
        if (!L.q.bucket || spillAt > now - 1500) return;
        const e = (L.api.enemies || []).find((x) => !x.dead && Math.hypot(x.x - L.me.x, x.y - L.me.y) < 150);
        if (!e) return;
        L.q.bucket = false; spillAt = now; L.api.save(); L.api.sfx?.("sounds/slime-slam.mp3"); L.api.toast(L.D.spilled || "水灑了");
      },
      drawTop(c, now, MAP, q, api) {
        if (!q.bucket) return; const x = api.me.x + 22, y = api.me.y - 34 + Math.sin(now / 160) * 2;
        c.fillStyle = "#8a6a3a"; c.beginPath(); c.moveTo(x - 12, y - 10); c.lineTo(x + 12, y - 10); c.lineTo(x + 9, y + 10); c.lineTo(x - 9, y + 10); c.closePath(); c.fill(); c.strokeStyle = "#3a2410"; c.lineWidth = 2; c.stroke();
        c.fillStyle = "#6ab8e8"; c.beginPath(); c.ellipse(x, y - 10, 11, 3.5, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#3a2410"; c.beginPath(); c.arc(x, y - 12, 12, Math.PI, 0); c.stroke();
      },
      npcs: [{ id: "imp", name: "看門的小鬼", x: 1000, y: 1700, color: "#c8402a", face: "小", kind: "kimono", lines: ["老、老大在裡面……已經喝了七天七夜了。", "三口大甕的管子一路通到他嘴邊，甕不破，他就不會停。", "你、你要進去的話……地上的酒盅記得踢翻，別讓老大喝到！"] }],
      introWho: { name: "鬼之館的酒窖", face: "窖", color: "#5a2a1a" },
      drawFloor(c, now, MAP, q) {
        c.fillStyle = "#140c08"; c.fillRect(0, 0, W, H);
        Y.ground(c, "wood", 120, 160, W - 240, H - 220, now); c.fillStyle = "rgba(40,10,0,.45)"; c.fillRect(120, 160, W - 240, H - 220);
        c.fillStyle = "rgba(200,40,30,.10)"; for (let k = 0; k < 26; k++) { const hh = Y.hash(k, 77); c.beginPath(); c.ellipse(160 + (hh % (W - 320)), 200 + ((hh >> 9) % (H - 260)), 60, 18, 0, 0, Math.PI * 2); c.fill(); }      // 灑出來的酒
        c.fillStyle = "#2a1a12"; c.fillRect(120, WALL - 20, W - 240, 60); c.fillStyle = "#1a0e08"; c.fillRect(120, WALL - 30, W - 240, 12);
        const open = Object.keys(q.on).length >= 3;
        c.fillStyle = open ? "#3a2a1a" : "#5a3a1e"; c.fillRect(1140, WALL - 20, 120, 60); if (!open) { c.strokeStyle = "#8a6a3a"; c.lineWidth = 4; for (const dx of [20, 60, 100]) { c.beginPath(); c.moveTo(1140 + dx, WALL - 20); c.lineTo(1140 + dx, WALL + 40); c.stroke(); } }
        for (const j of jars) if (!q.on[j.id]) { c.strokeStyle = "#6a4a2a"; c.lineWidth = 8; c.beginPath(); c.moveTo(j.x, j.y - 110); c.quadraticCurveTo((j.x + 1200) / 2, WALL + 120, 1200, WALL + 20); c.stroke(); }      // 通往深處的竹管
        for (let k = 0; k < 8; k++) { const x = 220 + k * 270; c.fillStyle = "#4a2e1a"; c.beginPath(); c.ellipse(x, 230, 60, 70, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#c8302a"; c.fillRect(x - 30, 210, 60, 30); c.fillStyle = "#f4ecd0"; c.font = "900 18px 'Noto Serif TC', serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("酒", x, 226); }      // 深處的酒樽
        for (const [x, y] of [[300, 1550], [1800, 1550]]) { for (let k = 0; k < 3; k++) { c.fillStyle = "#5a3a22"; c.beginPath(); c.ellipse(x + 50 + k * 100, y + 40, 46, 52, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#2a1a0e"; c.lineWidth = 3; c.stroke(); } }
        for (const [x, y] of [[900, 900], [1500, 900], [900, 1450], [1500, 1450]]) Y.lantern(c, x, y, true, now, 0.6, "酒");
        // 南邊的井（點它打水）
        c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.ellipse(well.x, well.y + 18, 54, 16, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = "#7a7a80"; c.beginPath(); c.ellipse(well.x, well.y, 46, 26, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#3a3a40"; c.lineWidth = 4; c.stroke();
        c.fillStyle = "#1a3a5a"; c.beginPath(); c.ellipse(well.x, well.y - 2, 32, 16, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = "#5a3a1e"; c.fillRect(well.x - 50, well.y - 70, 8, 70); c.fillRect(well.x + 42, well.y - 70, 8, 70); c.fillRect(well.x - 54, well.y - 78, 108, 10);
        c.fillStyle = "#f4ecd8"; c.font = "900 14px 'Noto Sans TC', sans-serif"; c.textAlign = "center"; c.fillText("井", well.x, well.y - 86);
      },
      drawDevice(c, d, on, now) {      // 大酒甕（兌了水＝甕口泛著淡淡的水光）
        if (!on) { c.fillStyle = "#6a4426"; c.beginPath(); c.ellipse(d.x, d.y - 60, 64, 72, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#2a1a0e"; c.lineWidth = 4; c.stroke(); c.fillStyle = "#3a2414"; c.fillRect(d.x - 44, d.y - 134, 88, 16); c.fillStyle = "#f4ecd0"; c.fillRect(d.x - 22, d.y - 84, 44, 44); c.fillStyle = "#c8302a"; c.font = "900 22px 'Noto Serif TC', serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("酒", d.x, d.y - 62); }
        else { c.fillStyle = "#6a5a4a"; c.beginPath(); c.ellipse(d.x, d.y - 60, 64, 72, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#2a1a0e"; c.lineWidth = 4; c.stroke(); c.fillStyle = `rgba(120,190,240,${0.55 + 0.15 * Math.sin(now / 300)})`; c.beginPath(); c.ellipse(d.x, d.y - 126, 42, 10, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#f4ecd0"; c.fillRect(d.x - 22, d.y - 84, 44, 44); c.fillStyle = "#3a6a9a"; c.font = "900 22px 'Noto Serif TC', serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("水", d.x, d.y - 62); }
      },
    });
  }

  // ===== #SU07700 鈴鹿山上的惡鬼（S）=====
  //   暴風雨的山路：三座供奉鈴鹿御前的小祠（祈求＝裝置）；山頂被雷雲和落石封住，大嶽丸和三把刀在上面
  {
    const W = 2400, H = 2000, WALL = 660;
    const sky = { next: 0, warn: null, flash: null };      // 落雷（不存檔）
    const shrines = [{ id: "p1", x: 600, y: 1500 }, { id: "p2", x: 1850, y: 1250 }, { id: "p3", x: 800, y: 950 }];
    const trees = []; for (let k = 0; k < 34; k++) { const hh = Y.hash(k, 313), x = 180 + (hh % (W - 360)), y = WALL + 120 + ((hh >> 8) % (H - WALL - 260)); if (Math.abs(x - 1200) > 160 && shrines.every((s) => Math.hypot(s.x - x, s.y - y) > 160) && Math.hypot(x - 1200, y - 1860) > 200 && Math.hypot(x - 2100, y - 1850) > 160) trees.push({ x, y }); }
    make("SU07700", {
      name: "鈴鹿山上的惡鬼", text: "suzuka", w: W, h: H, bgm: "sounds/bgm-yokai-boss.mp3",
      arrive: { x: 1200, y: 1860 }, portal: { x: 2100, y: 1850 }, randomLabel: "下山的岔路",
      devices: shrines, barrier: { x: 1140, y: WALL - 20, w: 120, h: 70 },
      // 使用者 12/29（前置作業不要重複）：雷雨登山——落雷會一直往你身上劈（先出現預告的圈），被劈中＝受傷、被沖回最近一座祈求過的小祠（沒有就回山腳）；三座都祈求完，雷就停了
      update(now, L) {
        const S = sky, me = L.me; if (!S.next) S.next = now + 2400;
        if (L.allOn()) { S.warn = null; return; }
        const safe = me.y > 1760 || shrines.some((s) => L.q.on[s.id] && Math.hypot(me.x - s.x, me.y - s.y) < 130);      // 山腳、祈求過的小祠旁邊不會被劈
        if (!S.warn && now > S.next && !safe) { S.warn = { x: me.x + (Math.random() - 0.5) * 60, y: me.y + (Math.random() - 0.5) * 60, at: now, hit: now + 1150 }; L.api.sfx?.("sounds/boss-laser.mp3"); }
        if (S.warn && now >= S.warn.hit) {
          const w = S.warn; S.warn = null; S.flash = { x: w.x, y: w.y, at: now }; S.next = now + 2000 + Math.random() * 1400;
          L.api.sfx?.("sounds/slime-slam.mp3");
          if (Math.hypot(me.x - w.x, me.y - w.y) < 72) {
            const run = L.api.run, dmg = Math.max(1, Math.round(L.api.maxHp() * 0.08));
            run.hp = Math.max(1, run.hp - dmg);
            const ck = shrines.filter((s) => L.q.on[s.id]).sort((a, b) => Math.hypot(me.x - a.x, me.y - a.y) - Math.hypot(me.x - b.x, me.y - b.y))[0] || { x: 1200, y: 1820 };
            me.x = ck.x; me.y = ck.y + 70; me.target = null; me.then = null; L.api.resetPaths?.();
            L.api.save(); L.api.renderHud?.(); L.api.toast(`被落雷劈中！生命 −${dmg}，被沖回${ck.id ? "小祠" : "山腳"}`);
          }
        }
      },
      boss: { variant: "suOtakemaru", kind: "ykOtakemaru", x: 1200, y: 380, face: "嶽", color: "#3a4a6a" }, pron: "他", reach: 150,
      loot: "ykKenmyoGuard",
      solids: [...wall(W, WALL), ...trees.map((t) => ({ x: t.x - 16, y: t.y - 10, w: 32, h: 20 }))],
      minions: [{ kind: "suOni", x: 1500, y: 1500 }, { kind: "suOni", x: 1000, y: 1250 }, { kind: "suOni", x: 1600, y: 950 }],
      npcs: [{ id: "trav", name: "躲雨的旅人", x: 1450, y: 1800, color: "#5a6a4a", face: "旅", kind: "kimono", lines: ["這雷雨，是山上那個鬼搞出來的。", "三把會自己飛的刀……刀在，誰都碰不到他。", "以前有個叫鈴鹿御前的女人治過他。山路上那三座小祠，就是供她的。"] }],
      introWho: { name: "鈴鹿山", face: "山", color: "#3a4a6a" },
      drawFloor(c, now, MAP, q) {
        c.fillStyle = "#14161e"; c.fillRect(0, 0, W, H);
        Y.ground(c, "dirt", 120, 160, W - 240, H - 220, now); c.fillStyle = "rgba(20,26,50,.5)"; c.fillRect(120, 160, W - 240, H - 220);
        Y.ground(c, "steps", 1120, WALL + 40, 160, H - WALL - 100, now);      // 山路的石階
        c.fillStyle = "#3a3a44"; for (let k = 0; k < 16; k++) { const hh = Y.hash(k, 919); c.beginPath(); c.ellipse(160 + (hh % (W - 320)), 200 + ((hh >> 8) % (WALL - 260)), 70, 30, 0, 0, Math.PI * 2); c.fill(); }      // 山頂的岩石
        const open = Object.keys(q.on).length >= 3;
        c.fillStyle = "#4a4a54"; c.fillRect(120, WALL - 20, W - 240, 60); for (let k = 0; k < 40; k++) { c.fillStyle = k % 2 ? "#5a5a64" : "#3a3a44"; c.beginPath(); c.arc(140 + k * 54, WALL + 10, 30, 0, Math.PI * 2); c.fill(); }      // 落石
        if (open) { c.fillStyle = "#2a2a34"; c.fillRect(1140, WALL - 30, 120, 80); c.fillStyle = "#3a3a44"; c.fillRect(1120, WALL + 60, 40, 30); c.fillRect(1250, WALL + 50, 36, 34); }
        for (const t of trees) Y.cedar(c, t.x, t.y, 1.2);
      },
      drawDevice(c, d, on, now) {      // 小祠（祈求過＝鏡子亮起來）
        Y.shadow(c, d.x, d.y + 2, 46); c.fillStyle = "#5a3a22"; c.fillRect(d.x - 34, d.y - 50, 68, 50); c.fillStyle = "#2a2a34"; c.beginPath(); c.moveTo(d.x - 50, d.y - 48); c.lineTo(d.x, d.y - 86); c.lineTo(d.x + 50, d.y - 48); c.fill();
        c.fillStyle = on ? `rgba(255,250,220,${0.75 + 0.2 * Math.sin(now / 300)})` : "#8a9aaa"; c.beginPath(); c.arc(d.x, d.y - 28, 14, 0, Math.PI * 2); c.fill();
        if (on) { c.fillStyle = "rgba(255,240,200,.18)"; c.beginPath(); c.arc(d.x, d.y - 28, 60, 0, Math.PI * 2); c.fill(); }
        c.strokeStyle = "#e8e0c8"; c.lineWidth = 2; c.beginPath(); c.moveTo(d.x - 36, d.y - 48); c.quadraticCurveTo(d.x, d.y - 38, d.x + 36, d.y - 48); c.stroke();
      },
      drawTop(c, now, MAP, q, api) {
        Y.rain(c, api.me.x - 1300, api.me.y - 800, 2600, 1600, now, 240, q.won ? 0.1 : 0.45);
        const S = sky;
        if (S?.warn) { const k = Math.min(1, (now - S.warn.at) / (S.warn.hit - S.warn.at)); c.save(); c.strokeStyle = `rgba(255,240,120,${0.5 + 0.5 * k})`; c.lineWidth = 3; c.setLineDash([10, 8]); c.beginPath(); c.arc(S.warn.x, S.warn.y, 72, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); c.fillStyle = `rgba(255,240,120,${0.12 + 0.25 * k})`; c.beginPath(); c.arc(S.warn.x, S.warn.y, 72 * k, 0, Math.PI * 2); c.fill(); c.restore(); }
        if (S?.flash && now - S.flash.at < 350) { const a = 1 - (now - S.flash.at) / 350, f = S.flash; c.save(); c.globalAlpha = a; c.strokeStyle = "#fffbe0"; c.lineWidth = 7; c.beginPath(); c.moveTo(f.x + 40, f.y - 700); for (let i = 1; i <= 7; i++) c.lineTo(f.x + (i % 2 ? -30 : 30) * (1 - i / 8), f.y - 700 + i * 100); c.stroke(); c.fillStyle = "rgba(255,250,220,.6)"; c.beginPath(); c.arc(f.x, f.y, 80, 0, Math.PI * 2); c.fill(); c.restore(); }
        if (!q.won && Math.sin(now / 1900) > 0.985) { c.fillStyle = "rgba(230,240,255,.28)"; c.fillRect(api.me.x - 1300, api.me.y - 800, 2600, 1600); }      // 閃電
      },
    });
  }

  // ===== #TA09009 鎮世的魅狐（S；使用者 12/29：玉藻前，和狐之嫁入的九尾狐不是同一隻）=====
  //   宮中的庭院：池子、迴廊、三面鏡子（一面接一面把月光反射過去＝裝置）；北邊是夜宴，簾子後面是玉藻前
  {
    const W = 2400, H = 2000, WALL = 680;
    const mirrors = [{ id: "m1", x: 500, y: 1450 }, { id: "m2", x: 1850, y: 1150 }, { id: "m3", x: 1200, y: 900 }];
    const moonAt = { x: 260, y: 1820 };
    // 使用者 12/29（前置作業不要重複）：轉鏡子解謎——每面鏡子點一下轉 45°，對準下一面（最後一面對準簾子）才會亮；要照到月光的鏡子才轉得動
    const goalOf = (i) => (i < 2 ? mirrors[i + 1] : { x: 1200, y: 420 });
    const idxTo = (a, b) => ((Math.round(Math.atan2(b.y - a.y, b.x - a.x) / (Math.PI / 4)) % 8) + 8) % 8;
    const rotOf = (q, i) => { q.rot = q.rot || {}; const m = mirrors[i]; if (q.rot[m.id] == null) { const want = idxTo(m, goalOf(i)); q.rot[m.id] = (want + 2 + Math.floor(Math.random() * 5)) % 8; } return q.rot[m.id]; };
    const litTo = (q, i) => i === 0 || !!q.on[mirrors[i - 1].id];
    make("TA09009", {
      name: "鎮世的魅狐", text: "tamamo", w: W, h: H, bgm: "sounds/bgm-yokai-boss.mp3",
      arrive: { x: 1200, y: 1860 }, portal: { x: 2100, y: 1850 }, randomLabel: "宮外的小路",
      devices: mirrors, barrier: { x: 1140, y: WALL - 20, w: 120, h: 70 },
      onDevice(d, L) {
        const i = mirrors.indexOf(d);
        if (!litTo(L.q, i)) { L.api.toast(L.D.noLight || "月光還沒照到這面鏡子"); return true; }
        const r = (rotOf(L.q, i) + 1) % 8; L.q.rot[d.id] = r; L.api.save(); L.api.sfx?.("sounds/guan-chime.mp3");
        if (r === idxTo(d, goalOf(i))) L.turnOn(d.id, true); else L.api.toast(L.D.turned || "鏡子轉了一格");
        return true;
      },
      boss: { variant: "taTamamo", kind: "ykTamamo", x: 1200, y: 400, face: "玉", color: "#e8c870" }, reach: 150,
      loot: "ykSesshoPearl",
      solids: [...wall(W, WALL), { x: 760, y: 1280, w: 420, h: 220 }, { x: 1500, y: 1500, w: 500, h: 60 }],
      minions: [{ kind: "taFox", x: 1500, y: 1700 }, { kind: "taFox", x: 900, y: 1100 }, { kind: "taFox", x: 1600, y: 950 }],
      npcs: [{ id: "onmyo", name: "陰陽師的弟子", x: 950, y: 1750, color: "#3a3a5a", face: "陰", kind: "kimono", lines: ["師父說，帝王這場病，是那個女人帶來的。", "只有月光照得出她的真身——可是宴席在屋簷下，照不到。", "所以要用鏡子。池邊、迴廊、宴席前，一面接一面，把月光送過去。"] }],
      introWho: { name: "宮中的夜宴", face: "宴", color: "#8a3a5a" },
      drawFloor(c, now, MAP, q) {
        c.fillStyle = "#0e0c16"; c.fillRect(0, 0, W, H);
        Y.ground(c, "stone", 120, 160, W - 240, H - 220, now); c.fillStyle = "rgba(230,230,255,.06)"; c.fillRect(120, WALL + 40, W - 240, H - WALL - 100);      // 白砂的庭院
        Y.ground(c, "wood", 120, 160, W - 240, WALL - 180, now); c.fillStyle = "rgba(160,30,30,.18)"; c.fillRect(120, 160, W - 240, WALL - 180);      // 宴席的朱漆地板
        c.fillStyle = "#c8a040"; for (let k = 0; k < 8; k++) c.fillRect(260 + k * 240, 200, 200, 90);      // 金屏風
        c.fillStyle = "#3a5a7a"; c.beginPath(); c.ellipse(970, 1390, 210, 110, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "rgba(255,255,230,.5)"; c.beginPath(); c.arc(990, 1370, 16, 0, Math.PI * 2); c.fill();      // 池子（映著月亮）
        c.fillStyle = "#8a2a24"; c.fillRect(1500, 1500, 500, 60); for (let k = 0; k <= 5; k++) c.fillRect(1500 + k * 98, 1480, 12, 100);      // 迴廊
        const open = Object.keys(q.on).length >= 3;
        c.fillStyle = "#6a1e1a"; c.fillRect(120, WALL - 20, W - 240, 60); c.fillStyle = open ? "rgba(240,220,160,.25)" : "#d8c890"; c.fillRect(1140, WALL - 20, 120, 60);      // 簾子
        Y.moon(c, moonAt.x, moonAt.y, 46, now);
        // 月光的光路：月亮→第一面；之後每面亮著的鏡子接到下一面，還沒對準的鏡子照著它現在的方向射出去一段
        c.strokeStyle = "rgba(255,255,220,.55)"; c.lineWidth = 6; c.lineCap = "round";
        c.beginPath(); c.moveTo(moonAt.x, moonAt.y); c.lineTo(mirrors[0].x, mirrors[0].y - 50); c.stroke();
        for (let i = 0; i < mirrors.length; i++) {
          const m = mirrors[i]; if (!litTo(q, i)) break;
          if (q.on[m.id]) { const g = goalOf(i); c.strokeStyle = "rgba(255,255,220,.6)"; c.lineWidth = 6; c.beginPath(); c.moveTo(m.x, m.y - 50); c.lineTo(g.x, g.y - (i < 2 ? 50 : 0)); c.stroke(); continue; }
          const a = rotOf(q, i) * Math.PI / 4, L0 = 260; const gr = c.createLinearGradient(m.x, m.y - 50, m.x + Math.cos(a) * L0, m.y - 50 + Math.sin(a) * L0); gr.addColorStop(0, "rgba(255,255,220,.55)"); gr.addColorStop(1, "rgba(255,255,220,0)");
          c.strokeStyle = gr; c.lineWidth = 5; c.beginPath(); c.moveTo(m.x, m.y - 50); c.lineTo(m.x + Math.cos(a) * L0, m.y - 50 + Math.sin(a) * L0); c.stroke(); break;
        }
        c.lineCap = "butt";
        for (const [x, y] of [[600, 1000], [1800, 1700], [1600, 800]]) Y.lantern(c, x, y, true, now, 0.6, "");
        Y.sakura(c, 2050, 900, 1.2, now); Y.sakura(c, 350, 1000, 1.1, now);
      },
      drawDevice(c, d, on, now) {      // 銅鏡（接到月光＝發亮）
        Y.shadow(c, d.x, d.y + 2, 30); c.fillStyle = "#5a3a22"; c.fillRect(d.x - 5, d.y - 40, 10, 40);
        c.fillStyle = "#b08a40"; c.beginPath(); c.arc(d.x, d.y - 54, 30, 0, Math.PI * 2); c.fill();
        c.fillStyle = on ? `rgba(255,255,230,${0.8 + 0.2 * Math.sin(now / 250)})` : "#c8c8b8"; c.beginPath(); c.arc(d.x, d.y - 54, 23, 0, Math.PI * 2); c.fill();
        if (on) { c.fillStyle = "rgba(255,255,220,.16)"; c.beginPath(); c.arc(d.x, d.y - 54, 64, 0, Math.PI * 2); c.fill(); }
      },
    });
  }

  // ===== #YM08888 八岐大蛇之亂（S；物哀響：被大蛇吃掉的女兒的化身，女性；打贏後出現在河邊，戲份不重——使用者 12/29）=====
  //   斐伊川：南邊是河岸、老夫婦的家；河的六個岔口可以擺八塩折之酒（至少兩個，越多＝越多頭喝醉）；北邊的霧散開後是大蛇
  {
    const W = 2400, H = 2000, WALL = 660;
    const forks = [{ id: "b1", x: 420, y: 1500 }, { id: "b2", x: 1980, y: 1500 }, { id: "b3", x: 620, y: 1080 }, { id: "b4", x: 1780, y: 1080 }, { id: "b5", x: 900, y: 860 }, { id: "b6", x: 1500, y: 860 }];
    make("YM08888", {
      name: "八岐大蛇之亂", text: "orochi", w: W, h: H, need: 2, bgm: "sounds/bgm-yokai-boss.mp3",
      arrive: { x: 1200, y: 1860 }, portal: { x: 2100, y: 1850 }, randomLabel: "下游的渡口",
      devices: forks, barrier: { x: 1140, y: WALL - 20, w: 120, h: 70 },
      boss: { variant: "ymOrochi", kind: "ykOrochi", x: 1200, y: 380, face: "蛇", color: "#5a3a3a" }, pron: "牠", reach: 170,
      loot: "ykOrochiScale",
      winNpc: { x: 1000, y: 520, kind: "kimono", textKey: "hibiki" },
      solids: [...wall(W, WALL), { x: 1500, y: 1680, w: 260, h: 120 }],
      minions: [{ kind: "ymWisps", x: 800, y: 1400 }, { kind: "ymWisps", x: 1650, y: 1300 }, { kind: "ymWisps", x: 1200, y: 1100 }],
      npcs: [{ id: "elder", name: "腳摩乳（老翁）", x: 1420, y: 1820, color: "#6a5a4a", face: "翁", kind: "kimono", lines: ["八個女兒……被吃掉七個了。", "八塩折之酒，釀了八次的烈酒。擺在河的岔口，大蛇的頭聞到就會去喝。", "擺得越多，喝醉的頭就越多……拜託你了。"] }],
      introWho: { name: "斐伊川", face: "川", color: "#8a2a24" },
      drawFloor(c, now, MAP, q) {
        c.fillStyle = "#14100e"; c.fillRect(0, 0, W, H);
        Y.ground(c, "dirt", 120, 160, W - 240, H - 220, now);
        const red = q.won ? "rgba(90,130,170,.55)" : "rgba(150,40,30,.6)";
        c.strokeStyle = red; c.lineCap = "round"; c.lineWidth = 120; c.beginPath(); c.moveTo(1200, WALL); c.lineTo(1200, H - 140); c.stroke();      // 主流（正規化之後變回透明的顏色）
        c.lineWidth = 50; for (const d of forks) { c.beginPath(); c.moveTo(1200, d.y - 140); c.quadraticCurveTo((d.x + 1200) / 2, d.y - 120, d.x, d.y - 20); c.stroke(); }      // 岔口
        c.lineCap = "butt";
        c.fillStyle = "#2a1e1a"; c.fillRect(120, WALL - 20, W - 240, 60);
        const open = Object.keys(q.on).length >= 2;
        c.fillStyle = `rgba(200,190,190,${open ? 0.08 : 0.55})`; c.fillRect(120, 160, W - 240, WALL - 180);      // 濃霧
        if (!open) for (let k = 0; k < 8; k++) { c.fillStyle = "rgba(255,40,30,.7)"; const x = 360 + k * 240; c.beginPath(); c.arc(x - 8, 300 + Math.sin(k) * 40, 5, 0, Math.PI * 2); c.arc(x + 8, 300 + Math.sin(k) * 40, 5, 0, Math.PI * 2); c.fill(); }      // 霧裡八對紅眼
        Y.machiya(c, 1500, 1680, 260, 120, now, { noren: "#5a3a2a", mark: "家", lit: true, roof: "#3a2a1a" });
      },
      drawDevice(c, d, on, now) {      // 岔口：擺上酒樽
        if (on) { Y.shadow(c, d.x, d.y, 34); c.fillStyle = "#8a5a2a"; c.beginPath(); c.ellipse(d.x, d.y - 30, 32, 38, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#3a2414"; c.lineWidth = 3; c.stroke(); c.fillStyle = "#f4ecd0"; c.fillRect(d.x - 16, d.y - 46, 32, 30); c.fillStyle = "#c8302a"; c.font = "900 14px 'Noto Serif TC', serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("八塩", d.x, d.y - 31); }
        else { c.strokeStyle = `rgba(255,220,140,${0.5 + 0.3 * Math.sin(now / 300)})`; c.lineWidth = 3; c.setLineDash([8, 6]); c.beginPath(); c.arc(d.x, d.y - 20, 30, 0, Math.PI * 2); c.stroke(); c.setLineDash([]); }
      },
      drawOver(c, now, MAP, q) {      // 地圖上的大蛇也畫出八個頭（戰鬥裡的頭各自是單位）
        if (q.won) return; c.save(); if (Object.keys(q.on).length < 2) c.globalAlpha = 0.45;
        ["Fire", "Water", "Thunder", "Poison", "Wind", "Rock", "Ice", "Dark"].forEach((k, i) => { const a = Math.PI * (0.1 + 0.8 * i / 7), x = 1200 - Math.cos(a) * 230, y = 380 - Math.sin(a) * 120 + 20; R.EnemyArt["ykHead" + k]?.(c, { r: 22, alive: true, state: {}, def: {} }, { x, y }, now); });
        c.restore();
      },
      drawTop(c, now, MAP, q, api) { if (!q.won) Y.rain(c, api.me.x - 1300, api.me.y - 800, 2600, 1600, now, 140, 0.25); },
    });
  }
})();
