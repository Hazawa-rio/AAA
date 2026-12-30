/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/worlds/ii31252.js": "20261230215638" });
// #いI31252 痛痛飛走了（SSS 級；使用者 12/26）：玩法
//   地圖在 js/maps/ii31252.js（只有一個地點大小的空間）；畫法、崩壞濾鏡、敵人在 js/ii31252.js；數值和文本在 js/data/ii31252.js
//   流程：每個地點＝一段故事（不可靠的敘事者，字幕寫在某面牆上）→ 說完之前門打不開 → 說完之後推開門：
//         可能是外面（逃出去＝SSS 的報酬），也可能只是下一個地點（下一段故事）；逃生指示燈指的門機率比較高，但不保證
//   每走進一個地點，崩壞與否是隨機的；沒崩壞的地點也可能突然崩壞（沒有前兆）。崩壞＝濾鏡＋切歌＋各種東西出現
//   倒下（地圖上被螞蟻、雨扣光生命）＝這輪冒險結束；被融化的人、推擠的東西、那張臉碰到＝戰鬥
//   外面的事（使用者 12/26）：不要那麼容易得知——畫面上沒有任何標題、讀數，只偶爾浮出一句沒頭沒尾的話
(function () {
  const R = (window.RPG = window.RPG || {});
  R.WorldHooks = R.WorldHooks || {};
  const MAP = R.MAPS.iI31252;
  if (!MAP) return;
  MAP.normalized = () => true;
  MAP.normalizeText = () => "這裡沒有正規化。等它說完，然後一直走向出口。";
  const dist = (a, b, c, d) => Math.hypot(a - c, b - d);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // ===== 地點的格局（相對於房間左上角；房間 2000×1200）=====
  //   solids：擋路的家具；doors：門（x, y＝站上去的位置；side＝畫在哪一面牆）；wall：字幕寫在哪裡；spots：人、遺落物可以待的地方
  const X = MAP.room.x, Y = MAP.room.y;
  const r = (x, y, w, h) => ({ x: X + x, y: Y + y, w, h });
  const LAYOUT = {
    class() {
      const desks = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) desks.push(r(380 + i * 250, 430 + j * 190, 120, 60));
      return { solids: [r(560, 40, 880, 70), r(900, 200, 200, 70), ...desks], desks,
        doors: [{ x: X + 70, y: Y + 300, side: "w" }, { x: X + 70, y: Y + 920, side: "w" }, { x: X + 1930, y: Y + 620, side: "e" }],
        wall: { x: X + 1000, y: Y + 62, w: 840 }, spots: desks.map((d) => ({ x: d.x + 60, y: d.y + 95 })).concat([{ x: X + 1000, y: Y + 320 }]) };
    },
    store() {
      const shelves = [330, 560, 790].map((y) => r(300, y, 1000, 60));
      return { solids: [r(300, 40, 1400, 90), ...shelves, r(1500, 700, 320, 90)], shelves,
        doors: [{ x: X + 1000, y: Y + 1130, side: "s" }, { x: X + 1930, y: Y + 320, side: "e" }, { x: X + 70, y: Y + 620, side: "w" }],
        wall: { x: X + 1000, y: Y + 80, w: 1300 }, spots: [{ x: X + 1660, y: Y + 840 }, { x: X + 600, y: Y + 470 }, { x: X + 1000, y: Y + 700 }, { x: X + 450, y: Y + 930 }, { x: X + 1700, y: Y + 400 }, { x: X + 1200, y: Y + 1000 }] };
    },
    apart() {
      return { solids: [r(40, 40, 1920, 400), r(40, 860, 1920, 300)],
        doors: [{ x: X + 70, y: Y + 650, side: "w" }, { x: X + 1930, y: Y + 650, side: "e" }, { x: X + 1300, y: Y + 480, side: "n" }],
        wall: { x: X + 1000, y: Y + 300, w: 1500 }, spots: [{ x: X + 400, y: Y + 600 }, { x: X + 800, y: Y + 720 }, { x: X + 1100, y: Y + 560 }, { x: X + 1600, y: Y + 700 }, { x: X + 600, y: Y + 780 }] };
    },
    stairs() {
      return { solids: [r(900, 300, 200, 720), r(40, 40, 240, 1120), r(1720, 40, 240, 520), r(1720, 760, 240, 400)],
        doors: [{ x: X + 1000, y: Y + 80, side: "n" }, { x: X + 1000, y: Y + 1120, side: "s" }, { x: X + 1690, y: Y + 660, side: "e" }],
        wall: { x: X + 1000, y: Y + 190, w: 1100 }, spots: [{ x: X + 500, y: Y + 500 }, { x: X + 600, y: Y + 900 }, { x: X + 1400, y: Y + 700 }, { x: X + 1300, y: Y + 1050 }] };
    },
    street() {
      const lamps = [400, 900, 1400, 1800].map((x) => r(x - 14, 400, 28, 28));
      return { solids: [r(40, 40, 1920, 320), ...lamps], lamps,
        doors: [{ x: X + 70, y: Y + 700, side: "w" }, { x: X + 1930, y: Y + 700, side: "e" }, { x: X + 1400, y: Y + 395, side: "n" }],
        wall: { x: X + 900, y: Y + 200, w: 1300 }, spots: [{ x: X + 300, y: Y + 1050 }, { x: X + 700, y: Y + 1020 }, { x: X + 1200, y: Y + 1060 }, { x: X + 1650, y: Y + 1030 }, { x: X + 1000, y: Y + 430 }, { x: X + 600, y: Y + 440 }] };
    },
  };

  R.WorldHooks.iI31252 = function (api) {
    const { me, run, trip, toast, save, esc } = api;
    const ctx = api.ctx(), D = R.Data.get("ii31252"), II = R.II, L = D.lines;
    // 使用者 12/29：重複敘述受害者哪裡嚴重受傷——同一句一直重複（和諧模式換成比較淡的那一句）
    const WD = D.wounds || { lines: [] };
    const wound = (n) => { if (!WD.lines?.length) return ""; const i = Math.floor(Math.random() * WD.lines.length), t = (II?.soft?.() ? WD.soft?.[i] : null) || WD.lines[i]; return Array(n || WD.repeat || 3).fill(t).join(""); };

    // ===== 狀態 =====
    let st = run.ii;
    function newLoc(prev) {
      const types = Object.keys(D.places).filter((k) => k !== prev?.type || Math.random() < 0.15);
      const type = pick(types), lay = LAYOUT[type](), stories = D.stories[type];
      // 一則完整的故事：2～3 段，一個字一個字寫（使用者 12/26）
      const story = Math.floor(Math.random() * stories.length), S0 = stories[story];
      const C = D.collapse, first = !prev, collapsed = !first && Math.random() < Math.min(C.max, C.base + C.per * (st?.visited || 0));
      const spots = shuffle(lay.spots);
      const people = shuffle(D.people[type]).map((f, i) => ({ x: spots[i % spots.length].x + rnd(-20, 20), y: spots[i % spots.length].y + rnd(-10, 10), f, s: "ok" }));
      const loot = Array.from({ length: Math.floor(Math.random() * (D.loot.max + 1)) }, (_, i) => { const p = spots[(spots.length - 1 - i) % spots.length]; return { x: p.x + rnd(-40, 40), y: p.y + rnd(-30, 30), got: false }; });
      const entry = Math.floor(Math.random() * lay.doors.length);
      // 散落的文字：貼在牆上、地上
      const notes = shuffle(D.notes).slice(0, 2 + Math.floor(Math.random() * 2)).map(([k, t]) => { for (let g = 0; g < 30; g++) { const x = X + rnd(120, 1880), y = Y + rnd(120, 1080); if (!lay.solids.some((q) => x > q.x - 30 && x < q.x + q.w + 30 && y > q.y - 30 && y < q.y + q.h + 30) && !lay.doors.some((d) => dist(x, y, d.x, d.y) < 120)) return { x, y, k, t }; } return null; }).filter(Boolean);
      const sign = (() => { const o = lay.doors.map((_, i) => i).filter((i) => i !== entry); return pick(o.length ? o : [0]); })();
      const paras = S0.paras.slice();
      if (!first && WD.lines?.length && Math.random() < (WD.para ?? 0.45)) paras.splice(1 + Math.floor(Math.random() * paras.length), 0, wound());      // 故事中間插一段一直重複的傷
      if (!first && WD.lines?.length && Math.random() < (WD.note ?? 0.5) && notes.length) notes[notes.length - 1].t = wound(2), notes[notes.length - 1].k = pick(WD.noteKinds || ["紙條"]);
      return { first, type, story, paras, duty: S0.duty, p: 0, c: 0, wait: rnd(1.2, 2.2), g: null, typed: false, notes, done: false, collapsed, entry, sign, people, loot, threats: [], swarms: [], rain: 0, drops: [], cicada: null, t: 0 };
    }
    if (!st) { st = run.ii = { visited: 0, loc: null, nid: 1 }; st.loc = newLoc(null); placeAtEntry(); save(); }
    if (!st.loc.paras) { st.loc = newLoc(null); placeAtEntry(); save(); }      // 舊存檔（一行一行的字幕）→ 換一個新的地點
    let lay = LAYOUT[st.loc.type]();
    function placeAtEntry() {
      const d = LAYOUT[st.loc.type]().doors[st.loc.entry], c = { x: X + 1000, y: Y + 600 }, a = Math.atan2(c.y - d.y, c.x - d.x);
      me.x = d.x + Math.cos(a) * 90; me.y = d.y + Math.sin(a) * 90; me.target = null;
    }
    // 打完仗回來
    const lb = run.lastBattle;
    if (lb && lb.room === "iiField" && !lb.iiSeen) { lb.iiSeen = 1; save(); }

    // ===== 結束：倒下（這輪冒險結束）=====
    let dead = false, leaving = false;
    function die() {
      if (dead) return; dead = true;
      const CM = R.Commissions, W = CM.WORLDS[trip.world];
      try {
        const s = CM.settle(trip, true);
        R.Profile.addCoins(s.coins); if (s.xp && R.Progress) R.Progress.addXp(trip.char, s.xp);
        const adv = R.Adventure.end(); R.Profile.clearTrip();
        sessionStorage.setItem("rpg.lastReward", JSON.stringify({ failed: true, coins: s.coins, xp: s.xp, lines: s.lines, world: `${W.code} ${W.name}`, gold: run.gold, rank: adv?.rank || "C", cleared: adv?.cleared?.length || 0 }));
      } catch (e) { console.error(e); }
      music(false); SND.stopAll(); api.setBusy?.(true);
      api.dlg("……", { name: "……", face: "　", color: "#1a1a1a" }, esc(II.glitchText("你倒下了。字幕還在牆上一行一行地出現，只是已經沒有人在看了。", 0.3)), `<button type="button" class="primary" onclick="RPG.Trans ? RPG.Trans.washBack() : (location.href='tavern.html')">……</button>`, "", true);
      setTimeout(() => { if (R.Trans) R.Trans.washBack(); else location.href = "tavern.html"; }, 6000);
    }
    function hurt(k, note) {
      const dmg = Math.max(1, Math.round(api.maxHp() * k));
      run.hp = Math.max(0, run.hp - dmg); api.renderHud();
      if (note) toast(note);
      if (run.hp <= 0) die();
    }

    // ===== 聲音（使用者 12/26：沒有聲音）=====
    //   日常的地點：用 Web Audio 合成的環境音（日光燈的嗡嗡聲、冰箱、遠處的車聲、樓梯間的風）；字幕出現時一聲很輕的「嗶」，廣播是叮咚
    //   崩壞：環境音停掉，切成〈The Room That Locked Itself〉；蟻群沙沙聲、雨聲、蟬的鳴叫、怪物出現的刺耳聲
    const SND = (() => {
      let ac = null, master = null, amb = null; const loops = {};
      const on = () => !api.isMuted?.();
      const vol = () => (R.CONFIG?.bgmVolume ?? 0.4) * 1.2;
      function ctx0() {
        if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = vol(); master.connect(ac.destination); } catch (e) { return null; } }
        if (ac.state === "suspended") ac.resume().catch(() => {});
        return ac;
      }
      function nbuf(sec, brown) { const b = ac.createBuffer(1, ac.sampleRate * sec, ac.sampleRate), d = b.getChannelData(0); let last = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w; } return b; }
      function noise(brown, type, freq, q, gain) { const n = ac.createBufferSource(); n.buffer = nbuf(2, brown); n.loop = true; const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 0.7; const g = ac.createGain(); g.gain.value = gain; n.connect(f); f.connect(g); n.start(); return { out: g, g, stop() { try { n.stop(); } catch (e) { /* 忽略 */ } } }; }
      function osc(type, freq, gain) { const o = ac.createOscillator(); o.type = type; o.frequency.value = freq; const g = ac.createGain(); g.gain.value = gain; o.connect(g); o.start(); return { out: g, g, o, stop() { try { o.stop(); } catch (e) { /* 忽略 */ } } }; }
      function stopAmb() { if (!amb) return; const A = amb; amb = null; try { A.bus.gain.cancelScheduledValues(ac.currentTime); A.bus.gain.linearRampToValueAtTime(0, ac.currentTime + 0.4); } catch (e) { /* 忽略 */ } setTimeout(() => A.parts.forEach((p) => p.stop()), 600); }
      function ambient(type) {
        stopAmb(); if (!on() || !ctx0()) return;
        const bus = ac.createGain(); bus.gain.value = 0; bus.connect(master); const parts = [], add = (p) => { p.out.connect(bus); parts.push(p); };
        if (type === "class") { add(osc("sine", 120, 0.035)); add(osc("sine", 240, 0.012)); add(noise(false, "bandpass", 600, 0.8, 0.025)); }
        else if (type === "store") { add(osc("sine", 60, 0.05)); add(osc("triangle", 180, 0.012)); add(noise(true, "lowpass", 400, 0.7, 0.06)); }
        else if (type === "apart") { add(osc("sine", 50, 0.04)); add(noise(true, "lowpass", 260, 0.7, 0.07)); }
        else if (type === "stairs") { add(noise(true, "lowpass", 520, 0.7, 0.1)); add(osc("sine", 40, 0.03)); }
        else { add(noise(true, "lowpass", 320, 0.7, 0.14)); add(noise(false, "highpass", 3000, 0.7, 0.008)); }
        bus.gain.linearRampToValueAtTime(1, ac.currentTime + 1.5);
        amb = { bus, parts, type };
      }
      function tone(freq, dur, type = "sine", gain = 0.08, at = 0) { if (!on() || !ctx0()) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at; o.type = type; o.frequency.value = freq; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05); }
      function burst(dur, type, freq, gain) { if (!on() || !ctx0()) return; const n = ac.createBufferSource(); n.buffer = nbuf(dur, false); const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; const g = ac.createGain(), t = ac.currentTime; g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); n.connect(f); f.connect(g); g.connect(master); n.start(); }
      function loop(key, want, make) { if (want && !loops[key] && on() && ctx0()) { const p = make(); p.out.connect(master); loops[key] = p; } else if (!want && loops[key]) { loops[key].stop(); delete loops[key]; } return loops[key]; }
      return {
        ctx0, ambient, stopAmb, tone, burst, amb: () => amb,
        blip() { tone(640 + Math.random() * 120, 0.14, "sine", 0.05); },
        chime() { tone(659, 0.55, "sine", 0.08); tone(523, 0.8, "sine", 0.08, 0.38); },
        thud() { tone(70, 0.25, "sine", 0.3); burst(0.08, "lowpass", 400, 0.18); },
        stab() { burst(0.7, "bandpass", 900, 0.35); tone(55, 0.9, "sawtooth", 0.1); },
        rumble() { tone(45, 1.3, "sawtooth", 0.09); tone(47, 1.3, "sawtooth", 0.06); },
        ants(k) { const p = loop("ants", k > 0.02, () => noise(false, "highpass", 2600, 0.5, 0)); if (p) p.g.gain.value = 0.16 * k; },
        rain(want) { loop("rain", want, () => noise(false, "bandpass", 1300, 0.4, 0.07)); },
        cicada(want) { loop("cic", want, () => { const n = noise(false, "bandpass", 5200, 6, 0.02); const l = ac.createOscillator(); l.frequency.value = 32; const lg = ac.createGain(); lg.gain.value = 0.05; l.connect(lg); lg.connect(n.g.gain); l.start(); return { out: n.out, g: n.g, stop() { n.stop(); try { l.stop(); } catch (e) { /* 忽略 */ } } }; }); },
        setVol() { if (master) master.gain.value = vol(); },
        stopAll() { stopAmb(); for (const k in loops) { loops[k].stop(); delete loops[k]; } },
      };
    })();
    let au = null;
    function music(on) {
      if (on && !api.isMuted?.()) {
        if (!au) { au = new Audio("sounds/bgm-ii31252.mp3"); au.loop = true; }
        au.volume = Math.min(1, (R.CONFIG?.bgmVolume ?? 0.4) * 1.4);
        if (au.paused) { au.currentTime = Math.random() * 60; au.play().catch(() => {}); }
      } else if (au && !au.paused) au.pause();
    }
    // 照現在的地點放對的聲音
    function sound() {
      if (dead || leaving) { music(false); SND.stopAll(); return; }
      if (st.loc.collapsed) { SND.stopAmb(); music(true); }
      else { music(false); if (SND.amb()?.type !== st.loc.type) SND.ambient(st.loc.type); }
    }
    window.addEventListener("pagehide", () => { au?.pause(); SND.stopAll(); });
    window.addEventListener("rpg:volume", () => { SND.setVol(); if (au) au.volume = Math.min(1, (R.CONFIG?.bgmVolume ?? 0.4) * 1.4); });
    // 瀏覽器要使用者先點一下才能出聲音：第一次點畫面時補上
    const wake = () => { SND.ctx0(); sound(); };
    document.addEventListener("pointerdown", wake);
    document.addEventListener("keydown", wake);

    // ===== 外面的聲音（碰不到、偶爾聽得到；使用者 12/26：不要那麼容易得知缸中大腦這件事）=====
    //   平常什麼都沒有；偶爾浮出一句、幾秒後淡掉。看不出是誰、在哪裡
    let el = document.getElementById("iiHud");
    if (!el) {
      el = document.createElement("div"); el.id = "iiHud"; el.className = "ii-hud";
      el.innerHTML = `<div class="ii-log"></div>`;
      document.body.appendChild(el);
    }
    let sw = document.getElementById("iiSoftBtn");
    if (!sw) {
      sw = document.createElement("button"); sw.id = "iiSoftBtn"; sw.type = "button"; sw.className = "ii-soft";
      document.body.appendChild(sw);
      sw.addEventListener("click", () => { II.setSoft(!II.soft()); hud(); });
    }
    let logT = rnd(25, 45), logText = "", showT = 0, afterQ = null;
    function hud() { sw.textContent = II.soft() ? "和諧模式：開" : "和諧模式：關"; }
    function voice(t) { logText = t; showT = 9; el.querySelector(".ii-log").textContent = t; el.classList.add("on"); el.classList.toggle("bad", !!st.loc.collapsed && !II.soft()); }
    // ===== 敘事者 =====
    // 一個字一個字寫：寫完一段停一下、清掉、寫下一段；全部寫完＝牆上出現「門不會打開。除非有人承認。」
    function narrate(dt) {
      const Lc = st.loc, N = D.narrate;
      if (Lc.typed) { if (!Lc.done && (Lc.dutyT = (Lc.dutyT || 0) + dt) >= D.duty.after) { Lc.done = true; save(); toast(D.duty.ok); } return; }
      if ((Lc.wait -= dt) > 0) return;
      const P = Lc.paras[Lc.p];
      if (Lc.c >= P.length) {                     // 這一段寫完了
        if (Lc.p + 1 < Lc.paras.length) { Lc.p++; Lc.c = 0; Lc.g = Lc.collapsed ? II.glitchText(Lc.paras[Lc.p], 0.5) : null; Lc.wait = 0.6; }
        else { Lc.typed = true; Lc.dutyLine = pick(D.duty.lines); SND.chime(); }
        save(); return;
      }
      const ch = P[Lc.c++];
      Lc.wait = 1 / N.cps + ("，、".includes(ch) ? N.comma : "。？！…".includes(ch) ? N.stop : 0);
      if (Lc.c >= P.length) Lc.wait += N.para;
      if (ch.trim()) SND.blip();
      if (Lc.c % 12 === 0) save();
    }

    // ===== 崩壞、怪事 =====
    function collapse() {
      const Lc = st.loc; if (Lc.collapsed) return;
      Lc.collapsed = true; if (Lc.paras) Lc.g = II.glitchText(Lc.paras[Lc.p], 0.5);
      sound(); hud(); afterQ = rnd(5, 9);
    }
    function melt(kind) {
      const ok = st.loc.people.filter((p) => p.s === "ok"); if (!ok.length) return false;
      const p = pick(ok); p.s = "melting"; p.t = 0; p.into = kind;
      toast(kind === "crowd" ? L.crowd : L.melt);
      if (kind === "crowd") SND.rumble(); else api.sfx?.("sounds/slime-move.mp3");
      if (!st.loc.collapsed) collapse();
      return true;
    }
    function spawnFace() {
      for (let i = 0; i < 12; i++) { const x = X + rnd(120, 1880), y = Y + rnd(120, 1080); if (dist(x, y, me.x, me.y) > 550) { st.loc.threats.push({ id: st.nid++, k: "face", x, y, t: 0 }); toast(L.face); SND.stab(); return; } }
    }
    function spawnAnts() {
      const side = pick(["n", "s", "e", "w"]), x = side === "w" ? X + 60 : side === "e" ? X + 1940 : X + rnd(200, 1800), y = side === "n" ? Y + 60 : side === "s" ? Y + 1140 : Y + rnd(200, 1000);
      st.loc.swarms.push({ x, y, r: 10, max: rnd(D.ants.maxR[0], D.ants.maxR[1]), life: rnd(D.ants.life[0], D.ants.life[1]), vx: (X + 1000 - x) * 0.04, vy: (Y + 600 - y) * 0.04 });
      toast(L.ants);
    }
    function danger(dt) {
      const Lc = st.loc, Dg = D.danger, k = dt * (1 + Lc.t / Dg.ramp) * (Lc.collapsed ? 1 : Dg.calm);
      if (Lc.first) return;      // 使用者 12/26：第一個房間必定不會崩壞，也不會有東西融化（很日常）；後面才有突然起手的感覺
      if (!Lc.collapsed && Math.random() < D.collapse.sudden * dt) collapse();
      if (Lc.threats.length < 3 && Math.random() < Dg.melt * k) melt("melt");
      if (Lc.threats.length < 3 && Math.random() < Dg.crowd * k) melt("crowd");
      if (Math.random() < Dg.rain * k * (D.places[Lc.type].outdoor ? D.rain.street : 1) && Lc.rain <= 0) { Lc.rain = rnd(D.rain.life[0], D.rain.life[1]); toast(L.rain); }
      if (!Lc.collapsed) return;
      if (Lc.threats.length < 3 && !Lc.threats.some((t) => t.k === "face") && Math.random() < Dg.face * k) spawnFace();
      if (Lc.swarms.length < 2 && Math.random() < Dg.ants * k) spawnAnts();
      if (!Lc.cicada && Math.random() < Dg.cicada * k) { Lc.cicada = { t: 0, bugs: Array.from({ length: D.cicada.n }, () => ({ x: X + rnd(60, 1940), y: Y + pick([60, 1140, rnd(100, 1100)]), vx: rnd(300, 620) * pick([-1, 1]), vy: rnd(-120, 120), s: rnd(40, 90) })) }; }
    }
    let fighting = false;
    function fight(t) {
      if (fighting || api.isBusy()) return; fighting = true;
      st.loc.threats = st.loc.threats.filter((x) => x !== t); save();
      music(false); SND.stopAll();
      setTimeout(() => api.ambushBattle(t.k === "melt" ? "melt" : t.k === "crowd" ? "crowd" : "face"), 250);
    }
    function moveThreats(dt) {
      const Lc = st.loc, S = D.speed;
      for (const p of Lc.people) if (p.s === "melting" && (p.t += dt) > 1.0) { p.s = "gone"; Lc.threats.push({ id: st.nid++, k: p.into, x: p.x, y: p.y, t: 0, a: Math.random() * 6.28 }); }
      for (const t of Lc.threats) {
        t.t += dt;
        const a = Math.atan2(me.y - t.y, me.x - t.x), d = dist(me.x, me.y, t.x, t.y);
        if (t.k === "crowd") { if (Math.random() < dt * 0.5) t.a = a + rnd(-1.2, 1.2); t.x += Math.cos(t.a ?? a) * S.crowd * dt; t.y += Math.sin(t.a ?? a) * S.crowd * dt; }
        else { const sp = t.k === "melt" ? S.melt : S.face; t.x += Math.cos(a) * sp * dt; t.y += Math.sin(a) * sp * dt; }
        t.x = Math.max(X + 50, Math.min(X + 1950, t.x)); t.y = Math.max(Y + 50, Math.min(Y + 1150, t.y));
        if (d < (t.k === "crowd" ? 70 : 54)) return fight(t);
      }
      // 蟻群
      Lc.swarms = Lc.swarms.filter((s) => (s.life -= dt) > -3);
      for (const s of Lc.swarms) { if (s.life > 0) s.r = Math.min(s.max, s.r + D.ants.grow * dt); else s.r = Math.max(0, s.r - 160 * dt); s.x += s.vx * dt * 0.3; s.y += s.vy * dt * 0.3; }
      // 聲音：蟻群越近越大聲、雨、蟬
      SND.ants(Lc.swarms.reduce((m, s2) => Math.max(m, s2.r > 4 ? Math.max(0, 1 - Math.max(0, dist(me.x, me.y, s2.x, s2.y) - s2.r) / 500) : 0), 0));
      SND.rain(Lc.rain > 0); SND.cicada(!!Lc.cicada?.flew);
      if (inAnts()) { antAcc += D.ants.dmg * dt; if (antAcc > 0.02) { hurt(antAcc); antAcc = 0; } }
      // 雨
      if (Lc.rain > 0) {
        Lc.rain -= dt;
        if (Math.random() < D.rain.n * dt) Lc.drops.push({ x: me.x + rnd(-260, 260), y: me.y + rnd(-200, 200), t: D.rain.warn });
      }
      Lc.drops = Lc.drops.filter((q) => { q.t -= dt; if (q.t <= 0 && !q.hit) { q.hit = true; q.splash = 0.5; if (dist(q.x, q.y, me.x, me.y) < 420) SND.thud(); if (dist(q.x, q.y, me.x, me.y) < 32) hurt(D.rain.dmg); } if (q.hit) q.splash -= dt; return !q.hit || q.splash > 0; });
      // 蟬
      if (Lc.cicada) { const c = Lc.cicada; c.t += dt; if (c.t > 1.4 && !c.flew) { c.flew = true; api.sfx?.("sounds/passion-bell.mp3"); toast(L.cicada); } if (c.flew) for (const b of c.bugs) { b.x += b.vx * dt; b.y += b.vy * dt; } if (c.t > 1.4 + D.cicada.life) Lc.cicada = null; }
    }
    let antAcc = 0;
    const inAnts = () => st.loc.swarms.some((s) => dist(me.x, me.y, s.x, s.y) < s.r * 0.85);

    // ===== 門 =====
    function door(i) {
      const Lc = st.loc;
      if (!Lc.done) return toast(L.locked);
      if (leaving) return;
      const E = D.exit, p = Math.min(E.max, E.base + E.per * st.visited) * (i === Lc.sign ? E.sign : 1);
      if (Lc.collapsed) st.survived = (st.survived || 0) + 1;      // 倖存的崩壞（伊爾舒的特殊刻印的條件）
      if (Math.random() < p) return escape();
      st.visited++; st.loc = newLoc(Lc); lay = LAYOUT[st.loc.type](); placeAtEntry(); api.resetPaths?.(); save(); hud();
      sound(); toast(st.loc.collapsed ? II.glitchText(L.next, 0.4) : L.next);
    }
    function escape() {
      leaving = true; music(false); SND.stopAll();
      const RW = D.reward, n = st.visited + 1;
      const gold = RW.gold[0] + RW.gold[1] * n, xp = RW.xp[0] + RW.xp[1] * n, lic = RW.license[0] + RW.license[1] * n;
      run.gold += gold; if (R.Progress) R.Progress.addXp(trip.char, xp); R.Adventure?.addLicense?.(lic);
      let tr = "";
      if (n >= RW.treasureAt) {
        const have = R.Progress?.load(api.CH.id).items || [], id = shuffle(RW.treasures).find((x) => !have.includes(x) && R.Items.LIST[x]);
        if (id) { const g = R.Items.give(api.CH.id, id); tr = `<br>${esc(g.text || R.Items.LIST[id].name)}`; }
      }
      // 伊爾舒的特殊刻印（使用者 12/29）：進入至少 8 個房間、倖存至少 4 次崩壞 → 離開的時候有機率拿到（只有伊爾舒拿得到）
      const MK = D.mark || { rooms: 8, survived: 4 };
      if (n >= MK.rooms && (st.survived || 0) >= MK.survived) { const mk = R.Engravings?.trigger?.(api.CH.id, "iiEscape", { world: "iI31252" }); if (mk) tr += `<br>……有什麼東西黏在你身上，一起出來了。刻印【${esc(mk.name)}】`; }
      save(); api.renderHud();
      const pool = R.Transit?.randomPool("iI31252", ["iI31252"]) || [], to = pick(pool);
      api.dlg("外面", { name: "……", face: "　", color: "#5a6a7a" }, `${esc(L.escape)}<br><br><small>走過了 ${n} 個地方。金幣 +${gold}、經驗 +${xp}、執照經驗 +${lic}${tr}</small>`,
        `<button type="button" class="primary" data-act="iiOut" data-to="${to || ""}">離開</button>`, "", true);
    }

    // ===== 每一幀 =====
    let saveT = 0, started = false, askedSoft = false;
    function update(dt) {
      if (dead || leaving) return;
      // 使用者 12/26：選完和諧設定才正式進入——進場轉場還在播、或還沒選過，時空都先停著（字不寫、什麼都不會發生）
      if (R.Trans?.busy) return;
      if (!II.asked()) { if (!askedSoft && !api.isBusy()) { askedSoft = true; askSoft(); } return; }      // 和諧模式平常在進場的轉場動畫裡選（js/transitions.js）；直接進來（測試）才問
      if (!started) { started = true; sound(); hud(); if (st.loc.first && st.loc.t < 0.1) setTimeout(() => toast(L.arrive), 600); }
      if ((logT -= dt) <= 0) { logT = rnd(45, 80); voice(WD.lines?.length && Math.random() < (WD.voice ?? 0.35) ? wound(2) : pick(D.outside.logs)); }
      if (afterQ != null && (afterQ -= dt) <= 0) { afterQ = null; logT = rnd(30, 50); voice(pick(D.outside.after)); }
      if (showT > 0 && (showT -= dt) <= 0) el.classList.remove("on");
      if (api.isBusy()) return;
      st.loc.t += dt;
      narrate(dt); danger(dt); moveThreats(dt);
      for (const q of st.loc.loot) if (!q.got && dist(me.x, me.y, q.x, q.y) < 46) takeLoot(q);
      if ((saveT += dt) > 2) { saveT = 0; save(); }
    }
    function takeLoot(q) {
      q.got = true; const Lt = D.loot;
      if (Math.random() < Lt.treasure) {
        // 使用者 12/26：寶物只有這裡專屬的
        const have = R.Progress?.load(api.CH.id).items || [], pool = D.reward.treasures.filter((id) => R.Items.LIST[id] && !have.includes(id));
        const id = pick(pool); if (id) { const g = R.Items.give(api.CH.id, id); toast(g.text || "撿到了什麼。"); save(); return; }
      }
      if (Math.random() < 0.5) { const id = pick(Lt.potion); if (R.Bag.add(run.items, id, 1)) { toast(`撿到了 ${R.Bag.get(id).name}`); save(); return; } }
      const g = Math.round(rnd(Lt.gold[0], Lt.gold[1])); run.gold += g; api.renderHud(); toast(`撿到了 ${g} 金幣`); save();
    }
    function askSoft() {
      api.dlg("和諧模式", { name: "設定", face: "諧", color: "#5a6a7a" }, esc(L.soft), `<button type="button" class="primary" data-act="iiSoft" data-v="1">開啟</button><button type="button" class="ghost" data-act="iiSoft" data-v="0">不用</button>`, "", true);
    }

    // ===== 畫圖 =====
    const inR = (p, q, m = 0) => p.x > q.x - m && p.x < q.x + q.w + m && p.y > q.y - m && p.y < q.y + q.h + m;
    function person(x, y, f, now, bad) {
      const s = 26, j = bad ? Math.sin(now / 60 + x) * 2 : 0;
      ctx.fillStyle = "rgba(0,0,0,.16)"; ctx.beginPath(); ctx.ellipse(x, y + s * 0.95, s * 0.8, s * 0.22, 0, 0, Math.PI * 2); ctx.fill();
      api.rr(x - s * 0.8 + j, y - s * 0.8, s * 1.6, s * 1.6, s * 0.25); ctx.fillStyle = "#fbf8f2"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#5a5a64"; ctx.stroke();
      api.text(f, x + j, y + 1, "#5a5a64", 20, 900);
    }
    function drawDoor(d, i, now) {
      const Lc = st.loc, open = Lc.done, w = 110, h = 26, vert = d.side === "w" || d.side === "e";
      const cx = d.side === "w" ? X + 20 : d.side === "e" ? X + 1980 : d.x, cy = d.side === "n" ? d.y - 40 : d.side === "s" ? Y + 1180 : d.y;
      ctx.fillStyle = Lc.type === "stairs" || Lc.type === "apart" ? "#7a7e86" : "#9a8a72";
      if (vert) ctx.fillRect(cx - h / 2, cy - w / 2, h, w); else ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
      ctx.fillStyle = open ? "#4ad86a" : "#c8303a"; ctx.beginPath(); ctx.arc(cx + (vert ? 0 : w / 2 - 12), cy + (vert ? w / 2 - 12 : 0), 5, 0, Math.PI * 2); ctx.fill();
      if (i === Lc.sign) {        // 逃生指示燈
        const sx = vert ? cx + (d.side === "w" ? 70 : -70) : cx, sy = vert ? cy - 80 : cy + (d.side === "n" ? 52 : -52);
        ctx.fillStyle = "#1a9a4a"; ctx.fillRect(sx - 34, sy - 14, 68, 28); ctx.fillStyle = "#e8fff0";
        ctx.beginPath(); ctx.arc(sx - 14, sy - 6, 3, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(sx - 16, sy - 3, 4, 9); ctx.fillRect(sx + 2, sy - 9, 18, 18); ctx.fillStyle = "#1a9a4a"; ctx.fillRect(sx + 5, sy - 6, 8, 14);
      }
    }
    function drawPlace(now) {
      const Lc = st.loc, T = Lc.type;
      // 地板、牆
      ctx.fillStyle = "#0e0e10"; ctx.fillRect(0, 0, MAP.w, MAP.h);
      const floor = { class: "#d8c8a8", store: "#e8e8ea", apart: "#c8c4bc", stairs: "#b8b8bc", street: "#8a8a90" }[T];
      ctx.fillStyle = floor; ctx.fillRect(X, Y, 2000, 1200);
      ctx.strokeStyle = "rgba(0,0,0,.07)"; ctx.lineWidth = 1;
      for (let x = X; x < X + 2000; x += 80) { ctx.beginPath(); ctx.moveTo(x, Y); ctx.lineTo(x, Y + 1200); ctx.stroke(); }
      for (let y = Y; y < Y + 1200; y += 80) { ctx.beginPath(); ctx.moveTo(X, y); ctx.lineTo(X + 2000, y); ctx.stroke(); }
      ctx.strokeStyle = "#4a4a50"; ctx.lineWidth = 16; ctx.strokeRect(X - 8, Y - 8, 2016, 1216);
      if (T === "class") {
        const s = lay.solids; ctx.fillStyle = "#2a4a3a"; ctx.fillRect(s[0].x, s[0].y - 30, s[0].w, s[0].h + 30); ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 6; ctx.strokeRect(s[0].x, s[0].y - 30, s[0].w, s[0].h + 30);
        ctx.fillStyle = "#8a6a4a"; ctx.fillRect(s[1].x, s[1].y, s[1].w, s[1].h);
        for (const d of lay.desks) { ctx.fillStyle = "#c8a878"; ctx.fillRect(d.x, d.y, d.w, d.h); ctx.fillStyle = "#6a6a72"; ctx.fillRect(d.x + 40, d.y + d.h + 8, 40, 26); }
      } else if (T === "store") {
        const s = lay.solids; ctx.fillStyle = "#c8dcea"; ctx.fillRect(s[0].x, s[0].y, s[0].w, s[0].h); for (let x = s[0].x; x < s[0].x + s[0].w; x += 140) { ctx.strokeStyle = "#7a9ab0"; ctx.lineWidth = 3; ctx.strokeRect(x + 4, s[0].y + 4, 132, s[0].h - 8); }
        for (const sh of lay.shelves) { ctx.fillStyle = "#b8bcc4"; ctx.fillRect(sh.x, sh.y, sh.w, sh.h); for (let x = sh.x + 8; x < sh.x + sh.w - 20; x += 34) { ctx.fillStyle = ["#d84a3a", "#3a7ad8", "#e8b83a", "#4aa85a"][(x / 34 | 0) % 4]; ctx.fillRect(x, sh.y + 8, 24, sh.h - 16); } }
        ctx.fillStyle = "#5a5a64"; ctx.fillRect(s[4].x, s[4].y, s[4].w, s[4].h); ctx.fillStyle = "#9ad0e8"; ctx.fillRect(s[4].x + 20, s[4].y + 14, 50, 30);
      } else if (T === "apart") {
        const s = lay.solids; ctx.fillStyle = "#e8e2d6"; ctx.fillRect(s[0].x, s[0].y, s[0].w, s[0].h); ctx.fillRect(s[1].x, s[1].y, s[1].w, s[1].h);
        for (let i = 0; i < 8; i++) { const x = X + 260 + i * 210; ctx.fillStyle = "#7a6a5a"; ctx.fillRect(x - 40, Y + 330, 80, 110); ctx.fillStyle = "#e8d8a0"; ctx.fillRect(x + 22, Y + 380, 8, 8); api.text(`7${String(i + 1).padStart(2, "0")}`, x, Y + 312, "#5a5a64", 13, 900); }
        ctx.fillStyle = "#9aa0a8"; ctx.fillRect(X + 40, Y + 500, 30, 300);
      } else if (T === "stairs") {
        const s = lay.solids; for (const q of s) { ctx.fillStyle = "#d8d4cc"; ctx.fillRect(q.x, q.y, q.w, q.h); }
        for (const [x0, x1] of [[X + 300, X + 880], [X + 1120, X + 1700]]) for (let y = Y + 320; y < Y + 1000; y += 34) { ctx.fillStyle = (y / 34 | 0) % 2 ? "#a8a8ae" : "#c0c0c6"; ctx.fillRect(x0, y, x1 - x0, 34); }
        api.text("7F", X + 1000, Y + 150, "#3a3a44", 40, 900);
      } else {
        const s = lay.solids; ctx.fillStyle = "#6a6a74"; ctx.fillRect(s[0].x, s[0].y, s[0].w, s[0].h);
        for (let i = 0; i < 24; i++) for (let j = 0; j < 3; j++) { const wx = X + 80 + i * 80, wy = Y + 60 + j * 90; ctx.fillStyle = "#c8d8e8"; ctx.fillRect(wx, wy, 44, 56); if (i === 17 && j === 1) { const wv = Math.sin(now / 180) * 6; ctx.fillStyle = "#3a3a44"; ctx.fillRect(wx + 16, wy + 22, 12, 30); ctx.fillRect(wx + 22 + wv * 0.3, wy + 8, 4, 16); } }
        ctx.fillStyle = "#c8c4bc"; ctx.fillRect(X, Y + 360, 2000, 110); ctx.fillRect(X, Y + 950, 2000, 250);
        ctx.fillStyle = "#4a4a52"; ctx.fillRect(X, Y + 470, 2000, 480); ctx.fillStyle = "#e8e8e0"; for (let x = X + 40; x < X + 2000; x += 160) ctx.fillRect(x, Y + 706, 80, 8);
        for (let i = 0; i < 8; i++) { ctx.fillStyle = "#f0f0e8"; ctx.fillRect(X + 1100, Y + 490 + i * 56, 120, 30); }
        for (const l of lay.lamps) { ctx.fillStyle = "#3a3a44"; ctx.fillRect(l.x + 10, l.y - 60, 8, 74); ctx.fillStyle = Math.sin(now / 300 + l.x) > 0.7 ? "#e83a3a" : "#4ad86a"; ctx.beginPath(); ctx.arc(l.x + 14, l.y - 64, 9, 0, Math.PI * 2); ctx.fill(); }
      }
      lay.doors.forEach((d, i) => drawDoor(d, i, now));
      // 牆上的字：一段完整的敘事，一個字一個字寫出來（自動換行）；全部寫完之後是「門不會打開。除非有人承認。」
      {
        const W0 = { ...lay.wall, w: Math.min(lay.wall.w, 760) }, raw = Lc.typed ? (Lc.dutyLine || D.duty.lines[0]) : Lc.paras[Lc.p];
        let t = Lc.typed ? raw : raw.slice(0, Lc.c);
        if (Lc.collapsed && !Lc.typed && Lc.g) t = Lc.g.slice(0, Math.round((Lc.c / raw.length) * Lc.g.length));
        const size = 22, lh = 32; ctx.font = `900 ${size}px 'Noto Sans TC',sans-serif`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
        const rows = []; let row = "";
        for (const ch of t) { if (ctx.measureText(row + ch).width > W0.w) { rows.push(row); row = ""; } row += ch; }
        if (row || !rows.length) rows.push(row);
        const x0 = W0.x - W0.w / 2;
        const caret = !Lc.typed && Math.floor(now / 450) % 2 === 0;
        rows.forEach((r2, i) => {
          const y = W0.y + i * lh;
          ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,.5)"; ctx.strokeText(r2, x0, y);
          ctx.fillStyle = Lc.typed ? "rgba(255,255,255,1)" : Lc.collapsed && !II.soft() ? "rgba(255,70,70,1)" : "rgba(255,255,255,1)"; ctx.fillText(r2, x0, y);
          if (caret && i === rows.length - 1) { const w = ctx.measureText(r2).width; ctx.fillRect(x0 + w + 3, y - size / 2, 3, size); }
        });
        ctx.textAlign = "center";
      }
      // 散落的文字
      for (const n of Lc.notes || []) {
        const pal = { 便利貼: "#f4e070", 塗鴉: null, 傳單: "#f4f2ee", 課表: "#e8f0f4", 收據: "#fbfbf6", 名牌: "#f4f0e8", 照片的背面: "#ece8e0", 公告: "#f4f2ee", 病歷的一角: "#eef2f4", 被撕下來的紙: "#f4f2ee", 寫在手背上的字: "#e8d0c0" }[n.k];
        if (pal) { ctx.save(); ctx.translate(n.x, n.y); ctx.rotate(Math.sin(n.x) * 0.2); ctx.fillStyle = "rgba(0,0,0,.18)"; ctx.fillRect(-15, -11, 32, 26); ctx.fillStyle = pal; ctx.fillRect(-17, -13, 32, 26); ctx.fillStyle = "rgba(60,60,70,.55)"; for (let k = 0; k < 3; k++) ctx.fillRect(-12, -7 + k * 6, 22 - k * 5, 2); ctx.restore(); }
        else { ctx.save(); ctx.font = "900 20px 'Noto Sans TC',sans-serif"; ctx.textAlign = "center"; ctx.fillStyle = "rgba(40,40,48,.55)"; ctx.fillText(n.t.slice(0, 6), n.x, n.y); ctx.restore(); }
      }
      // 遺落物
      for (const q of Lc.loot) if (!q.got) { const g = 0.5 + 0.5 * Math.sin(now / 250 + q.x); ctx.fillStyle = `rgba(255,240,180,${0.35 + 0.4 * g})`; ctx.beginPath(); ctx.arc(q.x, q.y, 10 + g * 4, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = "#fff8e0"; ctx.fillRect(q.x - 3, q.y - 3, 6, 6); }
      // 蟻群（在地板上）
      if (!Lc.collapsed) for (const s of Lc.swarms) if (s.r > 4) II.drawSwarm(ctx, s, now);
      // 雨落下前的影子、落地
      for (const q of Lc.drops) { if (!q.hit) { const k = 1 - q.t / D.rain.warn; ctx.fillStyle = `rgba(20,20,30,${0.15 + 0.35 * k})`; ctx.beginPath(); ctx.ellipse(q.x, q.y, 14 + k * 10, 6 + k * 4, 0, 0, Math.PI * 2); ctx.fill(); } else { ctx.strokeStyle = `rgba(60,60,70,${q.splash * 1.6})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(q.x, q.y, 30 * (1.2 - q.splash), 10 * (1.2 - q.splash), 0, 0, Math.PI * 2); ctx.stroke(); } }
    }
    function drawFloor(now) {
      drawPlace(now);
      const Lc = st.loc;
      for (const p of Lc.people) {
        if (p.s === "ok") person(p.x, p.y, p.f, now, Lc.collapsed);
        else if (p.s === "melting") { ctx.save(); ctx.globalAlpha = 1 - p.t; person(p.x, p.y + p.t * 10, p.f, now, true); ctx.restore(); II.monster(ctx, p.into === "crowd" ? "crowd" : "melt", p.x, p.y + 26, (p.into === "crowd" ? 190 : 110) * Math.max(0.05, p.t), now, { alpha: p.t, seed: 5, n: 0 }); }
      }
    }
    function draw(now) {
      const Lc = st.loc;
      for (const t of Lc.threats) {
        if (t.k === "melt") II.monster(ctx, "melt", t.x + Math.sin(now / 70 + t.id) * 3, t.y + 26, 110, now, { flip: Math.sin(now / 300 + t.id) > 0, seed: t.id, n: t.t });
        else if (t.k === "crowd") II.monster(ctx, "crowd", t.x, t.y + 30, 200, now, { rot: Math.sin(now / 400 + t.id) * 0.06, seed: t.id, n: t.t });
        else { const j = Math.random() < 0.1 ? rnd(-10, 10) : 0; II.monster(ctx, "face", t.x + j, t.y + 40, 120, now, { rot: Math.sin(now / 600) * 0.15, seed: t.id, n: t.t + 8 }); }
      }
      if (Lc.cicada && !Lc.cicada.flew) for (const b of Lc.cicada.bugs) II.sprite(ctx, "cicada", b.x, b.y, 22, { center: true, rot: Math.sin(b.x) });
    }
    function drawTop(now) {
      const Lc = st.loc, T = ctx.getTransform(), vx = -T.e / (T.a || 1), vy = -T.f / (T.d || 1), W = ctx.canvas.width / (T.a || 1), H = ctx.canvas.height / (T.d || 1);
      // 雨：很重、一下一下（只是雨）
      if (Lc.rain > 0) { ctx.strokeStyle = "rgba(170,180,200,.5)"; ctx.lineWidth = 2; for (let i = 0; i < 70; i++) { const x = vx + ((i * 173 + now * 0.05) % W), y = vy + ((i * 97 + now * (0.9 + (i % 3) * 0.2)) % H); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 26); ctx.stroke(); } }
      // 蟬群：飛起來、遮住畫面
      if (Lc.cicada?.flew) for (const b of Lc.cicada.bugs) II.sprite(ctx, "cicada", b.x, b.y, b.s, { center: true, rot: Math.sin(now / 40 + b.s) * 0.2 });
      // 崩壞濾鏡
      if (Lc.collapsed) II.collapseFX(ctx, vx, vy, W, H, now, 1);
      // 崩壞時螞蟻爬在濾鏡上面（連舊視窗都爬滿）
      if (Lc.collapsed) for (const s of Lc.swarms) if (s.r > 4) II.drawSwarm(ctx, s, now);
    }
    // ===== 點東西 =====
    function click(p) {
      const Lc = st.loc;
      for (let i = 0; i < lay.doors.length; i++) { const d = lay.doors[i]; if (dist(p.x, p.y, d.x, d.y) < 90) { api.goTo({ x: d.x, y: d.y }, { type: "hook", reach: 70, fn: () => door(i) }); return true; } }
      for (const n of Lc.notes || []) if (dist(p.x, p.y, n.x, n.y) < 36) { api.goTo({ x: n.x, y: n.y + 50 }, { type: "hook", reach: 80, fn: () => readNote(n) }); return true; }
      for (const q of Lc.people) if (q.s === "ok" && dist(p.x, p.y, q.x, q.y) < 40) { api.goTo({ x: q.x, y: q.y + 60 }, { type: "hook", reach: 80, fn: () => talk(q) }); return true; }
      return false;
    }
    function readNote(n) {
      const t = st.loc.collapsed ? II.glitchText(n.t, 0.35) : n.t;
      api.dlg(n.k, { name: n.k, face: "紙", color: "#8a8478" }, esc(t), "", "", true);
    }
    function talk(q) {
      const rel = pick(D.relations), line = pick(D.talk);
      api.dlg(`（${rel}？）`, { name: rel, face: q.f, color: "#5a5a64" }, esc(st.loc.collapsed ? II.glitchText(line, 0.35) : line), "", "", true);
    }
    function act(a, b) {
      if (a === "iiSoft") { II.setSoft(b.dataset.v === "1"); api.closePanel(); hud(); return true; }
      if (a === "iiOut") { api.closePanel(); const to = b.dataset.to; if (to) setTimeout(() => R.Transit.go(trip, run, to), 300); else toast("外面什麼都沒有。"); return true; }
      return false;
    }
    function blocked(x, y, h) { for (const q of lay.solids) if (inR({ x, y }, q, h * 0.8)) return true; return false; }
    hud();
    return {
      drawFloor, draw, drawTop, click, act, blocked, update,
      speedMul: () => (inAnts() ? D.ants.slow : 1),
      hideOnMini: () => true,
      _api: api, _st: () => st, _door: door, _collapse: collapse, _melt: melt, _spawnFace: spawnFace, _spawnAnts: spawnAnts,
    };
  };
})();
