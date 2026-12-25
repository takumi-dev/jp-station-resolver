# jp-station-resolver

[日本語](README.ja.md) · [Demo](docs/index.html) · [Example](example/main.ts) · [Data](NOTICE.md)

Resolve Japanese station names and disambiguate candidates. TypeScript, offline, no runtime dependencies or API keys.

## Quick start

Open docs/index.html directly in a browser. For a local install, run npm ci and npm pack in the repository, then install the archive from your application.

```sh
npm install /path/to/jp-station-resolver-0.1.0.tgz
```

```ts
import { resolveStation } from 'jp-station-resolver';

console.log(resolveStation('京王線 府中駅'));
```

## Options

`resolveStation(text, options)` returns `resolved`, `ambiguous` or `unmatched`. Only a single candidate populates `station`. Supply `prefecture`, `operator`, `line`, `where`, `aliases: { [stationId]: ["alias"] }` or your own `source`. `near` orders the candidates and `radiusMeters` narrows them.

## Scope and accuracy

9,043 grouped stations. Kana available for 7,381 and Latin spelling for 9,013. Prefectures are approximate, including five nearest-boundary assignments. Treat shared station records as read-only.

Matching is deterministic, including width, script and common operator variants. Misspellings and informal service names are not generally inferred. Review candidates before joining records.

## Development

```sh
npm ci
npm test
npm run demo
```

Use Node 22.14+ or 24. See [contributing](CONTRIBUTING.md) and [data credits](NOTICE.md). Code is MIT.
