import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

// Redirects visitors who are not signed in away from the leader-only pages.
export default auth((request) => {
    if (!request.auth) {
        const loginUrl = new URL("/login", request.nextUrl.origin);
        loginUrl.searchParams.set("callbackUrl", request.nextUrl.pathname);
        return NextResponse.redirect(loginUrl);
    }
});

export const config = {
    matcher: ["/meetings/new", "/meetings/:id/edit"],
};