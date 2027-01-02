/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/kn59810.js": "20270102154844" });
// #KN59810 克亞貝魯巴斯諾（A 級：街機空戰射擊遊戲的內部）
//   關卡門 STAGE 1～3：進去是「射擊小遊戲」（直式捲軸）：滑鼠或方向鍵／WASD 移動（Shift 慢速），自動射擊
//     生命改成「殘機」（3 架），被打中就少一架；殘機用完是 CONTINUE 畫面：投 10 金幣接關，或放棄
//     分數：打倒敵機、頭目、剩下的殘機、沒有被打中（No Miss）都會加分
//   KN59810-01 吃了硬幣的頭目：撿齊三段除錯碼（地上閃爍的亂碼格子）→ STAGE 3：頭目吃了硬幣打不倒（∞），除錯碼讓牠肚子裡的硬幣露出來，打掉硬幣才打得倒
//   KN59810-02 最高分的名字：問大家「???」的事（粉色短髮、紅色的雙角）→ STAGE 2 打出比 ??? 更高的分數 → ??? 出現
//   KN59810-03 卡在接關畫面的人：替 1P 的機師小藍打完 STAGE 1
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};

  R.WorldHooks.KN59810 = function (api) {
    const { MAP, trip, run, me, CH, BAG, toast, text, save, dist, esc } = api;
    // 正規化（使用者 1/2：街機分兩次進入）：第一趟做完躍遷門後面的三張基地委託、第二趟做完街機的五張才算正規化（第一趟離開不會被封住）
    const ALLQ = ["KN59810-11", "KN59810-12", "KN59810-13", "KN59810-01", "KN59810-02", "KN59810-03", "KN59810-04", "KN59810-05"];
    const doneQ = (t) => { const a = R.Adventure.get(); return ALLQ.filter((x) => a?.done?.includes(x) || t?.done?.includes(x)).length; };
    if (R.MAPS.KN59810) {
      R.MAPS.KN59810.normalized = (t) => doneQ(t) >= ALLQ.length;
      R.MAPS.KN59810.normalizeProgress = (t) => doneQ(t) / ALLQ.length;
      R.MAPS.KN59810.normalizeText = (t) => (doneQ(t) < 3 ? "第一趟：完成作戰基地的三張委託（躍遷門後面）" : "第二趟：完成街機的五張委託");
    }
    const K = R.BKit(api), ctx = api.ctx();
    const Q1 = K.q("KN59810-01"), Q2 = K.q("KN59810-02"), Q3 = K.q("KN59810-03");
    Q1.glitch = Q1.glitch || {}; Q2.asked = Q2.asked || {};
    const npc = (id) => MAP.npcs.find((n) => n.id === id);
    const best = () => trip.qdata.kn?.best || {};
    // 從銀河大元帥的戰鬥回來
    const LB = run.lastBattle;
    if (LB && LB.variant === "galaxy") {
      delete run.lastBattle; save();
      if (LB.result === "win") {
        (trip.qdata.kn = trip.qdata.kn || {}).galaxy = true;
        R.Profile.unlock?.("knGalaxy");
        setTimeout(() => {
          if (K.is("KN59810-05", "knLegend")) K.adv("KN59810-05", "打倒了銀河大元帥！回去告訴 2P");
          toast("銀河大元帥的戰機墜落了。……回到酒館後，好像可以把這台機台買下來");
        }, 400);
      }
    }

    // ================= 射擊小遊戲 =================
    // 操作：方向鍵／WASD 移動（Shift 慢速），自動射擊，空白鍵＝駕駛員技能（量表滿了才能用），Esc 暫停
    // 駕駛員技能（照角色的大招）：弗爾斯勒＝強化大箭矢、伊爾舒＝揮砍前方（砍掉子彈）、薇薇拉＝周圍噴孢子、觀知命＝陰陽陣
    //   霍夫曼＝移動時留下殘影（期間不吃子彈）、瑪莉卡＝前方火焰鞭打、蒼幽＝蝠鱝夫人、巴斯提安＝前方舉盾
    //   悠魘＝觸手＋全畫面黑色抖動馬賽克、紅色 ERROR，秒殺所有敵機（這一趟只能用一次）
    // 隱藏：STAGE 1 往左下角的角落一直靠 18 秒 → 隱藏的機庫，拿到「她的戰機」（殘機 10、一直往前發射雷射、沒有駕駛員；只能在 STAGE 1 用，不算排行榜）
    const SKILL = R.KnStg.SKILL;
    const kn = () => (trip.qdata.kn = trip.qdata.kn || {});
    const Q4 = K.q("KN59810-04"); Q4.got = Q4.got || {};
    const TIX_NEED = 9;
    const tixCount = () => Object.keys(Q4.got).length;
    // ===== 機庫改裝（js/kn-hangar.js）：零件在孿神星、托密爾號撿；用像素碎片升級 =====
    const HG = () => R.KnHangar;
    const hangar = () => (kn().hangar = kn().hangar || HG().blank());
    // 零件裝上戰機時從背包拿出來（st.fit[id]＝已經裝在機庫的戰機上；之後開關、換主砲都不用再花零件）
    const modFitted = (id) => !!hangar().fit?.[id];
    const modOwned = (id) => modFitted(id) || BAG.count(run.items, HG().MODS[id].item) > 0;
    function fitMod(id) {
      const st = hangar(); st.fit = st.fit || {};
      if (st.fit[id]) return true;
      if (!BAG.remove(run.items, HG().MODS[id].item, 1)) return false;
      st.fit[id] = true; toast(`把${HG().MODS[id].name}從背包拿出來，裝到戰機上了`);
      return true;
    }
    // 舊存檔：已經裝上、但零件還在背包裡的，補扣一次
    if (HG()) { const st = hangar(); let ch = false; for (const id of Object.keys(HG().MODS)) if ((st.main === id || st.on[id]) && !st.fit?.[id]) { ch = true; if (!fitMod(id)) { if (st.main === id) st.main = "twin"; st.on[id] = false; } } if (ch) save(); }
    function knLoadout() { return HG() ? HG().loadout(hangar(), modOwned) : null; }
    function hangarPanel() {
      const H = HG(), st = hangar(), chips = BAG.count(run.items, "pixelChip");
      const row = (id) => {
        const m = H.MODS[id], own = modOwned(id), lv = st.lv[id] || 1;
        if (!own) return `<div class="tv-note" style="opacity:.6">？？？（還沒找到・${m.from}）</div>`;
        const on = m.slot === "main" ? st.main === id : !!st.on[id];
        const up = lv < H.MAXLV ? `<button type="button" class="ghost" data-act="knUp" data-m="${id}" ${chips >= H.upCost(lv) ? "" : "disabled"}>升級（像素碎片 ×${H.upCost(lv)}）</button>` : `<span class="tv-note">已滿級</span>`;
        return `<div style="margin:6px 0"><b>${m.name}</b> Lv${lv}　<span class="tv-note">${m.desc}</span><div class="tv-row"><button type="button" class="${on ? "primary" : "ghost"}" data-act="${m.slot === "main" ? "knMain" : "knSub"}" data-m="${id}">${on ? "裝上中" : modFitted(id) ? "裝上" : "裝上（會用掉背包的零件）"}</button>${up}</div></div>`;
      };
      api.openPanel("機庫・戰機改裝", `<p class="wx-p">機庫裡停著基地的戰機。把在扭曲次元撿到的零件裝上去，就能改變它的攻擊方式。（在作戰計畫的關卡和扭曲次元都有效；「她的戰機」不能改裝）</p>
        <p class="tv-note">像素碎片：${chips}（外面的像素敵機會掉）</p>
        <h4>主砲（三選一）</h4><div style="margin:6px 0"><b>原本的雙管機槍</b><div class="tv-row"><button type="button" class="${st.main === "twin" ? "primary" : "ghost"}" data-act="knMain" data-m="twin">${st.main === "twin" ? "裝上中" : "裝上"}</button></div></div>
        ${["scatter", "charge"].map(row).join("")}
        <h4>其他零件（可以同時裝）</h4>${["field", "missile", "laser", "engine"].map(row).join("")}
        ${typeof cannonHtml === "function" ? cannonHtml() : ""}
        <div class="tv-row"><button type="button" class="ghost" data-close>離開</button></div>`);
    }
    // ----- 手炮：打倒銀河大元帥之後，把武裝類的改裝零件改造成寶物（零件會用掉；四種各只能做一個；每位角色只能裝一個） -----
    const CANNON = { scatter: "cannonScatter", charge: "cannonCharge", missile: "cannonMissile", laser: "cannonLaser" };
    const CANNON_COST = { solidCore: 2, relic: 1, pixelChip: 10 };           // 暫定
    const CRAFT_KEY = "rpg.knCannons";
    // 一輪冒險裡做過哪些（新的一輪冒險重新算）
    const advId = () => R.Adventure?.get()?.started || 0;
    const crafted = () => { try { const d = JSON.parse(localStorage.getItem(CRAFT_KEY)) || {}; return d.adv === advId() ? d.done || {} : {}; } catch (e) { return {}; } };
    const relicIds = ["relicRudder", "relicTube", "relicPlate", "relicCube"];
    const relicN = () => relicIds.reduce((a, id) => a + BAG.count(run.items, id), 0);
    const cannonCan = () => BAG.count(run.items, "solidCore") >= CANNON_COST.solidCore && relicN() >= CANNON_COST.relic && BAG.count(run.items, "pixelChip") >= CANNON_COST.pixelChip;
    function cannonHtml() {
      const H = HG();
      if (!R.Profile.unlocked?.("knGalaxy")) return `<h4>手炮改造</h4><p class="tv-note">（米斯莉：「等你打倒銀河大元帥，我就有辦法把戰機的武裝拆下來，改成你拿得動的手炮。」）</p>`;
      const done = crafted();
      return `<h4>手炮改造（每位角色只能裝一個；四種各只能做一個）</h4>
        <p class="tv-note">每次改造：武裝零件 1 個（會用掉）＋特殊的固方陣 ×${CANNON_COST.solidCore}（有 ${BAG.count(run.items, "solidCore")}）＋遺留物 ×${CANNON_COST.relic}（有 ${relicN()}）＋像素碎片 ×${CANNON_COST.pixelChip}（有 ${BAG.count(run.items, "pixelChip")}）</p>
        ${Object.entries(CANNON).map(([m, cid]) => { const it = R.Items.get(cid); return `<div style="margin:6px 0"><b>${it.name}</b>　<span class="tv-note">${it.desc}</span><div class="tv-row">${done[cid] ? `<span class="tv-note">已經做過了</span>` : `<button type="button" class="ghost" data-act="knCannon" data-m="${m}" ${modOwned(m) && cannonCan() ? "" : "disabled"}>用「${H.MODS[m].name}」改造</button>`}</div></div>`; }).join("")}`;
    }
    function craftCannon(m) {
      const cid = CANNON[m], done = crafted();
      if (!cid || done[cid] || !modOwned(m) || !cannonCan()) return;
      const g = R.Items.give(CH.id, cid);                 // 先放進寶物欄，放不進去就不扣材料
      if (!g.ok) return toast(g.text || "放不進寶物欄");
      const st0 = hangar(); if (st0.fit?.[m]) st0.fit[m] = false; else BAG.remove(run.items, HG().MODS[m].item, 1);
      BAG.remove(run.items, "solidCore", CANNON_COST.solidCore); BAG.remove(run.items, "pixelChip", CANNON_COST.pixelChip);
      for (let n = CANNON_COST.relic, i = 0; n > 0 && i < relicIds.length; i++) { const k = Math.min(n, BAG.count(run.items, relicIds[i])); if (k) { BAG.remove(run.items, relicIds[i], k); n -= k; } }
      const st = hangar(); if (st.main === m) st.main = "twin"; if (st.on[m]) st.on[m] = false;
      done[cid] = Date.now(); try { localStorage.setItem(CRAFT_KEY, JSON.stringify({ adv: advId(), done })); } catch (e) { /* 存不了就算了 */ }
      toast(g.text);
    }
    function hangarAct(a, b) {
      if (a === "knCannon") { craftCannon(b.dataset.m); save(); api.renderHud(); return hangarPanel(); }
      const H = HG(), st = hangar(), id = b.dataset.m;
      if (a === "knMain") { if (id === "twin" || (modOwned(id) && fitMod(id))) st.main = id; }
      else if (a === "knSub") { if (modOwned(id) && fitMod(id)) st.on[id] = !st.on[id]; }
      else if (a === "knUp") { const lv = st.lv[id] || 1, c = H.upCost(lv); if (lv >= H.MAXLV || BAG.count(run.items, "pixelChip") < c) return; BAG.remove(run.items, "pixelChip", c); st.lv[id] = lv + 1; toast(`${H.MODS[id].name} 升到 Lv${lv + 1}`); }
      save(); api.renderHud(); hangarPanel();
    }
    // 射擊小遊戲（js/kn-stg.js）：時空裡的設定
    function playStage(stage, done, opt = {}) {
      return R.KnStg.play({
        stage, ch: CH, her: !!opt.her, host: document.getElementById("wxStage"), music: "sounds/bgm-kn.mp3",
        muted: () => api.isMuted(), busy: (v) => api.setBusy(v), pauseBgm: api.pauseBgm, resumeBgm: api.resumeBgm,
        gold: () => run.gold, pay: (n) => { run.gold -= n; save(); api.renderHud(); }, contCost: 10,
        inside: !!MAP.kBase,
        loadout: MAP.kBase && !opt.her ? knLoadout() : null,     // 機庫改裝（js/kn-hangar.js）                                  // 基地裡面才是真正的遊戲（外面的機台壞了：R.KnStg_broken）
        coinOpen: () => !!MAP.kBase || !!(Q1.code || BAG.count(run.items, "bugCode") >= 3),
        rival: MAP.rivalScore, best: (st) => best()[st] || 0,
        errorUsed: () => !!kn().errorUsed, useError: () => { kn().errorUsed = true; save(); },
        herOwned: () => !!kn().herPlane, gainHer: () => { kn().herPlane = true; save(); R.Profile.unlock?.("knHer"); },
        // 兌換券：接了委託才會出現
        tickets: K.is("KN59810-04", "knTicket") ? {
          left: (st) => [0, 1, 2].filter((i) => !Q4.got[`${st}-${i}`]),
          take: (st, i) => { Q4.got[`${st}-${i}`] = true; save(); api.renderHud(); },
        } : null,
        onFall: () => {
          // 在扭曲次元墜落：在戰鬥系統裡和銀河大元帥的戰機打
          kn().fell = true; save();
          api.go(`${api.base()}&room=arcade&boss=galaxy&init=0&out=1`, "銀河大元帥！");
        },
        onDone: done,
      });
    }

    // ================= 關卡門 =================
    function gatePanel(gt) {
      const b = best()[gt.stage], herOk = gt.stage === 1 && kn().herPlane;
      api.openPanel(gt.name, `<p class="wx-p">一道發光的關卡門。門上寫著：<b>${esc(gt.name)}</b>${gt.stage === 3 ? "——門縫裡傳出嚼硬幣的聲音" : ""}。</p>
        <p class="tv-note">射擊小遊戲：方向鍵／WASD 移動（Shift 慢速），自動射擊，<b>空白鍵＝駕駛員技能</b>（${esc(SKILL[CH.id]?.name || "揮砍前方")}；量表滿了才能用）。殘機 3 架；用完可以投 10 金幣接關。${K.is("KN59810-04", "knTicket") ? `<br>兌換券：關卡裡會飄下來，碰到就撿起來；頭目分走的那張要打牠 40 下才會掉（這一關還差 ${[0, 1, 2].filter((i) => !Q4.got[`${gt.stage}-${i}`]).length} 張）` : ""}${b ? `<br>你在這一關的最高分：${b}` : ""}${herOk ? "<br>她的戰機：殘機 10 架、一直往前發射雷射、沒有駕駛員（沒有技能）。只能在這一關用，不算排行榜" : ""}</p>
        <div class="tv-row"><button type="button" class="primary" data-act="knPlay" data-s="${gt.stage}">投幣開始</button>${herOk ? `<button type="button" class="primary" data-act="knPlay" data-s="1" data-her="1" style="background:#e85aa8;border-color:#e85aa8">用她的戰機出擊</button>` : ""}<button type="button" class="ghost" data-close>先不要</button></div>`);
    }
    function play(stage, her) {
      api.closePanel();
      playStage(stage, (r) => {
        if (r.fall) return;                                   // 已經去戰鬥了
        const k = kn(); k.best = k.best || {};
        if (r.clear && !r.her) k.best[stage] = Math.max(k.best[stage] || 0, r.score);     // 她的戰機不算排行榜
        save(); api.renderHud();
        if (K.is("KN59810-04", "knTicket") && tixCount() >= TIX_NEED) K.adv("KN59810-04", "九張兌換券都撿回來了！回去找出票口的小票");
        if (r.gotHer && !r.clear) return toast("拿到了「她的戰機」！STAGE 1 的關卡門可以選它出擊");
        if (!r.clear) return toast(stage === 3 && !Q1.code ? "頭目吃了硬幣，打不倒……也許機台裡有什麼「除錯」的方法" : "沒有過關。再來一次吧");
        toast(`STAGE ${stage} CLEAR！${r.her ? "（她的戰機）" : `SCORE ${r.score}`}`);
        if (stage === 3 && K.is("KN59810-01", "knStage3")) K.adv("KN59810-01", "頭目吐出了硬幣！回去找投幣口的看守者");
        if (stage === 1 && K.is("KN59810-03", "knStage1")) K.adv("KN59810-03", "STAGE 1 過關了。回去找小藍");
        if (stage === 2 && K.is("KN59810-02", "knScore")) {
          if (r.score > MAP.rivalScore) { rivalAppears(r.score); K.adv("KN59810-02", "刷新了最高分！回去找 AAA"); }
          else toast(`分數 ${r.score}，還沒超過 ??? 的 ${MAP.rivalScore}。No Miss 和剩下的殘機都會加很多分`);
        }
      }, { her });
    }
    // ??? ：粉色短髮、紅色的雙角
    const RIVAL = { name: "???", color: "#e88ab8", face: "？" };
    function rivalAppears(score) {
      api.dlgSeq("排行榜", [
        { n: RIVAL, text: `（排行榜的第一行閃了一下：${score}——你的名字。接著，排行榜後面走出一個人。）` },
        { n: RIVAL, text: "（粉色的短髮，頭上兩支紅色的角。她看了看排行榜，又看了看你，笑了。）" },
        { n: RIVAL, text: "……被你刷新了啊。這台機台，我寫的時候可是很用心的。" },
        { n: RIVAL, text: "名字？現在還不能告訴你。等你走到更遠的地方——很遠很遠的地方——你就會知道了。" },
        { n: RIVAL, text: "（她按了三次 A，在排行榜第二行留下「???」，然後像沒存檔的進度一樣，消失了。）" },
      ], `<button type="button" class="primary" data-close>……</button>`);
    }

    // ================= 除錯碼、問 ??? 的事 =================
    function glitch(gl) {
      if (Q1.glitch[gl.id]) return toast("這格已經不閃了");
      if (!K.is("KN59810-01", "knBug")) return toast("地上的格子一閃一閃的，看起來像是亂碼");
      Q1.glitch[gl.id] = true;
      BAG.add(run.items, "bugCode", 1); save(); api.renderHud();
      api.sfx?.("sounds/robot-move.mp3");
      const n = Object.keys(Q1.glitch).length;
      if (n >= 3) { Q1.code = true; save(); K.adv("KN59810-01", "三段除錯碼都拼起來了：「SHOW_COIN」。去 STAGE 3"); }
      else toast(`撿到一段除錯碼（${n} / 3）：「${["SHOW_", "CO", "IN"][n - 1]}……」`);
    }
    const ASK = {
      p2: ["???？我看過她玩。她玩的時候，從來不看螢幕——好像她早就知道子彈會從哪裡來。", "她的頭髮是粉色的，短短的。……還有，她頭上有兩支紅色的角。我以為是髮飾，可是會動。"],
      cat: ["喵。（嗶）", "（像素貓叼來一根粉紅色的頭髮，放在你腳邊。）"],
      keeper: ["那個 ??? 從來沒有投過幣。她每次都是直接出現在關卡裡面。", "好像整台機台都是她的一樣。"],
    };
    function npcExtra(n) {
      if (n.id === "misuri" && MAP.kBase && !hasBeacon() && ((trip.accepted || []).includes("KN59810-12") || (trip.done || []).includes("KN59810-12"))) return `<button type="button" class="ghost dlg-ask" data-act="knBeacon"><b>委託</b>：向米斯莉拿「信號標」</button>`;
      if (ASK[n.id] && K.is("KN59810-02", "knAsk")) return `<button type="button" class="ghost dlg-ask" data-act="knAsk" data-n="${n.id}"><b>委託</b>：問問「???」的事${Q2.asked[n.id] ? "（問過了）" : ""}</button>`;
      return "";
    }
    function ask(id) {
      const n = npc(id);
      Q2.asked[id] = true; save(); api.renderHud();
      api.dlgSeq(n.name, ASK[id].map((t) => ({ n, text: t })), `<button type="button" class="ghost" data-close>謝謝</button>`);
      if (Object.keys(ASK).every((k) => Q2.asked[k])) K.adv("KN59810-02", `問到了：粉色的短髮、紅色的雙角。去 STAGE 2 打出比 ${MAP.rivalScore} 更高的分數`);
    }

    // ================= 點擊、選項 =================
    // ================= 躍遷門：只在玩家進出時浮現 =================
    const T0 = performance.now();
    let warpA = 0;
    const warpWant = () => !!MAP.warp && (performance.now() - T0 < MAP.warp.first || (MAP.portal && dist(me.x, me.y, MAP.portal.x, MAP.portal.y) < MAP.warp.show));
    function update(dt) {
      // KN59810-13：孿神星核＋托密爾號的引擎核心都在行囊裡 → 回後勤部（使用者 12/31：兩個地方的任務銜接）
      if (K.is("KN59810-13", "knCores") && BAG.count(run.items, "twinCore") && BAG.count(run.items, "tomilCore")) K.adv("KN59810-13", "兩顆核心都拿到了！回後勤部交給阿卡");
      if (MAP.kBase) return baseUpdate(dt);
      if (MAP.kTwin || MAP.kTomil || MAP.kShip) return landUpdate(dt);
      warpA += ((warpWant() ? 1 : 0) - warpA) * Math.min(1, dt * 2.2);
      if (warpA > 0.85 && dist(me.x, me.y, MAP.warp.x, MAP.warp.y) < 46) api.changeScene("base", R.MAPS["KN59810/base"].arrive, "躍遷……克亞貝魯巴斯諾作戰基地");
    }
    function drawWarp(now) {
      if (warpA < 0.02 || !MAP.warp) return;
      const { x, y } = MAP.warp;
      ctx.save(); ctx.globalAlpha = warpA;
      const pulse = 1 + 0.06 * Math.sin(now / 260);
      ctx.fillStyle = "rgba(58,176,232,.16)"; ctx.beginPath(); ctx.arc(x, y, 92 * pulse, 0, Math.PI * 2); ctx.fill();
      for (const [r, w] of [[58, 5], [34, 4]]) { ctx.strokeStyle = "#3ab0e8"; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y - r * pulse); ctx.lineTo(x + r * pulse, y); ctx.lineTo(x, y + r * pulse); ctx.lineTo(x - r * pulse, y); ctx.closePath(); ctx.stroke(); }
      for (let i = 0; i < 6; i++) { const k = ((now / 1100) + i / 6) % 1; ctx.fillStyle = `rgba(150,220,255,${1 - k})`; ctx.fillRect(x - 3 + Math.sin(i * 2.1 + now / 400) * 28, y + 50 - k * 110, 5, 5); }
      text("躍遷門", x, y + 86, "#bfe8ff", 14, 900);
      ctx.restore();
    }
    function click(p) {
      if (MAP.kBase) return baseClick(p);
      if (MAP.kTwin || MAP.kTomil || MAP.kShip) return landClick(p);
      if (warpA > 0.5 && MAP.warp && K.hit(p, MAP.warp, 80)) { K.reach({ x: MAP.warp.x, y: MAP.warp.y + 80 }, 70, () => api.changeScene("base", R.MAPS["KN59810/base"].arrive, "躍遷……克亞貝魯巴斯諾作戰基地")); return true; }
      const gt = MAP.gates.find((x) => K.hit(p, x, 80));
      if (gt) { K.reach({ x: gt.x, y: gt.y + 100 }, 70, () => gatePanel(gt)); return true; }
      const gl = MAP.glitches.find((x) => K.hit(p, x, 40));
      if (gl) { K.reach(gl, 70, () => glitch(gl)); return true; }
      if (p.x > MAP.board.x - 20 && p.y > MAP.board.y && p.y < MAP.board.y + MAP.board.h) { K.reach({ x: MAP.board.x - 60, y: p.y }, 90, boardPanel); return true; }
      return false;
    }
    function boardPanel() {
      const rows = [["???", MAP.rivalScore], ["AAA", MAP.rivalScore - 100], ["CAT", 51200], ["2P", 0]];
      const mine = Math.max(...Object.values(best()), 0);
      if (mine) rows.push([CH.name, mine]);
      rows.sort((a, b) => b[1] - a[1]);
      api.openPanel("排行榜", `<div style="font:700 15px/1.9 monospace;background:#0a0a24;color:#e8e8ff;padding:14px 18px;border-radius:8px">${rows.map((r, i) => `<div style="display:flex;justify-content:space-between;${r[0] === CH.name ? "color:#ffd84a" : ""}"><span>${i + 1}. ${esc(r[0])}</span><span>${r[1]}</span></div>`).join("")}</div>
        <p class="tv-note">第一名的 ??? 只差 AAA 100 分。……好像是故意的。</p>`);
    }
    function act(a, b) {
      if (a === "knBeacon") { if (!hasBeacon()) { kk().beacon = true; BAG.add(run.items, "signalBeacon", 1); save(); api.renderHud(); api.closePanel(); toast("得到「信號標」——登陸後戰機就能循著它回基地了"); } return true; }
      if (a === "knSalv") { doSalv(b.dataset.id); return true; }
      if (a === "knShipFix") { shipFix(); return true; }
      if (a === "knShipIn") { api.closePanel(); api.changeScene("ship", R.MAPS["KN59810/ship"].arrive, "走進……飛船遺骸"); return true; }
      if (a === "knShipLog") { shipLog(); return true; }
      if (a === "knWarp") { api.closePanel(); warpFlight(); return true; }
      if (a === "knMain" || a === "knSub" || a === "knUp" || a === "knCannon") { hangarAct(a, b); return true; }
      if (a === "knSelect") { gatePanel(MAP.stageGates.find((g) => g.stage === +b.dataset.s)); return true; }
      if (a === "knPlay") { play(+b.dataset.s, b.dataset.her === "1"); return true; }
      if (a === "knAsk") { ask(b.dataset.n); return true; }
      return false;
    }

    // ================= 畫面 =================
    function drawFloor(now, x0, y0) {
      if (MAP.kBase) return baseFloor(now, x0, y0);
      if (MAP.kTwin || MAP.kTomil || MAP.kShip) return landFloor(now, x0, y0);
      ctx.fillStyle = "#0e0e2a"; ctx.fillRect(x0, y0, 1280, 720);
      ctx.strokeStyle = "rgba(90,120,255,.16)"; ctx.lineWidth = 1;
      for (let x = Math.floor(x0 / 64) * 64; x < x0 + 1280; x += 64) { ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y0 + 720); ctx.stroke(); }
      for (let y = Math.floor(y0 / 64) * 64; y < y0 + 720; y += 64) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + 1280, y); ctx.stroke(); }
      // 標題畫面的廣場
      const T = MAP.title;
      ctx.fillStyle = "rgba(90,106,255,.12)"; ctx.fillRect(T.x - 420, T.y - 140, 840, 280);
      text("KYABERUBASUNO", T.x, T.y - 30, "#ff5ac8", 54, 900);
      text("克亞貝魯巴斯諾", T.x, T.y + 20, "#8ab0ff", 20, 900);
      if (Math.floor(now / 600) % 2) text("PRESS START", T.x, T.y + 80, "#ffffff", 18, 900);
      // 關卡門
      for (const gt of MAP.gates) {
        ctx.fillStyle = "#14143a"; ctx.fillRect(gt.x - 90, gt.y - 140, 180, 200);
        ctx.strokeStyle = gt.col; ctx.lineWidth = 6; ctx.strokeRect(gt.x - 90, gt.y - 140, 180, 200);
        ctx.fillStyle = gt.col; ctx.globalAlpha = 0.25 + 0.15 * Math.sin(now / 300 + gt.stage); ctx.fillRect(gt.x - 84, gt.y - 134, 168, 188); ctx.globalAlpha = 1;
        text(gt.name, gt.x, gt.y - 40, "#ffffff", 22, 900);
        if (best()[gt.stage]) text(`BEST ${best()[gt.stage]}`, gt.x, gt.y, "#ffd84a", 13, 900);
        if (gt.stage === 3 && !trip.done.includes("KN59810-01")) text("（嚼——嚼——）", gt.x, gt.y + 30, "#e83a8a", 12, 900);
      }
      // 排行榜
      const Bd = MAP.board; ctx.fillStyle = "#0a0a24"; ctx.fillRect(Bd.x, Bd.y, Bd.w, Bd.h); ctx.strokeStyle = "#5aff9a"; ctx.lineWidth = 4; ctx.strokeRect(Bd.x, Bd.y, Bd.w, Bd.h);
      text("HIGH SCORE", Bd.x + Bd.w / 2, Bd.y + 40, "#5aff9a", 16, 900);
      text("1. ???", Bd.x + Bd.w / 2, Bd.y + 90, "#ffd84a", 15, 900); text(String(MAP.rivalScore), Bd.x + Bd.w / 2, Bd.y + 114, "#ffd84a", 14, 900);
      text("2. AAA", Bd.x + Bd.w / 2, Bd.y + 160, "#e8e8ff", 15, 900);
      // 接關畫面的房間
      const C = MAP.continueRoom; ctx.fillStyle = "rgba(0,0,0,.4)"; ctx.fillRect(C.x, C.y, C.w, C.h);
      text("CONTINUE?", C.x + C.w / 2, C.y + 60, "#ffffff", 26, 900);
      text(trip.done.includes("KN59810-03") ? "GAME CLEAR" : String(9 - (Math.floor(now / 1000) % 10)), C.x + C.w / 2, C.y + 130, trip.done.includes("KN59810-03") ? "#5aff9a" : "#ffd84a", 46, 900);
      // 亂碼格子
      for (const gl of MAP.glitches) {
        if (Q1.glitch[gl.id]) continue;
        for (let i = 0; i < 9; i++) { ctx.fillStyle = ["#5aff9a", "#ff5ac8", "#5a6aff", "#ffd84a"][(i + Math.floor(now / 90)) % 4]; ctx.globalAlpha = 0.4 + 0.6 * ((Math.floor(now / 70) + i) % 3 === 0 ? 1 : 0.3); ctx.fillRect(gl.x - 30 + (i % 3) * 20, gl.y - 30 + Math.floor(i / 3) * 20, 18, 18); }
        ctx.globalAlpha = 1;
        if (K.is("KN59810-01", "knBug")) api.marker(gl.x, gl.y - 50, now, "#f2c200");
      }
      // 投幣口
      ctx.fillStyle = "#3a3a5a"; ctx.fillRect(MAP.portal.x - 40, MAP.portal.y + 40, 80, 14); text("INSERT COIN", MAP.portal.x, MAP.portal.y + 78, "#ffd84a", 13, 900);
    }
    function draw(now) {
      if (MAP.kBase) return baseDraw(now);
      if (MAP.kTwin || MAP.kTomil || MAP.kShip) return landDraw(now);
      drawWarp(now);
      if (!MAP.gates?.length) return;
      if (K.is("KN59810-01", "knStage3")) api.marker(MAP.gates[2].x, MAP.gates[2].y - 170, now, "#f2c200");
      if (K.is("KN59810-02", "knScore")) api.marker(MAP.gates[1].x, MAP.gates[1].y - 170, now, "#f2c200");
      if (K.is("KN59810-03", "knStage1")) api.marker(MAP.gates[0].x, MAP.gates[0].y - 170, now, "#f2c200");
      if (K.is("KN59810-05", "knLegend") && !K.is("KN59810-01", "knStage3")) api.marker(MAP.gates[2].x, MAP.gates[2].y - 170, now, "#c86aff");
      if (K.is("KN59810-04", "knTicket")) MAP.gates.forEach((gt) => { if ([0, 1, 2].some((i) => !Q4.got[`${gt.stage}-${i}`])) text("兌換券", gt.x, gt.y - 190, "#ff9a2a", 13, 900); });
    }
    function stageText(id, st) {
      if (st?.type === "knCores") return `${st.text}（孿神星核 ${BAG.count(run.items, "twinCore") ? 1 : 0} / 1、引擎核心 ${BAG.count(run.items, "tomilCore") ? 1 : 0} / 1）`;
      if (st?.type === "knBug") return `${st.text}（${Object.keys(Q1.glitch).length} / 3）`;
      if (st?.type === "knAsk") return `${st.text}（${Object.keys(Q2.asked).length} / 3）`;
      if (st?.type === "knTicket") return `${st.text}（${tixCount()} / ${TIX_NEED}）`;
      if (st?.type === "knScore") return `${st.text}（你的最高分 ${best()[2] || 0}）`;
      return null;
    }
    function mini(dot, now) {
      if (MAP.kBase) return baseMini(dot, now);
      if (MAP.kShip) { dot(MAP.exit.x, MAP.exit.y, 4, "#5aff9a"); for (const c of MAP.consoles) dot(c.x, c.y, 4, "#ffd84a"); return; }
      if (MAP.kTwin || MAP.kTomil) { dot(MAP.exit.x, MAP.exit.y, 4, "#5aff9a"); for (const c of MAP.consoles || []) dot(c.x, c.y, 4, "#ffd84a"); for (const c of MAP.caves || []) dot(c.x, c.y, 4, "#ff5a6a"); for (const o of MAP.ores || []) if (!salv()[o.id]) dot(o.x, o.y, 3, "#ffffff"); for (const q of MAP.salvage || []) if (!salv()[q.id]) dot(q.x, q.y, 3, "#9affc0"); if (MAP.kCave && kk().shipCave === MAP.kCave) dot(MAP.shipAt.x, MAP.shipAt.y, 5, "#ffd84a"); return; }
      const bl = `rgba(242,194,0,${0.6 + 0.4 * Math.sin(now / 200)})`;
      if (K.is("KN59810-01", "knBug")) for (const gl of MAP.glitches) if (!Q1.glitch[gl.id]) dot(gl.x, gl.y, 4, bl);
      for (const gt of MAP.gates) dot(gt.x, gt.y, 4, gt.col);
      if (warpA > 0.3 && MAP.warp) dot(MAP.warp.x, MAP.warp.y, 4, "#3ab0e8");
    }
    function drawEnemy(e, now, red) {
      if (MAP.kTwin) {
        const T = R.TwinArt, rr = { anem: 26, snake: 50, snake2: 50, gator: 58, gator2: 58, wing: 78 }[e.kind] || 30;
        if (e.kind === "anem") T.anemone(ctx, e.x, e.y, rr, now, red, e.x);
        else if (e.kind === "snake" || e.kind === "snake2") { T.snake(ctx, e.x, e.y, rr, now, 0, red); T.anemone(ctx, e.x + 8, e.y - rr * 0.9, 14, now, red, e.x); if (e.kind === "snake2") { T.snake(ctx, e.x + 100, e.y + 44, rr, now + 300, 3.14, red); T.anemone(ctx, e.x + 92, e.y + 44 - rr * 0.9, 14, now, red, e.y); } }
        else { T.gator(ctx, e.x, e.y, rr, now, 0, red, e.kind === "wing"); T.anemone(ctx, e.x - 4, e.y - rr * 0.7, e.kind === "wing" ? 18 : 14, now, red, e.x); if (e.kind === "gator2") { T.gator(ctx, e.x + 110, e.y + 50, rr, now + 300, 0, red, false); T.anemone(ctx, e.x + 106, e.y + 50 - rr * 0.7, 14, now, red, e.y); } }
        return true;
      }
      if (MAP.kTomil) { alienArt(e, now, red); return true; }
      return K.enemyArt(e, now, red, { jets: ["pixelJet", 2], jets3: ["pixelJet", 3], grunts: ["pixelGrunt", 2] });
    }
    // ================= 作戰基地（真正的遊戲內部） =================
    const BM = () => MAP;
    function terminalPanel() {
      api.openPanel("作戰計畫", `<p class="wx-p">作戰部的大桌子，桌面是一整片螢幕。上面排著三道關卡的作戰圖：這裡才是原版遊戲的選關畫面。</p>
        <p class="tv-note">外面的機台壞掉了，所以只有基地裡面能出擊。</p>
        <div class="tv-row">${MAP.stageGates.map((g) => `<button type="button" class="primary" data-act="knSelect" data-s="${g.stage}" style="border-color:${g.col}">${g.name}${best()[g.stage] ? `（BEST ${best()[g.stage]}）` : ""}</button>`).join("")}<button type="button" class="ghost" data-close>先不要</button></div>`);
    }
    function blockadePanel() {
      api.openPanel("紅色封鎖線", `<p class="wx-p">後勤部角落的紅色封鎖線，後面一直傳出雜訊。透過縫隙看過去，空間像被揉過的紙，紫色的方塊碎片一格一格地抖。</p>
        <p class="tv-note">這裡就是「扭曲次元」——基地的人只知道那是原版遊戲發生重大 bug 的地方（千禧蟲造成的）。他們關於那裡的記憶，也和原版遊戲一起被廢置了——裡面發生過什麼，基地裡沒有人記得。作戰基地有些事情得依賴「總部」（外面）的幫忙，這也是其中一件。要進去得開戰機：（登陸星球之前，要先向設計部的米斯莉拿「信號標」。）方向鍵／WASD 飛行（機頭朝移動方向、自動射擊），Shift＝慢速並鎖住機頭方向。（詳細的限制和說明之後補）</p>
        <div class="tv-row"><button type="button" class="primary" data-act="knWarp">開戰機・進入扭曲次元</button><button type="button" class="ghost" data-close>離開</button></div>`);
    }
    // ===== 扭曲次元：戰機玩法 → 登陸孿神星／托密爾號 =====
    function warpFlight() {
      R.KnWarp.play({
        ch: CH, host: document.getElementById("wxStage"), music: "sounds/bgm-kn.mp3", canLand: () => hasBeacon(), loadout: knLoadout(),
        muted: () => api.isMuted(), busy: (v) => api.setBusy(v), pauseBgm: api.pauseBgm, resumeBgm: api.resumeBgm,
        onDone: (r) => {
          if (r.landed) return api.changeScene(r.landed, R.MAPS[`KN59810/${r.landed}`].arrive, r.landed === "twin" ? "登陸……孿神星" : "登陸……死寂飛船托密爾號");
          if (r.fall) toast("戰機墜落了……（被救回基地）");
          else if (r.quit) toast("返航。");
          if (r.holes || r.worms) toast(`這一趟：打碎 ${r.holes} 個漏洞、擊倒 ${r.worms} 隻千禧蟲`);
        },
      });
    }
    // ----- 登陸後的地面探索 -----
    const BASE_BACK = () => ({ x: R.MAPS["KN59810/base"].blockade.x + 100, y: R.MAPS["KN59810/base"].blockade.y - 70 });
    const kk = () => (trip.qdata.kn = trip.qdata.kn || {});
    const hasBeacon = () => !!kk().beacon;
    const RELICS = ["relicRudder", "relicTube", "relicPlate", "relicCube"];
    const relicCount = () => RELICS.reduce((a, id) => a + BAG.count(run.items, id), 0);
    const giveAll = (ids) => { const got = []; for (const id of ids) { if (BAG.add(run.items, id, 1)) got.push(BAG.get(id).name); else { toast("行囊滿了"); break; } } save(); api.renderHud(); return got; };
    const rndRelic = () => RELICS[Math.floor(Math.random() * RELICS.length)];
    const shipCave = () => (kk().shipCave = kk().shipCave || 1 + Math.floor(Math.random() * 3));
    const salv = () => (kk().salv = kk().salv || {});
    function landUpdate() {
      const ex = MAP.exit;
      if (MAP.kShip) { if (dist(me.x, me.y, ex.x, ex.y) < 54) { const n = shipCave(), m = R.MAPS["KN59810/twincave" + n]; api.changeScene("twincave" + n, { x: m.shipAt.x, y: m.shipAt.y + 140 }, "離開飛船遺骸"); } return; }
      if (MAP.kCave) { if (dist(me.x, me.y, ex.x, ex.y) < 54) { const c = R.MAPS["KN59810/twin"].caves.find((q) => q.id === MAP.kCave); api.changeScene("twin", { x: c.x, y: c.y + c.r + 80 }, "走出洞穴"); } return; }
      if (MAP.kTwin) for (const c of MAP.caves) if (dist(me.x, me.y, c.x, c.y) < c.r * 0.7) { const m = R.MAPS["KN59810/" + c.to]; api.changeScene(c.to, m.arrive, "走進洞穴……" + c.name); return; }
      if (dist(me.x, me.y, ex.x, ex.y) < 54) api.changeScene("base", BASE_BACK(), "用信號標返回基地");
    }
    // --- 打撈、礦石、窒礙難行號 ---
    function salvagePanel(sp) {
      if (salv()[sp.id]) return toast("這裡已經打撈過了");
      const water = sp.where === "water", relic = sp.where === "relic";
      api.openPanel(water ? "打撈・癸化鹼湖" : relic ? "打撈・洞穴深處" : "特殊的固方陣",
        `<p class="wx-p">${water ? "水面底下有東西在發光——是特殊的固方陣，旁邊沉著舊飛行器的殘骸。伸手撈撈看。" : relic ? "地上有一堆被泥沙埋住的金屬碎塊。挖挖看。" : "洞穴深處長著一座白色的固方陣，中心有一點紅光。敲下來一塊。"}${water ? "<br>（盲蛇就在附近，小心。）" : ""}</p>
         <div class="tv-row"><button type="button" class="primary" data-act="knSalv" data-id="${sp.id}">${water ? "打撈" : relic ? "挖開" : "敲下來"}</button><button type="button" class="ghost" data-close>先不要</button></div>`);
    }
    function doSalv(id) {
      const sp = (MAP.salvage || []).find((q) => q.id === id); if (!sp || salv()[id]) return;
      salv()[id] = true; const r = Math.random(); let ids;
      if (sp.where === "water") ids = r < 0.55 ? [rndRelic()] : r < 0.8 ? ["solidCore"] : ["twinCrystal", "anemoneJelly"];
      else if (sp.where === "ore") ids = r < 0.35 ? ["solidCore", rndRelic()] : ["solidCore"];
      else ids = [rndRelic()];
      const got = giveAll(ids); api.closePanel();
      toast(got.length ? `得到 ${got.join("、")}` : "什麼都沒有撈到");
    }
    function oreHarvest(o) {
      if (salv()[o.id]) return toast("這座固方陣已經被敲過了");
      salv()[o.id] = true; const got = giveAll(["solidOre", "solidOre"]); toast(`敲下白色的固方陣：${got.join("、")}（原生物種的食物，牠們會不太高興）`);
    }
    function shipPanel() {
      const fixed = !!kk().shipFixed, rc = relicCount(), cr = BAG.count(run.items, "twinCrystal");
      if (fixed) return api.openPanel("窒礙難行號（探測機）", `<p class="wx-p">修好的探測機浮在半空，紅色的圓窗一閃一閃，兩顆圓艙輕輕轉動。它只是一台探測機。</p>
        ${kk().shipLog ? `<p class="tv-note">紀錄裡標了一個座標：洞穴更深處，有一艘墜毀的飛船。</p><div class="tv-row"><button type="button" class="primary" data-act="knShipIn">前往飛船遺骸</button><button type="button" class="ghost" data-close>離開</button></div>` : `<div class="tv-row"><button type="button" class="primary" data-act="knShipLog">讀取探測紀錄</button><button type="button" class="ghost" data-close>離開</button></div>`}`);
      api.openPanel("損壞的探測機", `<p class="wx-p">洞穴盡頭卡著一台灰色的菱形探測機，中間是一顆紅色的圓窗，兩邊吊著兩顆圓形的艙。它只有一個人那麼大，一半埋在泥裡，看起來撞了很久了。</p>
        <p class="tv-note">要修好它：遺留物 1 個（現在有 ${rc}）＋孿神結晶 2 個（現在有 ${cr}）</p>
        <div class="tv-row"><button type="button" class="primary" data-act="knShipFix" ${rc >= 1 && cr >= 2 ? "" : "disabled"}>修復</button><button type="button" class="ghost" data-close>離開</button></div>`);
    }
    function shipFix() {
      if (relicCount() < 1 || BAG.count(run.items, "twinCrystal") < 2) return toast("材料不夠");
      for (const id of RELICS) if (BAG.count(run.items, id) > 0) { BAG.remove(run.items, id, 1); break; }
      BAG.remove(run.items, "twinCrystal", 2); kk().shipFixed = true; save(); api.renderHud(); api.closePanel();
      toast("探測機亮起來了——紅色的圓窗開始轉動"); setTimeout(shipPanel, 300);
    }
    function shipLog() {
      if (kk().shipLog) return;
      kk().shipLog = true; BAG.add(run.items, "shipLog", 1); save(); api.renderHud();
      api.openPanel("探測機的紀錄", `<p class="wx-p">探測機的紀錄斷斷續續的：</p><p class="wx-p">「……本機由托密爾號的求援船發射。求援船遭銀河大元帥的戰艦部隊擊落，迫降於本星球的洞穴深處。倖存者 4 名，圓盤能源不足，無法起飛……」</p><p class="wx-p">「……請求任何收到本訊號的單位，前往以下座標……」</p><p class="tv-note">得到「窒礙難行號的航行紀錄」。紀錄指向洞穴更深處的一艘飛船遺骸。</p><div class="tv-row"><button type="button" class="primary" data-act="knShipIn">前往飛船遺骸</button><button type="button" class="ghost" data-close>先不要</button></div>`);
    }
    // 扭曲次元的劇情（使用者 11/25）：托密爾號遭外星生物入侵 → 派出飛船求援 → 求援船被銀河大元帥擊落、迫降孿神星
    //   → 資源耗盡，兩邊的人逐漸死去。作戰基地原本的敵人就是銀河大元帥的戰艦部隊；衝突的起因是圓盤能源（硬幣）。
    //   以下紀錄是 Claude 寫的草稿，之後可以整段換掉。
    const LOGS = {
      ship: {
        bridge: ["艦橋塌了一半，儀表板上還有幾盞燈在閃。最後一段航行紀錄還能播：",
          "「這裡是托密爾號派出的求援船。托密爾號遭到變異的千禧蟲入侵，船員退守後段艙區，請求任何收到訊號的單位支援——」",
          "「後方出現戰艦編隊……是銀河大元帥的部隊。他們不是來救人的。」",
          "「主引擎中彈。我們要迫降了，目標：最近的一顆星球。」"],
        engine: ["引擎室很安靜，管線上黏著乾掉的鹼湖水。牆上用粉筆記著帳：",
          "「圓盤能源：剩 3 枚。不夠起飛，也不夠撐到托密爾號那邊。」",
          "「銀河大元帥要的就是這個。他打下我們，是因為船上載著圓盤能源。」"],
        wpod: ["左邊的艙是補給艙，箱子全被打開了，空罐頭排成一列。",
          "「罐頭剩下最後一箱。一天只開一個，大家輪流分。」",
          "「派出最後一台探測機。如果有人找到它，請循著它的紀錄找到我們。」"],
        epod: ["右邊的艙是休眠艙，五個艙只有一個亮著燈，裡面是空的。艙門內側有一排刻痕，一天一道，最後幾道歪掉了。",
          "「今天又少了一個人。托密爾號那邊，大概也差不多了吧。」"],
      },
      // 托密爾號：被「變異的千禧蟲」入侵（船裡船外的紫色觸手都是它的）。罹難者陷入故障：已經死了，卻只能一直重複最後一句話
      tomil: {
        t1: "值班的船員：「第 1 天，貨艙發現不明生物，紫色的，會黏在地上……」",
        t2: "搬貨的船員：「把箱子搬開！快把箱子搬開！」",
        t3: "艦長：「求援船出發了。撐住，再撐一下就好。」",
        t4: "輪機長：「能源見底了。別開門——別開門——」",
      },
    };
    function consolePanel(c) {
      if (MAP.kTomil) {
        const line = LOGS.tomil[c.id] || "……";
        return api.openPanel(c.name, `<p class="wx-p" style="color:#8a7aa8">一個半透明的人影站在原地，身體一格一格地抖，像壞掉的畫面。他已經死了，卻還在說話：</p>
          ${[1, 0.75, 0.5, 0.3].map((o) => `<p class="wx-p" style="opacity:${o};font-family:monospace">${esc(line)}</p>`).join("")}
          <p class="tv-note">他只會重複這一句。</p><div class="tv-row"><button type="button" class="ghost" data-close>離開</button></div>`);
      }
      const L = (LOGS.ship || {})[c.id] || ["（之後補）"];
      api.openPanel(c.name, `${L.map((t) => `<p class="wx-p">${esc(t)}</p>`).join("")}<div class="tv-row"><button type="button" class="ghost" data-close>關上</button></div>`);
    }
    function landClick(p) {
      if (MAP.kShip || MAP.kTomil) for (const c of MAP.consoles || []) if (K.hit(p, c, 50)) { K.reach({ x: c.x, y: c.y + 45 }, 60, () => consolePanel(c)); return true; }
      if (MAP.kShip) { for (const c of MAP.consoles) if (K.hit(p, c, 50)) { K.reach({ x: c.x, y: c.y + 45 }, 60, () => consolePanel(c)); return true; } return false; }
      for (const sp of MAP.salvage || []) if (K.hit(p, sp, 50)) { K.reach(sp, 80, () => salvagePanel(sp)); return true; }
      for (const o of MAP.ores || []) if (K.hit(p, o, 50)) { K.reach(o, 70, () => oreHarvest(o)); return true; }
      if (MAP.kCave && kk().shipCave === MAP.kCave && K.hit(p, MAP.shipAt, 60)) { K.reach({ x: MAP.shipAt.x, y: MAP.shipAt.y + 70 }, 80, shipPanel); return true; }
      return false;
    }
    function landFloor(now, x0, y0) {
      if (MAP.kShip) {
        ctx.fillStyle = "#08080e"; ctx.fillRect(x0, y0, 1280, 720);
        for (const r of Object.values(MAP.rooms)) { ctx.fillStyle = "#23232c"; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeStyle = "#6a6a78"; ctx.lineWidth = 6; ctx.strokeRect(r.x, r.y, r.w, r.h); ctx.strokeStyle = "rgba(255,238,0,.18)"; ctx.lineWidth = 3; ctx.strokeRect(r.x + 10, r.y + 10, r.w - 20, r.h - 20); }
        const b = MAP.rooms.bridge; ctx.fillStyle = `rgba(255,${60 + 40 * Math.sin(now / 300)},60,.2)`; ctx.beginPath(); ctx.ellipse(b.x + b.w / 2, b.y + b.h / 2, 170, 100, 0, 0, Math.PI * 2); ctx.fill();
        for (const q of MAP.solids) { ctx.fillStyle = "#4a3a3a"; ctx.fillRect(q.x, q.y, q.w, q.h); ctx.strokeStyle = "#8a6a5a"; ctx.lineWidth = 3; ctx.strokeRect(q.x, q.y, q.w, q.h); }
        return;
      }
      if (MAP.kCave) {
        ctx.fillStyle = "#1a0408"; ctx.fillRect(x0, y0, 1280, 720);
        ctx.fillStyle = "#3a0a14"; for (const [cx, cy, rx, ry] of MAP.rooms) { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.strokeStyle = "rgba(120,30,40,.6)"; ctx.lineWidth = 8; for (const [cx, cy, rx, ry] of MAP.rooms) { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.stroke(); }
        ctx.fillStyle = "rgba(255,80,80,.07)"; for (const [cx, cy, rx, ry] of MAP.rooms) { ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.7, ry * 0.7, 0, 0, Math.PI * 2); ctx.fill(); }
        return;
      }
      if (MAP.kTwin) {
        ctx.fillStyle = "#12020a"; ctx.fillRect(x0, y0, 1280, 720);
        poly(MAP.land, "#5a0a1a", "#8a1a2a", 8);
        ctx.fillStyle = "rgba(200,30,50,.14)"; for (let i = 0; i < 46; i++) { const x = (i * 613) % MAP.w, y = (i * 397) % MAP.h; if (x > x0 - 100 && x < x0 + 1380 && y > y0 - 100 && y < y0 + 820 && MAP._inLand(x, y)) { ctx.beginPath(); ctx.arc(x, y, 34 + (i % 5) * 16, 0, Math.PI * 2); ctx.fill(); } }
        // 癸化鹼湖
        poly(MAP.lake, "#1f8a4a", "#3ae070", 6);
        ctx.strokeStyle = "rgba(160,255,190,.25)"; ctx.lineWidth = 3;
        for (let i = 0; i < 40; i++) { const x = (i * 811) % MAP.w, y = (i * 467) % MAP.h; if (x > x0 - 60 && x < x0 + 1340 && y > y0 - 60 && y < y0 + 780 && MAP._inLake(x, y)) { const w = Math.sin(now / 500 + i) * 6; ctx.beginPath(); ctx.moveTo(x - 24, y + w); ctx.quadraticCurveTo(x, y - 8 + w, x + 24, y + w); ctx.stroke(); } }
        // 三個洞穴口
        for (const c of MAP.caves) { ctx.fillStyle = "#ff2a3a"; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(c.x, c.y, c.r * 1.1, c.r * 0.9, 0.3, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; ctx.fillStyle = "#2a0006"; ctx.beginPath(); ctx.ellipse(c.x, c.y, c.r * 0.75, c.r * 0.6, 0.3, 0, Math.PI * 2); ctx.fill(); text(c.name, c.x, c.y - c.r - 18, "#ffb0b0", 14, 900); }
      } else {
        ctx.fillStyle = "#050510"; ctx.fillRect(x0, y0, 1280, 720);
        for (const r of MAP.walk) { ctx.fillStyle = "#1a1a24"; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeStyle = "rgba(255,238,0,.25)"; ctx.lineWidth = 3; ctx.strokeRect(r.x + 6, r.y + 6, r.w - 12, r.h - 12); }
        for (const s of MAP.solids) { ctx.fillStyle = "#3a3a46"; ctx.fillRect(s.x, s.y, s.w, s.h); ctx.strokeStyle = "#8a8a98"; ctx.lineWidth = 3; ctx.strokeRect(s.x, s.y, s.w, s.h); }
        // 地上的紫色黏液
        for (const t of MAP.traps) { ctx.fillStyle = "rgba(160,32,160,.35)"; ctx.beginPath(); ctx.arc(t.x, t.y, 34, 0, Math.PI * 2); ctx.fill(); }
        for (const [n, x, y] of MAP.labels || []) text(n, x, y, "rgba(255,238,0,.55)", 15, 900);      // 艙室的名字（托密爾號）
      }
    }
    // 白色的固方陣（方塊疊成的礦石）
    function oreArt(x, y, now, special, done) {
      const a = done ? 0.35 : 1; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
      ctx.fillStyle = "#f4f4f4"; ctx.strokeStyle = "#9a9aa8"; ctx.lineWidth = 2;
      for (const [dx, dy, s] of [[-16, 2, 22], [4, 6, 18], [-6, -14, 20], [12, -8, 14]]) { ctx.fillRect(dx, dy, s, s); ctx.strokeRect(dx, dy, s, s); }
      if (special) { ctx.fillStyle = `rgba(255,40,60,${0.6 + 0.3 * Math.sin(now / 250)})`; ctx.beginPath(); ctx.arc(0, 4, 5, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    function shipArt(x, y, now, fixed) {
      ctx.save(); ctx.translate(x, y); ctx.scale(0.55, 0.55);
      ctx.fillStyle = fixed ? "#9a9aa8" : "#6a6a74"; ctx.strokeStyle = "#1a1a20"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(96, 0); ctx.lineTo(0, 78); ctx.lineTo(-96, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = fixed ? `rgba(255,${60 + 40 * Math.sin(now / 300)},60,1)` : "#7a1a1a"; ctx.beginPath(); ctx.ellipse(0, 0, 38, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      for (const s of [-1, 1]) { ctx.strokeStyle = "#2a2a30"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(s * 54, 14); ctx.lineTo(s * 54, 44); ctx.stroke(); ctx.fillStyle = fixed ? "#b8b8c4" : "#55555e"; ctx.beginPath(); ctx.arc(s * 54, 56, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
      if (!fixed) { ctx.strokeStyle = "#1a1a20"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-40, -30); ctx.lineTo(-22, -6); ctx.lineTo(-44, 14); ctx.stroke(); }
      ctx.restore();
    }
    // 托密爾號的罹難者：半透明、一格一格抖動的人影
    function ghostArt(x, y, now) {
      ctx.save(); ctx.globalAlpha = 0.55 + 0.2 * Math.sin(now / 140 + x);
      for (let i = 0; i < 9; i++) { const yy = y - 40 + i * 9, dx = Math.random() < 0.15 ? (Math.random() - 0.5) * 14 : 0, w = i < 2 ? 14 : i < 6 ? 24 : 18; ctx.fillStyle = i % 3 === 0 ? "#b8a8ff" : "#8a7ad8"; ctx.fillRect(x - w / 2 + dx, yy, w, 8); }
      ctx.restore();
    }
    function landDraw(now) {
      if (MAP.kTomil) for (const c of MAP.consoles || []) { ghostArt(c.x, c.y, now); text(c.name, c.x, c.y - 52, "#c8b8ff", 13, 900); }
      if (MAP.kShip) for (const c of MAP.consoles || []) { ctx.fillStyle = "#3a3a46"; ctx.fillRect(c.x - 40, c.y - 22, 80, 44); ctx.fillStyle = `rgba(90,255,154,${0.5 + 0.3 * Math.sin(now / 300)})`; ctx.fillRect(c.x - 32, c.y - 14, 64, 20); text(c.name, c.x, c.y - 36, "#e8e8ff", 13, 900); }
      const ex = MAP.exit; ctx.strokeStyle = "#5aff9a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(ex.x, ex.y, 38 + Math.sin(now / 250) * 3, 0, Math.PI * 2); ctx.stroke();
      text(MAP.kShip ? "破損的氣閘（回到洞穴）" : MAP.kCave ? "洞口（回到地面）" : "戰機＋信號標（返回基地）", ex.x, ex.y - 56, "#5aff9a", 13, 900);
      for (const o of MAP.ores || []) oreArt(o.x, o.y, now, false, salv()[o.id]);
      for (const sp of MAP.salvage || []) {
        const done = salv()[sp.id];
        if (sp.where === "water") { ctx.save(); ctx.globalAlpha = done ? 0.3 : 1; ctx.strokeStyle = "#e8fff0"; ctx.lineWidth = 3; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(sp.x, sp.y, 16 + ((now / 40 + i * 14) % 28), 0, Math.PI * 2); ctx.globalAlpha = (done ? 0.2 : 0.7) * (1 - ((now / 40 + i * 14) % 28) / 28); ctx.stroke(); } ctx.restore(); oreArt(sp.x, sp.y, now, true, done); }
        else if (sp.where === "ore") oreArt(sp.x, sp.y, now, true, done);
        else { ctx.save(); ctx.globalAlpha = done ? 0.3 : 1; ctx.fillStyle = "#7a7a88"; ctx.fillRect(sp.x - 24, sp.y - 8, 30, 14); ctx.fillRect(sp.x - 4, sp.y - 20, 18, 26); ctx.fillStyle = "#b89a6a"; ctx.fillRect(sp.x + 10, sp.y + 2, 26, 8); ctx.restore(); }
      }
      if (MAP.kCave && kk().shipCave === MAP.kCave) { shipArt(MAP.shipAt.x, MAP.shipAt.y, now, kk().shipFixed); text(kk().shipFixed ? "窒礙難行號（探測機）" : "損壞的探測機", MAP.shipAt.x, MAP.shipAt.y - 62, "#ffd0d0", 14, 900); }
      if (MAP.kTomil) for (const t of MAP.traps) { ctx.strokeStyle = "#a020a0"; ctx.lineWidth = 3; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(t.x + (i - 2) * 9, t.y + 8); ctx.quadraticCurveTo(t.x + (i - 2) * 9 + Math.sin(now / 200 + i) * 8, t.y - 12, t.x + (i - 2) * 12 + Math.sin(now / 240 + i) * 10, t.y - 28); ctx.stroke(); } }
    }
    // 原生物種：綠色的觸手生物（深紅的圓底、紅圈綠點的觸手）
    function nativeArt(e, now, red) {
      ctx.save(); ctx.translate(e.x, e.y);
      ctx.fillStyle = red ? "#ff5a5a" : "#800018"; ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#22b04a"; ctx.fillStyle = "#22b04a"; ctx.lineWidth = 4;
      for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.5 + Math.sin(now / 400 + i) * 0.25; const ax = Math.cos(a) * 20, ay = Math.sin(a) * 20; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(ax, ay); ctx.stroke(); ctx.beginPath(); ctx.arc(ax, ay, 5, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = "#ff2a2a"; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = "#22b04a"; ctx.lineWidth = 4; }
      ctx.beginPath(); ctx.ellipse(0, 0, 6, 12, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // 外星物種：灰色的船體碎片被紫色的觸手纏住
    function alienArt(e, now, red) {
      ctx.save(); ctx.translate(e.x, e.y);
      ctx.fillStyle = red ? "#ffb0b0" : "#808090"; ctx.strokeStyle = "#111"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-22, 10); ctx.lineTo(-8, -18); ctx.lineTo(18, -6); ctx.lineTo(24, 14); ctx.lineTo(-6, 18); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "#ffee00"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-12, 4); ctx.lineTo(14, 4); ctx.stroke();
      ctx.strokeStyle = "#a020a0"; ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) { const a = i * 1.26 + now / 900; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10); for (let k = 1; k <= 4; k++) ctx.lineTo(Math.cos(a + Math.sin(now / 200 + k + i) * 0.5) * (10 + k * 7), Math.sin(a + Math.sin(now / 200 + k + i) * 0.5) * (10 + k * 7)); ctx.stroke(); }
      ctx.restore();
    }
    function baseClick(p) {
      const t = MAP.terminal;
      if (p.x > t.x - t.w / 2 && p.x < t.x + t.w / 2 && p.y > t.y - t.h / 2 && p.y < t.y + t.h / 2) { K.reach({ x: t.x, y: t.y + 100 }, 70, terminalPanel); return true; }
      const hg = MAP.hexes.hangar;
      if (Math.abs(p.x - hg.cx) < 70 && Math.abs(p.y - hg.cy) < 110) { K.reach({ x: hg.cx, y: hg.cy + 160 }, 80, hangarPanel); return true; }
      const bl = MAP.blockade;
      if (p.x > bl.x - 30 && p.x < bl.x + bl.w + 30 && p.y > bl.y - 30 && p.y < bl.y + bl.h + 30) { K.reach({ x: bl.x + bl.w / 2 + 40, y: bl.y - 40 }, 80, blockadePanel); return true; }
      return false;
    }
    let exitHint = 0;
    function baseUpdate() {
      if (dist(me.x, me.y, MAP.warpe.x, MAP.warpe.y) < 54) { const w = R.MAPS.KN59810.warp; api.changeScene(null, { x: w.x, y: w.y + 120 }, "回到克亞貝魯巴斯諾（總部）"); }
    }
    const poly = (pts, fill, stroke, lw = 3) => { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } };
    const pipeQuad = (pp) => { const dx = pp.b.x - pp.a.x, dy = pp.b.y - pp.a.y, L = Math.hypot(dx, dy), nx = (-dy / L) * pp.w / 2, ny = (dx / L) * pp.w / 2; return [[pp.a.x + nx, pp.a.y + ny], [pp.b.x + nx, pp.b.y + ny], [pp.b.x - nx, pp.b.y - ny], [pp.a.x - nx, pp.a.y - ny]]; };
    function baseFloor(now, x0, y0) {
      ctx.fillStyle = "#06061a"; ctx.fillRect(x0, y0, 1280, 720);
      // 扭曲次元：先畫在最底下（紫色的方塊碎片）
      const D = MAP.distortion;
      for (let i = 0; i < 46; i++) {
        const a = i * 2.399, r = (i % 9) * (D.r / 9) * (0.9 + 0.1 * Math.sin(now / 500 + i)), s = 34 + (i % 5) * 10, jx = Math.sin(now / 130 + i * 3) * 5, jy = Math.cos(now / 170 + i * 2) * 5;
        ctx.save(); ctx.translate(D.x + Math.cos(a) * r + jx, D.y + Math.sin(a) * r * 0.9 + jy); ctx.rotate(Math.sin(now / 700 + i) * 0.5 + i);
        ctx.fillStyle = ["#7a1ea8", "#4a14b0", "#a02ac0", "#5a2ac8"][i % 4]; ctx.globalAlpha = 0.65; ctx.fillRect(-s / 2, -s / 2, s, s);
        ctx.globalAlpha = 1; ctx.strokeStyle = "#c8a0ff"; ctx.lineWidth = 2; ctx.strokeRect(-s / 2, -s / 2, s, s); ctx.restore();
      }
      // 通道
      for (const pp of MAP.pipes) { poly(pipeQuad(pp), pp.blue ? "#10304a" : "#161638", pp.blue ? "#3ab0e8" : "#5a6aa8", 4); }
      // 六角房
      for (const h of Object.values(MAP.hexes)) {
        const pts = MAP.hexPoly(h);
        poly(pts, "#101030", h.col, 5);
        ctx.save(); ctx.clip(); ctx.strokeStyle = "rgba(90,120,255,.13)"; ctx.lineWidth = 1;
        for (let x = Math.floor((h.cx - h.rx) / 64) * 64; x < h.cx + h.rx; x += 64) { ctx.beginPath(); ctx.moveTo(x, h.cy - h.ry); ctx.lineTo(x, h.cy + h.ry); ctx.stroke(); }
        for (let y = Math.floor((h.cy - h.ry) / 64) * 64; y < h.cy + h.ry; y += 64) { ctx.beginPath(); ctx.moveTo(h.cx - h.rx, y); ctx.lineTo(h.cx + h.rx, y); ctx.stroke(); }
        ctx.restore();
        text(h.name, h.cx, h.cy - h.ry + 90, h.col, 26, 900);
      }
      // 機庫：停著一架戰機（紅色三角形）
      const hg = MAP.hexes.hangar;
      ctx.fillStyle = "rgba(232,58,90,.2)"; ctx.strokeStyle = "#e83a5a"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(hg.cx - 50, hg.cy + 90); ctx.lineTo(hg.cx, hg.cy - 90); ctx.lineTo(hg.cx + 50, hg.cy + 90); ctx.closePath(); ctx.fill(); ctx.stroke();
      text("戰機（點一下改裝）", hg.cx, hg.cy + 130, "#ff9aa8", 13, 900);
      // 作戰桌（選關）
      const T = MAP.terminal;
      ctx.fillStyle = "#1a1a48"; ctx.fillRect(T.x - T.w / 2, T.y - T.h / 2, T.w, T.h); ctx.strokeStyle = "#e83a5a"; ctx.lineWidth = 4; ctx.strokeRect(T.x - T.w / 2, T.y - T.h / 2, T.w, T.h);
      MAP.stageGates.forEach((g, i) => { const gx = T.x - 90 + i * 90; ctx.fillStyle = g.col; ctx.globalAlpha = 0.3 + 0.2 * Math.sin(now / 300 + i); ctx.fillRect(gx - 34, T.y - 34, 68, 68); ctx.globalAlpha = 1; text(String(g.stage), gx, T.y + 6, "#fff", 22, 900); });
      text("作戰計畫", T.x, T.y + T.h / 2 + 22, "#ffb0bc", 13, 900);
      // 製圖桌、貨箱
      const dsk = MAP.solids[1]; ctx.fillStyle = "#2a2a1a"; ctx.fillRect(dsk.x, dsk.y, dsk.w, dsk.h); ctx.strokeStyle = "#e8c84a"; ctx.lineWidth = 3; ctx.strokeRect(dsk.x, dsk.y, dsk.w, dsk.h);
      for (const c of [MAP.solids[2], MAP.solids[3]]) { ctx.fillStyle = "#1a3048"; ctx.fillRect(c.x, c.y, c.w, c.h); ctx.strokeStyle = "#3ab0e8"; ctx.lineWidth = 3; ctx.strokeRect(c.x, c.y, c.w, c.h); ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + c.w, c.y + c.h); ctx.stroke(); }
      // 紅色封鎖線
      const bl = MAP.blockade;
      ctx.save(); ctx.translate(bl.x + bl.w / 2, bl.y + bl.h / 2); ctx.rotate(0.55);
      ctx.fillStyle = "#e8142a"; ctx.globalAlpha = 0.8 + 0.2 * Math.sin(now / 250); ctx.fillRect(-bl.w / 2 - 10, -14, bl.w + 20, 28); ctx.globalAlpha = 1;
      ctx.strokeStyle = "#5a0010"; ctx.lineWidth = 4; for (const sx of [-bl.w / 2, bl.w / 2]) { ctx.beginPath(); ctx.moveTo(sx - 10, -18); ctx.lineTo(sx + 10, 18); ctx.moveTo(sx + 10, -18); ctx.lineTo(sx - 10, 18); ctx.stroke(); }
      ctx.restore();
      text("封鎖中", bl.x + bl.w / 2, bl.y - 30, "#ff6a7a", 13, 900);
      // 躍遷門（回到外面）
      const w = MAP.warpe, pu = 1 + 0.06 * Math.sin(now / 260);
      for (const [r, lw] of [[58, 5], [34, 4]]) { ctx.strokeStyle = "#3ab0e8"; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(w.x, w.y - r * pu); ctx.lineTo(w.x + r * pu, w.y); ctx.lineTo(w.x, w.y + r * pu); ctx.lineTo(w.x - r * pu, w.y); ctx.closePath(); ctx.stroke(); }
      text("躍遷門（回到總部）", w.x, w.y + 88, "#bfe8ff", 13, 900);
    }
    function baseDraw() {}
    function baseMini(dot, now) {
      dot(MAP.warpe.x, MAP.warpe.y, 4, "#3ab0e8"); dot(MAP.terminal.x, MAP.terminal.y, 4, "#e83a5a"); dot(MAP.blockade.x + 70, MAP.blockade.y + 60, 4, "#e8142a");
    }
    return { update, click, act, npcExtra, draw, drawFloor, drawEnemy, stageText, mini, _play: playStage };
  };
})();
