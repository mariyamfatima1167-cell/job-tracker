import { redirect } from "next/navigation";
import { AuthForm } from "../components/auth-form";
import { getServerSession } from "../lib/auth-server";

export const dynamic = "force-dynamic";

export default async function SignupPage() {
  if (await getServerSession()) {
    redirect("/");
  }

  return <AuthForm mode="signup" />;
}
