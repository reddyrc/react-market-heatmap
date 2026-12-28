# react-market-heatmap

A stock-market style heatmap for React. Tiles are sized by value, grouped by sector and colored by change.

- Plain SVG, no dependencies besides React
- Scales to the width it is given and takes on your page's font and text color
- Works with a mouse, a keyboard and a screen reader
- The layout functions can be used on their own, without React

It works for anything with a size and a change: portfolios, sales by product, traffic by page.

## Install

```bash
npm install react-market-heatmap
```

## Use

```tsx
import { Heatmap } from "react-market-heatmap";

const data = [
  { id: "AAA", name: "Example One", group: "Technology", value: 900, change: 0.012 },
  { id: "BBB", name: "Example Two", group: "Technology", value: 400, change: -0.021 },
  { id: "CCC", name: "Example Three", group: "Energy", value: 300, change: null },
];

<Heatmap data={data} label="My market" onSelect={(item) => console.log(item.id)} />;
```

Changes are fractions: `0.012` is +1.2%. Keep `data` the same array between renders (with `useMemo`, for example) so the layout isn't worked out again each time.

## Items

| Field | Type | What it does |
|---|---|---|
| `id` | string | Must be unique. Written on the tile unless there is a `label` |
| `value` | number | The tile's size. Zero, negative and non-finite values are left out |
| `change` | number or null | The tile's color. Null means not known |
| `group` | string | Items with the same group sit together |
| `label` | string | Text on the tile |
| `name` | string | Longer name for the tooltip and screen readers |

Items can hold other fields too. `onSelect` and `describe` give you the whole item back.

## Props

| Prop | Default | What it does |
|---|---|---|
| `data` | | The items |
| `width`, `height` | `900`, `560` | The drawing's shape. It scales to fit its container |
| `fullColorAt` | `0.03` | The change at which a color is at full strength |
| `colors` | green, red | Any of `up`, `down`, `unknown`, `text`, `groupText`, `highlight` |
| `highlight` | | The `id` of a tile to outline |
| `onSelect` | | Called with the item on a click, Enter or Space |
| `formatChange` | `+1.2%` | How a change is written |
| `describe` | name and change | Text of the tooltip |
| `label` | `"Heatmap"` | What screen readers call the map |
| `className`, `style` | | Passed to the `<svg>` |

Red and green look alike to some people. For a safer pair, try `colors={{ up: "#2f7fd1", down: "#e08a1e" }}`.

## Layout only

```ts
import { layoutGroups, squarify } from "react-market-heatmap";

squarify([6, 3, 1], (v) => v, { x: 0, y: 0, w: 400, h: 300 });
// [{ x, y, w, h, item }, …]
```

`squarify` places one list; `layoutGroups` places groups and then the items inside each. Both use the squarified treemap method of Bruls, Huizing and van Wijk (2000).

## Work on it

```bash
npm install
npm run demo   # a page with made-up companies
npm test       # builds, then runs the tests
```

This package draws data and doesn't supply any. If you use market data, check that your source allows you to show it.

## License

MIT
