/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/level-sync.js": "20261206180851" });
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
    CHAIN: 0.15,                                                // 食物鏈：時空比執照每高一級，敵人的生命、傷害再 +15%（暫定）
    MIN: 0.45, MAX: 3,
    // 時空的等級：委託時空看 WORLDS；過渡時空看在時空網的第幾圈
    rankOf(world) {
      const w = R.Commissions?.WORLDS?.[world]; if (w?.rank) return w.rank;
      const n = R.WorldNet?.TRANSIT?.find((t) => t.id === world); if (n) return RANKS[Math.max(0, Math.min(5, Math.floor(n.ring || 0)))];
      return null;
    },
    mults(ch, level, worldRank, license) {
      const g = ch.growth || {}, st = ch.stats || {}, ld = this.DESIGN[worldRank] || 5;
      const hpAt = (L) => (st.hp || 100) + (g.hp || 0) * (L - 1), outAt = (L) => 1 + ((st.atk || 15) + (g.atk || 0) * (L - 1)) / 100;
      const up = Math.max(0, RANKS.indexOf(worldRank) - Math.max(0, RANKS.indexOf(license || "C")));
      const chain = 1 + this.CHAIN * up, clamp = (v) => Math.max(this.MIN, Math.min(this.MAX, v));
      return { hp: clamp((outAt(level) / outAt(ld)) * chain), dmg: clamp((hpAt(level) / hpAt(ld)) * chain), level, design: ld, up, chain };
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
