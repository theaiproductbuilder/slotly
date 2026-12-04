import Link from "next/link";

export function Brand({ href = "/" }: { href?: string }) {
  return <Link href={href} className="brand" aria-label="Slotly home"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><span>slotly<span className="brand-dot">.</span></span></Link>;
}
