/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/items.js": "20270102154844" });
// 寶物：玩家有 6 格寶物欄，放在欄裡的寶物都會生效
// 寶物存在角色的成長資料裡（R.Progress），戰鬥開始時帶進場
(function () {
  const R = window.RPG;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const RARITY = window.RPG.Data.merge("items.rarity", {
    common: {},
    rare: {},
    epic: {},
    legendary: {},
    signature: {}, // 第七格：綁定角色的專武（build.sig）
  });

  // stats：直接加在數值上的寶物（商店賣的普通寶物）
  const LIST = window.RPG.Data.merge("items.list", {
    // ===== 專武（第七格寶物欄；只有綁定的角色能帶）=====
    // 蒼幽：在如此靜謐的蔚藍的原始水域，打倒沉溺原始的自己（滄龍）取得
    mosaCard: {
      stats: {},
    },
    // ===== #GF01225 危害禮品店：打贏壞脾氣店員後，剩下的箱子開出來的寶物（使用者 12/25；打工時交的貨越多越容易開到）=====
    gfSpring: {
      onPerfect(b, u) {
        const t = b.enemies().filter((e) => e.alive).sort((a, c) => R.dist(a.x, a.y, u.x, u.y) - R.dist(c.x, c.y, u.x, u.y))[0];
        if (!t) return;
        b.emit({ type: "talisman", from: { x: u.x, y: u.y }, to: { x: t.x, y: t.y }, dur: 220 });
        b.damage(u, t, this.punch, 1, "（彈簧小丑的發條：啵！）");
      },
    },
    gfRibbon: { stats: {} },
    // #HL07777 歡樂大王的樂透店（使用者 12/28）
    lotClover: { stats: {} },
    bossGriffin: { stats: {} }, bossFrostFang: { stats: {} }, bossPaladinCrest: { stats: {} }, bossPhoenix: { stats: {} }, bossChimera: { stats: {} }, bossMandrake: { stats: {} }, bossSlimeCrown: { stats: {} }, bossKraken: { stats: {} }, bossCandelabra: { stats: {} }, ukMask: { stats: {} }, ukBell: { stats: {} }, ukUmbrella: { stats: {} }, ukFan: { stats: {} }, ykParadeLantern: { stats: {} }, ykGourd: { stats: {} }, testOneShot: { stats: {}, dmgMult() { return 999; }, onHit(b, u, dst) { if (dst && dst.alive && dst !== b.player && dst.team !== "player" && !dst.def?.host) { dst.hp = 0; b.onDeath(dst); } } },      // 測試用（使用者 12/29）：有傷害上限、第二階段的 Boss 也一下倒
    crWanderSandal: { stats: {} },
    crMjMirror: { stats: {}, onTurnStart(b, u) { if (u !== b.player || !u.alive || b.current !== u || b._mjMirror) return; b._mjMirror = true; u.ap += 1; b.emit({ type: "buff", unit: u, text: "行動點 +1（後照鏡）", color: "#2a9ae8" }); } }, crBoneLantern: { stats: {} }, crSpiritKnot: { stats: {} }, crFangWhistle: { stats: {} }, crRiverAmulet: { stats: {} }, crEmberLens: { stats: {} }, crBearCloak: { stats: {} }, crRuinHeart: { stats: {} }, crTicketHolder: { stats: {} }, crDroneVisor: { stats: {} }, crSpiritLamp2: { stats: {} }, crBronzeCrest: { stats: {} }, crSutureCharm: { stats: {} }, crAbyssMail: { stats: {} }, crOniCharm: { stats: {} }, crFoxLamp: { stats: {} }, crKappaGourd: { stats: {} }, crSpiritLamp: { stats: {} }, crGoblinNecklace: { stats: {} }, crBoneShield: { stats: {} }, crTenguCloak: { stats: {} }, crDragonMail: { stats: {} }, crTimeCompass: { stats: {} }, crSkyWing: { stats: {} }, crHyakkiMask: { stats: {} }, ykOkinaMask: { stats: {} }, ykItsumadeFeather: { stats: {} }, ykEnenraPipe: { stats: {} }, ykKamaSickle: { stats: {} }, ykIbarakiClaw: { stats: {} }, ykShutenCup: { stats: {} }, lsMarshalMedal: { stats: {} }, mtMoonVeil: { stats: {} }, ppCrease: { stats: {} }, ykKenmyoGuard: { stats: {} }, ykSesshoPearl: { stats: {} }, ykOrochiScale: { stats: {} }, ykKappaPlate: { stats: {} }, ykFoxPearl: { stats: {} }, ykTenguGeta: { stats: {} },
    lotCrown: { stats: {}, onPerfect(b, u) { if (Math.random() < this.chance) { u.ap++; b.emit({ type: "apGain", unit: u }); b.say("歡樂大王的小王冠閃了一下——行動點 +1"); } } },
    lotBall: { stats: {}, dmgMult() { return this.lo + Math.random() * (this.hi - this.lo); } },
    // #AG00001 冒險者協會的道具屋（使用者 12/27）
    // #RS12344 客房服務：會議室的經理（使用者 12/30：很好的寶物）
    rsMasterKey: { stats: {}, dmgMult() { return this.bonus; }, onLethal(b, u) {
      if (b._rsLate) return; b._rsLate = true;
      u.hp = Math.max(1, Math.round(u.maxHp * this.revive));
      b.say(`萬用房卡亮了一下——「延後退房」。${u.name} 的生命回到 ${u.hp}`); b.emit({ type: "buff", unit: u, text: "延後退房", color: "#c8a040" });
    } },
    // #SH23590 打烊後的商場的販賣機（使用者 12/30）
    slWater: { stats: {}, onTurnStart(b, u) {
      if (u !== b.player || !u.alive || b.current !== u) return;
      if (u.maxMp > 0) { if (u.mp < u.maxMp) { const n = Math.min(u.maxMp - u.mp, Math.max(1, Math.round(u.maxMp * this.regenMp))); u.mp += n; b.emit({ type: "buff", unit: u, text: `魔力 +${n}（礦泉水）`, color: "#3a6ae0" }); } }
      else if (u.hp < u.maxHp) b.heal(u, Math.max(1, Math.round(u.maxHp * this.regenHp)), "（高級礦泉水）");
    } },
    slCocktail: { stats: {}, dmgMult() { return this.bonus; }, onTurnStart(b, u) {
      if (u !== b.player || !u.alive || b.current !== u || Math.random() >= this.hic || u.ap <= 0) return;
      u.ap--; b.emit({ type: "apDrain", unit: u, amount: 1 }); b.say("嗝。（一份調酒：行動點 −1）");
    } },
    agCharm: { stats: {}, onTurnStart(b, u) { if (u === b.player && u.alive && b.current === u && u.hp < u.maxHp) b.heal(u, Math.max(1, Math.round(u.maxHp * this.regen)), "（勇者的護符）"); } },
    agDice: { stats: {}, onKill(b, u) { if (Math.random() < this.chance) { u.ap++; b.emit({ type: "apGain", unit: u }); b.say("冒險者的骰子擲出了好點數——行動點 +1"); } } },
    // #NO09080 無人響應：打倒罹難者
    noRadio: { stats: {}, onPerfect(b, u) { b.heal(u, Math.max(1, Math.round(u.maxHp * this.heal)), "（收音機：收到。）"); } },
    gfSurprise: {
      onTurnStart(b, u) {
        if (Math.random() >= this.chance) return;
        const r = Math.floor(Math.random() * 4);
        if (r === 0) b.heal(u, Math.max(1, Math.round(u.maxHp * 0.12)), "（驚喜盒）");
        else if (r === 1) { u.mp = Math.min(u.maxMp || 0, (u.mp || 0) + 10); b.emit({ type: "buff", unit: u, text: "魔力 +10（驚喜盒）", color: "#3a6ae0" }); }
        else if (r === 2) { u.ap++; b.emit({ type: "apGain", unit: u }); b.say("驚喜盒裡跳出一個發條——行動點 +1"); }
        else b.emit({ type: "buff", unit: u, text: "一團彩帶（驚喜盒）", color: "#c8a040" });
      },
    },
    gfInvite: {
      // 打倒敵人 → 這一招結束後，下一招的傷害提高（先記 next，招式結束時才換成 on）
      onKill(b, u) { if (!u.state.gfInviteNext) { u.state.gfInviteNext = true; b.emit({ type: "buff", unit: u, text: "下一次技能傷害 +30%（邀請函）", color: "#c8a040" }); } },
      dmgMult(b, u) { return u.state.gfInviteOn ? this.bonus : 1; },
      onSkill(b, u) { u.state.gfInviteOn = !!u.state.gfInviteNext; u.state.gfInviteNext = false; },
    },
    // ===== #CI00001 奇儂鎮：打倒變異發泡水母得到（稀有） =====
    mutantShell: {
       stats: {},
    },
    // ===== #LB00042 美食研究所：神奇微波爐的實驗產物 =====
    fruitCake: {
       stats: {},
    },
    mousseRazor: {
       stats: {},
    },
    steelToy: {
       stats: {},
    },
    cosmic42: {
      star: {},
      onSkill(b, u, sk) {
        if (!sk.tags?.includes("projectile")) return;
        const S = this.star, t = b.enemies().filter((e) => R.dist(e.x, e.y, u.x, u.y) <= S.range).sort((a, c) => R.dist(a.x, a.y, u.x, u.y) - R.dist(c.x, c.y, u.x, u.y))[0];
        if (!t) return;
        b.emit({ type: "talisman", from: { x: u.x, y: u.y }, to: { x: t.x, y: t.y }, star: true, dur: 280 });
        b.damage(u, t, S.base, 1, "（宇宙秘密 42 號）");
      },
    },
    hotdogDog: {
      onSummonHurt(b, s) { if (s.alive) b.heal(s, Math.max(1, Math.round(s.maxHp * 0.05)), "（熱狗的狗）"); },
    },
    mysteryMedal: {
       stats: {},
    },
    fantasyFlask: {
      dmgMult(b, u) { return b.currentSkill && b.currentSkill === b.char.basic ? this.basicMult : 1; },
    },
    horrorGel: {
      onHurt(b, u, src) {
        const e = src?.parent || src;
        if (!e || e.team === "player" || !e.alive) return;
        e.state.gelSlow = e.state.gelSlow || 0;
        if (e.state.gelSlow >= 3) return;
        e.state.gelSlow++; e.spd = Math.max(1, e.spd - 1);
        b.emit({ type: "buff", unit: e, text: "速度 −1（恐怖黏液）", color: "#c95a8a" });
      },
    },
    // ===== #CI00001 奇儂鎮的商店（完成委託後開放，稀有度：普通） =====
    oilskin: {
       stats: {},
    },
    pickleJar: {
       stats: {},
    },
    fangCharm: {
       stats: {},
    },
    luckyShell: {
       stats: {},
    },

    // ===== #HW01031 永遠萬聖節旅館：自助餐廳（廚師髏髏）的商店 =====
    boneBowtie: {
       stats: {},
    },
    pumpkinLantern: {
       stats: {},
    },

    // ===== #SN00512 燈塔小鎮：雜貨店 =====
    eternalSnow: {
       stats: {},
    },

    // 美食研究所：沒有任何提示的隨機配方（每個存檔一組，不會變）才做得出來
    genius1: {
      reach: {}, // 暫定
      onStart(b) {
        for (const sk of Object.values(b.char.skills || {})) if (sk.tags?.includes("projectile") && typeof sk.range === "number") { sk._baseRange = sk._baseRange ?? sk.range; sk.range = Math.round(sk._baseRange * this.reach.mult); }
      },
      dmgMult(b, u, dst) {
        const sk = b.currentSkill && b.char.skills[b.currentSkill];
        if (!sk?.tags?.includes("projectile") || sk._baseRange == null || !dst) return 1;
        return R.dist(u.x, u.y, dst.x, dst.y) - (dst.r || 0) > sk._baseRange ? this.reach.far : 1;
      },
    },

    // ===== #RU20314 古代遺跡：寶箱裡開得到（觀知命的「趨吉避凶」會提高機率），寶庫一定有一樣 =====
    ruinCog: {
       stats: {},
    },
    ruinCell: {
       stats: {},
    },
    ruinLens: {
      dmgMult(b) { const sk = b.currentSkill && b.char.skills[b.currentSkill]; return sk?.tags?.includes("projectile") ? 1.15 : 1; },
    },

    // 擊敗「十分恐怖的暗黑霸王龍之王」獲得
    vantaBlack: {
      ink: {}, // 暫定
      // 近戰：不是投射技能、打到的敵人在身邊。每次出招只潑一次
      onHit(b, u, dst) {
        const I = this.ink, sk = b.currentSkill && b.char.skills[b.currentSkill];
        if (!sk || sk.tags?.includes("projectile") || dst.team === u.team || R.dist(u.x, u.y, dst.x, dst.y) > I.melee) return;
        if (b._inkSeq === b.skillSeq) return;
        b._inkSeq = b.skillSeq;
        b.emit({ type: "ink", x: dst.x, y: dst.y, r: I.radius });
        for (const e of b.enemies().filter((e) => R.dist(e.x, e.y, dst.x, dst.y) <= I.radius + e.r)) {
          b.damage(u, e, I.base, 1, "（凡塔黑）");
          e.inkSlow = e.inkSlow || 0;
          if (e.alive && e.inkSlow < I.maxSlow) { e.inkSlow++; e.spd = Math.max(1, e.spd - 1); b.say(`${e.name} 被墨水黏住，速度 −1`); }
        }
      },
    },

    // 擊敗試煉 Boss「受難之日」獲得
    crown: {
      ring: {}, // 暫定
      onSkill(b, u, sk, center) {
        if (!sk.tags?.includes("area") || !center) return;
        const G = this.ring;
        b.emit({ type: "crownRing", x: center.x, y: center.y, radius: G.radius });
        let total = 0;
        for (const e of b.enemies()) if (R.dist(e.x, e.y, center.x, center.y) <= G.radius + e.r) total += b.damage(u, e, G.base, 1, "（輝煌之冠）");
        if (total > 0) b.heal(u, Math.max(1, Math.round(total * G.healRatio)), "（輝煌之冠）");
      },
    },
    // ===== #LB51726 洛比遊戲秀：最後的頒獎典禮，免費挑一個紀念品（使用者 11/29；效果 Claude 設計，數值暫定）=====
    //   五個玩偶都是 plush：同一類只能拿一個（一個玩家一個）
    lbPlushRobbie: {
      // 每一次進時空只能退化一次（使用者 11/29）：記在這一趟的 trip 上（時空＋出發時間）；沒有在時空裡的測試戰鬥＝每場一次
      visitKey() { const t = R.Profile?.trip?.(); return t?.status === "away" && t.world ? `${t.world}:${t.run?.started || ""}` : null; },
      onLethal(b, u) {
        if (b._plushRevived) return;
        const key = this.visitKey(), t = key && R.Profile.trip();
        if (t && t.plushRevived === key) return;
        if (t) { t.plushRevived = key; R.Profile.setTrip(t); }
        b._plushRevived = true; b._plushWeak = true;
        u.hp = Math.max(1, Math.round(u.maxHp * this.revive));
        b.say(`${u.name} 抱著的洛比玩偶裂開了——「退化」！生命回到 ${u.hp}`);
        b.emit({ type: "buff", unit: u, text: "退化", color: "#f8e060" });
      },
      onKill(b, u) { if (u.alive) b.heal(u, Math.max(1, Math.round(u.maxHp * this.feed)), "（洛比玩偶：養分）"); },
      dmgMult(b) { return b._plushWeak ? this.after : 1; },
    },
    lbPlushTolay: {
      onTurnStart(b, u) {
        const st = this.STATIONS[Math.floor(Math.random() * this.STATIONS.length)];
        b._tolay = { k: st.k, round: b.round };
        b.say(`托萊玩偶：「嗚嗚——到站！這裡是${st.n}！」`);
        b.emit({ type: "buff", unit: u, text: st.n, color: st.c });
        if (st.k === "candy") b.heal(u, Math.max(1, Math.round(u.maxHp * 0.12)), "（糖果站）");
        if (st.k === "ribbon") { u.ap++; b.emit({ type: "apGain", unit: u }); }
        if (st.k === "clap") { u.shield = (u.shield || 0) + Math.round(u.maxHp * 0.15); b.emit({ type: "buff", unit: u, text: "護盾", color: "#2f8fd6" }); }
      },
      dmgMult(b) { const t = b._tolay; if (!t || t.round !== b.round || b.current !== b.player) return 1; return t.k === "champ" ? 1.5 : t.k === "end" ? 1.9 : 1; },
      takenMult(b) { const t = b._tolay; return t && t.k === "end" && t.round === b.round ? { mult: 1.3, note: "（終點站）" } : null; },
    },
    lbPlushGaard: {
      onHurt(b, u, src) { if (src && src.team !== "player" && src.alive) { src.state.heard = b.round + this.mark; } },
      dmgMult(b, u, dst) { return dst && dst.state?.heard >= b.round ? this.mult : 1; },
      onHit(b, u, dst) {
        if (!dst.alive || !(dst.state?.heard >= b.round) || b._gaardBiting) return;
        dst.state.heardHits = (dst.state.heardHits || 0) + 1;
        if (dst.state.heardHits % 3) return;
        b._gaardBiting = true;
        b.say(`蓋德玩偶的三張嘴一起咬住了${dst.name}！`);
        b.damage(u, dst, this.bite, 1, "（三張嘴）");
        b._gaardBiting = false;
      },
    },
    lbPlushDing: {
      takenMult(b, u) {
        if (b._dingRound === b.round) return null;
        b._dingRound = b.round; b._dingAp = true;
        b.emit({ type: "buff", unit: u, text: "叮叮！", color: "#f8e060" });
        return { mult: this.cut, note: "（小叮玩偶）" };
      },
      onTurnStart(b, u) { if (b._dingAp) { b._dingAp = false; u.ap++; b.emit({ type: "apGain", unit: u }); b.say("小叮玩偶的鈴鐺還在響——行動點 +1"); } },
    },
    lbPlushDoc: {
      dmgMult(b) { const d = b._doc, id = b.currentSkill; if (!d || !id || d.last !== id) return 1; return d.n === 1 ? 1.6 : d.n === 2 ? 0.5 : 1; },
      onSkill(b, u) {
        const id = b.currentSkill; if (!id) return;
        const d = (b._doc = b._doc || { last: null, n: 0 });
        if (d.last === id) d.n++; else { d.last = id; d.n = 1; }
        if (d.n === 2) { u.ap++; b.emit({ type: "apGain", unit: u }); b.emit({ type: "buff", unit: u, text: "配成一對！", color: "#3aff6a" }); b.say("博士玩偶：「正確。是一對。」（行動點 +1）"); }
        if (d.n >= 3) { b.emit({ type: "buff", unit: u, text: "！！", color: "#ff3c3c" }); b.say("博士玩偶：「……兩張『！』。我說過了吧。」"); d.last = null; d.n = 0; }
      },
    },

    // ===== #DG00777 致命賭局：斯賓沃迪大賭場的籌碼兌換櫃台（只能用籌碼換） =====
    classicCards: {
       stats: {},
    },
    steelBall: {
       stats: {},
    },
    loadedDice: {},
    betToken: {},
    specialWheel: {
      onSkill(b, u, sk) {
        if (b.char?.skills?.[b.char.ultimate] !== sk) return;
        if (Math.random() >= this.chance + R.Items.luck(u) || u.ap >= u.maxAp) return;
        u.ap += 1;
        b.say(`特別轉盤轉到了「再來一次」：${u.name} 拿回 1 點行動點`);
        b.emit({ type: "buff", unit: u, text: "+1 行動點", color: "#e8c050" });
      },
    },
    diceCup: {
        die: {},
      onSkill(b, u, sk) {
        if (b.char?.skills?.[b.char.basic] !== sk) return;
        if (Math.random() >= this.chance + R.Items.luck(u)) return;
        const D = this.die, t = b.enemies().filter((e) => e.alive && !e.def.host && R.dist(e.x, e.y, u.x, u.y) <= D.range).sort((a, c) => R.dist(a.x, a.y, u.x, u.y) - R.dist(c.x, c.y, u.x, u.y))[0];
        if (!t) return;
        b.emit({ type: "talisman", from: { x: u.x, y: u.y }, to: { x: t.x, y: t.y }, star: true, dur: 260 });
        b.damage(u, t, D.base, 1, "（古怪骰盅的骰子）");
      },
    },
    dealerRevolver: {
        shot: {},
      onSkill(b, u, sk) {
        if (!sk.tags?.includes("projectile")) return;
        if (Math.random() >= this.chance + R.Items.luck(u)) return;
        const S = this.shot, t = b.enemies().filter((e) => e.alive && !e.def.host && R.dist(e.x, e.y, u.x, u.y) <= S.range).sort((a, c) => R.dist(a.x, a.y, u.x, u.y) - R.dist(c.x, c.y, u.x, u.y))[0];
        if (!t) return;
        b.say(`莊家左輪：砰！`);
        b.emit({ type: "talisman", from: { x: u.x, y: u.y }, to: { x: t.x, y: t.y }, star: true, dur: 160 });
        b.damage(u, t, S.base, 1, "（莊家左輪）");
      },
    },
    // ===== #KN59810 手炮：打倒銀河大元帥後，在機庫把戰機的武裝改裝零件改造成寶物（每位角色只能裝一個手炮；四種各只能做一個） =====
    //   方向：朝最近的敵人；投射物照掩體規則（shot＝rayCover；line＝雷射被掩體擋下）
    cannonScatter: {
           pellet: {},
      onSkill(b, u, sk) {
        if (b.char?.skills?.[b.char.basic] !== sk) return;
        if (Math.random() >= this.chance + R.Items.luck(u)) return;
        const t = cannonTarget(b, u, 900); if (!t) return;
        const P = this.pellet, a0 = Math.atan2(t.y - u.y, t.x - u.x);
        for (const off of [-P.spread, 0, P.spread]) {
          const a = a0 + off, dx = Math.cos(a), dy = Math.sin(a), len = b.rayCover(u.x, u.y, dx, dy, P.range, "shot");
          const hit = b.enemies().filter((e) => e.alive && !e.def.host).map((e) => ({ e, along: (e.x - u.x) * dx + (e.y - u.y) * dy, perp: Math.abs(-(e.x - u.x) * dy + (e.y - u.y) * dx) })).filter((q) => q.along > 0 && q.along < len && q.perp < q.e.r + 10).sort((p, q) => p.along - q.along)[0];
          const end = hit ? { x: hit.e.x, y: hit.e.y } : { x: u.x + dx * len, y: u.y + dy * len };
          b.emit({ type: "talisman", from: { x: u.x, y: u.y }, to: end, star: true, dur: 200 });
          if (hit) b.damage(u, hit.e, P.base, 1, "（散射機槍手炮）");
        }
      },
    },
    cannonCharge: {
           orb: {},
      onStart(b, u) { u._cannonN = 0; },
      onSkill(b, u, sk) {
        if (b.char?.skills?.[b.char.basic] !== sk) return;
        u._cannonN = (u._cannonN || 0) + 1;
        if (u._cannonN % this.every) return;
        const O = this.orb, t = cannonTarget(b, u, O.range); if (!t) return;
        if (!b.seen(u, t, "shot")) { b.say("充能加農手砲：被掩體擋住了"); return; }
        b.say("充能加農手砲：能量彈！");
        b.emit({ type: "talisman", from: { x: u.x, y: u.y }, to: { x: t.x, y: t.y }, star: true, dur: 260 });
        b.damage(u, t, O.base, 1, "（充能加農手砲）");
      },
    },
    cannonMissile: {
          salvo: {},
      onSkill(b, u, sk) {
        if (b.char?.skills?.[b.char.ultimate] !== sk) return;
        const S = this.salvo, t = cannonTarget(b, u, 1400); if (!t) return;
        const a = Math.atan2(t.y - u.y, t.x - u.x), d = Math.min(S.dist, R.dist(u.x, u.y, t.x, t.y));
        const land = b.throwLand ? b.throwLand(u, { x: u.x + Math.cos(a) * d, y: u.y + Math.sin(a) * d }) : { x: u.x + Math.cos(a) * d, y: u.y + Math.sin(a) * d };
        const c = { x: land.x ?? u.x + Math.cos(a) * d, y: land.y ?? u.y + Math.sin(a) * d };
        b.say("飛彈手炮：一輪飛彈！");
        for (let i = 0; i < 5; i++) b.emit({ type: "talisman", from: { x: u.x, y: u.y }, to: { x: c.x + Math.cos(i * 1.3) * 60, y: c.y + Math.sin(i * 1.3) * 60 }, star: true, dur: 300 + i * 40 });
        b.emit({ type: "crownRing", x: c.x, y: c.y, radius: S.radius });
        for (const e of b.enemies()) if (e.alive && !e.def.host && R.dist(e.x, e.y, c.x, c.y) <= S.radius + e.r) b.damage(u, e, S.base, 1, "（飛彈手炮）");
      },
    },
    cannonLaser: {
          beam: {},
      onSkill(b, u, sk) {
        if (b.char?.skills?.[b.char.ultimate] !== sk) return;
        const B = this.beam, t = cannonTarget(b, u, 1400); if (!t) return;
        const a = Math.atan2(t.y - u.y, t.x - u.x), dx = Math.cos(a), dy = Math.sin(a), len = b.rayCover(u.x, u.y, dx, dy, B.length, "line");
        b.say("雷射手炮！");
        b.emit({ type: "strike", kind: "judgment", x: u.x, y: u.y, ang: a, length: len, width: B.width });
        for (const e of b.enemies()) {
          if (!e.alive || e.def.host) continue;
          const along = (e.x - u.x) * dx + (e.y - u.y) * dy, perp = Math.abs(-(e.x - u.x) * dy + (e.y - u.y) * dx);
          if (along > 0 && along < len + e.r && perp < B.width / 2 + e.r) b.damage(u, e, B.base, 1, "（雷射手炮）");
        }
      },
    },
  });
  // 手炮的目標：最近的敵人
  function cannonTarget(b, u, range) {
    return b.enemies().filter((e) => e.alive && !e.def.host && R.dist(e.x, e.y, u.x, u.y) <= range).sort((a, c) => R.dist(a.x, a.y, u.x, u.y) - R.dist(c.x, c.y, u.x, u.y))[0] || null;
  }

  // ===================== 自訂寶物（玩家自己做、自己命名的寶物） =====================
  // 存在 localStorage「rpg.customItems」：{ id: 資料 }。讀檔的時候用資料重新做出寶物（數值、效果、圖示）
  //   kind: "paint"＝蒙德里安的畫作（畫布上每一格顏料的「被認為的特質」決定數值，圖示就是那幅畫）
  //   kind: "forge"＝赫菲斯托斯的鍛造武器（指定一個角色的一個技能：用那個技能時，附加投射／扇形／投擲物的額外傷害）
  const PAINT = {
    colors: { red: { name: "紅", hex: "#e8262c" }, blue: { name: "藍", hex: "#1f4fa8" }, yellow: { name: "黃", hex: "#f4c81c" }, white: { name: "白", hex: "#ffffff" }, black: { name: "黑", hex: "#141416" } },
    // 被認為的特質 → 每一格加多少
    traits: {
      life: { name: "有生命力", stat: "hp", per: 1.5, label: "生命" },
      power: { name: "有力量感", stat: "atk", per: 0.4, label: "攻擊" },
      calm: { name: "令人安定", stat: "df", per: 0.35, label: "防禦" },
      magic: { name: "相當神奇", stat: "mp", per: 2, label: "魔力" },
      speed: { name: "充滿速度", stat: "spd", per: 1 / 6, label: "速度" },
    },
  };
  // 鍛造武器可以鑲的金屬（熔爐飛龍掉的；綁定的那一招本身的傷害提高）和寶石（晶簇烏龜掉的；強化附加攻擊）。w＝掉落的權重
  // 鍛造武器的數值（下修過一次：附加傷害 8～22 → 5～13、金屬 8/15/25/40% → 5/10/15/25%、寶石也減弱）
  // 舊的鍛造武器讀檔時也照這些數值重新算（存檔裡存的是神火、淬火、金屬、寶石，不是最後的數字）
  const forgeBase = (fire, quench) => Math.round(5 + (fire || 0) * 0.04 + (quench || 0) * 0.04);
  const METALS = {
    bronze: { name: "青銅", col: "#c8843a", w: 55, pct: 0.05, desc: "那一招傷害 +5%" },
    silver: { name: "白銀", col: "#d8dce4", w: 28, pct: 0.1, desc: "那一招傷害 +10%" },
    gold: { name: "黃金", col: "#f2c21a", w: 13, pct: 0.15, desc: "那一招傷害 +15%" },
    adamant: { name: "精金", col: "#6ae8d8", w: 4, pct: 0.25, desc: "那一招傷害 +25%" },
  };
  const GEMS = {
    ruby: { name: "紅寶石", col: "#e8262c", w: 30, dmg: 2, desc: "附加傷害 +2" },
    topaz: { name: "黃晶", col: "#f2e01a", w: 22, count: 1, desc: "附加攻擊 +1 次" },
    sapphire: { name: "藍寶石", col: "#1aa0e8", w: 28, range: 0.2, desc: "附加攻擊的射程／範圍 +20%" },
    emerald: { name: "綠柱石", col: "#a8e01a", w: 12, dmg: 1, range: 0.1, desc: "附加傷害 +1、範圍 +10%" },
    rose: { name: "粉晶", col: "#f4a8c8", w: 8, dmg: 3, desc: "附加傷害 +3" },
  };
  const FORMS = {
    projectile: { name: "投射", desc: "朝最近的敵人射出一道光矢" },
    fan: { name: "扇形", desc: "朝最近的敵人揮出一道扇形的熱浪" },
    throw: { name: "投擲物", desc: "朝目標丟出一顆熔岩彈，落地爆炸" },
  };
  function paintIcon(grid, n) {
    const c = 30 / n;
    let out = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="0" y="0" width="32" height="32" fill="#141416"/>`;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const g = grid[j * n + i], hex = g ? PAINT.colors[g.c]?.hex : "#c9c4b6";
      out += `<rect x="${(1 + i * c).toFixed(2)}" y="${(1 + j * c).toFixed(2)}" width="${(c - 0.7).toFixed(2)}" height="${(c - 0.7).toFixed(2)}" fill="${hex}"/>`;
    }
    return out + "</svg>";
  }
  const FORGE_ICON = {
    projectile: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M5 27 L22 10" stroke="#8a8e98" stroke-width="4" stroke-linecap="round"/><path d="M19 6 L27 5 L26 13 Z" fill="#ff8a2a" stroke="#7a2a0a" stroke-width="1.5"/><path d="M4 24 L8 28" stroke="#5a3a1a" stroke-width="4"/></svg>',
    fan: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28 L4 10 A16 16 0 0 1 28 10 Z" fill="#ff8a2a" stroke="#7a2a0a" stroke-width="2" stroke-linejoin="round"/><path d="M16 28 L16 12" stroke="#5a3a1a" stroke-width="3"/></svg>',
    throw: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="18" r="10" fill="#3a2a2a" stroke="#1d1d1f" stroke-width="2"/><path d="M10 16 Q16 10 22 16 Q16 22 10 16" fill="#ff6a1a"/><path d="M20 8 Q23 4 26 6" stroke="#ff8a2a" stroke-width="2" fill="none"/></svg>',
  };
  function buildCustom(d) {
    if (d.kind === "paint") {
      const n = d.n || 6, cnt = {};
      for (const g of d.grid || []) if (g) cnt[g.t] = (cnt[g.t] || 0) + 1;
      const stats = {}, parts = [];
      for (const [t, c] of Object.entries(cnt)) {
        const T = PAINT.traits[t]; if (!T) continue;
        const v = Math.floor(c * T.per + 1e-9);
        if (v > 0) { stats[T.stat] = (stats[T.stat] || 0) + v; parts.push(`${T.label} +${v}`); }
      }
      const feel = Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([t]) => PAINT.traits[t]?.name).filter(Boolean);
      const filled = (d.grid || []).filter(Boolean).length, kinds = Object.keys(cnt).length;
      return { id: d.id, name: d.name, custom: d, rarity: filled >= 26 && kinds >= 4 ? "epic" : filled >= 14 ? "rare" : "common",
        desc: `你在蒙德里安的理想國畫的畫。色塊們說它「${feel.slice(0, 3).join("、")}」。${parts.join("、") || "（沒有效果）"}`,
        source: `蒙德里安的理想國・畫架的畫布（${d.by || "你"}的作品）`, stats, icon: paintIcon(d.grid || [], n) };
    }
    if (d.kind === "forge") {
      const F = FORMS[d.form] || FORMS.projectile;
      const gems = (d.gems || []).map((g) => GEMS[g]).filter(Boolean), metal = METALS[d.metal];
      const base = (d.fire != null ? forgeBase(d.fire, d.quench) : Math.min(d.base, 13)) + gems.reduce((a, g) => a + (g.dmg || 0), 0), count = 1 + gems.reduce((a, g) => a + (g.count || 0), 0), rs = 1 + gems.reduce((a, g) => a + (g.range || 0), 0);
      const extra = [metal && `鑲著${metal.name}：「${d.skillName}」本身的傷害 +${Math.round(metal.pct * 100)}%`, gems.length && `寶石：${gems.map((g) => g.name).join("、")}`].filter(Boolean).join("。");
      const score = base + (count - 1) * 6 + (rs - 1) * 20 + (metal ? metal.pct * 30 : 0);
      return { id: d.id, name: d.name, custom: d, rarity: score >= 24 ? "legendary" : score >= 15 ? "epic" : "rare",
        desc: `赫菲斯托斯的鍛造場打出來的武器。只對${d.charName || "打造它的人"}有用：使用「${d.skillName}」時，${F.desc}${count > 1 ? `（${count} 次）` : ""}，造成 ${base} 點額外傷害（${F.name}${rs > 1 ? `，範圍 ×${rs.toFixed(2)}` : ""}）${extra ? "。" + extra : ""}`,
        dmgMult(b, u) {
          if (!metal || b.char?.id !== d.charId) return 1;
          const sk = b.currentSkill && b.char.skills[b.currentSkill];
          return sk?.key === d.skill ? 1 + metal.pct : 1;
        },
        source: "傳說的道路・裏時空 #LG00412-2 赫菲斯托斯的鍛造場", icon: FORGE_ICON[d.form] || FORGE_ICON.projectile, forge: d,
        onSkill(b, u, sk, center) {
          if (!sk || b.char?.id !== d.charId || sk.key !== d.skill) return;
          const foes = b.enemies().filter((e) => e.alive);
          if (!foes.length) return;
          const from = center || u;
          const near = foes.slice().sort((a, c) => R.dist(a.x, a.y, from.x, from.y) - R.dist(c.x, c.y, from.x, from.y))[0];
          const note = `（${d.name}）`;
          // count＞1：投射＝打不同的敵人（不夠就重複打）、扇形＝再揮一次、投擲物＝丟到不同的敵人身上
          for (let n = 0; n < count; n++) setTimeout(() => {
            if (b.dead || b.phase === "over") return;
            const live = b.enemies().filter((e) => e.alive);
            if (!live.length) return;
            if (d.form === "projectile") {
              const order = live.filter((e) => R.dist(e.x, e.y, u.x, u.y) <= 640 * rs).sort((a, c) => R.dist(a.x, a.y, u.x, u.y) - R.dist(c.x, c.y, u.x, u.y));
              const t = order[n % Math.max(1, order.length)];
              if (!t) return;
              b.emit({ type: "talisman", from: { x: u.x, y: u.y }, to: { x: t.x, y: t.y }, star: true, dur: 260 });
              b.damage(u, t, base, 1, note);
            } else if (d.form === "fan") {
              const tg = live.slice().sort((a, c) => R.dist(a.x, a.y, u.x, u.y) - R.dist(c.x, c.y, u.x, u.y))[0];
              const a0 = Math.atan2(tg.y - u.y, tg.x - u.x), R0 = 300 * rs, half = 0.9;
              b.emit({ type: "forgeFan", x: u.x, y: u.y, a: a0, r: R0, half });
              for (const e of live) {
                const dd = R.dist(e.x, e.y, u.x, u.y), da = Math.abs(((Math.atan2(e.y - u.y, e.x - u.x) - a0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
                if (dd <= R0 + e.r && da <= half) b.damage(u, e, base, 1, note);
              }
            } else {
              const order = live.slice().sort((a, c) => R.dist(a.x, a.y, from.x, from.y) - R.dist(c.x, c.y, from.x, from.y));
              const tg = order[n % order.length], p = { x: tg.x, y: tg.y }, RR = 100 * rs;
              b.emit({ type: "forgeBoom", from: { x: u.x, y: u.y }, x: p.x, y: p.y, r: RR });
              setTimeout(() => {
                if (b.dead || b.phase === "over") return;
                for (const e of b.enemies().filter((x) => x.alive)) if (R.dist(e.x, e.y, p.x, p.y) <= RR + e.r) b.damage(u, e, base, 1, note);
                b.emit();
              }, 420);
            }
            b.emit();
          }, n * 220);
        } };
    }
    return null;
  }
  const CUSTOM_KEY = "rpg.customItems";
  const loadCustom = () => { try { return JSON.parse(localStorage.getItem(CUSTOM_KEY)) || {}; } catch (e) { return {}; } };
  for (const d of Object.values(loadCustom())) { const it = buildCustom(d); if (it) LIST[d.id] = it; }

  R.Items = {
    // 寶物格：6 格；特殊命運卡「權杖」的逆位少一格（js/tarot.js）
    get SLOTS() { return 6 - (R.Tarot?.mod()?.slotsLost || 0); },
    RARITY,
    LIST, PAINT, FORMS, METALS, GEMS, forgeBase,
    // 做出一個自訂寶物：存起來、註冊進寶物表，回傳寶物
    createCustom(d) {
      const all = loadCustom();
      d.id = d.id || `cx_${d.kind}_${Date.now().toString(36)}`;
      d.at = Date.now();
      all[d.id] = d;
      try { localStorage.setItem(CUSTOM_KEY, JSON.stringify(all)); } catch (e) { /* 存不了就算了 */ }
      const it = buildCustom(d);
      if (it) LIST[d.id] = it;
      return it;
    },
    previewCustom: (d) => buildCustom(d),
    // 蒙德里安的顏料（局外，跨冒險保留）：[{ c: 顏色, t: 被認為的特質, left: 還能塗幾格 }]
    paints: {
      KEY: "rpg.paints", PER_JAR: 4,
      list() { try { return JSON.parse(localStorage.getItem(this.KEY)) || []; } catch (e) { return []; } },
      save(a) { try { localStorage.setItem(this.KEY, JSON.stringify(a)); } catch (e) { /* 忽略 */ } },
      // 隨機一罐（顏色、特質都隨機）
      roll() { const C = Object.keys(PAINT.colors), T = Object.keys(PAINT.traits); return { c: C[Math.floor(Math.random() * C.length)], t: T[Math.floor(Math.random() * T.length)], left: this.PER_JAR }; },
      add(n = 1) { const a = this.list(), got = []; for (let i = 0; i < n; i++) { const j = this.roll(); a.push(j); got.push(j); } this.save(a); return got; },
      label(j) { return `${PAINT.colors[j.c].name}色（${PAINT.traits[j.t].name}）`; },
    },
    paintIcon,
    get(id) { return LIST[id]; },
    // 灌鉛骰子：其他寶物「有機率」的效果，觸發機率加多少；投注代幣：金幣加成
    luck(u) { let n = 0; for (const id of u?.items || []) n += LIST[id]?.luck || 0; return n; },
    goldBonus(items) { let n = 0; for (const id of items || []) n += LIST[id]?.goldBonus || 0; return n; },
    // 寶物格的 HTML（滑鼠停留顯示名稱與效果）
    slotHtml(id) {
      const it = LIST[id];
      if (!it) return `<span class="item-slot empty" aria-label="空的寶物格"></span>`;
      const r = RARITY[it.rarity];
      return `<span class="item-slot" style="--rc:${r.color}" title="${esc(`【${r.name}】${it.name}\n${it.desc}`)}" aria-label="${esc(it.name)}">${it.icon}</span>`;
    },
    // 用技能之後：寶物的附加效果
    afterSkill(b, u, sk, center) {
      for (const id of u.items || []) LIST[id]?.onSkill?.(b, u, sk, center);
    },
    // 傷害倍率（例如奇幻燒瓶：普攻增傷）、受到攻擊、召喚物受到攻擊
    // 戰鬥開始：先把被寶物改過的射程還原，再讓寶物重新套用
    onStart(b, u) {
      for (const sk of Object.values(b.char?.skills || {})) if (sk._baseRange != null) sk.range = sk._baseRange;
      for (const id of u.items || []) LIST[id]?.onStart?.(b, u);
    },
    dmgMult(b, u, dst) { let m = 1; for (const id of u.items || []) m *= LIST[id]?.dmgMult?.(b, u, dst) || 1; const k = u.team === "player" && u.fate?.tarot === "wand" ? 1.5 : 1; return k !== 1 && m !== 1 ? 1 + (m - 1) * k : m; },   // 權杖正位：寶物的增傷部分 ×1.5
    onHurt(b, u, src) { for (const id of u.items || []) LIST[id]?.onHurt?.(b, u, src); },
    onHit(b, u, dst) { for (const id of u.items || []) LIST[id]?.onHit?.(b, u, dst); },
    onKill(b, u, dst) { for (const id of u.items || []) LIST[id]?.onKill?.(b, u, dst); },
    onLethal(b, u) { for (const id of u.items || []) { if (u.hp > 0) break; LIST[id]?.onLethal?.(b, u); } },
    onTurnStart(b, u) { for (const id of u.items || []) LIST[id]?.onTurnStart?.(b, u); },
    onPerfect(b, u) { for (const id of u.items || []) LIST[id]?.onPerfect?.(b, u); },      // 完美閃避（battle.js 的 grantPerfect）
    takenMult(b, u, src) { let mult = 1, note = ""; for (const id of u.items || []) { const r = LIST[id]?.takenMult?.(b, u, src); if (r && r.mult !== 1) { mult *= r.mult; note += r.note || ""; } } return { mult, note }; },
    onSummonHurt(b, s, src) { for (const id of b.player.items || []) LIST[id]?.onSummonHurt?.(b, s, src); },
    // 專武：放進第七格（build.sig）。只有綁定的角色拿得到
    giveSig(charId, id) {
      const P = R.Progress, it = LIST[id];
      if (!P || !it || it.sig !== charId) return { ok: false, text: "" };
      const build = P.load(charId);
      if (build.sig === id) return { ok: false, text: `已經擁有專武【${it.name}】` };
      build.sig = id; P.save(charId, build);
      return { ok: true, text: `取得專武【${it.name}】` };
    },
    // 賣價（使用者 12/29：據點的商店可以賣寶物）：有標價的＝標價的 4 成，沒標價的看稀有度；專武不能賣
    SELL: { common: 40, rare: 80, epic: 150, legendary: 260 },
    // 寶物的價值＝強度（使用者 12/29，珍寶回收用）：高等級時空 > 低等級時空；高稀有度 > 低稀有度；時空等級比稀有度重要
    //   時空等級從寶物的 source 文字找時空名（最長的那個）；找不到就照稀有度猜（普通 C、稀有 B、史詩 A、傳說 S）
    //   價值 = 等級基準 ×（1 ＋ 0.15 × 稀有度序）——同一級裡最貴的（傳說）也不會超過上一級最便宜的
    RANK_BASE: { C: 80, B: 160, A: 320, S: 640, SS: 1000, SSS: 1500 },
    RAR_IDX: { common: 0, rare: 1, epic: 2, legendary: 3 },
    rankOf(id) {
      const t = LIST[id]; if (!t) return "C";
      if (!this._names) {
        const W = R.Data?.get?.("worlds") || {}, L = [];
        for (const [code, w] of Object.entries(W)) if (w?.name && w.rank) L.push([w.name, w.rank]);
        for (const k of Object.keys(R.DATA || {})) if (k.startsWith("transit.")) { const tr = R.DATA[k]; if (tr?.name) L.push([tr.name, ["C", "B", "A", "S", "SS", "SSS"][Math.max(0, Math.min(5, Math.floor(tr.ring || 1) - 1))]]); }
        L.push(["劍與魔法的國度", "A"], ["冒險者協會", "B"], ["浮世瀧月坂", "S"], ["蒙德里安", "B"], ["鍛造", "A"]);
        this._names = L.sort((x, y) => y[0].length - x[0].length);
      }
      const src = t.source || "";
      if (t.custom || String(id).startsWith("cx_")) return String(id).includes("forge") ? "A" : "B";
      const hit = this._names.find(([n]) => n && src.includes(n));
      return hit ? hit[1] : ({ common: "C", rare: "B", epic: "A", legendary: "S" }[t.rarity] || "C");
    },
    worth(id) {
      const t = LIST[id]; if (!t || t.test || t.sig || t.rarity === "signature") return 0;
      return Math.round(this.RANK_BASE[this.rankOf(id)] * (1 + 0.15 * (this.RAR_IDX[t.rarity] || 0)));
    },
    sellPrice(id) { const t = LIST[id]; if (!t || t.sig || t.test || t.rarity === "signature") return 0; return t.price ? Math.max(10, Math.round(t.price * 0.4)) : this.SELL[t.rarity] || 50; },
    // 寶物欄滿了的時候放進行囊（地圖、戰鬥頁面各自設定 overflow(id) → true＝放進去了）
    overflow: null,
    // 從寶物欄拿下來（放進行囊交給呼叫的人）
    unequip(charId, id) { const P = R.Progress, build = P.load(charId); const i = (build.items || []).indexOf(id); if (i < 0) return false; build.items.splice(i, 1); P.save(charId, build); return true; },
    // 獲得寶物：放進第一個空格；滿了就放進行囊（overflow）。回傳 { ok, text, stashed }
    give(charId, id, opt = {}) {
      const P = R.Progress, it = LIST[id];
      if (!P || !it) return { ok: false, text: "" };
      const build = P.load(charId);
      build.items = build.items || [];
      if (build.items.includes(id)) return { ok: false, text: `已經擁有【${it.name}】` };
      if (it.handCannon && build.items.some((x) => LIST[x]?.handCannon)) return { ok: false, text: `手炮只能裝一個，無法放入【${it.name}】` };
      if (it.plush && build.items.some((x) => LIST[x]?.plush)) return { ok: false, text: `洛比遊戲秀的紀念品只能拿一個，無法放入【${it.name}】` };
      if (build.items.length >= this.SLOTS) {
        if (!opt.noStash && this.overflow?.(id)) return { ok: true, stashed: true, text: `寶物欄已滿，【${it.name}】放進了行囊（在行囊裡點它可以換上）` };
        return { ok: false, text: `寶物欄已滿，無法放入【${it.name}】` };
      }
      build.items.push(id);
      P.save(charId, build);
      return { ok: true, text: `獲得${RARITY[it.rarity].name}寶物【${it.name}】` };
    },
  };
})();
