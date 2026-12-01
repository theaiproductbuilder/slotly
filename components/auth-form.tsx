"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Mode = "signup" | "login" | "forgot" | "reset";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");

  async function resendConfirmation() {
    if (!pendingEmail) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resend({ type: "signup", email: pendingEmail, options: { emailRedirectTo: `${location.origin}/auth/callback?next=/onboarding` } });
      if (error) throw error;
      setMessage("If this address has an unconfirmed account, a new confirmation link is on its way. Check spam or junk too.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Could not resend the confirmation link."); }
    finally { setBusy(false); }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage(""); setPendingEmail(""); setBusy(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "");
    const password = String(form.get("password") ?? "");
    try {
      const supabase = createClient();
      if (mode === "signup") {
        const fullName = String(form.get("full_name") ?? "").trim();
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName }, emailRedirectTo: `${location.origin}/auth/callback?next=/onboarding` } });
        if (error) throw error;
        if (data.session) { router.push("/onboarding"); router.refresh(); }
        else { setPendingEmail(email); setMessage("If this address has an unconfirmed account, check your inbox and spam folder for a confirmation link. Already registered? Try logging in."); }
      } else if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) { if (error.code === "email_not_confirmed") setPendingEmail(email); throw error; }
        router.push("/dashboard"); router.refresh();
      } else if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/auth/callback?next=/reset-password` });
        if (error) throw error;
        setMessage("If this email has an account, you’ll receive a password reset link shortly.");
      } else {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setMessage("Password updated. You can now log in.");
      }
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again."); }
    finally { setBusy(false); }
  }

  const content = {
    signup: ["Create your account", "Start with your details. Your booking page comes next.", "Create account"],
    login: ["Welcome back", "Log in to manage your business and appointments.", "Log in"],
    forgot: ["Reset your password", "We’ll email you a link to get back into your account.", "Send reset link"],
    reset: ["Choose a new password", "Enter a new password for your account.", "Update password"],
  }[mode];
  return <div className="auth-card card"><h1>{content[0]}</h1><p className="muted">{content[1]}</p><form onSubmit={handleSubmit} className="auth-form">
    {mode === "signup" && <label className="field">Full name<input className="input" name="full_name" autoComplete="name" required minLength={2} /></label>}
    {mode !== "reset" && <label className="field">Email address<input className="input" type="email" name="email" autoComplete="email" required /></label>}
    {mode !== "forgot" && <label className="field">Password<input className="input" type="password" name="password" autoComplete={mode === "login" ? "current-password" : "new-password"} required minLength={8} /></label>}
    {mode === "login" && <Link href="/forgot-password" className="text-link" style={{ textAlign: "right", fontSize: ".85rem" }}>Forgot password?</Link>}
    {error && <div className="notice notice-error" role="alert">{error}</div>}{message && <div className="notice" role="status">{message}</div>}
    <button className="button" disabled={busy}>{busy ? "Please wait…" : content[2]}</button>
  </form>{pendingEmail && (mode === "signup" || mode === "login") && <button type="button" className="button button-secondary" style={{ width: "100%", marginTop: ".8rem" }} disabled={busy} onClick={resendConfirmation}>Resend confirmation email</button>}{mode === "signup" && <p className="auth-footer muted">By creating an account, you agree to our <Link href="/terms" className="text-link">Terms</Link> and acknowledge our <Link href="/privacy" className="text-link">Privacy policy</Link>.</p>}<p className="auth-footer muted">{mode === "signup" ? <>Already have an account? <Link href="/login" className="text-link">Log in</Link></> : mode === "reset" ? <Link href="/login" className="text-link">Back to log in</Link> : <>New to Slotly? <Link href="/signup" className="text-link">Create an account</Link></>}</p></div>;
}
