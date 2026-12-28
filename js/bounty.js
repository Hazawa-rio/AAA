/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/bounty.js": "20261229035722" });
// 懸賞與任務（使用者 12/26：時空驛站、永® 休息站）
//   這一輪冒險共用：存在 R.Adventure 的 bounty（換時空、回酒館都還在；冒險結束就清掉）
//   懸賞（時空驛站貼出）：boss＝打倒某個時空的 Boss（接下之後打倒才算）、item＝帶來某個時空的物品（行囊裡有就能交）
//   任務（驛站、休息站都有）：打贏幾場戰鬥、完美閃避幾次、完成幾個時空的正規化後離開（接下之後開始算）
//   交付：時空驛站（懸賞＋任務）、永® 休息站（任務；懸賞可以代收，扣手續費）——能不能走到這兩個地方是運氣
//   計數的掛鉤：battle-ui.js（打贏）、battle.js（完美閃避）、transit.js（離開時空）
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = () => R.Data?.get("stations") || {};
  const RANKS = ["C", "B", "A", "S", "SS", "SSS"];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let nextId = Date.now() % 100000;

  function adv() { return R.Adventure?.get?.() || null; }
  function state(a) { a.bounty = a.bounty || { active: [], quests: [], c: { wins: 0, perfect: 0, worlds: 0 } }; a.bounty.c = a.bounty.c || { wins: 0, perfect: 0, worlds: 0 }; return a.bounty; }
  function edit(fn) { const a = adv(); if (!a) return null; const s = state(a); const r = fn(s, a); R.Adventure.save(a); return r; }

  // ===== 懸賞的來源：做好了的時空裡的 Boss、敵人掉的東西（圖鑑的 BY_WORLD）=====
  // only：只要這幾個時空（例如冒險者協會只貼 RPG 主題的）
  function worldsOf(only) {
    const B = R.Bestiary?.BY_WORLD || {}, T = R.Transit;
    return Object.entries(B).filter(([w]) => w !== "TRIAL" && (!T || T.playable(w)) && (!only || only.includes(w)));
  }
  // RPG 主題（劍與魔法的異世界）的時空（使用者 12/27：冒險者協會只連這些）
  const isRpg = (w) => R.Commissions?.WORLDS?.[w]?.style === "isekai";
  // 日式妖怪主題（使用者 12/28：浮世瀧月坂只連這些）
  const isYk = (w) => R.Commissions?.WORLDS?.[w]?.style === "yokai";
  function bossPool(only) {
    const E = R.CONFIG?.enemies || {}, out = [];
    for (const [w, l] of worldsOf(only)) for (const k of l) if (E[k]?.bigBar && !out.some((x) => x.kind === k)) out.push({ kind: k, world: w });
    return out;
  }
  function itemPool(only) {
    const E = R.CONFIG?.enemies || {}, out = [], skip = D().potions || [];
    for (const [w, l] of worldsOf(only)) for (const k of l) for (const d of E[k]?.drops || []) if (!skip.includes(d.item) && R.Bag?.get(d.item) && !out.some((x) => x.item === d.item)) out.push({ item: d.item, world: w, from: k });
    return out;
  }
  const rankOf = (w) => R.LevelSync?.rankOf?.(w) || R.Commissions?.WORLDS?.[w]?.rank || "C";
  const wName = (w) => R.Transit?.name?.(w) || R.Commissions?.WORLDS?.[w]?.name || w;
  const eName = (k) => R.CONFIG?.enemies?.[k]?.name || k;
  const iName = (id) => R.Bag?.get(id)?.name || id;

  function reward(goldRange, extra, rank) {
    const B = D().bounty || {}, r = { gold: Math.round(rnd(goldRange[0], goldRange[1]) * (1 + (B.rankGold || 0) * Math.max(0, RANKS.indexOf(rank)))) };
    const x = Math.random();
    if (x < (extra?.potion || 0)) r.potion = pick(D().potions || ["potionHp"]);
    else if (x < (extra?.potion || 0) + (extra?.treasure || 0)) r.treasure = true;
    else r.gold = Math.round(r.gold * 1.3);
    return r;
  }
  function rewardText(r) {
    const bits = [`${r.gold} 金幣`];
    if (r.potion) bits.push(`${iName(r.potion)} ×2`);
    if (r.treasure) bits.push("一件寶物");
    return bits.join("＋");
  }
  function genBounties(n, only) {
    const B = D().bounty || {}, out = [], taken = new Set((adv() ? state(adv()).active : []).map((b) => b.kind || b.item));
    const bosses = shuffle(bossPool(only)).filter((b) => !taken.has(b.kind)), items = shuffle(itemPool(only)).filter((b) => !taken.has(b.item));
    for (let i = 0; i < n; i++) {
      const useBoss = bosses.length && (!items.length || Math.random() < 0.55);
      if (useBoss) { const b = bosses.shift(); out.push({ id: `b${nextId++}`, type: "boss", kind: b.kind, world: b.world, reward: reward(B.bossGold || [60, 100], B.extra, rankOf(b.world)) }); }
      else if (items.length) { const b = items.shift(); out.push({ id: `b${nextId++}`, type: "item", item: b.item, need: rnd(...(B.itemNeed || [1, 2])), world: b.world, reward: reward(B.itemGold || [35, 60], B.extra, rankOf(b.world)) }); }
    }
    return out;
  }
  // Q：任務的設定（預設是驛站的；冒險者協會傳自己的，任務會標 guild：只能回協會交）
  function genQuests(n, Q0) {
    const Q = Q0 || D().quests || {}, L = shuffle(Q.list || []), out = [];
    for (let i = 0; i < n && L.length; i++) { const t = L[i % L.length], need = rnd(t.need[0], t.need[1]); out.push({ id: `q${nextId++}`, type: t.type, need, text: t.text.replace("{n}", need), reward: reward([t.gold * need, t.gold * need], Q.extra, "C"), guild: Q.guild || undefined }); }
    return out;
  }
  const bountyText = (b) => (b.type === "boss" ? `打倒「${eName(b.kind)}」（${wName(b.world)}）` : `帶來「${iName(b.item)}」×${b.need}（${wName(b.world)}）`);

  // ===== 狀態 =====
  const B0 = (R.Bounty = {
    D, bossPool, itemPool, genBounties, genQuests, bountyText, rewardText, wName, eName, iName, rankOf, isRpg,
    rpgWorlds() { return Object.keys(R.Commissions?.WORLDS || {}).filter(isRpg); },
    isYokai: isYk,
    ykWorlds() { return Object.keys(R.Commissions?.WORLDS || {}).filter(isYk); },
    ykBosses() { return bossPool(this.ykWorlds()); },
    get() { const a = adv(); return a ? state(a) : null; },
    accept(b) {
      return edit((s) => {
        if (s.active.length >= (D().bounty?.max || 3)) return { ok: false, text: `懸賞最多同時接 ${D().bounty?.max || 3} 張` };
        if (s.active.some((x) => x.id === b.id)) return { ok: false, text: "已經接了" };
        s.active.push(Object.assign({}, b, { done: false })); return { ok: true, text: `接下懸賞：${bountyText(b)}` };
      }) || { ok: false, text: "（測試模式：沒有冒險進行中）" };
    },
    acceptQuest(q) {
      return edit((s) => {
        if (s.quests.length >= (D().quests?.max || 3)) return { ok: false, text: `任務最多同時接 ${D().quests?.max || 3} 個` };
        if (s.quests.some((x) => x.id === q.id)) return { ok: false, text: "已經接了" };
        s.quests.push(Object.assign({}, q, { start: s.c[q.type] || 0 })); return { ok: true, text: `接下任務：${q.text}` };
      }) || { ok: false, text: "（測試模式：沒有冒險進行中）" };
    },
    // 冒險者協會（使用者 12/28）：協會的打 Boss 懸賞（guild）已經打倒、或協會任務「打倒 Boss」已經完成 → 出口一定有回協會的路
    guildReturn() { const s = this.get(); if (!s) return false; return s.active.some((b) => b.guild && b.type === "boss" && b.done) || s.quests.some((q) => q.guild && q.type === "rpgBoss" && this.questLeft(q, s) <= 0); },
    questLeft(q, s = this.get()) { return Math.max(0, q.need - ((s?.c?.[q.type] || 0) - (q.start || 0))); },
    ready(b, run) { return b.type === "boss" ? !!b.done : (R.Bag?.count(run?.items || [], b.item) || 0) >= b.need; },
    // 交付：發獎勵到這一趟的 run（金幣、行囊）和寶物欄；fee＝金幣的手續費比例
    pay(r, run, charId, fee = 0) {
      const gold = Math.round(r.gold * (1 - fee)); run.gold = (run.gold || 0) + gold;
      const out = [`${gold} 金幣${fee ? `（扣掉 ${Math.round(fee * 100)}% 手續費）` : ""}`];
      if (r.potion) { const n = R.Bag?.add(run.items, r.potion, 2) || 0; out.push(n ? `${iName(r.potion)} ×${n}` : `${iName(r.potion)}（行囊滿了，放不下）`); }
      if (r.treasure && R.Items && charId) {
        const have = R.Progress?.load(charId).items || [], L = Object.keys(R.Items.LIST).filter((id) => !have.includes(id) && !R.Items.LIST[id].sig && !R.Items.LIST[id].shop && R.Items.LIST[id].rarity !== "legendary");
        const id = pick(L);
        if (id) { const g = R.Items.give(charId, id); out.push(g.ok ? `寶物「${R.Items.get(id).name}」` : g.text); }
        else run.gold += 40, out.push("40 金幣（沒有能給的寶物了）");
      }
      return out.join("、");
    },
    turnIn(id, run, charId, fee = 0) {
      const s = this.get(); if (!s) return { ok: false, text: "沒有冒險進行中" };
      const b = s.active.find((x) => x.id === id); if (!b) return { ok: false, text: "找不到這張懸賞" };
      if (!this.ready(b, run)) return { ok: false, text: b.type === "boss" ? "還沒打倒目標" : `行囊裡的「${iName(b.item)}」不夠` };
      if (b.type === "item") R.Bag.remove(run.items, b.item, b.need);
      const got = this.pay(b.reward, run, charId, fee);
      edit((st) => { st.active = st.active.filter((x) => x.id !== id); st.doneN = (st.doneN || 0) + 1; });
      return { ok: true, text: `懸賞完成：${bountyText(b)}——得到 ${got}` };
    },
    turnInQuest(id, run, charId) {
      const s = this.get(); if (!s) return { ok: false, text: "沒有冒險進行中" };
      const q = s.quests.find((x) => x.id === id); if (!q) return { ok: false, text: "找不到這個任務" };
      if (this.questLeft(q, s) > 0) return { ok: false, text: `還差 ${this.questLeft(q, s)}` };
      const got = this.pay(q.reward, run, charId, 0);
      edit((st) => { st.quests = st.quests.filter((x) => x.id !== id); });
      return { ok: true, text: `任務完成：${q.text}——得到 ${got}` };
    },
    // ===== 計數的掛鉤 =====
    // 冒險者協會的專屬任務：rpgWins 在 RPG 主題時空打贏、rpgBoss 打倒 RPG 主題時空的 Boss、rpgWorlds 完成 RPG 主題時空的正規化後離開
    onWin(kinds) {
      const w = R.Profile?.trip?.()?.world, rpg = w && isRpg(w), boss = kinds.some((k) => R.CONFIG?.enemies?.[k]?.bigBar);
      edit((s) => { if (rpg) { s.c.rpgWins = (s.c.rpgWins || 0) + 1; if (boss) s.c.rpgBoss = (s.c.rpgBoss || 0) + 1; } });
      // 浮世瀧月坂（使用者 12/28）：妖怪時空的計數、打倒過的 Boss（茶屋客人的請託看這個）
      edit((s) => { if (w && isYk(w)) { s.c.ykWins = (s.c.ykWins || 0) + 1; if (boss) s.c.ykBoss = (s.c.ykBoss || 0) + 1; } s.killed = [...(s.killed || []), ...kinds.filter((k) => R.CONFIG?.enemies?.[k]?.bigBar)].slice(-60); });
      edit((s) => { s.c.wins++; for (const b of s.active) if (b.type === "boss" && !b.done && kinds.includes(b.kind)) b.done = true; });
    },
    onPerfect() { edit((s) => { s.c.perfect++; }); },
    onLeave(trip) {
      if (R.Transit?.isTransit?.(trip.world)) return;
      if (!R.Transit?.explored?.(trip)) return;
      edit((s) => { s.c.worlds++; if (isRpg(trip.world)) s.c.rpgWorlds = (s.c.rpgWorlds || 0) + 1; if (isYk(trip.world)) s.c.ykWorlds = (s.c.ykWorlds || 0) + 1; s.normed = [...(s.normed || []), trip.world].slice(-60); });
    },
    // 地圖右上角的目標欄
    goals(run) {
      const s = this.get(); if (!s) return [];
      const out = [];
      for (const b of s.active) out.push([b.guild ? "協會懸賞" : "懸賞", `${bountyText(b)}${this.ready(b, run) ? (b.guild ? "——可以交付了（回冒險者協會）" : "——可以交付了（時空驛站，或永® 休息站代收）") : ""}`]);
      for (const q of s.quests) { const l = this.questLeft(q, s); out.push([q.guild ? "協會任務" : "任務", `${q.text}${l ? `（還差 ${l}）` : q.guild ? "——完成了，回冒險者協會領取" : "——完成了，回驛站或休息站領取"}`]); }
      return out;
    },
    // ===== 面板：懸賞、任務的卡片（驛站和休息站共用）=====
    // mode：post＝可以接（posted＝這次貼出來的）；active＝接下的（可以交付）
    cardsHtml({ posted = [], quests = [], run, esc, canTurnIn = true, fee = 0, showPost = true, bounties = true, guild = false }) {
      const s = this.get() || { active: [], quests: [], c: {} };
      const card = (title, body, foot, cls = "") => `<span class="st-card ${cls}"><b>${esc(title)}</b><span class="st-body">${body}</span>${foot}</span>`;
      let h = "";
      if (bounties) {
        h += `<span class="st-h">接下的懸賞（${s.active.length} / ${D().bounty?.max || 3}）</span><span class="st-cards">`;
        h += s.active.length ? s.active.map((b) => card(b.type === "boss" ? "討伐" : "收集", `${esc(bountyText(b))}<br><small>報酬：${esc(rewardText(b.reward))}</small>`,
          this.ready(b, run) ? (canTurnIn ? `<button type="button" class="primary" data-act="stTurn" data-id="${b.id}">交付${fee ? `（手續費 ${Math.round(fee * 100)}%）` : ""}</button>` : `<small>可以交付了——回時空驛站</small>`) : `<small>${b.type === "boss" ? "還沒打倒" : `行囊裡有 ${R.Bag?.count(run?.items || [], b.item) || 0} / ${b.need}`}</small>`, this.ready(b, run) ? "ready" : "")).join("") : `<span class="tv-note">還沒有接懸賞。</span>`;
        h += `</span>`;
        if (showPost) {
          const open = posted.filter((b) => !s.active.some((x) => x.id === b.id));
          h += `<span class="st-h">懸賞板上的懸賞單</span><span class="st-cards">` + (open.length ? open.map((b) => card(b.type === "boss" ? "討伐" : "收集", `${esc(bountyText(b))}<br><small>報酬：${esc(rewardText(b.reward))}</small>`, `<button type="button" data-act="stTake" data-id="${b.id}">接下</button>`, "post")).join("") : `<span class="tv-note">板子上空空的。</span>`) + `</span>`;
        }
      }
      if (quests) {
        h += `<span class="st-h">接下的任務（${s.quests.length} / ${D().quests?.max || 3}）</span><span class="st-cards">`;
        h += s.quests.length ? s.quests.map((q) => { const l = this.questLeft(q, s); return card(q.guild ? "協會任務" : "任務", `${esc(q.text)}<br><small>報酬：${esc(rewardText(q.reward))}</small>`, l ? `<small>還差 ${l}</small>` : q.guild && !guild ? `<small>完成了——回冒險者協會領取</small>` : `<button type="button" class="primary" data-act="stQTurn" data-id="${q.id}">領取報酬</button>`, (l ? "" : "ready") + (q.guild ? " guild" : "")); }).join("") : `<span class="tv-note">還沒有接任務。</span>`;
        h += `</span>`;
        const openQ = quests.filter((q) => !s.quests.some((x) => x.id === q.id));
        if (openQ.length) h += `<span class="st-h">可以接的任務</span><span class="st-cards">` + openQ.map((q) => card(q.guild ? "協會任務" : "任務", `${esc(q.text)}<br><small>報酬：${esc(rewardText(q.reward))}</small>`, `<button type="button" data-act="stQTake" data-id="${q.id}">接下</button>`, "post")).join("") + `</span>`;
      }
      return h;
    },
  });
})();
