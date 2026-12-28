/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/starmap.js": "20261228080856" });
// 星空圖（使用者 12/24：時空網改成「星空圖」——不是一開始就攤開的固定環狀圖，玩家越玩、解鎖越多的星和星線，跨輪保留）
//   星＝時空（委託時空、過渡時空）；星線＝走過的通道
//   點亮：
//     第一次走進某個時空（world.html 載入時）→ 那顆星永久點亮
//     走過一條通道（Transit.go：從 A 走到 B）→ 那條星線永久點亮（隨機出口也算，所以存的是實際走過的配對）
//     已點亮的星，旁邊（時空網上可能有通道）的鄰居會露出「？」：知道那裡有東西，但還沒去過
//   倒下那一輪點亮的星也保留（使用者 12/24：這樣是探路）——存在自己的 localStorage（rpg.stars），不放進 rpg.adventure
//   位置沿用 js/world-net.js 的圈（危險程度）和角度；圈不再擋路（執照不限制），只代表越外圈越危險
//   測試：localStorage rpg.starsAll = "1" ＝全部當成已點亮
//   js/net.js 是連線用的 PeerJS，和這裡無關
(function () {
  const R = (window.RPG = window.RPG || {});
  const KEY = "rpg.stars";
  // 一開始就亮的星：酒館附近幾顆簡單、做好了的 C 級時空
  const START = ["CI00001", "HW01031", "SN00512"];
  // 從酒館不能直接出發的星（沒有地圖、或出發前有特別步驟但還沒接到星空圖）
  const NO_DEPART = ["LE01557"];
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } };
  const fill = (s) => Object.assign({ lit: START.slice(), lines: [], runs: 0, deaths: 0 }, s || {});
  const pair = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
  let NET = null;
  const net = () => (NET = NET || R.WorldNet?.build() || { nodes: {}, links: [] });

  const S = (R.Stars = {
    START, NO_DEPART,
    get() { return fill(load()); },
    save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* 忽略 */ } },
    all() { try { return localStorage.getItem("rpg.starsAll") === "1"; } catch (e) { return false; } },
    isLit(id) { return this.all() || this.get().lit.includes(id); },
    // 走進一個時空：點亮（回傳 true＝這次才第一次點亮）
    visit(id) {
      if (!id || !net().nodes[id]) return false;
      const s = this.get(); if (s.lit.includes(id)) return false;
      s.lit.push(id); this.save(s); return true;
    },
    // 走過一條通道
    travel(a, b) {
      if (!a || !b || a === b) return;
      const s = this.get(), k = pair(a, b);
      if (!s.lines.includes(k)) s.lines.push(k);
      if (net().nodes[b] && !s.lit.includes(b)) s.lit.push(b);
      this.save(s);
    },
    walked(a, b) { return this.all() || this.get().lines.includes(pair(a, b)); },
    // 能走的路：過渡時空的 links（委託時空彼此之間的 LINKS 在遊戲裡走不到，不算）＋實際走過的配對
    edges() {
      const N = net(), out = new Map();
      for (const t of R.WorldNet?.TRANSIT || []) for (const o of t.enterFrom || t.links || []) if (N.nodes[o]) out.set(pair(t.id, o), [t.id, o]);
      for (const k of this.get().lines) { const [a, b] = k.split("|"); if (N.nodes[a] && N.nodes[b]) out.set(k, [a, b]); }
      return [...out.values()];
    },
    // 每顆星的狀態：lit（點亮）／rumor（露出「？」）／null（看不到）
    states() {
      const N = net(), lit = new Set(this.all() ? Object.keys(N.nodes) : this.get().lit.filter((x) => N.nodes[x])), st = {};
      for (const id of lit) st[id] = "lit";
      for (const [a, b] of this.edges()) { if (lit.has(a) && !st[b]) st[b] = "rumor"; if (lit.has(b) && !st[a]) st[a] = "rumor"; }
      return st;
    },
    // 這裡還有幾條沒走過的星線（給 HUD 的目標用：只給數量，不給位置）
    unwalkedFrom(id) { return this.edges().filter(([a, b]) => (a === id || b === id) && !this.get().lines.includes(pair(a, b))).length; },
    count() { const st = this.states(), v = Object.values(st); return { lit: v.filter((x) => x === "lit").length, rumor: v.filter((x) => x === "rumor").length, total: Object.keys(net().nodes).length, lines: this.get().lines.length }; },
    // 從酒館可以直接出發的星：點亮的委託時空（不是戰役、做好了、有地圖）
    canDepart(id) {
      const W = R.Commissions?.WORLDS?.[id];
      return !!(W && !W.campaign && W.ready !== false && !NO_DEPART.includes(id) && this.isLit(id));
    },
    node(id) { return net().nodes[id] || null; },
    rankOf(id) { const n = net().nodes[id]; if (!n) return "C"; const W = R.Commissions?.WORLDS?.[id]; return W?.rank || n.rank || (R.WorldNet.RINGS[Math.max(0, Math.min(5, Math.floor(n.ring || 0)))]?.rank) || "C"; },
    reset() { try { localStorage.removeItem(KEY); } catch (e) { /* 忽略 */ } },
  });

  // ===== 畫星空圖 =====
  //   mount(canvas, { sel, onPick(id) })：畫在一張 canvas 上；回傳 { redraw, select(id), destroy }
  const RING_R = (r) => 70 + r * 66, ELL = 0.8;
  const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  S.mount = function (cv, opt = {}) {
    const ctx = cv.getContext("2d"), N = net();
    const pos = {};
    for (const n of Object.values(N.nodes)) {
      const a = ((n.ang ?? hash(n.id) % 360) * Math.PI) / 180, rr = RING_R(n.ring ?? 0);
      pos[n.id] = { x: Math.cos(a) * rr, y: Math.sin(a) * rr * ELL };
    }
    // 使用者 12/28：星空圖很大，盡量不要重疊——太靠近的星互相推開一點（固定的結果，每次打開都一樣）
    { const ids = Object.keys(pos).sort(), MIN = 30;
      for (let it = 0; it < 60; it++) {
        let moved = false;
        for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
          const A = pos[ids[i]], B = pos[ids[j]], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 0.01;
          if (d >= MIN) continue;
          const push = (MIN - d) / 2, ux = d > 0.01 ? dx / d : 1, uy = d > 0.01 ? dy / d : 0;
          A.x -= ux * push; A.y -= uy * push; B.x += ux * push; B.y += uy * push; moved = true;
        }
        if (!moved) break;
      } }
    let st = S.states(), sel = opt.sel || null, hov = null, view = { x: 0, y: 0, k: 1 }, raf = 0, alive = true, fitK = 1, zoomed = false;
    const bg = [];
    { let s = 12345; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 260; i++) bg.push({ x: rnd(), y: rnd(), r: rnd() * 1.3 + 0.2, a: rnd() * 0.6 + 0.15, p: rnd() * 6 }); }
    const rankColor = (id) => { const rk = S.rankOf(id), i = ["C", "B", "A", "S", "SS", "SSS"].indexOf(rk); return R.WorldNet.RINGS[Math.max(0, i)]?.color || "#fff"; };
    function fit() {
      const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1;
      cv.width = Math.max(1, r.width * d); cv.height = Math.max(1, r.height * d); ctx.setTransform(d, 0, 0, d, 0, 0);
      // 鏡頭框住看得到的星（至少框住酒館附近一圈）
      let x0 = -RING_R(0.9), x1 = RING_R(0.9), y0 = -RING_R(0.9) * ELL, y1 = RING_R(0.9) * ELL;
      for (const id of Object.keys(st)) { const p = pos[id]; if (!p) continue; x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
      const pad = 46; view.k = fitK = Math.min((r.width - pad * 2) / (x1 - x0), (r.height - pad * 2) / (y1 - y0), 2.2); zoomed = false;
      view.x = r.width / 2 - ((x0 + x1) / 2) * view.k; view.y = r.height / 2 - ((y0 + y1) / 2) * view.k;
    }
    const scr = (p) => ({ x: view.x + p.x * view.k, y: view.y + p.y * view.k });
    function starShape(x, y, r, spikes = 4) {
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) { const a = -Math.PI / 2 + (i / (spikes * 2)) * Math.PI * 2, rr = i % 2 ? r * 0.38 : r; i ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
      ctx.closePath();
    }
    function draw(now) {
      if (!alive) return;
      const r = cv.getBoundingClientRect(), W = r.width, H = r.height;
      const g = ctx.createRadialGradient(view.x, view.y, 0, view.x, view.y, Math.max(W, H));
      g.addColorStop(0, "#1c1840"); g.addColorStop(0.5, "#0c0b22"); g.addColorStop(1, "#05040f");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      for (const b of bg) { ctx.globalAlpha = b.a * (0.7 + 0.3 * Math.sin(now / 900 + b.p)); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(b.x * W, b.y * H, b.r, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
      // 危險程度的光暈（圈）：很淡，只是提示「越外面越危險」
      for (let i = 0; i < 6; i++) {
        const rr = RING_R(i) * view.k; ctx.strokeStyle = R.WorldNet.RINGS[i].color; ctx.globalAlpha = 0.07; ctx.lineWidth = 18 * view.k;
        ctx.beginPath(); ctx.ellipse(view.x, view.y, rr, rr * ELL, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      // 星線：走過的＝亮線；從點亮的星出去、還沒走過的＝很淡的虛線
      const s0 = S.get(), focus = hov || sel;
      for (const [a, b] of S.edges()) {
        if (!st[a] || !st[b]) continue;
        const A = scr(pos[a]), B = scr(pos[b]), walked = S.all() || s0.lines.includes(pair(a, b)), on = focus && (a === focus || b === focus);
        ctx.setLineDash(walked ? [] : [3, 6]);
        ctx.strokeStyle = walked ? (on ? "rgba(255,240,190,.95)" : "rgba(190,210,255,.55)") : on ? "rgba(200,210,255,.45)" : "rgba(160,170,230,.18)";
        ctx.lineWidth = walked ? (on ? 2.2 : 1.4) : 1;
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
      }
      ctx.setLineDash([]);
      // 酒館：正中間的一點暖光
      { const c = scr({ x: 0, y: 0 }), gg = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 26); gg.addColorStop(0, "rgba(255,210,140,.95)"); gg.addColorStop(1, "rgba(255,170,80,0)"); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(c.x, c.y, 26, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffe2a8"; ctx.font = "700 11px 'Noto Sans TC', sans-serif"; ctx.textAlign = "center"; ctx.fillText("酒館", c.x, c.y + 24); }
      // 星
      ctx.textAlign = "center";
      const labels = [], stars = [];
      for (const [id, k] of Object.entries(st)) {
        const n = N.nodes[id], p = scr(pos[id]); if (!n) continue;
        const big = !n.transit, col = rankColor(id), tw = 0.85 + 0.15 * Math.sin(now / 500 + (hash(id) % 10));
        if (k === "rumor") {
          ctx.globalAlpha = 0.55; ctx.fillStyle = "#8a90c0"; ctx.beginPath(); ctx.arc(p.x, p.y, big ? 4 : 3, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 0.8; ctx.fillStyle = "#c8ccf0"; ctx.font = `700 ${big ? 12 : 10}px 'Noto Sans TC', sans-serif`; ctx.fillText("？", p.x, p.y - 7);
          ctx.globalAlpha = 1; continue;
        }
        const rr = (big ? 9 : 6) * (id === sel ? 1.35 : id === hov ? 1.15 : 1);
        const gl = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, rr * 3); gl.addColorStop(0, col); gl.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = 0.45 * tw; ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(p.x, p.y, rr * 3, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1; ctx.fillStyle = big ? "#fff" : "#dfe6ff"; starShape(p.x, p.y, rr, big ? 4 : 4); ctx.fill();
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, rr * 0.32, 0, Math.PI * 2); ctx.fill();
        if (id === sel) { ctx.strokeStyle = "#ffe2a8"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y, rr + 6 + Math.sin(now / 250) * 1.5, 0, Math.PI * 2); ctx.stroke(); }
        if (big || id === hov || id === sel || view.k > fitK * 1.7) labels.push({ id, n, p, rr, pri: id === sel ? 3 : id === hov ? 2 : big ? 1 : 0 });
        stars.push({ x: p.x, y: p.y, r: rr });
      }
      // 名字：照重要程度一個一個放（選中、滑鼠指著的先放），試下、上、右、左、斜角；都會蓋到別的名字或星就不寫（選中、指著的一定寫）
      labels.sort((a, b) => b.pri - a.pri || a.p.y - b.p.y);
      const boxes = [], hit = (b) => boxes.some((o) => b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y) || stars.some((st0) => st0.x > b.x - st0.r * 0.6 && st0.x < b.x + b.w + st0.r * 0.6 && st0.y > b.y - st0.r * 0.6 && st0.y < b.y + b.h + st0.r * 0.6);
      ctx.textBaseline = "middle";
      for (const L of labels) {
        ctx.font = `${L.id === L.sel ? 700 : L.pri === 3 ? 700 : 500} 11px 'Noto Sans TC', sans-serif`;
        const w = ctx.measureText(L.n.name).width + 4, h = 14, g0 = L.rr + 4, { x, y } = L.p;
        const C = [[x - w / 2, y + g0], [x - w / 2, y - g0 - h], [x + g0, y - h / 2], [x - g0 - w, y - h / 2], [x + g0 * 0.7, y + g0 * 0.7], [x - g0 * 0.7 - w, y + g0 * 0.7], [x + g0 * 0.7, y - g0 * 0.7 - h], [x - g0 * 0.7 - w, y - g0 * 0.7 - h]];
        let at = null;
        for (const [bx, by] of C) { const b = { x: bx, y: by, w, h }; if (!hit(b)) { at = b; break; } }
        if (!at) { if (L.pri < 2) continue; at = { x: C[0][0], y: C[0][1], w, h }; }
        boxes.push(at);
        if (L.pri >= 2) { ctx.fillStyle = "rgba(8,8,24,.75)"; ctx.fillRect(at.x - 2, at.y, at.w + 4, at.h); }
        ctx.fillStyle = L.pri >= 2 ? "#ffe2a8" : "rgba(235,238,255,.9)"; ctx.textAlign = "center"; ctx.fillText(L.n.name, at.x + at.w / 2, at.y + h / 2 + 0.5);
      }
      ctx.textBaseline = "alphabetic";
      raf = requestAnimationFrame(draw);
    }
    function pick(e) {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      let best = null, bd = 18;
      for (const id of Object.keys(st)) { const p = scr(pos[id]), d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; best = id; } }
      return best;
    }
    // ===== 縮放、拖曳（使用者 12/26：太密集、看不清楚出入口）=====
    //   滾輪＝以滑鼠為中心縮放；按住拖曳＝移動；兩指＝縮放；右下角的 ＋／－／⟲（回到全部）
    const KMIN = () => fitK * 0.7, KMAX = () => fitK * 7;
    function zoomAt(f, cx, cy) {
      const k = Math.max(KMIN(), Math.min(KMAX(), view.k * f)); if (k === view.k) return;
      view.x = cx - (cx - view.x) * (k / view.k); view.y = cy - (cy - view.y) * (k / view.k); view.k = k; zoomed = true;
    }
    const center = () => { const r = cv.getBoundingClientRect(); return [r.width / 2, r.height / 2]; };
    const onWheel = (e) => { e.preventDefault(); const r = cv.getBoundingClientRect(); zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top); };
    const ptrs = new Map(); let dragged = false, last = null, pinch = 0;
    const onDown = (e) => { ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); cv.setPointerCapture?.(e.pointerId); dragged = false; last = { x: e.clientX, y: e.clientY }; pinch = 0; };
    const onPMove = (e) => {
      if (!ptrs.has(e.pointerId)) { onMove(e); return; }
      ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (ptrs.size >= 2) {
        const [p1, p2] = [...ptrs.values()], d = Math.hypot(p1.x - p2.x, p1.y - p2.y), r = cv.getBoundingClientRect();
        if (pinch) zoomAt(d / pinch, (p1.x + p2.x) / 2 - r.left, (p1.y + p2.y) / 2 - r.top);
        pinch = d; dragged = true; return;
      }
      const dx = e.clientX - last.x, dy = e.clientY - last.y;
      if (!dragged && Math.hypot(dx, dy) < 5) return;
      dragged = true; view.x += dx; view.y += dy; last = { x: e.clientX, y: e.clientY }; zoomed = true; cv.style.cursor = "grabbing";
    };
    const onUp = (e) => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = 0; if (!ptrs.size) cv.style.cursor = "default"; };
    const onMove = (e) => { hov = pick(e); cv.style.cursor = hov ? "pointer" : "grab"; };
    const onClick = (e) => { if (dragged) { dragged = false; return; } const id = pick(e); if (!id) return; sel = id; opt.onPick?.(id, st[id]); };
    const onResize = () => { if (!zoomed) fit(); };
    cv.style.touchAction = "none";
    cv.addEventListener("wheel", onWheel, { passive: false });
    cv.addEventListener("pointerdown", onDown); cv.addEventListener("pointermove", onPMove); cv.addEventListener("pointerup", onUp); cv.addEventListener("pointercancel", onUp);
    cv.addEventListener("click", onClick); addEventListener("resize", onResize);
    // 縮放鈕
    let ui = null;
    if (cv.parentNode) {
      const wrap = document.createElement("div"); wrap.className = "star-wrap"; wrap.style.cssText = "position:relative";
      cv.parentNode.insertBefore(wrap, cv); wrap.appendChild(cv);
      ui = document.createElement("div"); ui.className = "star-zoom";
      ui.innerHTML = `<button type="button" data-z="in" title="放大">＋</button><button type="button" data-z="out" title="縮小">－</button><button type="button" data-z="fit" title="回到全部">⟲</button><span>滾輪縮放・拖曳移動</span>`;
      wrap.appendChild(ui);
      ui.addEventListener("click", (e) => { const b = e.target.closest("[data-z]"); if (!b) return; const [cx, cy] = center(); if (b.dataset.z === "in") zoomAt(1.4, cx, cy); else if (b.dataset.z === "out") zoomAt(1 / 1.4, cx, cy); else fit(); });
    }
    fit(); raf = requestAnimationFrame(draw);
    return {
      select(id) { sel = id; },
      screenOf(id) { return pos[id] ? scr(pos[id]) : null; },        // 測試用
      refresh() { st = S.states(); if (!zoomed) fit(); },
      zoom(f) { const [cx, cy] = center(); zoomAt(f, cx, cy); },          // 測試用
      destroy() { alive = false; cancelAnimationFrame(raf); cv.removeEventListener("wheel", onWheel); cv.removeEventListener("pointerdown", onDown); cv.removeEventListener("pointermove", onPMove); cv.removeEventListener("pointerup", onUp); cv.removeEventListener("click", onClick); removeEventListener("resize", onResize); },
      get states() { return st; },
    };
  };
})();
