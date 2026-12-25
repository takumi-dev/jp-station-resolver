import { dictionary, validEntries, type DictionaryOptions } from './search.js';
import { type StationFilter, type Station } from './stations.js';
import { checkPoint, meters, scale, type Point, positive } from './geo.js';
export interface ResolveOptions extends DictionaryOptions, StationFilter {
  near?: Point;
  radiusMeters?: number;
}
export interface Resolution {
  status: 'resolved' | 'ambiguous' | 'unmatched';
  station: Station | null;
  candidates: Station[];
}
export function resolveStation(
  input: string,
  options: ResolveOptions = {},
): Resolution {
  const d = dictionary(options);
  const q = input.normalize('NFKC').trim();
  let candidates = validEntries(q, d, options);
  if (!candidates.length)
    candidates = validEntries(
      q.replace(/駅(?=\s*(?:$|\())/u, '').replace(/\s+station$/i, ''),
      d,
      options,
    );
  const { near, radiusMeters } = options;
  if (radiusMeters !== undefined) {
    positive(radiusMeters, true);
    if (!near) throw new TypeError('radiusMeters requires near');
  }
  if (near) {
    checkPoint(near);
    const distance = (s: Station) =>
      meters *
      Math.hypot((s.lng - near.lng) * scale(near.lat), s.lat - near.lat);
    candidates = candidates
      .filter((s) => distance(s) <= (radiusMeters ?? Infinity))
      .sort((a, b) => distance(a) - distance(b));
  }
  return {
    status:
      candidates.length === 1
        ? 'resolved'
        : candidates.length
          ? 'ambiguous'
          : 'unmatched',
    station: candidates.length === 1 ? candidates[0] : null,
    candidates,
  };
}
