// 把 js 檔裡「純資料」的物件屬性搬到 js/data/*.js（使用者 12/6：把內容抽成資料檔）
// 用法：node tools/extract_data.js <來源檔> <資料檔> <規則>
//   規則（JSON）：[{ "find": "<找物件的方式>", "key": "<資料的名字>", ... }]
//     find: "var:C"       → const C = { ... } 的那個物件
//     find: "prop:enemies" → 某個屬性 enemies: { ... } 的值（第一個）
//     find: "npcs"         → 每個 npcs: [ ... ] 陣列裡有 id 的物件，只搬 only 列出的屬性；key 裡的 {id} 換成 NPC 的 id
//     find: "arrayIds:TRANSIT" → const TRANSIT = [ ... ] 裡每個有 id 的物件，key 裡的 {id} 換成 id
//   only：只搬這幾個屬性（不寫＝所有純資料的屬性）
// 純資料＝字串、數字、true/false/null、沒有 ${} 的 `樣板字串`、只由這些組成的陣列／物件
// 搬走的屬性：值是物件就留下 key: {}（保持原本的順序），其他的整個拿掉；同一行後面的註解、正上方的註解行一起搬到資料裡（"// key"）
// 來源的物件會被包成 window.RPG.Data.merge("<key>", { ... })：載入時把資料放回去
const fs = require("fs"), acorn = require("/opt/node-tools/node_modules/acorn");
const [src, dataFile, rulesJson] = process.argv.slice(2);
const rules = JSON.parse(rulesJson);
let text = fs.readFileSync(src, "utf8");
const comments = [];
const ast = acorn.parse(text, { ecmaVersion: "latest", sourceType: "script", ranges: false, onComment: comments });
const keyName = (p) => (p.key.type === "Identifier" ? p.key.name : p.key.type === "Literal" ? String(p.key.value) : null);
function pure(n) {
  if (!n) return false;
  if (n.type === "Literal") return !(n.regex);
  if (n.type === "TemplateLiteral") return n.expressions.length === 0;
  if (n.type === "UnaryExpression" && n.operator === "-" && n.argument.type === "Literal" && typeof n.argument.value === "number") return true;
  if (n.type === "ArrayExpression") return n.elements.every((e) => e && pure(e));
  if (n.type === "ObjectExpression") return n.properties.every((p) => p.type === "Property" && p.kind === "init" && !p.computed && !p.method && !p.shorthand && keyName(p) != null && pure(p.value));
  return false;
}
function val(n) {
  if (n.type === "Literal") return n.value;
  if (n.type === "TemplateLiteral") return n.quasis.map((q) => q.value.cooked).join("");
  if (n.type === "UnaryExpression") return -n.argument.value;
  if (n.type === "ArrayExpression") return n.elements.map(val);
  if (n.type === "ObjectExpression") { const o = {}; for (const p of n.properties) o[keyName(p)] = val(p.value); return o; }
}
const removals = [], wraps = [];
const lineStart = (i) => text.lastIndexOf("\n", i - 1) + 1;
const lineEnd = (i) => { const j = text.indexOf("\n", i); return j < 0 ? text.length : j; };
// 註解：同一行在屬性後面的、正上方獨立一行的
function noteFor(p, end) {
  const above = [];
  let cur = lineStart(p.start);
  if (text.slice(cur, p.start).trim() === "") {
    for (let i = comments.length - 1; i >= 0; i--) {
      const c = comments[i];
      if (c.end > cur) continue;
      if (text.slice(c.end, cur).trim() === "" && text.slice(lineStart(c.start), c.start).trim() === "") { above.unshift(c); cur = lineStart(c.start); }
      else break;
    }
  }
  const le = lineEnd(end);
  const tail = comments.filter((c) => c.start >= end && c.end <= le && text.slice(end, c.start).replace(/[,\s]/g, "") === "");
  return { above, tail, text: [...above, ...tail].map((c) => c.value.trim()).join(" ") };
}
function take(obj, only, dataObj, isRoot) {
  for (const p of obj.properties) {
    if (p.type !== "Property" || p.computed || p.method || p.kind !== "init" || p.shorthand) continue;
    const k = keyName(p); if (k == null) continue;
    if (only && !only.includes(k)) continue;
    if (p.value.type === "ObjectExpression" && !only) {
      // 物件：往裡面搬，外殼留著（保持順序）
      const sub = {};
      take(p.value, null, sub, false);
      if (Object.keys(sub).length) dataObj[k] = sub;
      continue;
    }
    if (!pure(p.value)) continue;
    dataObj[k] = val(p.value);
    // 範圍：屬性本身＋後面的逗號＋同一行的註解；整行空了就整行拿掉
    let end = p.end; const m = /^\s*,/.exec(text.slice(end)); if (m && !text.slice(end, end + m[0].length).includes("\n")) end += m[0].length;
    const n = noteFor(p, end);
    if (n.text) dataObj["// " + k] = n.text;
    let s = p.start, e = end;
    for (const c of n.tail) e = Math.max(e, c.end);
    const ls = lineStart(s), le = lineEnd(e);
    if (text.slice(ls, s).trim() === "" && text.slice(e, le).trim() === "") { s = n.above.length ? lineStart(n.above[0].start) : ls; e = le + 1; }
    else if (n.above.length && text.slice(ls, s).trim() === "") s = lineStart(n.above[0].start);
    removals.push([s, e]);
  }
}
const out = {};
function walk(node, fn) { if (!node || typeof node.type !== "string") return; fn(node); for (const k of Object.keys(node)) { const v = node[k]; if (Array.isArray(v)) v.forEach((x) => x && typeof x.type === "string" && walk(x, fn)); else if (v && typeof v.type === "string") walk(v, fn); } }
for (const r of rules) {
  const [kind, name] = r.find.split(":");
  const targets = [];
  walk(ast, (n) => {
    if (kind === "var" && n.type === "VariableDeclarator" && n.id.name === name && n.init?.type === "ObjectExpression") targets.push([n.init, r.key]);
    if (kind === "prop" && n.type === "Property" && keyName(n) === name && n.value.type === "ObjectExpression" && !targets.length) targets.push([n.value, r.key]);
    if (kind === "npcs" && n.type === "Property" && keyName(n) === "npcs" && n.value.type === "ArrayExpression")
      for (const el of n.value.elements) if (el?.type === "ObjectExpression") { const idp = el.properties.find((p) => p.type === "Property" && keyName(p) === "id"); if (idp && pure(idp.value)) targets.push([el, r.key.replace("{id}", val(idp.value))]); }
    if (kind === "arrayIds" && n.type === "VariableDeclarator" && n.id.name === name && n.init?.type === "ArrayExpression")
      for (const el of n.init.elements) if (el?.type === "ObjectExpression") { const idp = el.properties.find((p) => p.type === "Property" && keyName(p) === "id"); if (idp && pure(idp.value)) targets.push([el, r.key.replace("{id}", val(idp.value))]); }
  });
  if (!targets.length) { console.error("找不到", r.find); process.exit(1); }
  const used = {};
  for (let [obj, key] of targets) {
    if (used[key]) key = key + "#" + (++used[key]); else used[key] = 1;      // 同一個檔案裡 id 重複（不同地圖的 NPC 同名）：第二個起加 #2、#3
    const d = {};
    take(obj, r.only, d, true);
    if (!Object.keys(d).length) continue;
    out[key] = Object.assign(out[key] || {}, d);
    wraps.push([obj.start, obj.end, key]);
  }
}
// 由後往前改
const edits = [...removals.map(([s, e]) => ({ s, e, t: "" })), ...wraps.flatMap(([s, e, key]) => [{ s: e, e, t: ")" }, { s, e: s, t: `window.RPG.Data.merge(${JSON.stringify(key)}, ` }])];
edits.sort((a, b) => b.s - a.s || b.e - a.e);
let last = Infinity;
for (const ed of edits) { if (ed.e > last && ed.s !== ed.e) { console.error("範圍重疊", ed); process.exit(1); } text = text.slice(0, ed.s) + ed.t + text.slice(ed.e); if (ed.s !== ed.e) last = ed.s; }
text = text.replace(/\{(?:[ \t]*\n\s*| {2,})\}/g, "{}");
fs.writeFileSync(src, text);
// 資料檔：一個檔案可以放很多份（RPG.Data.add）
let df = fs.existsSync(dataFile) ? fs.readFileSync(dataFile, "utf8") : "";
for (const [key, d] of Object.entries(out)) df += `RPG.Data.add(${JSON.stringify(key)}, ${JSON.stringify(d, null, 2)});\n`;
fs.writeFileSync(dataFile, df);
console.log(src, "→", Object.keys(out).length, "份資料，搬了", removals.length, "個屬性");
