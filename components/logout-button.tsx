"use client";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
export function LogoutButton() { const router = useRouter(); return <button className="button button-secondary" onClick={async () => { await createClient().auth.signOut(); router.push("/login"); router.refresh(); }}>Log out</button>; }
