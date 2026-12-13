import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "LEAP CPD Training Hub — Demo", description: "Interactive demo: course catalogue, registration and CPD hours tracking for LEAP Legal Software. Demo content only." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
