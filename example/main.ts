import { resolveStation } from 'jp-station-resolver';

const commute = { name: '府中駅', line: '京王線' };
const result = resolveStation(commute.name, { line: commute.line });
const stationId = result.station?.id ?? null;
const choices = result.candidates.map(s => s.prefecture + ' ' + s.name);
console.log(stationId ? result.station?.prefecture : choices.join(' / ') || '該当なし');

// 検索結果の駅IDに別名を登録する。
const kunitachi = resolveStation('国立', { prefecture: '東京都' }).station;
if (kunitachi) {
  const aliases = { [kunitachi.id]: ['集合場所'] };
  console.log(resolveStation('集合場所', { aliases, prefecture: '東京都' }));
}
