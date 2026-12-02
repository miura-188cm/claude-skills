# プロダクトの設定の形

```
<データ置き場>/products/<名前>/
  product.json          {"name", "title", "source": {"url", "repo", "start"}, "capturedAt"}
  rough/    kit.css  kit.js  kit.md
  standard/ kit.css  kit.js  kit.md
  precise/  kit.css  kit.js  kit.md     標準に足す分だけ
  examples/<主題>-mock/                  任意。そのプロダクトで作ったモックのプロジェクトフォルダ
```

名前は英小文字・数字・ハイフン。`products.py init` が作る。

## 共通の決まり

- 画面の大きさは 1440×900 (`#wrap` の大きさ)。画面全体のクラスはこの大きさにする
- 文字は実データを残さない。組織名は `sample-inc`、人名は「田中」「山田」などの一般的な名字、顧客名・案件名は架空のものにする。
  メニュー名・ボタンの文言・見出しなど、プロダクトの画面に固定で出る文字だけを残す
- 画像は小さいもの (ロゴ・アイコン) だけを data URL で埋め込む。写真やスクリーンショットは入れない
- クラス名にはプロダクトの略号のプレフィックスを付けない (ケースが短い名前で書ける方を優先する)。
  ただし `w-` で始まる名前と、shell が使う `hint` `enter` `caret` `streaming` `pulse` `flash` は使わない
- `kit.js` は `(() => { const MOCK = window.MOCK; ... })();` で包み、関数を `MOCK.kit` に足す。
  アイコンを使うなら `MOCK.util.icon(name)` を定義し、`MOCK.util.hydrate(root)` で `<i data-ic="名前">` を SVG に置き換える

## rough/

灰色の枠 (wire キット) に、プロダクトの枠だけを合わせる。

- `kit.js`: `MOCK.kit.product = { org: 'sample-inc', nav: ['メニュー名', …] };`
- `kit.css`: `.w { grid-template-columns: <サイドバーの幅>px 1fr; }` と、`.w-side` `.w-nav.on` `.w-btn.primary` の色を主な色に
- `kit.md`: メニュー名の一覧、サイドバーの幅、主な色 (3〜5 色) を 10 行ほどで

## standard/

`kit.md` が mock スキルの読むただ 1 つのファイル。ここに載っていない画面は、mock スキルがモックを作るときに実物を読んで作り、ここに足す。

`kit.md` に書くこと (5 KB 前後に収める):
1. 画面の土台: 画面全体のクラス名と、サイドバー付きの画面を出す最小の例 (3〜5 行のコード)
2. 関数の表: 名前・引数・出すもの
3. アイコン名の一覧
4. クラスの一覧: 文字・ボタン・タグ・アバター・カード・入力・状態 (`.enter` などの shell のクラスとの組み合わせ方)
5. 実物と違うと分かっている箇所

## precise/

標準に足す画面の本体。`kit.css` は標準の CSS のあとに読まれる。
`kit.md` には、画面ごとに「出す関数かクラス」と「最小の例」を書く。

## examples/

そのプロダクトで作ったモックのプロジェクトフォルダを置いてよい。
次に作るとき、近い画面の書き方をここから写す。設定を書き出すと一緒に zip に入る。
