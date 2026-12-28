import type { HeatmapItem } from "../src/index";

const SECTORS = { Technology: 22, Healthcare: 14, Financials: 14, Consumer: 12, Industrials: 12, Energy: 7, Utilities: 5, Materials: 4 };

/** Made-up companies. The same seed always gives the same map. */
export function sample(seed: number): HeatmapItem[] {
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
