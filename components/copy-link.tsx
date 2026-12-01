"use client";
import { useState } from "react";
export function CopyLink({ path }: { path: string }) { const [copied, setCopied] = useState(false); return <button type="button" className="button button-secondary" onClick={async () => { await navigator.clipboard.writeText(`${location.origin}${path}`); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>{copied ? "Copied!" : "Copy link"}</button>; }
