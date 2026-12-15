"use client";

import { useEffect, useState } from "react";
import {
  AREAS,
  buildCsv,
  createRationDesk,
  ITEMS,
  ITEM_UNITS,
  maskCnic,
  type DeskData,
  type Family,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";

// The whole desk (families, stock, rations) is saved in the browser under one key,
// so all pages keep working together across refreshes.
const STORAGE_KEY = "ration-desk-data";

/** The current month in the desk's own timezone: "2026-12". Read only after the page mounts. */
function thisMonth(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}

function show(item: Item): string {
  return item.charAt(0).toUpperCase() + item.slice(1);
}

export default function ReportPage() {
  const [desk, setDesk] = useState<RationDesk | null>(null);
  const [month, setMonth] = useState("");
  const [families, setFamilies] = useState<Family[]>([]);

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
    const data = d.getData() as { families?: Family[] };
    setFamilies(data.families ?? []);
    setMonth(thisMonth());
  }, []);

  if (!desk || month === "") {
    return (
      <main className="section">
        <h1>Monthly report</h1>
        <p className="loading">Loading…</p>
      </main>
    );
  }

  const report = desk.getMonthlyReport(month);

  function onDownload() {
    if (!desk) return;
    // Built at click time, not during render (plan section 7).
    const csv = buildCsv(desk.getMonthlyReport(month), month, families);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ration-report-${month}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="section">
      <h1>Monthly report</h1>

      <div className="form-row">
        <label className="field">
          Month
          <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} />
        </label>
        <button type="button" className="btn" onClick={onDownload}>
          Download CSV
        </button>
      </div>

      <div className="stat-row">
        <div>
          <div className="label">Families served</div>
          <span className="big-number" role="status">
            {report.familiesServed}
          </span>
        </div>
        <div className="muted">in {month}</div>
      </div>

      <h2>Served by area</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Area</th>
              <th>Families</th>
            </tr>
          </thead>
          <tbody>
            {AREAS.map((area) => (
              <tr key={area}>
                <td>{area}</td>
                <td>{report.byArea[area]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Stock used</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Used</th>
              <th>Unit</th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((one) => (
              <tr key={one}>
                <td>{show(one)}</td>
                <td>{report.stockUsed[one]}</td>
                <td>{ITEM_UNITS[one]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Eligible but not served ({report.notServed.length})</h2>
      {report.notServed.length === 0 ? (
        <p className="empty">Every eligible family was served this month.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>CNIC</th>
              </tr>
            </thead>
            <tbody>
              {report.notServed.map((cnic) => {
                const family = families.find((f) => f.cnic === cnic);
                return (
                  <tr key={cnic}>
                    <td>{family?.name ?? ""}</td>
                    <td>{maskCnic(cnic)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
