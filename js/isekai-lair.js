/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/isekai-lair.js": "20261228044315" });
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
    } else IS.ground(c, "grass", x0, y0, w, h, now);
  }
  const GROUNDS = ["frost", "cliff", "arena", "waste", "bloom", "swamp", "abyss"];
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
      if (g === "swamp") for (const [x, y] of [[70, 110], [A.w - 70, 120], [60, A.h - 40], [A.w - 70, A.h - 40]]) IS.tree(ctx, x, y, 0.9, "round", now);
      if (g === "cliff") { ctx.fillStyle = "#3a5a7a"; ctx.fillRect(0, 0, A.w, 26); ctx.fillStyle = "#8a7a6a"; for (let x = 0; x < A.w; x += 40) ctx.fillRect(x, 20, 30, 14 + (x % 3) * 4); }
    };
  }

  // ===== 地圖＋玩法的產生器 =====
  function make(id, cfg) {
    const W = cfg.w || 2400, H = cfg.h || 1800;
    // 裝飾（樹、石頭、冰）：固定種子，避開路、Boss 的巢、魔物
    let sd = cfg.seed || 777; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    const path = { x: W / 2 - 60, y: 380, w: 120, h: H - 420 }, nest = cfg.boss || cfg.gate;
    const deco = [];
    for (let i = 0; i < 260 && deco.length < (cfg.decorN ?? 70); i++) {
      const x = 80 + rnd() * (W - 160), y = 200 + rnd() * (H - 260);
      if (Math.abs(x - W / 2) < 160 || dist(x, y, nest.x, nest.y) < 320 || dist(x, y, cfg.arrive.x, cfg.arrive.y) < 200 || (cfg.minions || []).some((m) => dist(x, y, m.x, m.y) < 150) || (cfg.npcs || []).some((n) => dist(x, y, n.x, n.y) < 140) || deco.some((d) => dist(d.x, d.y, x, y) < 110)) continue;
      deco.push({ x, y, s: 0.8 + rnd() * 0.5, k: rnd() });
    }
    R.MAPS = R.MAPS || {};
    const MAP = (R.MAPS[id] = {
      indoor: true, battleRoom: "isField",
      bgm: cfg.bgm || "sounds/bgm-chinon.mp3",
      w: W, h: H, deco, path,
      walk: [{ x: 40, y: 140, w: W - 80, h: H - 180 }],
      solids: [...deco.map((d) => ({ x: d.x - 18 * d.s, y: d.y - 14 * d.s, w: 36 * d.s, h: 24 * d.s })), ...(cfg.solids || [])],
      arrive: cfg.arrive, portal: null, zone: { dy: 62, r: 46 }, shops: [], potions: [],
      randomSpots: cfg.randomSpots || [{ x: cfg.arrive.x, y: cfg.arrive.y + 20, label: "入口" }],
      enemyWander: 120, enemySpeed: 52,
      enemies: (cfg.minions || []).map((m, i) => ({ id: "m" + i, kind: m.kind, x: m.x, y: m.y })),
      normalizeProgress: (trip) => { const q = trip?.qdata?.[id] || {}; return q.won ? 1 : cfg.rounds ? Math.min(0.95, (q.round || 0) / cfg.rounds.length) : 0; },
      normalized: (trip) => !!trip?.qdata?.[id]?.won,
      normalizeText: (trip) => { const q = trip?.qdata?.[id] || {}; return q.won ? cfg.doneText : cfg.rounds ? `${cfg.goalText}（${q.round || 0} / ${cfg.rounds.length}）` : cfg.goalText; },
      npcs: (cfg.npcs || []).map((n) => ({ ...n })),
    });
    R.WorldHooks = R.WorldHooks || {};
    R.WorldHooks[id] = function (api) {
      const { me, run, trip, toast, save, esc } = api;
      const ctx = api.ctx(), q = (trip.qdata[id] = trip.qdata[id] || { won: false, round: 0, lastAt: 0 });
      // 剛打完一場 → 記下結果
      const LB = run.lastBattle, want = cfg.rounds ? cfg.rounds[q.round || 0] : cfg.boss.variant;
      if (LB && LB.room === "isField" && LB.at > (q.lastAt || 0) && (LB.variant === want)) {
        q.lastAt = LB.at;
        if (LB.result === "win") {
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
      function challenge() {
        if (q.won) { toast(cfg.doneText); return; }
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
        ctx.fillStyle = { frost: "rgba(150,180,200,.25)", arena: "rgba(140,110,70,.25)", bloom: "rgba(120,100,150,.3)", swamp: "rgba(120,100,60,.45)", abyss: "rgba(80,80,110,.4)", waste: "rgba(120,80,40,.25)" }[cfg.ground] || "rgba(160,130,90,.35)"; ctx.fillRect(MAP.path.x, MAP.path.y, MAP.path.w, MAP.path.h);
        // 北邊：Boss 的巢／競技場的大門
        cfg.drawNest?.(ctx, now, MAP, q, api);
        for (const d of MAP.deco) {
          if (cfg.ground === "frost") { if (d.k < 0.7) IS.tree(ctx, d.x, d.y, d.s, "pine", now); else { ctx.fillStyle = "rgba(170,220,245,.85)"; ctx.beginPath(); ctx.moveTo(d.x, d.y - 40 * d.s); ctx.lineTo(d.x - 18 * d.s, d.y + 10); ctx.lineTo(d.x + 18 * d.s, d.y + 10); ctx.closePath(); ctx.fill(); } }      // 松樹、冰柱
          else if (cfg.ground === "arena") IS.rock(ctx, d.x, d.y, d.s * 0.8, "#b8a888");
          else if (cfg.ground === "waste") { if (d.k < 0.6) IS.rock(ctx, d.x, d.y, d.s, "#a8784a"); else { ctx.strokeStyle = "#e8e0d0"; ctx.lineWidth = 5 * d.s; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(d.x - 20 * d.s, d.y); ctx.lineTo(d.x + 20 * d.s, d.y - 6); ctx.stroke(); ctx.beginPath(); ctx.arc(d.x - 22 * d.s, d.y, 5 * d.s, 0, Math.PI * 2); ctx.arc(d.x + 22 * d.s, d.y - 6, 5 * d.s, 0, Math.PI * 2); ctx.fillStyle = "#e8e0d0"; ctx.fill(); } }      // 岩石、骨頭
          else if (cfg.ground === "bloom") { if (d.k < 0.5) IS.tree(ctx, d.x, d.y, d.s, "pine", now); else { ctx.fillStyle = "#3a5a2a"; ctx.fillRect(d.x - 2, d.y - 30 * d.s, 4, 30 * d.s); ctx.fillStyle = d.k < 0.75 ? "#c86ae8" : "#e86aa8"; for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 + now / 2000; ctx.beginPath(); ctx.ellipse(d.x + Math.cos(a) * 9 * d.s, d.y - 32 * d.s + Math.sin(a) * 9 * d.s, 8 * d.s, 5 * d.s, a, 0, Math.PI * 2); ctx.fill(); } ctx.fillStyle = "#f4e04a"; ctx.beginPath(); ctx.arc(d.x, d.y - 32 * d.s, 4 * d.s, 0, Math.PI * 2); ctx.fill(); } }      // 暗色的樹、大花
          else if (cfg.ground === "swamp") { if (d.k < 0.5) IS.tree(ctx, d.x, d.y, d.s, "round", now); else { ctx.strokeStyle = "#5a7a3a"; ctx.lineWidth = 3; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(d.x + k * 6, d.y); ctx.lineTo(d.x + k * 9, d.y - (24 + Math.abs(k * 5)) * d.s); ctx.stroke(); } ctx.fillStyle = "#7a4a2a"; ctx.fillRect(d.x - 3, d.y - 34 * d.s, 6, 14); } }      // 樹、香蒲
          else if (cfg.ground === "abyss") IS.rock(ctx, d.x, d.y, d.s, d.k < 0.5 ? "#3a3a52" : "#4a3a5a");
          else if (d.k < 0.5) IS.tree(ctx, d.x, d.y, d.s, "round", now); else IS.rock(ctx, d.x, d.y, d.s);
        }
      }
      function draw(now) {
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
      function mini(dot) { if (nest) dot(nest.x, nest.y, 6, q.won ? "#8a8a8a" : "#e8402a"); }
      return {
        drawFloor, draw, drawEnemy, mini,
        update() { if (cfg.boss && !q.won && dist(me.x, me.y, cfg.boss.x, cfg.boss.y) < 90 && !api.isBusy() && !warned) { warned = true; challenge(); } },
        click(p) {
          if (nest && dist(p.x, p.y, nest.x, nest.y) < 110) { api.goTo({ x: nest.x, y: nest.y + 120 }, { type: "hook", reach: 80, fn: challenge }); return true; }
          return false;
        },
        talk(n) { if (cfg.talk?.(api, n, q)) return true; return false; },
        act(a) { if (a === "lairFight") { fight(cfg.rounds ? cfg.rounds[q.round || 0] : cfg.boss.variant); return true; } return false; },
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
  function api0text(c, s, x, y) { c.font = "900 18px 'Noto Sans TC',sans-serif"; c.textAlign = "center"; c.fillStyle = "#fff8e8"; c.fillText(s, x, y); }
})();
