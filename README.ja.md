# jp-station-resolver

[English](README.md) · [Demo](docs/index.html) · [Example](example/main.ts) · [Data](NOTICE.md)

駅名の名寄せのための TypeScript ライブラリです。オフライン対応、実行時の外部依存・APIキー不要です。

## 使い方

docs/index.html をブラウザで開くとそのまま試せます。ソースから使う場合は、このリポジトリで npm ci と npm pack を実行し、アプリ側で生成物をインストールしてください。

```sh
npm install /path/to/jp-station-resolver-0.1.0.tgz
```

```ts
import { resolveStation } from 'jp-station-resolver';

console.log(resolveStation('京王線 府中駅'));
```

## 設定

同名駅は candidates に残し、1件に絞れたときだけ station を返します。prefecture、operator、line で絞り込み、near で距離順に並べ替え、radiusMeters で範囲を指定できます。aliases は駅IDごとの別名配列です。

## データと精度

全国9,043駅。かな7,381駅、英字9,013駅を収録。都道府県は簡略境界からの推定で、5駅は最寄りの境界から割り当てています。共有データは読み取り専用として扱ってください。

誤字や通称を網羅しません。曖昧な候補は確認してから結合してください。

## 開発

```sh
npm ci
npm test
npm run demo
```

Node 22.14以降または24を推奨します。[開発手順](CONTRIBUTING.md)と[出典](NOTICE.md)もご覧ください。コードはMITライセンスです。
