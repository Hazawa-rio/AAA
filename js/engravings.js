/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/engravings.js": "20261229083624" });
// 刻印（使用者 12/29：刻印算是角色技能，內容由使用者自己設計；這個檔案只有框架）
//   資料：js/data/engravings.js 的 list；存在這一輪冒險的成長存檔 build.marks（陣列，同一個 id 出現兩次＝疊兩層）
//   角色檔檢查：R.markHas(u, "刻印 id") → 疊了幾層（沒有＝0）；戰鬥中的 u.marks = { id: 層數 }
//   程式掛鉤（可以不用）：R.Engravings.code[id] = { onStart(b, u, 層數) {} }——戰鬥開始時呼叫
//   之後探索、合成給刻印：R.Engravings.give(角色 id, 刻印 id) → { ok, why }
(function () {
  const R = window.RPG;
  const D = () => R.Data?.get?.("engravings") || { rarity: {}, list: {} };
  const real = (k) => !k.startsWith("//");

  function list() { return Object.entries(D().list || {}).filter(([k]) => real(k)).map(([id, e]) => Object.assign({ id, max: 1, conflicts: [], rarity: "common" }, e)); }
  function get(id) { const e = (D().list || {})[id]; return e && real(id) ? Object.assign({ id, max: 1, conflicts: [], rarity: "common" }, e) : null; }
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
  function onStart(b, u) { for (const [id, n] of Object.entries(u.marks || {})) { try { code[id]?.onStart?.(b, u, n); } catch (e) { console.error(e); } } }
  const code = {};

  R.markHas = (u, id) => (u?.marks?.[id]) || 0;
  R.Engravings = { list, get, rarity, glyph, forChar, tally, can, give, remove, stats, onStart, code };
})();
