# story-mock

ユーザーストーリーを、実際に押して進められる 1 枚の HTML モックにするプラグインです。
左にケースのタブ、上にステップ、画面の左に人物と吹き出し、次に押す場所を指す吹き出しが付きます。

## 入れ方

```
/plugin marketplace add miura-188cm/claude-skills
/plugin install story-mock@miura-skills
```

## スキル

| スキル | 呼び方 | すること |
|---|---|---|
| mock | `/story-mock:mock` | ストーリーをモックにする。段階 (ラフ・標準・精密) を選べる。指定が無ければ標準 |
| setup | `/story-mock:setup` | プロダクトの見た目を取って保存する。保存した設定の一覧・書き出し (zip)・取り込みもする |

## 最初にすること

1. `/story-mock:setup` でプロダクトを登録する。ローカルで起動できるなら起動の手順を、できなければ URL を伝える
2. `/story-mock:mock` でストーリーを伝える

プロダクトを登録しなくても、ラフ (灰色の枠) なら作れます。

## 設定の置き場

プロダクトの設定はプラグインのデータ置き場 (`~/.claude/plugins/data/story-mock-<マーケット名>/products/`) に入ります。
プラグインをアンインストールすると一緒に消えます。残したい設定は `/story-mock:setup` で zip に書き出してください。

## 必要なもの

- Python 3 (ビルド)
- Node.js と Playwright (通し確認)。初回に `/story-mock:mock` がデータ置き場へ入れる手順を案内します
