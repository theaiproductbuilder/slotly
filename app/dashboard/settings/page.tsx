import { BusinessForm } from "@/components/business-form";
import { Feedback } from "@/components/feedback";
import { saveProfile } from "@/app/actions";
import { requireBusiness } from "@/lib/data";

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; success?: string }> }) {
  const { business, userId, supabase } = await requireBusiness();
  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", userId).maybeSingle();
  const feedback = await searchParams;
  return <><div className="page-heading"><h1>Settings</h1><p className="muted">Keep your business and account details up to date.</p></div><Feedback {...feedback} /><section className="card content-card"><h2>Business details</h2><BusinessForm business={business} source="settings" /></section><section className="card content-card" style={{ marginTop: "1.5rem" }}><h2>Account</h2><form action={saveProfile} className="form-grid"><label className="field">Full name<input className="input" name="full_name" defaultValue={profile?.full_name ?? ""} required minLength={2} /></label><button className="button">Save account details</button></form></section></>;
}
