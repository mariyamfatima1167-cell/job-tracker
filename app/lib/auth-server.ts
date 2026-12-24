import { createServerAuth } from "@aws-amplifygen3/auth-js/server";
import type { CookieSource, SessionCookie } from "@aws-amplifygen3/auth-js/server";
import { cookies } from "next/headers";

const storageKey = "job-tracker-auth";

export function createAppServerAuth(
  cookieSource: CookieSource,
  setCookies?: (cookies: SessionCookie[]) => void,
) {
  const backendUrl =
    process.env.AMPLIFY_BACKEND_URL ??
    process.env.NEXT_PUBLIC_AMPLIFY_BACKEND_URL ??
    "http://localhost:3001";
  const publishableKey =
    process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_AMPLIFY_BACKEND_PUBLISHABLE_KEY;

  if (!publishableKey) {
    throw new Error(
      "The local Amplify publishable key is missing. Start the app with `aws amplifygen3 local run`.",
    );
  }

  return createServerAuth({
    baseUrl: `${backendUrl.replace(/\/$/, "")}/auth`,
    publishableKey,
    storageKey,
    cookies: cookieSource,
    setCookies,
  });
}

export async function getServerSession() {
  const auth = createAppServerAuth(await cookies());

  const { data, error } = await auth.getSession();

  if (error) {
    throw new Error("Could not verify the Amplify session.");
  }

  return data.session;
}
