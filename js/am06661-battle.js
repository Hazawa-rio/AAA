/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/am06661-battle.js": "20261206180851" });
// #AM06661 憎恨量身訂製：戰鬥畫面這一邊的玩法（使用者 11/26）
//   R.AmStage：瑟拉的求救「沒有唱完的歌」＝舞台保衛戰（房間 Rm.amStage.sera，js/config.js）
//     ・用技能＝表演：觀眾情緒（0～100）上漲，觀眾的動作變慢（敵人行動的間隔 ×(1＋情緒×1.6%)）
//     ・普攻漲得少、技能多、大招最多；最近 6 次裡同一招用越多次漲得越少，第 4 次起觀眾看膩了還會噓（情緒下降）
//     ・情緒每秒慢慢退
//   R.WardArt.sera：被綁在柱子上的瑟拉；R.EnemyArt.amFan：台下的觀眾（方塊、看不到臉）
//   R.AmFailCut：失敗的動畫——畫面一片黑、聚光燈打在劇烈掙扎的瑟拉身上、幾聲史萊姆的聲音、全黑、血肉的聲音，然後重來
//     和諧模式（localStorage rpg.amHarmony＝"1"）：不播血肉的聲音、只寫「燈暗了」
(function () {
  const R = (window.RPG = window.RPG || {});
  const GAIN = { basic: 10, skill: 22, ult: 42 };
  const NOVELTY = [1, 0.55, 0.25, 0.08];
  const harmony = () => { try { return localStorage.getItem("rpg.amHarmony") === "1"; } catch (e) { return false; } };

  const S = (b) => (b._am = b._am || { hype: 0, recent: [], fx: [], boo: 0 });
  R.AmStage = {
    onCast(b, u, id, kind) {
      const s = S(b), n = s.recent.filter((x) => x === id).length;
      s.recent.push(id); if (s.recent.length > 6) s.recent.shift();
      const sk = b.skill?.(id)?.name || "表演";
      if (n >= 3) {
        s.hype = Math.max(0, s.hype - 6); s.boo = performance.now();
        b.say(`觀眾看膩了「${sk}」——台下傳來一陣噓聲`);
        s.fx.push({ t: performance.now(), text: "噓——", col: "#8a8a9a" });
        return;
      }
      const g = Math.round((GAIN[kind] || 12) * NOVELTY[n]);
      s.hype = Math.min(100, s.hype + g);
      s.fx.push({ t: performance.now(), text: n === 0 ? `♪ 情緒 +${g}` : `情緒 +${g}（又是這招）`, col: n === 0 ? "#ffd84a" : "#c8b890" });
      if (n === 0 && kind !== "basic") b.say(`「${sk}」！台下的觀眾看得出神了`);
    },
    // 情緒越高，觀眾動得越慢
    actMul(b) { return 1 + S(b).hype * 0.016; },
    onTick(b, t, dt) { const s = S(b); s.hype = Math.max(0, s.hype - 2.4 * dt); },
    drawUnder(ctx, now, b, h) {
      const s = S(b);
      // 舞台（上半部）＋台下（下半部）
      ctx.save();
      ctx.fillStyle = "rgba(10,8,14,.55)"; ctx.fillRect(0, 0, 1280, 720);
      ctx.fillStyle = "#1e1a22"; ctx.fillRect(140, 40, 1000, 230);
      ctx.strokeStyle = "#3a3440"; ctx.lineWidth = 4; ctx.strokeRect(140, 40, 1000, 230);
      ctx.strokeStyle = "rgba(255,255,255,.05)"; ctx.lineWidth = 1; for (let x = 140; x < 1140; x += 40) { ctx.beginPath(); ctx.moveTo(x, 40); ctx.lineTo(x, 270); ctx.stroke(); }
      ctx.fillStyle = "#2a2430"; ctx.fillRect(140, 270, 1000, 14);
      // 聚光燈：打在瑟拉身上，情緒高的時候變亮、變暖
      const k = s.hype / 100, g = ctx.createRadialGradient(640, 150, 10, 640, 150, 260);
      g.addColorStop(0, `rgba(255,${240 - 40 * k},${220 - 100 * k},${0.3 + 0.3 * k})`); g.addColorStop(1, "rgba(255,240,220,0)");
      ctx.fillStyle = g; ctx.fillRect(380, 0, 520, 420);
      ctx.fillStyle = `rgba(255,250,235,${0.06 + 0.06 * k})`; ctx.beginPath(); ctx.moveTo(600, 0); ctx.lineTo(680, 0); ctx.lineTo(780, 260); ctx.lineTo(500, 260); ctx.closePath(); ctx.fill();
      // 桁架、喇叭
      for (const x of [110, 1150]) { ctx.strokeStyle = "#5a5a62"; ctx.lineWidth = 3; ctx.strokeRect(x, 20, 20, 260); for (let y = 20; y < 280; y += 22) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 20, y + 22); ctx.stroke(); } }
      ctx.restore();
    },
    drawRoom(ctx, now, b, h) {
      const s = S(b), k = s.hype / 100;
      // 情緒條（上方）
      const W = 360, x0 = 640 - W / 2, y0 = 292;
      ctx.fillStyle = "rgba(0,0,0,.55)"; ctx.fillRect(x0 - 6, y0 - 4, W + 12, 30);
      ctx.fillStyle = "#3a3440"; ctx.fillRect(x0, y0 + 10, W, 10);
      const gg = ctx.createLinearGradient(x0, 0, x0 + W, 0); gg.addColorStop(0, "#8a6ac8"); gg.addColorStop(1, "#ffd84a");
      ctx.fillStyle = gg; ctx.fillRect(x0, y0 + 10, W * k, 10);
      h.label(`觀眾情緒 ${Math.round(s.hype)}${s.hype >= 60 ? "（看得入迷）" : s.hype >= 30 ? "（看得出神）" : ""}`, 640, y0 + 4, "#f4e6c0", 12);
      // 飄出來的字（情緒、噓聲）
      for (let i = s.fx.length - 1; i >= 0; i--) { const f = s.fx[i], q = (now - f.t) / 1400; if (q >= 1) { s.fx.splice(i, 1); continue; } ctx.globalAlpha = 1 - q; h.label(f.text, 640 + 250, 300 - q * 30, f.col, 16); ctx.globalAlpha = 1; }
      // 觀眾頭上的音符（入迷）或噓（看膩）
      const boo = now - s.boo < 1600;
      for (const e of b.enemies()) if (e.alive && e.kind === "amFan") {
        const p = h.pos(e);
        if (boo) h.label("噓", p.x + 14, p.y - 34, "#9a9aaa", 13);
        else if (s.hype >= 30) h.label("♪", p.x + Math.sin(now / 300 + e.x) * 6, p.y - 34 - (now / 40 + e.x) % 14, "#ffd84a", 14);
      }
    },
  };

  // ===== 瑟拉（被綁在柱子上的方塊；生命越少越被往下拉） =====
  R.WardArt = R.WardArt || {};
  R.WardArt.sera = (ctx, u, p, now, h) => {
    const k = u.hp / u.maxHp, sh = k < 0.5 ? Math.sin(now / 40) * (1 - k) * 4 : 0, r = u.r || 30;
    ctx.fillStyle = "#4a3a2a"; ctx.fillRect(p.x - 6, p.y - r * 2.4, 12, r * 3.4);
    ctx.fillStyle = "#fff4f6"; ctx.strokeStyle = "#a83a5a"; ctx.lineWidth = 4;
    h.roundRect(p.x - r + sh, p.y - r, r * 2, r * 2, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#a83a5a"; ctx.font = `900 ${Math.round(r * 0.9)}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("瑟", p.x + sh, p.y + 2);
    ctx.strokeStyle = "#c8b890"; ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(p.x - r - 4 + sh, p.y - r * 0.5 + i * r * 0.5); ctx.lineTo(p.x + r + 4 + sh, p.y - r * 0.4 + i * r * 0.5); ctx.stroke(); }
    // 生命：一條細細的線
    ctx.fillStyle = "rgba(0,0,0,.4)"; ctx.fillRect(p.x - 40, p.y + r + 10, 80, 6); ctx.fillStyle = k > 0.4 ? "#c8a8ff" : "#e8142a"; ctx.fillRect(p.x - 40, p.y + r + 10, 80 * k, 6);
    h.label("瑟拉", p.x, p.y + r + 30, "#f4c0d0", 12);
  };

  // ===== 台下的觀眾：深色方塊、背對著（看不到臉）；靠近舞台時抬起頭 =====
  R.EnemyArt = R.EnemyArt || {};
  R.EnemyArt.amFan = (ctx, u, p, now) => {
    const r = u.r, bob = Math.sin(now / 260 + u.x) * 2, y = p.y + bob;
    ctx.globalAlpha = u.alive === false ? 0.3 : 1;
    ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(p.x + 3, p.y + r + 4, r, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#24222a"; ctx.strokeStyle = "#4a4652"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(p.x - r, y - r, r * 2, r * 2, 6); ctx.fill(); ctx.stroke();
    // 伸出來的手
    ctx.strokeStyle = "#3a3842"; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(p.x + s * r * 0.6, y - r * 0.8); ctx.lineTo(p.x + s * r * 0.8 + Math.sin(now / 150 + s) * 3, y - r * 1.5); ctx.stroke(); }
    ctx.fillStyle = "#14121a"; ctx.fillRect(p.x - r * 0.5, y - r * 0.7, r, r * 0.25);       // 看不到臉
    ctx.globalAlpha = 1;
  };

  // ===== 失敗的動畫（使用者 11/26）=====
  //   畫面一片黑 → 聚光燈打在劇烈抖動掙扎的瑟拉身上 → 幾聲史萊姆的聲音 → 全黑 → 血肉的聲音 → 重來
  R.AmFailCut = (play, done) => {
    const soft = harmony();
    const cv = document.createElement("canvas"); cv.width = 1280; cv.height = 720;
    cv.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:9999;background:#000";
    document.body.appendChild(cv);
    const g = cv.getContext("2d"), t0 = performance.now();
    const SLIME = [[0.5, "sounds/slime-ram.mp3"], [1.1, "sounds/slime-slam.mp3"], [1.6, "sounds/slime-move.mp3"], [2.0, "sounds/slime-ram.mp3"], [2.3, "sounds/slime-slam.mp3"]];
    const fired = new Set();
    const END = soft ? 4.2 : 5.4;
    function frame(now) {
      const t = (now - t0) / 1000;
      g.fillStyle = "#000"; g.fillRect(0, 0, 1280, 720);
      for (const [i, [at, src]] of SLIME.entries()) if (t >= at && !fired.has(i)) { fired.add(i); play(src); }
      if (t >= 0.25 && t < 2.6) {
        // 聚光燈
        const a = Math.min(1, (t - 0.25) * 3) * (t > 2.45 ? Math.max(0, (2.6 - t) / 0.15) : 1);
        const flick = Math.random() < 0.06 ? 0.4 : 1;
        g.globalAlpha = a * flick;
        const gr = g.createRadialGradient(640, 420, 20, 640, 420, 240); gr.addColorStop(0, "rgba(255,248,230,.55)"); gr.addColorStop(1, "rgba(255,248,230,0)");
        g.fillStyle = gr; g.fillRect(0, 0, 1280, 720);
        g.fillStyle = "rgba(255,248,230,.08)"; g.beginPath(); g.moveTo(600, 0); g.lineTo(680, 0); g.lineTo(820, 560); g.lineTo(460, 560); g.closePath(); g.fill();
        // 劇烈抖動掙扎的瑟拉（柱子、繩子、方塊）
        const k = Math.min(1, (t - 0.25) / 2), amp = 6 + 22 * k, sx = (Math.random() - 0.5) * amp, sy = (Math.random() - 0.5) * amp * 0.6, rot = (Math.random() - 0.5) * 0.25 * (0.4 + k);
        g.fillStyle = "#4a3a2a"; g.fillRect(634, 260, 12, 320);
        g.save(); g.translate(640 + sx, 420 + sy); g.rotate(rot);
        g.fillStyle = "#fff4f6"; g.strokeStyle = "#a83a5a"; g.lineWidth = 6; g.beginPath(); g.roundRect(-60, -60, 120, 120, 14); g.fill(); g.stroke();
        g.fillStyle = "#a83a5a"; g.font = "900 64px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("瑟", 0, 4);
        g.restore();
        g.strokeStyle = "#c8b890"; g.lineWidth = 5; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(560, 380 + i * 32 + sy * 0.5); g.lineTo(720, 392 + i * 32 - sy * 0.5); g.stroke(); }
        // 從黑暗裡伸過來的手（越來越近）
        g.strokeStyle = "#0e0c12"; g.lineWidth = 16; g.lineCap = "round";
        for (let i = 0; i < 8; i++) { const a2 = (i / 8) * Math.PI * 2, R0 = 420 - 230 * k + Math.sin(now / 90 + i) * 10; g.beginPath(); g.moveTo(640 + Math.cos(a2) * 700, 420 + Math.sin(a2) * 500); g.lineTo(640 + Math.cos(a2) * R0, 420 + Math.sin(a2) * R0 * 0.7); g.stroke(); }
        g.globalAlpha = 1;
      }
      if (!soft && t >= 3.0 && !fired.has("flesh")) { fired.add("flesh"); play("sounds/youyan-flesh.mp3"); }
      if (t >= (soft ? 2.9 : 4.2)) { g.globalAlpha = Math.min(1, (t - (soft ? 2.9 : 4.2)) * 2); g.fillStyle = "#8a8090"; g.font = "700 22px sans-serif"; g.textAlign = "center"; g.fillText(soft ? "燈暗了。" : "……燈又亮了。一切重來。", 640, 360); g.globalAlpha = 1; }
      if (t < END) requestAnimationFrame(frame); else { cv.remove(); done(); }
    }
    requestAnimationFrame(frame);
  };
})();
