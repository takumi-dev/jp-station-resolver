import { stationData } from '@takumi_dev/jp-station-data';
export interface StationLine {
  operator: string;
  name: string;
}
export interface Station {
  id: string;
  name: string;
  lat: number;
  lng: number;
  lines: readonly StationLine[];
  prefecture: string;
  kana?: string;
  roman?: string;
  prefectureMethod?: 'polygon' | 'nearest';
}
export interface StationFilter {
  prefecture?: string;
  operator?: string;
  line?: string;
  where?: (s: Station) => boolean;
}
let cached: readonly Station[] | undefined;
type Row = [
  string,
  string,
  number,
  number,
  [string, string][],
  string,
  string,
  string,
  number,
];
export function stations(): readonly Station[] {
  return (cached ??= (JSON.parse(stationData) as Row[]).map(
    ([id, name, lat, lng, pairs, prefecture, kana, roman, inside]) => ({
      id,
      name,
      lat,
      lng,
      lines: pairs.map(([operator, name]) => ({ operator, name })),
      prefecture,
      kana: kana || undefined,
      roman: roman || undefined,
      prefectureMethod: inside ? 'polygon' : 'nearest',
    }),
  ));
}
export function matchesLine(l: StationLine, f: StationFilter) {
  return (
    (!f.operator ||
      f.operator === l.operator ||
      (f.operator.toUpperCase() === 'JR' && l.operator.endsWith('旅客鉄道'))) &&
    (!f.line || f.line === l.name)
  );
}
export function includesStation(s: Station, f: StationFilter) {
  return (
    (!f.prefecture || s.prefecture === f.prefecture) &&
    (!(f.line || f.operator) || s.lines.some((l) => matchesLine(l, f))) &&
    (!f.where || f.where(s))
  );
}
