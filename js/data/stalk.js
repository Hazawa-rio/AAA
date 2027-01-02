/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/stalk.js": "20270102104618" });
// 共用的追逐、躲藏系統（js/stalk.js）的預設數值和文字（使用者 12/31：深入逃脫玩法）
//   各時空可以在自己的資料檔裡蓋掉（例如 hotel.stalk、mall.stalk），沒寫的就用這裡的
window.RPG.Data.add("stalk", {
  "// ": "聲音的半徑（像素）：一般走路、小步走（潛行＝點比較近的距離）、丟東西落地；隔著牆聽到的範圍 ×wall",
  "noise": { "walk": 300, "sneak": 60, "every": 0.45, "wall": 0.6, "ring": 0.9 },
  "// 狀態": "起疑（聽到聲音）→ 走去聲音的地方看看 look 秒；追（看到你）→ 看不到之後還記得 memory 秒、走到最後看到的地方 → 在附近搜索 search 秒 → 放棄",
  "think": { "aware": 0.5, "close": 110, "memory": 1.2, "search": 6, "searchR": 260, "look": 2.6, "arrive": 50 },
  "// 丟東西": "從行囊丟出去：最遠 range，飛 fly 秒，落地的聲音半徑 noise（隔牆 ×wall）",
  "throw": { "range": 480, "fly": 0.55 },
  "// 主動出手": "躲怪還是戰鬥由你選（使用者 1/2）：右鍵切到攻擊模式，打到追逐者就開戰——牠還沒發現你（沒在追你）＝偷襲，先手 sneak；已經在追你＝迎戰，先手 face",
  "engage": { "sneak": 5, "face": 3 },
  "text": {
    "aim": "點地上，把{name}丟出去（最遠 {r}；右鍵取消）",
    "aimFar": "太遠了——丟到最遠的地方。",
    "landed": "匡啷——",
    "cancel": "沒有丟。",
    "seenHide": "被看到了——牠朝你躲的地方走過來。",
    "dragged": "{spot}被拉開了。",
    "sneak": "偷襲！",
    "face": "迎戰！",
    "engageHint": "躲或打由你選：右鍵切到攻擊模式，從背後偷襲還沒發現你的，先手比較多。",
    "hideHint": "躲著的時候，只要沒被看到躲進去，經過的就不會發現你。"
  }
});
