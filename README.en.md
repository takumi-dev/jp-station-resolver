# jp-station-resolver

Use prefecture or line information to match a station name to an ID and coordinates. Keep ambiguous matches for review. Works offline in TypeScript without an API key.

[日本語](README.md) · [Demo](docs/index.html) · [Example](example/main.ts) · [Data](NOTICE.md)

## What you can build

- **Map a station by name.** Use the line or prefecture in a listing to identify the right station and place a pin at its coordinates.
- **Clean up CSV imports.** Assign IDs to unique matches and set aside ambiguous or unmatched rows for review.
- **Use location to narrow a search.** Order namesakes by distance from the user or restrict them to a radius.

## Example · Identify which Fuchu station a commuter means

Search for 府中駅, then add 京王線 to narrow four matches to the one in Tokyo.

Use prefecture and line to distinguish stations with the same name. Select **スマホ幅の要約を見る** for a narrow preview of up to three results. Switch back for all fields.

<img src="docs/views/compact.svg" width="360" alt="同名駅の候補 · jp-station-resolver">

## Quick start

Open [the demo](docs/index.html) in a browser to try it offline. npm installs `@takumi_dev/jp-station-data` automatically with this package.

```sh
npm install jp-station-resolver
```

Until npm publication, install the exact GitHub release archives together:

```sh
npm install https://github.com/takumi-dev/jp-station-data/releases/download/v0.2.0/takumi_dev-jp-station-data-0.2.0.tgz https://github.com/takumi-dev/jp-station-resolver/releases/download/v0.1.0/jp-station-resolver-0.1.0.tgz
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

## Result structure

`resolveStation()` returns one `Resolution`. Check `status` to decide whether to save a station or ask the user to choose.

| `status` | `station` | `candidates` |
| --- | --- | --- |
| `resolved` | The selected `Station` | An array containing that one station |
| `ambiguous` | `null` | A `Station[]` with at least two entries |
| `unmatched` | `null` | `[]` |

Each `Station` has string fields `id`, `name` and `prefecture`, numeric latitude `lat` and longitude `lng` in degrees, and a `lines` array of `{ operator: string, name: string }` pairs. Missing `kana` and `roman` readings are `undefined`. The optional `prefectureMethod` is `'polygon'` for containment or `'nearest'` for a nearest-boundary estimate.

Here is `result` from the example. Omitting the Keio Line filter leaves four candidates and changes the status to `ambiguous`.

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

## Disambiguate names by prefecture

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

For the full station list, import `stations()` from `@takumi_dev/jp-station-data`. See the [jp-station-data usage example](https://github.com/takumi-dev/jp-station-data/blob/main/README.en.md#usage).

9,043 grouped stations. Kana available for 7,381 and Latin spelling for 9,013. Prefectures are approximate, including five nearest-boundary assignments. Treat shared station records as read-only.

Matching is deterministic, including width, script and common operator variants. Misspellings and informal service names are not generally inferred. Review candidates before joining records.

広島駅 is itself a tram stop name. For JR Hiroshima, use `resolveStation("広島駅", { operator: "JR" })` to disambiguate.

## Development

```sh
npm ci
npm test
npm run demo
```

Use Node 22.14+ or 24. See [contributing](CONTRIBUTING.md) and [data credits](NOTICE.md). Code is MIT.

## Browser integration (CDN)

[Browser form example](https://takumi-dev.github.io/jp-station-resolver/embed.html): Resolve a station name, letting the user confirm ambiguous matches. The fixed-version CDN ES module requires no npm install, API key or bundler. For local development, serve docs over HTTP and open embed.html?local=1.

```html
<script type="module">
  import { resolveStation } from "https://cdn.jsdelivr.net/gh/takumi-dev/jp-station-resolver@v0.1.0/docs/browser.mjs";
  // See docs/embed.html for the complete form integration.
</script>
```
