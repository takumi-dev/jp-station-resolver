import { resolveStation } from 'jp-station-resolver';

const commute = { name: '府中駅', line: '京王線' };
const result = resolveStation(commute.name, { line: commute.line });
const stationId = result.station?.id ?? null;
const choices = result.candidates.map(s => s.prefecture + ' ' + s.name);
console.log(stationId ? result.station?.prefecture : choices.join(' / ') || '該当なし');

// Aliases are keyed by the ID from the current snapshot.
import { stations } from 'jp-station-resolver';
const mitaka = stations().find(s => s.name === '三鷹' && s.prefecture === '東京都');
if (mitaka) {
  const aliases = { [mitaka.id]: ['集合場所'] };
  console.log(resolveStation('集合場所', { aliases, prefecture: '東京都' }));
}
