# グリッドグリモワール（GridGrimoire）

スマホのブラウザで遊ぶ、4×5盤面のローグライク・カードゲーム。
札を山札に集め、毎ターン盤面に並ぶ札の攻撃力で悪魔を倒す。

公開ページ: https://caprame.com/GridGrimoire/

## ファイル
- `index.html` … 公開するファイル（`build.py` で作る。直接は編集しない）
- `engine.js` … ルールと札のデータ（画面に触らない。Node から require できる）
- `template.html` … 画面・CSS・演出
- `build.py` … `template.html` に `engine.js` と `img/` の絵の一覧を入れて `index.html` を作る
- `img/` … 絵（ファイル名＝札のID。例: `r0.png`。レリックは `relic_<ID>.png`）。絵のない札は色の枠と記号で表示される
- `audio/` … BGM・効果音
- `icon.svg`・`icon-192.png`・`icon-512.png`・`apple-touch-icon.png`・`manifest.webmanifest` … ホーム画面に追加したときのアイコン
- `sim/sim.js` … ボットで自動プレイしてバランスを見る（`node sim/sim.js engine.js 1000`）
- `sim/test_new.js` … 札ごとにエラーが出ないかを確認する（`node sim/test_new.js`）

## 版（v1 / v2）
- 今は `GAME_VERSION = 2`。`ver: 2` の札（ネームド・蒸機工房など）もカード選択に出る。1 に戻すと v1 の札だけになる
- v2 の札は、カードリストのシートの「版」列が v2 の行
- ネームド（将）は禁忌と同じ出やすさで、山札に1枚あるあいだはほかのネームドが選択肢に出ない
- 蒸気釜は `st.pots` に入り、ターンをまたいで同じマスに残る

## 保存
- 設定（利き手・BGM・効果音）はブラウザの localStorage に保存する。キーは `caprame-gridgrimoire-` で始まる
- ランの途中経過は保存しない（ページを閉じると最初から）

## 更新の手順
1. 絵を `img/` に入れる（dot_tool の output から、札のIDの名前で）
2. `python build.py`
3. `index.html` をブラウザで開いて確認
