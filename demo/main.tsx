import { createRoot } from "react-dom/client";

import { Market, Portfolio, TimeSpans, Traffic } from "./examples";

createRoot(document.getElementById("root")!).render(
  <>
    <h1>react-market-heatmap</h1>
    <p>Every name and number here is made up.</p>
    <section><h2>A market</h2><Market /></section>
    <section><h2>Several time spans</h2><TimeSpans /></section>
    <section><h2>A portfolio</h2><Portfolio /></section>
    <section><h2>Website visits, without groups</h2><Traffic /></section>
  </>,
);
