export interface Point {
  lat: number;
  lng: number;
}
export type BBox = readonly [
  west: number,
  south: number,
  east: number,
  north: number,
];
export function checkPoint({ lat, lng }: Point) {
  if (
    !Number.isFinite(lat) ||
    Math.abs(lat) > 90 ||
    !Number.isFinite(lng) ||
    Math.abs(lng) > 180
  )
    throw new RangeError('Invalid latitude or longitude');
}
export function checkBounds([w, s, e, n]: BBox) {
  checkPoint({ lat: s, lng: w });
  checkPoint({ lat: n, lng: e });
  if (w >= e || s >= n)
    throw new RangeError('Expected west < east and south < north');
}
export const meters = (6371008.8 * Math.PI) / 180;
export function scale(lat: number) {
  return Math.cos((lat * Math.PI) / 180);
}
export function positive(value: number, allowZero = false) {
  if (!Number.isFinite(value) || (allowZero ? value < 0 : value <= 0))
    throw new RangeError('Out of range');
  return value;
}
export function count(value: number) {
  if (!Number.isSafeInteger(value) || value <= 0)
    throw new RangeError('Expected a positive integer');
  return value;
}
