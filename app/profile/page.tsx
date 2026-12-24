import { redirect } from "next/navigation";
import { ProfileDashboard } from "../components/profile-dashboard";
import { DashboardShell } from "../components/dashboard-shell";
import { getServerSession } from "../lib/auth-server";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  const name = session.user.name?.trim() || session.user.email?.split("@")[0] || "there";
  return <DashboardShell email={session.user.email ?? ""} name={name} section="My profile"><ProfileDashboard initialName={name} /></DashboardShell>;
}
