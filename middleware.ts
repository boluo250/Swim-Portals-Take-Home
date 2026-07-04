import { type NextRequest, NextResponse } from "next/server";
import { createMiddlewareClient } from "@/lib/supabase/middleware";

const protectedRoutes = ["/parent", "/coach"];

export async function middleware(request: NextRequest) {
  const { supabase, response } = createMiddlewareClient(request);
  const pathname = request.nextUrl.pathname;
  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route));

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (user && (pathname === "/login" || isProtected)) {
    const { data: profile } = await supabase
      .from("portal_profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role === "parent" && pathname.startsWith("/coach")) {
      return NextResponse.redirect(new URL("/parent", request.url));
    }

    if (profile?.role === "coach" && pathname.startsWith("/parent")) {
      return NextResponse.redirect(new URL("/coach", request.url));
    }

    if (pathname === "/login") {
      if (profile?.role === "parent") {
        return NextResponse.redirect(new URL("/parent", request.url));
      }
      if (profile?.role === "coach") {
        return NextResponse.redirect(new URL("/coach", request.url));
      }
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
