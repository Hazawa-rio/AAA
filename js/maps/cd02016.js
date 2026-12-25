/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/maps/cd02016.js": "20261225175648" });
// 地圖：#CD02016 童年時的黑市（B 級時空）
// 巷子底的鐵門後面：中央是回憶的攤位，北邊是倉庫（一整面牆的玻璃罐，裝著 2016 年的童年），東邊是倉庫後門
(function () {
  const R = (window.RPG = window.RPG || {});
  R.MAPS = R.MAPS || {};
  const W = 2400, H = 1900;
  const STALLS = [
    { x: 760, y: 820, w: 260, h: 90, name: "汽水糖・2016 年的口味", col: "#e8b84a" },
    { x: 1180, y: 820, w: 260, h: 90, name: "翻瓶子專賣（只賣聲音）", col: "#4ab0d8" },
    { x: 1600, y: 820, w: 260, h: 90, name: "午後卡通・片頭曲", col: "#d84a8a" },
    { x: 760, y: 1220, w: 260, h: 90, name: "史萊姆（失敗作也收）", col: "#7ad84a" },
    { x: 1600, y: 1220, w: 260, h: 90, name: "大頭貼機・閃亮邊框", col: "#c88ae8" },
  ];
  R.MAPS.CD02016 = {
    indoor: true, battleRoom: "market",
    bgm: "sounds/bgm-cd.mp3",
    w: W, h: H,
    walk: [{ x: 40, y: 60, w: W - 80, h: H - 120 }],
    stallsB: STALLS,
    solids: [...STALLS.map(({ x, y, w, h }) => ({ x, y, w, h })), { x: 600, y: 140, w: 1200, h: 60 }],
    shelf: { x: 600, y: 140, w: 1200, h: 60 },
    gate: { x: 1200, y: 1800 },                                 // 鐵門
    backDoor: { x: 2300, y: 1050 },                             // 倉庫後門
    // 架上的玻璃罐（四罐要給客人，兩罐是放錯的）
    jars: [
      { id: "j1", x: 700, y: 250, col: "#ffb84a", name: "暑假午後的卡通重播", smell: "電扇的風、冰西瓜、電視機的嗡嗡聲" },
      { id: "j2", x: 900, y: 250, col: "#4ab0d8", name: "翻瓶子挑戰", smell: "寶特瓶落地的「咚」一聲、全班的尖叫" },
      { id: "j3", x: 1100, y: 250, col: "#7ad84a", name: "半夜在公園抓虛擬怪獸", smell: "夏天晚上的草地、手機發燙、爸爸的手電筒" },
      { id: "j4", x: 1300, y: 250, col: "#c88ae8", name: "畢業旅行的大頭貼", smell: "閃亮的邊框、四個人擠在小小的機器裡" },
      { id: "j5", x: 1500, y: 250, col: "#a8a8a8", name: "1998 年的電子雞", smell: "嗶嗶聲……可是這不是 2016 年的" },
      { id: "j6", x: 1700, y: 250, col: "#e8e8f0", name: "2030 年（空罐）", smell: "什麼都聞不到。還沒發生的事，不能懷念" },
    ],
    // 來領童年的客人
    customers: [
      { id: "c1", ch: "姨", name: "阿姨", x: 420, y: 520, col: "#d8884a", jar: "j1", says: "我記得電扇在轉，西瓜擺在盤子上，電視裡有人在喊必殺技的名字……然後我就睡著了。" },
      { id: "c2", ch: "高", name: "高中生", x: 2000, y: 520, col: "#4a8ac8", jar: "j2", says: "咚！落地了！全班都在尖叫——我只記得那一個聲音。" },
      { id: "c3", ch: "爸", name: "爸爸", x: 420, y: 1500, col: "#5a7a5a", jar: "j3", says: "那年我爸半夜把我叫醒，說公園裡出現了很稀有的……什麼來著？我們走了三公里，最後在長椅上吃冰。" },
      { id: "c4", ch: "班", name: "上班族", x: 2000, y: 1500, col: "#a86a8a", jar: "j4", says: "上面寫著四個字，邊框閃閃的。我們四個人擠在一個小小的機器裡。……現在其中兩個，我已經聯絡不到了。" },
    ],
    // 混進來的人（臥底是 s3）
    suspects: [
      { id: "s1", spy: false, a1: "那年暑假全班都在翻寶特瓶。我翻了一整個下午，水灑得滿地，被我媽罵到現在。", a2: "在學校的福利社門口。冰棒融得比我吃得快，滴了一手，黏到放學。" },
      { id: "s2", spy: false, a1: "我在做史萊姆！膠水加硼砂水，我加太多了，結果做出一塊橡皮擦。", a2: "在外婆家的頂樓。我們在曬棉被，我躲在棉被後面，被曬得好香。" },
      { id: "s3", spy: true, a1: "2016 年……是重要的一年。那一年在經濟、科技和文化上，都有顯著的發展。我非常懷念。", a2: "根據氣象紀錄，那年夏天的最高氣溫出現在七月下旬。我當時……在室內。" },
      { id: "s4", spy: false, a1: "每天下午都在等那部卡通重播。片頭曲我現在還會唱，可是最後一集演什麼，我怎麼都想不起來。", a2: "在公車上。冷氣壞了，所有人都在搧風，司機開了一首很老的歌，大家一起跟著唱。" },
    ],
    arrive: { x: 620, y: 1760 },
    portal: { x: 400, y: 1780 },
    zone: { dy: 62, r: 46 },
    shops: [{ id: "candy", name: "汽水糖攤", keeper: "攤販・桂婆婆的孫子", x: 890, y: 960, color: "#e8b84a", greet: "藥水也有賣喔，2016 年的配方。……其實跟現在的一樣。" }],
    potions: ["potionHp", "potionMp"],
    enemyWander: 110, enemySpeed: 34,
    enemies: [
      { id: "a1", kind: "agents", x: 2100, y: 1700 },
      { id: "a2", kind: "agents3", x: 2150, y: 300 },
    ],
    npcs: [
      window.RPG.Data.merge("npc.cd02016.akai", { id: "akai", x: 760, y: 1620, color: "#4a6a9a", quests: ["CD02016-01"],
         }),
      window.RPG.Data.merge("npc.cd02016.feng", { id: "feng", x: 1200, y: 420, color: "#5a9a8a", quests: ["CD02016-02"],
         }),
      window.RPG.Data.merge("npc.cd02016.gui", { id: "gui", x: 1310, y: 1080, color: "#a85a3a", quests: ["CD02016-03"],
         }),
      window.RPG.Data.merge("npc.cd02016.s1", { id: "s1", x: 1060, y: 1440, color: "#6a8aaa" }),
      window.RPG.Data.merge("npc.cd02016.s2", { id: "s2", x: 1420, y: 1440, color: "#c87aa8" }),
      window.RPG.Data.merge("npc.cd02016.s3", { id: "s3", x: 1780, y: 1080, color: "#5a5a6a" }),
      window.RPG.Data.merge("npc.cd02016.s4", { id: "s4", x: 620, y: 1080, color: "#d8a04a" }),
    ],
  };
})();
