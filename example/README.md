# jp-station-resolver

入力された駅名を都道府県や路線と照合して、駅のIDや座標を取得します。同じ名前の駅が複数ある場合は、候補を残して確認できます。

通勤経路に入力された「府中駅」を京王線で絞り込み、東京都の駅か確認します。

[デモ](../docs/index.html) を保存してブラウザで開くと、インストールせずに操作を確認できます。

空のフォルダに [main.ts](main.ts) をコピーし、Node.js 24で次のコマンドを実行します。`/path/to/` は [日本語ガイド](../README.ja.md) の手順で作ったtgzファイルの保存先に置き換えてください。

```sh
npm init -y
npm pkg set type=module
npm install /path/to/jp-station-resolver-0.1.0.tgz /path/to/takumi_dev-jp-station-data-0.1.0.tgz
node main.ts
```

## English

Use prefecture or line information to match a station name to an ID and coordinates. Keep ambiguous matches for review.

Use the Keio Line on a commuter form to identify which Fuchu Station is in Tokyo.

Copy [main.ts](main.ts) into an empty folder and run the commands above with Node.js 24. Replace `/path/to/` with the directory containing the package built in the [installation guide](../README.md).
