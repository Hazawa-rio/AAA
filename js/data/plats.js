/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/plats.js": "20261226065302" });
// #PLATS 無人家具城（使用者 12/25，A 級）：會襲擊人的家具（擺錯地方的家具），用各自家具的特性攻擊。程式在 js/plats.js
//   furniture：每一種家具的數值、外觀（art）、招式表（kit：js/ai-bosses.js 的招式積木，說明見那裡）
//   rooms：地圖上的一組家具＝戰鬥的變體（list＝[家具, x, y]）
//   一整個 JSON：只改引號裡的字、數字；「// 開頭的 key」是說明
RPG.Data.add("plats", {
  "furniture": {
    "sofa": { "name": "擺錯地方的沙發", "hp": 380, "atk": 28, "df": 12, "spd": 9, "ap": 4, "r": 44, "color": "#6a8aa8",
      "kit": { "keep": 160, "help": "沙發：把你陷進坐墊再壓下去；抱枕從天而降", "moves": [
        { "use": "pull", "name": "陷進坐墊", "dist": 150, "radius": 150, "ap": 2, "cd": 1, "range": 500, "base": 24, "reaction": 1.0 },
        { "use": "rain", "name": "抱枕砸下來", "pattern": "around", "n": 4, "radius": 70, "spread": 240, "stagger": 0.12, "ap": 2, "cd": 0, "base": 22, "reaction": 1.0 } ] } },
    "bed": { "name": "擺錯地方的床", "hp": 340, "atk": 28, "df": 8, "spd": 10, "ap": 4, "r": 44, "color": "#c8b8d8",
      "kit": { "keep": 160, "help": "床：彈簧床一下一下彈向你（一直移動）；翻身壓", "moves": [
        { "use": "follow", "name": "彈簧床彈跳", "n": 3, "gap": 0.55, "radius": 90, "ap": 2, "cd": 0, "base": 16, "reaction": 0.85 },
        { "use": "spin", "name": "翻身壓", "ap": 2, "cd": 1, "range": 150, "radius": 150, "base": 24, "reaction": 1.0 } ] } },
    "wardrobe": { "name": "擺錯地方的衣櫃", "hp": 320, "atk": 28, "df": 10, "spd": 9, "ap": 4, "r": 40, "color": "#8a6a4a",
      "kit": { "keep": 180, "help": "衣櫃：躲進去，下次從你腳下的另一扇門出來（先離開標記）；櫃門甩開", "moves": [
        { "use": "stamp", "name": "從另一扇櫃門出來", "n": 2, "radius": 95, "ap": 2, "cd": 1, "base": 26 },
        { "use": "fan", "name": "櫃門甩開", "n": 2, "spread": 50, "length": 280, "width": 80, "ap": 2, "cd": 0, "range": 300, "base": 24, "reaction": 0.9 } ] } },
    "bookshelf": { "name": "擺錯地方的書架", "hp": 300, "atk": 28, "df": 8, "spd": 8, "ap": 4, "r": 40, "color": "#7a5a3a",
      "kit": { "keep": 200, "help": "書架：整個朝你倒下來（寬的長方形）；書本亂飛（扇形）", "moves": [
        { "use": "line", "name": "整個倒下來", "ap": 2, "cd": 1, "range": 380, "length": 380, "width": 120, "base": 28, "reaction": 1.1 },
        { "use": "fan", "name": "書本亂飛", "n": 5, "spread": 70, "length": 560, "width": 30, "ap": 2, "cd": 0, "base": 20, "reaction": 1.0 } ] } },
    "lamp": { "name": "擺錯地方的落地燈", "hp": 170, "atk": 26, "df": 4, "spd": 12, "ap": 3, "r": 26, "color": "#e8c860",
      "kit": { "keep": 260, "help": "落地燈：燈光直射（長直線）；燈罩亂轉（旋轉的光束）", "moves": [
        { "use": "line", "name": "燈光直射", "ap": 2, "cd": 0, "range": 660, "length": 660, "width": 40, "base": 24, "reaction": 1.0 },
        { "use": "rotor", "name": "燈罩亂轉", "arms": 2, "steps": 3, "half": 13, "radius": 360, "gap": 0.35, "ap": 2, "cd": 1, "base": 22, "reaction": 0.8 } ] } },
    "chair": { "name": "擺錯地方的辦公椅", "hp": 110, "atk": 24, "df": 3, "spd": 15, "ap": 3, "r": 24, "color": "#3a3a44",
      "kit": { "keep": 120, "help": "辦公椅：滑輪連續衝刺兩次", "moves": [
        { "use": "chain", "name": "滑輪衝刺", "n": 2, "ap": 2, "cd": 0, "range": 360, "length": 300, "width": 60, "base": 18, "reaction": 0.85 } ] } },
    "table": { "name": "擺錯地方的餐桌", "hp": 300, "atk": 28, "df": 9, "spd": 9, "ap": 4, "r": 42, "color": "#b08a5a",
      "kit": { "keep": 160, "help": "餐桌：翻桌（身邊一圈）；四隻桌腳踹出去（穿過你的十字）", "moves": [
        { "use": "spin", "name": "翻桌", "ap": 2, "cd": 1, "range": 160, "radius": 160, "base": 26, "reaction": 1.0 },
        { "use": "cross", "name": "四隻桌腳", "width": 60, "ap": 2, "cd": 0, "base": 24, "reaction": 1.1 } ] } },
    "drawer": { "name": "擺錯地方的抽屜櫃", "hp": 280, "atk": 28, "df": 9, "spd": 8, "ap": 4, "r": 38, "color": "#c8c0b0",
      "kit": { "keep": 220, "help": "抽屜櫃：抽屜一層一層拉出來，橫跨全場——站在縫隙", "moves": [
        { "use": "lanes", "name": "抽屜一層層拉出來", "width": 50, "gap": 120, "ap": 2, "cd": 0, "base": 24, "reaction": 1.1 } ] } },
    "flatpack": { "name": "還沒組裝的紙箱", "hp": 240, "atk": 26, "df": 6, "spd": 8, "ap": 4, "r": 36, "color": "#c8a070",
      "kit": { "keep": 240, "help": "紙箱：自己組裝出辦公椅；螺絲撒得到處都是（落點）", "moves": [
        { "use": "call", "kind": "platsChair", "ap": 2, "max": 2, "line": "（紙箱裡的零件自己組成了一張椅子）" },
        { "use": "rain", "name": "螺絲雨", "pattern": "around", "n": 5, "radius": 60, "spread": 260, "stagger": 0.08, "ap": 2, "cd": 0, "base": 18, "reaction": 0.9 } ] } },
    "bathtub": { "name": "擺錯地方的浴缸", "hp": 330, "atk": 28, "df": 9, "spd": 8, "ap": 4, "r": 44, "color": "#e8f0f4",
      "kit": { "keep": 200, "help": "浴缸：潑出來的積水會一直留著、越來越大；排水孔的漩渦把你吸過去", "moves": [
        { "use": "cloud", "name": "積水", "radius": 75, "grow": 25, "maxRadius": 140, "life": 4, "max": 3, "ap": 2, "cd": 0, "base": 20 },
        { "use": "pull", "name": "排水孔的漩渦", "dist": 150, "radius": 150, "ap": 2, "cd": 1, "range": 500, "base": 24, "reaction": 1.0 } ] } }
  },
  "// rooms": "地圖上的一組家具（戰鬥的變體）",
  "rooms": {
    "living":  { "name": "客廳組", "list": [["sofa", 640, 200], ["lamp", 960, 160]] },
    "bedroom": { "name": "臥室組", "list": [["bed", 520, 200], ["wardrobe", 820, 180]] },
    "study":   { "name": "書房組", "list": [["bookshelf", 640, 170], ["lamp", 380, 200], ["chair", 900, 220]] },
    "dining":  { "name": "餐桌組", "list": [["table", 640, 190], ["chair", 440, 230], ["chair", 840, 230]] },
    "kitchen": { "name": "廚房組", "list": [["drawer", 640, 170], ["chair", 900, 220]] },
    "bath":    { "name": "浴室組", "list": [["bathtub", 640, 190]] },
    "storage": { "name": "倉儲組", "list": [["flatpack", 640, 180], ["chair", 420, 220], ["chair", 860, 220]] },
    "chairs":  { "name": "一群辦公椅", "list": [["chair", 360, 200], ["chair", 560, 160], ["chair", 760, 160], ["chair", 960, 200]] }
  }
});
