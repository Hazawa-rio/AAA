/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/level-sync.js": "20270102154844" });
// 等級同步（使用者 12/6：「降低 C 到 SSS 之間被等級綁死」）
//   地圖探索的戰鬥：敵人的強度照「玩家的等級」動態調整（多人＝取最高的那位），
//   所以等級高的人回到前面的時空也不能輾壓；等級低的人跑到後面的時空，敵人也會照他的等級來——
//   但越往高的時空走，有像食物鏈一樣的額外補正（比你的執照高幾級，敵人就再強一點），差的那一截要用操作補上
//   做法：每個時空等級有一個「設計等級」（敵人數值是照這個等級調的）。
//     敵人的生命 ×（玩家在這個等級的輸出成長 ÷ 設計等級的輸出成長）
//     敵人的傷害 ×（玩家在這個等級的生命成長 ÷ 設計等級的生命成長）
//     兩個都再 ×（1 ＋ 食物鏈 × 時空比執照高的級數）
//   成長用角色自己的 stats、growth 算（每個角色都公平）；倍率限制在 MIN～MAX
(function () {
  const R = (window.RPG = window.RPG || {});
  const RANKS = ["C", "B", "A", "S", "SS", "SSS"];
  const LS = (R.LevelSync = {
    DESIGN: { C: 5, B: 15, A: 25, S: 35, SS: 45, SSS: 55 },     // 每個時空等級的設計等級（暫定）
    CHAIN: 0.25,                                                // 食物鏈：時空比執照每高一級，敵人的生命、傷害再 +25%（暫定；12/24 從 15% 調高：越級要真的危險）
    // 地圖戰鬥的經驗也同步（使用者 12/24：高風險高回報）：房間的經驗是照設計等級訂的，
    //   換算成「在你的等級佔一級的多少」，再 ×（1 ＋ XP_RISK × 越級數）
    XP_RISK: 0.5,
    // 打贏地圖戰鬥的執照經驗（使用者 12/24：鋌而走險也能讓執照快速提升）：照時空等級給，越級 ×（1 ＋ LIC_RISK × 越級數）；
    //   時空比執照低：只給 LIC_LOW 倍（魔物會重生，不能靠刷低級時空升執照）
    LICENSE: { C: 10, B: 25, A: 60, S: 150, SS: 350, SSS: 800 }, LIC_RISK: 1, LIC_LOW: 0.2,
    // 使用者 12/25：執照只會增加跨級的挑戰，不是等級上去了打前面的就比較容易
    //   所以倍率不設實際的上限（原本 MAX 3：Lv 60 回到 C 級時空，敵人的傷害會被壓在 ×3，比該有的 ×3.5 弱）；10 只是防呆
    //   MIN 0.45：等級很低的人去高級時空，敵人最多只弱到這樣（跨級的挑戰）
    MIN: 0.45, MAX: 10,
    // 全體敵人的生命倍率（使用者 1/2：降低回合數，一輪的時間才不會太長）：所有戰鬥的敵人（含 Boss）生命 ×ENEMY_HP
    //   測試時可以在 localStorage 設 rpg.enemyHp（例如 0.6）
    ENEMY_HP: 0.7,
    // 使用者 1/2：降低生命但提高傷害，讓玩家和怪雙方的容錯率都降低——
    //   敵人打出的傷害 ×ENEMY_DMG、我方（玩家、召喚物）打出的 ×PLAYER_DMG、玩家的生命上限 ×0.85（js/progression.js 的 PLAYER_HP）
    //   合起來：打倒敵人要的回合 ≈ 0.7 ÷ 1.15 ≈ 六成；玩家撐得住的下數 ≈ 0.85 ÷ 1.3 ≈ 六成五
    ENEMY_DMG: 1.3, PLAYER_DMG: 1.15,      // 玩家的生命上限 ×0.85 在 js/progression.js 的 PLAYER_HP
    enemyHp() { try { const v = parseFloat(localStorage.getItem("rpg.enemyHp")); if (v > 0) return v; } catch (e) { /* 忽略 */ } return this.ENEMY_HP; },
    // 時空的等級：委託時空看 WORLDS；過渡時空看在時空網的第幾圈
    rankOf(world) {
      const w = R.Commissions?.WORLDS?.[world]; if (w?.rank) return w.rank;
      const n = R.WorldNet?.TRANSIT?.find((t) => t.id === world); if (n?.rank) return n.rank; if (n) return RANKS[Math.max(0, Math.min(5, Math.floor(n.ring || 0)))];
      return null;
    },
    // 使用者 12/28：「動態等級平衡要避免玩家靠等級壓制」——除了生命、攻擊的成長，等級帶來的其他強化也要算進去：
    //   防禦（每一下扣固定值：等級高了小怪打不痛）、強化點（每 5 等 1 點）、行動值（每 15 等 +1）、技能強化（10／20／30／40／50 等）
    //   → 敵人的生命 ×（輸出比），敵人的傷害 ×（讓「一下扣掉生命的比例」和設計等級一樣）
    TYP_HIT: 26,          // 估算用：設計等級時敵人一下的原始傷害（扣防禦之前）
    UPG_POWER: 0.06,      // 估算用：每一次技能強化讓輸出 +6%
    POINT_SPLIT: 0.5,     // 估算用：強化點一半加攻擊、一半加生命
    power(ch, L) {
      const g = ch.growth || {}, st = ch.stats || {}, P = R.Progress || {}, PV = P.POINT_VALUE || { hp: 10, atk: 2 };
      const pts = Math.floor(L / (P.POINT_EVERY || 5)), split = this.POINT_SPLIT;
      const atk = (st.atk || 15) + (g.atk || 0) * (L - 1) + pts * split * (PV.atk || 2);
      const hp = (st.hp || 100) + (g.hp || 0) * (L - 1) + pts * (1 - split) * (PV.hp || 10);
      const df = (st.df || 5) + (g.df || 0) * (L - 1);
      const ap0 = st.ap || 6, ap = ap0 + Math.min(P.AP_MAX_BONUS ?? 4, Math.floor(L / (P.AP_EVERY || 15)));
      const ups = [...(P.EQ_LEVELS || [10, 30, 40, 50]), P.W_LEVEL || 20].filter((x) => L >= x).length;
      return { hp, df, out: (1 + atk / 100) * (ap / ap0) * (1 + this.UPG_POWER * ups) };
    },
    mults(ch, level, worldRank, license) {
      const ld = this.DESIGN[worldRank] || 5, A = this.power(ch, level), D = this.power(ch, ld), raw = this.TYP_HIT;
      const up = Math.max(0, RANKS.indexOf(worldRank) - Math.max(0, RANKS.indexOf(license || "C")));
      const chain = 1 + this.CHAIN * up, clamp = (v) => Math.max(this.MIN, Math.min(this.MAX, v));
      // 傷害：想要（raw×m − 防禦L）÷ 生命L ＝（raw − 防禦D）÷ 生命D
      const dmg = (Math.max(1, raw - D.df) * (A.hp / D.hp) + A.df) / raw;
      return { hp: clamp((A.out / D.out) * chain), dmg: clamp(dmg * chain), level, design: ld, up, chain };
    },
    xpFor(base, m) {
      const P = R.Progress; if (!P || !m) return base;
      return Math.max(1, Math.round(base * (P.xpToNext(m.level) / P.xpToNext(m.design)) * (1 + this.XP_RISK * (m.up || 0))));
    },
    licenseFor(worldRank, license) {
      const gap = RANKS.indexOf(worldRank) - RANKS.indexOf(license || "C"), base = this.LICENSE[worldRank] || 0;
      return Math.round(gap >= 0 ? base * (1 + this.LIC_RISK * gap) : base * this.LIC_LOW);
    },
    // 這場戰鬥要不要同步、倍率多少（只有從地圖來的戰鬥；試煉、測試房不動）
    forBattle(B, trip) {
      if (!B || !trip?.world || B.room?.noSync) return null;
      const rank = this.rankOf(trip.world); if (!rank) return null;
      const lv = Math.max(1, ...B.units.filter((u) => u.team === "player" && u.level).map((u) => u.level));    // 多人：取最高等級
      const m = this.mults(B.char, lv, rank, R.Adventure?.rank?.());
      m.text = `等級同步：敵人照 Lv ${lv} 調整（${rank} 級時空的設計等級 Lv ${m.design}）${m.up ? `・食物鏈 +${Math.round((m.chain - 1) * 100)}%` : ""}・敵人生命 ×${m.hp.toFixed(2)}、傷害 ×${m.dmg.toFixed(2)}`;
      return m;
    },
  });
})();
