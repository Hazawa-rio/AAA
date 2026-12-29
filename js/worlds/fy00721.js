/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/fy00721.js": "20261229200206" });
// #FY00721 妖精之泉（B 級；「劍與魔法的異世界」風格；使用者 12/26）
//   三件失物（鐵斧頭、木梳子、生鏽的劍）被哥布林偷走、碰過、丟在森林裡——主人說「被哥布林碰過的東西會被詛咒，去泉水洗一洗」
//   撿到失物 → 走到泉邊丟進去 → 妖精拿出三樣（真的＋兩樣更好的假貨）問「你掉的是哪一個？」（順序每次不同）
//     誠實（選你丟的那一樣）：拿回來（洗乾淨了）＋一點金幣 → 拿去還給主人
//     說謊：東西沉下去、被沖到森林的別處（要重新找），泉水裡爬出「貪心的代價」（寶箱怪＋哥布林）
//   正規化＝三件都還給主人（地圖的 normalized）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};

  R.WorldHooks.FY00721 = function (api) {
    const { MAP, trip, run, me, toast, save, dist, text, esc } = api;
    const ctx = api.ctx(), IS = R.Isekai, F = IS.D.fairy, SP = MAP.spring;
    trip.qdata = trip.qdata || {};
    const pickSpots = () => { const L = MAP.spots.map((_, i) => i).sort(() => Math.random() - 0.5); return Object.fromEntries(F.items.map((it, k) => [it.id, L[k]])); };
    const q = (trip.qdata.fy = trip.qdata.fy || { at: pickSpots(), have: [], clean: [], returned: [] });
    const item = (id) => F.items.find((x) => x.id === id);
    const onGround = (id) => !q.have.includes(id) && !q.clean.includes(id) && !q.returned.includes(id);

    // 回來時：說謊之後的那場戰鬥結束了
    if (q.liarBattle && run.lastBattle?.room === "isField" && run.lastBattle.at > (q.liarAt || 0)) { q.liarBattle = false; save(); }

    // 泉水擋路（橢圓）
    const blocked = (x, y, h) => Math.hypot((x - SP.x) / (SP.rx + h), (y - SP.y) / (SP.ry + h)) < 1;
    const nearSpring = () => Math.hypot((me.x - SP.x) / (SP.rx + 80), (me.y - SP.y) / (SP.ry + 80)) < 1;

    function askThrow() {
      if (!q.have.length) { api.dlg("妖精之泉", { name: "泉水", face: "泉", color: "#2a7ab8" }, "泉水很清，看得到底下的石頭。水面偶爾閃一下光——好像有誰在下面看著你。", "", "", true); return; }
      const opts = q.have.map((id) => `<button type="button" class="primary" data-act="fyThrow" data-id="${id}">把${esc(item(id).name)}丟進去</button>`).join("");
      api.dlg("妖精之泉", { name: "泉水", face: "泉", color: "#2a7ab8" }, "泉水很清。主人說過，被哥布林碰過的東西會被詛咒——在這裡洗一洗就好了。", opts, "", true);
    }
    let asking = null;
    function fairyAsk(id) {
      const it = item(id), choices = [it.name, ...it.fakes].sort(() => Math.random() - 0.5);
      asking = id; q.have = q.have.filter((x) => x !== id); save();
      const html = F.ask.replace("{a}", `「${choices[0]}」`).replace("{b}", `「${choices[1]}」`).replace("{c}", `「${choices[2]}」`);
      api.dlg("泉水的妖精", { name: "泉水的妖精", face: "妖", color: "#4ab8d8" }, html, choices.map((c) => `<button type="button" class="primary" data-act="fyAnswer" data-c="${esc(c)}">${esc(c)}</button>`).join(""), "", true);
      api.sfx?.("sounds/cangyou-bubbles.mp3");
    }
    function answer(c) {
      const id = asking; asking = null; if (!id) return;
      const it = item(id);
      if (c === it.name) {
        q.clean.push(id);
        const g = Math.round(F.gold[0] + Math.random() * (F.gold[1] - F.gold[0])); run.gold += g; api.renderHud(); save();
        api.dlg("泉水的妖精", { name: "泉水的妖精", face: "妖", color: "#4ab8d8" }, F.honest.replace("{real}", it.name) + `<br><small>（+${g} 金幣）</small>`, "", "", true);
      } else {
        // 說謊：沖到森林的別處（避開其他失物的位置）
        const used = Object.values(q.at); const free = MAP.spots.map((_, i) => i).filter((i) => !used.includes(i));
        q.at[id] = free[Math.floor(Math.random() * free.length)] ?? q.at[id];
        q.liarBattle = true; q.liarAt = Date.now(); save();
        api.dlg("泉水的妖精", { name: "泉水的妖精", face: "妖", color: "#4ab8d8" }, `${F.liar.replace("{real}", it.name)}<br><small>${F.lost.replace("{real}", it.name)}</small>`, `<button type="button" class="primary" data-act="fyGreed">迎戰！</button>`, "", true);
      }
    }
    function giveBack(n) {
      const it = F.items.find((x) => x.owner === n.id && q.clean.includes(x.id));
      if (!it) return false;
      q.clean = q.clean.filter((x) => x !== it.id); q.returned.push(it.id); save(); api.renderHud();
      const ln = (n.thanks || [F.returned.replace("{real}", it.name)]);
      api.dlg(n.name, n, ln.map((l) => esc(l)).join("<br>"), "", "", true);
      if (q.returned.length >= 3) setTimeout(() => toast("森林裡的空氣變得好清新——好像整片森林都被泉水洗過一遍"), 1200);
      return true;
    }

    function click(p) {
      if (Math.hypot((p.x - SP.x) / SP.rx, (p.y - SP.y) / SP.ry) < 1.1) { if (nearSpring()) askThrow(); else api.goTo({ x: SP.x, y: SP.y + SP.ry + 50 }, { type: "hook", reach: 40, fn: askThrow }); return true; }
      const n = MAP.npcs.find((m) => dist(m.x, m.y, p.x, p.y) < 26);
      if (n && F.items.some((x) => x.owner === n.id && q.clean.includes(x.id))) { if (dist(me.x, me.y, n.x, n.y) < 100) giveBack(n); else api.goTo(n, { type: "hook", reach: 70, fn: () => giveBack(n) }); return true; }
      return false;
    }
    function act(a, b) {
      if (a === "fyThrow") { api.closePanel(); setTimeout(() => fairyAsk(b.dataset.id), 250); return true; }
      if (a === "fyAnswer") { answer(b.dataset.c); return true; }
      if (a === "fyGreed") { api.closePanel(); setTimeout(() => api.ambushBattle("greed"), 200); return true; }
      return false;
    }
    function update() {
      for (const it of F.items) {
        if (!onGround(it.id)) continue;
        const P = MAP.spots[q.at[it.id]];
        if (P && dist(me.x, me.y, P.x, P.y) < 40) { q.have.push(it.id); save(); toast(`撿到了${it.name}——上面沾著哥布林的口水，摸起來冷冰冰的。去泉水洗一洗吧`); }
      }
    }
    function stageText() { return null; }

    // ===== 繪圖 =====
    function drawFloor(now, x0, y0) {
      IS.ground(ctx, "grass", x0, y0, 1280, 720, now);
      for (const P of MAP.paths) IS.ground(ctx, "dirt", P.x, P.y, P.w, P.h, now);
      IS.water(ctx, SP.x, SP.y, SP.rx, SP.ry, now, true);
      // 泉邊的石頭、花
      for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; IS.rock(ctx, SP.x + Math.cos(a) * (SP.rx + 30), SP.y + Math.sin(a) * (SP.ry + 22), 0.45, "#9a9488"); }
      IS.house(ctx, MAP.hut.x, MAP.hut.y, MAP.hut.w, MAP.hut.h, "#a8582a", "樵夫的小屋");
      IS.fire(ctx, 1560, 320, now, 0.8);
    }
    function draw(now) {
      // 失物：地上一閃一閃
      for (const it of F.items) {
        if (!onGround(it.id)) continue;
        const P = MAP.spots[q.at[it.id]]; if (!P) continue;
        ctx.fillStyle = `rgba(255,250,200,${0.35 + 0.35 * Math.sin(now / 250 + P.x)})`; ctx.beginPath(); ctx.arc(P.x, P.y, 22, 0, Math.PI * 2); ctx.fill();
        text(it.icon, P.x, P.y + 1, "#5a4a2a", 16, 900);
      }
      // 職業的特徵（畫在 NPC 的方塊上）
      for (const n of MAP.npcs) if (n.job) IS.person(ctx, n.x, n.y, n.job, n.color, n.face || n.name[0]);
      // 等著拿回失物的主人：頭上一個「！」
      for (const n of MAP.npcs) if (F.items.some((x) => x.owner === n.id && q.clean.includes(x.id))) text("！", n.x, n.y - 46 + Math.sin(now / 200) * 3, "#e8a020", 22, 900);
      // 泉水的妖精（帶著失物靠近時從水面浮起來）
      if (q.have.length && nearSpring()) { IS.person(ctx, SP.x, SP.y - 10 + Math.sin(now / 400) * 6, "fairy", "#4ab8d8", "妖", 20); text("把失物丟進泉水（點泉水）", SP.x, SP.y - 60, "#1a5a8a", 13, 900); }
    }
    function drawTop(now) {
      for (const t of MAP.trees) if (t.y > me.y - 400 && t.y < me.y + 500) IS.tree(ctx, t.x, t.y, t.s, t.k, now);
    }
    function mini(dot) {
      dot(SP.x, SP.y, 7, "#4ab8d8");
      for (const it of F.items) if (onGround(it.id) && q.seen?.includes(it.id)) { const P = MAP.spots[q.at[it.id]]; dot(P.x, P.y, 3, "#f2d048"); }
    }
    return { update, click, act, draw, drawFloor, drawTop, mini, blocked, stageText, _api: api, dbg: { q, answer, fairyAsk } };
  };
})();
