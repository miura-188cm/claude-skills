# ケースの書き方

1 ケース 1 ファイル (`cases/NN-名前.js`)。全体を `(() => { ... })();` で包む。
最小の見本は `assets/example-rough/cases/01.js`。

## 骨組み

```js
(() => {
  const MOCK = window.MOCK;
  const { esc, enter, hint, mount, frames } = MOCK.util;   // プロダクトのキットが icon などを足していればそれも
  const K = MOCK.kit;
  const $ = (id) => document.getElementById(id);

  const END = 5;                                            // 内部の状態の数
  const PEOPLE = { tanaka: { name: '田中', role: 'PM' }, yamada: { name: '山田', role: '開発メンバー', tone: 'dev' } };
  const STEPS = [                                           // ヘッダーに出るステップ
    { at: 1, label: '頼む', who: 'tanaka', think: '…' },   // at = このステップが始まる内部の状態
    { at: 3, label: '直った HTML', who: 'tanaka', think: '…' },
  ];

  mount('x1', `…画面の HTML…`, 'w');                        // #wrap に足す。3 つ目はキットの kit.md に書いてある画面全体のクラス (ラフは 'w')
  const setFrame = frames('artifact');                      // embeds/artifact.html を iframe に流し込む関数

  const paint = (n) => { /* 状態 n の画面を、動きなしで作る */ return 'x1send'; };
  const play = async (n, t, F) => { /* 状態 n に入るときの動き */ };

  const C = MOCK.defineCase({ n: 1, title: 'ケース名', root: 'x1', end: END, steps: STEPS, people: PEOPLE, paint, play });

  $('x1').addEventListener('click', (e) => {
    if (e.target.closest('#x1send')) C.on(1);               // 状態 1 のときだけ 2 へ進む
  });
})();
```

## 状態とステップ

- 内部の状態は 1 から `END` までの整数。「入力した」「AI が変更案を出した」「適用された」のように、
  画面が落ち着く点を 1 つの状態にする
- ヘッダーのステップは、そのうち見せたい状態だけ。`at` が状態番号。`at` の間にある状態は、
  同じステップの続きとして扱われる (◀ ▶ はステップ単位、画面のクリックは状態単位で進む)
- `who` が前のステップと変わると、画面が一度フェードして人物が替わる

## paint(n, person)

状態 `n` の画面を **動きなしで完成形に** する。ステップを直接クリックしたとき・◀ で戻ったときにも呼ばれるので、
`n` だけから全要素の表示・文言・iframe のバージョンを決める (前の状態に依存しない)。
戻り値が「次に押す要素」(id か要素、無ければ `null`)。その要素に吹き出しが出る。
押す要素が無い状態 (成果物を触って確かめる、など) は `null` を返すと、動きが止まってから ▶ に「次へ」が出る。

## play(n, t, F)

状態 `n` に **前から進んできたとき** の動き。`paint(n)` のあとに呼ばれるので、
動かしたい要素を一度隠してから順に出す。途中で別の状態へ移ると `F.wait` が例外を投げて止まる (握りつぶされる)。

- `F.wait(ms, t)` — 待つ。必ず `t` を渡す
- `F.setEd(el, html, placeholder, caret)` — 入力欄の中身 (空なら placeholder)
- `F.type(el, text, t)` — 1 文字ずつ入力する
- `F.stream(el, [段落, …], t, scroll?)` — 返答を流して出す
- `enter(el)` — 要素を登場させる / `hint(target)` — 吹き出しの位置を動きの途中で変える (`hint(null)` で消す)
- 動きの最初に `hint(null)`、押せるようになった時点で `hint('id')` とすると、動いている間は吹き出しが出ない
- 更新された場所は `el.classList.add('flash')` で点滅させる (`paint` で `remove` しておく)
- 1 回の待ちは 2.5 秒未満にする (それ以上止まると「次へ」が先に出る)

## C (defineCase の戻り値)

`C.on(from, to = from + 1)` — いまが状態 `from` なら `to` へ / `C.step()` — いまの状態 /
`C.go(n, animate)` / `C.F` — `play` の外 (paint など) で `setEd` を使うとき。
`settle(n)` を `defineCase` に渡すと、動きなしで状態に入ったあとに呼ばれる (スクロール位置を合わせる用)。

## iframe の中の HTML

`embeds/名前.html` に完全な HTML 文書を置く (`<head>` 必須。CSP の meta がそこに差し込まれる)。
`__V__` がバージョン番号に置き換わるので、中のスクリプトで `const V = __V__;` として出し分ける。
`frames('名前')` が返す関数に `(iframe 要素, バージョン)` を渡す。同じバージョンなら読み直さない。
iframe は `sandbox="allow-scripts"` にする。

## 落とし穴

- id とクラスは、ケースごとのプレフィックスを付ける (`c3send`)。キットのクラス名と同じ短い名前
  (`.dv` `.mi` `.nav` など) を自分で定義すると、キットの要素に当たって崩れる
- JS の中に `</script>` という文字列を書かない (ビルドが止める)
- 縮小表示なので、スクロール量を計算するときは `$('wrap').getBoundingClientRect().width / 1440` で割る
- iframe の中をクリックすると矢印キーが効かなくなる。直せないので、◀ ▶ で進めてもらう
- メニューを開くだけ (状態は進まない) の操作は、クリックの処理の中で `hint()` を付け替える
  (メニューの開閉は状態にしない)
- 人物の `tone`: 省略 = 緑 / `'dev'` = 紫 / `'out'` = 灰色 (権限のない人など)
