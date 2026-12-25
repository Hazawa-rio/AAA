/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/am06661-sos.js": "20261225212548" });
// #AM06661 共同地獄的求救（使用者 11/26：通用地獄可以試作）
//   柯莉「接不通的電話」：循著鈴聲到翻車旁撿罐頭 → 抱著它穿過公路（走得慢；車子會開過來，撞到＝罐頭爛掉、你被撞死＝被修好、改造）→ 交給柯莉
//   老鐸「不能闔眼的守夜」：老鐸的睏意一直漲（點他＝打醒他）；睏意滿了帳篷一頂頂燒起來；在罐頭那頂被燒掉之前搜到它
//   瑟拉「沒有唱完的歌」：舞台保衛戰（戰鬥畫面，js/am06661-battle.js）；地圖這邊只畫舞台前的提示
//   完成＝拿到那個人的「呼喊」＋一個罐頭（未完成什麼都沒有）。數值都是暫定。
(function () {
  const R = (window.RPG = window.RPG || {});
  R.AmSos = function (api, H) {
    const { MAP, trip, run, me, BAG, toast, text, save, dist, esc, openPanel } = api;
    const { K, Q, torment, remake, AM, S, ctx } = H;
    const KID = "AM06661-02", DID = "AM06661-03", SID = "AM06661-04";
    const REWARD = { [KID]: "amCryKori", [DID]: "amCryDuo", [SID]: "amCrySera" };
    Q.sos = Q.sos || {}; Q.kori = Q.kori || {}; Q.duo = Q.duo || { d: 0, burn: {}, can: null, searched: {} };
    const KO = Q.kori, DU = Q.duo;
    const harmony = () => AM.harmony?.();

    // ===== 完成的求救：給呼喊＋罐頭 =====
    function giveRewards() {
      for (const [id, item] of Object.entries(REWARD)) {
        if (!(trip.done || []).includes(id) || Q.sos[id]) continue;
        Q.sos[id] = true;
        BAG.add(run.items, item, 1); BAG.add(run.items, "amCan", 1); save();
        toast(`拿到了${BAG.get(item).name}和一個罐頭（呼喊：從行囊吃掉＝這一輪冒險永久加成）`);
      }
    }

    // ===== 柯莉：公路上的車 =====
    const HW = MAP.highway, LANES = [HW.y + 45, HW.y + HW.h - 45];
    const cars = []; let carT = 2 + Math.random() * 2;
    const koriOn = () => K.is(KID, "amKoriFetch") || K.is(KID, "amKoriCarry");
    const backTo = (id, k) => { trip.progress[id] = k; save(); api.renderHud?.(); };
    // 打了一場仗回來（地圖離開超過 1.5 秒）：抱著的罐頭掉了（抱著它不能打架），回到翻車旁再撿
    if (KO.carrying && Date.now() - (KO.seen || 0) > 1500) { KO.carrying = false; backTo(KID, 1); setTimeout(() => toast("打起來的時候，罐頭掉了——回翻車旁再撿一次"), 600); }
    function carUpdate(dt) {
      const near = me.x > HW.x - 200 && me.x < HW.x + HW.w + 200 && me.y > HW.y - 500 && me.y < HW.y + HW.h + 500;
      if (near && (carT -= dt) <= 0) {
        carT = 2.6 + Math.random() * 3.2;
        const lane = Math.random() < 0.5 ? 0 : 1, dir = lane === 0 ? -1 : 1;
        cars.push({ lane, dir, x: dir > 0 ? HW.x - 260 : HW.x + HW.w + 260, y: LANES[lane], warn: 1.0, sp: 1000 + Math.random() * 300 });
      }
      for (const c of cars) {
        if (c.warn > 0) { c.warn -= dt; continue; }
        c.x += c.dir * c.sp * dt;
        if (Math.abs(me.x - c.x) < 70 && Math.abs(me.y - c.y) < 40 && !c.hit) { c.hit = true; carHit(c); }
      }
      for (let i = cars.length - 1; i >= 0; i--) if (cars[i].x < HW.x - 400 || cars[i].x > HW.x + HW.w + 400) cars.splice(i, 1);
    }
    function carHit(c) {
      me.target = null;
      if (KO.carrying) {
        // 罐頭被撞爛、拿罐頭的人視為死亡：被紡紗機修好（改造）、丟回隨機的地方；罐頭回到翻車旁
        KO.carrying = false; backTo(KID, 1);
        openPanel("喇叭聲", `<p class="wx-p">刺眼的燈。喇叭聲。${harmony() ? "然後什麼都沒有了。" : "鐵皮被壓扁的聲音——是罐頭，還是你？"}</p><p class="tv-note">被車撞死了：罐頭撞爛了（翻車旁會再出現一個），紡紗機把你修好、丟回隨機的地方（理智值上限 −${AM.REVIVE_COST}）。</p><div class="tv-row"><button type="button" class="ghost" data-close>……</button></div>`);
        S.respawn = true; S.revives = (S.revives || 0) + 1;
        remake(AM.REVIVE_COST);
        const opts = MAP.spawns, p = opts[Math.floor(Math.random() * opts.length)];
        me.x = p.x; me.y = p.y; save();
        return;
      }
      // 沒抱東西：被撞飛到路邊
      me.y = c.y < HW.y + HW.h / 2 ? HW.y - 40 : HW.y + HW.h + 40;
      torment(6, "被車擦過去了——喇叭聲在耳朵裡響個不停");
    }
    function koriClick(p) {
      if (K.is(KID, "amKoriFetch") && K.hit(p, MAP.wreck, 110)) {
        K.reach({ x: MAP.wreck.x + 90, y: MAP.wreck.y + 60 }, 70, () => {
          KO.carrying = true; K.adv(KID, "你撿起罐頭。電話停了。——抱著它走回總機處（走得慢、別打架、看清楚公路上的燈）");
        });
        return true;
      }
      return false;
    }
    function koriUpdate() {
      if (K.is(KID, "amKoriCarry") && KO.carrying && dist(me.x, me.y, MAP.booth.x, MAP.booth.y) < 160) { KO.carrying = false; K.adv(KID, "回到總機處了——把罐頭交給柯莉"); }
    }

    // ===== 老鐸：睏意與燃燒的帳篷 =====
    const TENTS = MAP.tents;
    const duoOn = () => K.is(DID, "amDuoWatch");
    if (duoOn() && DU.can == null) DU.can = Math.floor(Math.random() * TENTS.length);
    let burnT = 0, slapCd = 0, svT = 0;
    function duoReset(why) {
      DU.d = 0; DU.burn = {}; DU.searched = {}; DU.can = Math.floor(Math.random() * TENTS.length); save();
      openPanel("火熄了", `<p class="wx-p">${why}</p><p class="wx-p">你眨了一下眼睛。火不見了——帳篷又好好地立在那裡，老鐸坐在營火旁邊，一臉睏意地看著你。</p><p class="tv-note">一切重來：罐頭換了一頂帳篷。</p><div class="tv-row"><button type="button" class="ghost" data-close>……</button></div>`);
      torment(6);
    }
    function duoUpdate(dt) {
      if (!duoOn()) return;
      if (DU.can == null) { DU.can = Math.floor(Math.random() * TENTS.length); save(); }
      const inCamp = me.x > MAP.areas.camp.x - 100 && me.y < MAP.areas.camp.y + MAP.areas.camp.h + 100;
      if (slapCd > 0) slapCd -= dt;
      if (inCamp) DU.d = Math.min(100, DU.d + dt * 6);
      if (DU.d >= 100) {
        if ((burnT -= dt) <= 0) {
          burnT = 3.2;
          const left = TENTS.map((_, i) => i).filter((i) => !DU.burn[i]);
          if (left.length) {
            const i = left[Math.floor(Math.random() * left.length)];
            DU.burn[i] = Date.now(); toast(`老鐸睡著了——一頂帳篷燒了起來！`);
            if (i === DU.can && !DU.searched[i]) return duoReset("火舌吞掉了那頂帳篷。裡面有什麼東西「啵」地一聲爆開了——是罐頭。");
          }
        }
      }
      // 站在燒起來的帳篷旁邊：好燙
      for (const [i] of Object.entries(DU.burn)) { const t = TENTS[i]; if (dist(me.x, me.y, t.x, t.y) < 110 && Math.random() < dt * 0.8) torment(1); }
    }
    function duoTalk(n) {
      if (n.id !== "duo" || !duoOn()) return false;
      K.reach(n, 90, () => {
        if (slapCd > 0) return;
        slapCd = 1.2;
        DU.d = Math.max(0, DU.d - 45); save();
        const L = ["——！好，好，我醒了。", "痛。很好。再一下。", "燙……對，就是這樣，別讓我閉眼。", "你下手真重。……謝謝。"];
        toast(`你打了老鐸一下。老鐸：「${L[Math.floor(Math.random() * L.length)]}」（睏意 ${Math.round(DU.d)}）`);
        if (DU.d < 100) burnT = 0;
      });
      return true;
    }
    function duoClick(p) {
      if (!duoOn()) return false;
      const i = TENTS.findIndex((t) => K.hit(p, t, 70));
      if (i < 0) return false;
      K.reach({ x: TENTS[i].x, y: TENTS[i].y + 50 }, 60, () => {
        if (DU.burn[i]) return toast("帳篷在燒——進不去");
        DU.searched[i] = true; save();
        if (i === DU.can) K.adv(DID, "帳篷裡的睡袋底下——找到罐頭了！回去告訴老鐸");
        else toast("翻遍了睡袋和背包……沒有罐頭");
      });
      return true;
    }

    // ===== 每一格 =====
    function update(dt) {
      KO.seen = Date.now();
      if (KO.carrying && (svT += dt) > 1) { svT = 0; save(); }
      giveRewards();
      if (koriOn() || cars.length) carUpdate(dt);
      koriUpdate();
      duoUpdate(dt);
    }
    // 抱著罐頭時走得慢
    const speedMul = () => (KO.carrying ? 0.55 : 1);

    // ===== 畫面 =====
    function draw(now) {
      // 柯莉：翻車旁的電話在響、罐頭
      if (K.is(KID, "amKoriFetch")) {
        const w = MAP.wreck, ring = Math.sin(now / 90) > 0;
        ctx.fillStyle = "#a8a8b0"; ctx.beginPath(); ctx.roundRect(w.x + 70, w.y + 50, 22, 28, 4); ctx.fill();
        if (ring) text("鈴——", w.x + 96, w.y + 20, "#a0dcff", 14, 900);
      }
      // 公路上的車（警告的車燈、車身）
      for (const c of cars) {
        if (c.warn > 0) { const ex = c.dir > 0 ? HW.x + 10 : HW.x + HW.w - 10, a = Math.abs(Math.sin(now / 80)); const g = ctx.createRadialGradient(ex, c.y, 4, ex, c.y, 160); g.addColorStop(0, `rgba(255,250,220,${0.7 * a})`); g.addColorStop(1, "rgba(255,250,220,0)"); ctx.fillStyle = g; ctx.fillRect(ex - 160, c.y - 160, 320, 320); continue; }
        ctx.save(); ctx.translate(c.x, c.y); if (c.dir < 0) ctx.scale(-1, 1);
        ctx.fillStyle = "#1a1a20"; ctx.beginPath(); ctx.roundRect(-70, -30, 140, 60, 12); ctx.fill();
        ctx.fillStyle = "#2a3a4a"; ctx.fillRect(-20, -24, 50, 48);
        ctx.fillStyle = "#fff8d0"; ctx.fillRect(62, -24, 8, 12); ctx.fillRect(62, 12, 8, 12);
        const g = ctx.createLinearGradient(70, 0, 420, 0); g.addColorStop(0, "rgba(255,250,210,.55)"); g.addColorStop(1, "rgba(255,250,210,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(70, -26); ctx.lineTo(420, -110); ctx.lineTo(420, 110); ctx.lineTo(70, 26); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      // 老鐸：睏意條、燃燒的帳篷
      if (duoOn()) {
        const n = MAP.npcs.find((x) => x.id === "duo");
        if (n) { ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(n.x - 42, n.y - 58, 84, 10); ctx.fillStyle = DU.d >= 100 ? "#e8142a" : DU.d > 70 ? "#e8a83a" : "#8ab4e8"; ctx.fillRect(n.x - 40, n.y - 56, 80 * DU.d / 100, 6); text(DU.d >= 100 ? "睡著了！" : `睏意 ${Math.round(DU.d)}`, n.x, n.y - 64, DU.d >= 100 ? "#ff6a6a" : "#c8d8f0", 11, 900); }
        for (const [i, t] of TENTS.entries()) {
          if (DU.burn[i]) for (let k = 0; k < 6; k++) { const h = 40 + 24 * Math.abs(Math.sin(now / 110 + k * 1.3 + i)); ctx.fillStyle = k % 2 ? "rgba(255,130,30,.9)" : "rgba(255,210,90,.85)"; ctx.beginPath(); ctx.moveTo(t.x - 50 + k * 18, t.y + 30); ctx.quadraticCurveTo(t.x - 46 + k * 18, t.y - h * 0.5, t.x - 44 + k * 18 + Math.sin(now / 80 + k) * 5, t.y - h); ctx.quadraticCurveTo(t.x - 38 + k * 18, t.y - h * 0.4, t.x - 34 + k * 18, t.y + 30); ctx.closePath(); ctx.fill(); }
          else if (DU.searched[i]) text("（搜過了）", t.x, t.y + 52, "rgba(200,200,190,.6)", 10, 700);
        }
      }
    }
    // 黑幕上面：鈴聲的方向、抱著的罐頭、燃燒帳篷的火光
    function drawTop(now) {
      if (K.is(KID, "amKoriFetch")) {
        const w = MAP.wreck, d = dist(me.x, me.y, w.x, w.y);
        if (d > 260) {
          const a = Math.atan2(w.y - me.y, w.x - me.x), r = 70, x = me.x + Math.cos(a) * r, y = me.y + Math.sin(a) * r, al = Math.max(0.25, Math.min(0.9, 1 - d / 3000)) * (0.6 + 0.4 * Math.abs(Math.sin(now / 120)));
          ctx.globalAlpha = al; text("鈴——", x, y, "#a0dcff", 13, 900); ctx.globalAlpha = 1;
        }
      }
      if (KO.carrying) { ctx.fillStyle = "#a8a8b0"; ctx.strokeStyle = "#4a4a52"; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(me.x - 9, me.y - 58, 18, 22, 3); ctx.fill(); ctx.stroke(); }
      for (const c of cars) if (c.warn <= 0) { const g = ctx.createRadialGradient(c.x + c.dir * 70, c.y, 4, c.x + c.dir * 70, c.y, 120); g.addColorStop(0, "rgba(255,250,210,.5)"); g.addColorStop(1, "rgba(255,250,210,0)"); ctx.fillStyle = g; ctx.fillRect(c.x - 200, c.y - 200, 400, 400); }
      for (const [i] of Object.entries(DU.burn)) { const t = TENTS[i], g = ctx.createRadialGradient(t.x, t.y, 10, t.x, t.y, 170); g.addColorStop(0, "rgba(255,140,40,.45)"); g.addColorStop(1, "rgba(255,140,40,0)"); ctx.fillStyle = g; ctx.fillRect(t.x - 170, t.y - 170, 340, 340); }
    }
    function click(p) { return koriClick(p) || duoClick(p); }
    function talk(n) { return duoTalk(n); }
    function stageText(id, st) {
      if (st?.type === "amDuoWatch") return `${st.text}（睏意 ${Math.round(DU.d)}${DU.d >= 100 ? "：燒起來了！" : ""}）`;
      if (st?.type === "amKoriCarry" && !KO.carrying) return "罐頭掉了——回到翻車旁再撿一次";
      return null;
    }
    return { update, draw, drawTop, click, talk, stageText, speedMul };
  };
})();
