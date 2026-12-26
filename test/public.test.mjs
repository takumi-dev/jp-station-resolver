import assert from 'node:assert/strict';
import test from 'node:test';
import * as a from '../dist/index.js';
test('ambiguity', () => {
  assert.equal(a.resolveStation('府中駅').candidates.length, 4);
  assert.equal(a.resolveStation('府中').station, null);
  assert.equal(
    a.resolveStation('府中', { prefecture: '徳島県' }).station.kana,
    'こう',
  );
  assert.equal(a.resolveStation('京王線 府中駅').station.prefecture, '東京都');
});
test('aliases and ranges', () => {
  const tokyo = a.resolveStation('ＪＲ中央線「三鷹」駅').station;
  assert.equal(tokyo.name, '三鷹');
  assert.equal(
    a.resolveStation('みたか市内', { aliases: { [tokyo.id]: ['みたか市内'] } })
      .station.id,
    tokyo.id,
  );
  assert.equal(
    a.resolveStation('府中', { near: tokyo, radiusMeters: 15000 }).status,
    'resolved',
  );
  assert.equal(a.resolveStation('府中', { near: tokyo }).status, 'ambiguous');
});
test('unknown and mismatched filters', () => {
  assert.equal(a.resolveStation('存在しない駅').status, 'unmatched');
  assert.equal(
    a.resolveStation('吉祥寺', { operator: '京王電鉄', line: '中央線' })
      .station,
    null,
  );
  assert.throws(() => a.resolveStation('東京', { radiusMeters: 3 }));
});

test('qualified suffix', () => {
  assert.equal(
    a.resolveStation('府中駅（広島県）').station.prefecture,
    '広島県',
  );
  assert.equal(a.resolveStation('JR中央線 三鷹駅').station.name, '三鷹');
});

test('shared aliases stay ambiguous until a prefecture is provided', () => {
  const source = a.stations().filter(s=>s.name==='府中');
  const aliases = Object.fromEntries(source.map(s=>[s.id,['まちの玄関','まちのげんかん']]));
  const options = {source,aliases};
  const all = a.resolveStation('ﾏﾁﾉｹﾞﾝｶﾝ駅',options);
  assert.equal(all.status,'ambiguous');
  assert.equal(all.candidates.length,4);
  const tokyo = a.resolveStation('まちの玄関駅',{...options,prefecture:'東京都'});
  assert.equal(tokyo.station.name,'府中');
  assert.equal(tokyo.station.prefecture,'東京都');
  assert.equal(a.resolveStation('まちの玄関',{source}).status,'unmatched');
});
test('custom station IDs do not inherit dictionary entries from Object', () => {
  const s = {...a.stations()[0],id:'constructor'};
  assert.equal(a.resolveStation(s.name,{source:[s]}).station.id,s.id);
});
test('a single candidate outside the radius stays unmatched', () => {
  const near = a.resolveStation('三鷹').station;
  assert.equal(a.resolveStation('三鷹駅',{near,radiusMeters:0}).station.id,near.id);
  assert.equal(a.resolveStation('吉祥寺駅',{near,radiusMeters:0}).status,'unmatched');
});

test('an explicit operator can disambiguate an official eki suffix', () => {
  assert.equal(a.resolveStation('広島駅').station.name,'広島駅');
  assert.equal(a.resolveStation('広島駅',{operator:'JR'}).station.name,'広島');
});
