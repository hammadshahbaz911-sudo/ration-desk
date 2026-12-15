"use client";

import { useEffect, useState } from "react";
import {
  createRationDesk,
  ITEM_UNITS,
  ITEMS,
  LOW_STOCK,
  PACKAGES,
  type DeskData,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";

// The whole desk (families, stock, rations) is saved in the browser under one key,
// so the stock page and the families page keep working together across refreshes.
const STORAGE_KEY = "ration-desk-data";

function show(item: Item): string {
  return item.charAt(0).toUpperCase() + item.slice(1);
}

export default function StockPage() {
  const [desk, setDesk] = useState<RationDesk | null>(null);
  const [stock, setStock] = useState<Record<Item, number> | null>(null);
  const [low, setLow] = useState<Item[]>([]);
  const [item, setItem] = useState<Item>("flour");
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  // Load the saved data once, after mount: localStorage must not run during render.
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
  }, []);

  function save(d: RationDesk) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(d.getData()));
    } catch {
      // The desk still works for this visit even if the browser refuses to save.
    }
  }

  function refresh(d: RationDesk) {
    setStock(d.getStock());
    setLow(d.getLowStockItems());
  }

  function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!desk) return;
    const result = desk.addStock(item, Number(quantity));
    if (!result.ok) {
      setMessage({ kind: "error", text: result.error });
      return;
    }
    save(desk);
    refresh(desk);
    setMessage({ kind: "ok", text: `Added ${quantity} ${ITEM_UNITS[item]} of ${show(item)}.` });
    setQuantity("");
  }

  return (
    <main className="section">
      <h1>Stock</h1>

      <form onSubmit={onSubmit} className="form-row">
        <label className="field">
          Item
          <select value={item} onChange={(e) => setItem(e.target.value as Item)}>
            {ITEMS.map((one) => (
              <option key={one} value={one}>
                {show(one)} ({ITEM_UNITS[one]})
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          Quantity (whole number above 0)
          <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        </label>
        <button type="submit" className="btn">
          Add stock
        </button>
      </form>

      {message && (
        <p
          role="status"
          className={message.kind === "ok" ? "alert alert-ok" : "alert alert-error"}
        >
          {message.text}
        </p>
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
                <th>Runs low below</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((one) => (
                <tr key={one}>
                  <td>{show(one)}</td>
                  <td>{stock[one]}</td>
                  <td>{ITEM_UNITS[one]}</td>
                  <td>{LOW_STOCK[one]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>Packages for a family</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Package</th>
              <th>Family size</th>
              {ITEMS.map((one) => (
                <th key={one}>
                  {show(one)} ({ITEM_UNITS[one]})
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Small</td>
              <td>1 to 4 members</td>
              {ITEMS.map((one) => (
                <td key={one}>{PACKAGES.small[one]}</td>
              ))}
            </tr>
            <tr>
              <td>Large</td>
              <td>5 or more members</td>
              {ITEMS.map((one) => (
                <td key={one}>{PACKAGES.large[one]}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </main>
  );
}
