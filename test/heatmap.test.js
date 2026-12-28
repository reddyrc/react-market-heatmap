import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { Heatmap, layoutGroups, squarify, strength } from "../dist/index.js";

const BOX = { x: 10, y: 20, w: 900, h: 560 };
const close = (a, b, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);
const inside = (t, b) => assert.ok(t.x >= b.x - 1e-6 && t.y >= b.y - 1e-6 && t.x + t.w <= b.x + b.w + 1e-6 && t.y + t.h <= b.y + b.h + 1e-6);
const apart = (tiles) => tiles.forEach((a, i) => tiles.slice(i + 1).forEach((b) => {
  const over = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  assert.ok(over < 1e-6, `overlap of ${over}`);
}));

test("tiles fill the box, match their values and never overlap", () => {
  for (const n of [1, 2, 3, 7, 60, 300]) {
    const values = Array.from({ length: n }, (_, i) => 1 + ((i * 7919) % 101) ** 2);
    const sum = values.reduce((a, b) => a + b);
    const tiles = squarify(values, (v) => v, BOX);
    assert.equal(tiles.length, n);
    close(tiles.reduce((s, t) => s + t.w * t.h, 0), BOX.w * BOX.h, 1e-3);
    tiles.forEach((t) => { inside(t, BOX); close(t.w * t.h, (t.item / sum) * BOX.w * BOX.h, 1e-3); });
    apart(tiles);
  }
});

test("equal values come out close to square", () => {
  squarify(Array(12).fill(1), (v) => v, { x: 0, y: 0, w: 400, h: 300 }).forEach((t) => assert.ok(Math.max(t.w / t.h, t.h / t.w) < 1.5));
});

test("values that can't be drawn are left out, and the input isn't reordered", () => {
  const list = [1, 0, -4, NaN, Infinity, 3];
  assert.deepEqual(squarify(list, (v) => v, BOX).map((t) => t.item), [3, 1]);
  assert.deepEqual(list, [1, 0, -4, NaN, Infinity, 3]);
  assert.deepEqual(squarify([], (v) => v, BOX), []);
  assert.deepEqual(squarify([1], (v) => v, { ...BOX, w: 0 }), []);
});

test("every item of every group is drawn inside its group, however small", () => {
  const items = [["Big", 1000], ["Big", 800], ["Mid", 60], ["Tiny", 0.5], ["Tiny", 0.2]].map(([g, v], i) => ({ id: i, g, v }));
  const groups = layoutGroups(items, BOX, { value: (d) => d.v, group: (d) => d.g });
  assert.deepEqual(groups.map((g) => g.name), ["Big", "Mid", "Tiny"]);
  assert.equal(groups.flatMap((g) => g.tiles).length, items.length);
  groups.forEach((g) => { g.tiles.forEach((t) => { inside(t, g); assert.ok(t.w > 0 && t.h > 0); }); apart(g.tiles); });
  assert.equal(groups[2].titled, false);
});

test("without groups the whole box is used", () => {
  const [only, ...rest] = layoutGroups([{ v: 1 }, { v: 2 }], BOX, { value: (d) => d.v });
  assert.equal(rest.length, 0);
  close(only.tiles.reduce((s, t) => s + t.w * t.h, 0), BOX.w * BOX.h, 1e-3);
});

test("color grows with the change and stops at full", () => {
  close(strength(0, 0.03), 0.14);
  close(strength(-0.03, 0.03), 0.92);
  close(strength(0.5, 0.03), 0.92);
  assert.ok(strength(0.01, 0.03) < strength(0.02, 0.03));
});

const draw = (props) => renderToStaticMarkup(createElement(Heatmap, { data: [
  { id: "UP", name: "Riser & Co", value: 5, change: 0.0123, group: "One" },
  { id: "DN", value: 4, change: -0.02, group: "One" },
  { id: "NA", value: 3, change: null, group: "Two" },
], ...props }));

test("draws each tile in its color, with its change", () => {
  const html = draw({ colors: { up: "lime", down: "crimson", unknown: "silver" } });
  for (const part of ["lime", "crimson", "silver", "+1.2%", "\u22122.0%", "Riser &amp; Co (UP): +1.2%", "NA: change not known", ">One<", ">Two<"]) assert.ok(html.includes(part), part);
  assert.ok(html.includes('role="img"') && !html.includes("tabindex"));
});

test("tiles are buttons only when they do something, and one can be outlined", () => {
  assert.equal(draw({ onSelect() {} }).match(/role="button"/g).length, 3);
  assert.ok(draw({ highlight: "DN" }).includes('stroke-width="4"'));
  assert.ok(!draw({ highlight: "NOPE" }).includes('stroke-width="4"'));
});

test("a change too small to show has no sign", () => {
  assert.ok(draw({ data: [{ id: "A", value: 1, change: -0.0001 }] }).includes(">0.0%<"));
});

test("the widest letters stay inside a narrow tile", () => {
  const html = draw({ data: [{ id: "WWW", value: 1, change: 0.01 }], width: 40, height: 400 });
  const size = Number(html.match(/font-size="([\d.]+)" font-weight="700"/)[1]);
  assert.ok(size * 3 <= 40, `font size ${size}`); // a bold W can be as wide as the font size
});
