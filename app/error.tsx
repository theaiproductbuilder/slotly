"use client";
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="container auth-wrap"><div className="card auth-card"><h1>Something went wrong</h1><p className="muted">We couldn&apos;t load this page right now. Please try again.</p><button className="button" onClick={() => reset()}>Try again</button></div></main>;
}
