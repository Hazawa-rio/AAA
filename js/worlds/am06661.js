/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/am06661.js": "20261226163304" });
// #AM06661 憎恨量身訂製（S 級）的玩法：共同地獄＝夜晚的郊區（11/26 試做場景）
//   隨機出生點、沒有傳送門；理智值（js/am06661-rules.js）；視野只有身邊一圈（黑幕），遠處只看得到零星的光；
//   罐頭在紡紗機旁邊咬開＝干預演算 →（之後：進入戰鬥、打碎包著傳送門的線團）→ 逃出去；
//   四個被困的人（求救之後做）；紡紗機的低語（精神折磨）；彌華姬只會被叫本名、被拒絕對話。
//   量身訂製的地獄（伊爾舒、觀知命、霍夫曼、悠魘、魅影、彌華姬）之後一個一個加。
//   試看：world.html?preview=AM06661（js/am06661-rules.js；沒有進行中的冒險時才能用）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  R.WorldHooks.AM06661 = function (api) {
    const { MAP, trip, run, me, CH, BAG, toast, text, save, dist, esc, openPanel, closePanel } = api;
    const K = R.BKit(api), ctx = api.ctx(), AM = R.AmRules, S = AM.state(run);
    const QID = "AM06661-01", Q = K.q("AM06661");
    Q.broken = Q.broken || {}; Q.freed = Q.freed || {}; Q.seen = Q.seen || {};
    const NAME = AM.callName(CH), isMiya = CH.id === "miyahime";
    const VICTIMS = ["kori", "duo", "sera", "wins"];
    const rnd = (a, b) => a + Math.random() * (b - a);
    // 已經解脫的人不在地圖上
    for (let i = MAP.npcs.length - 1; i >= 0; i--) if (Q.freed[MAP.npcs[i].id]) MAP.npcs.splice(i, 1);

    // ===== 紡紗機的聲音（NPC 台詞，可以改） =====
    const WHISPER = [
      "我量過你了。{n}。尺寸剛剛好。", "你以為你是走進來的？是我把你紡進來的。", "再撐久一點。你撐得越久，我能剪的地方就越多。",
      "門？這裡從來沒有門。", "我不需要你的痛苦。我只是需要你知道，我有多恨你。", "{n}，你又倒下了嗎？沒關係。我會把你修好。每一次都會。",
      "你聽見紡錘的聲音了嗎？那是我在想你。",
    ];
    const say = (s) => s.replace(/\{n\}/g, NAME);

    // ===== 量身訂製的地獄（js/worlds/am06661-hells.js）：六位適格者一進來就出生在自己的地獄（目前只有場景）=====
    const HELL = MAP.hellOf || null;
    const HELL_IDS = Object.keys(R.AmHells?.LIST || {});
    if (!HELL && !trip.scene && HELL_IDS.includes(CH.id) && !Q.hellOut && !Q.hellIn) {
      Q.hellIn = true; S.spawned = true; save();
      setTimeout(() => api.changeScene("hell_" + CH.id, R.AmHells.LIST[CH.id].arrive, `……${R.AmHells.LIST[CH.id].name}`), 30);
    }

    // ===== 進入前的警告（從酒館出發時已經看過就不再跳；試看時在這裡跳）=====
    try { if (sessionStorage.getItem("rpg.amWarned")) { Q.warned = true; sessionStorage.removeItem("rpg.amWarned"); } } catch (e) { /* 忽略 */ }
    if (!Q.warned) AM.warn(() => { Q.warned = true; save(); renderSan(); document.getElementById("amHarmBtn")?._lab?.(); }, () => (trip.preview ? AM.endPreview() : (location.href = "tavern.html")));

    // ===== 出生：每次都被丟在隨機的地方（多人會各自被丟到不同地方；目前地圖沒有連線，之後做） =====
    if (HELL && !Q.hellIntro) {
      Q.hellIntro = true; save();
      const L = R.AmHells.LIST[HELL];
      setTimeout(() => openPanel(`量身訂製：${L.name}`, `<p class="wx-p">${esc(L.intro)}</p><p class="wx-p" style="color:#c83a4a">「${esc(say("這一間，是我照著你的尺寸做的，{n}。"))}」</p><p class="tv-note">（試作：這裡目前只有場景。地上的<b>裂縫</b>是暫時的出口，走進去會掉進共同地獄。）</p><div class="tv-row"><button type="button" class="ghost" data-close>……</button></div>`), 400);
    }
    if (!HELL && (!S.spawned || S.respawn || S.fromHell)) {
      const opts = MAP.spawns.filter((p) => !S.lastSpawn || dist(p.x, p.y, S.lastSpawn.x, S.lastSpawn.y) > 50);
      const p = opts[Math.floor(Math.random() * opts.length)];
      me.x = p.x; me.y = p.y; run.pos = { x: p.x, y: p.y };
      const revived = S.spawned && S.respawn, fell = S.fromHell;
      S.spawned = true; S.respawn = false; S.fromHell = false; S.lastSpawn = p; save();
      if (fell) setTimeout(() => openPanel("共同地獄", `<p class="wx-p">你從裂縫掉了下去，摔在一條沒有車的街上。很遠的地方，有個巨大的東西在轉。</p><p class="tv-note">這裡是共同地獄：其他人都在這裡。要出去，得找到罐頭，到紡紗機旁邊咬開它。</p><div class="tv-row"><button type="button" class="ghost" data-close>……</button></div>`), 350);
      else setTimeout(() => revived
        ? openPanel("被修好了", `<p class="wx-p">你睜開眼睛。身上的傷都不見了——縫得很整齊，針腳細得幾乎看不見。</p><p class="wx-p" style="color:#c83a4a">「${esc(say("{n}，你又倒下了嗎？沒關係。我會把你修好。每一次都會。"))}」</p><p class="tv-note">被改造了：理智值上限 −${AM.REVIVE_COST}（${S.san} / ${S.sanMax}）。這裡不准死——但理智歸零，你就會被留下來。</p><div class="tv-row"><button type="button" class="ghost" data-close>……</button></div>`)
        : openPanel("#AM06661 憎恨量身訂製", `<p class="wx-p">沒有傳送門的光。你醒來的時候，已經在這裡了——一條沒有車的街、一盞壞掉的路燈，四周黑得什麼都看不見。很遠的地方，有個巨大的東西在轉，發出紡車的聲音。</p><p class="wx-p" style="color:#c83a4a">「${esc(say("我量過你了。{n}。尺寸剛剛好。"))}」</p><p class="tv-note">這裡沒有門。要出去，得找到<b>罐頭</b>，到<b>紡紗機</b>旁邊咬開它、干預演算。<br>理智值：精神折磨會讓它下降；被改造會讓上限下降。歸零＝被留下來。倒下不會死——會被修好、丟回隨機的地方，但會被改造。</p><div class="tv-row"><button type="button" class="ghost" data-close>……</button></div>`), 350);
    }

    // ===== 理智值（畫面左上角的狀態欄下面） =====
    let bar = document.getElementById("amSan");
    if (!bar) {
      bar = document.createElement("div"); bar.id = "amSan";
      bar.style.cssText = "margin-top:6px;font:700 12px/1.4 sans-serif;color:#6a2a3a";
      bar.innerHTML = `<div class="am-san-t"></div><div style="height:8px;background:rgba(0,0,0,.35);border-radius:4px;overflow:hidden;position:relative"><div class="am-san-max" style="position:absolute;inset:0;background:rgba(120,20,30,.5)"></div><div class="am-san-v" style="position:absolute;left:0;top:0;bottom:0;background:#c8a8ff"></div></div>`;
      const host = document.getElementById("wxHp")?.parentElement?.parentElement || document.body;
      host.appendChild(bar);
    }
    function renderSan() {
      bar.querySelector(".am-san-t").textContent = `理智 ${Math.ceil(S.san)} / ${S.sanMax}${S.bites ? `　咬過的罐頭 ${S.bites}${AM.mouthLost(run) ? "（嘴壞了：大招被鎖住）" : ""}` : ""}`;
      bar.querySelector(".am-san-max").style.left = `${S.sanMax}%`;
      bar.querySelector(".am-san-v").style.width = `${S.san}%`;
    }
    renderSan();
    if (!document.getElementById("amHarmBtn")) {     // 和諧模式的開關
      const b = document.createElement("button"); b.id = "amHarmBtn"; b.type = "button"; b.className = "ghost"; b.style.cssText = "margin:6px 6px 0 0;font-size:12px";
      const lab = () => (b.textContent = `和諧模式：${AM.harmony() ? "開" : "關"}`); lab();
      b.onclick = () => { AM.setHarmony(!AM.harmony()); lab(); }; b._lab = lab; bar.appendChild(b);
    }
    if (trip.preview && !document.getElementById("amPrev")) {     // 試看：結束按鈕
      const b = document.createElement("button"); b.id = "amPrev"; b.type = "button"; b.className = "ghost"; b.textContent = "結束試看（回酒館）";
      b.style.cssText = "margin-top:6px;font-size:12px"; b.onclick = () => AM.endPreview(); bar.appendChild(b);
    }

    // ===== 被留下來 =====
    let leaving = false;
    function checkGone(gone) {
      if (!gone || leaving) return;
      leaving = true; save();
      openPanel("被留下來了", `<p class="wx-p">你想不起來自己為什麼要走了。紡錘的聲音很好聽。你坐下來，不再動了。</p><p class="wx-p" style="color:#c83a4a">「${esc(say("歡迎回家，{n}。"))}」</p><p class="tv-note">理智歸零：你被留在了這裡。這輪冒險結束。</p><div class="tv-row"><button type="button" class="primary" data-act="amLeft">……</button></div>`);
    }
    function torment(n, why) {
      if (leaving) return;
      const gone = AM.torment(run, n); save(); renderSan();
      if (why) toast(`${why}（理智 −${n}）`);
      checkGone(gone);
    }
    function remake(n) { const gone = AM.remake(run, n); save(); renderSan(); checkGone(gone); }

    // ===== 悠魘的地獄：「真正的自己」在街上巡（被看見＝理智 −3；躲進暗處就看不見）=====
    const sim = HELL === "youyan" ? (R.AmHells.sim = { x: MAP.simPath[0].x, y: MAP.simPath[0].y, i: 1, ang: 0, alert: false, cd: 0 }) : null;
    function simUpdate(dt) {
      const p = MAP.simPath[sim.i], dx = p.x - sim.x, dy = p.y - sim.y, d = Math.hypot(dx, dy);
      const sp = sim.alert ? 150 : 90;
      if (d < 8) sim.i = (sim.i + 1) % MAP.simPath.length; else { sim.x += (dx / d) * sp * dt; sim.y += (dy / d) * sp * dt; sim.ang = Math.atan2(dy, dx); }
      if (sim.cd > 0) sim.cd -= dt;
      const hid = MAP.hides.some((h) => me.x > h.x && me.x < h.x + h.w && me.y > h.y && me.y < h.y + h.h);
      const ex = me.x - sim.x, ey = me.y - sim.y, ed = Math.hypot(ex, ey), da = Math.abs(((Math.atan2(ey, ex) - sim.ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      const seen = me.y > 620 && !hid && ed < 280 && da < 0.55;
      sim.alert = seen;
      if (seen && sim.cd <= 0) { sim.cd = 3; torment(3, AM.harmony() ? "她看見你了。" : "「找到妳了。」——和你長得一模一樣的臉，笑著朝你走過來"); }
    }
    // 悠魘、彌華姬的地獄：方塊的字換掉（菜奈／真）
    function drawMe(now) {
      const L = HELL === "youyan" ? { ch: "菜", col: "#6a7a9a" } : HELL === "miyahime" ? { ch: "真", col: "#4a4a52" } : null;
      if (!L) return false;
      const h = me.half;
      ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(me.x, me.y + h + 3, h, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fffaf0"; ctx.strokeStyle = L.col; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.roundRect(me.x - h, me.y - h, h * 2, h * 2, 7); ctx.fill(); ctx.stroke();
      text(L.ch, me.x, me.y + 1, L.col, 16, 900);
      return true;
    }

    // ===== 求救（js/worlds/am06661-sos.js）=====
    const SOS = R.AmSos && !MAP.hellOf ? R.AmSos(api, { K, Q, torment, remake, AM, S, ctx }) : null;

    // ===== 每一格 =====
    let wT = rnd(35, 55), hz = 0, crackT = 0;
    function update(dt) {
      if (leaving || api.isBusy()) return;
      if (HELL === "youyan") simUpdate(dt);
      if (HELL) { const c = MAP.crack; if (dist(me.x, me.y, c.x, c.y) < 46) { Q.hellOut = true; S.fromHell = true; save(); api.changeScene(null, MAP.arrive, "掉進了共同地獄"); return; } }
      else SOS?.update(dt);
      // 紡紗機的低語
      if ((wT -= dt) <= 0) { wT = rnd(50, 80); torment(6, `紡紗機：「${say(WHISPER[Math.floor(Math.random() * WHISPER.length)])}」`); }
      // 紡紗機旁邊：轉動的聲音一直鑽進腦子裡
      if (MAP.machineAt && dist(me.x, me.y, MAP.machineAt.x, MAP.machineAt.y) < 330 && (hz += dt) >= 1.6) { hz = 0; torment(1); }
      // 第一次走進被困的人的地獄：看見他們的樣子
      for (const [k, r] of Object.entries(MAP.rooms || {})) {
        if (!r.name || Q.seen[k] || !r.who) continue;
        if (me.x > r.x && me.x < r.x + r.w && me.y > r.y && me.y < r.y + r.h) { Q.seen[k] = true; torment(5, `走進了「${r.name}」——你看見了他們被困的樣子`); }
      }
      if ((crackT += dt) > 0.5) { crackT = 0; renderSan(); }
    }

    // ===== 罐頭 =====
    const nearMachine = () => !!MAP.machineAt && dist(me.x, me.y, MAP.machineAt.x, MAP.machineAt.y) < 340;
    function useItem(id) {
      if (id !== "amCan") return false;
      if (nearMachine()) { bitePanel(); return "close"; }
      toast("罐頭打不開——這裡沒有開罐器。只能到紡紗機旁邊，直接咬開它");
      return "close";
    }
    function bitePanel() {
      const lock = S.bites + 1 >= AM.MOUTH_LOST;
      openPanel("紡紗機",
        `<p class="wx-p">紡車比房子還高，一圈一圈地轉。紡出來的線往四面八方拉進黑暗裡——拉向公路、拉向帳篷、拉向舞台、拉向那間小房子。旁邊有一團比人還大的線團，線縫裡透出一點光。</p>
         <p class="wx-p">沒有開罐器。只能用牙齒。</p>
         <p class="tv-note">咬開罐頭：理智值上限 −${AM.BITE_COST}（嘴會被罐子割傷）。${lock ? `<b>這是第 ${AM.MOUTH_LOST} 個了——你的嘴會壞到喊不出來：大招被鎖住。</b>` : `咬到第 ${AM.MOUTH_LOST} 個，嘴就會壞到喊不出來（大招被鎖住）。`}</p>
         <div class="tv-row"><button type="button" class="primary" data-act="amBite">咬下去</button><button type="button" class="ghost" data-close>還不要</button></div>`);
    }
    function bite() {
      if (BAG.count(run.items, "amCan") < 1) return toast("沒有罐頭了");
      BAG.remove(run.items, "amCan", 1); S.bites++;
      remake(AM.BITE_COST);
      if (leaving) return;
      Q.ballOpen = Date.now() + 90000;
      run.gold += 300; save(); api.renderHud();
      // （之後：咬開之後進入戰鬥——能打碎的只有包著傳送門的線團；打贏才出現傳送門）
      openPanel("干預演算", `<p class="wx-p">你咬穿了罐頭。鐵皮割破了嘴角，你把裡面的東西連同血一起吞下去——然後把罐子砸進紡車的輻條裡。</p>
        <p class="wx-p">紡紗機卡了半拍。旁邊的線團鬆開了一道縫，縫的另一邊……有風。</p>
        <p class="tv-note">（試作：之後這裡會進入戰鬥，打碎包著傳送門的線團才出現傳送門。）得到 300 金幣。線團 90 秒後會重新纏緊。</p>
        <div class="tv-row"><button type="button" class="primary" data-act="amEscape">從線團的縫逃出去</button><button type="button" class="ghost" data-close>還不走</button></div>`);
    }
    function escapePanel() {
      if (!(Q.ballOpen > Date.now())) return toast("線團已經重新纏緊了");
      if (K.is(QID, "amEscape")) K.adv(QID);
      openPanel("勉強逃離", `<p class="wx-p">你擠進線團的縫。紡線勾住你的衣服、頭髮、皮膚，一根一根被扯斷。</p><p class="wx-p" style="color:#c83a4a">「${esc(say("下次見，{n}。我會把你量得更準一點。"))}」</p><div class="tv-row"><button type="button" class="primary" data-act="${trip.preview ? "amPreviewEnd" : "return"}">回到酒館</button></div>`);
    }

    // ===== 對話：彌華姬只會被叫本名、被拒絕 =====
    function talk(n) {
      if (!isMiya && SOS?.talk(n)) return true;
      if (!VICTIMS.includes(n.id) || !isMiya) return false;
      K.reach(n, 90, () => openPanel(n.name, `<p class="wx-p">${n.mute ? "（她看見你，寫下兩個字：「彌華真」。然後把字擦掉，轉過身去。）" : `「……彌華真。」<br>${esc(n.name.split("・")[1])}看了你一眼，就轉過身去，不再理你。`}</p><div class="tv-row"><button type="button" class="ghost" data-close>離開</button></div>`));
      return true;
    }
    function npcExtra(n) { return ""; }

    // ===== 點擊：紡紗機、線團 =====
    function click(p) {
      if (HELL) return false;
      if (SOS?.click(p)) return true;
      if (K.hit(p, MAP.ballAt, 70)) { K.reach(MAP.ballAt, 120, () => Q.ballOpen > Date.now() ? escapePanel() : openPanel("線團", `<p class="wx-p">比人還大的一團線，纏得很緊。線縫裡透出一點光——像是傳送門的光。</p><p class="tv-note">紡紗機本身打不倒。要讓線團鬆開，得在紡紗機旁邊咬開罐頭。</p><div class="tv-row"><button type="button" class="ghost" data-close>離開</button></div>`)); return true; }
      if (K.hit(p, MAP.machineAt, 200)) { K.reach({ x: MAP.machineAt.x, y: MAP.machineAt.y + 240 }, 140, () => BAG.count(run.items, "amCan") ? bitePanel() : openPanel("紡紗機", `<p class="wx-p">紡車比房子還高，一圈一圈地轉。紡出來的線往四面八方拉進黑暗裡。機櫃上的紅燈一閃一閃，像在看你。</p><p class="tv-note">它打不倒。要出去，得找到罐頭，在這裡咬開。</p><div class="tv-row"><button type="button" class="ghost" data-close>離開</button></div>`)); return true; }
      return false;
    }
    function act(a, b) {
      if (a === "amBite") { bite(); return true; }
      if (a === "amEscape") { escapePanel(); return true; }
      if (a === "amPreviewEnd") { AM.endPreview(); return true; }
      if (a === "amLeft") { if (trip.preview) return AM.endPreview(), true; AM.leaveBehind(trip); if (R.Trans) R.Trans.washBack(); else location.href = "tavern.html"; return true; }
      return false;
    }

    // ===== 畫面（js/worlds/am06661-art.js：夜晚的郊區、紡紗機、黑幕） =====
    const ART = R.AmScene;
    function drawFloor(now, x0, y0) { if (HELL) return R.AmHells.floor(HELL, ctx, MAP, now, x0, y0, text); ART?.floor(ctx, MAP, now, x0, y0, text, Q); }
    function draw(now) { if (HELL) return R.AmHells.objects(HELL, ctx, MAP, now, text); ART?.objects(ctx, MAP, now, text, Q); SOS?.draw(now); }
    function drawTop(now) {
      if (HELL) R.AmHells.dark(HELL, ctx, MAP, now || performance.now(), me);
      else { ART?.dark(ctx, MAP, now || performance.now(), me, text); SOS?.drawTop(now || performance.now()); }
      // 理智值很低：紅色的雜訊圍著你
      const k = S.san / Math.max(1, AM.SAN);
      if (k < 0.35 && !AM.harmony()) {
        ctx.strokeStyle = `rgba(200,20,40,${(0.35 - k) * 1.6})`; ctx.lineWidth = 2;
        for (let i = 0; i < 14; i++) { const a = Math.random() * Math.PI * 2, r0 = 60 + Math.random() * 200; ctx.beginPath(); ctx.moveTo(me.x + Math.cos(a) * r0, me.y + Math.sin(a) * r0); ctx.lineTo(me.x + Math.cos(a) * (r0 + 30), me.y + Math.sin(a) * (r0 + 30)); ctx.stroke(); }
      }
    }
    function drawEnemy(e, now, red) {
      const A = R.AmArt; if (!A) return false;
      if (e.kind === "puppets") { A.puppet(ctx, e.x - 26, e.y, 20, now, red); A.puppet(ctx, e.x + 26, e.y + 6, 20, now + 300, red); }
      else if (e.kind === "spindle") { A.puppet(ctx, e.x - 22, e.y, 20, now, red); A.spindle(ctx, e.x + 30, e.y - 6, 18, now, red); }
      else { A.puppet(ctx, e.x - 40, e.y, 20, now, red); A.puppet(ctx, e.x + 40, e.y + 6, 20, now + 300, red); A.spindle(ctx, e.x, e.y - 20, 18, now, red); }
      return true;
    }
    // 小地圖：在黑暗裡摸索——只標紡紗機（一直聽得到它轉）和走過的地獄
    function mini(dot) {
      if (HELL) return;
      dot(MAP.machineAt.x, MAP.machineAt.y, 6, "#e8142a");
      for (const [k, r] of Object.entries(MAP.areas)) if (Q.seen[k]) dot(r.x + r.w / 2, r.y + r.h / 2, 4, "#c8b8ff");
    }
    const stageText = (id, st) => SOS?.stageText(id, st) ?? null;
    const speedMul = () => SOS?.speedMul() || 1;
    return { update, useItem, talk, npcExtra, click, act, drawFloor, draw, drawTop, drawEnemy, mini, stageText, speedMul, drawMe };
  };
})();
