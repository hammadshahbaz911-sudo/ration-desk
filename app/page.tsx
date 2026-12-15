"use client";

import { useState } from "react";
import FamiliesPage from "./families/page";
import StockPage from "./stock/page";
import DistributionPage from "./distribution/page";
import ReportPage from "./report/page";

// The four jobs of the desk, side by side on one page (spec 05, U1).
// Only the active section is rendered, and it mounts fresh on every switch,
// so each section re-reads the one saved store — nothing is lost or duplicated (U3).
const TABS = [
  { id: "families", label: "Families", icon: "👪", Section: FamiliesPage },
  { id: "stock", label: "Stock", icon: "📦", Section: StockPage },
  { id: "distribution", label: "Distribution", icon: "🎁", Section: DistributionPage },
  { id: "report", label: "Report", icon: "📊", Section: ReportPage },
] as const;

export default function Home() {
  const [active, setActive] = useState<(typeof TABS)[number]["id"]>("families");
  const current = TABS.find((tab) => tab.id === active) ?? TABS[0];

  return (
    <div className="shell">
      <header className="hero">
        <h1>Ration Desk</h1>
        <p>
          Free monthly ration for families in Karachi. Register families, keep the stock, give
          ration with a slip number, and see the monthly report — all on this one page.
        </p>
      </header>

      <div className="tabs" role="tablist" aria-label="Desk sections">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.id === active}
            className="tab"
            onClick={() => setActive(tab.id)}
          >
            <span aria-hidden="true">{tab.icon}</span> {tab.label}
          </button>
        ))}
      </div>

      <div role="tabpanel" key={current.id}>
        <current.Section />
      </div>
    </div>
  );
}
