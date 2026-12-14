"use client";

import { useEffect, useState } from "react";
import {
  createRationDesk,
  ITEM_UNITS,
  ITEMS,
  maskCnic,
  type DeskData,
  type Family,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";

// The whole desk (families, stock, rations) is saved in the browser under one key,
// so all pages keep working together across refreshes.
const STORAGE_KEY = "ration-desk-data";

type Slip = {
  slip: string;
  package: Record<Item, number>;
};

/** Today in the desk's own timezone: "2026-12-14". Read only after the page mounts. */
function today(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function show(item: Item): string {
  return item.charAt(0).toUpperCase() + item.slice(1);
}

export default function DistributionPage() {
  const [desk, setDesk] = useState<RationDesk | null>(null);
  const [stock, setStock] = useState<Record<Item, number> | null>(null);
  const [low, setLow] = useState<Item[]>([]);
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [slip, setSlip] = useState<Slip | null>(null);
  const [family, setFamily] = useState<Family | null>(null);

  // Load the saved data once, after mount: localStorage and "today" must not run during render.
  useEffect(() => {
    let saved: DeskData | undefined;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) saved = JSON.parse(raw) as DeskData;
    } catch {
      saved = undefined;
    }
    const d = createRationDesk(saved);
    setDesk(d);
    setStock(d.getStock());
    setLow(d.getLowStockItems());
    setDate(today());
  }, []);

  function refresh(d: RationDesk) {
    setStock(d.getStock());
    setLow(d.getLowStockItems());
  }

  function save(d: RationDesk) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(d.getData()));
    } catch {
      // The desk still works for this visit even if the browser refuses to save.
    }
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!desk) return;
    const result = desk.distribute(cnic, date);
    if (!result.ok) {
      setError(result.error);
      setSlip(null);
      setFamily(null);
      return;
    }
    save(desk);
    refresh(desk);
    setError(null);
    setSlip({ slip: result.slip, package: result.package });
    setFamily(desk.getFamily(cnic) ?? null);
    setCnic("");
  }

  return (
    <main style={{ padding: "1rem", maxWidth: 720 }}>
      <h1>Distribution day</h1>

      <form onSubmit={onSubmit} style={{ display: "flex", gap: 10, alignItems: "end", marginBottom: 16 }}>
        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          Family CNIC (42101-1234567-1)
          <input
            type="text"
            value={cnic}
            onChange={(e) => setCnic(e.target.value)}
            placeholder="42101-1234567-1"
            style={{ padding: 6 }}
          />
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={{ padding: 6 }} />
        </label>
        <button type="submit" style={{ padding: 8 }}>
          Give ration
        </button>
      </form>

      {error && (
        <p role="alert" style={{ padding: "8px 12px", background: "#fdeaea", border: "1px solid #e28b8b" }}>
          {error}
        </p>
      )}

      {slip && family && (
        <div
          role="status"
          style={{
            padding: 12,
            background: "#e6f6e6",
            border: "1px solid #7bc47f",
            marginBottom: 16,
          }}
        >
          <h2 style={{ marginTop: 0 }}>Slip {slip.slip}</h2>
          <p style={{ margin: "4px 0" }}>
            <strong>{family.name}</strong> — {maskCnic(family.cnic)} — {family.area} — {date}
          </p>
          <p style={{ margin: "4px 0" }}>
            Package: {family.members >= 5 ? "Large" : "Small"} ({family.members} members)
          </p>
          <table border={1} cellPadding={6} style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ background: "#f0f0f0" }}>
                {ITEMS.map((one) => (
                  <th key={one}>
                    {show(one)} ({ITEM_UNITS[one]})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {ITEMS.map((one) => (
                  <td key={one}>{slip.package[one]}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {low.length > 0 && (
        <p role="alert" style={{ padding: "8px 12px", background: "#fff4e5", border: "1px solid #e0a33e" }}>
          Running low: {low.map(show).join(", ")} — order more before distribution day.
        </p>
      )}

      <h2>On the shelf</h2>
      {stock === null ? (
        <p>Loading…</p>
      ) : (
        <table border={1} cellPadding={6} style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr style={{ background: "#f0f0f0", textAlign: "left" }}>
              <th>Item</th>
              <th>Left</th>
              <th>Unit</th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((one) => (
              <tr key={one}>
                <td>{show(one)}</td>
                <td>{stock[one]}</td>
                <td>{ITEM_UNITS[one]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
