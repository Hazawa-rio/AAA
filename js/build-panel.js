/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/build-panel.js": "20261229233816" });
// 角色狀態介面（使用者 12/29：原本的「角色成長」改成更具體的角色狀態，加入刻印）
//   分頁：狀態（總覽）／等級與數值／技能強化（或命路）／寶物／刻印
// 選角頁和戰鬥頁共用：R.BuildPanel.open(角色 id, { onClose(changed) {} })
(function () {
  const R = window.RPG;
  const P = () => R.Progress;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const fmt = (n) => (Math.round(n * 10) / 10).toString();

  let root = null, ch = null, build = null, changed = false, opts = {}, notes = [], tab = "status", markSel = null;

  function ensureRoot() {
    if (root) return root;
    root = document.createElement("div");
    root.id = "buildPanel";
    root.className = "bp-overlay hidden";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "角色狀態");
    document.body.appendChild(root);
    root.addEventListener("click", onClick);
    root.addEventListener("toggle", (e) => { if (e.target.classList?.contains("bp-test")) { if (e.target.closest(".mk-wrap")) tOpenM = e.target.open; else tOpen = e.target.open; } }, true);
    root.addEventListener("input", onInput);
    root.addEventListener("change", onInput);
    document.addEventListener("keydown", (e) => {
      if (!root.classList.contains("hidden") && e.key === "Escape") { e.stopPropagation(); close(); }
    }, true);
    return root;
  }

  function open(charId, o = {}) {
    ch = R.CHARACTERS[charId];
    if (!ch) return;
    opts = o; changed = false; notes = [];
    build = P().load(ch.id);
    notes = P().normalize(ch, build);
    ensureRoot().classList.remove("hidden");
    render();
    root.querySelector(".bp-close")?.focus();
  }

  function close() {
    if (!root || root.classList.contains("hidden")) return;
    root.classList.add("hidden");
    opts.onClose?.(changed);
    // 不在戰鬥中（酒館、地圖、戰鬥已經結束）：有到了等級還沒抉擇的命運卡就抽
    const B = R._B;
    if (!B || B.phase === "over" || B.dead) R.FateUI?.check(ch.id);
  }

  function commit(msg) {
    notes = P().normalize(ch, build);
    if (msg) notes.unshift(msg);
    P().save(ch.id, build);
    changed = true;
    render();
  }

  // ---------- 技能強化的規則 ----------
  function pickOf(skill, tier) { return build.picks.find((p) => p.skill === skill && p.tier === tier); }
  function choose(skill, tier, id) {
    const d = P().derive(ch, build);
    if (skill === "w") {
      if (!d.wUnlocked) return commit(`大招強化要 Lv ${P().W_LEVEL} 才能選`);
      build.w = build.w === id ? null : id;
      return commit();
    }
    const cur = pickOf(skill, tier);
    if (cur && cur.choice === id) {           // 再點一次：取消
      if (tier === 1 && pickOf(skill, 2)) return commit("要先取消第二次強化，才能取消第一次");
      build.picks = build.picks.filter((p) => p !== cur);
      return commit();
    }
    if (cur) { cur.choice = id; return commit(); }   // 同一層換另一個
    if (tier === 2 && !pickOf(skill, 1)) return commit("要先選第一次強化");
    if (d.eqUsed >= d.eqTotal) {
      const next = P().EQ_LEVELS.find((l) => l > d.level);
      return commit(next ? `沒有可用的強化次數（下一次在 Lv ${next}）` : "強化次數已經用完");
    }
    build.picks.push({ skill, tier, choice: id });
    commit();
  }

  // ---------- 事件 ----------
  function onClick(e) {
    if (e.target === root) return close();
    const b = e.target.closest("[data-act]");
    if (!b || b.disabled) return;
    const a = b.dataset.act;
    if (a === "close") return close();
    if (a === "mkOpt") { try { const k = b.dataset.key; localStorage.setItem(k, localStorage.getItem(k) === "1" ? "0" : "1"); } catch (e) {} render(); return; }      // 刻印自帶的選項（例如止痛劑）
    if (a === "tab") { tab = b.dataset.t; notes = []; render(); root.querySelector(`[data-act="tab"][data-t="${tab}"]`)?.focus(); return; }
    if (a === "mkSel") { if (tab !== "marks") { tab = "marks"; markSel = b.dataset.id; return render(); } markSel = markSel === b.dataset.id ? null : b.dataset.id; return render(); }
    if (a === "mkAdd") { const r = R.Engravings.can(ch, build, b.dataset.id); if (!r.ok) return commit(r.why); (build.marks = build.marks || []).push(b.dataset.id); markSel = b.dataset.id; return commit(`刻上了【${R.Engravings.get(b.dataset.id).name}】（測試用）`); }
    if (a === "mkDrop") { const i = (build.marks || []).lastIndexOf(b.dataset.id); if (i >= 0) build.marks.splice(i, 1); return commit(`拿掉了一層【${R.Engravings.get(b.dataset.id)?.name || b.dataset.id}】`); }
    if (a === "xp") {
      build.xp = Math.min(P().xpForLevel(P().MAX_LEVEL), build.xp + Number(b.dataset.v));
      return commit();
    }
    if (a === "lv") return setLevel(P().derive(ch, build).level + Number(b.dataset.v));
    if (a === "reset") {
      if (!confirmReset()) return;
      const items = build.items || [], sig = build.sig;
      build = P().empty();
      const marks = build.marks || [];
      build.items = items; build.marks = marks; if (sig) build.sig = sig;                 // 寶物、專武、刻印不會因為重置成長而消失
      return commit("已重置成長（寶物、刻印保留）");
    }
    if (a === "pt") {
      const k = b.dataset.k, d = P().derive(ch, build), v = Number(b.dataset.v);
      if (v > 0 && d.pointsUsed >= d.pointsTotal) return commit(`沒有強化點了（每 ${P().POINT_EVERY} 等 1 點）`);
      if (v < 0 && !build.points[k]) return;
      build.points[k] += v;
      return commit();
    }
    if (a === "upg") return choose(b.dataset.skill, Number(b.dataset.tier), b.dataset.id);
    if (a === "fateRoute") {
      const r = Number(b.dataset.r);
      if (build.route === r) return;
      const had = Object.keys(build.nodes || {}).length;
      build.route = r; build.nodes = {}; build.draws = {};
      return commit(`走上命路「${R.Fate.routes(ch)[r].n}」${had ? "（換了命路，節點的選擇已經清掉）" : ""}`);
    }

    if (a === "itemDrop") {
      build.items = (build.items || []).filter((x) => x !== b.dataset.id);
      return commit(`拿掉了【${R.Items.get(b.dataset.id).name}】`);
    }
    if (a === "itemAdd") {
      build.items = build.items || [];
      if (build.items.length >= R.Items.SLOTS) return commit("寶物欄已滿");
      if (R.Items.get(b.dataset.id)?.handCannon && build.items.some((x) => R.Items.get(x)?.handCannon)) return commit("手炮只能裝一個");
      build.items.push(b.dataset.id);
      return commit(`放入了【${R.Items.get(b.dataset.id).name}】（測試用）`);
    }
  }
  // 重置要再按一次確認（不用瀏覽器的對話框）
  let resetArmed = 0;
  function confirmReset() {
    const now = Date.now();
    if (now - resetArmed < 2500) { resetArmed = 0; return true; }
    resetArmed = now;
    const btn = root.querySelector('[data-act="reset"]');
    if (btn) { btn.textContent = "再按一次確認重置"; btn.classList.add("warn"); }
    setTimeout(() => { if (resetArmed && Date.now() - resetArmed >= 2500 && btn?.isConnected) { btn.textContent = "重置成長"; btn.classList.remove("warn"); } }, 2600);
    return false;
  }
  function onInput(e) {
    const t = e.target;
    if (t.dataset.act === "tSearch") { tq = t.value.trim(); return tFilter(); }
    if (t.dataset.act === "tRar") { tr = t.value; return tFilter(); }
    if (t.dataset.act !== "lvInput") return;
    const v = Number(t.value);
    if (!Number.isFinite(v)) return;
    if (e.type === "input") {               // 拖曳中只更新數字，放開（change）才套用
      if (t.type === "range") root.querySelector('input[type="number"][data-act="lvInput"]').value = v;
      return;
    }
    setLevel(v);
  }
  function setLevel(v) {
    const L = Math.max(1, Math.min(P().MAX_LEVEL, Math.round(v)));
    const old = P().derive(ch, build).level;
    const n = P().setLevel(ch, build, L);
    if (L > old) opts.onLevelUp?.(L, old);         // 使用者 12/26：用測試功能升等也要補滿血（地圖、戰鬥自己決定怎麼補）
    P().save(ch.id, build);
    changed = true; notes = n;
    render();
    root.querySelector('input[type="range"]')?.focus();
  }

  // ---------- 畫面 ----------
  function render() {
    const d = P().derive(ch, build), Pr = P();
    const pct = d.xpNeed ? Math.min(100, (d.xpInto / d.xpNeed) * 100) : 100;
    const left = d.pointsTotal - d.pointsUsed;
    const nextAp = d.apBonus < Pr.AP_MAX_BONUS ? `下一次 Lv ${(d.apBonus + 1) * Pr.AP_EVERY}` : "已達上限";

    const statRows = Pr.STATS.map(([k, name]) => {
      const part = d.parts[k], n = build.points[k] || 0;
      return `<tr>
        <th scope="row">${name}</th>
        <td>${fmt(part.base)}</td>
        <td class="g">+${fmt(part.level)}</td>
        <td class="pt">
          <button type="button" class="bp-mini" data-act="pt" data-k="${k}" data-v="-1" ${n ? "" : "disabled"} aria-label="${name} 減少強化點">−</button>
          <span>${n ? `${n} 點 +${fmt(part.points)}` : "—"}</span>
          <button type="button" class="bp-mini" data-act="pt" data-k="${k}" data-v="1" ${left > 0 ? "" : "disabled"} aria-label="${name} 增加強化點">＋</button>
        </td>
        <td class="tot">${d.stats[k]}</td>
      </tr>`;
    }).join("");

    const hp = opts.hp?.();
    const TABS = [["status", "狀態"], ["grow", "等級與數值"], ["skills", d.fateOn ? "命路" : "技能強化"], ["items", "寶物"], ["marks", "刻印"]];
    const nMarks = Object.values(d.marks || {}).reduce((x, y) => x + y, 0);
    const body = tab === "grow" ? `<section class="bp-col bp-one">
            <h3>等級</h3>
            <div class="bp-level">
              <button type="button" class="bp-mini" data-act="lv" data-v="-1" aria-label="降一級">−</button>
              <input type="range" min="1" max="${Pr.MAX_LEVEL}" value="${d.level}" data-act="lvInput" aria-label="等級">
              <button type="button" class="bp-mini" data-act="lv" data-v="1" aria-label="升一級">＋</button>
              <input type="number" min="1" max="${Pr.MAX_LEVEL}" value="${d.level}" data-act="lvInput" aria-label="等級數字">
            </div>
            <div class="bp-xp"><i style="width:${pct}%"></i><span>${d.xpNeed ? `經驗 ${d.xpInto} / ${d.xpNeed}` : "已達最高等級"}</span></div>
            <div class="bp-row">
              <button type="button" class="ghost" data-act="xp" data-v="100">+100 經驗</button>
              <button type="button" class="ghost" data-act="xp" data-v="1000">+1000 經驗</button>
              <button type="button" class="ghost" data-act="reset">重置成長</button>
            </div>

            <h3>數值 <span class="bp-pill ${left ? "on" : ""}">強化點 ${left} / ${d.pointsTotal}</span></h3>
            <table class="bp-stats">
              <thead><tr><th></th><th>基礎</th><th>等級</th><th>強化點</th><th>合計</th></tr></thead>
              <tbody>${statRows}
                <tr><th scope="row">行動點</th><td>${ch.stats.ap}</td><td class="g">+${d.apBonus}</td><td class="pt muted">${nextAp}</td><td class="tot">${d.stats.ap}</td></tr>
              </tbody>
            </table>
            <p class="muted bp-small">每 ${Pr.POINT_EVERY} 等 1 個強化點：生命 +${Pr.POINT_VALUE.hp}、魔力 +${Pr.POINT_VALUE.mp}、攻擊 +${Pr.POINT_VALUE.atk}、防禦 +${Pr.POINT_VALUE.df}、速度 +${Pr.POINT_VALUE.spd}。每 ${Pr.AP_EVERY} 等行動點 +1（最多 +${Pr.AP_MAX_BONUS}）</p>
          </section>` : tab === "skills" ? `<section class="bp-col bp-one">
            ${d.fateOn ? `<h3>命路 <span class="bp-pill ${build.route == null ? "on" : ""}">${build.route == null ? "還沒選" : esc(R.Fate.routes(ch)[build.route].n)}</span></h3>
            <p class="muted bp-small">兩條命路選一條（冒險中在進入第一個時空時選）。★ 是這條命路的大招強化、○ 是技能特化（到等級自動拿到）；◆ 是命運卡——到了等級、離開戰鬥之後，從這條命路的命運卡裡抽兩張選一張，每張都附帶一個<b>考驗</b>。命路只放大優點、不補缺點，缺點交給寶物</p>
            ${fateHtml(d)}` : `<h3>技能強化 <span class="bp-pill ${d.eqTotal - d.eqUsed > 0 ? "on" : ""}">Q / E 強化 ${d.eqTotal - d.eqUsed} / ${d.eqTotal}</span></h3>
            <p class="muted bp-small">Lv ${Pr.EQ_LEVELS.join(" / ")} 各可強化一次 Q 或 E（每個技能兩次：先強化技能本身，再強化附加效果）；Lv ${Pr.W_LEVEL} 強化大招。再點一次已選的可以取消</p>
            ${tree(d)}`}
          </section>` : tab === "items" ? `<section class="bp-col bp-one">${itemsHtml()}</section>` : tab === "marks" ? marksHtml(d) : statusHtml(d, hp);
    root.innerHTML = `
      <div class="bp-panel" style="--c:${ch.color}">
        <header class="bp-head">
          <span class="bp-icon">${esc(ch.name[0])}</span>
          <div><h2>${esc(ch.name)} <span class="bp-lv">Lv ${d.level}</span></h2>
            <p class="muted">這一輪冒險的角色狀態：等級、數值、技能強化、寶物、刻印（戰鬥中不能調整）</p></div>
          <button type="button" class="ghost bp-close" data-act="close" aria-label="關閉">關閉</button>
        </header>
        <nav class="bp-tabs" role="tablist">${TABS.map(([k, n]) => `<button type="button" role="tab" aria-selected="${tab === k}" class="${tab === k ? "on" : ""}" data-act="tab" data-t="${k}">${n}${k === "marks" && nMarks ? `<span class="bp-tabn">${nMarks}</span>` : ""}${k === "grow" && left ? `<span class="bp-tabn">${left}</span>` : ""}</button>`).join("")}</nav>
        <div class="bp-tabbody">${body}</div>
        ${notes.length ? `<p class="bp-notes" role="status">${notes.map(esc).join("<br>")}</p>` : ""}
      </div>`;
  }

  // ---------- 狀態（總覽）----------
  const SLOT_ORDER = { "普攻": 0, Q: 1, E: 2, W: 3 };
  function skillList() {
    const L = Object.entries(ch.skills || {}).filter(([, k]) => k.slot in SLOT_ORDER).sort((a, b) => SLOT_ORDER[a[1].slot] - SLOT_ORDER[b[1].slot]).map(([key, k]) => ({ ...k, hotkey: k.key, key }));
    if (ch.passive) L.push({ key: "passive", slot: "被動", name: ch.passive.name, desc: ch.passive.desc, passive: true });
    return L;
  }
  function upgNames(d) {      // 這個角色現在拿到的技能強化：{ 技能 key: [名字…] }
    const out = {}, ids = d.upg?._all || Object.entries(d.upg || {}).filter(([k]) => k !== "_all").map(([, v]) => v);
    for (const id of ids) for (const t of Object.values(ch.upgrades || {})) for (const tier of t.tiers || []) for (const o of tier) if (o.id === id) (out[t.skill] = out[t.skill] || []).push(o.name);
    return out;
  }
  function costLine(k) {
    const x = [];
    if (k.ap != null) x.push(`行動點 ${k.ap}`);
    if (k.mp) x.push(`魔力 ${k.mp}`);
    if (k.cooldown) x.push(`冷卻 ${k.cooldown} 回合`);
    if (k.charge) x.push(`充能 ${k.charge}`);
    return x.join("・");
  }
  function statusHtml(d, hp) {
    const Pr = P(), names = { hp: "生命", mp: "魔力", atk: "攻擊", df: "防禦", spd: "速度" };
    const tiles = Pr.STATS.filter(([k]) => k !== "mp" || d.stats.mp).map(([k]) => {
      const p = d.parts[k], other = Math.round(d.stats[k] - p.base - p.level - p.points);
      return `<div class="st-tile"><span>${names[k] || k}</span><b>${d.stats[k]}</b><small>基礎 ${fmt(p.base)}${p.level ? `・等級 +${fmt(p.level)}` : ""}${p.points ? `・強化點 +${fmt(p.points)}` : ""}${other ? `・其他 ${other > 0 ? "+" : ""}${other}` : ""}</small></div>`;
    }).join("") + `<div class="st-tile"><span>行動點</span><b>${d.stats.ap}</b><small>基礎 ${ch.stats.ap}${d.apBonus ? `・等級 +${d.apBonus}` : ""}${d.stats.ap - ch.stats.ap - d.apBonus ? `・其他 +${d.stats.ap - ch.stats.ap - d.apBonus}` : ""}</small></div>`;
    const pct = d.xpNeed ? Math.min(100, (d.xpInto / d.xpNeed) * 100) : 100;
    const ups = upgNames(d), E = R.Engravings, I = R.Items;
    const skills = skillList().map((k) => {
      const seals = Object.entries(d.marks || {}).filter(([id]) => E.get(id)?.skill === k.key).map(([id, n]) => sealHtml(E.get(id), n, true)).join("");
      return `<div class="st-skill ${k.ultimate ? "ult" : ""} ${k.passive ? "pas" : ""}">
        <div class="bp-skill-h"><span class="bp-key">${esc(k.slot)}</span><b>${esc(k.name)}</b>${(k.tags || []).map((g) => `<span class="bp-tag">${esc(P().TAG_NAMES[g] || g)}</span>`).join("")}<span class="st-cost">${esc(costLine(k))}</span></div>
        <p>${esc(k.desc || "")}</p>
        ${(ups[k.key] || []).length || seals ? `<div class="st-mods">${(ups[k.key] || []).map((n) => `<span class="st-up">強化：${esc(n)}</span>`).join("")}${seals}</div>` : ""}
      </div>`;
    }).join("");
    const items = (d.items || []).filter((id) => I?.get(id));
    const loose = Object.entries(d.marks || {}).filter(([id]) => { const e = E.get(id); return e && !skillList().some((k) => k.key === e.skill); });
    return `<div class="bp-body">
      <section class="bp-col">
        ${ch.profile ? `<blockquote class="st-quote">${esc(ch.profile)}</blockquote>` : ""}
        ${hp ? `<div class="st-bar hp"><i style="width:${Math.max(0, Math.min(100, (hp[0] / hp[1]) * 100))}%"></i><span>生命 ${Math.round(hp[0])} / ${hp[1]}</span></div>` : ""}
        <div class="bp-xp"><i style="width:${pct}%"></i><span>Lv ${d.level}　${d.xpNeed ? `經驗 ${d.xpInto} / ${d.xpNeed}` : "已達最高等級"}</span></div>
        <h3>數值</h3>
        <div class="st-tiles">${tiles}</div>
        <h3>裝備</h3>
        <div class="st-gear">
          <div><span class="st-lab">寶物 ${items.length - (d.sig ? 1 : 0)} / ${I?.SLOTS || 6}</span><div class="st-slots">${items.map((id) => `<span title="${esc(I.get(id).name)}：${esc(I.get(id).desc)}">${I.slotHtml(id)}</span>`).join("") || `<span class="muted">沒有寶物</span>`}</div></div>
          <div><span class="st-lab">刻印 ${Object.keys(d.marks || {}).length} 種</span><div class="st-slots">${Object.entries(d.marks || {}).map(([id, n]) => sealHtml(E.get(id), n, true)).join("") || `<span class="muted">還沒有刻印（探索時隨機取得）</span>`}</div></div>
          ${d.fateOn ? `<div><span class="st-lab">命路</span><div class="st-slots">${build.route == null ? `<span class="muted">還沒選</span>` : `<b>${esc(R.Fate.routes(ch)[build.route].n)}</b>`}</div></div>` : ""}
        </div>
        ${loose.length ? `<p class="muted bp-small">刻在角色本身的刻印：${loose.map(([id]) => esc(E.get(id).name)).join("、")}</p>` : ""}
      </section>
      <section class="bp-col">
        <h3>技能</h3>
        ${skills}
      </section>
    </div>`;
  }

  // ---------- 刻印（js/engravings.js；內容由使用者設計）----------
  function sealHtml(e, n, small, act) {
    if (!e) return "";
    const r = R.Engravings.rarity(e.rarity), c = R.CHARACTERS[e.char]?.color || "#6a5a4a";
    return `<button type="button" class="mk-seal${small ? " sm" : ""}${markSel === e.id && !small ? " sel" : ""}" ${act === false ? "disabled" : `data-act="mkSel" data-id="${e.id}"`} style="--mr:${r.color};--mc:${c}" title="${esc(e.name)}${n > 1 ? `（${n} 層）` : ""}：${esc(e.desc || "")}" aria-label="${esc(e.name)}">${e.icon ? `<span class="mk-svg">${e.icon}</span>` : `<i>${esc(R.Engravings.glyph(e))}</i>`}${n > 1 ? `<em>×${n}</em>` : ""}</button>`;
  }
  function marksHtml(d) {
    const E = R.Engravings;
    if (!E) return `<p class="bp-empty">刻印系統沒有載入</p>`;
    const mine = d.marks || {}, all = E.forChar(ch), socks = skillList();
    const self = Object.keys(mine).some((id) => !socks.some((k) => k.key === E.get(id)?.skill)) || all.some((e) => !socks.some((k) => k.key === e.skill));
    if (self) socks.push({ key: "", slot: "本身", name: "角色本身" });
    const total = Object.values(mine).reduce((x, y) => x + y, 0);
    const board = socks.map((k) => {
      const here = Object.entries(mine).filter(([id]) => { const s = E.get(id)?.skill || ""; return k.key ? s === k.key : !socks.some((q) => q.key && q.key === s); });
      const could = all.filter((e) => (k.key ? e.skill === k.key : !socks.some((q) => q.key && q.key === e.skill))).length;
      return `<div class="mk-sock ${k.ultimate ? "ult" : ""}">
        <div class="mk-skill"><span class="bp-key">${esc(k.slot)}</span><b>${esc(k.name)}</b><small>${could ? `${here.length} / ${could} 種` : "—"}</small></div>
        <div class="mk-groove">${here.map(([id, n]) => sealHtml(E.get(id), n)).join("")}${here.length ? "" : `<span class="mk-hole"></span><span class="mk-hole"></span><span class="mk-hole"></span>`}</div>
      </div>`;
    }).join("");
    const sel = markSel && E.get(markSel);
    const detail = sel ? (() => {
      const r = E.rarity(sel.rarity), n = mine[sel.id] || 0, sk = socks.find((k) => k.key === (sel.skill || ""))?.name || "角色本身";
      const cf = (sel.conflicts || []).map((x) => E.get(x)?.name || x);
      return `<div class="mk-detail" style="--mr:${r.color}">
        ${sealHtml(sel, n, false, false)}
        <div><b>${esc(sel.name)}</b> <span class="bp-rar" style="--rc:${r.color}">${esc(r.name)}</span>
          <p class="mk-where">刻在：${esc(sk)}${(sel.max || 1) > 1 ? `・最多疊 ${sel.max} 層` : ""}・${n ? `已有 ${n} 層` : "還沒拿到"}</p>
          <p>${esc(sel.desc || "（還沒寫效果說明）")}</p>
          ${cf.length ? `<p class="mk-clash">和這些刻印衝突：${cf.map(esc).join("、")}</p>` : ""}
          ${E.howTo(sel).length ? `<p class="mk-where">取得：${E.howTo(sel).map(esc).join("；")}</p>` : ""}
          ${sel.option ? (() => { let on = false; try { on = localStorage.getItem(sel.option.key) === "1"; } catch (e) {} return `<p class="bp-row" style="margin:6px 0 0"><button type="button" class="ghost" data-act="mkOpt" data-key="${esc(sel.option.key)}">${esc(sel.option.label)}：${on ? "開" : "關"}</button><small class="muted"> ${esc(on ? sel.option.on : sel.option.off)}</small></p>`; })() : ""}</div>
      </div>`;
    })() : `<div class="mk-detail empty"><p class="muted">點刻印盤上的刻印看效果。</p></div>`;
    const test = all.length ? `<details class="bp-test"${tOpenM ? " open" : ""}><summary>測試：刻上／拿掉刻印（${all.length} 個）</summary><div class="bp-tlist">${all.map((e) => {
      const r = E.rarity(e.rarity), n = mine[e.id] || 0, c = E.can(ch, build, e.id);
      return `<div class="bp-trow" style="--rc:${r.color}">${sealHtml(e, n, true)}<div><b>${esc(e.name)}</b> <span class="bp-rar">${esc(r.name)}</span>${n ? ` <span class="bp-pill on">${n} 層</span>` : ""}<p>${esc(e.desc || "")}</p>${c.ok ? "" : `<small>${esc(c.why)}</small>`}</div>
        <div class="bp-row" style="margin:0"><button type="button" class="ghost" data-act="mkAdd" data-id="${e.id}" ${c.ok ? "" : "disabled"}>刻上</button>${n ? `<button type="button" class="ghost" data-act="mkDrop" data-id="${e.id}">拿掉</button>` : ""}</div></div>`;
    }).join("")}</div></details>` : `<p class="bp-empty">${esc(ch.name)}還沒有設計刻印。<br><small>刻印的資料寫在 <code>js/data/engravings.js</code>（檔案裡有範本）；效果寫在角色檔，用 <code>R.markHas(u, "刻印 id")</code> 檢查疊了幾層。</small></p>`;
    return `<div class="mk-wrap">
      <div class="mk-intro"><h3>刻印盤 <span class="bp-pill ${total ? "on" : ""}">${Object.keys(mine).length} 種・${total} 層</span></h3>
        <p class="muted bp-small">刻印是探索時隨機得到、刻在技能上的機制升級；只在這一輪冒險有效。除非互相衝突，不然都可以疊加。</p></div>
      <div class="mk-cols"><div class="mk-board">${board}</div>${detail}</div>
      ${test}
    </div>`;
  }

  // 測試用放入寶物（使用者 12/29：按鈕一長串太長了 → 清單式：可以搜尋、照稀有度篩選；測試用的秒殺寶物排最前面）
  let tOpen = false, tOpenM = false, tq = "", tr = "";
  function testList(missing) {
    const I = R.Items, ord = { test: -1, legendary: 0, epic: 1, rare: 2, common: 3 };
    const L = missing.slice().sort((a, b) => (a.test ? -9 : ord[a.rarity] ?? 5) - (b.test ? -9 : ord[b.rarity] ?? 5) || a.name.localeCompare(b.name, "zh-Hant"));
    const rows = L.map((it) => { const r = I.RARITY[it.rarity] || {}, q = `${it.name} ${it.desc} ${it.source || ""} ${r.name || ""}`.toLowerCase();
      const hide = (tq && !q.includes(tq.toLowerCase())) || (tr && it.rarity !== tr);
      return `<div class="bp-trow${it.test ? " test" : ""}" data-q="${esc(q)}" data-r="${it.rarity}" style="--rc:${r.color || "#999"}"${hide ? " hidden" : ""}>${I.slotHtml(it.id)}
        <div><b>${esc(it.name)}</b> <span class="bp-rar">${esc(r.name || "")}</span><p>${esc(it.desc)}</p>${it.source ? `<small>取得：${esc(it.source)}</small>` : ""}</div>
        <button type="button" class="ghost" data-act="itemAdd" data-id="${it.id}">放入</button></div>`; }).join("");
    const rs = Object.entries(I.RARITY).filter(([k]) => L.some((it) => it.rarity === k));
    return `<details class="bp-test"${tOpen ? " open" : ""}><summary>測試：放入寶物（${L.length} 個）</summary>
      <div class="bp-tbar"><input type="search" data-act="tSearch" placeholder="搜尋名字、效果、取得方式" value="${esc(tq)}"><select data-act="tRar"><option value="">全部稀有度</option>${rs.map(([k, r]) => `<option value="${k}"${tr === k ? " selected" : ""}>${esc(r.name)}</option>`).join("")}</select></div>
      <div class="bp-tlist">${rows}</div></details>`;
  }
  function tFilter() {
    root.querySelectorAll(".bp-trow").forEach((el) => { el.hidden = !!((tq && !el.dataset.q.includes(tq.toLowerCase())) || (tr && el.dataset.r !== tr)); });
  }
  // 寶物欄：6 格，可以拿掉；測試用可以直接放入
  function itemsHtml() {
    const I = R.Items;
    if (!I) return "";
    const items = build.items || [];
    const empty = I.SLOTS - items.length;
    const slots = items.map((id) => {
      const it = I.get(id);
      if (!it) return "";
      const r = I.RARITY[it.rarity];
      return `<div class="bp-item" style="--rc:${r.color}">${I.slotHtml(id)}
        <div><b>${esc(it.name)}</b> <span class="bp-rar">${r.name}</span><p>${esc(it.desc)}</p></div>
        <button type="button" class="bp-mini" data-act="itemDrop" data-id="${id}" aria-label="拿掉${esc(it.name)}">×</button></div>`;
    }).join("");
    const missing = Object.values(I.LIST).filter((it) => !items.includes(it.id) && !it.sig);
    const sig = build.sig && I.get(build.sig);
    const sigHtml = `<h3>專武（第七格）</h3>${sig ? `<div class="bp-items"><div class="bp-item" style="--rc:${I.RARITY.signature.color}">${I.slotHtml(build.sig)}<div><b>${esc(sig.name)}</b> <span class="bp-rar">專武</span><p>${esc(sig.desc)}</p></div></div></div>` : `<p class="muted bp-small">還沒有找回這個角色的專武</p>`}`;
    return sigHtml + `<h3>寶物欄 <span class="bp-pill ${items.length ? "on" : ""}">${items.length} / ${I.SLOTS}</span></h3>
      <div class="bp-items">${slots}${empty ? `<div class="bp-empty-slots">${'<span class="item-slot empty"></span>'.repeat(empty)}<span class="muted">${empty} 個空格</span></div>` : ""}</div>
      ${missing.length ? testList(missing) : ""}`;
  }

  // ---------- 命路（js/fate.js）----------
  function fateHtml(d) {
    const F = R.Fate, rs = F.routes(ch), dk = F.deck(ch);
    // 冒險中：命路在進入第一個時空時選（js/fate-ui.js），這裡不能換；測試存檔才能在這裡選
    let adv = false;
    try { adv = !!R.Progress.useAdventure && !!localStorage.getItem("rpg.adventure"); } catch (e) { adv = false; }
    const cols = rs.map((r, ri) => {
      const on = build.route === ri, off = build.route != null && !on;
      function diamondRow(L, reached) {
        // ◆ 命運卡：到了等級、離開戰鬥後抽兩張抉擇（js/fate-ui.js）；這裡只顯示結果
        const pick = on ? build.nodes?.[L] : null, pool = F.pool(r);
        if (pick != null) {
          const x = F.info(ch, pool[pick]);
          return `<div class="fate-node diamond got"><span class="fate-mark">◆</span><div><b>Lv ${L}・${esc(x.name)}</b><small>（${esc(dk.n)}）</small><p>${esc(dk.eff)}：${esc(x.desc)}</p><p class="fate-trial">${esc(dk.trial)}：${esc(x.trial || "無")}</p></div></div>`;
        }
        const wait = on && reached;
        return `<div class="fate-node diamond"><span class="fate-mark">◆</span><div><b>Lv ${L}・${esc(dk.n)}</b><p>${wait ? `等待抉擇——離開戰鬥後，從${esc(dk.n)}裡抽兩張選一張` : `到了 Lv ${L}，離開戰鬥後從 ${pool.length} 張${esc(dk.n)}裡抽兩張選一張`}</p></div></div>`;
      }
      const wu = F.wUp(ch, r), wGot = on && d.level >= F.W_LEVEL;
      const wRow = wu ? `<div class="fate-node wstar ${wGot ? "got" : ""}"><span class="fate-mark">★</span><div><b>Lv ${F.W_LEVEL}・大招：${esc(wu.name)}</b><small>（${esc(ch.skills[ch.upgrades.w.skill]?.name || "大招")}）</small><p>${esc(wu.desc)}</p></div></div>` : "";
      const rows = F.ORDER.map((L) => {
        const reached = d.level >= L;
        if (L === F.W_LEVEL && wRow) return wRow + diamondRow(L, reached);
        if (F.LV.circle.includes(L)) {
          const x = F.info(ch, r[L]);
          return `<div class="fate-node circle ${on && reached ? "got" : ""}"><span class="fate-mark">○</span><div><b>Lv ${L}・${esc(x.name)}</b>${x.skill ? `<small>（${esc(x.skill)}）</small>` : ""}<p>${esc(x.desc)}</p></div></div>`;
        }
        return diamondRow(L, reached);
      }).join("");
      return `<div class="fate-route ${on ? "on" : ""} ${off ? "off" : ""}" style="--fc:${r.c}">
        <div class="fate-head"><b>${esc(r.n)}</b><span>${esc(r.desc)}${wu ? `・大招：${esc(wu.name)}` : ""}</span>
          ${adv ? (on ? `<span class="bp-pill on">走在這條命路上</span>` : "") : `<button type="button" class="${on ? "ghost" : "primary"}" data-act="fateRoute" data-r="${ri}">${on ? "走在這條命路上" : "選這條命路"}</button>`}</div>
        <div class="fate-line">${rows}</div>
        <details class="fate-pool"><summary>查看${esc(dk.n)}（${F.pool(r).length} 張）</summary>
          ${F.pool(r).map((o, i) => { const x = F.info(ch, o), got = on && Object.values(build.nodes || {}).map(Number).includes(i);
            return `<div class="fate-pc ${got ? "got" : ""}"><b>${esc(x.name)}${got ? "（已拿到）" : ""}</b><span>${esc(dk.eff)}：${esc(x.desc)}</span><span class="fate-trial">${esc(dk.trial)}：${esc(x.trial || "無")}</span></div>`; }).join("")}
        </details></div>`;
    }).join("");
    return `${adv && build.route == null ? `<p class="bp-small" style="color:#b0304a">命路會在這輪冒險進入第一個時空時選擇。</p>` : ""}<div class="fate-cols">${cols}</div>`;
  }
  function tree(d, only) {
    const U = ch.upgrades;
    if (!U) return `<p class="bp-empty">這個角色的技能強化還在設計中</p>`;
    return (only || ["q", "e", "w"]).filter((s) => U[s]).map((slot) => {
      const t = U[slot], sk = ch.skills[t.skill];
      const tags = (sk.tags || []).map((g) => `<span class="bp-tag">${esc(P().TAG_NAMES[g] || g)}</span>`).join("");
      const tiers = t.tiers.map((opts, i) => {
        const tier = i + 1;
        const chosen = slot === "w" ? build.w : pickOf(slot, tier)?.choice;
        let lock = "";
        if (slot === "w" && !d.wUnlocked) lock = `Lv ${P().W_LEVEL} 解鎖`;
        else if (slot !== "w" && !chosen) {
          if (tier === 2 && !pickOf(slot, 1)) lock = "先選第一次強化";
          else if (d.eqUsed >= d.eqTotal) lock = d.eqTotal ? "沒有強化次數" : `Lv ${P().EQ_LEVELS[0]} 解鎖`;
        }
        const label = slot === "w" ? "大招強化" : tier === 1 ? "第一次：技能本身" : "第二次：附加效果";
        return `<div class="bp-tier ${lock ? "locked" : ""}">
          <div class="bp-tier-h">${label}${lock ? `<span class="muted">・${lock}</span>` : ""}</div>
          <div class="bp-opts">${opts.map((o) => `
            <button type="button" class="bp-opt ${chosen === o.id ? "sel" : ""}" data-act="upg" data-skill="${slot}" data-tier="${tier}" data-id="${o.id}"
              aria-pressed="${chosen === o.id}" ${lock ? "disabled" : ""}>
              <b>${esc(o.name)}</b><span>${esc(o.desc)}</span>
            </button>`).join("")}</div>
        </div>`;
      }).join("");
      return `<div class="bp-skill ${sk.ultimate ? "ult" : ""}">
        <div class="bp-skill-h"><span class="bp-key">${sk.slot}</span><b>${esc(sk.name)}</b>${tags}</div>
        ${tiers}
      </div>`;
    }).join("");
  }

  R.BuildPanel = { open, close };
})();
