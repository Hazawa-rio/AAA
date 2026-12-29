/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/ag00001.js": "20261230071108" });
// #AG00001 冒險者協會（過渡時空・RPG 主題；使用者 12/27）：地圖在 js/maps/ag00001.js，台詞在 js/data/stations.js 的 guild
//   功能和時空驛站一樣（共用 js/worlds/st00001.js 的 R.makeStation）：
//     委託告示板：每次挑三個劍與魔法的國度（RPG 主題），選一國＝那座傳送陣通往那裡（只連 RPG 主題）
//     討伐懸賞：只貼劍與魔法的國度的 Boss、掉落物　協會任務（專屬，只能在協會交）：在那裡打贏、打倒 Boss、完成正規化
//     酒場（老闆巴茲賣酒）、協會的道具屋（專屬道具 agXxx、專屬寶物；不用先做委託）、櫃台小姐莉莉安
//   在劍與魔法的國度完成正規化：這一輪冒險一定會有一次通往這裡的出口（transit 的 guaranteeOnce；js/transit.js）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS?.AG00001;
  if (!MAP || !R.makeStation) return;
  const D = () => R.Data.get("stations");
  const G = () => D().guild;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const IS = () => R.Isekai;
  const SPECIAL = ["LB51726", "WW00001", "NP12091", "PD11111", "SW00003", "AM06661"];

  function drawFloor(H, now, x0, y0) {
    const { ctx, api, st, W, me } = H, I = IS();
    ctx.fillStyle = "#140e08"; ctx.fillRect(x0 - 200, y0 - 200, 1800, 1200);
    // 木地板（異世界的共用地面）
    if (I) I.ground(ctx, "wood", 0, 230, MAP.w, MAP.h - 230, now); else { ctx.fillStyle = "#7e5838"; ctx.fillRect(0, 230, MAP.w, MAP.h - 230); }
    // 北牆：石牆＋木樑
    ctx.fillStyle = "#4a4048"; ctx.fillRect(0, 0, MAP.w, 230);
    for (let y = 0; y < 230; y += 32) for (let x = (y / 32) % 2 ? -40 : 0; x < MAP.w; x += 80) { ctx.fillStyle = (x + y) % 3 ? "#5a5058" : "#524850"; ctx.fillRect(x + 2, y + 2, 76, 28); }
    ctx.fillStyle = "#3a2214"; ctx.fillRect(0, 214, MAP.w, 18); for (let x = 0; x < MAP.w; x += 400) ctx.fillRect(x, 0, 16, 230);
    // 招牌：交叉的劍與盾
    ctx.fillStyle = "#2a180c"; api.rr(800, 14, 400, 62, 8); ctx.fill(); ctx.strokeStyle = "#c8a050"; ctx.lineWidth = 3; ctx.stroke();
    api.text("冒險者協會", 1000, 46, "#f4d890", 32, 900);
    // 旗幟
    if (I) for (const [x, c, e] of [[180, "#a8402a", "劍"], [560, "#2a5aa8", "盾"], [1440, "#2a7a4a", "杖"], [1820, "#8a2a6a", "弓"]]) I.banner(ctx, x, 60, c, e, now);
    // 三座傳送陣（北牆前）：亮著的＝通往委託告示板上那一國
    for (const g of MAP.gates) {
      const w = st.worlds[g.i], col = W(w).color || "#8a6a4a", near = Math.hypot(me.x - g.x, me.y - (g.y + 40)) < 160, cy = g.y - 30;
      // 石拱門
      ctx.fillStyle = "#6a6070"; ctx.beginPath(); ctx.moveTo(g.x - g.w / 2 - 10, g.y + 4); ctx.lineTo(g.x - g.w / 2 - 10, g.y - g.h + 40); ctx.arc(g.x, g.y - g.h + 40, g.w / 2 + 10, Math.PI, 0); ctx.lineTo(g.x + g.w / 2 + 10, g.y + 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = w ? "#1a1020" : "#2a2228"; ctx.beginPath(); ctx.moveTo(g.x - g.w / 2, g.y); ctx.lineTo(g.x - g.w / 2, g.y - g.h + 40); ctx.arc(g.x, g.y - g.h + 40, g.w / 2, Math.PI, 0); ctx.lineTo(g.x + g.w / 2, g.y); ctx.closePath(); ctx.fill();
      if (w) {
        // 拱門裡旋轉的魔法陣（顏色＝那個國度的顏色）
        ctx.save(); ctx.translate(g.x, cy); ctx.rotate(now / 1400 * (g.i % 2 ? -1 : 1));
        ctx.strokeStyle = col; ctx.shadowColor = col; ctx.shadowBlur = 14; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.85 + 0.15 * Math.sin(now / 300 + g.i);
        ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); for (let k = 0; k <= 6; k++) { const a = (k * 2 / 6) * Math.PI * 2 - Math.PI / 2; k ? ctx.lineTo(Math.cos(a) * 44, Math.sin(a) * 44) : ctx.moveTo(Math.cos(a) * 44, Math.sin(a) * 44); } ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = w ? col : "#5a4a3a"; ctx.fillRect(g.x - g.w / 2 + 6, g.y - g.h - 30, g.w - 12, 30);
      api.text(w ? (W(w).name || w) : "（沒有委託）", g.x, g.y - g.h - 15, "#fff8e8", W(w).name?.length > 6 ? 12 : 15, 900);
      api.text(`${g.i + 1}`, g.x, g.y + 22, "#f4d890", 20, 900);
      const k = (st.acc || []).filter((x) => R.Commissions.get(x)?.world === w).length;
      if (k) api.text(`已接 ${k} 張委託`, g.x, g.y - 60, "#fff8e8", 13, 900);
      if (near && w) api.text("點傳送陣看委託、出發 ▲", g.x, g.y + 44, "#f4d890", 13, 900);
    }
    // 酒場（西）
    const B = MAP.bar; ctx.fillStyle = "#3a2214"; ctx.fillRect(B.x, B.y - 90, B.w, 80);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = "#6a4020"; ctx.beginPath(); ctx.ellipse(B.x + 50 + i * 72, B.y - 50, 22, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#3a2214"; ctx.fillRect(B.x + 30 + i * 72, B.y - 52, 40, 4); }      // 酒桶
    ctx.fillStyle = "#6a3a1e"; ctx.fillRect(B.x, B.y, B.w, B.h); ctx.fillStyle = "#8a5232"; ctx.fillRect(B.x, B.y, B.w, 14);
    api.text("酒場", B.x + B.w / 2, B.y - 106, "#f4d890", 16, 900);
    // 櫃台（中）
    const C = MAP.counter; ctx.fillStyle = "#5a3a1e"; ctx.fillRect(C.x, C.y, C.w, C.h); ctx.fillStyle = "#8a5a32"; ctx.fillRect(C.x, C.y, C.w, 12);
    ctx.fillStyle = "#f4ecd8"; for (let i = 0; i < 3; i++) ctx.fillRect(C.x + 30 + i * 90, C.y + 18, 40, 26);
    api.text("受付", C.x + C.w / 2, C.y - 14, "#f4d890", 15, 900);
    // 道具屋（東南）：架子上的瓶瓶罐罐
    const SC = MAP.shopCounter; ctx.fillStyle = "#3a2214"; ctx.fillRect(SC.x, SC.y - 110, SC.w, 90);
    for (let i = 0; i < 10; i++) { ctx.fillStyle = ["#e8506a", "#4a8ae0", "#58b368", "#d8b84a", "#e8662c"][i % 5]; ctx.fillRect(SC.x + 20 + i * 33, SC.y - 96 + (i % 2) * 40, 14, 26); }
    ctx.fillStyle = "#6a3a1e"; ctx.fillRect(SC.x, SC.y, SC.w, SC.h); ctx.fillStyle = "#8a5232"; ctx.fillRect(SC.x, SC.y, SC.w, 12);
    api.text("道具屋", SC.x + SC.w / 2, SC.y - 124, "#f4d890", 16, 900);
    if (I) I.chest(ctx, SC.x + SC.w + 40, SC.y + 30, false, now, 0.8);
    // 討伐懸賞、協會任務（東牆的板子）
    const board = (x, y, w, h, title, col, n) => { ctx.fillStyle = "#5a3a1e"; ctx.fillRect(x - w / 2, y - h, w, h); ctx.fillStyle = "#c8a878"; ctx.fillRect(x - w / 2 + 8, y - h + 8, w - 16, h - 16); for (let i = 0; i < n; i++) { ctx.fillStyle = "#f4ecd8"; ctx.save(); ctx.translate(x - w / 2 + 40 + (i % 4) * 50, y - h + 40 + Math.floor(i / 4) * 50); ctx.rotate(((i * 37) % 7 - 3) * 0.04); ctx.fillRect(-18, -20, 36, 44); ctx.fillStyle = col; ctx.fillRect(-18, -20, 36, 6); ctx.restore(); } api.text(title, x, y - h - 12, "#f4d890", 15, 900); };
    board(1620, 330, 240, 160, "討伐懸賞", "#a82a1a", st.posted.length + (H.BO?.get()?.active.length || 0));
    board(1620, 590, 240, 140, "協會任務", "#2a6a8a", st.quests.length);
    // 酒桌
    for (const t of MAP.tables) { ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(t.x + t.w / 2, t.y + t.h / 2 + 8, t.w / 2, t.h / 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#7a4a26"; ctx.beginPath(); ctx.ellipse(t.x + t.w / 2, t.y + t.h / 2, t.w / 2, t.h / 2, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#c8a050"; ctx.fillRect(t.x + t.w / 2 - 14, t.y + t.h / 2 - 12, 10, 16); ctx.fillRect(t.x + t.w / 2 + 6, t.y + t.h / 2 - 8, 10, 16); }
    // 進來的門（南）
    ctx.fillStyle = "#3a2214"; ctx.fillRect(930, MAP.h - 46, 140, 46); ctx.fillStyle = "#6a4024"; ctx.fillRect(938, MAP.h - 40, 60, 40); ctx.fillRect(1002, MAP.h - 40, 60, 40);
    // 後門（西南角）：通往劍與魔法的國度以外的時空
    { const D0 = MAP.backDoor; ctx.fillStyle = "#2a180c"; ctx.fillRect(D0.x - 40, D0.y - 100, 80, 100); ctx.fillStyle = "#5a3a20"; ctx.fillRect(D0.x - 32, D0.y - 92, 64, 92); ctx.strokeStyle = "#3a2214"; ctx.lineWidth = 2; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(D0.x - 32 + k * 16, D0.y - 92); ctx.lineTo(D0.x - 32 + k * 16, D0.y); ctx.stroke(); }
      ctx.fillStyle = "#c8a050"; ctx.beginPath(); ctx.arc(D0.x + 20, D0.y - 46, 3, 0, Math.PI * 2); ctx.fill(); api.text("後門", D0.x, D0.y - 112, "#f4d890", 14, 900);
      if (Math.hypot(me.x - D0.x, me.y - D0.y) < 180) api.text("點後門離開 ▲", D0.x, D0.y + 22, "#f4d890", 12, 900); }
    // 吊燈（火光）
    for (const x of [400, 1000, 1600]) { const k = 0.6 + 0.1 * Math.sin(now / 500 + x); const g = ctx.createRadialGradient(x, 640, 10, x, 640, 440); g.addColorStop(0, `rgba(255,190,110,${0.2 * k})`); g.addColorStop(1, "rgba(255,190,110,0)"); ctx.fillStyle = g; ctx.fillRect(x - 440, 220, 880, 880); }
  }
  // 人：異世界風的方塊（劍士、魔法使、盜賊、櫃台小姐、酒場老闆）
  function drawNpc(H, n) {
    if (!n.job || !IS()) return null;
    IS().person(H.ctx, n.x, n.y, n.job, n.color, n.face);
    return true;
  }

  R.WorldHooks.AG00001 = R.makeStation(MAP, {
    key: "ag", place: "冒險者協會", tickets: false, guild: true, S: () => G(),
    boardTitle: "冒險者協會・委託告示板",
    goWord: (i) => `踏進第 ${i + 1} 座傳送陣`, door: (i) => `第 ${i + 1} 座傳送陣`,
    normalizeText: () => "冒險者協會：委託告示板選一國，從傳送陣出發（只通往劍與魔法的國度）。討伐懸賞、協會任務、酒場、道具屋也可以看看",
    worlds: () => (R.Bounty?.rpgWorlds() || []).filter((w) => R.Transit?.playable(w) && !SPECIAL.includes(w)),
    bounties: () => (R.Bounty?.genBounties(G().bountyPost, R.Bounty.rpgWorlds()) || []).map((b) => ({ ...b, guild: true })),      // guild：回協會的出口（R.Bounty.guildReturn）
    quests: () => R.Bounty?.genQuests(G().quests.post, G().quests),
    drawFloor, drawNpc,
    // 後門（使用者 12/28）：隨機到一個不是劍與魔法國度的時空（C～A 級，不含過渡時空、戰役）
    click(H, p) {
      const D0 = MAP.backDoor; if (Math.hypot(p.x - D0.x, p.y - (D0.y - 50)) > 70) return false;
      H.api.goTo({ x: D0.x + 60, y: D0.y }, { type: "hook", reach: 80, fn: () => H.api.dlg("後門", { name: "後門", face: "門", color: "#5a3a20" }, H.api.esc(G().backDoor || "協會的後門。推開之後通往哪裡，連櫃台小姐也說不準——只知道不會是劍與魔法的國度。"), `<button type="button" class="primary" data-act="agBack">推開後門</button><button type="button" class="ghost" data-close>算了</button>`, "", true) });
      return true;
    },
    act(H, a) {
      if (a !== "agBack") return false;
      const T = R.Transit, net = R.WorldNet?.build(), WS = R.Commissions?.WORLDS || {};
      const pool = Object.keys(WS).filter((w) => !R.Bounty?.isRpg(w) && !WS[w].campaign && T.playable(w) && !T.isTransit(w) && (net?.nodes?.[w]?.ring ?? 9) <= 2);
      const to = pick(pool); H.api.closePanel();
      if (!to) { H.api.toast("後門外面什麼也沒有。"); return true; }
      H.api.toast(`推開後門——通往 ${WS[to].code || to} ${WS[to].name || ""}`);
      setTimeout(() => T.go(H.api.trip, H.api.run, to), 900);
      return true;
    },
    talk(H, n) {
      if (n.id === "reception") { H.api.dlg(n.name, { name: n.name, face: n.face, color: n.color }, H.api.esc(G().receptionist.greet) + "<br>" + H.api.esc(pick(G().receptionist.lines))); return true; }
      return false;
    },
  });
})();
