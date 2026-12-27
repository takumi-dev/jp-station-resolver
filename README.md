# jp-station-resolver

入力された駅名を都道府県や路線と照合して、駅のIDや座標を取得します。同じ名前の駅が複数ある場合は、候補を残して確認できます。TypeScriptで利用でき、オフラインで動作します。APIキーは不要です。

[English](README.en.md) · [デモ](docs/index.html) · [サンプル](example/main.ts) · [出典](NOTICE.md)

## こんな使い方ができます

- **駅名から地図にピンを置く**　物件や店舗の案内にある駅名を路線名や都道府県で絞り、特定した駅の座標を地図に使えます。
- **CSVの駅名を整理する**　駅が1件に決まった行だけにIDを付け、複数候補や該当なしの行を確認用に残せます。
- **現在地の近くから候補を探す**　同名の駅が複数あるとき、現在地との距離で並べたり、指定した範囲に絞ったりできます。

## 使用例　通勤経路の「府中駅」を路線名で特定する

「府中駅」には東京、京都、広島、徳島の4つの候補があります。路線名に「京王線」を加えると、東京の府中駅に絞り込めます。「結果のJSONをコピー」を押すと、表示中の結果をコピーできます。

駅名が同じときは都道府県と路線で候補を区別します。「スマホ幅の要約を見る」で、表示中の結果を最大3件まで確認できます。全項目を見るには通常表示に戻してください。

<img src="docs/views/compact.svg" width="360" alt="同名駅の候補 · jp-station-resolver">

## 使い方

[docs/index.html](docs/index.html) はブラウザで開くだけで試せます。アプリに導入すると、共通データ `@takumi_dev/jp-station-data` も自動でインストールされます。

```sh
npm install jp-station-resolver
```

npm未公開の間は[GitHub Releases](https://github.com/takumi-dev/jp-station-resolver/releases/tag/v0.1.0)の配布物を使用できます。共通データv0.2.0も同じコマンドで指定します。

```sh
npm install https://github.com/takumi-dev/jp-station-data/releases/download/v0.2.0/takumi_dev-jp-station-data-0.2.0.tgz https://github.com/takumi-dev/jp-station-resolver/releases/download/v0.1.0/jp-station-resolver-0.1.0.tgz
```

通勤経路を登録する際、駅名が重複していれば路線名を加えます。1件に絞れたときだけ駅IDを保存し、それ以外は候補を確認します。

```ts
import { resolveStation } from 'jp-station-resolver';

const commute = { name: '府中駅', line: '京王線' };
const result = resolveStation(commute.name, { line: commute.line });
const stationId = result.station?.id ?? null;
const choices = result.candidates.map(s => s.prefecture + ' ' + s.name);
console.log(stationId ? result.station?.prefecture : choices.join(' / ') || '該当なし'); // => 東京都
```

## 結果のデータ構造

`resolveStation()` は `Resolution` を1件返します。`status` を見て、駅を保存するか、利用者に選び直してもらうかを決めます。

| `status` | `station` | `candidates` |
| --- | --- | --- |
| `resolved` | 確定した `Station` | 同じ駅を含む1件の配列 |
| `ambiguous` | `null` | 2件以上の `Station[]` |
| `unmatched` | `null` | `[]` |

駅1件は `Station` です。`id`（駅ID）、`name`（駅名）、`prefecture`（推定都道府県）は文字列、`lat`（緯度）と `lng`（経度）は度単位の数値です。`lines` は `{ operator: string, name: string }` の配列で、各要素に事業者名と路線名が入ります。`kana` と `roman` は未収録なら `undefined` です。`prefectureMethod` は区域内判定なら `'polygon'`、最も近い境界からの推定なら `'nearest'` です。

上の例の `result` です。京王線の指定を外すと、府中駅は4件あり `ambiguous` になります。

```json
{
  "status": "resolved",
  "station": {
    "id": "g:N02:003821:府中",
    "name": "府中",
    "lat": 35.67219,
    "lng": 139.4801,
    "lines": [{"operator": "京王電鉄", "name": "京王線"}],
    "prefecture": "東京都",
    "kana": "ふちゅう",
    "roman": "Fuchu",
    "prefectureMethod": "polygon"
  },
  "candidates": [
    {
      "id": "g:N02:003821:府中",
      "name": "府中",
      "lat": 35.67219,
      "lng": 139.4801,
      "lines": [{"operator": "京王電鉄", "name": "京王線"}],
      "prefecture": "東京都",
      "kana": "ふちゅう",
      "roman": "Fuchu",
      "prefectureMethod": "polygon"
    }
  ]
}
```

## 同名の駅を都道府県で絞る

`includesStation(駅, 条件)` は駅全体、`matchesLine(路線, 条件)` は1路線を判定します。`operator` と `line` を両方指定すると、同じ路線で両方が一致する駅が対象です。

`normalizeName` は全角英数字を半角に、英字を小文字に、カタカナをひらがなにそろえます。下の例で都道府県を外すと `status` は `ambiguous`、`station` は `null` になります。このときは `candidates` を表示して利用者に選んでもらいます。

次の例をアプリのフォルダに `example.mts` として保存し、Node.js 22.18以降で `node example.mts` を実行すると、末尾のコメントと同じ結果になります。

```ts
import { resolveStation } from 'jp-station-resolver';

const result = resolveStation('府中駅', { prefecture: '東京都' });
console.log(result.status, result.station?.name); // => resolved 府中
```

## 設定

同名駅は candidates に残し、1件に絞れたときだけ station を返します。prefecture、operator、line で絞り込み、near で距離順に並べ替え、radiusMeters で範囲を指定できます。aliases は駅IDごとの別名配列です。

結果は `resolved`（確定）、`ambiguous`（複数候補）、`unmatched`（該当なし）です。`where` で独自条件を、`source` で独自の駅一覧を指定できます。全半角・文字種・一般的な事業者名の表記揺れを補正します。

## データと精度

全国の駅一覧を直接取得するには、[jp-station-data の使い方（`stations()`）](https://github.com/takumi-dev/jp-station-data#使い方)をご覧ください。この関数は `@takumi_dev/jp-station-data` からインポートします。

全国9,043駅。かな7,381駅、英字9,013駅を収録。都道府県は簡略境界からの推定で、5駅は最寄りの境界から割り当てています。共有データは読み取り専用として扱ってください。

誤字や通称を網羅しません。曖昧な候補は確認してから結合してください。

「広島駅」は広島電鉄の正式な駅名でもあります。JRの広島を指す入力なら `resolveStation("広島駅", { operator: "JR" })` と指定します。

## 開発

```sh
npm ci
npm test
npm run demo
```

Node 22.14以降または24を推奨します。[開発手順](CONTRIBUTING.md)と[出典](NOTICE.md)もご覧ください。コードはMITライセンスです。

## ブラウザ組み込み例（CDN）

[名寄せして駅IDを登録](https://takumi-dev.github.io/jp-station-resolver/embed.html) のサンプルは、選択した駅名・駅ID・路線を実際のフォームに反映します。ES Modules対応ブラウザでバージョン固定のCDNから直接読み込めます。npmやバンドラーは不要です。公開前のローカル確認では、docsをHTTPサーバーで配信し、embed.html?local=1 を開きます。

```html
<script type="module">
  import { resolveStation } from "https://cdn.jsdelivr.net/gh/takumi-dev/jp-station-resolver@v0.1.0/docs/browser.mjs";
  // See docs/embed.html for the complete form integration.
</script>
```
