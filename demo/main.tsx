import { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";

import { Heatmap, type HeatmapItem } from "../src/index";

const SECTORS = { Technology: 22, Healthcare: 14, Financials: 14, Consumer: 12, Industrials: 12, Energy: 7, Utilities: 5, Materials: 4 };

/** Made-up companies. The same seed always gives the same map. */
function sample(seed: number): HeatmapItem[] {
  let s = seed;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const letter = () => String.fromCharCode(65 + Math.floor(random() * 26));
  return Object.entries(SECTORS).flatMap(([group, count], g) =>
    Array.from({ length: count }, (_, i) => ({
      id: `${g}-${i}`,
      label: letter() + letter() + letter(),
      name: `Example company ${g + 1}.${i + 1}`,
      group,
      value: (count * 40) / (i + 1) ** 1.1,
      change: random() < 0.03 ? null : (random() + random() - 1) * 0.045,
    })),
  );
}

function Demo() {
  const [seed, setSeed] = useState(7);
  const [picked, setPicked] = useState<HeatmapItem>();
  const data = useMemo(() => sample(seed), [seed]);
  return (
    <>
      <h1>react-market-heatmap</h1>
      <p>
        <button onClick={() => { setSeed(seed + 1); setPicked(undefined); }}>New numbers</button>
        {picked ? `Picked ${picked.name} (${picked.label})` : "Made-up companies. Click a tile, or use Tab and Enter."}
      </p>
      <Heatmap data={data} label="Made-up market" highlight={picked?.id} onSelect={setPicked} />
    </>
  );
}

createRoot(document.getElementById("root")!).render(<Demo />);
