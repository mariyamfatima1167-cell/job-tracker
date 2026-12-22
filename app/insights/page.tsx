import { redirect } from "next/navigation";
import { DashboardShell } from "../components/dashboard-shell";
import { InsightsDashboard } from "../components/insights-dashboard";
import { getServerSession } from "../lib/auth-server";

export const dynamic = "force-dynamic";

export default async function InsightsPage() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  const name = session.user.name?.trim() || session.user.email?.split("@")[0] || "there";
  return <DashboardShell email={session.user.email ?? ""} name={name} section="Insights">
    <InsightsDashboard />
  </DashboardShell>;
}
