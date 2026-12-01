import Link from "next/link";
export function DashboardSection({ title, description, guidance }: { title: string; description: string; guidance: string }) {
  return <><div className="page-heading"><h1>{title}</h1><p className="muted">{description}</p></div><div className="empty-card card"><h2>Ready for setup</h2><p className="muted">{guidance}</p><Link className="button" href="/onboarding">Continue setup</Link></div></>;
}
