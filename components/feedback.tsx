export function Feedback({ error, success }: { error?: string; success?: string }) {
  if (!error && !success) return null;
  return <div className={`notice ${error ? "notice-error" : ""}`} role={error ? "alert" : "status"}>{error ?? success}</div>;
}
