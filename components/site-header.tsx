import Link from "next/link";
import { Brand } from "@/components/brand";

export function SiteHeader() {
  return <header className="container site-header"><Brand /><nav className="nav-links" aria-label="Main navigation"><Link href="/#features">Features</Link><Link href="/#how-it-works">How it works</Link><Link href="/#faq">FAQ</Link></nav><div className="header-actions"><Link href="/login" className="login-link">Log in</Link><Link href="/signup" className="button">Get started</Link></div></header>;
}
