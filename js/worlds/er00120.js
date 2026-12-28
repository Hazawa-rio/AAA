/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/er00120.js": "20261228080856" });
// 玩法：#ER00120 煎熬長廊（過渡時空・險地；使用者 12/4）
//   手術室的門：走到門前就打開（有的後面只是房間，有的又是一條筆直的長廊）
//   停電的長廊：一走進去燈就滅了，只看得到身邊一小圈；「後悔也沒用」出現——
//     一條停跳的心電圖（平線、一個尖峰、一個深谷，再拉成一直線），從長廊的一頭慢慢延長箭頭到另一頭，
//     箭頭經過長廊上的人＝受到最大生命 30% 的傷害（先扣葡萄糖針的暫時生命）；走到底之後停一下、換方向再來
//   葡萄糖針（手術室裡）：有限的額外暫時生命——每支 +最大生命 15%，最多疊到 30%；被扣掉就沒了，離開這個時空也就沒了
//   最深的長廊盡頭是電梯：按鈕寫著時空代號（js/transit.js 的出口：固定出口開一半＋一個沒有標示的隨機按鈕）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const ECG = { speed: 85, dmg: 0.3, wait: 2.2, hitR: 36 };
  const GLU = { per: 0.15, cap: 0.3 };
  R.WorldHooks.ER00120 = (api) => {
    const { MAP, run, me, toast, save, sfx } = api, ctx = api.ctx;
    const E = run.er, now = () => performance.now();
    E.opened = E.opened || []; E.taken = E.taken || []; E.read = E.read || []; E.temp = E.temp || 0;
    const ecg = {};                 // 長廊編號 → { dir, head, wait, on }
    let lastLane = -1, flash = 0, elevOpen = false;
    const isOpen = (d) => E.opened.includes(d.id);
    const laneAt = (x, y) => MAP.lanes.find((l) => x >= l.x && x <= l.x + l.w && y >= l.y && y <= l.y + l.h);
    const hitRect = (r, x, y, h) => x + h > r.x && x - h < r.x + r.w && y + h > r.y && y - h < r.y + r.h;
    const hurt = (frac, why) => {
      let dmg = Math.max(1, Math.round(api.maxHp() * frac));
      const soak = Math.min(E.temp, dmg); E.temp -= soak; dmg -= soak;
      if (dmg > 0) run.hp = Math.max(1, run.hp - dmg);
      api.fx.push({ k: "num", x: me.x, y: me.y - 40, text: soak ? `-${dmg}（葡萄糖 -${soak}）` : `-${dmg}`, color: "#e53935", t: now(), dur: 1200 });
      flash = now(); toast(why); api.renderHud(); save();
    };
    function startEcg(i, fromX) {
      const L = MAP.lanes[i];
      ecg[i] = { dir: fromX > L.x + L.w / 2 ? -1 : 1, head: 0, wait: 0, on: true, born: now() };    // 從離玩家比較遠的那一頭開始
      toast("燈全滅了。走廊深處傳來一聲長長的「嗶——」");
      sfx("sounds/boss-laser.mp3");
    }
    // 心電圖的形狀：沿著長廊的距離 s → 上下偏移
    const wave = (s) => (s < 50 ? 0 : s < 80 ? -((s - 50) / 30) * 58 : s < 130 ? -58 + ((s - 80) / 50) * 124 : s < 150 ? 66 - ((s - 130) / 20) * 66 : 0);
    const trace = (i, s) => { const L = MAP.lanes[i], e = ecg[i], x0 = e.dir > 0 ? L.x + 20 : L.x + L.w - 20; return { x: x0 + e.dir * s, y: L.y + L.h / 2 + wave(s) }; };
    // 電梯（使用者 12/6：沉浸感強的介面）：走進電梯，整個畫面變成電梯裡面——
    //   門開著、日光燈閃、牆上的小螢幕是一條心電圖、門上面的樓層顯示壞了；右邊的按鈕面板寫的不是樓層而是時空代號
    //   亮著的按鈕＝開著的出口（沒有標示的那顆＝隨機出口），其他是不亮的按鈕。按下去：門關上、電梯晃、樓層亂跳、「叮」——到了
    function openElevator() {
      if (elevOpen || document.getElementById("erLift")) return; elevOpen = true; api.setBusy(true);
      const outs = api.trip.tx?.exits || [], rnd = (n) => Math.floor(Math.random() * n);
      const dead = Array.from({ length: Math.max(3, 9 - outs.length) }, () => ({ dead: true, code: "#" + ["ER", "HP", "MJ", "OR", "IC", "XX"][rnd(6)] + String(rnd(99999)).padStart(5, "0") }));
      const btns = [...outs.map((e) => ({ e })), ...dead].sort(() => Math.random() - 0.5);
      const el = document.createElement("div"); el.id = "erLift";
      el.innerHTML = `<style>
        #erLift{position:fixed;inset:0;z-index:9000;background:#05080a;display:flex;align-items:center;justify-content:center;font-family:'Noto Sans TC',sans-serif;animation:erIn .5s ease}
        @keyframes erIn{from{opacity:0}to{opacity:1}}
        #erLift .cab{position:relative;width:min(900px,96vw);aspect-ratio:900/560;background:linear-gradient(90deg,#6f7a78,#a9b4b2 18%,#8c9694 50%,#a9b4b2 82%,#6f7a78);border-radius:6px;box-shadow:inset 0 0 120px rgba(0,0,0,.65);overflow:hidden}
        #erLift .light{position:absolute;left:20%;right:20%;top:0;height:5%;background:#eef8f4;box-shadow:0 0 60px 20px rgba(220,255,240,.5);animation:erFl 4s infinite}
        @keyframes erFl{0%,100%{opacity:1}41%{opacity:1}42%{opacity:.2}43%{opacity:1}44%{opacity:.4}45%{opacity:1}}
        #erLift .door{position:absolute;left:8%;top:14%;width:54%;height:82%;background:#0e1614;overflow:hidden;border:6px solid #4a5452}
        #erLift .hall{position:absolute;inset:0;background:linear-gradient(#1a2422,#0a1010);}
        #erLift .hall::after{content:"";position:absolute;left:30%;right:30%;top:20%;bottom:0;background:linear-gradient(#2a3a36,#121a18);clip-path:polygon(35% 0,65% 0,100% 100%,0 100%)}
        #erLift .lf,#erLift .rt{position:absolute;top:0;bottom:0;width:50%;background:linear-gradient(90deg,#9aa4a2,#c4cecc,#9aa4a2);transition:transform 1.1s ease-in-out}
        #erLift .lf{left:0;transform:translateX(-100%)} #erLift .rt{right:0;transform:translateX(100%)}
        #erLift.closing .lf,#erLift.closing .rt{transform:none}
        #erLift .disp{position:absolute;left:24%;top:3.5%;width:22%;height:7%;background:#120404;border:3px solid #3a3a3a;color:#ff3a2a;font:900 clamp(14px,2.6vw,26px) monospace;display:flex;align-items:center;justify-content:center;letter-spacing:.2em;text-shadow:0 0 8px #ff2a1a}
        #erLift .ecg{position:absolute;left:66%;top:14%;width:28%;height:16%;background:#031008;border:4px solid #2a3432}
        #erLift .pan{position:absolute;left:66%;top:33%;width:28%;height:58%;background:linear-gradient(#c8d0ce,#98a29f);border:4px solid #5a6462;border-radius:6px;padding:3%;display:grid;grid-template-columns:repeat(3,1fr);gap:4%;align-content:start;box-sizing:border-box}
        #erLift .b{aspect-ratio:1;border-radius:50%;border:3px solid #5a6260;background:radial-gradient(#d8dcda,#8a9290);font:700 clamp(7px,1vw,10px) monospace;color:#3a3a3a;display:flex;align-items:center;justify-content:center;text-align:center;cursor:default;padding:0;line-height:1.05;word-break:break-all}
        #erLift .b.on{cursor:pointer;background:radial-gradient(#eafff2,#9ad8b0);box-shadow:0 0 12px #50dc8c;color:#0a3a1a}
        #erLift .b.on:hover{box-shadow:0 0 20px #50dc8c}
        #erLift .b.press{background:radial-gradient(#fff4d0,#f4a030);box-shadow:0 0 22px #f4a030;color:#3a1a00}
        #erLift .row{grid-column:1/-1;display:flex;gap:10%;justify-content:center;margin-top:2%}
        #erLift .row button{width:22%;aspect-ratio:1;border-radius:50%;border:3px solid #5a6260;background:radial-gradient(#e8ecea,#a0a8a6);font:900 clamp(9px,1.3vw,13px) sans-serif;cursor:pointer}
        #erLift .row .bell{background:radial-gradient(#ff8a7a,#c8302a);color:#fff}
        #erLift .say{position:absolute;left:8%;bottom:2%;width:54%;color:#cfe8e0;font-size:clamp(11px,1.4vw,14px);text-shadow:0 1px 3px #000;text-align:center;min-height:1.4em}
        #erLift .note{position:absolute;left:66%;top:29%;width:28%;color:#2a3432;font-size:clamp(8px,1vw,11px);text-align:center}
        #erLift.shake .cab{animation:erSh .12s infinite}
        @keyframes erSh{0%{transform:translate(0,0)}25%{transform:translate(2px,-1px)}50%{transform:translate(-1px,2px)}75%{transform:translate(-2px,-1px)}}
      </style>
      <div class="cab"><div class="light"></div><div class="disp" data-d>B?</div>
        <div class="door"><div class="hall"></div><div class="lf"></div><div class="rt"></div></div>
        <canvas class="ecg" width="260" height="90"></canvas>
        <div class="pan">${btns.map((b, i) => b.e ? `<button type="button" class="b on" data-i="${i}">${b.e.random ? "" : api.esc("#" + b.e.to)}</button>` : `<div class="b">${b.code}</div>`).join("")}
          <div class="row"><button type="button" data-open title="開門走出去">◀│▶</button><button type="button" class="bell" data-bell title="緊急呼叫">鈴</button></div></div>
        <div class="say" data-say>電梯的燈是白的、很亮。按鈕上寫的不是樓層，而是時空的代號。</div>
        <div class="note">做完的委託會在出去的時候結算</div></div>`;
      document.body.appendChild(el);
      const cv = el.querySelector(".ecg"), g = cv.getContext("2d"), say = el.querySelector("[data-say]"), disp = el.querySelector("[data-d]");
      let alive = true, going = false, x = 0;
      const pts = [];
      const tick = () => {
        if (!alive) return;
        x = (x + 2) % 260; const k = x % 130, y = 45 + (k > 60 && k < 66 ? -30 : k >= 66 && k < 72 ? 28 : 0) * (going ? 1 : 0.35);
        pts.push([x, y]); if (pts.length > 240) pts.shift();
        g.fillStyle = "rgba(3,16,8,.25)"; g.fillRect(0, 0, 260, 90); g.strokeStyle = "#50dc8c"; g.lineWidth = 2; g.beginPath();
        pts.forEach(([px, py], i) => (i && Math.abs(px - pts[i - 1][0]) < 10 ? g.lineTo(px, py) : g.moveTo(px, py))); g.stroke();
        if (!going && Math.random() < 0.02) disp.textContent = ["B?", "B∞", "—", "B1?", "??"][rnd(5)];
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      const close = () => { alive = false; el.remove(); api.setBusy(false); setTimeout(() => { elevOpen = false; }, 2500); me.x -= 90; me.target = null; };
      el.querySelector("[data-open]").onclick = () => { if (!going) close(); };
      const LINES = ["（喇叭裡傳來沙沙聲）……請問您要去哪一層？", "（喇叭）……後悔也沒用。", "（喇叭）手術很成功。請不要再按了。", "（喇叭裡只有心電圖的聲音：嗶——）"];
      el.querySelector("[data-bell]").onclick = () => { if (going) return; sfx("sounds/passion-bell.mp3"); say.textContent = LINES[rnd(LINES.length)]; };
      el.querySelectorAll(".b.on").forEach((b) => (b.onclick = () => {
        if (going) return; going = true; const e = btns[+b.dataset.i].e;
        b.classList.add("press"); sfx("sounds/robot-move.mp3"); say.textContent = "門慢慢關上了。";
        setTimeout(() => el.classList.add("closing"), 250);
        setTimeout(() => { el.classList.add("shake"); say.textContent = "電梯在動。往上，還是往下——分不出來。"; }, 1400);
        let n = 0; const roll = setInterval(() => { disp.textContent = n++ % 3 === 2 ? "▲▼" : String(rnd(99)).padStart(2, "0"); }, 140);
        setTimeout(() => { clearInterval(roll); el.classList.remove("shake"); disp.textContent = e.random ? "??" : e.to.slice(0, 2); sfx("sounds/guan-chime.mp3"); say.textContent = "叮——"; }, 3600);
        setTimeout(() => { alive = false; R.Transit.go(api.trip, api.run, e.to); }, 4300);
      }));
    }
    return {
      exitGate() { return false; },          // 出口都在電梯的按鈕上（不畫在地上）
      blocked(x, y, h) { for (const d of MAP.doors) if (!isOpen(d) && hitRect(d, x, y, h)) return true; return false; },
      update(dt) {
        const t = now();
        // 開門：走到門前
        for (const d of MAP.doors) {
          if (isOpen(d)) continue;
          const nx = Math.max(d.x, Math.min(me.x, d.x + d.w)), ny = Math.max(d.y, Math.min(me.y, d.y + d.h));
          if (Math.hypot(nx - me.x, ny - me.y) < me.half + 14) {
            E.opened.push(d.id); api.resetPaths(); save();
            sfx("sounds/robot-move.mp3");
            toast(d.kind === "pass" ? "手術室的門後面……又是一條筆直的長廊" : "手術室的門開了");
          }
        }
        // 房間裡的東西
        for (const r of MAP.rooms) {
          if (!isOpen(MAP.doors.find((d) => d.id === r.id))) continue;
          const cx = r.cx, cy = r.y + r.h / 2, d = Math.hypot(me.x - cx, me.y - cy), dg = Math.hypot(me.x - (cx + 70), me.y - cy);      // 葡萄糖針放在手術台旁邊的推車上
          if (r.item === "glucose" && !E.taken.includes(r.id) && dg < 44) {
            E.taken.push(r.id);
            const cap = Math.round(api.maxHp() * GLU.cap), add = Math.min(cap - E.temp, Math.round(api.maxHp() * GLU.per));
            if (add > 0) { E.temp += add; toast(`打了一支葡萄糖針：暫時生命 +${add}（被扣掉就沒了）`); api.fx.push({ k: "num", x: me.x, y: me.y - 40, text: `+${add}`, color: "#3ab0e0", t, dur: 1000 }); }
            else toast("暫時生命已經滿了——針筒裡的葡萄糖滴在地上");
            api.renderHud(); save();
          }
          if (r.item === "note" && !E.read.includes(r.id) && d < 46) { E.read.push(r.id); toast(r.note); save(); }
        }
        // 停電的長廊
        const L = laneAt(me.x, me.y), li = L ? L.i : -1;
        if (li !== lastLane && li >= 0 && MAP.dark.includes(li) && !ecg[li]) startEcg(li, me.x);
        lastLane = li;
        for (const [k, e] of Object.entries(ecg)) {
          const i = +k, Ln = MAP.lanes[i], len = Ln.w - 40;
          if (e.wait > 0) { e.wait -= dt; if (e.wait <= 0) { e.head = 0; e.dir *= -1; } continue; }
          const prev = e.head; e.head = Math.min(len, e.head + ECG.speed * dt);
          if (e.head >= len) e.wait = ECG.wait;
          // 箭頭經過玩家
          if (li === i) {
            const s = (me.x - (e.dir > 0 ? Ln.x + 20 : Ln.x + Ln.w - 20)) * e.dir;
            if (s >= prev - ECG.hitR && s <= e.head + 4 && Math.abs(me.y - trace(i, Math.max(0, s)).y) < ECG.hitR + me.half && (!e.hitAt || t - e.hitAt > 1500)) { e.hitAt = t; hurt(ECG.dmg, "「後悔也沒用」——心電圖的箭頭穿過了你"); }
          }
        }
        // 使用者 12/27：有難度的分支時空——走到最深那條長廊盡頭的電梯＝正規化（電梯的按鈕才會亮）
        { const tx = (api.trip.tx = api.trip.tx || {}), atE = Math.hypot(me.x - MAP.elevator.x, me.y - MAP.elevator.y) < 90, p = atE ? 1 : Math.max(tx.np || 0, Math.min(0.9, (me.y - 150) / Math.max(1, MAP.elevator.y - 150) * 0.9));
          if (p !== tx.np) { tx.np = p; tx.nt = p >= 1 ? "走到電梯了" : "走到最深那條長廊盡頭的電梯"; save(); } }
        if (Math.hypot(me.x - MAP.elevator.x, me.y - MAP.elevator.y) < 60 && !api.isBusy()) openElevator();
      },
      drawFloor(t, x0, y0) {
        const c = ctx();
        c.fillStyle = "#1a2422"; c.fillRect(x0, y0, 2000, 1400);
        // 手術室（房間、通道）
        for (const r of [...MAP.rooms, ...MAP.passages]) {
          const open = isOpen(MAP.doors.find((d) => d.id === r.id));
          c.fillStyle = open ? "#d8e4de" : "#2a3633"; c.fillRect(r.x, r.y, r.w, r.h);
          if (!open) continue;
          c.strokeStyle = "rgba(60,90,80,.25)"; c.lineWidth = 1; for (let gx = r.x; gx < r.x + r.w; gx += 30) { c.beginPath(); c.moveTo(gx, r.y); c.lineTo(gx, r.y + r.h); c.stroke(); }
          if (r.item === "table" || r.item === "glucose" || r.item === "note") {      // 手術台、無影燈
            c.fillStyle = "#8aa8a0"; c.fillRect(r.cx - 50, r.y + r.h / 2 - 16, 100, 32);
            c.fillStyle = "rgba(255,255,230,.35)"; c.beginPath(); c.arc(r.cx, r.y + r.h / 2, 60, 0, Math.PI * 2); c.fill();
          }
          if (r.item === "glucose" && !E.taken.includes(r.id)) {      // 葡萄糖針（推車上）
            const bx = r.cx + 70, by = r.y + r.h / 2;
            c.fillStyle = "#c8d0d8"; c.fillRect(bx - 18, by - 12, 36, 24);
            c.save(); c.translate(bx, by - 4); c.rotate(-0.4 + Math.sin(t / 400) * 0.05);
            c.fillStyle = "#e8f6ff"; c.fillRect(-14, -4, 24, 8); c.fillStyle = "#3ab0e0"; c.fillRect(-12, -3, 14, 6); c.fillStyle = "#555"; c.fillRect(10, -1, 10, 2); c.fillRect(-18, -5, 4, 10);
            c.restore();
            c.fillStyle = `rgba(58,176,224,${0.25 + 0.2 * Math.sin(t / 250)})`; c.beginPath(); c.arc(bx, by, 26, 0, Math.PI * 2); c.fill();
          }
          if (r.item === "note" && !E.read.includes(r.id)) { c.fillStyle = "#f4f0e0"; c.save(); c.translate(r.cx - 70, r.y + r.h / 2 + 30); c.rotate(0.2); c.fillRect(-12, -9, 24, 18); c.fillStyle = "#888"; for (let k = -5; k <= 5; k += 4) c.fillRect(-9, k, 18, 1.5); c.restore(); }
        }
        // 長廊：淺綠灰的地磚、兩側的扶手、天花板的燈（停電的長廊沒有燈）
        for (const L of MAP.lanes) {
          c.fillStyle = "#cfdcd6"; c.fillRect(L.x, L.y, L.w, L.h);
          c.strokeStyle = "rgba(70,100,90,.22)"; c.lineWidth = 1;
          for (let gx = L.x; gx < L.x + L.w; gx += 50) { c.beginPath(); c.moveTo(gx, L.y); c.lineTo(gx, L.y + L.h); c.stroke(); }
          c.beginPath(); c.moveTo(L.x, L.y + L.h / 2); c.lineTo(L.x + L.w, L.y + L.h / 2); c.stroke();
          c.fillStyle = "#7a9a90"; c.fillRect(L.x, L.y + 6, L.w, 4); c.fillRect(L.x, L.y + L.h - 10, L.w, 4);       // 扶手
          if (!MAP.dark.includes(L.i)) for (let gx = L.x + 120; gx < L.x + L.w; gx += 300) { c.fillStyle = "rgba(255,255,240,.28)"; c.beginPath(); c.ellipse(gx, L.y + L.h / 2, 70, 40, 0, 0, Math.PI * 2); c.fill(); }
          c.fillStyle = "#3a4a46"; c.font = "900 16px 'Noto Sans TC', sans-serif"; c.textAlign = "left"; c.fillText(`長廊 ${L.i + 1}`, L.x + 14, L.y + 30);
        }
        // 門：雙開的手術室門，門上一盞「手術中」的紅燈；打開＝門板推到兩邊
        for (const d of MAP.doors) {
          const open = isOpen(d), w = d.kind === "pass" ? 100 : 84;
          const ends = d.kind === "pass" ? [d.y + 6, d.y + d.h - 18] : [d.y + 8];
          for (const yy of ends) {
            if (!open) { c.fillStyle = "#6a8a84"; c.fillRect(d.cx - w / 2, yy, w / 2 - 2, 14); c.fillRect(d.cx + 2, yy, w / 2 - 2, 14); c.fillStyle = "#2a3a36"; c.fillRect(d.cx - 1, yy, 2, 14); }
            else { c.fillStyle = "#6a8a84"; c.fillRect(d.cx - w / 2 - 14, yy, 12, 14); c.fillRect(d.cx + w / 2 + 2, yy, 12, 14); }
            c.fillStyle = open ? "#4a5a56" : `rgba(232,40,40,${0.7 + 0.3 * Math.sin(t / 300 + d.cx)})`; c.fillRect(d.cx - 16, yy - 9, 32, 7);
          }
        }
        // 電梯
        const el = MAP.elevator;
        c.fillStyle = "#9aa8b0"; c.fillRect(el.x - 40, el.y - 60, 80, 120); c.fillStyle = "#e8f0f4"; c.fillRect(el.x - 34, el.y - 54, 33, 108); c.fillRect(el.x + 1, el.y - 54, 33, 108);
        c.fillStyle = `rgba(80,220,140,${0.6 + 0.4 * Math.sin(t / 300)})`; c.beginPath(); c.arc(el.x + 50, el.y, 6, 0, Math.PI * 2); c.fill();
        c.fillStyle = "#2a3a36"; c.font = "900 14px 'Noto Sans TC', sans-serif"; c.textAlign = "center"; c.fillText("電梯", el.x, el.y - 70);
      },
      drawTop(t) {
        const c = ctx(), L = laneAt(me.x, me.y), dark = L && MAP.dark.includes(L.i);
        // 停電：只看得到身邊一小圈
        if (dark) {
          const m = c.getTransform(), p = m.transformPoint(new DOMPoint(me.x, me.y)), sc = Math.hypot(m.a, m.b);
          c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
          const g = c.createRadialGradient(p.x, p.y, 40 * sc, p.x, p.y, 170 * sc); g.addColorStop(0, "rgba(2,4,4,0)"); g.addColorStop(1, "rgba(2,4,4,.96)");
          c.fillStyle = g; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore();
        }
        // 後悔也沒用：發著綠光的心電圖，平線—尖峰—深谷—一直線，最前面是箭頭
        for (const [k, e] of Object.entries(ecg)) {
          const i = +k; if (e.head <= 0) continue;
          const fade = e.wait > 0 ? Math.max(0, e.wait / ECG.wait) : 1;
          c.save(); c.globalAlpha = fade; c.lineJoin = "round"; c.lineCap = "round";
          for (const [col, w] of [["rgba(255,40,50,.25)", 18], ["#ff2a3a", 6], ["#ffd0d4", 2]]) {
            c.strokeStyle = col; c.lineWidth = w; c.beginPath();
            for (let s = 0; s <= e.head; s += Math.min(6, Math.max(2, e.head - s))) { const q = trace(i, s); if (s === 0) c.moveTo(q.x, q.y); else c.lineTo(q.x, q.y); }
            const hq = trace(i, e.head); c.lineTo(hq.x, hq.y); c.stroke();
          }
          const hq = trace(i, e.head);
          c.fillStyle = "#ff2a3a"; c.beginPath(); c.moveTo(hq.x + e.dir * 26, hq.y); c.lineTo(hq.x - e.dir * 4, hq.y - 15); c.lineTo(hq.x - e.dir * 4, hq.y + 15); c.closePath(); c.fill();     // 箭頭
          c.fillStyle = "rgba(255,80,90,.9)"; c.font = "900 13px 'Noto Sans TC', sans-serif"; c.textAlign = "center";
          if (t - e.born < 4000) c.fillText("後悔也沒用", trace(i, 90).x, MAP.lanes[i].y + 22);
          c.restore();
        }
        // 被打到：畫面閃紅
        if (flash && t - flash < 300) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(220,20,30,${0.35 * (1 - (t - flash) / 300)})`; c.fillRect(0, 0, c.canvas.width, c.canvas.height); c.restore(); }
        // 葡萄糖的暫時生命：頭上一條藍色的條
        if (E.temp > 0) {
          const w = 46, k = E.temp / Math.max(1, Math.round(api.maxHp() * GLU.cap));
          c.fillStyle = "rgba(0,0,0,.5)"; c.fillRect(me.x - w / 2, me.y - me.half - 40, w, 6); c.fillStyle = "#3ab0e0"; c.fillRect(me.x - w / 2, me.y - me.half - 40, w * k, 6);
          c.fillStyle = "#3ab0e0"; c.font = "700 11px 'Noto Sans TC', sans-serif"; c.textAlign = "center"; c.fillText(`葡萄糖 +${E.temp}`, me.x, me.y - me.half - 44);
        }
      },
      mini(dot, t, H) {
        for (const d of MAP.doors) if (isOpen(d)) H.rect(d.x, d.y, d.w, d.h, "#cfd4dc");
        for (const r of MAP.rooms) if (isOpen(MAP.doors.find((d) => d.id === r.id))) H.rect(r.x, r.y, r.w, r.h, "#cfd4dc");
        for (const i of Object.keys(ecg)) { const Ln = MAP.lanes[i]; H.rect(Ln.x, Ln.y + Ln.h / 2 - 2, Ln.w, 4, "rgba(255,40,50,.7)"); }
        dot(MAP.elevator.x, MAP.elevator.y, 4, "#50dc8c");
      },
    };
  };
})();
