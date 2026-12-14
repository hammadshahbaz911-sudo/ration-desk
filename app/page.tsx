import Link from "next/link";

export default function Home() {
  return (
    <main style={{ padding: "1rem", maxWidth: 640 }}>
      <h1>Ration Desk</h1>
      <p>
        Free monthly ration for families in Karachi. Volunteers register families, keep the
        stock, give ration with a slip number, and see the monthly report.
      </p>
      <ul>
        <li>
          <Link href="/families">Families</Link> — register a family and see its status
        </li>
        <li>
          <Link href="/stock">Stock</Link> — add flour, rice, sugar, oil and daal
        </li>
        <li>
          <Link href="/distribution">Distribution</Link> — give a family its monthly ration
        </li>
        <li>
          <Link href="/report">Report</Link> — how many families were helped this month
        </li>
      </ul>
    </main>
  );
}
