import Link from "next/link";
import { CalendarDays } from "lucide-react";

type Version = "v1" | "v2";

export function LegacyBrand({ version }: { version: Version }) {
  return <Link href={`/${version}`} className={`${version}-brand`} aria-label="Slotly home"><span className={`${version}-brand-mark`} aria-hidden="true">{version === "v1" ? <CalendarDays size={20} strokeWidth={2.3} /> : <><i /><i /><i /></>}</span><span>slotly<span style={{ color: "var(--primary)" }}>.</span></span></Link>;
}

export function LegacyHeader({ version }: { version: Version }) {
  return <header className={`${version}-container ${version}-site-header`}><LegacyBrand version={version} /><nav className={`${version}-nav-links`} aria-label="Main navigation"><Link href={`/${version}#features`}>Features</Link><Link href={`/${version}#how-it-works`}>How it works</Link><Link href={`/${version}#faq`}>FAQ</Link></nav><div className={`${version}-header-actions`}><Link href="/login" className={`${version}-login-link`}>Log in</Link><Link href="/signup" className={`${version}-button`}>Get started</Link></div></header>;
}
