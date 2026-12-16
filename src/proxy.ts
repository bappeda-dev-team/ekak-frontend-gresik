
import { NextRequest, NextResponse } from "next/server";
import { jwtDecode } from "jwt-decode";

interface DecodedToken {
    exp?: number;
}

export function proxy(req: NextRequest) {
    const tokenCookie = req.cookies.get("token");

    if (!tokenCookie?.value) {
        return NextResponse.redirect(new URL("/login", req.url));
    }

    try {
        const decodedToken = jwtDecode<DecodedToken>(
            tokenCookie.value
        );

        const currentTime = Math.floor(Date.now() / 1000);

        // Pastikan token memiliki waktu kedaluwarsa
        if (!decodedToken.exp || decodedToken.exp <= currentTime) {
            return NextResponse.redirect(new URL("/login", req.url));
        }

        return NextResponse.next();

    } catch (error) {
        console.error("Token decoding failed:", error);

        return NextResponse.redirect(new URL("/login", req.url));
    }
}

export const config = {
    matcher: [
        "/((?!api|_next/static|_next/image|favicon.ico|login).*)",
    ],
};
