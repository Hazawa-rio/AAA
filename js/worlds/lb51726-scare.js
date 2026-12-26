/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/lb51726-scare.js": "20261226192231" });
// #LB51726 洛比遊戲秀：jumpscare（使用者 11/28：被蓋德碰到＝專門的動畫＋秒殺）
//   全螢幕的覆蓋畫布（自己的時間軸，不受地圖暫停影響）：
//   全黑、安靜一下 → 三張被塗掉眼睛的笑臉從黑暗裡衝過來 → 中間那張塞滿整個畫面、嘴巴往鏡頭張開、畫面劇烈搖晃＋紅白閃 → 一刀切成全黑 → 交回淘汰流程
//   R.LbScare.play(kind, done, api)；kind：gaard（之後可以加 robbie）
(function () {
  const R = (window.RPG = window.RPG || {});
  // 亂塗的線：好幾筆來回的曲線疊在一起（使用者的蓋德：眼睛被塗掉）
  function scribble(ctx, cx, cy, r, t, jit) {
    ctx.strokeStyle = "#0a0a0a"; ctx.lineCap = "round"; ctx.lineJoin = "round";
    for (let s = 0; s < 5; s++) {
      ctx.lineWidth = Math.max(1.2, r * (0.018 + (s % 2) * 0.01));
      ctx.beginPath();
      const y0 = cy + (s - 2) * r * 0.06, x0 = cx - r * (0.6 - (s % 3) * 0.05), x1 = cx + r * (0.58 - (s % 2) * 0.08);
      for (let k = 0; k <= 40; k++) {
        const u = k / 40, back = Math.sin(u * Math.PI * (5 + s)) ;                         // 來回
        const px = x0 + (x1 - x0) * (0.5 + 0.5 * back), py = y0 + Math.sin(u * 23 + s * 1.7) * r * 0.08 + (u - 0.5) * r * 0.06 * (s % 2 ? 1 : -1) + Math.sin(t * 50 + k + s) * jit * r * 0.012;
        if (k) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.stroke();
    }
  }
  R.LbScribble = scribble;
  function face(ctx, x, y, r, t, open, jit) {
    ctx.fillStyle = "#1a9ae0"; ctx.strokeStyle = "#8ad4f0"; ctx.lineWidth = Math.max(3, r * 0.06); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // 塗掉的眼睛：用原子筆來回亂塗的一大團（一直在抖）
    scribble(ctx, x, y - r * 0.42, r, t, jit);
    // 咧到耳邊的嘴＋兩排白色的牙
    const mo = r * (0.25 + open * 0.75);
    ctx.fillStyle = "#050505"; ctx.beginPath(); ctx.moveTo(x - r * 0.72, y); ctx.quadraticCurveTo(x, y + mo * 1.5, x + r * 0.76, y - r * 0.04); ctx.quadraticCurveTo(x, y + r * 0.16, x - r * 0.72, y); ctx.fill();
    ctx.fillStyle = "#fff";
    const n = 13;
    for (let i = 0; i < n; i++) {
      const k = i / (n - 1), tx = x - r * 0.64 + k * r * 1.34, arc = Math.sin(k * Math.PI);
      ctx.beginPath(); ctx.arc(tx, y + r * 0.08 + arc * r * 0.07, r * 0.055, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(tx, y + r * 0.02 + arc * mo * 0.68, r * 0.05, 0, Math.PI * 2); ctx.fill();
    }
  }
  // 洛比的頭（jumpscare 用）：灰色的小頭、兩顆大黑眼、羽狀觸角（紅尖）、脖子從上面垂下來；spit＝三根口器往鏡頭射出來的程度
  function mothHead(ctx, x, y, r, t, spit) {
    ctx.save(); ctx.lineCap = "round";
    ctx.strokeStyle = "#86868a"; ctx.lineWidth = r * 0.28; ctx.beginPath(); ctx.moveTo(x + r * 0.2, y - r * 4); ctx.quadraticCurveTo(x - r * 0.5, y - r * 2, x, y - r * 0.5); ctx.stroke();   // 脖子
    for (const [ax, ay] of [[-1.6, -1.4], [-0.6, -1.9], [1.4, -1.5]]) {   // 觸角
      ctx.strokeStyle = "#8a8a8e"; ctx.lineWidth = r * 0.05; ctx.beginPath(); ctx.moveTo(x, y - r * 0.5); ctx.lineTo(x + ax * r * 0.8, y + ay * r * 0.8); ctx.stroke();
      ctx.strokeStyle = "#8a0018"; ctx.lineWidth = r * 0.07; ctx.beginPath(); ctx.moveTo(x + ax * r * 0.8, y + ay * r * 0.8); ctx.lineTo(x + ax * r, y + ay * r); ctx.stroke();
    }
    ctx.fillStyle = "#c8c8cc"; ctx.beginPath(); ctx.moveTo(x - r * 0.9, y - r * 0.2); ctx.quadraticCurveTo(x - r * 0.5, y - r * 1.1, x + r * 0.5, y - r * 0.7); ctx.lineTo(x + r * 0.95, y + r * 0.2); ctx.lineTo(x + r * 0.2, y + r * 1.2); ctx.lineTo(x - r * 0.6, y + r * 0.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#000"; ctx.beginPath(); ctx.ellipse(x - r * 0.3, y, r * 0.48, r * 0.36, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + r * 0.42, y - r * 0.35, r * 0.28, r * 0.26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.beginPath(); ctx.arc(x - r * 0.42, y - r * 0.1, r * 0.08, 0, Math.PI * 2); ctx.arc(x + r * 0.36, y - r * 0.45, r * 0.05, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c8102a"; ctx.beginPath(); ctx.arc(x - r * 0.22, y + r * 0.08, r * 0.06, 0, Math.PI * 2); ctx.fill();
    // 三根口器：從嘴（頭的下方）往鏡頭射出來，越來越粗（越近）
    for (let i = 0; i < 3; i++) {
      const ang = Math.PI / 2 + (i - 1) * 0.5 + Math.sin(t * 18 + i) * 0.08, len = r * (0.5 + spit * (2.6 + i * 0.4));
      ctx.strokeStyle = "#e0e0e4"; ctx.lineWidth = r * (0.05 + spit * 0.12);
      ctx.beginPath(); ctx.moveTo(x + r * 0.1, y + r * 0.9);
      for (let k = 1; k <= 12; k++) { const u = k / 12; ctx.lineTo(x + r * 0.1 + Math.cos(ang) * len * u + Math.sin(u * 9 + t * 30 + i) * r * 0.08, y + r * 0.9 + Math.sin(ang) * len * u); }
      ctx.stroke();
      ctx.fillStyle = "#c8102a"; ctx.beginPath(); ctx.arc(x + r * 0.1 + Math.cos(ang) * len, y + r * 0.9 + Math.sin(ang) * len, r * (0.06 + spit * 0.1), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  function tolayFace(ctx, x, y, r, t, open) {
    ctx.save(); ctx.lineCap = "round";
    ctx.strokeStyle = "#111"; ctx.lineWidth = r * 0.08; ctx.beginPath(); ctx.moveTo(x - r * 0.4, y - r * 1.7); ctx.lineTo(x - r * 0.05, y - r * 0.8); ctx.lineTo(x + r * 0.6, y - r * 1.5); ctx.stroke();
    ctx.fillStyle = "#8a0018"; ctx.strokeStyle = "#e8202a"; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (const [ex, ey] of [[-0.5, -0.5], [0.45, -0.55]]) { ctx.fillStyle = "#050505"; ctx.beginPath(); ctx.ellipse(x + ex * r, y + ey * r, r * 0.24, r * 0.17, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#ff2a3a"; ctx.beginPath(); ctx.arc(x + ex * r + r * 0.03, y + ey * r, r * 0.07, 0, Math.PI * 2); ctx.fill(); }
    const mo = r * (0.3 + open * 0.9);
    ctx.fillStyle = "#1a0004"; ctx.beginPath(); ctx.moveTo(x - r * 0.92, y - r * 0.05); ctx.quadraticCurveTo(x, y + mo * 1.6, x + r * 0.92, y + r * 0.05); ctx.quadraticCurveTo(x, y - r * 0.12, x - r * 0.92, y - r * 0.05); ctx.fill();
    ctx.fillStyle = "#f4f0e8";
    for (let i = 0; i < 13; i++) { const k = i / 12, tx = x - r * 0.82 + k * r * 1.64, arc = Math.sin(k * Math.PI); ctx.beginPath(); ctx.moveTo(tx - r * 0.06, y - r * 0.02); ctx.lineTo(tx + r * 0.06, y - r * 0.02); ctx.lineTo(tx, y + r * 0.2); ctx.fill(); const by = y + arc * mo * 0.78; ctx.beginPath(); ctx.moveTo(tx - r * 0.06, by); ctx.lineTo(tx + r * 0.06, by); ctx.lineTo(tx, by - r * 0.2); ctx.fill(); }
    ctx.strokeStyle = "#8a0a1a"; ctx.lineWidth = r * 0.2; ctx.beginPath(); ctx.moveTo(x - r * 0.1, y + mo * 0.5); ctx.quadraticCurveTo(x - r * 0.6, y + mo * 1.2 + Math.sin(t * 30) * r * 0.1, x - r * 0.9, y + mo * 1.6); ctx.stroke();
    ctx.restore();
  }
  // 博士（生氣）：觸角、往鏡頭刺過來的尖長臉、一整排的牙；背後是被塗滿黑線的紅色螢幕
  function doctorFace(ctx, W, H, r, t, open) {
    ctx.save(); ctx.lineCap = "round";
    for (let i = 0; i < 12; i++) { const sx = (i % 4) * W / 4, sy = ((i / 4) | 0) * H / 3; ctx.fillStyle = `rgba(${150 + Math.random() * 60},10,20,.85)`; ctx.fillRect(sx + 6, sy + 6, W / 4 - 12, H / 3 - 12); scribble(ctx, sx + W / 8, sy + H / 6, Math.min(W / 8, H / 6) * 1.4, t + i, 3); }
    const x = W / 2, y = H / 2;
    ctx.strokeStyle = "#2aa84a"; ctx.lineWidth = r * 0.05; for (const a of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + a * r * 0.3, y - r * 0.6); ctx.quadraticCurveTo(x + a * r * 0.5, y - r * 1.4, x + a * r * 0.9, y - r * 1.5); ctx.stroke(); ctx.fillStyle = "#c8e84a"; ctx.beginPath(); ctx.arc(x + a * r * 0.9, y - r * 1.5, r * 0.07, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "#2a8a3a"; ctx.strokeStyle = "#0a4a1a"; ctx.lineWidth = r * 0.05;
    ctx.beginPath(); ctx.moveTo(x - r * 0.75, y - r * 0.55); ctx.lineTo(x + r * 0.75, y - r * 0.55); ctx.lineTo(x + r * 0.95, y + r * 0.6); ctx.lineTo(x - r * 0.95, y + r * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke();
    for (const ex of [-0.42, 0.42]) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(x + ex * r, y - r * 0.3, r * 0.12, r * 0.06, ex > 0 ? 0.3 : -0.3, 0, Math.PI * 2); ctx.fill(); }
    const mo = r * (0.15 + open * 0.55);
    ctx.fillStyle = "#1a0004"; ctx.beginPath(); ctx.ellipse(x, y + r * 0.2, r * 0.8, mo, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f4f0e8";
    for (let i = 0; i < 14; i++) { const k = i / 13, tx = x - r * 0.72 + k * r * 1.44, h = Math.sin(k * Math.PI) * mo * 0.9 + r * 0.05; ctx.beginPath(); ctx.moveTo(tx - r * 0.045, y + r * 0.2 - h); ctx.lineTo(tx + r * 0.045, y + r * 0.2 - h); ctx.lineTo(tx, y + r * 0.2 - h + r * 0.14); ctx.fill(); ctx.beginPath(); ctx.moveTo(tx - r * 0.045, y + r * 0.2 + h); ctx.lineTo(tx + r * 0.045, y + r * 0.2 + h); ctx.lineTo(tx, y + r * 0.2 + h - r * 0.14); ctx.fill(); }
    ctx.restore();
  }
  R.LbScare = {
    play(kind, done, api) {
      const cv = document.createElement("canvas");
      cv.className = "lb-scare";
      cv.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:100001;background:#000;pointer-events:all;";
      document.body.appendChild(cv);
      const W = (cv.width = Math.round(innerWidth * (devicePixelRatio > 1 ? 1.5 : 1))), H = (cv.height = Math.round(innerHeight * (devicePixelRatio > 1 ? 1.5 : 1)));
      const ctx = cv.getContext("2d");
      api?.pauseBgm?.();
      const t0 = performance.now(), U = Math.min(W, H);
      let played = 0, ended = false;
      const sfx = (src) => api?.sfx?.(src);
      function frame(now) {
        const t = (now - t0) / 1000;
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
        if (t < 0.18) { /* 全黑、安靜 */ }
        else if (t < 1.2) {
          if (!played) { played = 1; sfx("sounds/lb-jumpscare.mp3"); }   // 使用者 11/29 給的 jumpscare 音效
          const k = Math.min(1, (t - 0.18) / 0.34);              // 衝過來（0.18～0.52）
          const ease = k * k * (3 - 2 * k);
          const shake = t > 0.5 ? U * 0.03 * (1.2 - Math.min(1, (t - 0.5) / 0.7)) : U * 0.004;
          ctx.translate((Math.random() - 0.5) * shake * 2, (Math.random() - 0.5) * shake * 2);
          // 兩邊的兩張臉先衝出來，中間那張最後撲到鏡頭前
          if (kind === "tolay") {
            // 托萊：撕開的紅臉從軌道的另一頭衝過來，整張臉變成一張嘴
            const k2 = Math.min(1, Math.max(0, (t - 0.2) / 0.38)), r = U * (0.05 + 0.62 * k2 * k2), open = t > 0.55 ? Math.min(1, (t - 0.55) * 3) : 0.3;
            tolayFace(ctx, W / 2, H / 2, r, t, open);
          } else if (kind === "doctor") {
            const k2 = Math.min(1, Math.max(0, (t - 0.2) / 0.34)), r = U * (0.05 + 0.6 * k2 * k2), open = t > 0.5 ? Math.min(1, (t - 0.5) * 3) : 0.2;
            doctorFace(ctx, W, H, r, t, open);
          } else if (kind === "robbie") {
            // 洛比（羽化失敗的蝴蝶）：長脖子從上面甩下來，頭衝到鏡頭前，三根口器往鏡頭射過來
            const k2 = Math.min(1, Math.max(0, (t - 0.22) / 0.36)), hr = U * (0.05 + 0.5 * k2 * k2);
            mothHead(ctx, W / 2, H / 2 - hr * 0.2 + (1 - k2) * -H * 0.4, hr, t, t > 0.55 ? Math.min(1, (t - 0.55) * 3) : 0);
          } else {
            const sideR = U * (0.06 + 0.32 * ease);
            face(ctx, W / 2 - sideR * 1.7 * (1 + ease * 0.6), H / 2 + sideR * 0.15, sideR, t, 0.4, 1);
            face(ctx, W / 2 + sideR * 1.7 * (1 + ease * 0.6), H / 2 + sideR * 0.2, sideR, t + 0.3, 0.4, 1);
            const k2 = Math.min(1, Math.max(0, (t - 0.3) / 0.32)), cr = U * (0.05 + 0.95 * k2 * k2);
            const open = t < 0.62 ? 0.3 : Math.min(1, 0.3 + (t - 0.62) * 2.4);
            face(ctx, W / 2, H / 2 - cr * 0.1, cr, t, open, 2);
          }
          // 紅白閃、雜訊
          if (t > 0.5 && Math.floor(t * 24) % 3 === 0) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = Math.floor(t * 24) % 2 ? "rgba(200,0,20,.35)" : "rgba(255,255,255,.18)"; ctx.fillRect(0, 0, W, H); }
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          for (let i = 0; i < 160; i++) { ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.12})`; ctx.fillRect(Math.random() * W, Math.random() * H, 2 + Math.random() * 30, 2); }
        } else if (t < 1.27) { ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H); }   // 一刀切
        else if (t < 2.4) {
          // 全黑；遠遠的笑聲字幕
          const a = Math.min(1, (t - 1.5) / 0.4) * (1 - Math.max(0, (t - 2.1) / 0.3));
          if (t > 1.5) { ctx.fillStyle = `rgba(140,212,240,${0.6 * a})`; ctx.font = `900 ${Math.round(U * 0.04)}px sans-serif`; ctx.textAlign = "center"; ctx.fillText(kind === "robbie" ? "……再一點點……就能飛了……" : kind === "doctor" ? "「我說過了。兩張『！』。」" : kind === "tolay" ? "終點站——到了。" : "ㄏㄏㄏㄏㄏ", W / 2, H / 2); }
        } else if (!ended) {
          ended = true; cv.remove(); api?.resumeBgm?.(); done && done(); return;
        }
        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    },
  };
})();
