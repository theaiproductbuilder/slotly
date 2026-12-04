import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const display = localFont({ src: "./fonts/bricolage-grotesque-latin.woff2", weight: "200 800", variable: "--font-display", display: "swap" });
const body = localFont({ src: "./fonts/dm-sans-latin.woff2", weight: "100 1000", variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Slotly — Less scheduling. More business.", template: "%s | Slotly" },
  description: "A simple way for service businesses to share a booking page, manage availability, and keep appointments in one place.",
  openGraph: { title: "Slotly", description: "Less scheduling. More business.", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${display.variable} ${body.variable}`}><body>{children}</body></html>;
}
