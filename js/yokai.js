/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/yokai.js": "20261228194349" });
// 日式妖怪主題（大正日本的妖怪；使用者 12/28）的共用畫法：地面、町家、提燈、鳥居、櫻花、柳樹、太鼓橋、瀑布、月亮、人（方塊＋和服的特徵）
//   R.Yokai：{ D, ground, machiya, lantern, torii, sakura, willow, bridge, waterfall, moon, person, rr, hash }
//   之後的妖怪時空（百鬼夜行的帝都、酒吞童子的大江山…）、戰鬥場地 ykField 也放在這裡；數值、文字在 js/data/yokai.js
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = R.Data?.get("yokai");
  if (!D) return;
  const hash = (a, b) => (((a * 73856093) ^ (b * 19349663)) >>> 0);
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const shadow = (c, x, y, w, a = 0.2) => { c.fillStyle = `rgba(0,0,0,${a})`; c.beginPath(); c.ellipse(x, y, w, w * 0.3, 0, 0, Math.PI * 2); c.fill(); };

  // ===== 地面 =====
  //   stone 石疊（夜裡的青灰色）、steps 石階（坂道）、dirt 土、wood 木板（緣側）、water 水
  function ground(c, kind, x, y, w, h, now = 0) {
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    if (kind === "stone" || kind === "steps") {
      c.fillStyle = "#2e2c38"; c.fillRect(x, y, w, h);
      const T = kind === "steps" ? 60 : 46;
      for (let j = Math.floor(y / T); j * T < y + h; j++) for (let i = Math.floor(x / (T * 1.4)) - 1; i * T * 1.4 < x + w; i++) {
        const hh = hash(i, j), ox = (j % 2) * T * 0.7;
        c.fillStyle = hh % 3 === 0 ? "#3a3846" : hh % 3 === 1 ? "#363442" : "#33313e";
        rr(c, i * T * 1.4 + ox + 2, j * T + 2, T * 1.4 - 4, T - 4, 6); c.fill();
      }
      if (kind === "steps") { c.fillStyle = "rgba(0,0,0,.25)"; for (let j = Math.floor(y / 60); j * 60 < y + h; j++) c.fillRect(x, j * 60 + 54, w, 6); }
    } else if (kind === "dirt") {
      c.fillStyle = "#3a2e28"; c.fillRect(x, y, w, h);
      for (let k = 0; k < (w * h) / 9000; k++) { const hh = hash(k, 3); c.fillStyle = "rgba(80,60,50,.5)"; c.fillRect(x + (hh % w), y + ((hh >> 8) % h), 4, 3); }
    } else if (kind === "wood") {
      c.fillStyle = "#5a3e2a"; c.fillRect(x, y, w, h);
      c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 2; for (let yy = Math.floor(y / 22) * 22; yy < y + h; yy += 22) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }
    } else if (kind === "water") {
      c.fillStyle = "#14243a"; c.fillRect(x, y, w, h);
      c.strokeStyle = "rgba(140,190,240,.25)"; c.lineWidth = 2;
      for (let k = 0; k < 10; k++) { const yy = y + ((k * 37 + now / 40) % h); c.beginPath(); for (let xx = x; xx < x + w; xx += 24) c.lineTo(xx, yy + Math.sin(xx / 40 + now / 600 + k) * 3); c.stroke(); }
    }
    c.restore();
  }

  // ===== 場景物件 =====
  // 提燈（赤提燈）：lit＝亮著；s＝大小；text＝上面寫的字
  function lantern(c, x, y, lit = true, now = 0, s = 1, text = "", col = "#c8302a") {
    c.save();
    if (lit) { const g = c.createRadialGradient(x, y, 0, x, y, 70 * s); g.addColorStop(0, `rgba(255,170,90,${0.35 + 0.05 * Math.sin(now / 300 + x)})`); g.addColorStop(1, "rgba(255,170,90,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, 70 * s, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "#1a1210"; c.fillRect(x - 9 * s, y - 20 * s, 18 * s, 4 * s); c.fillRect(x - 9 * s, y + 16 * s, 18 * s, 4 * s);
    c.fillStyle = lit ? col : "#4a2a2a"; c.beginPath(); c.ellipse(x, y, 13 * s, 17 * s, 0, 0, Math.PI * 2); c.fill();
    if (lit) { c.fillStyle = "rgba(255,230,160,.35)"; c.beginPath(); c.ellipse(x - 3 * s, y - 3 * s, 6 * s, 10 * s, 0, 0, Math.PI * 2); c.fill(); }
    c.strokeStyle = "rgba(0,0,0,.3)"; c.lineWidth = 1; for (let k = -2; k <= 2; k++) { c.beginPath(); c.ellipse(x, y + k * 6 * s, 13 * s * Math.cos(k * 0.35), 1, 0, 0, Math.PI * 2); c.stroke(); }
    if (text) { c.fillStyle = lit ? "#1a0a08" : "#2a1a1a"; c.font = `900 ${Math.round(11 * s)}px 'Noto Sans TC',sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, x, y + 1); }
    c.restore();
  }
  // 町家：木格子、瓦屋頂、暖簾；w×h，(x, y)＝左上；lit＝窗格透出燈光
  function machiya(c, x, y, w, h, now = 0, o = {}) {
    const roof = o.roof || "#2a2a34", wall = o.wall || "#4a3426", lit = o.lit !== false;
    c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(x + 6, y + h - 6, w, 12);
    c.fillStyle = wall; c.fillRect(x, y + 30, w, h - 30);
    // 格子窗
    c.fillStyle = lit ? `rgba(255,190,110,${0.55 + 0.08 * Math.sin(now / 900 + x)})` : "#1a1410"; c.fillRect(x + 12, y + 46, w - 24, h * 0.4);
    c.fillStyle = "#2a1a10"; for (let xx = x + 16; xx < x + w - 14; xx += 9) c.fillRect(xx, y + 46, 3, h * 0.4);
    // 瓦屋頂（兩層）
    c.fillStyle = roof; c.beginPath(); c.moveTo(x - 14, y + 34); c.lineTo(x + w + 14, y + 34); c.lineTo(x + w - 6, y + 6); c.lineTo(x + 6, y + 6); c.closePath(); c.fill();
    c.strokeStyle = "rgba(255,255,255,.08)"; c.lineWidth = 2; for (let xx = x - 6; xx < x + w + 10; xx += 12) { c.beginPath(); c.moveTo(xx, y + 34); c.lineTo(xx + 4, y + 8); c.stroke(); }
    // 暖簾
    if (o.noren) {
      const nx = x + w / 2 - 40, ny = y + h * 0.4 + 46, sway = Math.sin(now / 700 + x) * 2;
      c.fillStyle = o.noren; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(nx + k * 20 + 1, ny); c.lineTo(nx + k * 20 + 19, ny); c.lineTo(nx + k * 20 + 19 + sway, ny + 34); c.lineTo(nx + k * 20 + 1 + sway, ny + 34); c.closePath(); c.fill(); }
      if (o.mark) { c.fillStyle = "#f4ecd8"; c.font = "900 16px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(o.mark, x + w / 2 + sway / 2, ny + 17); }
    }
  }
  // 鳥居：(x, y)＝兩根柱子中間的地面；w＝寬
  function torii(c, x, y, w = 150, h = 150, col = "#c8302a", glow = 0) {
    c.save();
    if (glow) { const g = c.createRadialGradient(x, y - h * 0.4, 0, x, y - h * 0.4, w); g.addColorStop(0, `rgba(255,140,90,${0.3 * glow})`); g.addColorStop(1, "rgba(255,140,90,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y - h * 0.4, w, 0, Math.PI * 2); c.fill(); }
    shadow(c, x - w * 0.38, y, 14); shadow(c, x + w * 0.38, y, 14);
    c.fillStyle = col; c.fillRect(x - w * 0.42, y - h, 14, h); c.fillRect(x + w * 0.42 - 14, y - h, 14, h);
    c.fillRect(x - w * 0.5, y - h * 0.78, w, 12);                       // 貫
    c.fillStyle = "#1a1a1e"; c.beginPath(); c.moveTo(x - w * 0.62, y - h - 8); c.quadraticCurveTo(x, y - h + 6, x + w * 0.62, y - h - 8); c.lineTo(x + w * 0.58, y - h + 8); c.quadraticCurveTo(x, y - h + 18, x - w * 0.58, y - h + 8); c.closePath(); c.fill();      // 笠木
    c.fillStyle = col; c.fillRect(x - w * 0.55, y - h + 8, w * 1.1, 10);
    c.restore();
  }
  // 櫻花樹（夜櫻：花瓣會飄）
  function sakura(c, x, y, s = 1, now = 0) {
    shadow(c, x, y + 4, 30 * s);
    c.strokeStyle = "#3a2620"; c.lineWidth = 9 * s; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 6 * s, y - 40 * s, x + 4 * s, y - 70 * s); c.stroke();
    c.lineWidth = 4 * s; c.beginPath(); c.moveTo(x, y - 40 * s); c.lineTo(x - 30 * s, y - 70 * s); c.moveTo(x + 2 * s, y - 50 * s); c.lineTo(x + 32 * s, y - 72 * s); c.stroke();
    for (const [dx, dy, r] of [[-30, -80, 30], [0, -96, 34], [30, -82, 30], [-12, -66, 26], [18, -64, 24]]) { c.fillStyle = "rgba(244,170,200,.9)"; c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "rgba(255,220,235,.7)"; for (let k = 0; k < 6; k++) { const hh = hash(k, Math.round(x)), t = ((now / 4000 + (hh % 100) / 100) % 1); c.beginPath(); c.ellipse(x - 40 * s + (hh % 80) * s + Math.sin(t * 6 + k) * 10, y - 90 * s + t * 120 * s, 3, 2, t * 4, 0, Math.PI * 2); c.fill(); }
  }
  // 柳樹（垂下來的枝條隨風擺）
  function willow(c, x, y, s = 1, now = 0) {
    shadow(c, x, y + 4, 26 * s);
    c.strokeStyle = "#2a2018"; c.lineWidth = 8 * s; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 80 * s); c.stroke();
    c.strokeStyle = "rgba(110,150,90,.85)"; c.lineWidth = 2;
    for (let k = -6; k <= 6; k++) { const bx = x + k * 7 * s, sw = Math.sin(now / 900 + k * 0.6) * 6 * s; c.beginPath(); c.moveTo(bx, y - 84 * s); c.quadraticCurveTo(bx + sw, y - 40 * s, bx + sw * 1.5 + k * 2 * s, y - 6 * s); c.stroke(); }
    c.fillStyle = "rgba(90,130,80,.8)"; c.beginPath(); c.ellipse(x, y - 86 * s, 50 * s, 14 * s, 0, 0, Math.PI * 2); c.fill();
  }
  // 太鼓橋（朱紅色的拱橋，橫跨在水上）：(x, y)＝橋的中心；w＝長
  function bridge(c, x, y, w = 240, h = 110) {
    c.fillStyle = "#5a2a1e"; c.beginPath(); c.moveTo(x - w / 2, y + h / 2); c.quadraticCurveTo(x, y - h * 0.15, x + w / 2, y + h / 2); c.lineTo(x + w / 2, y - h / 2); c.quadraticCurveTo(x, y - h * 1.15, x - w / 2, y - h / 2); c.closePath(); c.fill();
    c.fillStyle = "#7a4a32"; c.fillRect(x - w / 2 + 10, y - h / 2 + 4, w - 20, h - 8);
    c.strokeStyle = "rgba(0,0,0,.3)"; c.lineWidth = 2; for (let yy = y - h / 2 + 12; yy < y + h / 2 - 4; yy += 12) { c.beginPath(); c.moveTo(x - w / 2 + 12, yy); c.lineTo(x + w / 2 - 12, yy); c.stroke(); }
    c.fillStyle = "#c8302a"; for (const k of [-1, 1]) { c.fillRect(x + k * (w / 2 - 6) - 6, y - h / 2 - 10, 12, h + 20); }
    c.fillRect(x - w / 2, y - h / 2 - 12, w, 8); c.fillRect(x - w / 2, y + h / 2 + 4, w, 8);
    c.fillStyle = "#e8b04a"; for (const xx of [x - w / 2, x + w / 2]) for (const yy of [y - h / 2 - 16, y + h / 2]) { c.beginPath(); c.arc(xx, yy, 7, 0, Math.PI * 2); c.fill(); }      // 擬寶珠
  }
  // 瀑布：(x, y)＝上緣中間；w＝寬、h＝落差
  function waterfall(c, x, y, w, h, now = 0) {
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#6a8ab8"); g.addColorStop(1, "#c8e0f8"); c.fillStyle = g; c.fillRect(x - w / 2, y, w, h);
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 2;
    for (let k = 0; k < w / 10; k++) { const xx = x - w / 2 + k * 10 + 4, off = ((now / 6 + k * 37) % h); c.beginPath(); c.moveTo(xx, y + off); c.lineTo(xx, y + Math.min(h, off + 60)); c.stroke(); }
    c.fillStyle = "rgba(255,255,255,.35)"; for (let k = 0; k < 14; k++) { const hh = hash(k, 9), t = (now / 1400 + (hh % 100) / 100) % 1; c.beginPath(); c.arc(x - w / 2 + (hh % w), y + h - 10 - t * 40, 10 + t * 20, 0, Math.PI * 2); c.fill(); }      // 水霧
  }
  // 月亮（滿月＋光暈）
  function moon(c, x, y, r, now = 0) {
    const g = c.createRadialGradient(x, y, r * 0.8, x, y, r * 3); g.addColorStop(0, "rgba(255,240,200,.35)"); g.addColorStop(1, "rgba(255,240,200,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 3, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#fff4d8"; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.fillStyle = "rgba(220,200,160,.4)"; for (const [dx, dy, rr0] of [[-0.3, -0.2, 0.18], [0.25, 0.1, 0.14], [-0.05, 0.35, 0.1]]) { c.beginPath(); c.arc(x + dx * r, y + dy * r, rr0 * r, 0, Math.PI * 2); c.fill(); }
  }

  // ===== 人（方塊＋和服的特徵）=====
  //   kind：kimono（和服的領口）、oiran（花魁：髮簪、華麗的衣領）、mask（狐面）、tengu（天狗：紅臉長鼻）、neko（貓又：耳朵、兩條尾巴）、
  //         rokuro（轆轤首：伸長的脖子）、kasa（唐傘：頭上一把傘、一隻眼）、chochin（提燈小僧：提著燈籠）、hitotsume（一目小僧：一隻大眼）、kappa（河童：頭上的盤子）
  function person(c, x, y, kind, color = "#5a5a64", letter = "", s = 26, now = 0) {
    shadow(c, x, y + s * 0.95, s * 0.8, 0.18);
    if (kind === "rokuro") { const up = 40 + Math.sin(now / 900) * 10; c.strokeStyle = "#f4e8d8"; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y - s * 0.8); c.bezierCurveTo(x + 20, y - s - up * 0.4, x - 20, y - s - up * 0.8, x + 6, y - s - up); c.stroke(); rr(c, x - 12 + 6, y - s - up - 22, 24, 22, 6); c.fillStyle = "#f4e8d8"; c.fill(); c.fillStyle = "#1a1a1a"; c.fillRect(x + 6 - 6, y - s - up - 14, 3, 3); c.fillRect(x + 6 + 3, y - s - up - 14, 3, 3); }
    if (kind === "neko") { c.strokeStyle = color; c.lineWidth = 5; c.lineCap = "round"; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + s * 0.6, y + s * 0.5); c.quadraticCurveTo(x + s * 1.3, y + s * (0.2 + k * 0.2), x + s * 1.2 + Math.sin(now / 400 + k) * 4, y - s * 0.4 + k * 8); c.stroke(); } }
    rr(c, x - s * 0.8, y - s * 0.8, s * 1.6, s * 1.6, s * 0.25); c.fillStyle = "#fbf8f2"; c.fill(); c.lineWidth = 3; c.strokeStyle = color; c.stroke();
    // 和服的領口（交叉的衣領）
    if (["kimono", "oiran", "mask", "neko", "rokuro"].includes(kind)) { c.fillStyle = color; c.beginPath(); c.moveTo(x - s * 0.8, y + s * 0.3); c.lineTo(x, y + s * 0.8); c.lineTo(x + s * 0.8, y + s * 0.3); c.lineTo(x + s * 0.8, y + s * 0.8); c.lineTo(x - s * 0.8, y + s * 0.8); c.closePath(); c.fill(); c.strokeStyle = "#fbf8f2"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - s * 0.45, y + s * 0.45); c.lineTo(x, y + s * 0.8); c.lineTo(x + s * 0.45, y + s * 0.45); c.stroke(); }
    if (letter && kind !== "mask" && kind !== "hitotsume" && kind !== "kasa") { c.fillStyle = color; c.font = `900 ${Math.round(s * 0.62)}px 'Noto Sans TC',sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(letter, x, y - s * 0.1); }
    if (kind === "oiran") { c.fillStyle = "#1a1a1a"; c.beginPath(); c.ellipse(x, y - s * 0.95, s * 0.75, s * 0.32, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#e8b04a"; c.lineWidth = 3; for (const k of [-1, 1]) for (const d of [0.4, 0.7]) { c.beginPath(); c.moveTo(x + k * s * 0.2, y - s * 1.0); c.lineTo(x + k * s * (0.6 + d), y - s * (1.25 + d * 0.3)); c.stroke(); } c.fillStyle = "#c8302a"; c.beginPath(); c.arc(x, y - s * 1.15, s * 0.14, 0, Math.PI * 2); c.fill(); }
    if (kind === "mask") { c.fillStyle = "#fbf8f2"; c.beginPath(); c.moveTo(x - s * 0.55, y - s * 0.6); c.lineTo(x - s * 0.35, y - s * 1.15); c.lineTo(x - s * 0.1, y - s * 0.6); c.lineTo(x + s * 0.1, y - s * 0.6); c.lineTo(x + s * 0.35, y - s * 1.15); c.lineTo(x + s * 0.55, y - s * 0.6); c.closePath(); c.fill(); c.strokeStyle = "#c8302a"; c.lineWidth = 2; c.stroke(); c.strokeStyle = "#c8302a"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - s * 0.45, y - s * 0.25); c.quadraticCurveTo(x - s * 0.3, y - s * 0.4, x - s * 0.12, y - s * 0.28); c.moveTo(x + s * 0.12, y - s * 0.28); c.quadraticCurveTo(x + s * 0.3, y - s * 0.4, x + s * 0.45, y - s * 0.25); c.stroke(); c.fillStyle = "#c8302a"; c.beginPath(); c.arc(x, y - s * 0.05, s * 0.06, 0, Math.PI * 2); c.fill(); }
    if (kind === "tengu") { c.fillStyle = "#c83a2a"; c.beginPath(); c.moveTo(x - s * 0.1, y - s * 0.2); c.lineTo(x + s * 0.9, y - s * 0.05); c.lineTo(x - s * 0.1, y + s * 0.12); c.closePath(); c.fill(); c.fillStyle = "#1a1a1a"; c.fillRect(x - s * 0.35, y - s * 1.1, s * 0.7, s * 0.3); }
    if (kind === "neko") { c.fillStyle = color; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * 0.75, y - s * 0.6); c.lineTo(x + k * s * 0.55, y - s * 1.2); c.lineTo(x + k * s * 0.2, y - s * 0.8); c.closePath(); c.fill(); } }
    if (kind === "kasa") { c.fillStyle = "#c84a3a"; c.beginPath(); c.moveTo(x - s * 1.1, y - s * 0.6); c.quadraticCurveTo(x, y - s * 1.9, x + s * 1.1, y - s * 0.6); c.closePath(); c.fill(); c.strokeStyle = "#7a2a1a"; c.lineWidth = 1.5; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(x, y - s * 1.35); c.lineTo(x + k * s * 0.33, y - s * 0.62); c.stroke(); } c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(x, y - s * 0.05, s * 0.2, 0, Math.PI * 2); c.fill(); c.fillStyle = "#fbf8f2"; c.beginPath(); c.arc(x + s * 0.05, y - s * 0.1, s * 0.07, 0, Math.PI * 2); c.fill(); c.fillStyle = "#c8302a"; c.beginPath(); c.ellipse(x, y + s * 0.4, s * 0.12, s * 0.2, 0, 0, Math.PI); c.fill(); }
    if (kind === "hitotsume") { c.fillStyle = "#fbf8f2"; c.strokeStyle = "#1a1a1a"; c.lineWidth = 2; c.beginPath(); c.ellipse(x, y - s * 0.1, s * 0.4, s * 0.3, 0, 0, Math.PI * 2); c.fill(); c.stroke(); c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(x + Math.sin(now / 1200) * s * 0.12, y - s * 0.1, s * 0.16, 0, Math.PI * 2); c.fill(); c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(x, y - s * 0.75, s * 0.55, Math.PI, 0); c.fill(); }
    if (kind === "kappa") { c.fillStyle = "#e8f0e0"; c.beginPath(); c.ellipse(x, y - s * 0.85, s * 0.5, s * 0.16, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#3a8a5a"; c.lineWidth = 3; c.stroke(); c.fillStyle = "#e8c040"; c.beginPath(); c.moveTo(x - s * 0.2, y + s * 0.15); c.lineTo(x + s * 0.2, y + s * 0.15); c.lineTo(x, y + s * 0.35); c.closePath(); c.fill(); }
    if (kind === "chochin") { const lx = x + s * 1.05, ly = y + s * 0.1; c.strokeStyle = "#3a2a1a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + s * 0.7, y - s * 0.2); c.lineTo(lx, ly - s * 0.6); c.stroke(); lantern(c, lx, ly, true, now, 0.7, ""); }
  }

  R.Yokai = { D, ground, machiya, lantern, torii, sakura, willow, bridge, waterfall, moon, person, rr, hash, shadow };
})();
