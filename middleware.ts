import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
    // Autorise EXPLICITEMENT la racine
    if (req.nextUrl.pathname === "/") {
        return NextResponse.next();
    }

    // Autorise tout le reste normalement
    return NextResponse.next();
}

export const config = {
    matcher: ["/((?!api|_next|favicon.ico).*)"],
};
