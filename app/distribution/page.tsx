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
    <main className="section">
      <h1>Distribution day</h1>

      <form onSubmit={onSubmit} className="form-row">
        <label className="field">
          Family CNIC (42101-1234567-1)
          <input
            type="text"
            value={cnic}
            onChange={(e) => setCnic(e.target.value)}
            placeholder="42101-1234567-1"
          />
        </label>
        <label className="field">
          Date
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <button type="submit" className="btn">
          Give ration
        </button>
      </form>

      {error && (
        <p role="alert" className="alert alert-error">
          {error}
        </p>
      )}

      {slip && family && (
        <div role="status" className="slip">
          <h2>Slip {slip.slip}</h2>
          <p>
            <strong>{family.name}</strong> — {maskCnic(family.cnic)} — {family.area} — {date}
          </p>
          <p>
            Package: {family.members >= 5 ? "Large" : "Small"} ({family.members} members)
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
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
        </div>
      )}

      {low.length > 0 && (
        <p role="alert" className="alert alert-warn">
          Running low: {low.map(show).join(", ")} — order more before distribution day.
        </p>
      )}

      <h2>On the shelf</h2>
      {stock === null ? (
        <p className="loading">Loading…</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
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
        </div>
      )}
    </main>
  );
}
