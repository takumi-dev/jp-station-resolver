# jp-station-resolver

Use prefecture or line information to match a station name to an ID and coordinates. Keep ambiguous matches for review. Works offline in TypeScript without an API key.

[日本語](README.ja.md) · [Demo](docs/index.html) · [Example](example/main.ts) · [Data](NOTICE.md)

## Example · Identify which Fuchu station a commuter means

Search for 府中駅, then add 京王線 to narrow four matches to the one in Tokyo.

Use prefecture and line to distinguish stations with the same name. Select **スマホ幅の要約を見る** for a narrow preview of up to three results. Switch back for all fields.

<img src="docs/views/compact.svg" width="360" alt="同名駅の候補 · jp-station-resolver">

## Quick start

The standalone HTML demo works offline. A standalone preview archive includes the data. For a regular local build, pass both tarballs as shown below. After publication npm resolves `@takumi_dev/jp-station-data` automatically.

```sh
npm install /path/to/jp-station-resolver-0.1.0.tgz /path/to/takumi_dev-jp-station-data-0.1.0.tgz
```

Use the line from the commute form to disambiguate the station. Save the ID only when there is a unique match.

```ts
import { resolveStation } from 'jp-station-resolver';

const commute = { name: '府中駅', line: '京王線' };
const result = resolveStation(commute.name, { line: commute.line });
const stationId = result.station?.id ?? null;
const choices = result.candidates.map(s => s.prefecture + ' ' + s.name);
console.log(stationId ? result.station?.prefecture : choices.join(' / ') || '該当なし'); // => 東京都
```

## Disambiguate names by prefecture

`stations()` returns the bundled stations. Each has an `id`, `name`, `lat`, `lng` and `lines`. `kana` and `roman` are optional. `prefectureMethod` distinguishes polygon containment (`polygon`) from nearest-area assignment (`nearest`).

Use `includesStation(station, filter)` for a station and `matchesLine(line, filter)` for a single line. When both `operator` and `line` are specified, the same line must match both.

`normalizeName` normalizes full-width alphanumerics, lowercases Latin letters and converts katakana to hiragana. Omitting the prefecture makes `status` ambiguous and `station` null. Offer the `candidates` for selection.

Save the following block as `example.mts` in your app and run `node example.mts` with Node.js 22.18 or later. The last comment shows the expected output.

```ts
import { resolveStation } from 'jp-station-resolver';

const result = resolveStation('府中駅', { prefecture: '東京都' });
console.log(result.status, result.station?.name); // => resolved 府中
```

## Options

`resolveStation(text, options)` returns `resolved`, `ambiguous` or `unmatched`. Only a single candidate populates `station`. Supply `prefecture`, `operator`, `line`, `where`, `aliases: { [stationId]: ["alias"] }` or your own `source`. `near` orders the candidates and `radiusMeters` narrows them.

## Scope and accuracy

9,043 grouped stations. Kana available for 7,381 and Latin spelling for 9,013. Prefectures are approximate, including five nearest-boundary assignments. Treat shared station records as read-only.

Matching is deterministic, including width, script and common operator variants. Misspellings and informal service names are not generally inferred. Review candidates before joining records.

広島駅 is itself a tram stop name. For JR Hiroshima, use `resolveStation("広島駅", { operator: "JR" })` to disambiguate.

## Development

Before the initial release, run `npm pack` in the data repository and seed the npm cache with `npm cache add /path/to/takumi_dev-jp-station-data-0.1.0.tgz` before running the following commands.

```sh
npm ci
npm test
npm run demo
```

Use Node 22.14+ or 24. See [contributing](CONTRIBUTING.md) and [data credits](NOTICE.md). Code is MIT.
