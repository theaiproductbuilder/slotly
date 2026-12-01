import Link from "next/link";
import { CalendarDays } from "lucide-react";

export function Brand() {
  return <Link href="/" className="brand" aria-label="Slotly home"><span className="brand-mark"><CalendarDays size={20} strokeWidth={2.3} /></span>slotly<span style={{ color: "var(--primary)" }}>.</span></Link>;
}
