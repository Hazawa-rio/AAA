/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/dn10010.js": "20261227173244" });
// #DN10010 無盡的地下城（A 級；「劍與魔法的異世界」風格；使用者 12/26）
//   每趟重新產生（seed 存在 trip.qdata.dn）：四層；寶箱（有些是寶箱怪）、陷阱、古代遺跡的機關、骷髏兵／石魔像
//   第四層：地下城之主・巫妖。打倒牠＝正規化；大廳出現「回到地面」的魔法陣（出口在第一層）
//   玩法是共用的地牢（js/isekai-dungeon.js 的 R.Isekai.Dungeon），這裡只寫設定
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  R.WorldHooks.DN10010 = function (api) {
    return R.Isekai.Dungeon(api, {
      key: "dn", P: R.Isekai.D.dungeon,
      kinds: [["skeletons"], ["skeletons", "skelMix", "golem"], ["skelMix", "golem", "skeletons"]],
      art: { skeletons: ["isSkeleton", 22, "×2"], skelMix: ["isSkelArcher", 22, "×3"], golem: ["isGolem", 28, ""] },
      mimic: "mimicA",
      boss: { variant: "lich", art: "isLich", r: 40, name: "地下城之主・巫妖", color: "#c8a8ff", down: "巫妖化成了一陣紫色的灰。房間中央亮起了「回到地面」的魔法陣" },
    });
  };
})();
