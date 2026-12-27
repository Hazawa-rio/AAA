/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/hl07777.js": "20261228031203" });
// #HL07777 歡樂大王的樂透店（過渡時空；使用者 12/28）
//   點歡樂大王（或樂透機）＝買樂透：一人一張（每個角色、每輪冒險一次），轉樂透機 → 掉出一顆球 → 開獎（R.BoardUI，theme lotto）
//     安慰獎：驚喜箱（下次戰鬥自動打開）　小獎：獨有寶物／命運的出口券　大獎：通往高級時空的信物
//     超級大獎（比大獎好中一點）：桌上的對講機響起，永逸本人說一個財團永的八卦（R.EiCaption；八卦內容等使用者補）
//   東牆畫滿問號的門：隨時可以直接隨機離開（js/lotto.js 的 pool）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS?.HL07777;
  if (!MAP) return;
  const L = () => R.Data.get("stations").lotto;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  MAP.normalized = () => true;
  MAP.normalizeText = () => "跟歡樂大王買一張樂透（一人一張）；畫滿問號的門隨時可以隨機離開";
  const TIER_COL = { consolation: "#8a8a96", small: "#3a8ad8", big: "#e8a020", super: "#e8402a" };

  R.WorldHooks.HL07777 = function (api) {
    const { me, run, trip, toast, save, esc } = api;
    const ctx = api.ctx(), K = () => L().king;
    const who = () => ({ name: K().name, face: K().face, color: K().color });
    let rolling = 0, leaving = false;

    function panel(text, body, foot) {
      R.BoardUI.open(api, { title: "歡樂大王的樂透店", theme: "lotto", who: who(), text, body, foot });
    }
    function prizeList() {
      const P = L().prizes, O = L().odds;
      return `<div class="lt-prizes">${["super", "big", "small", "consolation"].map((k) => `<div class="lt-prize" style="--c:${TIER_COL[k]}"><b>${esc(P[k].name)}</b><span>${esc(P[k].desc)}</span><em>${Math.round(O[k] * 100)}%</em></div>`).join("")}</div>`;
    }
    function shop(text) {
      const got = R.Lotto.bought(trip.char);
      if (got) { panel(esc(K().bought), `${prizeList()}<p class="lt-done">你這輪抽到的是：<b style="color:${TIER_COL[got.tier]}">${esc(L().prizes[got.tier].name)}</b></p>`, `<button type="button" class="ghost" data-close>離開櫃台</button>`); return; }
      panel(esc(text || K().greet), prizeList(), `<span class="lt-price">一張 <b>${L().price}</b> 金幣（你有 ${run.gold}）</span><button type="button" class="primary" data-act="hlBuy">買一張樂透</button>`);
    }
    function buy() {
      if (R.Lotto.bought(trip.char)) return shop();
      if (run.gold < L().price) return shop(K().poor);
      run.gold -= L().price; save();
      const res = R.Lotto.draw(trip.char, run, trip.world); save(); api.renderHud?.();
      rolling = performance.now();
      api.sfx?.("sounds/robot-move.mp3");
      // 樂透機轉動 → 掉出一顆球 → 開獎
      panel("轉轉轉——！本大王的樂透機轉起來啦！", `<div class="lt-drum spin"><i></i><i></i><i></i><i></i><i></i><i></i></div>`, "");
      setTimeout(() => {
        panel(res.tier === "consolation" ? "嘿嘿，安慰獎！別灰心，裡面說不定是好東西。" : res.tier === "super" ? "超——級——大——獎——！！本大王的對講機要響囉！" : `恭喜恭喜！是${esc(res.name)}！`,
          `<div class="lt-ball" style="--c:${TIER_COL[res.tier]}"><b>${esc(res.name)}</b></div><p class="lt-res">${esc(res.text)}</p>`,
          res.tier === "super" ? `<button type="button" class="primary" data-act="hlCall">接起對講機</button>` : `<button type="button" class="ghost" data-close>收下</button>`);
        api.sfx?.(res.tier === "consolation" ? "sounds/coin-toss.mp3" : "sounds/guan-chime.mp3");
        rolling = 0;
      }, 2200);
    }
    function call() {
      const g = R.Lotto.bought(trip.char)?.gossip || L().gossipMissing;
      api.closePanel?.();
      toast(L().intercom);
      // 先說開場白，點掉之後再說八卦（使用者 12/28）
      setTimeout(() => { const E = R.EiCaption; if (!E) return; Promise.resolve(L().gossipIntro ? E.show({ name: "永逸", fx: "hat" }, L().gossipIntro) : null).then(() => E.show({ name: "永逸", fx: "hat" }, g)); }, 400);
    }
    function door() {
      if (leaving) return;
      const ws = R.Lotto.pool(trip.world); if (!ws.length) { toast("門打不開——好像哪裡都去不了"); return; }
      const w = pick(ws); leaving = true;
      toast(`推開畫滿問號的門——通往 ${R.Commissions.WORLDS[w]?.code || w} ${R.Commissions.WORLDS[w]?.name || ""}`);
      setTimeout(() => R.Transit.go(trip, run, w), 900);
    }

    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#1a0a10"; ctx.fillRect(x0 - 200, y0 - 200, 1800, 1400);
      // 地板：紅黃格子
      for (let j = 0, y = 250; y < MAP.h; j++, y += 60) for (let i = 0, x = 0; x < MAP.w; i++, x += 60) { ctx.fillStyle = (i + j) % 2 ? "#f4d060" : "#e8402a"; ctx.fillRect(x, y, 60, 60); }
      ctx.fillStyle = "rgba(255,240,200,.35)"; ctx.fillRect(0, 250, MAP.w, MAP.h - 250);
      // 北牆：條紋壁紙＋燈泡框的獎項看板
      for (let x = 0; x < MAP.w; x += 40) { ctx.fillStyle = (x / 40) % 2 ? "#a8203a" : "#c8304a"; ctx.fillRect(x, 0, 40, 250); }
      ctx.fillStyle = "#2a0a14"; api.rr(330, 20, 740, 190, 16); ctx.fill();
      for (let i = 0; i < 36; i++) { const t = i / 36, x = 330 + (t < 0.5 ? t * 2 * 740 : 740 - (t - 0.5) * 2 * 740), y = t < 0.5 ? 20 : 210; ctx.fillStyle = Math.floor(now / 250 + i) % 2 ? "#fff4a0" : "#c8a040"; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill(); }
      api.text("歡樂大王的樂透店", 700, 62, "#f4d060", 36, 900);
      const P = L().prizes;
      ["super", "big", "small", "consolation"].forEach((k, i) => { api.text(P[k].name, 430 + i * 180, 130, TIER_COL[k], 20, 900); api.text(`${Math.round(L().odds[k] * 100)}%`, 430 + i * 180, 165, "#fff4d0", 16, 700); });
      // 櫃台
      const C = MAP.counter; ctx.fillStyle = "#6a1a2a"; ctx.fillRect(C.x, C.y, C.w, C.h); ctx.fillStyle = "#f4d060"; ctx.fillRect(C.x, C.y, C.w, 10);
      for (let i = 0; i < 6; i++) { ctx.fillStyle = ["#e8402a", "#3a8ad8", "#58b368", "#f4d060"][i % 4]; ctx.save(); ctx.translate(C.x + 40 + i * 70, C.y + 38); ctx.rotate((i - 2.5) * 0.08); ctx.fillRect(-20, -12, 40, 24); ctx.restore(); }      // 彩券
      // 樂透機：透明的圓頂，裡面的球一直轉
      const M = MAP.machine, sp = rolling ? 12 : 1;
      ctx.fillStyle = "#c8a040"; ctx.fillRect(M.x - 50, M.y + 10, 100, 40); ctx.fillStyle = "#8a6a20"; ctx.fillRect(M.x - 12, M.y + 40, 24, 16);
      ctx.fillStyle = "rgba(220,240,255,.35)"; ctx.strokeStyle = "#f4f8ff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(M.x, M.y - 30, 55, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      for (let i = 0; i < 9; i++) { const a = now / 400 * sp + i * 0.7, r = 18 + (i % 3) * 12; ctx.fillStyle = Object.values(TIER_COL)[i % 4]; ctx.beginPath(); ctx.arc(M.x + Math.cos(a) * r, M.y - 30 + Math.sin(a * 1.3) * r * 0.8, 9, 0, Math.PI * 2); ctx.fill(); }
      api.text("樂透機", M.x, M.y + 80, "#fff4d0", 14, 900);
      // 對講機（小桌）
      const I = MAP.intercom, ring = R.Lotto.bought(trip.char)?.tier === "super";
      ctx.fillStyle = "#5a2a1a"; ctx.fillRect(I.x - 50, I.y - 20, 100, 50);
      ctx.fillStyle = "#3a3a42"; api.rr(I.x - 18, I.y - 48, 36, 44, 6); ctx.fill(); ctx.fillStyle = "#8a8a96"; for (let k = 0; k < 3; k++) ctx.fillRect(I.x - 10, I.y - 40 + k * 7, 20, 3);
      ctx.fillStyle = ring && Math.floor(now / 300) % 2 ? "#e8402a" : "#5a1a1a"; ctx.beginPath(); ctx.arc(I.x + 10, I.y - 14, 4, 0, Math.PI * 2); ctx.fill();
      api.text("對講機", I.x, I.y + 50, "#fff4d0", 13, 900);
      // 東牆：畫滿問號的門
      const Dd = MAP.door; ctx.fillStyle = "#3a1a4a"; ctx.fillRect(Dd.x - 30, Dd.y - 90, 70, 180); ctx.fillStyle = "#6a3a8a"; ctx.fillRect(Dd.x - 22, Dd.y - 82, 54, 164);
      for (let k = 0; k < 8; k++) api.text("?", Dd.x - 8 + (k % 2) * 22, Dd.y - 64 + k * 20, ["#f4d060", "#e8402a", "#58b368", "#3a8ad8"][k % 4], 18, 900);
      if (dist(me.x, me.y, Dd.x, Dd.y) < 200) api.text("隨機離開 ▶", Dd.x - 30, Dd.y - 104, "#f4d060", 14, 900);
      // 南邊的門
      ctx.fillStyle = "#6a1a2a"; ctx.fillRect(630, MAP.h - 40, 140, 40);
    }
    // 歡樂大王：一隻手偶——方塊＋王冠，下面是伸進櫃台的條紋袖子
    function drawNpc(n) {
      if (n.id !== "king") return false;
      const t = performance.now(), bob = Math.sin(t / 220) * 5, x = n.x, y = n.y - 70 + bob, s = 30;
      ctx.fillStyle = "#3a8ad8"; ctx.fillRect(x - 16, y + s * 0.8, 32, 60 - bob);
      ctx.fillStyle = "#f4f4f8"; for (let k = 0; k < 4; k++) ctx.fillRect(x - 16, y + s * 0.8 + 8 + k * 14, 32, 6);
      api.rr(x - s * 0.85, y - s * 0.85, s * 1.7, s * 1.7, 8); ctx.fillStyle = "#fffaf0"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = n.color; ctx.stroke();
      api.text(n.face, x, y + 2, n.color, 28, 900);
      ctx.fillStyle = "#f4c030"; ctx.beginPath(); ctx.moveTo(x - 24, y - s * 0.85); ctx.lineTo(x - 26, y - s * 0.85 - 26); ctx.lineTo(x - 12, y - s * 0.85 - 12); ctx.lineTo(x, y - s * 0.85 - 30); ctx.lineTo(x + 12, y - s * 0.85 - 12); ctx.lineTo(x + 26, y - s * 0.85 - 26); ctx.lineTo(x + 24, y - s * 0.85); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#a87a1a"; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = "#e8402a"; ctx.beginPath(); ctx.arc(x, y - s * 0.85 - 14, 4, 0, Math.PI * 2); ctx.fill();
      api.text(n.name, x, y - s * 0.85 - 44, "#fff4d0", 14, 900);
      return true;
    }
    return {
      drawFloor, drawNpc,
      talk(n) { if (n.id === "king") { shop(Math.random() < 0.4 ? pick(K().lines) : null); return true; } return false; },
      click(p) {
        const M = MAP.machine, I = MAP.intercom, Dd = MAP.door;
        if (dist(p.x, p.y, M.x, M.y - 20) < 70) { api.goTo({ x: M.x, y: M.y + 110 }, { type: "hook", reach: 60, fn: () => shop() }); return true; }
        if (dist(p.x, p.y, I.x, I.y - 20) < 50) { api.goTo({ x: I.x, y: I.y + 80 }, { type: "hook", reach: 60, fn: () => { if (R.Lotto.bought(trip.char)?.tier === "super") call(); else toast("對講機靜悄悄的——只有中了超級大獎才會響"); } }); return true; }
        if (Math.abs(p.x - Dd.x) < 50 && Math.abs(p.y - Dd.y) < 100) { api.goTo({ x: Dd.x - 70, y: Dd.y }, { type: "hook", reach: 60, fn: () => api.dlg("畫滿問號的門", { name: "歡樂大王", face: "歡", color: K().color }, esc(L().door), `<button type="button" class="primary" data-act="hlDoor">推開門</button><button type="button" class="ghost" data-close>先不要</button>`, "", true) }); return true; }
        return false;
      },
      act(a) {
        if (a === "hlBuy") { buy(); return true; }
        if (a === "hlCall") { call(); return true; }
        if (a === "hlDoor") { api.closePanel?.(); door(); return true; }
        return false;
      },
    };
  };
})();
