/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/isekai-lair.js": "20261230215638" });
// 劍與魔法的國度：「打 Boss 正規化」的獨立時空共用的做法（使用者 12/28：這個主題多一些打 Boss、打怪的時空，協會的懸賞選項就越多）
//   R.Isekai.Lair.make(代號, 設定) → 地圖（R.MAPS）＋玩法（R.WorldHooks）
//     設定：name、ground（frost 雪原／cliff 斷崖／arena 競技場）、w／h、arrive、minions（地圖上遊蕩的魔物群）、
//           boss { variant, kind, x, y, warn, win }（碰到／點牠：開戰；打贏＝正規化）
//           rounds [variant…]（競技場：一場一場打，最後一場打贏＝正規化）、npcs、decor
//   新的魔物 Boss 和戰鬥地面也放在這裡：斷崖的獅鷲、冰霜巨狼（＋冰原狼）、聖騎士（見習、聖騎士、團長）
//   數值、招式在 js/data/isekai.js（enemies／kits／groups），文字在 js/data/isekai.js 的 lairs
(function () {
  const R = (window.RPG = window.RPG || {});
  const IS = R.Isekai;
  if (!IS) return;
  const D = IS.D, L = D.lairs || {};
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const EA = (R.EnemyArt = R.EnemyArt || {});

  // ===== 魔物的樣子 =====
  // 斷崖的獅鷲：鷹頭獅身、張開的大翅膀
  EA.isGriffin = function (c, u, p, t) {
    const s = u.r || 46, flap = Math.sin(t / 160), y = p.y + Math.sin(t / 320) * 5;
    c.save(); if (!u.alive) c.globalAlpha = 0.4;
    c.fillStyle = "rgba(0,0,0,.15)"; c.beginPath(); c.ellipse(p.x, p.y + s * 1.3, s * 1.1, s * 0.25, 0, 0, Math.PI * 2); c.fill();
    for (const side of [-1, 1]) {      // 翅膀
      c.save(); c.translate(p.x + side * s * 0.35, y - s * 0.2); c.scale(side, 1); c.rotate(-0.25 - flap * 0.3);
      c.fillStyle = "#e8d8b0"; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * 1.0, -s * 1.2, s * 2.0, -s * 0.8);
      for (let k = 0; k < 4; k++) c.lineTo(s * (1.8 - k * 0.45), -s * 0.35 + k * s * 0.12 + (k % 2) * s * 0.22);
      c.closePath(); c.fill(); c.strokeStyle = "#a88a5a"; c.lineWidth = 2; c.stroke(); c.restore();
    }
    c.fillStyle = "#c8902a"; c.beginPath(); c.ellipse(p.x, y + s * 0.25, s * 0.75, s * 0.55, 0, 0, Math.PI * 2); c.fill();      // 獅子的身體
    c.strokeStyle = "#a8701a"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(p.x + s * 0.6, y + s * 0.4); c.quadraticCurveTo(p.x + s * 1.2, y + s * 0.5, p.x + s * 1.1, y - s * 0.1); c.stroke();      // 尾巴
    c.fillStyle = "#f4ecd8"; c.beginPath(); c.arc(p.x, y - s * 0.45, s * 0.42, 0, Math.PI * 2); c.fill();      // 鷹頭
    c.fillStyle = "#f2b02a"; c.beginPath(); c.moveTo(p.x - s * 0.12, y - s * 0.4); c.lineTo(p.x, y - s * 0.05); c.lineTo(p.x + s * 0.12, y - s * 0.4); c.fill();
    c.fillStyle = u.state?.phase2 ? "#f2c040" : "#2a1a0a"; c.beginPath(); c.arc(p.x - s * 0.16, y - s * 0.55, 4, 0, Math.PI * 2); c.arc(p.x + s * 0.16, y - s * 0.55, 4, 0, Math.PI * 2); c.fill();
    c.restore();
  };
  EA.isGriffin.top = 40;
  // 冰霜巨狼：雪白的巨狼、身上結冰、呼出白氣
  function wolf(c, u, p, t, s, body, dark, frost) {
    const y = p.y + Math.sin(t / 400) * 2;
    c.save(); if (!u.alive) c.globalAlpha = 0.4;
    c.fillStyle = "rgba(0,0,0,.15)"; c.beginPath(); c.ellipse(p.x, p.y + s * 0.9, s * 1.1, s * 0.25, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = body; c.beginPath(); c.ellipse(p.x, y + s * 0.2, s * 0.9, s * 0.6, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(p.x - s * 0.55, y - s * 0.2); c.lineTo(p.x - s * 0.35, y - s * 0.95); c.lineTo(p.x - s * 0.1, y - s * 0.35); c.lineTo(p.x + s * 0.1, y - s * 0.35); c.lineTo(p.x + s * 0.35, y - s * 0.95); c.lineTo(p.x + s * 0.55, y - s * 0.2); c.closePath(); c.fill();      // 頭和耳朵
    c.fillStyle = dark; c.beginPath(); c.moveTo(p.x - s * 0.2, y - s * 0.05); c.lineTo(p.x, y + s * 0.22); c.lineTo(p.x + s * 0.2, y - s * 0.05); c.fill();      // 鼻子
    c.fillStyle = frost ? "#3ac8f8" : "#e8402a"; c.shadowColor = c.fillStyle; c.shadowBlur = 8; c.beginPath(); c.ellipse(p.x - s * 0.24, y - s * 0.3, s * 0.09, s * 0.05, 0.3, 0, Math.PI * 2); c.ellipse(p.x + s * 0.24, y - s * 0.3, s * 0.09, s * 0.05, -0.3, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
    if (frost) {
      c.fillStyle = "rgba(200,240,255,.9)"; for (const k of [-0.6, -0.2, 0.2, 0.6]) { c.beginPath(); c.moveTo(p.x + k * s, y - s * 0.05); c.lineTo(p.x + k * s - s * 0.08, y + s * 0.35); c.lineTo(p.x + k * s + s * 0.08, y + s * 0.35); c.fill(); }      // 冰柱
      c.fillStyle = "rgba(255,255,255,.5)"; for (let k = 0; k < 3; k++) { const o = ((t / 600 + k / 3) % 1); c.beginPath(); c.arc(p.x + o * s * 0.6, y + s * 0.3 - o * s * 0.4, s * (0.1 + o * 0.15), 0, Math.PI * 2); c.fill(); }      // 白氣
    }
    c.restore();
  }
  EA.isFrostWolf = (c, u, p, t) => wolf(c, u, p, t, u.r || 50, "#eef6fa", "#3a4a5a", true);
  EA.isFrostWolf.top = 30;
  EA.isIceWolf = (c, u, p, t) => wolf(c, u, p, t, u.r || 26, "#c8e0ee", "#3a4a5a", false);
  // 聖騎士：方塊＋頭盔的十字縫、金邊；聖騎士多一面盾；團長戴披風、頭上的羽飾
  function knight(c, u, p, now, fill, line, shield, cmd) {
    const s = u.r || 28, x = p.x, y = p.y + Math.sin(now / 500) * 1.5;
    c.save(); if (!u.alive) c.globalAlpha = 0.4;
    c.fillStyle = "rgba(0,0,0,.15)"; c.beginPath(); c.ellipse(x, p.y + s * 1.05, s * 0.9, s * 0.22, 0, 0, Math.PI * 2); c.fill();
    if (cmd) { c.fillStyle = "#a8202a"; c.beginPath(); c.moveTo(x - s * 0.9, y - s * 0.6); c.lineTo(x - s * 1.25, y + s * 1.05); c.lineTo(x + s * 1.25, y + s * 1.05); c.lineTo(x + s * 0.9, y - s * 0.6); c.closePath(); c.fill(); }      // 披風
    IS.rr(c, x - s * 0.85, y - s * 0.85, s * 1.7, s * 1.7, s * 0.25); c.fillStyle = fill; c.fill(); c.lineWidth = 3; c.strokeStyle = line; c.stroke();
    c.fillStyle = "#2a2a32"; c.fillRect(x - s * 0.55, y - s * 0.25, s * 1.1, s * 0.12); c.fillRect(x - s * 0.06, y - s * 0.5, s * 0.12, s * 0.7);      // 頭盔的十字縫
    c.strokeStyle = "#f2d048"; c.lineWidth = 2; IS.rr(c, x - s * 0.7, y - s * 0.7, s * 1.4, s * 1.4, s * 0.2); c.stroke();
    if (cmd) { c.fillStyle = "#f4f4f8"; c.beginPath(); c.moveTo(x, y - s * 0.85); c.quadraticCurveTo(x + s * 0.5, y - s * 1.5, x + s * 0.1, y - s * 1.7); c.quadraticCurveTo(x - s * 0.1, y - s * 1.2, x, y - s * 0.85); c.fill(); }      // 羽飾
    if (shield) { c.fillStyle = "#e8e0c8"; c.beginPath(); c.moveTo(x + s * 0.7, y - s * 0.3); c.lineTo(x + s * 1.3, y - s * 0.3); c.lineTo(x + s * 1.3, y + s * 0.3); c.quadraticCurveTo(x + s * 1.0, y + s * 0.8, x + s * 0.7, y + s * 0.3); c.closePath(); c.fill(); c.strokeStyle = "#c8a030"; c.lineWidth = 2; c.stroke(); c.fillStyle = "#c8a030"; c.fillRect(x + s * 0.97, y - s * 0.2, s * 0.06, s * 0.5); c.fillRect(x + s * 0.82, y - s * 0.02, s * 0.36, s * 0.06); }
    c.strokeStyle = "#d8dce4"; c.lineWidth = 4; c.lineCap = "round"; c.beginPath(); c.moveTo(x - s * 0.9, y + s * 0.6); c.lineTo(x - s * 1.4, y - s * 0.4); c.stroke();      // 劍
    c.restore();
  }
  EA.isTrainee = (c, u, p, now) => knight(c, u, p, now, "#f4ecd8", "#a88a4a", false, false);
  EA.isPaladin = (c, u, p, now) => knight(c, u, p, now, "#f8f2e0", "#c8a030", true, false);
  EA.isHolyCommander = (c, u, p, now) => knight(c, u, p, now, "#fffaf0", "#f2c040", true, true);
  EA.isHolyCommander.top = 30;


  // 荒野的奇美拉：獅子的身體和頭、背上的山羊頭、尾巴是一條蛇
  EA.isChimera = function (c, u, p, t) {
    const s = u.r || 50, y = p.y + Math.sin(t / 380) * 2;
    c.save(); if (!u.alive) c.globalAlpha = 0.4;
    c.fillStyle = "rgba(0,0,0,.16)"; c.beginPath(); c.ellipse(p.x, p.y + s * 0.95, s * 1.15, s * 0.25, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#3a8a3a"; c.lineWidth = s * 0.16; c.lineCap = "round"; c.beginPath(); c.moveTo(p.x + s * 0.7, y + s * 0.2); c.bezierCurveTo(p.x + s * 1.4, y + s * 0.3, p.x + s * 1.1, y - s * 0.6, p.x + s * 1.35 + Math.sin(t / 300) * 6, y - s * 0.75); c.stroke();      // 蛇尾
    c.fillStyle = "#3a8a3a"; c.beginPath(); c.arc(p.x + s * 1.35 + Math.sin(t / 300) * 6, y - s * 0.8, s * 0.16, 0, Math.PI * 2); c.fill(); c.fillStyle = "#e8402a"; c.fillRect(p.x + s * 1.45 + Math.sin(t / 300) * 6, y - s * 0.8, s * 0.15, 2);
    c.fillStyle = "#c8902a"; c.beginPath(); c.ellipse(p.x, y + s * 0.25, s * 0.85, s * 0.55, 0, 0, Math.PI * 2); c.fill();      // 身體
    c.fillStyle = "#d8d0c0"; c.beginPath(); c.arc(p.x + s * 0.3, y - s * 0.35, s * 0.28, 0, Math.PI * 2); c.fill();      // 山羊頭
    c.strokeStyle = "#8a6a4a"; c.lineWidth = 4; c.beginPath(); c.arc(p.x + s * 0.2, y - s * 0.62, s * 0.16, Math.PI, Math.PI * 1.9); c.stroke(); c.beginPath(); c.arc(p.x + s * 0.42, y - s * 0.62, s * 0.16, Math.PI * 1.1, Math.PI * 2); c.stroke();
    c.fillStyle = "#2a1a0a"; c.beginPath(); c.arc(p.x + s * 0.24, y - s * 0.36, 2.5, 0, Math.PI * 2); c.arc(p.x + s * 0.38, y - s * 0.36, 2.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#8a4a1a"; c.beginPath(); c.arc(p.x - s * 0.45, y - s * 0.15, s * 0.5, 0, Math.PI * 2); c.fill();      // 獅子的鬃毛＋頭
    c.fillStyle = "#e8b04a"; c.beginPath(); c.arc(p.x - s * 0.45, y - s * 0.12, s * 0.32, 0, Math.PI * 2); c.fill();
    c.fillStyle = u.state?.p2 ? "#e8402a" : "#2a1a0a"; c.beginPath(); c.arc(p.x - s * 0.57, y - s * 0.2, 3.5, 0, Math.PI * 2); c.arc(p.x - s * 0.33, y - s * 0.2, 3.5, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#5a2a0a"; c.beginPath(); c.moveTo(p.x - s * 0.52, y - s * 0.04); c.lineTo(p.x - s * 0.38, y - s * 0.04); c.lineTo(p.x - s * 0.45, y + s * 0.04); c.fill();
    c.restore();
  };
  EA.isChimera.top = 30;
  // 幽谷的曼陀羅花：一朵巨大的紫花，花心是一張臉，底下是根
  function flower(c, u, p, t, s, big) {
    const y = p.y + Math.sin(t / 500) * 2, open = big && u.state?.p2 ? 1.2 : 1;
    c.save(); if (!u.alive) c.globalAlpha = 0.4;
    c.fillStyle = "rgba(0,0,0,.16)"; c.beginPath(); c.ellipse(p.x, p.y + s * 0.9, s * 0.9, s * 0.22, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#6a4a2a"; c.lineWidth = s * 0.1; c.lineCap = "round"; for (const k of [-1, -0.4, 0.4, 1]) { c.beginPath(); c.moveTo(p.x + k * s * 0.15, y + s * 0.4); c.quadraticCurveTo(p.x + k * s * 0.6, y + s * 0.7, p.x + k * s * 0.8, y + s * 0.9); c.stroke(); }      // 根
    c.fillStyle = "#3a7a3a"; c.beginPath(); c.ellipse(p.x - s * 0.5, y + s * 0.35, s * 0.4, s * 0.14, -0.4, 0, Math.PI * 2); c.ellipse(p.x + s * 0.5, y + s * 0.35, s * 0.4, s * 0.14, 0.4, 0, Math.PI * 2); c.fill();      // 葉子
    for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + Math.sin(t / 900) * 0.1; c.fillStyle = k % 2 ? "#8a3ab8" : "#a85ad8"; c.beginPath(); c.ellipse(p.x + Math.cos(a) * s * 0.42 * open, y - s * 0.1 + Math.sin(a) * s * 0.42 * open, s * 0.36, s * 0.2, a, 0, Math.PI * 2); c.fill(); }
    c.fillStyle = "#e8d06a"; c.beginPath(); c.arc(p.x, y - s * 0.1, s * 0.3, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#3a1a2a"; c.beginPath(); c.arc(p.x - s * 0.11, y - s * 0.16, s * 0.05, 0, Math.PI * 2); c.arc(p.x + s * 0.11, y - s * 0.16, s * 0.05, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(p.x, y + s * 0.02, s * 0.1, s * (0.06 + 0.04 * Math.abs(Math.sin(t / 250))), 0, 0, Math.PI * 2); c.fill();      // 張開的嘴
    c.restore();
  }
  EA.isMandrake = (c, u, p, t) => flower(c, u, p, t, u.r || 48, true);
  EA.isMandrake.top = 20;
  EA.isMandrakeling = (c, u, p, t) => flower(c, u, p, t, u.r || 20, false);
  // 巨型史萊姆王：一大團綠色的史萊姆，頭上一頂王冠
  EA.isSlimeKing = function (c, u, p, t) {
    const s = u.r || 64, sq = 1 + Math.sin(t / 260) * 0.05, y = p.y;
    c.save(); if (!u.alive) c.globalAlpha = 0.4;
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(p.x, y + s * 0.75, s * 1.05, s * 0.25, 0, 0, Math.PI * 2); c.fill();
    const g = c.createRadialGradient(p.x - s * 0.3, y - s * 0.3, s * 0.1, p.x, y, s); g.addColorStop(0, u.state?.p2 ? "#e8a07a" : "#9ae8a8"); g.addColorStop(1, u.state?.p2 ? "#c84a3a" : "#2a9a5a");
    c.fillStyle = g; c.beginPath(); c.moveTo(p.x - s * sq, y + s * 0.7); c.quadraticCurveTo(p.x - s * sq, y - s * 0.9 / sq, p.x, y - s * 0.9 / sq); c.quadraticCurveTo(p.x + s * sq, y - s * 0.9 / sq, p.x + s * sq, y + s * 0.7); c.closePath(); c.fill();
    c.fillStyle = "rgba(255,255,255,.4)"; c.beginPath(); c.ellipse(p.x - s * 0.4, y - s * 0.35, s * 0.14, s * 0.22, -0.4, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#1a3a2a"; c.beginPath(); c.arc(p.x - s * 0.25, y - s * 0.05, s * 0.08, 0, Math.PI * 2); c.arc(p.x + s * 0.25, y - s * 0.05, s * 0.08, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#f2c040"; c.strokeStyle = "#a8701a"; c.lineWidth = 2; const cy = y - s * 0.9 / sq;      // 王冠（稍微歪一邊）
    c.save(); c.translate(p.x + s * 0.1, cy); c.rotate(0.15); c.beginPath(); c.moveTo(-s * 0.3, 0); c.lineTo(-s * 0.3, -s * 0.28); c.lineTo(-s * 0.15, -s * 0.12); c.lineTo(0, -s * 0.34); c.lineTo(s * 0.15, -s * 0.12); c.lineTo(s * 0.3, -s * 0.28); c.lineTo(s * 0.3, 0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = "#e8402a"; c.beginPath(); c.arc(0, -s * 0.08, s * 0.05, 0, Math.PI * 2); c.fill(); c.restore();
    c.restore();
  };
  EA.isSlimeKing.top = 40;
  // 深淵海怪：從黑水裡冒出來的頭和觸手；海怪的觸手（小怪）＝一條觸手
  function tentacle(c, x, y, len, w, t, ph, col) {
    c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y);
    for (let k = 1; k <= 8; k++) { const f = k / 8; c.lineTo(x + Math.sin(t / 400 + ph + f * 3) * len * 0.25 * f, y - len * f); c.lineWidth = w * (1 - f * 0.8); }
    c.stroke();
    c.fillStyle = "rgba(230,200,240,.7)"; for (let k = 2; k < 7; k++) { const f = k / 8; c.beginPath(); c.arc(x + Math.sin(t / 400 + ph + f * 3) * len * 0.25 * f + w * 0.2, y - len * f, w * 0.12 * (1 - f * 0.6), 0, Math.PI * 2); c.fill(); }
  }
  EA.isKraken = function (c, u, p, t) {
    const s = u.r || 60, y = p.y + Math.sin(t / 600) * 3;
    c.save(); if (!u.alive) c.globalAlpha = 0.4;
    c.fillStyle = "rgba(20,10,40,.6)"; c.beginPath(); c.ellipse(p.x, p.y + s * 0.6, s * 1.4, s * 0.4, 0, 0, Math.PI * 2); c.fill();      // 黑水
    for (let k = 0; k < 6; k++) { const a = -0.9 + k * 0.36; tentacle(c, p.x + Math.cos(a + Math.PI / 2) * s * 1.1 * (k < 3 ? -1 : 1) * 0 + (k - 2.5) * s * 0.42, p.y + s * 0.55, s * 1.1, s * 0.22, t, k, "#5a2a7a"); }
    c.fillStyle = "#4a2a6a"; c.beginPath(); c.ellipse(p.x, y - s * 0.1, s * 0.7, s * 0.8, 0, Math.PI, 0); c.lineTo(p.x + s * 0.7, y + s * 0.5); c.lineTo(p.x - s * 0.7, y + s * 0.5); c.closePath(); c.fill();
    c.fillStyle = "#f2d048"; c.beginPath(); c.ellipse(p.x - s * 0.25, y + s * 0.05, s * 0.14, s * 0.1, 0, 0, Math.PI * 2); if (u.state?.p2) c.ellipse(p.x + s * 0.25, y + s * 0.05, s * 0.14, s * 0.1, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#1a0a1a"; c.fillRect(p.x - s * 0.27, y - s * 0.02, s * 0.04, s * 0.14); if (u.state?.p2) c.fillRect(p.x + s * 0.23, y - s * 0.02, s * 0.04, s * 0.14);
    if (!u.state?.p2) { c.strokeStyle = "#2a1a3a"; c.lineWidth = 3; c.beginPath(); c.moveTo(p.x + s * 0.12, y + s * 0.05); c.lineTo(p.x + s * 0.38, y + s * 0.05); c.stroke(); }      // 第二隻眼睛還閉著
    c.restore();
  };
  EA.isKraken.top = 60;
  EA.isTentacle = function (c, u, p, t) {
    const s = u.r || 24; c.save(); if (!u.alive) c.globalAlpha = 0.4;
    c.fillStyle = "rgba(20,10,40,.5)"; c.beginPath(); c.ellipse(p.x, p.y + s * 0.8, s * 0.9, s * 0.25, 0, 0, Math.PI * 2); c.fill();
    tentacle(c, p.x, p.y + s * 0.8, s * 2.2, s * 0.6, t, p.x / 50, "#6a3a8a"); c.restore();
  };
  EA.isTentacle.top = 30;


  // ===== 魔王城（使用者 12/28）：四天王＋魔王 =====
  // 火焰天王・熔岩巨獸：大型爬行恐龍，黑色岩殼、裂縫裡是熔岩
  EA.isLavaBeast = function (c, u, p, t) {
    const s = u.r || 64, y = p.y + Math.sin(t / 420) * 2, glow = 0.6 + 0.4 * Math.sin(t / 200);
    c.save(); if (!u.alive) c.globalAlpha = 0.4;
    c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(p.x, p.y + s * 0.75, s * 1.4, s * 0.28, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#3a2a24"; for (const [dx, dy] of [[-0.8, 0.5], [-0.35, 0.6], [0.35, 0.6], [0.8, 0.5]]) { c.beginPath(); c.ellipse(p.x + dx * s, y + dy * s, s * 0.16, s * 0.24, 0, 0, Math.PI * 2); c.fill(); }      // 腳
    c.strokeStyle = "#3a2a24"; c.lineWidth = s * 0.28; c.lineCap = "round"; c.beginPath(); c.moveTo(p.x + s * 0.8, y + s * 0.15); c.quadraticCurveTo(p.x + s * 1.5, y + s * 0.1, p.x + s * 1.75, y - s * 0.25 + Math.sin(t / 300) * 6); c.stroke();      // 尾巴
    c.fillStyle = "#4a3028"; c.beginPath(); c.ellipse(p.x, y + s * 0.15, s * 1.0, s * 0.55, 0, 0, Math.PI * 2); c.fill();      // 身體
    c.strokeStyle = `rgba(255,${120 + glow * 60},40,${0.7 + glow * 0.3})`; c.lineWidth = 3; c.shadowColor = "#ff6a1a"; c.shadowBlur = 10;      // 熔岩裂縫
    for (let k = 0; k < 5; k++) { const x0 = p.x - s * 0.7 + k * s * 0.35; c.beginPath(); c.moveTo(x0, y - s * 0.25); c.lineTo(x0 + s * 0.1, y + s * 0.05); c.lineTo(x0 - s * 0.05, y + s * 0.35); c.stroke(); }
    c.shadowBlur = 0;
    c.fillStyle = "#2a1a16"; for (let k = 0; k < 6; k++) { const x0 = p.x - s * 0.75 + k * s * 0.3; c.beginPath(); c.moveTo(x0 - s * 0.1, y - s * 0.3); c.lineTo(x0, y - s * (0.62 + (k % 2) * 0.12)); c.lineTo(x0 + s * 0.1, y - s * 0.3); c.fill(); }      // 背上的岩刺
    c.fillStyle = "#4a3028"; c.beginPath(); c.ellipse(p.x - s * 1.05, y - s * 0.05, s * 0.45, s * 0.3, -0.2, 0, Math.PI * 2); c.fill();      // 頭
    c.fillStyle = "#ff8a2a"; c.beginPath(); c.moveTo(p.x - s * 1.45, y + s * 0.02); c.lineTo(p.x - s * 0.95, y + s * 0.08); c.lineTo(p.x - s * 1.4, y + s * 0.16); c.fill();      // 嘴裡的火
    c.fillStyle = u.state?.p2 ? "#fff07a" : "#ffb02a"; c.shadowColor = "#ff6a1a"; c.shadowBlur = 8; c.beginPath(); c.arc(p.x - s * 1.15, y - s * 0.16, s * 0.06, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
    c.restore();
  };
  EA.isLavaBeast.top = 50;
  // 寒冰天王・冰晶巨人：冰晶堆成的巨人（幾何的身體、肩膀上的冰晶）
  EA.isCrystalGiant = function (c, u, p, t) {
    const s = u.r || 62, y = p.y + Math.sin(t / 600) * 2, shine = 0.5 + 0.5 * Math.sin(t / 400);
    c.save(); if (!u.alive) c.globalAlpha = 0.4;
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(p.x, p.y + s * 1.0, s * 1.0, s * 0.25, 0, 0, Math.PI * 2); c.fill();
    const poly = (pts, fill) => { c.fillStyle = fill; c.beginPath(); pts.forEach(([x, yy], i) => (i ? c.lineTo(p.x + x * s, y + yy * s) : c.moveTo(p.x + x * s, y + yy * s))); c.closePath(); c.fill(); c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 1.5; c.stroke(); };
    poly([[-0.35, 0.5], [-0.55, 1.0], [-0.15, 1.0], [-0.1, 0.5]], "#7ac8e8"); poly([[0.35, 0.5], [0.55, 1.0], [0.15, 1.0], [0.1, 0.5]], "#7ac8e8");      // 腿
    poly([[-0.6, -0.4], [0.6, -0.4], [0.45, 0.55], [-0.45, 0.55]], "#9ae0f4");      // 身體
    poly([[-0.6, -0.4], [-1.05, 0.25], [-0.85, 0.35], [-0.5, -0.05]], "#7ac8e8"); poly([[0.6, -0.4], [1.05, 0.25], [0.85, 0.35], [0.5, -0.05]], "#7ac8e8");      // 手臂
    poly([[-1.05, 0.25], [-1.2, 0.5], [-0.85, 0.58], [-0.8, 0.35]], "#c8f2ff"); poly([[1.05, 0.25], [1.2, 0.5], [0.85, 0.58], [0.8, 0.35]], "#c8f2ff");      // 拳頭
    poly([[-0.25, -0.4], [-0.3, -0.75], [0, -0.9], [0.3, -0.75], [0.25, -0.4]], "#c8f2ff");      // 頭
    for (const [x, h] of [[-0.55, 0.5], [-0.42, 0.35], [0.5, 0.55], [0.38, 0.32]]) poly([[x - 0.06, -0.4], [x, -0.4 - h], [x + 0.06, -0.4]], "#e8faff");      // 肩上的冰晶
    c.fillStyle = `rgba(90,216,240,${0.6 + shine * 0.4})`; c.shadowColor = "#5ad8f0"; c.shadowBlur = 14; c.beginPath(); c.arc(p.x, y, s * 0.13, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;      // 胸口的光（燭台的水藍火）
    c.fillStyle = "#1a4a6a"; c.fillRect(p.x - s * 0.15, y - s * 0.7, s * 0.08, s * 0.05); c.fillRect(p.x + s * 0.07, y - s * 0.7, s * 0.08, s * 0.05);
    c.restore();
  };
  EA.isCrystalGiant.top = 60;
  // 閃電天王・鳴雷積雲：一大團黑雲，裡面有黃色的雷光和兩隻眼睛
  EA.isThunderCloud = function (c, u, p, t) {
    const s = u.r || 58, y = p.y + Math.sin(t / 500) * 5, flash = (Math.sin(t / 90) > 0.93) || u.state?.p2 && Math.sin(t / 60) > 0.85;
    c.save(); if (!u.alive) c.globalAlpha = 0.4;
    c.fillStyle = "rgba(0,0,0,.15)"; c.beginPath(); c.ellipse(p.x, p.y + s * 1.2, s * 1.0, s * 0.22, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = flash ? "#6a6a7a" : "#3a3a4a";
    for (const [dx, dy, r] of [[-0.7, 0.1, 0.45], [-0.3, -0.25, 0.55], [0.25, -0.3, 0.6], [0.7, 0.05, 0.45], [0, 0.2, 0.55], [-0.45, 0.3, 0.35], [0.45, 0.3, 0.38]]) { c.beginPath(); c.arc(p.x + dx * s + Math.sin(t / 700 + dx * 5) * 3, y + dy * s, r * s, 0, Math.PI * 2); c.fill(); }
    c.strokeStyle = "#f2d048"; c.lineWidth = 3; c.shadowColor = "#f2d048"; c.shadowBlur = 10;
    for (let k = 0; k < 3; k++) { const x0 = p.x + (k - 1) * s * 0.45, ph = (t / 300 + k) % 1; if (ph > 0.5) continue; c.beginPath(); c.moveTo(x0, y + s * 0.45); c.lineTo(x0 - 8, y + s * 0.7); c.lineTo(x0 + 6, y + s * 0.75); c.lineTo(x0 - 4, y + s * 1.05); c.stroke(); }
    c.fillStyle = "#fff07a"; c.beginPath(); c.ellipse(p.x - s * 0.22, y - s * 0.05, s * 0.1, s * 0.06, 0.2, 0, Math.PI * 2); c.ellipse(p.x + s * 0.22, y - s * 0.05, s * 0.1, s * 0.06, -0.2, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
    c.restore();
  };
  EA.isThunderCloud.top = 40;
  // 黑暗天王・黑暗法師（人類＝方塊）：紫色的方塊＋兜帽的陰影、發光的眼睛、法杖
  EA.isDarkMage = function (c, u, p, t) {
    const s = u.r || 34, x = p.x, y = p.y + Math.sin(t / 500) * 2;
    c.save(); if (!u.alive) c.globalAlpha = 0.4;
    c.fillStyle = "rgba(0,0,0,.18)"; c.beginPath(); c.ellipse(x, p.y + s * 1.05, s * 0.9, s * 0.22, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "rgba(138,58,184,.25)"; c.beginPath(); c.arc(x, y, s * (1.4 + 0.1 * Math.sin(t / 300)), 0, Math.PI * 2); c.fill();      // 暗之氣
    IS.rr(c, x - s * 0.85, y - s * 0.85, s * 1.7, s * 1.7, s * 0.25); c.fillStyle = "#4a1a6a"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#c88af0"; c.stroke();
    c.fillStyle = "#1a0a24"; c.beginPath(); c.moveTo(x - s * 0.65, y + s * 0.1); c.quadraticCurveTo(x, y - s * 1.0, x + s * 0.65, y + s * 0.1); c.closePath(); c.fill();      // 兜帽的陰影
    c.fillStyle = "#e88af8"; c.shadowColor = "#c84af0"; c.shadowBlur = 8; c.fillRect(x - s * 0.3, y - s * 0.22, s * 0.16, s * 0.08); c.fillRect(x + s * 0.14, y - s * 0.22, s * 0.16, s * 0.08); c.shadowBlur = 0;
    c.strokeStyle = "#6a4a2a"; c.lineWidth = 4; c.beginPath(); c.moveTo(x + s * 1.1, y + s * 0.9); c.lineTo(x + s * 1.1, y - s * 1.1); c.stroke();      // 法杖
    c.fillStyle = "#c84af0"; c.shadowColor = "#c84af0"; c.shadowBlur = 12; c.beginPath(); c.arc(x + s * 1.1, y - s * 1.2, s * 0.18, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
    c.restore();
  };
  EA.isDarkMage.top = 20;
  EA.isMageShadow = (c, u, p, t) => { c.save(); c.globalAlpha = (u.alive ? 0.75 : 0.3); EA.isDarkMage(c, { ...u, alive: true }, p, t); c.restore(); };
  EA.isIceShard = function (c, u, p, t) { const s = u.r || 24; c.save(); if (!u.alive) c.globalAlpha = 0.4; c.fillStyle = "#9ae8f8"; c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.moveTo(p.x, p.y - s); c.lineTo(p.x + s * 0.7, p.y); c.lineTo(p.x + s * 0.3, p.y + s * 0.8); c.lineTo(p.x - s * 0.4, p.y + s * 0.8); c.lineTo(p.x - s * 0.7, p.y); c.closePath(); c.fill(); c.stroke(); c.fillStyle = "#1a4a6a"; c.fillRect(p.x - 7, p.y - 2, 4, 4); c.fillRect(p.x + 3, p.y - 2, 4, 4); c.restore(); };
  EA.isSpark = function (c, u, p, t) { const s = u.r || 20; c.save(); if (!u.alive) c.globalAlpha = 0.4; c.fillStyle = "#fff07a"; c.shadowColor = "#f2d048"; c.shadowBlur = 14; c.beginPath(); c.arc(p.x, p.y, s * 0.7, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#f2d048"; c.lineWidth = 2; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2 + t / 200; c.beginPath(); c.moveTo(p.x + Math.cos(a) * s * 0.7, p.y + Math.sin(a) * s * 0.7); c.lineTo(p.x + Math.cos(a + 0.2) * s * 1.1, p.y + Math.sin(a + 0.2) * s * 1.1); c.stroke(); } c.shadowBlur = 0; c.restore(); };
  // 傳奇燭台（使用者的草圖 shots/ref-sj/maou-candelabra.png）：彎曲的灰色燭台、中間像一顆頭，四根蠟燭＝紅、黃、水藍、紫
  //   lit：哪幾根還亮著 { red, yellow, cyan, purple }；s＝大小
  const CANDLE = { red: "#e8402a", yellow: "#f2d048", cyan: "#5ad8f0", purple: "#a84af0" };
  function candelabra(c, x, y, s, t, lit, face) {
    c.save(); c.lineCap = "round"; c.lineJoin = "round";
    const arm = (pts, w) => { c.strokeStyle = "#8a8a92"; c.lineWidth = w * s; c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(x + a * s, y + b * s) : c.moveTo(x + a * s, y + b * s))); c.stroke(); };
    arm([[-0.3, 0.05], [-0.8, 0.3], [-1.05, 0.55], [-1.05, 0.95], [-1.35, 0.95]], 0.07);      // 左下（紅）
    arm([[-0.3, 0.05], [-0.6, -0.05], [-1.0, -0.05]], 0.06);                                    // 左上（黃）
    arm([[0.25, -0.12], [0.5, -0.25], [0.5, -0.7]], 0.06);                                      // 上（水藍）
    arm([[0.25, -0.12], [0.6, 0.1], [0.95, 0.4], [1.2, 0.45]], 0.07);                           // 右（紫）
    c.fillStyle = "#8a8a92"; c.beginPath(); c.moveTo(x - 0.42 * s, y - 0.12 * s); c.lineTo(x + 0.28 * s, y - 0.2 * s); c.lineTo(x + 0.05 * s, y + 0.22 * s); c.closePath(); c.fill();      // 中間（像一顆頭）
    if (face) { c.fillStyle = "#e8402a"; c.shadowColor = "#e8402a"; c.shadowBlur = 8; c.beginPath(); c.ellipse(x - 0.02 * s, y - 0.06 * s, 0.07 * s, 0.035 * s, 0, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0; }
    else { c.fillStyle = "#4a4a52"; c.fillRect(x - 0.08 * s, y - 0.08 * s, 0.12 * s, 0.04 * s); }
    const candle = (cx, cy, col, on) => {
      c.fillStyle = "#c8c8cc"; c.fillRect(cx - 0.05 * s, cy - 0.16 * s, 0.1 * s, 0.16 * s);
      if (!on) { c.strokeStyle = "rgba(160,160,170,.5)"; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, cy - 0.17 * s); c.quadraticCurveTo(cx + 6, cy - 0.3 * s, cx - 2, cy - 0.42 * s); c.stroke(); return; }      // 熄了：一縷煙
      const f = Math.sin(t / 120 + cx) * 0.03 * s;
      c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 16; c.beginPath(); c.moveTo(cx - 0.06 * s, cy - 0.17 * s); c.quadraticCurveTo(cx - 0.08 * s + f, cy - 0.4 * s, cx + f, cy - 0.62 * s); c.quadraticCurveTo(cx + 0.08 * s + f, cy - 0.4 * s, cx + 0.06 * s, cy - 0.17 * s); c.closePath(); c.fill(); c.shadowBlur = 0;
    };
    candle(x - 1.35 * s, y + 0.95 * s, CANDLE.red, lit.red); candle(x - 1.0 * s, y - 0.05 * s, CANDLE.yellow, lit.yellow);
    candle(x + 0.5 * s, y - 0.7 * s, CANDLE.cyan, lit.cyan); candle(x + 1.2 * s, y + 0.45 * s, CANDLE.purple, lit.purple);
    c.restore();
  }
  IS.candelabra = candelabra;
  // 魔王：第一階段＝方塊（人形）＋雙角、黑色披風、紅眼；第二階段＝和燭台融合的「傳說魔王」（使用者 12/28 的草圖）
  EA.isMaou = function (c, u, p, t) {
    const s = u.r || 44, x = p.x, y = p.y + Math.sin(t / 500) * 2;
    c.save(); if (!u.alive) c.globalAlpha = 0.4;
    if (u.state?.p2) {
      // 傳說魔王（使用者 12/28 的草圖 shots/ref-sj/maou-legend.png）：紫色方塊（金邊）、紅眼，臉上爬滿燭台的銀灰色枝條；
      //   頭頂兩隻灰色的手臂舉著紅、黃兩根蠟燭，左右兩側是水藍、紫；底下攤開一大片暗紅色的披風
      const fl = (fx, fy, col, k) => { const f = Math.sin(t / 110 + k) * s * 0.05; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 16; c.beginPath(); c.moveTo(fx - s * 0.09, fy); c.quadraticCurveTo(fx - s * 0.12 + f, fy - s * 0.3, fx + f, fy - s * 0.5); c.quadraticCurveTo(fx + s * 0.12 + f, fy - s * 0.3, fx + s * 0.09, fy); c.closePath(); c.fill(); c.shadowBlur = 0; };
      const g = c.createRadialGradient(x, y, 0, x, y, s * 2.8); g.addColorStop(0, "rgba(120,40,160,.32)"); g.addColorStop(1, "rgba(120,40,160,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, s * 2.8, 0, Math.PI * 2); c.fill();
      // 披風（使用者 12/28：分層畫）：後、中、前三層，越後面越寬、越暗，各自用不同的節奏飄動；每層下襬都是尖的，上面有褶痕
      const cy = y + s * 0.5;
      const cape = (wid, drop, col, dark, ph, tip) => {
        const wv = Math.sin(t / 520 + ph) * s * 0.07, wv2 = Math.sin(t / 430 + ph * 1.7) * s * 0.05;
        c.fillStyle = col; c.beginPath();
        c.moveTo(x - s * 0.5, cy - s * 0.12);
        c.quadraticCurveTo(x - s * wid * 0.5, cy - s * 0.3 + wv, x - s * wid, cy - s * 0.02 + wv);                       // 左邊往外攤
        c.quadraticCurveTo(x - s * wid * 0.75, cy + s * drop * 0.55 + wv2, x - s * wid * 0.35, cy + s * drop * 0.8);       // 左下襬
        c.lineTo(x - s * wid * 0.18, cy + s * drop * 0.65); c.lineTo(x, cy + s * drop * tip);                                 // 中間的尖角
        c.lineTo(x + s * wid * 0.18, cy + s * drop * 0.65); c.lineTo(x + s * wid * 0.35, cy + s * drop * 0.8);
        c.quadraticCurveTo(x + s * wid * 0.75, cy + s * drop * 0.55 - wv2, x + s * wid, cy - s * 0.02 - wv);
        c.quadraticCurveTo(x + s * wid * 0.5, cy - s * 0.3 - wv, x + s * 0.5, cy - s * 0.12); c.closePath(); c.fill();
        c.strokeStyle = dark; c.lineWidth = 1.8; c.lineCap = "round";
        const n = Math.round(wid * 4);
        for (let k = -n; k <= n; k++) { if (Math.abs(k) < 2) continue; const f = k / n, bx = x + f * s * wid * 0.92; c.beginPath(); c.moveTo(bx, cy - s * 0.05 + Math.abs(f) * s * 0.02); c.lineTo(bx + f * s * 0.08, cy + s * drop * (0.62 - Math.abs(f) * 0.42)); c.stroke(); }
        c.strokeStyle = "rgba(255,120,140,.18)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - s * wid, cy - s * 0.02 + wv); c.quadraticCurveTo(x - s * wid * 0.5, cy - s * 0.3 + wv, x - s * 0.5, cy - s * 0.12); c.moveTo(x + s * 0.5, cy - s * 0.12); c.quadraticCurveTo(x + s * wid * 0.5, cy - s * 0.3 - wv, x + s * wid, cy - s * 0.02 - wv); c.stroke();      // 上緣的反光
      };
      cape(2.7, 1.6, "#2a0208", "#140004", 0, 1.15);      // 後層：最寬、最長、最暗
      cape(2.15, 1.2, "#560818", "#2a030a", 1.3, 1.1);     // 中層
      cape(1.6, 0.8, "#8a1428", "#4a0812", 2.6, 1.05);     // 前層：最短、最亮
      // 手臂：頭頂兩隻（紅、黃），左右兩隻短的（水藍、紫）
      c.strokeStyle = "#8a8a92"; c.lineWidth = s * 0.1; c.lineCap = "round";
      const arm = (pts) => { c.beginPath(); pts.forEach(([a2, b2], i) => (i ? c.lineTo(x + a2 * s, y + b2 * s) : c.moveTo(x + a2 * s, y + b2 * s))); c.stroke(); };
      arm([[-0.45, -0.75], [-0.8, -1.2], [-0.95, -1.95]]); arm([[0.45, -0.75], [0.8, -1.2], [0.92, -1.95]]);
      arm([[-0.85, 0.35], [-1.05, 0.3], [-1.12, 0.05]]); arm([[0.85, 0.35], [1.05, 0.3], [1.12, 0.05]]);
      c.fillStyle = "#c8c8cc"; for (const [cx2, cy2] of [[-0.95, -1.95], [0.92, -1.95], [-1.12, 0.05], [1.12, 0.05]]) c.fillRect(x + cx2 * s - s * 0.07, y + cy2 * s - s * 0.1, s * 0.14, s * 0.12);
      fl(x - 0.95 * s, y - 2.05 * s, CANDLE.red, 0); fl(x + 0.92 * s, y - 2.05 * s, CANDLE.yellow, 1); fl(x - 1.12 * s, y - 0.05 * s, CANDLE.cyan, 2); fl(x + 1.12 * s, y - 0.05 * s, CANDLE.purple, 3);
      // 身體：紫色方塊、金邊
      IS.rr(c, x - s * 0.85, y - s * 0.85, s * 1.7, s * 1.7, s * 0.25); c.fillStyle = "#9a3aa8"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#f2b02a"; c.stroke();
      // 臉上的銀灰色枝條（燭台長進了身體）
      c.lineWidth = s * 0.06; c.strokeStyle = "rgba(200,200,210,.9)";
      c.beginPath(); c.moveTo(x - s * 0.55, y - s * 0.85); c.quadraticCurveTo(x - s * 0.45, y + s * 0.1, x, y + s * 0.35); c.quadraticCurveTo(x + s * 0.45, y + s * 0.1, x + s * 0.55, y - s * 0.85); c.stroke();
      c.beginPath(); c.moveTo(x - s * 0.15, y - s * 0.85); c.quadraticCurveTo(x - s * 0.1, y - s * 0.3, x + s * 0.5, y + s * 0.15); c.moveTo(x + s * 0.15, y - s * 0.85); c.quadraticCurveTo(x + s * 0.1, y - s * 0.3, x - s * 0.5, y + s * 0.15); c.stroke();
      c.strokeStyle = "rgba(140,140,150,.9)"; c.beginPath(); c.moveTo(x - s * 0.7, y + s * 0.2); c.quadraticCurveTo(x, y - s * 0.2, x + s * 0.7, y + s * 0.2); c.moveTo(x, y + s * 0.35); c.lineTo(x, y + s * 1.25); c.stroke();      // 一路長到披風
      // 紅眼
      c.fillStyle = "#e8202a"; c.shadowColor = "#ff2a2a"; c.shadowBlur = 10;
      for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * 0.15, y - s * 0.32); c.quadraticCurveTo(x + k * s * 0.3, y - s * 0.48, x + k * s * 0.5, y - s * 0.38); c.quadraticCurveTo(x + k * s * 0.35, y - s * 0.18, x + k * s * 0.15, y - s * 0.32); c.fill(); }
      c.shadowBlur = 0;
      c.restore(); return;
    }
    c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(x, p.y + s * 1.05, s, s * 0.24, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#1a0a1a"; c.beginPath(); c.moveTo(x - s * 0.9, y - s * 0.5); c.lineTo(x - s * 1.35, y + s * 1.05); c.lineTo(x + s * 1.35, y + s * 1.05); c.lineTo(x + s * 0.9, y - s * 0.5); c.closePath(); c.fill();      // 披風
    c.fillStyle = "#6a1a2a"; c.beginPath(); c.moveTo(x - s * 0.8, y - s * 0.45); c.lineTo(x - s * 1.15, y + s * 0.95); c.lineTo(x - s * 0.9, y + s * 0.95); c.closePath(); c.fill();
    IS.rr(c, x - s * 0.85, y - s * 0.85, s * 1.7, s * 1.7, s * 0.25); c.fillStyle = "#3a1a4a"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#c8a040"; c.stroke();
    c.fillStyle = "#d8d0c0"; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * 0.55, y - s * 0.85); c.quadraticCurveTo(x + k * s * 1.1, y - s * 1.2, x + k * s * 0.9, y - s * 1.7); c.quadraticCurveTo(x + k * s * 0.8, y - s * 1.2, x + k * s * 0.3, y - s * 0.85); c.fill(); }      // 雙角
    c.fillStyle = "#e8402a"; c.shadowColor = "#e8402a"; c.shadowBlur = 8; c.fillRect(x - s * 0.38, y - s * 0.2, s * 0.22, s * 0.09); c.fillRect(x + s * 0.16, y - s * 0.2, s * 0.22, s * 0.09); c.shadowBlur = 0;
    c.fillStyle = "#c8a040"; c.font = `900 ${Math.round(s * 0.55)}px 'Noto Sans TC',sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("魔", x, y + s * 0.3);
    c.restore();
  };
  EA.isMaou.top = 100;

  // ===== 地面 =====
  function groundOf(kind, c, x0, y0, w, h, now) {
    if (kind === "frost") {
      c.fillStyle = "#eef4f8"; c.fillRect(x0, y0, w, h);
      for (let j = Math.floor(y0 / 90); j * 90 < y0 + h; j++) for (let i = Math.floor(x0 / 90); i * 90 < x0 + w; i++) { const hh = IS.hash(i, j); if (hh % 5) continue; c.fillStyle = hh % 2 ? "rgba(160,210,235,.45)" : "rgba(255,255,255,.9)"; c.beginPath(); c.ellipse(i * 90 + (hh % 60), j * 90 + ((hh >> 4) % 60), 30 + (hh % 30), 10, 0, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = "rgba(255,255,255,.7)"; for (let k = 0; k < 40; k++) { const hh = IS.hash(k, 99); c.fillRect(x0 + ((hh % w) + now / 20 * (1 + k % 3)) % w, y0 + (((hh >> 8) % h) + now / 12) % h, 3, 3); }      // 雪
    } else if (kind === "cliff") {
      IS.ground(c, "grass", x0, y0, w, h, now);
      c.fillStyle = "rgba(120,100,80,.25)"; for (let j = Math.floor(y0 / 120); j * 120 < y0 + h; j++) for (let i = Math.floor(x0 / 120); i * 120 < x0 + w; i++) { const hh = IS.hash(i, j + 7); if (hh % 4) continue; c.beginPath(); c.ellipse(i * 120 + (hh % 80), j * 120 + ((hh >> 4) % 80), 40, 16, 0, 0, Math.PI * 2); c.fill(); }
    } else if (kind === "arena") {
      c.fillStyle = "#d8c49a"; c.fillRect(x0, y0, w, h);
      for (let j = Math.floor(y0 / 60); j * 60 < y0 + h; j++) for (let i = Math.floor(x0 / 60); i * 60 < x0 + w; i++) { const hh = IS.hash(i, j + 3); if (hh % 6) continue; c.fillStyle = "rgba(160,130,90,.3)"; c.beginPath(); c.arc(i * 60 + (hh % 50), j * 60 + ((hh >> 4) % 50), 4 + (hh % 6), 0, Math.PI * 2); c.fill(); }
    } else if (kind === "waste") {      // 荒野：乾裂的土、骨頭
      IS.ground(c, "dirt", x0, y0, w, h, now); c.fillStyle = "rgba(200,140,70,.25)"; c.fillRect(x0, y0, w, h);
      c.strokeStyle = "rgba(90,50,20,.35)"; c.lineWidth = 2;
      for (let j = Math.floor(y0 / 110); j * 110 < y0 + h; j++) for (let i = Math.floor(x0 / 110); i * 110 < x0 + w; i++) { const hh = IS.hash(i, j + 11); if (hh % 3) continue; const x = i * 110 + (hh % 70), y = j * 110 + ((hh >> 5) % 70); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20, y + 8); c.lineTo(x + 26, y + 26); c.moveTo(x + 20, y + 8); c.lineTo(x + 40, y + 2); c.stroke(); }
    } else if (kind === "bloom") {      // 幽谷：暗紫色的草、發光的小花
      c.fillStyle = "#2a2238"; c.fillRect(x0, y0, w, h);
      for (let j = Math.floor(y0 / 70); j * 70 < y0 + h; j++) for (let i = Math.floor(x0 / 70); i * 70 < x0 + w; i++) { const hh = IS.hash(i, j + 5); const x = i * 70 + (hh % 50), y = j * 70 + ((hh >> 4) % 50);
        if (hh % 3 === 0) { c.fillStyle = "rgba(90,70,120,.5)"; c.beginPath(); c.ellipse(x, y, 22, 8, 0, 0, Math.PI * 2); c.fill(); }
        if (hh % 7 === 0) { c.fillStyle = `rgba(${hh % 2 ? "220,120,255" : "255,140,200"},${0.5 + 0.3 * Math.sin(now / 600 + hh)})`; c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2); c.fill(); } }
      c.fillStyle = "rgba(200,180,230,.08)"; for (let k = 0; k < 5; k++) { const o = (now / 9000 + k / 5) % 1; c.beginPath(); c.ellipse(x0 + o * w, y0 + ((k * 197) % h), 260, 60, 0, 0, Math.PI * 2); c.fill(); }      // 霧
    } else if (kind === "swamp") {      // 沼澤：泥地＋一攤攤綠水
      c.fillStyle = "#4a5a34"; c.fillRect(x0, y0, w, h);
      for (let j = Math.floor(y0 / 130); j * 130 < y0 + h; j++) for (let i = Math.floor(x0 / 130); i * 130 < x0 + w; i++) { const hh = IS.hash(i, j + 9); if (hh % 3) continue; const x = i * 130 + (hh % 80), y = j * 130 + ((hh >> 4) % 80);
        c.fillStyle = "rgba(60,140,90,.6)"; c.beginPath(); c.ellipse(x, y, 46 + (hh % 30), 20, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = "rgba(170,230,170,.5)"; const bb = (now / 900 + hh) % 1; c.beginPath(); c.arc(x + 10, y - 2, 3 + bb * 4, 0, Math.PI * 2); c.fill(); }
    } else if (kind === "abyss") {      // 黑潮：濕的黑色礁岩＋浪
      c.fillStyle = "#1a1a2a"; c.fillRect(x0, y0, w, h);
      for (let j = Math.floor(y0 / 90); j * 90 < y0 + h; j++) for (let i = Math.floor(x0 / 90); i * 90 < x0 + w; i++) { const hh = IS.hash(i, j + 13); if (hh % 4) continue; c.fillStyle = "rgba(60,60,90,.6)"; c.beginPath(); c.ellipse(i * 90 + (hh % 60), j * 90 + ((hh >> 4) % 60), 30, 14, 0, 0, Math.PI * 2); c.fill(); }
      c.strokeStyle = "rgba(120,90,180,.25)"; c.lineWidth = 2; for (let k = 0; k < 8; k++) { const y = y0 + ((k * 151 + now / 30) % h); c.beginPath(); for (let x = x0; x < x0 + w; x += 30) c.lineTo(x, y + Math.sin(x / 60 + now / 700) * 6); c.stroke(); }
    } else if (/^castle/.test(kind)) {      // 魔王城：深色石磚；四座塔各帶自己的顏色（castleFire／castleIce／castleThunder／castleDark）
      const tint = { castleFire: "rgba(232,64,42,", castleIce: "rgba(90,216,240,", castleThunder: "rgba(242,208,72,", castleDark: "rgba(168,74,240," }[kind] || "rgba(120,60,160,";
      c.fillStyle = "#1e1a24"; c.fillRect(x0, y0, w, h);
      for (let j = Math.floor(y0 / 48); j * 48 < y0 + h; j++) for (let i = Math.floor(x0 / 96) - 1; i * 96 < x0 + w; i++) { const hh = IS.hash(i, j + 21); c.fillStyle = hh % 3 ? "#26212e" : "#2c2636"; c.fillRect(i * 96 + (j % 2) * 48 + 2, j * 48 + 2, 92, 44); }
      c.fillStyle = tint + (0.08 + 0.04 * Math.sin(now / 900)) + ")"; c.fillRect(x0, y0, w, h);
    } else IS.ground(c, "grass", x0, y0, w, h, now);
  }
  const GROUNDS = ["castle", "castleFire", "castleIce", "castleThunder", "castleDark", "frost", "cliff", "arena", "waste", "bloom", "swamp", "abyss"];
  // 戰鬥地面（isField 的變體；isekai.js 不認得的地面在這裡補上）
  const room = R.CONFIG?.rooms?.isField;
  if (room) {
    const base = room.drawUnder;
    room.drawUnder = function (ctx, now, B) {
      const g = B.room?.ground, A = B.cfg.arena;
      if (!GROUNDS.includes(g)) return base.call(this, ctx, now, B);
      groundOf(g, ctx, 0, 0, A.w, A.h, now);
      if (g === "arena") { ctx.strokeStyle = "rgba(120,90,50,.5)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(A.w / 2, A.h / 2, A.w * 0.46, A.h * 0.44, 0, 0, Math.PI * 2); ctx.stroke(); for (const [x, y] of [[60, 90], [A.w - 60, 90], [60, A.h - 40], [A.w - 60, A.h - 40]]) IS.banner(ctx, x, y - 30, "#f2d048", "✚", now); }
      if (g === "frost") for (const [x, y] of [[70, 110], [A.w - 70, 130], [60, A.h - 40], [A.w - 70, A.h - 40]]) IS.tree(ctx, x, y, 0.9, "pine", now);
      if (g === "abyss") { ctx.fillStyle = "#0a0a18"; ctx.fillRect(0, 0, A.w, 90); ctx.strokeStyle = "rgba(140,100,200,.5)"; ctx.lineWidth = 3; ctx.beginPath(); for (let x = 0; x <= A.w; x += 20) ctx.lineTo(x, 90 + Math.sin(x / 50 + now / 500) * 8); ctx.stroke(); }
      if (/^castle/.test(g)) for (const [x, y] of [[60, 120], [A.w - 60, 120], [60, A.h - 30], [A.w - 60, A.h - 30]]) { ctx.fillStyle = "#3a3444"; ctx.fillRect(x - 18, y - 80, 36, 80); ctx.fillStyle = "#4a4456"; ctx.fillRect(x - 24, y - 88, 48, 10); const col = { castleFire: "232,64,42", castleIce: "90,216,240", castleThunder: "242,208,72" }[g] || "168,74,240"; ctx.fillStyle = `rgba(${col},${0.6 + 0.3 * Math.sin(now / 200 + x)})`; ctx.beginPath(); ctx.arc(x, y - 96, 8, 0, Math.PI * 2); ctx.fill(); }
      if (g === "swamp") for (const [x, y] of [[70, 110], [A.w - 70, 120], [60, A.h - 40], [A.w - 70, A.h - 40]]) IS.tree(ctx, x, y, 0.9, "round", now);
      if (g === "cliff") { ctx.fillStyle = "#3a5a7a"; ctx.fillRect(0, 0, A.w, 26); ctx.fillStyle = "#8a7a6a"; for (let x = 0; x < A.w; x += 40) ctx.fillRect(x, 20, 30, 14 + (x % 3) * 4); }
    };
  }

  // ===== 地圖＋玩法的產生器 =====
  function make(id, cfg) {
    const W = cfg.w || 2400, H = cfg.h || 1800;
    // 裝飾（樹、石頭、冰）：固定種子，避開路、Boss 的巢、魔物
    let sd = cfg.seed || 777; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    const path = { x: W / 2 - 60, y: 380, w: 120, h: H - 420 }, nest = cfg.boss || cfg.gate || cfg.final;
    const deco = [];
    for (let i = 0; i < 260 && deco.length < (cfg.decorN ?? 70); i++) {
      const x = 80 + rnd() * (W - 160), y = 200 + rnd() * (H - 260);
      if (Math.abs(x - W / 2) < 160 || dist(x, y, nest.x, nest.y) < 320 || dist(x, y, cfg.arrive.x, cfg.arrive.y) < 200 || (cfg.minions || []).some((m) => dist(x, y, m.x, m.y) < 150) || (cfg.npcs || []).some((n) => dist(x, y, n.x, n.y) < 140) || (cfg.gates || []).some((g) => dist(x, y, g.x, g.y) < 260) || (cfg.avoid || []).some((a) => dist(x, y, a.x, a.y) < a.r) || deco.some((d) => dist(d.x, d.y, x, y) < 110)) continue;
      deco.push({ x, y, s: 0.8 + rnd() * 0.5, k: rnd() });
    }
    R.MAPS = R.MAPS || {};
    const MAP = (R.MAPS[id] = {
      indoor: true, battleRoom: "isField",
      bgm: cfg.bgm || "sounds/bgm-isekai.mp3",      // 使用者 12/29 給的劍與魔法背景音樂
      w: W, h: H, deco, path,
      walk: [{ x: 40, y: 140, w: W - 80, h: H - 180 }],
      solids: [...deco.map((d) => ({ x: d.x - 18 * d.s, y: d.y - 14 * d.s, w: 36 * d.s, h: 24 * d.s })), ...(cfg.solids || [])],
      arrive: cfg.arrive, portal: null, zone: { dy: 62, r: 46 }, shops: [], potions: [],
      randomSpots: cfg.randomSpots || [{ x: cfg.arrive.x, y: cfg.arrive.y + 20, label: "入口" }],
      enemyWander: 120, enemySpeed: 52,
      enemies: (cfg.minions || []).map((m, i) => ({ id: "m" + i, kind: m.kind, x: m.x, y: m.y })),
      normalizeProgress: (trip) => { const q = trip?.qdata?.[id] || {}; return q.won ? 1 : cfg.gates ? Math.min(0.95, Object.keys(q.cleared || {}).length / (cfg.gates.length + 1)) : cfg.rounds ? Math.min(0.95, (q.round || 0) / cfg.rounds.length) : 0; },
      normalized: (trip) => !!trip?.qdata?.[id]?.won,
      normalizeText: (trip) => { const q = trip?.qdata?.[id] || {}; return q.won ? cfg.doneText : cfg.gates ? `${cfg.goalText}（${Object.keys(q.cleared || {}).length} / ${cfg.gates.length}）` : cfg.rounds ? `${cfg.goalText}（${q.round || 0} / ${cfg.rounds.length}）` : cfg.goalText; },
      npcs: (cfg.npcs || []).map((n) => ({ ...n })),
    });
    R.WorldHooks = R.WorldHooks || {};
    R.WorldHooks[id] = function (api) {
      const { me, run, trip, toast, save, esc } = api;
      const ctx = api.ctx(), q = (trip.qdata[id] = trip.qdata[id] || { won: false, round: 0, lastAt: 0 });
      // 剛打完一場 → 記下結果
      // gates（魔王城）：好幾座門，順序自由（q.cleared）；全部打完才能挑戰 final
      q.cleared = q.cleared || {};
      const allGates = () => !cfg.gates || cfg.gates.every((g) => q.cleared[g.variant]);
      const LB = run.lastBattle, wants = cfg.gates ? [...cfg.gates.filter((g) => !q.cleared[g.variant]).map((g) => g.variant), ...(allGates() ? [cfg.final.variant] : [])] : [cfg.rounds ? cfg.rounds[q.round || 0] : cfg.boss.variant];
      if (LB && LB.room === "isField" && LB.at > (q.lastAt || 0) && wants.includes(LB.variant)) {
        q.lastAt = LB.at;
        if (LB.result === "win" && cfg.gates && LB.variant !== cfg.final.variant) {
          q.cleared[LB.variant] = true; save();
          const g = cfg.gates.find((x) => x.variant === LB.variant), msg = g?.win;
          if (msg) setTimeout(() => api.dlg(g.name, { name: g.name, face: g.face || "!", color: g.color }, esc(msg) + (allGates() ? "<br><br>" + esc(cfg.allText || "") : ""), "", "", true), 700);
        } else if (LB.result === "win") {
          if (cfg.rounds) { q.round = (q.round || 0) + 1; if (q.round >= cfg.rounds.length) q.won = true; }
          else q.won = true;
          let loot = "";
          if (q.won && cfg.loot && R.Items?.LIST?.[cfg.loot]) { const g = R.Items.give(api.CH.id, cfg.loot); loot = "<br><br>" + esc(g.ok ? `戰利品：${g.text}` : `戰利品「${R.Items.LIST[cfg.loot].name}」：${g.text}`); }      // 使用者 12/28：Boss 的戰利品＝特殊寶物
          save();
          const msg = q.won ? cfg.winText : cfg.roundText?.[q.round - 1];
          if (msg) setTimeout(() => api.dlg(cfg.name, cfg.speaker || { name: cfg.name, face: "!", color: "#8a6a3a" }, esc(msg) + loot, "", "", true), 700);
        }
      }
      let warned = false;
      const fight = (variant) => { api.closePanel(); setTimeout(() => api.ambushBattle(variant), 150); };
      function challenge(gate) {
        if (q.won) { toast(cfg.doneText); return; }
        if (gate) {
          if (q.cleared[gate.variant]) { toast(cfg.gateDone || "已經打倒了"); return; }
          api.dlg(gate.name, { name: gate.name, face: gate.face || "!", color: gate.color }, esc(gate.warn), `<button type="button" class="primary" data-act="lairFight" data-v="${gate.variant}">開戰</button><button type="button" class="ghost" data-close>先不要</button>`, "", true);
          return;
        }
        if (cfg.gates) {
          if (!allGates()) { toast(cfg.finalLocked || "還不能進去"); return; }
          if (cfg.finalIntro) { cfg.finalIntro(api, q, () => fight(cfg.final.variant)); return; }
          return fight(cfg.final.variant);
        }
        if (cfg.rounds) {
          const k = q.round || 0, g = D.groups[cfg.rounds[k]];
          api.dlg(cfg.gateName || "競技場", cfg.speaker, esc(cfg.roundIntro?.[k] || g?.name || "下一場"), `<button type="button" class="primary" data-act="lairFight">上場</button><button type="button" class="ghost" data-close>還沒準備好</button>`, "", true);
          return;
        }
        api.dlg(cfg.boss.name, { name: cfg.boss.name, face: cfg.boss.face || "!", color: cfg.boss.color || "#8a2a2a" }, esc(cfg.boss.warn), `<button type="button" class="primary" data-act="lairFight">開戰</button><button type="button" class="ghost" data-close>先不要</button>`, "", true);
      }
      function drawFloor(now, x0, y0) {
        groundOf(cfg.ground, ctx, x0 - 100, y0 - 100, 1480, 920, now);
        // 路
        ctx.fillStyle = { frost: "rgba(150,180,200,.25)", arena: "rgba(140,110,70,.25)", bloom: "rgba(120,100,150,.3)", swamp: "rgba(120,100,60,.45)", abyss: "rgba(80,80,110,.4)", waste: "rgba(120,80,40,.25)", castle: "rgba(120,30,40,.45)" }[cfg.ground] || "rgba(160,130,90,.35)"; ctx.fillRect(MAP.path.x, MAP.path.y, MAP.path.w, MAP.path.h);
        // 北邊：Boss 的巢／競技場的大門
        cfg.drawNest?.(ctx, now, MAP, q, api);
        for (const d of MAP.deco) {
          if (cfg.ground === "frost") { if (d.k < 0.7) IS.tree(ctx, d.x, d.y, d.s, "pine", now); else { ctx.fillStyle = "rgba(170,220,245,.85)"; ctx.beginPath(); ctx.moveTo(d.x, d.y - 40 * d.s); ctx.lineTo(d.x - 18 * d.s, d.y + 10); ctx.lineTo(d.x + 18 * d.s, d.y + 10); ctx.closePath(); ctx.fill(); } }      // 松樹、冰柱
          else if (cfg.ground === "arena") IS.rock(ctx, d.x, d.y, d.s * 0.8, "#b8a888");
          else if (cfg.ground === "waste") { if (d.k < 0.6) IS.rock(ctx, d.x, d.y, d.s, "#a8784a"); else { ctx.strokeStyle = "#e8e0d0"; ctx.lineWidth = 5 * d.s; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(d.x - 20 * d.s, d.y); ctx.lineTo(d.x + 20 * d.s, d.y - 6); ctx.stroke(); ctx.beginPath(); ctx.arc(d.x - 22 * d.s, d.y, 5 * d.s, 0, Math.PI * 2); ctx.arc(d.x + 22 * d.s, d.y - 6, 5 * d.s, 0, Math.PI * 2); ctx.fillStyle = "#e8e0d0"; ctx.fill(); } }      // 岩石、骨頭
          else if (cfg.ground === "bloom") { if (d.k < 0.5) IS.tree(ctx, d.x, d.y, d.s, "pine", now); else { ctx.fillStyle = "#3a5a2a"; ctx.fillRect(d.x - 2, d.y - 30 * d.s, 4, 30 * d.s); ctx.fillStyle = d.k < 0.75 ? "#c86ae8" : "#e86aa8"; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + now / 2000; ctx.beginPath(); ctx.ellipse(d.x + Math.cos(a) * 9 * d.s, d.y - 32 * d.s + Math.sin(a) * 9 * d.s, 8 * d.s, 5 * d.s, a, 0, Math.PI * 2); ctx.fill(); } ctx.fillStyle = "#f4e04a"; ctx.beginPath(); ctx.arc(d.x, d.y - 32 * d.s, 4 * d.s, 0, Math.PI * 2); ctx.fill(); } }      // 暗色的樹、大花
          else if (cfg.ground === "swamp") { if (d.k < 0.5) IS.tree(ctx, d.x, d.y, d.s, "round", now); else { ctx.strokeStyle = "#5a7a3a"; ctx.lineWidth = 3; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(d.x + k * 6, d.y); ctx.lineTo(d.x + k * 9, d.y - (24 + Math.abs(k * 5)) * d.s); ctx.stroke(); } ctx.fillStyle = "#7a4a2a"; ctx.fillRect(d.x - 3, d.y - 34 * d.s, 6, 14); } }      // 樹、香蒲
          else if (cfg.ground === "abyss") IS.rock(ctx, d.x, d.y, d.s, d.k < 0.5 ? "#3a3a52" : "#4a3a5a");
          else if (/^castle/.test(cfg.ground)) { ctx.fillStyle = "#3a3444"; ctx.fillRect(d.x - 20 * d.s, d.y - 70 * d.s, 40 * d.s, 70 * d.s); ctx.fillStyle = "#4a4456"; ctx.fillRect(d.x - 26 * d.s, d.y - 78 * d.s, 52 * d.s, 10 * d.s); ctx.fillRect(d.x - 26 * d.s, d.y - 6, 52 * d.s, 8); if (d.k < 0.4) { ctx.fillStyle = `rgba(168,74,240,${0.6 + 0.3 * Math.sin(now / 200 + d.x)})`; ctx.beginPath(); ctx.arc(d.x, d.y - 86 * d.s, 6, 0, Math.PI * 2); ctx.fill(); } }      // 石柱、紫色的火
          else if (d.k < 0.5) IS.tree(ctx, d.x, d.y, d.s, "round", now); else IS.rock(ctx, d.x, d.y, d.s);
        }
      }
      function draw(now) {
        cfg.drawOver?.(ctx, now, MAP, q, api);
        if (cfg.boss && !q.won) {      // 睡在巢裡的 Boss（照戰鬥的畫法，放大）
          const k = cfg.boss.kind, r = R.CONFIG.enemies[k]?.r || 44;
          R.EnemyArt[k]?.(ctx, { r: r * 1.2, alive: true, state: {}, def: R.CONFIG.enemies[k] || {} }, { x: cfg.boss.x, y: cfg.boss.y }, now);
          api.text(cfg.boss.name, cfg.boss.x, cfg.boss.y - r * 2.4, "#fff8e8", 16, 900);
          if (dist(me.x, me.y, cfg.boss.x, cfg.boss.y) < 260) api.text("點牠挑戰 ▲", cfg.boss.x, cfg.boss.y + r * 1.9, "#f4d890", 13, 900);
        }
      }
      function drawEnemy(e, now, red) {
        const lead = D.groups[e.kind]?.list?.[0]?.[0]; if (!lead || !R.EnemyArt[lead]) return false;
        R.EnemyArt[lead](ctx, { r: 24, alive: true, state: {}, def: R.CONFIG.enemies[lead] || {} }, { x: e.x, y: e.y }, now);
        if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 32, 0, Math.PI * 2); ctx.stroke(); }
        return true;
      }
      function mini(dot) { if (nest) dot(nest.x, nest.y, 6, q.won ? "#8a8a8a" : "#e8402a"); for (const g of cfg.gates || []) dot(g.x, g.y, 5, q.cleared[g.variant] ? "#6a6a6a" : g.color); }
      return {
        drawFloor, draw, drawEnemy, mini,
        update() { if (cfg.boss && !q.won && dist(me.x, me.y, cfg.boss.x, cfg.boss.y) < 90 && !api.isBusy() && !warned) { warned = true; challenge(); } },
        click(p) {
          for (const g of cfg.gates || []) if (dist(p.x, p.y, g.x, g.y - 60) < 110) { api.goTo({ x: g.x, y: g.y + 40 }, { type: "hook", reach: 80, fn: () => challenge(g) }); return true; }
          if (nest && dist(p.x, p.y, nest.x, nest.y) < 110) { api.goTo({ x: nest.x, y: nest.y + 120 }, { type: "hook", reach: 80, fn: challenge }); return true; }
          return false;
        },
        talk(n) { if (cfg.talk?.(api, n, q)) return true; return false; },
        act(a, b) { if (a === "lairFight") { fight(b?.dataset?.v || (cfg.rounds ? cfg.rounds[q.round || 0] : cfg.boss.variant)); return true; } return cfg.act?.(api, a, b, q) || false; },
      };
    };
    return MAP;
  }
  IS.Lair = { make, groundOf };

  // ===== 這次的三個時空 =====
  const T = (k) => L[k] || {};
  // #GR04040 獅鷲的斷崖（A）
  make("GR04040", {
    name: T("GR04040").name, ground: "cliff", seed: 4040, arrive: { x: 1200, y: 1660 },
    minions: [{ kind: "cliffHarpies", x: 700, y: 1100 }, { kind: "cliffHarpies", x: 1700, y: 900 }, { kind: "harpies", x: 900, y: 600 }],
    boss: { variant: "griffin", kind: "isGriffin", x: 1200, y: 330, name: "斷崖的獅鷲", face: "獅", color: "#c8902a", warn: T("GR04040").warn },
    loot: "bossGriffin", goalText: T("GR04040").goal, doneText: T("GR04040").done, winText: T("GR04040").win,
    drawNest(c, now, M) { c.fillStyle = "#3a5a7a"; c.fillRect(0, 0, M.w, 150); c.fillStyle = "#8a7a6a"; for (let x = 0; x < M.w; x += 50) c.fillRect(x, 140, 44, 20 + (x % 3) * 6); c.fillStyle = "#a89070"; c.beginPath(); c.ellipse(1200, 380, 220, 90, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = "#6a5030"; c.lineWidth = 6; for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; c.beginPath(); c.moveTo(1200 + Math.cos(a) * 160, 380 + Math.sin(a) * 60); c.lineTo(1200 + Math.cos(a + 0.4) * 220, 380 + Math.sin(a + 0.4) * 90); c.stroke(); } },
  });
  // #FW06060 冰霜巨狼的雪原（S）
  make("FW06060", {
    name: T("FW06060").name, ground: "frost", seed: 6060, arrive: { x: 1200, y: 1660 },
    minions: [{ kind: "iceWolves", x: 600, y: 1200 }, { kind: "iceWolves3", x: 1800, y: 1100 }, { kind: "iceWolves", x: 700, y: 650 }, { kind: "iceWolves3", x: 1750, y: 600 }],
    boss: { variant: "frostWolf", kind: "isFrostWolf", x: 1200, y: 340, name: "冰霜巨狼", face: "狼", color: "#5aa8d8", warn: T("FW06060").warn },
    loot: "bossFrostFang", goalText: T("FW06060").goal, doneText: T("FW06060").done, winText: T("FW06060").win,
    drawNest(c, now) { c.fillStyle = "rgba(160,210,240,.6)"; c.beginPath(); c.ellipse(1200, 380, 260, 110, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = "rgba(255,255,255,.8)"; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; c.beginPath(); c.moveTo(1200 + Math.cos(a) * 230, 380 + Math.sin(a) * 90 - 60); c.lineTo(1200 + Math.cos(a) * 230 - 16, 380 + Math.sin(a) * 90 + 10); c.lineTo(1200 + Math.cos(a) * 230 + 16, 380 + Math.sin(a) * 90 + 10); c.closePath(); c.fill(); } },
  });
  // #HK00777 聖騎士的試煉場（A）：三場連戰（見習聖騎士 → 聖騎士 → 聖騎士團長）
  make("HK00777", {
    name: T("HK00777").name, ground: "arena", seed: 777, arrive: { x: 1200, y: 1660 }, decorN: 30,
    gate: { x: 1200, y: 420 }, gateName: "試煉場的大門",
    speaker: { name: "試煉場的傳令官", face: "令", color: "#c8a030" },
    rounds: ["hkRound1", "hkRound2", "hkRound3"], loot: "bossPaladinCrest", roundIntro: T("HK00777").rounds, roundText: T("HK00777").after,
    goalText: T("HK00777").goal, doneText: T("HK00777").done, winText: T("HK00777").win,
    npcs: [{ id: "herald", name: "試煉場的傳令官", x: 1000, y: 760, color: "#c8a030", face: "令", job: "knight", lines: T("HK00777").herald || [] }],
    drawNest(c, now, M, q) {
      c.fillStyle = "#b8a888"; c.fillRect(0, 0, M.w, 160); for (let k = 0; k < 4; k++) { c.fillStyle = k % 2 ? "#a89878" : "#c8b898"; c.fillRect(0, 20 + k * 34, M.w, 30); }      // 看台
      for (let x = 100; x < M.w; x += 300) IS.banner(c, x, 110, "#f2d048", "✚", now);
      c.fillStyle = "#6a5a4a"; c.fillRect(1080, 300, 240, 150); c.fillStyle = q.won ? "#3a3a3a" : "#2a1a0a"; c.beginPath(); c.moveTo(1110, 450); c.lineTo(1110, 340); c.arc(1200, 340, 90, Math.PI, 0); c.lineTo(1290, 450); c.closePath(); c.fill();
      api0text(c, `第 ${Math.min(3, (q.round || 0) + 1)} 場`, 1200, 290);
    },
  });

  // ===== 第二批（使用者 12/28：奇美拉、曼陀羅花、巨型史萊姆王、深淵海怪各自獨立）=====
  // #CH03030 奇美拉的荒野（A）
  make("CH03030", {
    name: T("CH03030").name, ground: "waste", seed: 3030, arrive: { x: 1200, y: 1660 }, loot: "bossChimera",
    minions: [{ kind: "chWyrms", x: 650, y: 1150 }, { kind: "chSalamanders", x: 1750, y: 1050 }, { kind: "chWyrms", x: 1700, y: 620 }],
    boss: { variant: "chimera", kind: "isChimera", x: 1200, y: 340, name: "荒野的奇美拉", face: "獸", color: "#c8702a", warn: T("CH03030").warn },
    goalText: T("CH03030").goal, doneText: T("CH03030").done, winText: T("CH03030").win,
    drawNest(c) { c.fillStyle = "rgba(90,50,20,.35)"; c.beginPath(); c.ellipse(1200, 390, 250, 100, 0, 0, Math.PI * 2); c.fill(); for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; IS.rock(c, 1200 + Math.cos(a) * 270, 390 + Math.sin(a) * 110, 0.9, "#a8784a"); } },
  });
  // #MD02020 曼陀羅花的幽谷（A）
  make("MD02020", {
    name: T("MD02020").name, ground: "bloom", seed: 2020, arrive: { x: 1200, y: 1660 }, loot: "bossMandrake",
    minions: [{ kind: "mdSprouts", x: 650, y: 1200 }, { kind: "mdSprouts", x: 1750, y: 1000 }, { kind: "mdSprouts", x: 750, y: 650 }],
    boss: { variant: "mandrake", kind: "isMandrake", x: 1200, y: 340, name: "幽谷的曼陀羅花", face: "花", color: "#8a3ab8", warn: T("MD02020").warn },
    goalText: T("MD02020").goal, doneText: T("MD02020").done, winText: T("MD02020").win,
    drawNest(c, now) { const g = c.createRadialGradient(1200, 380, 20, 1200, 380, 300); g.addColorStop(0, `rgba(200,120,255,${0.3 + 0.1 * Math.sin(now / 700)})`); g.addColorStop(1, "rgba(200,120,255,0)"); c.fillStyle = g; c.beginPath(); c.arc(1200, 380, 300, 0, Math.PI * 2); c.fill(); },
  });
  // #SL01010 巨型史萊姆王的沼澤（A）
  make("SL01010", {
    name: T("SL01010").name, ground: "swamp", seed: 1010, arrive: { x: 1200, y: 1660 }, loot: "bossSlimeCrown",
    minions: [{ kind: "slSlimes", x: 650, y: 1150 }, { kind: "slSlimes", x: 1750, y: 1100 }, { kind: "slSlimes", x: 800, y: 650 }, { kind: "slSlimes", x: 1650, y: 620 }],
    boss: { variant: "slimeKing", kind: "isSlimeKing", x: 1200, y: 360, name: "巨型史萊姆王", face: "王", color: "#2a9a5a", warn: T("SL01010").warn },
    goalText: T("SL01010").goal, doneText: T("SL01010").done, winText: T("SL01010").win,
    drawNest(c) { c.fillStyle = "rgba(60,150,90,.55)"; c.beginPath(); c.ellipse(1200, 410, 280, 110, 0, 0, Math.PI * 2); c.fill(); },
  });
  // #AB09090 深淵海怪的黑潮（S）
  make("AB09090", {
    name: T("AB09090").name, ground: "abyss", seed: 9090, arrive: { x: 1200, y: 1660 }, loot: "bossKraken",
    minions: [{ kind: "abSerpents", x: 650, y: 1150 }, { kind: "abTentacles", x: 1750, y: 1050 }, { kind: "abSerpents", x: 1700, y: 620 }, { kind: "abTentacles", x: 700, y: 600 }],
    boss: { variant: "kraken", kind: "isKraken", x: 1200, y: 300, name: "深淵海怪", face: "怪", color: "#4a2a6a", warn: T("AB09090").warn },
    goalText: T("AB09090").goal, doneText: T("AB09090").done, winText: T("AB09090").win,
    drawNest(c, now, M) { c.fillStyle = "#0a0a18"; c.fillRect(0, 0, M.w, 330); c.strokeStyle = "rgba(140,100,200,.5)"; c.lineWidth = 4; c.beginPath(); for (let x = 0; x <= M.w; x += 20) c.lineTo(x, 330 + Math.sin(x / 60 + now / 500) * 10); c.stroke(); },
  });

  // ===== #DL00666 魔王城（SS；使用者 12/28）=====
  //   大廳中央是傳奇燭台（紅、黃、水藍、紫四根蠟燭）；四座塔各住一位天王（順序自由），打倒一位，燭台熄一根
  //   四根都熄了 → 北邊的王座廳打開 → 魔王：永夜（財團永的對話框特效）介入，燭台重新點燃 → 魔王和燭台的力量融合（第二階段）
  {
    const DL = T("DL00666"), K = DL.kings || {}, TW = DL.towerWarn || {}, TN = DL.towerWin || {};
    const gate = (variant, x, y, color, key, face) => ({ variant, x, y, color, key, face, name: K[variant], warn: TW[variant], win: TN[variant] });
    const GATES = [gate("dlLava", 380, 1250, CANDLE.red, "red", "炎"), gate("dlThunder", 2020, 1250, CANDLE.yellow, "yellow", "雷"), gate("dlIce", 380, 620, CANDLE.cyan, "cyan", "冰"), gate("dlDark", 2020, 620, CANDLE.purple, "purple", "闇")];
    const CX = 1200, CY = 950;
    const litOf = (q) => Object.fromEntries(GATES.map((g) => [g.key, q.relit || !q.cleared?.[g.variant]]));
    function tower(c, g, now, done) {
      c.fillStyle = "#2a2432"; c.fillRect(g.x - 110, g.y - 230, 220, 230); c.fillStyle = "#3a3444"; for (let k = 0; k < 5; k++) c.fillRect(g.x - 110 + k * 48, g.y - 254, 30, 26);      // 塔身、城垛
      c.fillStyle = done ? "#1a1a1e" : "#0a0610"; c.beginPath(); c.moveTo(g.x - 44, g.y); c.lineTo(g.x - 44, g.y - 90); c.arc(g.x, g.y - 90, 44, Math.PI, 0); c.lineTo(g.x + 44, g.y); c.closePath(); c.fill();
      if (!done) { const a = 0.35 + 0.25 * Math.sin(now / 300); c.fillStyle = g.color; c.globalAlpha = a; c.beginPath(); c.moveTo(g.x - 40, g.y); c.lineTo(g.x - 40, g.y - 90); c.arc(g.x, g.y - 90, 40, Math.PI, 0); c.lineTo(g.x + 40, g.y); c.closePath(); c.fill(); c.globalAlpha = 1; }
      c.fillStyle = done ? "#5a5a5a" : g.color; c.shadowColor = g.color; c.shadowBlur = done ? 0 : 14; c.beginPath(); c.arc(g.x, g.y - 190, 18, 0, Math.PI * 2); c.fill(); c.shadowBlur = 0;
      c.fillStyle = "#1a1a1e"; c.font = "900 18px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(g.face, g.x, g.y - 189);
      c.textBaseline = "alphabetic";
    }
    make("DL00666", {
      name: DL.name, ground: "castle", seed: 666, w: 2400, h: 1800, arrive: { x: 1200, y: 1660 }, decorN: 26, loot: "bossCandelabra",
      bgm: "sounds/bgm-isekai-boss.mp3",      // 使用者 12/29：魔王城原本放的是一般的戰鬥音樂，換成 Boss 戰的特殊音樂
      avoid: [{ x: CX, y: CY, r: 300 }],
      solids: [...GATES.map((g) => ({ x: g.x - 110, y: g.y - 230, w: 220, h: 190 })), { x: CX - 70, y: CY - 40, w: 140, h: 80 }],
      minions: [{ kind: "dlGuards", x: 800, y: 1400 }, { kind: "dlGuards", x: 1600, y: 1400 }, { kind: "dlUndead", x: 800, y: 800 }, { kind: "dlUndead", x: 1600, y: 800 }],
      gates: GATES, final: { variant: "dlMaou", x: 1200, y: 330 },
      goalText: DL.goal, doneText: DL.done, winText: DL.win, gateDone: DL.towerDone, finalLocked: DL.throneLocked,
      allText: "大廳傳來沉重的聲音——王座廳的封印解開了。",
      drawNest(c, now, M, q) {
        // 北邊：王座廳（四色封印）
        c.fillStyle = "#14101a"; c.fillRect(0, 0, M.w, 200); c.fillStyle = "#2a2432"; c.fillRect(900, 120, 600, 280);
        c.fillStyle = "#6a1a2a"; c.fillRect(1160, 240, 80, 200);      // 紅地毯
        const open = GATES.every((g) => q.cleared?.[g.variant]);
        c.fillStyle = open ? "#0a0610" : "#1a1420"; c.beginPath(); c.moveTo(1120, 400); c.lineTo(1120, 250); c.arc(1200, 250, 80, Math.PI, 0); c.lineTo(1280, 400); c.closePath(); c.fill();
        if (!open) GATES.forEach((g, i) => { if (q.cleared?.[g.variant]) return; c.strokeStyle = g.color; c.globalAlpha = 0.5 + 0.3 * Math.sin(now / 250 + i); c.lineWidth = 6; c.beginPath(); c.arc(1200, 300, 50 + i * 12, Math.PI * (0.1 + i * 0.05), Math.PI * (0.9 - i * 0.05)); c.stroke(); c.globalAlpha = 1; });
        for (const g of GATES) tower(c, g, now, !!q.cleared?.[g.variant]);
        // 紅地毯從入口一路鋪到燭台、王座
        c.fillStyle = "rgba(120,20,40,.5)"; c.fillRect(1150, 400, 100, M.h - 440);
      },
      drawOver(c, now, M, q, api) {
        // 大廳中央的傳奇燭台（照使用者的草圖）
        c.fillStyle = "#3a3444"; c.fillRect(CX - 60, CY + 120, 120, 30); c.fillStyle = "#8a8a92"; c.fillRect(CX - 8, CY + 20, 16, 110);
        candelabra(c, CX, CY - 40, 120, now, litOf(q), !!q.relit);
        api.text("傳奇燭台", CX, CY + 175, "#e8dcf8", 15, 900);
        const open = GATES.every((g) => q.cleared?.[g.variant]);
        if (!q.won) { api.text(open ? "王座廳 ▲ 點這裡" : "王座廳（封印中）", 1200, 110, open ? "#ff8a8a" : "#a89ab8", 15, 900); if (open) EA.isMaou(c, { r: 40, alive: true, state: {} }, { x: 1200, y: 300 }, now); }
        for (const g of GATES) api.text(g.name, g.x, g.y - 270, q.cleared?.[g.variant] ? "#8a8a8a" : g.color, 14, 900);
      },
      finalIntro(api, q, go) {
        if (q.relit) return go();      // 輸過一次：燭台已經點燃了，直接開打
        const lines = DL.maouTalk || [];
        api.dlg("魔王", { name: "魔王", face: "魔", color: "#3a1a4a" }, lines.map((l) => api.esc(l)).join("<br>"), `<button type="button" class="primary" data-act="dlYongye">……</button>`, "", true);
        q._go = go;
      },
      act(api, a, b, q) {
        if (a !== "dlYongye") return false;
        api.closePanel(); api.pauseBgm?.(); api.sfx?.("sounds/rex-roar.mp3");
        const say = R.EiCaption ? R.EiCaption.show({ name: "永夜", fx: "moon" }, DL.yongye) : Promise.resolve();
        say.then(() => { q.relit = true; api.save(); api.toast("燭台的四根蠟燭重新燃起來了——四色的火焰朝王座飛去"); api.resumeBgm?.(); setTimeout(() => { const go = q._go; delete q._go; go?.(); }, 1400); });
        return true;
      },
    });
  }
  function api0text(c, s, x, y) { c.font = "900 18px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.fillStyle = "#fff8e8"; c.fillText(s, x, y); }
})();
