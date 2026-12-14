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
    <main style={{ padding: "1rem", maxWidth: 720 }}>
      <h1>Stock</h1>

      <form onSubmit={onSubmit} style={{ display: "flex", gap: 10, alignItems: "end", marginBottom: 16 }}>
        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          Item
          <select
            value={item}
            onChange={(e) => setItem(e.target.value as Item)}
            style={{ padding: 6 }}
          >
            {ITEMS.map((one) => (
              <option key={one} value={one}>
                {show(one)} ({ITEM_UNITS[one]})
              </option>
            ))}
          </select>
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          Quantity (whole number above 0)
          <input
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            style={{ padding: 6 }}
          />
        </label>
        <button type="submit" style={{ padding: 8 }}>
          Add stock
        </button>
      </form>

      {message && (
        <p
          role="status"
          style={{
            padding: "8px 12px",
            background: message.kind === "ok" ? "#e6f6e6" : "#fdeaea",
            border: `1px solid ${message.kind === "ok" ? "#7bc47f" : "#e28b8b"}`,
          }}
        >
          {message.text}
        </p>
      )}

      {low.length > 0 && (
        <p
          role="alert"
          style={{
            padding: "8px 12px",
            background: "#fff4e5",
            border: "1px solid #e0a33e",
          }}
        >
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
      )}

      <h2>Packages for a family</h2>
      <table border={1} cellPadding={6} style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr style={{ background: "#f0f0f0", textAlign: "left" }}>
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
    </main>
  );
}
