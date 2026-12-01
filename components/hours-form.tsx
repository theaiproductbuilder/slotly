import { saveAvailability } from "@/app/actions";
import { weekdays, type WeeklyHours } from "@/lib/types";

export function HoursForm({ hours, source }: { hours: WeeklyHours[]; source: "onboarding" | "availability" }) {
  return <form action={saveAvailability}><input type="hidden" name="source" value={source} /><div className="hours-list">{weekdays.map((label, day) => { const rule = hours.find((item) => item.day_of_week === day); return <div className="hours-row" key={label}><label className="hours-day"><input type="checkbox" name={`enabled_${day}`} defaultChecked={rule?.is_available ?? (day >= 1 && day <= 6)} />{label}</label><label className="field">Opens<input className="input" name={`start_${day}`} type="time" defaultValue={rule?.start_time.slice(0, 5) ?? "09:00"} required /></label><label className="field">Closes<input className="input" name={`end_${day}`} type="time" defaultValue={rule?.end_time.slice(0, 5) ?? (day === 6 ? "15:00" : "17:00")} required /></label></div>; })}</div><button className="button" type="submit" style={{ marginTop: "1.2rem" }}>Save working hours</button></form>;
}
