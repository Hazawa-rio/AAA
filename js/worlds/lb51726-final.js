/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/lb51726-final.js": "20261225230615" });
// #LB51726 洛比遊戲秀：最後一個遊戲（final）＋頒獎典禮（使用者 11/29）
//   洛比（智力大概只有幼稚園到小學生）半威脅地要你操控威亞：去右下角的操作台按按鈕，把鋼索伸到洛比的背上。
//   鋼索一勾上 → 洛比撐破布偶裝現形 → 吊著威亞飛起來 → 戰鬥（js/ai-lbrobbie.js，Rm.lbFinal）。
//   打贏：洛比是不死之身，靠退化避免死亡——身體縮成小小的毛毛蟲，被工作人員回收。
//   頒獎：穿著洛比布偶裝的工作人員頒獎，9999 金幣＋免費挑一個紀念品（洛比、托萊、蓋德、小叮、博士的玩偶；傳說寶物，只能拿一個）。
(function () {
  const R = (window.RPG = window.RPG || {});
  const base = R.WorldHooks.LB51726;
  R.WorldHooks.LB51726 = function (api) {
    if (api.MAP.lbFinal) return finalScene(api);
    return base(api);
  };
  const PLUSH = ["lbPlushRobbie", "lbPlushTolay", "lbPlushGaard", "lbPlushDing", "lbPlushDoc"];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function finalScene(api) {
    const { MAP, me, run, text, toast, save, dist } = api;
    const K = R.LbKit(api), BK = R.BKit(api), Q = K.Q, ctx = api.ctx();
    const miniEl = document.getElementById("mini"); if (miniEl) miniEl.style.visibility = "hidden";
    K.SPK.staff = { name: "穿著洛比布偶裝的工作人員", color: "#c8a020", face: "工" };
    Q.phase = "final"; save();
    const now0 = () => performance.now();
    const RA = MAP.robbieAt, PU = MAP.pulley, CO = MAP.console;
    const stage = () => (BK.is(K.QID, "lbFinal") ? "talk" : BK.is(K.QID, "boss") ? "boss" : BK.is(K.QID, "lbAward") ? "award" : "done");
    const S = { ph: stage(), cable: 0, t: 0, act: null, burstT: 0, lift: 0, shards: [] };
    if (S.ph === "boss") { S.cable = 1; S.lift = 1; }
    const FIGHT = { id: K.QID, st: { room: "lbFinal", variant: "robbie", label: "最後一個遊戲：洛比飛起來了！" } };
    // ===== 洛比的半威脅（NPC 台詞，Claude 寫的）=====
    if (S.ph === "talk") { K.chase(false); setTimeout(() => K.talk([
      ["robbie", "恭喜七號！你是今天……今天最厲害的參賽者！其他人都……都回家了！對！回家了！"],
      ["robbie", "最後一個遊戲，超——簡單的喔！洛比要飛給大家看！"],
      ["robbie", "可是洛比的翅膀……還不太會飛。所以要用那個！那個會把人吊起來的……威、威、威亞！"],
      ["robbie", "七號去那邊的機器，把鋼索伸過來給洛比。……不可以說不要喔。"],
      ["robbie", "說不要的人，洛比就——把他吃掉。（洛比歪著頭笑了）……開玩笑的！大概。"],
      ["robbie", "按那個紅色的按鈕就好了！洛比看過工作人員按！一、二、三，按！"],
    ], null, "洛比遊戲秀・最後一個遊戲"), 300); }
    if (S.ph === "award" && !Q.awardIntro) setTimeout(awardIntro, 400);
    // ===== 操控威亞 → 洛比現形、飛起來 =====
    function operate() {
      if (S.ph !== "talk" || S.act) return;
      me.target = null; S.act = { t: 0, dur: 2.2 }; api.sfx("sounds/robot-move.mp3");
    }
    function burst() {
      S.ph = "burst"; S.burstT = 0; api.sfx("sounds/youyan-flesh.mp3"); K.chase(true);
      for (let i = 0; i < 18; i++) { const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 220; S.shards.push({ x: RA.x, y: RA.y - 90, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, r: Math.random() * 6, col: i % 3 ? K.ROB.y : K.ROB.b }); }
    }
    function update(dt) {
      if (K.pending()) return;
      if (api.isBusy() || K.over) return;
      if (S.act) { me.target = null; S.act.t += dt; S.cable = Math.min(1, S.act.t / S.act.dur); if (S.act.t >= S.act.dur) { S.act = null; S.ph = "hooked"; S.t = 0; api.sfx("sounds/bastian-impact-1.mp3"); } }
      if (S.ph === "hooked") { S.t += dt; if (S.t > 1.0) burst(); }
      else if (S.ph === "burst") {
        S.burstT += dt; S.lift = Math.max(0, Math.min(1, (S.burstT - 1.4) / 1.6));
        for (const p of S.shards) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.r += dt * 3; }
        if (S.burstT > 3.2 && !S.talked) {
          S.talked = true;
          K.talk([
            ["robbie", "抓到了！抓到了！洛比……洛比飛起來了！大家看！洛比在飛！"],
            ["pa", "（罐頭掌聲。觀眾席上的人一動也不動。）"],
            ["robbie", "……可是，飛的時候，肚子好餓喔。"],
            ["robbie", "七號，陪洛比玩最後一個遊戲吧！洛比會生出好多朋友陪你玩！"],
          ], () => { BK.adv(K.QID, "鋼索勾上了——洛比飛起來了。"); S.ph = "boss"; save(); api.questBattle(FIGHT); }, "洛比遊戲秀・最後一個遊戲");
        }
      }
    }
    // ===== 頒獎 =====
    function awardIntro() {
      K.chase(false);
      K.talk([
        ["pa", "（洛比的身體掉在舞台中央，一邊抽動一邊縮小——翅膀掉了，脖子縮回去，最後只剩一隻手掌大的、普通的毛毛蟲。）"],
        ["pa", "（穿著防護衣的工作人員走上來，把牠裝進玻璃箱，推進了後台。玻璃箱上貼著：「收容對象・第 42 次退化」。）"],
        ["pa", "（燈光暗了一下，又亮起來。罐頭掌聲。舞台中間站著一隻洛比——不對，是穿著洛比布偶裝的人。）"],
        ["staff", "恭、恭喜七號！洛比遊戲秀，今天的冠軍——就是你！"],
        ["staff", "這是冠軍的獎金，九千九百九十九枚金幣！……還有，請在這五個紀念品裡面，挑一個你喜歡的。"],
        ["staff", "……今天的事，請不要說出去喔。這也是獎金的一部分。"],
      ], () => { Q.awardIntro = true; if (!Q.goldGiven) { Q.goldGiven = true; run.gold = (run.gold || 0) + 9999; api.renderHud(); toast("得到 9999 金幣"); } save(); pick(); }, "洛比遊戲秀・頒獎典禮");
    }
    function pick(note) {
      const IT = R.Items;
      const opts = PLUSH.map((id) => { const it = IT.get(id); return `<button type="button" class="ghost lb-plush" data-act="lbPlush" data-id="${id}" title="${esc(it.desc)}"><span class="lb-plush-ic">${it.icon}</span><b>${esc(it.name)}</b><small>${esc(it.desc)}</small></button>`; }).join("");
      api.dlg("挑一個紀念品", K.SPK.staff, note || "請挑一個你喜歡的。……只能挑一個喔。", `<div class="lb-plush-list">${opts}</div>`);
    }
    function act(a, b) {
      if (a !== "lbPlush") return K.act(a, b);
      const id = b.dataset.id, g = R.Items.give(api.CH.id, id);
      if (!g.ok) { pick(`${g.text}。（之後再來找我也可以。）`); return true; }
      Q.plush = id; S.ph = "done"; save(); api.closePanel();
      BK.adv(K.QID, "洛比遊戲秀，結束了。");
      K.talk([["staff", `${R.Items.get(id).name}，是嗎？好的。……謝謝你陪洛比玩。`], ["staff", "出口在左邊。路上小心——不要回頭。"]], null, "洛比遊戲秀・頒獎典禮");
      toast(g.text);
      return true;
    }
    // ================= 畫 =================
    function drawFloor(now) {
      ctx.fillStyle = "#08060c"; ctx.fillRect(0, 0, 1280, 720);
      // 觀眾席（真人，一動也不動）
      for (let r = 0; r < 4; r++) for (let i = 0; i < 26; i++) { const x = 70 + i * 44 + (r % 2) * 22, y = 70 + r * 40; ctx.fillStyle = "#1a1620"; ctx.fillRect(x - 15, y - 15, 30, 30); ctx.strokeStyle = "#2a2430"; ctx.lineWidth = 2; ctx.strokeRect(x - 15, y - 15, 30, 30); }
      // 舞台
      ctx.fillStyle = "#2a2430"; ctx.fillRect(100, 330, 1080, 360);
      ctx.strokeStyle = "rgba(248,224,96,.35)"; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(640, 500, 300, 140, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(58,120,224,.3)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(640, 500, 240, 110, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#e8c84a"; ctx.fillRect(100, 326, 1080, 5);
      // 吊威亞的鋼架和滑輪
      ctx.fillStyle = "#3a3a42"; ctx.fillRect(160, PU.y - 16, 960, 14);
      for (let x = 160; x < 1120; x += 32) { ctx.strokeStyle = "#1a1a20"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, PU.y - 16); ctx.lineTo(x + 32, PU.y - 2); ctx.stroke(); }
      ctx.fillStyle = "#6a6a72"; ctx.beginPath(); ctx.arc(PU.x, PU.y, 14, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#1a1a20"; ctx.lineWidth = 3; ctx.stroke();
      // 鋼索：從滑輪連到操作台，另一頭往下伸
      ctx.strokeStyle = "#c8ccd4"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(PU.x + 14, PU.y); ctx.lineTo(1120, PU.y); ctx.lineTo(1120, CO.y - 40); ctx.stroke();
      // 威亞的操作台
      ctx.fillStyle = "#3a3a42"; ctx.fillRect(CO.x - 46, CO.y - 40, 92, 60); ctx.fillStyle = "#1a1a20"; ctx.fillRect(CO.x - 40, CO.y - 34, 60, 26);
      ctx.fillStyle = `rgba(58,255,106,${0.6 + 0.3 * Math.sin(now / 300)})`; ctx.fillRect(CO.x - 36, CO.y - 30, 52 * (S.cable || 0.1), 18);
      const glow = S.ph === "talk" ? 0.6 + 0.4 * Math.sin(now / 200) : 0.4;
      ctx.fillStyle = `rgba(232,32,42,${glow})`; ctx.beginPath(); ctx.arc(CO.x + 30, CO.y - 18, 10, 0, Math.PI * 2); ctx.fill();
      text("威亞操作台", CO.x, CO.y - 50, S.ph === "talk" ? "#ffd84a" : "#8a8a92", 12, 900);
      // 結束後：往外面的出口
      if (S.ph === "done") { const X = MAP.exitDoor; ctx.fillStyle = "#3a3020"; ctx.fillRect(X.x - 12, X.y - 60, 24, 120); text("出口", X.x + 30, X.y - 70, "#ffd84a", 12, 900); }
    }
    function drawTop(now) {
      // 鋼索往下伸
      const hookY = PU.y + (RA.y - 230 - PU.y) * S.cable;
      const mothY = RA.y - 30 - S.lift * 140;
      if (S.ph === "talk" || S.ph === "hooked" || (S.ph === "burst" && S.burstT < 1.2)) {
        if (S.cable > 0) { ctx.strokeStyle = "#c8ccd4"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(PU.x, PU.y); ctx.lineTo(PU.x, hookY); ctx.stroke(); ctx.fillStyle = "#8a8a92"; ctx.fillRect(PU.x - 6, hookY - 4, 12, 10); }
        const shake = S.ph === "burst" ? Math.sin(now / 20) * 6 : S.ph === "hooked" ? Math.sin(now / 40) * 2 : 0;
        K.robbie(RA.x + shake, RA.y, 0.8, now, { face: S.ph === "burst" ? "crack" : S.ph === "hooked" ? "surprise" : "happy" });
      } else if (S.ph === "burst" || S.ph === "boss") {
        ctx.strokeStyle = "#c8ccd4"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(PU.x, PU.y); ctx.lineTo(PU.x, mothY - 40); ctx.stroke();
        K.moth(RA.x - 40, mothY, 0.55, now, { dir: 1, neck: Math.min(1, S.ph === "boss" ? 1 : (S.burstT - 1.2) / 1.2), wing: 1, look: 0.6, spit: 0.8 });
        if (S.ph === "boss") text("（點洛比：開始最後一個遊戲）", RA.x, RA.y + 70, "#ffd84a", 13, 900);
      } else if (S.ph === "award" || S.ph === "done") {
        // 穿著洛比布偶裝的工作人員
        K.robbie(MAP.podium.x, MAP.podium.y + 40, 0.7, now, { face: "happy" });
        text(S.ph === "award" ? "（點他：領獎）" : "穿著洛比布偶裝的工作人員", MAP.podium.x, MAP.podium.y + 64, "#c8c0b0", 12, 900);
      }
      for (const p of S.shards) { ctx.fillStyle = p.col; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillRect(-8, -5, 16, 10); ctx.restore(); }
      if (S.act) { const k = S.act.t / S.act.dur; ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(me.x - 50, me.y - 64, 100, 12); ctx.fillStyle = "#ffd84a"; ctx.fillRect(me.x - 48, me.y - 62, 96 * k, 8); text("操控威亞", me.x, me.y - 74, "#ffd84a", 12, 900); }
    }
    function click(p) {
      if (S.act || S.ph === "hooked" || S.ph === "burst") return true;
      if (S.ph === "talk" && BK.hit(p, CO, 70)) { BK.reach({ x: CO.x - 60, y: CO.y }, 40, operate); return true; }
      if (S.ph === "talk" && dist(p.x, p.y, RA.x, RA.y - 90) < 90) { toast("洛比：「不是洛比啦！是那邊的機器！紅色的按鈕！」"); return true; }
      if (S.ph === "boss" && dist(p.x, p.y, RA.x, RA.y - 170) < 140) { api.questBattle(FIGHT); return true; }
      if ((S.ph === "award") && dist(p.x, p.y, MAP.podium.x, MAP.podium.y - 40) < 90) { BK.reach({ x: MAP.podium.x, y: MAP.podium.y + 110 }, 60, () => (Q.awardIntro ? pick() : awardIntro())); return true; }
      if (S.ph === "done") {
        if (dist(p.x, p.y, MAP.podium.x, MAP.podium.y - 40) < 90) { toast("工作人員：「出口在左邊。……不要回頭。」"); return true; }
        const X = MAP.exitDoor;
        if (BK.hit(p, X, 60)) { BK.reach({ x: X.x + 40, y: X.y }, 40, () => { save(); api.changeScene(null, R.MAPS.LB51726.arrive, "海選現場"); }); return true; }
      }
      return false;
    }
    const speedMul = () => 1;
    function stageText(id, st) {
      if (id !== K.QID) return null;
      if (st?.type === "lbFinal") return S.ph === "talk" ? "最後一個遊戲：去右下角的威亞操作台，按紅色的按鈕" : null;
      if (st?.type === "boss" && st.room === "lbFinal") return "點洛比：開始最後一個遊戲";
      if (st?.type === "lbAward") return "頒獎典禮：點舞台中間的工作人員領獎";
      return null;
    }
    return { update, drawFloor, drawTop, click, speedMul, stageText, act, _lb: { S, Q } };
  }
})();
