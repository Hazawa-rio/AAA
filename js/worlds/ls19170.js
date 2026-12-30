/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/ls19170.js": "20261230090410" });
// #LS19170 領袖聖域（S；使用者 12/29）：探索這一邊的玩法
//   純粹度（q.pure）：違反教義、確認信仰答錯會下降；抄經（元帥傳）、答對會上升；降到 0＝被判為異端（審判修士圍上來）
//   教義（q.doc）：鐘每 bell.every 秒響一次，換一組；常常推翻上一條（例如「不可往南走」→「不可往北走」）。純粹的定義由修女說了算
//   確認信仰：巡邏的修女靠近時攔下你——背誦教義／問答（選擇題）或跪下／走向元帥（動作檢查）
//   證據：純粹度夠，守在那裡的修女才讓你看（使用者：純粹度把控不足，直接影響能不能找到證據）
//   煽動：在講壇攤開證據（只有一次機會）；證據越多煽動越成功（使用者：能不能找到證據直接影響煽動程度）
//     成功／動搖／失敗 → 元帥的戰鬥（js/sanctum.js）、獎勵；失敗的話，打倒元帥之後信徒會群起攻擊
//   正規化＝打倒元帥
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const ID = "LS19170";
  const MAP = R.MAPS?.[ID];
  if (!MAP) return;
  const S = () => R.Sanctum;
  const D = () => S()?.D || R.Data?.get?.("sanctum") || {};
  const TAU = Math.PI * 2;
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const nEv = (q) => Object.keys(q?.ev || {}).length;

  MAP.normalized = (trip) => !!trip?.qdata?.[ID]?.won;
  MAP.normalizeProgress = (trip) => { const q = trip?.qdata?.[ID] || {}; return q.won ? 1 : Math.min(0.9, nEv(q) * 0.1 + (q.inciteDone ? 0.25 : 0)); };
  MAP.normalizeText = (trip) => {
    const q = trip?.qdata?.[ID] || {}, T = D().text || {};
    if (q.won) return T.goalWon || "元帥倒下了";
    return `${T.goal || ""}（證據 ${nEv(q)} / ${MAP.evidence.length}${q.inciteDone ? `；煽動：${{ success: "成功", shaken: "動搖", fail: "失敗" }[q.inciteTier] || ""}` : ""}）`;
  };

  R.WorldHooks[ID] = function (api) {
    const { me, run, trip, save, esc } = api, ctx = api.ctx();
    const DD = D(), T = DD.text || {}, RULES = DD.rules || {}, PU = DD.pure || {}, CK = DD.check || {};
    const q = (trip.qdata[ID] = trip.qdata[ID] || {});
    if (q.pure == null) q.pure = PU.start ?? 60;
    q.ev = q.ev || {}; q.old = q.old || []; q.door = q.door || {}; q.chest = q.chest || {};
    if (!q.doc?.length) q.doc = (DD.startRules || ["blackTile", "noSouth"]).slice();
    const clampP = () => { q.pure = Math.max(0, Math.min(PU.max ?? 100, Math.round(q.pure))); };
    const marshalWho = { name: "元帥", face: "帥", color: "#c8a040" };
    const nunWho = (name) => ({ name: name || "修女", face: "修", color: "#1a1a1e" });
    const quiet = () => q.inciteDone || q.won;      // 煽動之後：不再敲鐘、不再確認信仰

    // ===== 戰鬥回來 =====
    const pen = S()?.penTake?.() || 0;
    if (pen && !quiet()) { q.pure -= pen * (PU.violate ?? 5); clampP(); setTimeout(() => api.toast(`戰鬥中褻瀆了 ${pen} 次教義——純粹度 −${pen * (PU.violate ?? 5)}`), 600); }
    const LB = run.lastBattle;
    if (LB && LB.room === "lsField" && LB.at > (q.lastAt || 0)) {
      q.lastAt = LB.at;
      if (LB.variant === "lsHeretic" && LB.result === "win") { q.pure = Math.max(q.pure, PU.afterHeretic ?? 30); q.heretic = false; setTimeout(() => api.dlg("聖域", nunWho("門口的修女"), esc(T.hereticAfter || ""), "", "", true), 700); }
      if (LB.variant === "lsMarshal" && LB.result === "win" && !q.won) { q.won = true; setTimeout(winMarshal, 700); }
      if (LB.variant === "lsCrowd" && q.crowd === "pending") { q.crowd = "done"; if (LB.result === "win") setTimeout(() => api.dlg("聖域", { name: "大殿", face: "殿", color: "#6a4a3a" }, esc(T.crowdAfter || ""), "", "", true), 700); }
    }
    save();
    if (!q.seen) { q.seen = true; save(); setTimeout(() => api.dlg("領袖聖域", nunWho("門口的修女"), esc(T.intro || ""), "", "", true), 900); }

    function giveLoot(tier) {
      const L = (DD.loot || {})[tier] || [], got = [];
      const list = tier === "fail" ? (Math.random() < (DD.loot?.failChance ?? 0.5) ? ["lsMarshalMedal"] : []) : L;
      for (const id of list) {
        if (R.Items?.LIST?.[id]) { const g = R.Items.give(api.CH.id, id); got.push(g.ok ? (g.stashed ? g.text : `得到寶物：${R.Items.LIST[id].name}`) : g.text); }
        else if (api.BAG.add(run.items, id, 1)) got.push(`得到：${api.BAG.get(id)?.name || id}`);
      }
      save();
      return got.length ? got.join("<br>") : "（沒有拿到什麼）";
    }
    function winMarshal() {
      const tier = q.inciteTier || "fail";
      const msg = esc(T.win || "") + "<br><br>" + esc(T[{ success: "winSuccess", shaken: "winShaken", fail: "winFail" }[tier]] || "") + "<br><br>" + giveLoot(tier);
      if (tier === "fail") {
        q.crowd = "pending"; save();
        api.dlg("領袖聖域", marshalWho, msg, `<button type="button" class="primary" data-act="lsCrowd">迎戰</button>`, "", true);
        api.afterClose(() => { if (q.crowd === "pending") setTimeout(() => api.ambushBattle("lsCrowd"), 200); });
      } else api.dlg("領袖聖域", marshalWho, msg, "", "", true);
    }

    // ===== 純粹度、違反 =====
    const vioCd = {};
    let flash = 0, flashText = "";
    function violate(id, extra) {
      if (quiet() || chk) return;
      const now = performance.now();
      if ((vioCd[id] || 0) > now) return;
      vioCd[id] = now + 1500;
      q.pure -= PU.violate ?? 5; clampP(); save();
      flash = now; flashText = `褻瀆：${RULES[id]?.short || id}　純粹度 −${PU.violate ?? 5}`;
      api.sfx?.("sounds/slime-slam.mp3");
      hud();
      if (q.pure <= (PU.heretic ?? 0)) heretic();
    }
    function addPure(n, why) { q.pure += n; clampP(); save(); flash = performance.now(); flashText = `${why}　純粹度 ${n >= 0 ? "+" : ""}${n}`; hud(); if (q.pure <= (PU.heretic ?? 0)) heretic(); }
    function heretic() {
      if (q.heretic) return;
      q.heretic = true; save();
      api.dlg("聖域", nunWho("修女長"), esc(T.heretic || ""), `<button type="button" class="primary" data-close>……</button>`, "", true);
      api.afterClose(() => setTimeout(() => api.ambushBattle("lsHeretic"), 150));
    }

    // ===== 鐘、教義 =====
    let bellLeft = DD.bell?.every ?? 70;
    function bell() {
      const prev = q.doc.slice();
      q.old.push(...prev.filter((id) => !q.old.includes(id))); if (q.old.length > 12) q.old = q.old.slice(-12);
      q.doc = S().nextDoc(prev);
      const flipped = q.doc.some((id) => prev.some((p) => RULES[p]?.flip === id));
      save(); hud();
      api.sfx?.("sounds/passion-bell.mp3");
      api.toast(`${T.bell || "鐘響了。"}${q.doc.map((id) => `「${RULES[id].text}」`).join("、")}${flipped ? T.bellFlip || "" : ""}`);
    }

    // ===== 修女（巡邏、確認信仰）=====
    const nuns = (MAP.nuns || []).map((n) => ({ id: n.id, path: n.path, k: Math.random(), dir: 1, x: n.path[0][0], y: n.path[0][1], wait: 0 }));
    let chk = null, lastChk = performance.now() - 8000;
    function nunPos(n, dt) {
      if (n.wait > 0) { n.wait -= dt; return; }
      const [a, b] = n.path, L = dist(a[0], a[1], b[0], b[1]) || 1;
      n.k += (n.dir * 44 * dt) / L;
      if (n.k >= 1 || n.k <= 0) { n.k = Math.max(0, Math.min(1, n.k)); n.dir *= -1; n.wait = 1.5; }
      n.x = a[0] + (b[0] - a[0]) * n.k; n.y = a[1] + (b[1] - a[1]) * n.k;
    }
    function startCheck(n) {
      lastChk = performance.now();
      const kinds = ["recite", "cate", "kneel", "turn"], kind = kinds[Math.floor(Math.random() * kinds.length)];
      me.target = null; me.then = null;
      if (kind === "kneel" || kind === "turn") {
        const A0 = DD.acts?.[kind] || {}, sec = kind === "kneel" ? CK.kneel ?? 2.6 : CK.turnSec ?? 3.2;
        chk = { kind, n, t0: performance.now(), sec, x: me.x, y: me.y, text: A0.text, hint: (A0.hint || "").replace("{sec}", sec) };
        api.sfx?.("sounds/guan-chime.mp3");
        hud();
        return;
      }
      // 選擇題：背誦教義／問答
      let html, opts;
      if (kind === "recite") {
        const cur = q.doc[Math.floor(Math.random() * q.doc.length)];
        const old = q.old.filter((id) => !q.doc.includes(id)), fake = Object.keys(RULES).filter((id) => !q.doc.includes(id) && !old.includes(id));
        const wrong = [old[Math.floor(Math.random() * old.length)] || fake.splice(Math.floor(Math.random() * fake.length), 1)[0], fake[Math.floor(Math.random() * fake.length)]].filter(Boolean);
        const L = [{ t: RULES[cur].text, ok: true }, ...wrong.slice(0, 2).map((id) => ({ t: RULES[id].text, ok: false, old: old.includes(id) }))].sort(() => Math.random() - 0.5);
        chk = { kind, n, L, answered: false };
        html = esc(DD.recite?.q || "「背誦現在的教義。」"); opts = L;
      } else {
        const C = DD.catechism || [], c = C[Math.floor(Math.random() * C.length)];
        const L = c.a.map((t, i) => ({ t, ok: i === c.ok, bad: c.bad })).sort(() => Math.random() - 0.5);
        chk = { kind, n, L, answered: false };
        html = esc(`「${c.q}」`); opts = L;
      }
      api.dlg("確認信仰", nunWho("巡邏的修女"), html, opts.map((o, i) => `<button type="button" class="ghost" data-act="lsAns" data-i="${i}">${esc(o.t)}</button>`).join(""), "（答案照她們說的）", true);
      api.afterClose(() => { if (chk && !chk.answered && (chk.kind === "recite" || chk.kind === "cate")) { chk = null; addPure(-(PU.checkBad ?? 12), "不回答修女"); } });
    }
    function answer(i) {
      const c = chk; if (!c || c.answered) return;
      c.answered = true; chk = null;
      const o = c.L[i];
      if (o.ok) { addPure(PU.checkOk ?? 6, "答對了"); api.dlg("確認信仰", nunWho("巡邏的修女"), esc("修女點了點頭，在本子上打了一個勾。"), "", "", true); }
      else { addPure(-(PU.checkBad ?? 12), "答錯了"); api.dlg("確認信仰", nunWho("巡邏的修女"), esc(c.kind === "recite" ? (o.old ? DD.recite?.bad : DD.recite?.badFake) || "" : o.bad || ""), "", "", true); }
    }
    function tickCheck(now) {
      const c = chk; if (!c || (c.kind !== "kneel" && c.kind !== "turn")) return;
      const el = (now - c.t0) / 1000;
      if (c.kind === "kneel") {
        if (dist(me.x, me.y, c.x, c.y) > 6) { chk = null; addPure(-(PU.checkBad ?? 12), "沒有跪好"); api.toast(DD.acts?.kneel?.bad || ""); return; }
        me.target = null;
        if (el >= c.sec) { chk = null; addPure(PU.checkOk ?? 6, "跪得很好"); api.toast(DD.acts?.kneel?.ok || ""); }
      } else {
        if (c.y - me.y >= (CK.turnDist ?? 90)) { chk = null; addPure(PU.checkOk ?? 6, "走向元帥"); api.toast(DD.acts?.turn?.ok || ""); return; }
        if (el >= c.sec) { chk = null; addPure(-(PU.checkBad ?? 12), "猶豫了"); api.toast(DD.acts?.turn?.bad || ""); }
      }
    }

    // ===== 證據、講壇、聖所 =====
    function evidence(e) {
      const E0 = DD.evidence?.[e.id] || {};
      if (q.ev[e.id]) return api.toast(`「${E0.name}」已經看過了`);
      if (q.inciteDone) return api.toast("已經來不及了");
      q.ev[e.id] = true; save(); api.renderHud?.();
      api.sfx?.("sounds/guan-chime.mp3");
      api.dlg(E0.name, { name: E0.name, face: "證", color: "#8a6a3a" }, esc(E0.text || "") + `<br><br>（證據 ${nEv(q)} / ${MAP.evidence.length}）`, "", "", true);
    }
    // ===== 藏證據的房間：門口的修女看純粹度；房間裡有守衛和寶盒（使用者 12/29）=====
    const doorOpen = (r) => r.open || quiet() || q.door[r.id] || q.pure >= (DD.evidence?.[r.id]?.need || 50);
    const inRect = (r, x, y) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h;
    let denyAt = 0;
    function tickRooms(now) {
      for (const r of MAP.rooms) {
        if (r.open) continue;
        const E0 = DD.evidence?.[r.id] || {}, d = r.door, near = dist(me.x, me.y, d.x + d.w / 2, d.y + d.h / 2) < 80;
        if (!q.door[r.id] && inRect(r, me.x, me.y)) { q.door[r.id] = true; save(); if (!quiet()) api.toast((DD.door?.enter || "{guard}：{ok}").replace("{guard}", E0.guard || "修女").replace("{ok}", E0.ok || "")); }
        if (near && !doorOpen(r) && now - denyAt > 3500) { denyAt = now; api.toast((DD.door?.deny || "{guard}：{deny}").replace("{guard}", E0.guard || "修女").replace("{deny}", (E0.deny || "").replace("{need}", E0.need)) + `（現在 ${q.pure}）`); }
      }
    }
    function openChest(c) {
      if (q.chest[c.id]) return api.toast(DD.chest?.empty || "寶盒是空的。");
      q.chest[c.id] = true;
      api.sfx?.("sounds/guan-chime.mp3");
      const mk = R.Engravings?.trigger?.(api.CH.id, "lsChest", { world: ID });
      const L = DD.chest?.loot || [], tot = L.reduce((a, x) => a + (x.w || 1), 0);
      let r0 = Math.random() * tot, pick = L[L.length - 1];
      for (const x of L) { r0 -= x.w || 1; if (r0 <= 0) { pick = x; break; } }
      let got;
      if (pick?.gold) { const g = Math.round(pick.gold[0] + Math.random() * (pick.gold[1] - pick.gold[0])); run.gold += g; got = `${g} 金幣`; }
      else if (pick?.item) got = api.BAG.add(run.items, pick.item, 1) ? (api.BAG.get(pick.item)?.name || pick.item) : "（行囊滿了，放不下）";
      save(); api.renderHud?.();
      if (mk) api.dlg("寶盒", { name: "寶盒", face: "盒", color: "#c8a040" }, esc(DD.chest?.open || "") + `<br><br>寶盒底下壓著一張刻印——【${esc(mk.name)}】（${esc(R.Engravings.rarity(mk.rarity).name)}）<br>還有：${esc(got || "")}`, "", "", true);
      else api.toast(`${DD.chest?.open || ""}得到：${got || "什麼也沒有"}`);
    }
    // ===== 抄經（使用者 12/30：跪墊刷純粹度不夠獨裁 → 抄寫經文＝元帥的自傳）=====
    //   一頁三句、每句一個空格；有的空格跟著現在的教義改（交出去那一刻的教義才算）；抄的時候鐘照樣會響、修女會突然訓話（幾秒內要回）
    const CP = DD.copy || {};
    const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const rnd = (a, b) => a + Math.random() * (b - a);
    let cp = null, cpTimer = null, cpLast = 0;
    function makePage() {
      const n = CP.lines || 3, dep = shuffle(CP.dep || []).slice(0, 1 + Math.floor(Math.random() * 2)), plain = shuffle(CP.plain || []).slice(0, Math.max(0, n - dep.length));
      return shuffle([...dep.map((d) => ({ d, t: d.t, o: shuffle(d.o), sel: -1 })), ...plain.map((p0) => ({ p: p0, t: p0.t, o: shuffle(p0.o), ok: p0.o[p0.ok], sel: -1 }))]);
    }
    const depAns = (d) => { const a = Object.entries(d.rules || {}).filter(([id]) => q.doc.includes(id)).map(([, v]) => v); return a.length ? a : [d.none]; };
    const lineOk = (L0) => L0.sel >= 0 && (L0.d ? depAns(L0.d).includes(L0.o[L0.sel]) : L0.o[L0.sel] === L0.ok);
    function openCopy() {
      if (quiet()) return api.toast("沒有人在看了。");
      cp = { page: makePage(), lect: null, nextLect: performance.now() + rnd(...(CP.lectureEvery || [7, 13])) * 1000, msg: CP.intro || "", pages: 0 };
      cpLast = performance.now();
      renderCopy();
      clearInterval(cpTimer); cpTimer = setInterval(tickCopy, 250);
    }
    function closeCopy() { clearInterval(cpTimer); cpTimer = null; if (cp?.lect) addPure(-(CP.lectureBad ?? 7), "不理修女的訓話"); cp = null; hud(); }
    function renderCopy() {
      if (!cp) return;
      const docs = q.doc.map((id) => `<b>${esc(RULES[id]?.short || id)}</b>`).join("・");
      const lines = cp.page.map((L0, li) => {
        const [a, b] = L0.t.split("{}"), fill = L0.sel >= 0 ? `<u>${esc(L0.o[L0.sel])}</u>` : `<u class="ls-blank">　　　　</u>`;
        return `<div class="ls-cp-line"><p>${esc(a)}${fill}${esc(b || "")}</p><div>${L0.o.map((o, oi) => `<button type="button" class="ghost${L0.sel === oi ? " on" : ""}" data-act="lsCp" data-l="${li}" data-o="${oi}">${esc(o)}</button>`).join("")}</div></div>`;
      }).join("");
      const lect = cp.lect ? `<div class="ls-cp-lect"><p>${esc(cp.lect.L.say)}<small>（<span id="lsCpLec">${Math.ceil((cp.lect.until - performance.now()) / 1000)}</span> 秒內回答）</small></p><div>${cp.lect.o.map((o, i) => `<button type="button" class="ghost" data-act="lsLec" data-i="${i}">${esc(o)}</button>`).join("")}</div></div>` : "";
      R.BoardUI.open(api, {
        title: "抄經——《元帥傳》", theme: "scroll", cls: "ls-cp",
        who: { name: "身後的修女", face: "修", color: "#1a1a1e" }, text: esc(cp.msg || ""),
        body: `<div class="ls-cp-doc">現在的教義：${docs}　<small>鐘 <span id="lsCpBell">${Math.ceil(bellLeft)}</span> 秒</small><br><small>${esc(CP.rule || "")}</small></div>${lect}<div class="ls-cp-page">${lines}</div>`,
        foot: `<span>純粹度 <b>${q.pure}</b>　抄完 ${cp.pages} 頁</span><button type="button" class="primary" data-act="lsCpSubmit">交出這一頁</button>`,
      });
      api.afterClose(() => { if (cp) closeCopy(); });
    }
    function tickCopy() {
      if (!cp) return;
      const now = performance.now(), dt = Math.min(1, (now - cpLast) / 1000); cpLast = now;
      let re = false;
      if ((bellLeft -= dt) <= 0) { bellLeft = DD.bell?.every ?? 70; bell(); cp.msg = `${T.bell || "鐘響了。"}${q.doc.map((id) => `「${RULES[id].text}」`).join("、")}——抄好的那幾格，要照新的教義改。`; re = true; }
      if (!cp.lect && now >= cp.nextLect) { const L0 = (CP.lectures || [])[Math.floor(Math.random() * (CP.lectures || []).length)]; if (L0) { cp.lect = { L: L0, o: shuffle(L0.a), until: now + (CP.lectureSec ?? 6) * 1000 }; api.sfx?.("sounds/guan-chime.mp3"); re = true; } }
      if (cp.lect && now >= cp.lect.until) { cp.lect = null; cp.nextLect = now + rnd(...(CP.lectureEvery || [7, 13])) * 1000; addPure(-(CP.lectureBad ?? 7), "沒有回應修女"); cp.msg = "修女等了很久，你一句話也沒說。她在本子上記了一筆。"; re = true; }
      if (re) renderCopy();
      else { const b0 = document.getElementById("lsCpBell"); if (b0) b0.textContent = Math.ceil(bellLeft); const l0 = document.getElementById("lsCpLec"); if (l0 && cp.lect) l0.textContent = Math.max(0, Math.ceil((cp.lect.until - now) / 1000)); }
    }
    function copyPick(li, oi) { if (!cp?.page[li]) return; cp.page[li].sel = oi; renderCopy(); }
    function lectAnswer(i) {
      if (!cp?.lect) return;
      const L0 = cp.lect.L, ok = cp.lect.o[i] === L0.a[L0.ok];
      cp.lect = null; cp.nextLect = performance.now() + rnd(...(CP.lectureEvery || [7, 13])) * 1000;
      if (ok) { addPure(CP.lectureOk ?? 3, "回應修女"); cp.msg = "修女沒有再說什麼，退回了你身後。"; }
      else { addPure(-(CP.lectureBad ?? 7), "頂撞修女"); cp.msg = "修女的戒尺敲在桌上：「再說一次？」"; }
      renderCopy();
    }
    function copySubmit() {
      if (!cp) return;
      if (cp.page.some((L0) => L0.sel < 0)) { cp.msg = "還有空格沒有抄完。"; return renderCopy(); }
      const good = cp.page.filter(lineOk).length, bad = cp.page.length - good;
      const d = good * (CP.ok ?? 4) - bad * (CP.bad ?? 6) + (bad === 0 ? CP.page ?? 6 : 0);
      addPure(d, "抄經");
      cp.pages++;
      cp.msg = `${bad ? CP.submitBad || "" : CP.submitOk || ""}（對 ${good}、錯 ${bad}：純粹度 ${d >= 0 ? "+" : ""}${d}）${bad ? "——錯的是：" + cp.page.filter((L0) => !lineOk(L0)).map((L0) => L0.t.replace("{}", "＿＿")).join("／") : ""}`;
      cp.page = makePage();
      api.sfx?.(bad ? "sounds/slime-slam.mp3" : "sounds/guan-chime.mp3");
      renderCopy();
    }
    // ===== 講壇：煽動（使用者 12/30：攤開證據不要十幾頁對話，做成獨有的介面）=====
    let ic = null;
    const tierOf = (n) => { const need = DD.incite?.need || { success: 5, shaken: 3 }; return n >= need.success ? "success" : n >= need.shaken ? "shaken" : "fail"; };
    const TIER = { success: "成功", shaken: "信徒動搖了", fail: "失敗" };
    function pulpit() {
      if (q.inciteDone) return api.toast(T.pulpitLocked || "");
      if (!nEv(q)) return api.toast(T.pulpitNone || "");
      ic = { shown: [], msg: DD.incite?.confirm || "" };
      renderIncite();
    }
    function renderIncite() {
      const I = DD.incite || {}, need = I.need || { success: 5, shaken: 3 }, tot = MAP.evidence.length;
      const got = MAP.evidence.filter((e) => q.ev[e.id]);
      const pct = (ic.shown.length / tot) * 100, done = q.inciteDone;
      const meter = `<div class="ls-ic-meter"><i style="width:${pct}%"></i><b style="left:${(need.shaken / tot) * 100}%">動搖</b><b style="left:${(need.success / tot) * 100}%">倒戈</b></div>`;
      const cards = got.map((e) => {
        const E0 = DD.evidence[e.id], on = ic.shown.includes(e.id);
        return `<div class="ls-ic-card${on ? " on" : ""}"><h4>${esc(E0.name)}</h4>${on ? `<p>${esc(E0.short || "")}</p><em>${esc(E0.react || "")}</em>` : done ? `<p class="muted">（沒有攤開）</p>` : `<button type="button" class="primary" data-act="lsIcShow" data-id="${e.id}">攤開</button>`}</div>`;
      }).join("") + Array.from({ length: tot - got.length }, () => `<div class="ls-ic-card none"><h4>？？？</h4><p class="muted">沒有找到的證據</p></div>`).join("");
      const res = done ? `<div class="ls-ic-res ${q.inciteTier}"><b>煽動${TIER[q.inciteTier]}</b><p>${esc(I.short?.[q.inciteTier] || "")}</p><small>${esc(I.after?.[q.inciteTier] || "")}</small></div>` : "";
      R.BoardUI.open(api, {
        title: "講壇", theme: "pulpit", cls: "ls-ic",
        who: { name: done ? "大殿" : "講壇", face: done ? "殿" : "壇", color: "#8a2a1a" }, text: esc(ic.msg || ""),
        body: `${meter}${res}<div class="ls-ic-cards">${cards}</div>`,
        foot: done ? `<span></span><button type="button" class="primary" data-close>走下講壇</button>` : `<small>${esc(I.board || "")}</small>${ic.shown.length ? `<button type="button" class="ghost" data-act="lsIcEnd">結束演說</button>` : `<button type="button" class="ghost" data-close>再找找</button>`}`,
      });
      api.afterClose(() => { if (ic && ic.shown.length && !q.inciteDone) finishIncite(true); ic = null; });
    }
    function showEv(id) {
      if (!ic || q.inciteDone || ic.shown.includes(id) || !q.ev[id]) return;
      ic.shown.push(id); q.inciteStarted = true; save();
      ic.msg = DD.evidence[id].react || DD.incite?.react0 || "";
      api.sfx?.("sounds/guan-chime.mp3");
      if (ic.shown.length >= nEv(q)) return finishIncite(false);
      renderIncite();
    }
    function finishIncite(silent) {
      const tier = tierOf(ic.shown.length);
      q.inciteDone = true; q.inciteTier = tier; chk = null; save(); api.resetPaths?.(); hud();
      api.sfx?.("sounds/passion-bell.mp3");
      if (silent) return api.toast(`煽動${TIER[tier]}——${DD.incite?.after?.[tier] || ""}`);
      ic.msg = DD.incite?.[tier] || "";
      renderIncite();
    }
    function challenge() {
      if (q.won) return api.toast(T.done || "");
      api.dlg("元帥", marshalWho, esc(T.warn || ""), `<button type="button" class="primary" data-act="lsFight">開戰</button><button type="button" class="ghost" data-close>先準備一下</button>`, "", true);
    }

    // ===== 畫面上的提示（純粹度、教義、鐘、修女的命令）=====
    let el = document.getElementById("lsHud");
    if (!el) { el = document.createElement("div"); el.id = "lsHud"; el.className = "ls-hud"; document.body.appendChild(el); }
    function hud() {
      if (q.won || api.isBusy()) { el.style.display = "none"; return; }      // 對話框開著的時候先藏起來（會擋到）
      el.style.display = "";
      const pct = Math.round((q.pure / (PU.max ?? 100)) * 100), col = q.pure >= 75 ? "#e8c050" : q.pure >= 40 ? "#c8b890" : "#e8402a";
      const docs = quiet() ? `煽動${{ success: "成功", shaken: "：信徒動搖了", fail: "失敗" }[q.inciteTier] || ""}——到聖所找元帥` : q.doc.map((id) => esc(RULES[id]?.short || id)).join("・");
      const order = chk ? `<div class="ls-order">${esc(chk.text || "")}<small>${esc(chk.hint || "")}</small></div>` : "";
      const fl = performance.now() - flash < 1800 ? `<div class="ls-flash">${esc(flashText)}</div>` : "";
      el.innerHTML = `${order}<div class="ls-row"><b>純粹度</b><span class="ls-bar"><i style="width:${pct}%;background:${col}"></i></span><b style="color:${col}">${q.pure}</b><span class="ls-doc">${quiet() ? "" : "教義："}${docs}</span>${quiet() ? "" : `<span class="ls-bell">鐘 ${Math.ceil(bellLeft)}s</span>`}</div>${fl}`;
    }
    hud();
    let hudT = 0;
    const hudTimer = setInterval(hud, 300);      // 對話框開著的時候 update 不會跑：另外用計時器更新（藏起來／顯示）

    // ===== 每一格 =====
    let last = { x: me.x, y: me.y }, still = 0, south = 0, north = 0, stopT = -1, plainWalk = false;
    // 黑白磚（使用者 12/29：走路沒辦法避免走到，判定不合理）→ 只算「自己點地板走過去、停在那裡」：走路經過不算，
    //   走去互動（抄經台、講壇、證據、寶盒、門）停下來不算；紅毯和房間裡不是黑白磚。腳下和要去的那一格會框出來（紅＝汙穢）
    const tileOf = (x, y) => { const N0 = MAP.NAVE; if (!(x > N0.x && x < N0.x + N0.w && y > N0.y && y < N0.y + N0.h)) return null; if (Math.abs(x - 1200) < 60) return "carpet"; if (MAP.rooms.some((r) => inRect(r, x, y))) return null; return S().isBlack(x, y) ? "black" : "white"; };
    const tileBad = (k) => (k === "black" && q.doc.includes("blackTile")) || (k === "white" && q.doc.includes("whiteTile"));
    function update(dt, now) {
      dt = Math.min(0.1, dt || 0.016); now = now ?? performance.now();
      for (const n of nuns) if (!(chk && chk.n === n)) nunPos(n, dt);
      if ((hudT -= dt) <= 0) { hudT = 0.25; hud(); }
      if (q.won) return;
      // 聖所：煽動之後走到元帥面前
      if (q.inciteDone && dist(me.x, me.y, MAP.marshal.x, MAP.marshal.y) < 190 && !api.isBusy() && !warned) { warned = true; challenge(); }
      if (!api.isBusy()) for (const r of MAP.rooms) if (!q.door[r.id] && inRect(r, me.x, me.y)) { q.door[r.id] = true; save(); }
      if (quiet() || api.isBusy()) { last = { x: me.x, y: me.y }; return; }      // 對話中：時間不算、不算違反
      if ((bellLeft -= dt) <= 0) { bellLeft = DD.bell?.every ?? 70; bell(); }
      tickCheck(now); tickRooms(now);
      // 移動的紀錄
      const dx = me.x - last.x, dy = me.y - last.y, moved = Math.hypot(dx, dy) > 0.5;
      last = { x: me.x, y: me.y };
      if (chk) { still = 0; south = north = 0; return; }       // 修女在看著／禱告中：照修女說的做，不算違反
      if (moved) still = 0; else still += dt;
      if (dy > 0) { south += dy; north = 0; } else if (dy < 0) { north -= dy; south = 0; }
      if (south >= 90) { south = 0; if (q.doc.includes("noSouth")) violate("noSouth"); }
      if (north >= 90) { north = 0; if (q.doc.includes("noNorth")) violate("noNorth"); }
      if (q.doc.includes("sloth") && still >= 6) { still = 0; violate("sloth"); }
      if (me.target) { plainWalk = !me.then; stopT = -1; }
      else if (moved) stopT = -1;
      else if (stopT < 0 && plainWalk) { stopT = 0; plainWalk = false; }
      if (stopT >= 0 && !moved) { stopT += dt; if (stopT >= 1.0) { stopT = -1; const k = tileOf(me.x, me.y); if (tileBad(k)) violate(k === "black" ? "blackTile" : "whiteTile"); } }
      // 修女
      if (now - lastChk > (CK.every ?? 22) * 1000) for (const n of nuns) if (dist(me.x, me.y, n.x, n.y) < (CK.reach ?? 120)) { startCheck(n); break; }
    }
    let warned = false;

    // ===== 畫 =====
    const rr = (...a) => S().rr(ctx, ...a);
    function drawFloor(now) {
      const c = ctx, W = MAP.w, H = MAP.h, N0 = MAP.NAVE, TL = S().TILE;
      c.fillStyle = "#1a1416"; c.fillRect(0, 0, W, H);
      // 前庭廣場：石板
      c.fillStyle = "#8a8478"; c.fillRect(120, MAP.wallS + 40, W - 240, H - MAP.wallS - 100);
      c.strokeStyle = "rgba(60,50,40,.35)"; c.lineWidth = 2; for (let y = MAP.wallS + 40; y < H - 60; y += 60) { c.beginPath(); c.moveTo(120, y); c.lineTo(W - 120, y); c.stroke(); for (let x = 120 + ((y / 60) % 2) * 45; x < W - 120; x += 90) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 60); c.stroke(); } }
      c.fillStyle = "rgba(150,20,20,.6)"; c.fillRect(1140, MAP.wallS + 40, 120, H - MAP.wallS - 100);      // 紅毯從廣場一路鋪進去
      // 教堂裡：黑白方磚
      // 方磚對齊判定用的格子（從 0 開始每 TL 一格），超出大殿的部分切掉
      for (let gy = Math.floor(N0.y / TL) * TL; gy < N0.y + N0.h; gy += TL) for (let gx = Math.floor(N0.x / TL) * TL; gx < N0.x + N0.w; gx += TL) {
        const x0 = Math.max(gx, N0.x), y0 = Math.max(gy, N0.y), x1 = Math.min(gx + TL, N0.x + N0.w), y1 = Math.min(gy + TL, N0.y + N0.h);
        c.fillStyle = S().isBlack(gx + 1, gy + 1) ? "#2a2628" : "#d8d2c4"; c.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
      c.fillStyle = "rgba(150,20,20,.55)"; c.fillRect(1140, N0.y, 120, N0.h);
      // 東邊：元帥官邸的庭院（碎石＋修剪過的樹籬）
      const CW = MAP.CW || 2280; c.fillStyle = "#5a5a4a"; c.fillRect(CW + 40, 160, W - 120 - CW - 40, MAP.wallS + 40 - 160);
      c.fillStyle = "rgba(255,255,255,.05)"; for (let y = 180; y < MAP.wallS; y += 26) for (let x = CW + 60 + ((y / 26) % 2) * 13; x < W - 140; x += 26) c.fillRect(x, y, 3, 3);
      c.fillStyle = "#2e4a2a"; for (let y = 200; y < MAP.wallS - 40; y += 160) { rr(CW + 70, y, 30, 110, 10); c.fill(); }
      for (const r of MAP.rooms) { c.fillStyle = r.open ? "#3a2e22" : "#2a1a16"; c.fillRect(r.x, r.y, r.w, r.h); c.fillStyle = r.open ? "rgba(200,170,110,.12)" : "rgba(120,20,20,.35)"; c.fillRect(r.x + 40, r.y + 40, r.w - 80, r.h - 80); }      // 房間：暗色的地板、紅地毯（抄經室：木地板）
      // 彩繪玻璃的光（元帥的事蹟）
      for (const [x, col] of [[500, "rgba(200,60,60,.10)"], [1200, "rgba(230,190,80,.12)"], [1900, "rgba(60,90,200,.10)"]]) { c.fillStyle = col; c.beginPath(); c.moveTo(x - 80, N0.y); c.lineTo(x + 80, N0.y); c.lineTo(x + 220, N0.y + N0.h); c.lineTo(x - 220, N0.y + N0.h); c.closePath(); c.fill(); }
      // 北邊三個房間
      c.fillStyle = "#3a1e1e"; c.fillRect(120, 160, 680, MAP.wallN - 160);      // 宴會廳：紅地毯
      c.fillStyle = "#2a2018"; c.fillRect(840, 160, 720, MAP.wallN - 160);      // 聖所
      c.fillStyle = "#3a2a1a"; c.fillRect(1600, 160, 680, MAP.wallN - 160);     // 書房：木地板
      c.strokeStyle = "rgba(0,0,0,.25)"; for (let y = 160; y < MAP.wallN; y += 40) { c.beginPath(); c.moveTo(1600, y); c.lineTo(2280, y); c.stroke(); }
      c.fillStyle = "rgba(150,20,20,.6)"; c.fillRect(1140, 160, 120, MAP.wallN - 160);
      // 牆
      c.fillStyle = "#4a3a34"; for (const s of MAP.solids) if (!MAP.pillars.includes(s) && !MAP.pews.includes(s) && !s.pulpit) c.fillRect(s.x, s.y, s.w, s.h);
      c.fillStyle = "#6a5a50"; for (const s of MAP.solids) if (!MAP.pillars.includes(s) && !MAP.pews.includes(s) && !s.pulpit) c.fillRect(s.x, s.y, s.w, 8);
      // 元帥的肖像（掛在牆上）
      for (const x of [260, 660, 1740, 2140]) portrait(c, x, MAP.wallN + 52);
      for (const x of [300, 700, 1700, 2100]) portrait(c, x, MAP.wallS - 30);
      // 柱子、長椅
      for (const p of MAP.pillars) { c.fillStyle = "#8a8070"; c.fillRect(p.x, p.y, p.w, p.h); c.fillStyle = "#a89c88"; c.fillRect(p.x, p.y, p.w, 8); }
      for (const p of MAP.pews) { c.fillStyle = "#5a3a22"; rr(p.x, p.y, p.w, p.h, 6); c.fill(); c.fillStyle = "#3a2414"; c.fillRect(p.x, p.y, p.w, 8); }
      // 聖所的門
      if (!q.inciteDone) { const g = MAP.gate; c.fillStyle = "#c8a040"; c.fillRect(g.x, g.y, g.w, g.h); c.strokeStyle = "#6a4a10"; c.lineWidth = 3; c.strokeRect(g.x, g.y, g.w, g.h); S().medal(c, g.x + g.w / 2, g.y + g.h / 2, 16); }
      // 宴會廳的長桌、書房的書桌之類的擺設
      c.fillStyle = "#6a3a1e"; rr(200, 300, 520, 60, 8); c.fill(); c.fillStyle = "#e8c050"; for (let k = 0; k < 8; k++) { c.beginPath(); c.arc(230 + k * 65, 330, 9, 0, TAU); c.fill(); }
      c.fillStyle = "#c8a040"; for (const [x, y] of [[1000, 260], [1400, 260]]) { c.fillRect(x - 4, y, 8, 60); c.beginPath(); c.arc(x, y - 6, 9, 0, TAU); c.fill(); }      // 聖所的金燭台
    }
    function portrait(c, x, y) {
      c.fillStyle = "#c8a040"; c.fillRect(x - 28, y - 36, 56, 64); c.fillStyle = "#3a4a2a"; c.fillRect(x - 22, y - 30, 44, 52);
      c.fillStyle = "#c8b890"; c.fillRect(x - 10, y - 14, 20, 20); c.fillStyle = "#2a3a1a"; c.fillRect(x - 14, y - 24, 28, 10); S().medal(c, x, y - 19, 4);
    }
    function draw(now) {
      const c = ctx;
      // 房間的名牌、抄經台
      for (const r of MAP.rooms) if (r.label && (r.open || quiet()) && dist(me.x, me.y, r.door.x, r.door.y) < 520) api.text(r.label, r.door.x + r.door.w / 2, r.side === "n" ? r.door.y - 70 : r.side === "s" ? r.door.y + 80 : r.door.y - 18, "#f4e8d0", 13, 900);
      for (const k of MAP.desks) {
        c.fillStyle = "#5a3a1e"; rr(k.x - 40, k.y - 18, 80, 36, 5); c.fill(); c.fillStyle = "#f4ecd8"; c.fillRect(k.x - 26, k.y - 14, 24, 26); c.fillRect(k.x + 2, k.y - 14, 24, 26); c.fillStyle = "#c8a040"; c.fillRect(k.x - 2, k.y - 15, 4, 28);
        c.strokeStyle = "#3a2a1a"; c.lineWidth = 1; for (let l = 0; l < 4; l++) { c.beginPath(); c.moveTo(k.x - 22, k.y - 8 + l * 6); c.lineTo(k.x - 6, k.y - 8 + l * 6); c.stroke(); }
        c.strokeStyle = "#e8e0d0"; c.lineWidth = 2; c.beginPath(); c.moveTo(k.x + 30, k.y - 20); c.lineTo(k.x + 16, k.y + 4); c.stroke();      // 羽毛筆
        if (!quiet() && dist(me.x, me.y, k.x, k.y) < 220) api.text("抄經台（抄寫元帥傳）", k.x, k.y - 30, "#f4e0c0", 11, 800);
      }
      // 講壇
      const P0 = MAP.pulpit; c.fillStyle = "#6a3a1e"; rr(P0.x - 50, P0.y - 20, 100, 44, 6); c.fill(); c.fillStyle = "#c8a040"; c.fillRect(P0.x - 50, P0.y - 20, 100, 6); S().medal(c, P0.x, P0.y + 4, 9);
      if (!q.inciteDone && dist(me.x, me.y, P0.x, P0.y) < 300) api.text(nEv(q) ? `講壇（攤開證據 ${nEv(q)} 份）` : "講壇", P0.x, P0.y - 36, "#ffd890", 12, 900);
      // 證據：擺設＋守著的修女
      for (const e of MAP.evidence) {
        const E0 = DD.evidence?.[e.id] || {}, got = q.ev[e.id];
        evArt(c, e, now, got);
        if (!got && !q.inciteDone && dist(me.x, me.y, e.x, e.y) < 260) api.text(E0.name, e.x, e.y - 50, "#ffe8b0", 11, 900);
      }
      // 寶盒
      for (const ch of MAP.chests) chestArt(c, ch.x, ch.y, !!q.chest[ch.id], now);
      // 守門的修女（純粹度夠／進去過就讓開）
      if (!quiet()) for (const r of MAP.rooms) {
        const E0 = DD.evidence?.[r.id] || {}, ok = doorOpen(r);
        S().nun(c, r.nun.x, r.nun.y, 17, now, { eye: !ok });
        if (dist(me.x, me.y, r.nun.x, r.nun.y) < 300) api.text(ok ? `${E0.where || ""}` : `${E0.where || ""}（純粹度 ${E0.need}）`, r.nun.x, r.nun.y - 34, ok ? "#c8f0a0" : "#ffb0a0", 11, 900);
        if (!ok) { const d = r.door; c.strokeStyle = "rgba(255,120,100,.6)"; c.lineWidth = 3; c.setLineDash([6, 6]); c.strokeRect(d.x + 4, d.y + 4, d.w - 8, d.h - 8); c.setLineDash([]); }
      }
      // 元帥
      if (!q.won) { c.save(); if (!q.inciteDone) c.globalAlpha = 0.55; S().tank(c, MAP.marshal.x, MAP.marshal.y, 48, now, Math.atan2(me.y - MAP.marshal.y, me.x - MAP.marshal.x)); c.restore(); api.text("元帥・神座坦克", MAP.marshal.x, MAP.marshal.y - 110, "#ffe0a0", 14, 900); if (q.inciteDone && dist(me.x, me.y, MAP.marshal.x, MAP.marshal.y) < 360) api.text("走到他面前 ▲", MAP.marshal.x, MAP.marshal.y + 96, "#ffd890", 13, 900); }
      else { c.fillStyle = "#3a2a22"; rr(MAP.marshal.x - 70, MAP.marshal.y - 10, 140, 50, 8); c.fill(); c.fillStyle = "#9a7a20"; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(MAP.marshal.x - 50 + k * 25, MAP.marshal.y + 30 + (k % 2) * 8, 8, 0, TAU); c.fill(); } }
      // 巡邏的修女
      if (!quiet()) for (const n of nuns) { S().nun(c, n.x, n.y, 20, now, { eye: true }); if (chk && chk.n === n) { c.strokeStyle = "#e8c050"; c.lineWidth = 3; c.beginPath(); c.arc(n.x, n.y, 34 + Math.sin(now / 120) * 3, 0, TAU); c.stroke(); } }
      // 黑白磚：腳下和要去的那一格框起來（紅＝現在的教義說它是汙穢的）
      if (!quiet() && (q.doc.includes("blackTile") || q.doc.includes("whiteTile"))) {
        const TL = S().TILE, box = (x, y, dash) => { const k = tileOf(x, y); if (!k || k === "carpet") return; const bad = tileBad(k); c.strokeStyle = bad ? "rgba(232,40,30,.9)" : "rgba(120,220,140,.7)"; c.lineWidth = 3; if (dash) c.setLineDash([8, 6]); c.strokeRect(Math.floor(x / TL) * TL + 2, Math.floor(y / TL) * TL + 2, TL - 4, TL - 4); c.setLineDash([]); };
        box(me.x, me.y, false); if (me.target && !me.then) box(me.target.x, me.target.y, true);
      }
      // 命令中的提示圈
      if (chk && chk.kind === "kneel") { const k = Math.min(1, (now - chk.t0) / 1000 / chk.sec); c.strokeStyle = "#ffd890"; c.lineWidth = 4; c.beginPath(); c.arc(me.x, me.y, 36, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke(); }
      if (chk && chk.kind === "turn") { c.strokeStyle = "rgba(255,216,144,.7)"; c.lineWidth = 3; c.setLineDash([8, 8]); c.beginPath(); c.moveTo(chk.x - 60, chk.y - (CK.turnDist ?? 90)); c.lineTo(chk.x + 60, chk.y - (CK.turnDist ?? 90)); c.stroke(); c.setLineDash([]); api.text("走到線的北邊", chk.x, chk.y - (CK.turnDist ?? 90) - 12, "#ffd890", 12, 900); }
    }
    function chestArt(c, x, y, open, now) {
      c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(x, y + 16, 24, 7, 0, 0, TAU); c.fill();
      c.fillStyle = "#6a2a1a"; rr(x - 22, y - 8, 44, 24, 4); c.fill(); c.strokeStyle = "#e8c050"; c.lineWidth = 2.5; c.stroke();
      if (open) { c.fillStyle = "#4a1a10"; c.beginPath(); c.moveTo(x - 22, y - 8); c.lineTo(x + 22, y - 8); c.lineTo(x + 18, y - 26); c.lineTo(x - 18, y - 26); c.closePath(); c.fill(); c.stroke(); }
      else { c.fillStyle = "#7a3a22"; rr(x - 22, y - 18, 44, 12, 6); c.fill(); c.stroke(); c.fillStyle = "#e8c050"; c.fillRect(x - 4, y - 10, 8, 9); c.fillStyle = `rgba(255,220,120,${0.12 + 0.1 * Math.sin(now / 260 + x)})`; c.beginPath(); c.arc(x, y - 4, 30, 0, TAU); c.fill(); }
    }
    function evArt(c, e, now, got) {
      const x = e.x, y = e.y;
      if (e.art === "shelf") { c.fillStyle = "#4a2e1a"; c.fillRect(x - 50, y - 50, 100, 70); for (let k = 0; k < 3; k++) for (let j = 0; j < 7; j++) { c.fillStyle = ["#8a2a1a", "#2a4a6a", "#c8a040", "#3a5a2a"][(k + j) % 4]; c.fillRect(x - 44 + j * 13, y - 44 + k * 22, 10, 18); } }
      else if (e.art === "booth") { c.fillStyle = "#5a3a22"; c.fillRect(x - 46, y - 60, 92, 80); c.fillStyle = "#2a1a10"; c.fillRect(x - 36, y - 48, 30, 60); c.fillRect(x + 6, y - 48, 30, 60); c.fillStyle = "#c8a040"; c.fillRect(x - 3, y - 56, 6, 16); }
      else if (e.art === "chest") { for (let k = 0; k < 3; k++) { c.fillStyle = "#6a4a2a"; c.fillRect(x - 50 + k * 34, y - 20 - (k % 2) * 14, 30, 30); c.fillStyle = "#e8c050"; c.fillRect(x - 50 + k * 34, y - 8 - (k % 2) * 14, 30, 4); } }
      else if (e.art === "stair") { for (let k = 0; k < 4; k++) { c.fillStyle = `rgb(${50 - k * 8},${40 - k * 6},${36 - k * 6})`; c.fillRect(x - 46 + k * 6, y - 40 + k * 14, 92 - k * 12, 14); } c.fillStyle = "#6a1a2a"; for (let k = 0; k < 3; k++) { c.beginPath(); c.ellipse(x + 60, y - 30 + k * 22, 12, 9, 0, 0, TAU); c.fill(); } }
      else if (e.art === "table") { c.fillStyle = "#8a5a2a"; rr(x - 60, y - 24, 120, 40, 6); c.fill(); c.fillStyle = "#f4f0e6"; c.fillRect(x - 30, y - 18, 40, 26); c.fillStyle = "#6a1a2a"; c.beginPath(); c.arc(x + 30, y - 4, 9, 0, TAU); c.fill(); }
      else if (e.art === "desk") { c.fillStyle = "#5a3a1e"; rr(x - 56, y - 22, 112, 40, 6); c.fill(); c.fillStyle = "#3a1a1a"; c.fillRect(x - 20, y - 16, 40, 26); c.fillStyle = "#e8c050"; c.fillRect(x - 2, y - 16, 4, 26); }
      if (!got) { c.fillStyle = `rgba(255,220,140,${0.18 + 0.12 * Math.sin(now / 300 + x)})`; c.beginPath(); c.arc(x, y - 10, 62, 0, TAU); c.fill(); }
    }
    function drawEnemy(e, now, red) {
      const lead = DD.groups?.[e.kind]?.list?.[0]?.[0]; if (!lead || !R.EnemyArt[lead]) return false;
      R.EnemyArt[lead](ctx, { r: 22, alive: true, state: {}, def: R.CONFIG.enemies[lead] || {} }, { x: e.x, y: e.y }, now);
      if (red) { ctx.strokeStyle = "#e53935"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, 32, 0, TAU); ctx.stroke(); }
      return true;
    }

    return {
      drawFloor, draw, drawEnemy,
      drawNpc(n, now) {
        if (!n.nun) return false;
        S().nun(ctx, n.x, n.y, 20, now);
        return true;
      },
      talk(n) { if (n.id === "doorNun" && q.won) { const A0 = DD.npcs?.afterNun || {}; api.dlg(A0.name || n.name, nunWho(A0.name), (A0.lines || []).map(esc).join("<br>"), "", "", true); return true; } return false; },
      blocked(x, y, h) {
        const hit = (g) => x + h > g.x && x - h < g.x + g.w && y + h > g.y && y - h < g.y + g.h;
        if (!q.inciteDone && hit(MAP.gate)) return true;
        for (const r of MAP.rooms) if (!doorOpen(r) && hit(r.door)) return true;      // 純粹度不夠：守門的修女不讓你進去
        return false;
      },
      update,
      basicHit() { if (!quiet() && q.doc.includes("rightHand")) violate("rightHand"); },
      click(p) {
        if (chk && chk.kind === "kneel") return true;      // 跪著的時候點地板不會動
        const P0 = MAP.pulpit;
        if (dist(p.x, p.y, P0.x, P0.y) < 70) { api.goTo({ x: P0.x, y: P0.y + 70 }, { type: "hook", reach: 30, fn: pulpit }); return true; }
        for (const e of MAP.evidence) if (dist(p.x, p.y, e.x, e.y - 10) < 70) { api.goTo({ x: e.x, y: e.y + 60 }, { type: "hook", reach: 30, fn: () => evidence(e) }); return true; }
        for (const c of MAP.chests) if (dist(p.x, p.y, c.x, c.y) < 40) {
          const st = [[0, 42], [0, -40], [-44, 0], [44, 0]].map(([dx, dy]) => ({ x: c.x + dx, y: c.y + dy })).find((s0) => !api.blocked(s0.x, s0.y, me.half || 16)) || { x: c.x, y: c.y + 42 };      // 寶盒貼著牆：從空著的那一邊走過去
          api.goTo(st, { type: "hook", reach: 26, fn: () => openChest(c) }); return true;
        }
        for (const k of MAP.desks) if (dist(p.x, p.y, k.x, k.y) < 50) { api.goTo({ x: k.x + 70, y: k.y }, { type: "hook", reach: 30, fn: openCopy }); return true; }
        if (dist(p.x, p.y, MAP.marshal.x, MAP.marshal.y) < 110) { if (!q.inciteDone) { api.toast(T.gateLocked || ""); return true; } api.goTo({ x: MAP.marshal.x, y: MAP.marshal.y + 130 }, { type: "hook", reach: 40, fn: challenge }); return true; }
        const g = MAP.gate; if (!q.inciteDone && p.x > g.x - 20 && p.x < g.x + g.w + 20 && p.y > g.y - 30 && p.y < g.y + g.h + 30) { api.toast(T.gateLocked || ""); return true; }
        return false;
      },
      act(a, b) {
        if (a === "lsAns") { answer(+b.dataset.i); return true; }
        if (a === "lsCp") { copyPick(+b.dataset.l, +b.dataset.o); return true; }
        if (a === "lsLec") { lectAnswer(+b.dataset.i); return true; }
        if (a === "lsCpSubmit") { copySubmit(); return true; }
        if (a === "lsIcShow") { showEv(b.dataset.id); return true; }
        if (a === "lsIcEnd") { if (ic?.shown.length) finishIncite(false); return true; }
        if (a === "lsFight") { api.closePanel?.(); setTimeout(() => api.ambushBattle("lsMarshal"), 200); return true; }
        if (a === "lsCrowd") { q.crowd = "pending"; api.closePanel?.(); return true; }
        return false;
      },
      mini(dot) {
        for (const e of MAP.evidence) dot(e.x, e.y, 4, q.ev[e.id] ? "#6a6a6a" : "#ffd890");
      for (const c of MAP.chests) if (!q.chest[c.id]) dot(c.x, c.y, 3, "#e8c050");
        dot(MAP.pulpit.x, MAP.pulpit.y, 5, q.inciteDone ? "#6a6a6a" : "#e8c050");
        dot(MAP.marshal.x, MAP.marshal.y, 6, q.won ? "#8a8a8a" : "#e8402a");
        if (!quiet()) for (const n of nuns) dot(n.x, n.y, 3, "#f4f0e6");
      },
    };
  };
})();
