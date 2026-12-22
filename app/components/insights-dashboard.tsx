"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { backend } from "../lib/backend-client";
import { applicationStatuses, type ApplicationStatus } from "../lib/application-types";

export function InsightsDashboard() {
  const [counts, setCounts] = useState<Record<ApplicationStatus, number>>(() => Object.fromEntries(applicationStatuses.map((status) => [status, 0])) as Record<ApplicationStatus, number>);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error: queryError } = await backend.from("applications").select("status");
      if (queryError) throw new Error(queryError.message);
      const next = Object.fromEntries(applicationStatuses.map((status) => [status, 0])) as Record<ApplicationStatus, number>;
      for (const item of data ?? []) next[item.status] += 1;
      setCounts(next);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Insights could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { void Promise.resolve().then(load); }, [load]);
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);

  return <section className="insights-page">
    <div className="welcome-row"><div><div className="eyebrow">YOUR JOB SEARCH</div><h1>Insights <span>✦</span></h1><p>See how your applications are moving through each stage.</p></div></div>
    <section className="insights-summary" aria-label="Application totals"><div><span>Total applications</span><strong>{loading ? "—" : total}</strong></div><p>Applications grouped by their current status.</p></section>
    {error ? <div className="data-error" role="alert"><span>{error}</span><button onClick={() => void load()} type="button">Try again</button></div> : <section className="insights-grid" aria-label="Applications by status">
      {applicationStatuses.map((status, index) => <article className="insight-card" key={status}><div className={`insight-dot insight-tone-${index}`} /><h2>{status}</h2><strong>{loading ? "—" : counts[status]}</strong><span>{counts[status] === 1 ? "application" : "applications"}</span></article>)}
    </section>}
    {!loading && !error && total === 0 && <div className="insights-empty">No applications yet. Add one from the <Link href="/">Overview</Link> to start seeing your progress.</div>}
  </section>;
}
