import { ServiceForm } from "@/components/service-form";
import { Feedback } from "@/components/feedback";
import { setServiceState } from "@/app/actions";
import { getBusinessDetails } from "@/lib/data";
import { formatPrice } from "@/lib/types";

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; success?: string }> }) {
  const { business, services } = await getBusinessDetails();
  const feedback = await searchParams;
  return <><div className="page-heading"><h1>Services</h1><p className="muted">The services customers can book on your page.</p></div><Feedback {...feedback} /><section className="card content-card"><h2>Add a service</h2><ServiceForm source="services" /></section><section className="content-section"><h2>Your services</h2>{services.length ? <div className="item-list">{services.map((service) => <details className="card list-item" key={service.id}><summary><span><strong>{service.name}</strong><small className="muted">{service.duration_minutes} minutes · {formatPrice(service.price, business.currency)}</small></span><span className="status-pill">{service.is_active ? "Active" : "Inactive"}</span></summary><div className="item-details"><ServiceForm service={service} source="services" /><form action={setServiceState} className="inline-actions"><input type="hidden" name="id" value={service.id} /><button className="button button-secondary" name="intent" value={service.is_active ? "deactivate" : "activate"}>{service.is_active ? "Deactivate" : "Activate"}</button><button className="button button-secondary" name="intent" value="archive">Archive</button></form></div></details>)}</div> : <div className="card empty-card"><h2>No services yet</h2><p className="muted">Add one above to begin taking bookings.</p></div>}</section></>;
}
