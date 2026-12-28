/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/lotto.js": "20261229042055" });
// 歡樂大王的樂透店（#HL07777，使用者 12/28）的共用部分：抽獎、獎品、驚喜箱（戰鬥）、出口券／信物（地圖上使用）
//   world.html 和 battle.html 都載入；資料在 js/data/stations.js 的 lotto
//   一人一張：每個角色、每輪冒險一次（adv.lotto[角色] = 抽到的獎）
//   出口券、信物印著的時空存在 adv.lotTo[道具 id]
(function () {
  const R = (window.RPG = window.RPG || {});
  const D = () => R.Data.get("stations").lotto;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const SPECIAL = ["LB51726", "WW00001", "NP12091", "PD11111", "SW00003", "AM06661"];
  const HIGH = ["S", "SS", "SSS"];
  // 能去的普通時空（做好、這輪還沒封印、不是戰役、不是要特別步驟的）
  function pool(here, high) {
    const W = R.Commissions?.WORLDS || {};
    return Object.keys(W).filter((w) => w !== here && !W[w].campaign && W[w].ready !== false && !SPECIAL.includes(w) && R.Transit?.playable(w) && (!high || HIGH.includes(W[w].rank)));
  }
  R.Lotto = {
    pool,
    bought(charId) { return R.Adventure?.get()?.lotto?.[charId] || null; },
    // 抽一次：回傳 { tier, text, item?, treasure?, world?, gossip? }，已經存進冒險
    draw(charId, run, here) {
      const L = D(), adv = R.Adventure?.get(); if (!adv) return { tier: null, text: "沒有冒險進行中" };
      const o = L.odds, x = Math.random();
      let tier = x < o.super ? "super" : x < o.super + o.big ? "big" : x < o.super + o.big + o.small ? "small" : "consolation";
      const res = { tier, name: L.prizes[tier].name };
      const lotTo = (adv.lotTo = adv.lotTo || {});
      if (tier === "consolation") { R.Bag.add(run.items, "lotSurprise", 1); res.item = "lotSurprise"; res.text = "驚喜箱 ×1（下次戰鬥開始時自動打開）"; }
      else if (tier === "small") {
        const have = R.Progress?.load(charId).items || [], T = ["lotClover", "lotCrown", "lotBall"].filter((id) => !have.includes(id) && R.Items?.LIST[id]);
        if (T.length && Math.random() < 0.5) { const id = pick(T); const g = R.Items.give(charId, id); res.treasure = id; res.text = g.ok ? `獨有寶物「${R.Items.get(id).name}」` : g.text; }
        else { const w = pick(pool(here)); lotTo.lotTicket = w; R.Bag.add(run.items, "lotTicket", 1); res.item = "lotTicket"; res.world = w; res.text = `命運的出口券（印著 ${R.Commissions.WORLDS[w]?.code || w} ${R.Commissions.WORLDS[w]?.name || ""}）`; }
      } else if (tier === "big") {
        const w = pick(pool(here, true)) || pick(pool(here)); lotTo.lotToken = w; R.Bag.add(run.items, "lotToken", 1); res.item = "lotToken"; res.world = w;
        res.text = `通往高級時空的信物（刻著 ${R.Commissions.WORLDS[w]?.code || w} ${R.Commissions.WORLDS[w]?.name || ""}・${R.Commissions.WORLDS[w]?.rank || ""} 級）`;
      } else { res.gossip = L.gossip.length ? pick(L.gossip) : L.gossipMissing; res.text = "桌上的對講機響了——"; }
      adv.lotto = { ...(adv.lotto || {}), [charId]: { tier, at: Date.now(), world: res.world || null, gossip: res.gossip || null } };
      R.Adventure.save(adv);
      return res;
    },
    // 地圖上用出口券／信物：可以離開的地方（正規化了、或過渡時空）才能用；回傳要去的時空或錯誤文字
    gotoTarget(itemId, trip) {
      const w = R.Adventure?.get()?.lotTo?.[itemId];
      if (!w) return { err: "上面的字糊掉了，看不出是哪個時空" };
      if (!R.Transit?.playable(w)) return { err: "上面印著的時空，這輪冒險已經去不了了" };
      if (!R.Transit.isTransit(trip.world) && !R.Transit.explored(trip)) return { err: "這個時空還沒正規化，現在不能離開" };
      return { to: w };
    },
    worldOf(itemId) { return R.Adventure?.get()?.lotTo?.[itemId] || null; },
    // 驚喜箱：戰鬥開始後自動打開（battle-ui 開戰時呼叫）
    surprise(B) {
      const t = R.Profile?.trip(), run = t?.run;
      if (!run?.items || !R.Bag.remove(run.items, "lotSurprise", 1)) return;
      R.Profile.setTrip(t);
      const S = D().surprise, p = B.player;
      setTimeout(() => {
        if (B.dead || B.phase === "over") return;
        const r = Math.floor(Math.random() * 4);
        B.emit({ type: "explode", x: p.x, y: p.y - 40, radius: 60 });
        B.say("驚喜箱自己打開了——！");
        if (r === 0) {        // 全場攻擊：所有敵人受到最大生命一定比例的傷害，自己也被炸到一點
          B.emit({ type: "buff", unit: p, text: "驚喜！全場爆炸", color: "#e8402a" });
          for (const e of B.enemies().filter((e) => e.alive && !e.part)) { B.emit({ type: "explode", x: e.x, y: e.y, radius: 70 }); B.damage(p, e, Math.max(1, Math.round(e.maxHp * S.blast)), 1, "（驚喜箱）"); }
          const self = Math.max(1, Math.round(p.maxHp * S.selfHurt)); p.hp = Math.max(1, p.hp - self); B.emit({ type: "damage", unit: p, amount: self });
        } else if (r === 1) {   // 負面狀態：虛弱＋減速
          B.weaken(p, S.weak, 2, "驚喜？虛弱了"); p.state.slowUntil = B.round + S.slow; p.state.slowMult = 0.5; p.state.slowLabel = "驚喜箱的彩帶";
          B.say("驚喜箱噴出一大團彩帶，把你纏住了（虛弱、減速）");
        } else if (r === 2) {   // 噴出小怪
          for (let i = 0; i < S.minions; i++) { const a = Math.random() * Math.PI * 2; const e = B.summonEnemy(S.minionKind, p.x + Math.cos(a) * 140, p.y + Math.sin(a) * 140); if (e) e.name = "從驚喜箱噴出來的" + e.name; }
          B.say("驚喜箱裡噴出了小怪！");
        } else {                // 增益：護盾＋行動點
          B.addShield(p, Math.round(p.maxHp * S.shield), "（驚喜箱）"); p.ap += S.ap; B.emit({ type: "apGain", unit: p });
          B.say(`驚喜箱裡是一份真正的禮物——護盾＋行動點 +${S.ap}`);
        }
        B.emit();
      }, 900);
    },
  };
})();
