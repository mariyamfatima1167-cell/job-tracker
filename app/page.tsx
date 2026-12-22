import { redirect } from "next/navigation";
import { ApplicationDashboard } from "./components/application-dashboard";
import { DashboardShell } from "./components/dashboard-shell";
import { getServerSession } from "./lib/auth-server";

export const dynamic = "force-dynamic";

export default async function Home() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  const name = session.user.name?.trim() || session.user.email?.split("@")[0] || "there";
  return <DashboardShell email={session.user.email ?? ""} name={name} section="Overview">
    <ApplicationDashboard name={name} />
  </DashboardShell>;
}
