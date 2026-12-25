/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/lb51726-lab.js": "20261225175648" });
// #LB51726 洛比遊戲秀：第四關的後台（back4）＋第四個遊戲「博士的對對碰」（lab）（使用者 11/29）
//   博士：洛比做出來的毛毛蟲裡最聰明的一隻，會正常說話。身體是 12 個螢幕（3×4），不會移動。
//   玩法：圖形對對碰。點一個螢幕＝翻開一張圖（鳳梨、蘋果、葡萄、紅蘿蔔、檸檬、西瓜，還有「！」），兩張一樣的就配成一對。
//     「！」也是兩張一組，可是不能配：同時翻開兩張「！」，博士就會生氣——螢幕變紅、被黑線塗滿，脖子伸得很長來追你。
//     把牠的頭引到書架旁邊，牠就會開始看書、冷靜下來（翻開的兩張「！」留著，遊戲繼續）。被咬到＝jumpscare。
//     每一回合開始，博士會用水果謎語提示「！」的位置：「要是同時吃葡萄和蘋果，容易壞了肚子」＝「！」在葡萄和蘋果的旁邊（上下左右）。
//     一共三回合：「！」1 組 → 2 組 → 3 組（水果 5 → 4 → 3 組）。水果全部配完＝過關。
//   第四關的後台：排練用的答案卡（三回合的排法都在上面）——看過的回合，答案會抄在你的手背上（畫面左下角）。
//     前面兩關都成功作弊（第二關的後台剪斷 3 條以上的吊索＋第三關的後台摘掉小叮的眼睛）＝蓋德被洛比吃掉了，換洛比自己巡邏（看得見）。
//   遊戲結束：博士不會被滅口。洛比穿著布偶裝，靜靜地盯著博士的螢幕學習（想讓自己變聰明）；你在旁邊也打擾不了他。
(function () {
  const R = (window.RPG = window.RPG || {});
  const base = R.WorldHooks.LB51726;
  R.WorldHooks.LB51726 = function (api) {
    if (api.MAP.lbBack4) return back4(api);
    if (api.MAP.lbLab) return lab(api);
    return base(api);
  };
  const EX = 6;
  const FR = [{ n: "鳳梨", e: "🍍" }, { n: "蘋果", e: "🍎" }, { n: "葡萄", e: "🍇" }, { n: "紅蘿蔔", e: "🥕" }, { n: "檸檬", e: "🍋" }, { n: "西瓜", e: "🍉" }];
  // 上下左右的鄰居（3 列 × 4 行）
  const nb = (i) => { const c = i % 4, r = (i / 4) | 0, o = []; if (c > 0) o.push(i - 1); if (c < 3) o.push(i + 1); if (r > 0) o.push(i - 4); if (r < 2) o.push(i + 4); return o; };
  function targets(cells, a, b) { const out = []; for (let i = 0; i < 12; i++) { const n = nb(i).map((j) => cells[j]); if (n.includes(a) && n.includes(b)) out.push(i); } return out; }
  // 一個回合的排法＋謎語：每一則謎語指到的格子全部都是「！」，而且所有的「！」都被謎語蓋到（node 測過：三回合都一定排得出來）
  function genRound(r) {
    for (let tries = 0; tries < 6000; tries++) {
      const kinds = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, 5 - r);
      const cells = [...kinds, ...kinds, ...Array(2 * (r + 1)).fill(EX)].sort(() => Math.random() - 0.5);
      const opts = [];
      for (let i = 0; i < 12; i++) if (cells[i] === EX) {
        const fr = [...new Set(nb(i).map((j) => cells[j]).filter((v) => v !== EX))];
        for (let x = 0; x < fr.length; x++) for (let y = x + 1; y < fr.length; y++) { const t = targets(cells, fr[x], fr[y]); if (t.every((k) => cells[k] === EX)) opts.push({ a: fr[x], b: fr[y], t }); }
      }
      const need = new Set(cells.map((v, i) => (v === EX ? i : -1)).filter((i) => i >= 0)), rid = [];
      while (need.size) { let best = null, bn = 0; for (const o of opts) { const n = o.t.filter((k) => need.has(k)).length; if (n > bn) { bn = n; best = o; } } if (!best) break; rid.push([best.a, best.b]); best.t.forEach((k) => need.delete(k)); }
      if (!need.size) return { cells, rid };
    }
    return { cells: [0, 1, 2, 3, 4, EX, 0, 1, 2, 3, 4, EX].slice(), rid: [] };
  }
  // 後台和實驗室看到的是同一份排法：第一次用到的時候排好、存起來，之後不再重排
  R.LbDocLayouts = function (Q) {
    Q.doc = Q.doc || {};
    if (!Q.doc.lay) Q.doc.lay = [0, 1, 2].map(genRound);
    return Q.doc.lay;
  };
  const RIDDLE = [
    (a, b) => `要是同時吃${a}和${b}，容易壞了肚子。`,
    (a, b) => `${a}和${b}的中間，住著一個不能碰的東西。`,
    (a, b) => `我不喜歡${a}和${b}放在一起——它們的旁邊，有我討厭的東西。`,
  ];
  const riddle = (pair, i) => RIDDLE[i % RIDDLE.length](FR[pair[0]].n, FR[pair[1]].n);

  // ===== 畫水果（螢幕上的圖）=====
  function fruit(ctx, k, x, y, s, now) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = "round";
    if (k === 0) { // 鳳梨
      ctx.fillStyle = "#3aa84a"; for (const a of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(Math.sin(a) * 16 - 4, -30 + Math.abs(a) * 8); ctx.lineTo(Math.sin(a) * 16 + 4, -30 + Math.abs(a) * 8); ctx.fill(); }
      ctx.fillStyle = "#f0b828"; ctx.beginPath(); ctx.ellipse(0, 8, 15, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#a8701a"; ctx.lineWidth = 2; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-14, 8 + i * 8 - 10); ctx.lineTo(14, 8 + i * 8 + 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(14, 8 + i * 8 - 10); ctx.lineTo(-14, 8 + i * 8 + 10); ctx.stroke(); }
    } else if (k === 1) { // 蘋果
      ctx.fillStyle = "#e0302a"; ctx.beginPath(); ctx.arc(-7, 4, 15, 0, Math.PI * 2); ctx.arc(7, 4, 15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#5a3a1a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(2, -18); ctx.stroke();
      ctx.fillStyle = "#3aa84a"; ctx.beginPath(); ctx.ellipse(9, -16, 8, 4, -0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(-10, -2, 4, 6, 0.4, 0, Math.PI * 2); ctx.fill();
    } else if (k === 2) { // 葡萄
      ctx.fillStyle = "#3aa84a"; ctx.beginPath(); ctx.ellipse(6, -20, 9, 5, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#7a3ac8"; for (const [gx, gy] of [[-10, -10], [0, -10], [10, -10], [-5, 0], [5, 0], [-10, 0], [10, 0], [0, 10], [-5, 18], [5, 10], [0, 26]]) { ctx.beginPath(); ctx.arc(gx, gy, 6, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.beginPath(); ctx.arc(-11, -12, 2, 0, Math.PI * 2); ctx.fill();
    } else if (k === 3) { // 紅蘿蔔
      ctx.fillStyle = "#3aa84a"; for (const a of [-0.4, 0, 0.4]) { ctx.beginPath(); ctx.ellipse(Math.sin(a) * 8, -22, 4, 10, a, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#f07a1a"; ctx.beginPath(); ctx.moveTo(-12, -14); ctx.lineTo(12, -14); ctx.lineTo(0, 30); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#b8501a"; ctx.lineWidth = 2; for (const ly of [-4, 6, 16]) { ctx.beginPath(); ctx.moveTo(-6, ly); ctx.lineTo(2, ly); ctx.stroke(); }
    } else if (k === 4) { // 檸檬
      ctx.fillStyle = "#f8e030"; ctx.beginPath(); ctx.ellipse(0, 2, 20, 14, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(18, -4); ctx.lineTo(26, -8); ctx.lineTo(20, 4); ctx.fill(); ctx.beginPath(); ctx.moveTo(-18, 8); ctx.lineTo(-26, 12); ctx.lineTo(-19, 0); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.beginPath(); ctx.ellipse(-6, -4, 6, 3, -0.2, 0, Math.PI * 2); ctx.fill();
    } else if (k === 5) { // 西瓜
      ctx.fillStyle = "#2a8a3a"; ctx.beginPath(); ctx.arc(0, -4, 24, 0, Math.PI); ctx.fill();
      ctx.fillStyle = "#f4f0d0"; ctx.beginPath(); ctx.arc(0, -4, 20, 0, Math.PI); ctx.fill();
      ctx.fillStyle = "#e8303a"; ctx.beginPath(); ctx.arc(0, -4, 17, 0, Math.PI); ctx.fill();
      ctx.fillStyle = "#111"; for (const [sx, sy] of [[-8, 2], [0, 6], [8, 2], [-3, 10], [4, 11]]) { ctx.beginPath(); ctx.ellipse(sx, sy, 1.6, 2.6, 0, 0, Math.PI * 2); ctx.fill(); }
    } else { // 「！」
      const p = 0.8 + 0.2 * Math.sin(now / 160);
      ctx.fillStyle = `rgba(255,60,60,${p})`; ctx.fillRect(-5, -26, 10, 34); ctx.beginPath(); ctx.arc(0, 20, 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  R.LbFruit = fruit;
  // 答案（文字版）：對話框裡用
  const gridText = (cells) => [0, 1, 2].map((r) => cells.slice(r * 4, r * 4 + 4).map((v) => (v === EX ? "❗" : FR[v].e)).join("　")).join("<br>");

  // ================= 第四關的後台 =================
  function back4(api) {
    const { MAP, me, text, toast, save, dist } = api;
    const K = R.LbKit(api), BK = R.BKit(api), Q = K.Q, ctx = api.ctx(), E = R.LbStealth(api, K, BK);
    const LAY = R.LbDocLayouts(Q);
    Q.phase = "back4"; Q.docPeek = Q.docPeek || [];
    // 前面兩關都成功作弊：蓋德被洛比吃掉了（第一次進來就決定，之後不會變）
    if (Q.gaardEaten === undefined) Q.gaardEaten = (Q.sab || []).length >= 3 && !!Q.dingBlind;
    save();
    const ROB = Q.gaardEaten;
    const G = E.gaard(ROB
      ? { key: "r4", x: MAP.gPatrol[3][0], y: MAP.gPatrol[3][1], patrol: MAP.gPatrol, mul: 0.85, sight: 300, silent: true, reach: 46, seeMsg: "洛比看到你了——！", die: ["robbie", "洛比的長脖子從天花板垂下來。「找到你了。……蓋德不見了，所以，洛比要自己來。」"] }
      : { key: "g5", x: MAP.hatches[1].x, y: MAP.hatches[1].y, patrol: MAP.gPatrol, hidden: true, mul: 1.1 });
    let emergeT = ROB || Q.g5?.out ? 0 : 10;
    if (ROB && !Q.saw4) setTimeout(() => K.talk([
      ["me", "走廊的地上有一大攤藍色的東西，還有被咬碎的、塗著黑線的笑臉。"],
      ["me", "……是蓋德。牠被吃掉了。"],
      ["pa", "（遠遠地，天花板上傳來翅膀拖過鐵架的聲音。）"],
      ["pa", "「沒有人看門了呢。……沒關係，洛比自己來巡邏。洛比，什麼都看得見喔。」"],
    ], () => { Q.saw4 = true; save(); }, "第四關的後台"), 300);
    function update(dt) {
      if (K.pending()) return;
      if (api.isBusy() || K.over) return;
      E.tickAct(dt); E.steps(dt);
      if (!G.out && (emergeT -= dt) <= 0) { const h = MAP.hatches[0]; if (dist(h.x, h.y, me.x, me.y) > 420) { G.emerge(h.x, h.y); api.sfx("sounds/slime-move.mp3"); toast("走廊地上的圓蓋子被頂開了。"); } else emergeT = 4; }
      G.update(dt);
    }
    function room(r, floor, wall) { ctx.fillStyle = wall; ctx.fillRect(r.x - 14, r.y - 50, r.w + 28, 50); ctx.fillStyle = floor; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 14; ctx.strokeRect(r.x - 7, r.y - 7, r.w + 14, r.h + 14); text(r.name, r.x + 80, r.y - 24, "#c8c0b0", 13, 900); }
    function drawFloor(now, x0, y0) {
      ctx.fillStyle = "#0a090c"; ctx.fillRect(x0, y0, 1280, 720);
      ctx.fillStyle = "#2a2c2a"; ctx.fillRect(120, 440, 1660, 140);
      for (let x = 120; x < 1780; x += 100) { ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(x, 440, 2, 140); }
      // 綠色的電線（往博士的實驗室）
      ctx.strokeStyle = "#1a5a2a"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(120, 452); for (let x = 120; x < 1780; x += 40) ctx.lineTo(x, 452 + Math.sin(x / 70) * 4); ctx.stroke();
      const RM = MAP.rooms;
      room(RM.office, "#2c3230", "#1c2220");
      for (const s of MAP.solids.slice(0, 2)) { ctx.fillStyle = "#5a4a3a"; ctx.fillRect(s.x, s.y, s.w, s.h); ctx.fillStyle = "#3a3a42"; ctx.fillRect(s.x + 30, s.y - 30, 60, 34); ctx.fillStyle = "#1a5a2a"; ctx.fillRect(s.x + 34, s.y - 26, 52, 26); }
      // 白板：排練的流程
      ctx.fillStyle = "#e8e8e0"; ctx.fillRect(500, 360, 160, 60); text("第四個遊戲 排練", 580, 384, "#2a2a2a", 11, 900); text("❗ 兩張 ＝ 書架", 580, 404, "#c8302a", 11, 900);
      room(RM.rehearse, "#2e2a32", "#1e1a22");
      // 排練用的博士（紙箱做的 12 格）
      for (let i = 0; i < 12; i++) { const x = 1160 + (i % 4) * 46, y = 620 + ((i / 4) | 0) * 36; ctx.fillStyle = "#8a6a4a"; ctx.fillRect(x, y, 40, 30); ctx.strokeStyle = "#5a4a2a"; ctx.lineWidth = 2; ctx.strokeRect(x, y, 40, 30); }
      const S3 = MAP.solids[2]; ctx.fillStyle = "#4a3a2a"; ctx.fillRect(S3.x, S3.y, S3.w, S3.h);
      // 答案卡
      for (const c of MAP.cards) { const seen = Q.docPeek.includes(c.r), k = 0.5 + 0.5 * Math.sin(now / 300 + c.x); if (!seen) { ctx.fillStyle = `rgba(140,255,160,${0.12 + 0.18 * k})`; ctx.beginPath(); ctx.arc(c.x, c.y, 26, 0, Math.PI * 2); ctx.fill(); } ctx.fillStyle = seen ? "#8a8a80" : "#f4ead0"; ctx.fillRect(c.x - 16, c.y - 12, 32, 24); ctx.strokeStyle = "#2aa84a"; ctx.lineWidth = 2; ctx.strokeRect(c.x - 16, c.y - 12, 32, 24); text(`${c.r + 1}`, c.x, c.y + 5, "#2a2a2a", 12, 900); }
      for (const h of MAP.hatches) { ctx.fillStyle = "#1a1a20"; ctx.beginPath(); ctx.arc(h.x, h.y, 30, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#4a4a52"; ctx.lineWidth = 4; ctx.stroke(); }
      // 蓋德的殘骸
      if (ROB) { const P = MAP.remains; ctx.fillStyle = "rgba(26,154,224,.55)"; ctx.beginPath(); ctx.ellipse(P.x, P.y + 6, 90, 34, 0.1, 0, Math.PI * 2); ctx.fill(); for (let i = 0; i < 3; i++) { const fx = P.x - 50 + i * 48, fy = P.y + (i % 2 ? 10 : -6); ctx.save(); ctx.translate(fx, fy); ctx.scale(1, 0.55); ctx.fillStyle = "#1a7ab0"; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.restore(); R.LbScribble?.(ctx, fx, fy - 6, 18, 0, 0); } }
      const B = MAP.backDoor; ctx.fillStyle = "#3a3020"; ctx.fillRect(B.x - 14, B.y - 60, 24, 120); text("休息室", B.x + 30, B.y - 70, "#c8c0b0", 12, 900);
      const L = MAP.labDoor; ctx.fillStyle = "#1a3a24"; ctx.fillRect(L.x - 10, L.y - 60, 24, 120); text("博士的實驗室", L.x - 40, L.y - 70, "#8aff9a", 12, 900);
    }
    function drawTop(now) {
      if (ROB) { if (G.out) { const dir = G.fx >= 0 ? 1 : -1; K.moth(G.x - dir * 60, G.y - 10, 0.62, now, { dir, neck: 1, look: 0.3 + G.fy * 0.4, spit: G.st === "hunt" ? 1 : 0.5 }); if (G.st === "hunt" && now - G.heardAt < 900) text("！", G.x, G.y - 120, "#ff6a6a", 26, 900); } }
      else G.draw(now);
      E.drawOver(now, G.out ? dist(G.x, G.y, me.x, me.y) : 9999);
    }
    function showCard(r) {
      const L = LAY[r];
      K.talk([
        ["doc", `排練用的答案卡・第 ${r + 1} 回合（${r + 1} 組「❗」）<br><span style="font-size:1.6em;line-height:1.5">${gridText(L.cells)}</span>`, true],
        ["doc", `背面：博士要念的提示——「${L.rid.map(riddle).join("」「")}」`],
        ["me", "……把它抄在手背上了。"],
      ], null, "排練用的答案卡");
    }
    function click(p) {
      if (E.act) return true;
      for (const c of MAP.cards) if (BK.hit(p, c, 40)) { BK.reach({ x: c.x, y: c.y + 50 }, 46, () => E.doAct("看答案卡", 1.2, 40, () => { if (!Q.docPeek.includes(c.r)) Q.docPeek.push(c.r); save(); showCard(c.r); })); return true; }
      const B = MAP.backDoor;
      if (BK.hit(p, B, 60)) { BK.reach({ x: B.x + 40, y: B.y }, 40, () => E.doAct("開門", 0.6, 80, () => { save(); api.changeScene("lounge3", R.MAPS["LB51726/lounge3"].fromBack2 || R.MAPS["LB51726/lounge3"].arrive, "第三間休息室"); })); return true; }
      const L = MAP.labDoor;
      if (BK.hit(p, L, 60)) { BK.reach({ x: L.x - 40, y: L.y }, 40, () => E.doAct("開門", 0.6, 80, () => { save(); api.changeScene("lab", R.MAPS["LB51726/lab"].arrive, "第四個遊戲：博士的對對碰！"); })); return true; }
      return false;
    }
    const speedMul = () => E.speed();
    function stageText(id, st) { if (id === K.QID && st?.type === "lbDoctor") return `第四關的後台：找排練用的答案卡（看過 ${Q.docPeek.length} / 3）${ROB ? "——洛比在巡邏，他看得見" : ""}`; return null; }
    function mini(dot) { dot(MAP.labDoor.x, MAP.labDoor.y, 6, "#8aff9a"); for (const c of MAP.cards) if (!Q.docPeek.includes(c.r)) dot(c.x, c.y, 4, "#f4ead0"); if (G.out && dist(G.x, G.y, me.x, me.y) < 500) dot(G.x, G.y, 5, ROB ? "#c8c8cc" : "#1a9ae0"); }
    return { update, drawFloor, drawTop, click, speedMul, stageText, mini, act: K.act, _lb: { G, Q, E, LAY } };
  }

  // ================= 第四個遊戲：博士的對對碰 =================
  function lab(api) {
    const { MAP, me, text, toast, save, dist } = api;
    const K = R.LbKit(api), BK = R.BKit(api), Q = K.Q, ctx = api.ctx();
    const LAY = R.LbDocLayouts(Q);
    const miniEl = document.getElementById("mini"); if (miniEl) miniEl.style.visibility = "hidden";
    Q.phase = "lab"; Q.docPeek = Q.docPeek || [];
    const D = (Q.doc.play = Q.doc.play || { round: 0, matched: [], exUp: [], done: false });
    save();
    const now0 = () => performance.now();
    const SC = MAP.screens, HB = MAP.head;
    const scr = (i) => ({ x: SC.x0 + (i % 4) * SC.gx + SC.w / 2, y: SC.y0 + ((i / 4) | 0) * SC.gy + SC.h / 2 });
    const S = { ph: D.done ? "end" : "play", open: [], t: 0, say: "", sayT: 0, head: { x: HB.x, y: HB.y }, shelf: null, red: 0, robT: 0 };
    const cells = () => LAY[D.round].cells;
    function say(t, d = 2.6) { S.say = t; S.sayT = now0() + d * 1000; }
    // ===== 開場／每一回合：博士親自說明、念謎語 =====
    function roundTalk(first) {
      const L = LAY[D.round], n = D.round + 1;
      const lines = [];
      if (first) lines.push(
        ["robbie", "第四個遊戲——「博士的對對碰」！這一場的關主，是洛比做出來的孩子裡最最聰明的——博士！"],
        ["doctor", "你好。我是博士。請不要緊張，我的遊戲很簡單，而且很公平。"],
        ["doctor", "我的身體有十二個螢幕。你點一個，我就給你看一張圖。兩張一樣的圖，就是一對。把水果全部配成對，這一回合就結束了。"],
        ["doctor", "不過，螢幕裡也藏著「！」。「！」也是兩張一組，可是請不要把兩張「！」一起翻開。……我會非常、非常生氣。"],
        ["doctor", "生氣的時候，我的脖子會變得很長。如果那時候旁邊有書，我大概會想要先看完那本書。……這是提示，請記好。"],
        ["doctor", "每一回合開始，我會用水果告訴你「！」在哪裡。「！」在那兩種水果的旁邊——上、下、左、右。一共三回合。"],
      );
      else lines.push(["doctor", n === 2 ? "很好。第二回合，「！」變成兩組了。" : "了不起。最後一回合，「！」有三組。請專心。"]);
      L.rid.forEach((p, i) => lines.push(["doctor", `提示${L.rid.length > 1 ? `（${i + 1}）` : ""}：「${riddle(p, i + D.round)}」`]));
      if (Q.docPeek.includes(D.round)) lines.push(["me", "……手背上抄著這一回合的答案。"]);
      K.talk(lines, () => { Q.doc.intro = true; save(); }, `洛比遊戲秀・第四個遊戲（第 ${n} 回合）`);
    }
    if (S.ph === "play") setTimeout(() => roundTalk(!Q.doc.intro), 300);
    else S.robT = now0() - 5000;
    // ===== 翻螢幕 =====
    const isOpen = (i) => S.open.includes(i) || D.matched.includes(i) || D.exUp.includes(i);
    function flip(i) {
      if (S.ph !== "play" || isOpen(i) || S.open.length >= 2) return;
      S.open.push(i); api.sfx("sounds/robot-move.mp3");
      if (S.open.length === 2) S.t = 0;
    }
    function judge() {
      const [a, b] = S.open, C = cells();
      if (C[a] === EX && C[b] === EX) { D.exUp.push(a, b); S.open = []; save(); angry(); return; }
      if (C[a] === C[b]) { D.matched.push(a, b); S.open = []; save(); api.sfx("sounds/passion-bell.mp3"); say(["正確。", "很好。", "沒錯，是一對。"][D.matched.length % 3], 1.4); checkClear(); return; }
      S.ph = "back"; S.t = 0;
      if (C[a] === EX || C[b] === EX) say("……「！」。小心一點。", 1.8);
    }
    function checkClear() {
      const C = cells(), left = C.filter((v, i) => v !== EX && !D.matched.includes(i)).length;
      if (left) return;
      if (D.round < 2) { D.round++; D.matched = []; D.exUp = []; save(); api.renderHud?.(); S.ph = "play"; setTimeout(() => roundTalk(false), 900); }
      else finish();
    }
    // ===== 生氣：螢幕變紅、脖子伸長來追；頭碰到書架就冷靜 =====
    function angry() {
      S.ph = "angry"; S.t = 0; K.chase(true); api.sfx("sounds/youyan-flesh.mp3");
      say("……兩張「！」。我說過了吧。", 1.8);
    }
    function finish() {
      D.done = true; save(); K.chase(false);
      K.talk([
        ["doctor", "……三回合，全部結束了。你很聰明。比我想像的還要聰明。"],
        ["doctor", "洛比說，聰明的參賽者最好吃。可是我不這麼覺得。……請你快點走吧。"],
        ["pa", "（實驗室的門被推開了。穿著布偶裝的洛比慢慢地走進來，經過你的身邊——連看都沒有看你一眼。）"],
        ["doctor", "……爸爸？"],
        ["robbie", "博士，繼續。洛比也想要變聰明。變得跟你一樣聰明——就能知道，怎麼樣才能飛了。"],
        ["pa", "（洛比在螢幕前面坐下，一動也不動地盯著博士的螢幕。博士的螢幕開始一張一張地播放圖片。）"],
      ], () => { S.ph = "end"; S.robT = now0(); BK.adv(K.QID, "第四個遊戲，結束……洛比在看博士的螢幕。"); toast("實驗室右邊的門打開了：往休息室。"); }, "洛比遊戲秀・第四個遊戲");
    }
    function update(dt) {
      if (K.pending()) return;
      if (api.isBusy() || K.over) return;
      const t = now0(), H = S.head;
      if (S.ph === "play" && S.open.length === 2) { S.t += dt; if (S.t > 0.6) judge(); }
      else if (S.ph === "back") { S.t += dt; if (S.t > 1.0) { S.open = []; S.ph = "play"; } }
      else if (S.ph === "angry") {
        S.t += dt; S.red = Math.min(1, S.red + dt * 2);
        if (S.t > 1.3) {
          // 頭往你的方向伸（比你慢一點）
          const sp = Math.min((me.speed || 240) * 0.78, 150 + S.t * 8), dx = me.x - H.x, dy = me.y - H.y, d = Math.hypot(dx, dy) || 1;
          H.x += (dx / d) * Math.min(d, sp * dt); H.y += (dy / d) * Math.min(d, sp * dt);
          for (const b of MAP.shelves) if (dist(b.x, b.y, H.x, H.y) < 150) { S.ph = "read"; S.t = 0; S.shelf = b; K.chase(false); say("……啊。這本書，我還沒看完。", 2.4); api.sfx("sounds/passion-bell.mp3"); break; }
          if (S.ph === "angry" && dist(H.x, H.y, me.x, me.y) < 40) K.die("doctor", "博士的長脖子從螢幕後面甩過來。尖尖的臉張開，一整排的牙。「我說過了。兩張『！』。」");
        }
      } else if (S.ph === "read") {
        S.t += dt; S.red = Math.max(0, S.red - dt * 0.6);
        const b = S.shelf; H.x += (b.x + 30 - H.x) * Math.min(1, dt * 3); H.y += (b.y - 40 - H.y) * Math.min(1, dt * 3);
        if (S.t > 3.2) { S.ph = "retract"; S.t = 0; }
      } else if (S.ph === "retract") {
        S.t += dt; S.red = Math.max(0, S.red - dt); H.x += (HB.x - H.x) * Math.min(1, dt * 2.5); H.y += (HB.y - H.y) * Math.min(1, dt * 2.5);
        if (dist(H.x, H.y, HB.x, HB.y) < 6) { H.x = HB.x; H.y = HB.y; S.ph = "play"; S.red = 0; say("……抱歉。我們繼續吧。", 2); }
      }
    }
    // ================= 畫 =================
    function drawFloor(now) {
      ctx.fillStyle = "#0c120e"; ctx.fillRect(0, 0, 1280, 720);
      ctx.fillStyle = "#18221c"; ctx.fillRect(90, 110, 1100, 580);
      for (let x = 90; x < 1190; x += 55) { ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(x, 110, 1, 580); }
      for (let y = 110; y < 690; y += 55) { ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(90, y, 1100, 1); }
      // 地上的電線（接到博士的身體）
      ctx.strokeStyle = "#1a4a2a"; ctx.lineWidth = 5; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(420 + i * 110, 430); ctx.bezierCurveTo(400 + i * 120, 520, 300 + i * 160, 560, 120 + i * 260, 690); ctx.stroke(); }
      // 書架
      for (const b of MAP.shelves) {
        ctx.fillStyle = "#4a3222"; ctx.fillRect(b.x - 50, b.y - 70, 100, 110); ctx.fillStyle = "#2a1a12"; ctx.fillRect(b.x - 44, b.y - 64, 88, 98);
        for (let r = 0; r < 3; r++) for (let k = 0; k < 7; k++) { ctx.fillStyle = ["#c8423a", "#3a7ac8", "#e8c84a", "#2aa84a", "#8a5ac8"][(k + r * 2 + b.x) % 5]; ctx.fillRect(b.x - 40 + k * 12, b.y - 60 + r * 32, 9, 26); }
        text("書架", b.x, b.y - 78, "#c8b898", 11, 900);
      }
      const X = MAP.exitDoor; ctx.fillStyle = S.ph === "end" ? "#3a3020" : "#1a1418"; ctx.fillRect(X.x - 10, X.y - 60, 24, 120); text(S.ph === "end" ? "往休息室" : "（鎖著）", X.x - 30, X.y - 70, S.ph === "end" ? "#ffd84a" : "#6a6a72", 11, 900);
      drawBody(now);
    }
    // 博士的身體：尾巴（左）＋ 12 個螢幕＋頭（右）
    function drawBody(now) {
      const red = S.red, x0 = SC.x0 - 16, y0 = SC.y0 - 14, w = SC.gx * 3 + SC.w + 32, h = SC.gy * 2 + SC.h + 28;
      // 尾巴
      ctx.fillStyle = red > 0.5 ? "#2a7a2a" : "#2aa84a"; ctx.beginPath(); ctx.moveTo(x0, y0 + 90); ctx.quadraticCurveTo(x0 - 70, y0 + 120 + Math.sin(now / 400) * 10, MAP.tail.x - 20, MAP.tail.y + 60 + Math.sin(now / 300) * 14); ctx.quadraticCurveTo(x0 - 40, y0 + 190, x0, y0 + 200); ctx.fill();
      // 身體的框
      ctx.fillStyle = red > 0.5 ? "#1a4a1a" : "#1e6a2e"; ctx.fillRect(x0, y0, w, h);
      ctx.strokeStyle = "#0a2a12"; ctx.lineWidth = 4; ctx.strokeRect(x0, y0, w, h);
      const C = cells();
      for (let i = 0; i < 12; i++) {
        const sx = SC.x0 + (i % 4) * SC.gx, sy = SC.y0 + ((i / 4) | 0) * SC.gy, c = scr(i);
        ctx.fillStyle = "#050806"; ctx.fillRect(sx, sy, SC.w, SC.h);
        ctx.strokeStyle = red > 0.3 ? `rgb(${120 + 135 * red},40,40)` : "#3aff6a"; ctx.lineWidth = 3; ctx.strokeRect(sx + 1.5, sy + 1.5, SC.w - 3, SC.h - 3);
        if (S.ph === "end") { fruit(ctx, (i * 5 + Math.floor(now / 700 + (i % 3) * 0.4)) % 6, c.x, c.y + 2, 0.9, now); continue; }   // 播給洛比看的圖片
        if (red > 0.05) { ctx.fillStyle = `rgba(200,20,30,${0.85 * red})`; ctx.fillRect(sx + 3, sy + 3, SC.w - 6, SC.h - 6); R.LbScribble?.(ctx, c.x, c.y, SC.w * 0.55, now / 1000 + i, 1.5); continue; }
        if (isOpen(i)) { const dim = D.matched.includes(i) || D.exUp.includes(i); ctx.save(); if (dim) ctx.globalAlpha = 0.45; fruit(ctx, C[i], c.x, c.y + 2, 1.05, now); ctx.restore(); if (D.matched.includes(i)) text("✓", sx + SC.w - 12, sy + 18, "#3aff6a", 14, 900); }
        else { ctx.fillStyle = `rgba(58,255,106,${0.05 + 0.03 * Math.sin(now / 500 + i)})`; ctx.fillRect(sx + 3, sy + 3, SC.w - 6, SC.h - 6); text(`${i + 1}`, c.x, c.y + 6, "rgba(58,255,106,.35)", 16, 900); }
      }
      // 脖子＋頭
      const H = S.head, bx = x0 + w, by = HB.y, long = dist(H.x, H.y, HB.x, HB.y) > 20 || S.ph === "angry";
      ctx.lineCap = "round";
      if (long) {
        const mx = (bx + H.x) / 2 + Math.sin(now / 200) * 30, my = Math.min(by, H.y) - 80;
        ctx.strokeStyle = "#2aa84a"; ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(bx - 10, by); ctx.quadraticCurveTo(mx, my, H.x, H.y); ctx.stroke();
        ctx.fillStyle = "#c8e84a"; for (let k = 0.08; k < 0.95; k += 0.07) { const u = 1 - k, px = u * u * (bx - 10) + 2 * u * k * mx + k * k * H.x, py = u * u * by + 2 * u * k * my + k * k * H.y; ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill(); }
      } else { ctx.strokeStyle = "#2aa84a"; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(bx - 10, by); ctx.lineTo(H.x - 40, H.y); ctx.stroke(); }
      if (S.ph === "angry") angryFace(H.x, H.y, now);
      else headN(H.x, H.y, now, S.ph === "read");
    }
    function headN(x, y, now, reading) {
      ctx.fillStyle = "#2aa84a"; ctx.strokeStyle = "#0a5a1a"; ctx.lineWidth = 3;
      for (const ex of [-26, 26]) { ctx.beginPath(); ctx.moveTo(x + ex - 14, y - 34); ctx.lineTo(x + ex, y - 60); ctx.lineTo(x + ex + 14, y - 34); ctx.closePath(); ctx.fill(); ctx.stroke(); }   // 三角形的耳朵
      ctx.fillRect(x - 46, y - 40, 92, 80); ctx.strokeRect(x - 46, y - 40, 92, 80);
      ctx.fillStyle = "#fff"; const blink = Math.floor(now / 3000) % 4 === 0 && (now % 3000) < 140;
      for (const ex of [-18, 18]) { ctx.beginPath(); ctx.ellipse(x + ex, y - 4, 10, blink ? 1.5 : reading ? 4 : 12, 0, 0, Math.PI * 2); ctx.fill(); }
      if (reading) { ctx.fillStyle = "#e8e0c8"; ctx.fillRect(x - 30, y + 18, 60, 30); ctx.strokeStyle = "#8a7a5a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y + 18); ctx.lineTo(x, y + 48); ctx.stroke(); text("……", x, y - 56, "#c8e8c8", 14, 900); }
    }
    function angryFace(x, y, now) {
      // 觸角、往前尖的長臉、一整排的牙
      const dir = me.x < x ? -1 : 1, open = 0.5 + 0.5 * Math.sin(now / 90);
      ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
      ctx.strokeStyle = "#2aa84a"; ctx.lineWidth = 3; for (const a of [-0.5, -0.2]) { ctx.beginPath(); ctx.moveTo(-10, -20); ctx.quadraticCurveTo(-20, -60, -40 + a * 30, -70 + Math.sin(now / 120 + a) * 6); ctx.stroke(); ctx.fillStyle = "#c8e84a"; ctx.beginPath(); ctx.arc(-40 + a * 30, -70 + Math.sin(now / 120 + a) * 6, 4, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#2a8a3a"; ctx.strokeStyle = "#0a4a1a"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-30, -26); ctx.lineTo(70, -8 - open * 6); ctx.lineTo(70, 8 + open * 6); ctx.lineTo(-30, 26); ctx.quadraticCurveTo(-48, 0, -30, -26); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#1a0004"; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(70, -6 - open * 10); ctx.lineTo(70, 6 + open * 10); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f4f0e8"; for (let k = 0; k < 8; k++) { const tx = 0 + k * 9; ctx.beginPath(); ctx.moveTo(tx, -1 - open * k); ctx.lineTo(tx + 5, -1 - open * k); ctx.lineTo(tx + 2.5, 6); ctx.fill(); ctx.beginPath(); ctx.moveTo(tx, 1 + open * k); ctx.lineTo(tx + 5, 1 + open * k); ctx.lineTo(tx + 2.5, -6); ctx.fill(); }
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(-14, -12, 6, 3, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    function drawTop(now) {
      const c = K.camC();
      // 結束之後：穿布偶裝的洛比坐在螢幕前面
      if (S.ph === "end") { const k = Math.min(1, (now - S.robT) / 3000), rx = 1180 + (640 - 1180) * k, ry = 640 + (600 - 640) * k; K.robbie(rx, ry, 0.7, now, { face: "happy" }); if (k >= 1) text("（盯著螢幕）", rx, ry - 175, "#c8c0b0", 12, 900); }
      // 提示（這一回合的謎語）
      if (S.ph !== "end") {
        const L = LAY[D.round];
        ctx.fillStyle = "rgba(8,20,12,.85)"; ctx.fillRect(c.x - 290, c.y - 288, 580, 30);
        text(`第 ${D.round + 1}／3 回合　「！」在：${L.rid.map((p) => `${FR[p[0]].n}＋${FR[p[1]].n}的旁邊`).join("、")}`, c.x, c.y - 267, "#8aff9a", 13, 900);
        // 抄在手背上的答案
        if (Q.docPeek.includes(D.round)) {
          const ox = c.x - 620, oy = c.y + 150;
          ctx.fillStyle = "rgba(232,200,170,.92)"; ctx.fillRect(ox, oy, 156, 112); text("手背上的答案", ox + 78, oy + 16, "#5a3a2a", 11, 900);
          L.cells.forEach((v, i) => { const x = ox + 22 + (i % 4) * 37, y = oy + 40 + ((i / 4) | 0) * 26; if (v === EX) text("！", x, y + 6, "#c8302a", 15, 900); else fruit(ctx, v, x, y, 0.4, now); });
        }
      }
      if (now < S.sayT) { ctx.fillStyle = "rgba(10,8,16,.75)"; ctx.fillRect(c.x - 330, c.y + 306, 660, 42); text(S.say, c.x, c.y + 334, S.ph === "angry" ? "#ff4a5a" : "#8aff9a", 20, 900); }
      else if (S.ph === "play") { ctx.fillStyle = "rgba(10,8,16,.6)"; ctx.fillRect(c.x - 330, c.y + 306, 660, 42); text("點螢幕翻開圖片：兩張一樣的就是一對（不要翻開兩張「！」）", c.x, c.y + 334, "#f4e6c0", 15, 900); }
      else if (S.ph === "angry") { ctx.fillStyle = "rgba(10,8,16,.6)"; ctx.fillRect(c.x - 330, c.y + 306, 660, 42); text("博士生氣了——把牠的頭引到書架旁邊！", c.x, c.y + 334, "#ffd84a", 18, 900); }
      if (S.ph === "angry") { const d = dist(S.head.x, S.head.y, me.x, me.y); if (d < 380) { const a = (1 - d / 380) * 0.4 * Math.pow(Math.max(0, Math.sin(now / 150)), 6); const v = ctx.createRadialGradient(c.x, c.y, 260, c.x, c.y, 760); v.addColorStop(0, "rgba(160,0,20,0)"); v.addColorStop(1, `rgba(160,0,20,${a})`); ctx.fillStyle = v; ctx.fillRect(c.x - 640, c.y - 360, 1280, 720); } }
    }
    function click(p) {
      if (S.ph === "end") {
        if (dist(p.x, p.y, 640, 520) < 100) { toast("洛比一動也不動地盯著螢幕。你在他眼前揮手，他也沒有反應。"); return true; }
        const X = MAP.exitDoor;
        if (BK.hit(p, X, 60)) { BK.reach({ x: X.x - 40, y: X.y }, 40, () => { save(); api.changeScene("lounge4", R.MAPS["LB51726/lounge4"].arrive, "第四間休息室"); }); return true; }
        return false;
      }
      if (S.ph !== "play" && S.ph !== "back") return S.ph === "angry" ? false : true;
      for (let i = 0; i < 12; i++) {
        const c = scr(i);
        if (Math.abs(p.x - c.x) < SC.w / 2 && Math.abs(p.y - c.y) < SC.h / 2) {
          if (isOpen(i)) return true;
          BK.reach({ x: Math.max(130, Math.min(1150, c.x)), y: 462 }, 60, () => flip(i));
          return true;
        }
      }
      return false;
    }
    const speedMul = () => 1;
    function stageText(id, st) { if (id === K.QID && st?.type === "lbDoctor") return S.ph === "angry" ? "博士生氣了！把牠的頭引到書架旁邊" : `第四個遊戲（第 ${D.round + 1}／3 回合）：配完所有的水果，不要翻開兩張「！」`; return null; }
    return { update, drawFloor, drawTop, click, speedMul, stageText, act: K.act, _lb: { S, D, LAY, flip } };
  }
})();
