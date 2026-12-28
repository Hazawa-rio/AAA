/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/transitions.js": "20261229044501" });
// 轉場動畫（使用者 12/26）
//   ・每個時空都有一個自己的進場動畫：走進出口（in：畫面被蓋住）→ 換頁 → 新的時空（out：畫面打開）＋字幕
//     每個時空用哪一種、什麼顏色寫在 js/data/transitions.js；沒寫的照等級和代號自動挑
//   ・原本的「時空隧道」（使用者 12/4）改成失敗、被沖回酒館的動畫：R.Trans.washBack()（in）→ 酒館那一頁播 out
//   ・轉場途中可以讓玩家選東西（choice）：#いI31252 用來選和諧模式
//   R.Trans.play(時空代號, "in"|"out", 完成後, { choice })；R.Trans.tunnel(mode, done)；R.Trans.washBack()；R.Trans.washOut()
(function () {
  const R = (window.RPG = window.RPG || {});
  const DATA = () => R.Data?.get?.("transitions") || {};
  const hash = (i) => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const ease = (q) => (q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2);
  const KANA = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン";

  // ===== 聲音：一陣很短的風聲（合成，不用檔案）=====
  let AC = null;
  function whoosh(dur = 0.9, up = true) {
    try {
      if (localStorage.getItem("rpg.muted") === "1") return;
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      const n = AC.createBufferSource(), b = AC.createBuffer(1, AC.sampleRate * dur, AC.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.6;
      n.buffer = b;
      const f = AC.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.2;
      f.frequency.setValueAtTime(up ? 300 : 2400, AC.currentTime); f.frequency.exponentialRampToValueAtTime(up ? 2400 : 300, AC.currentTime + dur);
      const g = AC.createGain(), v = (R.CONFIG?.volume ?? 0.5) * 0.5;
      g.gain.setValueAtTime(0, AC.currentTime); g.gain.linearRampToValueAtTime(v, AC.currentTime + dur * 0.4); g.gain.linearRampToValueAtTime(0, AC.currentTime + dur);
      n.connect(f); f.connect(g); g.connect(AC.destination); n.start();
    } catch (e) { /* 沒有聲音就算了 */ }
  }

  // ===== 樣式：draw(g, W, H, c, t, P)；c＝畫面被蓋住多少（0～1），P＝［底色、主色、亮色］=====
  const STYLES = {
    iris(g, W, H, c, t, P) {
      const R0 = Math.hypot(W, H) / 2, r = (1 - c) * R0 * 1.05;
      g.fillStyle = P[0]; g.beginPath(); g.rect(0, 0, W, H); g.arc(W / 2, H / 2, Math.max(0.1, r), 0, Math.PI * 2, true); g.fill();
      g.lineWidth = 10; g.strokeStyle = P[1]; g.beginPath(); g.arc(W / 2, H / 2, r + 5, 0, Math.PI * 2); g.stroke();
      g.lineWidth = 3; g.strokeStyle = P[2]; g.beginPath(); g.arc(W / 2, H / 2, r + 14, 0, Math.PI * 2); g.stroke();
    },
    blinds(g, W, H, c, t, P) {
      const n = 12, h = H / n;
      for (let i = 0; i < n; i++) { const k = clamp(c * 1.5 - (i / n) * 0.5); g.fillStyle = i % 2 ? P[0] : P[1]; g.fillRect(0, i * h, W, h * k); g.fillStyle = P[2]; g.fillRect(0, i * h + h * k - 2, W * k, 2); }
    },
    vblinds(g, W, H, c, t, P) {
      const n = 16, w = W / n;
      for (let i = 0; i < n; i++) { const k = clamp(c * 1.5 - (Math.abs(i - n / 2) / n) * 0.9); g.fillStyle = i % 2 ? P[0] : P[1]; g.fillRect(i * w + (w * (1 - k)) / 2, 0, w * k, H); }
      if (c > 0.5) { g.globalAlpha = (c - 0.5) * 2; g.fillStyle = P[0]; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    },
    ripple(g, W, H, c, t, P) {
      const R0 = Math.hypot(W, H) / 2, r = c * R0 * 1.15;
      g.fillStyle = P[0]; g.beginPath(); g.arc(W / 2, H / 2, r, 0, Math.PI * 2); g.fill();
      for (let i = 1; i <= 4; i++) { g.globalAlpha = 0.6 / i; g.strokeStyle = i % 2 ? P[1] : P[2]; g.lineWidth = 8 / i + 2; g.beginPath(); for (let a = 0; a <= 6.3; a += 0.05) { const rr = r + i * 26 + Math.sin(a * 8 + t / 120 + i) * 6; a ? g.lineTo(W / 2 + Math.cos(a) * rr, H / 2 + Math.sin(a) * rr) : g.moveTo(W / 2 + Math.cos(a) * rr, H / 2 + Math.sin(a) * rr); } g.stroke(); }
      g.globalAlpha = 1;
    },
    pages(g, W, H, c, t, P) {
      const x = W * (1.15 - c * 1.5);
      g.fillStyle = P[0]; g.beginPath(); g.moveTo(x, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(x - H * 0.35, H); g.closePath(); g.fill();
      g.strokeStyle = P[1]; g.lineWidth = 1; for (let y = 40; y < H; y += 34) { g.beginPath(); g.moveTo(Math.max(x, x - (y / H) * H * 0.35) + 30, y); g.lineTo(W - 30, y); g.stroke(); }
      const gr = g.createLinearGradient(x - 60, 0, x + 20, 0); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,.45)");
      g.fillStyle = gr; g.beginPath(); g.moveTo(x - 60, 0); g.lineTo(x, 0); g.lineTo(x - H * 0.35, H); g.lineTo(x - 60 - H * 0.35, H); g.fill();
      g.fillStyle = P[2]; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 40, 0); g.lineTo(x + 40 - H * 0.35, H); g.lineTo(x - H * 0.35, H); g.fill();
    },
    curtain(g, W, H, c, t, P) {
      const w = (W / 2) * c * 1.02;
      for (const s of [0, 1]) {
        const x0 = s ? W - w : 0;
        for (let i = 0; i < 10; i++) { const fx = x0 + (w / 10) * i, gr = g.createLinearGradient(fx, 0, fx + w / 10, 0); gr.addColorStop(0, P[0]); gr.addColorStop(0.5, P[1]); gr.addColorStop(1, P[0]); g.fillStyle = gr; g.fillRect(fx, 0, w / 10 + 1, H); }
        g.fillStyle = P[2]; g.fillRect(s ? W - w : w - 8, 0, 8, H);
      }
      g.fillStyle = P[0]; g.fillRect(0, 0, W, 50); g.fillStyle = P[2]; for (let x = 0; x < W; x += 30) { g.beginPath(); g.arc(x + 15, 50, 12, 0, Math.PI); g.fill(); }
    },
    static(g, W, H, c, t, P) {
      const s = 16;
      for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) { if (Math.random() > c * 1.15) continue; const v = Math.random(); g.fillStyle = v < 0.45 ? P[0] : v < 0.85 ? P[1] : P[2]; g.fillRect(x, y, s, s); }
      g.fillStyle = "rgba(0,0,0,.25)"; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1);
      if (c > 0.85) { g.fillStyle = P[0]; g.globalAlpha = (c - 0.85) / 0.15 * 0.7; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    },
    snow(g, W, H, c, t, P) {
      g.globalAlpha = Math.pow(c, 1.4); g.fillStyle = P[2]; g.fillRect(0, 0, W, H);
      g.globalAlpha = 1; g.fillStyle = P[2];
      for (let i = 0; i < 420; i++) { const x = (hash(i) * W + t * (0.2 + hash(i + 9) * 0.5)) % W, y = (hash(i + 3) * H + t * (0.15 + hash(i + 5) * 0.3)) % H, r = (1 + hash(i + 7) * 3) * (1 + c * 5); g.globalAlpha = 0.5 + c * 0.5; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
      g.globalAlpha = 0.3 * c; g.fillStyle = P[1]; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    },
    sand(g, W, H, c, t, P) {
      const edge = W * (c * 1.4 - 0.2);
      g.fillStyle = P[0]; g.beginPath(); g.moveTo(0, 0); for (let y = 0; y <= H; y += 20) g.lineTo(edge + Math.sin(y / 40 + t / 200) * 40, y); g.lineTo(0, H); g.fill();
      const gr = g.createLinearGradient(edge - 200, 0, edge + 120, 0); gr.addColorStop(0, P[1]); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.globalAlpha = 0.7; g.fillRect(edge - 200, 0, 320, H); g.globalAlpha = 1;
      g.strokeStyle = P[2]; g.lineWidth = 2; for (let i = 0; i < 160; i++) { const y = hash(i) * H, x = edge - hash(i + 4) * 400 + ((t * 0.8 + i * 30) % 300); g.globalAlpha = 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30 + hash(i) * 40, y + 2); g.stroke(); }
      g.globalAlpha = 1;
    },
    gears(g, W, H, c, t, P) {
      g.globalAlpha = c; g.fillStyle = P[0]; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
      const S = Math.max(W, H);
      [[0, 0, 1], [W, 0, -1], [0, H, -1], [W, H, 1], [W / 2, -S * 0.1, 1], [W / 2, H + S * 0.1, -1]].forEach(([x, y, d], k) => {
        const r = S * 0.32 * c + 10, a = (t / 900) * d + k;
        g.fillStyle = k % 2 ? P[1] : P[2]; g.beginPath();
        for (let i = 0; i < 32; i++) { const aa = a + (i / 32) * Math.PI * 2, rr = i % 2 ? r : r * 0.86; g.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); }
        g.closePath(); g.fill(); g.fillStyle = P[0]; g.beginPath(); g.arc(x, y, r * 0.3, 0, Math.PI * 2); g.fill();
      });
    },
    pixels(g, W, H, c, t, P) {
      const n = 14, s = Math.ceil(W / n), m = Math.ceil(H / s);
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = j * n + i; if (hash(k) > c * 1.1) continue; const h = hash(k + 99); g.fillStyle = h < 0.7 ? P[0] : h < 0.85 ? P[1] : P[2]; g.fillRect(i * s, j * s, s, s); g.strokeStyle = P[1]; g.lineWidth = 3; g.strokeRect(i * s, j * s, s, s); }
    },
    ink(g, W, H, c, t, P) {
      const R0 = Math.hypot(W, H) / 2;
      for (let i = 0; i < 9; i++) {
        const x = hash(i) * W, y = hash(i + 20) * H, r = clamp(c * 1.3 - hash(i + 40) * 0.3) * R0 * 0.75;
        g.fillStyle = P[0]; g.beginPath(); for (let a = 0; a <= 6.3; a += 0.2) { const rr = r * (0.85 + 0.15 * Math.sin(a * 5 + i)); a ? g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : g.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill();
        g.fillStyle = P[1]; for (let k = 0; k < 5; k++) { const a = hash(i * 7 + k) * 6.3, d = r * (1.1 + hash(k) * 0.3); g.beginPath(); g.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.06, 0, Math.PI * 2); g.fill(); }
      }
    },
    doors(g, W, H, c, t, P) {
      const w = (W / 2) * c;
      for (const s of [0, 1]) { const x0 = s ? W - w : 0; g.fillStyle = P[1]; g.fillRect(x0, 0, w, H); g.strokeStyle = P[0]; g.lineWidth = 14; g.strokeRect(x0 + 7, 7, w - 14, H - 14); g.fillStyle = P[2]; g.fillRect(s ? W - w + 30 : w - 46, H / 2 - 40, 16, 80); }
      if (c > 0.97) { g.fillStyle = P[0]; g.fillRect(W / 2 - 3, 0, 6, H); }
    },
    flash(g, W, H, c, t, P) {
      const R0 = Math.hypot(W, H) / 2, r = (1 - c) * R0;
      g.fillStyle = P[1];
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + c * 1.2; g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); g.lineTo(W / 2 + Math.cos(a) * R0 * 2, H / 2 + Math.sin(a) * R0 * 2); g.lineTo(W / 2 + Math.cos(a + 1.3) * R0 * 2, H / 2 + Math.sin(a + 1.3) * R0 * 2); g.lineTo(W / 2 + Math.cos(a + 1.05) * r, H / 2 + Math.sin(a + 1.05) * r); g.fill(); g.strokeStyle = P[0]; g.lineWidth = 2; g.stroke(); }
      const f = Math.max(0, 1 - Math.abs(c - 0.55) * 4); if (f > 0) { g.globalAlpha = f; g.fillStyle = P[2]; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    },
    leaves(g, W, H, c, t, P) {
      g.globalAlpha = Math.pow(c, 1.6); g.fillStyle = P[0]; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
      for (let i = 0; i < 260; i++) { const x = (hash(i) * W + Math.sin(t / 500 + i) * 40), y = (hash(i + 1) * H * 1.2 + t * (0.1 + hash(i + 2) * 0.2)) % (H * 1.2) - H * 0.1, s = (8 + hash(i + 3) * 14) * (1 + c * 3); g.save(); g.translate(x, y); g.rotate(t / 700 + i); g.fillStyle = i % 3 ? P[1] : P[2]; g.beginPath(); g.ellipse(0, 0, s, s * 0.45, 0, 0, Math.PI * 2); g.fill(); g.restore(); }
    },
    glitch(g, W, H, c, t, P) {
      g.globalAlpha = c; g.fillStyle = P[0]; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
      for (let i = 0; i < 26; i++) { if (Math.random() > c) continue; const y = Math.random() * H, h = 4 + Math.random() * 40; g.fillStyle = Math.random() < 0.6 ? P[1] : P[0]; g.fillRect((Math.random() - 0.3) * W * 0.3, y, W * (0.4 + Math.random() * 0.8), h); }
      g.fillStyle = P[2]; g.font = `900 ${Math.round(H / 18)}px 'Noto Sans TC',sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
      if (c > 0.3) for (let i = 0; i < 4; i++) { let s = ""; for (let k = 0; k < 5; k++) s += KANA[Math.floor(Math.random() * KANA.length)] + "、"; g.globalAlpha = c * 0.6 * Math.random(); g.fillText(s, Math.random() * W, Math.random() * H); }
      g.globalAlpha = 1; g.fillStyle = "rgba(0,0,0,.3)"; for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1);
    },
    checker(g, W, H, c, t, P) {
      const n = 12, s = Math.ceil(W / n), m = Math.ceil(H / s);
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = clamp(c * 2 - (i + j) / (n + m)); if (k <= 0) continue; const cx = i * s + s / 2, cy = j * s + s / 2, hh = s * k; g.fillStyle = (i + j) % 2 ? P[0] : P[1]; g.fillRect(cx - s / 2, cy - hh / 2, s, hh); g.strokeStyle = P[2]; g.lineWidth = 1; g.strokeRect(cx - s / 2, cy - hh / 2, s, hh); }
    },
    cards(g, W, H, c, t, P) {
      g.globalAlpha = Math.pow(c, 1.5); g.fillStyle = P[0]; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
      const cw = W / 9, chh = cw * 1.4, n = Math.ceil(W / cw) * Math.ceil(H / chh) + 6;
      for (let i = 0; i < n; i++) { const k = clamp(c * 1.6 - hash(i) * 0.6); if (k <= 0) continue; const col = i % 10, row = Math.floor(i / 10), x = col * cw + cw / 2, y = row * chh * 0.9 + chh / 2 - (1 - k) * H; g.save(); g.translate(x, y); g.rotate((hash(i + 5) - 0.5) * 0.6 * (1 - k * 0.6)); g.fillStyle = P[2]; g.fillRect(-cw * 0.55, -chh * 0.55, cw * 1.1, chh * 1.1); g.strokeStyle = P[1]; g.lineWidth = 4; g.strokeRect(-cw * 0.5, -chh * 0.5, cw, chh); g.fillStyle = P[1]; g.beginPath(); g.arc(0, 0, cw * 0.18, 0, Math.PI * 2); g.fill(); g.restore(); }
    },
    bubbles(g, W, H, c, t, P) {
      const top = H * (1 - c * 1.15);
      g.fillStyle = P[0]; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 20) g.lineTo(x, top + Math.sin(x / 60 + t / 200) * 14); g.lineTo(W, H); g.fill();
      g.strokeStyle = P[2]; g.lineWidth = 2;
      for (let i = 0; i < 90; i++) { const x = hash(i) * W, y = H - ((t * (0.15 + hash(i + 1) * 0.3) + hash(i + 2) * H) % (H * 1.2)), r = 4 + hash(i + 3) * 18; if (y < top - 40) continue; g.globalAlpha = 0.7; g.beginPath(); g.arc(x + Math.sin(t / 300 + i) * 8, y, r, 0, Math.PI * 2); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = P[1]; g.globalAlpha = 0.25; g.fillRect(0, top, W, 12); g.globalAlpha = 1;
    },
    stars(g, W, H, c, t, P) {
      g.globalAlpha = c; g.fillStyle = P[0]; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
      const R0 = Math.hypot(W, H) / 2;
      for (let i = 0; i < 220; i++) { const a = hash(i) * 6.283, k = (hash(i + 1) + t * 0.0006 * (1 + c * 3)) % 1, r1 = Math.pow(k, 2) * R0, r2 = r1 + (10 + c * 160) * k; g.strokeStyle = i % 4 ? P[2] : P[1]; g.globalAlpha = k * c; g.lineWidth = 1 + k * 2; g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * r1, H / 2 + Math.sin(a) * r1); g.lineTo(W / 2 + Math.cos(a) * r2, H / 2 + Math.sin(a) * r2); g.stroke(); }
      g.globalAlpha = 1; const f = Math.max(0, (c - 0.85) / 0.15); if (f > 0) { g.globalAlpha = f * 0.6; g.fillStyle = P[2]; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    },
    swirl(g, W, H, c, t, P) {
      g.globalAlpha = c; g.fillStyle = P[0]; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
      const R0 = Math.hypot(W, H) / 2;
      for (let arm = 0; arm < 5; arm++) { g.strokeStyle = arm % 2 ? P[1] : P[2]; g.lineWidth = 6 + c * 30; g.globalAlpha = 0.25 + c * 0.5; g.beginPath(); for (let k = 0; k < 1; k += 0.02) { const a = arm * 1.2566 + k * 9 + t / 400, r = k * R0 * (0.3 + c); k ? g.lineTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r) : g.moveTo(W / 2, H / 2); } g.stroke(); }
      g.globalAlpha = 1; const gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, R0 * 0.3); gr.addColorStop(0, P[2]); gr.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = c; g.fillStyle = gr; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    },
    fog(g, W, H, c, t, P) {
      for (let i = 0; i < 14; i++) { const x = (hash(i) * W + t * 0.05 * (i % 2 ? 1 : -1)) % (W + 400) - 200, y = hash(i + 3) * H, r = (200 + hash(i + 5) * 300) * (0.5 + c); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, P[0]); gr.addColorStop(1, "rgba(0,0,0,0)"); g.globalAlpha = clamp(c * 1.3); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
      g.globalAlpha = Math.pow(c, 2); g.fillStyle = P[0]; g.fillRect(0, 0, W, H);
      g.globalAlpha = c * 0.8; const gr = g.createRadialGradient(W * 0.7, H * 0.3, 0, W * 0.7, H * 0.3, 90); gr.addColorStop(0, P[2]); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.globalAlpha = 0.4 * c; g.fillStyle = P[1]; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
    },
    letters(g, W, H, c, t, P) {
      g.globalAlpha = Math.pow(c, 1.3); g.fillStyle = P[0]; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
      const s = 26, cols = Math.ceil(W / s), CH = "永遠的信件時空之門你我他字句紙墨書頁" + KANA;
      g.font = `700 ${s - 4}px 'Noto Sans TC',sans-serif`; g.textAlign = "center"; g.textBaseline = "top";
      for (let i = 0; i < cols; i++) { const sp = 0.15 + hash(i) * 0.3, head = ((t * sp + hash(i + 1) * H) % (H * 1.4)) - H * 0.2, len = Math.round((6 + hash(i + 2) * 14) * (0.4 + c)); for (let k = 0; k < len; k++) { const y = head - k * s; if (y < -s || y > H) continue; g.globalAlpha = (1 - k / len) * (0.3 + c * 0.7); g.fillStyle = k ? P[1] : P[2]; g.fillText(CH[(i * 7 + k * 3 + Math.floor(t / 150)) % CH.length], i * s + s / 2, y); } }
      g.globalAlpha = 1;
    },
    fade(g, W, H, c, t, P) { g.globalAlpha = c; g.fillStyle = P[0]; g.fillRect(0, 0, W, H); g.globalAlpha = 1; },      // 單純淡入淡出（接地圖上「迎戰！／遇襲！」的轉場）
    // ===== 使用者 12/28：更多轉場 =====
    slash(g, W, H, c, t, P) {      // 斜斬：兩道刀光斜著切過，畫面跟著被蓋住
      const k = ease(clamp(c)), d = Math.hypot(W, H);
      g.save(); g.translate(W / 2, H / 2); g.rotate(-0.5);
      g.fillStyle = P[0]; g.fillRect(-d, -d, d * 2, d * k);                     // 上半往下
      g.fillRect(-d, d - d * k, d * 2, d * k);                                  // 下半往上
      g.fillStyle = P[1]; g.fillRect(-d, -d + d * k - 6, d * 2, 6); g.fillRect(-d, d - d * k, d * 2, 6);
      const f = Math.max(0, 1 - Math.abs(c - 0.5) * 3); if (f > 0) { g.globalAlpha = f; g.fillStyle = P[2]; g.fillRect(-d, -3, d * 2, 6); g.globalAlpha = 1; }
      g.restore();
    },
    shutter(g, W, H, c, t, P) {    // 相機光圈：六片葉片轉著收起來
      const R0 = Math.hypot(W, H) / 2, r = (1 - c) * R0 * 1.1, n = 6;
      g.fillStyle = P[0];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + c * 1.4, a2 = a + (Math.PI * 2) / n;
        g.beginPath(); g.moveTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); g.lineTo(W / 2 + Math.cos(a) * R0 * 2, H / 2 + Math.sin(a) * R0 * 2);
        g.lineTo(W / 2 + Math.cos(a2) * R0 * 2, H / 2 + Math.sin(a2) * R0 * 2); g.lineTo(W / 2 + Math.cos(a2 + 0.5) * r, H / 2 + Math.sin(a2 + 0.5) * r); g.closePath(); g.fill();
        g.strokeStyle = P[1]; g.lineWidth = 3; g.stroke();
      }
      if (c > 0.96) { g.fillStyle = P[0]; g.fillRect(0, 0, W, H); }
    },
    diamonds(g, W, H, c, t, P) {   // 菱形格子從左到右長大
      const s = 70, cols = Math.ceil(W / s) + 2, rows = Math.ceil(H / (s / 2)) + 2;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const x = i * s + (j % 2) * (s / 2), y = j * (s / 2), k = clamp(c * 2 - (x / W) * 0.9); if (k <= 0) continue;
        const h = (s / 2) * k * 1.05; g.fillStyle = (i + j) % 3 ? P[0] : P[1];
        g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + h, y); g.lineTo(x, y + h); g.lineTo(x - h, y); g.closePath(); g.fill();
      }
    },
    spiral(g, W, H, c, t, P) {     // 方塊沿著螺旋從外圈往裡面填
      const n = 10, s = Math.ceil(Math.max(W, H) / n), cols = Math.ceil(W / s), rows = Math.ceil(H / s), order = [];
      let x0 = 0, y0 = 0, x1 = cols - 1, y1 = rows - 1;
      while (x0 <= x1 && y0 <= y1) { for (let x = x0; x <= x1; x++) order.push([x, y0]); for (let y = y0 + 1; y <= y1; y++) order.push([x1, y]); if (y0 < y1) for (let x = x1 - 1; x >= x0; x--) order.push([x, y1]); if (x0 < x1) for (let y = y1 - 1; y > y0; y--) order.push([x0, y]); x0++; y0++; x1--; y1--; }
      const m = Math.ceil(order.length * c * 1.02);
      for (let k = 0; k < m && k < order.length; k++) { const [x, y] = order[k]; g.fillStyle = k === m - 1 ? P[2] : k % 7 ? P[0] : P[1]; g.fillRect(x * s, y * s, s + 1, s + 1); }
    },
    bars(g, W, H, c, t, P) {       // 橫條左右交錯滑進來
      const n = 9, h = H / n;
      for (let i = 0; i < n; i++) { const k = ease(clamp(c * 1.4 - (i / n) * 0.4)), w = W * k; g.fillStyle = i % 3 === 1 ? P[1] : P[0]; if (i % 2) g.fillRect(W - w, i * h, w, h + 1); else g.fillRect(0, i * h, w, h + 1); g.fillStyle = P[2]; g.fillRect(i % 2 ? W - w : w - 3, i * h, 3, h); }
    },
    hexes(g, W, H, c, t, P) {      // 六角形蜂巢從中間往外一格一格亮起
      const r = 44, dx = r * 1.732, dy = r * 1.5, R0 = Math.hypot(W, H) / 2;
      for (let j = -1; j * dy < H + r; j++) for (let i = -1; i * dx < W + r; i++) {
        const x = i * dx + (j % 2 ? dx / 2 : 0), y = j * dy, k = clamp(c * 1.8 - (Math.hypot(x - W / 2, y - H / 2) / R0) * 0.8); if (k <= 0) continue;
        g.fillStyle = (i * 3 + j) % 5 ? P[0] : P[1]; g.beginPath(); for (let a = 0; a < 6; a++) { const aa = Math.PI / 6 + (a * Math.PI) / 3; g.lineTo(x + Math.cos(aa) * r * k * 1.02, y + Math.sin(aa) * r * k * 1.02); } g.closePath(); g.fill();
      }
    },
  };
  const AUTO = { C: ["iris", "leaves", "blinds", "bars"], B: ["pixels", "ink", "checker", "bubbles", "diamonds"], A: ["doors", "pages", "ripple", "gears", "slash", "hexes"], S: ["sand", "curtain", "swirl", "shutter"], SS: ["snow", "static", "fog", "spiral"], SSS: ["glitch", "stars", "ink"] };
  // 換頁（戰鬥、酒館、其他頁面）時用的快速轉場（使用者 12/28）
  const QUICK = { battle: ["slash", "shutter", "bars", "diamonds"], tavern: ["doors", "iris", "blinds"], world: ["hexes", "spiral", "iris", "checker"], other: ["iris", "bars", "diamonds", "hexes"] };
  function cfg(id) {
    const d = DATA()[id]; if (d) return d;
    const w = R.Commissions?.WORLDS?.[id], rk = w?.rank || "B", L = AUTO[rk] || AUTO.B, h = [...String(id)].reduce((a, ch) => a + ch.charCodeAt(0), 0);
    const col = w?.color || "#5a4ab8";
    return { s: L[h % L.length], c: ["#0a0a12", col, "#ffffff"] };
  }

  // ===== 播放 =====
  function canvas() {
    const cv = document.createElement("canvas"), dpr = Math.min(2, devicePixelRatio || 1);
    cv.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:9999;pointer-events:none;visibility:visible";
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; document.body.appendChild(cv);
    const g = cv.getContext("2d"); g.scale(dpr, dpr);
    return { cv, g, W: innerWidth, H: innerHeight };
  }
  function play(id, mode, done, opts = {}) {
    if (mode === "out" && T.revealed && !document.documentElement.classList.contains("rpg-cover")) { done?.(); return; }      // 換頁遮罩已經用快速轉場打開了：不要再蓋一次
    const C = cfg(id), S = STYLES[C.s] || STYLES.iris, P = C.c, { cv, g, W, H } = canvas();
    if (mode === "out") { T.outing = true; takeCover(); }
    const Dur = mode === "in" ? 1150 : 1000;
    let t0 = performance.now(), paused = false, chosen = !C.choice || mode === "in";
    T.busy++;
    whoosh(Dur / 1000, mode === "in");
    const frame = (now) => {
      const q = paused ? 0 : Math.min(1, (now - t0) / Dur), c = mode === "in" ? ease(q) : 1 - ease(q);
      g.clearRect(0, 0, W, H); S(g, W, H, c, now, P);
      if (mode === "out") uncover();
      if (mode === "in" && q > 0.92) { g.globalAlpha = (q - 0.92) / 0.08; g.fillStyle = P[0]; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      if (!chosen && !paused) { paused = true; ask(C.choice, () => { chosen = true; paused = false; t0 = performance.now(); }); }
      if (paused || q < 1) requestAnimationFrame(frame);
      else { if (mode === "out") { cv.remove(); T.outing = false; T.revealed = true; } else setCover(P[0], C.s); T.busy = Math.max(0, T.busy - 1); done?.(); }
    };
    requestAnimationFrame(frame);
  }

  // ===== 換頁遮罩（使用者 12/28）=====
  //   換頁的時候，新的一頁載入到一半會閃一下還沒畫好的網頁骨架。
  //   → 離開前把「遮罩的顏色＋樣式」記在 sessionStorage（rpg.cover）；每一頁 <head> 的一小段程式一開始就用那個顏色蓋住整頁（html.rpg-cover）；
  //     這一頁畫好了（load＋兩個畫面）再播「打開」的轉場。從出口進時空的那種（R.Trans.play out）自己打開。
  //   R.Trans.go(網址, { style, color, replace })：先播一段快速的「蓋上」再換頁；沒用這個的換頁（location.href…）也會在 pagehide 時記下預設的遮罩
  const COVER = "rpg.cover";
  function setCover(c, st, label, glow) { try { sessionStorage.setItem(COVER, JSON.stringify({ c: c || "#0d0b10", s: st || null, label: label || "", glow: glow || "", at: Date.now() })); } catch (e) { /* 忽略 */ } }
  function takeCover() { try { const v = JSON.parse(sessionStorage.getItem(COVER) || "null"); sessionStorage.removeItem(COVER); return v; } catch (e) { return null; } }
  function uncover() { document.documentElement.classList.remove("rpg-cover"); }
  const pageKind = () => { const p = location.pathname; return /battle\.html/.test(p) ? "battle" : /tavern\.html/.test(p) ? "tavern" : /world\.html/.test(p) ? "world" : "other"; };
  const pick = (L, seed) => L[Math.abs(seed | 0) % L.length];
  function quick(mode, st, P, done, dur, label, glow) {
    const S = STYLES[st] || STYLES.iris, { cv, g, W, H } = canvas(), Dur = dur || (mode === "in" ? 620 : 700), t0 = performance.now();
    cv.style.visibility = "visible";
    if (mode === "out") T.outing = true;
    const frame = (now) => {
      const q = Math.min(1, (now - t0) / Dur), c = mode === "in" ? ease(q) : 1 - ease(q);
      g.clearRect(0, 0, W, H); S(g, W, H, c, now, P);
      if (label) { g.globalAlpha = Math.min(1, c * 1.4); g.font = "900 54px 'Noto Sans TC',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.shadowColor = glow || "rgba(240,138,44,.9)"; g.shadowBlur = 20; g.fillText(label.split("").join(" "), W / 2, H / 2); g.shadowBlur = 0; g.globalAlpha = 1; }      // 地圖上的「迎戰！」字樣留到戰鬥頁
      if (mode === "out") uncover();
      if (mode === "in" && q > 0.9) { g.globalAlpha = (q - 0.9) / 0.1; g.fillStyle = P[0]; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
      if (q < 1) requestAnimationFrame(frame);
      else { if (mode === "out") { cv.remove(); T.outing = false; T.revealed = true; } done?.(); }
    };
    requestAnimationFrame(frame);
  }
  // 這一頁的顏色（打開時的亮色）：時空頁用那個時空的顏色
  function accent() {
    if (pageKind() === "world") { try { const w = R.Profile?.trip?.()?.world; if (w) return cfg(String(w).split("/")[0]).c; } catch (e) { /* 忽略 */ } }
    return null;
  }
  function reveal() {
    if (T.outing || !document.documentElement.classList.contains("rpg-cover")) { takeCover(); return; }
    const v = takeCover() || {}, base = v.c || "#0d0b10", A = accent(), kind = pageKind();
    const st = v.s && STYLES[v.s] ? v.s : kind === "world" && A ? (cfg(String(R.Profile.trip().world).split("/")[0]).s) : pick(QUICK[kind], Date.now() / 997);
    quick("out", st, [base, A?.[1] || "#f08a2c", A?.[2] || "#ffffff"], null, v.s === "fade" ? 650 : 0, v.label, v.glow);
  }
  function go(href, o = {}) {
    if (go.going) return; go.going = true;
    const kind = /battle\.html/.test(href) ? "battle" : /tavern\.html/.test(href) ? "tavern" : /world\.html/.test(href) ? "world" : "other";
    const st = o.style && STYLES[o.style] ? o.style : pick(QUICK[kind], Date.now() / 1009), base = o.color || "#0d0b10";
    T.busy++;
    quick("in", st, [base, o.accent || "#f08a2c", "#ffffff"], () => { setCover(base, st); o.replace ? location.replace(href) : (location.href = href); });
  }
  addEventListener("pagehide", () => { try { if (!sessionStorage.getItem(COVER)) setCover("#0d0b10", null); } catch (e) { /* 忽略 */ } });
  addEventListener("pageshow", (e) => { if (e.persisted) { uncover(); takeCover(); } });      // 上一頁回來（bfcache）：直接打開
  const startReveal = () => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(reveal, 40)));
  if (document.readyState === "complete") startReveal(); else addEventListener("load", startReveal);
  // 轉場途中的選擇（畫面被蓋住的時候問）
  const CHOICES = {
    iiSoft: { q: "和諧模式", sub: "調淡獵奇的畫面（顏色、密度、真實感）。玩法不變。之後也可以在左上角切換。", a: ["原樣進入", "和諧模式"], key: "rpg.ii.soft", val: ["0", "1"] },
  };
  function ask(kind, next) {
    const Q = CHOICES[kind]; if (!Q) return next();
    let cur = null; try { cur = localStorage.getItem(Q.key); } catch (e) { /* 忽略 */ }
    const el = document.createElement("div");
    el.style.cssText = "position:fixed;inset:0;z-index:10000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;font-family:'Noto Sans TC',sans-serif;color:#ffe0e0;text-shadow:0 0 8px #000";
    el.innerHTML = `<div style="font-size:30px;font-weight:900;letter-spacing:.3em">${Q.q}</div><div style="font-size:13px;opacity:.8;max-width:420px;text-align:center">${Q.sub}</div>
      <div style="display:flex;gap:14px;margin-top:8px">${Q.a.map((t, i) => `<button type="button" data-i="${i}" style="font:700 15px 'Noto Sans TC',sans-serif;padding:10px 22px;background:${cur === Q.val[i] ? "#ffe0e0" : "rgba(0,0,0,.6)"};color:${cur === Q.val[i] ? "#3a0a0a" : "#ffe0e0"};border:1px solid #ffe0e0;border-radius:4px;cursor:pointer">${t}</button>`).join("")}</div>`;
    document.body.appendChild(el);
    el.addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (!b) return; try { localStorage.setItem(Q.key, Q.val[Number(b.dataset.i)]); } catch (er) { /* 忽略 */ } el.remove(); next(); });
  }

  // ===== 時空隧道（原本的進場動畫；現在是失敗、被沖回酒館）=====
  function tunnel(mode, done) {
    const cv = document.createElement("canvas"), ctx = cv.getContext("2d"), dpr = devicePixelRatio || 1;
    cv.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:9999;pointer-events:none;visibility:visible";
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    document.body.appendChild(cv);
    const D = mode === "in" ? 1500 : 1100, t0 = performance.now();
    try { if (localStorage.getItem("rpg.muted") !== "1") { const a = new Audio("sounds/boss-laser.mp3"); a.volume = 0.35; a.playbackRate = mode === "in" ? 0.6 : 0.9; a.play().catch(() => {}); } } catch (e) { /* 忽略 */ }
    const frame = (now) => {
      const q = Math.min(1, (now - t0) / D), W = cv.width, H = cv.height, cx = W / 2, cy = H / 2, R0 = Math.hypot(W, H) / 2;
      const cover = mode === "in" ? Math.min(1, q * 2.2) : Math.max(0, 1 - Math.max(0, q - 0.35) / 0.65);
      const speed = mode === "in" ? 0.4 + q * q * 3.5 : 3.5 * (1 - q) + 0.3;
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = cover; ctx.fillStyle = "#07041a"; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 26; i++) {
        const k = ((i / 26 + (now / 1000) * speed * 0.35) % 1), r = Math.pow(k, 2.2) * R0 * 1.4;
        ctx.globalAlpha = cover * Math.min(1, k * 3) * 0.85;
        ctx.strokeStyle = `hsl(${(200 + i * 9 + now / 12) % 360},90%,${55 + k * 20}%)`; ctx.lineWidth = 1 + k * 10 * dpr;
        ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 0.72, (now / 3000) + i * 0.05, 0, Math.PI * 2); ctx.stroke();
      }
      for (let i = 0; i < 90; i++) {
        const a = i * 2.39996 + now / 4000, k = ((i * 0.137 + (now / 1000) * speed * 0.5) % 1), r1 = Math.pow(k, 2) * R0 * 1.3, r2 = r1 + (20 + k * 160 * speed) * dpr;
        ctx.globalAlpha = cover * k; ctx.strokeStyle = i % 3 ? "#bfe8ff" : "#ffd8f8"; ctx.lineWidth = (1 + k * 2) * dpr;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.72); ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2 * 0.72); ctx.stroke();
      }
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, R0 * 0.35); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(1, "rgba(160,200,255,0)");
      ctx.globalAlpha = cover; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const flash = mode === "in" ? Math.max(0, (q - 0.78) / 0.22) : Math.max(0, 1 - q / 0.35);
      if (flash > 0) { ctx.globalAlpha = flash; ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H); }
      ctx.globalAlpha = 1;
      if (mode === "out") uncover();
      if (q < 1) requestAnimationFrame(frame);
      else { if (mode === "out") { cv.remove(); T.revealed = true; } else setCover("#ffffff", null); done?.(); }
    };
    requestAnimationFrame(frame);
  }
  // 失敗：被時空隧道沖回酒館（這一頁播 in，酒館那一頁播 out）
  function washBack(href = "tavern.html") {
    if (washBack.going) return; washBack.going = true;
    try { sessionStorage.setItem("rpg.washed", "1"); } catch (e) { /* 忽略 */ }
    let gone = false; const go = () => { if (gone) return; gone = true; location.href = href; };
    setTimeout(go, 2600);      // 保險（使用者 12/29：戰敗回不去）：動畫沒跑完（分頁在背景、畫面出錯）也一定換頁
    try { tunnel("in", go); } catch (e) { console.error(e); go(); }
  }
  function washOut() {
    let w = null; try { w = sessionStorage.getItem("rpg.washed"); sessionStorage.removeItem("rpg.washed"); } catch (e) { /* 忽略 */ }
    if (w === "1") tunnel("out");
  }
  const T = (R.Trans = { busy: 0, play, tunnel, washBack, washOut, STYLES, cfg, whoosh, go, cover: setCover, reveal, QUICK });
  // 酒館：如果是被沖回來的，播隧道的另一頭
  if (/tavern\.html$/.test(location.pathname) || /tavern\.html/.test(location.href)) {
    const go = () => setTimeout(washOut, 30);
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go); else go();
  }
})();
