/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/world-net.js": "20270101013322" });
// 時空網（使用者 12/4：依照簡單到困難、由內向外的網狀時空結構；遊戲流程改版的地圖資料）
//   還沒接進遊戲流程：這份資料只決定「哪些時空之間可能有通道」。實際每次進入時空，開哪幾個通道、通往哪裡，之後照每一輪的種子隨機決定
//   （使用者：不線性、帶隨機性，不會有永遠固定的出口到固定地點）
//   ring：0＝C（最內圈）、1＝B、2＝A、3＝S、4＝SS、5＝SSS、6＝最外面（混沌）；可以有小數＝夾在兩圈之間
//   ang：在圈上的角度（度，0＝右邊、順時針）；過渡時空沒寫 ang 的話，取它連到的時空的平均方向
//   kind：commission（有委託的時空）／campaign（戰役，探索時發現）／過渡時空的種類：
//     extend＝時空延伸、variant＝時空變體、story＝劇情時空、theme＝主題轉接站、hub＝大轉接站、
//     post＝驛站（接委託、升執照）、rest＝休息、gather＝素材、danger＝險地（捷徑）、rift＝夾縫、chaos＝混沌
//   links：可能有通道的時空（雙向；畫在網狀圖上）
//   主題的方向（大致）：0°～60° 海、60°～130° 城市和交通、130°～190° 遊戲和表演、190°～250° 歷史和戰爭、250°～330° 醫療、死亡和記憶、330°～360° 書、時間和奇幻
(function () {
  const R = (window.RPG = window.RPG || {});
  const RINGS = [
    { rank: "C", color: "#7ccfe0" }, { rank: "B", color: "#a8d42a" }, { rank: "A", color: "#f4c400" },
    { rank: "S", color: "#e8202a" }, { rank: "SS", color: "#8a0a14" }, { rank: "SSS", color: "#a04ab0" },
  ];
  // 有委託的時空（名稱、簡介從 js/commissions.js 的 WORLDS 讀）：代號 → [圈, 角度]
  const PLACE = {
    // C
    ET11789: [0, 345], CI00001: [0, 20], SN00512: [0, 55], BC00003: [0, 95], TR00088: [0, 130], HW01031: [0, 175], KT33233: [0, 220], LB00042: [0, 270], RT00317: [0, 320],
    // B
    FY00721: [1, 120], CO00756: [1, 15], CB00064: [1, 55], BH03278: [1, 95], MD01921: [1, 145], GF01225: [1, 172], RU20314: [1, 200], MM22330: [1, 235], CD02016: [1, 265], ER00119: [1, 292], MJ44444: [1, 325],
    // A
    DN10010: [2, 265], AQ00618: [2, 25], WP00716: [2, 55], PLATS: [2, 78], SM90142: [2, 120], KN59810: [2, 140], TV00300: [2, 162], DG00777: [2, 185], LG00412: [2, 215], LI44444: [2, 300], LE01557: [2, 340],
    // S
    LS19170: [3, 228], SP10101: [2.85, 98], MT29530: [3, 160], PF04080: [3.1, 86], SH23590: [3.2, 300], RS12344: [3.3, 20], DR66666: [3, 315], YM08888: [3.5, 335], TA09009: [3.4, 260], SU07700: [3.3, 200], GO09901: [3.2, 40], RS01100: [3.0, 135], KM03003: [2.7, 78], EN08080: [2.3, 165], IT05050: [1.5, 150], MN06606: [1.0, 92], KR05500: [2.8, 118], KT03300: [2.0, 132], KP07070: [1.2, 112], OE09900: [2.4, 105], DT19200: [1.6, 95], DL00666: [4.4, 200], AB09090: [3.4, 262], SL01010: [2.4, 100], MD02020: [2.4, 132], CH03030: [2.4, 172], FW06060: [3.4, 236], GR04040: [2.4, 250], HK00777: [2.4, 212], AH00999: [2, 320], SC00999: [3, 185], SK07777: [3, 50], MF06666: [0, 295], EL07070: [1, 320], HM00321: [0, 245], UP00404: [3, 125], WL35471: [3, 25], LC00012: [3, 70], AM06661: [3, 105], LB51726: [3, 145], SANS: [3, 170], WW00001: [3, 200], NP12091: [3, 225], SW00003: [3, 252], FT00021: [3, 285], PD11111: [3, 345],
    // SS
    NO09080: [4, 20], HE00996: [4, 70], SB00007: [4, 110], HA11011: [4, 140], NP12092: [4, 230], BD00014: [4, 290],
    // SSS
    AA00000: [5, 355], LR00010: [5, 50], BR00321: [5, 90], JK00221: [5, 140], ZI00021: [5, 170], SG38761: [5, 205], SJ74123: [5, 300], iI31252: [5, 250],
  };
  // 過渡時空（使用者 12/4 選的九個＋我多設計的串聯點）
  const TRANSIT = [
    // ---- 使用者選的（第 5 個「停電的水族館」不做）----
    window.RPG.Data.merge("transit.CK00060", {}),
    window.RPG.Data.merge("transit.PK01031", { spots: { HW01031: {} } }),
    window.RPG.Data.merge("transit.ER00120", {}),
    window.RPG.Data.merge("transit.RT00318", {}),
    // ---- 驛站（使用者 12/26：意義上更適合當過渡時空的地方；能不能遇到看運氣＝chance）----
    window.RPG.Data.merge("transit.ST00001", {}),
    window.RPG.Data.merge("transit.YR00001", {}),
    window.RPG.Data.merge("transit.AG00001", {}),
    window.RPG.Data.merge("transit.UY04150", {}),
    window.RPG.Data.merge("transit.HL07777", {}),
    window.RPG.Data.merge("transit.ZB08888", {}),
    window.RPG.Data.merge("transit.LQ98741", {}),
    window.RPG.Data.merge("transit.RT40217", {}),
    window.RPG.Data.merge("transit.WI00210", {}),        // 稍等一會（使用者 12/28）        // 逸世奇旅（使用者 12/28）        // 碎水（使用者 12/28）        // 歡樂大王的樂透店（使用者 12/28）        // 冒險者協會（使用者 12/27：RPG 主題）
    window.RPG.Data.merge("transit.LF00000", {}),
    window.RPG.Data.merge("transit.SK00000", {}),
    window.RPG.Data.merge("transit.GA00000", {}),
    window.RPG.Data.merge("transit.BH03279", {}),
    window.RPG.Data.merge("transit.TR00089", {}),
    // ---- 從入口跑到出口的高風險過渡時空（使用者 12/4 要的；出口大多通往天際機場休息）----
    window.RPG.Data.merge("transit.KT33235", { spots: { KT33233: {} } }),
    window.RPG.Data.merge("transit.HY00002", {}),
    window.RPG.Data.merge("transit.WW00002", {}),
    window.RPG.Data.merge("transit.GA00001", {}),
    window.RPG.Data.merge("transit.NP12093", {}),
    // ---- 我多設計的串聯點：時空延伸、變體 ----
    // #CI00002 奇儂鎮東邊的草原：使用者 12/24 改成奇儂鎮的一部分區域（js/worlds/ci00001.js），不再是過渡時空
    window.RPG.Data.merge("transit.HW01032", {}),
    window.RPG.Data.merge("transit.LB00043", { spots: { LB00042: {} } }),
    window.RPG.Data.merge("transit.SN00513", {}),
    window.RPG.Data.merge("transit.CO00757", {}),
    window.RPG.Data.merge("transit.CD02017", {}),
    window.RPG.Data.merge("transit.MM22331", {}),
    window.RPG.Data.merge("transit.RU20315", {}),
    window.RPG.Data.merge("transit.WP00717", {}),
    window.RPG.Data.merge("transit.LG00413", {}),
    window.RPG.Data.merge("transit.LI44445", {}),
    window.RPG.Data.merge("transit.LB51727", {}),
    // ---- 主題轉接站（以自己的主題為主，連到相似主題的時空）----
    window.RPG.Data.merge("transit.HY00001", {}),
    window.RPG.Data.merge("transit.AC00001", {}),
    window.RPG.Data.merge("transit.CH00001", {}),
    window.RPG.Data.merge("transit.LT00001", {}),
    window.RPG.Data.merge("transit.HP00001", {}),
    window.RPG.Data.merge("transit.NM00001", {}),
    window.RPG.Data.merge("transit.FR00001", {}),
    window.RPG.Data.merge("transit.MU00001", {}),
    // ---- 大轉接站、驛站 ----
    window.RPG.Data.merge("transit.TA00000", {}),
    window.RPG.Data.merge("transit.CR00000", {}),
    // ---- 最外面 ----
    window.RPG.Data.merge("transit.XX00000", {}),
  ];
  // 有委託的時空之間的通道（同一圈的鄰居、往外一圈）
  const LINKS = [
    ["CI00001", "SN00512"], ["SN00512", "BC00003"], ["BC00003", "TR00088"], ["HW01031", "KT33233"], ["KT33233", "LB00042"], ["LB00042", "RT00317"], ["RT00317", "ET11789"], ["ET11789", "CI00001"],
    ["CI00001", "CO00756"], ["BC00003", "BH03278"], ["HW01031", "MD01921"], ["KT33233", "RU20314"], ["LB00042", "CD02016"], ["RT00317", "MJ44444"],
    ["CO00756", "BH03278"], ["MD01921", "RU20314"], ["RU20314", "MM22330"], ["MM22330", "CD02016"], ["CD02016", "ER00119"], ["ER00119", "MJ44444"],
    ["CO00756", "AQ00618"], ["BH03278", "SP10101"], ["MD01921", "KN59810"], ["RU20314", "LG00412"], ["ER00119", "LI44444"], ["MJ44444", "LE01557"],
    ["AQ00618", "WP00716"], ["WP00716", "SP10101"], ["SP10101", "KN59810"], ["KN59810", "TV00300"], ["TV00300", "DG00777"], ["DG00777", "LG00412"], ["LI44444", "LE01557"],
    ["SP10101", "AM06661"], ["KN59810", "LB51726"], ["DG00777", "SANS"], ["LG00412", "WW00001"], ["LG00412", "NP12091"], ["LG00412", "LS19170"], ["NP12091", "LS19170"], ["TV00300", "MT29530"], ["PF04080", "KM03003"], ["PF04080", "SL01010"], ["MT29530", "SC00999"], ["LS19170", "NP12092"], ["LI44444", "FT00021"], ["LE01557", "PD11111"], ["WP00716", "LC00012"],
    ["LC00012", "AM06661"], ["LB51726", "SANS"], ["WW00001", "NP12091"], ["NP12091", "SW00003"], ["SW00003", "FT00021"],
    ["LC00012", "HE00996"], ["AM06661", "SB00007"], ["LB51726", "HA11011"], ["NP12091", "NP12092"], ["FT00021", "BD00014"], ["PD11111", "NO09080"],
    ["NO09080", "HE00996"], ["HE00996", "SB00007"], ["SB00007", "HA11011"], ["NP12092", "BD00014"],
    ["NO09080", "AA00000"], ["HE00996", "LR00010"], ["SB00007", "BR00321"], ["HA11011", "JK00221"], ["NP12092", "SG38761"], ["BD00014", "SJ74123"],
    ["AA00000", "LR00010"], ["LR00010", "BR00321"], ["BR00321", "JK00221"], ["JK00221", "ZI00021"], ["ZI00021", "SG38761"], ["SG38761", "SJ74123"], ["SJ74123", "AA00000"],
  ];
  const KIND = {
    commission: { name: "委託時空", shape: "dot" }, campaign: { name: "戰役（探索時發現）", shape: "star" },
    extend: { name: "時空延伸", shape: "diamond" }, variant: { name: "時空變體", shape: "diamond" }, story: { name: "劇情時空", shape: "diamond" },
    theme: { name: "主題轉接站", shape: "square" }, hub: { name: "大轉接站", shape: "hex" }, post: { name: "驛站", shape: "square" },
    rest: { name: "休息", shape: "diamond" }, gather: { name: "素材", shape: "diamond" }, danger: { name: "險地（捷徑）", shape: "diamond" },
    rift: { name: "夾縫", shape: "hex" }, chaos: { name: "混沌", shape: "hex" },
  };
  // 組合：節點、角度（過渡時空沒寫的取平均方向）、通道
  function build() {
    const W = R.Commissions?.WORLDS || {}, nodes = {};
    for (const [id, [ring, ang]] of Object.entries(PLACE)) { const w = W[id] || {}; nodes[id] = { id, name: w.name || id, code: w.code || "#" + id, ring, ang, kind: w.campaign ? "campaign" : "commission", desc: w.summary || "", rank: w.rank, ready: w.ready !== false }; }
    // 使用者 12/27：本來從某個時空分出來的過渡時空（branch）有自己的難度、當成普通時空（星空圖是大星、照難度上色；進出照舊走通道）
    for (const t of TRANSIT) nodes[t.id] = { ...t, code: "#" + t.id, transit: !t.branch };
    const links = LINKS.map((l) => l.slice());
    for (const t of TRANSIT) for (const o of t.links) if (!links.some(([a, b]) => (a === t.id && b === o) || (a === o && b === t.id))) links.push([t.id, o]);
    // 沒寫角度的：取連到的時空的平均方向（只算已經有角度的）
    for (let pass = 0; pass < 3; pass++) for (const t of TRANSIT) {
      const n = nodes[t.id]; if (t.ang != null) continue;
      let sx = 0, sy = 0; for (const o of t.links) { const m = nodes[o]; if (m?.ang != null) { sx += Math.cos((m.ang * Math.PI) / 180); sy += Math.sin((m.ang * Math.PI) / 180); } }
      if (sx || sy) n.ang = ((Math.atan2(sy, sx) * 180) / Math.PI + 360) % 360;
    }
    return { nodes, links };
  }
  R.WorldNet = { RINGS, PLACE, TRANSIT, LINKS, KIND, build };
})();
