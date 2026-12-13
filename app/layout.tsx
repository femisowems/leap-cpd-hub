import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "LEAP CPD Training Hub — Work smarter, not harder. Your CPD hours, handled.", description: "LEAP Canada's CPD Training Hub: LSO-approved training, course catalogue, registration, hours tracking and certificates for Canadian legal professionals." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
