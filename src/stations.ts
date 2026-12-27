import type { Station, StationLine } from '@takumi_dev/jp-station-data';
export type { Station, StationLine };
export interface StationFilter {
  prefecture?: string;
  operator?: string;
  line?: string;
  where?: (s: Station) => boolean;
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
