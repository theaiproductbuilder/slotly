"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, CalendarRange, Clock3, LayoutDashboard, Link2, Settings2, Sparkles } from "lucide-react";
const items = [
  ["Overview", "/dashboard", LayoutDashboard], ["Appointments", "/dashboard/appointments", CalendarDays],
  ["Calendar", "/dashboard/calendar", CalendarRange], ["Services", "/dashboard/services", Sparkles],
  ["Availability", "/dashboard/availability", Clock3], ["Booking page", "/dashboard/booking-page", Link2],
  ["Settings", "/dashboard/settings", Settings2],
] as const;
export function DashboardNav() { const pathname = usePathname(); return <nav className="dashboard-nav" aria-label="Dashboard navigation">{items.map(([label, href, Icon]) => <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}><Icon size={18} />{label}</Link>)}</nav>; }
