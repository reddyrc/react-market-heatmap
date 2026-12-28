import { useMemo, type CSSProperties, type KeyboardEvent } from "react";

import { layoutGroups } from "./layout.js";

export type HeatmapItem = {
  /** Unique, and written on the tile unless there is a `label`. */
  id: string;
  label?: string;
  /** A longer name, for the tooltip and screen readers. */
  name?: string;
  /** Sets the tile's size, such as company value. Zero or less is left out. */
  value: number;
  /** Sets the color, as a fraction: 0.012 is +1.2%. Null or undefined means not known. */
  change?: number | null;
  /** Items with the same group sit together, such as a sector. */
  group?: string;
};

export type HeatmapColors = { up: string; down: string; unknown: string; text: string; groupText: string; highlight: string };

export type HeatmapProps<T extends HeatmapItem = HeatmapItem> = {
  data: readonly T[];
  /** The drawing's own size. It scales to the width it is given, so this mostly sets its shape. */
  width?: number;
  height?: number;
  /** The change, up or down, at which a color is at full strength. 0.03 is 3%. */
  fullColorAt?: number;
  colors?: Partial<HeatmapColors>;
  /** The id of a tile to outline. */
  highlight?: string;
  onSelect?: (item: T) => void;
  formatChange?: (change: number) => string;
  /** The tooltip's text, also read out by screen readers. */
  describe?: (item: T) => string;
  /** Read out by screen readers for the map as a whole. */
  label?: string;
  className?: string;
  style?: CSSProperties;
};

const COLORS: HeatmapColors = { up: "#3dba8b", down: "#e5604d", unknown: "rgba(128, 128, 128, 0.25)", text: "currentColor", groupText: "currentColor", highlight: "currentColor" };

const percent = (v: number) => {
  const shown = Math.abs(v * 100).toFixed(1);
  return `${shown === "0.0" ? "" : v > 0 ? "+" : "\u2212"}${shown}%`;
};

/** How strong a tile's color is, from 0.14 for no change to 0.92 at `full` and beyond. */
export const strength = (change: number, full: number) => 0.14 + 0.78 * Math.min(1, full > 0 ? Math.abs(change) / full : 1);

const known = (v: number | null | undefined): v is number => v != null && Number.isFinite(v);

/** Tiles sized by value, grouped, and colored by how much each one changed. */
export function Heatmap<T extends HeatmapItem = HeatmapItem>({
  data, width = 900, height = 560, fullColorAt = 0.03, colors, highlight, onSelect,
  formatChange = percent, describe, label = "Heatmap", className, style,
}: HeatmapProps<T>) {
  const c = { ...COLORS, ...colors };
  const groups = useMemo(
    () => layoutGroups(data, { x: 0, y: 0, w: width, h: height }, { value: (d) => d.value, group: (d) => d.group }),
    [data, width, height],
  );
  const tell = describe ?? ((d: T) => `${d.name ? `${d.name} (${d.label ?? d.id})` : (d.label ?? d.id)}: ${known(d.change) ? formatChange(d.change) : "change not known"}`);
  const spot = highlight == null ? undefined : groups.flatMap((g) => g.tiles).find((t) => t.item.id === highlight);
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role={onSelect ? "group" : "img"}
      aria-label={label}
      className={className}
      style={{ display: "block", width: "100%", height: "auto", fontFamily: "inherit", ...style }}
    >
      {groups.map((g) => (
        <g key={g.name}>
          {g.titled && (
            <text x={g.x + 4} y={g.y + 11.5} fontSize={10.5} fontWeight={600} fill={c.groupText} fillOpacity={0.7}>
              {fit(g.name, g.w - 8, 5.9)}
            </text>
          )}
          {g.tiles.map((t) => {
            const d = t.item;
            const text = d.label ?? d.id;
            const size = Math.min(26, t.w / Math.max(1, text.length), t.h * 0.42); // room for wide letters such as W
            const change = known(d.change) ? formatChange(d.change) : "";
            const small = Math.max(7, size * 0.62);
            const both = change !== "" && t.h > size * 2.1 && t.w > change.length * small * 0.62;
            const middle = t.x + t.w / 2;
            const act = onSelect && {
              role: "button",
              tabIndex: 0,
              "aria-label": tell(d),
              style: { cursor: "pointer" },
              onClick: () => onSelect(d),
              onKeyDown: (e: KeyboardEvent) => {
                if (e.key !== "Enter" && e.key !== " ") return;
                e.preventDefault(); // the space bar would scroll the page
                onSelect(d);
              },
            };
            return (
              <g key={d.id} {...act}>
                <title>{tell(d)}</title>
                <rect
                  x={t.x + 0.5}
                  y={t.y + 0.5}
                  width={Math.max(0, t.w - 1)}
                  height={Math.max(0, t.h - 1)}
                  fill={!known(d.change) ? c.unknown : d.change >= 0 ? c.up : c.down}
                  fillOpacity={known(d.change) ? strength(d.change, fullColorAt) : 1}
                />
                {size >= 7 && (
                  <text x={middle} y={t.y + t.h / 2 + (both ? -size * 0.12 : size * 0.35)} textAnchor="middle" fontSize={size} fontWeight={700} fill={c.text}>
                    {text}
                  </text>
                )}
                {size >= 7 && both && (
                  <text x={middle} y={t.y + t.h / 2 + size * 0.8} textAnchor="middle" fontSize={small} fill={c.text}>
                    {change}
                  </text>
                )}
              </g>
            );
          })}
        </g>
      ))}
      {spot && <rect x={spot.x} y={spot.y} width={spot.w} height={spot.h} fill="none" stroke={c.highlight} strokeWidth={4} pointerEvents="none" />}
    </svg>
  );
}

/** Shorten text to about the width there is, as SVG can't do it by itself. */
function fit(text: string, room: number, each: number): string {
  return text.length * each <= room ? text : `${text.slice(0, Math.max(3, Math.floor(room / each) - 1))}…`;
}
