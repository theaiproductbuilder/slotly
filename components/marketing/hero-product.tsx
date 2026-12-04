import { CalendarDays, CalendarPlus, ChevronDown, ChevronLeft, ChevronRight, Clock3, LayoutDashboard, Link2, ListChecks } from "lucide-react";
import styles from "./hero-product.module.css";
import type { CSSProperties } from "react";

const days = [{ name: "Mon", date: "30" }, { name: "Tue", date: "1" }, { name: "Wed", date: "2" }, { name: "Thu", date: "3" }, { name: "Fri", date: "4" }];
const sessions = [
  { day: 0, start: "10:00", end: "10:30", title: "Discovery call", tone: "blue" },
  { day: 1, start: "09:30", end: "10:00", title: "Consultation", tone: "violet" },
  { day: 1, start: "11:30", end: "12:00", title: "Project review", tone: "blue" },
  { day: 2, start: "10:30", end: "11:00", title: "Strategy session", tone: "blue" },
  { day: 3, start: "09:30", end: "10:00", title: "Creative review", tone: "selected" },
  { day: 4, start: "11:00", end: "11:30", title: "Follow-up", tone: "violet" },
];

function minutes(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

/** A calendar illustration with representative sessions and no customer data. */
export function HeroProduct() {
  return <div className={styles.frame} data-tilt data-scene-product role="img" aria-label="Illustration of Slotly’s weekly calendar, with a workspace sidebar and different service appointments arranged across the working week."><div className={styles.application} aria-hidden="true">
    <aside className={styles.sidebar}><div className={styles.brand}><span><i /><i /><i /></span>slotly.</div><div className={styles.navigation}><span><LayoutDashboard size={15} />Overview</span><span><ListChecks size={15} />Appointments</span><span className={styles.active}><CalendarDays size={15} />Calendar</span><span><CalendarPlus size={15} />Services</span><span><Clock3 size={15} />Availability</span><span><Link2 size={15} />Booking page</span></div><div className={styles.business}><span>fs</span><div>Forma Studio<small>Workspace</small></div></div></aside>
    <div className={styles.workspace}><header className={styles.toolbar}><h2>Calendar</h2><span className={styles.view}>Week<ChevronDown size={11} /></span><span className={styles.add}>+ Appointment</span></header><div className={styles.datebar}><strong>December 2026</strong><div><span>Today</span><ChevronLeft size={14} /><ChevronRight size={14} /></div></div>
      <div className={styles.calendar}><div className={styles.corner} /><div className={styles.dayHeaders}>{days.map((day, index) => <div key={day.name} className={index > 2 ? styles.desktopDay : ""}><span>{day.name}</span><strong className={index === 4 ? styles.today : ""}>{day.date}</strong></div>)}</div><div className={styles.hours}>{["09:00", "09:30", "10:00", "10:30", "11:00", "11:30"].map(time => <span key={time}>{time}</span>)}</div><div className={styles.dayColumns}>{days.map((day, index) => <div key={day.name} className={styles.dayColumn + " " + (index > 2 ? styles.desktopDay : "")}>{Array.from({ length: 6 }, (_, row) => <span className={styles.gridRow} key={row} />)}{sessions.filter(session => session.day === index).map(session => <div key={session.start} className={styles.session + " " + (styles[session.tone] ?? "")} style={{ "--start": (minutes(session.start) - 9 * 60) / 30, "--duration": (minutes(session.end) - minutes(session.start)) / 30 } as CSSProperties}><strong>{session.title}</strong><span>{session.start} — {session.end}</span></div>)}</div>)}</div></div>
    </div>
  </div></div>;
}
