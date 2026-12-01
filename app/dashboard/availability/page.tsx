import { HoursForm } from "@/components/hours-form";
import { Feedback } from "@/components/feedback";
import { addBlockedTime, removeBlockedTime } from "@/app/actions";
import { getBusinessDetails } from "@/lib/data";
import { formatDateTime } from "@/lib/types";

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; success?: string }> }) {
  const { business, hours, blocks } = await getBusinessDetails();
  const feedback = await searchParams;
  return <><div className="page-heading"><h1>Availability</h1><p className="muted">Set weekly hours and block off time in {business.timezone}.</p></div><Feedback {...feedback} /><section className="card content-card"><h2>Weekly hours</h2><HoursForm hours={hours} source="availability" /></section><section className="card content-card" style={{ marginTop: "1.5rem" }}><h2>Block a period</h2><form action={addBlockedTime} className="form-grid"><label className="field">Starts<input className="input" type="datetime-local" name="start" required /></label><label className="field">Ends<input className="input" type="datetime-local" name="end" required /></label><label className="field full-span">Reason (optional)<input className="input" name="reason" maxLength={200} placeholder="Holiday, break, personal appointment" /></label><button className="button">Block time</button></form></section><section className="content-section"><h2>Blocked periods</h2>{blocks.length ? <div className="item-list">{blocks.map((block) => <div className="card list-item static-item" key={block.id}><div><strong>{block.reason ?? "Unavailable"}</strong><small className="muted">{formatDateTime(block.start_at, business.timezone)} – {formatDateTime(block.end_at, business.timezone)}</small></div><form action={removeBlockedTime}><input type="hidden" name="id" value={block.id} /><button className="button button-secondary">Remove</button></form></div>)}</div> : <div className="card empty-card"><p className="muted">No blocked periods.</p></div>}</section></>;
}
