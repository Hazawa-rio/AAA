/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/net-map.js": "20261228080856" });
// 時空網的頁面（net.html；注意：js/net.js 是連線用的 PeerJS，不要搞混）：把 js/world-net.js 的資料畫成同心圓的網狀圖（使用者 12/4 的參考圖）
//   圈＝執照等級（內 C → 外 SSS，最外面是混沌）；點＝時空（圓點＝委託時空、星＝戰役、菱形＝延伸／變體／休息／素材／險地、方形＝主題轉接站／驛站、六角＝大轉接站／夾縫）
//   線＝可能有的通道（手繪感的藍色細線）；點一個時空：亮起它的通道，右邊顯示說明
(function () {
  const R = window.RPG, NET = R.WorldNet, { nodes, links } = NET.build();
  const cv = document.getElementById("net"), ctx = cv.getContext("2d");
  const GROUP = { commission: "委託", campaign: "戰役", extend: "過渡", variant: "過渡", story: "過渡", rest: "過渡", gather: "過渡", danger: "過渡", theme: "轉接站", hub: "轉接站", post: "轉接站", rift: "轉接站", chaos: "混沌" };
  const show = { 委託: true, 戰役: true, 過渡: true, 轉接站: true, 混沌: true };
  const RING_R = (r) => 96 + r * 74;          // 圈的半徑（世界座標）
  const ELL = 0.78;                            // 橢圓（像參考圖一樣扁一點）
  let view = { x: 0, y: 0, k: 1 }, sel = null, hov = null;
  const posOf = (n) => { const a = (n.ang * Math.PI) / 180, rr = RING_R(n.ring); return { x: Math.cos(a) * rr, y: Math.sin(a) * rr * ELL }; };
  for (const n of Object.values(nodes)) Object.assign(n, posOf(n));
  const ringColor = (r) => NET.RINGS[Math.min(NET.RINGS.length - 1, Math.round(r))]?.color || "#555";
  const nodeColor = (n) => (n.kind === "chaos" ? "#222" : n.transit ? "#2a64d8" : ringColor(n.ring));
  const visible = (n) => show[GROUP[n.kind]] !== false;
  function resize() { const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0); fit(); draw(); }
  function fit() { const r = cv.getBoundingClientRect(), W = RING_R(6.3) * 2; view.k = Math.min(r.width / W, r.height / (W * ELL)) * 0.98; view.x = r.width / 2; view.y = r.height / 2; }
  const toScreen = (p) => ({ x: view.x + p.x * view.k, y: view.y + p.y * view.k });
  const toWorld = (x, y) => ({ x: (x - view.x) / view.k, y: (y - view.y) / view.k });
  // 手繪感的線：兩點之間一條帶點彎曲、抖動的曲線（種子固定，不會每幀跳）
  function wobble(a, b, seed) {
    let s = seed; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280 - 0.5);
    const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, bend = rnd() * L * 0.25, n = Math.max(4, Math.floor(L / 14));
    const pts = [];
    for (let i = 0; i <= n; i++) { const k = i / n, w = Math.sin(k * Math.PI) * bend + (i && i < n ? rnd() * 5 : 0); pts.push({ x: a.x + dx * k + nx * w, y: a.y + dy * k + ny * w }); }
    return pts;
  }
  const seedOf = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 99991, 7);
  const lineCache = new Map();
  function shape(c, x, y, r, sh, fill, stroke) {
    c.fillStyle = fill; c.strokeStyle = stroke || "rgba(0,0,0,.35)"; c.lineWidth = 1.2; c.beginPath();
    if (sh === "dot") c.arc(x, y, r, 0, Math.PI * 2);
    else if (sh === "diamond") { c.moveTo(x, y - r * 1.25); c.lineTo(x + r, y); c.lineTo(x, y + r * 1.25); c.lineTo(x - r, y); c.closePath(); }
    else if (sh === "square") c.rect(x - r, y - r, r * 2, r * 2);
    else if (sh === "hex") for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; i ? c.lineTo(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2) : c.moveTo(x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 1.2); }
    else if (sh === "star") for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, rr = i % 2 ? r * 0.55 : r * 1.35; i ? c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : c.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    if (sh === "hex" || sh === "star") c.closePath();
    c.fill(); c.stroke();
  }
  function draw() {
    const r = cv.getBoundingClientRect();
    ctx.clearRect(0, 0, r.width, r.height);
    // 圈
    for (let i = 0; i < NET.RINGS.length; i++) {
      const c = toScreen({ x: 0, y: 0 }), rr = RING_R(i) * view.k;
      ctx.strokeStyle = NET.RINGS[i].color; ctx.lineWidth = Math.max(3, 6 * view.k); ctx.beginPath(); ctx.ellipse(c.x, c.y, rr, rr * ELL, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = NET.RINGS[i].color; ctx.font = `900 ${Math.max(11, 14 * view.k)}px 'Noto Sans TC', sans-serif`; ctx.textAlign = "center"; ctx.fillText(NET.RINGS[i].rank, c.x, c.y - rr * ELL - 6);
    }
    { const c = toScreen({ x: 0, y: 0 }), rr = RING_R(6) * view.k; ctx.setLineDash([6, 8]); ctx.strokeStyle = "#444"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(c.x, c.y, rr, rr * ELL, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
    // 線
    const focus = sel || hov, near = new Set(focus ? [focus.id] : []);
    if (focus) for (const [a, b] of links) { if (a === focus.id) near.add(b); if (b === focus.id) near.add(a); }
    for (const [a, b] of links) {
      const A = nodes[a], B = nodes[b]; if (!A || !B || !visible(A) || !visible(B)) continue;
      const key = a + "|" + b; if (!lineCache.has(key)) lineCache.set(key, wobble(A, B, seedOf(key)));
      const on = focus && (a === focus.id || b === focus.id);
      ctx.strokeStyle = on ? "#1a3cff" : focus ? "rgba(40,60,200,.12)" : "rgba(40,60,200,.55)"; ctx.lineWidth = on ? 2.4 : 1.1;
      ctx.beginPath(); lineCache.get(key).forEach((p, i) => { const s = toScreen(p); i ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y); }); ctx.stroke();
    }
    // 點
    for (const n of Object.values(nodes)) {
      if (!visible(n)) continue;
      const s = toScreen(n), dim = focus && !near.has(n.id), rr = (n.transit ? 6 : 7) * Math.max(0.8, Math.min(1.6, view.k));
      ctx.globalAlpha = dim ? 0.25 : 1;
      shape(ctx, s.x, s.y, rr, NET.KIND[n.kind]?.shape || "dot", nodeColor(n), n === focus ? "#000" : null);
      if (view.k > 0.9 || n === focus || near.has(n.id)) {
        ctx.font = `${n === focus ? 900 : 700} ${Math.max(10, 11 * Math.min(1.4, view.k))}px 'Noto Sans TC', sans-serif`; ctx.textAlign = "center";
        ctx.lineWidth = 3; ctx.strokeStyle = "rgba(251,250,247,.9)"; ctx.strokeText(n.name, s.x, s.y + rr + 13); ctx.fillStyle = "#222"; ctx.fillText(n.name, s.x, s.y + rr + 13);
      }
      ctx.globalAlpha = 1;
    }
  }
  function pick(x, y) { let best = null, bd = 14; for (const n of Object.values(nodes)) { if (!visible(n)) continue; const s = toScreen(n), d = Math.hypot(s.x - x, s.y - y); if (d < bd) { bd = d; best = n; } } return best; }
  function info(n) {
    const el = document.getElementById("netInfo");
    if (!n) { el.className = "muted"; el.innerHTML = "點一個時空看它連到哪裡。"; return; }
    const nb = links.filter(([a, b]) => a === n.id || b === n.id).map(([a, b]) => nodes[a === n.id ? b : a]).filter(Boolean).sort((a, b) => a.ring - b.ring);
    const rank = n.branch ? `${n.rank} 級` : n.transit ? `在 ${NET.RINGS[Math.floor(n.ring)]?.rank || "混沌"}${n.ring % 1 ? ` 和 ${NET.RINGS[Math.ceil(n.ring)]?.rank || "混沌"} 之間` : ""}` : `${n.rank} 級`;
    el.className = ""; el.innerHTML = `<div><b style="font-size:16px">${n.name}</b> <span class="code">${n.code}</span></div>
      <div><span class="tag" style="background:${nodeColor(n)}">${NET.KIND[n.kind]?.name || n.kind}</span><span class="code">${rank}${n.of ? `・${nodes[n.of]?.name || n.of} 的${n.kind === "extend" ? "延伸" : "一部分"}` : ""}${!n.transit && !n.ready ? "・準備中" : ""}</span></div>
      <div style="margin:6px 0">${n.desc || ""}</div>
      ${n.playable ? `<div style="margin:6px 0"><button type="button" class="primary" id="netEnter">進入這個過渡時空（測試）</button><div class="code">用目前選的角色直接進去；會蓋掉還沒結束的那一趟</div></div>` : ""}
      <div><b>可能的通道</b>（${nb.length}）</div><ul>${nb.map((m) => `<li data-id="${m.id}">${m.name} <span class="code">${m.transit ? NET.KIND[m.kind]?.name : m.rank}</span></li>`).join("")}</ul>`;
    el.querySelector("#netEnter")?.addEventListener("click", () => {
      // 過渡時空的測試入口：和憎恨量身訂製的預覽一樣，直接設定一趟（沒有委託、transit）
      R.Profile.setTrip({ status: "away", transit: true, accepted: [], done: [], progress: {}, qcount: {}, qdata: {}, char: localStorage.getItem("rpg.char") || "ilshu", scene: null, world: n.id, run: { hp: null, gold: 0, items: [], defeated: [], picked: [], traps: [], pos: null, cd: {}, drink: null, started: Date.now() } });
      location.href = "world.html";
    });
    el.querySelectorAll("li").forEach((li) => li.addEventListener("click", () => { sel = nodes[li.dataset.id]; info(sel); draw(); }));
  }
  // 圖例、篩選
  const lg = document.getElementById("netLegend");
  for (const [k, sh, col, label] of [["commission", "dot", "#a8d42a", "委託時空（顏色＝等級）"], ["campaign", "star", "#e8202a", "戰役（探索時發現）"], ["extend", "diamond", "#2a64d8", "延伸／變體／劇情／休息／素材／險地"], ["theme", "square", "#2a64d8", "主題轉接站／驛站"], ["hub", "hex", "#2a64d8", "大轉接站／夾縫"]]) {
    const c = document.createElement("canvas"); c.width = c.height = 40; const g = c.getContext("2d"); g.scale(2, 2); shape(g, 10, 10, 6, sh, col); lg.append(c); const s = document.createElement("span"); s.textContent = label; lg.append(s); void k;
  }
  const fl = document.getElementById("netFilter");
  for (const g of Object.keys(show)) { const l = document.createElement("label"); l.innerHTML = `<input type="checkbox" checked>${g}`; l.querySelector("input").addEventListener("change", (e) => { show[g] = e.target.checked; draw(); }); fl.append(l); }
  // 操作：點選、滾輪縮放、拖曳
  let drag = null;
  cv.addEventListener("mousedown", (e) => { drag = { x: e.offsetX, y: e.offsetY, vx: view.x, vy: view.y, moved: false }; });
  addEventListener("mouseup", (e) => { if (drag && !drag.moved && e.target === cv) { sel = pick(e.offsetX, e.offsetY); info(sel); draw(); } drag = null; });
  cv.addEventListener("mousemove", (e) => {
    if (drag) { const dx = e.offsetX - drag.x, dy = e.offsetY - drag.y; if (Math.hypot(dx, dy) > 3) drag.moved = true; view.x = drag.vx + dx; view.y = drag.vy + dy; draw(); return; }
    const h = pick(e.offsetX, e.offsetY); cv.style.cursor = h ? "pointer" : "default"; if (h !== hov) { hov = h; draw(); }
  });
  cv.addEventListener("wheel", (e) => { e.preventDefault(); const w = toWorld(e.offsetX, e.offsetY), k = Math.max(0.3, Math.min(4, view.k * (e.deltaY < 0 ? 1.12 : 1 / 1.12))); view.k = k; view.x = e.offsetX - w.x * k; view.y = e.offsetY - w.y * k; draw(); }, { passive: false });
  addEventListener("resize", resize);
  resize();
  R._net = { nodes, links, draw, select: (id) => { sel = nodes[id]; info(sel); draw(); } };
})();
