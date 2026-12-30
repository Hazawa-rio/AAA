/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/settle.js": "20261230090410" });
// 戰鬥的結算動畫（使用者 12/28）：
//   打贏（從地圖來的戰鬥）：把這場拿到的經驗（經驗條、升級）、金幣、掉落物、寶物、執照經驗、委託進度「看得到」；
//     按「繼續」之後，這一整個畫面就是換頁的遮罩（js/transitions.js 的 rpg.cover），回到地圖才淡出
//   戰敗（這輪冒險結束）：結算這輪冒險——正規化了幾個時空、到過幾個時空、拿到多少時空幣；按「回到酒館」接時空隧道
//   R.Settle.win(S, { label, onGo })、R.Settle.fail(S, { onGo })
(function () {
  const R = (window.RPG = window.RPG || {});
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const BG = "#0d0b10";
  const CSS = `
  #settle{position:fixed;inset:0;z-index:9500;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 40%,#2a2238 0%,${BG} 70%);color:#f4ecdc;font-family:'Noto Sans TC',sans-serif;opacity:0;transition:opacity .35s;cursor:pointer}
  #settle.on{opacity:1}
  #settle .st-box{width:min(620px,92vw);display:flex;flex-direction:column;gap:14px;align-items:stretch}
  #settle h1{margin:0 0 4px;text-align:center;font-size:52px;letter-spacing:.3em;font-weight:900;color:#ffd890;text-shadow:0 0 24px rgba(255,170,60,.7);transform:scale(1.6);opacity:0;transition:transform .45s cubic-bezier(.2,1.6,.4,1),opacity .3s}
  #settle.fail h1{color:#c8c8e8;text-shadow:0 0 24px rgba(140,140,220,.6)}
  #settle h1.in{transform:scale(1);opacity:1}
  #settle .st-sub{text-align:center;color:#b8b0c8;font-size:14px;margin-top:-6px}
  #settle .st-row{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:14px;padding:12px 16px;opacity:0;transform:translateY(14px);transition:opacity .35s,transform .35s}
  #settle .st-row.in{opacity:1;transform:none}
  #settle .st-lbl{display:flex;justify-content:space-between;align-items:baseline;font-size:14px;color:#cfc6dc}
  #settle .st-lbl b{font-size:22px;color:#fff}
  #settle .st-bar{position:relative;height:14px;border-radius:7px;background:rgba(0,0,0,.4);overflow:hidden;margin-top:8px}
  #settle .st-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:7px;background:linear-gradient(90deg,#5ac8f0,#a8e8ff);box-shadow:0 0 12px #5ac8f0}
  #settle .st-bar.lic i{background:linear-gradient(90deg,#e8b04a,#fff0a8);box-shadow:0 0 12px #e8b04a}
  #settle .st-up{display:inline-block;margin-left:8px;padding:2px 10px;border-radius:999px;background:#ffd890;color:#3a2410;font-weight:900;font-size:13px;animation:stPop .5s cubic-bezier(.2,1.8,.4,1)}
  #settle .st-items{display:flex;flex-wrap:wrap;gap:10px;margin-top:8px;min-height:10px}
  #settle .st-it{display:flex;align-items:center;gap:8px;padding:6px 12px 6px 6px;border-radius:12px;background:rgba(0,0,0,.3);font-size:14px;animation:stPop .45s cubic-bezier(.2,1.8,.4,1) both}
  #settle .st-it .bag-ic,#settle .st-it .item-slot{width:36px;height:36px;flex:0 0 36px}
  #settle .st-it .item-slot svg,#settle .st-it .bag-ic svg{width:100%;height:100%}
  #settle .st-it.tre{background:linear-gradient(90deg,rgba(200,120,255,.35),rgba(0,0,0,.3));border:1px solid rgba(220,160,255,.6)}
  #settle .st-big{font-size:40px;font-weight:900;color:#fff;text-align:center;font-variant-numeric:tabular-nums}
  #settle .st-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
  #settle .st-grid .st-row{text-align:center}
  #settle .st-notes{font-size:13px;color:#d8d0e8;line-height:1.7}
  #settle .st-go{align-self:center;margin-top:6px;padding:12px 40px;border-radius:999px;border:none;font-size:18px;font-weight:900;background:#ffd890;color:#3a2410;cursor:pointer;opacity:0;transition:opacity .3s;box-shadow:0 0 20px rgba(255,200,100,.5)}
  #settle .st-go.in{opacity:1}
  #settle .st-skip{position:absolute;bottom:18px;right:24px;font-size:12px;color:#8a8298}
  @keyframes stPop{0%{transform:scale(.3);opacity:0}100%{transform:scale(1);opacity:1}}
  `;
  function css() { if (document.getElementById("settleCss")) return; const s = document.createElement("style"); s.id = "settleCss"; s.textContent = CSS; document.head.appendChild(s); }
  function sfx(src, vol = 0.5, rate = 1) { try { const a = new Audio(src); a.volume = vol; a.playbackRate = rate; a.play().catch(() => {}); } catch (e) { /* 忽略 */ } }
  // 數字往上跑
  function count(el, to, ms = 700, fmt = (v) => v) { const t0 = performance.now(); const step = (now) => { const q = Math.min(1, (now - t0) / ms); el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - q, 3)))); if (q < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); }
  // 一連串的步驟：每一步 [延遲ms, 動作]；點畫面＝跳到最後
  function timeline(steps, root) {
    let i = 0, timer = null, done = false;
    // 使用者 12/29（轉場失誤＝跳轉的按鈕沒有出來）：某一步出錯（例如某個道具畫不出來）也要繼續往下跑，按鈕一定會出來
    const run1 = (f, skip) => { try { f(skip); } catch (e) { console.error(e); } };
    const next = () => { if (i >= steps.length) { done = true; return; } const [d, f] = steps[i++]; timer = setTimeout(() => { run1(f, false); next(); }, d); };
    root.addEventListener("click", (e) => { if (done || e.target.closest(".st-go")) return; clearTimeout(timer); while (i < steps.length) run1(steps[i++][1], true); done = true; });
    next();
    const total = steps.reduce((a, [d]) => a + d, 0);
    setTimeout(() => root.querySelector(".st-go")?.classList.add("in"), total + 1500);      // 保險：時間到了按鈕一定出現
  }
  function mount(cls) {
    css(); document.getElementById("settle")?.remove();
    const el = document.createElement("div"); el.id = "settle"; if (cls) el.className = cls;
    document.body.appendChild(el); requestAnimationFrame(() => el.classList.add("on"));
    return el;
  }
  // 按下去：整個結算畫面就是換頁的遮罩
  function leave(el, go) {
    const btn = el.querySelector(".st-go"); if (btn) btn.disabled = true;
    el.querySelectorAll(".st-box > *").forEach((x) => { x.style.transition = "opacity .3s"; x.style.opacity = "0"; });
    setTimeout(() => go(), 320);
  }

  // ===== 打贏 =====
  //   S = { title, xp: { gain, lvBefore, lvAfter, fromFrac, toFrac }, gold, goldHave, items: [{ id, n }], treasures: [id], license: { gain, before, after, frac }, notes: [文字] }
  function win(S, o = {}) {
    const el = mount("win"), xp = S.xp, items = S.items || [], tre = S.treasures || [];
    el.innerHTML = `<div class="st-box">
      <h1>${esc(S.title || "勝利！")}</h1>
      ${S.sub ? `<div class="st-sub">${esc(S.sub)}</div>` : ""}
      ${xp ? `<div class="st-row" data-k="xp"><div class="st-lbl"><span>經驗值 <b class="st-xpn">+0</b></span><span class="st-lv">Lv ${xp.lvBefore}</span></div><div class="st-bar"><i style="width:${(xp.fromFrac * 100).toFixed(1)}%"></i></div></div>` : ""}
      ${S.gold != null ? `<div class="st-row" data-k="gold"><div class="st-lbl"><span>金幣 <b class="st-gn">+0</b></span><span>這次冒險持有 <span class="st-gh">${Math.max(0, (S.goldHave || 0) - S.gold)}</span></span></div></div>` : ""}
      ${items.length || tre.length ? `<div class="st-row" data-k="items"><div class="st-lbl"><span>拿到的東西</span><span>${items.length + tre.length} 種</span></div><div class="st-items"></div></div>` : ""}
      ${S.license?.gain ? `<div class="st-row" data-k="lic"><div class="st-lbl"><span>執照經驗 <b>+${S.license.gain}</b></span><span class="st-rk">${esc(S.license.before)}</span></div><div class="st-bar lic"><i style="width:${((S.license.fromFrac ?? S.license.frac ?? 0) * 100).toFixed(1)}%"></i></div></div>` : ""}
      ${(S.notes || []).length ? `<div class="st-row" data-k="notes"><div class="st-notes">${S.notes.map((n) => "・" + esc(n)).join("<br>")}</div></div>` : ""}
      <button type="button" class="st-go">${esc(o.label || "繼續")}</button>
    </div><div class="st-skip">點畫面跳過動畫</div>`;
    const $ = (s) => el.querySelector(s), show = (k) => el.querySelector(`[data-k="${k}"]`)?.classList.add("in");
    const steps = [[120, () => { $("h1").classList.add("in"); sfx("sounds/guan-chime.mp3", 0.35, 1.2); }]];
    if (xp) steps.push([380, (skip) => {
      show("xp"); const bar = $('[data-k="xp"] .st-bar i'), lv = $(".st-lv");
      if (skip) { $(".st-xpn").textContent = "+" + xp.gain; bar.style.transition = "none"; bar.style.width = (xp.toFrac * 100) + "%"; if (xp.lvAfter > xp.lvBefore) lv.innerHTML = `Lv ${xp.lvAfter}<span class="st-up">LEVEL UP！</span>`; return; }
      count($(".st-xpn"), xp.gain, 700, (v) => "+" + v);
      bar.style.transition = "width .7s cubic-bezier(.3,.8,.4,1)";
      if (xp.lvAfter > xp.lvBefore) {
        requestAnimationFrame(() => (bar.style.width = "100%"));
        setTimeout(() => { lv.innerHTML = `Lv ${xp.lvAfter}<span class="st-up">LEVEL UP！</span>`; sfx("sounds/guan-chime.mp3", 0.5); bar.style.transition = "none"; bar.style.width = "0%"; requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = "width .5s ease-out"; bar.style.width = (xp.toFrac * 100) + "%"; })); }, 750);
      } else requestAnimationFrame(() => (bar.style.width = (xp.toFrac * 100) + "%"));
    }]);
    if (S.gold != null) steps.push([xp && xp.lvAfter > xp.lvBefore ? 1100 : 600, (skip) => {
      show("gold"); if (skip) { $(".st-gn").textContent = "+" + S.gold; $(".st-gh").textContent = S.goldHave; return; }
      count($(".st-gn"), S.gold, 600, (v) => "+" + v); count($(".st-gh"), S.goldHave, 600); if (S.gold) sfx("sounds/phantom-coin-short.mp3", 0.4);
    }]);
    if (items.length || tre.length) {
      steps.push([450, () => show("items")]);
      const box = () => $(".st-items");
      for (const t of tre) steps.push([260, () => { const it = R.Items?.get?.(t); box().insertAdjacentHTML("beforeend", `<span class="st-it tre">${R.Items?.slotHtml?.(t) || ""}<span><b>寶物</b>　${esc(it?.name || t)}</span></span>`); sfx("sounds/guan-chime.mp3", 0.3, 1.6); }]);
      for (const x of items) steps.push([200, () => { const it = R.Bag?.get?.(x.id); box().insertAdjacentHTML("beforeend", `<span class="st-it">${R.Bag?.icon?.(x.id) || ""}<span>${esc(it?.name || x.id)} ×${x.n}</span></span>`); sfx("sounds/phantom-coin-short.mp3", 0.2, 1.5); }]);
    }
    if (S.license?.gain) steps.push([450, (skip) => {
      show("lic"); const bar = $('[data-k="lic"] .st-bar i'), L = S.license;
      bar.style.transition = skip ? "none" : "width .6s ease-out"; requestAnimationFrame(() => (bar.style.width = ((L.toFrac ?? L.frac ?? 0) * 100) + "%"));
      if (L.after !== L.before) setTimeout(() => { $(".st-rk").innerHTML = `${esc(L.before)} → <b>${esc(L.after)}</b><span class="st-up">執照升級！</span>`; }, skip ? 0 : 600);
    }]);
    if ((S.notes || []).length) steps.push([400, () => show("notes")]);
    steps.push([350, () => $(".st-go").classList.add("in")]);
    timeline(steps, el);
    $(".st-go").addEventListener("click", () => leave(el, () => o.onGo?.()));
    return el;
  }

  // ===== 戰敗：這輪冒險的結算 =====
  //   S = { title, sub, normalized, visited, coins, xp, lines: [{ title, k, n, coins }], rank }
  function fail(S, o = {}) {
    const el = mount("fail");
    el.innerHTML = `<div class="st-box">
      <h1>${esc(S.title || "冒險結束")}</h1>
      ${S.sub ? `<div class="st-sub">${esc(S.sub)}</div>` : ""}
      <div class="st-grid">
        <div class="st-row" data-k="a"><div class="st-lbl" style="justify-content:center">正規化的時空</div><div class="st-big st-a">0</div></div>
        <div class="st-row" data-k="b"><div class="st-lbl" style="justify-content:center">到過的時空</div><div class="st-big st-b">0</div></div>
        <div class="st-row" data-k="c"><div class="st-lbl" style="justify-content:center">時空幣</div><div class="st-big st-c" style="color:#ffd890">0</div></div>
      </div>
      ${(S.lines || []).length ? `<div class="st-row" data-k="d"><div class="st-notes">${S.lines.map((x) => `・${esc(x.title)}　進度 ${x.k} / ${x.n}　<b>時空幣 ${x.coins}</b>`).join("<br>")}</div></div>` : ""}
      <div class="st-row" data-k="e"><div class="st-notes" style="text-align:center">最高執照 <b>${esc(S.rank || "C")}</b>${S.xp ? `・經驗 +${S.xp}` : ""}<br>這輪冒險的金幣、行囊、寶物和成長都歸零了，下一輪從 C 級執照重新開始</div></div>
      <button type="button" class="st-go">${esc(o.label || "回到酒館")}</button>
    </div><div class="st-skip">點畫面跳過動畫</div>`;
    const $ = (s) => el.querySelector(s), show = (k) => el.querySelector(`[data-k="${k}"]`)?.classList.add("in");
    const num = (k, sel, v) => [420, (skip) => { show(k); if (skip) { $(sel).textContent = v; return; } count($(sel), v, 650); sfx("sounds/phantom-coin-short.mp3", 0.3, 0.8); }];
    timeline([
      [150, () => { $("h1").classList.add("in"); }],
      num("a", ".st-a", S.normalized || 0), num("b", ".st-b", S.visited || 0), num("c", ".st-c", S.coins || 0),
      [400, () => show("d")], [300, () => show("e")],
      [350, () => $(".st-go").classList.add("in")],
    ], el);
    $(".st-go").addEventListener("click", () => leave(el, () => o.onGo?.()));
    return el;
  }
  R.Settle = { win, fail, BG };
})();
