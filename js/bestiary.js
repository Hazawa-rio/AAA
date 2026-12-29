/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/bestiary.js": "20261229134409" });
// 魔物圖鑑（酒館桌上的那本書）：以時空分類列出會戰鬥的生物
// 遇到過＝顯示名字；完成一次戰鬥（打贏）＝顯示技能和數值
// 同一個物種可以出現在好幾個時空（例如奇儂鎮和科考隊森林邊的魔狼）；遇到、打贏的紀錄是全部時空共用的
// 紀錄存在 localStorage 的 rpg.bestiary：{ seen: { 物種: 1 }, known: { 物種: 1 } }
(function () {
  const R = (window.RPG = window.RPG || {});
  const get = () => { try { return JSON.parse(localStorage.getItem("rpg.bestiary")) || { seen: {}, known: {} }; } catch (e) { return { seen: {}, known: {} }; } };
  const set = (v) => { try { localStorage.setItem("rpg.bestiary", JSON.stringify(v)); } catch (e) { /* 無法儲存就算了 */ } };
  const E = () => R.CONFIG.enemies;
  const speciesOf = (kind) => E()[kind]?.species || kind;

  // 每個時空會出現的物種（新增敵人時記得加在這裡）
  const BY_WORLD = {
    WL35471: ["wlGunman", "wlBrawler", "wlCoyote", "wlRattler", "wlVulture", "wlO_snakeBill", "wlO_drunkTom", "wlO_mcTwins0", "wlO_mcTwins1", "wlO_widowMartha", "wlO_hawk", "wlO_dynoDan", "wlO_preacher", "wlO_redRosa", "wlMorgan"],      // 狂野之地（12/26）
    NO09080: ["noFrozen", "noWolf", "noWaver", "noResponder"],
    iI31252: ["iiMelt", "iiCrowd", "iiFace"],      // 痛痛飛走了（12/26）      // 無人響應（12/26）
    GF01225: ["giftClerk"],
    LQ98741: ["lqDrowned"],      // 碎水的裏時空「一攤死水」（12/28）      // 危害禮品店（12/25）
    PLATS: ["platsSofa", "platsBed", "platsWardrobe", "platsBookshelf", "platsLamp", "platsChair", "platsTable", "platsDrawer", "platsFlatpack", "platsBathtub"],      // 無人家具城（12/25）
    CB00064: ["cbBPawn", "cbBRook", "cbBBishop", "cbBKnight", "cbBQueen", "cbBKing", "cbWPawn", "cbWRook", "cbWBishop", "cbWKnight", "cbWQueen", "cbWKing"],      // 黑白迷城（12/25）
    CI00001: ["slime", "wolf", "alphaWolf", "jelly", "pirate", "pirateGunner", "pirateCaptain", "wildSlime", "wildSlimeKing"],      // 野生史萊姆：東邊的草原（12/24 併進奇儂鎮）
    HW01031: ["ghostActor", "werewolfActor", "mummyActor", "zombieActor", "bat", "vampire", "samuraiArmor", "greatWhite", "reaper"],
    LB00042: ["nightmare", "pinkSlime"],
    RT00317: ["selfBlame", "regret", "longing", "joy", "anxiety", "regretBig", "longingBig", "finalNotice"],
    RU20314: ["slime", "wolf", "mossSlime", "forestWolf", "ruinGuard", "ruinCruiser", "matrixBoss", "matrixNode", "ongergon"],
    MD01921: ["blockBeast", "blockBird", "rexBlock", "rexDoubt", "rexKing"],
    SN00512: ["blockBear", "blockBearMom"],
    SN00513: ["huntYak", "huntReindeer", "huntBear"],
    HW01032: ["hwJazz", "hwSlasher", "hwHost", "hwBlank"],
    TR00088: ["ticketBot", "dodger", "dodgerBoss"],
    BC00003: ["rogueDrone", "tourNav"],
    ET11789: ["etWaste", "etPile", "etBoss", "etEcho"],
    FY00721: ["isGoblin", "isGoblinArcher", "isMimicB"],      // 劍與魔法的異世界（12/26）
    DN10010: ["isSkeleton", "isSkelArcher", "isGolem", "isMimicA", "isLich"],
    DR66666: ["isWyrm", "isSalamander", "isDragon"],
    YM08888: ["ykOrochi", "ykHeadFire", "ykHeadWater", "ykHeadThunder", "ykHeadPoison", "ykHeadWind", "ykHeadRock", "ykHeadIce", "ykHeadDark", "ykOnibi"],
    TA09009: ["ykTamamo", "ykFox", "ykKuda"],
    SU07700: ["ykOtakemaru", "ykSwordDai", "ykSwordSho", "ykSwordKen", "ykRainOni"],
    GO09901: ["ykShutenKing", "ykOni", "ykAoOni"],
    RS01100: ["ykRainOni", "ykIbaraki", "ykIbarakiArm"],
    KM03003: ["ykKamaitachi"],
    EN08080: ["ykAkaname", "ykSmokeImp"],
    IT05050: ["ykBoneWarrior", "ykOnibi"],
    MN06606: ["ykMaskFly", "ykHannya", "ykMenreiki"],
    KR05500: ["ykKarasu", "ykKodama", "ykDaitengu"],
    KT03300: ["ykFox", "ykKuda", "ykKyubi"],
    KP07070: ["ykKappa", "ykKawauso", "ykKappaBoss"],
    OE09900: ["ykOni", "ykAoOni", "ykShuten"],
    DT19200: ["ykChochin", "ykKasa", "ykHitotsume", "ykOnibi", "ykMikoshi"],
    DL00666: ["isOrc", "isDarkArcher", "isSkeleton", "isLavaBeast", "isThunderCloud", "isCrystalGiant", "isDarkMage", "isMaou"],
    AB09090: ["isSerpent", "isTentacle", "isKraken"],
    SL01010: ["slime", "isSlimeKing"],
    MD02020: ["isMandrakeling", "isMandrake"],
    CH03030: ["isWyrm", "isSalamander", "isChimera"],
    FW06060: ["isIceWolf", "isFrostWolf"],
    GR04040: ["isHarpy", "isGriffin"],
    HK00777: ["isTrainee", "isPaladin", "isHolyCommander"],
    AH00999: ["ahHero"],
    SC00999: ["isDrowned", "isSerpent", "isDrownedKing"],
    SK07777: ["isHarpy", "isSkyGuard"],
    MF06666: ["isOrc", "isDarkArcher"],
    EL07070: ["isGoblin", "isGoblinArcher"],
    HM00321: ["slime"],
    UP00404: ["isWraith", "isBoneS", "isGhoul", "isDeathKnight", "isNecro", "isMimicS", "isUndeadKing", "isDemonPalm"],      // 熵的妥善處理方法（12/26）
    KT33233: ["jumpSpider", "aphid"],
    CO00756: ["skyCatcher", "catcherBoss"],
    ER00119: ["stitched", "surgeonBoss"],
    MM22330: ["sporeMole", "hyphaBeast", "sporeKing"],
    DG00777: ["chip1", "chip5", "chip25", "chip100"],
    FT00021: ["erod"],
    BH03278: ["looter", "instigator"],
    CD02016: ["eraAgent", "eraCaptain"],
    MJ44444: ["grudge", "grudgeSpirit"],
    LI44444: ["paperMan", "xiBone", "xiFlesh"],
    AM06661: ["amPuppet", "amSpindle", "amFan"],
    LB51726: ["lbRobbie", "lbCannon", "lbRedGuard", "lbScorp", "lbSaw"],
    SW00003: ["swKnight"],
    KN59810: ["pixelJet", "pixelGrunt", "galaxyMarshal", "twinAnemone", "twinSnake", "twinGator", "twinGatorWing"],
    LG00412: ["bronzeBird", "centaur", "prideLion", "dionysus"],
    SP10101: ["steamHound", "rivetTank", "automatonCrew", "icarus", "steamGhost", "ideaGhost"],
    AQ00618: ["piranha", "moray", "leopardSeal", "angler", "whiteShark", "orcaStar", "wSardine", "wIcefish", "wLantern", "wLoach", "wBarracuda", "wSeal", "wViper", "wGar", "megalodon", "livyatan", "dunkleosteus", "deinosuchus", "wGhostFish", "mosasaur", "mosaFish"],
    TRIAL: ["matrixBoss", "matrixNode", "passion", "cultist", "pope", "xiBone", "xiFlesh"],
  };
  // 物種的代表（species 指到一組敵人時，用哪一隻的資料）
  const REP = { blockBeast: "blockBeastRed" };
  const NAME = window.RPG.Data.merge("bestiary.name", {});
  const DESC = window.RPG.Data.merge("bestiary.desc", {});
  const SKILLS = window.RPG.Data.get?.("bestiary.skills") || {};      // 自訂 AI、沒有一般技能欄位的敵人：圖鑑上的技能清單（js/data/items.js）
  const SK = { bite: "撕咬", pounce: "撲擊", ram: "撞擊", slam: "壓制", sweep: "橫掃", shot: "射擊", call: "召喚", spin: "迴旋", rend: "撕裂撲擊", gum: "噴泡泡糖", howl: "嚎叫", slash: "揮砍" };

  function defOf(sp) {
    if (REP[sp]) return E()[REP[sp]];
    if (E()[sp]) return E()[sp];
    if (sp === "matrixNode") return E().matrixBoss?.part;
    return null;
  }
  const nameOf = (sp) => NAME[sp] || defOf(sp)?.name || sp;

  R.Bestiary = {
    BY_WORLD, speciesOf,
    data: get,
    markSeen(kinds) { const d = get(); for (const k of kinds) d.seen[speciesOf(k)] = 1; set(d); },
    markKnown(kinds) { const d = get(); for (const k of kinds) { const s = speciesOf(k); d.seen[s] = 1; d.known[s] = 1; } set(d); },
    // 圖鑑的內容（酒館的面板）
    html(tab, esc) {
      const W = R.Commissions?.WORLDS || {}, d = get();
      const tabs = [...Object.keys(BY_WORLD).filter((w) => W[w]), "TRIAL"];
      tab = tabs.includes(tab) ? tab : tabs[0];
      const list = BY_WORLD[tab];
      const seenN = list.filter((s) => d.seen[s]).length;
      const tabHtml = tabs.map((w) => `<button type="button" class="bx-tab${w === tab ? " on" : ""}" data-act="bxTab" data-w="${w}" style="--c:${W[w]?.color || "#7a6a5a"}">${esc(W[w]?.name || "試煉")}</button>`).join("");
      const cards = list.map((sp) => {
        const D = defOf(sp), seen = d.seen[sp], known = d.known[sp];
        if (!seen) return `<div class="bx-card unknown"><canvas width="72" height="72" data-k="${sp}" data-shadow="1"></canvas><b>？？？</b><p>還沒遇到過</p></div>`;
        let body = `<p>${esc(DESC[sp] || "")}</p>`;
        if (!known) body += `<p class="bx-lock">完成一次戰鬥（打贏）後解鎖技能和數值</p>`;
        else if (D) {
          const st = [["生命", D.hp], ["攻擊", D.atk], ["防禦", D.df], ["速度", D.spd], ["行動點", D.ap]].filter(([, v]) => v != null);
          const sks = Object.entries(D).filter(([k, v]) => v && typeof v === "object" && !Array.isArray(v) && (v.base != null || v.kind || (SK[k] && v.ap != null)) && k !== "part").map(([k, v]) => {
            const bits = [];
            if (v.ap != null) bits.push(`行動點 ${v.ap}`);
            if (v.base != null) bits.push(`傷害 ${v.base}`);
            if (v.radius) bits.push(`範圍 ${v.radius}`);
            if (v.kind) bits.push(`叫來${nameOf(speciesOf(v.kind))}`);
            if (v.ranged) bits.push("遠距離");
            return `<li><b>${esc(v.name || SK[k] || k)}</b>${bits.length ? `<span>${bits.join("・")}</span>` : ""}</li>`;
          });
          // 用招式表（js/ai-bosses.js 的 bossKit）的敵人：列出招式表（12/26：原本這些 Boss 的技能沒有顯示）
          for (const m of D.kit?.moves || []) {
            const bits = [];
            if (m.ap != null) bits.push(`行動點 ${m.ap}`);
            if (m.base != null) bits.push(`傷害 ${m.base}`);
            if (m.kind) bits.push(`叫來${nameOf(speciesOf(m.kind))}`);
            if (m.p2) bits.push("第二階段");
            if (m.counter) bits.push(`被打會反擊：${m.counter.name}`);
            sks.push(`<li><b>${esc(m.name || ({ call: "召喚", command: "指揮" })[m.use] || m.use)}</b>${bits.length ? `<span>${bits.join("・")}</span>` : ""}</li>`);
          }
          if (D.kit?.help) sks.push(`<li><b>打法</b><span>${esc(D.kit.help)}</span></li>`);
          // 自己寫的技能清單（自訂 AI 的 Boss，例如傑德・摩根）
          for (const [n, t] of [...(D.bxSkills || []), ...(SKILLS[sp] || [])]) sks.push(`<li><b>${esc(n)}</b><span>${esc(t)}</span></li>`);
          body += `<div class="bx-stats">${st.map(([k, v]) => `<span>${k} <b>${v}</b></span>`).join("")}</div>${sks.length ? `<ul class="bx-skills">${sks.join("")}</ul>` : ""}`;
          const kit = R.EnemyKit?.describe(D);          // 攻擊方式、特有被動（js/enemy-kit.js）
          if (kit?.style || kit?.trait || kit?.temper) body += `<ul class="bx-skills">${kit.style ? `<li><b>攻擊方式</b><span>${esc(kit.style)}</span></li>` : ""}${kit.trait ? `<li><b>被動</b><span>${esc(kit.trait)}</span></li>` : ""}${kit.temper ? `<li><b>性子</b><span>${esc(kit.temper)}</span></li>` : ""}</ul>`;
          const also = Object.entries(BY_WORLD).filter(([w, l]) => w !== tab && l.includes(sp)).map(([w]) => W[w]?.name || "試煉");
          if (also.length) body += `<p class="bx-also">也出現在：${esc(also.join("、"))}</p>`;
        }
        return `<div class="bx-card${known ? " known" : ""}"><canvas width="72" height="72" data-k="${sp}"></canvas><b>${esc(nameOf(sp))}</b>${body}</div>`;
      }).join("");
      return { tab, html: `<div class="bx-tabs">${tabHtml}</div><p class="tv-note" style="margin:6px 0 10px">${esc(W[tab]?.name || "試煉")}：已遇到 ${seenN} / ${list.length} 種。遇到過會記下名字，打贏一次後才會寫下技能和數值。</p><div class="bx-grid">${cards}</div>` };
    },
    // 小圖：有專屬造型的用 enemy-art.js，其他畫成彩色方塊／圓
    thumb(cv) {
      const sp = cv.dataset.k, D = defOf(sp), g = cv.getContext("2d"), shadow = !!cv.dataset.shadow;
      g.clearRect(0, 0, cv.width, cv.height);
      const kind = REP[sp] || sp, art = R.EnemyArt?.[kind];
      const r = D?.rex ? 14 : 20, u = { r, x: 0, facing: Math.PI / 2, alive: true, def: D || {}, kind, _rexT0: 1 };
      if (shadow) { g.fillStyle = "rgba(90,74,58,.25)"; g.beginPath(); g.arc(36, 38, 22, 0, Math.PI * 2); g.fill(); g.fillStyle = "rgba(90,74,58,.6)"; g.font = "900 22px 'Noto Sans TC', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", 36, 39); return; }
      g.save();
      if (art && D) { try { art(g, u, { x: 36, y: 40 }, 5000); } catch (e) { /* 畫不出來就算了 */ } }
      else {
        const col = D?.color || (D?.ai === "slime" ? "#2bb24c" : D?.ai === "wolf" || D?.ai === "alphaWolf" ? "#5a5f78" : "#7a7a7a");
        g.fillStyle = "#fff"; g.strokeStyle = col; g.lineWidth = 4;
        if (D?.ai === "slime" || D?.ai === "jelly") { g.beginPath(); g.arc(36, 40, 20, 0, Math.PI * 2); g.fillStyle = col; g.globalAlpha = 0.3; g.fill(); g.globalAlpha = 1; g.stroke(); g.fillStyle = "#1d1d1f"; g.beginPath(); g.arc(30, 37, 2.5, 0, Math.PI * 2); g.arc(42, 37, 2.5, 0, Math.PI * 2); g.fill(); }
        else { g.beginPath(); g.roundRect ? g.roundRect(16, 20, 40, 40, 8) : g.rect(16, 20, 40, 40); g.fill(); g.stroke(); g.fillStyle = col; g.font = "900 18px 'Noto Sans TC', sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText((nameOf(sp) || "?")[0], 36, 41); }
      }
      g.restore();
    },
  };
})();
