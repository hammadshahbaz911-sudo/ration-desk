import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ration Desk",
  description: "Monthly ration distribution for a welfare desk",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav
          style={{
            display: "flex",
            gap: "1rem",
            flexWrap: "wrap",
            padding: "0.75rem 1rem",
            borderBottom: "1px solid #ccc",
            background: "#f5f5f5",
          }}
        >
          <Link href="/">Home</Link>
          <Link href="/families">Families</Link>
          <Link href="/stock">Stock</Link>
          <Link href="/distribution">Distribution</Link>
          <Link href="/report">Report</Link>
        </nav>
        {children}
      </body>
    </html>
  );
}
