/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/yokai.js": "20261230094122" });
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

  // 瓦斯燈（大正的街燈）
  function gasLamp(c, x, y, now = 0, on = true) {
    shadow(c, x, y + 4, 12);
    c.fillStyle = "#2a2a32"; c.fillRect(x - 4, y - 110, 8, 114); c.fillRect(x - 10, y - 4, 20, 8);
    if (on) { const g = c.createRadialGradient(x, y - 120, 0, x, y - 120, 90); g.addColorStop(0, `rgba(255,220,140,${0.4 + 0.05 * Math.sin(now / 400 + x)})`); g.addColorStop(1, "rgba(255,220,140,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y - 120, 90, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "#2a2a32"; c.beginPath(); c.moveTo(x - 14, y - 112); c.lineTo(x + 14, y - 112); c.lineTo(x + 10, y - 136); c.lineTo(x - 10, y - 136); c.closePath(); c.fill();
    c.fillStyle = on ? "#ffe8a8" : "#5a5a5a"; c.fillRect(x - 8, y - 132, 16, 18); c.fillStyle = "#2a2a32"; c.beginPath(); c.moveTo(x - 14, y - 136); c.lineTo(x, y - 148); c.lineTo(x + 14, y - 136); c.closePath(); c.fill();
  }
  // 洋館（大正的紅磚建築）：x, y＝左上
  function brick(c, x, y, w, h, now = 0, sign = "") {
    c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(x + 6, y + h - 6, w, 12);
    c.fillStyle = "#7a3a2a"; c.fillRect(x, y + 20, w, h - 20);
    c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 1; for (let yy = y + 26; yy < y + h; yy += 10) { c.beginPath(); c.moveTo(x, yy); c.lineTo(x + w, yy); c.stroke(); }
    c.fillStyle = "#e8e0d0"; c.fillRect(x - 6, y + 14, w + 12, 10); c.fillRect(x - 6, y + h - 10, w + 12, 10);
    for (let xx = x + 18; xx < x + w - 30; xx += 46) { c.fillStyle = `rgba(255,210,140,${0.5 + 0.1 * Math.sin(now / 900 + xx)})`; c.fillRect(xx, y + 40, 26, 40); c.fillStyle = "#e8e0d0"; c.fillRect(xx - 3, y + 36, 32, 5); c.fillStyle = "#2a1a10"; c.fillRect(xx + 12, y + 40, 2, 40); }
    if (sign) { c.fillStyle = "#1a1a1e"; c.fillRect(x + w / 2 - 50, y - 6, 100, 22); c.fillStyle = "#ffd890"; c.font = "900 12px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(sign, x + w / 2, y + 5); }
  }

  // 竹子（竹林）、杉樹（鞍馬山）
  function bamboo(c, x, y, s = 1, now = 0) {
    shadow(c, x, y + 2, 14 * s, 0.15);
    for (let k = -1; k <= 1; k++) { const bx = x + k * 12 * s, sw = Math.sin(now / 1200 + x / 50 + k) * 4 * s, h = (150 + (hash(Math.round(x), k + 5) % 50)) * s;
      c.strokeStyle = "#5a8a4a"; c.lineWidth = 7 * s; c.beginPath(); c.moveTo(bx, y); c.quadraticCurveTo(bx, y - h / 2, bx + sw, y - h); c.stroke();
      c.strokeStyle = "#3a6a2e"; c.lineWidth = 2; for (let j = 1; j < 5; j++) { const yy = y - (h * j) / 5; c.beginPath(); c.moveTo(bx - 4 * s + (sw * j) / 5, yy); c.lineTo(bx + 4 * s + (sw * j) / 5, yy); c.stroke(); }
      c.fillStyle = "rgba(110,160,80,.85)"; for (let j = 0; j < 3; j++) { c.beginPath(); c.ellipse(bx + sw + (j - 1) * 14 * s, y - h + j * 10 * s, 16 * s, 4 * s, (j - 1) * 0.6, 0, Math.PI * 2); c.fill(); } }
  }
  function cedar(c, x, y, s = 1) { shadow(c, x, y + 4, 24 * s); c.fillStyle = "#3a2a1a"; c.fillRect(x - 5 * s, y - 20 * s, 10 * s, 24 * s); c.fillStyle = "#1e3a2a"; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x - (34 - k * 7) * s, y - (14 + k * 26) * s); c.lineTo(x, y - (60 + k * 26) * s); c.lineTo(x + (34 - k * 7) * s, y - (14 + k * 26) * s); c.closePath(); c.fill(); } }
  // 土俵（相撲的圓圈）：(x, y)＝中心
  function dohyo(c, x, y, r, now = 0) {
    c.fillStyle = "#c8a878"; rr(c, x - r - 60, y - r - 60, (r + 60) * 2, (r + 60) * 2, 10); c.fill();
    c.fillStyle = "#d8bc8c"; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#8a7a4a"; c.lineWidth = 14; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();      // 俵
    c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 2; for (let k = 0; k < 40; k++) { const a = (k / 40) * Math.PI * 2; c.beginPath(); c.moveTo(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7)); c.lineTo(x + Math.cos(a) * (r + 7), y + Math.sin(a) * (r + 7)); c.stroke(); }
    c.fillStyle = "#f4ecd8"; c.fillRect(x - 40, y - 24, 6, 18); c.fillRect(x + 34, y + 6, 6, 18);      // 仕切り線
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


  // ===== 妖怪的樣子（戰鬥、地圖共用）=====
  const EA = (R.EnemyArt = R.EnemyArt || {});
  const dead = (c, u) => { if (!u.alive) c.globalAlpha = 0.4; };
  // 提燈小鬼：會跳的破提燈，一隻大眼、吐舌頭
  EA.ykChochin = function (c, u, p, t) { const s = (u.r || 26) / 26, y = p.y - Math.abs(Math.sin(t / 260)) * 6; c.save(); dead(c, u); shadow(c, p.x, p.y + 22 * s, 18 * s);
    lantern(c, p.x, y, true, t, 1.4 * s, ""); c.fillStyle = "#fbf8f2"; c.beginPath(); c.arc(p.x, y - 4 * s, 7 * s, 0, Math.PI * 2); c.fill(); c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(p.x + 1, y - 4 * s, 3.5 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#e8402a"; c.beginPath(); c.ellipse(p.x, y + 12 * s, 5 * s, 9 * s + Math.sin(t / 200) * 2, 0, 0, Math.PI); c.fill(); c.restore(); };
  // 唐傘妖怪：一隻腳跳的紅傘，一隻眼、長舌頭
  EA.ykKasa = function (c, u, p, t) { const s = (u.r || 24) / 24, y = p.y - Math.abs(Math.sin(t / 220)) * 8; c.save(); dead(c, u); shadow(c, p.x, p.y + 24 * s, 16 * s);
    c.strokeStyle = "#3a2214"; c.lineWidth = 4 * s; c.beginPath(); c.moveTo(p.x, y); c.lineTo(p.x, y + 26 * s); c.stroke(); c.fillStyle = "#e8d8b0"; c.beginPath(); c.ellipse(p.x, y + 28 * s, 7 * s, 3 * s, 0, 0, Math.PI * 2); c.fill();      // 一隻腳（木屐）
    c.fillStyle = u.def?.color || "#c84a3a"; c.beginPath(); c.moveTo(p.x - 30 * s, y + 6 * s); c.quadraticCurveTo(p.x, y - 40 * s, p.x + 30 * s, y + 6 * s); c.closePath(); c.fill(); c.strokeStyle = "#7a2a1a"; c.lineWidth = 1.5; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(p.x, y - 20 * s); c.lineTo(p.x + k * 9 * s, y + 5 * s); c.stroke(); }
    c.fillStyle = "#fbf8f2"; c.beginPath(); c.arc(p.x, y - 8 * s, 7 * s, 0, Math.PI * 2); c.fill(); c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(p.x, y - 8 * s, 3.5 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#e8402a"; c.beginPath(); c.moveTo(p.x - 3 * s, y + 2 * s); c.quadraticCurveTo(p.x + 10 * s, y + 10 * s, p.x + 4 * s, y + 18 * s); c.lineTo(p.x + 3 * s, y + 3 * s); c.fill(); c.restore(); };
  // 一目小僧（人形＝方塊）
  EA.ykHitotsume = function (c, u, p, t) { c.save(); dead(c, u); person(c, p.x, p.y, "hitotsume", u.def?.color || "#4a6aa8", "", u.r || 26, t); c.restore(); };
  // 鬼火：青白色的火團
  EA.ykOnibi = function (c, u, p, t) { const s = (u.r || 20) / 20, y = p.y - 10 + Math.sin(t / 300) * 6; c.save(); dead(c, u);
    c.fillStyle = "rgba(122,216,240,.25)"; c.beginPath(); c.arc(p.x, y, 30 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#bfefff"; c.shadowColor = "#7ad8f0"; c.shadowBlur = 16; c.beginPath(); c.moveTo(p.x - 14 * s, y + 6 * s); c.quadraticCurveTo(p.x - 16 * s, y - 14 * s, p.x + Math.sin(t / 150) * 4, y - 30 * s); c.quadraticCurveTo(p.x + 16 * s, y - 14 * s, p.x + 14 * s, y + 6 * s); c.arc(p.x, y + 6 * s, 14 * s, 0, Math.PI); c.fill(); c.shadowBlur = 0;
    c.fillStyle = "#1a3a4a"; c.fillRect(p.x - 6 * s, y - 2 * s, 3 * s, 4 * s); c.fillRect(p.x + 3 * s, y - 2 * s, 3 * s, 4 * s); c.restore(); };
  // 見越入道（人形＝方塊）：高高的光頭和尚，脖子伸得很長
  EA.ykMikoshi = function (c, u, p, t) { const s = u.r || 40, up = 30 + Math.sin(t / 700) * 10 + (u.state?.p2 ? 30 : 0); c.save(); dead(c, u); shadow(c, p.x, p.y + s * 0.95, s * 0.9);
    rr(c, p.x - s * 0.85, p.y - s * 0.85, s * 1.7, s * 1.7, s * 0.25); c.fillStyle = "#3a3440"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#8a7a5a"; c.stroke();      // 黑色的僧衣
    c.strokeStyle = "#e8d0b0"; c.lineWidth = s * 0.3; c.beginPath(); c.moveTo(p.x, p.y - s * 0.8); c.quadraticCurveTo(p.x + 12, p.y - s - up * 0.6, p.x, p.y - s - up); c.stroke();      // 長脖子
    c.fillStyle = "#e8d0b0"; c.beginPath(); c.arc(p.x, p.y - s - up - s * 0.25, s * 0.45, 0, Math.PI * 2); c.fill();      // 光頭
    c.fillStyle = "#1a1a1a"; c.beginPath(); c.ellipse(p.x - s * 0.16, p.y - s - up - s * 0.3, s * 0.08, s * 0.12, 0, 0, Math.PI * 2); c.ellipse(p.x + s * 0.16, p.y - s - up - s * 0.3, s * 0.08, s * 0.12, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#8a2a2a"; c.fillRect(p.x - s * 0.15, p.y - s - up - s * 0.08, s * 0.3, s * 0.06); c.restore(); };
  EA.ykMikoshi.top = 80;
  // 鬼（人形＝方塊）：紅／藍方塊＋兩根角、虎紋腰布、狼牙棒
  function oni(c, u, p, t, body) { const s = u.r || 30, x = p.x, y = p.y + Math.sin(t / 500) * 1.5; c.save(); dead(c, u); shadow(c, x, p.y + s * 0.95, s * 0.85);
    rr(c, x - s * 0.85, y - s * 0.85, s * 1.7, s * 1.7, s * 0.25); c.fillStyle = body; c.fill(); c.lineWidth = 3; c.strokeStyle = "#1a1a1a"; c.stroke();
    c.fillStyle = "#e8c040"; c.fillRect(x - s * 0.85, y + s * 0.35, s * 1.7, s * 0.4); c.fillStyle = "#1a1a1a"; for (let k = 0; k < 5; k++) c.fillRect(x - s * 0.75 + k * s * 0.34, y + s * 0.35, s * 0.1, s * 0.4);      // 虎紋腰布
    c.fillStyle = "#f4ecd8"; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * 0.45, y - s * 0.85); c.lineTo(x + k * s * 0.6, y - s * 1.35); c.lineTo(x + k * s * 0.2, y - s * 0.85); c.fill(); }      // 角
    c.fillStyle = "#fff07a"; c.fillRect(x - s * 0.4, y - s * 0.35, s * 0.22, s * 0.12); c.fillRect(x + s * 0.18, y - s * 0.35, s * 0.22, s * 0.12);
    c.fillStyle = "#f4ecd8"; c.beginPath(); c.moveTo(x - s * 0.3, y); c.lineTo(x - s * 0.2, y + s * 0.18); c.lineTo(x - s * 0.1, y); c.moveTo(x + s * 0.1, y); c.lineTo(x + s * 0.2, y + s * 0.18); c.lineTo(x + s * 0.3, y); c.fill();      // 獠牙
    c.strokeStyle = "#3a3a42"; c.lineWidth = s * 0.22; c.lineCap = "round"; c.beginPath(); c.moveTo(x + s * 0.9, y + s * 0.6); c.lineTo(x + s * 1.3, y - s * 0.6); c.stroke(); c.fillStyle = "#3a3a42"; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x + s * (1.0 + k * 0.1), y + s * (0.3 - k * 0.3), s * 0.08, 0, Math.PI * 2); c.fill(); }
    c.restore(); }
  EA.ykOni = (c, u, p, t) => oni(c, u, p, t, "#c83a2a");
  EA.ykAoOni = (c, u, p, t) => oni(c, u, p, t, "#3a5ac8");
  // 酒吞童子（人形＝方塊）：紅髮的少年鬼，大角、紅色的和服、背著酒葫蘆
  EA.ykShuten = function (c, u, p, t) { const s = u.r || 40, x = p.x, y = p.y + Math.sin(t / 500) * 2; c.save(); dead(c, u); shadow(c, x, p.y + s * 0.95, s);
    c.fillStyle = "#c8902a"; c.beginPath(); c.ellipse(x + s * 0.95, y - s * 0.2, s * 0.28, s * 0.38, 0.3, 0, Math.PI * 2); c.ellipse(x + s * 1.05, y - s * 0.75, s * 0.18, s * 0.22, 0.3, 0, Math.PI * 2); c.fill(); c.fillStyle = "#c8302a"; c.fillRect(x + s * 0.9, y - s * 0.6, s * 0.2, s * 0.08);      // 酒葫蘆
    rr(c, x - s * 0.85, y - s * 0.85, s * 1.7, s * 1.7, s * 0.25); c.fillStyle = "#fbf2e8"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#a8202a"; c.stroke();
    c.fillStyle = "#a8202a"; c.beginPath(); c.moveTo(x - s * 0.85, y + s * 0.25); c.lineTo(x, y + s * 0.85); c.lineTo(x + s * 0.85, y + s * 0.25); c.lineTo(x + s * 0.85, y + s * 0.85); c.lineTo(x - s * 0.85, y + s * 0.85); c.closePath(); c.fill();      // 紅色的和服
    c.fillStyle = "#e8402a"; c.beginPath(); c.moveTo(x - s * 0.95, y - s * 0.3); c.quadraticCurveTo(x - s * 0.9, y - s * 1.15, x, y - s * 1.05); c.quadraticCurveTo(x + s * 0.9, y - s * 1.15, x + s * 0.95, y - s * 0.3); c.lineTo(x + s * 0.7, y - s * 0.55); c.lineTo(x - s * 0.7, y - s * 0.55); c.closePath(); c.fill();      // 紅髮
    c.fillStyle = "#f4ecd8"; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * 0.35, y - s * 0.95); c.quadraticCurveTo(x + k * s * 0.7, y - s * 1.5, x + k * s * 0.55, y - s * 1.75); c.lineTo(x + k * s * 0.18, y - s * 1.0); c.fill(); }      // 大角
    c.fillStyle = u.state?.p2 ? "#ff3a2a" : "#e8b04a"; c.fillRect(x - s * 0.38, y - s * 0.2, s * 0.2, s * 0.1); c.fillRect(x + s * 0.18, y - s * 0.2, s * 0.2, s * 0.1);
    c.fillStyle = "rgba(255,120,120,.5)"; c.beginPath(); c.arc(x - s * 0.45, y + 0.02 * s, s * 0.1, 0, Math.PI * 2); c.arc(x + s * 0.45, y + 0.02 * s, s * 0.1, 0, Math.PI * 2); c.fill();      // 喝醉的紅臉頰
    c.restore(); };
  EA.ykShuten.top = 70;
  // ===== 妖怪 Boss 時空（使用者 12/29）：妖王・酒吞童子、大嶽丸與三把刀、玉藻前、八岐大蛇 =====
  EA.ykShutenKing = function (c, u, p, t) { const s = u.r || 46, n = u.state?.drunk2 || 0; c.save();
    c.fillStyle = `rgba(220,60,40,${0.12 + Math.min(0.3, n * 0.04) + 0.06 * Math.sin(t / 200)})`; c.beginPath(); c.arc(p.x, p.y, s * (1.6 + n * 0.05), 0, Math.PI * 2); c.fill(); c.restore();      // 喝越多，酒氣越重
    EA.ykShuten(c, u, p, t); };
  EA.ykShutenKing.top = 70;
  // 大嶽丸（人形＝方塊＋三支角、藍黑的皮膚、雷紋的披風）
  EA.ykOtakemaru = function (c, u, p, t) { const s = u.r || 46, x = p.x, y = p.y + Math.sin(t / 500) * 2; c.save(); dead(c, u); shadow(c, x, p.y + s * 0.95, s);
    c.fillStyle = "#1a1e2a"; c.beginPath(); c.moveTo(x - s * 1.2, y + s); c.quadraticCurveTo(x - s * 1.3, y - s * 0.4, x, y - s * 0.6); c.quadraticCurveTo(x + s * 1.3, y - s * 0.4, x + s * 1.2, y + s); c.fill();      // 披風
    c.strokeStyle = "#e8d040"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - s * 0.9, y + s * 0.2); c.lineTo(x - s * 0.7, y + s * 0.5); c.lineTo(x - s * 0.95, y + s * 0.6); c.lineTo(x - s * 0.75, y + s * 0.9); c.stroke();
    rr(c, x - s * 0.75, y - s * 0.75, s * 1.5, s * 1.5, s * 0.22); c.fillStyle = u.def?.color || "#3a4a6a"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#141824"; c.stroke();
    c.fillStyle = "#e8e0c8"; for (const [dx, h] of [[-0.4, 0.45], [0, 0.6], [0.4, 0.45]]) { c.beginPath(); c.moveTo(x + dx * s - s * 0.1, y - s * 0.72); c.lineTo(x + dx * s, y - s * (0.72 + h)); c.lineTo(x + dx * s + s * 0.1, y - s * 0.72); c.fill(); }
    c.fillStyle = "#ffe040"; c.beginPath(); c.arc(x - s * 0.28, y - s * 0.18, s * 0.11, 0, Math.PI * 2); c.arc(x + s * 0.28, y - s * 0.18, s * 0.11, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#f4f0e0"; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * 0.22, y + s * 0.2); c.lineTo(x + k * s * 0.16, y + s * 0.42); c.lineTo(x + k * s * 0.1, y + s * 0.2); c.fill(); }
    c.restore(); };
  EA.ykOtakemaru.top = 60;
  // 三把會飛的刀
  function flySword(c, u, p, t, blade, guard) { const s = u.r || 20, y = p.y - 10 + Math.sin(t / 220 + p.x) * 6, a = -0.6 + Math.sin(t / 400 + p.x) * 0.3; c.save(); dead(c, u); shadow(c, p.x, p.y + 16, 14);
    c.fillStyle = "rgba(200,220,255,.18)"; c.beginPath(); c.arc(p.x, y, s * 1.8, 0, Math.PI * 2); c.fill();
    c.translate(p.x, y); c.rotate(a); const L = s * 3; const g = c.createLinearGradient(0, -L / 2, 0, L / 2); g.addColorStop(0, "#ffffff"); g.addColorStop(1, blade);
    c.fillStyle = g; c.beginPath(); c.moveTo(-s * 0.15, L * 0.25); c.lineTo(-s * 0.18, -L * 0.45); c.quadraticCurveTo(0, -L * 0.62, s * 0.18, -L * 0.45); c.lineTo(s * 0.15, L * 0.25); c.closePath(); c.fill();
    c.fillStyle = guard; c.beginPath(); c.ellipse(0, L * 0.27, s * 0.5, s * 0.16, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#2a1a14"; c.fillRect(-s * 0.1, L * 0.3, s * 0.2, s * 0.9); c.restore(); }
  EA.ykSwordDai = (c, u, p, t) => flySword(c, u, p, t, "#a8c0e0", "#8a6a2a");
  EA.ykSwordSho = (c, u, p, t) => flySword(c, u, p, t, "#c8e0f4", "#5a5a6a");
  EA.ykSwordKen = (c, u, p, t) => flySword(c, u, p, t, "#f4e8a0", "#e8c040");
  // 玉藻前：第一階段＝方塊＋華麗的髮飾、十二單、扇子；第二階段（state.p2）＝白面金毛九尾
  EA.ykTamamo = function (c, u, p, t) { const s = u.r || 42, x = p.x, y = p.y + Math.sin(t / 520) * 2; c.save(); dead(c, u); shadow(c, x, p.y + s * 0.95, s);
    if (u.state?.p2) { fox(c, x, y, s, t, "#f8f0d8", 9, true); c.restore(); return; }
    for (let k = 0; k < 5; k++) { c.fillStyle = ["#c8302a", "#e8a040", "#5a8a3a", "#3a5ab0", "#8a3a8a"][k]; c.beginPath(); c.moveTo(x - s * (1.15 - k * 0.04), y + s); c.quadraticCurveTo(x, y - s * (0.4 - k * 0.05), x + s * (1.15 - k * 0.04), y + s); c.fill(); }      // 十二單
    c.fillStyle = "#14101a"; c.beginPath(); c.ellipse(x, y - s * 0.1, s * 0.95, s * 1.05, 0, 0, Math.PI * 2); c.fill();      // 長髮
    rr(c, x - s * 0.62, y - s * 0.7, s * 1.24, s * 1.24, s * 0.25); c.fillStyle = "#fbf6ee"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#c8a040"; c.stroke();
    c.fillStyle = "#14101a"; c.fillRect(x - s * 0.62, y - s * 0.7, s * 1.24, s * 0.22);
    c.fillStyle = "#e8c040"; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * 0.5, y - s * 0.72); c.lineTo(x + k * s * 0.85, y - s * 1.0); c.lineTo(x + k * s * 0.6, y - s * 0.62); c.fill(); }      // 金色的髮飾
    c.fillStyle = "#c8302a"; c.beginPath(); c.ellipse(x - s * 0.22, y - s * 0.22, s * 0.09, s * 0.04, -0.2, 0, Math.PI * 2); c.ellipse(x + s * 0.22, y - s * 0.22, s * 0.09, s * 0.04, 0.2, 0, Math.PI * 2); c.fill(); c.fillRect(x - s * 0.06, y + s * 0.1, s * 0.12, s * 0.05);
    c.fillStyle = "#e8c040"; c.beginPath(); c.moveTo(x + s * 0.7, y + s * 0.2); c.arc(x + s * 0.7, y + s * 0.2, s * 0.5, -1.9, -0.6); c.closePath(); c.fill();      // 扇子
    c.globalAlpha *= 0.25 + 0.15 * Math.sin(t / 300); fox(c, x - s * 0.1, y + s * 0.1, s * 0.9, t, "#f4e0a0", 9, false);      // 影子裡的尾巴（若隱若現）
    c.restore(); };
  EA.ykTamamo.top = 50;
  // 八岐大蛇：身體（盤成一團的大蛇，背上長著樹）＋八個頭（各自的顏色）
  EA.ykOrochi = function (c, u, p, t) { const s = u.r || 62, x = p.x, y = p.y; c.save(); dead(c, u); shadow(c, x, y + s * 0.7, s * 1.5);
    for (let k = 0; k < 3; k++) { c.fillStyle = ["#3a2a2a", "#4a3434", "#5a3e3a"][k]; c.beginPath(); c.ellipse(x, y + s * 0.3 - k * s * 0.3, s * (1.5 - k * 0.3), s * (0.55 - k * 0.08), 0, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "rgba(200,60,40,.5)"; for (let k = 0; k < 10; k++) { c.beginPath(); c.arc(x - s * 1.1 + k * s * 0.24, y + s * 0.3 + Math.sin(k) * s * 0.1, s * 0.06, 0, Math.PI * 2); c.fill(); }      // 腹部的血色
    c.fillStyle = "#2a3a22"; for (const dx of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(x + dx * s - s * 0.2, y - s * 0.55); c.lineTo(x + dx * s, y - s * 1.0); c.lineTo(x + dx * s + s * 0.2, y - s * 0.55); c.fill(); }      // 背上的杉樹
    c.restore(); };
  EA.ykOrochi.top = 40;
  function serpentHead(c, u, p, t, col) { const s = u.r || 26, sway = Math.sin(t / 400 + p.x / 90) * 6, x = p.x + sway, y = p.y; c.save(); dead(c, u);
    c.strokeStyle = "#4a3434"; c.lineWidth = s * 0.7; c.lineCap = "round"; c.beginPath(); c.moveTo(p.x + (640 - p.x) * 0.25, y - s * 3.2); c.quadraticCurveTo(p.x - sway * 2, y - s * 1.6, x, y - s * 0.2); c.stroke();      // 脖子（往上連到身體）
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y, s * 0.95, s * 0.7, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(x, y + s * 0.35, s * 0.7, s * 0.4, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = u.state?.drunk > 0 ? "#f4a0a0" : "#ff3a2a"; c.beginPath(); c.arc(x - s * 0.4, y - s * 0.2, s * 0.13, 0, Math.PI * 2); c.arc(x + s * 0.4, y - s * 0.2, s * 0.13, 0, Math.PI * 2); c.fill();
    if (u.state?.drunk > 0) { c.fillStyle = "rgba(255,140,160,.5)"; c.beginPath(); c.arc(x - s * 0.55, y + s * 0.15, s * 0.16, 0, Math.PI * 2); c.arc(x + s * 0.55, y + s * 0.15, s * 0.16, 0, Math.PI * 2); c.fill(); }      // 醉紅的臉
    c.strokeStyle = "#c8302a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + s * 0.7); c.lineTo(x, y + s * 1.0); c.lineTo(x - 4, y + s * 1.1); c.moveTo(x, y + s * 1.0); c.lineTo(x + 4, y + s * 1.1); c.stroke();
    c.restore(); }
  for (const [k, col] of [["Fire", "#e8602a"], ["Water", "#3a7ac8"], ["Thunder", "#e8d040"], ["Poison", "#8a4ab8"], ["Wind", "#7ac8a0"], ["Rock", "#8a7a5a"], ["Ice", "#a8e0f0"], ["Dark", "#3a2a4a"]]) EA["ykHead" + k] = (c, u, p, t) => serpentHead(c, u, p, t, col);

  // ===== 羅生門之鬼（使用者 12/29：茨木童子用女性形象）=====
  // 茨木童子（人形＝方塊＋長黑髮、兩支紅角、紅色的和服、斷掉的右臂；接回手臂時兩邊都有袖子）
  EA.ykIbaraki = function (c, u, p, t) { const s = u.r || 40, x = p.x, y = p.y + Math.sin(t / 420) * 2, armed = !!u.state?.armed; c.save(); dead(c, u); shadow(c, x, p.y + s * 0.95, s);
    c.fillStyle = "#1a1014"; c.beginPath(); c.moveTo(x - s * 0.95, y + s * 0.9); c.quadraticCurveTo(x - s * 1.1, y - s * 0.6, x, y - s * 1.0); c.quadraticCurveTo(x + s * 1.1, y - s * 0.6, x + s * 0.95, y + s * 0.9); c.closePath(); c.fill();      // 長髮
    c.fillStyle = "#a8201e"; c.fillRect(x - s * 1.0, y + s * 0.1, s * 0.3, s * 0.7); if (armed) c.fillRect(x + s * 0.7, y + s * 0.1, s * 0.3, s * 0.7);      // 袖子（右邊斷了）
    if (!armed) { c.strokeStyle = "#e8dcd0"; c.lineWidth = 3; c.beginPath(); c.moveTo(x + s * 0.8, y + s * 0.15); c.lineTo(x + s * 0.95, y + s * 0.3); c.stroke(); }
    rr(c, x - s * 0.7, y - s * 0.7, s * 1.4, s * 1.4, s * 0.25); c.fillStyle = "#f4ece4"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#8a1a18"; c.stroke();
    c.fillStyle = "#c8302a"; c.fillRect(x - s * 0.7, y + s * 0.2, s * 1.4, s * 0.5); c.fillStyle = "#e8c040"; c.fillRect(x - s * 0.7, y + s * 0.32, s * 1.4, s * 0.08);      // 紅和服、金帶
    c.fillStyle = "#c8302a"; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * 0.3, y - s * 0.68); c.quadraticCurveTo(x + k * s * 0.5, y - s * 1.2, x + k * s * 0.42, y - s * 1.35); c.lineTo(x + k * s * 0.18, y - s * 0.7); c.fill(); }      // 紅角
    c.fillStyle = "#1a1014"; c.fillRect(x - s * 0.7, y - s * 0.7, s * 1.4, s * 0.25);      // 瀏海
    c.fillStyle = "#c8302a"; c.beginPath(); c.ellipse(x - s * 0.26, y - s * 0.2, s * 0.1, s * 0.05, -0.2, 0, Math.PI * 2); c.ellipse(x + s * 0.26, y - s * 0.2, s * 0.1, s * 0.05, 0.2, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#8a1a18"; c.fillRect(x - s * 0.08, y + s * 0.02, s * 0.16, s * 0.04);
    c.restore(); };
  EA.ykIbaraki.top = 40;
  // 茨木的斷臂：蒼白的手臂，用指尖在地上爬
  EA.ykIbarakiArm = function (c, u, p, t) { const s = u.r || 18, x = p.x, y = p.y; c.save(); dead(c, u); shadow(c, x, y + s * 0.5, s * 1.1);
    const wig = Math.sin(t / 120) * 0.25; c.strokeStyle = "#e8dcd0"; c.lineWidth = s * 0.55; c.lineCap = "round"; c.beginPath(); c.moveTo(x - s * 1.2, y); c.lineTo(x + s * 0.5, y - s * 0.1); c.stroke();
    c.fillStyle = "#a8201e"; c.fillRect(x - s * 1.5, y - s * 0.4, s * 0.5, s * 0.8);      // 斷口的紅袖
    c.strokeStyle = "#e8dcd0"; c.lineWidth = s * 0.16; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x + s * 0.5, y - s * 0.1 + k * s * 0.08); c.lineTo(x + s * 0.95 + Math.cos(wig + k) * s * 0.15, y + k * s * 0.22 + Math.sin(t / 100 + k) * s * 0.12); c.stroke(); }
    c.fillStyle = "#c8302a"; for (let k = -2; k <= 2; k++) { c.beginPath(); c.arc(x + s * 1.0 + Math.cos(wig + k) * s * 0.15, y + k * s * 0.22 + Math.sin(t / 100 + k) * s * 0.12, s * 0.07, 0, Math.PI * 2); c.fill(); }
    c.restore(); };
  // 雨夜的小鬼（人形＝方塊＋一支角、濕透的蓑衣）
  EA.ykRainOni = function (c, u, p, t) { const s = u.r || 24, x = p.x, y = p.y + Math.sin(t / 300) * 2; c.save(); dead(c, u); shadow(c, x, p.y + s * 0.95, s * 0.8);
    c.fillStyle = "#6a5a3a"; c.beginPath(); c.moveTo(x - s * 1.0, y + s * 0.9); c.lineTo(x, y - s * 0.5); c.lineTo(x + s * 1.0, y + s * 0.9); c.fill();      // 蓑衣
    rr(c, x - s * 0.7, y - s * 0.7, s * 1.4, s * 1.4, s * 0.25); c.fillStyle = u.def?.color || "#5a6a8a"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#2a3448"; c.stroke();
    c.fillStyle = "#e8e0c8"; c.beginPath(); c.moveTo(x - s * 0.12, y - s * 0.68); c.lineTo(x, y - s * 1.1); c.lineTo(x + s * 0.12, y - s * 0.68); c.fill();
    c.fillStyle = "#ffe060"; c.beginPath(); c.arc(x - s * 0.25, y - s * 0.15, s * 0.1, 0, Math.PI * 2); c.arc(x + s * 0.25, y - s * 0.15, s * 0.1, 0, Math.PI * 2); c.fill();
    c.restore(); };
  // 羅生門（地圖、戰場共用）：二層的城門，(x, y)＝門的底部中央
  function rashomonGate(c, x, y, s = 1, open = false, now = 0) {
    c.save(); c.translate(x, y); c.scale(s, s);
    c.fillStyle = "#3a2a22"; c.fillRect(-200, -190, 400, 190); c.fillStyle = "#2a1e18"; for (const k of [-180, -60, 60, 180]) c.fillRect(k - 12, -190, 24, 190);      // 柱
    c.fillStyle = open ? "rgba(255,200,170,.18)" : "#120c0a"; c.fillRect(-48, -170, 96, 170);      // 門洞
    if (!open) { c.fillStyle = "#4a3426"; c.fillRect(-48, -170, 46, 170); c.fillRect(2, -170, 46, 170); }
    c.fillStyle = "#1a1210"; c.beginPath(); c.moveTo(-240, -190); c.lineTo(-180, -230); c.lineTo(180, -230); c.lineTo(240, -190); c.closePath(); c.fill();      // 一層的屋頂
    c.fillStyle = "#3a2a22"; c.fillRect(-150, -300, 300, 70); c.fillStyle = "#1a1210"; c.beginPath(); c.moveTo(-200, -300); c.lineTo(-130, -350); c.lineTo(130, -350); c.lineTo(200, -300); c.closePath(); c.fill();      // 二層
    c.fillStyle = "#e8d8b0"; c.fillRect(-36, -290, 72, 26); c.fillStyle = "#1a1210"; c.font = "900 16px 'Noto Serif TC', serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("羅城門", 0, -277);
    c.restore();
  }
  // 雨（地圖、戰場共用）
  function rain(c, x0, y0, w, h, now, n = 120, a = 0.4) {
    c.strokeStyle = `rgba(180,200,230,${a})`; c.lineWidth = 1.2;
    for (let k = 0; k < n; k++) { const hh = hash(k, 101), xx = x0 + ((hh % 4000) + now / 3) % w, yy = y0 + (((hh >> 8) % 3000) + now * 1.4) % h; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx - 4, yy + 16); c.stroke(); }
  }

  // ===== 使用者 12/29：太多的面具（能面）、以津真天、煙煙羅、鐮鼬 =====
  // 能面：type＝okina 翁／koomote 小面／hannya 般若／beshimi 癋見／yase 痩男／tobide 大飛出（臉朝前，(x, y)＝臉的中心，s＝臉的半高）
  function nohMask(c, x, y, s, type, alpha = 1) {
    c.save(); c.globalAlpha *= alpha; c.translate(x, y);
    const skin = type === "hannya" ? "#f4ecd8" : type === "beshimi" || type === "tobide" ? "#c8a050" : type === "yase" ? "#d8d0b8" : "#fbf6ea";
    c.fillStyle = skin; c.strokeStyle = "rgba(60,40,20,.6)"; c.lineWidth = Math.max(1, s * 0.06);
    c.beginPath(); c.ellipse(0, 0, s * 0.72, s, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    const eye = (ex, ey, w, h, col = "#1a1a1a") => { c.fillStyle = col; c.beginPath(); c.ellipse(ex, ey, w, h, 0, 0, Math.PI * 2); c.fill(); };
    if (type === "okina") {      // 翁：笑成兩條線、白鬍子、圓圓的眉
      c.strokeStyle = "#1a1a1a"; c.lineWidth = s * 0.07; for (const k of [-1, 1]) { c.beginPath(); c.arc(k * s * 0.3, -s * 0.18, s * 0.14, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
      c.fillStyle = "#e8e8e8"; for (const k of [-1, 1]) { c.beginPath(); c.arc(k * s * 0.32, -s * 0.42, s * 0.1, 0, Math.PI * 2); c.fill(); }
      c.strokeStyle = "#8a3a2a"; c.lineWidth = s * 0.07; c.beginPath(); c.arc(0, s * 0.25, s * 0.25, 0.2, Math.PI - 0.2); c.stroke();
      c.fillStyle = "#f4f4f4"; c.beginPath(); c.moveTo(-s * 0.3, s * 0.55); c.quadraticCurveTo(0, s * 1.6, s * 0.3, s * 0.55); c.fill();
    } else if (type === "koomote") {      // 小面：細細的眼、點點的眉、小小的紅唇
      eye(-s * 0.28, -s * 0.12, s * 0.12, s * 0.035); eye(s * 0.28, -s * 0.12, s * 0.12, s * 0.035);
      c.fillStyle = "#1a1a1a"; for (const k of [-1, 1]) { c.beginPath(); c.arc(k * s * 0.28, -s * 0.5, s * 0.06, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = "#c8302a"; c.beginPath(); c.ellipse(0, s * 0.42, s * 0.12, s * 0.06, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#1a1a1a"; c.beginPath(); c.moveTo(-s * 0.72, -s * 0.3); c.quadraticCurveTo(0, -s * 1.15, s * 0.72, -s * 0.3); c.quadraticCurveTo(0, -s * 0.85, -s * 0.72, -s * 0.3); c.fill();      // 頭髮
    } else if (type === "hannya") {      // 般若：角、金色的眼、裂開的嘴
      c.fillStyle = "#e8d8a0"; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * s * 0.35, -s * 0.75); c.quadraticCurveTo(k * s * 0.7, -s * 1.3, k * s * 0.55, -s * 1.5); c.lineTo(k * s * 0.5, -s * 0.8); c.fill(); }
      eye(-s * 0.3, -s * 0.2, s * 0.14, s * 0.1, "#e8b020"); eye(s * 0.3, -s * 0.2, s * 0.14, s * 0.1, "#e8b020"); eye(-s * 0.3, -s * 0.2, s * 0.05, s * 0.05); eye(s * 0.3, -s * 0.2, s * 0.05, s * 0.05);
      c.fillStyle = "#8a1a14"; c.beginPath(); c.moveTo(-s * 0.6, s * 0.3); c.quadraticCurveTo(0, s * 0.95, s * 0.6, s * 0.3); c.quadraticCurveTo(0, s * 0.5, -s * 0.6, s * 0.3); c.fill();
      c.fillStyle = "#f4f4f4"; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * s * 0.35, s * 0.4); c.lineTo(k * s * 0.3, s * 0.62); c.lineTo(k * s * 0.24, s * 0.42); c.fill(); }
    } else if (type === "beshimi") {      // 癋見：瞪大的眼、緊閉的嘴
      eye(-s * 0.3, -s * 0.2, s * 0.17, s * 0.15, "#f4f0d8"); eye(s * 0.3, -s * 0.2, s * 0.17, s * 0.15, "#f4f0d8"); eye(-s * 0.3, -s * 0.2, s * 0.07, s * 0.07); eye(s * 0.3, -s * 0.2, s * 0.07, s * 0.07);
      c.strokeStyle = "#5a2a14"; c.lineWidth = s * 0.1; c.beginPath(); c.moveTo(-s * 0.35, s * 0.42); c.quadraticCurveTo(0, s * 0.3, s * 0.35, s * 0.42); c.stroke();
      c.lineWidth = s * 0.06; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * s * 0.5, -s * 0.48); c.lineTo(k * s * 0.12, -s * 0.38); c.stroke(); }
    } else if (type === "yase") {      // 痩男：凹下去的臉頰、垂下的眼
      c.fillStyle = "rgba(90,80,60,.25)"; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * s * 0.38, s * 0.2, s * 0.14, s * 0.3, 0, 0, Math.PI * 2); c.fill(); }
      eye(-s * 0.28, -s * 0.12, s * 0.1, s * 0.05); eye(s * 0.28, -s * 0.12, s * 0.1, s * 0.05);
      c.strokeStyle = "#3a3020"; c.lineWidth = s * 0.05; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * s * 0.12, -s * 0.38); c.lineTo(k * s * 0.45, -s * 0.28); c.stroke(); }
      c.beginPath(); c.moveTo(-s * 0.18, s * 0.5); c.quadraticCurveTo(0, s * 0.42, s * 0.18, s * 0.5); c.stroke();
    } else {      // 大飛出：圓圓的眼、張大的嘴
      eye(-s * 0.3, -s * 0.2, s * 0.17, s * 0.17, "#f4e060"); eye(s * 0.3, -s * 0.2, s * 0.17, s * 0.17, "#f4e060"); eye(-s * 0.3, -s * 0.2, s * 0.08, s * 0.08); eye(s * 0.3, -s * 0.2, s * 0.08, s * 0.08);
      c.fillStyle = "#5a1a14"; c.beginPath(); c.ellipse(0, s * 0.4, s * 0.26, s * 0.24, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "#f4f4f4"; c.fillRect(-s * 0.2, s * 0.2, s * 0.4, s * 0.06);
    }
    c.restore();
  }
  const MASKS = ["okina", "koomote", "hannya", "beshimi", "yase", "tobide"];
  EA.ykMaskFly = function (c, u, p, t) { const s = (u.r || 20) * 0.9, y = p.y - 16 + Math.sin(t / 300 + (u._ph ??= Math.random() * 6)) * 6; c.save(); dead(c, u); shadow(c, p.x, p.y + 16, 12);
    c.fillStyle = "rgba(200,180,255,.18)"; c.beginPath(); c.arc(p.x, y, s * 1.5, 0, Math.PI * 2); c.fill();
    c.translate(p.x, y); c.rotate(Math.sin(t / 500) * 0.25); nohMask(c, 0, 0, s, MASKS[(u._mk ??= Math.floor(Math.random() * 6))]); c.restore(); };
  EA.ykHannya = function (c, u, p, t) { const s = u.r || 26, y = p.y + Math.sin(t / 260) * 2; c.save(); dead(c, u); shadow(c, p.x, p.y + s * 0.95, s * 0.8);
    c.fillStyle = "#3a1a2a"; c.beginPath(); c.moveTo(p.x - s * 0.9, y + s); c.quadraticCurveTo(p.x, y - s * 0.4, p.x + s * 0.9, y + s); c.fill();      // 黑色的衣袖
    nohMask(c, p.x, y - s * 0.1, s * 0.85, "hannya"); c.restore(); };
  EA.ykMenreiki = function (c, u, p, t) { const s = u.r || 38, y = p.y + Math.sin(t / 500) * 3; c.save(); dead(c, u); shadow(c, p.x, p.y + s * 0.95, s);
    c.fillStyle = "rgba(60,30,90,.55)"; c.beginPath(); c.ellipse(p.x, y, s * 1.1, s * 1.2, 0, 0, Math.PI * 2); c.fill();      // 影子的身體
    rr(c, p.x - s * 0.7, y - s * 0.7, s * 1.4, s * 1.4, s * 0.2); c.fillStyle = "#2a1a3a"; c.fill(); c.strokeStyle = "#8a5ab8"; c.lineWidth = 3; c.stroke();
    const face = MASKS[Math.floor(t / 900) % 6]; nohMask(c, p.x, y - s * 0.05, s * 0.6, face);      // 臉一直在換（情緒失控）
    for (let k = 0; k < 6; k++) { const a = t / 1200 + (k / 6) * Math.PI * 2; nohMask(c, p.x + Math.cos(a) * s * 1.35, y + Math.sin(a) * s * 0.8, s * 0.26, MASKS[k]); }
    c.restore(); };
  EA.ykMenreiki.top = 40;
  // 骸骨武者（人形＝方塊＋破鎧甲、骷髏臉、斷刀）
  EA.ykBoneWarrior = function (c, u, p, t) { const s = u.r || 26, x = p.x, y = p.y + Math.sin(t / 400) * 1.5; c.save(); dead(c, u); shadow(c, x, p.y + s * 0.95, s * 0.8);
    rr(c, x - s * 0.8, y - s * 0.8, s * 1.6, s * 1.6, s * 0.2); c.fillStyle = "#e8e0d0"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#5a4a3a"; c.stroke();
    c.fillStyle = "#3a2a22"; c.fillRect(x - s * 0.8, y + s * 0.2, s * 1.6, s * 0.6); c.fillStyle = "#8a3a2a"; for (let k = 0; k < 4; k++) c.fillRect(x - s * 0.75 + k * s * 0.4, y + s * 0.25, s * 0.3, s * 0.12);
    c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(x - s * 0.28, y - s * 0.25, s * 0.14, 0, Math.PI * 2); c.arc(x + s * 0.28, y - s * 0.25, s * 0.14, 0, Math.PI * 2); c.fill(); c.fillRect(x - s * 0.04, y - s * 0.08, s * 0.08, s * 0.14);
    c.strokeStyle = "#9a9aa8"; c.lineWidth = 3; c.beginPath(); c.moveTo(x + s * 0.9, y + s * 0.4); c.lineTo(x + s * 1.3, y - s * 0.3); c.stroke(); c.restore(); };
  // 垢嘗（人形＝方塊＋長長的舌頭、紅皮膚）
  EA.ykAkaname = function (c, u, p, t) { const s = u.r || 24, x = p.x, y = p.y + Math.sin(t / 300) * 2; c.save(); dead(c, u); shadow(c, x, p.y + s * 0.95, s * 0.8);
    rr(c, x - s * 0.8, y - s * 0.8, s * 1.6, s * 1.6, s * 0.3); c.fillStyle = u.def?.color || "#c86a8a"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#6a2a3a"; c.stroke();
    c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(x - s * 0.3, y - s * 0.25, s * 0.1, 0, Math.PI * 2); c.arc(x + s * 0.3, y - s * 0.25, s * 0.1, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#e84a6a"; c.lineWidth = s * 0.22; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y + s * 0.15); c.quadraticCurveTo(x + s * 0.5, y + s * 0.9 + Math.sin(t / 200) * 4, x + s * 1.1, y + s * 0.6); c.stroke(); c.restore(); };
  // 煙小鬼：一團灰煙，有兩個亮亮的眼睛
  EA.ykSmokeImp = function (c, u, p, t) { const s = (u.r || 20) / 20, y = p.y - 12 + Math.sin(t / 280) * 5; c.save(); dead(c, u); shadow(c, p.x, p.y + 14 * s, 12 * s);
    for (let k = 0; k < 6; k++) { const a = t / 600 + k; c.fillStyle = `rgba(150,150,165,${0.45 + 0.1 * Math.sin(t / 300 + k)})`; c.beginPath(); c.arc(p.x + Math.cos(a) * 9 * s, y + Math.sin(a) * 6 * s, 13 * s, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "#ffe8a0"; c.beginPath(); c.arc(p.x - 6 * s, y - 2 * s, 3 * s, 0, Math.PI * 2); c.arc(p.x + 6 * s, y - 2 * s, 3 * s, 0, Math.PI * 2); c.fill(); c.restore(); };
  // 鐮鼬：細長的鼬，前腳是鐮刀
  function weasel(c, x, y, s, t, col = "#c8a060") {
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y, s * 1.1, s * 0.45, Math.sin(t / 200) * 0.1, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(x + s * 0.9, y - s * 0.1); c.quadraticCurveTo(x + s * 1.6, y - s * 0.5, x + s * 1.5, y + s * 0.1); c.fill();      // 頭
    c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(x + s * 1.35, y - s * 0.15, s * 0.08, 0, Math.PI * 2); c.fill();
    c.fillStyle = col; c.beginPath(); c.moveTo(x - s * 1.0, y); c.quadraticCurveTo(x - s * 1.8, y - s * 0.8 + Math.sin(t / 150) * s * 0.2, x - s * 2.0, y - s * 0.2); c.quadraticCurveTo(x - s * 1.6, y + s * 0.2, x - s * 1.0, y + s * 0.15); c.fill();      // 尾巴
    c.strokeStyle = "#d8dce4"; c.lineWidth = s * 0.14; c.lineCap = "round"; c.beginPath(); c.arc(x + s * 0.8, y + s * 0.5, s * 0.45, -0.4, 1.6); c.stroke();      // 鐮刀
  }
  EA.ykKamaitachi = function (c, u, p, t) { const s = (u.r || 20) * 0.85; c.save(); dead(c, u); shadow(c, p.x, p.y + s * 0.8, s); c.strokeStyle = "rgba(220,240,255,.35)"; c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(p.x, p.y, s * (1.6 + k * 0.4), t / 200 + k, t / 200 + k + 1.4); c.stroke(); }
    weasel(c, p.x, p.y + Math.sin(t / 180) * 3, s, t, u.def?.color); c.restore(); };
  // 以津真天：人的臉、蛇的身體、刀一樣的爪子、大翅膀
  function itsumade(c, x, y, s, t, alpha = 1) {
    c.save(); c.globalAlpha *= alpha; const f = Math.sin(t / 260);
    c.fillStyle = "#2a2430"; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * 0.3, y); c.quadraticCurveTo(x + k * s * 1.6, y - s * (0.9 + f * 0.4), x + k * s * 2.2, y + s * 0.1); c.quadraticCurveTo(x + k * s * 1.2, y + s * 0.2, x + k * s * 0.3, y + s * 0.3); c.fill(); }
    c.strokeStyle = "#3a3440"; c.lineWidth = s * 0.3; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y + s * 0.3); c.bezierCurveTo(x - s * 0.4, y + s * 1.0, x + s * 0.5, y + s * 1.3, x + Math.sin(t / 400) * s * 0.4, y + s * 1.9); c.stroke();      // 蛇的身體
    c.fillStyle = "#e8dcc8"; c.beginPath(); c.ellipse(x, y - s * 0.1, s * 0.32, s * 0.38, 0, 0, Math.PI * 2); c.fill();      // 人的臉
    c.fillStyle = "#1a1a1a"; c.fillRect(x - s * 0.18, y - s * 0.16, s * 0.12, s * 0.04); c.fillRect(x + s * 0.06, y - s * 0.16, s * 0.12, s * 0.04); c.fillRect(x - s * 0.08, y + s * 0.1, s * 0.16, s * 0.03);
    c.strokeStyle = "#c8c8d0"; c.lineWidth = s * 0.06; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * 0.2, y + s * 0.4); c.lineTo(x + k * s * 0.35, y + s * 0.75); c.lineTo(x + k * s * 0.2, y + s * 0.8); c.stroke(); }
    c.restore();
  }
  // 煙煙羅：一團會變形的煙，臉若隱若現
  function enenra(c, x, y, s, t) {
    for (let k = 0; k < 9; k++) { const a = t / 900 + k * 0.7, r = s * (0.5 + (k % 3) * 0.2); c.fillStyle = `rgba(190,190,205,${0.35 + 0.15 * Math.sin(t / 400 + k)})`; c.beginPath(); c.arc(x + Math.cos(a) * s * 0.6, y + Math.sin(a * 1.3) * s * 0.4 - k * s * 0.08, r, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "rgba(40,40,60,.7)"; c.beginPath(); c.ellipse(x - s * 0.25, y - s * 0.2, s * 0.1, s * 0.16, 0, 0, Math.PI * 2); c.ellipse(x + s * 0.25, y - s * 0.2, s * 0.1, s * 0.16, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "rgba(40,40,60,.6)"; c.lineWidth = 3; c.beginPath(); c.arc(x, y + s * 0.05, s * 0.22, 0.2, Math.PI - 0.2); c.stroke();
  }
  // 煙煙羅藏的東西（剪影 sil＝只畫輪廓）
  function thing(c, kind, x, y, s = 1, sil = false, col) {
    c.save(); c.translate(x, y); c.scale(s, s);
    const F = (a, b) => (sil ? col || "#e8e8f0" : a), S = (b) => (sil ? "transparent" : b);
    c.lineWidth = 2;
    if (kind === "oke") { c.fillStyle = F("#c8a060"); c.beginPath(); c.moveTo(-16, -14); c.lineTo(16, -14); c.lineTo(12, 14); c.lineTo(-12, 14); c.closePath(); c.fill(); if (!sil) { c.strokeStyle = "#5a3a1e"; c.beginPath(); c.moveTo(-15, -6); c.lineTo(15, -6); c.moveTo(-13, 8); c.lineTo(13, 8); c.stroke(); } }
    else if (kind === "neko") { c.fillStyle = F("#fbf8f2"); c.beginPath(); c.ellipse(0, 6, 13, 12, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(0, -10, 11, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(-10, -16); c.lineTo(-8, -26); c.lineTo(-2, -19); c.moveTo(10, -16); c.lineTo(8, -26); c.lineTo(2, -19); c.fill(); c.beginPath(); c.ellipse(13, -14, 4, 9, 0.3, 0, Math.PI * 2); c.fill(); if (!sil) { c.fillStyle = "#c8302a"; c.fillRect(-9, -2, 18, 3); c.fillStyle = "#e8c040"; c.beginPath(); c.arc(0, 2, 3, 0, Math.PI * 2); c.fill(); } }
    else if (kind === "geta") { c.fillStyle = F("#c8a060"); c.fillRect(-10, -18, 20, 34); c.fillRect(-10, 16, 4, 6); c.fillRect(6, 16, 4, 6); if (!sil) { c.strokeStyle = "#c8302a"; c.lineWidth = 3; c.beginPath(); c.moveTo(-8, -2); c.lineTo(0, -14); c.lineTo(8, -2); c.stroke(); } }
    else if (kind === "fan") { c.fillStyle = F("#e8c8d8"); c.beginPath(); c.moveTo(0, 14); c.arc(0, 14, 28, Math.PI * 1.15, Math.PI * 1.85); c.closePath(); c.fill(); if (!sil) { c.strokeStyle = "#8a5a2a"; for (let k = 0; k < 6; k++) { const a = Math.PI * 1.15 + (k / 5) * Math.PI * 0.7; c.beginPath(); c.moveTo(0, 14); c.lineTo(Math.cos(a) * 28, 14 + Math.sin(a) * 28); c.stroke(); } } }
    else if (kind === "lamp") { c.fillStyle = F("#e84a2a"); c.beginPath(); c.ellipse(0, 0, 12, 17, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = F("#1a1a1a"); c.fillRect(-8, -20, 16, 4); c.fillRect(-8, 16, 16, 4); c.fillRect(-1, -28, 2, 8); }
    else if (kind === "tanuki") { c.fillStyle = F("#8a6a4a"); c.beginPath(); c.ellipse(0, 8, 14, 14, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(0, -12, 10, 0, Math.PI * 2); c.fill(); c.beginPath(); c.moveTo(-14, -26); c.lineTo(14, -26); c.lineTo(10, -20); c.lineTo(-10, -20); c.fill(); c.beginPath(); c.ellipse(-16, 4, 5, 8, 0, 0, Math.PI * 2); c.fill(); if (!sil) { c.fillStyle = "#f4ecd8"; c.beginPath(); c.ellipse(0, 10, 9, 9, 0, 0, Math.PI * 2); c.fill(); } }
    else if (kind === "furin") { c.fillStyle = F("#bfe8f8"); c.beginPath(); c.arc(0, -4, 11, Math.PI, 0); c.lineTo(11, 2); c.lineTo(-11, 2); c.fill(); c.strokeStyle = F("#5a8ab0"); c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 2); c.lineTo(0, 12); c.stroke(); c.fillStyle = F("#f4f0d8"); c.fillRect(-4, 12, 8, 14); c.fillRect(-1, -20, 2, 6); }
    else { c.fillStyle = F("#f4d040"); c.beginPath(); c.ellipse(0, 6, 16, 11, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(8, -8, 9, 0, Math.PI * 2); c.fill(); c.fillStyle = F("#e8802a"); c.beginPath(); c.moveTo(15, -8); c.lineTo(24, -6); c.lineTo(15, -4); c.fill(); }      // 鴨鴨
    c.restore();
  }

  // ===== 使用者 12/29：更多妖怪的時空（河童的相撲沼、狐之嫁入的鄉里、鞍馬山的天狗）=====
  // 小河童、河童橫綱（人形＝方塊＋頭頂的盤子、黃色的嘴、背上的龜殼）
  function kappaBody(c, u, p, t, s, boss) { const x = p.x, y = p.y + Math.sin(t / 420) * 1.5; c.save(); dead(c, u); shadow(c, x, p.y + s * 0.95, s * 0.85);
    c.fillStyle = "#5a6a3a"; c.beginPath(); c.ellipse(x - s * 0.15, y + s * 0.1, s * 0.95, s * 0.9, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#3a4a24"; c.lineWidth = 2; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(x - s * 0.9, y + k * s * 0.35); c.lineTo(x + s * 0.6, y + k * s * 0.35); c.stroke(); }      // 龜殼
    rr(c, x - s * 0.8, y - s * 0.8, s * 1.6, s * 1.6, s * 0.25); c.fillStyle = u.def?.color || "#3a8a5a"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#1e4a2e"; c.stroke();
    if (boss) { c.fillStyle = "#f4ecd8"; c.fillRect(x - s * 0.8, y + s * 0.3, s * 1.6, s * 0.28); c.strokeStyle = "#c8302a"; c.lineWidth = 2; c.strokeRect(x - s * 0.8, y + s * 0.3, s * 1.6, s * 0.28); for (let k = -2; k <= 2; k++) { c.fillStyle = "#f4ecd8"; c.fillRect(x + k * s * 0.3 - s * 0.05, y + s * 0.58, s * 0.1, s * 0.22); } }      // 橫綱的注連繩
    const wet = !u.state?.dry; c.fillStyle = wet ? "#bfe8f8" : "#e8f0e0"; c.beginPath(); c.ellipse(x, y - s * 0.86, s * 0.5, s * 0.16, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#e8f0e0"; c.lineWidth = 3; c.stroke();      // 頭頂的盤子（有水＝淡藍）
    c.fillStyle = "#1e4a2e"; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(x + k * s * 0.18, y - s * 0.8); c.lineTo(x + k * s * 0.22, y - s * 0.62); c.lineTo(x + k * s * 0.14, y - s * 0.66); c.fill(); }      // 頭髮
    c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(x - s * 0.28, y - s * 0.22, s * 0.09, 0, Math.PI * 2); c.arc(x + s * 0.28, y - s * 0.22, s * 0.09, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#e8c040"; c.beginPath(); c.moveTo(x - s * 0.22, y - s * 0.02); c.lineTo(x + s * 0.22, y - s * 0.02); c.lineTo(x, y + s * 0.2); c.closePath(); c.fill();      // 嘴
    c.restore(); }
  EA.ykKappa = (c, u, p, t) => kappaBody(c, u, p, t, u.r || 22, false);
  EA.ykKappaBoss = (c, u, p, t) => kappaBody(c, u, p, t, u.r || 40, true);
  EA.ykKappaBoss.top = 30;
  // 川獺：圓滾滾的咖啡色獺，抱著一顆石頭
  EA.ykKawauso = function (c, u, p, t) { const s = (u.r || 20) / 20, y = p.y - Math.abs(Math.sin(t / 240)) * 5; c.save(); dead(c, u); shadow(c, p.x, p.y + 18 * s, 18 * s);
    c.fillStyle = u.def?.color || "#8a6a4a"; c.beginPath(); c.ellipse(p.x, y, 20 * s, 16 * s, 0, 0, Math.PI * 2); c.fill(); c.beginPath(); c.ellipse(p.x + 18 * s, y + 8 * s, 12 * s, 4 * s, 0.4, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#e8d8c0"; c.beginPath(); c.ellipse(p.x - 4 * s, y + 3 * s, 10 * s, 8 * s, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#1a1a1a"; c.beginPath(); c.arc(p.x - 9 * s, y - 6 * s, 2.2 * s, 0, Math.PI * 2); c.arc(p.x + 1 * s, y - 6 * s, 2.2 * s, 0, Math.PI * 2); c.fill(); c.beginPath(); c.arc(p.x - 4 * s, y - 1 * s, 2 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#8a8a92"; c.beginPath(); c.arc(p.x - 4 * s, y + 10 * s, 6 * s, 0, Math.PI * 2); c.fill(); c.restore(); };
  // 狐狸（化狐／九尾）：tails＝幾條尾巴
  function fox(c, x, y, s, t, col, tails = 1, glow = false) {
    for (let k = 0; k < tails; k++) { const a = Math.PI * 0.75 + (tails > 1 ? (k - (tails - 1) / 2) * 0.22 : 0) + Math.sin(t / 500 + k) * 0.08, L = s * (tails > 1 ? 1.5 : 1.2);
      c.fillStyle = col; c.beginPath(); c.moveTo(x + s * 0.3, y + s * 0.2); c.quadraticCurveTo(x + Math.cos(a) * L * 0.6 - s * 0.2, y + Math.sin(a) * L * 0.6 - s * 0.6, x + Math.cos(a) * L * -1 + s * 0.6, y - Math.abs(Math.sin(a)) * L); c.quadraticCurveTo(x + s * 0.2, y - s * 0.4, x + s * 0.3, y + s * 0.2); c.fill();
      c.fillStyle = "#fbf8f2"; c.beginPath(); c.arc(x + Math.cos(a) * L * -1 + s * 0.6, y - Math.abs(Math.sin(a)) * L, s * 0.14, 0, Math.PI * 2); c.fill(); }
    if (glow) { c.fillStyle = "rgba(255,200,90,.25)"; c.beginPath(); c.arc(x, y, s * 1.6, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y + s * 0.25, s * 0.6, s * 0.5, 0, 0, Math.PI * 2); c.fill();      // 身體
    c.beginPath(); c.moveTo(x - s * 0.55, y - s * 0.2); c.lineTo(x - s * 0.5, y - s * 0.95); c.lineTo(x - s * 0.15, y - s * 0.45); c.lineTo(x + s * 0.15, y - s * 0.45); c.lineTo(x + s * 0.5, y - s * 0.95); c.lineTo(x + s * 0.55, y - s * 0.2); c.quadraticCurveTo(x, y + s * 0.35, x - s * 0.55, y - s * 0.2); c.fill();      // 頭、耳朵
    c.fillStyle = "#fbf8f2"; c.beginPath(); c.moveTo(x - s * 0.4, y - s * 0.05); c.quadraticCurveTo(x, y + s * 0.3, x + s * 0.4, y - s * 0.05); c.quadraticCurveTo(x, y + s * 0.05, x - s * 0.4, y - s * 0.05); c.fill();
    c.fillStyle = "#c8302a"; c.fillRect(x - s * 0.32, y - s * 0.3, s * 0.18, s * 0.05); c.fillRect(x + s * 0.14, y - s * 0.3, s * 0.18, s * 0.05);      // 隈取
    c.fillStyle = "#1a1a1a"; c.beginPath(); c.moveTo(x - s * 0.3, y - s * 0.2); c.lineTo(x - s * 0.1, y - s * 0.16); c.lineTo(x - s * 0.3, y - s * 0.12); c.fill(); c.beginPath(); c.moveTo(x + s * 0.3, y - s * 0.2); c.lineTo(x + s * 0.1, y - s * 0.16); c.lineTo(x + s * 0.3, y - s * 0.12); c.fill();
    c.beginPath(); c.arc(x, y + s * 0.1, s * 0.06, 0, Math.PI * 2); c.fill(); }
  EA.ykFox = function (c, u, p, t) { const s = u.r || 24; c.save(); dead(c, u); shadow(c, p.x, p.y + s * 0.8, s * 0.8); fox(c, p.x, p.y + Math.sin(t / 300) * 2, s, t, u.def?.color || "#e8902a", 1); c.restore(); };
  EA.ykKyubi = function (c, u, p, t) { const s = u.r || 42; c.save(); dead(c, u); shadow(c, p.x, p.y + s * 0.8, s); fox(c, p.x, p.y + Math.sin(t / 500) * 2, s, t, u.state?.p2 ? "#fff0c0" : u.def?.color || "#f4c860", 9, true); c.restore(); };
  EA.ykKyubi.top = 60;
  // 管狐：裝在竹管裡的小狐狸（細長、會飛）
  EA.ykKuda = function (c, u, p, t) { const s = (u.r || 18) / 18, y = p.y - 12 + Math.sin(t / 260) * 5; c.save(); dead(c, u); shadow(c, p.x, p.y + 14 * s, 12 * s);
    c.fillStyle = "rgba(255,210,110,.25)"; c.beginPath(); c.arc(p.x, y, 26 * s, 0, Math.PI * 2); c.fill();
    c.strokeStyle = u.def?.color || "#f4d070"; c.lineWidth = 9 * s; c.lineCap = "round"; c.beginPath(); c.moveTo(p.x - 18 * s, y + 10 * s); c.quadraticCurveTo(p.x - 4 * s, y - 14 * s + Math.sin(t / 180) * 4, p.x + 14 * s, y - 4 * s); c.stroke();
    fox(c, p.x + 14 * s, y - 6 * s, 9 * s, t, u.def?.color || "#f4d070", 0); c.restore(); };
  // 烏天狗（人形＝方塊＋黑色的翅膀、烏鴉的嘴、頭巾）
  EA.ykKarasu = function (c, u, p, t) { const s = u.r || 26, x = p.x, y = p.y - 6 + Math.sin(t / 300) * 3; c.save(); dead(c, u); shadow(c, x, p.y + s * 0.95, s * 0.8);
    c.fillStyle = "#1a1a24"; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * 0.6, y - s * 0.3); c.quadraticCurveTo(x + k * s * 1.8, y - s * 1.1 + Math.sin(t / 140) * 6, x + k * s * 1.7, y + s * 0.4); c.lineTo(x + k * s * 0.7, y + s * 0.3); c.fill(); }
    rr(c, x - s * 0.8, y - s * 0.8, s * 1.6, s * 1.6, s * 0.25); c.fillStyle = "#fbf8f2"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#2a2a3a"; c.stroke();
    c.fillStyle = "#2a2a3a"; c.fillRect(x - s * 0.8, y + s * 0.3, s * 1.6, s * 0.5); c.fillStyle = "#f4ecd8"; for (let k = -1; k <= 1; k++) { c.beginPath(); c.arc(x + k * s * 0.4, y + s * 0.42, s * 0.08, 0, Math.PI * 2); c.fill(); }      // 山伏的衣服、梵天
    c.fillStyle = "#1a1a1a"; c.fillRect(x - s * 0.18, y - s * 1.02, s * 0.36, s * 0.24);      // 頭巾
    c.fillStyle = "#e8a020"; c.beginPath(); c.moveTo(x - s * 0.2, y - s * 0.1); c.lineTo(x + s * 0.2, y - s * 0.1); c.lineTo(x, y + s * 0.3); c.closePath(); c.fill();      // 嘴
    c.fillStyle = "#c8302a"; c.beginPath(); c.arc(x - s * 0.3, y - s * 0.32, s * 0.08, 0, Math.PI * 2); c.arc(x + s * 0.3, y - s * 0.32, s * 0.08, 0, Math.PI * 2); c.fill(); c.restore(); };
  // 木靈：白色的小精靈，頭是圓的、有三個洞（眼睛和嘴）
  EA.ykKodama = function (c, u, p, t) { const s = (u.r || 22) / 22, tilt = Math.sin(t / 600) * 0.4, y = p.y - Math.abs(Math.sin(t / 300)) * 4; c.save(); dead(c, u); shadow(c, p.x, p.y + 20 * s, 14 * s);
    c.fillStyle = "rgba(200,240,180,.25)"; c.beginPath(); c.arc(p.x, y - 6 * s, 30 * s, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#eef4e4"; c.beginPath(); c.ellipse(p.x, y + 8 * s, 10 * s, 12 * s, 0, 0, Math.PI * 2); c.fill();
    c.save(); c.translate(p.x, y - 10 * s); c.rotate(tilt); c.beginPath(); c.arc(0, 0, 14 * s, 0, Math.PI * 2); c.fill(); c.fillStyle = "#1a1a1a"; for (const [dx, dy, r] of [[-5, -3, 2.5], [5, -3, 2.5], [0, 5, 2]]) { c.beginPath(); c.arc(dx * s, dy * s, r * s, 0, Math.PI * 2); c.fill(); } c.restore(); c.restore(); };
  // 大天狗（人形＝方塊＋紅臉長鼻、白色的長髮、羽團扇、大翅膀）
  EA.ykDaitengu = function (c, u, p, t) { const s = u.r || 42, x = p.x, y = p.y + Math.sin(t / 500) * 2; c.save(); dead(c, u); shadow(c, x, p.y + s * 0.95, s);
    c.fillStyle = "#2a2a34"; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * 0.6, y - s * 0.4); c.quadraticCurveTo(x + k * s * 2.0, y - s * 1.4 + Math.sin(t / 300) * 6, x + k * s * 1.9, y + s * 0.6); c.lineTo(x + k * s * 0.7, y + s * 0.3); c.fill(); }
    c.fillStyle = "#f4ecd8"; c.beginPath(); c.moveTo(x - s * 1.0, y - s * 0.6); c.quadraticCurveTo(x, y - s * 1.4, x + s * 1.0, y - s * 0.6); c.lineTo(x + s * 1.0, y + s * 0.4); c.lineTo(x - s * 1.0, y + s * 0.4); c.closePath(); c.fill();      // 白色的長髮
    rr(c, x - s * 0.8, y - s * 0.8, s * 1.6, s * 1.6, s * 0.25); c.fillStyle = "#c83a2a"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#5a1a14"; c.stroke();
    c.fillStyle = "#c83a2a"; c.strokeStyle = "#5a1a14"; c.beginPath(); c.moveTo(x - s * 0.08, y - s * 0.2); c.lineTo(x + s * 1.0, y - s * 0.06); c.lineTo(x - s * 0.08, y + s * 0.12); c.closePath(); c.fill(); c.stroke();      // 長鼻子
    c.fillStyle = "#1a1a1a"; c.fillRect(x - s * 0.5, y - s * 0.45, s * 0.3, s * 0.08); c.fillRect(x + s * 0.2, y - s * 0.45, s * 0.3, s * 0.08);
    c.fillStyle = "#1a1a1a"; c.fillRect(x - s * 0.18, y - s * 1.05, s * 0.36, s * 0.26);
    c.fillStyle = "#2a2a3a"; c.fillRect(x - s * 0.8, y + s * 0.4, s * 1.6, s * 0.4); c.fillStyle = "#f4ecd8"; for (let k = -1; k <= 1; k++) { c.beginPath(); c.arc(x + k * s * 0.45, y + s * 0.5, s * 0.1, 0, Math.PI * 2); c.fill(); }
    const fx = x - s * 1.25, fy = y + s * 0.1; c.fillStyle = "#3a6a3a"; c.beginPath(); c.moveTo(fx, fy + s * 0.5); for (let k = 0; k <= 8; k++) { const a = -Math.PI * 0.95 + (k / 8) * Math.PI * 0.9; c.lineTo(fx + Math.cos(a) * s * 0.65, fy + Math.sin(a) * s * 0.65); } c.closePath(); c.fill();      // 羽團扇
    c.restore(); };
  EA.ykDaitengu.top = 60;


  // ===== 敵人、戰鬥場地（ykField；變體＝ js/data/yokai.js 的 groups）=====
  if (R.CONFIG && D.enemies) {
    const E = R.CONFIG.enemies, KA = R.EnemyKit?.ASSIGN || {};
    for (const [k, f] of Object.entries(D.enemies)) {
      const base = f.ai === "slime" && E.slime ? { ram: { ...E.slime.ram }, slam: { ...E.slime.slam }, sounds: { ...E.slime.sounds } } : {};      // 跳的妖怪：撞擊、踏地照史萊姆
      E[k] = Object.assign({ moveCost: 1, sounds: { move: "sounds/slime-move.mp3" } }, base, f, D.melee?.[k] || {}, KA[k] || {}); if (E[k].ai === "wolf" && !E[k].bite && E.wolf) { E[k].bite = { ...E.wolf.bite }; E[k].pounce = { ...E.wolf.pounce }; } if (D.kits?.[k]) E[k].kit = D.kits[k]; if (D.drops?.[k]) E[k].drops = D.drops[k];
    }
    const variants = {};
    const helpOf = (e) => (D.kits?.[e] ? D.kits[e].help : E[e].ai === "slime" ? "撞擊（正前方的紅框）、踏地（遠處的大圓，下次輪到牠才落下）" : "近戰：撲咬（正前方的紅框）");
    for (const [k, G0] of Object.entries(D.groups || {})) {
      const kinds = G0.list.map(([e]) => e).filter((e, i, a) => a.indexOf(e) === i);
      variants[k] = { name: G0.name, desc: G0.name, ground: G0.ground, xp: G0.xp, gold: G0.boss ? [120, 180] : [24, 44], playerStart: { x: 640, y: 600 }, wave: G0.list.map(([kind, x, y]) => ({ kind, x, y })), help: kinds.map((e) => `<b>${E[e].name}</b>：${helpOf(e)}`).join("<br>") };
      if (G0.boss) { variants[k].retreat = null; variants[k].bgm = "sounds/bgm-yokai-boss.mp3"; }      // 使用者 12/29 給的日式妖怪 Boss 戰音樂
      if (G0.spar) Object.assign(variants[k], { spar: true, retreat: null, words: { sparLose: "輸了……鐮鼬三兄弟圍著你轉圈圈，還幫你擦了藥", sparNote: "陪玩的戰鬥輸了不會死：生命剩一半，可以再找三兄弟玩" } });      // 陪玩的輕鬆戰鬥（例如鐮鼬三兄弟）
    }
    // ===== 酒吞童子的酒宴（使用者 12/28：比酒量弄得像酒神的戰鬥，雙方都能和場上的酒盅互動）=====
    //   場上一直有 SAKE.cups 個酒盅；玩家走到酒盅上就喝掉（回一點生命、醉了腳步會晃），酒吞童子也會走去喝（MOVES.drink；回生命）
    //   先喝滿 SAKE.need 杯的人贏：玩家先＝直接勝利；酒吞先＝「喝開了」（攻擊上升、酒盅收掉），只能把他打倒
    const SUMO = Object.assign({ ring: 250, shove: 80, reach: 70, outHeal: 0.12, bowAtk: 0.75, bowDf: 0.7 }, D.sumo || {}, { cx: 640, cy: 360 });
    const SAKE = Object.assign({ need: 8, cups: 4, r: 26, heal: 0.06, bossHeal: 0.04, rage: 1.3 }, D.sake || {});
    const pour = (b) => {
      let s0 = null;
      for (let i = 0; i < 14; i++) {
        const c = b.randomFreeSpot?.(SAKE.r, 60) || { x: 200 + Math.random() * 880, y: 200 + Math.random() * 380 };
        s0 = c;
        if (b.sake.cups.every((q) => Math.hypot(q.x - c.x, q.y - c.y) > 140) && b.units.every((u) => !u.alive || Math.hypot(u.x - c.x, u.y - c.y) > 110)) break;
      }
      b.sake.cups.push({ x: s0.x, y: s0.y, t: performance.now() });
    };
    function drinkCup(b, u, c, mine) {
      const S = b.sake; S.cups = S.cups.filter((q) => q !== c);
      const n = mine ? ++S.mine : ++S.his;
      b.emit({ type: "sfx", sound: "sounds/microwave-done.mp3" });
      b.emit({ type: "buff", unit: u, text: `第 ${n} 杯！`, color: "#a8202a" });
      const amt = Math.round(u.maxHp * (mine ? SAKE.heal : SAKE.bossHeal)); u.hp = Math.min(u.maxHp, u.hp + amt); if (amt) b.emit({ type: "heal", unit: u, amount: amt });
      b.say(mine ? `${u.name} 一口喝乾——第 ${n} 杯！` : `酒吞童子：「好酒！」（第 ${n} 杯）`);
      if (mine && n >= SAKE.need && !S.over) { const sh = b.units.find((x) => x.kind === "ykShuten"); b.say("酒吞童子打了個大嗝，咚地一聲坐倒在地：「……嗝。我、我認輸……」"); if (sh) b.onDeath(sh); b.finish("win", "喝贏了酒吞童子！"); return; }
      if (!mine && n >= SAKE.need && !S.over) {
        S.over = true; S.cups = []; u.state.sakeRage = true; u.atk = Math.round(u.atk * SAKE.rage);
        b.skillTag?.(u, "喝開了！"); b.say("酒吞童子把酒盅一摔：「哈哈哈！你輸了！說好的——輸了就陪我打一場！」（酒盅收掉了，只能把他打倒）");
        return;
      }
      if (!S.over) pour(b);
    }
    // 酒吞童子的招式「乾杯」：走去最近的酒盅喝掉
    if (R.AI?.bossKit?.MOVES) R.AI.bossKit.MOVES.drink = Object.assign(async function (b, u, M) {
      const S = b.sake; if (!S || S.over || !S.cups.length) { u.ap = Math.max(0, u.ap - 1); return; }
      const c = S.cups.slice().sort((a, z) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(z.x - u.x, z.y - u.y))[0];
      b.skillTag?.(u, M.name || "乾杯");
      for (let k = 0; k < 4 && u.ap > 0 && Math.hypot(c.x - u.x, c.y - u.y) > SAKE.r + u.r; k++) { if (!b.enemyMoveToward(u, c, 4)) break; b.emit(); await b.wait(b.cfg.aiDelay); }
      if (Math.hypot(c.x - u.x, c.y - u.y) <= SAKE.r + u.r + 6 && S.cups.includes(c)) { b.enemySpend(u, Math.min(u.ap, M.ap || 1)); drinkCup(b, u, c, false); await b.wait(0.35); }
      else b.enemySpend(u, Math.min(u.ap, 1));      // 沒走到酒盅也要花掉行動點，免得一直選這招
    }, { usable: (b) => !!b.sake && !b.sake.over && b.sake.cups.length > 0 });
    const sakeRoom = {
      onStart(b) { b.sake = { mine: 0, his: 0, cups: [], over: false, need: SAKE.need }; for (let i = 0; i < SAKE.cups; i++) pour(b); b.say(`酒吞童子舉起大酒杯：「來比酒量！先喝滿 ${SAKE.need} 杯的人贏——要是你輸了，就陪我打一場！」`); },
      onPlayerMove(b, u) {
        const S = b.sake; if (!S || S.over) return;
        if (S.mine >= 3) {      // 醉了：落腳的位置晃開一點（和酒神的餐宴一樣）
          const a = Math.random() * Math.PI * 2, d = Math.random() * (S.mine - 2) * 9, x = u.x + Math.cos(a) * d, y = u.y + Math.sin(a) * d;
          if (!b.blocked(u, x, y) && !b.onObstacle?.(u, x, y) && !b.coverHit?.(u, { x, y }, "dash", u.r * 0.85) && x > 30 && y > 30 && x < b.cfg.arena.w - 30 && y < b.cfg.arena.h - 30) { const from = { x: u.x, y: u.y }; u.x = x; u.y = y; b.emit({ type: "leap", unit: u, from, to: { x, y }, duration: 0.25 }); if (d > 12) b.emit({ type: "buff", unit: u, text: "腳步一晃", color: "#a8202a" }); }
        }
        const c = S.cups.find((q) => Math.hypot(q.x - u.x, q.y - u.y) <= SAKE.r + 20);
        if (c) drinkCup(b, u, c, true);
      },
      drawRoom(ctx, now, b, H) {
        const S = b.sake; if (!S) return;
        for (const c of S.cups) {
          const k = Math.min(1, (now - c.t) / 400), y = c.y + Math.sin(now / 400 + c.x) * 2;
          ctx.globalAlpha = k;
          ctx.fillStyle = "rgba(168,32,42,.18)"; ctx.beginPath(); ctx.arc(c.x, y, SAKE.r + 14, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#1a1210"; ctx.beginPath(); ctx.ellipse(c.x, y + 8, 12, 4, 0, 0, Math.PI * 2); ctx.fill();      // 台
          ctx.fillStyle = "#a8202a"; ctx.beginPath(); ctx.ellipse(c.x, y, 22, 9, 0, 0, Math.PI); ctx.fill();      // 朱漆的酒盅
          ctx.fillStyle = "#c8302a"; ctx.beginPath(); ctx.ellipse(c.x, y, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#f4ecd0"; ctx.beginPath(); ctx.ellipse(c.x, y, 17, 5, 0, 0, Math.PI * 2); ctx.fill();      // 清酒
          ctx.fillStyle = "#e8b04a"; ctx.fillRect(c.x - 6, y - 1, 12, 2);
          ctx.globalAlpha = 1;
        }
        const A = b.cfg.arena;
        H.label?.(S.over ? `比酒量：酒吞童子喝滿了 ${SAKE.need} 杯——打倒他！` : `比酒量　你 ${S.mine} / ${SAKE.need} 杯　・　酒吞童子 ${S.his} / ${SAKE.need} 杯`, A.w / 2, A.h - 22, S.over ? "#ff8a7a" : "#ffd890", 15);
      },
    };
    // ===== 河童的相撲（使用者 12/29）=====
    //   土俵＝場中央的圓。站在川太郎身邊用技能＝順勢推他一把（sumo.shove）；把他推出土俵＝勝利
    //   被他的「突張」推出土俵＝他回一點生命（不算輸），你被送回土俵上；行過禮（kpSumoBow）＝他盤子的水灑了，攻擊、防禦下降
    const inRing = (b, u, pad = 0) => Math.hypot(u.x - SUMO.cx, u.y - SUMO.cy) <= SUMO.ring + pad;
    const kappaOf = (b) => b.units.find((x) => x.kind === "ykKappaBoss" && x.alive);
    function playerOut(b) {
      const u = b.player, S = b.sumoState; if (!S || b.phase === "over" || !u.alive || inRing(b, u, 4)) return;
      S.outs++;
      const from = { x: u.x, y: u.y }, to = { x: SUMO.cx, y: SUMO.cy + SUMO.ring * 0.55 };
      u.x = to.x; u.y = to.y; b.emit({ type: "leap", unit: u, from, to, duration: 0.3 });
      const k = kappaOf(b); if (k) { const n = Math.round(k.maxHp * SUMO.outHeal); k.hp = Math.min(k.maxHp, k.hp + n); b.emit({ type: "heal", unit: k, amount: n }); b.skillTag?.(k, "勝負あり！"); }
      b.say(`你踏出了土俵！川太郎：「嘿嘿，這一回合是我的！」（川太郎回復了生命，你被送回土俵上）`);
    }
    function kappaOut(b) {
      const k = kappaOf(b); if (!k || b.phase === "over" || inRing(b, k, 4)) return;
      b.say("押し出し！川太郎一屁股坐在土俵外面——「……被推出去了！」");
      b.sumoState.pushWin = true; b.onDeath(k); b.finish("win", "把川太郎推出了土俵！");
    }
    if (R.AI?.bossKit?.MOVES) R.AI.bossKit.MOVES.shove = async function (b, u, M) {
      const res = await R.AI.bossKit.MOVES.spin(b, u, M);
      if (res === "hit" && b.player.alive && b.phase !== "over") { b.knockback(b.player, u.x, u.y, M.push || 170); b.emit({ type: "buff", unit: b.player, text: "被推開了", color: "#3a8a5a" }); await b.wait(0.3); playerOut(b); }
      return res;
    };
    const sumoRoom = (bow) => ({
      playerStart: { x: 640, y: SUMO.cy + SUMO.ring * 0.55 },
      onStart(b) {
        b.sumoState = { outs: 0, pushes: 0, pushWin: false, bow };
        const k = kappaOf(b);
        if (k && bow) { k.atk = Math.round(k.atk * SUMO.bowAtk); k.df = Math.round(k.df * SUMO.bowDf); k.state.dry = true; b.say("川太郎頭頂盤子裡的水灑光了——他的力氣小了很多。"); }
        b.say("相撲開始！站在川太郎身邊用技能，就能順勢推他一把；把他推出土俵就贏了。");
      },
      onCast(b, u) {
        const k = kappaOf(b); if (!k || u !== b.player) return;
        if (Math.hypot(k.x - u.x, k.y - u.y) > u.r + k.r + SUMO.reach) return;
        if (b.knockback(k, u.x, u.y, SUMO.shove)) { b.sumoState.pushes++; b.emit({ type: "buff", unit: k, text: "推！", color: "#c8302a" }); }
        setTimeout(() => kappaOut(b), 250);
      },
      onPlayerMove(b) { playerOut(b); },
      drawRoom(ctx, now, b, H) {
        const S = b.sumoState; if (!S) return;
        const k = kappaOf(b), A = b.cfg.arena;
        if (k) { const d = Math.hypot(k.x - SUMO.cx, k.y - SUMO.cy), edge = d / SUMO.ring; if (edge > 0.7) { ctx.strokeStyle = `rgba(200,48,42,${0.4 + 0.4 * Math.sin(now / 150)})`; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(SUMO.cx, SUMO.cy, SUMO.ring, Math.atan2(k.y - SUMO.cy, k.x - SUMO.cx) - 0.4, Math.atan2(k.y - SUMO.cy, k.x - SUMO.cx) + 0.4); ctx.stroke(); } }
        H.label?.(`相撲：把川太郎推出土俵！（站在他身邊用技能＝推一把）　你踏出土俵 ${S.outs} 次`, A.w / 2, A.h - 22, "#ffe8b0", 15);
      },
    });
    // ===== 茨木童子的斷臂（使用者 12/29：羅生門之鬼）=====
    //   斷臂（ykIbarakiArm）每回合往茨木童子爬；碰到她＝接回去：她回 20% 生命、攻擊 ×1.2（state.armed），手臂消失
    //   第二階段的「斷臂再擲」（throwArm）：沒有手臂在場上時，把手臂扯下來丢到場邊，又開始爬
    const ARM = Object.assign({ heal: 0.2, atk: 1.2, crawl: 110 }, D.ibarakiArm || {});      // 數值：js/data/yokai.js 的 ibarakiArm
    const ibaraki = (b) => b.units.find((x) => x.kind === "ykIbaraki" && x.alive);
    R.AI = R.AI || {};
    R.AI.ykArm = {
      init(b, u) { u.state.crawl = true; },
      async takeTurn(b, u) {
        const boss = ibaraki(b); if (!boss) { u.ap = 0; u.hp = 0; b.say("主人倒下了——手臂也不再動了。"); b.onDeath(u); return; }
        b.skillTag?.(u, "往主人爬");
        {      // 一回合只爬 ARM.crawl 這麼遠（慢慢爬，給玩家時間打碎它）
          const d = Math.hypot(boss.x - u.x, boss.y - u.y), step = Math.min(ARM.crawl, Math.max(0, d - boss.r - u.r - 6));
          if (step > 4) {
            const a = Math.atan2(boss.y - u.y, boss.x - u.x);
            for (const off of [0, 0.4, -0.4, 0.8, -0.8]) { const nx = u.x + Math.cos(a + off) * step, ny = u.y + Math.sin(a + off) * step; if (!b.blocked(u, nx, ny)) { const from = { x: u.x, y: u.y }; u.x = nx; u.y = ny; b.emit({ type: "leap", unit: u, from, to: { x: nx, y: ny }, duration: 0.5 }); break; } }
            await b.wait(0.55);
          }
        }
        if (u.alive && Math.hypot(boss.x - u.x, boss.y - u.y) <= boss.r + u.r + 18) {
          u.alive = false; u.hp = 0; u.state.reattached = true; u.state.dived = true;      // dived＝不畫（手臂接回去了）
          const n = Math.round(boss.maxHp * ARM.heal); boss.hp = Math.min(boss.maxHp, boss.hp + n); b.emit({ type: "heal", unit: boss, amount: n });
          if (!boss.state.armed) { boss.state.armed = true; boss.atk = Math.round(boss.atk * ARM.atk); }
          b.skillTag?.(boss, "接回手臂"); b.say("茨木童子把爬回來的手臂按回肩上——傷口一下子合起來了。（生命回復、攻擊上升）"); b.emit();
        }
        u.ap = 0;
      },
    };
    if (R.AI?.bossKit?.MOVES) R.AI.bossKit.MOVES.throwArm = Object.assign(async function (b, u, M) {
      b.enemySpend(u, M.ap || 2); b.skillTag?.(u, M.name || "斷臂再擲");
      if (u.state.armed) { u.state.armed = false; u.atk = Math.round(u.atk / ARM.atk); }
      const A = b.cfg.arena, far = { x: u.x < A.w / 2 ? A.w - 120 : 120, y: 140 + Math.random() * (A.h - 280) };
      await R.AI.bossKit.MOVES.line?.(b, u, { name: M.name, ap: 0, range: 900, length: Math.hypot(far.x - u.x, far.y - u.y), width: 70, base: 16, reaction: 0.9 }).catch?.(() => {});
      const arm = b.summonEnemy("ykIbarakiArm", far.x, far.y); arm.state.thrown = true;
      b.say("茨木童子把手臂扯下來丢了出去——手臂落地之後，又開始往她爬。");
    }, { usable: (b) => !b.units.some((x) => x.kind === "ykIbarakiArm" && x.alive) });
    // ===== 妖怪 Boss 時空的戰鬥（使用者 12/29）=====
    const lairOn = (code) => { try { return Object.keys(R.Profile?.trip?.()?.qdata?.[code]?.on || {}).length; } catch (e) { return 0; } };
    // 豪飲後的妖王：場上的酒盅——你走上去＝打翻；妖王喝到＝攻擊 +8%（疊加）、回 3% 生命
    const GOS = Object.assign({ cups: 3, atk: 0.08, heal: 0.03, r: 26 }, D.goSake || {});
    const pour2 = (b) => { let c = null; for (let i = 0; i < 14; i++) { c = b.randomFreeSpot?.(GOS.r, 60) || { x: 200 + Math.random() * 880, y: 200 + Math.random() * 380 }; if (b.sake2.cups.every((q) => Math.hypot(q.x - c.x, q.y - c.y) > 140) && b.units.every((u) => !u.alive || Math.hypot(u.x - c.x, u.y - c.y) > 110)) break; } b.sake2.cups.push({ x: c.x, y: c.y, t: performance.now() }); };
    if (R.AI?.bossKit?.MOVES) R.AI.bossKit.MOVES.drinkUp = Object.assign(async function (b, u, M) {
      const S = b.sake2; if (!S || !S.cups.length) { u.ap = Math.max(0, u.ap - 1); return; }
      const c = S.cups.slice().sort((a, z) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(z.x - u.x, z.y - u.y))[0];
      b.skillTag?.(u, M.name || "豪飲");
      for (let k = 0; k < 4 && u.ap > 0 && Math.hypot(c.x - u.x, c.y - u.y) > GOS.r + u.r; k++) { if (!b.enemyMoveToward(u, c, 4)) break; b.emit(); await b.wait(b.cfg.aiDelay); }
      if (Math.hypot(c.x - u.x, c.y - u.y) <= GOS.r + u.r + 6 && S.cups.includes(c)) {
        b.enemySpend(u, Math.min(u.ap, M.ap || 1)); S.cups = S.cups.filter((q) => q !== c); S.his++;
        u.state.drunk2 = S.his; u.atk = Math.round(u.def.atk * (1 + GOS.atk * S.his));
        const n = Math.round(u.maxHp * GOS.heal); u.hp = Math.min(u.maxHp, u.hp + n); b.emit({ type: "heal", unit: u, amount: n });
        b.emit({ type: "buff", unit: u, text: `攻擊 +${Math.round(GOS.atk * S.his * 100)}%`, color: "#c8302a" }); b.say(`妖王一口喝乾——攻擊上升了（第 ${S.his} 杯）`);
        pour2(b); await b.wait(0.35);
      } else b.enemySpend(u, Math.min(u.ap, 1));
    }, { usable: (b) => !!b.sake2 && b.sake2.cups.length > 0 });
    if (variants.goShuten) Object.assign(variants.goShuten, {
      onStart(b) { b.sake2 = { cups: [], his: 0, spilled: 0 }; for (let i = 0; i < GOS.cups; i++) pour2(b); b.say(D.goShuten?.fight || "把酒盅打翻！"); },
      onPlayerMove(b, u) { const S = b.sake2; if (!S) return; const c = S.cups.find((q) => Math.hypot(q.x - u.x, q.y - u.y) <= GOS.r + 20); if (!c) return; S.cups = S.cups.filter((q) => q !== c); S.spilled++; b.emit({ type: "buff", unit: u, text: "打翻了！", color: "#5a8ac8" }); b.emit({ type: "sfx", sound: "sounds/slime-slam.mp3" }); setTimeout(() => { if (b.phase !== "over") pour2(b); }, 900); },
      drawRoom(ctx, now, b, H) { const S = b.sake2; if (!S) return; for (const c of S.cups) { const y = c.y + Math.sin(now / 400 + c.x) * 2; ctx.fillStyle = "rgba(200,40,40,.2)"; ctx.beginPath(); ctx.arc(c.x, y, GOS.r + 12, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#a8201e"; ctx.beginPath(); ctx.ellipse(c.x, y, 22, 9, 0, 0, Math.PI); ctx.fill(); ctx.fillStyle = "#c8302a"; ctx.beginPath(); ctx.ellipse(c.x, y, 22, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#f4ecd0"; ctx.beginPath(); ctx.ellipse(c.x, y, 17, 5, 0, 0, Math.PI * 2); ctx.fill(); }
        H.label?.(`打翻 ${S.spilled} 杯　・　妖王喝了 ${S.his} 杯（攻擊 +${Math.round(GOS.atk * S.his * 100)}%）`, b.cfg.arena.w / 2, b.cfg.arena.h - 22, "#ffd890", 15); },
    });
    // 鈴鹿山上的惡鬼：刀還在＝大嶽丸只吃兩成傷害；鈴鹿御前的加護（三座小祠）＝刀一開始只剩六成
    const SWORDS = ["ykSwordDai", "ykSwordSho", "ykSwordKen"];
    if (E.ykOtakemaru) E.ykOtakemaru.incomingMult = (b) => (b.units.some((x) => SWORDS.includes(x.kind) && x.alive) ? 0.2 : 1);
    if (variants.suOtakemaru) Object.assign(variants.suOtakemaru, {
      onStart(b) { const n = lairOn("SU07700"); if (n) for (const x of b.units) if (SWORDS.includes(x.kind)) { x.hp = Math.max(1, Math.round(x.maxHp * (1 - 0.4 * n / 3))); } b.say(D.suzuka?.fight || ""); if (n) b.say(`鈴鹿御前的加護：三把刀的耐久削弱了（${n} / 3）`); },
      drawRoom(ctx, now, b, H) { const left = b.units.filter((x) => SWORDS.includes(x.kind) && x.alive).length; H.label?.(left ? `刀還有 ${left} 把——打大嶽丸只有兩成傷害` : "刀都斷了——現在打得到大嶽丸了！", b.cfg.arena.w / 2, b.cfg.arena.h - 22, left ? "#bfd8ff" : "#ffd890", 15); },
    });
    // 鎮世的魅狐：魅惑＝被打中，下一回合移動方向反過來
    if (R.AI?.bossKit?.MOVES) R.AI.bossKit.MOVES.charm = async function (b, u, M) {
      const res = await R.AI.bossKit.MOVES.spin(b, u, M);
      if (res === "hit" && b.player.alive) { b.player.state.charmUntil = b.round + 1; b.emit({ type: "buff", unit: b.player, text: "被魅惑了", color: "#d84a8a" }); b.say("你被玉藻前迷住了——下一回合，移動的方向會反過來。"); }
      return res;
    };
    if (variants.taTamamo) Object.assign(variants.taTamamo, { onStart(b) { b.say(D.tamamo?.fight || ""); } });
    // 八岐大蛇：頭還在＝身體只吃一成傷害；砍倒的頭過三回合長出來一次；擺的酒樽越多，一開始喝醉的頭越多（前兩回合不動）
    const HEADS = ["Fire", "Water", "Thunder", "Poison", "Wind", "Rock", "Ice", "Dark"].map((k) => "ykHead" + k);
    if (E.ykOrochi) E.ykOrochi.incomingMult = (b) => (b.units.some((x) => HEADS.includes(x.kind) && x.alive) ? 0.1 : 1);
    R.AI.ykHead = Object.assign(Object.create(R.AI.bossKit || {}), {
      async takeTurn(b, u) { if (u.state.drunk > 0) { u.state.drunk--; b.skillTag?.(u, "醉倒了"); b.say(`${u.name} 醉得抬不起來`); u.ap = 0; return; } return R.AI.bossKit.takeTurn(b, u); },
    });
    R.AI.ykOrochi = Object.assign(Object.create(R.AI.bossKit || {}), {
      async takeTurn(b, u) {
        const O = (b.orochi = b.orochi || { dead: {}, regrown: {}, pos: {} });
        for (const h of b.units.filter((x) => HEADS.includes(x.kind))) { if (!O.pos[h.kind]) O.pos[h.kind] = { x: h.x, y: h.y }; if (!h.alive && O.dead[h.kind] == null && !O.regrown[h.kind]) O.dead[h.kind] = b.round; }
        for (const [k, r] of Object.entries(O.dead)) {
          if (O.regrown[k] || b.round - r < 3 || b.units.some((x) => x.kind === k && x.alive)) continue;
          O.regrown[k] = true; const P = O.pos[k], nh = b.summonEnemy(k, P.x, P.y); nh.hp = Math.round(nh.maxHp * 0.5);
          b.skillTag?.(u, "頭長回來了"); b.say(`${nh.name} 又長了出來！（只會長回來一次）`); b.emit();
        }
        return R.AI.bossKit.takeTurn(b, u);
      },
    });
    if (variants.ymOrochi) Object.assign(variants.ymOrochi, {
      playerStart: { x: 640, y: 640 },
      onStart(b) {
        const n = Math.max(0, lairOn("YM08888")), hs = b.units.filter((x) => HEADS.includes(x.kind)).sort(() => Math.random() - 0.5);
        hs.slice(0, n).forEach((h) => (h.state.drunk = 2));
        b.say(D.orochi?.fight || ""); if (n) b.say(`八塩折之酒：${Math.min(n, 8)} 個頭喝醉了，前兩回合不會動。`);
      },
      drawRoom(ctx, now, b, H) { const left = b.units.filter((x) => HEADS.includes(x.kind) && x.alive).length; H.label?.(left ? `頭還有 ${left} 個——身體只吃一成傷害` : "八個頭都倒了——砍身體！", b.cfg.arena.w / 2, b.cfg.arena.h - 22, left ? "#ffb0a0" : "#ffd890", 15); },
    });
    if (variants.kpSumo) Object.assign(variants.kpSumo, sumoRoom(false));
    if (variants.kpSumoBow) Object.assign(variants.kpSumoBow, sumoRoom(true));
    if (variants.oeShuten) Object.assign(variants.oeShuten, sakeRoom, { desc: "和酒吞童子比酒量（先喝滿的人贏）" });
    R.CONFIG.rooms.ykField = {
      name: "妖怪的時空", desc: "妖怪的戰鬥", hidden: true, bgm: "sounds/bgm-battle.mp3", variants,
      drawUnder(ctx, now, B) {
        const A = B.cfg.arena, g = B.room?.ground || "teito";
        if (g === "teito") {      // 帝都的夜路：石疊、路面電車的軌道、瓦斯燈
          ground(ctx, "stone", 0, 0, A.w, A.h, now); ctx.fillStyle = "rgba(10,10,30,.35)"; ctx.fillRect(0, 0, A.w, A.h);
          ctx.strokeStyle = "#8a8a92"; ctx.lineWidth = 4; for (const y of [A.h * 0.42, A.h * 0.42 + 40]) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(A.w, y); ctx.stroke(); }
          for (const [x, y] of [[80, 120], [A.w - 80, 120], [80, A.h - 60], [A.w - 80, A.h - 60]]) gasLamp(ctx, x, y, now);
        } else if (g === "oeyama" || g === "oeyamaHall") {      // 大江山：山路／鬼的宴會廳
          if (g === "oeyama") { ground(ctx, "dirt", 0, 0, A.w, A.h, now); for (const [x, y] of [[70, 120], [A.w - 70, 130], [60, A.h - 40], [A.w - 70, A.h - 40]]) sakura(ctx, x, y, 0.8, now); }
          else { ground(ctx, "wood", 0, 0, A.w, A.h, now); ctx.fillStyle = "rgba(120,20,20,.25)"; ctx.fillRect(0, 0, A.w, A.h); for (const [x, y] of [[90, 90], [A.w - 90, 90], [90, A.h - 70], [A.w - 90, A.h - 70]]) lantern(ctx, x, y, true, now, 1.4, "酒"); }
        } else if (g === "river" || g === "dohyo") {      // 河童的沼：河邊的草地、小河／河邊的土俵
          ctx.fillStyle = "#3a5a3a"; ctx.fillRect(0, 0, A.w, A.h); ground(ctx, "water", 0, A.h - 90, A.w, 90, now);
          if (g === "dohyo") dohyo(ctx, A.w / 2, SUMO.cy, SUMO.ring, now);
          else for (const [x, y] of [[80, 110], [A.w - 80, 120]]) willow(ctx, x, y, 0.9, now);
        } else if (g === "bamboo" || g === "shrine") {      // 狐之嫁入：竹林／稻荷神社（太陽雨）
          ground(ctx, g === "shrine" ? "stone" : "dirt", 0, 0, A.w, A.h, now); ctx.fillStyle = "rgba(255,230,160,.12)"; ctx.fillRect(0, 0, A.w, A.h);
          if (g === "shrine") { torii(ctx, A.w / 2, 70, 220, 120, "#c8302a", 0.3); } else for (const x of [60, 150, A.w - 150, A.w - 60]) bamboo(ctx, x, A.h - 30, 0.8, now);
          ctx.strokeStyle = "rgba(220,235,255,.35)"; ctx.lineWidth = 1.5; for (let k = 0; k < 40; k++) { const hh = hash(k, 31), xx = hh % A.w, yy = ((hh >> 8) + now / 2) % A.h; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - 3, yy + 14); ctx.stroke(); }      // 太陽雨
        } else if (g === "cedar") {      // 鞍馬山：杉林
          ground(ctx, "dirt", 0, 0, A.w, A.h, now); ctx.fillStyle = "rgba(20,50,30,.35)"; ctx.fillRect(0, 0, A.w, A.h);
          for (const [x, y] of [[70, 130], [A.w - 70, 140], [60, A.h - 30], [A.w - 70, A.h - 30]]) cedar(ctx, x, y, 1.1);
        } else if (g === "noh" || g === "nohStage") {      // 能樂堂：白洲的碎石／檜木的舞台
          if (g === "nohStage") { ground(ctx, "wood", 0, 0, A.w, A.h, now); ctx.fillStyle = "rgba(255,230,180,.08)"; ctx.fillRect(0, 0, A.w, A.h); ctx.fillStyle = "#2a4a2a"; for (const x of [140, A.w - 140]) { ctx.beginPath(); ctx.moveTo(x - 60, 90); ctx.quadraticCurveTo(x, 20, x + 60, 90); ctx.fill(); } }
          else { ctx.fillStyle = "#c8c4b8"; ctx.fillRect(0, 0, A.w, A.h); for (let k = 0; k < 500; k++) { const hh = hash(k, 61); ctx.fillStyle = hh % 2 ? "rgba(255,255,255,.5)" : "rgba(120,110,100,.4)"; ctx.fillRect(hh % A.w, (hh >> 8) % A.h, 3, 2); } ctx.fillStyle = "rgba(10,10,30,.35)"; ctx.fillRect(0, 0, A.w, A.h); }
        } else if (g === "waste") {      // 以津真天的荒原：夜裡的枯草
          ground(ctx, "dirt", 0, 0, A.w, A.h, now); ctx.fillStyle = "rgba(10,10,25,.5)"; ctx.fillRect(0, 0, A.w, A.h);
          ctx.strokeStyle = "rgba(120,110,80,.5)"; ctx.lineWidth = 1.5; for (let k = 0; k < 120; k++) { const hh = hash(k, 71), x = hh % A.w, y = (hh >> 8) % A.h; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3 + Math.sin(now / 900 + k) * 2, y - 12); ctx.stroke(); }
        } else if (g === "bath") {      // 錢湯：磁磚＋煙
          ctx.fillStyle = "#d8e4e8"; ctx.fillRect(0, 0, A.w, A.h); ctx.strokeStyle = "rgba(80,110,130,.25)"; ctx.lineWidth = 2; for (let x = 0; x < A.w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, A.h); ctx.stroke(); } for (let y = 0; y < A.h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(A.w, y); ctx.stroke(); }
          ctx.fillStyle = "rgba(200,200,215,.35)"; for (let k = 0; k < 14; k++) { const hh = hash(k, 81); ctx.beginPath(); ctx.arc((hh % A.w + now / 30) % A.w, (hh >> 8) % A.h, 60 + (hh % 40), 0, Math.PI * 2); ctx.fill(); }
        } else if (g === "paddy") {      // 鐮鼬的田埂：金黃的稻田
          ctx.fillStyle = "#c8a848"; ctx.fillRect(0, 0, A.w, A.h); ctx.strokeStyle = "rgba(140,110,40,.6)"; ctx.lineWidth = 2; for (let k = 0; k < 160; k++) { const hh = hash(k, 91), x = hh % A.w, y = (hh >> 8) % A.h, sw = Math.sin(now / 300 + x / 80) * 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + sw, y - 10, x + sw * 1.5, y - 18); ctx.stroke(); }
          ground(ctx, "dirt", 0, A.h / 2 - 50, A.w, 100, now);
        } else if (g === "suzuka") {      // 鈴鹿山：暴風雨的山頂岩地，偶爾閃電
          ctx.fillStyle = "#2a2a34"; ctx.fillRect(0, 0, A.w, A.h); for (let k = 0; k < 40; k++) { const hh = hash(k, 131); ctx.fillStyle = "#3a3a46"; ctx.beginPath(); ctx.ellipse(hh % A.w, (hh >> 8) % A.h, 40 + (hh % 30), 18, 0, 0, Math.PI * 2); ctx.fill(); }
          if (Math.sin(now / 1700) > 0.97) { ctx.fillStyle = "rgba(230,240,255,.35)"; ctx.fillRect(0, 0, A.w, A.h); }
          rain(ctx, 0, 0, A.w, A.h, now, 160, 0.4);
        } else if (g === "palace") {      // 宮中的宴席：朱漆的木板、金屏風、月光
          ground(ctx, "wood", 0, 0, A.w, A.h, now); ctx.fillStyle = "rgba(255,220,160,.07)"; ctx.fillRect(0, 0, A.w, A.h);
          ctx.fillStyle = "#c8a040"; for (let k = 0; k < 6; k++) ctx.fillRect(240 + k * 140, 20, 130, 70); ctx.fillStyle = "rgba(255,255,230,.12)"; ctx.beginPath(); ctx.moveTo(A.w / 2 - 80, 0); ctx.lineTo(A.w / 2 + 80, 0); ctx.lineTo(A.w / 2 + 260, A.h); ctx.lineTo(A.w / 2 - 260, A.h); ctx.fill();      // 金屏風、月光
        } else if (g === "orochi") {      // 斐伊川：紅色的河水、八座山谷
          ctx.fillStyle = "#2a2420"; ctx.fillRect(0, 0, A.w, A.h); ctx.fillStyle = "#3a2420"; for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.moveTo(k * 170, 0); ctx.lineTo(k * 170 + 85, 140); ctx.lineTo(k * 170 + 170, 0); ctx.fill(); }
          ctx.fillStyle = "rgba(140,40,30,.55)"; ctx.fillRect(0, A.h - 140, A.w, 140); rain(ctx, 0, 0, A.w, A.h, now, 120, 0.3);
        } else if (g === "rashomon") {      // 羅生門之鬼：雨夜的石疊、門的影子
          ground(ctx, "stone", 0, 0, A.w, A.h, now); ctx.fillStyle = "rgba(20,30,60,.35)"; ctx.fillRect(0, 0, A.w, A.h);
          ctx.globalAlpha = 0.5; rashomonGate(ctx, A.w / 2, 90, 0.55, true, now); ctx.globalAlpha = 1;
          ctx.fillStyle = "rgba(120,150,200,.18)"; for (let k = 0; k < 9; k++) { const hh = hash(k, 111); ctx.beginPath(); ctx.ellipse(hh % A.w, 200 + (hh >> 8) % (A.h - 260), 60, 18, 0, 0, Math.PI * 2); ctx.fill(); }      // 積水
          rain(ctx, 0, 0, A.w, A.h, now, 140, 0.35);
        } else ground(ctx, "stone", 0, 0, A.w, A.h, now);
      },
    };
  }

  R.Yokai = { D, rashomonGate, rain, nohMask, MASKS, itsumade, enenra, thing, weasel, bamboo, cedar, dohyo, fox, ground, machiya, lantern, torii, sakura, willow, bridge, waterfall, moon, person, rr, hash, shadow, gasLamp, brick };
})();
