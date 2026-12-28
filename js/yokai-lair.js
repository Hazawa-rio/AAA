/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/yokai-lair.js": "20261229044501" });
// 日式妖怪的 Boss 時空共用的做法（使用者 12/29：Boss 時空的流程基本固定——啟動幾個簡單的裝置，走到 Boss 面前就開戰；不用門檻，難度就是門檻）
//   R.Yokai.Lair.make(代號, 設定) → 地圖（R.MAPS）＋玩法（R.WorldHooks）；照劍與魔法的 R.Isekai.Lair 改的
//   設定：name、text（js/data/yokai.js 裡文字的 key）、w／h、arrive、portal、randomLabel、bgm、
//         devices [{ id, x, y }]（點它＝一段文字＋按鈕啟動；全部啟動 → barrier 打開）、barrier { x, y, w, h }（還沒打開時擋路）、
//         boss { variant, kind, x, y, face, color }（裝置都啟動後，走到牠面前＝說一句話、開戰；打贏＝正規化＋loot）、
//         minions [{ kind, x, y }]、npcs、solids、drawFloor(ctx, now, MAP, q, api)、drawDevice(ctx, d, on, now)、drawOver(ctx, now, MAP, q, api)、loot
//   文字（Y.D[text]）：intro、devices { id: { name, act, text, face } }、allText、lockedText、warn、win、done、goal
(function () {
  const R = (window.RPG = window.RPG || {});
  const Y = R.Yokai;
  if (!Y) return;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);

  function make(id, cfg) {
    const W = cfg.w || 2400, H = cfg.h || 2000, T = () => Y.D[cfg.text] || {};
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
      normalizeProgress: (trip) => { const q = trip?.qdata?.[id] || {}; return q.won ? 1 : Math.min(0.9, Object.keys(q.on || {}).length / (cfg.devices.length + 1)); },
      normalized: (trip) => !!trip?.qdata?.[id]?.won,
      normalizeText: (trip) => { const q = trip?.qdata?.[id] || {}; return q.won ? T().done || "打倒了" : `${T().goal || ""}（${Object.keys(q.on || {}).length} / ${cfg.devices.length}）`; },
    });
    R.WorldHooks = R.WorldHooks || {};
    R.WorldHooks[id] = function (api) {
      const { me, run, trip, save, esc } = api, ctx = api.ctx();
      const q = (trip.qdata[id] = trip.qdata[id] || { won: false, on: {}, lastAt: 0, seen: false });
      q.on = q.on || {};
      const D = T(), B = cfg.boss, bossWho = { name: R.CONFIG?.enemies?.[B.kind]?.name || cfg.name, face: B.face || "鬼", color: B.color || "#8a2a2a" };
      const allOn = () => cfg.devices.every((d) => q.on[d.id]);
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
      function device(d) {
        const t = D.devices?.[d.id] || {};
        if (q.on[d.id]) return api.toast(`${t.name || "這裡"}已經處理過了`);
        api.dlg(t.name || "", { name: t.name || "", face: t.face || "!", color: "#8a6a3a" }, esc(t.hint || "要動手嗎？"), `<button type="button" class="primary" data-act="ylOn" data-id="${d.id}">${esc(t.act || "啟動")}</button><button type="button" class="ghost" data-close>先不要</button>`, "", true);
      }
      function turnOn(idd) {
        const d = cfg.devices.find((x) => x.id === idd), t = D.devices?.[idd] || {};
        if (!d || q.on[idd]) return;
        q.on[idd] = true; save(); api.sfx?.("sounds/guan-chime.mp3"); api.resetPaths?.();
        const all = allOn();
        api.dlg(t.name || "", { name: t.name || "", face: t.face || "!", color: "#8a6a3a" }, esc(t.text || "") + (all ? "<br><br>" + esc(D.allText || "") : `<br><br>（${Object.keys(q.on).length} / ${cfg.devices.length}）`), "", "", true);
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
          if (allOn() && dist(me.x, me.y, B.x, B.y) < 280) api.text("走到她面前 ▲", B.x, B.y + r * 1.6, "#ffd890", 13, 900);
        }
        cfg.drawOver?.(ctx, now, MAP, q, api);
      }
      function drawEnemy(e, now, red) {
        const lead = Y.D.groups[e.kind]?.list?.[0]?.[0]; if (!lead || !R.EnemyArt[lead]) return false;
        R.EnemyArt[lead](ctx, { r: 24, alive: true, state: {}, def: R.CONFIG.enemies[lead] || {} }, { x: e.x, y: e.y }, now);
        if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 32, 0, Math.PI * 2); ctx.stroke(); }
        return true;
      }
      if (!q.seen && D.intro) { q.seen = true; save(); setTimeout(() => api.dlg(cfg.name, cfg.introWho || bossWho, esc(D.intro)), 900); }
      return {
        drawFloor, draw, drawEnemy,
        drawTop(now) { cfg.drawTop?.(ctx, now, MAP, q, api); },
        blocked(x, y, h) { const b = cfg.barrier; return !!b && !allOn() && x + h > b.x && x - h < b.x + b.w && y + h > b.y && y - h < b.y + b.h; },
        update() {
          if (q.won || !allOn() || warned || api.isBusy()) return;
          if (dist(me.x, me.y, B.x, B.y) < (cfg.reach || 130)) { warned = true; challenge(); }
        },
        click(p) {
          for (const d of cfg.devices) if (dist(p.x, p.y, d.x, d.y - 30) < 70) { api.goTo({ x: d.x, y: d.y + 50 }, { type: "hook", reach: 30, fn: () => device(d) }); return true; }
          if (dist(p.x, p.y, B.x, B.y) < 90) { if (!allOn()) { api.toast(D.lockedText || "還不能過去"); return true; } api.goTo({ x: B.x, y: B.y + 110 }, { type: "hook", reach: 40, fn: challenge }); return true; }
          return false;
        },
        act(a, b) {
          if (a === "ylOn") { turnOn(b.dataset.id); return true; }
          if (a === "ylFight") { api.closePanel?.(); setTimeout(() => api.ambushBattle(B.variant), 200); return true; }
          return false;
        },
        mini(dot) { for (const d of cfg.devices) dot(d.x, d.y, 4, q.on[d.id] ? "#6a6a6a" : "#ffd890"); dot(B.x, B.y, 6, q.won ? "#8a8a8a" : "#e8402a"); },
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
})();
