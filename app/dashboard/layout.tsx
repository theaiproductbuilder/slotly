import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { DashboardNav } from "@/components/dashboard-nav";
import { LogoutButton } from "@/components/logout-button";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) redirect("/login");
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  if (error || !data?.claims) redirect("/login");
  return <div className="dashboard-shell"><aside className="dashboard-sidebar"><Brand /><DashboardNav /></aside><div className="dashboard-main"><header className="dashboard-top"><span className="muted">Business workspace</span><LogoutButton /></header>{children}</div></div>;
}
