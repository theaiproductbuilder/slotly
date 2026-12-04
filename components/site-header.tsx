import Link from "next/link";
import { Brand } from "@/components/brand";
import styles from "./site-header.module.css";

export function SiteHeader({ basePath = "/" }: { basePath?: string }) {
  return <header className={styles.header} data-site-header><div className={styles.inner}><Brand href={basePath} /><nav className={"nav-links " + styles.navigation} aria-label="Main navigation"><Link data-nav-section="product" href={`${basePath}#product`}>Product</Link><Link data-nav-section="workspace" href={`${basePath}#workspace`}>Workspace</Link><Link data-nav-section="getting-started" href={`${basePath}#getting-started`}>How it works</Link></nav><div className={"header-actions " + styles.actions}><Link href="/login" className="login-link">Log in</Link><Link href="/signup" className="button">Get started</Link></div></div></header>;
}
