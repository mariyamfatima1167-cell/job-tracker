import { redirect } from "next/navigation";
import Link from "next/link";
import { ProfileDashboard } from "../../components/profile-dashboard";
import { getServerSession } from "../../lib/auth-server";

export const dynamic = "force-dynamic";

export default async function ProfileSetupPage() {
  const session = await getServerSession();
  if (!session) redirect("/login");
  const name = session.user.name?.trim() || session.user.email?.split("@")[0] || "there";
  return (
    <main className="profile-setup-page">
      <div className="profile-setup-top"><Link className="brand auth-brand" href="/"><span className="brand-mark">t.</span><span>track<span className="brand-light">wise</span></span></Link></div>
      <ProfileDashboard initialName={name} setup />
    </main>
  );
}
