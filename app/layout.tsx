import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Slotly — Less scheduling. More business.", template: "%s | Slotly" },
  description: "A simple way for service businesses to share a booking page, manage availability, and keep appointments in one place.",
  openGraph: { title: "Slotly", description: "Less scheduling. More business.", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
