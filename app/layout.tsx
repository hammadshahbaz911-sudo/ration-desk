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
        <nav className="topbar">
          <div className="topbar-inner">
            <Link href="/" className="brand">
              🍚 Ration Desk
            </Link>
            <div className="topbar-links">
              <Link href="/">Home</Link>
              <Link href="/families">Families</Link>
              <Link href="/stock">Stock</Link>
              <Link href="/distribution">Distribution</Link>
              <Link href="/report">Report</Link>
            </div>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
