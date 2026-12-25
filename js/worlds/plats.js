/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/plats.js": "20261226030545" });
// #PLATS 無人家具城（使用者 12/25，A 級）：地圖在 js/maps/plats.js，家具（敵人）在 js/plats.js
//   沒有委託、沒有 Boss；正門、後門出去＝隨機到附近的時空（T.randomPool）
//   擺錯地方的家具：平常畫成展示品（沒有眼睛），發現你（追過來）時才睜眼
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS.PLATS;
  if (!MAP) return;
  MAP.normalized = () => true;            // 沒有正規化的條件：門一直都在（只是門口一定有家具守著）
  MAP.normalizeText = () => "這裡沒有委託。迷路的話，跟著地上的黃色箭頭走";
  const VAR = () => R.Data?.get("plats")?.rooms || {};

  R.WorldHooks.PLATS = function (api) {
    const { me, run, trip, toast, dist } = api;
    const ctx = api.ctx(), A = R.PlatsArt;
    let leaving = false, armed = { front: false, back: false };
    function sign(x, y, t, col = "#f2c230") { ctx.fillStyle = "#2a5aa8"; api.rr(x - 70, y - 16, 140, 32, 5); ctx.fill(); api.text(t, x, y, col, 14, 900); }
    function door(p, label) {
      ctx.fillStyle = "#9ab8c8"; ctx.fillRect(p.x - 80, p.y - 14, 160, 28); ctx.strokeStyle = "#4a6a7a"; ctx.lineWidth = 3; ctx.strokeRect(p.x - 80, p.y - 14, 160, 28);
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 14); ctx.lineTo(p.x, p.y + 14); ctx.stroke();
      api.text(label, p.x, p.y - 30, "#2a5aa8", 14, 900);
    }
    function leave(which) {
      if (leaving) return; leaving = true;
      const pool = R.Transit?.randomPool("PLATS", ["PLATS"]) || [];
      const to = pool[Math.floor(Math.random() * pool.length)];
      if (!to) { leaving = false; toast("門外什麼都沒有。"); return; }
      toast(which === "front" ? "推開正門——外面不是停車場。" : "從卸貨口跳下去——外面不是馬路。");
      setTimeout(() => R.Transit.go(trip, run, to), 900);
    }
    return {
      drawFloor(now, x0, y0) {
        ctx.fillStyle = "#16181c"; ctx.fillRect(x0 - 2000, y0 - 2000, 9000, 9000);
        ctx.fillStyle = "#d6d2ca"; ctx.fillRect(0, 0, MAP.w, MAP.h);
        // 區域的地板
        ctx.fillStyle = "#e4dccc"; for (const r of MAP.rooms) ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.fillStyle = "#cfc8b8"; ctx.fillRect(260, 1240, 1240, 660);          // 餐廳
        ctx.fillStyle = "#c4c8cc"; ctx.fillRect(260, 1900, 3300, 550);          // 倉庫
        // 參觀路線：黃色箭頭
        const L = MAP.route;
        for (let i = 0; i < L.length - 1; i++) {
          const [ax, ay] = L[i], [bx, by] = L[i + 1], d = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
          ctx.strokeStyle = "rgba(242,194,48,.35)"; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
          for (let k = 60; k < d; k += 160) { const x = ax + Math.cos(a) * k, y = ay + Math.sin(a) * k; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.fillStyle = "rgba(220,170,20,.8)"; ctx.beginPath(); ctx.moveTo(-10, -9); ctx.lineTo(10, 0); ctx.lineTo(-10, 9); ctx.closePath(); ctx.fill(); ctx.restore(); }
        }
        // 牆
        for (const r of MAP.walls) { ctx.fillStyle = "#f4f2ee"; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeStyle = "#9a968e"; ctx.lineWidth = 2; ctx.strokeRect(r.x, r.y, r.w, r.h); }
        // 生活用品區、倉庫、結帳、餐廳
        for (const s of MAP.shelves) { ctx.fillStyle = "#b8a888"; ctx.fillRect(s.x, s.y, s.w, s.h); for (let i = 0; i < 6; i++) { ctx.fillStyle = ["#c84a3a", "#3a6ac8", "#e8b83a", "#4a8a4a"][i % 4]; ctx.fillRect(s.x + 10 + i * 36, s.y + 10, 24, 26); } }
        for (const r of MAP.racks) { ctx.fillStyle = "#f28c28"; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.fillStyle = "#c8a070"; for (let i = 0; i < 6; i++) ctx.fillRect(r.x + 8 + i * 58, r.y + 8, 50, r.h - 16); ctx.fillStyle = "#2a5aa8"; ctx.fillRect(r.x - 30, r.y + 8, 28, 40); api.text(String(r.aisle), r.x - 16, r.y + 28, "#fff", 14, 900); }
        for (const t of MAP.tills) { ctx.fillStyle = "#5a5a64"; ctx.fillRect(t.x, t.y, t.w, t.h); ctx.fillStyle = "#9ad0e8"; ctx.fillRect(t.x + 10, t.y + 8, 40, 24); }
        for (const t of MAP.diner) { ctx.fillStyle = "#f4f2ee"; ctx.fillRect(t.x, t.y, t.w, t.h); ctx.strokeStyle = "#9a968e"; ctx.strokeRect(t.x, t.y, t.w, t.h); }
        // 樣品屋的展示品
        for (const p of MAP.props) A.draw(ctx, p.f, p.x, p.y, 34, false);
        // 招牌
        for (const r of MAP.rooms) sign(r.x + r.w / 2, r.y + 30, r.name);
        sign(880, 1270, "餐廳"); sign(2500, 1270, "生活用品"); sign(2000, 1930, "自助倉庫"); sign(1700, 2480, "結帳");
        door(MAP.front, "正門"); door({ x: MAP.back.x - 40, y: MAP.back.y }, "後門・卸貨口");
      },
      // 擺錯地方的家具：還沒發現你＝展示品；追過來＝睜眼
      drawEnemy(e, now, red) {
        const L = VAR()[e.kind]?.list || [["chair"]];
        L.slice(0, 3).forEach(([f], i) => A.draw(ctx, f, e.x + (i - (Math.min(3, L.length) - 1) / 2) * 52, e.y + (i % 2) * 6, 24, !!e.chasing || red));
        if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.strokeRect(e.x - 40 - 26 * Math.min(2, L.length - 1), e.y - 40, 80 + 52 * Math.min(2, L.length - 1), 80); }
        return true;
      },
      hideOnMini: () => true,
      update() {
        for (const [k, p] of [["front", MAP.front], ["back", MAP.back]]) {
          const d = dist(me.x, me.y, p.x, p.y);
          if (d > 160) armed[k] = true;
          if (armed[k] && d < 70 && !api.isBusy()) leave(k);
        }
      },
    };
  };
})();
