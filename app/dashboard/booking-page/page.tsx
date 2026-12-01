import Link from "next/link";
import Image from "next/image";
import { Feedback } from "@/components/feedback";
import { CopyLink } from "@/components/copy-link";
import { setPublished, uploadLogo } from "@/app/actions";
import { getBusinessDetails } from "@/lib/data";

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; success?: string }> }) {
  const { business, services, hours } = await getBusinessDetails();
  const feedback = await searchParams;
  const ready = services.some((service) => service.is_active) && hours.some((rule) => rule.is_available);
  const path = `/book/${business.slug}`;
  return <><div className="page-heading"><h1>Booking page</h1><p className="muted">Customize and share your public page.</p></div><Feedback {...feedback} /><div className="card content-card"><div className="booking-page-header">{business.logo_url && <Image src={business.logo_url} alt="Business logo" className="business-logo" width={64} height={64} />}<div><h2>{business.name}</h2><p className="muted">{business.category} · {business.address || "Location not set"}</p></div></div><p className="muted">{business.description || "Add a description in settings to introduce your business."}</p><div className="inline-actions"><span className="status-pill">{business.is_published ? "Published" : "Unpublished"}</span><code>{path}</code></div><div className="inline-actions"><CopyLink path={path} /><Link className="button button-secondary" href={path} target="_blank">Preview page</Link></div></div><section className="card content-card" style={{ marginTop: "1.5rem" }}><h2>Page controls</h2><p className="muted">A page can be published after you add an active service and working hours.</p><form action={setPublished}><input type="hidden" name="intent" value={business.is_published ? "unpublish" : "publish"} /><button className="button" disabled={!business.is_published && !ready}>{business.is_published ? "Unpublish page" : "Publish page"}</button></form></section><section className="card content-card" style={{ marginTop: "1.5rem" }}><h2>Business logo</h2><form action={uploadLogo} className="inline-actions"><label className="field">Upload image<input className="input" name="logo" type="file" accept="image/png,image/jpeg,image/webp" required /></label><button className="button">Upload logo</button></form><p className="muted">PNG, JPEG or WebP, up to 2 MB.</p></section></>;
}
