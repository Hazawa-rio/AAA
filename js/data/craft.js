/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/craft.js": "20261231211938" });
// 合成（使用者 12/28 提出、12/29 加入）：據點類過渡時空的商店多一個「合成」分頁——怪物的掉落物／寶物照配方合成寶物（刻印還不做）
//   need：[道具 id, 數量]；"@寶物id"＝寶物（行囊裡的或寶物欄裡的都可以）。hub：只有那個據點能合成（不寫＝每個據點都可以）。gold：另外要付的金幣
//   數值、配方都暫定。程式在 js/explore.js 的 openShop（合成分頁）
RPG.Data.add("craft", {
  "recipes": [
    { "// 通用配方": "使用者 12/29：每個據點都能合成（不寫 hub），素材混用妖怪、劍與魔法、一般的掉落物" },
    { "id": "rWanderSandal", "out": "crWanderSandal", "need": [["ykCedarBark", 2], ["igFeather", 2]], "gold": 40 },
    { "id": "rBoneLantern", "out": "crBoneLantern", "need": [["igBone", 3], ["ykLanternPaper", 2]], "gold": 40 },
    { "id": "rSpiritKnot", "out": "crSpiritKnot", "need": [["igSpiritDust", 2], ["ykBeads", 2]], "gold": 40 },
    { "id": "rFangWhistle", "out": "crFangWhistle", "need": [["wolfFang", 3], ["igGoblinTooth", 2]], "gold": 40 },
    { "id": "rRiverAmulet", "out": "crRiverAmulet", "need": [["ykRiverStone", 3], ["igGolemCore", 1]], "gold": 80 },
    { "id": "rEmberLens", "out": "crEmberLens", "need": [["ykEmber", 2], ["igScale", 1], ["slimeGel", 3]], "gold": 80 },
    { "// 通用配方（二）": "使用者 12/29：多加一些還沒整合進合成的時空的掉落物（熊皮、古代機關、舊車票、無人機、紙錢、青銅羽毛、縫線、發光鱗片…）" },
    { "id": "rBearCloak", "out": "crBearCloak", "need": [["snowPelt", 3], ["spiderLeg", 2]], "gold": 50 },
    { "id": "rRuinHeart", "out": "crRuinHeart", "need": [["ruinCore", 2], ["brassCog", 3]], "gold": 90 },
    { "id": "rTicketHolder", "out": "crTicketHolder", "need": [["oldTicket", 2], ["pixelChip", 2], ["memoryToken", 1]], "gold": 50 },
    { "id": "rDroneVisor", "out": "crDroneVisor", "need": [["droneChip", 2], ["blindScale", 2]], "gold": 50 },
    { "id": "rSpiritLamp2", "out": "crSpiritLamp2", "need": [["joss", 3], ["lilyPetal", 2]], "gold": 50 },
    { "id": "rBronzeCrest", "out": "crBronzeCrest", "need": [["bronzeFeather", 3], ["cloudFluff", 2]], "gold": 50 },
    { "id": "rSutureCharm", "out": "crSutureCharm", "need": [["suture", 2], ["glowCap", 2], ["honeydew", 2]], "gold": 50 },
    { "id": "rMjMirror", "out": "crMjMirror", "need": [["mjEye", 4], ["mjTooth", 2]], "gold": 80, "// ": "妙見物語（使用者 12/31：沒有刻印，做成配方寶物）" },
    { "id": "rAbyssMail", "out": "crAbyssMail", "need": [["fishScale", 4], ["anemoneJelly", 2]], "gold": 90 },
    { "id": "rOniCharm", "out": "crOniCharm", "need": [["ykOniHorn", 3], ["ykBeads", 2]], "gold": 40 },
    { "id": "rFoxLamp", "out": "crFoxLamp", "need": [["ykFoxFur", 3], ["ykEmber", 3]], "gold": 40 },
    { "id": "rKappaGourd", "out": "crKappaGourd", "need": [["ykCucumber", 4], ["ykRiverStone", 3]], "gold": 30 },
    { "id": "rSpiritLamp", "out": "crSpiritLamp", "need": [["igSpiritDust", 4], ["ykLanternPaper", 3]], "gold": 40 },
    { "id": "rGoblinNecklace", "out": "crGoblinNecklace", "need": [["igGoblinTooth", 4], ["igOrcTusk", 2]], "gold": 40 },
    { "id": "rBoneShield", "out": "crBoneShield", "need": [["igBone", 4], ["igGolemCore", 1]], "gold": 40 },
    { "id": "rTenguCloak", "out": "crTenguCloak", "need": [["ykCrowFeather", 4], ["ykCedarBark", 3]], "gold": 80, "hub": "UY04150" },
    { "id": "rDragonMail", "out": "crDragonMail", "need": [["igScale", 5], ["igGolemCore", 2]], "gold": 200, "hub": "AG00001" },
    { "id": "rTimeCompass", "out": "crTimeCompass", "need": [["wolfFang", 6], ["slimeGel", 6], ["igMimicCoin", 1]], "gold": 120, "hub": "ST00001" },
    { "id": "rSkyWing", "out": "crSkyWing", "need": [["@bossGriffin", 1], ["igFeather", 5]], "gold": 300, "hub": "AG00001" },
    { "id": "rGoldStatue", "out": "#markId:lsGoldStatue", "name": "24K黃金元帥紀念像（織夢的刻印）", "desc": "把私藏金條熔掉、鑄成元帥的紀念像，再嵌上勳章和寶箱怪的金牙。只有織夢在隊伍裡才能合成（使用者 12/29）", "need": [["lsGoldBar", 3], ["@lsMarshalMedal", 1], ["igMimicCoin", 1]], "gold": 200 },
    { "id": "rMarkYokai", "out": "#mark:yokai", "name": "描繪刻印（妖怪）", "desc": "照著繪卷殘頁描繪，隨機得到一個這個角色還沒有的妖怪主題刻印（刻印一定是隨機的）", "need": [["ykScrollScrap", 3]], "gold": 60, "hub": "UY04150" },
    { "id": "rHyakkiMask", "out": "crHyakkiMask", "need": [["@ykParadeLantern", 1], ["@ykGourd", 1], ["ykOniHorn", 3]], "gold": 300, "hub": "UY04150" }
  ]
});
