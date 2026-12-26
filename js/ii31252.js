/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/ii31252.js": "20261226162545" });
// #いI31252 痛痛飛走了（SSS 級；使用者 12/26）：素材、畫法、崩壞濾鏡（地圖、戰鬥共用）、敵人、戰鬥房間
//   資料在 js/data/ii31252.js；地圖 js/maps/ii31252.js；玩法 js/worlds/ii31252.js
//   素材：img/ii31252/ 是使用者給的圖去背（melt＝融化的 NPC、crowd＝推擠的東西、face＝怪物（死者的心理陰影）、ant＝螞蟻、cicada＝蟬）
//   崩壞濾鏡：照使用者給的參考（sm666）：紅黑、像肉的質感、上面有孔、舊作業系統的視窗碎片、文字亂碼、片假名斷句字幕
//   和諧模式（localStorage rpg.ii.soft＝1）：灰階、降低密度和真實感——只改畫面
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = R.Data?.get("ii31252");
  if (!D) return;
  const KEY = "rpg.ii.soft";
  const soft = () => { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } };
  const setSoft = (v) => { try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) { /* 忽略 */ } };
  const asked = () => { try { return localStorage.getItem(KEY) != null; } catch (e) { return true; } };

  // ===== 圖片 =====
  const IMG = {};
  for (const k of ["melt", "crowd", "face", "ant", "cicada", "eye", "lips", "palm", "hand"]) { const im = new Image(); im.src = `img/ii31252/${k}.png`; IMG[k] = im; }
  const ok = (im) => im && im.complete && im.naturalWidth > 0;
  // 畫一張圖：底部置中在 (x, y)，高度 h；flip＝左右翻；soft＝灰階
  function sprite(c, k, x, y, h, o = {}) {
    const im = IMG[k]; if (!ok(im)) return false;
    const w = (h * im.naturalWidth) / im.naturalHeight;
    c.save();
    if (soft() || o.gray) c.filter = "grayscale(1) brightness(.75)";
    c.globalAlpha = o.alpha ?? 1;
    c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.flip) c.scale(-1, 1);
    c.drawImage(im, -w / 2, o.center ? -h / 2 : -h, w, h);
    c.restore();
    return true;
  }

  // ===== 字幕：崩壞時壞掉（片假名斷句、亂碼），重複的細節照樣清楚 =====
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  function glitchText(s, k = 0.5) {
    // 先把重複的細節保護起來
    const keep = [];
    let t = s;
    for (const m of D.motifs) t = t.split(m).join(`\u0000${keep.push(m) - 1}\u0001`);
    let out = "";
    for (let i = 0; i < t.length; i++) {
      const ch = t[i];
      if (ch === "\u0000") { const j = t.indexOf("\u0001", i); out += keep[Number(t.slice(i + 1, j))]; i = j; continue; }
      const r = Math.random();
      if (r < k * 0.25) out += pick(D.glitch);
      else if (r < k * 0.5) out += D.kana[Math.floor(Math.random() * D.kana.length)] + "、";
      else out += ch;
    }
    return out;
  }

  // ===== 崩壞濾鏡 =====
  //   flesh：一塊紅黑的肉質感（有孔），預先畫好
  function fleshTex(gray) {
    const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d");
    let s = 7; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    g.fillStyle = gray ? "#2a2a2a" : "#3a0608"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 90; i++) {
      const x = rnd() * 256, y = rnd() * 256, r = 10 + rnd() * 40, gr = g.createRadialGradient(x, y, 1, x, y, r);
      const c = gray ? `rgba(${120 + rnd() * 60},${120 + rnd() * 60},${120 + rnd() * 60},.5)` : `rgba(${160 + rnd() * 90},${20 + rnd() * 40},${20 + rnd() * 30},.55)`;
      gr.addColorStop(0, c); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    if (!gray) for (let i = 0; i < 26; i++) {      // 孔
      const x = rnd() * 256, y = rnd() * 256, rx = 4 + rnd() * 7, ry = rx * (0.7 + rnd() * 0.5);
      g.fillStyle = "rgba(240,200,190,.55)"; g.beginPath(); g.ellipse(x, y, rx + 2, ry + 2, rnd() * 3, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#120102"; g.beginPath(); g.ellipse(x, y, rx, ry, rnd() * 3, 0, Math.PI * 2); g.fill();
    }
    return cv;
  }
  let FLESH = null, FLESH_G = null;
  const flesh = () => (soft() ? (FLESH_G = FLESH_G || fleshTex(true)) : (FLESH = FLESH || fleshTex(false)));
  // 舊視窗碎片
  let WINS = [], winT = 0;
  function mojibake(n) { let s = ""; for (let i = 0; i < n; i++) s += Math.random() < 0.15 ? " " : pick(D.glitch.concat(["縺", "繧", "蜍", "譁", "螟", "繝", "ｦ", "ｧ"])); return s; }
  function makeWins(W, H, n) {
    WINS = Array.from({ length: n }, () => ({ x: Math.random() * (W - 260), y: Math.random() * (H - 200), w: 200 + Math.random() * 220, h: 130 + Math.random() * 150, kind: pick(["player", "chat", "img", "chat"]), vx: (Math.random() - 0.5) * 18, vy: (Math.random() - 0.5) * 10, lines: Array.from({ length: 8 }, () => mojibake(8 + Math.floor(Math.random() * 10))) }));
  }
  // 整個畫面的崩壞效果（螢幕座標：在畫面上的 (vx, vy) 開始，寬 W、高 H）；k＝強度 0～1
  function collapseFX(c, vx, vy, W, H, now, k = 1, dt = 0.016) {
    const S = soft();
    c.save();
    // 1. 換色：整個畫面變紅黑（和諧：灰階）
    c.globalCompositeOperation = "color"; c.fillStyle = S ? `rgba(128,128,128,${0.85 * k})` : `rgba(170,10,20,${0.8 * k})`; c.fillRect(vx, vy, W, H);
    c.globalCompositeOperation = "multiply"; c.fillStyle = S ? `rgba(150,150,150,${0.5 * k})` : `rgba(120,30,30,${0.55 * k})`; c.fillRect(vx, vy, W, H);
    // 2. 肉的質感（和諧：雜訊）
    c.globalCompositeOperation = S ? "source-over" : "overlay"; c.globalAlpha = (S ? 0.12 : 0.55) * k;
    const P = c.createPattern(flesh(), "repeat"); c.fillStyle = P; c.save(); c.translate(vx - ((now / 40) % 256), vy); c.fillRect(0, 0, W + 256, H); c.restore();
    c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    // 3. 錯位的橫條（把畫面的一條條往旁邊拉）
    const T = c.getTransform(), sx = T.a || 1;
    if (!S || Math.random() < 0.3) for (let i = 0; i < (S ? 2 : 5); i++) {
      if (Math.random() > 0.6) continue;
      const y = Math.random() * H, h = 4 + Math.random() * 26, off = (Math.random() - 0.5) * 60 * k;
      try { c.drawImage(c.canvas, 0, (y) * sx, c.canvas.width, h * sx, vx + off, vy + y, W, h); } catch (e) { /* 忽略 */ }
    }
    // 4. 舊視窗碎片
    winT -= dt; if (!WINS.length || winT <= 0) { makeWins(W, H, S ? 2 : 4); winT = 3 + Math.random() * 4; }
    for (const w of WINS) {
      w.x += w.vx * dt; w.y += w.vy * dt;
      const x = vx + w.x, y = vy + w.y;
      c.globalAlpha = (S ? 0.45 : 0.78) * k;
      c.fillStyle = S ? "#d8d8d8" : "#e8d8d0"; c.fillRect(x, y, w.w, w.h);
      c.fillStyle = S ? "#5a5a5a" : "#3a0a10"; c.fillRect(x, y, w.w, 16);
      c.fillStyle = "#c8c8c8"; for (let i = 0; i < 3; i++) c.fillRect(x + w.w - 14 - i * 14, y + 3, 10, 10);
      if (w.kind === "img") {
        c.save(); c.beginPath(); c.rect(x + 4, y + 20, w.w - 8, w.h - 24); c.clip(); c.fillStyle = c.createPattern(flesh(), "repeat"); c.translate(x, y); c.fillRect(0, 0, w.w, w.h); c.restore();
        // 視窗裡貼著一張身體部位（眼睛、嘴、手）
        w.part = w.part || pick(["eye", "lips", "palm", "hand", "eye"]);
        const im = IMG[w.part]; if (ok(im)) { c.save(); c.beginPath(); c.rect(x + 4, y + 20, w.w - 8, w.h - 24); c.clip(); if (S) c.filter = "grayscale(1)"; const sc = Math.min((w.w - 8) / im.naturalWidth, (w.h - 24) / im.naturalHeight) * (1.1 + 0.08 * Math.sin(now / 300)); c.drawImage(im, x + w.w / 2 - (im.naturalWidth * sc) / 2, y + 20 + (w.h - 24) / 2 - (im.naturalHeight * sc) / 2, im.naturalWidth * sc, im.naturalHeight * sc); c.restore(); }
      }
      else if (w.kind === "player") {
        c.fillStyle = "#101010"; c.fillRect(x + 4, y + 20, w.w - 8, w.h - 50);
        c.fillStyle = S ? "#888" : "#a8141a"; c.fillRect(x + 8, y + w.h - 22, (w.w - 60) * ((now / 7000) % 1), 6);
        c.fillStyle = "#222"; c.beginPath(); c.arc(x + w.w - 30, y + w.h - 19, 9, 0, Math.PI * 2); c.fill(); c.fillStyle = "#e8e8e8"; c.beginPath(); c.moveTo(x + w.w - 33, y + w.h - 24); c.lineTo(x + w.w - 25, y + w.h - 19); c.lineTo(x + w.w - 33, y + w.h - 14); c.fill();
      } else {
        c.fillStyle = "#3a2a2a"; c.font = "12px 'Noto Sans TC',monospace"; c.textAlign = "left"; c.textBaseline = "top";
        w.lines.forEach((l, i) => { if (y + 22 + i * 15 < y + w.h - 10) c.fillText(Math.random() < 0.02 ? mojibake(l.length) : l, x + 8, y + 22 + i * 15); });
      }
    }
    c.globalAlpha = 1;
    // 5. 掃描線、暗角
    c.fillStyle = "rgba(0,0,0,.18)"; for (let y = vy; y < vy + H; y += 4) c.fillRect(vx, y, W, 1);
    const g = c.createRadialGradient(vx + W / 2, vy + H / 2, H * 0.3, vx + W / 2, vy + H / 2, W * 0.7); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, S ? "rgba(0,0,0,.45)" : "rgba(30,0,0,.7)"); c.fillStyle = g; c.fillRect(vx, vy, W, H);
    c.restore();
  }

  // ===== 螞蟻（蟻群）：用照片的螞蟻，密密麻麻 =====
  //   swarm：{ x, y, r }；畫在世界座標；照圓的面積放很多隻，每一隻都在動
  function drawSwarm(c, s, now) {
    const S = soft(), dens = D.ants.density * (S ? D.ants.softDensity : 1), n = Math.min(S ? 160 : 900, Math.round((Math.PI * s.r * s.r) / 10000 * dens));
    // 底下一層暗暗的「地板看不見了」
    const g = c.createRadialGradient(s.x, s.y, s.r * 0.2, s.x, s.y, s.r); g.addColorStop(0, S ? "rgba(40,40,40,.55)" : "rgba(30,4,4,.7)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.beginPath(); c.arc(s.x, s.y, s.r, 0, Math.PI * 2); c.fill();
    const im = IMG.ant, okI = ok(im);
    for (let i = 0; i < n; i++) {
      const hh = Math.abs(Math.sin(i * 91.7) * 4375.5) % 1, a = (i * 2.3999) + (hh - 0.5) * 1.6 + Math.sin(now / 900 + i) * 0.3, rr = Math.sqrt(((i + hh) % n + 0.5) / n) * s.r * (0.9 + 0.2 * hh + 0.06 * Math.sin(now / 300 + i * 1.7));
      const x = s.x + Math.cos(a) * rr + Math.sin(now / 160 + i * 3.1) * 5, y = s.y + Math.sin(a) * rr * 0.8 + Math.cos(now / 190 + i * 2.3) * 4;
      const sz = 10 + (i % 7) * 2.4, rot = a + Math.PI / 2 + Math.sin(now / 120 + i) * 0.6;
      if (okI && (!S || i % 2 === 0)) sprite(c, "ant", x, y, sz * (S ? 0.6 : 1.05), { rot, center: true, flip: i % 2 === 1 });
      else { c.fillStyle = S ? "#3a3a3a" : "#2a0606"; c.beginPath(); c.ellipse(x, y, 4, 2, rot, 0, Math.PI * 2); c.fill(); }
    }
  }
  // ===== 怪物的精神污染（使用者 12/26：SSS 的怪物長得不夠精神污染）=====
  //   還是使用者畫的那三張圖，但疊上：切片扭動、紅藍錯位、殘影、長出來的眼睛、會眨的眼睛越來越多、繞著轉的字、偶爾抽搐（拉長、反色、消失一格）、雜訊光暈
  //   monster(c, k, x, y, h, now, { seed, flip, rot, alpha, n })：x, y＝腳底；h＝高度；n＝出現了多久（秒，越久越多眼睛）
  const TINT = {};
  function tint(k, col) {
    const id = k + col; if (TINT[id]) return TINT[id];
    const im = IMG[k]; if (!ok(im)) return null;
    const cv = document.createElement("canvas"); cv.width = im.naturalWidth; cv.height = im.naturalHeight; const g = cv.getContext("2d");
    g.drawImage(im, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = col; g.fillRect(0, 0, cv.width, cv.height);
    return (TINT[id] = cv);
  }
  const WORDS = ["ウシロ", "ミテ", "なまえ", "九點十二分", "往上", "ﾆｹﾞﾗﾚﾅｲ", "まだ", "ここ", "鈴", "■■■"];
  const rnd1 = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  function eye(c, x, y, r, now, sd, S) {
    const bl = (Math.sin(now / (300 + sd * 400) + sd * 9) > 0.93) ? 0.15 : 1;            // 眨眼
    c.fillStyle = S ? "#e8e8e8" : "#f8f0e8"; c.beginPath(); c.ellipse(x, y, r, r * 0.62 * bl, 0, 0, Math.PI * 2); c.fill();
    if (bl > 0.5) { const lx = Math.sin(now / 700 + sd * 5) * r * 0.35; c.fillStyle = S ? "#3a3a3a" : "#c80a14"; c.beginPath(); c.arc(x + lx, y, r * 0.42, 0, Math.PI * 2); c.fill(); c.fillStyle = "#000"; c.beginPath(); c.arc(x + lx, y, r * 0.2, 0, Math.PI * 2); c.fill(); }
    c.strokeStyle = "rgba(0,0,0,.7)"; c.lineWidth = 1.2; c.beginPath(); c.ellipse(x, y, r, r * 0.62 * bl, 0, 0, Math.PI * 2); c.stroke();
  }
  // 真實的身體部位（使用者 12/26 給的照片：眼睛、嘴唇、手掌、伸出來的手——去背、做成 sm666 那種紅黑的樣子）貼在怪物身上
  //   PARTS[怪物]：eyes＝固定的眼睛位置、lips＝嘴、hands＝手（[x, y, 寬, 角度, 用哪張, 左右翻]）；位置是相對圖的寬高（x：-0.5～0.5、y：0＝腳底、-1＝頭頂）
  const PARTS = {
    //   hands：［接在身上的點 x, y, 寬, 角度, 用哪張, 左右翻］——手臂的斷口接在那個點上（畫在身體後面，看起來是從身體裡長出來的）；
    //          不翻＝手往左上伸、翻＝往右上伸；角度再轉（使用者 12/26：手臂沒有裝在怪物上）
    melt: { eyes: [[-0.12, -0.72, 0.28], [0.16, -0.6, 0.22]], lips: [0.02, -0.42, 0.42], hands: [[-0.12, -0.5, 0.8, 0.15, "hand", false], [0.12, -0.62, 0.72, -0.15, "hand", true]] },
    crowd: { eyes: [[-0.15, -0.86, 0.22], [0.2, -0.8, 0.18]], lips: [0.0, -0.72, 0.36], hands: [[-0.12, -0.68, 0.6, -1.9, "palm", false], [0.12, -0.68, 0.56, 1.9, "palm", true], [0.12, -0.8, 0.9, 0.1, "hand", true]] },
    face: { eyes: [[-0.26, -0.66, 0.34], [0.43, -0.54, 0.24, 0.4]], lips: [-0.17, -0.34, 0.4], hands: [[-0.25, -0.22, 1.05, 0.35, "hand", false]] },
  };
  // ANCHOR：手的圖裡手臂斷口的位置（相對寬高）；手臂就從這一點接到怪物身上
  const ANCHOR = { hand: [0.98, 0.97], palm: [0.97, 0.93] };
  function part(c, k, x, y, w, rot, sy, flip, S) {
    const im = IMG[k]; if (!ok(im)) return;
    const h = (w * im.naturalHeight) / im.naturalWidth, A = ANCHOR[k];
    c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (flip) c.scale(-1, 1); c.scale(1, sy);
    if (S) c.filter = "grayscale(1) brightness(.8)";
    if (A) c.drawImage(im, -w * A[0], -h * A[1], w, h); else c.drawImage(im, -w / 2, -h / 2, w, h);
    c.restore();
  }
  function monster(c, k, x, y, h, now, o = {}) {
    const im = IMG[k]; if (!ok(im)) return false;
    const S = soft(), sd = o.seed || 1, w = (h * im.naturalWidth) / im.naturalHeight, n = o.n ?? 10;
    // 抽搐：偶爾一下子拉長、反色、或整個不見
    const tick = Math.floor(now / 90), r0 = rnd1(tick + sd * 13);
    const twitch = !S && r0 < 0.06, gone = !S && r0 > 0.985, inv = !S && r0 > 0.96 && r0 <= 0.985;
    if (gone) return true;
    const sy = twitch ? 1.25 + rnd1(tick) * 0.4 : 1 + Math.sin(now / 260 + sd) * 0.04, sx = twitch ? 0.8 : 1 - Math.sin(now / 260 + sd) * 0.03;
    const H2 = h * sy, W2 = w * sx;
    c.save(); c.globalAlpha = o.alpha ?? 1;
    // 雜訊光暈
    if (!S) { for (let i = 0; i < 26; i++) { const a = rnd1(i + tick * 0.3 + sd) * 6.283, d = W2 * (0.45 + rnd1(i * 7 + tick) * 0.5); c.fillStyle = `rgba(${rnd1(i) < 0.5 ? "200,10,20" : "0,0,0"},${0.5 * rnd1(i + 3)})`; c.fillRect(x + Math.cos(a) * d, y - H2 / 2 + Math.sin(a) * d * 0.8, 3, 3); } }
    c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.flip) c.scale(-1, 1);
    // 殘影（越來越淡、往旁邊偏）
    if (!S) for (let i = 3; i >= 1; i--) { c.globalAlpha = (o.alpha ?? 1) * 0.12 * (4 - i); c.drawImage(im, -W2 / 2 - i * 7 * Math.sin(now / 300 + sd), -H2 - i * 2, W2, H2); }
    c.globalAlpha = o.alpha ?? 1;
    // 紅藍錯位
    if (!S) { const off = 3 + Math.abs(Math.sin(now / 170 + sd)) * 6 + (twitch ? 10 : 0), red = tint(k, "#ff0030"), cy = tint(k, "#00e8ff");
      c.globalCompositeOperation = "lighter"; c.globalAlpha = 0.45 * (o.alpha ?? 1);
      if (red) c.drawImage(red, -W2 / 2 - off, -H2, W2, H2); if (cy) c.drawImage(cy, -W2 / 2 + off, -H2, W2, H2);
      c.globalCompositeOperation = "source-over"; c.globalAlpha = o.alpha ?? 1; }
    // 手：畫在身體後面，手臂的斷口藏進身體裡（慢慢伸長、縮回、抓一下）
    for (const [hx, hy, hw, ha, hk, hf] of (PARTS[k] || PARTS.melt).hands) { const reach = 1 + Math.sin(now / 700 + hx * 9 + sd) * 0.14, grab = Math.sin(now / 300 + hy * 5) * 0.1;
      part(c, hk, hx * W2, hy * H2, hw * W2 * reach, ha + grab, 1, hf, S); }
    // 本體：切成一條一條，各自扭動（偶爾一條整個錯開）
    if (S) c.filter = "grayscale(1) brightness(.75)";
    if (inv) c.filter = "invert(1) hue-rotate(180deg)";
    const N = S ? 6 : 14, ih = im.naturalHeight / N, sh = H2 / N;
    for (let i = 0; i < N; i++) {
      let dx = Math.sin(now / 140 + i * 0.7 + sd) * (S ? 1.5 : 4 + (twitch ? 8 : 0));
      if (!S && rnd1(i + tick * 1.7 + sd) < 0.05) dx += (rnd1(i + tick) - 0.5) * W2 * 0.5;
      c.drawImage(im, 0, i * ih, im.naturalWidth, ih + 1, -W2 / 2 + dx, -H2 + i * sh, W2, sh + 1);
    }
    c.filter = "none";
    // 真實的身體部位：手（慢慢伸出去、縮回來、抓一下）、嘴（一張一合）、眼睛（會眨；出現越久越多）
    const PT = PARTS[k] || PARTS.melt, blink = (i) => (Math.sin(now / (380 + i * 90) + sd * 3 + i * 7) > 0.94 ? 0.12 : 1);
    { const [lx, ly, lw] = PT.lips; part(c, "lips", lx * W2, ly * H2, lw * W2, Math.sin(now / 900 + sd) * 0.08, 0.75 + 0.35 * Math.abs(Math.sin(now / 420 + sd)), false, S); }
    PT.eyes.forEach(([ex, ey, ew, er], i) => part(c, "eye", ex * W2 + Math.sin(now / 600 + i) * 1.2, ey * H2, ew * W2, er || 0, blink(i), false, S));
    const ne = Math.min(S ? 1 : 12, Math.floor(n / (S ? 8 : 2.5)));
    for (let i = 0; i < ne; i++) { const ex = (rnd1(i * 3 + sd) - 0.5) * W2 * 0.85, ey = -H2 * (0.15 + rnd1(i * 5 + sd) * 0.75), ew = W2 * (0.12 + rnd1(i + sd * 2) * 0.14);
      part(c, "eye", ex, ey, ew, (rnd1(i * 11) - 0.5) * 1.2, blink(i + 3), rnd1(i * 13) < 0.5, S); }
    c.restore();
    // 繞著轉的字
    if (!S) { c.save(); c.font = `900 ${Math.round(10 + h / 14)}px 'Noto Sans TC',sans-serif`; c.textAlign = "center"; c.textBaseline = "middle";
      for (let i = 0; i < 3; i++) { const a = now / (900 + i * 300) * (i % 2 ? -1 : 1) + i * 2.1, rr = W2 * 0.75 + i * 10; c.fillStyle = `rgba(255,${30 + i * 40},${30 + i * 40},${0.35 + 0.3 * Math.sin(now / 200 + i)})`; c.fillText(WORDS[(i + Math.floor(now / 2400) + sd) % WORDS.length], x + Math.cos(a) * rr, y - H2 * 0.55 + Math.sin(a) * rr * 0.5); }
      c.restore(); }
    return true;
  }
  R.II = { IMG, sprite, monster, soft, setSoft, asked, glitchText, collapseFX, drawSwarm, pick };

  // ===== 敵人、戰鬥房間 =====
  if (R.CONFIG) {
    const E = R.CONFIG.enemies;
    for (const [k, F] of Object.entries(D.enemies)) E[k] = Object.assign({ ai: "bossKit", moveCost: 1, sounds: { move: "sounds/slime-move.mp3" } }, F);
    const variants = {};
    for (const [k, G] of Object.entries(D.groups)) {
      const kinds = G.list.map(([e]) => e).filter((e, i, a) => a.indexOf(e) === i);
      variants[k] = { name: G.name, desc: `#いI31252：${G.name}`, xp: G.xp, gold: [200, 280], playerStart: { x: 640, y: 600 }, wave: G.list.map(([kind, x, y]) => ({ kind, x, y })),
        help: kinds.map((e) => `<b>${D.enemies[e].name}</b>：${D.enemies[e].kit.help}`).join("<br>"), bgm: "sounds/bgm-ii31252.mp3" };
      if (k === "face") variants[k].retreat = null;
    }
    R.CONFIG.rooms.iiField = {
      name: "#いI31252", desc: "……", hidden: true,
      retreat: { min: 0.1, max: 0.8, near: 120, far: 650 },
      bgm: "sounds/bgm-ii31252.mp3", variants,
      drawUnder(ctx, now, B) {
        const A = B.cfg.arena;
        ctx.fillStyle = soft() ? "#3a3a3a" : "#2a0406"; ctx.fillRect(0, 0, A.w, A.h);
        ctx.globalAlpha = soft() ? 0.25 : 0.6; ctx.fillStyle = ctx.createPattern(flesh(), "repeat"); ctx.fillRect(0, 0, A.w, A.h); ctx.globalAlpha = 1;
        // 地上淡淡的教室地板線（日常的殘渣）
        ctx.strokeStyle = "rgba(255,255,255,.06)"; ctx.lineWidth = 1; for (let x = 0; x < A.w; x += 90) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, A.h); ctx.stroke(); }
      },
      drawTop(ctx, now, B) {
        const A = B.cfg.arena;
        ctx.fillStyle = "rgba(0,0,0,.16)"; for (let y = 0; y < A.h; y += 4) ctx.fillRect(0, y, A.w, 1);
        // 牆上的字幕（片假名斷句）
        const t = Math.floor(now / 2600) % 6;
        ctx.fillStyle = soft() ? "rgba(230,230,230,.6)" : "rgba(255,240,240,.75)"; ctx.font = "900 22px 'Noto Sans TC',sans-serif"; ctx.textAlign = "right"; ctx.textBaseline = "top";
        ctx.fillText(["オマエ、ノ、ウシロ、", "九點十二分", "鈴一直在響", "ニ、ゲ、ラ、レ、ナ、イ", "往上", "■■■■■"][t], A.w - 30, 30);
      },
    };
    const EA = (R.EnemyArt = R.EnemyArt || {});
    const secs = (u) => (u._born = u._born || performance.now(), (performance.now() - u._born) / 1000 + 6);
    EA.iiMelt = (ctx, u, p, now) => { if (!monster(ctx, "melt", p.x + Math.sin(now / 90 + u.x) * 3, p.y + u.r, u.r * 3.1, now, { flip: Math.sin(now / 400) > 0, seed: (u.x | 0) % 97 + 1, n: secs(u) })) { ctx.fillStyle = "#a8141a"; ctx.beginPath(); ctx.arc(p.x, p.y, u.r, 0, Math.PI * 2); ctx.fill(); } };
    EA.iiMelt.top = 80;
    EA.iiCrowd = (ctx, u, p, now) => { if (!monster(ctx, "crowd", p.x, p.y + u.r, u.r * 4.6, now, { rot: Math.sin(now / 500 + u.x) * 0.05, seed: (u.x | 0) % 89 + 3, n: secs(u) })) { ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(p.x, p.y, u.r, 0, Math.PI * 2); ctx.fill(); } };
    EA.iiCrowd.top = 150;
    EA.iiFace = (ctx, u, p, now) => { const j = Math.random() < 0.08 ? (Math.random() - 0.5) * 14 : 0; if (!monster(ctx, "face", p.x + j, p.y + u.r * 1.1, u.r * 3.2, now, { rot: Math.sin(now / 700) * 0.12, seed: 7, n: secs(u) + (u.hp < u.maxHp / 2 ? 20 : 0) })) { ctx.fillStyle = "#ff2030"; ctx.beginPath(); ctx.arc(p.x, p.y, u.r, 0, Math.PI * 2); ctx.fill(); } };
    EA.iiFace.top = 110;
  }
})();
