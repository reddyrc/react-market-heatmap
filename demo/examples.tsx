import { useMemo, useState } from "react";

import { Heatmap, type HeatmapItem } from "../src/index";
import { sample } from "./sample";

/** A whole market. Click a tile to outline it. */
export function Market() {
  const [seed, setSeed] = useState(7);
  const [picked, setPicked] = useState<HeatmapItem>();
  const data = useMemo(() => sample(seed), [seed]);
  return (
    <>
      <p>
        <button onClick={() => { setSeed(seed + 1); setPicked(undefined); }}>New numbers</button>
        {picked ? `Picked ${picked.name} (${picked.label})` : "Click a tile, or use Tab and Enter."}
      </p>
      <Heatmap data={data} label="Made-up market" highlight={picked?.id} onSelect={setPicked} />
    </>
  );
}

const SPANS = { "1 day": { key: "day", full: 0.03 }, "1 week": { key: "week", full: 0.07 }, "1 year": { key: "year", full: 0.4 } } as const;

/** One map, several time spans. Longer spans move more, so each has its own full color. */
export function TimeSpans() {
  const [span, setSpan] = useState<keyof typeof SPANS>("1 year");
  const { key, full } = SPANS[span];
  const data = useMemo(() => sample(21).map((d, i) => {
    const day = d.change ?? 0;
    const moves = { day, week: day * 1.8 + ((i % 7) - 3) * 0.01, year: day * 6 + ((i % 11) - 4) * 0.05 };
    return { ...d, change: moves[key] };
  }), [key]);
  return (
    <>
      <p>{(Object.keys(SPANS) as (keyof typeof SPANS)[]).map((s) => <button key={s} aria-pressed={s === span} onClick={() => setSpan(s)}>{s}</button>)}</p>
      <Heatmap data={data} fullColorAt={full} height={420} label={`Made-up market over ${span}`} />
    </>
  );
}

type Holding = HeatmapItem & { paid: number };

const holding = (id: string, name: string, group: string, value: number, paid: number): Holding => ({ id, name, group, value, paid, change: value / paid - 1 });

const HOLDINGS = [
  holding("WIDE", "Example total market fund", "Funds", 42000, 31500),
  holding("INTL", "Example world fund", "Funds", 18500, 17900),
  holding("ACME", "Example maker", "Stocks", 14200, 8100),
  holding("BOLT", "Example carmaker", "Stocks", 7600, 11800),
  holding("CAFE", "Example coffee chain", "Stocks", 5300, 5250),
  holding("BOND", "Example bond fund", "Bonds", 16000, 16900),
  holding("BILL", "Example short-term bills", "Bonds", 9000, 8800),
];

const dollars = (v: number) => v.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/** Your own items, with extra fields in the tooltip and colors that are easier to tell apart than red and green. */
export function Portfolio() {
  return (
    <Heatmap
      data={HOLDINGS}
      height={380}
      fullColorAt={0.4}
      colors={{ up: "#2f7fd1", down: "#e08a1e" }}
      describe={(h) => `${h.name}: worth ${dollars(h.value)}, bought for ${dollars(h.paid)}`}
      label="Made-up portfolio"
    />
  );
}

const PAGES = [
  { id: "/", value: 48200, change: 0.12 },
  { id: "/pricing", value: 21900, change: 0.31 },
  { id: "/docs", value: 17400, change: 0.05 },
  { id: "/blog/launch", value: 12800, change: 1.4 },
  { id: "/login", value: 9700, change: -0.02 },
  { id: "/careers", value: 4100, change: -0.38 },
  { id: "/about", value: 3600, change: -0.11 },
  { id: "/new", value: 2900, change: null },
];

/** Nothing to do with markets, and no groups: visits to each page of a website. */
export function Traffic() {
  return <Heatmap data={PAGES} height={320} fullColorAt={0.5} formatChange={(v) => `${v > 0 ? "▲" : "▼"} ${Math.abs(Math.round(v * 100))}%`} label="Made-up website visits" />;
}
