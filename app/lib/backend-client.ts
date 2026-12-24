"use client";

import { createClient } from "@aws-amplifygen3/backend-client-js";
import type { Database } from "./application-types";

const backendUrl = process.env.NEXT_PUBLIC_AMPLIFY_BACKEND_URL;
const publishableKey =
  process.env.NEXT_PUBLIC_AMPLIFY_BACKEND_PUBLISHABLE_KEY;

if (!backendUrl || !publishableKey) {
  throw new Error(
    "The local Amplify backend configuration is missing. Start the app with `aws amplifygen3 local run`.",
  );
}

export const backend = createClient<Database>(backendUrl, publishableKey, {
  auth: {
    storageKey: "job-tracker-auth",
    sessionStore: "cookie",
  },
});
