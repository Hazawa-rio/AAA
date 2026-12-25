/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/nav-guard.js": "20261225183757" });
// 防止用瀏覽器的快捷鍵跳頁（使用者 12/24）：上一頁（Alt＋←、滑鼠側鍵、Backspace）、下一頁（Shift＋Backspace、Alt＋→）、重新整理（F5、Ctrl＋R）
//   例如戰鬥打到一半按「上一頁」回到地圖＝逃掉這場戰鬥；或在地圖上按「上一頁」回到戰鬥、再來一次
//   做法：
//     1. 擋掉這些快捷鍵（keydown／滑鼠側鍵）
//     2. 歷史紀錄放一個「卡住」的狀態：按瀏覽器的上一頁只會回到同一頁
//     3. 地圖 → 戰鬥用 location.replace（不留歷史紀錄），而且戰鬥沒打完前回到地圖會被送回戰鬥（js/explore.js 的 run.pendingBattle）
//   Ctrl＋Shift＋R（強制重新整理，清快取用）不擋；瀏覽器自己的按鈕、網址列擋不住，只能靠第 2、3 點
(function () {
  const typing = (e) => { const t = e.target; return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); };
  addEventListener("keydown", (e) => {
    const k = e.key;
    const block =
      (e.altKey && (k === "ArrowLeft" || k === "ArrowRight")) ||
      k === "BrowserBack" || k === "BrowserForward" ||
      (k === "Backspace" && !typing(e)) ||
      k === "F5" || ((e.ctrlKey || e.metaKey) && !e.shiftKey && (k === "r" || k === "R"));
    if (block) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  // 滑鼠的上一頁／下一頁側鍵（button 3、4）
  for (const ev of ["mouseup", "mousedown", "auxclick"]) addEventListener(ev, (e) => { if (e.button === 3 || e.button === 4) { e.preventDefault(); e.stopPropagation(); } }, true);
  // 歷史紀錄卡住：上一頁只會回到同一頁
  try {
    history.pushState({ rpgGuard: 1 }, "", location.href);
    addEventListener("popstate", () => { history.pushState({ rpgGuard: 1 }, "", location.href); });
  } catch (e) { /* 忽略 */ }
})();
