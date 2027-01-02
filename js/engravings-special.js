/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/engravings-special.js": "20270102121932" });
// 綁定特定時空的刻印（使用者 12/29）：效果與畫面。資料、貼圖在 js/data/engravings.js
//   極簡水墨畫（彌華姬）＝蒙德里安的理想國・照畫架上指定的圖案畫出來
//   霓虹高手（魅影）＝克亞貝魯巴斯諾（街機的內部世界）
(function () {
  const R = window.RPG, E = R.Engravings;
  if (!E) return;
  const K = E.code, FX = E.FX, dist = (a, b, c, d) => Math.hypot(c - a, d - b);
  const delayDmg = (b, t, f) => { const o = b.hitDelay; b.hitDelay = t; try { f(); } finally { b.hitDelay = o; } };
  const enemies = (b) => b.enemies().filter((e) => e.alive && !e.demon);

  // ===================== 彌華姬：極簡水墨畫 =====================
  // 渡冥隱子出現時（E 向冥之河），隱子和彌華姬的周圍隨機擴散四色格子（蒙德里安的紅、黃、藍、黑）
  //   每種顏色＝一種異常（每場戰鬥隨機分配，格子上寫字）；格子散開的那一下，站在格子上的敵人＝那種異常一層；之後格子就消失（使用者 12/29）
  const INK_COL = { r: "#d8302a", y: "#f0c020", b: "#2a4ab8", k: "#1a1a1a" };
  const AILS = {
    poison: { t: "毒", name: "中毒", apply(b, e, w) { w.addPoison?.(e, 1, 0); } },
    slow: { t: "緩", name: "緩速", apply(b, e) { e.state.slowUntil = Math.max(e.state.slowUntil || 0, b.round); e.state.slowMult = 0.5; e.state.slowLabel = "緩速"; b.emit({ type: "buff", unit: e, text: "緩速", color: "#3a6ab8" }); } },
    weak: { t: "弱", name: "虛弱", apply(b, e) { b.weaken(e, 0.75, 1); } },
    defDown: { t: "破", name: "破防", apply(b, e) { e.state.defDownUntil = Math.max(e.state.defDownUntil || 0, b.round + 1); e.state.defDownMult = 0.6; b.emit({ type: "buff", unit: e, text: "破防", color: "#8a5a2a" }); } },
    flaw: { t: "綻", name: "破綻", apply(b, e) { e.state.flawUntil = Math.max(e.state.flawUntil || 0, b.round + 1); e.state.flawMult = 1.2; e.state.flawLabel = "破綻"; b.emit({ type: "buff", unit: e, text: "破綻", color: "#c8302a" }); } },
  };
  function inkMap(b) {
    b.mk = b.mk || {};
    if (!b.mk.inkMap) { const keys = Object.keys(AILS).sort(() => Math.random() - 0.5); b.mk.inkMap = { r: keys[0], y: keys[1], b: keys[2], k: keys[3] }; }
    return b.mk.inkMap;
  }
  function inkApply(b, u, c, e, why) {
    const a = AILS[inkMap(b)[c.c]]; if (!a || !e.alive) return;
    a.apply(b, e, c);
    if (why) b.say(`${e.name} 踩在${{ r: "紅", y: "黃", b: "藍", k: "黑" }[c.c]}色的格子上：${a.name} 一層`);
  }
  K.igInkMondrian = {
    on: {
      advisor(b, u, n, d) {
        b.mk = b.mk || {}; const M = inkMap(b), cs = (b.mk.ink = []), sz = E.num("igInkMondrian", "cell", 64), N = E.num("igInkMondrian", "cells", 8);
        const A = b.cfg.arena, centers = [{ x: d.x, y: d.y }, { x: u.x, y: u.y }];
        for (let i = 0, tries = 0; i < N && tries < 80; tries++) {
          const o = centers[i % 2], a = Math.random() * Math.PI * 2, r = 40 + Math.random() * 150;
          const x = Math.round((o.x + Math.cos(a) * r) / sz) * sz, y = Math.round((o.y + Math.sin(a) * r) / sz) * sz;
          if (x < sz / 2 || y < sz / 2 || x > A.w - sz / 2 || y > A.h - sz / 2 || cs.some((q) => q.x === x && q.y === y)) continue;
          cs.push({ x, y, s: sz, c: ["r", "y", "b", "k"][i % 4], at: performance.now() + (d.delay || 0) * 1000 + i * 70, addPoison: d.addPoison });
          i++;
        }
        b.say(`極簡水墨畫：四色格子在地上散開（紅＝${AILS[M.r].name}、黃＝${AILS[M.y].name}、藍＝${AILS[M.b].name}、黑＝${AILS[M.k].name}）`);
        for (const c of cs) for (const e of enemies(b)) if (Math.abs(e.x - c.x) <= c.s / 2 && Math.abs(e.y - c.y) <= c.s / 2) inkApply(b, u, c, e, false);
      },
    },
    // 畫法（使用者 12/29：用正常的格子顯示就好，展開後會消失）：一般的色格＋細黑框，散開之後淡出
    draw(c, now, b) {
      const cs = b.mk?.ink; if (!cs?.length) return; const M = inkMap(b), LIFE = 1300;
      let alive = false;
      for (const q of cs) {
        const t = now - q.at; if (t < 0) { alive = true; continue; } if (t > LIFE) continue; alive = true;
        const k = Math.min(1, t / 180), fade = t > LIFE - 400 ? (LIFE - t) / 400 : 1, s = q.s * (0.7 + 0.3 * k);
        c.save(); c.globalAlpha = 0.85 * fade;
        c.fillStyle = INK_COL[q.c]; c.fillRect(q.x - s / 2, q.y - s / 2, s, s);
        c.strokeStyle = "#1a1a1a"; c.lineWidth = 3; c.strokeRect(q.x - s / 2, q.y - s / 2, s, s);
        c.fillStyle = q.c === "y" ? "#1a1a1a" : "#ffffff"; c.font = "900 16px 'Noto Sans TC', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(AILS[M[q.c]].t, q.x, q.y);
        c.restore();
      }
      if (!alive) b.mk.ink = [];
    },
  };

  // ===================== 魅影：霓虹高手 =====================
  // 預告信命中的敵人頭上出現一顆像素炸彈（場上最多一顆），跟著牠走；輪到牠行動時掉到地上爆炸——牠和周圍的敵人都可能閃掉
  function pixelBomb(c, x, y, s, t, blink) {
    const P = s / 8, glow = 0.5 + 0.5 * Math.sin(t / 120);
    const map = ["..kkkk..", ".kbbbbk.", "kbbwbbbk", "kbbbbbbk", "kbbbbbbk", "kbbbbbbk", ".kbbbbk.", "..kkkk.."];
    c.save(); c.translate(x - s / 2, y - s / 2);
    c.shadowColor = "#ff3ad8"; c.shadowBlur = 10 + glow * 8;
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const ch = map[j][i]; if (ch === ".") continue; c.fillStyle = ch === "k" ? "#ff3ad8" : ch === "w" ? "#ffffff" : blink ? "#ff5050" : "#2a1a4a"; c.fillRect(i * P, j * P, P + 0.5, P + 0.5); }
    c.shadowBlur = 0; c.fillStyle = "#3aefff"; c.fillRect(s / 2 - P / 2, -P * 2, P, P * 2); c.fillStyle = Math.floor(t / 100) % 2 ? "#fff04a" : "#ff8a2a"; c.fillRect(s / 2 - P, -P * 3, P * 2, P);      // 引信、火花
    c.restore();
  }
  FX.mkPixelBoom = { dur: () => 750, draw(c, ev, k, t) {
    const P = 10, n = Math.floor(ev.r / P);
    c.save(); c.globalAlpha = 1 - k;
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const d = Math.hypot(i, j); if (d > n * (0.3 + k * 0.7) || d < n * k * 0.6) continue; c.fillStyle = ["#ff3ad8", "#3aefff", "#fff04a", "#ff8a2a"][(i * 3 + j * 5 + Math.floor(k * 8)) & 3]; c.fillRect(ev.x + i * P - P / 2, ev.y + j * P - P / 2, P - 1, P - 1); }
    c.fillStyle = "#fff"; c.font = "900 22px monospace"; c.textAlign = "center"; c.fillText("BOOM!", ev.x, ev.y - ev.r * 0.5 - k * 16);
    c.restore(); } };
  FX.mkPixelDrop = { dur: () => 300, draw(c, ev, k, t) { pixelBomb(c, ev.x, ev.y - 46 + k * 46, 22, t, true); } };
  K.igNeonAce = {
    on: {
      notice(b, u, n, { target, fly }) {
        b.mk = b.mk || {};
        if (b.mk.bomb?.target?.alive) return;      // 最多一顆
        b.mk.bomb = { target, at: performance.now() + (fly || 0) * 1000 };
        b.emit({ type: "buff", unit: target, text: "像素炸彈", color: "#ff3ad8", delay: fly });
      },
      turnStart(b, u, n, { unit }) {
        const B0 = b.mk?.bomb; if (!B0 || unit !== B0.target) return;
        b.mk.bomb = null;
        if (!unit.alive) return;
        const r = E.num("igNeonAce", "radius", 110), x = unit.x, y = unit.y;
        b.emit({ type: "mkPixelDrop", x, y });
        b.emit({ type: "mkPixelBoom", x, y, r, delay: 0.3 });
        b.emit({ type: "sfx", sound: "sounds/slime-slam.mp3", delay: 0.3, rate: 1.4 });
        b.say(`像素炸彈從 ${unit.name} 頭上掉下來，爆炸了！`);
        const list = enemies(b).filter((e) => dist(e.x, e.y, x, y) <= r + e.r);
        delayDmg(b, 0.35, () => {
          for (const e of list) {
            const ch = e.def?.dodge ? E.num("igNeonAce", "dodgeSmart", 0.45) : E.num("igNeonAce", "dodge", 0.2);
            if (Math.random() < ch) { b.emit({ type: "miss", x: e.x, y: e.y, text: "閃開了" }); b.say(`${e.name} 閃開了像素炸彈`); continue; }
            E.hit(b, u, "igNeonAce", e);
          }
        });
      },
    },
    draw(c, now, b) { const B0 = b.mk?.bomb; if (!B0?.target?.alive || now < B0.at) return; const e = B0.target; pixelBomb(c, e.x, e.y - e.r - 34 + Math.sin(now / 200) * 3, 22, now, false); },
  };

  // ===================== 伊爾舒：沒有固定名稱的特殊刻印（使用者 12/29；痛痛飛走了）=====================
  //   心魔＝使用者畫的那一團（img/ii31252/demon.png：黑泥＋纏成一團的紅線），正中間的洞裡是一隻真的眼睛（eye.png），會抽動、閃爍
  //   止痛劑（刻印自帶的選項，localStorage rpg.ii.painkiller）：換成使用者畫的傻子樣子（demon-soft.png）；只改畫面
  //   心魔要被戳三次才會死：前兩下不會死，各給一層陰霾，順著戳進去的角度往外穿刺（第三下照常死掉＝原本的那一層）
  const IMG = {};
  const img = (k, src) => { if (!IMG[k]) { IMG[k] = new Image(); IMG[k].src = src; } return IMG[k]; };
  const painkiller = () => { try { return localStorage.getItem("rpg.ii.painkiller") === "1"; } catch (e) { return false; } };
  const shotEnd = (b, x, y, ang, len) => { const dx = Math.cos(ang), dy = Math.sin(ang), t = b.rayCover ? b.rayCover(x, y, dx, dy, len, "line") : len; return { x: x + dx * t, y: y + dy * t }; };
  function tangle(c, x, y, r, now, unit) {
    const soft = painkiller(), S = r * 4.4;
    if (soft) {
      const im = img("soft", "img/ii31252/demon-soft.png"); if (!im.complete || !im.naturalWidth) return false;
      const k = S / Math.max(im.naturalWidth, im.naturalHeight), bob = Math.sin(now / 380) * 2;
      c.drawImage(im, x - (im.naturalWidth * k) / 2, y - (im.naturalHeight * k) / 2 + bob, im.naturalWidth * k, im.naturalHeight * k);
      return true;
    }
    const blob = img("blob", "img/ii31252/demon.png"), eye = img("eye", "img/ii31252/eye.png");
    if (!blob.complete || !blob.naturalWidth) return false;
    const k = S / Math.max(blob.naturalWidth, blob.naturalHeight), W = blob.naturalWidth * k, H = blob.naturalHeight * k;
    // 被戳之後抖一下
    const hitK = unit?.pokeAt ? Math.max(0, 1 - (now - unit.pokeAt) / 400) : 0, sh = hitK * 6;
    const ox = x - W / 2 + (Math.random() - 0.5) * sh, oy = y - H / 2 + (Math.random() - 0.5) * sh;
    // 眼睛（在洞的後面）：抽動＝偶爾跳一下位置、縮一下；閃爍＝偶爾整個暗掉一格
    const ex = ox + W * 0.461, ey = oy + H * 0.469, slot = Math.floor(now / 90);
    const twitch = (Math.sin(slot * 12.9898) * 43758.5453) % 1, jx = Math.abs(twitch) > 0.82 ? (twitch * 10) % 4 : 0, jy = Math.abs(twitch) > 0.9 ? (twitch * 7) % 3 : 0;
    const blink = Math.abs((Math.sin(slot * 78.233) * 12345.678) % 1) < 0.07;
    c.fillStyle = "#0a0a0a"; c.beginPath(); c.ellipse(ex, ey, W * 0.17, H * 0.1, 0, 0, Math.PI * 2); c.fill();
    if (eye.complete && eye.naturalWidth && !blink) { const ew = W * 0.36 * (1 + (jx ? 0.06 : 0)), eh = ew * (eye.naturalHeight / eye.naturalWidth); c.drawImage(eye, ex - ew / 2 + jx, ey - eh / 2 + jy, ew, eh); }
    c.drawImage(blob, ox, oy, W, H);
    return true;
  }
  // 穿刺：黑色的尖刺從心魔順著角度伸出去，紅線纏在上面；伸完縮回泥狀
  FX.iiSpike = { dur: () => 760, draw(c, ev, k, t) {
    const soft = painkiller(), grow = k < 0.3 ? k / 0.3 : k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4, L = ev.len * grow; if (L < 2) return;
    const a = ev.ang, ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca, w = ev.w;
    c.save();
    c.fillStyle = soft ? "#5a5a5a" : "#0a0a0a";
    c.beginPath(); c.moveTo(ev.x + px * w / 2, ev.y + py * w / 2);
    for (let i = 1; i <= 6; i++) { const q = i / 6, ww = (w / 2) * (1 - q) * (1 + Math.sin(i * 2.3 + ev.seed) * 0.25); c.lineTo(ev.x + ca * L * q + px * ww, ev.y + sa * L * q + py * ww); }
    for (let i = 5; i >= 0; i--) { const q = i / 6, ww = (w / 2) * (1 - q) * (1 + Math.cos(i * 1.7 + ev.seed) * 0.25); c.lineTo(ev.x + ca * L * q - px * ww, ev.y + sa * L * q - py * ww); }
    c.closePath(); c.fill();
    if (!soft) {      // 纏在刺上的紅線
      c.strokeStyle = "#e01818"; c.lineWidth = 2; c.beginPath();
      for (let i = 0; i <= 24; i++) { const q = i / 24, side = Math.sin(q * 18 + ev.seed) * (w / 2) * (1 - q) * 1.3; const x = ev.x + ca * L * q + px * side, y = ev.y + sa * L * q + py * side; i ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.stroke();
      c.lineWidth = 3; for (const j of [0.35, 0.6]) { const bx = ev.x + ca * L * j, by = ev.y + sa * L * j, s0 = j * 7 + ev.seed; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + px * 30 * Math.sin(s0) + ca * 14, by + py * 30 * Math.sin(s0) + sa * 14); c.lineTo(bx + px * 46 * Math.sin(s0) + ca * 40, by + py * 46 * Math.sin(s0) + sa * 40); c.stroke(); }      // 往外勾出去的紅線（使用者的第二張圖）
    }
    c.restore();
  } };
  K.iiTangle = {
    drawPri: 10,
    drawUnit(c, unit, now, b, u) { if (!unit.demon || unit.owner !== u) return false; if (!unit.alive) return true; return tangle(c, unit.x, unit.y, unit.r, now, unit); },
    demonPoke(b, u, n, src, dst) {
      const id = "iiTangle", need = E.num(id, "pokes", 3);
      dst.pokes = (dst.pokes || 0) + 1; dst.pokeAt = performance.now();
      if (dst.pokes >= need) return false;      // 第三下：照常死掉（原本的那一層陰霾）
      const P = u.def?.passive || R.CHARACTERS?.ilshu?.passive || {}, max = P.maxGloom || 5;
      if ((u.state.gloom || 0) < max) u.state.gloom = (u.state.gloom || 0) + 1;
      b.emit({ type: "gloom", unit: u, gloom: u.state.gloom });
      b.emit({ type: "buff", unit: dst, text: `${dst.pokes} / ${need}`, color: "#c81a1a" });
      const from = src && Number.isFinite(src.x) && (src.x !== dst.x || src.y !== dst.y) ? src : { x: dst.x, y: dst.y + 1 };
      const ang = Math.atan2(dst.y - from.y, dst.x - from.x), end = shotEnd(b, dst.x, dst.y, ang, E.num(id, "spike", 360)), len = Math.hypot(end.x - dst.x, end.y - dst.y), w = E.num(id, "spikeW", 46);
      b.emit({ type: "iiSpike", x: dst.x, y: dst.y, ang, len, w, seed: Math.random() * 10 });
      b.emit({ type: "sfx", sound: "sounds/ilshu-slash.mp3", rate: 0.6 });
      b.say(`心魔被戳了一下（${dst.pokes} / ${need}）——陰霾 +1（${u.state.gloom} / ${max}），順著那個角度刺了出去`);
      const hits = enemies(b).filter((e) => R.geo.pointSeg(e.x, e.y, dst.x, dst.y, end.x, end.y) <= e.r + w / 2);
      if (hits.length) b.mergeLog("心魔的穿刺", () => { for (const e of hits) delayDmg(b, 0.25, () => E.hit(b, u, id, e)); });
      return true;
    },
  };
})();
