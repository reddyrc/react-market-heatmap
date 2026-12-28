export type Box = { x: number; y: number; w: number; h: number };
export type Placed<T> = Box & { item: T };

/**
 * Fill a box with tiles whose areas match their values, each kept as close to square as the space allows.
 * This is the "squarified treemap" method of Bruls, Huizing and van Wijk (2000).
 * Items whose value is zero, negative or not a finite number are left out.
 */
export function squarify<T>(items: readonly T[], value: (item: T) => number, box: Box): Placed<T>[] {
  const list = items
    .map((item) => ({ item, v: value(item) }))
    .filter(({ v }) => Number.isFinite(v) && v > 0)
    .sort((a, b) => b.v - a.v);
  const out: Placed<T>[] = [];
  let { x, y, w, h } = box;
  let left = list.reduce((sum, { v }) => sum + v, 0);
  let i = 0;
  while (i < list.length && w > 0 && h > 0) {
    // Lay one row along the shorter side, adding tiles for as long as its worst shape keeps improving.
    const side = Math.min(w, h);
    const area = (w * h) / left;
    let row = 0;
    let best = Infinity;
    let end = i;
    while (end < list.length) {
      const next = row + list[end]!.v;
      const thick = (next * area) / side;
      const shape = (v: number) => {
        const long = (v * area) / thick;
        return Math.max(long / thick, thick / long);
      };
      const worst = Math.max(shape(list[i]!.v), shape(list[end]!.v)); // sorted, so the first and last are the extremes
      if (worst > best) break;
      best = worst;
      row = next;
      end += 1;
    }
    if (end === i) break;
    // The last row takes exactly what is left, so rounding never leaves a gap or a sliver outside the box.
    const wide = w >= h;
    const thick = end === list.length ? (wide ? w : h) : (row * area) / side;
    let at = 0;
    for (; i < end; i += 1) {
      const { item, v } = list[i]!;
      const long = (v / row) * side;
      out.push(wide ? { x, y: y + at, w: thick, h: long, item } : { x: x + at, y, w: long, h: thick, item });
      at += long;
    }
    if (wide) {
      x += thick;
      w -= thick;
    } else {
      y += thick;
      h -= thick;
    }
    left -= row;
  }
  return out;
}
