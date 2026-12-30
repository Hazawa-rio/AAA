/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/board-ui.js": "20261230215638" });
// 布告欄／終端機介面（使用者 12/27：懸賞欄、任務欄、查詢終端、賭桌不要用對話框，另做 UI）
//   R.BoardUI.open(api, { title, theme, who, text, body, foot, cls })
//     theme：cork（時空驛站的軟木布告欄）、yong（休息站・永® 的白色面板）、term（查詢終端的螢幕）、felt（賭桌）
//     who：{ name, face, color } 顯示在最上面的小對話列（text＝他說的話；做了什麼事的回饋也放這裡）
//   開著的時候 #wxPanel 會加上 bd-ui、bd-<theme>，關掉時拿掉
(function () {
  const R = (window.RPG = window.RPG || {});
  const THEMES = ["cork", "yong", "term", "felt", "lotto", "noh", "pawn", "scroll", "pulpit", "tide", "vend"];      // vend：打烊後的商場的販賣機（使用者 12/30）      // tide：退潮後的城市的祭壇      // scroll：領袖聖域的抄經台、pulpit：領袖聖域的講壇（使用者 12/30）      // pawn：珍寶回收的當鋪（使用者 12/29）      // noh：能舞台（使用者 12/29 太多的面具）
  R.BoardUI = {
    open(api, o) {
      const esc = api.esc;
      const who = o.who ? `<div class="bd-who"><span class="face" style="border-color:${o.who.color};color:${o.who.color}">${esc(o.who.face || o.who.name[0])}</span><div><b>${esc(o.who.name)}</b><p>${o.text || ""}</p></div></div>` : "";
      api.openPanel(o.title, `<div class="bd-wrap ${o.cls || ""}">${who}<div class="bd-body">${o.body || ""}</div>${o.foot ? `<div class="bd-foot">${o.foot}</div>` : ""}</div>`);
      const p = api.panel;
      for (const t of THEMES) p.classList.remove("bd-" + t);
      p.classList.add("bd-ui", "bd-" + (o.theme || "cork"));
      api.afterClose(() => { p.classList.remove("bd-ui"); for (const t of THEMES) p.classList.remove("bd-" + t); });
    },
  };
})();
