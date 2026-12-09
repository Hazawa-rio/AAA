/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/lines.js": "20261206180851" });
// 台詞資料（使用者 12/6：把內容抽成資料檔）
//   台詞本身寫在 js/data/lines.js（一整個 JSON）：改字只要改那個檔案，不用動程式
//   這個檔案只負責把資料放回去：
//     battle[角色 id][事件]  → R.CHARACTERS[角色 id].barks[事件] = { chance, lines, replies?, replyColor? }
//     arrival[時空代號][角色 id] → R.MAPS[時空代號].arrival[角色 id]
//     events[時空代號][事件][角色 id] → R.MAPS[時空代號].barks[事件][角色 id]
//   以「_」開頭的欄位、「時機」是寫給人看的說明，不會放進遊戲
//   之後要做熱修正（從試算表、後台讀台詞），只要在遊戲開始前再呼叫一次 R.Lines.load(新的資料) 就好
(function () {
  const R = (window.RPG = window.RPG || {});
  const note = (k) => k.startsWith("_") || k === "時機" || k === "說明";
  const clean = (o) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => !note(k)));
  R.Lines = {
    data: null,
    load(d) { this.data = d; this.apply(); },
    apply() {
      const d = this.data; if (!d) return;
      for (const [id, set] of Object.entries(d.battle || {})) {
        const barks = Object.fromEntries(Object.entries(clean(set)).map(([k, v]) => [k, clean(v)]));
        // 同一個角色的變體（例如教學用的 ilshu_tutorial）共用台詞
        for (const [cid, c] of Object.entries(R.CHARACTERS || {})) if (cid === id || cid.startsWith(id + "_")) c.barks = barks;
      }
      for (const [id, set] of Object.entries(d.arrival || {})) { const M = R.MAPS?.[id]; if (M) M.arrival = clean(set); }
      for (const [id, set] of Object.entries(d.events || {})) {
        const M = R.MAPS?.[id]; if (!M) continue;
        M.barks = Object.fromEntries(Object.entries(clean(set)).map(([k, v]) => [k, clean(v)]));
      }
    },
  };
})();
