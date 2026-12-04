import Link from "next/link";
import styles from "./version-links.module.css";

export function VersionLinks({ current }: { current: "v1" | "v2" | "v3" }) {
  return <nav className={styles.links} aria-label="Design versions">{(["v1", "v2", "v3"] as const).map(version => <Link key={version} href={`/${version}`} aria-current={version === current ? "page" : undefined}>{version.toUpperCase()}</Link>)}</nav>;
}
