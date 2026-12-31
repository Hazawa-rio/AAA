/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/engravings.js": "20261231094231" });
// 刻印（使用者 12/29：刻印算是角色技能，內容由使用者自己設計；這個檔案只有框架）
//   資料：js/data/engravings.js 的 list；存在這一輪冒險的成長存檔 build.marks（陣列，同一個 id 出現兩次＝疊兩層）
//   角色檔檢查：R.markHas(u, "刻印 id") → 疊了幾層（沒有＝0）；戰鬥中的 u.marks = { id: 層數 }
//   程式掛鉤（可以不用）：R.Engravings.code[id] = { onStart(b, u, 層數) {} }——戰鬥開始時呼叫
//   之後探索、合成給刻印：R.Engravings.give(角色 id, 刻印 id) → { ok, why }
(function () {
  const R = window.RPG;
  const D = () => R.Data?.get?.("engravings") || { rarity: {}, list: {} };
  const real = (k) => !k.startsWith("//");

  // names／glyphs：沒有固定名稱的刻印（使用者 12/29：伊爾舒的特殊刻印）——每次讀到都換一個
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const live = (o) => { if (o.names?.length) o.name = pick(o.names); if (o.glyphs?.length) o.glyph = pick(o.glyphs); return o; };
  function list() { return Object.entries(D().list || {}).filter(([k]) => real(k)).map(([id, e]) => live(Object.assign({ id, max: 1, conflicts: [], rarity: "common" }, e))); }
  function get(id) { const e = (D().list || {})[id]; return e && real(id) ? live(Object.assign({ id, max: 1, conflicts: [], rarity: "common" }, e)) : null; }
  function rarity(r) { return (D().rarity || {})[r] || { name: r || "", color: "#8a9aaa" }; }
  const glyph = (e) => (e.glyph || e.name || "？")[0];
  function forChar(ch) { const id = ch?.id || ch; return list().filter((e) => e.char === id || e.char === "any"); }
  // build.marks（陣列）→ { id: 層數 }；資料裡已經不存在、不屬於這個角色的刻印不算
  function tally(ch, build) {
    const out = {};
    for (const id of build?.marks || []) { const e = get(id); if (!e || (e.char !== "any" && e.char !== ch.id)) continue; out[id] = Math.min(e.max || 1, (out[id] || 0) + 1); }
    return out;
  }
  // 能不能再拿一個
  function can(ch, build, id) {
    const e = get(id), t = tally(ch, build);
    if (!e) return { ok: false, why: "沒有這個刻印" };
    if (e.char !== "any" && e.char !== ch.id) return { ok: false, why: `這是${R.CHARACTERS[e.char]?.name || e.char}的刻印` };
    if ((t[id] || 0) >= (e.max || 1)) return { ok: false, why: (e.max || 1) > 1 ? `已經疊到上限（${e.max} 層）` : "已經有了" };
    const clash = Object.keys(t).find((x) => (e.conflicts || []).includes(x) || (get(x)?.conflicts || []).includes(id));
    if (clash) return { ok: false, why: `和【${get(clash).name}】衝突`, clash };
    return { ok: true };
  }
  function give(charId, id) {
    const ch = R.CHARACTERS[charId], b = R.Progress.load(charId), c = can(ch, b, id);
    if (!c.ok) return c;
    (b.marks = b.marks || []).push(id); R.Progress.save(charId, b);
    return { ok: true, layers: tally(ch, b)[id] };
  }
  function remove(charId, id) {
    const b = R.Progress.load(charId), i = (b.marks || []).lastIndexOf(id);
    if (i < 0) return false;
    b.marks.splice(i, 1); R.Progress.save(charId, b); return true;
  }
  // 刻印的數值（data 的 stats，每層加一次）
  function stats(ch, build) { const s = {}; for (const [id, n] of Object.entries(tally(ch, build))) for (const [k, v] of Object.entries(get(id)?.stats || {})) s[k] = (s[k] || 0) + v * n; return s; }
  function onStart(b, u) { b.mk = { webs: [], darumas: [] }; for (const [id, n] of Object.entries(u.marks || {})) { try { code[id]?.onStart?.(b, u, n); } catch (e) { console.error(e); } } }
  const code = {};
  // 事件（角色檔、battle.js 在對應的時機呼叫）：code[id].on[事件](b, u, 層數, data)
  //   smoke / arrow（弗爾斯勒）、talisman / unlucky（觀知命）、displace（霍夫曼）、ignite（瑪莉卡）、gohei（悠魘）、fanStop（彌華姬）、dollGuard（織夢）
  //   turnStart（任何單位回合開始，data.unit）、enemyAction（敵人行動後）、action（玩家行動後）
  function fire(b, u, ev, data = {}) {
    if (!u?.marks) return;
    for (const [id, n] of Object.entries(u.marks)) { const f = code[id]?.on?.[ev]; if (f) { try { f(b, u, n, data); } catch (e) { console.error(e); } } }
  }
  // 資料上的數值（js/data/engravings.js 的欄位）
  function num(id, key, d) { const v = get(id)?.[key]; return v == null ? d : v; }
  // 刻印攻擊的基礎傷害（使用者 12/29：刻印的攻擊會和等級一起成長）：atk.base ×（1 ＋ atk.lv ×（等級−1））；之後照一般公式乘攻擊力、扣防禦
  function power(u, id, key = "atk") { const a = get(id)?.[key] || { base: 10, lv: 0.02 }; return a.base * (1 + (a.lv ?? 0.02) * Math.max(0, (u.level || 1) - 1)); }
  function hit(b, u, id, e, mult = 1, key = "atk") { if (!e?.alive) return 0; return b.damage(u, e, power(u, id, key), mult, `（${get(id)?.name || "刻印"}）`); }
  // 刻印的閃避：有刻印給 evade(b, u, src) 的就問它（回傳 { text, label } 表示閃過了）
  function evade(b, u, src) { for (const [id, n] of Object.entries(u.marks || {})) { const r = code[id]?.evade?.(b, u, n, src); if (r) return r; } return null; }
  // 畫面：場上的東西、特效、接手畫某個單位
  function draw(ctx, now, b, H) { const u = b.player; if (!u?.marks) return; for (const id of Object.keys(u.marks)) { try { code[id]?.draw?.(ctx, now, b, u, H); } catch (e) { console.error(e); } } }
  // 心魔被打到（伊爾舒的刻印可以接手：回傳 true＝這一下不會死）
  function demonPoke(b, src, dst) { const u = dst.owner; if (!u?.marks) return false; for (const [id, n] of Object.entries(u.marks)) { const f = code[id]?.demonPoke; if (f) { try { if (f(b, u, n, src, dst)) return true; } catch (e) { console.error(e); } } } return false; }
  // drawPri：好幾個刻印都想畫同一個單位時，數字大的先（例如伊爾舒的特殊刻印蓋過菊人形；不衝突、不會擋掉能力）
  function drawUnit(ctx, unit, now, H) { const b = R._B, u = b?.player; if (!u?.marks) return false; for (const id of Object.keys(u.marks).sort((a, c) => (code[c]?.drawPri || 0) - (code[a]?.drawPri || 0))) { const f = code[id]?.drawUnit; if (f && f(ctx, unit, now, b, u, H)) return true; } return false; }
  const FX = {};      // 特效：FX[事件 type] = { dur(ev), draw(ctx, ev, k, now, H) }
  function fxDur(ev) { return ev?.type && FX[ev.type] ? FX[ev.type].dur(ev) : 0; }
  function drawFx(ctx, ev, k, now, H) { FX[ev.type]?.draw(ctx, ev, k, now, H); }
  // 貼圖：資料的 icon（SVG 字串）；沒有就用一個字
  function iconHtml(e) { return e?.icon ? `<span class="mk-svg">${e.icon}</span>` : `<i>${glyph(e)}</i>`; }

  // ---------- 取得（使用者 12/29：一定是隨機；沒有 100% 拿到的方式）----------
  //   主題刻印：在那個主題的時空打贏戰鬥，打倒的那個主題的怪物各擲一次 drop.chance（Boss 不直接掉刻印，Boss 掉的是隨機素材，拿去合成）
  //   綁定時空的刻印（world）：只在那個時空掉；也可以設成正規化的獎勵（之後做）
  function themeOf(world) { return R.Data?.get?.("worlds")?.[world]?.style || null; }
  function pool(ch, world, theme) { return forChar(ch).filter((e) => (e.world ? e.world === world : e.theme && e.theme === theme)); }
  function rollDrop(charId, world, kinds) {
    const ch = R.CHARACTERS[charId], D0 = D(), theme = themeOf(world), cfg = D0.drop || {};
    if (!ch) return null;
    const E = R.CONFIG?.enemies || {}, b = R.Progress.load(charId);
    // 綁定這個時空的刻印：這裡的一般怪物都算；主題刻印：主題的怪物（kinds 的開頭）才算
    const L = forChar(ch).filter((e) => e.drop && can(ch, b, e.id).ok && (e.world ? e.world === world : theme && e.theme === theme));
    if (!L.length) return null;
    const pre = cfg.kinds?.[theme], bound = L.some((e) => e.world);
    const n = kinds.filter((k) => E[k] && !E[k].bigBar && !E[k].boss && (bound || !pre || pre.some((p) => k.startsWith(p)))).length;
    if (!n) return null;
    const p = 1 - Math.pow(1 - (cfg.chance ?? 0.04), n);
    if (Math.random() >= p) return null;
    const w = (e) => (cfg.weight?.[e.rarity] ?? 1), tot = L.reduce((x, e) => x + w(e), 0);
    let r = Math.random() * tot, pick = L[0];
    for (const e of L) { r -= w(e); if (r <= 0) { pick = e; break; } }
    const g = give(charId, pick.id);
    return g.ok ? pick : null;
  }
  // 條件取得（使用者 12/29：不要全是掉落——相關的妖怪時空的條件、浮世瀧月坂的請託）：sources 的 on＝win（data.variant）／normalize／uyTask
  //   符合的刻印各自擲 chance（沒有 100%），最多給一個
  function trigger(charId, ev, data = {}) {
    const ch = R.CHARACTERS[charId]; if (!ch) return null;
    const b = R.Progress.load(charId);
    const L = forChar(ch).filter((e) => can(ch, b, e.id).ok && (e.sources || []).some((s) => s.on === ev && (!s.world || s.world === data.world) && (!s.variant || s.variant === data.variant)));
    for (const e of L.sort(() => Math.random() - 0.5)) {
      const s = e.sources.find((q) => q.on === ev && (!q.world || q.world === data.world) && (!q.variant || q.variant === data.variant));
      if (Math.random() < Math.min(0.95, s.chance ?? 0.3)) return give(charId, e.id).ok ? e : null;
    }
    return null;
  }
  // 取得方式的說明（角色狀態的刻印頁顯示）
  function howTo(e) {
    const out = (e.sources || []).map((s) => `${s.text || s.on}（${Math.round((s.chance ?? 0.3) * 100)}%）`);
    const wn = e.world ? (R.Data?.get?.("worlds")?.[e.world]?.name || e.world) : null;
    if (e.drop) out.push(`${wn ? wn : e.theme === "yokai" ? "妖怪的時空" : e.theme === "isekai" ? "劍與魔法的時空" : "主題的時空"}：打倒怪物時隨機掉落`);
    if (wn) out.unshift(`只在「${wn}」拿得到`);
    if (e.theme && !e.world) out.push("合成：描繪刻印（隨機）");
    return out;
  }
  // 合成刻印（配方的 out 寫 "#mark:主題"）：從這個主題、這個角色還能拿的刻印隨機一個
  function craftRandom(charId, theme) {
    const ch = R.CHARACTERS[charId], b = R.Progress.load(charId);
    const L = forChar(ch).filter((e) => e.theme === theme && !e.world && can(ch, b, e.id).ok);
    if (!L.length) return null;
    const pick = L[Math.floor(Math.random() * L.length)];
    return give(charId, pick.id).ok ? pick : null;
  }

  R.markHas = (u, id) => (u?.marks?.[id]) || 0;
  R.Engravings = { demonPoke, list, get, rarity, glyph, forChar, tally, can, give, remove, stats, onStart, code, fire, num, power, hit, evade, draw, drawUnit, FX, fxDur, drawFx, iconHtml, themeOf, pool, rollDrop, craftRandom, trigger, howTo };
})();
