import type { ReactNode } from "react";
import Link from "next/link";
import { SignOutButton } from "./auth-form";

type Section = "Overview" | "Board" | "My profile" | "Career paths" | "Insights";

function Icon({ name }: { name: "grid" | "briefcase" | "columns" | "chart" | "user" }) {
  const paths = {
    grid: "M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z",
    briefcase: "M3 7h18v14H3zM8 7V4h8v3M3 12h18M10 12v2h4v-2",
    columns: "M3 4h18v16H3zM9 4v16M15 4v16",
    chart: "M4 19V5m0 14h17M8 15l4-5 3 2 5-7",
    user: "M20 21a8 8 0 0 0-16 0m12-13a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  };
  return <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>;
}

export function DashboardShell({ name, email, section, children }: { name: string; email: string; section: Section; children: ReactNode }) {
  const initials = name.slice(0, 2).toUpperCase();
  return <div className="app-shell">
    <aside className="sidebar">
      <Link className="brand" href="/"><span className="brand-mark">t.</span><span>track<span className="brand-light">wise</span></span></Link>
      <div className="workspace-label">WORKSPACE</div>
      <nav className="nav-list" aria-label="Main navigation">
        <Link className={`nav-item${section === "Overview" ? " active" : ""}`} href="/"><Icon name="grid" />Overview</Link>
        <Link className="nav-item" href="/#applications"><Icon name="briefcase" />Applications</Link>
        <Link className={`nav-item${section === "Board" ? " active" : ""}`} href="/board"><Icon name="columns" />Board</Link>
        <Link className={`nav-item${section === "My profile" ? " active" : ""}`} href="/profile"><Icon name="user" />My profile</Link>
        <Link className={`nav-item${section === "Career paths" ? " active" : ""}`} href="/career-paths"><Icon name="chart" />Career paths</Link>
        <Link className={`nav-item${section === "Insights" ? " active" : ""}`} href="/insights"><Icon name="chart" />Insights</Link>
      </nav>
      <div className="sidebar-bottom">
        <div className="upgrade-card"><div className="upgrade-icon">✦</div><strong>Make your next move</strong><p>Get a clearer picture of your job search.</p><Link href="/insights">Explore insights <span>→</span></Link></div>
        <div className="profile"><div className="avatar">{initials}</div><div className="profile-copy"><strong>{name}</strong><span>{email}</span></div></div>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>{section}</strong></div><div className="top-actions"><div className="top-avatar" aria-label={`Signed in as ${name}`}>{initials}</div><SignOutButton /></div></header>
      <div className="dashboard-content">{children}<footer className="page-footer"><span>Your next opportunity is one step closer.</span><span>Made for your next chapter <b>✦</b></span></footer></div>
    </main>
  </div>;
}
