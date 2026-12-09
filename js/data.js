/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data.js": "20261206180851" });
// 資料檔的機制（使用者 12/6：把內容抽成資料檔）
//   js/data/*.js 用 RPG.Data.add("名字", { ... }) 登記資料（一整個 JSON，改數值、改文字只要改那裡）
//   程式裡的物件寫成 window.RPG.Data.merge("名字", { ... })：建立的當下把資料放回去（物件一層一層合併，陣列整個換掉）
//   資料裡以「//」開頭的 key 是註解（原本寫在程式旁邊的說明），不會放進遊戲
//   所以 js/data.js 和 js/data/*.js 要比用到它們的程式先載入（每個 html 的最前面）
//   之後要做熱修正：在遊戲開始前用新的資料再 add 一次（同名字會蓋掉）
(function () {
  const R = (window.RPG = window.RPG || {});
  R.DATA = R.DATA || {};
  const plain = (o) => o && typeof o === "object" && !Array.isArray(o);
  const copy = (v) => (Array.isArray(v) ? v.map(copy) : plain(v) ? Object.fromEntries(Object.entries(v).filter(([k]) => !k.startsWith("//")).map(([k, x]) => [k, copy(x)])) : v);
  function deep(t, d) {
    for (const [k, v] of Object.entries(d)) {
      if (k.startsWith("//")) continue;
      if (plain(v) && plain(t[k])) deep(t[k], v);
      else t[k] = copy(v);
    }
    return t;
  }
  R.Data = {
    add(name, d) { R.DATA[name] = d; },
    merge(name, obj) { const d = R.DATA[name]; if (!d) { console.warn("找不到資料：" + name); return obj; } return deep(obj, d); },
    get(name) { return R.DATA[name]; },
  };
})();
