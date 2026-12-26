/* build */ (window.RPG = window.RPG || {}).files = Object.assign(window.RPG.files || {}, { "js/data/chess.js": "20261226192450" });
// #CB00064 黑白迷城（使用者 12/25，B 級）：棋子的數值、招式、戰鬥房間。程式在 js/chess.js
//   一整個 JSON：只改引號裡的字、數字；「// 開頭的 key」是說明
RPG.Data.add("chess", {
  "// board": "棋盤：8×8，每格 sq 像素，左上角在 (x0, y0)；戰鬥場地 1280×720",
  "board": { "n": 8, "sq": 82, "x0": 312, "y0": 18 },
  "// pieces": "棋子：hp、atk、ap（移動 1 點、攻擊 2 點）；attack＝攻擊（base 基礎傷害、reaction 預告秒數）；trail＝滑行留下的軌跡（城堡、主教、皇后）",
  "pieces": {
    "pawn":   { "name": "士兵", "glyph": "♟", "hp": 70,  "atk": 18, "df": 4, "spd": 10, "ap": 3, "r": 28,
                "attack": { "name": "斜前方刺擊", "style": "fixed", "base": 15, "reaction": 0.9 } },
    "rook":   { "name": "城堡", "glyph": "♜", "hp": 300, "atk": 20, "df": 9, "spd": 9,  "ap": 3, "r": 32,
                "attack": { "name": "城牆砲", "style": "beam", "base": 20, "reaction": 1.0 },
                "trail":  { "name": "碾過的石磚", "base": 12, "reaction": 0.8 } },
    "bishop": { "name": "主教", "glyph": "♝", "hp": 260, "atk": 20, "df": 6, "spd": 11, "ap": 3, "r": 30,
                "attack": { "name": "斜線聖光", "style": "beam", "base": 19, "reaction": 1.0 },
                "trail":  { "name": "聖光的殘影", "base": 11, "reaction": 0.8 } },
    "knight": { "name": "騎士", "glyph": "♞", "hp": 280, "atk": 20, "df": 7, "spd": 12, "ap": 3, "r": 30,
                "attack": { "name": "躍馬踐踏", "style": "fixed", "base": 19, "reaction": 0.9 } },
    "queen":  { "name": "皇后", "glyph": "♛", "hp": 420, "atk": 22, "df": 7, "spd": 12, "ap": 4, "r": 32,
                "attack": { "name": "皇后的裁決", "style": "beam", "base": 22, "reaction": 1.0 },
                "trail":  { "name": "裙襬掃過的地面", "base": 13, "reaction": 0.8 } },
    "king":   { "name": "國王", "glyph": "♚", "hp": 720, "atk": 22, "df": 9, "spd": 9,  "ap": 4, "r": 34,
                "attack": { "name": "王的威壓", "style": "fixed", "base": 22, "reaction": 0.9 },
                "summon": { "every": 3, "max": 3, "line": "士兵們，守住王座！" },
                "phase2": { "line": "王車易位——城堡，過來！", "rook": true } }
  },
  "colors": {
    "w": { "name": "白", "fill": "#f4f2ea", "edge": "#2a2a2a", "ink": "#1a1a1a" },
    "b": { "name": "黑", "fill": "#24242a", "edge": "#e8e8e8", "ink": "#f4f4f4" }
  },
  "// rooms": "戰鬥（地圖上的棋子＝變體 kind：w/b ＋ 棋子）；pieces＝[棋子, 欄 0～7, 列 0～7]（上面是敵人，玩家從最下面中間開始）",
  "rooms": {
    "pawn":   { "name": "士兵的方陣", "xp": 220, "gold": [44, 66], "pieces": [["pawn", 2, 1], ["pawn", 4, 1], ["pawn", 6, 1]] },
    "rook":   { "name": "城堡", "xp": 320, "gold": [60, 90], "pieces": [["rook", 0, 0], ["pawn", 3, 1], ["pawn", 5, 1]] },
    "bishop": { "name": "主教", "xp": 320, "gold": [60, 90], "pieces": [["bishop", 2, 0], ["pawn", 4, 1], ["pawn", 6, 1]] },
    "knight": { "name": "騎士", "xp": 320, "gold": [60, 90], "pieces": [["knight", 6, 0], ["pawn", 2, 1], ["pawn", 4, 1]] },
    "queen":  { "name": "皇后", "xp": 520, "gold": [90, 130], "boss": true, "pieces": [["queen", 3, 0], ["pawn", 2, 1], ["pawn", 5, 1]] },
    "king":   { "name": "國王", "xp": 900, "gold": [130, 180], "boss": true, "pieces": [["king", 4, 0], ["rook", 7, 0], ["knight", 1, 0], ["pawn", 3, 1], ["pawn", 5, 1]] }
  },
  "help": "<b>8×8 的棋盤</b>：敵我都只能停在格子上（你照原本的移動距離，停在最近的格子）。<br><b>棋子照西洋棋的規則移動和攻擊</b>，攻擊前都會用紅框預告：士兵刺斜前方兩格、騎士踩所有「日」字的格子、國王踩身邊一圈（定點）；城堡、主教、皇后沿著直線或斜線開砲（遠距離），滑過去時還會在路上留下軌跡。<br>士兵走到最下面一列會<b>升變</b>成皇后——先清掉士兵。"
});
