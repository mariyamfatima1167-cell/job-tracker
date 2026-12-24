import { NextResponse, type NextRequest } from "next/server";
import { createAppServerAuth } from "./app/lib/auth-server";

export async function proxy(request: NextRequest) {
  const response = NextResponse.next();
  const auth = createAppServerAuth(request.cookies, (cookiesToSet) => {
    for (const cookie of cookiesToSet) {
      response.cookies.set(cookie.name, cookie.value, cookie.options);
    }
  });

  await auth.getSession();
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
