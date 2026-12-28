import { squarify, type Box, type Placed } from "./squarify.js";

export type PlacedGroup<T> = Box & { name: string; /** Whether there is room for the group's name above its tiles. */ titled: boolean; tiles: Placed<T>[] };

export type LayoutOptions<T> = {
  value: (item: T) => number;
  /** Leave out, or return undefined for every item, for one ungrouped map. */
  group?: (item: T) => string | undefined;
  /** Height kept for each group's name. */
  header?: number;
  /** Space left around each group. */
  gap?: number;
};

/** Groups are placed first, by their total value, and then each group's items inside it. */
export function layoutGroups<T>(items: readonly T[], box: Box, { value, group, header = 16, gap = 1.5 }: LayoutOptions<T>): PlacedGroup<T>[] {
  const size = (item: T) => {
    const v = value(item);
    return Number.isFinite(v) && v > 0 ? v : 0;
  };
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const name = group?.(item) ?? "";
    const list = groups.get(name);
    if (list) list.push(item);
    else groups.set(name, [item]);
  }
  if (groups.size === 1 && groups.has("")) return [{ ...box, name: "", titled: false, tiles: squarify(items, size, box) }];
  const total = (list: T[]) => list.reduce((sum, item) => sum + size(item), 0);
  return squarify([...groups], ([, list]) => total(list), box).map(({ item: [name, list], ...g }) => {
    // A name that would eat most of a small group is dropped, so its tiles are still drawn.
    const titled = name !== "" && g.w > 40 && g.h > header * 2;
    const pad = Math.min(gap, g.w / 4, g.h / 4);
    const top = titled ? header : pad;
    return { ...g, name, titled, tiles: squarify(list, size, { x: g.x + pad, y: g.y + top, w: g.w - pad * 2, h: g.h - top - pad }) };
  });
}
