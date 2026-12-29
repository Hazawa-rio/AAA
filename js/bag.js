/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/bag.js": "20261229220303" });
// 冒險的行囊（道具欄 20 格）：任務道具、消耗品、素材
// 地圖探索、地圖上的戰鬥、酒館（酒保烤肉）都會用到
// use：{ hp: 回復最大生命的比例, mp: 回復最大魔力的比例 }；field = 地圖上可以用、battle = 戰鬥中可以用（花 1 行動點）
// 素材（掉落物）的戰鬥用途（battle-ui 的「道具」按鈕）：hurt 擲向最近的敵人、blast＋radius 身邊範圍傷害、shield 護盾、
//   slow 麻痺／flaw 破綻／weak 虛弱／defDown 破防／stun 跳過下一次行動（都是對最近的敵人，1 回合）、ap 回復行動點、cleanse 解除負面狀態
(function () {
  const R = (window.RPG = window.RPG || {});
  const ITEMS = window.RPG.Data.merge("bag.items", {
    herb: { use: {} },
    potionHp: { use: {} },
    potionMp: { use: {} },
    platsMeatballs: { use: {} }, platsSalmon: { use: {} }, platsSoftServe: { use: {} }, platsHotdog: { use: {} },      // 無人家具城的餐廳（12/25）
    roastMeat: { use: {} },
    slimeGel: { use: {} },
    wolfFang: { use: {} },
    wolfMeat: {},
    baitBerry: {},
    vivMushroom: {},
    stolenNets: {},
    homerEpic: {},
    hardEgg: {},
    chickenEgg: {},
    failRecipe: {},
    livePudding: {},
    pumpkinPie: { use: {} },
    ghostSoda: { use: {} },
    brainCake: {},
    apologyLetter: {},
    blockFish: {},
    grilledBlockFish: { use: {} },
    borrowedInk: {},
    icedCoffee: { use: {} },
    steakMeal: { use: {} },
    hotCocoa: { use: {} },
    lactoDrink: { use: {} },
    colaCan: { use: {} },
    snowPelt: { use: {} },
    oldTicket: { use: {} },
    droneChip: { use: {} },
    // 過渡時空（使用者 12/6）：針葉林的獵物（暴風雪停的一晚，帶去酒吧做成有加成的料理）、夜市兌換處的「決定出口的道具」
    yakMeat: {},
    venison: {},
    bearMeat: {},
    exitStick: {},
    exitLantern: {},
    exitMask: {},
    exitGoldfish: {},
    iceBell: {},
    miraGoods: {},
    jellyPot: {},
    grain: {},
    // ===== B 級時空 =====
    cloudFluff: { use: {} },
    divingCamera: {},
    suture: { use: {} },
    sedative: {},
    escapeRope: {},
    spiderLeg: { use: {} },
    honeydew: { use: {} },
    glowCap: { use: {} },
    memoryToken: { use: {} },
    bronzeFeather: { use: {} },
    pixelChip: { use: {} },
    twinCrystal: {},
    amCan: {},
    // 受害者的「呼喊」（求救的獎勵）：吃掉＝這一輪冒險永久加成（js/progression.js 的 build.perm）；數值暫定
    amCryKori: { use: { perm: {} } },
    amCryDuo: { use: { perm: {} } },
    amCrySera: { use: { perm: {} } },
    // 戰機的改裝零件（撿到之後在作戰基地的機庫改裝；js/kn-hangar.js）
    modScatter: {},
    modCharge: {},
    modField: {},
    modMissile: {},
    modLaser: {},
    modEngine: {},
    signalBeacon: {},
    anemoneJelly: {},
    blindScale: {},
    solidOre: {},
    solidCore: {},
    relicRudder: {},
    relicTube: {},
    relicPlate: {},
    relicCube: {},
    shipLog: {},
    twinCore: {},
    tomilPart: {},
    tomilCore: {},
    bugCode: {},
    grapes: {},
    figs: {},
    wineJar: {},
    // #WP00716 多利島主題公園
    wpFloat: {},
    wpGoggles: {},
    wpPouch: {},
    wpFries: {},
    wpSurvey: {},
    wpNessie: {},
    wpIceCream: { use: {} },
    oliveBranch: {},
    joss: { use: {} },
    baguaMirror: {},
    lilyPetal: { use: {} },
    ruinCore: { use: {} },
    // #SP10101 遞廻齒輪鑲嵌之國、如此靜謐的蔚藍
    brassCog: { use: {} },
    clockPart: {},
    fishScale: { use: {} },
    weirdBerry: {},
  });
  const SIZE = 20;
  const trCache = {};
  function treasureEntry(tid) {
    const t = R.Items?.get(tid); if (!t) return null;
    if (!trCache[tid]) trCache[tid] = { name: t.name, desc: `【${R.Items.RARITY[t.rarity]?.name || ""}寶物】${t.desc}`, treasure: tid, stack: 1, field: true, sell: R.Items.sellPrice(tid) };
    return trCache[tid];
  }

  R.Bag = {
    ITEMS, SIZE,
    // 使用者 12/29：不要的寶物可以放在行囊——行囊裡的寶物記成 "@寶物id"（一格一個），名字、說明、賣價從寶物表來
    get(id) { if (typeof id === "string" && id[0] === "@") return treasureEntry(id.slice(1)); return ITEMS[id]; },
    isTreasure: (id) => typeof id === "string" && id[0] === "@",
    count(items, id) { return items.filter((s) => s.id === id).reduce((a, s) => a + s.n, 0); },
    // 放得下幾個就放幾個，回傳實際放進去的數量
    add(items, id, n = 1) {
      const it = this.get(id);
      if (!it) return 0;
      let left = n;
      for (const s of items) {
        if (!left) break;
        if (s.id !== id) continue;
        const room = (it.stack || 1) - s.n;
        const k = Math.min(room, left);
        if (k > 0) { s.n += k; left -= k; }
      }
      while (left > 0 && items.length < SIZE) {
        const k = Math.min(it.stack || 1, left);
        items.push({ id, n: k });
        left -= k;
      }
      return n - left;
    },
    remove(items, id, n = 1) {
      let left = n;
      for (let i = items.length - 1; i >= 0 && left > 0; i--) {
        const s = items[i];
        if (s.id !== id) continue;
        const k = Math.min(s.n, left);
        s.n -= k; left -= k;
        if (s.n <= 0) items.splice(i, 1);
      }
      return n - left;
    },
    // 畫一個小圖示（HTML）
    icon(id) {
      if (this.isTreasure(id)) { const t = R.Items?.get(id.slice(1)); return `<i class="bag-ic tr" style="--rc:${R.Items?.RARITY?.[t?.rarity]?.color || "#999"}">${t?.icon || "?"}</i>`; }
      const it = ITEMS[id];
      const sv = R.ItemIcons?.svg(it?.icon, it?.color);      // 每種道具自己的形狀（js/item-icons.js）
      if (sv) return `<i class="bag-ic svg">${sv}</i>`;
      return `<i class="bag-ic ${it?.icon || ""}" style="--ic:${it?.color || "#999"}"></i>`;
    },
    // 戰鬥結束掉落：依掉落表擲骰
    rollDrops(kinds, cfg) {
      const got = {};
      for (const k of kinds) for (const d of cfg.enemies[k]?.drops || []) if (Math.random() < d.chance) got[d.item] = (got[d.item] || 0) + (d.n || 1);
      return got;
    },
  };
})();
