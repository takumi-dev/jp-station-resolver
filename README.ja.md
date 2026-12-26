# jp-station-resolver

入力された駅名を都道府県や路線と照合して、駅のIDや座標を取得します。同じ名前の駅が複数ある場合は、候補を残して確認できます。TypeScriptで利用でき、オフラインで動作します。APIキーは不要です。

[English](README.md) · [デモ](docs/index.html) · [サンプル](example/main.ts) · [出典](NOTICE.md)

## 使用例　通勤経路の「府中駅」を路線名で特定する

「府中駅」には東京、京都、広島、徳島の4つの候補があります。路線名に「京王線」を加えると、東京の府中駅に絞り込めます。「結果のJSONをコピー」を押すと、表示中の結果をコピーできます。

駅名が同じときは都道府県と路線で候補を区別します。「スマホ幅の要約を見る」で、表示中の結果を最大3件まで確認できます。全項目を見るには通常表示に戻してください。

<img src="docs/views/compact.svg" width="360" alt="同名駅の候補 · jp-station-resolver">

## 使い方

[docs/index.html](docs/index.html) は単体で動きます。共通データ同梱のローカル検証版を使う場合は、本体の tgz だけで導入できます。通常版の配布ファイルを使う場合は次の2つを指定します。npm公開後は本体を指定すると共通データ `@takumi_dev/jp-station-data` も自動で入ります。

```sh
npm install /path/to/jp-station-resolver-0.1.0.tgz /path/to/takumi_dev-jp-station-data-0.1.0.tgz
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

## 同名の駅を都道府県で絞る

`stations()` は共通の駅一覧を返します。各駅には `id`、`name`、緯度・経度（`lat`、`lng`）、路線一覧（`lines`）があります。`kana` と `roman` は未収録の駅もあります。`prefectureMethod` は都道府県を区域内の位置から判定した場合が `polygon`、最寄りの区域から推定した場合が `nearest` です。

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

全国9,043駅。かな7,381駅、英字9,013駅を収録。都道府県は簡略境界からの推定で、5駅は最寄りの境界から割り当てています。共有データは読み取り専用として扱ってください。

誤字や通称を網羅しません。曖昧な候補は確認してから結合してください。

「広島駅」は広島電鉄の正式な駅名でもあります。JRの広島を指す入力なら `resolveStation("広島駅", { operator: "JR" })` と指定します。

## 開発

初回公開前にソースからビルドする場合は、共通データのリポジトリで `npm pack` を実行し、生成したファイルを `npm cache add /path/to/takumi_dev-jp-station-data-0.1.0.tgz` で登録してから実行します。

```sh
npm ci
npm test
npm run demo
```

Node 22.14以降または24を推奨します。[開発手順](CONTRIBUTING.md)と[出典](NOTICE.md)もご覧ください。コードはMITライセンスです。
