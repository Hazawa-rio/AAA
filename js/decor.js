/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/decor.js": "20261223214558" });
// 地圖的分層貼圖（使用者 12/23：用分層貼圖讓地圖更有細節，不影響玩法）
//   只畫，不擋路、不能點、不影響任何判定。每張地圖套一個「主題」（設定在 js/data/decor.js），分四層：
//   1. 質感（grain／blot）：整張地面蓋一層很淡的顆粒和大塊的深淺斑，讓平塗的顏色有材質感
//   2. 陰影（ao）：牆邊、擋路的東西（solids）下緣和右緣加一道柔和的陰影，房間看起來有深度
//   3. 地面小物（props）：草叢、小花、石子、裂縫、紙屑、水漬……只撒在走得到的地方，避開 NPC、出口、門、可以撿的東西
//   4. 空氣（particles／vignette）：飄的灰塵、落葉、雪、泡泡、火星；畫面四周微微變暗
//   位置用地圖代號當種子，同一張地圖每次都一樣。之後想換成真的貼圖（圖片），只要把某一層換成畫圖片就好
(function () {
  const R = (window.RPG = window.RPG || {});
  const TAU = Math.PI * 2;
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), 1 | t); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const hash = (s) => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };

  // ===== 地面小物：每一種怎麼畫（x、y 是位置，s 是大小，a 是角度，c 是顏色，k 是 0～1 的隨機數）=====
  const PROPS = {
    tuft(c, p) { c.strokeStyle = p.c; c.lineWidth = 1.6; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(p.x + i * 2.4 * p.s, p.y); c.quadraticCurveTo(p.x + i * 3 * p.s, p.y - 5 * p.s, p.x + i * 4.2 * p.s + p.k * 2, p.y - (7 + Math.abs(2 - Math.abs(i)) * 2.5) * p.s); } c.stroke(); },
    flower(c, p) { c.fillStyle = p.c; for (let i = 0; i < 5; i++) { const a = p.a + (i * TAU) / 5; c.beginPath(); c.arc(p.x + Math.cos(a) * 2.6 * p.s, p.y + Math.sin(a) * 2.6 * p.s, 1.9 * p.s, 0, TAU); c.fill(); } c.fillStyle = "rgba(255,230,120,.95)"; c.beginPath(); c.arc(p.x, p.y, 1.4 * p.s, 0, TAU); c.fill(); },
    clover(c, p) { c.fillStyle = p.c; for (let i = 0; i < 3; i++) { const a = p.a + (i * TAU) / 3; c.beginPath(); c.arc(p.x + Math.cos(a) * 2.2 * p.s, p.y + Math.sin(a) * 2.2 * p.s, 2.2 * p.s, 0, TAU); c.fill(); } },
    pebble(c, p) { c.fillStyle = "rgba(0,0,0,.12)"; c.beginPath(); c.ellipse(p.x + 1, p.y + 1.5, 3.4 * p.s, 2.2 * p.s, p.a, 0, TAU); c.fill(); c.fillStyle = p.c; c.beginPath(); c.ellipse(p.x, p.y, 3.2 * p.s, 2.2 * p.s, p.a, 0, TAU); c.fill(); c.fillStyle = "rgba(255,255,255,.25)"; c.beginPath(); c.ellipse(p.x - 0.8 * p.s, p.y - 0.7 * p.s, 1.2 * p.s, 0.7 * p.s, p.a, 0, TAU); c.fill(); },
    leaf(c, p) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.beginPath(); c.ellipse(0, 0, 4.2 * p.s, 1.9 * p.s, 0, 0, TAU); c.fill(); c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 0.7; c.beginPath(); c.moveTo(-4 * p.s, 0); c.lineTo(4 * p.s, 0); c.stroke(); c.restore(); },
    twig(c, p) { c.strokeStyle = p.c; c.lineWidth = 1.4; c.beginPath(); c.moveTo(p.x - Math.cos(p.a) * 7 * p.s, p.y - Math.sin(p.a) * 7 * p.s); c.lineTo(p.x + Math.cos(p.a) * 7 * p.s, p.y + Math.sin(p.a) * 7 * p.s); c.moveTo(p.x, p.y); c.lineTo(p.x + Math.cos(p.a + 0.7) * 4 * p.s, p.y + Math.sin(p.a + 0.7) * 4 * p.s); c.stroke(); },
    crack(c, p) { c.strokeStyle = p.c; c.lineWidth = 1; c.beginPath(); let x = p.x, y = p.y, a = p.a; c.moveTo(x, y); for (let i = 0; i < 4; i++) { a += (p.k - 0.5) * 1.6 + (i % 2 ? 0.5 : -0.5); x += Math.cos(a) * 6 * p.s; y += Math.sin(a) * 6 * p.s; c.lineTo(x, y); } c.stroke(); },
    stain(c, p) { c.fillStyle = p.c; c.beginPath(); c.ellipse(p.x, p.y, 9 * p.s, 6 * p.s, p.a, 0, TAU); c.fill(); c.beginPath(); c.ellipse(p.x + 6 * p.s, p.y + 2 * p.s, 4 * p.s, 3 * p.s, p.a, 0, TAU); c.fill(); },
    puddle(c, p) { c.fillStyle = p.c; c.beginPath(); c.ellipse(p.x, p.y, 13 * p.s, 5.5 * p.s, 0, 0, TAU); c.fill(); c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1; c.beginPath(); c.ellipse(p.x - 3 * p.s, p.y - 1.5 * p.s, 5 * p.s, 1.6 * p.s, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); },
    dust(c, p) { c.fillStyle = p.c; for (let i = 0; i < 5; i++) { const a = p.a + i * 1.3, r = (2 + i * 1.6) * p.s; c.fillRect(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 1.3, 1.3); } },
    paper(c, p) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = "rgba(0,0,0,.12)"; c.fillRect(-4 * p.s + 1, -3 * p.s + 1, 8 * p.s, 6 * p.s); c.fillStyle = p.c; c.fillRect(-4 * p.s, -3 * p.s, 8 * p.s, 6 * p.s); c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(-2.5 * p.s, -1.2 * p.s, 5 * p.s, 0.7); c.fillRect(-2.5 * p.s, 0.6 * p.s, 3.5 * p.s, 0.7); c.restore(); },
    confetti(c, p) { for (let i = 0; i < 4; i++) { const a = p.a + i * 1.7, r = (3 + i * 3) * p.s; c.save(); c.translate(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); c.rotate(a * 2); c.fillStyle = `hsla(${(p.k * 360 + i * 80) % 360},75%,62%,.75)`; c.fillRect(-1.6, -0.9, 3.2, 1.8); c.restore(); } },
    drift(c, p) { c.fillStyle = "rgba(120,140,170,.16)"; c.beginPath(); c.ellipse(p.x + 1, p.y + 2, 13 * p.s, 4.5 * p.s, 0, 0, TAU); c.fill(); c.fillStyle = p.c; c.beginPath(); c.ellipse(p.x, p.y, 12 * p.s, 4 * p.s, 0, 0, TAU); c.fill(); },
    sparkle(c, p) { c.fillStyle = p.c; c.fillRect(p.x - 0.6, p.y - 2.2 * p.s, 1.2, 4.4 * p.s); c.fillRect(p.x - 2.2 * p.s, p.y - 0.6, 4.4 * p.s, 1.2); },
    prints(c, p) { c.fillStyle = p.c; for (let i = 0; i < 3; i++) { const d = i * 9 * p.s, side = i % 2 ? 2.5 : -2.5; c.beginPath(); c.ellipse(p.x + Math.cos(p.a) * d - Math.sin(p.a) * side, p.y + Math.sin(p.a) * d + Math.cos(p.a) * side, 2.2 * p.s, 1.3 * p.s, p.a, 0, TAU); c.fill(); } },
    moss(c, p) { c.fillStyle = p.c; for (let i = 0; i < 4; i++) { const a = p.a + i * 1.6; c.beginPath(); c.arc(p.x + Math.cos(a) * 3 * p.s, p.y + Math.sin(a) * 2 * p.s, (2.4 + (i % 2)) * p.s, 0, TAU); c.fill(); } },
    root(c, p) { c.strokeStyle = p.c; c.lineWidth = 2 * p.s; c.lineCap = "round"; c.beginPath(); c.moveTo(p.x - 10 * p.s, p.y); c.bezierCurveTo(p.x - 4 * p.s, p.y - 5 * p.s, p.x + 3 * p.s, p.y + 5 * p.s, p.x + 11 * p.s, p.y + (p.k - 0.5) * 6); c.stroke(); c.lineCap = "butt"; },
    shroom(c, p) { c.fillStyle = "rgba(240,230,210,.85)"; c.fillRect(p.x - 0.8 * p.s, p.y - 3 * p.s, 1.6 * p.s, 3.2 * p.s); c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y - 3 * p.s, 3 * p.s, Math.PI, 0); c.fill(); },
    shell(c, p) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.beginPath(); c.moveTo(0, 2 * p.s); c.arc(0, 2 * p.s, 4 * p.s, Math.PI * 1.1, Math.PI * 1.9); c.closePath(); c.fill(); c.strokeStyle = "rgba(0,0,0,.15)"; c.lineWidth = 0.6; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(0, 2 * p.s); c.lineTo(i * 2.4 * p.s, -1.5 * p.s); c.stroke(); } c.restore(); },
    ripple(c, p) { c.strokeStyle = p.c; c.lineWidth = 1; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(p.x - 12 * p.s, p.y + i * 4 * p.s); c.quadraticCurveTo(p.x, p.y + i * 4 * p.s - 3 * p.s, p.x + 12 * p.s, p.y + i * 4 * p.s); c.stroke(); } },
    scuff(c, p) { c.strokeStyle = p.c; c.lineWidth = 1.2; c.beginPath(); c.moveTo(p.x - Math.cos(p.a) * 6 * p.s, p.y - Math.sin(p.a) * 6 * p.s); c.lineTo(p.x + Math.cos(p.a) * 6 * p.s, p.y + Math.sin(p.a) * 6 * p.s); c.stroke(); c.beginPath(); c.moveTo(p.x - Math.cos(p.a) * 3 * p.s + 2, p.y - Math.sin(p.a) * 3 * p.s + 2); c.lineTo(p.x + Math.cos(p.a) * 4 * p.s + 2, p.y + Math.sin(p.a) * 4 * p.s + 2); c.stroke(); },
    knot(c, p) { c.strokeStyle = p.c; c.lineWidth = 1; c.beginPath(); c.ellipse(p.x, p.y, 3.2 * p.s, 1.8 * p.s, 0, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(p.x, p.y, 6 * p.s, 3 * p.s, 0, 0.3, Math.PI - 0.3); c.stroke(); },
    talisman(c, p) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.fillRect(-2.4 * p.s, -6 * p.s, 4.8 * p.s, 12 * p.s); c.fillStyle = "rgba(170,20,20,.55)"; c.fillRect(-0.6 * p.s, -4.5 * p.s, 1.2 * p.s, 9 * p.s); c.fillRect(-1.6 * p.s, -2 * p.s, 3.2 * p.s, 0.9 * p.s); c.restore(); },
    bone(c, p) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.fillRect(-4 * p.s, -0.9 * p.s, 8 * p.s, 1.8 * p.s); for (const sx of [-4, 4]) for (const sy of [-1.2, 1.2]) { c.beginPath(); c.arc(sx * p.s, sy * p.s, 1.3 * p.s, 0, TAU); c.fill(); } c.restore(); },
    cable(c, p) { c.strokeStyle = p.c; c.lineWidth = 2; c.beginPath(); c.moveTo(p.x - 18 * p.s, p.y); c.bezierCurveTo(p.x - 6 * p.s, p.y - 8 * p.s * (p.k - 0.5), p.x + 6 * p.s, p.y + 10 * p.s * (p.k - 0.5), p.x + 18 * p.s, p.y + 3 * p.s); c.stroke(); },
    rune(c, p) { c.strokeStyle = p.c; c.lineWidth = 1; c.beginPath(); c.arc(p.x, p.y, 5 * p.s, 0, TAU); c.moveTo(p.x - 3 * p.s, p.y); c.lineTo(p.x + 3 * p.s, p.y); c.moveTo(p.x, p.y - 3 * p.s); c.lineTo(p.x, p.y + 3 * p.s); c.stroke(); },
    petal(c, p) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.beginPath(); c.ellipse(0, 0, 2.4 * p.s, 1.4 * p.s, 0, 0, TAU); c.fill(); c.restore(); },
    coral(c, p) { c.strokeStyle = p.c; c.lineWidth = 1.6 * p.s; c.lineCap = "round"; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x, p.y - 6 * p.s); c.moveTo(p.x, p.y - 3 * p.s); c.lineTo(p.x - 3 * p.s, p.y - 7 * p.s); c.moveTo(p.x, p.y - 4 * p.s); c.lineTo(p.x + 3.5 * p.s, p.y - 8 * p.s); c.stroke(); c.lineCap = "butt"; },
    pixel(c, p) { c.fillStyle = p.c; const n = 1 + Math.floor(p.k * 3); for (let i = 0; i < n; i++) c.fillRect(Math.round(p.x + i * 4), Math.round(p.y + (i % 2) * 4), 3, 3); },
    ash(c, p) { c.fillStyle = p.c; for (let i = 0; i < 6; i++) { const a = p.a + i * 1.1, r = (1 + i * 1.8) * p.s; c.beginPath(); c.arc(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.6, 1 + (i % 2) * 0.6, 0, TAU); c.fill(); } },
  };

  // ===== 空氣裡飄的東西（畫在畫面範圍裡，位置用時間算，不用記狀態）=====
  const AIR = {
    dust(c, x, y, k, t) { c.fillStyle = `rgba(255,250,235,${0.25 + 0.2 * Math.sin(t / 900 + k * 9)})`; c.beginPath(); c.arc(x, y, 1.2 + k, 0, TAU); c.fill(); },
    leaf(c, x, y, k, t, col) { c.save(); c.translate(x, y); c.rotate(t / 700 + k * 6); c.fillStyle = col || "rgba(150,170,60,.55)"; c.beginPath(); c.ellipse(0, 0, 4, 1.8, 0, 0, TAU); c.fill(); c.restore(); },
    petal(c, x, y, k, t) { c.save(); c.translate(x, y); c.rotate(t / 600 + k * 6); c.fillStyle = "rgba(250,190,210,.7)"; c.beginPath(); c.ellipse(0, 0, 3, 1.6, 0, 0, TAU); c.fill(); c.restore(); },
    snow(c, x, y, k) { c.fillStyle = "rgba(255,255,255,.75)"; c.beginPath(); c.arc(x, y, 1.2 + k * 1.6, 0, TAU); c.fill(); },
    bubble(c, x, y, k) { c.strokeStyle = "rgba(200,235,255,.45)"; c.lineWidth = 1; c.beginPath(); c.arc(x, y, 2 + k * 3, 0, TAU); c.stroke(); },
    ember(c, x, y, k, t) { c.fillStyle = `rgba(255,${150 + k * 80 | 0},60,${0.5 + 0.4 * Math.sin(t / 200 + k * 7)})`; c.fillRect(x, y, 2, 2); },
    firefly(c, x, y, k, t) { const a = 0.25 + 0.6 * Math.max(0, Math.sin(t / 700 + k * 11)); c.fillStyle = `rgba(220,255,140,${a})`; c.beginPath(); c.arc(x, y, 1.8, 0, TAU); c.fill(); c.fillStyle = `rgba(220,255,140,${a * 0.2})`; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill(); },
    spark(c, x, y, k, t) { c.fillStyle = `rgba(160,240,255,${0.2 + 0.5 * Math.max(0, Math.sin(t / 500 + k * 13))})`; c.fillRect(x, y, 2, 2); },
    ash(c, x, y, k) { c.fillStyle = `rgba(60,55,60,${0.25 + k * 0.25})`; c.fillRect(x, y, 2, 2); },
    confetti(c, x, y, k, t) { c.save(); c.translate(x, y); c.rotate(t / 300 + k * 8); c.fillStyle = `hsla(${k * 360},80%,62%,.7)`; c.fillRect(-2, -1, 4, 2); c.restore(); },
  };
  // 每一種的動法：vx、vy（像素／秒）、搖擺
  const MOTION = { dust: [6, -4, 12], leaf: [26, 22, 18], petal: [20, 18, 14], snow: [8, 40, 10], bubble: [0, -26, 8], ember: [4, -30, 10], firefly: [0, 0, 22], spark: [0, 0, 6], ash: [10, 14, 8], confetti: [6, 30, 16] };

  // ===== 質感的圖樣（一個主題做一次）=====
  const patCache = {};
  function grainPattern(ctx, key, col) {
    if (patCache[key]) return patCache[key];
    const cv = document.createElement("canvas"); cv.width = cv.height = 192;
    const g = cv.getContext("2d"), r = rng(hash(key)), img = g.createImageData(192, 192);
    for (let i = 0; i < img.data.length; i += 4) { const v = r(); const light = v > 0.5; img.data[i] = img.data[i + 1] = img.data[i + 2] = light ? 255 : 0; img.data[i + 3] = (Math.abs(v - 0.5) * 2) ** 3 * 255; }
    g.putImageData(img, 0, 0);
    return (patCache[key] = ctx.createPattern(cv, "repeat"));
  }
  function blotPattern(ctx, key) {
    if (patCache["b" + key]) return patCache["b" + key];
    const S = 640, cv = document.createElement("canvas"); cv.width = cv.height = S;
    const g = cv.getContext("2d"), r = rng(hash("blot" + key));
    for (let i = 0; i < 26; i++) {
      const x = r() * S, y = r() * S, rad = 40 + r() * 130, dark = r() < 0.55;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {      // 四邊接得起來
        const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, rad);
        gr.addColorStop(0, dark ? "rgba(0,0,0,.5)" : "rgba(255,255,255,.45)"); gr.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = gr; g.fillRect(x + ox - rad, y + oy - rad, rad * 2, rad * 2);
      }
    }
    return (patCache["b" + key] = ctx.createPattern(cv, "repeat"));
  }

  // ===== 建立一張地圖的裝飾 =====
  // opt：{ key, MAP, blocked(x,y,h), avoid:[{x,y}] }
  function create(cfg, opt) {
    const th = Object.assign({}, R.Decor.THEMES[cfg.theme] || {}, cfg);
    const { MAP, blocked } = opt, W = MAP.w, H = MAP.h, r = rng(hash(opt.key));
    const free = (x, y, h) => { try { return !blocked(x, y, h); } catch (e) { return false; } };
    const avoid = opt.avoid.filter((p) => p && Number.isFinite(p.x) && Number.isFinite(p.y));
    const far = (x, y) => avoid.every((p) => (p.x - x) ** 2 + (p.y - y) ** 2 > 50 * 50);
    // 地面小物：抖動網格取樣
    const CELL = 256, buckets = new Map(), props = th.props || [];
    const total = props.reduce((s, p) => s + p[1], 0), step = th.step || 70;
    let count = 0;
    if (total > 0 || th.zones?.length) for (let gy = 0; gy < H; gy += step) for (let gx = 0; gx < W; gx += step) {
      if (r() > (th.density ?? 0.5)) continue;
      const x = gx + r() * step, y = gy + r() * step;
      if (!free(x, y, 6) || !far(x, y)) continue;
      // zones：地圖上某一塊用另一組小物（例如奇儂鎮城牆外的草原）
      const z = (th.zones || []).find((z) => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h);
      const set = z ? z.props : props, tot = z ? z.props.reduce((s, p) => s + p[1], 0) : total;
      if (z && z.density != null && r() > z.density / (th.density ?? 0.5)) continue;
      if (!tot) continue;
      let q = r() * tot, def = set[0]; for (const p of set) { q -= p[1]; if (q <= 0) { def = p; break; } }
      const cols = def[2] || ["rgba(0,0,0,.2)"];
      const p = { t: def[0], x, y, s: (def[3] || 1) * (0.75 + r() * 0.5), a: r() * TAU, k: r(), c: cols[Math.floor(r() * cols.length)] };
      // 成群：草叢、花、石子常常幾個在一起
      const group = def[4] || 1;
      for (let i = 0; i < group; i++) {
        const q2 = i ? Object.assign({}, p, { x: x + (r() - 0.5) * 34, y: y + (r() - 0.5) * 22, a: r() * TAU, k: r(), s: p.s * (0.7 + r() * 0.5) }) : p;
        if (i && (!free(q2.x, q2.y, 5) || !far(q2.x, q2.y))) continue;
        const bk = `${Math.floor(q2.x / CELL)},${Math.floor(q2.y / CELL)}`;
        if (!buckets.has(bk)) buckets.set(bk, []);
        buckets.get(bk).push(q2); count++;
      }
    }
    // 牆邊的陰影：走得到的長方形，邊外面走不到的那幾段
    const edges = [];
    if (th.edge && MAP.walk?.length && MAP.indoor) {
      const out = (x, y) => !free(x, y, 1);
      for (const w of MAP.walk) {
        if (w.w < 30 || w.h < 30) continue;
        const sides = [["top", w.x, w.y, w.w, 1, 0, -3], ["bottom", w.x, w.y + w.h, w.w, 1, 0, 3], ["left", w.x, w.y, w.h, 0, -3, 0], ["right", w.x + w.w, w.y, w.h, 0, 3, 0]];
        for (const [side, sx, sy, len, horiz, ox, oy] of sides) {
          let run = null;
          for (let d = 0; d <= len; d += 12) {
            const px = horiz ? sx + d : sx, py = horiz ? sy : sy + d;
            const inside = free(px - ox * 3, py - oy * 3, 1);
            if (inside && out(px + ox, py + oy)) { if (!run) run = { side, x: px, y: py, d0: d }; run.d1 = d; }
            else if (run) { edges.push(run); run = null; }
          }
          if (run) edges.push(run);
        }
      }
    }
    const solids = th.ao ? (MAP.solids || []).filter((s) => s.w > 8 && s.h > 8 && s.w < W * 0.9) : [];
    const air = th.air ? Array.from({ length: th.air[1] || 30 }, () => ({ k: r(), x: r(), y: r(), sp: 0.6 + r() * 0.8, ph: r() * TAU })) : [];

    return {
      count,
      // 第 1～3 層：畫在地板上（玩家、NPC、魔物之下）
      under(ctx, now, x0, y0, VW, VH) {
        if (th.grain) {
          ctx.save(); ctx.globalAlpha = th.grain; ctx.globalCompositeOperation = th.grainMode || "overlay";
          ctx.fillStyle = grainPattern(ctx, cfg.theme || opt.key); ctx.fillRect(x0, y0, VW, VH); ctx.restore();
        }
        if (th.blot) {
          ctx.save(); ctx.globalAlpha = th.blot; ctx.globalCompositeOperation = "soft-light";
          ctx.fillStyle = blotPattern(ctx, opt.key); ctx.fillRect(x0, y0, VW, VH); ctx.restore();
        }
        // 陰影
        const sh = th.edge || 0;
        if (sh) for (const e of edges) {
          const L = e.d1 - e.d0 + 12, d = e.side === "top" ? 22 : e.side === "bottom" ? 7 : 11;
          let x, y, w, h, g;
          if (e.side === "top") { x = e.x - 6; y = e.y; w = L; h = d; g = ctx.createLinearGradient(0, y, 0, y + h); }
          else if (e.side === "bottom") { x = e.x - 6; y = e.y - d; w = L; h = d; g = ctx.createLinearGradient(0, y + h, 0, y); }
          else if (e.side === "left") { x = e.x; y = e.y - 6; w = d; h = L; g = ctx.createLinearGradient(x, 0, x + w, 0); }
          else { x = e.x - d; y = e.y - 6; w = d; h = L; g = ctx.createLinearGradient(x + w, 0, x, 0); }
          if (x > x0 + VW || x + w < x0 || y > y0 + VH || y + h < y0) continue;
          g.addColorStop(0, `rgba(0,0,0,${sh})`); g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
        }
        if (th.ao) for (const s of solids) {
          if (s.x > x0 + VW || s.x + s.w + 12 < x0 || s.y > y0 + VH || s.y + s.h + 16 < y0) continue;
          let g = ctx.createLinearGradient(0, s.y + s.h, 0, s.y + s.h + 14);
          g.addColorStop(0, `rgba(0,0,0,${th.ao})`); g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g; ctx.fillRect(s.x + 4, s.y + s.h, s.w, 14);
          g = ctx.createLinearGradient(s.x + s.w, 0, s.x + s.w + 9, 0);
          g.addColorStop(0, `rgba(0,0,0,${th.ao * 0.7})`); g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g; ctx.fillRect(s.x + s.w, s.y + 6, 9, s.h);
        }
        // 地面小物
        const c0 = Math.floor((x0 - 20) / CELL), c1 = Math.floor((x0 + VW + 20) / CELL), r0 = Math.floor((y0 - 20) / CELL), r1 = Math.floor((y0 + VH + 20) / CELL);
        ctx.save(); if (th.propAlpha) ctx.globalAlpha = th.propAlpha;
        for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) {
          const L = buckets.get(`${cx},${cy}`); if (!L) continue;
          for (const p of L) PROPS[p.t]?.(ctx, p);
        }
        ctx.restore();
      },
      // 第 4 層：空氣（畫在玩家之下、時空自己的黑暗之下）
      air(ctx, now, x0, y0, VW, VH) {
        if (!air.length) return;
        const [kind, , col] = th.air, mv = MOTION[kind] || [0, 0, 8], t = now / 1000, f = AIR[kind];
        if (!f) return;
        for (const a of air) {
          const x = x0 + ((((a.x * (VW + 80) + mv[0] * t * a.sp + Math.sin(t * 0.8 + a.ph) * mv[2]) % (VW + 80)) + (VW + 80)) % (VW + 80)) - 40;
          const y = y0 + ((((a.y * (VH + 80) + mv[1] * t * a.sp + Math.cos(t * 0.7 + a.ph) * mv[2] * 0.6) % (VH + 80)) + (VH + 80)) % (VH + 80)) - 40;
          f(ctx, x, y, a.k, now, col);
        }
      },
      // 畫面四周微微變暗（在最上面；有自己的黑暗的時空設 0）
      over(ctx, now, x0, y0, VW, VH) {
        if (!th.vignette) return;
        const g = ctx.createRadialGradient(x0 + VW / 2, y0 + VH / 2, Math.min(VW, VH) * 0.45, x0 + VW / 2, y0 + VH / 2, Math.max(VW, VH) * 0.75);
        g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(${th.tint || "0,0,0"},${th.vignette})`);
        ctx.fillStyle = g; ctx.fillRect(x0, y0, VW, VH);
      },
    };
  }

  R.Decor = {
    PROPS, AIR,
    THEMES: {},          // 主題（在 js/data/decor.js 的 decor.themes）
    // 找這張地圖的設定：先找「代號/場景」，再找代號；設成 null＝不裝飾
    configFor(key) {
      const D = R.Data?.get?.("decor") || {}, maps = D.maps || {};
      this.THEMES = D.themes || this.THEMES;
      if (key in maps) return maps[key];
      const base = key.split("/")[0];
      if (base in maps && !(maps[base] && maps[base].scenesOwn)) return maps[base];
      return undefined;
    },
    setup(opt) {
      const cfg = this.configFor(opt.key);
      if (!cfg || !cfg.theme) return null;
      try { return create(cfg, opt); } catch (e) { console.warn("裝飾失敗", opt.key, e); return null; }
    },
  };
})();
