/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/am06661-rules.js": "20261229233816" });
// #AM06661 憎恨量身訂製（S 級）的共用規則：理智值、被改造、被留下來
//   地圖（js/worlds/am06661.js）和戰鬥（js/battle-ui.js）都會用到，所以獨立一個檔案。數值都是暫定。
//   理智值：精神折磨＝降低目前的理智值；改造（被紡紗機修好、咬罐頭）＝直接降低理智值上限。歸零＝被留下來（這輪冒險結束）
(function () {
  const R = (window.RPG = window.RPG || {});
  const AM = {
    WORLD: "AM06661",
    SAN: 100,                 // 一開始的理智值（上限）
    REVIVE_COST: 15,          // 全滅被紡紗機修好：理智上限 −15（改造）
    REVIVE_HP: 0.5,           // 修好之後的生命
    BITE_COST: 10,            // 咬一個罐頭：理智上限 −10（嘴被罐子割傷）
    MOUTH_LOST: 3,            // 咬了幾個之後，嘴壞到喊不出來：大招被鎖住
    // 這一趟的狀態（存在 run.am）
    state(run) {
      run.am = run.am || { san: AM.SAN, sanMax: AM.SAN, bites: 0, revives: 0 };
      return run.am;
    },
    mouthLost: (run) => (run?.am?.bites || 0) >= AM.MOUTH_LOST,
    // 精神折磨：降低目前的理智值；回傳 true＝歸零了
    torment(run, n) { const s = AM.state(run); s.san = Math.max(0, s.san - n); return s.san <= 0; },
    // 改造：直接降低上限（目前值跟著被壓下來）；回傳 true＝歸零了
    remake(run, n) { const s = AM.state(run); s.sanMax = Math.max(0, s.sanMax - n); s.san = Math.min(s.san, s.sanMax); return s.sanMax <= 0 || s.san <= 0; },
    // 被留下來：這輪冒險結束（和全員戰敗一樣結算），回到酒館
    leaveBehind(trip) {
      const CM = R.Commissions, W = CM.worldOf(trip.world), run = trip.run || {};
      const st = CM.settle(trip, true);
      R.Profile.addCoins(st.coins);
      if (st.xp && R.Progress) R.Progress.addXp(trip.char, st.xp);
      const adv = R.Adventure.end();
      R.Profile.clearTrip();
      try { sessionStorage.setItem("rpg.lastReward", JSON.stringify({ failed: true, leftBehind: true, coins: st.coins, xp: st.xp, lines: st.lines, world: `${W.code} ${W.name}`, gold: run.gold, rank: adv?.rank || "C", cleared: adv?.cleared?.length || 0 })); } catch (e) { /* 忽略 */ }
      return st;
    },
    // 彌華姬在這裡只會被叫本名
    callName: (CH) => (CH?.id === "miyahime" ? "彌華真" : CH?.name || "你"),
  };
  // ===== 進入前的警告＋和諧模式（使用者 11/26）=====
  //   和諧模式（localStorage rpg.amHarmony＝"1"）：失敗動畫不播血肉的聲音、文字比較含蓄、理智低的紅色雜訊變淡
  AM.harmony = () => { try { return localStorage.getItem("rpg.amHarmony") === "1"; } catch (e) { return false; } };
  AM.setHarmony = (on) => { try { localStorage.setItem("rpg.amHarmony", on ? "1" : "0"); } catch (e) { /* 忽略 */ } };
  AM.warn = (onEnter, onLeave) => {
    const ov = document.createElement("div");
    ov.style.cssText = "position:fixed;inset:0;z-index:100000;background:rgba(4,2,6,.94);display:flex;align-items:center;justify-content:center;padding:16px";
    ov.innerHTML = `<div style="max-width:520px;width:100%;background:#140c12;border:2px solid #8a1a2a;border-radius:12px;padding:22px;color:#e8d8dc;font:15px/1.7 'Noto Sans TC',sans-serif">
      <div style="font-weight:900;font-size:20px;color:#ff5a6a;margin-bottom:8px">⚠ 警告</div>
      <p style="margin:0 0 10px">#AM06661「憎恨量身訂製」改編自恐怖小說《I Have No Mouth, and I Must Scream》，含有<b>心理恐怖、折磨、身體改造、暗示性的暴力</b>，以及令人不安的音效與畫面。</p>
      <p style="margin:0 0 14px;color:#b8a8b0">這裡沒有門。倒下不會死，但會被改造；理智歸零，你就會被留下來。</p>
      <label style="display:flex;gap:10px;align-items:center;background:#22141c;border-radius:8px;padding:10px 12px;cursor:pointer">
        <input type="checkbox" id="amHarm" ${AM.harmony() ? "checked" : ""} style="width:18px;height:18px">
        <span><b>和諧模式</b><br><small style="color:#b8a8b0">不播放血肉的聲音、文字比較含蓄、減少閃爍的紅色雜訊（之後可以在理智值旁邊切換）</small></span>
      </label>
      <div style="display:flex;gap:10px;justify-content:flex-end;margin-top:16px;flex-wrap:wrap">
        <button type="button" class="ghost" data-am="leave">先不要</button>
        <button type="button" class="primary" data-am="enter" style="background:#8a1a2a;border-color:#8a1a2a">我明白，進入</button>
      </div></div>`;
    document.body.appendChild(ov);
    ov.querySelector("#amHarm").onchange = (e) => AM.setHarmony(e.target.checked);
    ov.querySelector("[data-am=enter]").onclick = () => { ov.remove(); onEnter?.(); };
    ov.querySelector("[data-am=leave]").onclick = () => { ov.remove(); onLeave?.(); };
  };
  // ===== 試看場景（使用者 11/26：試做 AM 的場景；時空還停用中）=====
  //   world.html?preview=AM06661：沒有進行中的冒險時，開一趟「試看」（不算委託、不結算），左上角有「結束試看」
  AM.endPreview = () => { try { R.Profile.clearTrip(); } catch (e) { /* 忽略 */ } location.href = "tavern.html"; };
  try {
    if (/world\.html$/.test(location.pathname) && new URLSearchParams(location.search).get("preview") === AM.WORLD && R.Profile?.get?.()) {
      const t = R.Profile.trip();
      if (t.status === "away" && !t.preview) alert("你有一趟進行中的冒險，先回酒館結束它，才能試看憎恨量身訂製。");
      else if (!(t.preview && t.world === AM.WORLD)) R.Profile.setTrip({ status: "away", preview: true, accepted: ["AM06661-01", "AM06661-02", "AM06661-03", "AM06661-04"], done: [], progress: {}, qcount: {}, qdata: {}, char: localStorage.getItem("rpg.char") || "ilshu", scene: null, world: AM.WORLD, run: { hp: null, gold: 0, items: [], defeated: [], picked: [], traps: [], pos: null, cd: {}, drink: null, started: Date.now() } });
    }
  } catch (e) { /* 忽略 */ }
  R.AmRules = AM;
})();
