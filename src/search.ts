import { stations } from '@takumi_dev/jp-station-data';
import {
  includesStation,
  type Station,
  type StationFilter,
} from './stations.js';
export interface DictionaryOptions {
  source?: readonly Station[];
  aliases?: Readonly<Record<string, readonly string[]>>;
}
export function normalizeName(name: string) {
  return name
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[ァ-ヶ]/gu, (c) => String.fromCharCode(c.charCodeAt(0) - 96))
    .replace(/[ōūāīē]/gu, (c) => 'ouaie'['ōūāīē'.indexOf(c)])
    .replace(/[・\s「」『』()（）'’"-]/gu, '');
}
export function buildDictionary({
  source = stations(),
  aliases = {},
}: DictionaryOptions = {}) {
  return source.map((s) => {
    const names = [
      ...new Set(
        [s.name, s.kana, s.roman, ...(Object.hasOwn(aliases, s.id) ? aliases[s.id] ?? [] : [])]
          .filter((n): n is string => !!n)
          .map(normalizeName)
          .filter(Boolean),
      ),
    ];
    const prefixes = new Set<string>([normalizeName(s.prefecture)]);
    for (const l of s.lines) {
      const op = normalizeName(l.operator),
        line = normalizeName(l.name);
      prefixes.add(op);
      prefixes.add(line);
      prefixes.add(op + line);
      if (l.operator.endsWith('旅客鉄道')) {
        prefixes.add('jr');
        prefixes.add('jr' + line);
        prefixes.add('jr' + l.operator.slice(0, -4));
      }
      if (l.operator === '東京地下鉄') {
        prefixes.add('東京めとろ');
        prefixes.add('東京めとろ' + line.replace(/^\d+号線/, ''));
        prefixes.add(line.replace(/^\d+号線/, ''));
      }
      if (l.operator.endsWith('電鉄')) {
        prefixes.add(op.slice(0, -2));
        prefixes.add(op.slice(0, -2) + line);
      }
    }
    return { s, names, prefixes };
  });
}
export type Dictionary = ReturnType<typeof buildDictionary>;
let defaults: Dictionary | undefined;
export function dictionary(o: DictionaryOptions) {
  return o.source || o.aliases
    ? buildDictionary(o)
    : (defaults ??= buildDictionary({}));
}
export function validEntries(query: string, d: Dictionary, f: StationFilter) {
  const q = normalizeName(query);
  if (!q) return [];
  // A literal name (e.g. JR難波) takes precedence over an inferred operator.
  const exact: Station[] = [],
    qualified: Station[] = [];
  for (const { s, names, prefixes } of d) {
    if (!includesStation(s, f)) continue;
    if (names.includes(q)) exact.push(s);
    else if (
      names.some(
        (n) =>
          (q.endsWith(n) && prefixes.has(q.slice(0, -n.length))) ||
          (q.startsWith(n) && prefixes.has(q.slice(n.length))),
      )
    )
      qualified.push(s);
  }
  return exact.length ? exact : qualified;
}
