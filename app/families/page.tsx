"use client";

import { useEffect, useState } from "react";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type DeskData,
  type Family,
  type RationDesk,
  type Status,
} from "@/lib/ration-desk";

// The whole desk (families, stock, rations) is saved in the browser under one key,
// so a refresh keeps the data. Later features read and write the same key.
const STORAGE_KEY = "ration-desk-data";

type Form = {
  name: string;
  cnic: string;
  phone: string;
  area: string;
  members: string;
  income: string;
};

const emptyForm: Form = {
  name: "",
  cnic: "",
  phone: "",
  area: AREAS[0],
  members: "",
  income: "",
};

function statusLabel(status: Status): string {
  if (status === "eligible") return "Eligible";
  if (status === "review") return "Review — supervisor must check";
  return "Not eligible";
}

function readFamilies(desk: RationDesk): Family[] {
  const data = desk.getData() as { families?: Family[] };
  return data.families ?? [];
}

export default function FamiliesPage() {
  const [desk, setDesk] = useState<RationDesk | null>(null);
  const [families, setFamilies] = useState<Family[]>([]);
  const [form, setForm] = useState<Form>(emptyForm);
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
    setFamilies(readFamilies(d));
  }, []);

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
    const result = desk.registerFamily({
      name: form.name,
      cnic: form.cnic,
      phone: form.phone,
      area: form.area,
      members: Number(form.members),
      income: Number(form.income),
    });
    if (!result.ok) {
      setMessage({ kind: "error", text: result.error });
      return;
    }
    save(desk);
    setFamilies(readFamilies(desk));
    setMessage({ kind: "ok", text: `Registered. Status: ${statusLabel(result.status)}.` });
    setForm(emptyForm);
  }

  function field(label: string, name: keyof Form, value: string, type = "text") {
    return (
      <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {label}
        <input
          type={type}
          value={value}
          onChange={(e) => setForm({ ...form, [name]: e.target.value })}
          style={{ padding: 6 }}
        />
      </label>
    );
  }

  return (
    <main style={{ padding: "1rem", maxWidth: 720 }}>
      <h1>Families</h1>

      <form onSubmit={onSubmit} style={{ display: "grid", gap: 10, marginBottom: 16 }}>
        {field("Head of family name", "name", form.name)}
        {field("CNIC (42101-1234567-1)", "cnic", form.cnic)}
        {field("Phone (03001234567)", "phone", form.phone)}
        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          Area
          <select
            value={form.area}
            onChange={(e) => setForm({ ...form, area: e.target.value })}
            style={{ padding: 6 }}
          >
            {AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </label>
        {field("Family members (1 to 20)", "members", form.members, "number")}
        {field("Monthly income (rupees)", "income", form.income, "number")}
        <button type="submit" style={{ padding: 8, width: "fit-content" }}>
          Register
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

      <h2>Registered families ({families.length})</h2>
      {families.length === 0 ? (
        <p>No families registered yet.</p>
      ) : (
        <table border={1} cellPadding={6} style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr style={{ background: "#f0f0f0", textAlign: "left" }}>
              <th>Name</th>
              <th>CNIC</th>
              <th>Area</th>
              <th>Members</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {families.map((family) => (
              <tr key={family.cnic}>
                <td>{family.name}</td>
                <td>{maskCnic(family.cnic)}</td>
                <td>{family.area}</td>
                <td>{family.members}</td>
                <td>{statusLabel(family.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
